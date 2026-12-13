"""What the frontend lets go of when a gate node is deleted, or its workflow closed (web/nexustools_pause.js forgetResults), and what Clear
Results - NexusTools clears (web/nexustools_clear_results.js):

    POST /nexustools/results/forget   {"owners": ["<workflow id>|<node id>", ...], "clear": false}   (also /api/nexustools/...)
        200 {"owners": n}: each owner's Continue records (Mixer, Voice Changer, Preview Audio, Save Audio, Save Video) and Video Compare
        sessions are dropped -- never one a queued Continue or Send names, never a saved file, never a preview (the temp folder's rule).
        "clear": true (Clear Results): refused with 409 while a prompt runs or waits; each owner's results generation is bumped too
        (checkpoint_files.generation), so its node runs afresh at its workflow's next Run. A clear owner may name a subgraph node
        ("<workflow id>|<instance>:<inner>").
        400 for anything else.

An owner only names entries of the nodes' own registries (no path is ever built from it): another workflow's are another owner's.
"""

import re

from . import mixer, preview_audio, save_audio, save_video, video_compare, voice_changer
from .checkpoint_files import bump

FORGET_PATH = "/nexustools/results/forget"
MAX_OWNERS = 64
_OWNER = re.compile(r"[^|]{0,128}\|\d{1,12}")
_CLEAR_OWNER = re.compile(r"[^|]{0,128}\|\d{1,12}(?::\d{1,12}){0,8}")

_registered = False


def forget(owners: list[str]) -> None:
    for owner in owners:
        for module in (mixer, voice_changer, preview_audio, save_audio, save_video, video_compare):
            module.forget(owner)


def clear(owners: list[str]) -> None:
    forget(owners)
    for owner in owners:
        bump(owner)


def _busy(server) -> bool:
    running, pending = server.prompt_queue.get_current_queue_volatile()
    return bool(running or pending)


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

    @instance.routes.post(FORGET_PATH)
    async def results_forget(request):
        try:
            body = await request.json()
        except ValueError:
            body = None
        owners = body.get("owners") if isinstance(body, dict) else None
        clearing = isinstance(body, dict) and body.get("clear") is True
        shape = _CLEAR_OWNER if clearing else _OWNER
        if not isinstance(owners, list) or len(owners) > MAX_OWNERS or not all(isinstance(o, str) and shape.fullmatch(o) for o in owners):
            return web.json_response({"error": "invalid request"}, status=400)
        if not clearing:
            forget(owners)
        elif _busy(instance):
            return web.json_response({"error": "A workflow is running or queued: wait for it to finish."}, status=409)
        else:
            clear(owners)
        return web.json_response({"owners": len(owners)})

    _registered = True
