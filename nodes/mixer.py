"""Mixer - NexusTools: up to TRACKS (10) AUDIO tracks (track_1 .. track_10), each passed on at its Level, and their stereo master mix
(`master`; web/nexustools_mixer.js draws the strips). Every Mixer runs at the ONE Mixer Sample Rate (the global NexusTools setting, sent in
the prompt as the hidden `sample_rate`; 48000 without one): a track at another rate is resampled once as it comes in (to_mixer_rate), before
anything else, so its Level, regions, timelines, EQ, FX, Pan, the master and every output are at that rate. The master is the
sample-for-sample sum of the connected tracks -- a shorter track is padded with silence -- never normalized, limited or clipped; tracks must
share their clip count and be mono or stereo. Processing order: Track Speed -> Track Pitch (pace: the Voice Changer's apply_speed /
apply_pitch on the track's whole source -- Speed 0.5 to 2 x, its length / Speed, the pitch kept; Pitch -12 to +12 semitones, its length
kept; neutral: skipped --; its regions, kept in source seconds, are divided by its Speed: paced_regions) -> Track Level -> Track regions (silence outside all of them) -> Track
timeline (FULL: its source timeline; TRIM: its first to last active sample, internal gaps kept, from 0; MERGE: its regions end to end, the
gaps removed) -> Track EQ (apply_eq; off by default) -> Track Pan (a stereo track; pan_gains) -> Track enabled (a disabled track is silence of that shape and leaves the bus) = the effective track (the track_N output)
-> Mute / Solo (the master's only: whether the effective track is HEARD in the bus; the track_N output never changes) -> stereo bus (mono
at its Pan -- the track_N output stays mono --, center: equal power, 1/sqrt(2) on each side) -> padding -> sum -> Master timeline, on the EFFECTIVE tracks' time (FULL: 0 to the longest
enabled effective track, heard or not -- Mute / Solo never move it; with the master's own regions, the tracks' rules on that bus time: TRIM
their first start to last end, the gaps between them silent, MERGE them end to end; without one, TRIM: first to last active sample of the
heard tracks, internal gaps kept; MERGE: the union of their active intervals end to end; no heard track and no master region: silence over
the FULL timeline, whatever the mode) -> Master Speed -> Master Pitch (pace on the mixed bus after its timeline; its regions stay in bus
seconds, before its Speed) -> Master EQ (apply_eq; off by default) -> Master Level. A track's TRIM / MERGE moves it against the other tracks: that is the edit, nothing re-aligns it.
A strip's Volume Envelope (effects.envelope, nodes/envelope.py; absent when it is the factory one) is a gain over time: a track's on its
source seconds -- Pre-FX on the source itself, before its Speed; Post-FX after its FX, before its Pan, each sample at its source second
through its timeline and Speed --, the master's on its bus seconds -- Pre-FX on the bus before its timeline cut, Post-FX after its FX,
before its Level. Off or neutral: nothing changes.
A track's Loop to Master (loop_to_master; TRIM with exactly one region) repeats that region, after its Speed / Pitch, Level and timeline,
over the Master reference duration -- the longest enabled track that does not loop, as it enters the bus -- (loop_plan / loop_audio: Start
Offset silence, Phase Offset, equal-power Crossfade), before its EQ, FX (one continuous chain, no Extend: cut at that duration with
apply_fx_chain's fade), Post-FX envelope (loop_gains) and Pan; it never lengthens the Master.
The master's Master Duration (duration_track; absent: Auto (Longest), the rule above) names a connected track that does not loop: its
effective duration (its timeline + its FX Extend tail) is the bus length -- every longer track is cut there, before the Master timeline,
Speed, EQ, FX and Level -- and the Master reference duration a Loop to Master fills. Mute / Solo never move it.
Heard (master_heard): connected, enabled and not muted; and, while any connected ENABLED track has Solo on (muted or not), soloed too. A
Solo on a disabled or disconnected track filters nothing; Mute wins over Solo (a muted Solo track keeps the others out and is silent).

Presets carry SETTINGS only, never audio. A track strip is {"regions", "loop", "level_db", "pan", "enabled", "mute", "solo",
"timeline_mode", "effects"} (+ "speed", "pitch_semitones" when not neutral: PACE_FIELDS), the
master's {"regions", "play_region", "loop", "level_db", "timeline_mode", "effects"} (+ the same PACE_FIELDS, + DURATION_FIELD when not Auto) (each strip's timeline_mode its own: "full" | "trim" |
"merge"): regions are [{"start", "end"}, ...] in time order, never overlapping (touching is fine) -- a track's in its source seconds, where it
is active (none: all of it); the master's in the bus seconds (its TRIM / MERGE keep them; none: the tracks decide, as before) --; the
master's play_region is null or one {"start", "end"}: the playback range an older workflow's single master region was (on the master's
timeline of its mode), never part of the output.
level_db in LEVEL_RANGE_DB at 0.1 dB (applied), a track's pan in PAN_RANGE (-1 left, 0 center, 1 right) at 0.01; every strip's effects
{} or {"eq": {"enabled", "preamp_db", "bands_db"}, "fx_chain": <FX chain>} -- its graphic EQ (EQ_BANDS; a missing field: off / 0.0 dB, so
every older preset reads with the EQ off) and the FX it should sound with (nodes/fx_chain.py: the FX_CHAIN an FX Loader gives, checked
for its structure only -- an effect this machine lacks is kept; absent: no FX, an empty chain normalized away). The FX themselves are the
workflow's: a preset never makes one; its FX apply only where the strip's FX Loader holds them (resolve_fx), else the Loader's own run.
    track preset   {"schema_version": 11, "preset_kind": "nexustools_mixer_track", <track strip>}
    master preset  {"schema_version": 11, "preset_kind": "nexustools_mixer_master", <master strip>}
    Mixer preset   {"schema_version": 11, "preset_kind": "nexustools_mixer", "tracks": [<track strip> x TRACKS], "master": <master strip>, "global": {}}
A missing strip field takes its default; an unknown field, a wrong kind or an unknown schema version is refused; regions out of time
order are put in order, overlapping ones are refused (never merged). Older schemas are migrated explicitly: schema 1 (no level_db) gets
level_db 0.0; schemas 1 and 2 (no enabled, no timeline_mode) get enabled true and timeline_mode "full"; schemas 1 to 3 had one track
region: null -> regions [], a region -> [that region]; schemas 1 to 4 had no track timeline_mode: "full"; schemas 1 to 5 had exactly 4
tracks: tracks 5 to TRACKS get their defaults; schemas 1 to 6 had no mute / solo: false; schemas 1 to 7 had no pan: 0.0; a track had no
effects before schema 9: its EQ off; the master's schema-8 EQ (three bands, low / mid / high) becomes the graphic EQ closest to it
(_OLD_EQ); no strip had FX before schema 10: none; the master had one playback region before schema 11: it becomes its play_region, its
regions [] -- the sound it gave stays exactly the same -- what they meant.
Precedence: the node's own state (the hidden `state` widget, edited on its strips) is the base. A connected preset initializes a strip, it
never locks it: the strip a connected track_N_preset / master_preset brings (else the connected `preset`'s) replaces that strip only when
it is not the one the strip was initialized with (the hidden `preset_applied` widget) -- a new preset; the same one again leaves the
strip's own settings, edited since, as they are. The preset outputs give the resulting state.

Slot order is fixed and grouped by strip -- inputs: preset, master_preset, then track_N, track_N_preset for each track; outputs: preset,
master, master_preset, then track_N, track_N_preset -- so each strip's sockets sit together whatever the frontend shows.

Pause | Pass is Preview Audio's gate: in Pause the node writes, beside its master preview, a record of the tracks, presets and FX Loader
chains it received; its Continue (NexusTools_InternalMixerContinue, queued in its place by the frontend, as often as the user edits) gives
the outputs from that record with the node's state and FX Loader chains at Continue time -- nothing upstream runs again. A Pass run keeps
the same record when it fits (RETAIN_MAX_BYTES, the temp folder's free space), so an edit after it can be continued too. One record per
Mixer: a newer run's replaces the older ones, never one a Continue in the server queue names.
"""

import copy
import functools
import json
import math
import os
import re
import shutil

import numpy as np
import torch
import torchaudio

import folder_paths
from comfy_api.latest import io

from .audio_input import audio_input
from .audio_regions import active_samples, active_spans, apply_regions, cut, region_pieces, track_pieces
from .checkpoint_files import KEPT_COPIES, compact, delete_file, forget_owner, generation, keep_newest, lost, owner_of, queued_inputs
from .envelope import active as envelope_at, apply_envelope, apply_gains, chunked_gains, gains, is_default as default_envelope, parse_envelope, piece_times
from . import cinematic_fx
from .fx_chain import SCHEMA_VERSION as FX_SCHEMA_VERSION, TAIL_FADE_S, FxChain, apply_fx_chain, captured_chain, chain_structure, parse_fx_chain, resolve_fx
from .preview_audio import write_temp_preview

