"""Model-status endpoint for the Diarization Models Loader UI.

    GET /nexustools/diarization/models      (also reachable as /api/nexustools/...)

Returns the catalogue with its CURRENT availability, computed by the very same Python code
the loader node uses (diarization_models.catalogue_status_payload) -- so the frontend never
duplicates a file name, a label or a rule. Read-only: no filesystem writes, no downloads, no
absolute paths (only the catalogue's relative names) and nothing about any workflow.
"""

from .diarization_models import catalogue_status_payload

ROUTE_PATH = "/nexustools/diarization/models"

_registered = False


def register_routes() -> None:
    """Registers the route once. Called from the extension's on_load; a no-op outside a
    running ComfyUI server (tests, tooling)."""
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
    async def get_diarization_models(request):
        # Availability changes while ComfyUI runs (a file is installed, a package is
        # added): never let a browser or proxy serve a stale answer.
        return web.json_response(catalogue_status_payload(), headers={"Cache-Control": "no-store"})

    _registered = True
