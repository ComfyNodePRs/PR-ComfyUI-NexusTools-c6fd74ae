"""Endpoints of Video Frame Extractor - NexusTools: what its preview shows of the original source of the Load Video connected to it (read only,
the work in a thread, off the server's loop), and its export.

    GET /nexustools/video_frame_extractor/source?filename=<input video>[&region=<Load Video's region JSON>]
    200 {"version", "frames", "fps", "duration", "width", "height", "times" (seconds of each frame, VFR only, else null),
         "regions": [[first, last) source frames of each region (touching ones joined)],
         "parts": for each region of the query, in its order, the index in "regions" of the one holding it (-1: none, shorter than a frame)}

    GET /nexustools/video_frame_extractor/frame?filename=&index=<source frame, 0-based>&height=<px>[&v=<version>]
    200 image/jpeg: that frame, scaled to `height`

    POST /nexustools/video_frame_extractor/export  {"id" (the export's, chosen by the page), "filename", "version", "tab": "video" | "regions",
         "options": {first, last, all, range, playhead, start, end}, "region" (Regions tab): the Load Video regions [{start, end}] seconds
         making the ONE region exported, "number": its number (its folder's REGION_NN, its files' RNN), "playhead": source frame | null, "destination": a folder
         inside the output folder ("" or "Output" = the output folder), or a full path -- only from this computer (is_local)}
    200 {"id", "folder" (output/... or the full path), "total" (files)} | 400 {"error"}: nothing was started | 429 {"error"}: MAX_EXPORTS are running
    POST /nexustools/video_frame_extractor/cancel  {"id"}  -> 200 | 404 (no such running export)
    POST /nexustools/video_frame_extractor/pick_folder  {"destination"}  -> 200 {"path"} (null: the dialog was closed) | 400 / 403 {"error"}
         Windows' Explorer folder dialog, opened on the computer ComfyUI runs on (only for a request made from it, is_local), at `destination` (its
         nearest existing folder): "Output" or "Output/<folder>" when the folder chosen is inside the output folder, else its full path. One at a
         time, nothing queued: asked while it is open, it comes to the front and that latest request gets the folder (the earlier one answers
         {"path": null} at once).

`version` (the file's mtime and size) goes into the frame URL, so the browser's cache never shows a replaced file's frame; an export whose
version is not the file's is refused (the file changed after the page read it).

An export is the page's snapshot at the click: file, regions, playhead and choices, all in the request, so nothing done on the page
afterwards changes it. Everything is checked and its folder made before the answer; the files are then written by a thread of its own
(video_frame_extractor.write_frames), one export per thread, at most MAX_EXPORTS at once. Its progress goes to every page as the websocket
event EXPORT_EVENT {"id", "state": "running" | "done" | "failed" | "cancelled", "done" (files written), "total", "folder", "error"}, at most
every PROGRESS_INTERVAL seconds while it runs, and once at its end.
"""

import asyncio
import ctypes
import io
import json
import os
import re
import subprocess
import sys
import threading
import time
import types
import urllib.parse

from PIL import Image

import folder_paths

from .load_video import source_span
from .load_video_api import _number, _probe, _version, input_video_path
from .video_frame_extractor import INCOMPLETE, OPTIONS, _NODE_NAME, destination_folder, export_folder, export_name, export_plan, mark_incomplete, safe_stem, source_frame, source_regions, write_frames
from .video_regions import parse_regions

