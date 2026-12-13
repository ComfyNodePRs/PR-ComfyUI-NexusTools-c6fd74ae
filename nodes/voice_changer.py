"""Voice Changer - NexusTools: the Mixer (nodes/mixer.py) reduced to its Master and its first two tracks, shown as New voice (track_1,
the backend's Source: the timbre) and Original voice (track_2, the backend's Target: the words and timing), its UI
web/nexustools_voice_changer.js (built from web/nexustools_mixer.js). The Master is the CONVERSION, never a mix of the two voices:

    New voice -> voice;  Original voice -> speech   (each at its OWN rate through its strip: _sections)
    CosyVoice3(speech, voice) -> fitted to the speech, its silences restored -> Auto: auto_volume  (voice_changer_conversion.py)
    -> at the Mixer Sample Rate, stereo: Preserve Original (placed where Original voice is: preserve_position) or Center (2 identical channels)
    -> the Master section (the Mixer's master: regions, timeline, EQ, FX, Volume Envelope, Level) -> the Master's Speed

Each section's Speed and Pitch (the `sections` widget) are applied: New voice's and Original voice's before the model (in _sections, after
their FX), the Master's on the delivered Master (after its Level) -- the live playback's WSOLA + resampling (voice_changer_sections
apply_speed / apply_pitch). Pitch moves the formants with the pitch (the voice's character changes). Before the model, Original voice's
Pitch barely reaches the output (CosyVoice3 takes the pitch from New voice's timbre) and New voice's changes the timbre
(dev/voice_changer/clone/PHASE3A_SPEED_PITCH_GAIN_AUDIT.md): the Master's Pitch is the one that sets the output's pitch.

The track_1 / track_2 outputs, previews and playback stay the Mixer's, at the Mixer Sample Rate -- each voice at its own section's Speed and
Pitch (_voice_strips: the Mixer's track Speed / Pitch), as its section plays it.

Auto levels the conversion (auto_volume) and locks the editing of every section's Level, EQ, FX, Volume Envelope, Pan, Speed and Pitch in
the UI: they are applied as set, in Auto as in Manual (superseding the 2026-10-17 Auto bypass). The Volume Envelopes shape the
outputs only (track_N, master): never the voices the conversion takes, nor its key. A run's record keeps the raw conversion and its key (
conversion_key: the model's verified hashes and the exact voice and speech samples): the next run or Continue of that node with the same
key reuses it instead of running CosyVoice3 again -- a Master-only edit never converts.

Everything else is the Mixer's own code, imported unchanged: its preset schema with all its TRACKS strips (the Voice Changer's state and presets
stay Mixer presets; its tracks after the second are never connected), EQ, FX, Pan, regions and timelines. Only what a node owns is this
module's: its ids, its sockets (two tracks and the model), its outputs, its Continue and its kept records (their own file suffix, their own
`_kept`), so a Mixer and any number of clones run side by side without sharing state.
"""

import copy
import json
import logging
import math
import os

import torch

import comfy.model_management
import folder_paths
from comfy_api.latest import io
from comfy_execution.graph_utils import ExecutionBlocker

from .audio_input import audio_input
from .audio_regions import apply_regions, cut, region_pieces
from .checkpoint_files import compact, delete_file, forget_owner, generation, keep_newest, lost, owner_of, queued_inputs
from .fx_chain import FxChain, captured_chain, parse_fx_chain
from .load_voice_changer_model import VoiceChangerModelType
from .mixer import (DEFAULT_MIXER_SAMPLE_RATE, MASTER_KIND, MIXER_KIND, MIXER_SAMPLE_RATES, STRIP_NAMES, TRACK_KIND, TRACKS, VC_KIND, MasterPreset,
                    SCHEMA_VERSION, MeterSource, MixerPreset, PresetError, TrackPreset, _PREVIEW_RE, _base_state, _continue_loaders, _effective,
                    _input_preset, _preset_ui, _preview, _retain_refusal, _round1, _strip_fx, default_state, default_strip, effective_state, general_kind, meter_source, mix,
                    mixer_rate, parse_preset, parse_preset_applied, shared_fx_inputs, strip_preset, to_mixer_rate)
from .voice_changer_conversion import SR, STEREO_MODES, auto_volume, conversion_key, in_phase, power_mono, preserve_position, restore_silences, speech_regions
from .voice_changer_sections import MIXER_FIELDS, PITCH_RANGE_ST, SPEED_RANGE, apply_pitch, apply_speed, render

_NODE_NAME = "Voice Changer - NexusTools"
NODE_ID = "NexusTools_VoiceChanger"
CONTINUE_NODE_ID = "NexusTools_InternalVoiceChangerContinue"
UI_KEY = "nexustools_voice_changer"
VC_TRACKS = 2  # track_1 = New voice (once Source), track_2 = Original voice (once Target): internal names unchanged
LABELS = ("New voice", "Original voice")
_RECORD_VERSION = 3  # 2: + the raw conversion and its key; 3: the voices as received (their own rates) and the Mixer rate
_kept: dict[str, list[str]] = {}  # mixer.py _kept's rule, for this node's own copies: "<workflow id>|<node id>" -> master preview names
# owner -> the copy its last Update output delivered: kept beyond KEPT_COPIES while newer Generates come (a resume chain replays it)
_delivered: dict[str, str] = {}
# Voice Changer policy: New voice and Original voice always take part -- whatever the node's state, a Mixer Track preset or an older workflow says
# (web/nexustools_voice_changer.js hides their Mute, Solo and Enabled switch and fixes them the same way).
FIXED_TRACK_FIELDS = {"enabled": True, "mute": False, "solo": False}
# Speed and Pitch of each section, in the preserved Voice Changer backend's names (voice_changer_sections.py: its sections "source" =
# New voice = track_1, "target" = Original voice = track_2, "master"; speed in SPEED_RANGE, pitch_semitones in PITCH_RANGE_ST at 0.1).
# applied by every run, in Auto as in Manual (see the module's docstring).
SECTION_ROLES = ("source", "target", "master")
SPEED_PITCH = {"speed": 1.0, "pitch_semitones": 0.0}
# Auto / Manual volume, in the preserved backend's names and ranges (voice_changer.py: its `volume` combo and `manual_gain_db` input). Auto
# levels the conversion (_convert: auto_volume); every section's treatments run as set in both; manual_gain_db is checked only.
VOLUME_MODES = ("Auto", "Manual")
MANUAL_GAIN_RANGE = (-24.0, 24.0)
VOLUME_DEFAULT = {"volume": "Auto", "manual_gain_db": 0.0}
# The same widget's "stereo" (STEREO_MODES), applied in Auto and Manual alike, never bypassed: Preserve Original (the default, also when absent:
# an older widget), the conversion placed where Original voice is (preserve_position); Center, the legacy dual mono. The conversion and its key
# never change.
STEREO_DEFAULT = "Preserve Original"


