"""Regions on a video's frame sequence, shared by Load Video and Save Video - NexusTools: the `regions` JSON, the frames each region
covers, what FULL / TRIM / MERGE (and FULL's black outside the regions) make of a sequence, and the audio that goes with it.

A region is {"start", "end"} in seconds on the sequence (frame k at k / fps). Regions are sorted, those touching or overlapping in seconds
joined, then each one is the window a seconds selection gives -- output frames [floor(start * fps + 0.5), that + floor((end - start) *
fps + 0.5)) --, cut at the end; overlaps left by the rounding joined: never a frame twice. A region holding no frame is left out.
  FULL   the whole sequence; outside the regions black frames (black) or the source's.
  TRIM   from the first region's start to the last region's end; black frames between the regions.
  MERGE  the regions' frames end to end.
Audio (region_audio): silence outside the regions when muted (FULL / TRIM); in MERGE each region's audio starts at its first frame's
output sample and lasts as long as its frames do on the output, so the sound never drifts from the picture at the joins.
"""

import json
import math
from fractions import Fraction

import torch
from comfy_api.latest import io

# Load Video's regions as the Regions Generator / Regions Assembler use them (region_plan)
RegionPlan = io.Custom("NEXUSTOOLS_REGION_PLAN")


def sample_index(seconds: float, sample_rate: int) -> int:
    """The sample at `seconds`: floor(t * rate + 0.5), the rounding every cut of the video nodes uses."""
    return math.floor(seconds * sample_rate + 0.5)


def parse_regions(text, node_name: str) -> list[tuple[float, float]]:
    """A regions widget: a JSON list of {"start": s, "end": s}, 0 <= start < end, finite; sorted, and those touching or overlapping
    joined. ValueError (opened by `node_name`) otherwise."""
    try:
        raw = json.loads(text or "[]")
    except json.JSONDecodeError as e:
        raise ValueError(f"{node_name}: the regions are not valid JSON ({e}).") from None
    ok = isinstance(raw, list) and all(isinstance(r, dict) and set(r) == {"start", "end"} and all(
        isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in r.values()) and 0 <= r["start"] < r["end"] for r in raw)
    if not ok:
        raise ValueError(f"{node_name}: the regions must be a list of {{\"start\", \"end\"}} in seconds with 0 <= start < end, got {text!r}.")
    regions = []
    for start, end in sorted((float(r["start"]), float(r["end"])) for r in raw):
        if regions and start <= regions[-1][1]:
            regions[-1] = (regions[-1][0], max(end, regions[-1][1]))
        else:
            regions.append((start, end))
    return regions


def region_frames(regions: list[tuple[float, float]], fps: Fraction, total: int) -> list[tuple[int, int]]:
    """The output frames [first, last) of each region on a sequence of `total` frames at `fps`, the seconds selection's rounding; overlaps
    the rounding leaves joined, regions without a frame left out."""
    frames = []
    for start, end in regions:
        first = math.floor(start * fps + 0.5)
        last = min(first + math.floor((end - start) * fps + 0.5), total)
        if last <= first:
            continue
        if frames and first <= frames[-1][1]:
            frames[-1] = (frames[-1][0], max(last, frames[-1][1]))
        else:
            frames.append((first, last))
    return frames


def apply_regions(whole: list, frames: list[tuple[int, int]], mode: str, black: bool) -> tuple[list, int]:
    """What `mode` makes of the sequence `whole` (one entry per frame) with the regions' `frames`: (the entries kept, None for a black
    frame; the first one's index on `whole`)."""
    if mode == "merge":
        return [p for a, b in frames for p in whole[a:b]], frames[0][0]
    first, last = (frames[0][0], frames[-1][1]) if mode == "trim" else (0, len(whole))
    if mode == "full" and not black:
        return whole, 0
    picks = [None] * (last - first)
    for a, b in frames:
        picks[a - first:b - first] = whole[a:b]
    return picks, first


def selection_window(fps: Fraction, picks: list, first: int, frames: list[tuple[int, int]]) -> tuple[float, float]:
    """[start, end) seconds of a selection on the sequence: where its audio is cut. MERGE's (its picks are the regions' only): the first
    region's start to the last one's end."""
    last = frames[-1][1] if frames and len(picks) < frames[-1][1] - first else first + len(picks)
    return first / float(fps), last / float(fps)