SOURCE_PATH = "/nexustools/video_frame_extractor/source"
FRAME_PATH = "/nexustools/video_frame_extractor/frame"
EXPORT_PATH = "/nexustools/video_frame_extractor/export"
CANCEL_PATH = "/nexustools/video_frame_extractor/cancel"
PICK_PATH = "/nexustools/video_frame_extractor/pick_folder"
EXPORT_EVENT = "nexustools.video_frame_extractor.export"
MAX_THUMB_H = 2160  # the page asks at most the source's height, at the canvas zoom and screen density shown
JPEG_QUALITY = 90
PROGRESS_INTERVAL = 0.2
PICK_STARTUP = 15  # seconds a new folder dialog gets to show its window
MAX_EXPORTS = 4  # measured, 24 cores: 131 PNG/s for 1, 244 for 4, 270 for 8, 283 for 16 -- past 4 each export only slows the others
LOCAL_NAMES = {"localhost", "127.0.0.1", "::1"}
FORWARDED_HEADERS = ("Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "X-Real-IP", "CF-Connecting-IP", "True-Client-IP")

_registered = False
_exports = {}  # id -> the threading.Event that cancels a running export
_export_slots = threading.BoundedSemaphore(MAX_EXPORTS)  # taken by the request, given back by a refusal or by the export's thread at its end
_picking = threading.Condition()  # guards _picker, _picker_ended and what requests wait for on a dialog
_picker = None  # the open folder dialog (pick_folder): one at a time
_picker_ended = 0.0  # when the last one ended


def video_source(path: str, query) -> dict:
    """The source's frames, rate, length and size, and the regions of `region` on its frames; ValueError for a bad query."""
    version = _version(path)
    info = _probe(*version)
    regions = source_regions(info, parse_regions(query.get("region"), _NODE_NAME))
    parts = []
    for r in json.loads(query.get("region") or "[]"):
        own = source_regions(info, [(float(r["start"]), float(r["end"]))])
        parts.append(next((i for i, (a, b) in enumerate(regions) if own and a <= own[0][0] < b), -1))
    times = None
    if info["vfr"] is not None:
        ticks, _, time_base = info["vfr"]
        times = [float(t * time_base) for t in ticks]
    return {"version": f"{version[1]}-{version[2]}", "frames": info["frames"], "fps": float(info["fps"]), "duration": source_span(info),
            "width": info["width"], "height": info["height"], "times": times, "regions": [list(r) for r in regions], "parts": parts}


def video_frame(path: str, query) -> bytes:
    index = _number(query, "index", 0, 10 ** 9, integer=True)
    height = _number(query, "height", 1, MAX_THUMB_H, integer=True)
    image = source_frame(path, _probe(*_version(path)), index)
    image.thumbnail((height * 8, height), Image.LANCZOS)
    out = io.BytesIO()
    image.save(out, "JPEG", quality=JPEG_QUALITY, subsampling=0)  # full-resolution colour: no smeared edges on a zoomed thumbnail
    return out.getvalue()


def start_export(body, send, local: bool = False) -> dict:
    """Checks an export request and makes its folder, then writes it in a thread of its own; send(event, data) reports its progress.
    ValueError (nothing started, no folder made) for a bad request, a missing or changed file, choices naming no frame, or a destination
    refused (export_folder: a full path only when `local`)."""
    if not isinstance(body, dict):
        raise ValueError("the request is not a JSON object")
    job = body.get("id")
    if not isinstance(job, str) or not re.fullmatch(r"[0-9A-Za-z-]{8,64}", job) or job in _exports:
        raise ValueError("the export id is missing or already used")
    path = input_video_path(body.get("filename"))
    if path is None:
        raise ValueError(f"{_NODE_NAME}: the video {body.get('filename')!r} is not in ComfyUI's input folder.")
    version = _version(path)
    if body.get("version") != f"{version[1]}-{version[2]}":
        raise ValueError(f"{_NODE_NAME}: {body['filename']} changed on disk after the node read it. Wait for its preview to show it again, then Extract.")
    info = _probe(*version)
    tab, raw = body.get("tab"), body.get("options")
    if tab not in ("video", "regions") or not isinstance(raw, dict):
        raise ValueError("the tab or the options are missing")
    options = {name: raw.get(name) is True for name in OPTIONS}
    options["start"], options["end"] = raw.get("start", 1), raw.get("end")
    if not (isinstance(options["start"], int) and options["start"] >= 1 and (options["end"] is None or isinstance(options["end"], int) and options["end"] >= 1)):
        raise ValueError("Range's start and end must be whole numbers from 1")
    regions, number = [], 1
    if tab == "regions":
        regions, number = source_regions(info, parse_regions(json.dumps(body.get("region", [])), _NODE_NAME)), body.get("number")
        if len(regions) != 1:
            raise ValueError(f"{_NODE_NAME}: the region exported is not one region holding frames of {body['filename']}.")
        if not (isinstance(number, int) and not isinstance(number, bool) and number >= 1):
            raise ValueError("the region's number must be a whole number from 1")
    playhead = body.get("playhead")
    if playhead is not None and not (isinstance(playhead, int) and 0 <= playhead < info["frames"]):
        raise ValueError(f"the playhead frame {playhead!r} is outside the video")
    stem = safe_stem(body["filename"])
    plan = export_plan(stem, info["frames"], tab, options, regions, playhead, number)
    folder, shown = export_folder(body.get("destination") or "", export_name(stem, info["frames"], regions[0] if regions else None, number), local)
    cancel = _exports[job] = threading.Event()
    threading.Thread(target=_export, args=(job, path, info, plan, folder, shown, cancel, send), name=f"nexustools-frames-{job}", daemon=True).start()
    return {"id": job, "folder": shown, "total": len(plan)}


def start_reserved_export(body, send, local: bool) -> dict:
    """start_export for a request holding one of _export_slots: given back here when nothing starts, else by the export's thread at its end."""
    try:
        return start_export(body, send, local)
    except BaseException:
        _export_slots.release()
        raise


def _export(job, path, info, plan, folder, shown, cancel, send) -> None:
    total, done, sent = len(plan), 0, 0.0

    def progress(written):
        nonlocal done, sent
        done = written
        if time.monotonic() - sent >= PROGRESS_INTERVAL:
            sent = time.monotonic()
            send(EXPORT_EVENT, {"id": job, "state": "running", "done": done, "total": total, "folder": shown})

    try:
        write_frames(path, info, plan, folder, cancel.is_set, progress)
        send(EXPORT_EVENT, {"id": job, "state": "done", "done": done, "total": total, "folder": shown})
    except Exception as e:
        try:
            kept = mark_incomplete(folder)
        except OSError:
            kept = folder
        send(EXPORT_EVENT, {"id": job, "state": "cancelled" if isinstance(e, InterruptedError) else "failed", "done": done, "total": total,
                            "folder": (shown + INCOMPLETE if kept != folder else shown) if kept else None, "error": str(e)})
    finally:
        _exports.pop(job, None)
        _export_slots.release()


def is_local(request) -> bool:
    """Whether a request is one of a page or program on the computer ComfyUI runs on: only such a request may export outside the output folder or
    open the folder dialog. The connection comes from a loopback address, no proxy says it forwards it, Host is literally this computer (never
    resolved, so a domain made to point here does not count) and an Origin, if any, is exactly Host. Not an authentication: any program on this
    computer passes, and Host and Origin are only trusted to refuse. It stops a remote client through a local proxy or tunnel, and another
    site's page in the browser. An SSH tunnel to localhost looks the same as a local page and passes."""
    remote, headers = request.remote, request.headers
    if not (remote in ("127.0.0.1", "::1") or str(remote).startswith("::ffff:127.")) or any(name in headers for name in FORWARDED_HEADERS):
        return False
    host, origin = headers.get("Host", "").lower(), headers.get("Origin")
    try:
        return urllib.parse.urlsplit(f"//{host}").hostname in LOCAL_NAMES and (origin is None or urllib.parse.urlsplit(origin.lower()).netloc == host)
    except ValueError:  # a malformed Host or Origin
        return False


# Windows' Explorer folder dialog (IFileOpenDialog, FOS_PICKFOLDERS), driven through its COM vtable with ctypes -- in a Python process of its
# own, so a shell extension the dialog loads never runs inside ComfyUI. argv[1]: the folder it opens at (ignored when it is not one); prints
# the folder chosen as UTF-8, nothing when closed. Its owner is a hidden topmost window, so it opens above the browser (Windows does not let a
# background process take the focus: it shows unfocused, above every window).
_PICK_SCRIPT = r"""
import ctypes, sys
from ctypes import byref, c_void_p, c_wchar_p, HRESULT, WINFUNCTYPE

ole32, shell32, user32 = ctypes.OleDLL("ole32"), ctypes.OleDLL("shell32"), ctypes.WinDLL("user32")
user32.CreateWindowExW.restype = c_void_p
user32.CreateWindowExW.argtypes = [ctypes.c_ulong, c_wchar_p, c_wchar_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, c_void_p, c_void_p, c_void_p, c_void_p]

class GUID(ctypes.Structure):
    _fields_ = [("data", ctypes.c_ubyte * 16)]

def guid(text):
    g = GUID()
    ole32.CLSIDFromString(c_wchar_p(text), byref(g))
    return g

def call(obj, index, *args):  # the method at `index` of a COM object's vtable
    vtable = ctypes.cast(obj, ctypes.POINTER(ctypes.POINTER(c_void_p))).contents
    return WINFUNCTYPE(HRESULT, c_void_p, *[type(a) for a in args])(vtable[index])(obj, *args)

ole32.CoInitializeEx(None, 2)  # apartment threaded
dialog, item, path = c_void_p(), c_void_p(), c_wchar_p()
ole32.CoCreateInstance(byref(guid("{DC1C5A9C-E88A-4DDE-A5A1-60F82A20AEF7}")), None, 1, byref(guid("{D57C7288-D4AD-4768-BE02-9D969532D960}")), byref(dialog))
call(dialog, 9, ctypes.c_uint(0x20 | 0x40 | 0x800))  # SetOptions: FOS_PICKFOLDERS | FOS_FORCEFILESYSTEM | FOS_PATHMUSTEXIST
call(dialog, 17, c_wchar_p("Video Frame Extractor - NexusTools: the folder the frames are exported to"))  # SetTitle
try:
    shell32.SHCreateItemFromParsingName(c_wchar_p(sys.argv[1]), None, byref(guid("{43826D1E-E718-42EE-BC55-A1E261C37BFE}")), byref(item))
    call(dialog, 12, item)  # SetFolder
except OSError:
    pass
owner = user32.CreateWindowExW(0x8 | 0x80, "STATIC", None, 0x80000000, (user32.GetSystemMetrics(0) - 960) // 2, (user32.GetSystemMetrics(1) - 600) // 2, 0, 0, None, None, None, None)  # WS_EX_TOPMOST | WS_EX_TOOLWINDOW, WS_POPUP, never shown: the dialog opens at its corner, its usual 960 x 600 centred
try:
    call(dialog, 3, c_void_p(owner))  # Show
except OSError as e:
    if e.winerror != -2147023673:  # HRESULT_FROM_WIN32(ERROR_CANCELLED): closed
        raise
    sys.exit(0)
chosen = c_void_p()
call(dialog, 20, ctypes.pointer(chosen))  # GetResult
call(chosen, 5, ctypes.c_int(0x80058000 - 2 ** 32), ctypes.pointer(path))  # IShellItem::GetDisplayName(SIGDN_FILESYSPATH)
sys.stdout.buffer.write(path.value.encode("utf-8"))
"""


def picked_destination(chosen: str) -> str:
    """A folder chosen, as Destination holds it: "Output" / "Output/<folder>" inside ComfyUI's output folder, else its full path."""
    output = folder_paths.get_output_directory()
    if not folder_paths.is_within_directory(output, chosen):
        return chosen
    inside = os.path.relpath(chosen, output).replace("\\", "/")
    return "Output" if inside == "." else f"Output/{inside}"


def dialog_windows(pid: int) -> list[int]:
    """The visible dialog windows (class #32770) of the process `pid`."""
    user32 = ctypes.windll.user32
    found = []

    def each(hwnd, _):
        owner = ctypes.c_ulong()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner))
        name = ctypes.create_unicode_buffer(16)
        user32.GetClassNameW(hwnd, name, 16)
        if owner.value == pid and name.value == "#32770" and user32.IsWindowVisible(hwnd):
            found.append(hwnd)
        return True
    user32.EnumWindows(ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)(each), None)
    return found


