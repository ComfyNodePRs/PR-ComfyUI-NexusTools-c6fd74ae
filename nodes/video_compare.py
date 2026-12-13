"""Video Compare - NexusTools: two sources compared in the node's own player (web/nexustools_video_compare.js), and ONE of them sent on.

Each side (A, B) is one VIDEO (video_x) or one IMAGE batch (video_frames_x, at fps_x), with an optional AUDIO (audio_x):
  VIDEO            the VIDEO object itself, sent as it came: never copied, trimmed, re-encoded or rebuilt from a preview.
  VIDEO + AUDIO    a VIDEO made of the VIDEO's frames (decoded: in RAM), its own frame rate and the AUDIO instead of its sound.
  IMAGE (+ AUDIO)  a VIDEO made of the frames at fps_x, with the AUDIO or silent.
Built VIDEOs are ComfyUI's own VideoFromComponents (core Create Video's): nothing is cut, looped, stretched or resampled here; as for any
such VIDEO, ComfyUI's encoder ends the sound at the last frame when it is saved (the preview too: audio_beyond in the meta says how much).
VIDEO with IMAGE, or AUDIO without a picture, stops the run with the reason. Comparison settings (offset, regions, modes) never reach it.
Video A is the reference: B's display aspect ratio must match A's within AR_TOLERANCE (rounding of the dimensions), else the run fails
with the two shapes named. Resolution, frame rate and duration may differ.

Previews: each VIDEO is written once to ComfyUI's temp folder as an MP4 the browser plays (VIDEO.save_to with MP4 / H.264: a stream copy
for a file-backed H.264 MP4, an encode otherwise). A preview is reused while its source is the same -- the same file (path, size, mtime,
trim window) or the same live VIDEO object -- and at most _PREVIEW_KEEP of them are kept: an older one is deleted. Its meta: size, frame
rate, frame count, the video stream's and the container's durations, audio rate / channels, audio peaks (load_video.audio_peaks: the audio
alone is decoded, never the frames) and its RMS level (Volume Match).

gate (socketless): Pass returns the VIDEO chosen by pass_choice (socketless) at once. Pause is a NexusTools gate (web/nexustools_pause.js):
the run makes the previews, keeps what each side's VIDEO is made from as a SESSION (below) and ENDS; what reads this node's output is held
back by the planner (a headless run without it gets an ExecutionBlocker). Send A / Send B (web/nexustools_video_compare.js) queue the
internal Send node in this node's place (the shared Continue builder): it returns that side's VIDEO from the session -- the run's own VIDEO
object, or the VIDEO built again the same way -- and the downstream runs. pass_choice is never touched.

Sessions: token -> {owner, sides, stamps, held bytes}. What a side keeps: a VIDEO (no AUDIO) the object itself; VIDEO + AUDIO the VIDEO and
the AUDIO (the frames are decoded again at Send: never pinned in RAM between the run and the Send); IMAGE (+ AUDIO) the tensors themselves
(the upstream's: no copy). A file-backed VIDEO is checked unchanged at Send (path, size, mtime, trim). One session per owner ("<workflow
id>|<node id>"): a newer run of that node, Pass or Pause, drops the older one; at most _SESSION_KEEP sessions and _SESSION_BYTES of kept
tensors (a VIDEO made of frames counted too) -- the oldest go first, never one a queued Send names. A Send never consumes its session: it can
be sent again (after a failed downstream, the other side), and a later gate's Continue replays it (the resume chain). ComfyUI restarted:
none left, the Send says so.
"""

import asyncio
import io as _io
import math
import os
import secrets
import tempfile
import threading
import weakref
from fractions import Fraction

import av
import torch

import comfy.model_management
import folder_paths
from comfy_api.latest import io, Input, InputImpl, Types
from comfy_execution.graph_utils import ExecutionBlocker

from .audio_input import audio_input
from .checkpoint_files import generation
from .load_video import audio_peaks, probe

_NODE_NAME = "Video Compare - NexusTools"
NODE_ID = "NexusTools_VideoCompare"
SEND_NODE_ID = "NexusTools_InternalVideoCompareSend"
UI_KEY = "nexustools_video_compare"
AR_TOLERANCE = 0.01  # relative: dimensions rounded to even numbers (1918x1080 vs 1920x1080: 0.1 %) pass, 4:3 vs 16:9 or portrait fail
_PREFIX = "nexustools_video_compare_"
_PREVIEW_KEEP = 16
_SESSION_KEEP = 4
_SESSION_BYTES = 8 << 30
SESSION_GONE = (f"{_NODE_NAME}: the compared sources are no longer available (ComfyUI restarted, or a newer run of this Video Compare "
                "replaced them). Run the workflow again.")