def region_audio(waveform: torch.Tensor, sample_rate: int, origin: float, fps: Fraction, picks: list, first: int, frames: list[tuple[int, int]],
                 mute: bool) -> torch.Tensor:
    """The audio of a selection from `waveform`, the track over its selection_window (sample 0 at output frame `first`; `origin`: that
    sequence's time 0 on the track's timeline, in seconds). With regions (`frames`): silence outside them when `mute` (FULL / TRIM), written
    into `waveform` itself; in MERGE the regions' audio end to end, each piece starting at its first frame's sample and as long as its frames
    last on the output (a piece whose track ended early filled with silence); the last piece runs to the window's end, as one region's
    audio always did."""
    merge = frames and len(picks) < frames[-1][1] - first
    if not frames or not (mute or merge):
        return waveform
    zero = sample_index(origin + first / float(fps), sample_rate)
    at = lambda k: sample_index(origin + k / float(fps), sample_rate) - zero  # output frame k of the whole sequence -> window sample
    if not merge:
        done = 0
        for a, b in frames + [(first + len(picks),) * 2]:
            waveform[..., done:max(at(a), done)] = 0
            done = at(b)
        return waveform
    pieces, done = [], 0  # output frames so far
    for a, b in frames[:-1]:
        length = sample_index((done + b - a) / float(fps), sample_rate) - sample_index(done / float(fps), sample_rate)
        piece = waveform[..., at(a):at(a) + length]
        pieces.append(torch.nn.functional.pad(piece, (0, length - piece.shape[-1])))
        done += b - a
    pieces.append(waveform[..., at(frames[-1][0]):])
    return torch.cat(pieces, -1)


def region_plan(fps: Fraction, picks: list, first: int, frames: list[tuple[int, int]], mode: str, black: bool, mute: bool, origin: float,
                sample_rate: int | None) -> dict:
    """The plan of a selection (select_frames) for the Regions nodes, on the OUTPUT timeline (frame 0 = the selection's first frame, sample 0
    = its audio's first sample, the samples region_audio cuts at): its regions and the parts left to generate -- outside the regions in FULL,
    between them in TRIM, none in MERGE or without regions -- with the policy those parts got (FULL: outside_video / outside_audio; TRIM:
    black and silent). Plain JSON values."""
    merge = frames and len(picks) < frames[-1][1] - first
    gaps = []
    if frames and not merge:
        end = first + len(picks)
        edges = [first] + [k for a, b in frames for k in (a, b)] + [end]
        gaps = [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b > a]  # TRIM: its window starts and ends on a region
    zero = sample_index(origin + first / float(fps), sample_rate) if sample_rate else 0
    at = lambda k: sample_index(origin + k / float(fps), sample_rate) - zero if sample_rate else None
    span = lambda a, b: {"frames": [a - first, b - first], "samples": [at(a), at(b)]}
    if merge:
        regions, k = [], 0
        for a, b in frames:
            regions.append([k, k + b - a])
            k += b - a
    else:
        regions = [[a - first, b - first] for a, b in frames]
    policy = None if not frames or merge else {"video": "black", "audio": "mute"} if mode == "trim" else {"video": "black" if black else "keep", "audio": "mute" if mute else "keep"}
    return {"version": 1, "fps": [fps.numerator, fps.denominator], "frames": len(picks), "sample_rate": sample_rate,
            "mode": ("merge" if merge else mode) if frames else None, "policy": policy, "regions": regions, "targets": [span(a, b) for a, b in gaps]}


def replace_plan(fps: Fraction, picks: list, first: int, frames: list[tuple[int, int]], black: bool, mute: bool, origin: float, sample_rate: int | None) -> dict:
    """The plan of a Replace selection (Load Video's selection_mode): the regions themselves are the targets, on region_plan's output
    timeline and rounding, the policy the one applied inside them."""
    zero = sample_index(origin + first / float(fps), sample_rate) if sample_rate else 0
    at = lambda k: sample_index(origin + k / float(fps), sample_rate) - zero if sample_rate else None
    return {"version": 1, "fps": [fps.numerator, fps.denominator], "frames": len(picks), "sample_rate": sample_rate, "mode": "full",
            "selection_mode": "replace", "policy": {"video": "black" if black else "keep", "audio": "mute" if mute else "keep"},
            "regions": [[a - first, b - first] for a, b in frames], "targets": [{"frames": [a - first, b - first], "samples": [at(a), at(b)]} for a, b in frames]}