def raise_window(hwnd: int) -> None:
    """`hwnd` restored, above every other window, and given the focus when Windows lets a background process do so."""
    user32 = ctypes.windll.user32
    if user32.IsIconic(hwnd):
        user32.ShowWindow(hwnd, 9)  # SW_RESTORE
    user32.SetWindowPos(hwnd, ctypes.c_void_p(-1), 0, 0, 0, 0, 0x1 | 0x2 | 0x40)  # HWND_TOPMOST; SWP_NOSIZE | SWP_NOMOVE | SWP_SHOWWINDOW
    user32.SetForegroundWindow(hwnd)


def _end_dialog(picker, answer: tuple) -> None:
    """The dialog `picker` is over: `answer` (exit code, stdout, stderr) goes to the request waiting for it, and the next Browse may open a new one."""
    global _picker, _picker_ended
    with _picking:
        picker.answer, _picker, _picker_ended = answer, None, time.monotonic()
        _picking.notify_all()


def _watch_dialog(picker) -> None:
    answer = (-1, b"", b"")
    try:
        out, err = picker.process.communicate()
        answer = (picker.process.returncode, out, err)
    finally:
        _end_dialog(picker, answer)


def _open_dialog(picker, destination) -> None:
    try:
        try:
            start = destination_folder(destination, True)[0]
        except ValueError:
            start = folder_paths.get_output_directory()
        while not os.path.isdir(start) and os.path.dirname(start) != start:  # a folder not made yet: the nearest one that is
            start = os.path.dirname(start)
        process = subprocess.Popen([sys.executable, "-I", "-c", _PICK_SCRIPT, start], stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=subprocess.CREATE_NO_WINDOW)
    except BaseException:
        _end_dialog(picker, (-1, b"", b""))
        raise
    with _picking:
        picker.process, picker.started = process, time.monotonic()
    threading.Thread(target=_watch_dialog, args=(picker,), name="nexustools-folder-dialog", daemon=True).start()


