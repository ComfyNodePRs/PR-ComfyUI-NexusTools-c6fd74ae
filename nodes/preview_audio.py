"""Preview Audio - NexusTools: shows the AUDIO it receives in its own player (web/nexustools_preview_audio.js) and passes it on through its
regions and timeline mode.

The player plays and draws a FLAC copy of the RECEIVED audio written to ComfyUI's temp folder (cleared at startup; write_temp_preview,
also used by Load Audio - NexusTools for a linked AUDIO). The socketless `regions` / `timeline_mode` cut the output with Load Audio's rules
(nodes/audio_regions.py: FULL / TRIM / MERGE); without a region the AUDIO output is the caller's own object. Its Pause | Pass is a
NexusTools gate (web/nexustools_pause.js): in Pause a Run holds what is downstream, and the node leaves a record of the exact received AUDIO
(uncut) beside its preview for its Continue -- NexusTools_InternalPreviewAudioContinue, queued in its place with the regions and mode the
node has when Continue is pressed, cuts that AUDIO once and returns it without anything upstream running again.
"""

import os
import re
import tempfile

import torch

import folder_paths
from comfy_api.latest import io, Input

from .audio_input import audio_input
from .audio_regions import parse_regions, timeline
from .checkpoint_files import compact, delete_file, forget_owner, generation, keep_newest, owner_of, queued_inputs
from .save_audio import _encode_audio

_NODE_NAME = "Preview Audio - NexusTools"
CONTINUE_NODE_ID = "NexusTools_InternalPreviewAudioContinue"
UI_KEY = "nexustools_preview_audio"
_PREVIEW_PREFIX = "nexustools_preview_audio_"
_PREVIEW_RE = re.compile(r"nexustools_preview_audio_[A-Za-z0-9_]+\.flac")
TIMELINE_MODES = ("full", "trim", "merge")
# Each root Preview Audio's Pause records ("<workflow id>|<node id>" -> preview names): checkpoint_files.keep_newest's rule
_kept: dict[str, list[str]] = {}


def write_temp_preview(waveform: torch.Tensor, sample_rate: int) -> str:
    """The FLAC a browser player plays for a [batch, channels, samples] AUDIO waveform, in the temp folder; returns its file name."""
    temp = folder_paths.get_temp_directory()
    os.makedirs(temp, exist_ok=True)
    fd, path = tempfile.mkstemp(prefix=_PREVIEW_PREFIX, suffix=".flac", dir=temp)
    os.close(fd)
    try:
        # ponytail: the player gets the first clip of a batch and at most its first two channels; the AUDIO itself keeps them all
        _encode_audio(path, waveform[0, :2].detach().float().cpu(), sample_rate, "flac")
    except BaseException:  # this call's own file, half written: removed, and the error (an interrupt included) goes on as it was
        os.remove(path)
        raise
    return os.path.basename(path)


def _record_path(filename: str) -> str:
    return os.path.join(folder_paths.get_temp_directory(), f".{filename}.nexustools_continue.pt")


def _queued_records() -> set[str]:
    return {i.get("preview_filename") for i in queued_inputs(CONTINUE_NODE_ID)}


def forget(owner: str):
    """A deleted Preview Audio's records (results_api.py)."""
    forget_owner(_kept, owner, lambda name: delete_file(_record_path(name)), _queued_records())


def _ui(filename: str, meta: dict) -> dict:
    return {UI_KEY: [{"filename": filename, "subfolder": "", "type": "temp", **meta}]}


def _regions_inputs(optional: bool = False) -> list:
    return [
        io.String.Input("regions", default="[]", socketless=True, optional=optional,
                        tooltip="The regions (JSON, seconds) on the received audio. None: the audio goes on whole."),
        io.Combo.Input("timeline_mode", options=list(TIMELINE_MODES), default="full", socketless=True, optional=optional,
                       tooltip="FULL: the received timeline, silence outside the regions. TRIM: first region start to last region end, gaps kept. MERGE: the regions end to end."),
    ]


class PreviewAudioNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_PreviewAudio",
            display_name="Preview Audio - NexusTools",
            category="NexusTools/Audio",
            description="Shows and plays the audio it receives, then passes it on through its regions (unchanged without one). In Pause the workflow waits for its Continue.",
            inputs=[
                io.Audio.Input("audio"),
                io.Combo.Input("gate", options=["pass", "pause"], default="pass", socketless=True,
                               tooltip="Pass: the audio goes straight on. Pause: the workflow waits here until Continue."),
                *_regions_inputs(),
                io.String.Input("workflow_id", default="", socketless=True, optional=True,
                                tooltip="The workflow the run comes from (set when the run is queued): its results generation (checkpoint_files.generation)."),
            ],
            outputs=[io.Audio.Output(display_name="audio", tooltip="The input audio through its regions and timeline mode (unchanged without a region).")],
            hidden=[io.Hidden.unique_id, io.Hidden.extra_pnginfo],
            is_output_node=True,
        )

    @classmethod
    def fingerprint_inputs(cls, gate="pass", workflow_id: str = "", **kwargs):
        # Pause: every Queue Prompt records afresh (NaN never equals itself: a cached run would name a record its newer runs replaced)
        return float("NaN") if gate == "pause" else generation(workflow_id, cls.hidden)

    @classmethod
    def execute(cls, audio: Input.Audio, gate: str, regions: str = "[]", timeline_mode: str = "full", workflow_id: str = "") -> io.NodeOutput:
        canonical = audio_input(_NODE_NAME, audio)
        regions = parse_regions(regions, _NODE_NAME)
        waveform, rate = canonical["waveform"], canonical["sample_rate"]
        out = timeline(audio, canonical, regions, timeline_mode, _NODE_NAME)
        filename = write_temp_preview(waveform, rate)
        meta = {"duration": waveform.shape[-1] / rate, "sample_rate": rate, "channels": int(waveform.shape[1]), "batch": int(waveform.shape[0])}
        if gate == "pause":  # the received audio, uncut: its Continue cuts it with the regions it is given then
            torch.save({"version": 1, "audio": {"waveform": compact(waveform), "sample_rate": rate}, "meta": meta}, _record_path(filename))
        keep_newest(_kept, owner_of(cls.hidden), filename if gate == "pause" else None, lambda name: delete_file(_record_path(name)), _queued_records())
        return io.NodeOutput(out, ui=_ui(filename, meta))


class PreviewAudioContinueNexusTools(io.ComfyNode):
    """Preview Audio's Continue (queued by web/nexustools_preview_audio.js in place of the paused node): the AUDIO the paused run recorded,
    cut by the regions and mode the node has when Continue is pressed (optional: a replay without them passes the recording whole)."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=CONTINUE_NODE_ID,
            display_name="NexusTools Internal Preview Audio Continue",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Continues a paused Preview Audio.",
            is_dev_only=True,
            inputs=[io.String.Input("preview_filename", tooltip="The paused node's preview file in the temp folder."), *_regions_inputs(optional=True)],
            outputs=[io.Audio.Output(display_name="audio")],
            is_output_node=True,
        )

    @classmethod
    def execute(cls, preview_filename: str, regions: str = "[]", timeline_mode: str = "full") -> io.NodeOutput:
        if not _PREVIEW_RE.fullmatch(preview_filename):
            raise ValueError(f"{_NODE_NAME}: {preview_filename!r} is not a Preview Audio preview.")
        regions = parse_regions(regions, _NODE_NAME)
        record_path = _record_path(preview_filename)
        if not os.path.isfile(record_path):
            raise ValueError(f"{_NODE_NAME}: the paused audio is no longer available (ComfyUI clears its temp folder when it restarts). "
                             "Run the workflow again.")
        record = torch.load(record_path, map_location="cpu", weights_only=True)
        if not isinstance(record, dict) or record.get("version") != 1:
            raise ValueError(f"{_NODE_NAME}: the paused audio was recorded by another version of NexusTools. Run the workflow again.")
        return io.NodeOutput(timeline(record["audio"], record["audio"], regions, timeline_mode, _NODE_NAME), ui=_ui(preview_filename, record["meta"]))
