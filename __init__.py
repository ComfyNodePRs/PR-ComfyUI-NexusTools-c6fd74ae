import asyncio

from typing_extensions import override
from comfy_api.latest import ComfyExtension, io

from .nodes import NODE_LIST
from .nodes.diarization_models_api import register_routes
from .nodes.audio_checkpoint_api import register_routes as register_audio_checkpoint_routes
from .nodes.speaker_output_api import register_routes as register_speaker_output_routes
from .nodes.load_audio_api import register_routes as register_load_audio_routes
from .nodes.save_video_api import register_routes as register_save_video_routes
from .nodes.load_video_api import register_routes as register_load_video_routes
from .nodes.video_frame_extractor_api import register_routes as register_video_frame_extractor_routes
from .nodes.video_compare_api import register_routes as register_video_compare_routes
from .nodes.help_api import register_routes as register_help_routes
from .nodes.voice_changer_model_api import register_routes as register_voice_changer_model_routes
from .nodes.regions_generator import register_prompt_handler as register_regions_prompt_handler
from .nodes.regions_assembler import cleanup_expired as cleanup_expired_regions, register_cache_routes as register_regions_cache_routes
from .nodes.results_api import register_routes as register_results_routes

WEB_DIRECTORY = "./web"


class NexusToolsExtension(ComfyExtension):
    @override
    async def on_load(self) -> None:
        # Phase 5B: the read-only model-status endpoint used by the Diarization Models Loader UI.
        register_routes()
        # Phase 6D-E1: status / discard endpoints of the internal Audio Checkpoint lifecycle.
        register_audio_checkpoint_routes()
        # Phase 6D-F1.1: status / discard endpoints of the Speaker Continue checkpoint lifecycle (independent of the audio boundary checkpoint).
        register_speaker_output_routes()
        # Load Audio: the source channel count / sample rate shown under its waveform.
        register_load_audio_routes()
        # Save Video: Open, from its player, a video it saved with the system's default application.
        register_save_video_routes()
        # Load Video: the streaming upload of a video above ComfyUI's --max-upload-size (its web module picks the route from the file size).
        register_load_video_routes()
        # Video Frame Extractor: the source's frame count and regions, and one frame as a thumbnail, for its live preview.
        register_video_frame_extractor_routes()
        # Video Compare: the Send decision of a run waiting in Pause, and the runs waiting now (a reload shows their Send again).
        register_video_compare_routes()
        # Help: the installed pack version and the localized Help pages present, for the Help window's footer and languages.
        register_help_routes()
        # Voice Changer Model Loader: why its selected model cannot load (missing, incomplete, none installed), for its on-node warning.
        register_voice_changer_model_routes()
        # Regions Generator: every queued prompt (browser or API) gets each Generator's h3_chain, the nodes that make its clips.
        register_regions_prompt_handler()
        # Regions Assembler: its kept clips' size and Flush Cache; and, before any prompt runs, the clips past their retention removed.
        register_regions_cache_routes()
        # Mixer, Voice Changer, Preview Audio, Save Audio, Save Video, Video Compare: a deleted node's (a closed workflow's) Continue records and sessions let go of.
        register_results_routes()
        await asyncio.to_thread(cleanup_expired_regions)

    @override
    async def get_node_list(self) -> list[type[io.ComfyNode]]:
        return NODE_LIST


async def comfy_entrypoint() -> NexusToolsExtension:
    return NexusToolsExtension()
