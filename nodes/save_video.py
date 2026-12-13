"""Save Video - NexusTools: one source, a batch of frames (video_frames, encoded here) or a VIDEO (video, its streams kept), into MP4 or MKV.

VIDEO source: written through the VIDEO's own save_to() (ComfyUI's interface: a file-backed video is copied stream by stream, re-encoded
frame by frame only when the container or the codec has to change; a video made of frames is encoded from them), then muxed again keeping
its first video stream and at most one audio stream. Its frame rate is its own: fps is for video_frames. The codecs chosen in the node are
checked against the written file, never silently swapped: H.264 is what ComfyUI encodes when the source is not H.264 already, H.265 is
only kept from an H.265 source. Audio, with Audio On: a connected AUDIO REPLACES the VIDEO's own audio (encoded with the audio codec and
quality, faded, cut at the end of the video, as for video_frames); otherwise the VIDEO's own first audio stream is copied, its packets up to
the end of the video, and must already be in the chosen audio codec (its bitrate is kept). A VIDEO without audio and no AUDIO, with Audio
On, is refused (Audio Off writes no audio stream). trim_to_audio needs video_frames, and audio_fade_ms a connected AUDIO: a copied stream
can be neither cut to a sample nor faded.

Regions (`regions`, `timeline_mode`, `outside_video`, `outside_audio`: socketless, set on the node's waveform; nodes/video_regions.py,
Load Video's rules -- FULL with black / kept frames and silent / kept sound outside the regions, TRIM, MERGE): the file is the video through
them, encoded once (_plan, _file_audio: the fade ends the result once). No region, or FULL Keep + Keep: the file the node always made. A
VIDEO through regions is written as it is (its own streams), then decoded and encoded through them with the node's codecs, H.265 included
(the node's encoder; ComfyUI's save_to only re-encodes to H.264). A cut file comes with the uncut video in the temp folder, encoded the
same way, for the node's player to show the regions on (meta "timeline").

Pause: the preview is the file; its record also keeps what a Save needs to make it again with the regions the node then has: the source's
audio and an editable source of its frames -- for video_frames a lossless copy beside the preview (H.264 qp 0, the very yuv420p frames the
preview's encoder was fed, written one frame at a time; skipped, with the reason kept, when the temp folder lacks the room or the disk
fills up), for a VIDEO the preview itself, or the written VIDEO when the run cut it. The Save copies the preview's bytes when its regions
change nothing, else encodes once from that source -- never from the lossy preview. A saved preview's editable source is deleted; a failed
Save keeps it for another try.

Outputs: video, audio, video_frames, filename, filename_ext, duration, fps, width, height, frame_count, source_video. The passthrough
outputs video_frames gives the connected video_frames tensor itself, source_video the
connected VIDEO object itself -- never copied, trimmed, decoded or converted. The one the source does not feed is an ExecutionBlocker with
the reason (unconnected it does nothing; connected it stops only the branch reading it), and so are both after a Continue: the source is
gone then (it is never re-run, kept or rebuilt from the saved file).
"""

import logging
import math
import os
import re
import shutil
import tempfile
from datetime import datetime
from fractions import Fraction
from typing import Optional

import av
import numpy as np
import torch
from av.video.reformatter import ColorPrimaries, ColorRange, ColorTrc

import folder_paths
from comfy_api.latest import io, Input, InputImpl, Types
from comfy_execution.graph_utils import ExecutionBlocker
from comfy_extras.nodes_audio import load

from .audio_input import audio_input
from .audio_waveform import waveform_peaks
from .checkpoint_files import compact, delete_file, forget_owner, keep_newest, owner_of, queued_inputs
from .file_publish import embed_workflow, publish_staged, remove_staging, staging_file, workflow_metadata
from .load_video import probe
from .save_audio import _sanitize_component
from .save_video_api import SOURCE_SUFFIX, TIMELINE_PREFIX, resolve_video
from .video_regions import apply_regions, parse_regions, region_audio, region_frames, sample_index, selection_window

_NODE_NAME = "Save Video - NexusTools"
CONTINUE_NODE_ID = "NexusTools_InternalSaveVideoContinue"
# Each root Save Video's Pause records ("<workflow id>|<node id>" -> record paths): checkpoint_files.keep_newest's rule
_kept: dict[str, list[str]] = {}

# Labels are what the node shows and saves in workflows; the encoder / muxer names stay here.
CONTAINERS = {"MP4": ("mp4", ".mp4"), "MKV": ("matroska", ".mkv")}
VIDEO_CODECS = {"H.264": "libx264", "H.265": "libx265"}
AUDIO_CODECS = {"AAC": "aac", "MP3": "libmp3lame", "FLAC": "flac", "PCM 16-bit": "pcm_s16le", "Opus": "libopus"}
LOSSLESS_AUDIO = ("FLAC", "PCM 16-bit")
AUDIO_QUALITIES = {"96 kbps": 96000, "128 kbps": 128000, "192 kbps": 192000, "256 kbps": 256000, "320 kbps": 320000}
# what a VIDEO source's written streams are called (codec canonical names), for the codec checks of the VIDEO path
_STREAM_NAMES = {"H.264": "h264", "H.265": "hevc", "AAC": "aac", "MP3": "mp3", "FLAC": "flac", "PCM 16-bit": "pcm_s16le", "Opus": "opus"}

# Every pair below was encoded and decoded back with the PyAV / FFmpeg build ComfyUI ships. MP4 keeps the audio codecs
# its players commonly read; MKV takes all of them. Not offered: Vorbis (only FFmpeg's experimental encoder is
# present) and WebM (it takes neither H.264 nor H.265). The frontend filters its lists from this table.
COMPATIBILITY = {
    "MP4": {"video": ["H.264", "H.265"], "audio": ["AAC", "MP3"]},
    "MKV": {"video": ["H.264", "H.265"], "audio": ["AAC", "MP3", "FLAC", "PCM 16-bit", "Opus"]},
}
_AUDIO_LAYOUTS = {1: "mono", 2: "stereo", 6: "5.1"}


def check_format(container: str, video_codec: str, audio_enabled: bool, audio_codec: str) -> None:
    """Raises a ValueError naming the first choice the table does not allow; nothing is ever replaced."""
    if container not in COMPATIBILITY:
        raise ValueError(f"{_NODE_NAME}: unknown container {container!r}.")
    allowed = COMPATIBILITY[container]
    if video_codec not in allowed["video"]:
        raise ValueError(f"{_NODE_NAME}: {video_codec} video is not available in {container}. Choose {' or '.join(allowed['video'])}.")
    if audio_enabled and audio_codec not in allowed["audio"]:
        raise ValueError(f"{_NODE_NAME}: {audio_codec} audio is not available in {container}. Choose {', '.join(allowed['audio'])}, or use MKV.")


def _validate_frames(video_frames: torch.Tensor) -> tuple[int, int]:
    if video_frames is None or not torch.is_tensor(video_frames) or video_frames.shape[0] == 0:
        raise ValueError(f"{_NODE_NAME}: received an empty frame batch; connect at least one video frame.")

    height, width = int(video_frames.shape[1]), int(video_frames.shape[2])
    if width <= 0 or height <= 0:
        raise ValueError(f"{_NODE_NAME}: invalid frame dimensions {width}x{height}.")
    if width % 2 != 0 or height % 2 != 0:
        raise ValueError(
            f"{_NODE_NAME}: frame dimensions must be even for H.264 / H.265 encoding, got {width}x{height}."
        )
    return width, height


def _audio_input(audio) -> dict:
    """The AUDIO input (nodes/audio_input.py: any valid AUDIO mapping) as the plain dict the rest of the node works with."""
    audio = audio_input(_NODE_NAME, audio)
    if audio["waveform"].shape[1] not in _AUDIO_LAYOUTS:
        raise ValueError(f"{_NODE_NAME}: audio must be mono, stereo or 5.1, got {audio['waveform'].shape[1]} channels.")
    return audio


