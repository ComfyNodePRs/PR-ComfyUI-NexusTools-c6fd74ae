"""NexusTools Internal Audio Checkpoint (Phase 6D-E1).

An INTERNAL backend node: the frontend inserts it into an execution prompt ONLY (never into a workflow or onto the canvas) at
the AUDIO boundary of a Speaker's group, so the exact boundary audio of a successful Speaker run can later be replayed from disk
with the upstream chain completely absent. It is registered like every node (ComfyUI has no "internal node" concept) but flagged
`is_dev_only` (hidden from search and menus unless Dev Mode is on) and has no UI of its own.

    capture   audio in (required)  -> stored as a NEW immutable generation file, the SAME audio object is passed on unchanged.
    replay    audio input absent   -> a stored generation is loaded and returned; nothing upstream is requested.

Identity (see the report for why it is split in two):
    slot_key       what a capture asks for. STABLE across runs of one page ("nx-<session>-<speaker>-<origin node>-<origin slot>-e<epoch>"),
                   so the node -- and everything downstream of it, the Speaker included -- keeps a stable ComfyUI cache key:
                   capturing is transparent to caching. <session> is a random per-page-load namespace (16 hex digits, runtime-only
                   in the frontend): two tabs with the same workflow never share a slot, a cache entry or a file.
    generation_id  what a capture PRODUCES: slot_key + "-g" + 16 random hex digits, minted by the node at execution time. Files
                   are immutable (a new generation is a new file, an existing file is never overwritten or replaced) and the id
                   is what replay asks for, so a replay's cache key can never go stale.
The node reports the generation through its UI output (`nexustools_audio_checkpoint`); `has_intermediate_output` makes ComfyUI
re-send that result on every successful run even when the node itself was served from cache, which is how the frontend learns
which generation belongs to a run. Files live only in ComfyUI's temp directory (which ComfyUI clears at startup).

Storage is exact: torch.save / torch.load(weights_only=True) of the AUDIO dict (CPU tensors), no codec, no numeric transform.
"""

import logging
import os
import re
import time
from collections.abc import Mapping

import torch

from comfy_api.latest import io

from . import checkpoint_files as files

NODE_ID = "NexusTools_InternalAudioCheckpoint"
UI_KEY = "nexustools_audio_checkpoint"
FORMAT = "nexustools_audio_checkpoint_v1"
FILE_PREFIX = "nexustools_audio_checkpoint_"
FILE_SUFFIX = ".pt"

# Internal ids are NEVER filesystem paths: they must FULLY match these exact shapes (digits only for the graph ids, which are
# root-graph integers), so a malformed or hostile id can neither traverse directories nor name anything but our own file.
# They are matched with fullmatch: a regex "$" would still accept a trailing newline.
SLOT_KEY_RE = re.compile(r"nx-[0-9a-f]{16}-[0-9]{1,9}-[0-9]{1,9}-[0-9]{1,3}-e[0-9]{1,6}")
GENERATION_ID_RE = re.compile(r"(nx-[0-9a-f]{16}-[0-9]{1,9}-[0-9]{1,9}-[0-9]{1,3}-e[0-9]{1,6})-g[0-9a-f]{16}")
_SCALARS = (int, float, str, bool)
_log = logging.getLogger(__name__)


class CheckpointError(RuntimeError):
    """A clear, user-facing checkpoint failure (missing / corrupt / invalid)."""


def validate_slot_key(slot_key) -> str:
    if not isinstance(slot_key, str) or not SLOT_KEY_RE.fullmatch(slot_key):
        raise CheckpointError(f"invalid checkpoint slot key {slot_key!r}")
    return slot_key


def validate_generation_id(generation_id) -> str:
    if not isinstance(generation_id, str) or not GENERATION_ID_RE.fullmatch(generation_id):
        raise CheckpointError(f"invalid checkpoint generation id {generation_id!r}")
    return generation_id


def slot_key_of(generation_id: str) -> str:
    return GENERATION_ID_RE.fullmatch(validate_generation_id(generation_id)).group(1)


def checkpoint_path(generation_id: str, temp_dir=None) -> str:
    """The ONLY way a path is made: validated id -> a file directly inside the temp directory."""
    base = files.temp_directory(temp_dir)
    return files.file_in(base, f"{FILE_PREFIX}{validate_generation_id(generation_id)}{FILE_SUFFIX}", CheckpointError)


def _payload(audio) -> dict:
    """A new, self-contained plain dict of the AUDIO value (a lazy Mapping is read here once): what the file stores and a replay returns."""
    if not isinstance(audio, Mapping) or not isinstance(audio.get("waveform"), torch.Tensor):
        raise CheckpointError("capture needs an AUDIO value {waveform, sample_rate}")
    if audio["waveform"].ndim != 3:
        raise CheckpointError(f"AUDIO waveform must be [B, C, T], got {tuple(audio['waveform'].shape)}")
    rate = audio.get("sample_rate")
    if isinstance(rate, bool) or not isinstance(rate, int) or rate <= 0:
        raise CheckpointError(f"AUDIO sample_rate must be a positive int, got {rate!r}")
    payload = {}
    for key, value in audio.items():
        if isinstance(value, torch.Tensor):
            payload[key] = files.compact(value)
        elif isinstance(value, _SCALARS):
            payload[key] = value
        else:
            raise CheckpointError(f"AUDIO key {key!r} has an unsupported type ({type(value).__name__})")
    return payload