_NODE_NAME = "Mixer - NexusTools"
NODE_ID = "NexusTools_Mixer"
CONTINUE_NODE_ID = "NexusTools_InternalMixerContinue"
UI_KEY = "nexustools_mixer"
TRACKS = 10  # the one track count: sockets, strips, presets and the mix follow it
SCHEMA_VERSION = 11
_OLD_TRACKS = 4  # how many tracks a Mixer preset of schemas 1 to 5 holds
MIXER_KIND = "nexustools_mixer"
TRACK_KIND = "nexustools_mixer_track"
MASTER_KIND = "nexustools_mixer_master"
VC_KIND = "nexustools_voice_changer"  # the Voice Changer preset (voice_changer.py): it shares the `preset` sockets with the Mixer preset
LEVEL_RANGE_DB = (-60.0, 12.0)
PAN_RANGE = (-1.0, 1.0)
TRACK_FIELDS = ("regions", "loop", "level_db", "pan", "enabled", "mute", "solo", "timeline_mode", "effects")
# a strip's Speed / Pitch: the Voice Changer's (voice_changer_sections.py SPEED_RANGE / PITCH_RANGE_ST, apply_speed / apply_pitch). Optional
# in a schema-11 track or master strip, unknown before it, and there only when not neutral: a strip without them is the very strip it was
NEUTRAL_PACE = {"speed": 1.0, "pitch_semitones": 0.0}
PACE_FIELDS = tuple(NEUTRAL_PACE)
# A track's Loop to Master (loop_on_master): its one TRIM region, after its Speed / Pitch, repeated over the Master reference duration
# (master_reference). Optional in a schema-11 track strip, there only when not the factory one: a strip without it is the very strip it was.
LOOP_FIELD = "loop_to_master"
DEFAULT_LOOP = {"enabled": False, "start_offset": 0.0, "phase_offset": 0.0, "crossfade_ms": 10.0}
CROSSFADE_RANGE_MS = (0.0, 100.0)
LOOP_MAX_OFFSET = 86400.0
LOOP_REGION_ERROR = "Loop to Master requires TRIM mode with exactly one region."
LOOP_REFERENCE_ERROR = "Loop to Master requires at least one non-looping track to define the Master duration."
MASTER_FIELDS = ("regions", "play_region", "loop", "level_db", "timeline_mode", "effects")
# The Master Duration (duration_track): the track (1 .. TRACKS) whose effective duration -- its timeline and its FX Extend tail, as a Loop to
# Master reference counts it -- is the base Master timeline: the bus is cut there, a Loop to Master fills it. Optional in a schema-11 master
# strip, absent (or null) for Auto (Longest): a strip without it is the very strip it was. A reference not connected: Auto.
DURATION_FIELD = "duration_track"
DURATION_LOOP_ERROR = "the Master Duration track cannot use Loop to Master. Set Master Duration to another track or Auto (Longest)."
_OLD_MASTER_FIELDS = ("region", "loop", "level_db", "timeline_mode", "effects")  # schemas 3 to 10: one playback region
TIMELINE_MODES = ("full", "trim", "merge")
# The graphic EQ (every strip's effects.eq): a Preamp, then ten fixed octave bands, each a Web Audio "peaking" BiquadFilterNode (the live
# playback runs through them) of Q sqrt(2) -- one octave wide --; Preamp and bands in EQ_RANGE_DB at 0.1 dB. A band at 0 dB is not run; a
# non-zero band must stay under EQ_MAX_FRACTION of the sample rate (Nyquist: 0.5; a peaking band keeps its exact gain at its frequency up to
# there, while its upper side squeezes against 0 dB at Nyquist) or the run is refused -- never moved or dropped silently.
EQ_BANDS = (("31", 31.25), ("62", 62.5), ("125", 125.0), ("250", 250.0), ("500", 500.0), ("1k", 1000.0), ("2k", 2000.0), ("4k", 4000.0), ("8k", 8000.0), ("16k", 16000.0))
EQ_Q = math.sqrt(2)
EQ_RANGE_DB = (-12.0, 12.0)
EQ_MAX_FRACTION = 0.45
EQ_FIELDS = ("enabled", "preamp_db", "bands_db")
# The schema-8 Master EQ (a 120 Hz low shelf, a 1 kHz peak of Q 1, an 8 kHz high shelf) as the graphic EQ: each band takes one old band's
# gain times its weight -- the least-squares fit of the old curve by the new bands' (48 kHz, 20 Hz to 20 kHz, at 6 dB), rounded to 0.1 dB
# and kept in EQ_RANGE_DB. High uses 4k and 8k only, never 16k: 8k needs the very rate the old 8 kHz shelf needed (17,778 Hz), so a
# migrated workflow runs wherever it ran. Low and Mid come out within 1.4 dB of the old curve from 40 Hz to 12 kHz; the High shelf, flat up
# to Nyquist, falls short above 8 kHz (at +-12 dB: 7.7 dB at 12 kHz, 11 dB at 16 kHz).
_OLD_EQ_FIELDS = ("enabled", "low_gain_db", "mid_gain_db", "high_gain_db")
_OLD_EQ = (("low_gain_db", 1.0535), ("low_gain_db", 0.7576), ("low_gain_db", 0.3432), ("low_gain_db", -0.0668), ("mid_gain_db", 0.1402),
           ("mid_gain_db", 1.0272), ("mid_gain_db", 0.1399), ("high_gain_db", -0.1287), ("high_gain_db", 0.8126), ("high_gain_db", 0.0))
_OLD_FIELDS = {1: ("region", "loop", "effects"), 2: ("region", "loop", "level_db", "effects")}  # what schemas 1 and 2 knew
_OLD_TRACK_FIELDS = {3: ("region", "loop", "level_db", "enabled", "effects"),  # schema 3: one region per track
                     4: ("regions", "loop", "level_db", "enabled", "effects"),  # schema 4: no track timeline
                     5: ("regions", "loop", "level_db", "enabled", "timeline_mode", "effects"),  # schemas 5 and 6: no mute / solo
                     6: ("regions", "loop", "level_db", "enabled", "timeline_mode", "effects"),
                     7: ("regions", "loop", "level_db", "enabled", "mute", "solo", "timeline_mode", "effects")}  # schema 7: no pan
_RECORD_VERSION = 12  # 11: the tracks recorded are at the Mixer Sample Rate; 12: the FX Loaders' chains too
# The copy a Pass run keeps for a Continue after it: its tracks as received (float, at the Mixer Sample Rate -- about 23 MB a stereo minute
# at 48 kHz in float32). V1 ceiling, in code: a bigger one is not kept (the run goes on; set Pause before it to edit after); nor is one that
# would leave less than RETAIN_FREE_MARGIN free in ComfyUI's temp folder. A Pause keeps its copy whatever its size, as before.
RETAIN_MAX_BYTES = 1 << 30
RETAIN_FREE_MARGIN = 512 << 20
# Each root Mixer's kept copies ("<workflow id>|<node id>" -> master preview names): checkpoint_files.keep_newest's rule
_kept: dict[str, list[str]] = {}
# The Mixer Sample Rate (web/nexustools_settings.js "NexusTools.Audio.MixerSampleRate"): the rate every Mixer runs at.
MIXER_SAMPLE_RATES = (44100, 48000, 96000)
DEFAULT_MIXER_SAMPLE_RATE = 48000
# A track at another rate: torchaudio's windowed sinc, Kaiser window ("kaiser_best": 64 zero crossings, rolloff 0.9476, beta 14.77). Measured
# (dev characterization): flat to 18 kHz, -0.09 dB at 20 kHz for 44.1 <-> 48 kHz, images and aliases below -145 dB, zero phase (an impulse
# lands on its exact time: nothing to compensate).
RESAMPLER = {"resampling_method": "sinc_interp_kaiser", "lowpass_filter_width": 64, "rolloff": 0.9475937167399596, "beta": 14.769656459379492}
_PREVIEW_RE = re.compile(r"nexustools_preview_audio_[A-Za-z0-9_]+\.flac")

MixerPreset = io.Custom("NEXUSTOOLS_MIXER_PRESET")
TrackPreset = io.Custom("NEXUSTOOLS_MIXER_TRACK_PRESET")
MasterPreset = io.Custom("NEXUSTOOLS_MIXER_MASTER_PRESET")
# A strip's meter source (track_N_vu / master_vu): which strip a meter node shows -- {"schema_version": 1, "strip": "track_3" | "master"}.
# No audio and no analysis: the live levels are the Mixer's own strip meter (web/nexustools_mixer.js subscribeVu).
MeterSource = io.Custom("NEXUSTOOLS_METER_SOURCE")


def meter_source(strip: str) -> dict:
    return {"schema_version": 1, "strip": strip}


# --- presets -----------------------------------------------------------------------------------------------------------------------------

def default_strip(role: str = "track") -> dict:
    if role == "master":
        return {"regions": [], "play_region": None, "loop": False, "level_db": 0.0, "timeline_mode": "full", "effects": {}}
    return {"regions": [], "loop": False, "level_db": 0.0, "pan": 0.0, "enabled": True, "mute": False, "solo": False, "timeline_mode": "full", "effects": {}}


def default_state() -> dict:
    return {"schema_version": SCHEMA_VERSION, "preset_kind": MIXER_KIND, "tracks": [default_strip() for _ in range(TRACKS)],
            "master": default_strip("master"), "global": {}}


class PresetError(ValueError):
    pass


def _number(where, value, unit):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise PresetError(f"{where} must be a finite number of {unit}, got {value!r}")
    return float(value)


def _region(where, region) -> dict:
    if not isinstance(region, dict) or set(region) != {"start", "end"}:
        raise PresetError(f"{where} must be {{\"start\", \"end\"}}")
    start, end = _number(f"{where}.start", region["start"], "seconds"), _number(f"{where}.end", region["end"], "seconds")
    if start < 0 or end <= start:
        raise PresetError(f"{where} needs 0 <= start < end, got {start} - {end}")
    return {"start": start, "end": end}


def _regions(where, raw) -> list:
    """A strip's regions: put in time order; overlapping ones are refused (touching ones are fine), never merged."""
    if not isinstance(raw, list):
        raise PresetError(f"{where} must be a list of {{\"start\", \"end\"}}")
    regions = sorted((_region(f"{where}[{i}]", r) for i, r in enumerate(raw)), key=lambda r: r["start"])
    for a, b in zip(regions, regions[1:]):
        if b["start"] < a["end"]:
            raise PresetError(f"{where} overlap: {a['start']} - {a['end']} and {b['start']} - {b['end']}")
    return regions