def parse_speed_pitch(raw: str) -> dict:
    """The `sections` widget: {role: {"speed", "pitch_semitones"}} (a missing role or field: neutral); ValueError says why it is not one."""
    try:
        value = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        value = None
    if not isinstance(value, dict) or not set(value) <= set(SECTION_ROLES) or not all(isinstance(v, dict) and set(v) <= set(SPEED_PITCH) for v in value.values()):
        raise ValueError(f"{_NODE_NAME}: sections must be {{source / target / master: {{speed, pitch_semitones}}}}, got {raw!r}.")
    out = {}
    for role in SECTION_ROLES:
        section = {**SPEED_PITCH, **value.get(role, {})}
        for key, (low, high) in (("speed", SPEED_RANGE), ("pitch_semitones", PITCH_RANGE_ST)):
            v = section[key]
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not low <= v <= high:
                raise ValueError(f"{_NODE_NAME}: {role}.{key} must be a number from {low:g} to {high:g}, got {v!r}.")
        out[role] = {"speed": float(section["speed"]), "pitch_semitones": round(float(section["pitch_semitones"]), 1) + 0.0}
    return out


def parse_volume(raw: str) -> dict:
    """The `volume` widget: {"volume": "Auto" | "Manual", "manual_gain_db", "stereo": STEREO_MODES} (a missing field: its default); ValueError
    says why it is not one."""
    try:
        value = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        value = None
    if not isinstance(value, dict) or not set(value) <= {*VOLUME_DEFAULT, "stereo"}:
        raise ValueError(f"{_NODE_NAME}: volume must be {{volume: Auto | Manual, manual_gain_db, stereo}}, got {raw!r}.")
    out = {**VOLUME_DEFAULT, **value}
    gain = out["manual_gain_db"]
    if out["volume"] not in VOLUME_MODES or isinstance(gain, bool) or not isinstance(gain, (int, float)) or not MANUAL_GAIN_RANGE[0] <= gain <= MANUAL_GAIN_RANGE[1]:
        raise ValueError(f"{_NODE_NAME}: volume must be Auto or Manual and manual_gain_db from {MANUAL_GAIN_RANGE[0]:g} to {MANUAL_GAIN_RANGE[1]:g} dB, got {raw!r}.")
    stereo = value.get("stereo", STEREO_DEFAULT)
    if stereo not in STEREO_MODES:
        raise ValueError(f"{_NODE_NAME}: stereo must be {' or '.join(STEREO_MODES)}, got {stereo!r}.")
    return {"volume": out["volume"], "manual_gain_db": round(float(gain), 1) + 0.0, "stereo": stereo}


# The Voice Changer preset (VC_KIND: the node's `preset` output; its `preset` input and a Mixer's take it as well as a Mixer preset, the same
# socket type; Load & Save Preset's preset_in / preset_out; web/nexustools_load_preset.js reads it with the same rules): its three sections --
# each a Mixer strip at mixer_schema_version (New / Original voice without their fixed Enabled, Mute, Solo) with its Speed and Pitch --,
# Auto / Manual and Stereo Position. A missing field: its default. Never audio, a model or a result; manual_gain_db (never applied) and the
# display settings are not in it.
VC_SCHEMA_VERSION = 1
VC_SECTIONS = (("new_voice", 0, "source"), ("original_voice", 1, "target"), ("master", None, "master"))  # (field, track, sections role)
VC_APPLIED = "voice_changer"  # preset_applied's entry for the preset's own fields (vc_fields) the node was set from


