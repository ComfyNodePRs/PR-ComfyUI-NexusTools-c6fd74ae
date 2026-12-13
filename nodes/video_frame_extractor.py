"""Video Frame Extractor - NexusTools: the frames of a video's ORIGINAL source -- its first, last, a range, the frame at Load Video's
playhead, or those of the regions drawn on Load Video -- exported as PNG files. The export is started from the node (its Extract button,
nodes/video_frame_extractor_api.py), never by a run: the node itself runs nothing.

Source frames are Load Video's (nodes/load_video.py probe): the frames the decoder presents, in presentation order, frame 0 the first; never
a selection, a forced rate, a resize, a flip or Replace's black. The node's preview (web/nexustools_video_frame_extractor.js) follows the
Load Video connected to it live; its thumbnails and the export decode the same way (iter_source_frames).

Regions (source_regions): the `region` JSON of Load Video (seconds on the file's timeline from its first frame), joined as Load Video joins
them, then put on source frames -- [first, last) with Load Video's rounding at the source's own rate (video_regions.region_frames); a VFR
source takes the frames whose timestamp lies inside the region. region_plan's frames are not used: they are on Load Video's OUTPUT timeline
(MERGE renumbers them, a forced rate moves them).

Export (export_plan, export_name, export_folder, write_frames): the PNG files of one tab's choices, named after the video, the region, what
chose the frame and its 1-based source frame (RG_00005_range_0120.png, RG_00005_R01_first_0057.png), in a new folder
<destination>/<name>_<counter> -- inside ComfyUI's output folder, or any folder asked from the computer ComfyUI runs on --, <name>
RG_00005_VIDEO or RG_00005_REGION_01_0057-0092 (the region's first and last source frames), the counter the highest one of that name + 1, the
folder made exclusively, so two exports never share one. The frames are
decoded once each, in source order, one at a time; each PNG is written to a staging file and linked to its name (never over a file). A
failed or cancelled export keeps its finished PNGs, loses its staging file, and its folder is renamed <name>_<counter>_incomplete (removed
when it holds nothing).
"""

import os
import re
from bisect import bisect_left

import av
from PIL import Image

import folder_paths
from comfy_api.latest import io

from .file_publish import publish_staged, remove_staging, staging_file
from .load_video_api import _UNSAFE, _WINDOWS_DEVICES
from .video_regions import RegionPlan, region_frames

_NODE_NAME = "Video Frame Extractor - NexusTools"
SEEK_GAP = 48  # frames: a frame further ahead is reached by a seek, a nearer one by decoding on
PNG_COMPRESS_LEVEL = 4  # ComfyUI's Save Image
INCOMPLETE = "_incomplete"
OPTIONS = ("first", "last", "all", "range", "playhead")


def source_regions(info: dict, regions: list[tuple[float, float]]) -> list[tuple[int, int]]:
    """The source frames [first, last) of each region (load_video.parse_regions' list) on the probed source `info`."""
    if info["vfr"] is None:
        return region_frames(regions, info["fps"], info["frames"])
    times, _, time_base = info["vfr"]
    seconds = [float(t * time_base) for t in times]
    frames = []
    for start, end in regions:
        first, last = bisect_left(seconds, start - 1e-6), bisect_left(seconds, end - 1e-6)
        if last <= first:
            continue
        if frames and first <= frames[-1][1]:
            frames[-1] = (frames[-1][0], max(last, frames[-1][1]))
        else:
            frames.append((first, last))
    return frames


