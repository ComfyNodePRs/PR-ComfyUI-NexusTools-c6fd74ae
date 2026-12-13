"""Speaker Diarization - NexusTools.

Orchestrator node: runs separation (vocals/non-vocals split) using a
SeparationModel, runs the diarization backend on the vocals stem, then cuts
per-speaker AUDIO clips from the vocals timeline.

Product decisions this node's implementation honors (see diarization_common.py
for the shared constants):
- speaker_1..4 preserve the complete original timeline (never concatenated);
  silence fills everything outside a speaker's own segments.
- Unused speaker slots (beyond num_speakers_detected) are valid, fully
  silent AUDIO tracks of the same duration as the others.
- Segment edges get a fixed 10ms fade (SEGMENT_FADE_MS); not a V1 widget.
- Overlapping speech may appear in more than one speaker output at once
  (each speaker's track is built independently from its own segments).
- vocals/non_vocals/speaker_1..4 are returned at the ORIGINAL input sample
  rate and channel layout; separation's internal stereo/44.1kHz processing
  and the diarization backend's internal mono/16kHz analysis never leak into
  the returned AUDIO.
- speaker_1..4 are cut from vocals, never from the original mixed audio.

diarization_models (Phase 5C): ONE optional public model input of type
NEXUSTOOLS_DIARIZATION_MODELS -- the bundle produced by Diarization Models Loader -
NexusTools (see diarization_models.py) -- replaces the old diarization_model_a /
diarization_model_b sockets. It stays optional because Manual Selection needs no model.
Which model runs is decided by the bundle's own resolution rule
(DiarizationModelsBundle.resolve: the ONE enabled model of A, B, C, D, which must be ready),
never re-implemented here. Only that model is loaded (entry.load(), lazy and memoised);
Manual Selection ON bypasses all of this.

Frontend Phase 2B: the frontend can commit edited speaker regions back to
this node via a hidden, non-visible widget input (`nexustools_edited_regions`,
a plain STRING widget hidden client-side by web/speaker_diarization_waveform.js
-- not a new visible socket or UI element). Being a normal declared widget
means it already participates in ComfyUI's existing prompt-serialization and
input-signature caching for free: no custom HTTP endpoint, no custom cache.
See _parse_committed_edit/_compute_provenance/_diarization_result_from_committed
below for the full contract.
"""

import hashlib
import json
import math
import random
from typing import Optional

import torch

from comfy_api.latest import io
from comfy_api.latest import ui as comfy_ui

from .checkpoint_files import generation
from .diarization_audio import _separate_vocals, _slice_result
from .diarization_common import (
    MAX_MINIMUM_REGION_DURATION_MS,
    MAX_SPEAKERS,
    DiarizationBackendHandle,
    DiarizationModelsType,
    DiarizationResult,
    Segment,
    SeparationModel,
    SeparationModelType,
    apply_minimum_region_duration,
    node_progress,
    validate_audio_input,
)
from .diarization_models import DiarizationModelEntry, DiarizationModelsBundle, DiarizationModelsError

_NODE_NAME = "Speaker Diarization - NexusTools"
_EDITED_REGIONS_WIDGET_NAME = "nexustools_edited_regions"
_EDITED_REGIONS_SCHEMA_VERSION = 1
_MANUAL_SELECTION_WIDGET_NAME = "manual_selection"

# --- Frontend Phase 1: compact waveform display envelope ----------------------
# The frontend never receives full-resolution PCM: only this bounded, JSON-
# friendly summary, sent once per execution via NodeOutput(..., ui=...). See
# web/speaker_diarization_waveform.js for how it is drawn.
_WAVEFORM_ENVELOPE_POINTS = 400  # per track; fixed, not a widget