def parse_voice_changer_preset(raw) -> dict:
    """The normalized Voice Changer preset `raw` holds (a fresh object); PresetError says why it is not one."""
    if not isinstance(raw, dict):
        raise PresetError(f"expected a JSON object, got {type(raw).__name__}")
    version = raw.get("schema_version")
    if isinstance(version, bool) or version != VC_SCHEMA_VERSION:
        raise PresetError(f"schema_version {version!r} is not supported (this NexusTools reads version {VC_SCHEMA_VERSION})")
    if raw.get("preset_kind") != VC_KIND:
        raise PresetError(f"preset_kind is {raw.get('preset_kind')!r}, expected {VC_KIND!r}")
    unknown = sorted(set(raw) - {"schema_version", "preset_kind", "mixer_schema_version", "volume", "stereo", *(name for name, _, _ in VC_SECTIONS)})
    if unknown:
        raise PresetError(f"unknown field(s) {', '.join(unknown)}")
    mixer_version = raw.get("mixer_schema_version", SCHEMA_VERSION)
    if isinstance(mixer_version, bool) or mixer_version not in range(1, SCHEMA_VERSION + 1):
        raise PresetError(f"mixer_schema_version {mixer_version!r} is not supported (this NexusTools reads versions 1 to {SCHEMA_VERSION})")
    out = {"schema_version": VC_SCHEMA_VERSION, "preset_kind": VC_KIND, "mixer_schema_version": SCHEMA_VERSION}
    for name, track, _ in VC_SECTIONS:
        section = raw.get(name, {})
        if not isinstance(section, dict):
            raise PresetError(f"{name} must be an object")
        fields = {k: v for k, v in section.items() if k not in SPEED_PITCH}
        fixed = sorted(set(fields) & set(FIXED_TRACK_FIELDS)) if track is not None else []
        if fixed:
            raise PresetError(f"{name} has unknown field(s) {', '.join(fixed)} (always on in the Voice Changer)")
        kind = TRACK_KIND if track is not None else MASTER_KIND
        try:
            strip = parse_preset({"schema_version": mixer_version, "preset_kind": kind, **fields}, kind)
        except PresetError as e:
            raise PresetError(str(e).replace("preset", name, 1)) from None
        for key in ("schema_version", "preset_kind", *FIXED_TRACK_FIELDS):
            strip.pop(key, None)
        for key, (low, high) in (("speed", SPEED_RANGE), ("pitch_semitones", PITCH_RANGE_ST)):
            v = section.get(key, SPEED_PITCH[key])
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not low <= v <= high:
                raise PresetError(f"{name}.{key} must be a number from {low:g} to {high:g}, got {v!r}")
            strip[key] = float(v) if key == "speed" else _round1(v)
        out[name] = strip
    for key, modes, default in (("volume", VOLUME_MODES, VOLUME_DEFAULT["volume"]), ("stereo", STEREO_MODES, STEREO_DEFAULT)):
        out[key] = raw.get(key, default)
        if out[key] not in modes:
            raise PresetError(f"{key} must be {' or '.join(modes)}, got {out[key]!r}")
    return out


def input_voice_changer_preset(node_name: str, raw) -> dict:
    try:
        return parse_voice_changer_preset(raw)
    except PresetError as e:
        raise ValueError(f"{node_name}: preset is not a valid Voice Changer preset: {e}.") from None


def voice_changer_preset(state: dict, vc: dict) -> dict:
    """The Voice Changer preset of `state` (a Mixer state: its first two tracks and master) and `vc` (vc_fields' shape)."""
    out = {"schema_version": VC_SCHEMA_VERSION, "preset_kind": VC_KIND, "mixer_schema_version": SCHEMA_VERSION}
    for name, track, role in VC_SECTIONS:
        strip = {k: copy.deepcopy(v) for k, v in (state["master"] if track is None else state["tracks"][track]).items() if k not in FIXED_TRACK_FIELDS}
        out[name] = {**strip, **vc["sections"][role]}
    return {**out, "volume": vc["volume"], "stereo": vc["stereo"]}


def vc_fields(preset: dict) -> dict:
    """What a Voice Changer preset sets besides its strips: {"sections": parse_speed_pitch's shape, "volume", "stereo"} (preset_applied's VC_APPLIED)."""
    return {"sections": {role: {k: preset[name][k] for k in SPEED_PITCH} for name, _, role in VC_SECTIONS}, "volume": preset["volume"], "stereo": preset["stereo"]}


def vc_strip_preset(preset: dict, track: int | None) -> dict:
    """A Voice Changer preset's section as the Track (`track` 0 / 1) or Master preset that initializes that strip."""
    name = next(n for n, t, _ in VC_SECTIONS if t == track)
    strip = {k: copy.deepcopy(v) for k, v in preset[name].items() if k not in SPEED_PITCH}
    return strip_preset({**strip, **FIXED_TRACK_FIELDS} if track is not None else strip, MASTER_KIND if track is None else TRACK_KIND)


def mixer_preset_of(preset: dict) -> dict:
    """A Voice Changer preset as a Mixer's `preset` input takes it: New voice on track 1, Original voice on track 2 and its master (the
    other tracks: their defaults) -- what a Voice Changer's Mixer preset held. Its Speed, Pitch, Auto / Manual and Stereo Position: none."""
    strips = [{k: v for k, v in vc_strip_preset(preset, t).items() if k not in ("schema_version", "preset_kind")} for t in (0, 1, None)]
    return {"schema_version": SCHEMA_VERSION, "preset_kind": MIXER_KIND, "tracks": strips[:VC_TRACKS] + [default_strip() for _ in range(TRACKS - VC_TRACKS)],
            "master": strips[VC_TRACKS], "global": {}}


def _split_applied(raw: str) -> tuple[dict, dict | None]:
    """preset_applied: (its strips, parse_preset_applied; its VC_APPLIED entry or None)."""
    try:
        value = json.loads(raw)
    except json.JSONDecodeError:
        value = None
    vc = value.pop(VC_APPLIED, None) if isinstance(value, dict) else None
    return parse_preset_applied(raw if vc is None else json.dumps(value)), vc


def _clone_state(base: dict, presets: dict, applied: dict) -> dict:
    """mixer.py effective_state, New voice and Original voice then held to FIXED_TRACK_FIELDS: what a run and a Continue mix."""
    effective = effective_state(base, presets["preset"], presets["tracks"], presets["master"], applied)
    for strip in effective["tracks"][:VC_TRACKS]:
        strip.update(FIXED_TRACK_FIELDS)
    return effective


def _voice_strips(state: dict, paces: dict) -> dict:
    """`state` with New voice's and Original voice's Speed / Pitch on their strips: mixer._effective then makes each track_N output the voice
    as its section plays it (Speed -> Pitch -> Level -> regions -> timeline -> EQ -> FX -> Pan). Never the model's input (_sections)."""
    voices = [{**strip, **paces[role]} for strip, role in zip(state["tracks"], SECTION_ROLES[:VC_TRACKS])]
    return {**state, "tracks": voices + state["tracks"][VC_TRACKS:]}