PAUSED = f"{_NODE_NAME}: paused. Choose Send A or Send B on the node."

# token -> {"owner", "sides": {"a": recipe, "b": recipe}, "stamps": {"a", "b"}, "bytes"}: newest last, always under _session_lock
_sessions = {}
_session_lock = threading.Lock()
# source key -> (preview file name, meta, weakrefs to the objects the key names by id): newest last
_previews = {}
_preview_lock = threading.Lock()  # two Video Compare nodes of one prompt may write previews at once (asyncio.to_thread)


def aspect_problem(a: tuple[int, int], b: tuple[int, int]) -> str | None:
    """None when B's display shape matches A's within AR_TOLERANCE; else the reason, for the error."""
    ra, rb = a[0] / a[1], b[0] / b[1]
    if abs(ra - rb) / ra <= AR_TOLERANCE:
        return None
    return (f"{_NODE_NAME}: Video B ({b[0]}x{b[1]}, {rb:.3f}:1) does not have the aspect ratio of Video A ({a[0]}x{a[1]}, {ra:.3f}:1). "
            "The two videos must have the same shape; nothing is cropped or stretched.")


def _source_key(video):
    """What identifies a VIDEO's content without reading it: a file (with its trim window) or the live object. -> (key, objects named by id)"""
    source = video.get_stream_source()
    if isinstance(source, str) and os.path.isfile(source):
        stat = os.stat(source)
        return ("file", os.path.abspath(source), stat.st_size, stat.st_mtime_ns, tuple(video.get_active_trim_window()), type(video).__name__), ()
    return ("object", id(video)), (video,)


def _recipe(side: str, video, frames, audio, fps: float) -> tuple:
    """What one side's VIDEO is made from (see the module docstring): ("video", VIDEO) | ("dub", VIDEO, AUDIO) | ("frames", IMAGE, AUDIO
    or None, rate)."""
    if video is not None and frames is not None:
        raise ValueError(f"{_NODE_NAME}: video_{side} and video_frames_{side} are both connected. Connect one picture source for Video {side.upper()}.")
    if video is None and frames is None:
        alone = f" audio_{side} alone has no picture to compare." if audio is not None else ""
        raise ValueError(f"{_NODE_NAME}: Video {side.upper()} has no picture. Connect video_{side} (a VIDEO) or video_frames_{side} (an IMAGE batch).{alone}")
    if frames is None and audio is None:
        return ("video", video)
    if audio is not None:
        audio = audio_input(_NODE_NAME, audio)
    if frames is None:
        return ("dub", video, audio)
    if not torch.is_tensor(frames) or frames.dim() != 4 or frames.shape[0] == 0:
        raise ValueError(f"{_NODE_NAME}: video_frames_{side} is not a batch of frames (IMAGE [frames, height, width, channels]).")
    height, width = int(frames.shape[1]), int(frames.shape[2])
    if width % 2 or height % 2:
        raise ValueError(f"{_NODE_NAME}: video_frames_{side} is {width}x{height}: the frames need even dimensions to be encoded (H.264).")
    return ("frames", frames, audio, Fraction(round(fps * 1000), 1000))


def _build(recipe: tuple):
    """The VIDEO a recipe stands for: the VIDEO itself, else ComfyUI's VideoFromComponents (core Create Video's) of its frames and AUDIO."""
    if recipe[0] == "video":
        return recipe[1]
    if recipe[0] == "dub":
        components = recipe[1].get_components()  # ponytail: every frame decoded into RAM; a remuxing VIDEO class if long clips need it
        images, audio, rate = components.images, recipe[2], components.frame_rate
    else:
        _, images, audio, rate = recipe
    return InputImpl.VideoFromComponents(Types.VideoComponents(images=images, audio=audio, frame_rate=rate))


def _source(side: str, video, frames, audio, fps: float):
    """One side -> (recipe, VIDEO, preview key, objects the key names by id, seconds of AUDIO past the last frame). A built VIDEO is a new
    object each run; its key is its parts', so the same upstream outputs reuse their preview."""
    recipe = _recipe(side, video, frames, audio, fps)
    built = _build(recipe)
    if recipe[0] == "video":
        return (recipe, built, *_source_key(built), 0.0)
    audio = recipe[2]
    base, named = (("frames", id(recipe[1])), (recipe[1],)) if recipe[0] == "frames" else _source_key(recipe[1])
    if audio is not None:
        named += (audio["waveform"],)
    components = built.get_components()
    rate = components.frame_rate
    beyond = max(0.0, audio["waveform"].shape[-1] / audio["sample_rate"] - components.images.shape[0] / float(rate)) if audio is not None else 0.0
    key = ("built", base, id(audio["waveform"]) if audio is not None else None, rate)
    return recipe, built, key, named, beyond