def _track_envelope(audio: dict, num_points: int = _WAVEFORM_ENVELOPE_POINTS) -> dict:
    """Deterministic min/max-per-bucket downsample of one AUDIO track to at
    most `num_points` buckets (2 floats each) -- small and bounded regardless
    of clip length. Pure Python floats only; no tensors/NumPy in the result."""
    waveform = audio["waveform"][0]  # [C, T]
    sample_rate = int(audio["sample_rate"])
    total_samples = waveform.shape[-1]
    duration_sec = total_samples / sample_rate

    if total_samples == 0:
        return {"duration_sec": duration_sec, "peaks": []}

    mono = waveform.mean(dim=0) if waveform.shape[0] > 1 else waveform[0]
    mono = mono.detach().cpu()

    points = min(num_points, total_samples)
    edges = torch.linspace(0, total_samples, points + 1).round().long()

    peaks: list[float] = []
    for i in range(points):
        start, end = int(edges[i]), int(edges[i + 1])
        end = max(end, start + 1)
        chunk = mono[start:end]
        peaks.append(round(float(chunk.min()), 4))
        peaks.append(round(float(chunk.max()), 4))

    return {"duration_sec": duration_sec, "peaks": peaks}


# --- Frontend Phase 2D: transient vocals preview for region-hover looping -----
# Writes the vocals AUDIO to ComfyUI's own temp-preview mechanism -- the exact
# same AudioSaveHelper.save_audio(..., folder_type=FolderType.temp) call
# PreviewAudio itself uses (comfy_extras/nodes_audio.py) -- so nothing new is
# invented on the storage/serving side: it lands in ComfyUI's normal temp
# folder, is served by the existing /view?type=temp route, and is cleaned up
# by ComfyUI's normal temp-folder lifecycle, exactly like any real Preview
# Audio node's output. No workflow metadata is embedded (cls=None): this is a
# scratch preview artifact, not a saved user output. One encode per execution
# (not per region) -- the frontend loops sub-ranges of this single fetched/
# decoded buffer for every region hover, never requesting a new render.
PREVIEW_PREFIX = "ComfyUI_temp_nexustools_"  # speaker_output_replay.py reads the vocals / non_vocals previews back for a Pass Manual Continue


def _build_preview_audio_ui(vocals_audio: dict, tag: str = "") -> Optional[dict]:
    results = comfy_ui.AudioSaveHelper.save_audio(
        vocals_audio,
        filename_prefix=f"{PREVIEW_PREFIX}{tag}" + "".join(random.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(5)),
        folder_type=io.FolderType.temp,
        cls=None,
        format="flac",
        quality="128k",
    )
    return dict(results[0]) if results else None


# --- Frontend Phase 2F: full-track preview pointers ------------------------------
# Play/Pause on each of the six lanes must sound exactly like that lane's real
# AUDIO output (10 ms segment fades, exact masks), so the speaker previews are
# the ACTUAL rendered speaker_N tracks written through the same temp-preview
# call above -- the masking/fade renderer is never re-implemented in JS.
# Cost control: vocals reuses the Phase 2D file (no second encode); a speaker
# lane with no regions is exactly full-timeline silence, so it is marked
# {"silent": True} instead of encoding a file and the frontend plays a silent
# buffer of the timeline length. Result: 1 + 1 + (number of non-empty speaker
# lanes) temp files per execution, and only when the node actually executes
# (never on hover, never on a cache hit).
def _build_preview_tracks(
    speaker_audios: list[dict],
    non_vocals_audio: dict,
    segments_info: dict,
    vocals_preview: Optional[dict],
) -> dict:
    used = {seg["speaker_index"] for seg in segments_info["segments"]}
    tracks: dict = {}
    for i, audio in enumerate(speaker_audios):
        tracks[f"speaker_{i + 1}"] = _build_preview_audio_ui(audio, f"s{i + 1}_") if i in used else {"silent": True}
    tracks["vocals"] = vocals_preview
    tracks["non_vocals"] = _build_preview_audio_ui(non_vocals_audio, "nv_")
    return tracks