def iter_source_frames(path: str, info: dict, indexes: list[int]):
    """(index, av.VideoFrame) for each source frame of `indexes` (increasing, distinct), each decoded once: a frame more than SEEK_GAP
    ahead is reached by a seek to the keyframe before its timestamp, a nearer one by decoding on; a seek that lands past it decodes from
    the start. A source without timestamps (info["pts"] None) is decoded from its start, its frames counted in decode order as Load
    Video counts them. Only the decoder's own frames are held."""
    with av.open(path) as container:
        stream = container.streams.video[0]
        stream.thread_type = "AUTO"
        if info["pts"] is None:
            wanted = iter(indexes)
            target = next(wanted, None)
            for i, frame in enumerate(container.decode(stream)):
                if target is None:
                    return
                if i == target:
                    yield i, frame
                    target = next(wanted, None)
            if target is not None:
                raise ValueError(f"{_NODE_NAME}: the decoder presented fewer than {target + 1} frames; the file may be damaged.")
            return
        decoded, at = None, None
        for index in indexes:
            target = info["pts"][index]
            for seek in (None, target, 0):  # decoding on, a seek before it, the start
                if seek is None and (decoded is None or index - at > SEEK_GAP):
                    continue
                if seek is not None:
                    container.seek(seek, stream=stream)
                    decoded = container.decode(stream)
                frame = next((f for f in decoded if f.pts is not None and f.pts >= target), None)
                if frame is not None and frame.pts == target:
                    break
            else:
                raise ValueError(f"{_NODE_NAME}: frame {index + 1} could not be decoded; the file may be damaged.")
            at = index
            yield index, frame


def source_frame(path: str, info: dict, index: int) -> Image.Image:
    """Source frame `index` as an RGB image."""
    if not 0 <= index < info["frames"]:
        raise ValueError(f"{_NODE_NAME}: frame {index + 1} is outside the video ({info['frames']} frames).")
    return next(iter_source_frames(path, info, [index]))[1].to_image()


def safe_stem(name: str) -> str:
    """The video's file name without folder or extension, Unicode, accents and spaces kept: only what a Windows name cannot hold becomes
    "_" (load_video_api's rules)."""
    stem = _UNSAFE.sub("_", os.path.splitext(name.replace("\\", "/").rsplit("/", 1)[-1])[0]).rstrip(" .") or "video"  # never a drive: "a:b" is a name
    return f"{stem}_" if stem.upper() in _WINDOWS_DEVICES else stem


def shown_range(options: dict, count: int) -> tuple[int, int]:
    """Range's [start, end] (1-based, end included) within `count` frames: the node's own rule (shownRange)."""
    end = min(options.get("end") or count, count)
    return min(options["start"], end), end


def export_plan(stem: str, frames: int, tab: str, options: dict, regions: list[tuple[int, int]], playhead: int | None, first_number: int = 1) -> list[tuple[str, int]]:
    """[(file name without .png, source frame)] of one tab's choices, in source order, each name once. `options`: first, last, all, range,
    playhead (bool), start, end (1-based, end None = the last) -- on the Video tab on the source (cut at its end), on the Regions tab inside
    each region (a region shorter than start gives no range); `playhead`: the source frame at Load Video's playhead (None: unknown), exported on the
    Regions tab only inside a region; `first_number`: the number of the first of `regions` (a region exported alone keeps its own). Each
    option names its own files (<stem>[_R<NN>]_<option>_<frame>): a frame two options choose is two files, decoded once (write_frames).
    ValueError when it names no frame."""
    n = lambda i: f"{i + 1:0{frame_digits(frames)}d}"
    names = {}
    if tab == "video":
        spans = [("", 0, frames)]
    else:
        spans = [(f"_R{r + first_number:02d}", a, b) for r, (a, b) in enumerate(regions)]
    for label, a, b in spans:
        if options.get("first"):
            names[f"{stem}{label}_first_{n(a)}"] = a
        if options.get("last"):
            names[f"{stem}{label}_last_{n(b - 1)}"] = b - 1
        if options.get("all"):
            names.update((f"{stem}{label}_all_{n(i)}", i) for i in range(a, b))
        if options.get("range") and (tab == "video" or options["start"] <= b - a):  # the source: cut at its end, as the preview shows it
            s, e = shown_range(options, b - a)
            names.update((f"{stem}{label}_range_{n(i)}", i) for i in range(a + s - 1, a + e))
        if options.get("playhead") and playhead is not None and a <= playhead < b:
            names[f"{stem}{label}_playhead_{n(playhead)}"] = playhead
    if not names:
        raise ValueError(f"{_NODE_NAME}: nothing to export -- no option checked, or none names a frame (Regions: the playhead outside every region, a Range starting after every region's end).")
    return sorted(names.items(), key=lambda item: (item[1], item[0]))


