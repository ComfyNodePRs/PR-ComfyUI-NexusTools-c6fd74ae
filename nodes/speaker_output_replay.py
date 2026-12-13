"""NexusTools Internal Speaker Output Replay (Phase 6D-F1.1).

An INTERNAL backend node: the frontend puts it into a Continue execution prompt ONLY (never into a workflow or onto the canvas) in place of a
Speaker Diarization node, and rewires every downstream link [speaker, k] to [this node, k]. It has NO Speaker input: the Speaker and everything
upstream of it are absent from the request, so nothing depends on ComfyUI's cache to keep them.

    1. the checkpoint file is verified (existence + zip CRC), a missing / corrupt one is a clear error before anything else can run;
    2. the COMPACT data (vocals, non_vocals, segments_info, num_speakers) is loaded, weights_only, strictly validated;
    3. speaker_1..4 are re-rendered by the Speaker's own renderer (diarization_audio.speaker_lanes_from_segments_info -> _slice_result);
    4. all eight typed outputs are returned in EXACTLY the Speaker's order.

The values are bit-for-bit those the paused Speaker run returned (the dev test suite's test_speaker_renderer_oracle.py and test_speaker_output_checkpoint.py).

`manual_regions` (a Manual Continue): the Manual Selection regions the user committed after the pause. They replace the stored segmentation and
are rendered onto the stored vocals exactly as a Manual Selection run of the Speaker renders them (the same validation, the same
DiarizationResult, the same _slice_result, source "manual"): speaker_1..4, segments_info and num_speakers describe these regions; vocals and
non_vocals are the stored ones. Regions that do not validate are an error -- nothing falls back to the stored result.

A PASS result has no checkpoint (nothing is captured when the Speaker is not paused). Its Manual Continue sends an empty `generation_id` with
`vocals_file` / `non_vocals_file`: the vocals and non_vocals preview files that Speaker run already wrote to ComfyUI's temp folder for the waveform
(16-bit FLAC). They are decoded with ComfyUI's own audio loader and `manual_regions` is rendered onto them exactly as above. The frontend only
sends them for a result whose payload says they are unclipped (`preview_audio_safe`); a name that is not such a preview file inside the temp
folder, or a file that is gone, is an error.
`is_dev_only`: hidden from search and menus unless Dev Mode is on.
"""

import os

import folder_paths
from comfy_api.latest import io
from comfy_extras.nodes_audio import load as load_audio_file

from . import speaker_output_store as store
from .diarization_audio import _slice_result, speaker_lanes_from_segments_info
from .speaker_diarization import PREVIEW_PREFIX, _manual_result, _parse_committed_edit

NODE_ID = "NexusTools_InternalSpeakerOutputReplay"
VOCALS_PREVIEW_PREFIX = f"{PREVIEW_PREFIX}v_"
NON_VOCALS_PREVIEW_PREFIX = f"{PREVIEW_PREFIX}nv_"


def _preview_path(name, prefix):
    """A Speaker preview file of the temp folder, by its bare name: anything else (a path, another file, another folder) is refused."""
    if not isinstance(name, str) or os.path.basename(name) != name or not name.startswith(prefix) or not name.endswith(".flac"):
        raise RuntimeError(f"NexusTools Speaker Continue replay: {name!r} is not a Speaker preview file.")
    root = os.path.abspath(folder_paths.get_temp_directory())
    path = os.path.abspath(os.path.join(root, name))
    if os.path.commonpath([root, path]) != root:
        raise RuntimeError(f"NexusTools Speaker Continue replay: {name!r} is not a Speaker preview file.")
    return path


def _load_preview(name, prefix):
    path = _preview_path(name, prefix)
    if not os.path.isfile(path):
        raise RuntimeError(f"NexusTools Speaker Continue replay: the Speaker preview audio {name!r} is no longer available; run the workflow again.")
    waveform, sample_rate = load_audio_file(path)
    return {"waveform": waveform.unsqueeze(0), "sample_rate": sample_rate}


