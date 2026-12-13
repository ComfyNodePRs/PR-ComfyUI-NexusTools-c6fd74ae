"""NexusTools Speaker Output Checkpoint STORE (Phase 6D-F1.1): the storage behind a cache-independent Continue.

A Continue checkpoint holds the successful, PAUSED result of one Speaker Diarization run in COMPACT form -- exactly the four values from
which all eight Speaker outputs are reproduced bit for bit:

    vocals, non_vocals   the two separated AUDIO values (float CPU tensors [B, C, T] + their common sample rate)
    segments_info        the run's segments_info dict, as STRICT JSON (allow_nan=False, must round-trip unchanged)
    num_speakers         the run's num_speakers output (int 0..4)

speaker_1..4 are NOT stored: they are re-rendered on replay by the Speaker's own renderer (diarization_audio.speaker_lanes_from_segments_info
-> _slice_result), which reads nothing but the vocals and the segments (Phase 6D-F0.1 / F1.0).

File format (immutable, one file per generation, in ComfyUI's temp directory only):
    torch.save of a dict {format, version, sample_rate, vocals, non_vocals, segments_info_json, num_speakers}
    read with torch.load(weights_only=True): tensors, str and int only, no arbitrary pickle. `version` is FORMAT_VERSION.
Ids (never paths): slot key  "nx-<16 hex session>-<speaker node id digits>-e<epoch>", generation id "<slot key>-g<16 hex>"; both are matched
with fullmatch, so a request can only ever name our own file directly inside the temp directory. This module is independent of the Regenerate
boundary checkpoint (audio_checkpoint.py): different id shape, different file prefix, different lifecycle.

The duration limit (the frontend's "Continue checkpoint limit" setting) is decided here, exactly, in integer samples:
    samples <= limit_minutes * 60 * sample_rate   -> capture;   anything longer -> no checkpoint (the Speaker run itself is unaffected).
"""

import json
import os
import re

import torch

from . import checkpoint_files as files

FORMAT = "nexustools_speaker_output"
FORMAT_VERSION = 1
FILE_PREFIX = "nexustools_speaker_output_"
FILE_SUFFIX = ".pt"
ALLOWED_LIMIT_MINUTES = (1, 3, 5, 10, 20)
MAX_SPEAKERS = 4

SLOT_KEY_RE = re.compile(r"nx-[0-9a-f]{16}-[0-9]{1,9}-e[0-9]{1,6}")
GENERATION_ID_RE = re.compile(r"(nx-[0-9a-f]{16}-[0-9]{1,9}-e[0-9]{1,6})-g[0-9a-f]{16}")


class SpeakerOutputError(RuntimeError):
    """A clear, user-facing checkpoint failure (invalid input, missing / corrupt / unsupported file)."""


# ---- ids and paths ---------------------------------------------------------------------------------------------------------------------------
def validate_slot_key(slot_key) -> str:
    if not isinstance(slot_key, str) or not SLOT_KEY_RE.fullmatch(slot_key):
        raise SpeakerOutputError(f"invalid Continue checkpoint slot key {slot_key!r}")
    return slot_key


def validate_generation_id(generation_id) -> str:
    if not isinstance(generation_id, str) or not GENERATION_ID_RE.fullmatch(generation_id):
        raise SpeakerOutputError(f"invalid Continue checkpoint generation id {generation_id!r}")
    return generation_id


def checkpoint_path(generation_id: str, temp_dir=None) -> str:
    """The ONLY way a path is made: a validated id -> a file directly inside the temp directory."""
    base = files.temp_directory(temp_dir)
    return files.file_in(base, f"{FILE_PREFIX}{validate_generation_id(generation_id)}{FILE_SUFFIX}", SpeakerOutputError)


# ---- the duration limit ----------------------------------------------------------------------------------------------------------------------
def validate_limit_minutes(limit_minutes) -> int:
    if isinstance(limit_minutes, bool) or not isinstance(limit_minutes, int) or limit_minutes not in ALLOWED_LIMIT_MINUTES:
        raise SpeakerOutputError(f"the Continue checkpoint limit must be one of {ALLOWED_LIMIT_MINUTES} minutes, got {limit_minutes!r}")
    return limit_minutes


def within_limit(samples: int, sample_rate: int, limit_minutes: int) -> bool:
    """EXACT (integers only): the audio is at most `limit_minutes` long when samples <= limit_minutes * 60 * sample_rate. No rounded duration."""
    return int(samples) <= int(limit_minutes) * 60 * int(sample_rate)


# ---- packing ---------------------------------------------------------------------------------------------------------------------------------
def _audio_parts(name: str, audio) -> tuple[torch.Tensor, int]:
    if not isinstance(audio, dict) or not isinstance(audio.get("waveform"), torch.Tensor):
        raise SpeakerOutputError(f"{name} is not an AUDIO value {{waveform, sample_rate}}")
    wave, rate = audio["waveform"], audio.get("sample_rate")
    if wave.ndim != 3:
        raise SpeakerOutputError(f"{name}: the waveform must be [batch, channels, samples], got {tuple(wave.shape)}")
    if not wave.dtype.is_floating_point:
        raise SpeakerOutputError(f"{name}: the waveform must be a floating point tensor, got {wave.dtype}")
    if isinstance(rate, bool) or not isinstance(rate, int) or rate <= 0:
        raise SpeakerOutputError(f"{name}: sample_rate must be a positive int, got {rate!r}")
    return wave, rate


