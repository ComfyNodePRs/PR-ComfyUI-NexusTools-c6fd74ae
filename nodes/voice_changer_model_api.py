"""Model-status endpoint for the Voice Changer Model Loader's on-node warning.

    GET /nexustools/voice_changer/model?name=<model_name>      (also reachable as /api/nexustools/...)

Answers {"problem": text or null} from the very check prompt validation runs (load_voice_changer_model.model_problem):
read-only, no hashing, no downloads.
"""

from .load_voice_changer_model import model_problem

ROUTE_PATH = "/nexustools/voice_changer/model"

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
    async def get_voice_changer_model(request):
        return web.json_response({"problem": model_problem(request.query.get("name", ""))}, headers={"Cache-Control": "no-store"})

    _registered = True