def _strip(where, raw, version, role, extra=()) -> dict:
    """A track strip {regions, loop, level_db, enabled, mute, solo, timeline_mode, effects} or the master's {regions, play_region, loop,
    level_db, timeline_mode, effects}. Schemas 1 and 2 had neither `enabled` nor `timeline_mode`: their strips are migrated to enabled / "full";
    schemas 1 to 3 had one track `region`: migrated to `regions` (none, or that one); a track had no timeline_mode before schema 5: "full";
    no mute / solo before schema 7: false; no pan before schema 8: 0.0 (center); the master's one `region` before schema 11 (playback only):
    its play_region, no regions -- what they meant."""
    if not isinstance(raw, dict):
        raise PresetError(f"{where} must be an object")
    if role == "master":
        known = _OLD_FIELDS.get(version) or ((*MASTER_FIELDS, *PACE_FIELDS, DURATION_FIELD) if version >= 11 else _OLD_MASTER_FIELDS)
    else:
        known = _OLD_FIELDS.get(version) or _OLD_TRACK_FIELDS.get(version, (*TRACK_FIELDS, *PACE_FIELDS, LOOP_FIELD) if version >= 11 else TRACK_FIELDS)
    unknown = sorted(set(raw) - {*known, *extra})
    if unknown:
        raise PresetError(f"{where} has unknown field(s) {', '.join(unknown)}")
    strip = default_strip(role)
    region = raw.get("play_region" if version >= 11 else "region")
    if role == "master":
        strip["regions"] = _regions(f"{where}.regions", raw.get("regions", [])) if version >= 11 else []
        strip["play_region"] = None if region is None else _region(f"{where}.{'play_region' if version >= 11 else 'region'}", region)
    elif version >= 4:
        strip["regions"] = _regions(f"{where}.regions", raw.get("regions", []))
    else:
        strip["regions"] = [] if region is None else [_region(f"{where}.region", region)]
    loop = raw.get("loop", False)
    if not isinstance(loop, bool):
        raise PresetError(f"{where}.loop must be true or false")
    strip["loop"] = loop
    level = _number(f"{where}.level_db", raw.get("level_db", 0.0), "dB")
    if not LEVEL_RANGE_DB[0] <= level <= LEVEL_RANGE_DB[1]:
        raise PresetError(f"{where}.level_db must be between {LEVEL_RANGE_DB[0]} and {LEVEL_RANGE_DB[1]} dB, got {level}")
    strip["level_db"] = round(level, 1) + 0.0  # 0.1 dB steps; never -0.0
    if role == "track":
        pan = _number(f"{where}.pan", raw.get("pan", 0.0), "pan (-1 left .. 1 right)")
        if not PAN_RANGE[0] <= pan <= PAN_RANGE[1]:
            raise PresetError(f"{where}.pan must be between {PAN_RANGE[0]} and {PAN_RANGE[1]}, got {pan}")
        strip["pan"] = round(pan, 2) + 0.0  # 0.01 steps; never -0.0
        for key in ("enabled", "mute", "solo"):  # a field its schema did not have was refused above as unknown: its default stays
            value = raw.get(key, strip[key])
            if not isinstance(value, bool):
                raise PresetError(f"{where}.{key} must be true or false")
            strip[key] = value
    from .voice_changer_sections import PITCH_RANGE_ST, SPEED_RANGE  # an import cycle: voice_changer_sections.py builds on this module
    for key, (low, high) in (("speed", SPEED_RANGE), ("pitch_semitones", PITCH_RANGE_ST)):  # the Voice Changer's rule: Pitch at 0.1 semitone
        value = _number(f"{where}.{key}", raw.get(key, NEUTRAL_PACE[key]), "x" if key == "speed" else "semitones")
        if not low <= value <= high:
            raise PresetError(f"{where}.{key} must be between {low:g} and {high:g}, got {value}")
        value = value if key == "speed" else _round1(value)
        if value != NEUTRAL_PACE[key]:
            strip[key] = value
    reference = raw.get(DURATION_FIELD) if role == "master" else None
    if reference is not None:
        # (3.0 is 3, as JSON.parse reads it in the browser)
        if isinstance(reference, bool) or not isinstance(reference, (int, float)) or not math.isfinite(reference) or reference != int(reference) or not 1 <= reference <= TRACKS:
            raise PresetError(f"{where}.{DURATION_FIELD} must be a track number from 1 to {TRACKS} or null (Auto), got {reference!r}")
        strip[DURATION_FIELD] = int(reference)
    if LOOP_FIELD in raw:
        loop = _loop(f"{where}.{LOOP_FIELD}", raw[LOOP_FIELD])
        if loop != DEFAULT_LOOP:
            strip[LOOP_FIELD] = loop
    mode = raw.get("timeline_mode", "full")  # a strip whose schema had none: "full" (refused above as an unknown field if it is there)
    modes = TIMELINE_MODES if version >= 4 else TIMELINE_MODES[:2]  # no MERGE before schema 4
    if mode not in modes:
        raise PresetError(f"{where}.timeline_mode must be {' or '.join(map(json.dumps, modes))}, got {mode!r}")
    strip["timeline_mode"] = mode
    effects = raw.get("effects", {})
    has_eq = version >= 9 or role == "master"  # a track had no effects before schema 9; the master's EQ came with schema 8
    kinds = {"eq", "fx_chain", "envelope"} if version >= 11 else {"eq", "fx_chain"} if version >= 10 else {"eq"}  # no FX before schema 10
    if has_eq and isinstance(effects, dict) and set(effects) <= kinds:
        strip["effects"] = {"eq": _eq(f"{where}.effects.eq", effects["eq"], version)} if "eq" in effects else {}
        if "fx_chain" in effects:
            try:
                chain = chain_structure(effects["fx_chain"], f"{where}.effects.fx_chain")
            except ValueError as e:
                raise PresetError(str(e)) from None
            if chain["effects"]:  # an empty chain is no FX: the very preset an older one is
                strip["effects"]["fx_chain"] = chain
        if "envelope" in effects:
            try:
                envelope = parse_envelope(effects["envelope"], f"{where}.effects.envelope")
            except ValueError as e:
                raise PresetError(str(e)) from None
            if not default_envelope(envelope):  # the factory envelope is no envelope: the very strip an older one is
                strip["effects"]["envelope"] = envelope
    elif not isinstance(effects, dict) or effects:
        raise PresetError(f"{where}.effects must be {{}} or {{\"eq\": {{...}}, \"fx_chain\": {{...}}, \"envelope\": {{...}}}}" if has_eq else f"{where}.effects must be an empty object (a schema-{version} track has no effects)")
    return strip


def _loop(where, raw) -> dict:
    """A track's Loop to Master {enabled, start_offset (s), phase_offset (s), crossfade_ms}: a missing field takes its default; offsets at 1 ms,
    the crossfade at 0.1 ms. The offsets are kept as typed: what the Master reference duration and the loop allow is applied at run time."""
    if not isinstance(raw, dict):
        raise PresetError(f"{where} must be an object")
    unknown = sorted(set(raw) - set(DEFAULT_LOOP))
    if unknown:
        raise PresetError(f"{where} has unknown field(s) {', '.join(unknown)}")
    loop = dict(DEFAULT_LOOP)
    if not isinstance(raw.get("enabled", False), bool):
        raise PresetError(f"{where}.enabled must be true or false")
    loop["enabled"] = raw.get("enabled", False)
    for key in ("start_offset", "phase_offset"):
        value = _number(f"{where}.{key}", raw.get(key, 0.0), "seconds")
        if not 0 <= value <= LOOP_MAX_OFFSET:
            raise PresetError(f"{where}.{key} must be between 0 and {LOOP_MAX_OFFSET:g} seconds, got {value}")
        loop[key] = math.floor(value * 1000 + 0.5) / 1000 + 0.0
    fade = _number(f"{where}.crossfade_ms", raw.get("crossfade_ms", DEFAULT_LOOP["crossfade_ms"]), "milliseconds")
    if not CROSSFADE_RANGE_MS[0] <= fade <= CROSSFADE_RANGE_MS[1]:
        raise PresetError(f"{where}.crossfade_ms must be between {CROSSFADE_RANGE_MS[0]:g} and {CROSSFADE_RANGE_MS[1]:g} ms, got {fade}")
    loop["crossfade_ms"] = _round1(fade)
    return loop


def _round1(value: float) -> float:
    """0.1 dB steps, halves rounded up -- Math.round's rule, so web/nexustools_mixer_state.js gets the same value; never -0.0."""
    return math.floor(value * 10 + 0.5) / 10 + 0.0


def _gain(where, value) -> float:
    gain = _number(where, value, "dB")
    if not EQ_RANGE_DB[0] <= gain <= EQ_RANGE_DB[1]:
        raise PresetError(f"{where} must be between {EQ_RANGE_DB[0]} and {EQ_RANGE_DB[1]} dB, got {gain}")
    return _round1(gain)


def default_eq() -> dict:
    return {"enabled": False, "preamp_db": 0.0, "bands_db": [0.0] * len(EQ_BANDS)}


def _eq(where, raw, version) -> dict:
    """A strip's graphic EQ: {enabled, preamp_db, bands_db: [one gain per EQ_BANDS band, low to high]}; a missing field takes its default
    (off, 0.0 dB). The schema-8 Master EQ {enabled, low_gain_db, mid_gain_db, high_gain_db} becomes the closest one (_OLD_EQ), its
    switch kept."""
    if not isinstance(raw, dict):
        raise PresetError(f"{where} must be an object")
    fields = _OLD_EQ_FIELDS if version < 9 else EQ_FIELDS
    unknown = sorted(set(raw) - set(fields))
    if unknown:
        raise PresetError(f"{where} has unknown field(s) {', '.join(unknown)}")
    eq = default_eq()
    eq["enabled"] = raw.get("enabled", False)
    if not isinstance(eq["enabled"], bool):
        raise PresetError(f"{where}.enabled must be true or false")
    if version < 9:
        old = {key: _gain(f"{where}.{key}", raw.get(key, 0.0)) for key in _OLD_EQ_FIELDS[1:]}
        eq["bands_db"] = [min(EQ_RANGE_DB[1], max(EQ_RANGE_DB[0], _round1(weight * old[key]))) for key, weight in _OLD_EQ]
        return eq
    eq["preamp_db"] = _gain(f"{where}.preamp_db", raw.get("preamp_db", 0.0))
    bands = raw.get("bands_db", eq["bands_db"])
    if not isinstance(bands, list) or len(bands) != len(EQ_BANDS):
        raise PresetError(f"{where}.bands_db must be a list of {len(EQ_BANDS)} gains in dB ({', '.join(label for label, _ in EQ_BANDS)} Hz)")
    eq["bands_db"] = [_gain(f"{where}.bands_db[{i}] ({label} Hz)", g) for i, ((label, _), g) in enumerate(zip(EQ_BANDS, bands))]
    return eq


