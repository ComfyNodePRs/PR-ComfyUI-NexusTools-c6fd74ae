"""Load Video - NexusTools: one video file from ComfyUI's input directory (sub-folders included) as a lazy VIDEO plus its AUDIO.

Functional reference: Pixaroma's Load Video (controls, defaults, frame rules), without its whole-clip decode at load time. ComfyUI runs
a node's function once for all its outputs, so the run itself only reads container metadata and the audio of the selection; the frames
are decoded when, and each time, a downstream node asks the VIDEO for them (get_components). A workflow that only uses `audio` never
decodes a frame.

Source frames: the frames the decoder presents -- one per non-empty, non-discarded video packet (an MP4 edit list's pre-roll before the
presentation start is discarded, as by every player), their timestamps demuxed and sorted (presentation order), not decoded. The origin
is the first presented frame's timestamp. Frames without a timestamp (Matroska cannot store negative ones) make the stream constant-rate
in decode order, its origin taken from the first decoded frame that has one. A decoder presenting fewer frames than indexed is an error.
Timing (probe): constant rate (CFR), variable (VFR) or unknown -- frames without a timestamp, or fewer than two frames. Only an untouched
CFR source is stream-copied; a VFR or unknown one is always the selection described here, encoded.

Frame rules (Pixaroma's): `force_fps` resamples over the source's whole span (count / native fps): output frame k, at k / force_fps,
takes the first source frame at or after it (source frame i at i / native fps), and past the last one's start the last one, which so
keeps its whole interval; the output count is the number of output instants inside the span, ceil(count * force / native).
`max_frames` (0 = all) is a window from the start of that sequence and `skip_first_frames` removes frames from the front of the window.
`start_seconds` / `duration_seconds` (optional inputs, Start / Duration Seconds - NexusTools): while either is connected they REPLACE
max_frames and skip_first_frames (kept, ignored): the window of that sequence starting at output frame floor(start * fps + 0.5) (0 without
start) and lasting floor(duration * fps + 0.5) frames (to the end without duration), cut at the end; an empty window is an error.
`region` (the regions drawn on the node's waveform, JSON [{"start", "end"}, ...] in seconds) with `timeline_mode` and, in FULL,
`outside_video` / `outside_audio`: with no seconds input connected, the regions replace max_frames / skip_first_frames. Priority:
connected seconds (the regions are then ignored), then the regions, then max_frames / skip_first_frames.

Regions (nodes/video_regions.py, shared with Save Video): sorted, those touching or overlapping in seconds joined, then each one is the
same window as a seconds selection -- output frames [floor(start * fps + 0.5), that + floor((end - start) * fps + 0.5)), so one region
loads exactly what it always did --, cut at the end; overlaps left by the rounding joined, never a frame twice; a region holding no frame
is left out.
No region: the whole file (or the max_frames / skip_first_frames window), in every mode. Regions set but none holding a frame: an error.
  FULL   the whole sequence, the regions' frames and audio as they are; outside them black frames (outside_video "black") or the
         source's (keep), silence (outside_audio "mute") or the source's sound (keep). keep + keep is the source itself.
  TRIM   from the first region's start to the last region's end; between the regions black frames and silence.
  MERGE  the regions' frames end to end; each region's audio cut at its first and last frame's output instants, so no sample drifts.
A black frame is a zero image of the output size; it is never decoded.

Variable frame rate: when an interval between consecutive frames differs from 1 / fps by more than one time-base tick plus a tenth of a
frame, or a frame drifts more than half a frame from i / fps (is_constant_rate), the source is VFR and is normalized to constant rate
(timeline_picks): output frame k shows the source frame on screen at k / fps -- the last one whose timestamp is at or before it -- so
frames are repeated over long gaps and dropped when they are closer than one output frame, over the whole source span (last timestamp +
last frame duration; ceil, as above). The output rate is `force_fps`, else the container's average rate; then `max_frames` and
`skip_first_frames` as above. The normalized sequence is the VIDEO everywhere: metadata, components and saves (never the VFR file's copy).
A constant-rate source keeps Pixaroma's index rules.
`custom_width` / `custom_height`: one set scales proportionally, both set scale to cover then center-crop, never stretch (PIL Lanczos).
The flips mirror the resized frame. Frames are decoded as rgb24 like Pixaroma: rotation metadata and alpha are not applied.

Audio is the real track cut to the selected frames: output frame k sits at k / fps from the first video frame's timestamp; the selection
[skip, skip + count) is that window of the file's timeline, in samples floor(t * rate + 0.5) of the first audio stream, every decoded
frame placed by its own timestamp (decode_audio: gaps become silence, overlaps keep the earlier samples). Audio starting before the
window is cut; audio starting inside it is preceded by silence, so every sound stays at its source time relative to the frames. A track
ending inside the window ends the AUDIO there, except where the selection runs past the source's end (a quantized rate): a track lasting
into the last frame is then extended with silence to the selection's end. No audio stream, or no sample inside the selection -> None,
never a silent track. The decoded audio of the whole selection is held in RAM (about 1.3 GB per hour at 48 kHz stereo float32).

The node's preview (nodes/load_video_api.py) draws the source's audio as a waveform (audio_peaks: decoded in a stream, only the peaks
kept) with the selection select_frames gives the run, as seconds on the video's timeline (selection_window).

`video_frames` (IMAGE, appended after the original nine outputs so saved links keep their indexes) is the same selection decoded at once
when `generate_video_frames` is on -- the whole batch in RAM, float32, the VIDEO then hands out that same tensor. Off (the default), no
frame is decoded for it: the output is an ExecutionBlocker, so a node fed by it stops with a message instead of receiving a fake image.

`region_plan` (appended last, same reason) is video_regions.region_plan of the run's selection: the regions and the parts left to generate,
in output frames and samples, with their outside policy -- the one plan the Regions nodes read, computed by the same selection.

`selection_mode` (socketless, last: set on the node, web/nexustools_load_video.js):
  keep     everything above: the regions are what the run keeps (FULL / TRIM / MERGE, the outside_video / outside_audio policy outside them).
  replace  the regions are what the Regions Generator replaces: always FULL; outside_video / outside_audio apply INSIDE the regions (Video
           Black: their frames black; Audio Mute: their sound silent), everything else is the source unchanged -- the same functions, the
           regions' complement passed as the kept part (replace_selection). region_plan: the regions themselves are the targets
           (video_regions.replace_plan), on the same frames and samples as Keep's, with "selection_mode": "replace".

Saving (save_to): an untouched constant-rate file is copied by ComfyUI's own VideoFromFile; a selection whose frames were generated is
encoded from that tensor; any other selection is decoded, transformed and encoded one frame at a time (_save_progressively): only a few
frames are in memory whatever its length, with ComfyUI's VideoFromComponents encoder, options and audio. An untransformed 8-bit sRGB
selection keeps the decoded yuv420p planes and their matrix (no RGB round trip): the same colors, closer to the source, other bytes than
VideoFromComponents writes; with a resize, a flip, 10 bits or HDR the frames go through RGB as there. libx264 encodes with frame threads.
Video and audio both start at 0 there, the audio's leading silence included. A file path is written through a
staging file beside it and replaced only once complete; a failed or interrupted save leaves the path as it was.
"""