def frame_digits(frames: int) -> int:
    """Digits of a source frame number in a name: 4 at least, more for a longer video."""
    return max(4, len(str(frames)))


def export_name(stem: str, frames: int, region: tuple[int, int] | None = None, number: int = 1) -> str:
    """An export folder's name before its counter: <stem>_VIDEO for the Video tab, else <stem>_REGION_<NN>_<first>-<last>, the region
    `region` ([a, b) source frames, numbered `number`) as 1-based source frames, its last included."""
    if region is None:
        return f"{stem}_VIDEO"
    digits = frame_digits(frames)
    return f"{stem}_REGION_{number:02d}_{region[0] + 1:0{digits}d}-{region[1]:0{digits}d}"


def destination_folder(destination: str, local: bool = False) -> tuple[str, list[str], bool]:
    """(the folder, its parts, whether it is a full path) of `destination`, nothing made: a relative path is a folder inside ComfyUI's
    output folder, a first part "Output" (any case) standing for that folder itself ("", "." and "Output" = the output folder, Output/Frames =
    Frames); a full path (D:\\Frames, \\\\server\\share\\frames) any folder, only when `local` -- the request came from the computer ComfyUI
    runs on, so a ComfyUI listening on the network never lets another machine write anywhere. ValueError for a full path from another
    computer, a drive-relative path (C:x), "..", or a name Windows refuses."""
    text = (destination or "").strip()
    full = os.path.isabs(text) and (os.name != "nt" or bool(os.path.splitdrive(text)[0]))  # "\\x" (the current drive) is not one
    if full:
        if not local:
            raise ValueError(f"{_NODE_NAME}: a destination outside ComfyUI's output folder ({text}) is accepted only from the computer ComfyUI runs on, in a page opened at localhost or 127.0.0.1 without a proxy.")
        base = os.path.normpath(text)
        parts = [p for p in os.path.splitdrive(text)[1].replace("\\", "/").split("/") if p not in ("", ".")]
    else:
        if ":" in text or text.startswith(("/", "\\")):
            raise ValueError(f"{_NODE_NAME}: the destination {text!r} is neither a folder inside ComfyUI's output folder (Output, Output/Frames) nor a full path (D:\\Frames).")
        parts = [p for p in text.replace("\\", "/").split("/") if p not in ("", ".")]
        if parts and parts[0].lower() == "output":
            parts = parts[1:]
        output = folder_paths.get_output_directory()
        base = os.path.abspath(os.path.join(output, *parts))
    if ".." in parts:
        raise ValueError(f"{_NODE_NAME}: the destination {text!r} " + ("holds \"..\": write the folder itself." if full else "goes outside ComfyUI's output folder."))
    for part in parts:
        if _UNSAFE.search(part) or part.upper() in _WINDOWS_DEVICES or part != part.rstrip(" ."):
            raise ValueError(f"{_NODE_NAME}: the destination {text!r} holds a folder name Windows refuses ({part!r}).")
    if not full and not folder_paths.is_within_directory(output, base):
        raise ValueError(f"{_NODE_NAME}: the destination {text!r} is outside ComfyUI's output folder.")
    return base, parts, full