def parse_preset(raw, kind: str) -> dict:
    """The normalized schema-11 preset of `kind` that `raw` holds (a fresh object; schemas 1 to 10 are migrated); PresetError says why it is not one."""
    if not isinstance(raw, dict):
        raise PresetError(f"expected a JSON object, got {type(raw).__name__}")
    version = raw.get("schema_version")
    if isinstance(version, bool) or version not in range(1, SCHEMA_VERSION + 1):
        raise PresetError(f"schema_version {version!r} is not supported (this NexusTools reads versions 1 to {SCHEMA_VERSION})")
    if raw.get("preset_kind") != kind:
        raise PresetError(f"preset_kind is {raw.get('preset_kind')!r}, expected {kind!r}")
    if kind != MIXER_KIND:
        return {"schema_version": SCHEMA_VERSION, "preset_kind": kind, **_strip("preset", raw, version, "master" if kind == MASTER_KIND else "track", ("schema_version", "preset_kind"))}
    unknown = sorted(set(raw) - {"schema_version", "preset_kind", "tracks", "master", "global"})
    if unknown:
        raise PresetError(f"unknown field(s) {', '.join(unknown)}")
    count = TRACKS if version >= 6 else _OLD_TRACKS
    tracks = raw.get("tracks", [{} for _ in range(count)])  # a missing strip: its defaults, whatever the schema
    if not isinstance(tracks, list) or len(tracks) != count:
        raise PresetError(f"tracks must be a list of {count} strips (schema {version})")
    glob = raw.get("global", {})
    if not isinstance(glob, dict) or glob:
        raise PresetError("global must be an empty object in this version of the Mixer")
    tracks = [_strip(f"tracks[{i}]", t, version, "track") for i, t in enumerate(tracks)] + [default_strip() for _ in range(TRACKS - count)]
    return {"schema_version": SCHEMA_VERSION, "preset_kind": MIXER_KIND, "tracks": tracks, "master": _strip("master", raw.get("master", {}), version, "master"), "global": {}}


def _input_preset(label: str, raw, kind: str):
    if raw is None:
        return None
    try:
        return parse_preset(raw, kind)
    except PresetError as e:
        raise ValueError(f"{_NODE_NAME}: {label} is not a valid preset: {e}.") from None


def general_kind(node_name: str, raw) -> str | None:
    """The preset_kind of what a `preset` input received -- a Mixer or a Voice Changer preset, the one socket type --, None for nothing."""
    if raw is None:
        return None
    kind = raw.get("preset_kind") if isinstance(raw, dict) else None
    if kind not in (MIXER_KIND, VC_KIND):
        raise ValueError(f"{node_name}: preset is not a valid preset: preset_kind is {kind!r}, expected {MIXER_KIND!r} or {VC_KIND!r}.")
    return kind


def _base_state(state: str) -> dict:
    try:
        return parse_preset(json.loads(state), MIXER_KIND)
    except (json.JSONDecodeError, PresetError) as e:
        raise ValueError(f"{_NODE_NAME}: the node's own state is not a valid Mixer preset ({e}). Load a preset in its settings to replace it.") from None


def incoming_strips(preset=None, track_presets=(None,) * TRACKS, master_preset=None) -> dict:
    """{strip name: the strip its connected preset brings} -- its own track / master preset, else the connected Mixer preset's."""
    out = {}
    for i, own in enumerate(track_presets):
        strip = own if own is not None else None if preset is None else preset["tracks"][i]
        if strip is not None:
            out[f"track_{i + 1}"] = {k: copy.deepcopy(strip[k]) for k in (*TRACK_FIELDS, *PACE_FIELDS, LOOP_FIELD) if k in strip}
    strip = master_preset if master_preset is not None else None if preset is None else preset["master"]
    if strip is not None:
        out["master"] = {k: copy.deepcopy(strip[k]) for k in (*MASTER_FIELDS, *PACE_FIELDS, DURATION_FIELD) if k in strip}
    return out


def effective_state(base: dict, preset=None, track_presets=(None,) * TRACKS, master_preset=None, applied: dict | None = None) -> dict:
    """The node's base state; each strip a connected preset reaches (incoming_strips) and did not initialize yet (`applied`,
    parse_preset_applied: that very strip, FX included) takes that preset's settings and FX -- none: an empty chain -- for this run (_strip_fx
    runs them; the browser then writes them into the strip's FX Loader: adoptRun). An initialized strip keeps its own settings, edited since,
    and its Loader's chain: a preset initializes, it never locks."""
    out = copy.deepcopy(base)
    for name, strip in incoming_strips(preset, track_presets, master_preset).items():
        if (applied or {}).get(name) == strip:
            continue
        i = None if name == "master" else int(name[len("track_"):]) - 1
        settings = copy.deepcopy(strip)
        settings["effects"].setdefault("fx_chain", {"schema_version": FX_SCHEMA_VERSION, "effects": []})
        if i is None:
            out["master"] = settings
        else:
            out["tracks"][i] = settings
    return out


def strip_preset(strip: dict, kind: str) -> dict:
    return {"schema_version": SCHEMA_VERSION, "preset_kind": kind, **copy.deepcopy(strip)}


# --- mix ---------------------------------------------------------------------------------------------------------------------------------

# The master bus is stereo: a mono track enters it at equal power (left = right = mono / sqrt(2)), a stereo track as it is. Other channel
# counts are refused (nothing is converted silently). web/nexustools_mixer_state.js previews with the same constants and the same order.
EQUAL_POWER = 1 / math.sqrt(2)


def level_gain(level_db: float) -> float:
    """dB -> linear gain: 10 ** (dB / 20). -60 dB is an attenuation, not a mute; +12 dB may go above full scale (no limit)."""
    return 10 ** (level_db / 20)


def apply_level(audio: dict, level_db: float) -> dict:
    """The track (or master) at its Level; 0 dB is the very same AUDIO."""
    if level_db == 0:
        return audio
    return {"waveform": audio["waveform"] * level_gain(level_db), "sample_rate": audio["sample_rate"]}


# Pan: Web Audio's StereoPannerNode law (web/nexustools_mixer.js plays through one), reproduced here. A STEREO track is panned in its own
# output: pan <= 0: left = L + R * cos((pan + 1) * pi / 2), right = R * sin((pan + 1) * pi / 2); pan > 0: left = L * cos(pan * pi / 2),
# right = R + L * sin(pan * pi / 2) -- 0 is the very same AUDIO. A MONO track keeps its one channel (track_N is not panned): it is placed
# at its entry into the stereo bus, left = mono * cos((pan + 1) * pi / 4), right = mono * sin((pan + 1) * pi / 4) -- 0 is EQUAL_POWER.
def pan_gains(pan: float, mono: bool) -> tuple[float, float]:
    if mono and pan == 0:
        return EQUAL_POWER, EQUAL_POWER
    x = (pan + 1) / 2 if mono else (pan + 1 if pan <= 0 else pan)
    return math.cos(x * math.pi / 2), math.sin(x * math.pi / 2)


def apply_pan(audio: dict, pan: float) -> dict:
    """A stereo track at its Pan (a mono one as it is: its Pan is applied at the bus, mix)."""
    w = audio["waveform"]
    if pan == 0 or w.shape[1] == 1:
        return audio
    gl, gr = pan_gains(pan, False)
    left, right = w[:, 0], w[:, 1]
    out = torch.stack([left + right * gl, right * gr] if pan <= 0 else [left * gl, right + left * gr], dim=1)
    return {"waveform": out, "sample_rate": audio["sample_rate"]}


# The Web Audio "peaking" BiquadFilterNode coefficients (the Audio EQ Cookbook as the Web Audio spec writes it): what the live filters
# compute, so the run and the live playback filter alike at the same sample rate.
def biquad_coefficients(freq: float, gain_db: float, rate: int) -> tuple[list[float], list[float]]:
    """([b0, b1, b2], [a0, a1, a2]) of an EQ band (peaking, Q EQ_Q)."""
    a = 10 ** (gain_db / 40)
    w0 = 2 * math.pi * freq / rate
    alpha = math.sin(w0) / (2 * EQ_Q)
    cos = math.cos(w0)
    return [1 + alpha * a, -2 * cos, 1 - alpha * a], [1 + alpha / a, -2 * cos, 1 - alpha / a]


def apply_eq(audio: dict, eq, owner: str = "the Master") -> dict:
    """`audio` through its graphic EQ (`owner`: whose, for the message): its Preamp, then its non-zero bands low to high, each channel on its
    own, from silence (the live filters' start); off, absent or neutral (Preamp and every band at 0 dB): the very same AUDIO. In float64 like
    the browser's filters, never clamped (the Mixer never limits)."""
    on = bool(eq) and eq["enabled"]
    bands = [(label, freq, gain) for (label, freq), gain in zip(EQ_BANDS, eq["bands_db"]) if gain != 0] if on else []
    preamp = eq["preamp_db"] if on else 0.0
    if not bands and preamp == 0:
        return audio
    rate = audio["sample_rate"]
    for label, freq, _gain in bands:
        if freq >= EQ_MAX_FRACTION * rate:
            raise ValueError(f"{_NODE_NAME}: {owner} EQ's {label} band ({freq:g} Hz) needs a sample rate above {freq / EQ_MAX_FRACTION:,.0f} Hz; "
                             f"this audio is {rate} Hz. Set {label} to 0.0 dB or turn that EQ off.")
    w = audio["waveform"]
    out = w.double()
    if preamp:
        out = out * level_gain(preamp)
    for _label, freq, gain in bands:
        b, a = biquad_coefficients(freq, gain, rate)
        out = torchaudio.functional.lfilter(out, torch.tensor(a, dtype=out.dtype, device=out.device), torch.tensor(b, dtype=out.dtype, device=out.device), clamp=False)
    return {"waveform": out.to(w.dtype), "sample_rate": rate}


def track_active(audio: dict, regions: list, pieces: list) -> list[tuple[int, int]]:
    """A track's active samples on its own timeline: active_samples carried through `pieces`."""
    return carried(active_samples(audio, regions), pieces)


def carried(spans: list, pieces: list) -> list[tuple[int, int]]:
    """Intervals of a timeline on the timeline its `pieces` make end to end (what falls outside them left out); those meeting at a join are
    one (MERGE: the audio goes on there, its added noise too -- as live, web/nexustools_mixer.js gateOn)."""
    out, at = [], 0
    for a, b in pieces:
        out += [(at + max(x, a) - a, at + min(y, b) - a) for x, y in spans if min(y, b) > max(x, a)]
        at += b - a
    return union(out)


def union(intervals) -> list[tuple[int, int]]:
    """Intervals in time order, the overlapping or touching ones joined: [(0, 5), (3, 8), (8, 9), (10, 12)] -> [(0, 9), (10, 12)]."""
    out = []
    for a, b in sorted(intervals):
        if out and a <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], b))
        else:
            out.append((a, b))
    return out


def timeline(active, length: int, mode: str) -> list[tuple[int, int]]:
    """The bus samples the master keeps, end to end: "full" [(0, length)]; "trim" [(first, last)] of the active intervals (internal silence
    kept); "merge" their union (the gaps between them removed). `active`: every enabled track's track_active (bus time).
    web/nexustools_mixer_state.js masterSpan."""
    if mode == "full":
        return [(0, length)]
    spans = union(active)
    if not spans:
        raise ValueError(f"{_NODE_NAME}: {mode.upper()} has nothing to keep: every enabled track's regions are empty.")
    return [(spans[0][0], spans[-1][1])] if mode == "trim" else spans


