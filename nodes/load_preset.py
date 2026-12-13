"""Load & Save Preset - NexusTools (node id NexusTools_LoadPreset, kept for saved workflows): a Mixer Track preset (the Mixer's track_N_preset type), a Mixer Master preset (its master_preset type),
or a general preset (its `preset` type: a Mixer preset -- every track and the master -- or a Voice Changer preset -- its three sections with
their Speed and Pitch, Auto / Manual and Stereo Position --, the Mixer's and the Voice Changer's `preset` sockets) from JSON text: its
preset_kind decides which output carries it. The other outputs are ExecutionBlockers with the reason: unconnected they do nothing,
connected they stop the run there with that message.

`track_source` / `master_source` / `mixer_source` (Save mode) are linked to a Mixer's (or Voice Changer's) track_N_preset / master_preset /
preset output, for the browser only: there the node shows those settings live and saves them to a file (web/nexustools_load_preset.js).
They are never read here -- the one deliberate exception to "a node exposes only inputs it reads" -- and a node in Save mode has no output
connected, so it never runs.

The text is the connected `text` STRING when it is linked, else the node's own editor (the hidden `editor` widget, edited in
web/nexustools_load_preset.js). It is read with the Mixer's own parser (nodes/mixer.py parse_preset; a Voice Changer preset with
nodes/voice_changer.py parse_voice_changer_preset): older schemas are migrated, anything
else is refused with its reason -- an empty text, invalid JSON or an invalid preset fails the run, never a partial preset.
"""

import json

from comfy_api.latest import io
from comfy_execution.graph_utils import ExecutionBlocker

from .mixer import MASTER_KIND, MIXER_KIND, SCHEMA_VERSION, TRACK_KIND, VC_KIND, MasterPreset, MixerPreset, PresetError, TrackPreset, parse_preset
from .voice_changer import parse_voice_changer_preset

_NODE_NAME = "Load & Save Preset - NexusTools"
UI_KEY = "nexustools_load_preset"
OUTPUTS = ("track_preset_out", "master_preset_out", "preset_out")  # in the outputs' order (saved workflows link to them by index)
# each preset_kind's name and the output that carries it
KINDS = {TRACK_KIND: ("Mixer Track preset", 0), MASTER_KIND: ("Mixer Master preset", 1), MIXER_KIND: ("general Mixer preset", 2), VC_KIND: ("Voice Changer preset", 2)}


def read_preset(text: str) -> dict:
    """The normalized current Mixer Track, Master, general or Voice Changer preset `text` holds (its preset_kind says which; anything else is
    read as a Track preset); ValueError says why it is not one."""
    if not text.strip():
        raise ValueError(f"{_NODE_NAME}: the JSON is empty. Write, paste or load a Mixer Track, Master or general preset or a Voice Changer preset (or use Template).")
    try:
        raw = json.loads(text)
    except json.JSONDecodeError as e:
        raise ValueError(f"{_NODE_NAME}: invalid JSON: {e}.") from None
    kind = raw.get("preset_kind") if isinstance(raw, dict) and raw.get("preset_kind") in KINDS else TRACK_KIND
    try:
        return parse_voice_changer_preset(raw) if kind == VC_KIND else parse_preset(raw, kind)
    except PresetError as e:
        raise ValueError(f"{_NODE_NAME}: invalid {KINDS[kind][0]}: {e}.") from None


class LoadPresetNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_LoadPreset",
            display_name="Load & Save Preset - NexusTools",
            category="NexusTools/Audio",
            search_aliases=["preset", "json", "mixer preset", "track preset", "master preset", "general preset", "voice changer preset", "load preset", "save preset"],
            description="Load: a Mixer Track, Master or general preset or a Voice Changer preset from JSON (preset_json, else the node's own editor) -- "
                        "a Track preset comes out of track_preset_out (for a Mixer's track_N_preset), a Master preset out of master_preset_out, a "
                        "general Mixer preset (every track and the master) or a Voice Changer preset (its sections with Speed and Pitch, Auto / "
                        "Manual, Stereo Position) out of preset_out, for a Mixer's or a Voice Changer's preset. Save: master_preset_in / "
                        "track_preset_in / preset_in linked to a Mixer or a Voice Changer shows those settings live and saves them to a file.",
            # Socket ids are the historical ones (saved workflows link to them; the frontend restores inputs by id and outputs by index), the
            # general preset's after them; what the node shows is display_name, and the browser draws the outputs Master first (web/nexustools_load_preset.js).
            inputs=[
                # Save mode, read by the browser only (see the module docstring)
                MasterPreset.Input("master_source", display_name="master_preset_in", optional=True,
                                   tooltip="Save mode: a Mixer's master_preset output. The node shows the master's settings live; Save writes them to a file."),
                TrackPreset.Input("track_source", display_name="track_preset_in", optional=True,
                                  tooltip="Save mode: a Mixer's track_N_preset output. The node shows that track's settings live; Save writes them to a file."),
                io.String.Input("text", display_name="preset_json", optional=True, force_input=True,
                                tooltip="Only a NexusTools Mixer Track, Master or general preset (preset_kind nexustools_mixer_track, nexustools_mixer_master or "
                                        f"nexustools_mixer, schema 1 to {SCHEMA_VERSION}) or a Voice Changer preset (nexustools_voice_changer) as JSON text, checked "
                                        "with the Mixer's and the Voice Changer's rules. While connected it is the JSON the node reads (its editor is read-only)."),
                io.String.Input("editor", default="", socketless=True, tooltip="The node's own JSON (its editor)."),
                MixerPreset.Input("mixer_source", display_name="preset_in", optional=True,
                                  tooltip="Save mode: a Mixer's preset output (every track and the master) or a Voice Changer's (its complete settings, Speed, Pitch, "
                                          "Auto / Manual and Stereo Position included). The node shows them live; Save writes them to a file."),
            ],
            outputs=[TrackPreset.Output("preset", display_name="track_preset_out", tooltip="The Mixer Track preset, normalized to the current schema (a Track preset JSON only)."),
                     MasterPreset.Output("master_preset", display_name="master_preset_out", tooltip="The Mixer Master preset, normalized to the current schema (a Master preset JSON only)."),
                     MixerPreset.Output("mixer_preset", display_name="preset_out",
                                        tooltip="The general Mixer preset or the Voice Changer preset of the JSON, normalized: for a Mixer's or Voice Changer's preset input.")],
        )

    @classmethod
    def execute(cls, editor: str, text: str | None = None, track_source=None, master_source=None, mixer_source=None) -> io.NodeOutput:
        preset = read_preset(editor if text is None else text)
        name, slot = KINDS[preset["preset_kind"]]
        outputs = [preset if i == slot else ExecutionBlocker(f"{_NODE_NAME}: its JSON is a {name}: connect its {OUTPUTS[slot]} output, not {other}.")
                   for i, other in enumerate(OUTPUTS)]
        # the connected text, shown in the editor once the run has it
        return io.NodeOutput(*outputs, ui=None if text is None else {UI_KEY: [{"text": text}]})
