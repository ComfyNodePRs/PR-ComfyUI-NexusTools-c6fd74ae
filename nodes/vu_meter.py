"""VU Meter - NexusTools: an analog VU meter of a Mixer strip, display only.

Its input is a Mixer VU output (track_N_vu / master_vu: a meter source, nodes/mixer.py meter_source). Everything it shows is live, in the
browser (web/nexustools_vu_meter.js): the needle follows the levels the Mixer's own strip meter reads while the Mixer plays. It has no output
and is not an output node, so a run never executes it: it takes no audio, saves nothing and changes no sound.
"""

from comfy_api.latest import io

from .mixer import MeterSource


class VUMeterNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_VUMeter",
            display_name="VU Meter - NexusTools",
            category="NexusTools/Audio",
            search_aliases=["vu", "vu meter", "meter", "level meter", "analog meter", "needle"],
            description="An analog VU meter of a Mixer strip (connect a Mixer VU output): one dial for a mono track, two (L / R) for a stereo one "
                        "or the master. It moves while the Mixer plays; display only, it never changes the sound.",
            inputs=[MeterSource.Input("source", optional=True, tooltip="A Mixer VU output: the track or the master to show.")],
            outputs=[],
        )

    @classmethod
    def execute(cls, source=None) -> io.NodeOutput:
        return io.NodeOutput()