def master_heard(connected: list, strips: list) -> list[bool]:
    """Which tracks the master hears (Mute / Solo): connected, enabled and not muted -- and soloed while any connected enabled track is
    (muted or not: a muted Solo keeps the others out). web/nexustools_mixer_state.js masterHeard."""
    solo = any(c and s["enabled"] and s["solo"] for c, s in zip(connected, strips))
    return [c and s["enabled"] and not s["mute"] and (s["solo"] or not solo) for c, s in zip(connected, strips)]


def merged_share(track: dict, keep: list, eq=None, pan: float = 0.0, owner: str = "", fx=None, post=None, active=None) -> dict:
    """A track's share of a MERGE master: `track` before its EQ and Pan (Level, regions, track timeline) on the merged master timeline -- the
    kept bus pieces `keep` end to end, up to its own end --, then its EQ there, then a stereo track's Pan. The live playback's order: its
    filters run on what the master keeps, never through a gap the MERGE removes. (track_N is not this: its EQ runs on its own timeline.)
    `post`: its Post-FX envelope gain at each sample of its own timeline (after its FX), cut the same way.
    `active`: its active samples on its own timeline (track_active: where its FX add their noise), carried the same way."""
    w = track["waveform"]
    n = w.shape[-1]
    pieces = [(a, min(b, n)) for a, b in keep if a < n]
    w = torch.cat([w[..., a:b] for a, b in pieces] or [w[..., :0]], dim=-1)
    if post is not None:
        post = np.concatenate([post[a:min(b, n)] for a, b in keep if a < n] or [post[:0]])
    fx_on = None if active is None else carried(active, pieces)
    return apply_pan(apply_gains(apply_fx_chain(apply_eq({"waveform": w, "sample_rate": track["sample_rate"]}, eq, owner), fx, active=fx_on), post), pan)


def to_mixer_rate(audio: dict, rate: int) -> dict:
    """`audio` at the Mixer Sample Rate `rate`: the very same AUDIO when it already is (no 1:1 pass), else resampled (RESAMPLER) to
    round(samples x rate / its rate) samples, half up -- the same duration within half a sample, the same pitch."""
    source = audio["sample_rate"]
    if source == rate:
        return audio
    n = audio["waveform"].shape[-1]
    length = (2 * n * rate + source) // (2 * source)
    return {"waveform": torchaudio.functional.resample(audio["waveform"], source, rate, **RESAMPLER)[..., :length], "sample_rate": rate}


def mixer_rate(value) -> int:
    """The `sample_rate` a prompt gives, checked: one of MIXER_SAMPLE_RATES, else a ValueError -- never another rate."""
    if isinstance(value, bool) or value not in MIXER_SAMPLE_RATES:
        raise ValueError(f"{_NODE_NAME}: Mixer Sample Rate must be one of {', '.join(map(str, MIXER_SAMPLE_RATES))} Hz, got {value!r}.")
    return int(value)


def fade_end(waveform: torch.Tensor, rate: int) -> torch.Tensor:
    """`waveform` with apply_fx_chain's 10 ms fade at its end (a new tensor): where the Master Duration cuts a longer track (web scheduleTailEnd)."""
    w = waveform.clone()
    f = min(w.shape[-1], round(TAIL_FADE_S * rate))
    if f:
        w[..., -f:] *= 0.5 + 0.5 * torch.cos(torch.linspace(0, math.pi, f, dtype=w.dtype, device=w.device))
    return w


