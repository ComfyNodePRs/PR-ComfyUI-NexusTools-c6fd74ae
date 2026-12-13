"""Endpoints of Load Video - NexusTools: the large-file upload, and the preview's waveform and selection.

    POST /nexustools/load_video/upload      multipart/form-data with one part named "file"      (also /api/nexustools/...)
    200 {"name": ..., "subfolder": "", "type": "input"}      ComfyUI's own /upload/image answer, so the node selects it the same way

ComfyUI's /upload/image reads the whole request into memory (request.post()) and refuses one above --max-upload-size (100 MB by default)
with 413. The node's web module sends a file that fits through that route, and only a larger one here (web/nexustools_load_video.js,
uploadRoute). Here the part is streamed to disk in CHUNK_BYTES pieces -- aiohttp's multipart reader never holds a part, its client_max_size
applies to request.read() / post() only -- into an exclusive staging file of the input directory (nodes/file_publish.py), probed as a video
once complete (nodes/load_video.py probe: container headers, no decoding), then published under a free name without ever overwriting a
file: "name (1).ext", ComfyUI's own convention. A refused, failed or interrupted upload leaves no file behind. Uploads stop at
MAX_UPLOAD_BYTES; a request whose Content-Length is already above it is refused before its body is read.

Names: the client's file name, Unicode, accents and spaces kept, always stored directly in the input directory root. Refused when empty,
holding a path separator (so "..", absolute and relative paths), a control character or a character Windows forbids in a name, when the
stem is a Windows device name (CON, NUL, COM1...), or when the extension is not one the node reads.

Preview (read only, never writing a file; the work runs in a thread, off the server's loop):

    GET /nexustools/load_video/peaks?filename=<input video>
    200 {"duration": seconds of the video from its first frame, "peaks": [PEAK_COUNT levels] | null (no audio)}
    GET /nexustools/load_video/selection?filename=&max_frames=&force_fps=&skip_first_frames=[&start_seconds=][&duration_seconds=][&region=]
                                        [&timeline_mode=]
    200 {"start", "end" (seconds on the video's timeline), "frames", "fps", "duration", "regions": [[start, end] of each region's frames]
         ([] without a region holding a frame)} | {"error": the run's own message (empty selection)}

    GET /nexustools/load_video/region_plan?<the selection's keys>[&outside_video=][&outside_audio=][&selection_mode=]
    200 the region_plan output of a run with these values (samples null: no audio decoded) | {"error": the run's own message}

    GET /nexustools/load_video/audio?<the region_plan's keys>[&sample_rate=<a Mixer Sample Rate>]
    200 audio/wav: the `audio` output of a run with these values (run_selection / run_audio: the run's own extraction and cutting, no frame
        decoded), at `sample_rate` as a Mixer / Voice Changer converts a track as it comes in (nodes/mixer.py to_mixer_rate), 32-bit float,
        its channels interleaved -- the samples a run gives them | 422 {"error": the run's own message, or no audio}. What Mixer / Voice
        Changer - NexusTools play of a Load Video before a run: at their rate, the page takes the samples as they are (no decoding). Held
        only while it is sent.

The selection is nodes/load_video.py select_frames -- the run's own rule, rounding, force_fps and VFR included --, never a second
computation. `filename` must name a supported video inside the input directory (no path outside it); the numbers must be finite and in
the node's widget ranges. Probes and peaks are cached per file version (path, modification time, size): a few entries, small.
"""

import asyncio
import functools
import math
import os
import re
import struct

import torch

import folder_paths

from .file_publish import publish_staged, remove_staging, staging_file
from .load_video import VIDEO_EXTENSIONS, audio_peaks, extension, parse_regions, probe, replace_selection, run_audio, run_selection, select_frames, selection_window, source_span
from .mixer import mixer_rate, to_mixer_rate
from .video_regions import region_plan, replace_plan

ROUTE_PATH = "/nexustools/load_video/upload"
PEAKS_PATH = "/nexustools/load_video/peaks"
SELECTION_PATH = "/nexustools/load_video/selection"
REGION_PLAN_PATH = "/nexustools/load_video/region_plan"
AUDIO_PATH = "/nexustools/load_video/audio"
MAX_UPLOAD_BYTES = 4 * 1024 ** 3  # mirrored by MAX_LARGE_UPLOAD in web/nexustools_load_video.js
MULTIPART_ENVELOPE = 64 * 1024  # what the form's boundary lines and part headers may add to Content-Length
CHUNK_BYTES = 1024 * 1024
PUBLISH_ATTEMPTS = 10000
_UNSAFE = re.compile(r'[\x00-\x1f\x7f<>:"/\\|?*]')
_WINDOWS_DEVICES = {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))}

