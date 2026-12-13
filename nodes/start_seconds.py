"""Start Seconds - NexusTools: a FLOAT, a start time in seconds.

The value is the node's `value` widget; web/nexustools_seconds.js draws it as preset buttons, a slider or a plain field (its Display mode,
a node property). Its slider range and presets are presentation settings (node properties), never sent to the backend, so the widget
accepts any value >= 0. Load Audio - NexusTools reads `value` before a run to preview its selection (web/nexustools_load_audio.js:
CONSTANT_FLOAT_NODES).

`mode` (hidden, the Display mode as the browser writes it at every change) decides where the output comes from:
  buttons / slider  the `value` widget. `value_in` is never requested, so whatever is linked to it does not run.
  input             `value_in` when it is connected, else the `value` widget (the field).
An API prompt without `mode` is "buttons": the value widget, as before `mode` existed. `value_in` is lazy and optional: requested only in
Input mode.
"""

from comfy_api.latest import io

MODES = ["buttons", "slider", "input"]
MISSING = object()


def seconds_inputs(default: float, tooltip: str) -> list:
    return [
        io.Float.Input("value", default=default, min=0.0, max=1e7, step=0.001, socketless=True, tooltip=tooltip),
        io.Float.Input("value_in", optional=True, force_input=True, lazy=True,
                       tooltip="Display mode Input: when connected, this value is the output. Buttons / Slider: ignored and never run."),
        # optional and last: workflows and API prompts written before it still run (Buttons)
        io.Combo.Input("mode", options=MODES, default="buttons", optional=True, socketless=True, tooltip="The node's Display mode, set by the node."),
    ]


class StartSecondsNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_StartSeconds",
            display_name="Start Seconds - NexusTools",
            category="NexusTools/Utils",
            search_aliases=["start seconds", "start time", "offset seconds", "float"],
            inputs=seconds_inputs(0.0, "Start time, in seconds."),
            outputs=[io.Float.Output("start_seconds")],
        )

    @classmethod
    def check_lazy_status(cls, value, value_in=MISSING, mode="buttons"):
        return ["value_in"] if mode == "input" and value_in is None else []

    @classmethod
    def execute(cls, value, value_in=MISSING, mode="buttons") -> io.NodeOutput:
        return io.NodeOutput(value_in if mode == "input" and value_in is not MISSING else value)