def _trim_frames_to_audio(video_frames: torch.Tensor, audio: dict, fps: float) -> torch.Tensor:
    sample_rate = int(audio["sample_rate"])
    audio_samples = int(audio["waveform"].shape[-1])
    audio_duration = audio_samples / sample_rate

    max_frames = max(1, math.floor(audio_duration * fps))
    if max_frames < video_frames.shape[0]:
        return video_frames[:max_frames]
    return video_frames


def _apply_audio_fade_out(audio: dict, fade_ms: int) -> dict:
    if fade_ms <= 0:
        return audio

    waveform = audio["waveform"]
    sample_rate = int(audio["sample_rate"])
    fade_samples = min(int(waveform.shape[-1]), int(sample_rate * fade_ms / 1000))
    if fade_samples <= 0:
        return audio

    faded = waveform.clone()
    ramp = torch.linspace(1.0, 0.0, fade_samples, dtype=faded.dtype, device=faded.device)
    faded[..., -fade_samples:] = faded[..., -fade_samples:] * ramp

    result = dict(audio)
    result["waveform"] = faded
    return result


def _muxed_audio(audio: dict, frame_rate: Fraction, frame_count: int) -> dict:
    """The audio the file holds: the first clip of the batch, cut at the end of the video."""
    sample_rate = int(audio["sample_rate"])
    samples = math.ceil(sample_rate / frame_rate * frame_count)
    return {"waveform": audio["waveform"][:1, :, :samples], "sample_rate": sample_rate}


def _encoder_rate(codec_name: str, sample_rate: int) -> int:
    """The source rate when the encoder takes it, else the next rate up it supports (Opus: 48 kHz, MP3 above 48 kHz: 48 kHz)."""
    rates = av.codec.Codec(codec_name, "w").audio_rates
    if not rates or sample_rate in rates:
        return sample_rate
    higher = [r for r in rates if r > sample_rate]
    return min(higher) if higher else max(rates)


def _set_srgb(target) -> None:
    # what ComfyUI's own encoder marks an sRGB video with
    target.color_primaries = ColorPrimaries.BT709
    target.color_trc = ColorTrc.IEC61966_2_1
    target.colorspace = 1  # BT.709
    target.color_range = ColorRange.MPEG


def _yuv(img: np.ndarray) -> av.VideoFrame:
    """An rgb24 image as the frame every encode here is fed: yuv420p, BT.709, marked sRGB."""
    video_frame = av.VideoFrame.from_ndarray(img, format="rgb24").reformat(format="yuv420p", dst_colorspace=1)
    _set_srgb(video_frame)
    return video_frame


def _tensor_frames(images: torch.Tensor, picks):
    """The frames of an IMAGE batch at `picks` (indexes; None: a black frame of the batch's size), one at a time."""
    for p in picks:
        yield _yuv(np.zeros(images.shape[1:], np.uint8) if p is None else (images[p] * 255).clamp(0, 255).byte().cpu().numpy())


def _file_frames(path: str, picks, size: tuple[int, int]):
    """The frames of a video file at `picks` (increasing indexes in decode order; None: a black frame of `size`), decoded one at a time and
    handed over as yuv420p: the lossless source of a Pause gives back the very frames its preview's encoder was fed."""
    with av.open(path) as container:
        stream = container.streams.video[0]
        stream.thread_type = "AUTO"
        decoded = enumerate(container.decode(stream))
        i, frame = -1, None
        for p in picks:
            if p is None:
                yield _yuv(np.zeros((size[1], size[0], 3), np.uint8))
                continue
            while i < p:
                i, frame = next(decoded, (None, None))
                if frame is None:
                    raise ValueError(f"{_NODE_NAME}: the source {os.path.basename(path)} has fewer frames than its video ({p + 1} needed).")
            # already what the encoder takes (yuv420p BT.709: the lossless source): its planes as they are; else read as RGB and converted as
            # _yuv converts (a BT.601 VIDEO from Load Video's pass-through: a direct yuv -> yuv reformat is the less accurate one)
            bt709 = frame.format.name == "yuv420p" and frame.colorspace == 1
            planes = (frame if bt709 else _yuv(frame.to_ndarray(format="rgb24"))).to_ndarray()
            out = av.VideoFrame.from_ndarray(planes, format="yuv420p")  # a new frame, as _yuv's: no timestamp of the source's
            _set_srgb(out)
            yield out


def _encode(path: str, container: str, video_codec: str, frames, size: tuple[int, int], frame_rate: Fraction,
            audio: Optional[dict], audio_codec: str, audio_quality: str) -> None:
    """Encodes `frames` (yuv420p frames of `size`, one at a time: _tensor_frames, _file_frames) and `audio` into `path`."""
    muxer, _ext = CONTAINERS[container]
    options = {"movflags": "use_metadata_tags+faststart"} if muxer == "mp4" else {}
    with av.open(path, mode="w", format=muxer, options=options) as output:
        stream = output.add_stream(VIDEO_CODECS[video_codec], rate=frame_rate)
        stream.width, stream.height = size
        stream.pix_fmt = "yuv420p"
        if muxer == "mp4" and video_codec == "H.265":
            stream.codec_tag = "hvc1"  # the HEVC tag Apple players and browsers expect in MP4
        if video_codec == "H.265":
            stream.options = {"x265-params": "log-level=error"}  # x265 otherwise prints its banner and stats on every save
        if stream.codec_context.name == "libx264":
            stream.codec_context.thread_type = "FRAME"  # x264's frame threads (FFmpeg's own default): faster than slices, same settings
        _set_srgb(stream.codec_context)

        audio_stream = _add_audio_stream(output, audio, audio_codec, audio_quality) if audio is not None else None

        for video_frame in frames:
            output.mux(stream.encode(video_frame))
        output.mux(stream.encode(None))

        if audio_stream is not None:
            _mux_audio(output, audio_stream, audio)


def _write_source(path: str, images: torch.Tensor, frame_rate: Fraction) -> None:
    """A Pause's editable source: the IMAGE batch as the very yuv420p frames the preview's encoder was fed, losslessly (H.264 qp 0,
    Matroska), one frame at a time. A Save that changes the content encodes from it, never from the lossy preview."""
    with av.open(path, mode="w", format="matroska") as output:
        stream = output.add_stream("libx264", rate=frame_rate)
        stream.width, stream.height = images.shape[2], images.shape[1]
        stream.pix_fmt = "yuv420p"
        stream.options = {"qp": "0", "preset": "ultrafast"}
        _set_srgb(stream.codec_context)
        for video_frame in _tensor_frames(images, range(images.shape[0])):
            output.mux(stream.encode(video_frame))
        output.mux(stream.encode(None))


def _add_audio_stream(output, audio: dict, audio_codec: str, audio_quality: str):
    layout = _AUDIO_LAYOUTS[audio["waveform"].shape[1]]
    codec = AUDIO_CODECS[audio_codec]
    rate = _encoder_rate(codec, audio["sample_rate"])
    audio_stream = output.add_stream(codec, rate=rate, layout=layout)
    if audio_codec not in LOSSLESS_AUDIO:
        audio_stream.bit_rate = AUDIO_QUALITIES[audio_quality]
    return audio_stream


def _mux_audio(output, audio_stream, audio: dict) -> None:
    waveform = audio["waveform"][0]
    layout = _AUDIO_LAYOUTS[waveform.shape[0]]
    source = av.AudioFrame.from_ndarray(waveform.float().cpu().contiguous().numpy(), format="fltp", layout=layout)
    source.sample_rate = audio["sample_rate"]
    source.pts = 0
    # the encoder's own sample format, rate and frame size (AAC takes 1024-sample frames, PCM any size)
    resampler = av.audio.resampler.AudioResampler(
        format=audio_stream.codec_context.format.name, layout=layout, rate=audio_stream.rate,
        frame_size=audio_stream.codec_context.frame_size or None,
    )
    for chunk in resampler.resample(source) + resampler.resample(None):
        output.mux(audio_stream.encode(chunk))
    output.mux(audio_stream.encode(None))