_registered = False
# one live audio extraction at a time: an edit burst queues its requests here, and one whose page went away meanwhile (aborted: a newer edit)
# is never extracted
_audio_turn = asyncio.Lock()


def safe_video_name(filename) -> str | None:
    """The name an uploaded video is stored under, or None when the client's name is not a plain, supported video file name."""
    if not isinstance(filename, str) or not filename or filename != filename.strip() or _UNSAFE.search(filename):
        return None
    stem = os.path.splitext(filename)[0]
    if not stem or stem.upper() in _WINDOWS_DEVICES or extension(filename) not in VIDEO_EXTENSIONS:
        return None
    return filename


def _free_names(folder: str, name: str):
    """next_name() of file_publish.publish_staged: "name.ext", then "name (1).ext", "name (2).ext"..."""
    stem, ext = os.path.splitext(name)
    i = 0

    def next_name():
        nonlocal i
        chosen = name if i == 0 else f"{stem} ({i}){ext}"
        i += 1
        return os.path.join(folder, chosen), chosen

    return next_name


# --- preview ---------------------------------------------------------------------------------------------------------------------------

def input_video_path(name) -> str | None:
    """The file a preview request names: an existing supported video inside the input directory (sub-folders allowed), else None."""
    if not isinstance(name, str) or not name or "\x00" in name or os.path.isabs(name) or extension(name) not in VIDEO_EXTENSIONS:
        return None
    input_dir = folder_paths.get_input_directory()
    path = os.path.abspath(os.path.join(input_dir, name))
    if not folder_paths.is_within_directory(input_dir, path) or not os.path.isfile(path):
        return None
    return path


@functools.lru_cache(maxsize=8)
def _probe(path: str, mtime_ns: int, size: int) -> dict:
    return probe(path)


@functools.lru_cache(maxsize=16)
def _peaks(path: str, mtime_ns: int, size: int) -> dict:
    info = _probe(path, mtime_ns, size)
    span = source_span(info)
    return {"duration": span, "peaks": audio_peaks(path, info["start"], span) if info["audio"] else None}


def _version(path: str) -> tuple:
    stat = os.stat(path)
    return path, stat.st_mtime_ns, stat.st_size


def video_peaks(path: str) -> dict:
    return _peaks(*_version(path))


def _number(query, key: str, low: float, high: float, integer: bool = False, optional: bool = False):
    raw = query.get(key)
    if raw is None or raw == "":
        if optional:
            return None
        raise ValueError(f"{key} is missing")
    value = float(raw)
    if not math.isfinite(value) or (not optional and not low <= value <= high) or (integer and value != int(value)):
        raise ValueError(f"{key} {raw!r} is out of range")
    return int(value) if integer else value


def video_selection(path: str, query) -> dict:
    """The run's selection for these widget / input values (query), as seconds on the video's timeline; ValueError for a bad query."""
    max_frames = _number(query, "max_frames", 0, 100000, integer=True)
    force_fps = _number(query, "force_fps", 0, 240)
    skip = _number(query, "skip_first_frames", 0, 100000, integer=True)
    start_seconds = _number(query, "start_seconds", 0, 0, optional=True)
    duration_seconds = _number(query, "duration_seconds", 0, 0, optional=True)
    regions = parse_regions(query.get("region"))  # its ValueError: a bad query
    mode = query.get("timeline_mode", "trim")  # outside_video / outside_audio change neither the frames' count nor where they are
    if mode not in ("full", "trim", "merge"):
        raise ValueError(f"timeline_mode {mode!r} is not an option")
    info = _probe(*_version(path))
    try:
        fps, picks, first, frames = select_frames(info, os.path.basename(path), max_frames, force_fps, skip, start_seconds, duration_seconds, regions, mode)
    except ValueError as e:  # an empty selection: the message the run would stop with
        return {"error": str(e), "duration": source_span(info)}
    start, end = selection_window(fps, picks, first, frames)
    return {"start": start, "end": end, "frames": len(picks), "fps": float(fps), "duration": source_span(info),
            "regions": [[a / float(fps), b / float(fps)] for a, b in frames]}