def pick_folder(destination, asked: float | None = None) -> str | None:
    """Windows' Explorer folder dialog (_PICK_SCRIPT), opened at `destination` (its nearest existing folder), else at the output folder: the folder
    chosen (picked_destination), or None when it was closed. Asked while it is open (another click, a node reloaded), no second one: the open
    dialog is brought to the front and this LATEST request waits for its folder, the earlier one returning None at once, so one worker at most
    waits on a dialog. `asked` (time.monotonic() when the request came): a request made before the last dialog ended, still queued, returns None
    and never opens another. ValueError on another system, in a session without a desktop (a Windows service), or when the open dialog's
    process showed no window in PICK_STARTUP seconds (it is stopped: the next Browse opens a new one)."""
    global _picker
    if os.name != "nt":
        raise ValueError(f"{_NODE_NAME}: the folder dialog exists on Windows only; type the folder in Destination.")
    session = ctypes.c_ulong()
    if ctypes.windll.kernel32.ProcessIdToSessionId(os.getpid(), ctypes.byref(session)) and session.value == 0:
        raise ValueError(f"{_NODE_NAME}: ComfyUI runs as a Windows service (session 0), where no window can be shown: type the folder in Destination.")
    with _picking:
        picker, opening = _picker, False
        if picker is None:
            if asked is not None and asked < _picker_ended:
                return None
            picker = _picker = types.SimpleNamespace(process=None, started=time.monotonic(), asks=0, answer=None)
            opening = True
        elif picker.process is not None:  # (None: its process is being started)
            windows = dialog_windows(picker.process.pid)
            if windows:
                raise_window(windows[0])
            elif time.monotonic() - picker.started > PICK_STARTUP:
                picker.process.kill()  # our own helper, alive without a window: never a usable dialog
                raise ValueError(f"{_NODE_NAME}: the folder dialog's process (pid {picker.process.pid}) showed no window in {PICK_STARTUP} s and was stopped. Click Browse… again.")
        picker.asks += 1
        ticket = picker.asks
        _picking.notify_all()  # the earlier request stops waiting
    if opening:
        _open_dialog(picker, destination)
    with _picking:
        _picking.wait_for(lambda: picker.answer is not None or picker.asks != ticket)
        if picker.asks != ticket:  # a later Browse takes the folder
            return None
    code, out, err = picker.answer
    if code:
        error = err.decode(errors="replace").strip()
        raise ValueError(f"{_NODE_NAME}: the folder dialog " + (f"could not open: {error.splitlines()[-1]}" if error else f"closed unexpectedly (exit code {code}). Click Browse… again."))
    chosen = out.decode("utf-8")
    return picked_destination(chosen) if chosen else None