def _reference_window(audio: dict, seconds: float) -> tuple[dict, float]:
    """`audio` cut to the `seconds` of it holding the most speech (voice_changer.speech_regions; the earliest of equal ones): (that audio, its
    start in seconds). A window of silence only when there is no speech at all."""
    w, sr = audio["waveform"], audio["sample_rate"]
    n = int(seconds * sr)
    spans = [(round(a * sr), round(b * sr)) for a, b in speech_regions(in_phase(w[0]).double().mean(0), sr)]
    speech = lambda s: sum(max(0, min(s + n, b) - max(s, a)) for a, b in spans)
    start = max(sorted({0, *(min(a, w.shape[-1] - n) for a, _ in spans)}), key=lambda s: (speech(s), -s))
    return {"waveform": w[..., start:start + n], "sample_rate": sr}, start / sr


def _sections(received: list, state: dict, fx: dict, paces: dict) -> tuple[list, dict | None]:
    """(the voices as the conversion takes them, New voice's window or None). Each voice as received, at its own rate, through its strip as
    run -- Batch 2's voice_changer_sections.render (Level, regions, FULL / TRIM / MERGE at its rate; EQ / FX through 48 kHz only when on; its
    Speed and Pitch). Never at the Mixer rate first: a reference resampled twice changes CosyVoice3's rendering
    (dev/voice_changer/clone/COSYVOICE3_B_VS_C_QUALITY_AUDIT.md).
    A Speed below 1 lengthens a voice past the model's limit (MAX_SECONDS) when it was within it: New voice (a timbre reference) then keeps
    its window of MAX_SECONDS x Speed with the most speech (_reference_window), said by the window {start_s, used_s, of_s, speed}; Original
    voice (the words to convert) is never cut: refused, saying why."""
    from .cosyvoice3_vc.audio import MAX_SECONDS  # imported here, like _convert's check_audio

    voices, window = [], None
    for a, strip, chain, label, role in zip(received, state["tracks"], fx["tracks"], LABELS, SECTION_ROLES):
        if a is None:
            voices.append(None)
            continue
        section, owner = {**{k: strip[k] for k in MIXER_FIELDS}, **paces[role]}, f"{_NODE_NAME}: {label}"
        speed = section["speed"]
        if speed < 1:
            prepared = render(a, {**section, **SPEED_PITCH}, chain, owner)[0]
            seconds = prepared["waveform"].shape[-1] / prepared["sample_rate"]
            if seconds <= MAX_SECONDS < seconds / speed:
                if role == "target":
                    raise ValueError(f"{_NODE_NAME}: Original voice at Speed {speed:.2f} would last {seconds / speed:.2f} s, the model takes {MAX_SECONDS:g} s at "
                                     "most: raise its Speed or shorten it with regions.")
                used = (math.floor(MAX_SECONDS * speed * prepared["sample_rate"]) - 1) / prepared["sample_rate"]
                cut, start = _reference_window(prepared, used)
                window = {"start_s": round(start, 2), "used_s": round(used, 2), "of_s": round(seconds, 2), "speed": speed}
                logging.info(f"{_NODE_NAME}: New voice at Speed {speed:.2f}: its {used:.2f} s from {start:.2f} s used ({seconds:.2f} s would last {seconds / speed:.2f} s, the model takes {MAX_SECONDS:g} s at most).")
                voices.append(apply_pitch(apply_speed(cut, speed), section["pitch_semitones"]))
                continue
        voices.append(render(a, section, chain, owner)[0])
    return voices, window


def _convert(model, voice: dict | None, speech: dict | None, auto: bool, rate: int, cached) -> tuple[dict, str, torch.Tensor, bool, list | None]:
    """Original voice (`speech`, _sections) spoken with New voice's timbre (`voice`), voice_changer.py's validated steps: (the conversion at
    the Mixer rate `rate`, stereo -- the Master section's input --, its key, the raw 24 kHz conversion, reused, Auto's gains per speech
    region in dB | None in Manual). `cached(key)`: a kept raw conversion of exactly that key, or None (CosyVoice3 runs)."""
    from .cosyvoice3_vc.audio import check_audio  # imported here, like the loader's backend: its dependencies never stop the pack from loading

    if model is None:
        raise ValueError(f"{_NODE_NAME}: connect a Voice Changer Model Loader to its voice_changer_model input to convert.")
    missing = [label for label, a in zip(LABELS, (voice, speech)) if a is None]
    if missing:
        raise ValueError(f"{_NODE_NAME}: connect {' and '.join(missing)}: the conversion needs both voices.")
    v = (check_audio(in_phase(voice["waveform"]), voice["sample_rate"], f"{_NODE_NAME} New voice"), voice["sample_rate"])
    s = (check_audio(in_phase(speech["waveform"]), speech["sample_rate"], f"{_NODE_NAME} Original voice"), speech["sample_rate"])
    key = conversion_key(model.backend.model_id, s, v)
    out = cached(key)
    reused = out is not None
    if not reused:
        comfy.model_management.load_models_gpu([model.patcher], force_full_load=True)
        out = model.backend.convert(s, v, model.patcher.load_device)["waveform"][0, 0]
    logging.info(f"{_NODE_NAME}: {'conversion reused (same voices and model)' if reused else 'converted'}.")
    mono, speech_rate = s[0][0], s[1]
    regions = speech_regions(mono, speech_rate)
    y = restore_silences(out, regions, mono.shape[0] / speech_rate)
    gains = None
    if auto:
        y, gains = auto_volume(y, power_mono(speech["waveform"][0]), speech_rate, regions)  # Original voice's level on all its channels
    y = to_mixer_rate({"waveform": y.reshape(1, 1, -1), "sample_rate": SR}, rate)["waveform"]
    return {"waveform": y.expand(-1, 2, -1).contiguous(), "sample_rate": rate}, key, out, reused, gains


LEVEL_POINTS = 480  # the LEVEL MATCH timeline's points at most (web/nexustools_level_match.js ENVELOPE_POINTS)


