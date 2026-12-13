"""Load Audio - NexusTools: one audio file from ComfyUI's input directory, with its regions and its FULL / TRIM / MERGE timeline.

The file list, the upload endpoint and the decoder are ComfyUI's own (the same as core Load Audio). `regions` (a JSON list of
{"start", "end"} in seconds, put in time order, never overlapping -- touching is fine -- refused, never repaired, when it is not) and
`timeline_mode` are socketless inputs driven by the waveform editor in web/nexustools_load_audio.js; no region = the whole source.
The timeline is the Mixer's track rule (nodes/audio_regions.py): FULL keeps the source timeline, silence outside the regions; TRIM keeps
the first region's start to the last region's end, internal gaps silent; MERGE puts the regions end to end. Without a region every mode
gives the whole source unchanged. Workflows saved with the former single selection (start / end) are migrated by the frontend: (0, 0)
-> no region, FULL; a real selection -> that one region, TRIM (the same samples as before).

Time -> sample rule: sample = floor(t * sample_rate + 0.5), clamped to [0, total], half-open. `seconds` is the emitted length;
`start_seconds` / `end_seconds` are where the emitted audio sits in the source: 0 / the source end in FULL, the first region's start /
the last region's end in TRIM and MERGE (MERGE's gaps are gone: `seconds` is then shorter than end - start).

The optional socket-only inputs `start_seconds` / `duration_seconds` replace the regions with ONE region: a connected start moves the
span of the regions (first start to last end, the whole source without a region) and keeps its length, a connected duration keeps its
start, both together define it completely; it is cut at the end of the file (no padding). The timeline mode applies to that region.

`audio` is ONE source: the file chosen in its list, or -- when its socket is linked -- any AUDIO (io.MultiType, the pattern core
Preview 3D uses for its model_file). execute() then gets the AUDIO dict instead of the file name; the same selection rules apply
to its waveform (every batch item, every channel, its own sample rate), and `filename` / `filename_ext` are "" (an AUDIO value
carries no file name). The workflow keeps the last chosen file name as the widget value while the socket is linked. A linked AUDIO is
also written to the temp folder (preview_audio.write_temp_preview) and reported in the UI result as `received`: the waveform of what the
run really received, since nothing about a linked source is known before it.

Output indexes are fixed. The first four are the V1 ones (saved workflows keep their links); the frontend only hides the
outputs after `filename` in its Standard mode, it never removes or reorders one. `left` / `right` are channels 0 / 1 of the
selection as mono AUDIO (a mono file gives the same channel to both); `audio` keeps every channel. No resampling, gain or mix.
"""

import av

import math
import os

import folder_paths
from comfy_api.latest import io
from comfy_extras.nodes_audio import load

from .audio_input import audio_input
from .audio_regions import active_samples, apply_regions, cut, parse_regions, selection_samples, track_pieces
from .preview_audio import write_temp_preview

_NODE_NAME = "Load Audio - NexusTools"
TIMELINE_MODES = ("full", "trim", "merge")


def source_info(path: str) -> dict:
    """Channel count and sample rate from the container header, without decoding (the waveform's MONO / STEREO label)."""
    with av.open(path) as container:
        if not container.streams.audio:
            raise ValueError("No audio stream found in the file.")
        stream = container.streams.audio[0]
        return {"channels": stream.channels, "sample_rate": stream.codec_context.sample_rate}


def effective_samples(start: float, end: float, start_seconds, duration_seconds, sample_rate: int, total: int) -> tuple[int, int]:
    """The waveform selection, overridden by the connected inputs (None = not connected); same rounding rule, cut at the file end."""
    first, last = selection_samples(start, end, sample_rate, total)
    length = last - first
    if start_seconds is not None:
        first = min(max(math.floor(start_seconds * sample_rate + 0.5), 0), total)
    if duration_seconds is not None:
        length = max(math.floor(duration_seconds * sample_rate + 0.5), 0)
    return first, min(first + length, total)


class LoadAudioNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        input_dir = folder_paths.get_input_directory()
        os.makedirs(input_dir, exist_ok=True)
        files = folder_paths.filter_files_content_types(os.listdir(input_dir), ["audio", "video"])
        return io.Schema(
            node_id="NexusTools_LoadAudio",
            display_name="Load Audio - NexusTools",
            category="NexusTools/Audio",
            search_aliases=["load audio", "import audio", "audio file", "trim audio"],
            inputs=[
                io.MultiType.Input(io.Combo.Input("audio", options=sorted(files)), types=[io.Audio],
                                   tooltip="An audio file from the ComfyUI input folder, or any AUDIO linked to this socket."),
                io.String.Input("regions", default="[]", socketless=True,
                                tooltip="The regions (JSON, seconds), set by the waveform. None: the whole source."),
                io.Combo.Input("timeline_mode", options=list(TIMELINE_MODES), default="full", socketless=True,
                               tooltip="FULL: the source timeline, silence outside the regions. TRIM: first region start to last region end, gaps kept. MERGE: the regions end to end."),
                io.Float.Input("start_seconds", optional=True, force_input=True,
                               tooltip="Region start (seconds). Replaces the regions with one region, the length of their span."),
                io.Float.Input("duration_seconds", optional=True, force_input=True,
                               tooltip="Region length (seconds). Replaces the regions with one region, from the start of their span."),
            ],
            outputs=[
                io.Audio.Output("audio"),
                io.String.Output("filename"),
                io.String.Output("filename_ext"),
                io.Float.Output("seconds", tooltip="Duration of the emitted audio, in seconds."),
                io.Audio.Output("left", tooltip="Channel 0 of the emitted audio as mono audio."),
                io.Audio.Output("right", tooltip="Channel 1 of the emitted audio as mono audio (channel 0 again for a mono file)."),
                io.Float.Output("start_seconds", tooltip="Where the emitted audio starts in the source, in seconds (0 in FULL)."),
                io.Float.Output("end_seconds", tooltip="Where the emitted audio ends in the source, in seconds (the source end in FULL)."),
                io.Float.Output("source_seconds", tooltip="Duration of the whole source (file or linked audio), in seconds."),
                io.Int.Output("channels", tooltip="Channel count of the source."),
                io.Int.Output("sample_rate", tooltip="Sample rate of the source."),
            ],
        )

    @classmethod
    def execute(cls, audio, regions, timeline_mode, start_seconds=None, duration_seconds=None) -> io.NodeOutput:
        ran = {}
        if isinstance(audio, str):
            path = folder_paths.get_annotated_filepath(audio)
            waveform, sample_rate = load(path)
            waveform = waveform.unsqueeze(0)
            name = os.path.basename(path)
        else:  # a linked AUDIO
            audio = audio_input(_NODE_NAME, audio)
            waveform, sample_rate = audio["waveform"], audio["sample_rate"]
            name = ""
        total = waveform.shape[-1]
        regions = parse_regions(regions, _NODE_NAME)
        if start_seconds is not None or duration_seconds is not None:
            span = (regions[0]["start"], regions[-1]["end"]) if regions else (0.0, 0.0)
            first, last = effective_samples(*span, start_seconds, duration_seconds, sample_rate, total)
            if last <= first:
                raise ValueError(f"{_NODE_NAME}: the selection starting at {first / sample_rate:.3f} s is empty or outside {name or 'the linked audio'} ({total / sample_rate:.3f} s). Check the waveform selection and the start_seconds / duration_seconds inputs.")
            regions = [{"start": first / sample_rate, "end": last / sample_rate}]
        source = {"waveform": waveform, "sample_rate": sample_rate}
        active = active_samples(source, regions)
        if not active:
            raise ValueError(f"{_NODE_NAME}: the regions hold no sample of {name or 'the linked audio'} ({total / sample_rate:.3f} s): they are empty or outside it. Check the waveform regions.")
        pieces = track_pieces(source, regions, timeline_mode, _NODE_NAME)
        emitted = cut(apply_regions(source, regions)["waveform"], pieces)  # [batch, channels, samples]
        if not isinstance(audio, str):  # a linked AUDIO
            # what the node received, for its waveform to show (nothing about a linked source is known before the run); written once
            # the run is known to succeed, so a refused selection leaves no file behind
            ran["received"] = {"filename": write_temp_preview(waveform, sample_rate), "subfolder": "", "type": "temp",
                               "channels": int(waveform.shape[1]), "sample_rate": sample_rate}
        channels = emitted.shape[1]
        return io.NodeOutput(
            {"waveform": emitted, "sample_rate": sample_rate},
            os.path.splitext(name)[0],
            name,
            emitted.shape[-1] / sample_rate,
            {"waveform": emitted[:, 0:1], "sample_rate": sample_rate},
            {"waveform": emitted[:, 1:2] if channels > 1 else emitted[:, 0:1], "sample_rate": sample_rate},
            pieces[0][0] / sample_rate,
            pieces[-1][1] / sample_rate,
            total / sample_rate,
            channels,
            sample_rate,
            # the active span (the region the timing inputs gave, when their value is only known at execution), for the waveform to show
            ui={"nexustools_load_audio": [{"start": active[0][0] / sample_rate, "end": active[-1][1] / sample_rate, **ran}]},
        )

    @classmethod
    def fingerprint_inputs(cls, audio=None, regions="[]", timeline_mode="full", start_seconds=None, duration_seconds=None):
        if audio is None:  # linked: only constants reach this, the upstream node's own cache decides
            return None
        st = os.stat(folder_paths.get_annotated_filepath(audio))
        return f"{st.st_mtime_ns}:{st.st_size}"
