"""Shared contracts for the NexusTools speaker-diarization feature.

Used by the separation / diarization loaders, the diarization backends and the
nodes that consume them. No inference logic lives here -- only model-category
registration and the data shapes/interface they agree on. Backend-specific code
does not belong in this file.
"""

import contextlib
import contextvars
import os
from dataclasses import dataclass, field
from typing import Any, Optional, Protocol

import comfy.utils
import folder_paths
from comfy_api.latest import io

from .audio_input import audio_input

MAX_SPEAKERS = 4
SEGMENT_FADE_MS = 10  # fixed per-segment edge fade; not a V1 widget
MAX_MINIMUM_REGION_DURATION_MS = 5000  # Speaker's Minimum Region Duration (min_duration_on_ms), 0 = off

SEPARATION_MODEL_CATEGORY = "audio_separation"
DIARIZATION_MODEL_CATEGORY = "diarization"


def _register_model_category(name: str) -> None:
    """Adds the normal ComfyUI/models/<name> directory as a fallback search
    path for this category. add_model_folder_path() only appends when the
    path isn't already registered (folder_paths.py:373-389), so this never
    reorders or overrides a path extra_model_paths.yaml (or another custom
    node) already set as default for this category."""
    folder_paths.add_model_folder_path(name, os.path.join(folder_paths.models_dir, name))


_register_model_category(SEPARATION_MODEL_CATEGORY)
_register_model_category(DIARIZATION_MODEL_CATEGORY)


# --- progress -----------------------------------------------------------------

# Only Speaker Diarization opens node_progress(): its separation and the backends report into it; elsewhere progress_bar() is None.
# The node gets ONE 0-100 bar: its stages (Speaker: separation, then diarization) take equal shares of it in order, and a
# stage's own loops split its share into equal parts filled by their real work units, so the bar only ever moves forward.
_node_progress = contextvars.ContextVar("nexustools_node_progress", default=None)


@contextlib.contextmanager
def node_progress(stage: int = 0, stages: int = 1):
    """Lets progress_bar() report, for the code run inside, to the node ComfyUI is executing, as stage `stage` of `stages`."""
    token = _node_progress.set((100.0 * stage / stages, 100.0 / stages))
    try:
        yield
    finally:
        _node_progress.reset(token)


class _ProgressPart:
    """`total` real work units drawn over [start, start + width] of the node's 0-100 native ProgressBar."""

    def __init__(self, total: int, start: float, width: float):
        self.bar = comfy.utils.ProgressBar(100)
        self.total, self.start, self.width, self.done = total, start, width, 0

    def update(self, units: int):
        self.update_absolute(self.done + units)

    def update_absolute(self, done: int, total: Optional[int] = None):
        if total is not None:
            self.total = total
        self.done = done
        self.bar.update_absolute(self.start + self.width * done / self.total)


def progress_bar(total: int, part: int = 0, parts: int = 1):
    """`total` real work units as part `part` of `parts` of the current stage, or None outside node_progress()."""
    span = _node_progress.get()
    if span is None:
        return None
    start, width = span
    return _ProgressPart(total, start + width * part / parts, width / parts)


# --- custom connection types -------------------------------------------------

SeparationModelType = io.Custom("NEXUSTOOLS_SEPARATION_MODEL")
# Phase 5B: the bundle produced by Diarization Models Loader - NexusTools (see
# diarization_models.py), consumed by Speaker Diarization.
DiarizationModelsType = io.Custom("NEXUSTOOLS_DIARIZATION_MODELS")


# --- shared data shapes -------------------------------------------------------

@dataclass
class SeparationModel:
    """Opaque handle produced by Load Separation Model - NexusTools and
    consumed only by Speaker Diarization - NexusTools."""
    backend_id: str
    model_path: str
    model: Any = None  # the raw nn.Module (call directly for inference)
    patcher: Any = None  # comfy.model_patcher.CoreModelPatcher wrapping `model`


@dataclass
class DiarizationBackendHandle:
    """Opaque handle built on demand by DiarizationModelEntry.load()
    (diarization_models.py) and consumed only by Speaker Diarization - NexusTools."""
    backend_id: str
    model_paths: dict[str, str]
    resources: Any = None  # the constructed backend (its diarize())


@dataclass
class Segment:
    start_sec: float
    end_sec: float
    speaker_index: int  # 0-based; < num_speakers_detected


@dataclass
class DiarizationResult:
    segments: list[Segment] = field(default_factory=list)
    num_speakers_detected: int = 0
    # Honest, backend-authored caveats (e.g. "num_speakers could not genuinely
    # constrain inference") surfaced verbatim in segments_info. Empty when a
    # backend has nothing to disclose.
    notes: list[str] = field(default_factory=list)


def apply_minimum_region_duration(result: DiarizationResult, minimum_ms: int) -> DiarizationResult:
    """Speaker's Minimum Region Duration, the same for every backend: removes the FINAL regions shorter than
    `minimum_ms` (a region of exactly `minimum_ms` stays). Nothing else changes: no boundary moves, nothing is
    merged, overlaps stay. A speaker left with no region is dropped and the remaining indices close up in their
    order (so they stay 0..n-1). 0 returns `result` itself."""
    if minimum_ms <= 0:
        return result
    # whole microseconds: seconds like 0.06 - 0.02 are not exact in binary, a 40 ms region must not read as 39.999... ms
    kept = [s for s in result.segments if round((s.end_sec - s.start_sec) * 1_000_000) >= minimum_ms * 1000]
    removed = len(result.segments) - len(kept)
    if not removed:
        return result
    index = {old: new for new, old in enumerate(sorted({s.speaker_index for s in kept}))}
    gone = result.num_speakers_detected - len(index)
    note = f"Minimum Region Duration {minimum_ms} ms removed {removed} shorter region(s)"
    note += f" and {gone} speaker(s) left without a region." if gone else "."
    return DiarizationResult(
        segments=[Segment(start_sec=s.start_sec, end_sec=s.end_sec, speaker_index=index[s.speaker_index]) for s in kept],
        num_speakers_detected=len(index),
        notes=list(result.notes) + [note],
    )


class DiarizationBackend(Protocol):
    """The contract every diarization backend implementation must satisfy.
    Speaker Diarization - NexusTools only ever calls this one method; it
    must never branch on which backend is loaded."""

    def diarize(
        self,
        waveform,
        sample_rate: int,
        num_speakers: int,
        min_duration_on_ms: int = 0,
    ) -> DiarizationResult:
        ...


def validate_audio_input(node_name: str, audio: Any) -> dict:
    """Minimal structural AUDIO validation shared by the diarization nodes (nodes/audio_input.py: any valid AUDIO mapping, returned as a
    plain dict). Deliberately looser than Save Audio's checks (no batch/channel-count restriction here)."""
    return audio_input(node_name, audio)
