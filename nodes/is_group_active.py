"""Is Group Active - NexusTools: a BOOLEAN `status` that tells whether the observed standard ComfyUI groups are all active, read-only.

The backend knows nothing about groups: web/nexustools_is_group_active.js computes the answer from the node's own graph when the prompt is
built (the hidden `active` widget's serializeValue) and this node returns it unchanged. A changed answer is a changed input, so the cache
follows it.
"""

from comfy_api.latest import io


class IsGroupActiveNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_IsGroupActive",
            display_name="Is Group Active - NexusTools",
            category="NexusTools/Utils",
            search_aliases=["group active", "group state", "group muted", "group bypassed", "boolean"],
            description="Outputs whether all the groups observed on the node are active. It only reads them: it never mutes, bypasses or activates anything.",
            inputs=[io.Boolean.Input("active", default=False, socketless=True, tooltip="Set by the node when the workflow is queued.")],
            outputs=[io.Boolean.Output("status", tooltip="True when every observed group is active (inverted by Inverse); false when none is observed.")],
        )

    @classmethod
    def execute(cls, active) -> io.NodeOutput:
        return io.NodeOutput(active)
