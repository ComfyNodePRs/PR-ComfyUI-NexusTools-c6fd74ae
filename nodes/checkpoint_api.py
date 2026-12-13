"""The status / discard endpoints the two checkpoint stores share (audio_checkpoint_api.py, speaker_output_api.py): each API module passes
its own paths, its store's functions and its store's error class; the JSON, the status codes and the limits are the same for both.

    POST <status path>    {"ids": [generation ids], "verify": false}  ->  {"present": {id: bool}, "invalid": [...]}
                          with "verify": true also {"valid": {id: bool}, "problems": {id: reason}} (reads each file once)
    POST <discard path>   {"ids": [generation ids]}  ->  {"deleted": [...], "absent": [...], "failed": {id: message}, "invalid": [...]}
"""

MAX_IDS = 64


def status_ids(ids, exists, verify_generation, error, temp_dir=None, verify=False) -> dict:
    present, invalid, valid, problems = {}, [], {}, {}
    for gid in ids:
        try:
            present[gid] = exists(gid, temp_dir)
            if verify:
                problem = verify_generation(gid, temp_dir)
                valid[gid] = problem is None
                if problem is not None:
                    problems[gid] = problem
        except error:
            invalid.append(gid if isinstance(gid, str) else repr(gid))
    out = {"present": present, "invalid": invalid}
    if verify:
        out.update({"valid": valid, "problems": problems})
    return out


def discard_ids(ids, delete, error, label, log, temp_dir=None, busy=frozenset()) -> dict:
    """A failed delete is logged on `log`, the API module's own logger. An id in `busy` (a queued or running replay reads it) is not deleted:
    it is reported failed, for the page to try again later."""
    deleted, absent, failed, invalid = [], [], {}, []
    for gid in ids:
        if gid in busy:
            failed[gid] = "a queued run reads it"
            continue
        try:
            (deleted if delete(gid, temp_dir) else absent).append(gid)
        except error:
            invalid.append(gid if isinstance(gid, str) else repr(gid))
        except OSError as e:
            failed[gid] = f"{type(e).__name__}: {e}"
            log.warning(f"[NexusTools] could not delete {label} %s: %s", gid, e)
    return {"deleted": deleted, "absent": absent, "failed": failed, "invalid": invalid}


def register_routes(status_path, discard_path, status, discard) -> bool:
    """Registers the two routes; False (nothing registered) outside a running ComfyUI server: tests, tooling.
    `status(ids, verify=...)` and `discard(ids)` are the API module's own status_ids / discard_ids."""
    try:
        from aiohttp import web
        from server import PromptServer
    except Exception:
        return False
    instance = getattr(PromptServer, "instance", None)
    if instance is None:
        return False

    async def _body(request):
        try:
            body = await request.json()
            ids = body.get("ids") if isinstance(body, dict) else None
        except Exception:
            return None, False
        if not isinstance(ids, list) or len(ids) > MAX_IDS:
            return None, False
        return ids, body.get("verify") is True

    @instance.routes.post(status_path)
    async def post_status(request):
        ids, verify = await _body(request)
        if ids is None:
            return web.json_response({"error": "expected {\"ids\": [...]} (at most %d)" % MAX_IDS}, status=400)
        return web.json_response(status(ids, verify=verify), headers={"Cache-Control": "no-store"})

    @instance.routes.post(discard_path)
    async def post_discard(request):
        ids, _ = await _body(request)
        if ids is None:
            return web.json_response({"error": "expected {\"ids\": [...]} (at most %d)" % MAX_IDS}, status=400)
        return web.json_response(discard(ids), headers={"Cache-Control": "no-store"})

    return True
