"""Two small endpoints for the Speaker Continue checkpoint lifecycle (Phase 6D-F1.1).

    POST /nexustools/speaker_output_checkpoints/status    {"ids": [generation ids], "verify": false}  ->  {"present": {id: bool}, "invalid": [...]}
                                                          with "verify": true also {"valid": {id: bool}, "problems": {id: reason}} (reads each file once)
    POST /nexustools/speaker_output_checkpoints/discard   {"ids": [generation ids]}  ->  {"deleted": [...], "absent": [...], "failed": {id: message}, "invalid": [...]}

Ids are the capture node's own generation ids and are validated against the exact id pattern (speaker_output_store.checkpoint_path): a request can
only ever name a Continue checkpoint file directly inside ComfyUI's temp directory, never a path. `discard` is idempotent and reports a failed
delete per id instead of raising. No listing, no scanning, no background work. (Independent of the Regenerate boundary checkpoint endpoints.)
"""

import logging

from . import checkpoint_api
from . import speaker_output_replay as replay
from . import speaker_output_store as store
from .checkpoint_files import queued_inputs

STATUS_PATH = "/nexustools/speaker_output_checkpoints/status"
DISCARD_PATH = "/nexustools/speaker_output_checkpoints/discard"

_log = logging.getLogger(__name__)
_registered = False


def status_ids(ids, temp_dir=None, verify=False) -> dict:
    return checkpoint_api.status_ids(ids, store.generation_exists, store.verify_generation, store.SpeakerOutputError, temp_dir, verify)


def discard_ids(ids, temp_dir=None) -> dict:
    busy = {i.get("generation_id") for i in queued_inputs(replay.NODE_ID)}
    return checkpoint_api.discard_ids(ids, store.delete_generation, store.SpeakerOutputError, "Speaker Continue checkpoint", _log, temp_dir, busy)


def register_routes() -> None:
    """Registers the routes once (a no-op outside a running ComfyUI server: tests, tooling)."""
    global _registered
    if not _registered:
        _registered = checkpoint_api.register_routes(STATUS_PATH, DISCARD_PATH, status_ids, discard_ids)