def _speech_db(x: torch.Tensor, sr: int, regions: list) -> float | None:
    """The RMS of mono `x` over `regions` (seconds), in dBFS; None without a sample or with digital silence only."""
    parts = [x[round(a * sr):round(b * sr)] for a, b in regions]
    n = sum(p.numel() for p in parts)
    energy = sum(float(p.pow(2).sum()) for p in parts)
    return 10 * math.log10(energy / n) if n and energy > 0 else None


def _envelope(x: torch.Tensor, sr: int, hop_s: float) -> list:
    """The RMS of mono `x` per `hop_s` window from 0 (the last one: its own samples), in dBFS rounded 0.1; None: digital silence."""
    hop = max(1, round(hop_s * sr))
    return [round(10 * math.log10(e), 1) if e > 0 else None for e in (float(x[i:i + hop].pow(2).mean()) for i in range(0, x.shape[0], hop))]


def _level_match(voice: dict, speech: dict, master: dict, master_state: dict, gains: list | None) -> dict:
    """LEVEL MATCH's numbers: the speech RMS of New voice and Original voice as CosyVoice3 receives them (`voice`, `speech`: _sections) and
    of the delivered Master AUDIO, on all their channels (power_mono: a placed Master reads as its centred version), each over its own
    speech (voice_changer.speech_regions); Master vs Original over Original's speech inside the Master's regions; Original's envelope and the Master's (seconds); Auto's gains. The conversion is fitted to
    the submitted speech, so the Master (_master) is it through the Master's regions and FULL / TRIM / MERGE: Original voice through the very
    same ones is what it is compared with, on the Master's timeline (`compared_s` long; `trimmed`: TRIM / MERGE cut it) -- unless its Speed
    changed its length (not `aligned`). Numbers only: no audio is sent."""
    mono = {name: (power_mono(a["waveform"][0]), a["sample_rate"]) for name, a in (("new_voice", voice), ("original_voice", speech), ("master", master))}
    out = {}
    for name, (x, sr) in mono.items():
        speech_s = speech_regions(x, sr)
        db = _speech_db(x, sr, speech_s)
        out[name] = {"rms_db": None if db is None else round(db, 1), "speech_s": round(sum(b - a for a, b in speech_s), 2), "duration_s": round(x.shape[0] / sr, 3)}
    (s, s_sr), (m, m_sr) = mono["original_voice"], mono["master"]
    regions, mode = master_state["regions"], master_state["timeline_mode"]
    pieces = region_pieces(regions, s_sr, s.shape[0], mode, f"{_NODE_NAME}: the Master")
    shown = cut(s, pieces)  # Original voice on the Master's timeline
    heard = cut(apply_regions({"waveform": s.reshape(1, 1, -1), "sample_rate": s_sr}, regions)["waveform"][0, 0], pieces)  # ... where the Master has it
    aligned = abs(shown.shape[0] / s_sr - m.shape[0] / m_sr) <= 0.01
    compared = speech_regions(heard, s_sr)
    original_db, master_db = _speech_db(heard, s_sr, compared), _speech_db(m, m_sr, compared) if aligned else None
    hop_s = math.ceil(max(shown.shape[0] / s_sr, m.shape[0] / m_sr) / 0.01 / LEVEL_POINTS) * 0.01
    out["original_voice"]["envelope"], out["master"]["envelope"] = _envelope(shown, s_sr, hop_s), _envelope(m, m_sr, hop_s)
    return {"version": 1, **out, "aligned": aligned, "compared_s": round(shown.shape[0] / s_sr, 3), "trimmed": pieces != [(0, s.shape[0])], "hop_s": round(hop_s, 2),
            "master_vs_original_db": None if original_db is None or master_db is None else round(master_db - original_db, 1),
            "auto_gains_db": None if gains is None else [round(g, 1) for g in gains]}


def _placed(converted: dict, original: dict, stereo: str) -> tuple[dict, str]:
    """(the conversion at its Stereo Position, what was done: "placed" where Original voice is; "center" (chosen), "mono", "dual mono" or
    "no speech" -- Original voice gives no position: dual mono, the legacy output)."""
    if stereo == "Center":
        return converted, "center"
    placed = preserve_position(converted, original)
    if placed is not converted:
        return placed, "placed"
    w = original["waveform"][0]
    return converted, "mono" if w.shape[0] == 1 else "dual mono" if torch.equal(w[0], w[1]) else "no speech"


def _master_channels(master: dict) -> int:
    """The delivered Master's layout for its meters: 1 when its two channels are the same samples (dual mono), else 2 -- a stereo FX makes a
    centred conversion stereo."""
    w = master["waveform"][0]
    return 1 if torch.equal(w[0], w[1]) else 2


def _master(converted: dict, state: dict, fx: dict, pace: dict) -> dict:
    """The Master section on the conversion: the Mixer's master (its regions, FULL / TRIM / MERGE, EQ, FX, Volume Envelope, Level) with it as
    its one input, then its Speed and Pitch (the live playback's order: its regions and envelope are on the conversion's time)."""
    m = state["master"]
    return apply_pitch(apply_speed(mix([converted], m["level_db"], None, m["timeline_mode"], None, None, m["effects"].get("eq"), None, fx["master"], m["regions"],
                                       None, m["effects"].get("envelope")), pace["speed"]), pace["pitch_semitones"])


def _kept_conversion(owner: str | None, key: str):
    """The raw conversion of `owner`'s newest record when its key is `key`, else None."""
    if owner is None or not _kept.get(owner):
        return None
    try:
        record = torch.load(_record_path(_kept[owner][-1]), map_location="cpu", weights_only=True)
    except (OSError, EOFError, RuntimeError):
        return None
    return record["converted"] if isinstance(record, dict) and record.get("version") == _RECORD_VERSION and record["key"] == key else None