def export_folder(destination: str, name: str, local: bool = False) -> tuple[str, str]:
    """A new folder <destination>/<name>_<counter> (destination_folder's rules; `name`: export_name) -- (its path, the path shown: output/...
    inside ComfyUI's output folder, else the full path). Made if missing. The counter is the highest one of that name (an incomplete export's
    included, any case) + 1, four digits at least, a gap never filled; the folder is made exclusively, so a name another export took meanwhile
    is chosen again. ValueError for a destination refused, or a folder that cannot be made (permissions, a file in the way)."""
    base, parts, full = destination_folder(destination, local)
    pattern = re.compile(rf"^{re.escape(name)}_(\d+)(?:{INCOMPLETE})?$", re.IGNORECASE)  # Windows: rg_00005_video_0003 is that folder too
    try:
        os.makedirs(base, exist_ok=True)
        for _ in range(1000):
            counter = 1 + max((int(m.group(1)) for m in map(pattern.match, os.listdir(base)) if m), default=0)
            folder = f"{name}_{counter:04d}"
            try:
                os.mkdir(os.path.join(base, folder))
            except FileExistsError:
                continue
            return os.path.join(base, folder), os.path.join(base, folder) if full else "/".join(["output", *parts, folder])
    except OSError as e:
        raise ValueError(f"{_NODE_NAME}: the destination {base} cannot be used: {e.strerror or e}.") from None
    raise RuntimeError(f"{_NODE_NAME}: no free folder name in {base} after 1000 attempts.")


def write_png(image: Image.Image, folder: str, name: str) -> None:
    """`image` as <folder>/<name>.png: a staging file, linked to its name only once complete, never over an existing file."""
    staging = staging_file(folder, ".nexustools_frame_", ".png")
    try:
        image.save(staging, "PNG", compress_level=PNG_COMPRESS_LEVEL)
        path = os.path.join(folder, f"{name}.png")
        if publish_staged(staging, lambda: (path, path), 1) is None:
            raise FileExistsError(f"{_NODE_NAME}: {path} already exists; it was not overwritten.")
    finally:
        remove_staging(staging)


def write_frames(path: str, info: dict, plan: list[tuple[str, int]], folder: str, cancelled, progress) -> int:
    """Writes the files of `plan` into `folder`, each source frame decoded once (iter_source_frames) and dropped once its files are
    written; progress(written) after each file. InterruptedError when cancelled() turns true (checked before each frame). Returns the
    number of files written."""
    names = {}
    for name, index in plan:
        names.setdefault(index, []).append(name)
    written = 0
    frames = iter_source_frames(path, info, sorted(names))
    try:
        while True:
            if cancelled():
                raise InterruptedError(f"{_NODE_NAME}: export cancelled.")
            item = next(frames, None)
            if item is None:
                return written
            index, frame = item
            image = frame.to_image()
            for name in names[index]:
                write_png(image, folder, name)
                written += 1
                progress(written)
    finally:
        frames.close()


def mark_incomplete(folder: str) -> str | None:
    """After a failed or cancelled export: its folder renamed <name>_incomplete (its new path), or removed when it holds nothing (None)."""
    if not os.listdir(folder):
        os.rmdir(folder)
        return None
    os.rename(folder, folder + INCOMPLETE)
    return folder + INCOMPLETE


class VideoFrameExtractorNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_VideoFrameExtractor",
            display_name="Video Frame Extractor - NexusTools",
            category="NexusTools/Video",
            search_aliases=["extract frames", "frame extractor", "video to png", "export frames", "save frames"],
            inputs=[
                io.Video.Input("video", optional=True, tooltip="The video whose frames are exported, from Load Video - NexusTools."),
                io.Image.Input("video_frames", optional=True, tooltip="Load Video's video_frames."),
                RegionPlan.Input("region_plan", optional=True, tooltip="Load Video's region_plan: the Regions tab exports the regions drawn on that Load Video."),
            ],
            outputs=[],
        )

    @classmethod
    def execute(cls, video=None, video_frames=None, region_plan=None) -> io.NodeOutput:
        return io.NodeOutput()