def _render_manual(vocals, non_vocals, manual_regions):
    committed, reason = _parse_committed_edit(manual_regions, vocals["waveform"].shape[-1] / vocals["sample_rate"])
    if committed is None:
        raise RuntimeError(f"NexusTools Speaker Continue replay: the Manual Selection regions cannot be applied ({reason}).")
    result = _manual_result(committed)
    lanes, segments_info = _slice_result(vocals, result)
    segments_info["source"] = "manual"
    return io.NodeOutput(*lanes, vocals, non_vocals, segments_info, result.num_speakers_detected)


class SpeakerOutputReplayNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=NODE_ID,
            display_name="NexusTools Internal Speaker Output Replay",
            category="NexusTools/Internal",
            description=(
                "Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Replays a paused Speaker "
                "Diarization result from disk with the Speaker and its ancestry absent."
            ),
            is_dev_only=True,
            inputs=[
                io.String.Input("generation_id", default="", tooltip="The immutable checkpoint generation to replay."),
                io.String.Input("manual_regions", optional=True, default="", tooltip="Committed Manual Selection regions to render onto the stored vocals instead of the stored segmentation."),
                io.String.Input("vocals_file", optional=True, default="", tooltip="Without a generation: the Speaker's vocals preview file (temp folder) to render the Manual Selection regions onto."),
                io.String.Input("non_vocals_file", optional=True, default="", tooltip="Without a generation: the Speaker's non_vocals preview file (temp folder)."),
            ],
            outputs=[
                io.Audio.Output(display_name="speaker_1"),
                io.Audio.Output(display_name="speaker_2"),
                io.Audio.Output(display_name="speaker_3"),
                io.Audio.Output(display_name="speaker_4"),
                io.Audio.Output(display_name="vocals"),
                io.Audio.Output(display_name="non_vocals"),
                io.Dict.Output(display_name="segments_info"),
                io.Int.Output(display_name="num_speakers"),
            ],
        )

    @classmethod
    def execute(cls, generation_id, manual_regions="", vocals_file="", non_vocals_file="") -> io.NodeOutput:
        if not generation_id:
            if not manual_regions:
                raise RuntimeError("NexusTools Speaker Continue replay: a replay from the Speaker preview files needs Manual Selection regions.")
            return _render_manual(_load_preview(vocals_file, VOCALS_PREVIEW_PREFIX), _load_preview(non_vocals_file, NON_VOCALS_PREVIEW_PREFIX), manual_regions)
        try:
            problem = store.verify_generation(generation_id)
            if problem is not None:
                raise store.SpeakerOutputError(f"Speaker Continue checkpoint {generation_id!r} is not usable ({problem})")
            data = store.load_generation(generation_id)
        except store.SpeakerOutputError as e:
            raise RuntimeError(f"NexusTools Speaker Continue replay: {e}") from e
        if manual_regions:
            return _render_manual(data["vocals"], data["non_vocals"], manual_regions)
        lanes = speaker_lanes_from_segments_info(data["vocals"], data["segments_info"])
        return io.NodeOutput(*lanes, data["vocals"], data["non_vocals"], data["segments_info"], data["num_speakers"])

    @classmethod
    def fingerprint_inputs(cls, generation_id, manual_regions="", vocals_file="", non_vocals_file=""):
        # ids are immutable, but a deleted-and-recaptured file must never be served from a stale cache entry: fold the file's identity in
        try:
            if not generation_id:
                stats = [os.stat(_preview_path(vocals_file, VOCALS_PREVIEW_PREFIX)), os.stat(_preview_path(non_vocals_file, NON_VOCALS_PREVIEW_PREFIX))]
                return "|".join(f"{st.st_mtime_ns}:{st.st_size}" for st in stats)
            st = os.stat(store.checkpoint_path(generation_id))
            return f"{st.st_mtime_ns}:{st.st_size}"
        except (OSError, RuntimeError, store.SpeakerOutputError):
            return "missing"