def strict_json(value) -> str:
    """Strict JSON: no NaN / Infinity, no numpy scalars, no non-str keys, nothing that would come back different (tuples, int keys ...)."""
    try:
        text = json.dumps(value, allow_nan=False, ensure_ascii=True, separators=(",", ":"))
    except (TypeError, ValueError) as e:
        raise SpeakerOutputError(f"segments_info is not strict-JSON serialisable ({e})") from e
    if json.loads(text) != value:
        raise SpeakerOutputError("segments_info would not round-trip through JSON unchanged")
    return text


def _reject_constant(name):  # json.loads(parse_constant=...): NaN / Infinity / -Infinity
    raise ValueError(f"non-finite JSON constant {name}")


def pack(vocals, non_vocals, segments_info, num_speakers) -> dict:
    """Validates the four compact inputs and returns the payload torch.save writes (nothing is written here)."""
    v_wave, v_rate = _audio_parts("vocals", vocals)
    n_wave, n_rate = _audio_parts("non_vocals", non_vocals)
    if v_rate != n_rate:
        raise SpeakerOutputError(f"vocals and non_vocals must share one sample rate, got {v_rate} and {n_rate}")
    if not isinstance(segments_info, dict):
        raise SpeakerOutputError("segments_info must be a dict")
    if isinstance(num_speakers, bool) or not isinstance(num_speakers, int) or not 0 <= num_speakers <= MAX_SPEAKERS:
        raise SpeakerOutputError(f"num_speakers must be an int 0..{MAX_SPEAKERS}, got {num_speakers!r}")
    return {
        "format": FORMAT,
        "version": FORMAT_VERSION,
        "sample_rate": v_rate,
        "vocals": files.compact(v_wave),
        "non_vocals": files.compact(n_wave),
        "segments_info_json": strict_json(segments_info),
        "num_speakers": num_speakers,
    }


# ---- files -----------------------------------------------------------------------------------------------------------------------------------
def save_generation(slot_key: str, vocals, non_vocals, segments_info, num_speakers, temp_dir=None) -> dict:
    """Writes a NEW immutable generation of `slot_key` and returns {generation_id, path, bytes, seconds} (checkpoint_files.write_new_generation)."""
    validate_slot_key(slot_key)
    payload = pack(vocals, non_vocals, segments_info, num_speakers)
    info = files.write_new_generation(slot_key, payload, temp_dir, checkpoint_path)
    if info is None:
        raise SpeakerOutputError("could not allocate a unique Continue checkpoint generation id")
    return info


def verify_generation(generation_id: str, temp_dir=None):
    """None when the file is a COMPLETE checkpoint archive, otherwise a short reason (checkpoint_files.verify_file)."""
    return files.verify_file(checkpoint_path(generation_id, temp_dir))


def generation_exists(generation_id: str, temp_dir=None) -> bool:
    return os.path.isfile(checkpoint_path(generation_id, temp_dir))


def delete_generation(generation_id: str, temp_dir=None) -> bool:
    """True = deleted, False = it was not there. A real failure (e.g. the file is held open) raises OSError for the caller to report."""
    return files.delete_file(checkpoint_path(generation_id, temp_dir))


def load_generation(generation_id: str, temp_dir=None) -> dict:
    """The four compact values, strictly validated: {vocals: AUDIO, non_vocals: AUDIO, segments_info: dict, num_speakers: int}.
    Any problem is a SpeakerOutputError (never a partial result). torch.load(weights_only=True): tensors, str and int only."""
    path = checkpoint_path(generation_id, temp_dir)
    if not os.path.isfile(path):
        raise SpeakerOutputError(f"Speaker Continue checkpoint {generation_id!r} was not found (temp folder cleared or checkpoint discarded)")
    try:
        data = torch.load(path, map_location="cpu", weights_only=True)
        if not isinstance(data, dict) or data.get("format") != FORMAT:
            raise ValueError("not a Speaker Continue checkpoint")
        if data.get("version") != FORMAT_VERSION:
            raise ValueError(f"unsupported checkpoint version {data.get('version')!r}")
        rate, count = data["sample_rate"], data["num_speakers"]
        if isinstance(rate, bool) or not isinstance(rate, int) or rate <= 0:
            raise ValueError("invalid sample rate")
        if isinstance(count, bool) or not isinstance(count, int) or not 0 <= count <= MAX_SPEAKERS:
            raise ValueError("invalid num_speakers")
        vocals, non_vocals = data["vocals"], data["non_vocals"]
        for name, t in (("vocals", vocals), ("non_vocals", non_vocals)):
            if not isinstance(t, torch.Tensor) or t.ndim != 3 or not t.dtype.is_floating_point:
                raise ValueError(f"invalid {name} tensor")
        text = data["segments_info_json"]
        if not isinstance(text, str):
            raise ValueError("invalid segments_info")
        segments_info = json.loads(text, parse_constant=_reject_constant)
        if not isinstance(segments_info, dict) or not isinstance(segments_info.get("segments"), list):
            raise ValueError("segments_info is not a segments_info object")
    except Exception as e:
        raise SpeakerOutputError(f"Speaker Continue checkpoint {generation_id!r} is corrupt or unreadable ({type(e).__name__}: {str(e)[:120]})") from e
    return {
        "vocals": {"waveform": vocals, "sample_rate": rate},
        "non_vocals": {"waveform": non_vocals, "sample_rate": rate},
        "segments_info": segments_info,
        "num_speakers": count,
    }