import json
import math
import os
import tempfile
from fractions import Fraction
from itertools import islice

import av
import numpy as np
import torch
from PIL import Image

import comfy.model_management
import folder_paths
from comfy_api.latest import Input, InputImpl, Types, io
from comfy_execution.graph import ExecutionBlocker
from comfy_extras.nodes_audio import f32_pcm

from .audio_waveform import PEAK_COUNT
from .video_regions import RegionPlan, apply_regions, parse_regions as _parse_regions, region_audio, region_frames, region_plan, replace_plan, sample_index as _sample, selection_window

# ComfyUI's encoder settings for a VIDEO made of frames (VideoFromComponents.save_to): private, used only by _save_progressively, which
# checks them first (core_encoder), so a ComfyUI that moved them still loads videos.
try:
    from comfy_api.latest._input_impl import video_types as core_video
except ImportError:
    core_video = None
CORE_ENCODER_NAMES = ("VIDEO_COLOR_TRANSFERS", "HDR_COLOR_TRANSFERS", "BT709_NCL", "BT2020_NCL", "video_output_config", "VIDEO_ENCODERS",
                      "video_encoder_options", "set_video_color_properties")

_NODE_NAME = "Load Video - NexusTools"
VIDEO_EXTENSIONS = {"mp4", "mov", "mkv", "webm", "avi", "m4v", "gif", "mpg", "mpeg", "wmv", "flv", "ogv", "ts"}


def extension(name: str) -> str:
    return os.path.splitext(name)[1][1:].lower()


def list_videos() -> list[str]:
    """Video files of the input directory and its sub-folders, relative, with forward slashes."""
    input_dir = folder_paths.get_input_directory()
    files = []
    for root, _dirs, names in os.walk(input_dir):
        rel = os.path.relpath(root, input_dir)
        files += [name if rel == "." else os.path.join(rel, name).replace("\\", "/") for name in names if extension(name) in VIDEO_EXTENSIONS]
    return sorted(files)


def probe(path: str) -> dict:
    """Frame rate, size, frame count, first frame time and timing from the container, without decoding a frame: the video packets are
    demuxed and their timestamps sorted into presentation order, the order frames are decoded in. `timing`: "cfr" (constant rate,
    is_constant_rate), "vfr" (`vfr` then holds the timeline the selection is normalized on) or "unknown" -- frames without a timestamp,
    or fewer than two frames: read as constant rate in decode order, but no evidence that the file's own timing matches it.
    `fps`: the stream's average rate, else its guessed or base rate -- the first of them every timestamp fits when one does (FFmpeg's
    average of a Matroska file with B-frames can be off: 293/12 for 24); `stream_fps`: the stream's own (what ComfyUI's VideoFromFile goes by)."""
    with av.open(path) as container:
        if not container.streams.video:
            raise ValueError(f"{_NODE_NAME}: no video stream in {os.path.basename(path)}.")
        stream = container.streams.video[0]
        rates = [Fraction(r) for r in (stream.average_rate, stream.guessed_rate, stream.base_rate) if r and r > 0] or [Fraction(30)]
        info = {
            "fps": rates[0],
            "stream_fps": rates[0],
            "width": stream.codec_context.width or stream.width,
            "height": stream.codec_context.height or stream.height,
            "start": float(stream.start_time * stream.time_base) if stream.start_time is not None else 0.0,
            "audio": bool(container.streams.audio),
            "timing": "unknown",
            "vfr": None,
            "pts": None,  # the presented frames' timestamps in time_base ticks, sorted (presentation order); None without them
        }
        time_base = stream.time_base
        # one (pts, duration) per presented frame; the packets themselves are not kept. A discarded packet (an MP4 edit list's pre-roll,
        # before the presentation starts) is decoded by no player: stream.frames counts it, the decoder never presents it.
        stamps = []
        for packet in container.demux(stream):
            comfy.model_management.throw_exception_if_processing_interrupted()
            if packet.size and not packet.is_discard:
                stamps.append((packet.pts, packet.duration or 0))
        info["frames"] = len(stamps)
    if any(pts is None for pts, _ in stamps):
        # frames without a timestamp (Matroska cannot store negative ones): constant rate in decode order; the origin comes from the
        # first decoded frame that has one -- only the decoder knows where the frames without one belong
        with av.open(path) as container:
            for i, frame in enumerate(container.decode(container.streams.video[0])):
                comfy.model_management.throw_exception_if_processing_interrupted()
                if frame.pts is not None:
                    info["start"] = float(frame.pts * time_base) - i / float(info["fps"])
                    break
        return info
    if stamps:
        stamps.sort()
        info["start"] = float(stamps[0][0] * time_base)
    info["pts"] = [pts for pts, _ in stamps]
    if len(stamps) >= 2:
        times = [pts - stamps[0][0] for pts, _ in stamps]
        fitting = next((r for r in dict.fromkeys(rates) if is_constant_rate(times, time_base, r)), None)
        if fitting is not None:
            info["timing"] = "cfr"
            info["fps"] = fitting
        else:
            last = stamps[-1][1] or round(1 / (info["fps"] * time_base))  # its own duration, else one nominal frame
            info["timing"] = "vfr"
            info["vfr"] = (times, times[-1] + last, time_base)
    return info


