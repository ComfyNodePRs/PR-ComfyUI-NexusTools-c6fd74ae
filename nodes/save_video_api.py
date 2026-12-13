"""Endpoints of the Save Video - NexusTools player.

    POST /nexustools/save_video/open      {"filename": ..., "subfolder": ..., "type": "output" | "temp"}   (also /api/nexustools/...)
    POST /nexustools/save_video/discard   {"preview": {"filename": ..., "subfolder": ...} | null, "timeline": <file name> | null}

open: opens a video the node saved with the default application of the machine running ComfyUI. Only .mp4 / .mkv files that exist
inside the output or temp directory are opened; the program is started directly (no shell), so nothing in the request is
ever interpreted as a command.

discard: a result the node no longer shows (a newer run replaced it, the node was deleted) lets go of its temporary files: the editable
source kept beside a Pause's preview (.<preview>.nexustools_source.mkv) and the uncut video its player showed the regions on
(nexustools_save_video_source_*.mp4|mkv, temp folder root). Only those two names, in the temp folder, are ever removed; the preview and its
record stay (ComfyUI clears the temp folder at startup).
"""

import os
import re
import subprocess
import sys

import folder_paths

ROUTE_PATH = "/nexustools/save_video/open"
DISCARD_PATH = "/nexustools/save_video/discard"
_OPENABLE = (".mp4", ".mkv")
SOURCE_SUFFIX = ".nexustools_source"  # a Pause's editable source, beside its preview: .<preview file>.nexustools_source.mkv
TIMELINE_PREFIX = "nexustools_save_video_source_"  # the uncut video a cut file's player shows the regions on, in the temp folder root
_TIMELINE_NAME = re.compile(rf"^{TIMELINE_PREFIX}[\w-]+\.(mp4|mkv)$")

_registered = False


def resolve_video(filename: str, subfolder: str, folder_type: str) -> str | None:
    """The absolute path of a saved video, or None when the request names anything else."""
    if folder_type not in ("output", "temp") or not isinstance(filename, str) or not isinstance(subfolder, str):
        return None
    base = folder_paths.get_directory_by_type(folder_type)
    path = os.path.abspath(os.path.join(base, subfolder, filename))
    if os.path.splitext(path)[1].lower() not in _OPENABLE or not folder_paths.is_within_directory(base, path) or not os.path.isfile(path):
        return None
    return path


def discard(preview, timeline) -> list[str]:
    """Removes the temporary files of a result the node let go of (see the module docstring). Returns the files removed."""
    temp = folder_paths.get_temp_directory()
    paths = []
    if isinstance(preview, dict):
        path = resolve_video(preview.get("filename"), preview.get("subfolder", ""), "temp")
        if path:
            paths.append(os.path.join(os.path.dirname(path), f".{os.path.basename(path)}{SOURCE_SUFFIX}.mkv"))
    if isinstance(timeline, str) and _TIMELINE_NAME.match(timeline):
        paths.append(os.path.join(temp, timeline))
    removed = []
    for path in paths:
        if os.path.isfile(path):
            os.remove(path)
            removed.append(os.path.basename(path))
    return removed


def open_with_default_app(path: str) -> None:
    if sys.platform == "win32":
        os.startfile(path)
    else:
        subprocess.Popen(["open" if sys.platform == "darwin" else "xdg-open", path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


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

    @instance.routes.post(ROUTE_PATH)
    async def open_saved_video(request):
        try:
            body = await request.json()
        except ValueError:
            body = None
        if not isinstance(body, dict):
            return web.json_response({"error": "invalid request"}, status=400)
        path = resolve_video(body.get("filename"), body.get("subfolder", ""), body.get("type"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            open_with_default_app(path)
        except OSError as e:  # no application registered for the file type, or xdg-open missing
            return web.json_response({"error": str(e)}, status=500)
        return web.json_response({"ok": True})

    @instance.routes.post(DISCARD_PATH)
    async def discard_results(request):
        try:
            body = await request.json()
        except ValueError:
            body = None
        if not isinstance(body, dict):
            return web.json_response({"error": "invalid request"}, status=400)
        try:
            return web.json_response({"removed": discard(body.get("preview"), body.get("timeline"))})
        except OSError as e:  # in use (Windows) or already gone: nothing else to do
            return web.json_response({"error": str(e)}, status=500)

    _registered = True