def _padded(values: list) -> list:
    """The Voice Changer's two tracks as the Mixer's TRACKS (the others never connected)."""
    return list(values) + [None] * (TRACKS - len(values))


def _record_path(master_filename: str) -> str:
    return os.path.join(folder_paths.get_temp_directory(), f".{master_filename}.nexustools_voice_changer_continue.pt")


def _queued_copies() -> set[str]:
    return {i.get("master_filename") for i in queued_inputs(CONTINUE_NODE_ID)}


def _keep(owner: str | None, master_filename: str | None):
    """mixer.py _keep for this node's own copies, the one its last Update output delivered kept too."""
    keep_newest(_kept, owner, master_filename, lambda name: delete_file(_record_path(name)), _queued_copies() | {_delivered.get(owner)})


def forget(owner: str):
    """A deleted Voice Changer's copies (results_api.py)."""
    _delivered.pop(owner, None)
    forget_owner(_kept, owner, lambda name: delete_file(_record_path(name)), _queued_copies())


def _outputs(tracks: list, master: dict, effective: dict, ui: dict, fx, vc: dict) -> io.NodeOutput:
    """mixer.py _outputs for the Voice Changer's two tracks (`tracks` and `fx` hold the Mixer's TRACKS); `vc`: vc_fields' shape, for the
    `preset` output (the Voice Changer preset)."""
    presets = copy.deepcopy(effective)
    fx = fx or {"tracks": [None] * TRACKS, "master": None}
    for strip, name, ran in zip([*presets["tracks"], presets["master"]], STRIP_NAMES, [*fx["tracks"], fx["master"]]):
        chain = captured_chain(strip["effects"].get("fx_chain"), ran)
        strip["effects"].pop("fx_chain", None)
        if chain:
            strip["effects"]["fx_chain"] = copy.deepcopy(chain)
    per_track = []
    for i in range(VC_TRACKS):
        per_track += [tracks[i] if tracks[i] is not None else ExecutionBlocker(f"{_NODE_NAME}: {LABELS[i]} (track_{i + 1}) has no audio connected."),
                      strip_preset(presets["tracks"][i], TRACK_KIND)]
    vu = [meter_source(f"track_{i}") for i in range(1, VC_TRACKS + 1)] + [meter_source("master")]
    return io.NodeOutput(voice_changer_preset(presets, vc), master, strip_preset(presets["master"], MASTER_KIND), *per_track, *vu, ui={UI_KEY: [ui]})


def _output_schema():
    outputs = [
        MixerPreset.Output("preset", display_name="preset", tooltip="The resulting settings (a Voice Changer preset): the three sections with their Speed and Pitch, Auto / Manual and Stereo Position."),
        io.Audio.Output("master", display_name="master", tooltip="Master · Converted voice: Original voice spoken with New voice's timbre (CosyVoice3), through the Master section."),
        MasterPreset.Output("master_preset", display_name="master_preset", tooltip="The master's resulting settings."),
    ]
    for i in range(1, VC_TRACKS + 1):
        outputs += [io.Audio.Output(f"track_{i}", display_name=f"track_{i}", tooltip=f"{LABELS[i - 1]} at its Speed, Pitch, Level, regions, timeline, EQ, FX (its Extend tail included) and Pan (the Mixer's track_{i})."),
                    TrackPreset.Output(f"track_{i}_preset", display_name=f"track_{i}_preset", tooltip=f"{LABELS[i - 1]}'s resulting settings.")]
    outputs += [MeterSource.Output(f"track_{i}_vu", display_name=f"track_{i}_vu", tooltip=f"{LABELS[i - 1]}'s meter.") for i in range(1, VC_TRACKS + 1)]
    outputs.append(MeterSource.Output("master_vu", display_name="master_vu", tooltip="The master's meter."))
    return outputs


def _run(received: list, rate: int, state: str, presets: dict, gate: str | None, loaders: dict, applied: dict, owner: str | None,
         vc: dict, model, vc_ui: dict | None) -> io.NodeOutput:
    """mixer.py _run for the Voice Changer: `received`, the two voices as received; `presets["tracks"]` and `loaders["tracks"]` hold the Mixer's
    TRACKS; `rate`: the Mixer rate; `vc`: the run's Speed / Pitch, Auto / Manual and Stereo Position (vc_fields' shape); `vc_ui`: what a
    Voice Changer preset on `preset` set (_vc_preset_ui)."""
    auto, stereo, paces = vc["volume"] == "Auto", vc["stereo"], vc["sections"]
    tracks = _padded([None if a is None else to_mixer_rate(a, rate) for a in received])
    effective = _clone_state(_base_state(state), presets, applied)
    fx = _strip_fx(effective, loaders)
    tracks_out, _ = _effective(tracks, _voice_strips(effective, paces), fx)  # (its master, the Mixer's sum, is never the Voice Changer's)
    voices, window = _sections(received, effective, fx, paces)
    converted, key, raw, reused, gains = _convert(model, *voices, auto, rate, lambda k: _kept_conversion(owner, k))
    converted, placed = _placed(converted, voices[1], stereo)
    master = _master(converted, effective, fx, paces["master"])
    ui = {"tracks": [None if t is None else _preview(t) for t in tracks[:VC_TRACKS]], "master": _preview(master), "master_in": _preview(converted),
          "master_channels": _master_channels(master),
          "conversion": {"key": key, "reused": reused, "new_voice_window": window, "stereo": {"mode": stereo, "result": placed}},
          "level_match": _level_match(*voices, master, effective["master"], gains), "effective": effective,
          "fx": fx, **_preset_ui(presets, applied), **({} if vc_ui is None else {"voice_changer_preset": vc_ui})}
    refusal = None if gate == "pause" else _retain_refusal(tracks, owner)
    if refusal is None:
        record = {"version": _RECORD_VERSION, "received": [None if a is None else {"waveform": compact(a["waveform"]), "sample_rate": a["sample_rate"]} for a in received],
                  "rate": rate, "presets": presets, "ui_tracks": ui["tracks"], "fx": fx, "loaders": loaders, "key": key, "converted": compact(raw)}
        path = _record_path(ui["master"]["filename"])
        if gate == "pause":
            torch.save(record, path)
        else:
            try:
                torch.save(record, path)
            except OSError as e:
                if os.path.exists(path):
                    os.remove(path)
                refusal = f"its copy could not be written ({e.strerror or e})"
    _keep(owner, ui["master"]["filename"] if refusal is None else None)
    ui["continue"] = {"retained": refusal is None, "reason": refusal}
    return _outputs(tracks_out, master, effective, ui, fx, vc)