def _check_written(path: str, advice: str) -> None:
    """A VIDEO written by its save_to() must start on a keyframe, else its first frames cannot be decoded: ComfyUI's stream copy of a
    Matroska file with B-frames drops its first packets (they have no dts, the keyframe among them). ValueError then, never a broken file."""
    with av.open(path) as written:
        if written.streams.video and not next((packet.is_keyframe for packet in written.demux(written.streams.video[0]) if packet.size), False):
            raise ValueError(f"{_NODE_NAME}: ComfyUI lost the first frames of this VIDEO while copying it (an MKV file with B-frames): the file "
                             f"would not play from its start. {advice}")


def _write_video_input(path: str, video: Input.Video, container: str, video_codec: str, audio_enabled: bool, audio: Optional[dict],
                       audio_codec: str, audio_quality: str, audio_fade_ms: int) -> tuple[Fraction, int, int, int, Optional[dict]]:
    """Writes the VIDEO source to `path` (see the module docstring). Returns (frame_rate, frame_count, width, height, the file's audio)."""
    muxer, ext = CONTAINERS[container]
    fd, written = tempfile.mkstemp(dir=os.path.dirname(path), prefix=".nexustools_video_source_", suffix=ext)  # save_to reads the extension
    os.close(fd)
    try:
        video.save_to(written, format=Types.VideoContainer.MP4 if muxer == "mp4" else Types.VideoContainer.MKV,
                      codec=Types.VideoCodec.H264 if video_codec == "H.264" else Types.VideoCodec.AUTO)
        _check_written(written, "Save it as MP4 with H.264 (ComfyUI then re-encodes it), or connect video_frames instead.")
        with av.open(written) as source:
            if not source.streams.video:
                raise ValueError(f"{_NODE_NAME}: the VIDEO has no video stream.")
            video_stream = source.streams.video[0]
            if video_stream.codec.canonical_name != _STREAM_NAMES[video_codec]:
                raise ValueError(f"{_NODE_NAME}: this VIDEO is saved as {video_stream.codec.canonical_name}, not {video_codec}: ComfyUI re-encodes a "
                                 f"VIDEO to H.264 only, and keeps H.265 only from an H.265 source. Choose H.264, or connect video_frames instead.")
            frame_rate = probe(written)["fps"]  # the rate its timestamps fit: FFmpeg's average of a copied MKV can be off (293/12 for 24)
            frame_count = video_stream.frames or sum(1 for packet in source.demux(video_stream) if packet.size)
            width, height = video_stream.codec_context.width, video_stream.codec_context.height
            end = frame_count / frame_rate  # seconds
            embedded = source.streams.audio[0] if source.streams.audio else None
            if audio_enabled and audio is None:
                if embedded is None:
                    raise ValueError(f"{_NODE_NAME}: Audio is On but the VIDEO has no audio and no AUDIO is connected. Set Audio to Off.")
                if embedded.codec.canonical_name != _STREAM_NAMES[audio_codec]:
                    raise ValueError(f"{_NODE_NAME}: the VIDEO's audio is {embedded.codec.canonical_name} and is copied as it is: set the audio codec "
                                     f"to match, connect an AUDIO to replace it, or set Audio to Off.")
                if audio_fade_ms > 0:
                    raise ValueError(f"{_NODE_NAME}: audio_fade_ms applies to a connected AUDIO; the VIDEO's own audio is copied, not faded. Set it to 0.")
            if audio is not None:
                audio = _muxed_audio(_apply_audio_fade_out(audio, audio_fade_ms), frame_rate, frame_count)
            copy_audio = audio_enabled and audio is None
        # opened again: counting the packets above may have read it to the end (a Matroska file does not always seek back)
        with av.open(written) as source:
            video_stream = source.streams.video[0]
            copied = source.streams.audio[0] if copy_audio else None
            options = {"movflags": "use_metadata_tags+faststart"} if muxer == "mp4" else {}
            with av.open(path, mode="w", format=muxer, options=options) as output:
                video_out = output.add_stream_from_template(template=video_stream, opaque=True)
                audio_out = output.add_stream_from_template(template=copied, opaque=True) if copied is not None else None
                encoded = _add_audio_stream(output, audio, audio_codec, audio_quality) if audio is not None else None
                for packet in source.demux([video_stream] + ([copied] if copied is not None else [])):
                    if not packet.size:  # (Matroska has packets without a dts, a keyframe among them: only the empty flush ones are left out)
                        continue
                    if packet.stream is copied:
                        if packet.pts is not None and packet.pts * packet.time_base >= end:
                            continue
                        packet.stream = audio_out
                    else:
                        packet.stream = video_out
                    output.mux(packet)
                if encoded is not None:
                    _mux_audio(output, encoded, audio)
    finally:
        remove_staging(written)
    if copy_audio:
        waveform, sample_rate = load(path)
        audio = {"waveform": waveform[:, :math.ceil(sample_rate * end)].unsqueeze(0), "sample_rate": sample_rate}
    return frame_rate, frame_count, width, height, audio


# --- regions (nodes/video_regions.py, Load Video's rules) ---------------------------------------------------------------------------------

TIMELINE_MODES = ("full", "trim", "merge")
_SPACE_MARGIN = 512 * 2 ** 20


def _plan(regions: list, timeline_mode: str, outside_video: str, outside_audio: str, frame_rate: Fraction, count: int) -> Optional[dict]:
    """What the regions make of a video of `count` frames: None when the file is the video itself (no region; or FULL Keep + Keep), else
    {picks (frame indexes, None: black), first, frames (the regions' frames), mute}. Two equal plans of one source make the same file.
    Regions set but none holding a frame: ValueError, as Load Video."""
    if not regions:
        return None
    frames = region_frames(regions, frame_rate, count)
    if not frames:
        raise ValueError(f"{_NODE_NAME}: no region holds a frame of the video ({count / float(frame_rate):.3f} s): they are too short or outside it. "
                         "Draw the regions again on the waveform, or remove them to save the whole video.")
    picks, first = apply_regions(list(range(count)), frames, timeline_mode, outside_video == "black")
    mute = timeline_mode != "full" or outside_audio == "mute"
    if picks == list(range(count)) and (not mute or frames == [(0, count)]):
        return None
    return {"picks": picks, "first": first, "frames": frames, "mute": mute}


def _file_audio(audio: Optional[dict], plan: Optional[dict], frame_rate: Fraction, count: int, fade_ms: int) -> Optional[dict]:
    """The audio a file holds, from the source's: without a plan as it always was (faded at its own end, cut at the end of the video);
    with one, the regions' audio (video_regions.region_audio), faded once at the end of that result, cut at the end of the file. None when
    nothing is left of it."""
    if audio is None:
        return None
    if plan is None:
        return _muxed_audio(_apply_audio_fade_out(audio, fade_ms), frame_rate, count)
    rate = int(audio["sample_rate"])
    start, end = selection_window(frame_rate, plan["picks"], plan["first"], plan["frames"])
    window = audio["waveform"][:1, :, sample_index(start, rate):sample_index(end, rate)].clone()  # the regions' silences go in this copy
    waveform = region_audio(window, rate, 0.0, frame_rate, plan["picks"], plan["first"], plan["frames"], plan["mute"])
    if not waveform.shape[-1]:
        return None
    return _muxed_audio(_apply_audio_fade_out({"waveform": waveform, "sample_rate": rate}, fade_ms), frame_rate, len(plan["picks"]))