def _build_waveform_ui_payload(
    speaker_audios: list[dict],
    vocals_audio: dict,
    non_vocals_audio: dict,
    segments_info: dict,
    provenance: str,
    source: str,
    preview_audio: Optional[dict],
    preview_tracks: Optional[dict] = None,
    committed_applied: Optional[bool] = None,
    manual_provenance: str = "",
) -> dict:
    """One JSON-friendly envelope per displayed track (speaker_1..4, vocals,
    non_vocals) plus, for speaker tracks only, the final post-processed
    diarization regions already present in segments_info -- never
    reconstructed from waveform amplitude or backend-internal probabilities."""
    regions_by_speaker: list[list[dict]] = [[] for _ in range(MAX_SPEAKERS)]
    for seg in segments_info["segments"]:
        idx = seg["speaker_index"]
        if 0 <= idx < MAX_SPEAKERS:
            regions_by_speaker[idx].append({"start_sec": seg["start_sec"], "end_sec": seg["end_sec"]})

    tracks = []
    for i, audio in enumerate(speaker_audios):
        envelope = _track_envelope(audio)
        tracks.append({
            "id": f"speaker_{i + 1}",
            "label": f"speaker_{i + 1}",
            "kind": "speaker",
            "speaker_index": i,
            "duration_sec": envelope["duration_sec"],
            "peaks": envelope["peaks"],
            "regions": regions_by_speaker[i],
        })
    for track_id, audio in (("vocals", vocals_audio), ("non_vocals", non_vocals_audio)):
        envelope = _track_envelope(audio)
        tracks.append({
            "id": track_id,
            "label": track_id,
            "kind": "neutral",
            "speaker_index": None,
            "duration_sec": envelope["duration_sec"],
            "peaks": envelope["peaks"],
            "regions": [],
        })

    # provenance/source let the frontend (a) tag a future committed edit with
    # the token that must still match for it to be accepted, and (b) decide
    # whether to keep or clear its hidden commit widget after this result
    # (see web/speaker_diarization_waveform.js's applyFreshTracks()).
    # preview_audio is Phase 2D's {filename, subfolder, type} pointer to the
    # transient vocals preview file above -- None only if saving it failed.
    # preview_tracks (Phase 2F) maps each of the six lane ids to its own
    # {filename, subfolder, type} pointer (or {"silent": True}); it belongs to
    # THIS execution's result exactly like `tracks` does.
    return {
        "schema_version": 1,
        "tracks": tracks,
        "provenance": provenance,
        "source": source,
        "preview_audio": preview_audio,
        "preview_tracks": preview_tracks,
        # Whether a committed edit payload was actually APPLIED to this result
        # (so the frontend knows to keep, or clear, its hidden commit widget).
        "committed_applied": committed_applied,
        # Frontend Phase 3C: the MANUAL-mode source token for this same audio
        # (see _compute_manual_provenance). Present on every result -- automatic
        # ones too -- so the frontend can adopt the regions it is displaying into
        # Manual Selection (re-tag them with this token and commit) without
        # another Queue and without ever re-implementing the hash in JavaScript.
        # Display-only, like the rest of this envelope: not an output, not part
        # of segments_info, not used by python when it renders.
        "manual_provenance": manual_provenance,
        # The vocals / non_vocals preview files are 16-bit FLAC, which clips anything outside [-1, 1]: only an unclipped pair may stand in for
        # the Speaker's own vocals when a Pass result is continued from its Manual regions (speaker_output_replay.py).
        "preview_audio_safe": bool(max(vocals_audio["waveform"].abs().max(), non_vocals_audio["waveform"].abs().max()) <= 1.0),
    }


# --- Frontend Phase 2B: committed edited-region payload ------------------------

def _describe(entry: DiarizationModelEntry) -> str:
    return f"model {entry.slot.upper()} ({entry.label})"


def _compute_provenance(
    audio: dict, configuration_id: str, num_speakers: int, min_duration_on_ms: int
) -> str:
    """Deterministic digest of exactly the inputs a committed edit must still
    match to be considered fresh: source audio content, the diarization model
    that runs (its preset id), and the two diarization controls. Computed server-side (never full-PCM
    hashing in JavaScript); cheap relative to separation/diarization inference
    -- a few ms even for a several-minute clip."""
    waveform = audio["waveform"]
    sample_rate = int(audio["sample_rate"])
    h = hashlib.sha1()
    h.update(configuration_id.encode("utf-8"))
    h.update(repr(tuple(waveform.shape)).encode("utf-8"))
    h.update(str(sample_rate).encode("utf-8"))
    h.update(waveform.detach().cpu().contiguous().numpy().tobytes())
    h.update(str(int(num_speakers)).encode("utf-8"))
    h.update(str(int(min_duration_on_ms)).encode("utf-8"))
    return h.hexdigest()