def _vc_preset_ui(vc: dict, applied: dict | None) -> dict:
    """What the frontend adopts after a run of a connected Voice Changer preset: `applied`, its vc_fields; `fresh`, they replaced the node's."""
    return {"applied": vc, "fresh": applied != vc}


class VoiceChangerNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        inputs = [
            MixerPreset.Input("preset", optional=True, tooltip="A Voice Changer preset: initializes the three sections (Speed and Pitch included), Auto / Manual and Stereo "
                                                            "Position. A Mixer preset: the three sections only (Speed, Pitch, Auto / Manual and Stereo Position stay)."),
            MasterPreset.Input("master_preset", optional=True, tooltip="A master preset: replaces the master's settings."),
        ]
        for i in range(1, VC_TRACKS + 1):
            inputs += [io.Audio.Input(f"track_{i}", optional=True, tooltip=f"{LABELS[i - 1]} (the Mixer's track {i})."),
                       TrackPreset.Input(f"track_{i}_preset", optional=True, tooltip=f"A track preset: replaces {LABELS[i - 1]}'s settings.")]
        inputs += [FxChain.Input(f"track_{i}_fx", display_name="FX", optional=True, tooltip=f"{LABELS[i - 1]}'s FX chain (an FX Loader): run after its EQ.") for i in range(1, VC_TRACKS + 1)]
        inputs.append(FxChain.Input("master_fx", display_name="FX", optional=True, tooltip="The master's FX chain (an FX Loader): run after the Master EQ."))
        # after every older socket: an older workflow's links keep their slots
        inputs.append(VoiceChangerModelType.Input("voice_changer_model", optional=True, tooltip="The CosyVoice3 model (a Voice Changer Model Loader): needed to convert."))
        return io.Schema(
            node_id=NODE_ID,
            display_name="Voice Changer - NexusTools",
            category="NexusTools/Audio",
            description="Original voice spoken with New voice's timbre (CosyVoice3), in Mixer-style New voice, Original voice and Master sections.",
            inputs=[
                *inputs,
                io.Combo.Input("gate", options=["pass", "pause"], default="pass", socketless=True,
                               tooltip="Pass: the audio goes straight on. Pause: the workflow waits here until Continue."),
                io.String.Input("state", default=json.dumps(default_state()), socketless=True, tooltip="The node's own settings (a Mixer preset, edited on its sections)."),
                io.Int.Input("sample_rate", default=DEFAULT_MIXER_SAMPLE_RATE, min=min(MIXER_SAMPLE_RATES), max=max(MIXER_SAMPLE_RATES), socketless=True, optional=True,
                             tooltip="The Mixer Sample Rate the run uses (the NexusTools setting, taken when the run is queued)."),
                io.String.Input("preset_applied", default="{}", socketless=True, optional=True,
                                tooltip="The sections a connected preset initialized, and with which preset (set by the node)."),
                # after every older widget: an older workflow's widgets_values keep their places
                io.String.Input("sections", default=json.dumps({r: SPEED_PITCH for r in SECTION_ROLES}), socketless=True, optional=True,
                                tooltip="Speed and Pitch of each section (set on the sections): applied by the run, in Auto as in Manual."),
                io.String.Input("volume", default=json.dumps(VOLUME_DEFAULT), socketless=True, optional=True,
                                tooltip="Auto / Manual (set under Pause | Pass): Auto levels the converted voice automatically; every section's Level, EQ, FX, Volume Envelope, Pan, Speed and Pitch apply as set in both."),
                io.String.Input("workflow_id", default="", socketless=True, optional=True,
                                tooltip="The workflow the run comes from (set when the run is queued): its results generation (checkpoint_files.generation)."),
            ],
            outputs=_output_schema(),
            hidden=[io.Hidden.prompt, io.Hidden.unique_id, io.Hidden.extra_pnginfo],
            is_output_node=True,
        )

    @classmethod
    def fingerprint_inputs(cls, workflow_id: str = "", **kwargs):
        return generation(workflow_id, cls.hidden)

    @classmethod
    def execute(cls, gate: str, state: str, voice_changer_model=None, preset=None, master_preset=None, master_fx=None, preset_applied: str = "{}",
                sample_rate: int = DEFAULT_MIXER_SAMPLE_RATE, sections: str = "", volume: str = "", workflow_id: str = "", **sockets) -> io.NodeOutput:
        settings = parse_volume(volume)
        vc = {"sections": parse_speed_pitch(sections), "volume": settings["volume"], "stereo": settings["stereo"]}
        applied, vc_applied = _split_applied(preset_applied)
        rate = mixer_rate(sample_rate)
        received = [None if (a := sockets.get(f"track_{i}")) is None else audio_input(_NODE_NAME, a) for i in range(1, VC_TRACKS + 1)]
        own = input_voice_changer_preset(_NODE_NAME, preset) if general_kind(_NODE_NAME, preset) == VC_KIND else None
        presets = {
            "preset": None if own is not None else _input_preset("preset", preset, MIXER_KIND),  # a Mixer preset: the sections only
            "tracks": _padded([_input_preset(f"track_{i}_preset", sockets.get(f"track_{i}_preset"), TRACK_KIND) for i in range(1, VC_TRACKS + 1)]),
            "master": _input_preset("master_preset", master_preset, MASTER_KIND),
        }
        vc_ui = None
        if own is not None:
            # a Voice Changer preset: its sections initialize the strips as track / master presets would (a strip's own track_N_preset / master_preset first), its
            # own fields the node's Speed / Pitch, Auto / Manual and Stereo Position -- once: the same preset keeps the edits made since
            presets["tracks"] = [presets["tracks"][i] or (vc_strip_preset(own, i) if i < VC_TRACKS else None) for i in range(TRACKS)]
            presets["master"] = presets["master"] or vc_strip_preset(own, None)
            vc_ui = _vc_preset_ui(vc_fields(own), vc_applied)
            if vc_ui["fresh"]:
                vc = vc_ui["applied"]
        if cls.hidden is not None and cls.hidden.prompt:
            shared = shared_fx_inputs(cls.hidden.prompt, cls.hidden.unique_id)
            if shared:
                raise ValueError(f"{_NODE_NAME}: {', '.join(shared)}: an FX Loader can only control one section. Duplicate the Loader and connect one copy to each destination.")
        loaders = {"tracks": _padded([None if (c := sockets.get(f"track_{i}_fx")) is None else parse_fx_chain(c) for i in range(1, VC_TRACKS + 1)]),
                   "master": None if master_fx is None else parse_fx_chain(master_fx)}
        return _run(received, rate, state, presets, gate, loaders, applied, owner_of(cls.hidden), vc, voice_changer_model, vc_ui)