def _stamp(recipe: tuple):
    """A VIDEO read from a file on disk: its identity (_source_key), checked again at Send; else None (it holds what it is made of)."""
    video = recipe[1] if recipe[0] in ("video", "dub") else None
    if not isinstance(video, InputImpl.VideoFromFile) or not isinstance(video.get_stream_source(), str):
        return None
    key = _source_key(video)[0]
    return key if key[0] == "file" else None


def _held_bytes(recipe: tuple) -> int:
    """The memory a recipe keeps alive: its tensors, a VIDEO made of frames (its own tensors), a VIDEO held in a BytesIO (its bytes). A
    file path is ~0. ponytail: another VIDEO class counts 0 here (only _SESSION_KEEP bounds it); measure it if one turns up."""
    parts = list(recipe[1:])
    total = 0
    if recipe[0] in ("video", "dub"):
        video = parts.pop(0)
        if isinstance(video, InputImpl.VideoFromComponents):
            c = video.get_components()
            parts += [c.images, c.audio]
        elif isinstance(video, InputImpl.VideoFromFile) and isinstance(video.get_stream_source(), _io.BytesIO):
            total += video.get_stream_source().getbuffer().nbytes
    for p in parts:
        t = p.get("waveform") if isinstance(p, dict) else p
        if torch.is_tensor(t):
            total += t.numel() * t.element_size()
    return total


def _queued_tokens() -> set[str]:
    """The sessions a Send running or waiting in the server queue names: never dropped (a later run drops them)."""
    try:
        from server import PromptServer
    except Exception:
        return set()
    queue = getattr(getattr(PromptServer, "instance", None), "prompt_queue", None)
    if queue is None:
        return set()
    running, pending = queue.get_current_queue_volatile()
    return {n["inputs"].get("token") for item in running + pending for n in item[2].values() if isinstance(n, dict) and n.get("class_type") == SEND_NODE_ID}


def _drop(owner: str | None, keep: str | None = None) -> None:
    """Drops `owner`'s sessions but `keep`, then the oldest beyond _SESSION_KEEP / _SESSION_BYTES (never `keep`, never a queued Send's)."""
    busy = _queued_tokens()
    with _session_lock:
        for token in [t for t, s in _sessions.items() if s["owner"] == owner and t != keep and t not in busy]:
            del _sessions[token]
        for token in [t for t in _sessions if t != keep and t not in busy]:
            if len(_sessions) <= _SESSION_KEEP and sum(s["bytes"] for s in _sessions.values()) <= _SESSION_BYTES:
                break
            del _sessions[token]


def forget(owner: str) -> None:
    """A deleted Video Compare's sessions, or those of its closed workflow (results_api.py): never one a queued Send names."""
    _drop(owner)


def keep_session(owner: str, recipes: dict) -> tuple[str, int]:
    """A Pause run's sources kept for its Send -> (token, bytes kept)."""
    token = secrets.token_hex(8)
    held = sum(_held_bytes(r) for r in recipes.values())
    with _session_lock:
        _sessions[token] = {"owner": owner, "sides": recipes, "stamps": {k: _stamp(r) for k, r in recipes.items()}, "bytes": held}
    _drop(owner, keep=token)
    return token, held


def alive(tokens) -> list[str]:
    """Which of `tokens` still have their session (the status route)."""
    with _session_lock:
        return [t for t in tokens if t in _sessions]


def _rms(path: str) -> float | None:
    """The RMS level of the first audio stream (all channels), decoded alone; None without audio."""
    total, count = 0.0, 0
    with av.open(path) as container:
        if not container.streams.audio:
            return None
        for frame in container.decode(audio=0):
            comfy.model_management.throw_exception_if_processing_interrupted()
            data = frame.to_ndarray().astype("float64")
            total += float((data * data).sum())
            count += data.size
    return math.sqrt(total / count) if count else None