def is_constant_rate(times: list[int], time_base: Fraction, fps: Fraction) -> bool:
    """Constant rate (times in time_base ticks from the first frame): every interval between consecutive frames is 1 / fps within one
    tick -- each timestamp rounded to the container's time base -- plus a tenth of a frame of capture jitter, and every frame sits within
    half a frame of i / fps, so the intervals do not drift. The intervals catch a cadence that varies while staying in phase (51 / 149 ms
    at 10 fps), the phase a slow drift of nearly regular intervals; a dropped, doubled or irregular frame breaks either."""
    scale = fps * time_base  # ticks -> frames
    num, den = scale.numerator, scale.denominator
    # |interval x fps - 1| <= one tick x fps + 1/10, multiplied by 10 x den to stay in integers
    if any(abs(10 * (b - a) * num - 10 * den) > 10 * num + den for a, b in zip(times, islice(times, 1, None))):
        return False
    return all(2 * abs(t * num - i * den) <= den for i, t in enumerate(times))


def frame_picks(count: int, native_fps: float, force_fps: float, max_frames: int, skip_first: int) -> list[int]:
    """The source frame index of every output frame: Pixaroma's resample, window and skip, computed without decoding. A forced rate covers
    the source's whole span count / native_fps: output frame k (at k / force_fps) takes the first source frame at or after it -- source
    frame i at i / native_fps -- and, past the last one's start, the last one, which lasts its whole interval."""
    if force_fps > 0:
        total = math.ceil(count * force_fps / native_fps - 1e-9)
        if max_frames:
            total = min(total, max_frames)
        picks = [min(math.ceil(k * native_fps / force_fps - 1e-9), count - 1) for k in range(total)]
    else:
        picks = list(range(count))
    if max_frames:
        picks = picks[:max_frames]
    return picks[skip_first:]


