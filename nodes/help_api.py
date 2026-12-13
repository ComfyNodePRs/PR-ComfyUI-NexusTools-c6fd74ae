"""Help information endpoint for the NexusTools Help window (web/nexustools_help.js).

    GET /nexustools/help/info      (also reachable as /api/nexustools/...)

    {"version": "0.1.0", "translations": {"nodes/NexusTools_SpeakerDiarization": ["fr_FR", "it_IT"], ...}}

`version` is the installed pack's own, read from pyproject.toml (the one place it is written); `translations` lists, per Help document, the
localized pages that exist besides en_US: dropping web/docs/<id>/<locale>.md in place is all a translation needs. Read-only: no filesystem
writes, no absolute paths, nothing about any workflow.

    GET /nexustools/help/file/README.md                  (or THIRD_PARTY_NOTICES.md)

The pack's own README.md and THIRD_PARTY_NOTICES.md, as they are on disk: ComfyUI serves only web/ to the browser, and these files stay the
one official source the Help shows. Only the names of ROOT_FILES are served; anything else is a 404.
"""

import os
import re

ROUTE_PATH = "/nexustools/help/info"
FILE_ROUTE_PATH = "/nexustools/help/file"
ROOT_FILES = ("README.md", "THIRD_PARTY_NOTICES.md")
_PACK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_DOCS = os.path.join(_PACK, "web", "docs")
_LOCALE_FILE = re.compile(r"^([a-z]{2}_[A-Z]{2})\.md$")

_registered = False


def pack_version() -> str:
    """The [project] version of pyproject.toml ("" when it cannot be read)."""
    try:
        with open(os.path.join(_PACK, "pyproject.toml"), encoding="utf-8") as f:
            text = f.read()
    except OSError:
        return ""
    project = re.search(r"^\[project\]\s*$(.*?)(?=^\[|\Z)", text, re.M | re.S)
    match = project and re.search(r'^version\s*=\s*"([^"]+)"', project.group(1), re.M)
    return match.group(1) if match else ""


def help_translations() -> dict:
    """{document id: [locale, ...]} of the localized pages under web/docs (en_US, the source, is not listed)."""
    found = {}
    for root, _dirs, files in os.walk(_DOCS):
        locales = sorted(m.group(1) for m in map(_LOCALE_FILE.match, files) if m and m.group(1) != "en_US")
        if locales:
            found[os.path.relpath(root, _DOCS).replace(os.sep, "/")] = locales
    return found


def root_file(name: str):
    """The text of one of ROOT_FILES, read at the pack's root; None for any other name."""
    if name not in ROOT_FILES:
        return None
    with open(os.path.join(_PACK, name), encoding="utf-8") as f:
        return f.read()


def register_routes() -> None:
    """Registers the route once. Called from the extension's on_load; a no-op outside a running ComfyUI server (tests, tooling)."""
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
    async def get_help_info(request):
        # a translation dropped in while ComfyUI runs shows at the next opening of Help
        return web.json_response({"version": pack_version(), "translations": help_translations()}, headers={"Cache-Control": "no-store"})

    @instance.routes.get(FILE_ROUTE_PATH + "/{name}")
    async def get_help_file(request):
        text = root_file(request.match_info["name"])
        if text is None:
            return web.Response(status=404)
        return web.Response(text=text, content_type="text/markdown", charset="utf-8", headers={"Cache-Control": "no-store"})

    _registered = True
