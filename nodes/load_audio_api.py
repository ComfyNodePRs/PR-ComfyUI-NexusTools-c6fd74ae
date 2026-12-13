"""Source-info endpoint for the Load Audio - NexusTools waveform label (MONO / STEREO / N CHANNELS · kHz).

    GET /nexustools/load_audio/info?filename=<input file name>      (also reachable as /api/nexustools/...)

Reads the container header of a file from the ComfyUI input directory (load_audio.source_info): read-only, no decoding,
resolved and contained by folder_paths exactly like the node's own load.
"""

import folder_paths

from .load_audio import source_info

ROUTE_PATH = "/nexustools/load_audio/info"

_registered = False


def register_routes() -> None:
    """Registers the route once. Called from the extension's on_load; a no-op outside a running ComfyUI server."""
    global _registered
    if _registered:
        return
    try:
        from aiohttp import web
        from server import PromptServer
    except Exception:
        return
    instance = getattr(PromptServer, "instance", None)
    if instance is None:
        return

    @instance.routes.get(ROUTE_PATH)
    async def get_load_audio_info(request):
        name = request.query.get("filename", "")
        if not name or not folder_paths.exists_annotated_filepath(name):
            return web.json_response({"error": "not found"}, status=404)
        try:
            info = source_info(folder_paths.get_annotated_filepath(name))
        except Exception as e:  # not decodable as audio: the label is simply not shown
            return web.json_response({"error": str(e)}, status=415)
        return web.json_response(info, headers={"Cache-Control": "no-store"})

    _registered = True