def _meta(path: str) -> dict:
    info = probe(path)
    fps = Fraction(info["fps"])
    with av.open(path) as container:
        duration = container.duration / av.time_base if container.duration else 0.0
        stream = container.streams.audio[0] if container.streams.audio else None
        rate, channels = (stream.codec_context.sample_rate, stream.codec_context.channels) if stream else (None, 0)
        audio_duration = float(stream.duration * stream.time_base) if stream and stream.duration else (duration if stream else 0.0)
    video_duration = info["frames"] / float(fps)
    span = max(duration, video_duration, audio_duration)
    peaks = audio_peaks(path, info["start"], span) if stream else None
    return {"width": info["width"], "height": info["height"], "fps": float(fps), "frames": info["frames"],
            "video_duration": video_duration, "audio_duration": audio_duration, "duration": span,
            "sample_rate": rate, "channels": channels, "has_audio": stream is not None, "peaks": peaks, "rms": _rms(path) if stream else None}


def _write_preview(video, key=None, named=None) -> dict:
    """The browser preview of `video` in the temp folder (reused while its source is the same: `key`, by default _source_key's) ->
    {filename, subfolder, type, **meta}."""
    if key is None:
        key, named = _source_key(video)
    with _preview_lock:
        return _write_preview_locked(video, key, named)


def _write_preview_locked(video, key, named) -> dict:
    temp = folder_paths.get_temp_directory()
    known = _previews.get(key)
    if known and all(ref() is obj for ref, obj in zip(known[2], named)) and os.path.isfile(os.path.join(temp, known[0])):
        _previews[key] = _previews.pop(key)  # newest last
        return {"filename": known[0], "subfolder": "", "type": "temp", **known[1]}
    os.makedirs(temp, exist_ok=True)
    fd, path = tempfile.mkstemp(prefix=_PREFIX, suffix=".mp4", dir=temp)
    os.close(fd)
    try:
        video.save_to(path, format=Types.VideoContainer.MP4, codec=Types.VideoCodec.H264)
        meta = _meta(path)
    except BaseException:  # this call's own file, half written: removed, and the error (an interrupt included) goes on as it was
        os.remove(path)
        raise
    replaced = _previews.pop(key, None)  # a dead object's id reused by a new one: its preview goes
    _previews[key] = (os.path.basename(path), meta, tuple(weakref.ref(obj) for obj in named))
    gone = [replaced[0]] if replaced else []
    while len(_previews) > _PREVIEW_KEEP:
        gone.append(_previews.pop(next(iter(_previews)))[0])
    for name in gone:
        try:
            os.remove(os.path.join(temp, name))
        except OSError:
            pass  # already gone (the temp folder is cleared at startup)
    return {"filename": os.path.basename(path), "subfolder": "", "type": "temp", **meta}


class VideoCompareNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=NODE_ID,
            display_name="Video Compare - NexusTools",
            category="NexusTools/Video",
            description="Compares two videos (VIDEO, or frames with audio) in a synchronized player (wipe, side by side, stacked, overlay, difference, A/B toggle; "
                        "audio A/B; time offset on B), then sends one of them on, whole. Pause stops the workflow here until Send A / Send B.",
            inputs=[
                io.Video.Input("video_a", optional=True, tooltip="Video A, the reference: its aspect ratio and its time origin. Or connect video_frames_a."),
                io.Image.Input("video_frames_a", optional=True, tooltip="Video A as a batch of frames, at fps_a (instead of video_a)."),
                io.Audio.Input("audio_a", optional=True, tooltip="Video A's sound: replaces video_a's own, or goes with video_frames_a."),
                io.Video.Input("video_b", optional=True, tooltip="Video B, compared with A: same aspect ratio; resolution, frame rate and duration may differ. Or connect video_frames_b."),
                io.Image.Input("video_frames_b", optional=True, tooltip="Video B as a batch of frames, at fps_b (instead of video_b)."),
                io.Audio.Input("audio_b", optional=True, tooltip="Video B's sound: replaces video_b's own, or goes with video_frames_b."),
                io.Combo.Input("gate", options=["pass", "pause"], default="pass", socketless=True,
                               tooltip="Pass: the selected video goes on at once. Pause: the run stops here; Send Video A / Send Video B continue the workflow."),
                io.Combo.Input("pass_choice", options=["a", "b"], default="a", socketless=True,
                               tooltip="The video Pass sends on. A Send in Pause never changes it."),
                # after gate / pass_choice: their saved widget values keep their places
                io.Float.Input("fps_a", default=24.0, min=0.01, max=240.0, step=1, round=False, tooltip="Frame rate of video_frames_a (a VIDEO keeps its own)."),
                io.Float.Input("fps_b", default=24.0, min=0.01, max=240.0, step=1, round=False, tooltip="Frame rate of video_frames_b (a VIDEO keeps its own)."),
                io.String.Input("workflow_id", default="", socketless=True, optional=True,
                                tooltip="The workflow the run comes from (set when the run is queued): its results generation (checkpoint_files.generation)."),
            ],
            outputs=[io.Video.Output(display_name="video", tooltip="The selected source, whole: its VIDEO itself, or the VIDEO made of its frames and audio.")],
            hidden=[io.Hidden.unique_id, io.Hidden.extra_pnginfo],
            is_output_node=True,
        )

    @classmethod
    def fingerprint_inputs(cls, gate="pass", workflow_id: str = "", **kwargs):
        # Pause: every Queue Prompt makes a new session (NaN never equals itself: never a cached result); Pass: the inputs and its results generation decide
        return float("NaN") if gate == "pause" else generation(workflow_id, cls.hidden)

    @classmethod
    async def execute(cls, video_a: Input.Video | None = None, video_frames_a: Input.Image | None = None, audio_a: Input.Audio | None = None,
                      video_b: Input.Video | None = None, video_frames_b: Input.Image | None = None, audio_b: Input.Audio | None = None,
                      gate: str = "pass", pass_choice: str = "a", fps_a: float = 24.0, fps_b: float = 24.0, workflow_id: str = "") -> io.NodeOutput:
        # whose session this run's replaces: a root Video Compare of a workflow (the Send knows main-graph nodes only)
        unique = None if cls.hidden is None else cls.hidden.unique_id
        if gate == "pause" and unique is not None and ":" in str(unique):
            raise ValueError(f"{_NODE_NAME}: Pause works for a Video Compare in the main graph only. Use Pass, or move it to the root workflow.")
        workflow = ((cls.hidden.extra_pnginfo or {}).get("workflow") or {}) if cls.hidden is not None else {}
        owner = None if unique is None else f"{workflow.get('id', '')}|{unique}"
        recipe_a, video_a, *preview_a, beyond_a = await asyncio.to_thread(_source, "a", video_a, video_frames_a, audio_a, fps_a)
        recipe_b, video_b, *preview_b, beyond_b = await asyncio.to_thread(_source, "b", video_b, video_frames_b, audio_b, fps_b)
        problem = aspect_problem(video_a.get_dimensions(), video_b.get_dimensions())
        if problem:
            raise ValueError(problem)
        a = {**await asyncio.to_thread(_write_preview, video_a, *preview_a), "audio_beyond": beyond_a}
        b = {**await asyncio.to_thread(_write_preview, video_b, *preview_b), "audio_beyond": beyond_b}
        if gate != "pause":
            _drop(owner)  # a newer run of this node: the comparison it kept for a Send is over
            return io.NodeOutput(video_b if pass_choice == "b" else video_a, ui={UI_KEY: [{"a": a, "b": b, "gate": "pass"}]})
        token, held = keep_session(owner, {"a": recipe_a, "b": recipe_b})
        return io.NodeOutput(ExecutionBlocker(PAUSED), ui={UI_KEY: [{"a": a, "b": b, "gate": "pause", "token": token, "owner": owner, "held": held}]})


class VideoCompareSendNexusTools(io.ComfyNode):
    """Send A / Send B (web/nexustools_video_compare.js queues it in place of the paused node, through the shared Continue builder): that
    side's VIDEO from the run's session -- the very VIDEO object, or the VIDEO built again from what the run kept."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=SEND_NODE_ID,
            display_name="NexusTools Internal Video Compare Send",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Sends the video chosen on a paused Video Compare.",
            is_dev_only=True,
            inputs=[
                io.String.Input("token", tooltip="The paused run's session."),
                io.Combo.Input("choice", options=["a", "b"]),
                io.String.Input("owner", tooltip="The Video Compare the session belongs to: <workflow id>|<node id>."),
            ],
            outputs=VideoCompareNexusTools.define_schema().outputs,
            is_output_node=True,
            not_idempotent=True,
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        return float("NaN")

    @classmethod
    def execute(cls, token: str, choice: str, owner: str) -> io.NodeOutput:
        with _session_lock:
            session = _sessions.get(token)
        if session is None or session["owner"] != owner:
            raise ValueError(SESSION_GONE)
        recipe = session["sides"][choice]
        stamp = session["stamps"][choice]
        if stamp is not None and (not os.path.isfile(stamp[1]) or _stamp(recipe) != stamp):
            raise ValueError(f"{_NODE_NAME}: the file of Video {choice.upper()} changed or disappeared since the run ({stamp[1]}). Run the workflow again.")
        return io.NodeOutput(_build(recipe))