def timeline_picks(times: list[int], end: int, time_base: Fraction, fps: Fraction, max_frames: int, skip_first: int) -> list[int]:
    """The source frame index of every output frame of a VFR source normalized to `fps`: output frame k shows the frame on screen at
    k / fps (the last one whose timestamp is at or before it), over the span [0, end) of the source; then the window and the skip.
    `times` and `end` are in time_base ticks from the first frame."""
    scale = fps * time_base  # ticks -> output frames
    num, den = scale.numerator, scale.denominator
    count = -(-end * num // den)
    if max_frames:
        count = min(count, max_frames)
    picks, i = [], 0
    for k in range(count):
        while i + 1 < len(times) and times[i + 1] * num <= k * den:
            i += 1
        picks.append(i)
    return picks[skip_first:]


def select_frames(info: dict, name: str, max_frames: int, force_fps: float, skip_first_frames: int, start_seconds=None, duration_seconds=None,
                  regions=(), mode: str = "trim", black: bool = True) -> tuple[Fraction, list, int, list[tuple[int, int]]]:
    """The selection of a probed file -- the run's, and the preview's (load_video_api): (output fps, the source frame index of every output
    frame -- None for a black one --, the first output frame's index on the whole output sequence, the regions' [first, last) output frames
    on that sequence: [] without regions). Connected seconds, else the regions, replace max_frames / skip_first_frames; `mode` and
    `black` (outside_video) apply to the regions. ValueError when nothing is left -- also when regions are set but none holds a frame."""
    fps = Fraction(force_fps).limit_denominator(1000) if force_fps > 0 else info["fps"]
    seconds = start_seconds is not None or duration_seconds is not None
    if seconds:  # the seconds replace the frame window (the widgets keep their values) and the regions
        max_frames = skip_first_frames = 0
    elif regions:
        whole = frame_picks(info["frames"], float(info["fps"]), force_fps, 0, 0) if info["vfr"] is None else timeline_picks(*info["vfr"], fps, 0, 0)
        frames = region_frames(regions, fps, len(whole))
        if not frames:
            raise ValueError(f"{_NODE_NAME}: no region holds a frame of {name} ({len(whole) / float(fps):.3f} s): they are too short or outside the video. "
                             "Draw the regions again on the waveform, or remove them to load the whole video.")
        return fps, *apply_regions(whole, frames, mode, black), frames
    if info["vfr"] is None:
        picks = frame_picks(info["frames"], float(info["fps"]), force_fps, max_frames, skip_first_frames)
    else:
        picks = timeline_picks(*info["vfr"], fps, max_frames, skip_first_frames)
    total = len(picks)
    first = skip_first_frames
    if seconds:
        first = 0 if start_seconds is None else max(math.floor(start_seconds * fps + 0.5), 0)
        picks = picks[first:] if duration_seconds is None else picks[first:first + max(math.floor(duration_seconds * fps + 0.5), 0)]
        if not picks:
            raise ValueError(f"{_NODE_NAME}: the selection starting at {first / float(fps):.3f} s is empty or outside {name} ({total / float(fps):.3f} s). "
                             "Check the start_seconds / duration_seconds inputs.")
    elif not picks:
        raise ValueError(f"{_NODE_NAME}: Skip first frames ({skip_first_frames}) removed every loaded frame of {name}. Lower it, or raise Max frames.")
    return fps, picks, first, []


def source_span(info: dict) -> float:
    """The video's length in seconds from its first frame: the whole source the preview's waveform shows."""
    if info["vfr"] is not None:
        _, end, time_base = info["vfr"]
        return float(end * time_base)
    return info["frames"] / float(info["fps"])


def selection_audio(path: str, info: dict, fps: Fraction, picks: list, first: int, frames: list[tuple[int, int]], mute: bool) -> dict | None:
    """The AUDIO of a selection (select_frames), None without one: the file's track over selection_window, cut by decode_audio. With
    regions (`frames`): silence outside them when `mute` (FULL / TRIM); in MERGE the regions' audio end to end, each piece starting at its
    first frame's sample and as long as its frames last on the output (a piece whose track ended early filled with silence), so the audio
    never drifts from the frames; the last piece runs to the window's end, as one region's audio always did."""
    if not info["audio"]:
        return None
    start, end = (info["start"] + t for t in selection_window(fps, picks, first, frames))
    if info["vfr"] is None:
        last_frame, source_end = (info["frames"] - 1) / float(info["fps"]), info["frames"] / float(info["fps"])
    else:
        times, span, time_base = info["vfr"]
        last_frame, source_end = float(times[-1] * time_base), float(span * time_base)
    # a selection running past the source's end (a quantized rate): a track lasting into the last frame is extended with silence
    audio = decode_audio(path, start, end, info["start"] + last_frame if end > info["start"] + source_end + 1e-9 else None)
    if audio is None:
        return None
    return {"waveform": region_audio(audio["waveform"], audio["sample_rate"], info["start"], fps, picks, first, frames, mute), "sample_rate": audio["sample_rate"]}


def audio_peaks(path: str, origin: float, span: float, count: int = PEAK_COUNT) -> list[float] | None:
    """Peak amplitude (all channels) of `count` equal slices of the first audio stream over [origin, origin + span) seconds of the file's
    timeline -- the video's, from its first frame: what the preview's waveform draws. Decoded frame by frame (the video packets are only
    read past, never decoded) and never held: only the peaks are kept. None without an audio stream, or without a sample in the span."""
    peaks = torch.zeros(count)
    found = False
    with av.open(path) as container:
        if not container.streams.audio or span <= 0:
            return None
        stream = container.streams.audio[0]
        channels = stream.channels
        for frame in container.decode(streams=stream.index):
            comfy.model_management.throw_exception_if_processing_interrupted()
            if frame.pts is None:
                continue
            t0 = frame.time - origin
            if t0 >= span:
                break
            buf = f32_pcm(torch.from_numpy(frame.to_ndarray()))
            if buf.shape[0] != channels:
                buf = buf.view(-1, channels).t()
            level = buf.abs().amax(0).float()
            slot = ((t0 + torch.arange(level.shape[0]) / frame.sample_rate) * (count / span)).floor().long()
            inside = (slot >= 0) & (slot < count)
            if inside.any():
                found = True
                peaks.scatter_reduce_(0, slot[inside], level[inside], "amax")
    return [round(v, 4) for v in peaks.tolist()] if found else None


def output_size(width: int, height: int, custom_width: int, custom_height: int) -> tuple[int, int]:
    if custom_width and custom_height:
        return custom_width, custom_height
    if custom_width:
        return custom_width, max(1, round(height * custom_width / width))
    if custom_height:
        return max(1, round(width * custom_height / height)), custom_height
    return width, height


def _scale(frame: np.ndarray, width: int, height: int) -> np.ndarray:
    if (width, height) == (frame.shape[1], frame.shape[0]):
        return frame
    return np.array(Image.fromarray(frame).resize((width, height), Image.LANCZOS))


def resize(frame: np.ndarray, custom_width: int, custom_height: int) -> np.ndarray:
    height, width = frame.shape[:2]
    if not (custom_width and custom_height):
        return _scale(frame, *output_size(width, height, custom_width, custom_height))
    scale = max(custom_width / width, custom_height / height)
    cover_width, cover_height = max(custom_width, round(width * scale)), max(custom_height, round(height * scale))
    x, y = (cover_width - custom_width) // 2, (cover_height - custom_height) // 2
    return _scale(frame, cover_width, cover_height)[y:y + custom_height, x:x + custom_width]


def iter_frames(path: str, picks: list, custom_width: int, custom_height: int, flip_horizontal: bool, flip_vertical: bool, size: tuple[int, int],
                raw: bool = False):
    """Each picked source frame, transformed (uint8 [H, W, 3]), with the number of output frames it fills (a forced frame rate repeats one);
    a None pick is a black frame of the output `size` (width, height), never decoded. The decode stops after the last pick. A decoder
    presenting fewer frames than the probe indexed is an error, never a shorter video. `raw`: the decoded av.VideoFrame itself, untransformed,
    and None for a black frame."""
    black = None if raw else np.zeros((size[1], size[0], 3), np.uint8)

    def blacks():  # the black frames from pick k on, as one run
        nonlocal k
        start = k
        while k < len(picks) and picks[k] is None:
            k += 1
        return k - start

    k = presented = 0
    with av.open(path) as container:
        stream = container.streams.video[0]
        stream.thread_type = "AUTO"
        for i, frame in enumerate(container.decode(stream)):
            if repeats := blacks():
                yield black, repeats
            if k == len(picks):
                break
            presented = i + 1
            comfy.model_management.throw_exception_if_processing_interrupted()
            if picks[k] != i:
                continue
            if raw:
                image = frame
            else:
                image = resize(frame.to_ndarray(format="rgb24"), custom_width, custom_height)
                if flip_horizontal:
                    image = image[:, ::-1]
                if flip_vertical:
                    image = image[::-1]
                image = np.ascontiguousarray(image)
            repeats = 0
            while k < len(picks) and picks[k] == i:
                repeats += 1
                k += 1
            yield image, repeats
    if repeats := blacks():  # after the last decoded pick
        yield black, repeats
    if k < len(picks):
        raise ValueError(f"{_NODE_NAME}: the decoder presented {presented} frames of {os.path.basename(path)} where {max(p for p in picks if p is not None) + 1} were indexed; "
                         "the file may be damaged.")


def decode_frames(path: str, picks: list, custom_width: int, custom_height: int, flip_horizontal: bool, flip_vertical: bool, size: tuple[int, int]) -> torch.Tensor:
    """IMAGE [N, H, W, 3] float32 of the picked source frames (None: black)."""
    frames = []
    for image, repeats in iter_frames(path, picks, custom_width, custom_height, flip_horizontal, flip_vertical, size):
        frames += [image] * repeats  # a repeated frame: one array, several slots
    if not frames:
        raise ValueError(f"{_NODE_NAME}: no frames could be read from {os.path.basename(path)}. The file may be corrupt or in an unsupported format.")
    images = torch.empty((len(frames), *frames[0].shape), dtype=torch.float32)
    for j in range(len(frames)):
        images[j] = torch.from_numpy(frames[j])
        frames[j] = None
    return images.div_(255.0)


def decode_audio(path: str, start: float, end: float, extend_from: float | None = None) -> dict | None:
    """The first audio stream over [start, end) seconds of the file's timeline as AUDIO (decoded like core Load Audio), None when no audio
    sample falls inside. Every decoded frame is placed by its own timestamp:
      - within one timestamp tick of where the previous frame ended (rounding): right after it;
      - later: after the silence of the gap (also before a track that starts inside the window);
      - earlier, overlapping the previous frame: its overlapping head is dropped, the samples already placed are kept;
      - more than one frame earlier (a timestamp reset), or without a timestamp: right after the previous frame.
    A track ending inside the window ends the AUDIO there, unless it lasts until `extend_from` (the last video frame's time): then it is
    extended with silence to the window's end, the part of the last frame's display a quantized frame rate adds past the source's end.
    Written straight into one tensor of the window's size."""
    waveform, filled = None, 0  # filled: window samples written (silences included)
    with av.open(path) as container:
        stream = container.streams.audio[0]
        channels = stream.channels
        rate = stream.codec_context.sample_rate
        tick = max(1, math.ceil(rate * stream.time_base)) if stream.time_base else 1  # one timestamp tick, in samples
        first, last = _sample(start, rate), _sample(end, rate)  # sample positions on the file's timeline
        cursor = None  # where the previous frame ended
        for frame in container.decode(streams=stream.index):
            comfy.model_management.throw_exception_if_processing_interrupted()
            at = _sample(frame.time, rate) if frame.pts is not None else None
            if cursor is None:
                position = at or 0
            elif at is None or abs(at - cursor) <= tick or at < cursor - frame.samples:
                position = cursor
            else:
                position = at
            if position >= last:
                break
            begin, stop = max(position, first, position if cursor is None else cursor), min(position + frame.samples, last)
            if stop > begin:
                buf = f32_pcm(torch.from_numpy(frame.to_ndarray()))
                if buf.shape[0] != channels:
                    buf = buf.view(-1, channels).t()
                if waveform is None:
                    waveform = torch.empty((channels, last - first), dtype=buf.dtype)  # what lies past the audio's end is never written
                if begin - first > filled:  # silence: before the track, or a gap
                    waveform[:, filled:begin - first] = 0
                waveform[:, begin - first:stop - first] = buf[:, begin - position:stop - position]
                filled = stop - first
            cursor = position + frame.samples if cursor is None else max(cursor, position + frame.samples)
    if waveform is None:
        return None
    if extend_from is not None and cursor >= _sample(extend_from, rate):
        waveform[:, filled:] = 0
        filled = waveform.shape[1]
    if filled < waveform.shape[1]:  # the track ended inside the window
        waveform = waveform[:, :filled].clone()
    return {"waveform": waveform.unsqueeze(0), "sample_rate": rate}


def core_encoder():
    """ComfyUI's private encoder helpers _save_progressively reuses, or an error naming what changed and what still saves."""
    missing = [name for name in CORE_ENCODER_NAMES if not hasattr(core_video, name)]
    if missing:
        raise RuntimeError(f"{_NODE_NAME}: this ComfyUI version no longer has the encoder helpers a transformed video is saved with "
                           f"({', '.join(missing)} in comfy_api.latest._input_impl.video_types). Update ComfyUI-NexusTools. Meanwhile an "
                           "untouched video still saves, and so does a selection with generate_video_frames on.")
    return core_video


BT601_NCL = 6  # SMPTE 170M: FFmpeg's matrix for a yuv frame not tagged BT.709 (unspecified, BT.470BG and SMPTE 170M alike)


def yuv_matrix(frame) -> int | None:
    """The matrix a decoded frame's planes are read in when it becomes RGB (to_ndarray: BT.709 when tagged so, else BT.601): BT709_NCL or
    BT601_NCL, the tag its planes keep as they are in a yuv420p encode. None when they cannot be kept: another pixel format (10-bit,
    yuvj420p), full range, another matrix (BT.2020 ...), an odd size."""
    if frame.format.name != "yuv420p" or frame.color_range not in (0, 1) or frame.width % 2 or frame.height % 2:  # unspecified or limited range
        return None
    return 1 if frame.colorspace == 1 else BT601_NCL if frame.colorspace in (2, 5, 6) else None


def first_frame_matrix(path: str) -> int | None:
    """yuv_matrix of the file's first decoded frame: the matrix of a pass-through encode, None for none."""
    with av.open(path) as container:
        frame = next(container.decode(container.streams.video[0]), None)
        return None if frame is None else yuv_matrix(frame)


def parse_regions(text) -> list[tuple[float, float]]:
    """The `region` widget (video_regions.parse_regions)."""
    return _parse_regions(text, _NODE_NAME)


class LoadedVideo(Input.Video):
    """A selection of a video file. Size, rate and length come from the selection; get_components decodes it on every call."""

    def __init__(self, path, picks, fps, size, custom_size, flips, audio, whole, images=None):
        self.path = path
        self.picks = picks
        self.fps = fps
        self.size = size
        self.custom_size = custom_size
        self.flips = flips
        self.audio = audio
        self.whole = whole  # the file itself, untouched: saved by stream copy
        self.images = images  # the selection already decoded for the node's video_frames output (the same tensor), else None

    def get_components(self) -> Types.VideoComponents:
        images = self.images if self.images is not None else decode_frames(self.path, self.picks, *self.custom_size, *self.flips, self.size)
        return Types.VideoComponents(images=images, frame_rate=self.fps, audio=self.audio)

    def save_to(self, path, format=Types.VideoContainer.AUTO, codec=Types.VideoCodec.AUTO, metadata=None, bit_depth=None, crf=None, color_space=None, preset=None):
        """A file path is written through a staging file beside it (same extension: AUTO picks the same format), moved onto `path` only
        once complete: a failed or interrupted save leaves `path` as it was and removes the staging file. A writable stream is written
        directly; it cannot be rolled back."""
        options = dict(format=format, codec=codec, metadata=metadata, bit_depth=bit_depth, crf=crf, color_space=color_space, preset=preset)
        if not isinstance(path, (str, os.PathLike)):
            return self._save(path, options)
        fd, staging = tempfile.mkstemp(dir=os.path.dirname(os.path.abspath(path)), prefix=".nexustools_save_", suffix=os.path.splitext(path)[1])
        os.close(fd)
        try:
            self._save(staging, options)
            os.replace(staging, path)
        finally:
            if os.path.exists(staging):
                os.remove(staging)

    def _save(self, path, options):
        if self.whole or self.images is not None:
            source = InputImpl.VideoFromFile(self.path) if self.whole else InputImpl.VideoFromComponents(self.get_components())
            return source.save_to(path, **options)
        return self._save_progressively(path, *options.values())

    def _save_progressively(self, path, format, codec, metadata, bit_depth, crf, color_space, preset):
        """VideoFromComponents.save_to's encoder, options and audio (bit depth 8 and sRGB by default), fed one decoded frame at a time.
        `path` is a file path or a writable binary stream, as ComfyUI passes it.
        Untransformed 8-bit sRGB (no resize, no flip): the decoded yuv420p planes go to the encoder as they are, in the matrix the VIDEO's
        own RGB frames are read with (yuv_matrix) and tagged with it: the colors of an encode of those frames, without the loss and the cost
        of their RGB round trip. A frame that cannot pass so (another format, range or matrix) goes through RGB into that matrix. Otherwise
        every frame goes through RGB, as VideoFromComponents encodes it."""
        core_video = core_encoder()
        color_space = "sRGB" if color_space is None else color_space
        if color_space not in core_video.VIDEO_COLOR_TRANSFERS:
            raise ValueError(f"Unsupported video color space: {color_space}")
        open_kwargs, output_format, output_codec = core_video.video_output_config(path, format, codec)
        is_10bit = (8 if bit_depth is None else bit_depth) >= 10
        pix_fmt = "yuv420p10le" if is_10bit else "yuv420p"
        dst_colorspace = core_video.BT2020_NCL if color_space in core_video.HDR_COLOR_TRANSFERS else core_video.BT709_NCL
        untransformed = not is_10bit and color_space == "sRGB" and self.custom_size == (0, 0) and not any(self.flips)
        matrix = first_frame_matrix(self.path) if untransformed else None
        dst_colorspace = matrix or dst_colorspace
        width, height = self.size
        black = np.full((height * 3 // 2, width), 128, np.uint8)  # yuv420p planes: Y 16, U and V 128
        black[:height] = 16
        frame_rate = Fraction(round(self.fps * 1000), 1000)

        def video_frame(image):  # a new frame each time: the encoder owns the one it was given
            if matrix is None:
                pixels = image.astype(np.uint16) * 257 if is_10bit else image  # VideoFromComponents: value * 65535, here exactly value * 257
                frame = av.VideoFrame.from_ndarray(pixels, format="rgb48le" if is_10bit else "rgb24").reformat(format=pix_fmt, dst_colorspace=dst_colorspace)
            elif image is None:
                frame = av.VideoFrame.from_ndarray(black, format="yuv420p")
            elif yuv_matrix(image) == matrix and (image.width, image.height) == self.size:
                frame = av.VideoFrame.from_ndarray(image.to_ndarray(), format="yuv420p")  # no timestamp of the source's
            else:
                frame = av.VideoFrame.from_ndarray(image.to_ndarray(format="rgb24"), format="rgb24").reformat(format=pix_fmt, dst_colorspace=dst_colorspace)
            core_video.set_video_color_properties(frame, color_space)
            frame.colorspace = dst_colorspace
            return frame

        with av.open(path, **open_kwargs) as output:
            for key, value in (metadata or {}).items():
                output.metadata[key] = json.dumps(value)
            video_stream = output.add_stream(core_video.VIDEO_ENCODERS[output_codec], rate=frame_rate)
            video_stream.width, video_stream.height = self.size
            video_stream.pix_fmt = pix_fmt
            video_stream.options = core_video.video_encoder_options(output_codec, crf, preset)
            core_video.set_video_color_properties(video_stream.codec_context, color_space)
            video_stream.codec_context.colorspace = dst_colorspace
            if video_stream.codec_context.name == "libx264":
                video_stream.codec_context.thread_type = "FRAME"  # x264's frame threads (FFmpeg's own default): faster than slices, same settings
            audio_stream = None
            if self.audio is not None:
                source_rate = int(self.audio["sample_rate"])
                audio_rate = 48000 if output_format == Types.VideoContainer.WEBM else source_rate
                waveform = self.audio["waveform"][0, :, :math.ceil(source_rate / frame_rate * len(self.picks))]
                layout = {1: "mono", 2: "stereo", 6: "5.1"}.get(waveform.shape[0], "stereo")
                audio_stream = output.add_stream("libopus" if output_format == Types.VideoContainer.WEBM else "aac", rate=audio_rate, layout=layout)

            for image, repeats in iter_frames(self.path, self.picks, *self.custom_size, *self.flips, self.size, raw=matrix is not None):
                for _ in range(repeats):
                    output.mux(video_stream.encode(video_frame(image)))
            output.mux(video_stream.encode(None))

            if audio_stream is not None:
                frame = av.AudioFrame.from_ndarray(waveform.float().cpu().contiguous().numpy(), format="fltp", layout=layout)
                frame.sample_rate = source_rate
                frame.pts = 0
                resampler = av.audio.resampler.AudioResampler(format="fltp", layout=layout, rate=audio_rate) if audio_rate != source_rate else None
                for chunk in [frame] if resampler is None else resampler.resample(frame) + resampler.resample(None):
                    output.mux(audio_stream.encode(chunk))
                output.mux(audio_stream.encode(None))

    def get_stream_source(self):
        return self.path if self.whole else super().get_stream_source()

    def as_trimmed(self, start_time=None, duration=None, strict_duration=False):
        """Same rules as core VideoFromFile: frames at k / fps in [start, start + duration), negative start from the end, duration 0 = to the end."""
        fps = float(self.fps)
        count = len(self.picks)
        start = start_time or 0.0
        if start < 0:
            start = max(count / fps + start, 0.0)
        first = min(math.ceil(start * fps - 1e-6), count)
        last = min(math.ceil((start + duration) * fps - 1e-6), count) if duration else count
        if last <= first or (strict_duration and duration and (last - first) / fps < duration - 1e-6):
            return None
        audio = None
        if self.audio is not None:
            rate = self.audio["sample_rate"]
            waveform = self.audio["waveform"][..., _sample(first / fps, rate):_sample(last / fps, rate)]
            if waveform.shape[-1]:
                audio = {"waveform": waveform.clone(), "sample_rate": rate}
        return LoadedVideo(self.path, self.picks[first:last], self.fps, self.size, self.custom_size, self.flips, audio, False)

    def get_dimensions(self) -> tuple[int, int]:
        return self.size

    def get_frame_count(self) -> int:
        return len(self.picks)

    def get_frame_rate(self) -> Fraction:
        return self.fps

    def get_duration(self) -> float:
        return len(self.picks) / float(self.fps)


def replace_selection(info: dict, name: str, max_frames: int, force_fps: float, skip_first_frames: int, start_seconds, duration_seconds, regions,
                      black: bool) -> tuple:
    """Replace: (fps, picks, first, the regions' frames, their complement), select_frames' FULL sequence with the regions' own frames black
    (None) under Video Black. The complement is the part kept as it is: what Keep's FULL keeps."""
    fps, whole, first, frames = select_frames(info, name, max_frames, force_fps, skip_first_frames, start_seconds, duration_seconds, regions, "full", False)
    picks = list(whole)
    if black:
        for a, b in frames:
            picks[a - first:b - first] = [None] * (b - a)
    edges = [first] + [k for a, b in frames for k in (a, b)] + [first + len(picks)]
    kept = [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b > a]
    return fps, picks, first, frames, kept


def run_selection(info: dict, name: str, max_frames: int, force_fps: float, skip_first_frames: int, start_seconds, duration_seconds, region,
                  timeline_mode: str, outside_video: str, outside_audio: str, selection_mode: str) -> tuple:
    """A run's selection: (fps, picks, first, the regions' frames (Replace; None in Keep), the frames kept, mute) -- what its outputs are
    made of. The live audio of the page (nodes/load_video_api.py, run_audio) takes the same."""
    black = outside_video == "black"
    if selection_mode == "replace":
        fps, picks, first, selected, kept = replace_selection(info, name, max_frames, force_fps, skip_first_frames, start_seconds, duration_seconds,
                                                              parse_regions(region), black)
        return fps, picks, first, selected, kept, outside_audio == "mute"
    fps, picks, first, kept = select_frames(info, name, max_frames, force_fps, skip_first_frames, start_seconds, duration_seconds, parse_regions(region),
                                            timeline_mode, black)
    return fps, picks, first, None, kept, timeline_mode != "full" or outside_audio == "mute"


def run_audio(path: str, info: dict, fps: Fraction, picks: list, first: int, selected, kept: list, mute: bool) -> dict | None:
    """A run's `audio` output for its selection (run_selection), None without an audio stream."""
    audio = selection_audio(path, info, fps, picks, first, kept, mute)
    if selected and audio and mute and not kept:  # Replace, every frame selected: region_audio has no kept part to silence around
        audio = {"waveform": torch.zeros_like(audio["waveform"]), "sample_rate": audio["sample_rate"]}
    return audio


class LoadVideoNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_LoadVideo",
            display_name="Load Video - NexusTools",
            category="NexusTools/Video",
            search_aliases=["load video", "import video", "video file", "open video"],
            inputs=[
                io.Combo.Input("video", options=list_videos(), tooltip="A video file from the ComfyUI input folder (sub-folders included)."),
                io.Boolean.Input("flip_horizontal", default=False, tooltip="Mirror every frame left to right."),
                io.Boolean.Input("flip_vertical", default=False, tooltip="Mirror every frame top to bottom."),
                io.Int.Input("max_frames", default=0, min=0, max=100000,
                             tooltip="How many frames to load from the start (after Force FPS). 0 = all. Skip first frames then trims the front of these."),
                io.Float.Input("force_fps", default=0.0, min=0.0, max=240.0, step=1.0,
                               tooltip="Force a steady frame rate by dropping or repeating frames. 0 = the video's own rate. The audio is not resampled."),
                io.Int.Input("skip_first_frames", default=0, min=0, max=100000, tooltip="Frames removed from the start of the loaded window. The audio follows."),
                io.Int.Input("custom_width", default=0, min=0, max=8192,
                             tooltip="0 = original. Width only or height only: proportional. Both: fill that size and crop the overflow, never stretched."),
                io.Int.Input("custom_height", default=0, min=0, max=8192,
                             tooltip="0 = original. Width only or height only: proportional. Both: fill that size and crop the overflow, never stretched."),
                # optional: API prompts written before it existed still run (off)
                io.Boolean.Input("generate_video_frames", default=False, optional=True,
                                 tooltip="Also output the selection as an IMAGE batch (video_frames). Every frame is decoded into RAM at once (width x height x 3 x 4 bytes per frame): long or large videos need a lot of memory. Off: video_frames stops the nodes it feeds with a message."),
                io.Float.Input("start_seconds", optional=True, force_input=True,
                               tooltip="Selection start (seconds, after Force FPS). Connected: the selection is set in seconds and Max frames / Skip first frames are ignored."),
                io.Float.Input("duration_seconds", optional=True, force_input=True,
                               tooltip="Selection length (seconds). Connected: the selection is set in seconds and Max frames / Skip first frames are ignored."),
                # optional and last: workflows and API prompts written before them still run (no region; one region: extracted, TRIM)
                io.String.Input("region", default="[]", optional=True, socketless=True,
                                tooltip="The regions drawn on the waveform (JSON, seconds). Set, they are the selection (Max frames / Skip first frames ignored); connected start / duration inputs win over them."),
                io.Combo.Input("timeline_mode", options=["full", "trim", "merge"], default="full", optional=True, socketless=True,
                               tooltip="With regions. FULL: the whole video, outside the regions as outside_video / outside_audio say. TRIM: first region start to last region end, black and silent between. MERGE: the regions end to end."),
                io.Combo.Input("outside_video", options=["black", "keep"], default="black", optional=True, socketless=True,
                               tooltip="FULL with regions: the frames outside the regions black, or kept."),
                io.Combo.Input("outside_audio", options=["mute", "keep"], default="mute", optional=True, socketless=True,
                               tooltip="FULL with regions: the audio outside the regions silent, or kept."),
                io.Combo.Input("selection_mode", options=["keep", "replace"], default="keep", optional=True, socketless=True,
                               tooltip="Keep: the regions are what the run loads. Replace: the regions are what Regions Generator replaces; FULL, "
                                       "and the Video / Audio policy applies inside them."),
            ],
            outputs=[
                io.Video.Output("video", tooltip="The selection as a VIDEO; its frames are decoded only by the nodes that use them."),
                io.Audio.Output("audio", tooltip="The real soundtrack of the selection, in sync with the video. None when the file has no audio."),
                io.String.Output("filename", tooltip="The file name without folder or extension."),
                io.String.Output("filename_ext", tooltip="The file name with its extension, without folder."),
                io.Int.Output("width", tooltip="Frame width after resizing."),
                io.Int.Output("height", tooltip="Frame height after resizing."),
                io.Float.Output("fps", tooltip="Frame rate of the selection (Force FPS when set)."),
                io.Int.Output("frame_count", tooltip="Number of frames in the selection."),
                io.Float.Output("duration", tooltip="Length of the selection in seconds."),
                io.Image.Output("video_frames", tooltip="The selection as an IMAGE batch, only when generate_video_frames is on (whole batch in RAM)."),
                RegionPlan.Output("region_plan", tooltip="The regions and the parts left to generate (outside them in FULL, between them in TRIM), in frames and samples of this selection, for the Regions nodes."),
            ],
        )

    @classmethod
    def execute(cls, video, flip_horizontal, flip_vertical, max_frames, force_fps, skip_first_frames, custom_width, custom_height, generate_video_frames=False,
                start_seconds=None, duration_seconds=None, region="[]", timeline_mode="trim", outside_video="black", outside_audio="mute",
                selection_mode="keep") -> io.NodeOutput:
        # no timeline_mode: a prompt written before the modes, its one region extracted as it always was
        path = folder_paths.get_annotated_filepath(video)
        name = os.path.basename(path)
        if extension(name) not in VIDEO_EXTENSIONS:
            raise ValueError(f"{_NODE_NAME}: {name!r} is not a supported video file ({', '.join(sorted(VIDEO_EXTENSIONS))}).")
        info = probe(path)
        black, replace = outside_video == "black", selection_mode == "replace"
        fps, picks, first, selected, kept, mute = run_selection(info, name, max_frames, force_fps, skip_first_frames, start_seconds, duration_seconds, region,
                                                                timeline_mode, outside_video, outside_audio, selection_mode)
        audio = run_audio(path, info, fps, picks, first, selected, kept, mute)
        width, height = output_size(info["width"], info["height"], custom_width, custom_height)
        # only a confirmed constant-rate file is stream-copied: a VFR one is its normalized selection everywhere (metadata, components,
        # save), and an unknown timing gives no evidence the copy would match the selection described. A sound silenced outside the
        # regions (inside them in Replace) is no longer the file's. ComfyUI saves the file itself at the stream's rate: only when that is the
        # one its timestamps fit.
        silenced = info["audio"] and mute and (selected if replace else kept and kept != [(0, len(picks))])
        whole = info["timing"] == "cfr" and info["fps"] == info["stream_fps"] and picks == list(range(info["frames"])) and not (force_fps or custom_width or custom_height or flip_horizontal or flip_vertical or silenced)
        frames = decode_frames(path, picks, custom_width, custom_height, flip_horizontal, flip_vertical, (width, height)) if generate_video_frames else None
        loaded = LoadedVideo(path, picks, fps, (width, height), (custom_width, custom_height), (flip_horizontal, flip_vertical), audio, whole, frames)
        if frames is None:
            frames = ExecutionBlocker(f"{_NODE_NAME}: video_frames is off. Turn on generate_video_frames (Advanced mode) to output the frames as IMAGE, or use the video output.")
        rate = audio["sample_rate"] if audio else None
        plan = replace_plan(fps, picks, first, selected, black, mute, info["start"], rate) if replace else region_plan(fps, picks, first, kept, timeline_mode, black, mute, info["start"], rate)
        return io.NodeOutput(loaded, audio, os.path.splitext(name)[0], name, width, height, float(fps), len(picks), loaded.get_duration(), frames, plan)

    @classmethod
    def fingerprint_inputs(cls, video, **kwargs):  # ComfyUI passes every input; only the file's identity is not in the cache key already
        st = os.stat(folder_paths.get_annotated_filepath(video))
        return f"{st.st_mtime_ns}:{st.st_size}"

    @classmethod
    def validate_inputs(cls, video):
        if not folder_paths.exists_annotated_filepath(video):
            return f"Video not found: {video}"
        return True