def video_region_plan(path: str, query) -> dict:
    """The run's region_plan output for these widget values (query, the selection's keys plus outside_video / outside_audio and
    selection_mode): the same select_frames / replace_selection and plan, without decoding the audio -- `samples` are null, the Regions
    Generator shows frames only."""
    max_frames = _number(query, "max_frames", 0, 100000, integer=True)
    force_fps = _number(query, "force_fps", 0, 240)
    skip = _number(query, "skip_first_frames", 0, 100000, integer=True)
    regions = parse_regions(query.get("region"))
    mode, video, audio = query.get("timeline_mode", "full"), query.get("outside_video", "black"), query.get("outside_audio", "mute")
    if mode not in ("full", "trim", "merge") or video not in ("black", "keep") or audio not in ("mute", "keep"):
        raise ValueError("timeline_mode / outside_video / outside_audio is not an option")
    info = _probe(*_version(path))
    try:
        if query.get("selection_mode", "keep") == "replace":
            fps, picks, first, frames, _kept = replace_selection(info, os.path.basename(path), max_frames, force_fps, skip, None, None, regions, video == "black")
            return replace_plan(fps, picks, first, frames, video == "black", audio == "mute", info["start"], None)
        fps, picks, first, frames = select_frames(info, os.path.basename(path), max_frames, force_fps, skip, None, None, regions, mode, video == "black")
    except ValueError as e:
        return {"error": str(e)}
    return region_plan(fps, picks, first, frames, mode, video == "black", mode != "full" or audio == "mute", info["start"], None)


def video_audio(path: str, query) -> bytes | str:
    """The run's `audio` output for these widget / input values (query) as a 32-bit float WAV file, or the reason there is none (the run's
    own message for an empty selection, or no audio); ValueError for a bad query."""
    max_frames = _number(query, "max_frames", 0, 100000, integer=True)
    force_fps = _number(query, "force_fps", 0, 240)
    skip = _number(query, "skip_first_frames", 0, 100000, integer=True)
    start_seconds = _number(query, "start_seconds", 0, 0, optional=True)
    duration_seconds = _number(query, "duration_seconds", 0, 0, optional=True)
    region = query.get("region", "[]")
    parse_regions(region)  # its ValueError: a bad query
    rate = mixer_rate(int(query["sample_rate"])) if query.get("sample_rate") else None
    mode, video, audio, selection = (query.get(k, d) for k, d in (("timeline_mode", "full"), ("outside_video", "black"), ("outside_audio", "mute"), ("selection_mode", "keep")))
    if mode not in ("full", "trim", "merge") or video not in ("black", "keep") or audio not in ("mute", "keep") or selection not in ("keep", "replace"):
        raise ValueError("timeline_mode / outside_video / outside_audio / selection_mode is not an option")
    info = _probe(*_version(path))
    try:
        fps, picks, first, selected, kept, mute = run_selection(info, os.path.basename(path), max_frames, force_fps, skip, start_seconds, duration_seconds,
                                                                region, mode, video, audio, selection)
    except ValueError as e:  # an empty selection: the message the run would stop with
        return str(e)
    out = run_audio(path, info, fps, picks, first, selected, kept, mute)
    if out is None:
        return "the video has no audio"
    if rate:
        out = to_mixer_rate(out, rate)
    samples = out["waveform"][0].to(torch.float32).T.contiguous().numpy()  # (frames, channels): interleaved
    channels, rate = samples.shape[1], int(out["sample_rate"])
    data = samples.astype("<f4", copy=False).tobytes()
    header = struct.pack("<4sI4s4sIHHIIHH4sI", b"RIFF", 36 + len(data), b"WAVE", b"fmt ", 16, 3, channels, rate, rate * channels * 4, channels * 4, 32, b"data", len(data))
    return header + data


def _too_large():
    return 413, {"error": f"the file is above the {MAX_UPLOAD_BYTES // 1024 ** 3} GiB limit of the NexusTools upload."}