def _compute_manual_provenance(audio: dict) -> str:
    """Manual-mode counterpart of _compute_provenance. Manual regions are plain
    time intervals over the source audio's timeline, cut from whatever vocals
    the separation currently produces, so the ONLY thing they depend on is
    that source audio: no diarization model A, no num_speakers /
    min_duration_on_ms (none of which manual rendering reads). The leading
    tag also guarantees a manual token can never equal an automatic one, so a
    committed edit from one mode is never applied in the other."""
    waveform = audio["waveform"]
    h = hashlib.sha1()
    h.update(b"nexustools-manual-selection-v1")
    h.update(repr(tuple(waveform.shape)).encode("utf-8"))
    h.update(str(int(audio["sample_rate"])).encode("utf-8"))
    h.update(waveform.detach().cpu().contiguous().numpy().tobytes())
    return h.hexdigest()


def _parse_committed_edit(raw: str, timeline_duration_sec: float) -> tuple[Optional[dict], str]:
    """Strictly validates the frontend-committed edit payload. Returns
    (parsed, "") on success, or (None, reason) -- reason non-empty only when
    `raw` was actually present but rejected (never for an absent/empty
    payload, which is the normal case and not an error).

    Malformed/non-finite/negative/out-of-range values are rejected outright
    (the whole payload is discarded), never silently clamped or reinterpreted."""
    if not raw:
        return None, ""
    try:
        data = json.loads(raw)
    except (json.JSONDecodeError, TypeError) as e:
        return None, f"invalid JSON ({e})"

    if not isinstance(data, dict):
        return None, "payload is not a JSON object"
    if data.get("version") != _EDITED_REGIONS_SCHEMA_VERSION:
        return None, f"unsupported version {data.get('version')!r}"
    provenance = data.get("provenance")
    if not isinstance(provenance, str) or not provenance:
        return None, "missing or invalid provenance"
    tracks = data.get("tracks")
    if not isinstance(tracks, list):
        return None, "tracks is not a list"

    tracks_by_speaker: dict[int, list[dict]] = {}
    for track in tracks:
        if not isinstance(track, dict):
            return None, "a track entry is not an object"
        speaker = track.get("speaker")
        if isinstance(speaker, bool) or not isinstance(speaker, int) or not (1 <= speaker <= MAX_SPEAKERS):
            return None, f"invalid speaker number {speaker!r}"
        if speaker in tracks_by_speaker:
            return None, f"duplicate speaker {speaker!r}"

        regions = track.get("regions")
        if not isinstance(regions, list):
            return None, f"speaker {speaker}: regions is not a list"

        parsed_regions: list[dict] = []
        for region in regions:
            if not isinstance(region, dict):
                return None, f"speaker {speaker}: a region entry is not an object"
            start, end = region.get("start"), region.get("end")
            if (
                isinstance(start, bool) or isinstance(end, bool)
                or not isinstance(start, (int, float)) or not isinstance(end, (int, float))
            ):
                return None, f"speaker {speaker}: start/end must be numeric"
            start, end = float(start), float(end)
            if not (math.isfinite(start) and math.isfinite(end)):
                return None, f"speaker {speaker}: non-finite start/end"
            if start < 0:
                return None, f"speaker {speaker}: negative start"
            if end <= start:
                return None, f"speaker {speaker}: end <= start"
            if end > timeline_duration_sec + 1e-6:
                return None, f"speaker {speaker}: end exceeds timeline duration"
            parsed_regions.append({"start": start, "end": end})

        tracks_by_speaker[speaker] = parsed_regions

    return {"provenance": provenance, "tracks_by_speaker": tracks_by_speaker}, ""


def _diarization_result_from_committed(committed: dict) -> DiarizationResult:
    """Builds a real DiarizationResult from committed frontend regions, so it
    can flow through the exact same _slice_result()/rendering path a real
    backend result does -- no second "manual audio" renderer."""
    segments: list[Segment] = []
    for speaker_num in range(1, MAX_SPEAKERS + 1):
        for region in committed["tracks_by_speaker"].get(speaker_num, []):
            segments.append(Segment(start_sec=region["start"], end_sec=region["end"], speaker_index=speaker_num - 1))

    # Matches the existing project convention: num_speakers_detected counts
    # lanes with genuine activity, never fabricated because 4 lanes exist.
    num_detected = sum(1 for n in range(1, MAX_SPEAKERS + 1) if committed["tracks_by_speaker"].get(n))

    notes = ["Rendered from a frontend-committed edited-region payload (Frontend Phase 2B); diarization inference was skipped."]
    return DiarizationResult(segments=segments, num_speakers_detected=num_detected, notes=notes)