def _space_problem(folder: str, count: int, width: int, height: int) -> Optional[str]:
    """Why a lossless source of `count` frames may not fit in `folder`, or None: its worst case is about the raw yuv420p size."""
    need = count * width * height * 3 // 2 + _SPACE_MARGIN
    free = shutil.disk_usage(folder).free
    if free >= need:
        return None
    return f"only {free / 2 ** 30:.1f} GiB free in the temp folder, up to {need / 2 ** 30:.1f} GiB needed for the editable source"


def _keep_source(folder: str, filename_with_ext: str, write) -> tuple[Optional[str], Optional[str]]:
    """A Pause's editable source, written by `write(path)` beside the preview: (its file name, None) -- or (None, why) when it could not be
    written (a full disk: the preview stays, a Save then copies it as it is). A partial file never stays, an interruption included."""
    staging = staging_file(folder, ".nexustools_source_", ".mkv")
    try:
        write(staging)
        name = f".{filename_with_ext}{SOURCE_SUFFIX}.mkv"
        os.replace(staging, os.path.join(folder, name))
        return name, None
    except OSError as e:
        logging.warning("%s: the editable source of %s was not kept (%s); its Save can only keep the preview as it is.", _NODE_NAME, filename_with_ext, e)
        return None, f"the editable source could not be written ({e})"
    finally:
        remove_staging(staging)


def _timeline_source(ext: str, write) -> str:
    """The uncut video a cut file's player shows the regions on: written by `write(path)` into the temp folder (ComfyUI clears it at
    startup; the node discards it when a newer result replaces it). Its file name."""
    temp = folder_paths.get_temp_directory()
    os.makedirs(temp, exist_ok=True)
    fd, path = tempfile.mkstemp(dir=temp, prefix=TIMELINE_PREFIX, suffix=ext)
    os.close(fd)
    try:
        write(path)
    except BaseException:
        os.remove(path)
        raise
    return os.path.basename(path)


def _output_folder(prefix: str, filename: str, base_dir: str, width: int, height: int) -> tuple[str, str, str]:
    """(folder, subfolder, prefix component). The prefix keeps the ComfyUI filename_prefix conventions: a subfolder
    ("clips/Video") and the %date%-style variables; get_save_image_path keeps the folder inside base_dir. The filename's own folders
    (_filename_parts) go below it."""
    if prefix.strip():
        folder, name, _counter, subfolder, _ = folder_paths.get_save_image_path(prefix, base_dir, width, height)
        prefix_part = _sanitize_component(name)
    else:
        folder, subfolder, prefix_part = base_dir, "", ""
    folders = _filename_parts(filename)[0]
    if folders:
        subfolder = "/".join(p for p in (subfolder.replace("\\", "/"), folders) if p)
        folder = _within(base_dir, subfolder)
    return folder, subfolder, prefix_part


def _filename_parts(filename: str) -> tuple[str, str]:
    """(subfolder, the file's own name): the filename's parts before its last / or \\ are subfolders ("Tina/Tests"; "" for none),
    sanitized as names. Refused: a drive, a leading / or \\ (absolute or UNC), an empty, . or .. folder, a token in a folder."""
    *folders, name = re.split(r"[/\\]", filename)
    subfolder = [_sanitize_component(f) for f in folders]  # . and .. are emptied (trailing dots go)
    if not all(subfolder) or (folders and re.match(r"[A-Za-z]:", folders[0])) or any(_TOKEN_RE.search(f) for f in folders):
        raise ValueError(f"{_NODE_NAME}: filename {filename!r} must stay inside the output folder: subfolders like Tina/Video, without a drive, "
                         "a leading / or \\, an empty, . or .. folder, or a {token} in a folder.")
    return "/".join(subfolder), name


def _within(base_dir: str, subfolder: str) -> str:
    """`base_dir`'s `subfolder`, refused when it resolves outside `base_dir` (a link inside it to elsewhere); `base_dir` itself may be a link
    or a junction: it is checked against its target."""
    root = os.path.realpath(base_dir)
    folder = os.path.realpath(os.path.join(root, subfolder))
    if not os.path.normcase(folder).startswith(os.path.normcase(os.path.join(root, ""))):
        raise ValueError(f"{_NODE_NAME}: the subfolder {subfolder!r} leads outside its folder (a link to {folder}). Choose another subfolder.")
    return folder


# Filename tokens: values Save Video itself knows when it saves. {counter} is the file's own counter, placed where it stands; without it the
# counter is appended as always ("Video" -> Video_00001). Any other {word} is refused (never silently dropped or kept as text).
FILENAME_TOKENS = ("date", "time", "counter", "width", "height", "fps", "duration", "frames")
_TOKEN_RE = re.compile(r"\{(\w+)\}")
_COUNTER_DIGITS = 5  # the counter's width before `digits` existed: its default, what an older workflow or prompt keeps
DIGITS_RANGE = (1, 8)  # Save Audio's


def _number(value: float) -> str:
    return f"{value:.3f}".rstrip("0").rstrip(".")


def _token_values(width: int, height: int, fps: float, frame_count: int) -> dict:
    """Every filename token but {counter}: the moment of the save, then the video's own values."""
    now = datetime.now()
    return {"date": now.strftime("%Y-%m-%d"), "time": now.strftime("%H-%M-%S"), "width": str(width), "height": str(height), "fps": _number(fps),
            "duration": _number(frame_count / fps), "frames": str(frame_count)}


def _name_template(prefix_part: str, filename: str, values: dict) -> tuple[str, str]:
    """(head, tail): the file is <head><counter><tail><ext>, from the filename's own name (its folders: _output_folder). `values` gives
    every token but {counter}."""
    filename = _filename_parts(filename)[1]
    unknown = sorted({t for t in _TOKEN_RE.findall(filename) if t not in FILENAME_TOKENS})
    if unknown:
        raise ValueError(f"{_NODE_NAME}: unknown filename token(s) {', '.join('{' + t + '}' for t in unknown)}; "
                         f"known: {', '.join('{' + t + '}' for t in FILENAME_TOKENS)}.")
    if filename.count("{counter}") > 1:
        raise ValueError(f"{_NODE_NAME}: {{counter}} may appear only once in the filename.")
    expanded = _TOKEN_RE.sub(lambda m: values.get(m.group(1), m.group(0)), filename)
    if "{counter}" not in expanded:
        base = "_".join(p for p in (prefix_part, _sanitize_component(expanded)) if p)
        if not base:
            raise ValueError(f"{_NODE_NAME}: prefix and filename are both empty; give the file a name.")
        return base + "_", ""
    before, after = expanded.split("{counter}")
    return prefix_part + ("_" if prefix_part else "") + _sanitize_component(before), _sanitize_component(after)


def _publish(staging_path: str, folder: str, head: str, tail: str, ext: str, digits: int, workflow: Optional[str] = None, attempts: int = 100) -> tuple[str, str]:
    """Publishes the staging file as <head><counter><tail><ext> with counter = the highest one of that exact name + 1 (holes are not
    filled; any width counts), written with at least `digits` digits (never cut), never over an existing file: os.link refuses an existing
    name on every platform; a name taken meanwhile is skipped. `workflow` (JSON, workflow_metadata) goes into its metadata first, the
    streams copied as they are (file_publish.embed_workflow). Returns (basename, filename_with_ext)."""
    embed_workflow(staging_path, {e: muxer for muxer, e in CONTAINERS.values()}[ext], workflow)
    pattern = re.compile(rf"^{re.escape(head)}(\d+){re.escape(tail + ext)}$", re.IGNORECASE)

    def next_name():
        counter = 1 + max((int(m.group(1)) for m in map(pattern.match, os.listdir(folder)) if m), default=0)
        basename = f"{head}{counter:0{digits}d}{tail}"
        return os.path.join(folder, basename + ext), (basename, basename + ext)

    published = publish_staged(staging_path, next_name, attempts)
    if published is None:
        raise RuntimeError(f"could not publish the file after {attempts} attempts due to concurrent writers")
    return published