class VoiceChangerContinueNexusTools(io.ComfyNode):
    """The Voice Changer's Continue (mixer.py MixerContinueNexusTools for two tracks), queued by web/nexustools_voice_changer.js in place of the paused node."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=CONTINUE_NODE_ID,
            display_name="NexusTools Internal Voice Changer Continue",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Continues a paused Voice Changer.",
            is_dev_only=True,
            inputs=[
                io.String.Input("master_filename", tooltip="The paused node's master preview in the temp folder."),
                io.String.Input("state", tooltip="The node's own settings at Continue time."),
                io.String.Input("preset_applied", default="{}", optional=True, tooltip="The node's preset_applied at Continue time."),
                io.String.Input("fx", default="", optional=True, tooltip="The FX Loaders' chains at Continue time (empty: the run's)."),
                io.String.Input("volume", default="", optional=True, tooltip="The node's volume (Auto / Manual) at Continue time."),
                io.String.Input("sections", default="", optional=True, tooltip="The node's sections (Speed / Pitch) at Continue time."),
                VoiceChangerModelType.Input("voice_changer_model", optional=True, tooltip="The model, for a conversion the record does not hold."),
            ],
            outputs=_output_schema(),
            is_output_node=True,
        )

    @classmethod
    def execute(cls, master_filename: str, state: str, preset_applied: str = "{}", fx: str = "", volume: str = "", sections: str = "",
                voice_changer_model=None) -> io.NodeOutput:
        if not _PREVIEW_RE.fullmatch(master_filename):
            raise ValueError(f"{_NODE_NAME}: {master_filename!r} is not a preview of this node.")
        path = _record_path(master_filename)
        if not os.path.isfile(path):
            lost(master_filename)
            raise ValueError(f"{_NODE_NAME}: the paused audio is no longer available (ComfyUI clears its temp folder when it restarts; a node keeps its newest three). Run the workflow again.")
        record = torch.load(path, map_location="cpu", weights_only=True)
        if not isinstance(record, dict) or record.get("version") != _RECORD_VERSION:
            raise ValueError(f"{_NODE_NAME}: the paused audio was recorded by another version of NexusTools. Run the workflow again.")
        owner = next((o for o, names in _kept.items() if master_filename in names), None)
        if owner is not None:
            _delivered[owner] = master_filename
        presets = record["presets"]
        applied = _split_applied(preset_applied)[0]
        effective = _clone_state(_base_state(state), presets, applied)
        if fx:  # the browser sends its two sections' chains: the Mixer's rule reads all its TRACKS
            try:
                sent = json.loads(fx)
            except json.JSONDecodeError:
                sent = None  # _continue_loaders says why
            if isinstance(sent, dict) and isinstance(sent.get("tracks"), list):
                fx = json.dumps({**sent, "tracks": _padded(sent["tracks"])})
            run_fx = _strip_fx(effective, _continue_loaders(fx, record["loaders"]))
        else:
            run_fx = record["fx"]
        rate = record["rate"]
        received = record["received"]
        tracks = _padded([None if a is None else to_mixer_rate(a, rate) for a in received])
        settings = parse_volume(volume)
        auto = settings["volume"] == "Auto"
        vc = {"sections": parse_speed_pitch(sections), "volume": settings["volume"], "stereo": settings["stereo"]}
        paces = vc["sections"]
        tracks_out, _ = _effective(tracks, _voice_strips(effective, paces), run_fx)
        voices, window = _sections(received, effective, run_fx, paces)
        converted, key, raw, reused, gains = _convert(voice_changer_model, *voices, auto, rate, lambda k: record["converted"] if k == record["key"] else None)
        converted, placed = _placed(converted, voices[1], settings["stereo"])
        if not reused:  # the record follows the newest conversion: the next Continue (or run) of these voices reuses it
            torch.save({**record, "key": key, "converted": compact(raw)}, path)
        master = _master(converted, effective, run_fx, paces["master"])
        ui = {"tracks": record["ui_tracks"], "master": _preview(master), "master_in": _preview(converted), "master_channels": _master_channels(master),
              "conversion": {"key": key, "reused": reused, "new_voice_window": window, "stereo": {"mode": settings["stereo"], "result": placed}},
              "level_match": _level_match(*voices, master, effective["master"], gains), "effective": effective, "fx": run_fx, **_preset_ui(presets, applied)}
        return _outputs(tracks_out, master, effective, ui, run_fx, vc)
