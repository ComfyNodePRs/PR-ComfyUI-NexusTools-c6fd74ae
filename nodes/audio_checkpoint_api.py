"""Two small endpoints for the Audio Checkpoint lifecycle (Phase 6D-E1).

    POST /nexustools/audio_checkpoints/status    {"ids": [generation ids], "verify": false}  ->  {"present": {id: bool}, "invalid": [...]}
                                                 with "verify": true also {"valid": {id: bool}, "problems": {id: reason}} (reads each file once)
    POST /nexustools/audio_checkpoints/discard   {"ids": [generation ids]}  ->  {"deleted": [...], "absent": [...], "failed": {id: message}, "invalid": [...]}

Ids are the node's own generation ids and are validated against the exact id pattern (audio_checkpoint.checkpoint_path): a
request can only ever name a checkpoint file directly inside ComfyUI's temp directory, never a path. `discard` is idempotent and
reports a failed delete per id instead of raising. No listing, no scanning, no background work.
"""

import logging

from . import audio_checkpoint as ac
from . import checkpoint_api
from .checkpoint_files import queued_inputs

STATUS_PATH = "/nexustools/audio_checkpoints/status"
DISCARD_PATH = "/nexustools/audio_checkpoints/discard"

_log = logging.getLogger(__name__)
_registered = False


def status_ids(ids, temp_dir=None, verify=False) -> dict:
    return checkpoint_api.status_ids(ids, ac.generation_exists, ac.verify_generation, ac.CheckpointError, temp_dir, verify)


def discard_ids(ids, temp_dir=None) -> dict:
    busy = {i.get("generation_id") for i in queued_inputs(ac.NODE_ID)}
    return checkpoint_api.discard_ids(ids, ac.delete_generation, ac.CheckpointError, "audio checkpoint", _log, temp_dir, busy)


def register_routes() -> None:
    """Registers the routes once (a no-op outside a running ComfyUI server: tests, tooling)."""
    global _registered
    if not _registered:
        _registered = checkpoint_api.register_routes(STATUS_PATH, DISCARD_PATH, status_ids, discard_ids)
