"""NexusTools Internal Speaker Output Capture (Phase 6D-F1.1).

An INTERNAL backend node: the frontend inserts it into an execution prompt ONLY (never into a workflow or onto the canvas) behind a PAUSED
Speaker Diarization node, consuming exactly the four values from which all eight Speaker outputs are reproduced:

    vocals, non_vocals, segments_info, num_speakers          (speaker_1..4 are NOT stored: replay re-renders them)

It is an OUTPUT node, so it is a valid native `partial_execution_targets` entry: a Pause run targets  ancestors -> Speaker -> capture  and the
ordinary downstream never runs, while the Speaker's own UI (waveform) still reaches the frontend. It is flagged `is_dev_only` (hidden from
search and menus unless Dev Mode is on) and has no UI of its own.

    status "complete"        the checkpoint was written as a NEW immutable generation file and verified (zip CRC) before this report exists
    status "limit_exceeded"  the audio is longer than `limit_minutes` (decided exactly, in integer samples): NO file is created, the Speaker run
                             itself is untouched
    status "failed"          anything else that went wrong while storing (invalid values, disk error ...): reported, never raised -- a Continue
                             storage problem must not turn a successful Speaker run into an error. Only an interrupt propagates.

Identity, as in the audio boundary checkpoint (E1): the prompt carries a STABLE slot key ("nx-<session>-<speaker>-e<epoch>"), so this node and
its cache key do not change from run to run of one page; the unique generation id is minted here, when the node really executes, and reported
through the UI output. `has_intermediate_output` makes ComfyUI re-send that report on every successful run even when the node is served from
cache, which is how the frontend learns which generation belongs to a run. `limit_minutes` is a real input on purpose: it is the one value this
node needs to decide, so a changed limit re-executes ONLY this node (never the Speaker) at the next Pause run.
"""

import logging

import comfy.model_management
from comfy_api.latest import io

from . import speaker_output_store as store

NODE_ID = "NexusTools_InternalSpeakerOutputCapture"
UI_KEY = "nexustools_speaker_output_checkpoint"
_log = logging.getLogger(__name__)


class SpeakerOutputCaptureNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=NODE_ID,
            display_name="NexusTools Internal Speaker Output Capture",
            category="NexusTools/Internal",
            description=(
                "Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Stores the paused Speaker "
                "Diarization result (vocals, non_vocals, segments_info, num_speakers) so Continue can replay it."
            ),
            is_dev_only=True,
            is_output_node=True,
            has_intermediate_output=True,
            inputs=[
                io.String.Input("slot_key", default="", tooltip="The stable slot this checkpoint belongs to."),
                io.Int.Input("limit_minutes", default=3, min=1, max=20, tooltip="The Continue checkpoint limit (1, 3, 5, 10 or 20 minutes)."),
                io.Audio.Input("vocals", tooltip="The Speaker's vocals output."),
                io.Audio.Input("non_vocals", tooltip="The Speaker's non_vocals output."),
                io.Dict.Input("segments_info", tooltip="The Speaker's segments_info output."),
                io.Int.Input("num_speakers", default=0, min=0, max=store.MAX_SPEAKERS, tooltip="The Speaker's num_speakers output."),
            ],
            outputs=[],
        )

    @classmethod
    def execute(cls, slot_key, limit_minutes, vocals, non_vocals, segments_info, num_speakers) -> io.NodeOutput:
        report = {"status": "failed", "slot_key": str(slot_key)[:64], "limit_minutes": limit_minutes if isinstance(limit_minutes, int) else None, "format_version": store.FORMAT_VERSION}
        try:
            store.validate_slot_key(slot_key)
            limit = store.validate_limit_minutes(limit_minutes)
            wave, rate = store._audio_parts("vocals", vocals)
            samples = int(wave.shape[-1])
            report.update(samples=samples, sample_rate=rate, duration_seconds=samples / rate)  # display only: the decision below is integer arithmetic
            if not store.within_limit(samples, rate, limit):
                report["status"] = "limit_exceeded"
                return io.NodeOutput(ui={UI_KEY: [report]})
            saved = store.save_generation(slot_key, vocals, non_vocals, segments_info, num_speakers)
            problem = store.verify_generation(saved["generation_id"])
            if problem is not None:  # never report a generation nobody can replay
                try:
                    store.delete_generation(saved["generation_id"])
                except OSError:
                    pass
                raise store.SpeakerOutputError(f"the written checkpoint did not verify ({problem})")
            report.update(status="complete", generation_id=saved["generation_id"], bytes=saved["bytes"], seconds=round(saved["seconds"], 4))
            _log.info("[NexusTools] Speaker Continue checkpoint captured: %s (%.1f MB, %.2fs)", saved["generation_id"], saved["bytes"] / 1e6, saved["seconds"])
        except comfy.model_management.InterruptProcessingException:
            raise
        except store.SpeakerOutputError as e:
            report.update(status="failed", reason=str(e)[:200])
        except Exception as e:  # disk full, permission ... a Continue storage problem never fails the run
            _log.warning("[NexusTools] Speaker Continue checkpoint could not be stored: %s", e)
            report.update(status="failed", reason=f"{type(e).__name__}: {str(e)[:160]}")
        return io.NodeOutput(ui={UI_KEY: [report]})