def _continue_record_path(folder: str, filename_with_ext: str) -> str:
    """The record a preview leaves beside itself for its Continue (hidden, in the temp folder ComfyUI clears at startup)."""
    return os.path.join(folder, f".{filename_with_ext}.nexustools_continue.pt")


def _record_of(filename: str, subfolder: str) -> Optional[str]:
    """The record of a preview in the temp folder (None: no such preview)."""
    preview = resolve_video(filename, subfolder, "temp")
    return preview and _continue_record_path(os.path.dirname(preview), filename)


def _drop_record(record_path: str):
    """A Pause record and its editable source go (its Continue with them); the preview and its uncut video stay (the temp folder's rule)."""
    folder, name = os.path.split(record_path)
    delete_file(os.path.join(folder, f"{name[:-len('.nexustools_continue.pt')]}{SOURCE_SUFFIX}.mkv"))
    delete_file(record_path)


def _queued_records() -> set[str]:
    return {_record_of(i.get("preview_filename"), i.get("preview_subfolder", "")) for i in queued_inputs(CONTINUE_NODE_ID)}


def _kept_preview(owner: Optional[str], out: io.NodeOutput) -> io.NodeOutput:
    """`out`'s record (a Pause's preview) becomes `owner`'s newest; its older ones go."""
    video = out.ui["video"][0]
    keep_newest(_kept, owner, _record_of(video["filename"], video["subfolder"]) if video["type"] == "temp" else None, _drop_record, _queued_records())
    return out


def forget(owner: str):
    """A deleted Save Video's records (results_api.py): its previews stay (the temp folder's rule), never a saved file."""
    forget_owner(_kept, owner, _drop_record, _queued_records())


def _passthrough(video_frames=None, video=None) -> tuple:
    """The outputs video_frames and source_video: the source as it came in, the other one blocked with the reason."""
    if video is not None:
        return ExecutionBlocker(f"{_NODE_NAME}: its video_frames output passes on a connected video_frames, but this run's source is a VIDEO. Use source_video."), video
    return video_frames, ExecutionBlocker(f"{_NODE_NAME}: its source_video output passes on a connected VIDEO, but this run's source is video_frames. Use video_frames.")


def _result(folder: str, subfolder: str, basename: str, filename_with_ext: str, folder_type: io.FolderType, audio: Optional[dict], meta: dict,
            passthrough: tuple) -> io.NodeOutput:
    """The outputs and the player's UI result of a saved file, the passthrough pair (_passthrough: video_frames, source_video) at their places."""
    ui = {
        # "video": ComfyUI's queue and assets list it; the node shows it in its own player (web/nexustools_save_video.js)
        "video": [{"filename": filename_with_ext, "subfolder": subfolder, "type": folder_type.value}],
        "nexustools_save_video": [meta],
    }
    return io.NodeOutput(
        InputImpl.VideoFromFile(os.path.join(folder, filename_with_ext)), audio, passthrough[0], basename, filename_with_ext,
        meta["duration"], meta["fps"], meta["width"], meta["height"], meta["frame_count"], passthrough[1], ui=ui,
    )


def _regions_inputs() -> list:
    """The regions and what they make of the video, set on the node's waveform (socketless, optional and last: older workflows and prompts
    save the video whole). Also the Continue's: a Pause's Save takes them as they are at the click."""
    return [
        io.String.Input("regions", default="[]", socketless=True, optional=True,
                        tooltip="The regions (JSON, seconds) drawn on the waveform. None: the video is saved whole."),
        io.Combo.Input("timeline_mode", options=list(TIMELINE_MODES), default="full", socketless=True, optional=True,
                       tooltip="FULL: the whole video, outside the regions as outside_video / outside_audio say. TRIM: first region start to last region end, black and silent between. MERGE: the regions end to end."),
        io.Combo.Input("outside_video", options=["black", "keep"], default="black", socketless=True, optional=True,
                       tooltip="FULL with regions: the frames outside the regions black, or kept."),
        io.Combo.Input("outside_audio", options=["mute", "keep"], default="mute", socketless=True, optional=True,
                       tooltip="FULL with regions: the audio outside the regions silent, or kept."),
    ]


def _embed_input():
    # set in the node's settings panel; optional and last: a workflow saved before it embeds the workflow, the default
    return io.Boolean.Input("embed_workflow", display_name="Embed Workflow", default=True, optional=True, socketless=True,
                            tooltip="On: the workflow is saved in the file's metadata -- open an MP4 in ComfyUI to get it back (MKV holds it too, but ComfyUI does not open MKV files).")


class SaveVideoNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_SaveVideo",
            display_name="Save Video - NexusTools",
            category="NexusTools/Video",
            description="Saves a batch of frames or a VIDEO (and optional audio) as an MP4 or MKV file, or previews it.",
            inputs=[
                # the sockets, in the outputs' order: video, audio, video_frames, filename (all optional: the widgets' saved values never move)
                io.Video.Input("video", optional=True,
                               tooltip="A VIDEO to save instead of video_frames (not both). Its streams are kept: copied, or re-encoded to H.264 only when needed. "
                               "A connected audio replaces its own."),
                io.Audio.Input("audio", optional=True, tooltip="Audio to mux into the video when Audio is On."),
                io.Image.Input("video_frames", optional=True, tooltip="Batch of frames; each image is one video frame. Connect this or video, not both."),
                io.String.Input("filename_input", display_name="filename", optional=True, force_input=True,
                                tooltip="Connected: this text is the filename (tokens included), instead of the one typed in the node."),
                io.Float.Input("fps", default=24.0, min=0.01, max=240.0, step=1, round=False, tooltip="Playback frame rate of video_frames (a VIDEO keeps its own)."),
                io.String.Input("prefix", default="", tooltip="First part of the file name. May contain a subfolder (clips/Video) and %date:...%-style variables."),
                io.String.Input("filename", default="Video", socketless=True,
                                tooltip="Second part of the file name. The file is <prefix>_<filename>_<counter>; empty parts are left out. Folders before it "
                                "(Tina/Video, / or \\) are subfolders of the output folder, made when missing. Tokens: {date} "
                                "{time} {counter} {width} {height} {fps} {duration} {frames}; {counter} places the counter."),
                io.Combo.Input("container", options=list(CONTAINERS), default="MP4", extra_dict={"nexustools_compatibility": COMPATIBILITY},
                               tooltip="File format. MKV is a container like MP4 that accepts more audio codecs."),
                io.Combo.Input("video_codec", options=list(VIDEO_CODECS), default="H.264", tooltip="H.264 plays nearly everywhere; H.265 makes smaller files."),
                io.Combo.Input(
                    "save_mode",
                    options=["save", "preview"],
                    default="save",
                    tooltip="Pass (save): the file goes to the output directory and the workflow goes on. Pause (preview): the file goes to the temp "
                            "directory for review, and the workflow waits for its Save.",
                ),
                io.Boolean.Input("audio_enabled", display_name="Audio", default=True, label_on="On", label_off="Off",
                                 tooltip="On: the audio input is muxed into the file (it must be connected). Off: the file has no audio stream."),
                io.Combo.Input("audio_codec", options=list(AUDIO_CODECS), default="AAC", tooltip="Audio codec, among those the container accepts."),
                io.Combo.Input("audio_quality", options=list(AUDIO_QUALITIES), default="192 kbps",
                               tooltip="Bitrate of the lossy audio codecs (AAC, MP3, Opus). FLAC and PCM are lossless and ignore it; a VIDEO's own copied audio keeps its bitrate."),
                io.Boolean.Input(
                    "trim_to_audio",
                    default=False,
                    tooltip="If audio is shorter than the video, shorten the video to match. Never extends the video.",
                ),
                io.Int.Input(
                    "audio_fade_ms",
                    default=0,
                    min=0,
                    tooltip="Linear fade-out applied to the end of the audio, in milliseconds. 0 disables.",
                ),
                io.Int.Input("digits", default=_COUNTER_DIGITS, min=DIGITS_RANGE[0], max=DIGITS_RANGE[1], optional=True,
                             tooltip="Minimum width of the counter, zero-padded (5: Video_00001). A larger counter is never cut (3: 1234)."),
                *_regions_inputs(),
                _embed_input(),
            ],
            outputs=[
                # the inputs' order first: video, audio, video_frames, filename (a workflow saved with the V174 order is remapped by name when it
                # loads: web/nexustools_save_video_settings.js migrateOutputOrder)
                io.Video.Output(display_name="video", tooltip="The saved file, as a VIDEO."),
                io.Audio.Output(display_name="audio", tooltip="The audio in the file (faded, cut at the end of the video). None when Audio is Off."),
                io.Image.Output(display_name="video_frames", tooltip="The connected video_frames, passed on unchanged (not trimmed). Unavailable when the source is a VIDEO, and after a Continue."),
                io.String.Output(display_name="filename"),
                io.String.Output(display_name="filename_ext"),
                io.Float.Output(display_name="duration", tooltip="Video duration in seconds (frame_count / fps)."),
                io.Float.Output(display_name="fps"),
                io.Int.Output(display_name="width"),
                io.Int.Output(display_name="height"),
                io.Int.Output(display_name="frame_count"),
                io.Video.Output(display_name="source_video", tooltip="The connected VIDEO, passed on unchanged (not the saved file: see video). Unavailable when the source is video_frames, and after a Continue."),
            ],
            hidden=[io.Hidden.unique_id, io.Hidden.extra_pnginfo],
            is_output_node=True,
            not_idempotent=True,
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        # Always report "changed" so this save node re-executes on every Queue
        # Prompt submission, even when every input is byte-identical to the
        # previous run. NaN never compares equal to itself, which is what
        # defeats ComfyUI's input-signature cache here.
        return float("NaN")

    @classmethod
    def execute(
        cls,
        # the parameter order is the node's original one (video_frames first, required then): the schema defaults below only make the
        # now optional video_frames possible in that place
        video_frames: Optional[Input.Image] = None,
        fps: float = 24.0,
        prefix: str = "",
        filename: str = "Video",
        save_mode: str = "save",
        audio_enabled: bool = True,
        container: str = "MP4",
        video_codec: str = "H.264",
        audio_codec: str = "AAC",
        audio_quality: str = "192 kbps",
        trim_to_audio: bool = False,
        audio_fade_ms: int = 0,
        audio: Optional[Input.Audio] = None,
        filename_input: Optional[str] = None,
        digits: int = _COUNTER_DIGITS,
        video: Optional[Input.Video] = None,
        regions: str = "[]",
        timeline_mode: str = "full",
        outside_video: str = "black",
        outside_audio: str = "mute",
        embed_workflow: bool = True,
    ) -> io.NodeOutput:
        if filename_input is not None:
            filename = filename_input
        if video_frames is not None and video is not None:
            raise ValueError(f"{_NODE_NAME}: video_frames and video are both connected. Connect only one source.")
        if video_frames is None and video is None:
            raise ValueError(f"{_NODE_NAME}: nothing to save. Connect video_frames (a batch of frames) or video (a VIDEO).")
        passthrough = _passthrough(video_frames, video)  # before trim_to_audio: the source as it came in
        check_format(container, video_codec, audio_enabled, audio_codec)
        if isinstance(digits, bool) or not isinstance(digits, int) or not DIGITS_RANGE[0] <= digits <= DIGITS_RANGE[1]:
            raise ValueError(f"{_NODE_NAME}: digits must be a whole number from {DIGITS_RANGE[0]} to {DIGITS_RANGE[1]}, got {digits!r}.")
        cut = (parse_regions(regions, _NODE_NAME), timeline_mode, outside_video, outside_audio)
        # a preview never holds the workflow: its Save embeds the one it is queued with
        workflow = None if save_mode == "preview" else workflow_metadata(cls.hidden, embed_workflow)
        if video is not None:
            return _kept_preview(owner_of(cls.hidden), cls._save_video_input(video, prefix, filename, save_mode, audio_enabled, container, video_codec, audio_codec,
                                                                             audio_quality, trim_to_audio, audio_fade_ms, audio, digits, passthrough, cut, workflow))
        width, height = _validate_frames(video_frames)
        if fps <= 0:
            raise ValueError(f"{_NODE_NAME}: fps must be > 0, got {fps}.")
        if not audio_enabled:
            audio = None
        elif audio is None:
            raise ValueError(f"{_NODE_NAME}: Audio is On but no audio is connected. Connect an AUDIO input or set Audio to Off.")
        else:
            audio = _audio_input(audio)
            if trim_to_audio:
                video_frames = _trim_frames_to_audio(video_frames, audio, fps)

        is_preview = save_mode == "preview"
        base_dir = folder_paths.get_temp_directory() if is_preview else folder_paths.get_output_directory()
        folder, subfolder, prefix_part = _output_folder(prefix, filename, base_dir, width, height)
        frame_rate = Fraction(round(fps * 1000), 1000)
        count = int(video_frames.shape[0])
        plan = _plan(*cut, frame_rate, count)
        picks = range(count) if plan is None else plan["picks"]
        frame_count = len(picks)
        file_audio = _file_audio(audio, plan, frame_rate, count, audio_fade_ms)
        head, tail = _name_template(prefix_part, filename, _token_values(width, height, float(frame_rate), frame_count))
        os.makedirs(folder, exist_ok=True)

        _muxer, ext = CONTAINERS[container]
        encode = lambda path, picks, file_audio: _encode(path, container, video_codec, _tensor_frames(video_frames, picks), (width, height), frame_rate,
                                                         file_audio, audio_codec, audio_quality)
        # Encode to a staging file, then publish it on the next free counter name: an existing file is never overwritten. The staging name
        # goes in every outcome (finally): once published it is only a second link to the saved file; after an error or a ComfyUI
        # interruption (a BaseException, passed on unchanged) it is the partial file.
        staging_path = staging_file(folder, ".nexustools_video_", ext)
        try:
            encode(staging_path, picks, file_audio)
            basename, filename_with_ext = _publish(staging_path, folder, head, tail, ext, digits, workflow)
            # a cut file: the uncut video too, for the player to show the regions on (encoded as the file would be without them)
            uncut = None if plan is None else _timeline_source(ext, lambda path: encode(path, range(count), _file_audio(audio, None, frame_rate, count, audio_fade_ms)))
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: failed to encode/write {container} ({video_codec}"
                               f"{f' + {audio_codec}' if file_audio is not None else ''}): {e}") from e
        finally:
            remove_staging(staging_path)

        edit = None
        if is_preview:  # a Pause: the frames kept losslessly, for a Save that changes the regions (the disk permitting)
            problem = _space_problem(folder, count, width, height)
            source, problem = (None, problem) if problem else _keep_source(folder, filename_with_ext, lambda path: _write_source(path, video_frames, frame_rate))
            edit = _edit_record(source, problem, count, frame_rate, (width, height), container, video_codec, audio_codec, audio_quality, audio_fade_ms, audio, cut)
        return _kept_preview(owner_of(cls.hidden), _saved(folder, subfolder, basename, filename_with_ext, is_preview, prefix, filename, head, tail, ext, digits, frame_rate,
                                                          frame_count, width, height, file_audio, passthrough, _timeline(count, frame_rate, audio, uncut), edit))

    @classmethod
    def _save_video_input(cls, video, prefix, filename, save_mode, audio_enabled, container, video_codec, audio_codec, audio_quality,
                          trim_to_audio, audio_fade_ms, audio, digits, passthrough, cut, workflow) -> io.NodeOutput:
        if trim_to_audio:
            raise ValueError(f"{_NODE_NAME}: trim_to_audio cuts video_frames; a VIDEO is saved whole. Turn trim_to_audio off.")
        if not audio_enabled:
            audio = None
        elif audio is not None:
            audio = _audio_input(audio)
        is_preview = save_mode == "preview"
        base_dir = folder_paths.get_temp_directory() if is_preview else folder_paths.get_output_directory()
        folder, subfolder, prefix_part = _output_folder(prefix, filename, base_dir, *video.get_dimensions())
        os.makedirs(folder, exist_ok=True)
        _muxer, ext = CONTAINERS[container]
        naming = (folder, subfolder, prefix_part, prefix, filename, digits, ext, is_preview)
        if cut[0]:
            saved = cls._save_video_regions(video, naming, audio_enabled, audio, container, video_codec, audio_codec, audio_quality, audio_fade_ms, passthrough, cut, workflow)
            if saved is not None:
                return saved
        staging_path = staging_file(folder, ".nexustools_video_", ext)
        try:
            frame_rate, frame_count, width, height, file_audio = _write_video_input(staging_path, video, container, video_codec, audio_enabled, audio,
                                                                                    audio_codec, audio_quality, audio_fade_ms)
            head, tail = _name_template(prefix_part, filename, _token_values(width, height, float(frame_rate), frame_count))
            basename, filename_with_ext = _publish(staging_path, folder, head, tail, ext, digits, workflow)
        except ValueError:
            raise
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: failed to write the VIDEO as {container}: {e}") from e
        finally:
            remove_staging(staging_path)  # as above: every outcome, an interruption included
        source_audio = file_audio if audio is None else audio  # the VIDEO's own copied audio, or the connected one before its fade
        # a Pause's editable source is the preview itself: the VIDEO's own streams (or ComfyUI's encode of them, when they had to change)
        edit = _edit_record(filename_with_ext, None, frame_count, frame_rate, (width, height), container, video_codec, audio_codec, audio_quality, audio_fade_ms,
                            source_audio, cut) if is_preview else None
        return _saved(folder, subfolder, basename, filename_with_ext, is_preview, prefix, filename, head, tail, ext, digits, frame_rate, frame_count, width, height,
                      file_audio, passthrough, _timeline(frame_count, frame_rate, source_audio, None), edit)

    @classmethod
    def _save_video_regions(cls, video, naming, audio_enabled, audio, container, video_codec, audio_codec, audio_quality, audio_fade_ms, passthrough,
                            cut, workflow) -> Optional[io.NodeOutput]:
        """A VIDEO through regions: written as it is (save_to with AUTO container and codec: its own streams, copied whenever ComfyUI can),
        decoded and encoded once through them with the
        node's codecs (H.265 included: this is the node's own encoder, not ComfyUI's), the audio cut alike -- the connected AUDIO, else the
        VIDEO's own. None when the regions change nothing: the VIDEO is then saved as without them."""
        folder, subfolder, prefix_part, prefix, filename, digits, ext, is_preview = naming
        fd, written = tempfile.mkstemp(dir=folder, prefix=".nexustools_video_source_", suffix=".mkv")
        os.close(fd)
        staging_path = None
        try:
            video.save_to(written, format=Types.VideoContainer.AUTO, codec=Types.VideoCodec.AUTO)  # any container: read back by its content
            _check_written(written, "Connect its frames to video_frames instead to save it through regions.")
            with av.open(written) as source:
                if not source.streams.video:
                    raise ValueError(f"{_NODE_NAME}: the VIDEO has no video stream.")
                stream = source.streams.video[0]
                frame_rate = probe(written)["fps"]  # as in _write_video_input
                count = stream.frames or sum(1 for packet in source.demux(stream) if packet.size)
                size = (stream.codec_context.width, stream.codec_context.height)
                embedded = bool(source.streams.audio)
            plan = _plan(*cut, frame_rate, count)
            if plan is None:
                return None
            if audio is None and audio_enabled:
                if not embedded:
                    raise ValueError(f"{_NODE_NAME}: Audio is On but the VIDEO has no audio and no AUDIO is connected. Set Audio to Off.")
                waveform, sample_rate = load(written)
                audio = {"waveform": waveform.unsqueeze(0), "sample_rate": sample_rate}
            file_audio = _file_audio(audio, plan, frame_rate, count, audio_fade_ms)
            encode = lambda path, picks, file_audio: _encode(path, container, video_codec, _file_frames(written, picks, size), size, frame_rate, file_audio,
                                                             audio_codec, audio_quality)
            frame_count = len(plan["picks"])
            head, tail = _name_template(prefix_part, filename, _token_values(*size, float(frame_rate), frame_count))
            staging_path = staging_file(folder, ".nexustools_video_", ext)
            encode(staging_path, plan["picks"], file_audio)
            basename, filename_with_ext = _publish(staging_path, folder, head, tail, ext, digits, workflow)
            uncut = _timeline_source(ext, lambda path: encode(path, range(count), _file_audio(audio, None, frame_rate, count, audio_fade_ms)))
            edit = None
            if is_preview:  # the written VIDEO is the editable source: kept beside the preview
                source = f".{filename_with_ext}{SOURCE_SUFFIX}.mkv"
                os.replace(written, os.path.join(folder, source))
                edit = _edit_record(source, None, count, frame_rate, size, container, video_codec, audio_codec, audio_quality, audio_fade_ms, audio, cut)
        except ValueError:
            raise
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: failed to write the VIDEO through its regions as {container} ({video_codec}): {e}") from e
        finally:
            remove_staging(written)
            if staging_path:
                remove_staging(staging_path)
        return _saved(folder, subfolder, basename, filename_with_ext, is_preview, prefix, filename, head, tail, ext, digits, frame_rate, frame_count, *size,
                      file_audio, passthrough, _timeline(count, frame_rate, audio, uncut), edit)