def _manual_result(committed: Optional[dict]) -> DiarizationResult:
    """Manual Selection result: the committed manual regions if there are any
    valid ones for this source audio, otherwise an EMPTY result (no segments,
    num_speakers_detected 0) -- a valid execution whose speaker_1..4 are
    full-timeline silence. Still a plain DiarizationResult, so it goes through
    the same single _slice_result() renderer as every other path."""
    base = _diarization_result_from_committed(committed) if committed is not None else None
    return DiarizationResult(
        segments=base.segments if base else [],
        num_speakers_detected=base.num_speakers_detected if base else 0,
        notes=["Manual Selection: no diarization model was run; speaker_1..4 are cut from vocals inside the manually drawn regions."],
    )


# --- diarization + per-speaker slicing -----------------------------------------

def _diarize_and_slice(
    diarization_backend: DiarizationBackendHandle,
    vocals_audio: dict,
    num_speakers: int,
    min_duration_on_ms: int,
):
    """Runs the loaded backend on the vocals waveform (never the original
    mixed audio) and cuts the result into up to MAX_SPEAKERS AUDIO tracks.
    min_duration_on_ms is the Minimum Region Duration: applied here, to the
    backend's final regions, the same way for every backend (the backend's
    own minimum stays off, so nothing is filtered twice)."""
    waveform = vocals_audio["waveform"][0]
    sample_rate = int(vocals_audio["sample_rate"])

    with node_progress(1, 2):  # the second half of the bar, after the separation
        result: DiarizationResult = diarization_backend.resources.diarize(waveform, sample_rate, num_speakers, min_duration_on_ms=0)
    result = apply_minimum_region_duration(result, min_duration_on_ms)
    speaker_audios, segments_info = _slice_result(vocals_audio, result)
    return speaker_audios, segments_info, result.num_speakers_detected


class SpeakerDiarizationNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_SpeakerDiarization",
            display_name="Speaker Diarization - NexusTools",
            category="NexusTools/Diarization",
            description=(
                "Separates vocals from an audio clip and splits the vocals into up to "
                f"{MAX_SPEAKERS} per-speaker tracks using the diarization model chosen by a Diarization Models Loader."
            ),
            # Phase 4B-0: an output node, so ComfyUI accepts it as a native
            # `partial_execution_targets` entry ("run up to this node") -- validate_prompt
            # only honours OUTPUT_NODE targets. Consequence: it now executes whenever
            # it is in the graph, even if nothing downstream is active (see the
            # Phase 4B-0 report). No behaviour, input, output or cache-key change.
            is_output_node=True,
            inputs=[
                SeparationModelType.Input("separation_model", tooltip="A model loaded by Load Separation Model - NexusTools."),
                DiarizationModelsType.Input(
                    "diarization_models",
                    # Optional so Manual Selection can run with NO diarization model
                    # connected; the automatic path validates it itself (see execute()).
                    optional=True,
                    tooltip=(
                        "The diarization models, from Diarization Models Loader - NexusTools. Required for "
                        "automatic diarization (which model runs depends on the loader's A / B / C / D switches); not "
                        "needed when Manual Selection is ON."
                    ),
                ),
                io.Audio.Input("audio", tooltip="The mixed audio to process."),
                io.Int.Input(
                    "num_speakers",
                    default=0,
                    min=0,
                    max=MAX_SPEAKERS,
                    tooltip="0 = auto-detect speaker count. 1-4 = explicit, known speaker count.",
                ),
                # Minimum Region Duration: set in the Speaker's ⚙ panel (node-local settings) and written into this
                # schema input on Save, so it is part of the prompt, the cache key and the edit provenance. The
                # frontend hides the widget; `socketless` keeps a link from driving it.
                io.Int.Input(
                    "min_duration_on_ms",
                    default=0,
                    min=0,
                    max=MAX_MINIMUM_REGION_DURATION_MS,
                    step=1,
                    socketless=True,
                    tooltip="Minimum Region Duration (ms), set in the Speaker settings: final speaker regions shorter than this are removed. 0 keeps every region.",
                ),
                # Frontend Phase 2B: a normal STRING widget, hidden client-side
                # (web/speaker_diarization_waveform.js hides it visually via
                # computeSize -- not a new visible socket or control). Its
                # value is the frontend's committed edited-region JSON, or ""
                # when there is none. Being a normal widget, it already
                # participates in ordinary prompt serialization and input-
                # signature caching -- no custom endpoint, no custom cache.
                # Phase 4C: `socketless=True` (the supported V3 flag; the frontend then
                # creates the widget but NO input socket for it). Without it this
                # internal widget got a real STRING input socket, drawn at the very
                # same position as the Manual Selection socket (the hidden widget has
                # zero height), so a Boolean dragged onto the Manual Selection row
                # hit the internal socket first and was refused. The widget itself,
                # its value, prompt serialization and the cache key are unchanged.
                io.String.Input(
                    _EDITED_REGIONS_WIDGET_NAME,
                    optional=True,
                    default="",
                    socketless=True,
                    tooltip="Internal, frontend-managed: committed edited speaker regions. Not user-facing.",
                ),
                # Phase 3A: a normal schema-backed toggle (so it is part of the
                # cache signature and saved/loaded with the workflow). Declared
                # LAST so an older saved workflow's positional widgets_values
                # (which never had it) still line up; missing -> False.
                # Phase 4C.3: `socketless=True` -- still a real BOOLEAN in the schema, the
                # prompt and the cache key, but no longer something a link can drive: the
                # frontend controls it (the Manual Selection button in the checkpoint block).
                io.Boolean.Input(
                    _MANUAL_SELECTION_WIDGET_NAME,
                    display_name="Manual Selection",
                    optional=True,
                    default=False,
                    socketless=True,
                    label_on="ON",
                    label_off="OFF",
                    tooltip=(
                        "OFF: normal automatic diarization. ON: manual mode -- vocals/non_vocals are still "
                        "separated normally, but no diarization model runs; speaker_1..4 start empty and are "
                        "cut from vocals only inside the regions you draw (diarization_models, num_speakers and "
                        "min_duration_on_ms have no effect)."
                    ),
                ),
                # V240, after every older widget: the workflow the run comes from (set when the run is queued, never saved): its results
                # generation, so Clear Results makes this node of this workflow run afresh (checkpoint_files.generation)
                io.String.Input(
                    "workflow_id",
                    optional=True,
                    default="",
                    socketless=True,
                    tooltip="Internal: the workflow the run comes from (set when the run is queued). Not user-facing.",
                ),
            ],
            hidden=[io.Hidden.unique_id],
            outputs=[
                io.Audio.Output(display_name="speaker_1"),
                io.Audio.Output(display_name="speaker_2"),
                io.Audio.Output(display_name="speaker_3"),
                io.Audio.Output(display_name="speaker_4"),
                io.Audio.Output(display_name="vocals"),
                io.Audio.Output(display_name="non_vocals"),
                io.Dict.Output(display_name="segments_info", tooltip="schema_version 1: {schema_version, num_speakers_detected, segments: [{start_sec, end_sec, speaker_index}], notes, source: \"automatic\"|\"edited\"|\"manual\"}."),
                io.Int.Output(display_name="num_speakers"),
            ],
        )

    @classmethod
    def fingerprint_inputs(cls, workflow_id: str = "", **kwargs):
        return generation(workflow_id, cls.hidden)

    @classmethod
    def execute(
        cls,
        separation_model: SeparationModel,
        # diarization_models is an OPTIONAL input (Manual Selection needs no model); ComfyUI
        # passes every input by keyword, the defaults below just let it be absent.
        diarization_models: Optional[DiarizationModelsBundle] = None,
        audio: Optional[dict] = None,
        num_speakers: int = 0,
        min_duration_on_ms: int = 0,
        nexustools_edited_regions: str = "",
        manual_selection: bool = False,
        workflow_id: str = "",
    ) -> io.NodeOutput:
        audio = validate_audio_input(_NODE_NAME, audio)

        if not isinstance(separation_model, SeparationModel) or separation_model.model is None:
            raise ValueError(
                f"{_NODE_NAME}: separation_model is not a valid, loaded NEXUSTOOLS_SEPARATION_MODEL value "
                "(connect the output of Load Separation Model - NexusTools)."
            )

        orig_waveform = audio["waveform"][0]
        orig_sample_rate = int(audio["sample_rate"])
        timeline_duration_sec = orig_waveform.shape[-1] / orig_sample_rate

        if manual_selection:
            return cls._execute_manual(separation_model, audio, timeline_duration_sec, nexustools_edited_regions)

        # ---- automatic / edited path ----
        # Manual Selection returned above: the bundle is not looked at.
        if diarization_models is None:
            raise ValueError(
                f"{_NODE_NAME}: automatic diarization requires a Diarization Models Loader to be connected "
                "(diarization_models). Connect a Diarization Models Loader - NexusTools node, or turn Manual "
                "Selection ON to work without a diarization model."
            )
        if not isinstance(diarization_models, DiarizationModelsBundle):
            raise ValueError(
                f"{_NODE_NAME}: diarization_models is not a valid NEXUSTOOLS_DIARIZATION_MODELS value "
                "(connect the output of Diarization Models Loader - NexusTools)."
            )
        if not (0 <= num_speakers <= MAX_SPEAKERS):
            raise ValueError(f"{_NODE_NAME}: num_speakers must be between 0 (auto) and {MAX_SPEAKERS}, got {num_speakers}.")
        if not (0 <= min_duration_on_ms <= MAX_MINIMUM_REGION_DURATION_MS):
            raise ValueError(
                f"{_NODE_NAME}: min_duration_on_ms (Minimum Region Duration) must be between 0 and "
                f"{MAX_MINIMUM_REGION_DURATION_MS}, got {min_duration_on_ms}."
            )

        # Which model runs is decided by the bundle's own rule -- not re-implemented here.
        # A configuration that cannot run is an error that names the slot and the model; nothing
        # is ever swapped or silently downgraded.
        try:
            entry = diarization_models.resolve()
        except DiarizationModelsError as e:
            raise ValueError(f"{_NODE_NAME}: {e}") from e
        if num_speakers == 0 and not entry.spec.automatic_speaker_count:
            raise ValueError(
                f"{_NODE_NAME}: {entry.label} needs an explicit speaker count: set num_speakers to 1-4. "
                "Automatic speaker counting (num_speakers 0) is not supported by this model."
            )
        # Lazy, memoised: loaded before the expensive separation, so a broken model fails fast.
        try:
            handle = entry.load()
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: {e}") from e

        current_provenance = _compute_provenance(audio, entry.preset_id, num_speakers, min_duration_on_ms)
        committed, rejection_reason = _parse_committed_edit(nexustools_edited_regions, timeline_duration_sec)
        manual_provenance = _compute_manual_provenance(audio)

        edit_notes: list[str] = []
        use_committed = False
        if committed is not None:
            if committed["provenance"] == current_provenance:
                use_committed = True
            elif committed["provenance"] == manual_provenance:
                # A Manual-mode commit that is merely riding along (Manual Selection was switched
                # OFF after editing, so its regions stay in the hidden widget): it is not for this
                # mode; ignore it silently -- it is not a stale/mismatched edit worth a note.
                pass
            else:
                edit_notes.append(
                    "A committed edited-region payload was present but its provenance no longer matches the "
                    "current source audio / diarization configuration / diarization controls; it was ignored and automatic "
                    "diarization was used instead."
                )
        elif nexustools_edited_regions and rejection_reason:
            edit_notes.append(
                f"A committed edited-region payload was present but rejected ({rejection_reason}); "
                "automatic diarization was used instead."
            )

        try:
            # separation is the whole bar when committed regions replace the diarization, else its first half
            with node_progress(0, 1 if use_committed else 2):
                vocals_audio, non_vocals_audio = _separate_vocals(separation_model, audio)
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: separation failed: {e}") from e

        if use_committed:
            # The committed regions ARE the desired diarization result --
            # skip backend inference entirely and reuse the same renderer a
            # real result would go through. Separation above still ran (it
            # lives in this same node's execute(), so any input change to
            # this node -- including the edit payload -- reruns it too; no
            # separate cache layer is introduced to avoid that).
            result = _diarization_result_from_committed(committed)
            speaker_audios, segments_info = _slice_result(vocals_audio, result)
            num_detected = result.num_speakers_detected
            segments_info["source"] = "edited"
        else:
            try:
                speaker_audios, segments_info, num_detected = _diarize_and_slice(
                    handle, vocals_audio, num_speakers, min_duration_on_ms
                )
            except Exception as e:
                raise RuntimeError(f"{_NODE_NAME}: diarization failed with {_describe(entry)}: {e}") from e
            segments_info["source"] = "automatic"

        if edit_notes:
            segments_info["notes"] = list(segments_info.get("notes", [])) + edit_notes

        # Transient, display-only payload for web/speaker_diarization_waveform.js.
        # Not part of the public output contract: the frontend receives it via
        # NodeOutput(ui=...) on the "executed" websocket event, not as a graph
        # output/link, and it is never written into segments_info.
        preview_audio = _build_preview_audio_ui(vocals_audio, "v_")
        preview_tracks = _build_preview_tracks(speaker_audios, non_vocals_audio, segments_info, preview_audio)
        waveform_ui = _build_waveform_ui_payload(
            speaker_audios, vocals_audio, non_vocals_audio, segments_info, current_provenance,
            segments_info["source"], preview_audio, preview_tracks, use_committed,
            manual_provenance=manual_provenance,
        )
        # the model that produced these regions (A..D): Manual regions adopted from them remember it, so a Run with another model selected
        # diarizes again (web/speaker_diarization_waveform.js, applyPendingModel)
        waveform_ui["model_slot"] = entry.slot

        return io.NodeOutput(
            *speaker_audios,
            vocals_audio,
            non_vocals_audio,
            segments_info,
            num_detected,
            ui={"nexustools_waveform": [waveform_ui]},
        )

    @classmethod
    def _execute_manual(cls, separation_model: SeparationModel, audio: dict, timeline_duration_sec: float, raw_edit: str) -> io.NodeOutput:
        """Manual Selection: separation still runs (vocals/non_vocals are
        produced normally), NO diarization backend is invoked, and the
        speaker_1..4 lists come from the committed manual regions -- or start
        EMPTY when there are none (a valid execution: silent speaker lanes,
        num_speakers 0). Rendering goes through the same _slice_result() as
        every other path; nothing here is a second renderer."""
        provenance = _compute_manual_provenance(audio)
        committed, rejection_reason = _parse_committed_edit(raw_edit, timeline_duration_sec)

        notes: list[str] = []
        applied = False
        if committed is not None:
            if committed["provenance"] == provenance:
                applied = True
            else:
                notes.append(
                    "A committed region payload was present but was made for a different source audio (or a "
                    "different mode); it was ignored and Manual Selection restarted empty."
                )
        elif raw_edit and rejection_reason:
            notes.append(
                f"A committed region payload was present but rejected ({rejection_reason}); "
                "Manual Selection restarted empty."
            )

        try:
            with node_progress():
                vocals_audio, non_vocals_audio = _separate_vocals(separation_model, audio)
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: separation failed: {e}") from e

        result = _manual_result(committed if applied else None)
        speaker_audios, segments_info = _slice_result(vocals_audio, result)
        segments_info["source"] = "manual"
        if notes:
            segments_info["notes"] = list(segments_info.get("notes", [])) + notes

        preview_audio = _build_preview_audio_ui(vocals_audio, "v_")
        preview_tracks = _build_preview_tracks(speaker_audios, non_vocals_audio, segments_info, preview_audio)
        waveform_ui = _build_waveform_ui_payload(
            speaker_audios, vocals_audio, non_vocals_audio, segments_info, provenance,
            "manual", preview_audio, preview_tracks, applied,
            manual_provenance=provenance,
        )
        return io.NodeOutput(
            *speaker_audios,
            vocals_audio,
            non_vocals_audio,
            segments_info,
            result.num_speakers_detected,
            ui={"nexustools_waveform": [waveform_ui]},
        )