async def receive_video(request, input_dir: str) -> tuple[int, dict]:
    """Streams the request's "file" part into `input_dir`: (HTTP status, JSON answer)."""
    if request.content_length is not None and request.content_length > MAX_UPLOAD_BYTES + MULTIPART_ENVELOPE:
        return _too_large()
    if request.content_type != "multipart/form-data":
        return 400, {"error": "no file in the request."}
    reader = await request.multipart()
    part = await reader.next()
    while part is not None and part.name != "file":
        part = await reader.next()
    if part is None or not part.filename:
        return 400, {"error": "no file in the request."}
    name = safe_video_name(part.filename)
    if name is None:
        return 400, {"error": f'"{part.filename}" is not a plain video file name (supported: {", ".join(sorted(VIDEO_EXTENSIONS))}).'}
    os.makedirs(input_dir, exist_ok=True)
    staging = staging_file(input_dir, ".nexustools_upload_", os.path.splitext(name)[1])
    try:
        written = 0
        with open(staging, "wb") as f:
            while chunk := await part.read_chunk(CHUNK_BYTES):
                written += len(chunk)
                if written > MAX_UPLOAD_BYTES:
                    return _too_large()
                f.write(chunk)
        if written == 0:
            return 400, {"error": f'"{name}" is empty.'}
        try:
            await asyncio.to_thread(probe, staging)
        except Exception:  # PyAV's open / stream errors and probe's own ValueError: not a video the node could load (their text names the staging path)
            return 415, {"error": f'"{name}" is not a readable video.'}
        published = publish_staged(staging, _free_names(input_dir, name), PUBLISH_ATTEMPTS)
        if published is None:
            return 500, {"error": f'no free name for "{name}" in the input folder.'}
        return 200, {"name": published, "subfolder": "", "type": "input"}
    finally:
        remove_staging(staging)  # a published upload has already left its staging name


def register_routes() -> None:
    """Registers the route once. Called from the extension's on_load; a no-op outside a running ComfyUI server."""
    global _registered
    if _registered:
        return
    try:
        from aiohttp import web
        from server import PromptServer
    except Exception:
        return
    instance = getattr(PromptServer, "instance", None)
    if instance is None:
        return

    @instance.routes.post(ROUTE_PATH)
    async def upload_video(request):
        input_dir = folder_paths.get_input_directory()
        status, body = await receive_video(request, input_dir)
        if status == 200:  # as /upload/image does: the assets system (when enabled) learns of the file
            instance.asset_manager.register_upload(abs_path=os.path.join(input_dir, body["name"]), name=body["name"], upload_type="input", subfolder="", content_written=True)
        return web.json_response(body, status=status)

    @instance.routes.get(PEAKS_PATH)
    async def get_video_peaks(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            body = await asyncio.to_thread(video_peaks, path)
        except Exception as e:  # not a readable video: the preview draws no waveform
            return web.json_response({"error": str(e)}, status=415)
        return web.json_response(body, headers={"Cache-Control": "no-store"})

    @instance.routes.get(SELECTION_PATH)
    async def get_video_selection(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            body = await asyncio.to_thread(video_selection, path, request.query)
        except ValueError as e:
            return web.json_response({"error": str(e)}, status=400)
        except Exception as e:
            return web.json_response({"error": str(e)}, status=415)
        return web.json_response(body, headers={"Cache-Control": "no-store"})

    @instance.routes.get(REGION_PLAN_PATH)
    async def get_video_region_plan(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            body = await asyncio.to_thread(video_region_plan, path, request.query)
        except ValueError as e:
            return web.json_response({"error": str(e)}, status=400)
        except Exception as e:
            return web.json_response({"error": str(e)}, status=415)
        return web.json_response(body, headers={"Cache-Control": "no-store"})

    @instance.routes.get(AUDIO_PATH)
    async def get_video_audio(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        async with _audio_turn:
            if request.transport is None or request.transport.is_closing():
                return web.Response(status=410)
            try:
                body = await asyncio.to_thread(video_audio, path, request.query)
            except ValueError as e:
                return web.json_response({"error": str(e)}, status=400)
            except Exception as e:
                return web.json_response({"error": str(e)}, status=415)
        if isinstance(body, str):
            return web.json_response({"error": body}, status=422)
        return web.Response(body=body, content_type="audio/wav", headers={"Cache-Control": "no-store"})

    _registered = True