def save_generation(slot_key: str, audio, temp_dir=None) -> dict:
    """Writes a NEW immutable generation of `slot_key` and returns {generation_id, path, bytes, seconds} (checkpoint_files.write_new_generation)."""
    validate_slot_key(slot_key)
    payload = _payload(audio)
    info = files.write_new_generation(slot_key, {"format": FORMAT, "audio": payload}, temp_dir, checkpoint_path)
    if info is None:
        raise CheckpointError("could not allocate a unique checkpoint generation id")
    return info


def load_generation(generation_id: str, temp_dir=None):
    path = checkpoint_path(generation_id, temp_dir)
    if not os.path.isfile(path):
        raise CheckpointError(f"audio checkpoint {generation_id!r} was not found (temp folder cleared or checkpoint discarded)")
    t0 = time.perf_counter()
    try:
        data = torch.load(path, map_location="cpu", weights_only=True)
        audio = data["audio"]
        if data.get("format") != FORMAT or not isinstance(audio.get("waveform"), torch.Tensor) or audio["waveform"].ndim != 3 or not isinstance(audio.get("sample_rate"), int):
            raise ValueError("unexpected checkpoint structure")
    except Exception as e:
        raise CheckpointError(f"audio checkpoint {generation_id!r} is corrupt or unreadable ({type(e).__name__}: {str(e)[:120]})") from e
    return dict(audio), {"bytes": os.path.getsize(path), "seconds": time.perf_counter() - t0}


def generation_exists(generation_id: str, temp_dir=None) -> bool:
    return os.path.isfile(checkpoint_path(generation_id, temp_dir))


def verify_generation(generation_id: str, temp_dir=None):
    """None when the file is a COMPLETE checkpoint archive, otherwise a short reason (Phase 6D-E2 preflight, before anything is queued)."""
    return files.verify_file(checkpoint_path(generation_id, temp_dir))


def delete_generation(generation_id: str, temp_dir=None) -> bool:
    """True = deleted, False = it was not there. A real failure (e.g. the file is held open) raises OSError for the caller to report."""
    return files.delete_file(checkpoint_path(generation_id, temp_dir))


def _report(generation_id, audio, size) -> dict:
    return {
        "generation_id": generation_id,
        "slot_key": slot_key_of(generation_id),
        "bytes": int(size),
        "sample_rate": int(audio["sample_rate"]),
        "shape": [int(x) for x in audio["waveform"].shape],
    }


class InternalAudioCheckpointNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=NODE_ID,
            display_name="NexusTools Internal Audio Checkpoint",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Stores / replays the exact AUDIO at a Speaker group boundary.",
            # not for direct use: hidden from search / menus unless Dev Mode is on
            is_dev_only=True,
            # its UI result (which generation it wrote) is cached and re-sent on every successful run, WITHOUT making it an output node
            has_intermediate_output=True,
            inputs=[
                io.Combo.Input("mode", options=["capture", "replay"], tooltip="capture: store the connected audio as a new generation. replay: load a stored generation (no audio input)."),
                io.String.Input("slot_key", default="", optional=True, tooltip="capture: the stable slot this checkpoint belongs to."),
                io.String.Input("generation_id", default="", optional=True, tooltip="replay: the immutable generation to load."),
                io.Audio.Input("audio", optional=True, tooltip="capture: the audio to store."),
            ],
            outputs=[io.Audio.Output()],
        )

    @classmethod
    def execute(cls, mode, slot_key="", generation_id="", audio=None) -> io.NodeOutput:
        try:
            if mode == "capture":
                if audio is None:
                    raise CheckpointError("capture needs an audio input (none connected)")
                info = save_generation(slot_key, audio)
                report = _report(info["generation_id"], audio, info["bytes"])
                _log.info("[NexusTools] audio checkpoint captured: %s (%.1f MB, %.2fs)", info["generation_id"], info["bytes"] / 1e6, info["seconds"])
                return io.NodeOutput(audio, ui={UI_KEY: [report]})  # the SAME audio object continues downstream: nothing is transformed
            if mode == "replay":
                loaded, info = load_generation(generation_id)
                return io.NodeOutput(loaded, ui={UI_KEY: [_report(generation_id, loaded, info["bytes"])]})
            raise CheckpointError(f"unknown mode {mode!r}")
        except CheckpointError as e:
            raise RuntimeError(f"NexusTools audio checkpoint ({mode}): {e}") from e