def mix(tracks: list, master_level_db: float = 0.0, active=None, timeline_mode: str = "full", heard=None, pans=None, eq=None, merge_sources=None, fx=None,
        regions=None, master_pace=None, envelope=None, duration=None) -> dict:
    """The master of the tracks in the bus -- already effective (Level, regions, track timeline, a stereo one's Pan; None: not connected or
    disabled): each HEARD one (`heard`, master_heard; None: all of them) into the stereo bus (a mono one at its `pans` gains, pan_gains; None:
    center, equal power), shorter ones padded with silence, summed sample
    for sample, then the master timeline: with the master's own `regions`, a track's region engine on the bus (audio_regions: region_pieces,
    silent outside them with apply_regions -- FULL the longest track in the bus, TRIM first to last, MERGE end to end); without one, FULL the
    longest track in the bus (heard or not), TRIM / MERGE from the heard tracks' `active` (each track's active samples on its effective
    timeline, None: all of it; no heard track: FULL, silent) -- then the master's Speed / Pitch (`master_pace`: its strip, pace) -- then the master EQ (`eq`, apply_eq) and the master Level.
    The master's `envelope` is on its bus seconds: Pre-FX on the bus before its timeline cut (MERGE: on the merged timeline, each sample at
    its bus time), Post-FX after its FX, each sample at the bus time it plays (through its Speed). `duration` (samples; None: the longest
    track): the Master Duration -- the bus is that long, a longer track cut there (its last 10 ms faded, fade_end), the active samples clipped to it. Never
    normalized, limited or clipped. MERGE sums each track's merged_share instead (`merge_sources`: per track, its merged_share arguments but
    `keep`; None: the tracks as they are) -- the bus cut's very samples, but for a track's EQ, which then runs on the merged timeline.
    web/nexustools_mixer_state.js masterSpan / previewMix."""
    on = [(i, t) for i, t in enumerate(tracks) if t is not None]
    if not on:
        raise ValueError(f"{_NODE_NAME}: connect and enable at least one track.")
    for i, t in on:
        channels = t["waveform"].shape[1]
        if channels not in (1, 2):
            raise ValueError(f"{_NODE_NAME}: track_{i + 1} has {channels} channels. The Mixer takes mono or stereo tracks.")
    first, ref = on[0]
    rate, batch = ref["sample_rate"], ref["waveform"].shape[0]
    for i, t in on[1:]:
        if t["waveform"].shape[0] != batch:
            raise ValueError(f"{_NODE_NAME}: track_{i + 1} has {t['waveform'].shape[0]} clip(s) but track_{first + 1} has {batch}. "
                             "Give every track the same number of clips.")
    length = max(t["waveform"].shape[-1] for _, t in on) if duration is None else duration
    cuts = set() if duration is None else {i for i, t in on if t["waveform"].shape[-1] > length}
    if duration is not None and active:
        active = [None if a is None else [(x, min(y, length)) for x, y in a if x < length] for a in active]
    dtype = functools.reduce(torch.promote_types, [t["waveform"].dtype for _, t in on])
    heard = [i for i, _ in on if heard is None or heard[i]]
    # where the master's FX add their noise: its own regions on the bus, else what its heard tracks play (their active samples)
    spans = active_spans(regions, rate, length) if regions else union(span for i in heard for span in (active[i] if active else [(0, tracks[i]["waveform"].shape[-1])]))
    keep = None
    if regions:  # the master's own regions: a track's region engine (audio_regions) on the bus
        keep = region_pieces(regions, rate, length, timeline_mode, f"{_NODE_NAME}: the Master")
    elif timeline_mode != "full" and heard:
        keep = timeline([span for i in heard for span in (active[i] if active else [(0, tracks[i]["waveform"].shape[-1])])], length, timeline_mode)
    merge = timeline_mode == "merge" and keep is not None
    if merge:  # each track already on the merged timeline (its share, from 0), summed there
        tracks = [merged_share(keep=keep, **(merge_sources[i] if merge_sources else {"track": t})) if i in heard else t for i, t in enumerate(tracks)]
        end, length = length, sum(b - a for a, b in keep)
        # a share cut at the Master Duration: faded there, unless its ringing FX already faded the cut (apply_fx_chain)
        for i in cuts & set(heard):
            if keep[-1][1] == end and tracks[i]["waveform"].shape[-1] == length and not chain_rings((merge_sources[i] or {}).get("fx") if merge_sources else None, rate):
                tracks[i] = {"waveform": fade_end(tracks[i]["waveform"], rate), "sample_rate": rate}
    master = torch.zeros((batch, 2, length), dtype=dtype, device=ref["waveform"].device)
    for i, t in enumerate(tracks):
        if i in heard:
            w = t["waveform"][..., :length]
            if i in cuts and not merge:
                w = fade_end(w, rate)
            if w.shape[1] == 1:
                gl, gr = pan_gains(pans[i] if pans else 0.0, True)
                master[:, 0, :w.shape[-1]] += w[:, 0] * gl
                master[:, 1, :w.shape[-1]] += w[:, 0] * gr
            else:
                master[..., :w.shape[-1]] += w
    bus_times = piece_times(keep, rate) if keep is not None else None  # the bus second of each sample of the master's timeline
    pre, post = envelope_at(envelope, "pre"), envelope_at(envelope, "post")
    master = apply_envelope({"waveform": master, "sample_rate": rate}, pre, bus_times if merge else None)["waveform"]
    if keep is not None and not merge:  # a track's FULL / TRIM: silent outside its regions, then its pieces
        master = cut(apply_regions({"waveform": master, "sample_rate": rate}, regions or [])["waveform"], keep)
    n = master.shape[-1]
    master = pace({"waveform": master, "sample_rate": rate}, master_pace or {})
    m = master["waveform"].shape[-1]
    fx_on = [(a * m // n, b * m // n) for a, b in carried(spans, keep or [(0, length)])] if n else []  # (on its timeline, through its Speed)
    master = apply_fx_chain(apply_eq(master, eq), fx, extend=True, active=fx_on)  # fx: the master_fx chain
    if post is not None:  # each output sample at the bus time its Speed plays there (an effect's tail: the last one held)
        played = np.minimum((np.arange(master["waveform"].shape[-1]) * (master_pace or {}).get("speed", 1.0)).astype(np.int64), max(0, n - 1))
        master = apply_envelope(master, post, (bus_times if bus_times is not None else np.arange(n, dtype=np.float64) / rate)[played])
    return apply_level(master, master_level_db)


# --- node --------------------------------------------------------------------------------------------------------------------------------

def _record_path(master_filename: str) -> str:
    return os.path.join(folder_paths.get_temp_directory(), f".{master_filename}.nexustools_mixer_continue.pt")


def _retain_refusal(tracks: list, owner: str | None) -> str | None:
    """Why a Pass run keeps no copy for a Continue after it (None: it keeps one) -- told to the user."""
    if owner is None:
        return "a Mixer inside a subgraph keeps no copy for Continue"
    need = sum(t["waveform"].numel() * t["waveform"].element_size() for t in tracks if t is not None)
    if need > RETAIN_MAX_BYTES:
        return f"its tracks need {need / 2 ** 20:.0f} MB, over the {RETAIN_MAX_BYTES >> 20} MB a Pass run keeps. Set Pause before the run to edit after it"
    if shutil.disk_usage(folder_paths.get_temp_directory()).free < need + RETAIN_FREE_MARGIN:
        return f"not enough free space in ComfyUI's temp folder for its {need / 2 ** 20:.0f} MB copy"
    return None


def _queued_copies() -> set[str]:
    """The master previews a Mixer Continue running or waiting in the server queue names: their copies are never deleted."""
    return {i.get("master_filename") for i in queued_inputs(CONTINUE_NODE_ID)}


def _keep(owner: str | None, master_filename: str | None):
    keep_newest(_kept, owner, master_filename, lambda name: delete_file(_record_path(name)), _queued_copies())


def forget(owner: str):
    """A deleted Mixer's copies (results_api.py)."""
    forget_owner(_kept, owner, lambda name: delete_file(_record_path(name)), _queued_copies())


def _continue_loaders(raw: str, recorded: dict) -> dict:
    """The FX Loaders' chains a Continue runs (web/nexustools_mixer.js, at Continue time): {"tracks": [x TRACKS], "master"} of chain | None (no
    Loader) | "recorded" (a chain the browser cannot read: the run's)."""
    try:
        value = json.loads(raw)
    except json.JSONDecodeError:
        value = None
    if not isinstance(value, dict) or set(value) != {"tracks", "master"} or not isinstance(value["tracks"], list) or len(value["tracks"]) != TRACKS:
        raise ValueError(f"{_NODE_NAME}: a Continue's FX must be {{\"tracks\": [{TRACKS} chains], \"master\": chain}}, got {raw!r}.")
    def one(chain, run):
        return run if chain == "recorded" else None if chain is None else parse_fx_chain(json.dumps(chain))
    return {"tracks": [one(c, r) for c, r in zip(value["tracks"], recorded["tracks"])], "master": one(value["master"], recorded["master"])}


def _meta(audio: dict) -> dict:
    waveform, rate = audio["waveform"], audio["sample_rate"]
    return {"duration": waveform.shape[-1] / rate, "sample_rate": rate, "channels": int(waveform.shape[1]), "batch": int(waveform.shape[0])}


def _preview(audio: dict) -> dict:
    return {"filename": write_temp_preview(audio["waveform"], audio["sample_rate"]), "subfolder": "", "type": "temp", **_meta(audio)}


STRIP_NAMES = [f"track_{i}" for i in range(1, TRACKS + 1)] + ["master"]


def parse_preset_applied(raw: str) -> dict:
    """The strips a connected preset initialized (web/nexustools_mixer.js): {strip name: the preset strip, FX included, it was set from}."""
    try:
        value = json.loads(raw)
    except json.JSONDecodeError:
        value = None
    if not isinstance(value, dict) or not all(n in STRIP_NAMES and isinstance(s, dict) for n, s in value.items()):
        raise ValueError(f"{_NODE_NAME}: preset_applied must be a JSON object {{strip name (track_1 .. track_{TRACKS}, master): strip}}, got {raw!r}.")
    return value


def _preset_ui(presets: dict, applied: dict) -> dict:
    """What the frontend adopts after a run: `applied`, every strip a connected preset brought; `fresh`, the ones that replaced their strip
    (not the preset it was initialized with): their settings become the node's own, their FX its Loader's."""
    incoming = incoming_strips(presets["preset"], presets["tracks"], presets["master"])
    return {"applied": incoming, "fresh": [n for n, s in incoming.items() if applied.get(n) != s]}


def _strip_fx(effective: dict, loaders: dict) -> dict:
    """The FX chain each strip runs (`loaders`: {"tracks": [chain | None x TRACKS], "master": chain | None}): its FX Loader's chain -- the
    working one --; a strip a preset initializes in this run (its FX in the strip: effective_state): that preset's chain, the Loader's
    coming next (an effect this machine lacks: the Loader's); a strip's own FX with no Loader: none (resolve_fx says why)."""
    def run(strip, loader):
        fx = strip["effects"].get("fx_chain")
        if fx is None or loader is None:
            return resolve_fx(fx, loader)[0]
        chain, problem = resolve_fx(fx, fx)
        return loader if problem else chain
    chains = [run(s, c) for s, c in zip([*effective["tracks"], effective["master"]], [*loaders["tracks"], loaders["master"]])]
    return {"tracks": chains[:TRACKS], "master": chains[TRACKS]}


def _outputs(tracks: list, master: dict, effective: dict, ui: dict, fx) -> io.NodeOutput:
    """`tracks`: effective (the track_N outputs); `fx`: the chains the strips ran (_strip_fx; None: none). The preset outputs hold each
    strip's FX as saving a preset keeps them (captured_chain; an overridden strip: what it ran)."""
    presets = copy.deepcopy(effective)
    fx = fx or {"tracks": [None] * TRACKS, "master": None}
    for strip, name, ran in zip([*presets["tracks"], presets["master"]], STRIP_NAMES, [*fx["tracks"], fx["master"]]):
        chain = captured_chain(strip["effects"].get("fx_chain"), ran)
        strip["effects"].pop("fx_chain", None)
        if chain:
            strip["effects"]["fx_chain"] = copy.deepcopy(chain)
    # an unconnected track's output: silence on the master's timeline (its length, rate, clips and channels), so what reads it still runs
    silence = {"waveform": torch.zeros_like(master["waveform"]), "sample_rate": master["sample_rate"]}
    per_track = []
    for i, t in enumerate(tracks):
        per_track += [t if t is not None else silence, strip_preset(presets["tracks"][i], TRACK_KIND)]
    vu = [meter_source(f"track_{i}") for i in range(1, TRACKS + 1)] + [meter_source("master")]
    return io.NodeOutput(presets, master, strip_preset(presets["master"], MASTER_KIND), *per_track, *vu, ui={UI_KEY: [ui]})


def _output_schema():
    outputs = [
        MixerPreset.Output("preset", display_name="preset", tooltip="The Mixer's resulting settings (every track and the master)."),
        io.Audio.Output("master", display_name="master", tooltip="The stereo master: the effective tracks (Level, regions, track timeline, track EQ, Pan) summed, on the master FULL / TRIM / MERGE timeline, then the master EQ and the master Level. Not normalized, not limited."),
        MasterPreset.Output("master_preset", display_name="master_preset", tooltip="The master's resulting settings."),
    ]
    for i in range(1, TRACKS + 1):
        outputs += [io.Audio.Output(f"track_{i}", display_name=f"track_{i}", tooltip=f"Track {i} at its Level, silent outside its regions, on its own FULL / TRIM / MERGE timeline, at its Speed / Pitch, through its EQ (its own channels). Not connected: silence as long as the master."),
                    TrackPreset.Output(f"track_{i}_preset", display_name=f"track_{i}_preset", tooltip=f"Track {i}'s resulting settings.")]
    # the meter sources after every older output (an older workflow's links keep their slots). An output's display name is its name in the
    # frontend: these keep their own (track_N_vu, master_vu) and web/nexustools_mixer.js labels them "VU" on their strip.
    outputs += [MeterSource.Output(f"track_{i}_vu", display_name=f"track_{i}_vu", tooltip=f"Track {i}'s meter: for a meter node (what the strip's own meter shows).") for i in range(1, TRACKS + 1)]
    outputs.append(MeterSource.Output("master_vu", display_name="master_vu", tooltip="The master's meter: for a meter node (what the master's own meter shows)."))
    return outputs


def pace(audio: dict, strip: dict) -> dict:
    """`audio` at a strip's Speed / Pitch (the Voice Changer's apply_speed / apply_pitch): a track's whole source, before its regions; the
    master after its timeline. Neutral: the very same AUDIO. (Live, web/nexustools_mixer.js plays it with the time-pitch processor.)"""
    from .voice_changer_sections import apply_pitch, apply_speed  # an import cycle: voice_changer_sections.py builds on this module
    return apply_pitch(apply_speed(audio, strip.get("speed", 1.0)), strip.get("pitch_semitones", 0.0))


def paced_regions(strip: dict) -> list:
    """A track's regions (kept in its source seconds) on its paced source: each time / its Speed -- the browser divides the very same way
    (web/nexustools_mixer.js pacedRegions); neutral: the very same list."""
    speed = strip.get("speed", 1.0)
    return strip["regions"] if speed == 1 else [{"start": r["start"] / speed, "end": r["end"] / speed} for r in strip["regions"]]


def envelope_gains(env: dict, times: np.ndarray) -> np.ndarray:
    """`env`'s gain at each of `times` (float32, a chunk at a time)."""
    return chunked_gains(len(times), lambda a, b: gains(env, times[a:b]))


def chain_rings(chain, rate: int) -> bool:
    """Does a chain ring on past its audio (an enabled effect with a tail: apply_fx_chain fades where it cuts one; web chainRings)?"""
    return any(cinematic_fx.tail_seconds(fx["id"], fx["params"], rate) for fx in (chain or {}).get("effects", []) if fx["enabled"])


def extend_tail(chain, rate: int) -> int:
    """A chain's FX Extend tail in samples: its effects' tails (apply_fx_chain's) when one of them has Extend on, else 0 (web extendTail)."""
    on = [fx for fx in (chain or {}).get("effects", []) if fx["enabled"]]
    if not any(fx["params"].get("extend", 0) >= 0.5 for fx in on):
        return 0
    return math.ceil(sum(cinematic_fx.tail_seconds(fx["id"], fx["params"], rate) for fx in on) * rate)


def loop_of(strip: dict) -> dict:
    return {**DEFAULT_LOOP, **strip.get(LOOP_FIELD, {})}


def _to_samples(seconds: float, rate: int) -> int:
    return math.floor(seconds * rate + 0.5)


def loop_plan(first: int, last: int, rate: int, target: int, loop: dict) -> dict:
    """Where a Loop to Master track's region repeats, in samples of its paced source and of the Master reference timeline (web
    nexustools_mixer_state.js loopPlan, the same integers): its region [first, last) is `length` long; a repetition starts every `period` =
    length - fade (its last `fade` samples blend into the next repetition's first ones; fade = the Crossfade, at most half the region);
    `start` = Start Offset (silence before it, at most the `end`), `phase` = Phase Offset modulo the period (where the first repetition starts
    in the region); `end` = the Master reference duration."""
    length = last - first
    fade = min(_to_samples(loop["crossfade_ms"] / 1000, rate), length // 2)
    period = length - fade
    return {"first": first, "length": length, "fade": fade, "period": period, "start": min(_to_samples(loop["start_offset"], rate), target),
            "phase": _to_samples(loop["phase_offset"], rate) % period, "end": target}


def loop_fades(fade: int) -> tuple[np.ndarray, np.ndarray]:
    """The crossfade at a loop boundary: equal power, (fade in, fade out) = (sin, cos) of (k + 0.5) / fade x pi / 2 (sin^2 + cos^2 = 1)."""
    x = (np.arange(fade, dtype=np.float64) + 0.5) / fade * (math.pi / 2)
    return np.sin(x), np.cos(x)


def loop_audio(waveform: torch.Tensor, plan: dict) -> torch.Tensor:
    """The region `waveform` ([..., length]) repeated over [0, end): silence up to `start`, then the region from `phase` to `period`, then one
    period after another -- each period's first `fade` samples are its region's start faded in over the previous repetition's last `fade`
    (loop_fades) -- the last one cut at `end`. Made in place: one output tensor, the period written into it, never a list of repetitions."""
    period, fade, phase, start, end = plan["period"], plan["fade"], plan["phase"], plan["start"], plan["end"]
    one = waveform[..., :period].clone()
    if fade:
        fin, fout = (torch.from_numpy(f).to(waveform) for f in loop_fades(fade))
        one[..., :fade] = waveform[..., :fade] * fin + waveform[..., period:period + fade] * fout
    out = waveform.new_zeros((*waveform.shape[:-1], end))
    head = max(0, min(period - phase, end - start))
    out[..., start:start + head] = waveform[..., phase:phase + head]
    at = start + head
    full = (end - at) // period
    if full:
        out[..., at:at + full * period].unflatten(-1, (full, period)).copy_(one.unsqueeze(-2))
        at += full * period
    out[..., at:end] = one[..., :end - at]
    return out


def loop_gains(env: dict, plan: dict, rate: int, speed: float) -> np.ndarray:
    """A Loop to Master track's Post-FX envelope gain at each sample of its [0, end) timeline: the envelope at the source second (its region's
    sample x its Speed) each sample repeats; where two repetitions blend, the two positions' gains weighted as their samples are (fade in^2,
    fade out^2: they add up to 1, so the gain never jumps at a boundary); before `start`, the first one's (silence anyway)."""
    first, period, fade, phase, start, end = (plan[k] for k in ("first", "period", "fade", "phase", "start", "end"))
    fin, fout = loop_fades(fade)

    def chunk(a, b):  # samples a..b of the timeline
        k = np.arange(max(a, start), max(b, start), dtype=np.int64) - start + phase
        j, p = np.divmod(k, period)
        g = gains(env, (first + p) / rate * speed)
        blend = (p < fade) & (j > 0)
        if blend.any():
            q = p[blend]
            g[blend] = fin[q] ** 2 * g[blend] + fout[q] ** 2 * gains(env, (first + period + q) / rate * speed)
        return np.concatenate([np.full(min(b, start) - a if a < start else 0, gains(env, np.array([(first + phase) / rate * speed]))[0]), g])
    return chunked_gains(end, chunk)


def _effective(tracks: list, effective: dict, fx: dict | None = None) -> tuple[list, dict]:
    """The effective tracks and the master: Track Speed -> Track Pitch (pace: its whole source; its regions follow, paced_regions) -> Track
    Level -> Track regions -> Track timeline (FULL / TRIM / MERGE) -> Track EQ -> Track Pan (a
    stereo track) -> Track enabled (a disabled track is silence of that shape) = track_N -> Mute / Solo (master_heard) -> stereo bus (a mono
    track at its Pan) -> padding -> sum -> Master FULL / TRIM / MERGE -> Master Speed / Pitch -> Master EQ -> Master Level. The EQ runs on the track's own timeline
    (its filters ring on through a FULL / TRIM gap, run across a MERGE joint), before the Pan -- the same filter on each channel, so the Pan
    sounds the same before or after it; a disabled track's EQ is not run (its output is silence anyway). A Master MERGE takes each track's
    share through its EQ on the merged timeline instead (mix, merged_share: what the live playback hears); track_N is the same either way.
    `fx` (POC): {"tracks": [chain | None x TRACKS], "master": chain | None} -- each track's chain after its EQ, before its Pan; the master's
    after the Master EQ, before the Master Level."""
    fx = fx or {"tracks": [None] * TRACKS, "master": None}
    envelopes = [s["effects"].get("envelope") for s in effective["tracks"]]
    # a track's envelope is on its source seconds: Pre-FX on the source itself, before its Speed / Pitch
    tracks = [None if t is None else pace(apply_envelope(t, envelope_at(e, "pre")), s) for t, s, e in zip(tracks, effective["tracks"], envelopes)]
    strips = [{**s, "regions": paced_regions(s)} for s in effective["tracks"]]
    pieces = [None if t is None else track_pieces(t, s["regions"], s["timeline_mode"], f"{_NODE_NAME}: track_{i + 1}") for i, (t, s) in enumerate(zip(tracks, strips))]
    # each track before its EQ and Pan: Level -> regions -> its own timeline
    timelined = [None if t is None else {"waveform": cut(apply_regions(apply_level(t, s["level_db"]), s["regions"])["waveform"], p), "sample_rate": t["sample_rate"]}
                 for t, s, p in zip(tracks, strips, pieces)]
    eqs = [s["effects"].get("eq") if s["enabled"] else None for s in strips]
    # Post-FX: after its FX, before its Pan, each sample at its source second (its timeline's pieces x its Speed): its gain there
    posts = [envelope_at(e, "post") for e in envelopes]
    post_gains = [None if p is None or e is None else envelope_gains(e, piece_times(p, t["sample_rate"], s.get("speed", 1.0))) for t, s, p, e in zip(tracks, strips, pieces, posts)]
    active = [None if t is None else track_active(t, s["regions"], p) for t, s, p in zip(tracks, strips, pieces)]  # (where its FX add their noise)

    def run(i, extend):
        processed = apply_fx_chain(apply_eq(timelined[i], eqs[i], f"Track {i + 1}"), fx["tracks"][i], extend=extend, active=active[i])
        return apply_pan(apply_gains(processed, post_gains[i]), strips[i]["pan"])

    loops = [t is not None and loop_of(s)["enabled"] for t, s in zip(tracks, strips)]
    # (a reference: its timeline and its FX Extend tail at its full length -- extend_tail, the browser's the same --, not the tail its effects
    # happened to leave above -96 dBFS: a deterministic length, the same in the live playback)
    def reach(i):
        return timelined[i]["waveform"].shape[-1] + extend_tail(fx["tracks"][i], timelined[i]["sample_rate"])

    ref = effective["master"].get(DURATION_FIELD)
    ref = None if ref is None or tracks[ref - 1] is None else ref - 1  # Master Duration: its track, not connected: Auto (Longest)
    if ref is not None and loops[ref]:
        raise ValueError(f"{_NODE_NAME}: track_{ref + 1}: {DURATION_LOOP_ERROR}")
    duration = None if ref is None else reach(ref)
    out = [None if t is None or looped else run(i, True) for i, (t, looped) in enumerate(zip(timelined, loops))]
    if any(loops):
        # Loop to Master: its region after its Speed / Pitch, repeated over the Master reference duration -- the Master Duration track's, else
        # the longest enabled track that does not loop, as it enters the bus (FX tails included; Mute / Solo never move it) -- then its EQ, FX
        # (one continuous chain, never reset at a boundary; no Extend: a tail past the end is faded there), Post-FX envelope and Pan
        for i in (i for i, looped in enumerate(loops) if looped):
            if strips[i]["timeline_mode"] != "trim" or len(strips[i]["regions"]) != 1:
                raise ValueError(f"{_NODE_NAME}: track_{i + 1}: {LOOP_REGION_ERROR}")
        reference = [reach(i) for i, (t, s, looped) in enumerate(zip(timelined, strips, loops)) if t is not None and s["enabled"] and not looped]
        if duration is None and not reference:
            raise ValueError(f"{_NODE_NAME}: {LOOP_REFERENCE_ERROR}")
        target = max(reference) if duration is None else duration
        for i in (i for i, looped in enumerate(loops) if looped):
            rate = timelined[i]["sample_rate"]
            plan = loop_plan(*pieces[i][0], rate, target, loop_of(strips[i]))
            timelined[i] = {"waveform": loop_audio(timelined[i]["waveform"], plan), "sample_rate": rate}
            if posts[i] is not None:
                post_gains[i] = loop_gains(posts[i], plan, rate, strips[i].get("speed", 1.0))
            active[i] = [(plan["start"], target)] if target > plan["start"] else []
            out[i] = run(i, False)
    out = [t if t is None or s["enabled"] else {"waveform": torch.zeros_like(t["waveform"]), "sample_rate": t["sample_rate"]} for t, s in zip(out, strips)]
    if any(t is not None for t in tracks) and not any(t is not None and s["enabled"] for t, s in zip(tracks, strips)):
        raise ValueError(f"{_NODE_NAME}: every connected track is disabled. Enable at least one track.")
    bus = [t if s["enabled"] else None for t, s in zip(out, strips)]
    master = effective["master"]
    heard = master_heard([t is not None for t in tracks], strips)
    merge_sources = [None if t is None else {"track": t, "eq": eq, "pan": s["pan"], "owner": f"Track {i + 1}", "fx": c, "post": g, "active": a}
                     for i, (t, eq, s, c, g, a) in enumerate(zip(timelined, eqs, strips, fx["tracks"], post_gains, active))]
    return out, mix(bus, master["level_db"], active, master["timeline_mode"], heard, [s["pan"] for s in strips], master["effects"].get("eq"), merge_sources, fx["master"],
                    master["regions"], master, master["effects"].get("envelope"), duration)


def _run(tracks: list, state: str, presets: dict, gate: str | None, loaders: dict, applied: dict | None = None, owner: str | None = None) -> io.NodeOutput:
    """`tracks`: as received. The strips' previews are those (the frontend plays them at the Level shown); the master's is the real mix.
    `loaders`: the FX Loaders' chains received; the strips run _strip_fx's. The record a Continue runs from is written in Pause, and in Pass
    when it can be kept (_retain_refusal); `owner` ("<workflow id>|<node id>", None for a Mixer in a subgraph or a direct call) keeps one."""
    base = _base_state(state)
    effective = effective_state(base, presets["preset"], presets["tracks"], presets["master"], applied)
    fx = _strip_fx(effective, loaders)
    tracks_out, master = _effective(tracks, effective, fx)
    ui = {"tracks": [None if t is None else _preview(t) for t in tracks], "master": _preview(master), "effective": effective, "fx": fx,
          **_preset_ui(presets, applied or {})}
    refusal = None if gate == "pause" else _retain_refusal(tracks, owner)
    if refusal is None:
        record = {"version": _RECORD_VERSION, "tracks": [None if t is None else {"waveform": compact(t["waveform"]), "sample_rate": t["sample_rate"]} for t in tracks],
                  "presets": presets, "ui_tracks": ui["tracks"], "fx": fx, "loaders": loaders}
        path = _record_path(ui["master"]["filename"])
        if gate == "pause":
            torch.save(record, path)
        else:  # a Pass run goes on without its copy when the disk refuses it
            try:
                torch.save(record, path)
            except OSError as e:
                if os.path.exists(path):
                    os.remove(path)
                refusal = f"its copy could not be written ({e.strerror or e})"
    _keep(owner, ui["master"]["filename"] if refusal is None else None)
    ui["continue"] = {"retained": refusal is None, "reason": refusal}
    return _outputs(tracks_out, master, effective, ui, fx)


def shared_fx_inputs(prompt: dict, node_id: str) -> list[str]:
    """The FX inputs of Mixer `node_id` whose FX Loader output feeds anything else in `prompt` too: one FX Loader controls ONE strip (an
    older workflow may still hold a shared one -- it loads, it does not run)."""
    sources = [tuple(v) for n in prompt.values() for v in n.get("inputs", {}).values() if isinstance(v, list) and len(v) == 2]
    return [name for name, v in prompt[node_id]["inputs"].items() if name.endswith("_fx") and isinstance(v, list) and sources.count(tuple(v)) > 1]


class MixerNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        inputs = [
            MixerPreset.Input("preset", optional=True, tooltip="A Mixer preset: replaces the node's own settings. A Voice Changer preset sets Track 1 (New voice), "
                                                            "Track 2 (Original voice) and the master; its Speed, Pitch, Auto / Manual and Stereo Position are not applied."),
            MasterPreset.Input("master_preset", optional=True, tooltip="A master preset: replaces the master's settings."),
        ]
        for i in range(1, TRACKS + 1):
            inputs += [io.Audio.Input(f"track_{i}", optional=True, tooltip=f"Track {i}."),
                       TrackPreset.Input(f"track_{i}_preset", optional=True, tooltip=f"A track preset: replaces Track {i}'s settings.")]
        # POC: the FX chain inputs after every older socket (an older workflow's links keep their slots)
        # (shown as "FX" on their strip: the strip says whose)
        inputs += [FxChain.Input(f"track_{i}_fx", display_name="FX", optional=True, tooltip=f"Track {i}'s FX chain (an FX Loader): run after its EQ.") for i in range(1, TRACKS + 1)]
        inputs.append(FxChain.Input("master_fx", display_name="FX", optional=True, tooltip="The master's FX chain (an FX Loader): run after the Master EQ."))
        return io.Schema(
            node_id=NODE_ID,
            display_name="Mixer - NexusTools",
            category="NexusTools/Audio",
            description=f"Up to {TRACKS} mono or stereo audio tracks, each passed on at its Level, and their stereo master (mono at equal power), "
                        "then the master Level; each strip has its own graphic EQ (off by default). Everything runs at the Mixer Sample Rate "
                        "(NexusTools settings): a track at another rate is resampled as it comes in. No normalization; each track and the master "
                        "have their own FULL / TRIM / MERGE. In Pause the workflow waits here until Continue.",
            inputs=[
                *inputs,
                io.Combo.Input("gate", options=["pass", "pause"], default="pass", socketless=True,
                               tooltip="Pass: the audio goes straight on. Pause: the workflow waits here until Continue."),
                io.String.Input("state", default=json.dumps(default_state()), socketless=True,
                                tooltip="The node's own Mixer settings (edited on its strips and in its settings)."),
                io.Int.Input("sample_rate", default=DEFAULT_MIXER_SAMPLE_RATE, min=min(MIXER_SAMPLE_RATES), max=max(MIXER_SAMPLE_RATES), socketless=True, optional=True,
                             tooltip="The Mixer Sample Rate the run uses (the NexusTools setting, taken when the run is queued)."),
                # after every older widget: an older workflow's widgets_values keep their places
                io.String.Input("preset_applied", default="{}", socketless=True, optional=True,
                                tooltip="The strips a connected preset initialized, and with which preset (set by the node)."),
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
    def execute(cls, gate: str, state: str, preset=None, master_preset=None, master_fx=None, preset_applied: str = "{}",
                sample_rate: int = DEFAULT_MIXER_SAMPLE_RATE, workflow_id: str = "", **sockets) -> io.NodeOutput:
        """`sockets`: the connected track_N / track_N_preset / track_N_fx inputs (N = 1 .. TRACKS). Each track enters the Mixer Sample Rate
        here, before anything else."""
        rate = mixer_rate(sample_rate)
        tracks = [None if (a := sockets.get(f"track_{i}")) is None else to_mixer_rate(audio_input(_NODE_NAME, a), rate) for i in range(1, TRACKS + 1)]
        if general_kind(_NODE_NAME, preset) == VC_KIND:  # its sections only: its Speed, Pitch, Auto / Manual and Stereo Position are not applied
            from .voice_changer import input_voice_changer_preset, mixer_preset_of  # an import cycle: voice_changer.py builds on this module
            preset = mixer_preset_of(input_voice_changer_preset(_NODE_NAME, preset))
        presets = {
            "preset": _input_preset("preset", preset, MIXER_KIND),
            "tracks": [_input_preset(f"track_{i}_preset", sockets.get(f"track_{i}_preset"), TRACK_KIND) for i in range(1, TRACKS + 1)],
            "master": _input_preset("master_preset", master_preset, MASTER_KIND),
        }
        if cls.hidden is not None and cls.hidden.prompt:  # (a direct call has no prompt)
            shared = shared_fx_inputs(cls.hidden.prompt, cls.hidden.unique_id)
            if shared:
                raise ValueError(f"{_NODE_NAME}: {', '.join(shared)}: an FX Loader can only control one Mixer Track or Master. Duplicate the "
                                 "Loader and connect one copy to each destination.")
        loaders = {"tracks": [None if (c := sockets.get(f"track_{i}_fx")) is None else parse_fx_chain(c) for i in range(1, TRACKS + 1)],
                   "master": None if master_fx is None else parse_fx_chain(master_fx)}
        return _run(tracks, state, presets, gate, loaders, parse_preset_applied(preset_applied), owner_of(cls.hidden))


class MixerContinueNexusTools(io.ComfyNode):
    """The Mixer's Continue (queued by web/nexustools_mixer.js in place of the paused node, once per edit): its outputs from the run's record
    and the node's state and FX Loader chains at Continue time (an older Continue prompt without them: the run's FX)."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=CONTINUE_NODE_ID,
            display_name="NexusTools Internal Mixer Continue",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Continues a paused Mixer.",
            is_dev_only=True,
            inputs=[
                io.String.Input("master_filename", tooltip="The paused node's master preview in the temp folder."),
                io.String.Input("state", tooltip="The node's own Mixer settings at Continue time."),
                io.String.Input("preset_applied", default="{}", optional=True, tooltip="The node's preset_applied at Continue time."),
                io.String.Input("fx", default="", optional=True, tooltip="The FX Loaders' chains at Continue time (empty: the run's)."),
                # a track brought afresh: its source changed since the run -- a loader run again, or a gate's replay (what it delivered)
                *[io.Audio.Input(f"track_{i}", optional=True, tooltip=f"Track {i} as its source gives it now, instead of the run's.") for i in range(1, TRACKS + 1)],
                io.String.Input("removed", default="", optional=True, tooltip="The tracks disconnected since the run (track_N, comma-separated): silent, as in a run."),
            ],
            outputs=_output_schema(),
            is_output_node=True,
        )

    @classmethod
    def execute(cls, master_filename: str, state: str, preset_applied: str = "{}", fx: str = "", removed: str = "", **fresh) -> io.NodeOutput:
        if not _PREVIEW_RE.fullmatch(master_filename):
            raise ValueError(f"{_NODE_NAME}: {master_filename!r} is not a Mixer preview.")
        path = _record_path(master_filename)
        if not os.path.isfile(path):
            lost(master_filename)
            raise ValueError(f"{_NODE_NAME}: the paused audio is no longer available (ComfyUI clears its temp folder when it restarts; a node keeps its newest three). Run the workflow again.")
        record = torch.load(path, map_location="cpu", weights_only=True)
        if not isinstance(record, dict) or record.get("version") != _RECORD_VERSION:
            raise ValueError(f"{_NODE_NAME}: the paused audio was recorded by another version of NexusTools. Run the workflow again.")
        base = _base_state(state)
        presets = record["presets"]
        applied = parse_preset_applied(preset_applied)
        effective = effective_state(base, presets["preset"], presets["tracks"], presets["master"], applied)
        # the chains of now, through the run's own rules (_strip_fx)
        run_fx = _strip_fx(effective, _continue_loaders(fx, record["loaders"])) if fx else record["fx"]
        # the run's tracks, but those brought afresh: at the run's Mixer Sample Rate, like a run's
        rate = next(t["sample_rate"] for t in record["tracks"] if t is not None)
        gone = set(removed.split(","))
        tracks = [None if f"track_{i + 1}" in gone else t if (a := fresh.get(f"track_{i + 1}")) is None else to_mixer_rate(audio_input(_NODE_NAME, a), rate)
                  for i, t in enumerate(record["tracks"])]
        tracks_out, master = _effective(tracks, effective, run_fx)
        # the run's track previews (a fresh track's own); the master as Continue makes it
        previews = [None if tracks[i] is None else p if f"track_{i + 1}" not in fresh else _preview(tracks[i]) for i, p in enumerate(record["ui_tracks"])]
        ui = {"tracks": previews, "master": _preview(master), "effective": effective, "fx": run_fx, **_preset_ui(presets, applied)}
        return _outputs(tracks_out, master, effective, ui, run_fx)
