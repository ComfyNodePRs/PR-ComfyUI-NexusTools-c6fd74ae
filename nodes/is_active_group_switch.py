"""Is Active Group Switch - NexusTools: outputs input_A when the observed groups are active, else input_B, unchanged.

The groups are read by the browser exactly as for Is Group Active (web/nexustools_is_group_active.js serializes the hidden `active` widget
at Queue time), so a changed group state is a changed input and the cache follows it. Both inputs are lazy: only the chosen one is
requested. They are optional because a branch in a muted group reaches the prompt without its link.
"""

from comfy_api.latest import io

MISSING = object()


class IsActiveGroupSwitchNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        template = io.MatchType.Template("switch")
        return io.Schema(
            node_id="NexusTools_IsActiveGroupSwitch",
            display_name="Is Active Group Switch - NexusTools",
            category="NexusTools/Utils",
            search_aliases=["group switch", "switch", "if", "else", "branch", "group active", "group muted", "group bypassed"],
            description="Outputs input_A when all the groups observed on the node are active, otherwise input_B. Only the chosen input is evaluated. It only reads the groups.",
            inputs=[
                io.Boolean.Input("active", default=False, socketless=True, tooltip="Set by the node when the workflow is queued."),
                io.MatchType.Input("input_A", template=template, lazy=True, optional=True, tooltip="Output when the observed groups are active."),
                io.MatchType.Input("input_B", template=template, lazy=True, optional=True, tooltip="Output when they are not."),
            ],
            outputs=[io.MatchType.Output(template=template, id="output", display_name="output")],
        )

    @classmethod
    def check_lazy_status(cls, active, input_A=MISSING, input_B=MISSING):
        if active and input_A is None:
            return ["input_A"]
        if not active and input_B is None:
            return ["input_B"]
        return []

    @classmethod
    def execute(cls, active, input_A=MISSING, input_B=MISSING) -> io.NodeOutput:
        name, selected = ("input_A", input_A) if active else ("input_B", input_B)
        if selected is MISSING:
            raise ValueError(f"Is Active Group Switch: the groups are {'active' if active else 'inactive'} but {name} is not connected (or its node is muted).")
        return io.NodeOutput(selected)