def cancel_export(job) -> bool:
    cancel = _exports.get(job)
    if cancel is not None:
        cancel.set()
    return cancel is not None


def register_routes() -> None:
    """Registers the routes once. Called from the extension's on_load; a no-op outside a running ComfyUI server."""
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

    @instance.routes.get(SOURCE_PATH)
    async def get_source(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            body = await asyncio.to_thread(video_source, path, request.query)
        except ValueError as e:
            return web.json_response({"error": str(e)}, status=400)
        except Exception as e:
            return web.json_response({"error": str(e)}, status=415)
        return web.json_response(body, headers={"Cache-Control": "no-store"})

    @instance.routes.get(FRAME_PATH)
    async def get_frame(request):
        path = input_video_path(request.query.get("filename"))
        if path is None:
            return web.json_response({"error": "not found"}, status=404)
        try:
            body = await asyncio.to_thread(video_frame, path, request.query)
        except ValueError as e:
            return web.json_response({"error": str(e)}, status=400)
        except Exception as e:
            return web.json_response({"error": str(e)}, status=415)
        return web.Response(body=body, content_type="image/jpeg", headers={"Cache-Control": "private, max-age=86400"})

    @instance.routes.post(EXPORT_PATH)
    async def post_export(request):
        try:
            body = await request.json()
        except ValueError:
            return web.json_response({"error": "the request is not JSON"}, status=400)
        local = is_local(request)
        if not _export_slots.acquire(blocking=False):  # nothing started for it, not even a worker to check it
            return web.json_response({"error": f"{_NODE_NAME}: {MAX_EXPORTS} exports are already running. Wait for one to finish, then Extract again."}, status=429)
        try:
            answer = await asyncio.to_thread(start_reserved_export, body, instance.send_sync, local)
        except (ValueError, OSError) as e:
            return web.json_response({"error": str(e)}, status=400)
        return web.json_response(answer)

    @instance.routes.post(PICK_PATH)
    async def post_pick_folder(request):
        asked = time.monotonic()
        if not is_local(request):
            return web.json_response({"error": "The folder dialog opens on the computer ComfyUI runs on, for a page opened there at localhost or 127.0.0.1 without a proxy: type a folder inside ComfyUI's output folder in Destination."}, status=403)
        try:
            body = await request.json()
        except ValueError:
            body = {}
        try:
            path = await asyncio.to_thread(pick_folder, body.get("destination") if isinstance(body, dict) else None, asked)
        except (ValueError, OSError) as e:  # OSError: its process could not start
            return web.json_response({"error": str(e)}, status=400)
        return web.json_response({"path": path})

    @instance.routes.post(CANCEL_PATH)
    async def post_cancel(request):
        try:
            body = await request.json()
        except ValueError:
            body = None
        found = isinstance(body, dict) and cancel_export(body.get("id"))
        return web.json_response({"cancelled": found}, status=200 if found else 404)

    _registered = True
