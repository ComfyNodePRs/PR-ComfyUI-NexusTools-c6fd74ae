"""Duration Seconds - NexusTools: a FLOAT, a duration in seconds.

The same node as Start Seconds (nodes/start_seconds.py: modes, value_in) with a duration's defaults; web/nexustools_seconds.js draws both.
"""

from comfy_api.latest import io

from .start_seconds import StartSecondsNexusTools, seconds_inputs


class DurationSecondsNexusTools(StartSecondsNexusTools):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_DurationSeconds",
            display_name="Duration Seconds - NexusTools",
            category="NexusTools/Utils",
            search_aliases=["duration seconds", "length seconds", "duration", "float"],
            inputs=seconds_inputs(5.0, "Duration, in seconds."),
            outputs=[io.Float.Output("duration_seconds")],
        )
