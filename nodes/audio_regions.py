"""Regions on an AUDIO's own timeline, shared by Mixer - NexusTools (its tracks), Load Audio, Preview Audio and Save Audio - NexusTools:
which samples are active, and the FULL / TRIM / MERGE timeline they give. Pure tensor work on [batch, channels, samples]; no resampling,
no gain.

A region is {"start", "end"} in seconds; region -> samples: floor(t * sample_rate + 0.5), clamped, half-open (selection_samples).
No region means the whole audio is active. FULL keeps the timeline (silence outside the regions), TRIM keeps the first to the last
active sample (internal gaps kept), MERGE keeps the active intervals end to end (gaps removed). A region past the audio's end is cut at
it for that run (its saved seconds are never rewritten); one wholly past it holds no sample and is left out.
web/nexustools_mixer_state.js (activeSamples, trackPieces) previews the same rules.
"""

import json
import math

import torch


def parse_regions(text: str, name: str) -> list:
    """A `regions` widget: a JSON list of {"start", "end"} (finite seconds, 0 <= start < end), put in time order; overlapping regions
    are refused, never merged or repaired. `name` opens the error messages."""
    try:
        raw = json.loads(text)
    except json.JSONDecodeError as e:
        raise ValueError(f"{name}: the regions are not valid JSON ({e}).") from None
    if not isinstance(raw, list):
        raise ValueError(f"{name}: the regions must be a list of {{\"start\", \"end\"}}, got {raw!r}.")
    regions = []
    for i, r in enumerate(raw):
        ok = isinstance(r, dict) and set(r) == {"start", "end"} and all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in r.values())
        if not ok or not 0 <= r["start"] < r["end"]:
            raise ValueError(f"{name}: region {i + 1} must be {{\"start\", \"end\"}} in seconds with 0 <= start < end, got {r!r}.")
        regions.append({"start": float(r["start"]), "end": float(r["end"])})
    regions.sort(key=lambda r: r["start"])
    for a, b in zip(regions, regions[1:]):
        if b["start"] < a["end"]:
            raise ValueError(f"{name}: the regions {a['start']} - {a['end']} s and {b['start']} - {b['end']} s overlap. Regions may touch, never overlap.")
    return regions


def selection_samples(start: float, end: float, sample_rate: int, total: int) -> tuple[int, int]:
    first = min(max(math.floor(start * sample_rate + 0.5), 0), total)
    last = total if end <= 0 else min(max(math.floor(end * sample_rate + 0.5), 0), total)
    return first, last


def active_spans(regions: list, sample_rate: int, n: int) -> list[tuple[int, int]]:
    """The samples active on an `n`-sample timeline, as [first, last) intervals in time order: each region's with selection_samples (a
    region with no sample left out), else all of it."""
    spans = [selection_samples(r["start"], r["end"], sample_rate, n) for r in regions] if regions else [(0, n)]
    return [(a, b) for a, b in spans if b > a]


def active_samples(audio: dict, regions: list) -> list[tuple[int, int]]:
    """active_spans on the audio's own timeline."""
    return active_spans(regions, audio["sample_rate"], audio["waveform"].shape[-1])


def apply_regions(audio: dict, regions: list) -> dict:
    """The audio inside any of its regions, silence outside all of them, on its own timeline (nothing is moved or shortened). No region is
    the very same AUDIO."""
    if not regions:
        return audio
    w = audio["waveform"]
    masked = torch.zeros_like(w)
    for first, last in active_samples(audio, regions):
        masked[..., first:last] = w[..., first:last]
    return {"waveform": masked, "sample_rate": audio["sample_rate"]}


def region_pieces(regions: list, sample_rate: int, n: int, mode: str, name: str) -> list[tuple[int, int]]:
    """The samples kept of an `n`-sample timeline, end to end: "full" all of it; "trim" the first to the last active sample (internal gaps
    kept); "merge" the active intervals in order (the gaps removed). Without a region, all of it in every mode. `name` opens the error message."""
    if mode == "full" or not regions:
        return [(0, n)]
    spans = active_spans(regions, sample_rate, n)
    if not spans:
        raise ValueError(f"{name} has nothing to keep in {mode.upper()}: its regions hold no sample.")
    return [(spans[0][0], spans[-1][1])] if mode == "trim" else spans


def track_pieces(audio: dict, regions: list, mode: str, name: str) -> list[tuple[int, int]]:
    """region_pieces on the audio's own timeline (a track's source, a Load / Preview / Save Audio's audio)."""
    return region_pieces(regions, audio["sample_rate"], audio["waveform"].shape[-1], mode, name)


def cut(waveform: torch.Tensor, pieces: list) -> torch.Tensor:
    """The pieces of `waveform` end to end; all of it is the very same tensor."""
    if pieces == [(0, waveform.shape[-1])]:
        return waveform
    return torch.cat([waveform[..., a:b] for a, b in pieces], dim=-1)


def timeline(audio, canonical: dict, regions: list, mode: str, name: str):
    """What a node passes on through its regions: `audio` itself without a region, else the canonical AUDIO (`audio` as a plain dict) cut
    by these rules -- a new dict, same sample rate. Regions holding no sample of it are refused. `name` opens the error message."""
    if not regions:
        return audio
    n, rate = canonical["waveform"].shape[-1], canonical["sample_rate"]
    if not active_samples(canonical, regions):
        raise ValueError(f"{name}: the regions hold no sample of the audio ({n / rate:.3f} s): they are outside it. Check the regions.")
    pieces = track_pieces(canonical, regions, mode, name)
    return {"waveform": cut(apply_regions(canonical, regions)["waveform"], pieces), "sample_rate": rate}
