"""Endpoint of the Video Compare - NexusTools Pause (nodes/video_compare.py):

    POST /nexustools/video_compare/sessions/status   {"tokens": [...]}   (also /api/nexustools/...)
        200 {"alive": [...]}: the tokens whose session is still kept (a Send can still be queued); 400 for anything else.
"""

from .video_compare import alive

SESSIONS_PATH = "/nexustools/video_compare/sessions/status"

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

    @instance.routes.post(SESSIONS_PATH)
    async def video_compare_sessions(request):
        try:
            body = await request.json()
        except ValueError:
            body = None
        tokens = body.get("tokens") if isinstance(body, dict) else None
        if not isinstance(tokens, list) or not all(isinstance(t, str) for t in tokens):
            return web.json_response({"error": "invalid request"}, status=400)
        return web.json_response({"alive": alive(tokens)})

    _registered = True