def _timeline(count: int, frame_rate: Fraction, audio: Optional[dict], uncut: Optional[str]) -> dict:
    """What the node's waveform shows the regions on: the video before them -- its length, the peaks of its audio (cut at its end, not
    faded) -- and, when the file is cut, the uncut video in the temp folder its player plays (else the file itself; a Save that cut an
    uncut preview names that preview, with its "subfolder")."""
    peaks = waveform_peaks(_muxed_audio(audio, frame_rate, count)["waveform"][0]) if audio is not None else None
    return {"duration": count / float(frame_rate), "peaks": peaks, "source": uncut}


def _edit_record(source, problem, count, frame_rate, size, container, video_codec, audio_codec, audio_quality, fade_ms, audio, cut) -> dict:
    """What a Pause's Save needs to make the file again with other regions: the editable source (its file beside the preview, or why
    there is none), the video's frames and rate, the encoding asked for, the source's audio and the regions the preview holds."""
    regions, timeline_mode, outside_video, outside_audio = cut
    return {
        "source": source, "source_problem": problem, "frames": count, "frame_rate": [frame_rate.numerator, frame_rate.denominator], "source_size": list(size),
        "container": container, "video_codec": video_codec, "audio_codec": audio_codec, "audio_quality": audio_quality, "fade_ms": fade_ms,
        # as received (its first clip): the file's audio is made again from it exactly as the run made it (_file_audio)
        "source_audio": None if audio is None else {"waveform": compact(audio["waveform"][:1]), "sample_rate": int(audio["sample_rate"])},
        "regions": [list(r) for r in regions], "timeline_mode": timeline_mode, "outside_video": outside_video, "outside_audio": outside_audio,
    }


def _saved(folder, subfolder, basename, filename_with_ext, is_preview, prefix, filename, head, tail, ext, digits, frame_rate, frame_count, width, height,
           audio, passthrough, timeline, edit) -> io.NodeOutput:
    """The outputs of a published file; a preview also leaves the record its Continue needs (`edit`: _edit_record)."""
    meta = {
        "duration": frame_count / float(frame_rate), "fps": float(frame_rate), "width": width, "height": height, "frame_count": frame_count,
        "peaks": waveform_peaks(audio["waveform"][0]) if audio is not None else None, "timeline": timeline,
    }
    if is_preview:
        # a preview is a Pause: what its Continue needs to save exactly this file, under the name this run asked for -- and the naming it was
        # asked with (prefix, filename, digits), for a name set while the preview waits -- or to make it again with other regions
        torch.save({
            "version": 3, "subfolder": subfolder, "head": head, "tail": tail, "ext": ext, "digits": digits, "prefix": prefix, "filename": filename,
            "size": os.path.getsize(os.path.join(folder, filename_with_ext)), "meta": meta, **edit,
        }, _continue_record_path(folder, filename_with_ext))
    return _result(folder, subfolder, basename, filename_with_ext, io.FolderType.temp if is_preview else io.FolderType.output, audio, meta, passthrough)


class SaveVideoContinueNexusTools(io.ComfyNode):
    """Save Video's Continue (web/nexustools_save_video.js queues it in place of the paused node): the preview the user validated is saved
    as it is -- its exact bytes, no second encode -- to the output folder, under the next free counter, and the outputs come from the record
    the preview left, so the nodes after it run on the saved file. Its name is the one its run asked for, unless the prefix, filename or
    digits given (the node's own values at the click; a linked one is not given) differ from the run's: it is then named as a run names it,
    from those values -- a part not given keeps the run's --, {date} / {time} the moment of this Save, the other tokens the video's."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=CONTINUE_NODE_ID,
            display_name="NexusTools Internal Save Video Continue",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Saves a validated Save Video preview.",
            is_dev_only=True,
            inputs=[
                io.String.Input("preview_filename", tooltip="The preview file in the temp folder."),
                io.String.Input("preview_subfolder", default=""),
                io.String.Input("prefix", optional=True),
                io.String.Input("filename", optional=True),
                io.Int.Input("digits", min=DIGITS_RANGE[0], max=DIGITS_RANGE[1], optional=True),
                *_regions_inputs(),
                _embed_input(),
            ],
            outputs=SaveVideoNexusTools.define_schema().outputs,
            hidden=[io.Hidden.extra_pnginfo],
            is_output_node=True,
            not_idempotent=True,
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        return float("NaN")

    @classmethod
    def execute(cls, preview_filename: str, preview_subfolder: str, prefix: Optional[str] = None, filename: Optional[str] = None,
                digits: Optional[int] = None, regions: str = "[]", timeline_mode: str = "full", outside_video: str = "black",
                outside_audio: str = "mute", embed_workflow: bool = True) -> io.NodeOutput:
        preview = resolve_video(preview_filename, preview_subfolder, "temp")
        record_path = preview and _continue_record_path(os.path.dirname(preview), preview_filename)
        if not preview or not os.path.isfile(record_path):
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} is no longer available (ComfyUI clears its temp folder when it "
                             "restarts). Run the workflow again.")
        record = torch.load(record_path, map_location="cpu", weights_only=True)
        if not isinstance(record, dict) or record.get("version") not in (2, 3):
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} was made by another or incompatible version of NexusTools. "
                             "Run the workflow again.")
        if os.path.getsize(preview) != record["size"]:
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} changed since it was made. Run the workflow again.")
        cut = (parse_regions(regions, _NODE_NAME), timeline_mode, outside_video, outside_audio)

        # the preview's content and the one asked for now: the same plan of the same source makes the same file -- copied, never encoded again
        meta = record["meta"]
        if record["version"] == 2:  # made before the regions: it can only be saved whole
            if cut[0]:
                raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} was made by an older NexusTools, without regions: it can only be "
                                 "saved as it is. Remove the regions, or run the workflow again.")
            plan = run_plan = None
        else:
            frame_rate, count = Fraction(*record["frame_rate"]), record["frames"]
            run_plan = _plan([tuple(r) for r in record["regions"]], record["timeline_mode"], record["outside_video"], record["outside_audio"], frame_rate, count)
            plan = _plan(*cut, frame_rate, count)
        changed = plan != run_plan
        if changed:
            meta, source, size = dict(meta), record["source"], tuple(record["source_size"])
            source_path = source and os.path.join(os.path.dirname(preview), source)
            if not source_path or not os.path.isfile(source_path):
                why = record.get("source_problem") or "it is no longer in the temp folder"
                raise ValueError(f"{_NODE_NAME}: the regions changed, but the source of {preview_filename} cannot be encoded again: {why}. Save it "
                                 "with the regions it was made with, or run the workflow again.")
            picks = range(count) if plan is None else plan["picks"]
            audio = _file_audio(record["source_audio"], plan, frame_rate, count, record["fade_ms"])
            meta.update(duration=len(picks) / float(frame_rate), frame_count=len(picks), peaks=waveform_peaks(audio["waveform"][0]) if audio is not None else None)
            if meta["timeline"]["source"] is None:  # the preview was the uncut video: the player shows the regions on it, no longer on the file
                meta["timeline"] = {**meta["timeline"], "source": preview_filename, "subfolder": preview_subfolder}
        else:
            audio = record["audio"] if record["version"] == 2 else _file_audio(record["source_audio"], run_plan, frame_rate, count, record["fade_ms"])

        output_dir = folder_paths.get_output_directory()
        run = {"prefix": record.get("prefix"), "filename": record.get("filename"), "digits": record.get("digits", _COUNTER_DIGITS)}
        asked = {"prefix": prefix, "filename": filename, "digits": digits}
        # a record made before the naming was kept has none: its run's name, as it always was; a file made again takes the tokens of what it holds
        if run["prefix"] is not None and (changed or any(value is not None and value != run[key] for key, value in asked.items())):
            naming = {key: run[key] if value is None else value for key, value in asked.items()}
            folder, subfolder, prefix_part = _output_folder(naming["prefix"], naming["filename"], output_dir, meta["width"], meta["height"])
            head, tail = _name_template(prefix_part, naming["filename"], _token_values(meta["width"], meta["height"], meta["fps"], meta["frame_count"]))
            digits = naming["digits"]
        else:
            subfolder, head, tail, digits = record["subfolder"], record["head"], record["tail"], run["digits"]
            folder = _within(output_dir, subfolder) if subfolder else output_dir
        os.makedirs(folder, exist_ok=True)
        staging_path = staging_file(folder, ".nexustools_video_", record["ext"])
        try:
            if changed:  # one encode, from the editable source (never from the lossy preview), with the encoding the run asked for
                _encode(staging_path, record["container"], record["video_codec"], _file_frames(source_path, picks, size), size, frame_rate, audio,
                        record["audio_codec"], record["audio_quality"])
            else:
                shutil.copyfile(preview, staging_path)
            basename, filename_with_ext = _publish(staging_path, folder, head, tail, record["ext"], digits, workflow_metadata(cls.hidden, embed_workflow))
        except ValueError:
            raise
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: could not save the preview {preview_filename} to the output folder: {e}") from e
        finally:
            remove_staging(staging_path)  # every outcome, an interruption included (see SaveVideoNexusTools.execute); a failed Save can be tried again
        if record["version"] == 3 and (record["source"] or "").endswith(f"{SOURCE_SUFFIX}.mkv"):  # saved: its own editable source goes
            remove_staging(os.path.join(os.path.dirname(preview), record["source"]))
        gone = ExecutionBlocker(f"{_NODE_NAME}: video_frames and source_video pass on the run's source, which a Continue (Save of a preview) no "
                                "longer has. Run the workflow again with Pass to use them.")
        return _result(folder, subfolder, basename, filename_with_ext, io.FolderType.output, audio, meta, (gone, gone))
