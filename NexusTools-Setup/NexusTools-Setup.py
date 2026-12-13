# NexusTools - Setup & Model Manager: the engine.
#
# Started by NexusTools-Setup.ps1 (the window) with the Python of this ComfyUI, one command at a time:
#   python -I -B NexusTools-Setup.py <command> <ComfyUI folder> <backup folder> <session folder> [<request.json>]
# Commands: diagnose, models, gpu, install-plan, install, remove-plan, remove, repair, protect, rollback, yaml-plan, yaml-add.
# Read-only: diagnose, models, gpu and the *-plan commands. The others change something, and the window runs them only
# after the user has confirmed exactly what the matching plan showed.
#
# Output: one JSON object per line on standard output, {"t": "log" | "stage" | "progress" | "critical" | "result", ...}.
# Any other line (pip's output during a repair, for example) is plain log text. Each command ends with one "result" line.
# A file named "cancel" in the session folder asks the running command to stop at the next safe point. Between
# {"t": "critical", "on": true} and {"t": "critical", "on": false} the Python environment is being changed: nothing may stop it.
#
# This file is never imported by ComfyUI (its name is not a module name, and the package does not load this folder).
# The ONNX Runtime check never imports torch or onnxruntime in this process, so a repair never meets files it locked
# itself: a child process (INSPECT) does the GPU test.
import base64
import ctypes
import datetime
import glob
import hashlib
import importlib.metadata as md
import importlib.util
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import sysconfig
import time
from ctypes import wintypes

COMMAND = sys.argv[1] if len(sys.argv) > 1 else ""
COMFY = os.path.realpath(sys.argv[2]) if len(sys.argv) > 2 else ""  # ComfyUI finds its own folder with realpath(__file__)
BACKUP = os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else ""  # backup\NexusTools in the installation folder
STATE = os.path.abspath(sys.argv[4]) if len(sys.argv) > 4 else ""  # this session's temporary folder
REQUEST_FILE = sys.argv[5] if len(sys.argv) > 5 else ""
PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # ComfyUI-NexusTools
PY = sys.executable
SITE = os.path.abspath(sysconfig.get_paths()["purelib"])
SYSTEM32 = os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32")
CURL = os.path.join(SYSTEM32, "curl.exe")
TAR = os.path.join(SYSTEM32, "tar.exe")
NO_WINDOW = 0x08000000  # CREATE_NO_WINDOW: helper programs never open a console window
DISTS = ("onnxruntime", "onnxruntime-gpu", "onnxruntime-openvino", "onnxruntime-directml")
NON_GPU = ("onnxruntime", "onnxruntime-openvino", "onnxruntime-directml")
# onnxruntime-gpu built for the CUDA major version that PyTorch uses. 1.32.0 (CUDA 13.0)
# is tested with PyTorch cu130. 1.26.0 (CUDA 12.8, the last CUDA 12 build on PyPI) is not
# tested on a CUDA 12 machine yet: the repair tests real GPU execution and undoes itself.
GPU_BUILD = {"13": "1.32.0", "12": "1.26.0"}
# One Add node on 256 floats, run with the CPU fallback disabled: it runs on CUDA or fails.
PROBE_MODEL = "CAYSCm5leHVzdG9vbHM6TQoOCgF4CgF5EgF6IgNBZGQSBXByb2JlWhAKAXgSCwoJCAESBQoDCIACWhAKAXkSCwoJCAESBQoDCIACYhAKAXoSCwoJCAESBQoDCIACQgQKABAL"
INSPECT = r"""
import json, sys
r = {}
try:
    import torch
    r.update(torch=torch.__version__, cuda=torch.version.cuda, gpu=torch.cuda.is_available())
    if r["gpu"]:
        torch.zeros(1, device="cuda")
        r.update(device=torch.cuda.get_device_name(0), cudnn=torch.backends.cudnn.version())
except Exception as e:
    r["torch_error"] = f"{type(e).__name__}: {e}"
print(json.dumps(r), flush=True)
if r.get("gpu") and r.get("cuda"):
    import base64
    import numpy as np
    import onnxruntime as ort
    built = getattr(getattr(ort.capi, "build_and_package_info", None), "cuda_version", "")
    if built and built.split(".")[0] != r["cuda"].split(".")[0] and hasattr(ort, "preload_dlls"):
        ort.preload_dlls()  # what NexusTools does when the CUDA versions differ
    so = ort.SessionOptions()
    so.add_session_config_entry("session.disable_cpu_ep_fallback", "1")
    s = ort.InferenceSession(base64.b64decode(sys.argv[1]), sess_options=so, providers=["CUDAExecutionProvider"])
    x = np.arange(256, dtype=np.float32)
    io = s.io_binding()
    io.bind_cpu_input("x", x)
    io.bind_cpu_input("y", x)
    io.bind_output("z", "cuda")
    s.run_with_iobinding(io)
    z = io.get_outputs()[0]
    print(json.dumps({"cuda_ok": z.device_name() == "cuda" and bool((z.numpy() == x + x).all())}), flush=True)
"""


class Cancelled(Exception):
    pass


# ---------------------------------------------------------------------------
# Protocol
# ---------------------------------------------------------------------------
def emit(kind, **fields):
    print(json.dumps({"t": kind, **fields}, ensure_ascii=False), flush=True)


def say(text="", level="info"):
    if text:
        emit("log", level=level, text=text)


_steps = {"n": 0, "of": None}  # numbered automatically when a command sets "of"


def stage(text, step=None, steps=None):
    if step is None and _steps["of"]:
        _steps["n"] += 1
        step, steps = _steps["n"], _steps["of"]
    emit("stage", text=text, step=step, steps=steps)
    say(text)


def cancel_requested():
    return bool(STATE) and os.path.exists(os.path.join(STATE, "cancel"))


def request():
    if not REQUEST_FILE:
        return {}
    with open(REQUEST_FILE, encoding="utf-8-sig") as f:
        return json.load(f)


# ---------------------------------------------------------------------------
# ONNX Runtime check and repair (the validated console engine, without its prompts)
# ---------------------------------------------------------------------------
def inspect():
    p = subprocess.run([PY, "-I", "-B", "-c", INSPECT, PROBE_MODEL], capture_output=True, text=True, errors="replace", timeout=600, stdin=subprocess.DEVNULL, creationflags=NO_WINDOW)
    found = [json.loads(line) for line in p.stdout.splitlines() if line.startswith("{")]
    err = [line for line in re.sub(r"\x1b\[[0-9;]*m", "", p.stderr).splitlines() if line.strip()]
    info = next((f for f in found if "torch" in f or "torch_error" in f), {"torch_error": err[-1] if err else f"exit code {p.returncode}"})
    info["cuda_ok"] = any(f.get("cuda_ok") for f in found)
    missing = sorted(set(re.findall(r'depends on "([^"]+)" which is missing', p.stderr)))
    info["cuda_error"] = ("missing " + ", ".join(missing)) if missing else (err[-1][:300] if err else "")
    return info


def installed():
    found = {}
    for name in DISTS:
        try:
            found[name] = md.distribution(name)
        except md.PackageNotFoundError:
            pass
    return found


def overwritten(dist):
    """Files of dist whose content no longer matches its RECORD (another build overwrote them)."""
    bad = 0
    for f in dist.files or []:
        if f.hash and not f.name.endswith(".pyc"):
            p = f.locate()
            if not os.path.isfile(p):
                bad += 1
                continue
            with open(p, "rb") as fh:
                digest = base64.urlsafe_b64encode(hashlib.new(f.hash.mode, fh.read()).digest()).rstrip(b"=").decode()
            bad += digest != f.hash.value
    return bad


def live_build():
    """The build whose files are in the onnxruntime folder now, read without importing it."""
    path = os.path.join(SITE, "onnxruntime", "capi", "build_and_package_info.py")
    if not os.path.isfile(path):
        return {}
    with open(path, encoding="utf-8", errors="replace") as f:
        return dict(re.findall(r"^(\w+) = '([^']*)'", f.read(), re.M))


def declarations():
    out = []
    for req in sorted(glob.glob(os.path.join(COMFY, "custom_nodes", "*", "requirements.txt"))):
        with open(req, encoding="utf-8", errors="replace") as f:
            for line in f:
                m = re.match(r"\s*(onnxruntime(?:[-_](?:gpu|openvino|directml))?)(?![\w-])", line, re.I)
                if m:
                    out.append((os.path.basename(os.path.dirname(req)), m.group(1).lower().replace("_", "-")))
    return out


def sha256(path, label=None):
    """SHA-256 of path. With label, progress events show the bytes read (large model files take a few seconds)."""
    h = hashlib.sha256()
    total, done, last = os.path.getsize(path), 0, 0.0
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
            done += len(block)
            if label and time.monotonic() - last > 0.25:
                last = time.monotonic()
                emit("progress", file=label, done=done, total=total, action="Checking SHA-256")
    return h.hexdigest()


def processes_using(folder):
    """Processes, other than this one, with a module loaded from folder (a running ComfyUI)."""
    k32, psapi = ctypes.WinDLL("kernel32"), ctypes.WinDLL("psapi")
    k32.OpenProcess.restype = wintypes.HANDLE
    k32.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    k32.CloseHandle.argtypes = [wintypes.HANDLE]
    psapi.EnumProcessModulesEx.argtypes = [wintypes.HANDLE, ctypes.POINTER(ctypes.c_void_p), wintypes.DWORD, ctypes.POINTER(wintypes.DWORD), wintypes.DWORD]
    psapi.GetModuleFileNameExW.argtypes = [wintypes.HANDLE, ctypes.c_void_p, wintypes.LPWSTR, wintypes.DWORD]
    pids, size = (wintypes.DWORD * 8192)(), wintypes.DWORD()
    psapi.EnumProcesses(pids, ctypes.sizeof(pids), ctypes.byref(size))
    prefix = os.path.normcase(folder) + os.sep
    users = []
    for pid in pids[: size.value // ctypes.sizeof(wintypes.DWORD)]:
        if pid in (0, os.getpid()):
            continue
        h = k32.OpenProcess(0x1000 | 0x0010, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_VM_READ
        if not h:
            continue
        mods, need, buf = (ctypes.c_void_p * 4096)(), wintypes.DWORD(), ctypes.create_unicode_buffer(1024)
        if psapi.EnumProcessModulesEx(h, mods, ctypes.sizeof(mods), ctypes.byref(need), 3):
            for mod in mods[: min(need.value // ctypes.sizeof(ctypes.c_void_p), 4096)]:
                if psapi.GetModuleFileNameExW(h, mod, buf, 1024) and os.path.normcase(buf.value).startswith(prefix):
                    psapi.GetModuleFileNameExW(h, None, buf, 1024)
                    users.append(f"{os.path.basename(buf.value)} (PID {pid})")
                    break
        k32.CloseHandle(h)
    return users


def find_installer():
    for cmd in ([PY, "-m", "pip"], [PY, "-m", "uv", "pip"]):
        if subprocess.run(cmd + ["--version"], capture_output=True, stdin=subprocess.DEVNULL, creationflags=NO_WINDOW).returncode == 0:
            return cmd
    return None


def package_cmd(inst, sub, *args):
    if "uv" in inst:
        return inst + [sub, "--python", PY, *args]
    return inst + [sub, *(["-y"] if sub == "uninstall" else []), *args]


def run_logged(cmd):
    """Runs a package command; its output goes to the log (plain lines on standard output)."""
    sys.stdout.flush()
    return subprocess.run(cmd, stdin=subprocess.DEVNULL, stderr=subprocess.STDOUT, creationflags=NO_WINDOW).returncode


def write_rollback(folder, entries, before, inst):
    def bat(s):
        return s.replace("%", "%%")
    uninstall = " ".join('"%PY%"' if a == PY else f'"{bat(a)}"' for a in package_cmd(inst, "uninstall", *DISTS))
    lines = [
        "@echo off",
        'for /f "tokens=2 delims=:." %%C in (\'chcp\') do set "OLDCP=%%C"',
        "chcp 65001 >nul",
        "setlocal EnableExtensions DisableDelayedExpansion",
        "rem NexusTools - ONNX Runtime rollback, made by NexusTools-Setup",
        f"rem on {datetime.datetime.now():%Y-%m-%d %H:%M:%S}. It puts back the ONNX Runtime files saved next to it.",
        "echo.",
        "echo  NexusTools - ONNX Runtime rollback",
        f"echo  Restores: {bat(before) if before else 'no ONNX Runtime installed'}",
        'if /i not "%~1"=="/auto" (echo  Close ComfyUI before you continue.& pause)',
        f'set "PY={bat(PY)}"',
        f'set "SP={bat(SITE)}"',
        'set "BK=%~dp0files"',
        # Refuse a backup copied or moved to another install, and, run by hand, one whose repair was changed since.
        "\"%PY%\" -I -B -c \"import importlib.metadata as md,json,os,sys;m=json.load(open(sys.argv[1],encoding='utf-8'));here=os.path.dirname(os.path.abspath(sys.argv[1]));moved=os.path.normcase(os.path.realpath(here))!=os.path.normcase(os.path.realpath(m.get('folder',here)));now=', '.join(n+' '+d.version for n in ('onnxruntime','onnxruntime-gpu','onnxruntime-openvino','onnxruntime-directml') for d in list(md.distributions(name=n))[:1]);stale=sys.argv[2].lower()!='/auto' and 'after' in m and now!=m['after'];moved and print('  This backup was made for '+m['folder']+'. It was copied or moved: it is not used here.');stale and print('  ONNX Runtime changed since this repair: '+(now or 'none')+' is installed, the repair left '+(m['after'] or 'none')+'. This rollback would remove that change too, so it is not used.');sys.exit(1 if moved or stale else 0)\" \"%~dp0manifest.json\" \"%~1\" || goto :refused",
        f"{uninstall} >nul 2>&1",
        'if exist "%SP%\\onnxruntime\\" rd /s /q "%SP%\\onnxruntime"',
        'for /d %%D in ("%SP%\\onnxruntime-*.dist-info" "%SP%\\onnxruntime_gpu-*.dist-info" "%SP%\\onnxruntime_openvino-*.dist-info" "%SP%\\onnxruntime_directml-*.dist-info") do rd /s /q "%%~D"',
        'if exist "%BK%\\site-packages\\" robocopy "%BK%\\site-packages" "%SP%" /E /COPY:DT /R:1 /W:1 /NFL /NDL /NJH /NJS /NP >nul',
        "if errorlevel 8 goto :failed",
    ]
    lines += [f'copy /y "%BK%\\{bat(e["stored"])}" "{bat(e["target"])}" >nul || goto :failed' for e in entries if e["stored"].startswith("outside")]
    lines += [
        "\"%PY%\" -I -B -c \"import hashlib,json,os,sys;m=json.load(open(sys.argv[1],encoding='utf-8'));"
        "bad=[e['target'] for e in m['files'] if not os.path.isfile(e['target']) or hashlib.sha256(open(e['target'],'rb').read()).hexdigest()!=e['sha256']];"
        "print('  Files checked: '+str(len(m['files']))+', different or missing: '+str(len(bad)));[print('  NOT RESTORED: '+b) for b in bad];"
        "sys.exit(1 if bad else 0)\" \"%~dp0manifest.json\"",
        "if errorlevel 1 goto :failed",
        "echo  Rollback complete. ComfyUI can be started again.",
        'if /i not "%~1"=="/auto" pause',
        "chcp %OLDCP% >nul",
        "exit /b 0",
        ":failed",
        'echo  ERROR: the rollback is incomplete. The saved files are still in "%BK%".',
        'if /i not "%~1"=="/auto" pause',
        "chcp %OLDCP% >nul",
        "exit /b 1",
        ":refused",
        "echo  Nothing was changed. See the NexusTools Help page Model Downloads, Backup and rollback.",
        'if /i not "%~1"=="/auto" pause',
        "chcp %OLDCP% >nul",
        "exit /b 1",
    ]
    with open(os.path.join(folder, "ROLLBACK.bat"), "w", encoding="utf-8", newline="\r\n") as f:
        f.write("\n".join(lines) + "\n")


def backup(dists, folder):
    files = {}
    for d in dists.values():
        for f in d.files or []:
            p = os.path.abspath(f.locate())
            if os.path.isfile(p):
                files[os.path.normcase(p)] = p
    for top, _, names in os.walk(os.path.join(SITE, "onnxruntime")):
        for n in names:
            p = os.path.join(top, n)
            files[os.path.normcase(p)] = p
    entries = []
    for i, p in enumerate(sorted(files.values(), key=str.lower)):
        try:
            rel = os.path.relpath(p, SITE)
        except ValueError:  # another drive
            rel = ".."
        stored = os.path.join("site-packages", rel) if not rel.startswith("..") else os.path.join("outside", f"{i}_{os.path.basename(p)}")
        dst = os.path.join(folder, "files", stored)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(p, dst)
        entries.append({"target": p, "stored": stored, "sha256": sha256(p), "size": os.path.getsize(p)})
    for e in entries:
        if sha256(os.path.join(folder, "files", e["stored"])) != e["sha256"]:
            raise OSError(f"the copy of {e['target']} does not match the original")
    return entries


def describe(dists):
    return ", ".join(f"{n} {d.version}" for n, d in dists.items())


def record_after(folder):
    """What the repair left installed: a rollback run by hand refuses to run once this has changed."""
    path = os.path.join(folder, "manifest.json")
    with open(path, encoding="utf-8") as f:
        m = json.load(f)
    m["after"] = describe(installed())
    with open(path, "w", encoding="utf-8") as f:
        json.dump(m, f, indent=1)


def restore(folder, why):
    say(why + " Restoring the previous state...", "warn")
    # Full path: cmd may not search the current folder (NoDefaultCurrentDirectoryInExePath).
    sys.stdout.flush()
    rc = subprocess.run(f'cmd /d /c ""{os.path.join(folder, "ROLLBACK.bat")}" /auto"', stdin=subprocess.DEVNULL, stderr=subprocess.STDOUT, creationflags=NO_WINDOW).returncode
    if rc == 0:
        say("The previous ONNX Runtime state was restored and verified.")
    else:
        say("AUTOMATIC RESTORE FAILED. Close ComfyUI and run this file yourself:", "error")
        say(f'  "{os.path.join(folder, "ROLLBACK.bat")}"', "error")
    record_after(folder)
    return 1


def check_dependencies(inst):
    """False when onnxruntime-gpu lacks a dependency or conflicts with one. Nothing is installed here: a package
    added now would be outside the backup, and the rollback would not remove it."""
    out = subprocess.run(package_cmd(inst, "check"), capture_output=True, text=True, errors="replace", stdin=subprocess.DEVNULL, creationflags=NO_WINDOW).stdout
    lines = [line for line in out.splitlines() if "onnxruntime-gpu" in line]
    missing = [m.group(1) for line in lines for m in [re.search(r"requires `?([^,`]+)`?, (?:which is not installed|but it's not installed)", line)] if m]
    if len(missing) < len(lines):
        for line in lines:
            say("Dependency conflict: " + line.strip(), "warn")
        return False
    if missing:
        say("Missing dependencies: " + ", ".join(missing) + ". The repair does not install them: the backup and", "warn")
        say("the rollback would not cover them. Install them yourself, then run this check again:", "warn")
        say("  " + " ".join(f'"{a}"' if a == PY else a for a in package_cmd(inst, "install", *missing)), "warn")
        return False
    return True


def manager_places():
    places = [os.path.join(COMFY, "user", "__manager"), os.path.join(COMFY, "user", "default", "ComfyUI-Manager"), os.path.join(SITE, "comfyui_manager")]
    places += [d for d in glob.glob(os.path.join(COMFY, "custom_nodes", "*")) if os.path.isfile(os.path.join(d, "cm-cli.py"))]
    return [d for d in places if os.path.isdir(d)]


def blacklist_todo():
    """[(pip_blacklist.list, [names to add])] for each ComfyUI-Manager folder found."""
    todo = []
    for d in manager_places():
        path = os.path.join(d, "pip_blacklist.list")
        have = set()
        if os.path.isfile(path):
            with open(path, encoding="utf-8", errors="replace") as f:
                have = {line.strip().lower().replace("_", "-") for line in f}
        add = [n for n in NON_GPU if n not in have]
        if add:
            todo.append((path, add))
    return todo


def running():
    users = processes_using(SITE)
    if users:
        say("ComfyUI (or another program using this Python environment) is running: " + ", ".join(users) + ".", "warn")
    return users


def repair(dists, target, inst, device):
    if running():
        say("Close it, then start the repair again. Nothing was changed.", "warn")
        return 1
    before = describe(dists)
    folder = os.path.join(BACKUP, "onnxruntime", datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
    stage("Backing up the ONNX Runtime files", 1, 4)
    try:
        os.makedirs(folder)
        entries = backup(dists, folder)
        with open(os.path.join(folder, "manifest.json"), "w", encoding="utf-8") as f:
            json.dump({"created": datetime.datetime.now().isoformat(timespec="seconds"), "folder": folder, "python": PY, "site_packages": SITE, "before": before, "files": entries}, f, indent=1)
        write_rollback(folder, entries, before, inst)
    except OSError as e:
        say(f"Backup failed: {e}", "error")
        say("Nothing was changed.")
        return 1
    say(f"Backup verified: {len(entries)} files ({sum(e['size'] for e in entries) / 1e6:.0f} MB), with ROLLBACK.bat, in:")
    say(f'  "{folder}"')
    if cancel_requested():
        record_after(folder)
        say("Repair cancelled before any change.", "warn")
        return 1
    emit("critical", on=True)
    try:
        if running():  # it may have started during the backup
            record_after(folder)
            say("Repair stopped before any change. Close it, then run this check again.", "warn")
            return 1
        if dists:
            stage("Removing " + before, 2, 4)
            run_logged(package_cmd(inst, "uninstall", *dists))
            shutil.rmtree(os.path.join(SITE, "onnxruntime"), ignore_errors=True)
            if installed() or os.path.exists(os.path.join(SITE, "onnxruntime")):
                return restore(folder, "The old builds could not be removed completely.")
        if running():
            return restore(folder, "The repair was interrupted before the installation.")
        stage(f"Installing onnxruntime-gpu {target} (dependencies are left as they are)", 3, 4)
        if run_logged(package_cmd(inst, "install", "--no-deps", f"onnxruntime-gpu=={target}")) != 0:
            return restore(folder, "The installation failed.")
        if not check_dependencies(inst):
            return restore(folder, "The new build needs packages that are missing or conflict.")
        stage("Testing the new build on the GPU", 4, 4)
        now = installed()
        info = inspect()
        if list(now) != ["onnxruntime-gpu"] or now["onnxruntime-gpu"].version != target or overwritten(now["onnxruntime-gpu"]) or not info["cuda_ok"]:
            return restore(folder, "The GPU test failed after the installation" + (f" ({info['cuda_error']})." if info["cuda_error"] else "."))
    except Exception as e:  # never leave a half-done repair behind
        return restore(folder, f"The repair stopped ({type(e).__name__}: {e}).")
    finally:
        emit("critical", on=False)
    record_after(folder)
    say(f"Repair complete: onnxruntime-gpu {target} runs on the {device}.")
    say("To undo it later, use the Backups section (ComfyUI closed).")
    return 0


def nvidia_hardware():
    """NVIDIA GPUs seen by the driver (nvidia-smi is installed with it), whatever PyTorch can use."""
    smi = os.path.join(SYSTEM32, "nvidia-smi.exe")
    if not os.path.isfile(smi):
        return []
    try:
        out = subprocess.run([smi, "--query-gpu=name,driver_version,memory.total", "--format=csv,noheader"], capture_output=True, text=True, errors="replace", timeout=30, stdin=subprocess.DEVNULL, creationflags=NO_WINDOW).stdout
    except (OSError, subprocess.SubprocessError):
        return []
    return [dict(zip(("name", "driver", "memory"), (p.strip() for p in line.split(",")))) for line in out.splitlines() if line.strip()]


def ort_status(info=None):
    """The ONNX Runtime check of the console utility (same rules), as data. Changes nothing."""
    info = info or inspect()
    dists = installed()
    damage = {n: overwritten(d) for n, d in dists.items()}
    live = live_build()
    s = {"torch": info.get("torch"), "cuda": info.get("cuda"), "gpu": bool(info.get("gpu")), "device": info.get("device"), "cudnn": info.get("cudnn"),
         "torch_error": info.get("torch_error", ""), "cuda_ok": info["cuda_ok"], "cuda_error": info["cuda_error"],
         "packages": [{"name": n, "version": d.version, "overwritten": damage[n]} for n, d in dists.items()],
         "active": {k: live.get(k, "") for k in ("package_name", "__version__", "cuda_version")} if live else None,
         "hardware": nvidia_hardware(), "state": "", "problem": "", "effect": "", "others": [], "repair": None, "why": ""}
    if "torch_error" in info:
        s.update(state="no_torch", problem="PyTorch could not be loaded with this Python: " + info["torch_error"][:300])
        return s
    if not (info["gpu"] and info["cuda"]):
        s.update(state="no_gpu", problem="No NVIDIA GPU is available to PyTorch: ONNX Runtime is left as it is.")
        return s
    if info["cuda_ok"] and list(dists) == ["onnxruntime-gpu"] and not damage["onnxruntime-gpu"]:
        s.update(state="ok")
        return s
    torch_major = info["cuda"].split(".")[0]
    built = live.get("cuda_version", "")
    if not dists:
        problem = "ONNX Runtime is not installed: SortFormer (diarization model A), model D and the Voice Changer cannot run."
    elif len(dists) > 1:
        problem = "Several ONNX Runtime builds are installed. They share one folder and overwrite each other's files."
    elif "onnxruntime-gpu" not in dists:
        problem = f"The installed build ({next(iter(dists))}) has no NVIDIA CUDA support."
    elif damage["onnxruntime-gpu"]:
        problem = "Some onnxruntime-gpu files were overwritten by another build."
    elif built and built.split(".")[0] != torch_major:
        problem = f"onnxruntime-gpu is built for CUDA {built}, but PyTorch uses CUDA {info['cuda']}: its GPU part cannot start."
    else:
        problem = "onnxruntime-gpu could not run on the GPU" + (f": {info['cuda_error']}." if info["cuda_error"] else ".")
    effect = ""
    if dists:
        effect = "SortFormer (diarization model A) " + ("runs on the GPU for now, but the next change can break it." if info["cuda_ok"] else "runs on the CPU instead of the GPU.")
    target = GPU_BUILD.get(torch_major)
    inst = find_installer()
    if not target:
        why = f"no tested onnxruntime-gpu build is known for CUDA {info['cuda']} (supported: CUDA 12 and 13)."
    elif (info.get("cudnn") or 0) // 10000 != 9:
        why = f"onnxruntime-gpu {target} needs cuDNN 9, and PyTorch reports cuDNN {info.get('cudnn')}."
    elif not inst:
        why = "neither pip nor uv is available in this Python environment."
    elif list(dists) == ["onnxruntime-gpu"] and dists["onnxruntime-gpu"].version == target and not damage["onnxruntime-gpu"]:
        why = f"onnxruntime-gpu {target} is already the build for CUDA {torch_major}; installing it again would not change this."
    else:
        why = ""
    s.update(state="problem", problem=problem, effect=effect, why=why,
             others=sorted({f"{node} ({name})" for node, name in declarations() if name != "onnxruntime-gpu"}),
             repair=None if why else {"target": target, "cuda_major": torch_major, "removes": list(dists), "install": not dists})
    return s


def gpu_data():
    stage("Testing ONNX Runtime on the GPU")
    emit("progress", file="PyTorch and ONNX Runtime test (a separate process)", done=None, total=None)
    s = ort_status()
    stage("Checking ComfyUI-Manager protection")
    todo = blacklist_todo()
    return {"gpu": s, "manager": {"places": manager_places(), "todo": [{"file": p, "add": a} for p, a in todo]}}


def cmd_repair(_req):
    stage("Checking ONNX Runtime before the repair")
    s = ort_status()
    if not s["repair"]:
        say("No repair is offered: " + (s["why"] or s["problem"] or "ONNX Runtime works."), "warn")
        return False, {"gpu": s}
    rc = repair(installed(), s["repair"]["target"], find_installer(), s["device"])
    return rc == 0, {}


def cmd_protect(_req):
    todo = blacklist_todo()
    for path, add in todo:
        with open(path, "a+", encoding="utf-8", newline="") as f:
            f.seek(0)
            text = f.read()
            f.write(("" if not text or text.endswith("\n") else "\n") + "\n".join(add) + "\n")
        say(f"Added {', '.join(add)} to {path}")
    return True, {"changed": [p for p, _ in todo]}


# ---------------------------------------------------------------------------
# ONNX Runtime backups (Backups section)
# ---------------------------------------------------------------------------
def backup_roots():
    """Where repairs keep their backups: this utility's folder, then the folder of earlier versions (legacy)."""
    return [(os.path.join(BACKUP, "onnxruntime"), False), (os.path.join(COMFY, "models", "_nexustools_onnxruntime_backup"), True)]


def check_backup(folder, deep=False):
    """A backup folder as the window shows it. "valid" only when it was made for this Python environment, at this place,
    nothing changed ONNX Runtime since its repair (the rollback's own rules), and every saved file is there (deep: with
    its SHA-256). Nothing in the folder is run."""
    b = {"folder": folder, "created": "", "before": "", "after": None, "files": 0, "size": 0, "valid": False, "reason": ""}
    path = os.path.join(folder, "manifest.json")
    try:
        with open(path, encoding="utf-8") as f:
            m = json.load(f)
        entries = m["files"]
        b.update(created=m.get("created", ""), before=m.get("before", ""), after=m.get("after"), files=len(entries), size=sum(int(e["size"]) for e in entries))
    except (OSError, ValueError, KeyError, TypeError) as e:
        b["reason"] = f"no readable manifest.json ({type(e).__name__})"
        return b
    now = describe(installed())
    if os.path.normcase(os.path.realpath(folder)) != os.path.normcase(os.path.realpath(m.get("folder", ""))):
        b["reason"] = f"made for {m.get('folder')}: it was copied or moved"
    elif os.path.normcase(os.path.abspath(m.get("python", ""))) != os.path.normcase(PY) or os.path.normcase(os.path.abspath(m.get("site_packages", ""))) != os.path.normcase(SITE):
        b["reason"] = "made for another Python environment"
    elif "after" in m and now != m["after"]:
        b["reason"] = f"ONNX Runtime changed since this repair ({now or 'none'} is installed, the repair left {m['after'] or 'none'})"
    elif now == b["before"]:
        b["reason"] = "the installed ONNX Runtime is already the one this backup restores"
    else:
        for e in entries:
            stored = os.path.join(folder, "files", e["stored"])
            if not os.path.isfile(stored) or os.path.getsize(stored) != int(e["size"]) or (deep and sha256(stored) != e["sha256"]):
                b["reason"] = f"saved file damaged or missing: {e['stored']}"
                break
        else:
            b["valid"] = True
    return b


def backups_data():
    stage("Looking for ONNX Runtime backups")
    out = []
    for root, legacy in backup_roots():
        if os.path.isdir(root):
            for name in sorted(os.listdir(root), reverse=True):
                if os.path.isdir(os.path.join(root, name)):
                    out.append(dict(check_backup(os.path.join(root, name)), legacy=legacy))
    return {"backups": out, "backup_folder": os.path.join(BACKUP, "onnxruntime")}


def cmd_rollback(req):
    """Restores a recognized backup with the steps of its ROLLBACK.bat, done here: no file found on disk is run."""
    folder = os.path.abspath(req.get("folder", ""))
    if os.path.normcase(os.path.dirname(folder)) not in {os.path.normcase(r) for r, _ in backup_roots()}:
        say("This folder is not in a NexusTools backup location. Nothing was changed.", "error")
        return False, {}
    stage("Checking the backup", 1, 3)
    b = check_backup(folder, deep=True)
    if not b["valid"]:
        say(f"This backup cannot be restored: {b['reason']}. Nothing was changed.", "error")
        return False, {}
    if running():
        say("Close it, then restore again. Nothing was changed.", "warn")
        return False, {}
    inst = find_installer()
    if not inst:
        say("Neither pip nor uv is available in this Python environment. Nothing was changed.", "error")
        return False, {}
    with open(os.path.join(folder, "manifest.json"), encoding="utf-8") as f:
        m = json.load(f)
    if cancel_requested():
        say("Restore cancelled before any change.", "warn")
        return False, {}
    emit("critical", on=True)
    try:
        stage("Restoring " + (b["before"] or "the state without ONNX Runtime"), 2, 3)
        run_logged(package_cmd(inst, "uninstall", *DISTS))
        shutil.rmtree(os.path.join(SITE, "onnxruntime"), ignore_errors=True)
        for pattern in ("onnxruntime-*.dist-info", "onnxruntime_gpu-*.dist-info", "onnxruntime_openvino-*.dist-info", "onnxruntime_directml-*.dist-info"):
            for d in glob.glob(os.path.join(SITE, pattern)):
                shutil.rmtree(d, ignore_errors=True)
        saved = os.path.join(folder, "files", "site-packages")
        if os.path.isdir(saved):
            shutil.copytree(saved, SITE, dirs_exist_ok=True)
        for e in m["files"]:
            if e["stored"].startswith("outside"):
                shutil.copy2(os.path.join(folder, "files", e["stored"]), e["target"])
        stage("Checking the restored files", 3, 3)
        bad = [e["target"] for e in m["files"] if not os.path.isfile(e["target"]) or sha256(e["target"]) != e["sha256"]]
    except Exception as e:
        say(f"The restore stopped ({type(e).__name__}: {e}). The saved files are still in \"{folder}\".", "error")
        return False, {}
    finally:
        emit("critical", on=False)
    say(f"Files checked: {len(m['files'])}, different or missing: {len(bad)}")
    for t in bad:
        say("NOT RESTORED: " + t, "error")
    if bad:
        return False, {}
    say("Rollback complete. ComfyUI can be started again.")
    return True, {}


# ---------------------------------------------------------------------------
# Models: catalogue, locations, inventory
# ---------------------------------------------------------------------------
CATEGORIES = ("audio_separation", "diarization", "cosyvoice")  # the folder_paths categories of the three loaders
# key: (category, path inside a folder of that category, URL pinned to a revision or release, bytes, SHA-256 or None)
FILES = {
    "melband": ("audio_separation", "MelBandRoformer_fp16.safetensors", "https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/7dc5fa7824f1f3089a5c4b130d767004ccc1ed12/MelBandRoformer_fp16.safetensors", 456479072, "6119aef379a6c7264e0b37db65ae1e6488b8ca4a00baf56d6d244737b8488226"),
    "sortformer": ("diarization", "diar_streaming_sortformer_4spk-v2.1.onnx", "https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/6418561696a11506e38eb0babd64d7d1081554d5/diar_streaming_sortformer_4spk-v2.1.onnx", 492242946, "82b9c735e1cfc6b36b4ff8a994d9a0573e922d0e80a58a8553b2c58f7aff0c00"),
    # model.onnx comes out of this release archive (the size is the archive's); no checksum is published for either
    "segmentation": ("diarization", "sherpa-onnx-pyannote-segmentation-3-0/model.onnx", "https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2", 6958444, None),
    "eres2net": ("diarization", "3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx", "https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx", 39593762, "f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498"),
    "nemotron": ("diarization", "Nemotron-3-Diarization.nemo", "https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/52a432672732425e4c19765b9fec9b5810e6f4ba/Nemotron-3-Diarization.nemo", 198676480, "867c53f552998f772e5b5e5c082962ae85ee7ca5669c2bc17d7f615133d4e96d"),
}
SEG_DIR = "sherpa-onnx-pyannote-segmentation-3-0"
SEG_ARCHIVE = "sherpa-onnx-pyannote-segmentation-3-0.tar.bz2.part"  # in the diarization folder, removed once extracted
# Fun-CosyVoice3-0.5B-2512, revision 29e01c4 (the only one supported): sizes and SHA-256 come from the loader's discovery.py
CV_FOLDER = "Fun-CosyVoice3-0.5B-2512"
CV_URL = "https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/"
GROUPS = (  # (id, label, catalogue keys); None: Fun-CosyVoice3, checked with the loader's own discovery
    ("melband", "Mel-Band RoFormer", ("melband",)),
    ("A", "A - SortFormer v2.1", ("sortformer",)),
    ("B", "B - Sherpa", ("segmentation", "eres2net")),
    ("C", "C - Nemotron", ("nemotron",)),
    ("D", "D - ERes2Net Fixed Centroids", ("segmentation", "eres2net")),  # the very files of B
    ("cosyvoice", "Fun-CosyVoice3", None),
)
GROUP_KEYS = {gid: keys or () for gid, _, keys in GROUPS}
_hashes = None


def discovery():
    """The Voice Changer Model Loader's own rules and V1 file list: nodes/cosyvoice3_vc/discovery.py (standard library only)."""
    name = "nexustools_cosyvoice3_discovery"
    if name not in sys.modules:
        spec = importlib.util.spec_from_file_location(name, os.path.join(PKG, "nodes", "cosyvoice3_vc", "discovery.py"))
        mod = importlib.util.module_from_spec(spec)
        sys.modules[name] = mod
        spec.loader.exec_module(mod)
    return sys.modules[name]


def hash_key(p):
    st = os.stat(p)
    return f"{os.path.normcase(os.path.realpath(p))}|{st.st_size}|{st.st_mtime_ns}"


def hash_store():
    global _hashes
    if _hashes is None:
        _hashes = {}
        store = os.path.join(STATE, "hashes.json")
        if os.path.isfile(store):
            with open(store, encoding="utf-8") as f:
                _hashes = json.load(f)
    return _hashes


def remember_hash(path, digest):
    hash_store()[hash_key(path)] = digest
    with open(os.path.join(STATE, "hashes.json"), "w", encoding="utf-8") as f:
        json.dump(_hashes, f)


def file_sha(path):
    """SHA-256 of path, computed once per session of the window: kept in the session folder, keyed by path, size and date."""
    k = hash_key(path)
    if k not in hash_store():
        remember_hash(path, sha256(path, label=path))
    return _hashes[k]


def locations():
    """The model folders of the three categories in the order ComfyUI searches them, with where each comes from, and the
    download destinations. It mirrors ComfyUI: main.py reads ComfyUI/extra_model_paths.yaml (utils/extra_config.py, which calls
    folder_paths.add_model_folder_path for each line), then NexusTools appends ComfyUI/models/<category> when it is not there yet.
    ValueError when the file cannot be read as ComfyUI reads it.
    externals: every section with a base_path or a model type of the three, as possible install destinations:
    {name, label, base (normalised, or None), raw_base (as written), mapped {category: folder}, prefix ("models/" when the
    section's other model types are listed below models/, as in a ComfyUI folder)}."""
    roots = {c: [] for c in CATEGORIES}
    source = {}
    sections = [("ComfyUI models folder", {c: os.path.join(COMFY, "models", c) for c in CATEGORIES})]
    externals = []

    def add(cat, path, first, label):  # folder_paths.add_model_folder_path: no duplicate, is_default puts it first
        if path in roots[cat]:
            if first and roots[cat][0] != path:
                roots[cat].remove(path)
                roots[cat].insert(0, path)
        else:
            roots[cat].insert(0, path) if first else roots[cat].append(path)
        source.setdefault((cat, path), label)

    yml, config = read_yaml()
    if config is not None:
        here = os.path.dirname(os.path.abspath(yml))
        for name, conf in config.items():
            if conf is None:
                continue
            if not isinstance(conf, dict):
                raise ValueError(f'section "{name}" of "{yml}" is not a list of model types')
            base = section_base(conf, here, name)
            label = f'extra_model_paths.yaml, section "{name}"'
            mine = {}
            for cat in CATEGORIES:
                if cat not in conf:
                    continue
                if not isinstance(conf[cat], str):
                    raise ValueError(f'"{cat}" in section "{name}" of "{yml}" is not a text value')
                for line in conf[cat].split("\n"):
                    if not line:
                        continue
                    path = section_path(base, here, line)
                    add(cat, path, bool(conf.get("is_default")), label)
                    mine.setdefault(cat, path)
            if mine:
                sections.append((label, mine))
            if base or mine:
                rest = [line.strip().replace("\\", "/") for k, v in conf.items() if k not in YAML_SETTINGS and isinstance(v, str) for line in v.split("\n")]
                externals.append({"name": str(name), "label": label, "base": os.path.normpath(base) if base else None, "raw_base": conf.get("base_path"),
                                  "mapped": mine, "prefix": "models/" if any(r.startswith("models/") for r in rest) else ""})
    for cat, path in sections[0][1].items():
        add(cat, path, False, sections[0][0])
    return roots, source, sections, externals


YAML_SETTINGS = ("base_path", "is_default", "download_model_base")  # the keys of a section that are not model types


def read_yaml():
    """(path, parsed content or None) of ComfyUI/extra_model_paths.yaml; None also when the file does not exist. ValueError
    when it cannot be read as ComfyUI reads it (PyYAML), or is not a mapping of named sections."""
    yml = os.path.join(COMFY, "extra_model_paths.yaml")
    if not os.path.isfile(yml):
        return yml, None
    try:
        import yaml  # PyYAML: a ComfyUI requirement, which ComfyUI uses to read this file
    except ImportError:
        raise ValueError("PyYAML, which ComfyUI uses to read extra_model_paths.yaml, is not installed in this Python")
    try:
        with open(yml, encoding="utf-8") as f:
            config = yaml.safe_load(f)
    except (UnicodeDecodeError, yaml.YAMLError) as e:
        raise ValueError(f'"{yml}" cannot be read ({type(e).__name__}: {str(e)[:200]})')
    if config is not None and not isinstance(config, dict):
        raise ValueError(f'"{yml}" is not a list of named sections')
    return yml, config if config is not None else {}


def section_base(conf, here, name=""):
    """The base_path of a section as ComfyUI resolves it (variables, ~, relative to the file), or None."""
    base = conf.get("base_path")
    if not base:
        return None
    if not isinstance(base, str):
        raise ValueError(f'base_path in section "{name}" of extra_model_paths.yaml is not a text value')
    base = os.path.expandvars(os.path.expanduser(base))
    return base if os.path.isabs(base) else os.path.abspath(os.path.join(here, base))


def section_path(base, here, line):
    """One line of a model type, as ComfyUI resolves it."""
    return os.path.normpath(os.path.join(base, line) if base else line if os.path.isabs(line) else os.path.abspath(os.path.join(here, line)))


def folders_data():
    """locations() as data, with the warnings of the console utility."""
    yml = os.path.join(COMFY, "extra_model_paths.yaml")
    out = {"yaml": yml, "yaml_exists": os.path.isfile(yml), "error": "", "roots": {}, "sections": [], "warnings": []}
    try:
        roots, source, sections, externals = locations()
    except ValueError as e:
        out["error"] = f"The model folders cannot be known: {e}. ComfyUI reads this file the same way."
        return out, None
    out["roots"] = {c: [{"path": p, "source": source[c, p], "exists": os.path.isdir(p)} for p in roots[c]] for c in CATEGORIES}
    out["sections"] = [{"label": label, "folders": cats} for label, cats in sections]
    if os.path.basename(os.path.dirname(PY)).lower() == "python_embeded":  # portable: its start scripts may add folders
        for script in glob.glob(os.path.join(os.path.dirname(COMFY), "*.bat")):
            with open(script, encoding="utf-8", errors="replace") as f:
                if re.search(r"--(extra-model-paths-config|base-directory)\b", f.read()):
                    out["warnings"].append(f"{os.path.basename(script)} starts ComfyUI with --extra-model-paths-config or --base-directory: the folders these options add or change are not shown here, nor checked.")
    return out, (roots, sections, externals)


def check_file(key, roots):
    """(state, path, text) of FILES[key] as ComfyUI finds it: the first registered folder that has it (folder_paths.get_full_path)."""
    cat, rel, _, size, digest = FILES[key]
    for root in roots[cat]:
        path = os.path.join(root, *rel.split("/"))
        if os.path.isfile(path):
            actual = os.path.getsize(path)
            if digest is None:
                return ("valid", path, "present; not verified, its source publishes no checksum") if actual else ("invalid", path, "empty file")
            if actual != size:
                return "invalid", path, f"{actual} bytes, expected {size}"
            if file_sha(path) != digest:
                return "invalid", path, "SHA-256 does not match"
            return "valid", path, "size and SHA-256 OK"
    return "missing", None, "not found"


def cosyvoice_folders(roots):
    """{model folder name: [paths of the five runtime files found below it, in every cosyvoice folder]}; folders holding none
    of the five files belong to other models and are left out."""
    d = discovery()
    found = {}
    for name in d.list_model_names(roots["cosyvoice"]):
        paths = []
        for root in roots["cosyvoice"]:
            for top, _, names in os.walk(os.path.join(root, name)):
                paths += [os.path.join(top, n) for n in names if n in d.ARTIFACT_NAMES]
        if paths:
            found[name] = paths
    return found


def check_cosyvoice(roots):
    """(status, details, files) of Fun-CosyVoice3 with the Voice Changer Model Loader's own discovery: any folder name directly
    inside a cosyvoice folder, its five files together in one folder below it, each with the supported size and SHA-256."""
    d = discovery()
    found, files = [], []
    for name, paths in cosyvoice_folders(roots).items():
        files += paths
        have = {os.path.basename(p) for p in paths}
        try:
            art = d.resolve_model(name, roots["cosyvoice"])
        except FileNotFoundError:
            found.append(("incomplete", f'"{name}": {len(have)} of the 5 files' + (", not together in one folder" if len(have) == 5 else "")))
            continue
        except ValueError as e:
            found.append(("invalid", f'"{name}": {e}'))
            continue
        bad = [n for n, (size, digest) in d.V1_ARTIFACTS.items() if os.path.getsize(art.paths[n]) != size or file_sha(art.paths[n]) != digest]
        found.append(("invalid", f'"{art.payload_dir}": not the supported {", ".join(bad)}') if bad else ("valid", f'"{art.payload_dir}": size and SHA-256 OK'))
    states = {s for s, _ in found}
    status = "Installed" if "valid" in states else "Invalid" if "invalid" in states else "Incomplete" if states else "Missing"
    return status, [t for _, t in found] or ["no model folder in the cosyvoice folders"], files


def inventory(roots):
    """[row] for the six groups: id, label, status, details, location, size and files found. A file shared by B and D is
    checked once."""
    states, rows = {}, []
    for gid, label, keys in GROUPS:
        if keys is None:
            try:
                status, details, files = check_cosyvoice(roots)
            except Exception as e:  # discovery.py needs Python 3.12 or later
                status, details, files = "Invalid", [f"could not be checked ({type(e).__name__}: {e})"], []
        else:
            for k in keys:
                if k not in states:
                    states[k] = check_file(k, roots)
            kinds = {states[k][0] for k in keys}
            status = "Invalid" if "invalid" in kinds else "Installed" if kinds == {"valid"} else "Missing" if kinds == {"missing"} else "Incomplete"
            details = [f"{FILES[k][1]}: {states[k][2]}" for k in keys]
            files = [states[k][1] for k in keys if states[k][1]]
        try:
            location = os.path.commonpath(files) if len(files) > 1 else os.path.dirname(files[0]) if files else ""
        except ValueError:  # on several drives
            location = "several folders"
        rows.append({"id": gid, "label": label, "status": status, "details": details, "files": files, "location": location,
                     "size": sum(os.path.getsize(p) for p in files if os.path.isfile(p)),
                     "shared_with": "B" if gid == "D" else "D" if gid == "B" else ""})
    return rows, states


def models_data():
    stage("Reading the model folders")
    folders, found = folders_data()
    if not found:
        say(folders["error"], "error")
        return {"folders": folders, "models": []}
    stage("Checking the installed models")
    rows, _ = inventory(found[0])
    return {"folders": folders, "models": rows}


def install_data():
    return {"comfy": COMFY, "python": PY, "python_version": platform.python_version(),
            "kind": "Windows portable" if os.path.basename(os.path.dirname(PY)).lower() == "python_embeded" else "standard (" + os.path.basename(os.path.dirname(os.path.dirname(PY))) + ")",
            "backup": BACKUP, "package": PKG}


def cmd_diagnose(_req):
    _steps["of"] = 6  # installation, model folders, models, ONNX Runtime test, ComfyUI-Manager, backups
    stage("Reading the installation")
    data = {"install": install_data()}
    data.update(models_data())
    data.update(gpu_data())
    data.update(backups_data())
    return True, data


def cmd_models(_req):
    _steps["of"] = 2
    return True, models_data()


def cmd_gpu(_req):
    _steps["of"] = 3
    data = gpu_data()
    data.update(backups_data())
    return True, data


# ---------------------------------------------------------------------------
# Installing models: the console utility's plan, then its download engine (curl, .part, size and SHA-256, no overwrite)
# ---------------------------------------------------------------------------
def cosyvoice_plan(roots, dest_root):
    """Files to download for Fun-CosyVoice3, into <cosyvoice folder>/Fun-CosyVoice3-0.5B-2512; a reason (str) when it is not safe."""
    d = discovery()
    have = [r for r in roots["cosyvoice"] if os.path.isdir(os.path.join(r, CV_FOLDER))]
    if len(have) > 1:
        return f'"{CV_FOLDER}" exists in several cosyvoice folders, and the loader refuses such a name: keep only one of them.'
    target = os.path.join(have[0] if have else dest_root, CV_FOLDER)
    for top, _, names in os.walk(target):
        if os.path.normcase(top) != os.path.normcase(target) and set(names) & set(d.ARTIFACT_NAMES):
            return f'"{target}" has model files in a subfolder: complete it by hand.'
    items = []
    for name, (size, digest) in d.V1_ARTIFACTS.items():
        path = os.path.join(target, name)
        if not os.path.isfile(path):
            items.append({"kind": "F", "path": path, "url": CV_URL + name, "size": size, "sha256": digest, "part": path + ".part"})
        elif os.path.getsize(path) != size or file_sha(path) != digest:
            return f'"{path}" is not the supported file: move or delete it, then try again.'
    return items


def plan_for(rows, states, roots, chosen, dest):
    """(items, notes) to install the chosen rows into the destination folders dest ({category: folder}); a str when unsafe."""
    items, notes, done = [], [], set()
    for r in chosen:
        if r["id"] == "cosyvoice":
            got = cosyvoice_plan(roots, dest["cosyvoice"])
            if isinstance(got, str):
                return f'{r["label"]}: {got}'
            items += got
            continue
        for k in GROUP_KEYS[r["id"]]:
            if k in done or states[k][0] == "valid":
                continue
            done.add(k)
            cat, rel, url, size, digest = FILES[k]
            if k == "segmentation":
                items.append({"kind": "S", "path": os.path.join(dest[cat], SEG_DIR, "model.onnx"), "folder": dest[cat], "url": url, "size": size, "sha256": None, "part": os.path.join(dest[cat], SEG_ARCHIVE)})
            else:
                path = os.path.join(dest[cat], *rel.split("/"))
                items.append({"kind": "F", "path": path, "url": url, "size": size, "sha256": digest, "part": path + ".part"})
            for root in roots[cat]:
                part = os.path.join(root, SEG_ARCHIVE if k == "segmentation" else os.path.join(*rel.split("/")) + ".part")
                if root != dest[cat] and os.path.isfile(part):
                    notes.append(f'An interrupted download is in "{part}". Choose that folder to resume it instead.')
    for i in items:
        have = os.path.getsize(i["part"]) if os.path.isfile(i["part"]) else 0
        i["partial"] = have if have <= i["size"] else 0  # the download discards a partial file larger than expected
    return items, notes



def token(*parts):
    """A short fingerprint of what the user was shown: the change runs only if the plan made again just before is the same."""
    return hashlib.sha256(json.dumps(parts, sort_keys=True, default=str).encode("utf-8")).hexdigest()[:16]


def install_plans(req):
    """(rows, plans, yaml_exists). The default ComfyUI folders (index 0), then each external models folder of
    extra_model_paths.yaml: the folders a section lists for the needed model types, else <base_path>/<model type>, which the
    installation then registers in extra_model_paths.yaml (plan["register"]). Each with its download plan, or an error.
    ValueError when the model folders cannot be known (extra_model_paths.yaml unreadable, for example)."""
    folders, found = folders_data()
    if not found:
        raise ValueError(folders["error"])
    roots, sections, externals = found
    rows, states = inventory(roots)
    chosen = [r for r in rows if r["id"] in req.get("groups", []) and r["status"] in ("Missing", "Incomplete")]
    if not chosen:
        return rows, [], folders["yaml_exists"]
    needed = sorted({FILES[k][0] for r in chosen for k in GROUP_KEYS[r["id"]]} | ({"cosyvoice"} if any(r["id"] == "cosyvoice" for r in chosen) else set()))
    key = lambda dest: tuple(os.path.normcase(dest[c]) for c in needed)
    dests = [("default", sections[0][0], {c: sections[0][1][c] for c in needed}, None)]
    seen, problems = {key(dests[0][2])}, []
    for e in externals:
        missing = [c for c in needed if c not in e["mapped"]]
        if missing and not e["base"]:
            problems.append(f'{e["label"]} has no base_path and does not list {", ".join(missing)}')
            continue
        dest = {c: e["mapped"].get(c) or os.path.normpath(os.path.join(e["base"], e["prefix"] + c)) for c in needed}
        if key(dest) not in seen:  # the same folders through two sections: offered once
            seen.add(key(dest))
            dests.append(("external", e["label"], dest, e))
    plans = []
    for i, (kind, label, dest, e) in enumerate(dests):
        plan = {"index": i, "kind": kind, "label": label, "folders": dest, "groups": [r["id"] for r in chosen], "register": None}
        unknown = [c for c in needed if os.path.normcase(dest[c]) not in {os.path.normcase(p) for p in roots[c]}]
        got = yaml_registration(e, dest, unknown, externals) if unknown else None
        if isinstance(got, str):
            plan.update(error=got, items=[], notes=[])
        else:
            plan["register"] = got
            got = plan_for(rows, states, roots, chosen, dest)
            if isinstance(got, str):
                plan.update(error=got, items=[], notes=[])
            else:
                plan.update(error="", items=got[0], notes=got[1], total=sum(x["size"] for x in got[0]), download=sum(x["size"] - x["partial"] for x in got[0]))
        plan["token"] = token(plan["folders"], plan["register"])
        plans.append(plan)
    if folders["yaml_exists"] and len(dests) == 1:  # never a silent fallback: the external choice is shown, with the reason
        plans.append({"index": None, "kind": "external", "label": "extra_model_paths.yaml", "folders": {}, "groups": [r["id"] for r in chosen], "register": None,
                      "error": "; ".join(problems) or "no section of extra_model_paths.yaml gives an external models folder (base_path)", "items": [], "notes": [], "token": ""})
    for p in (problems if len(dests) > 1 else []):
        say(f"Not offered: {p}.", "warn")
    return rows, plans, folders["yaml_exists"]


def cmd_install_plan(req):
    stage("Preparing the installation")
    try:
        _, plans, yaml_exists = install_plans(req)
    except ValueError as e:
        say(str(e), "error")
        return False, {}
    if not plans:
        say("Nothing to install: the chosen models are installed, or invalid (an invalid file is never replaced: remove it first).", "warn")
    return True, {"plans": plans, "yaml_exists": yaml_exists}


def verify(path, size, digest, cached=False):
    """The console utility's :verify: exact size, then SHA-256 when one is known (cached: an installed file, hashed once a session)."""
    actual = os.path.getsize(path)
    if actual != size:
        say(f"Size: {actual} bytes, expected {size} bytes.", "warn")
        return False
    if not digest:
        say("Size OK.")
        return True
    ok = (file_sha(path) if cached else sha256(path, label=path)) == digest
    say("Size and SHA-256 OK." if ok else "SHA-256 mismatch.", "info" if ok else "warn")
    return ok


def download(part, url, size, digest, progress):
    """The console utility's :download: curl into part (resumed), then the check. True when part is complete and valid."""
    have = os.path.getsize(part) if os.path.isfile(part) else 0
    if have > size:
        say("The partial file is larger than expected: it is discarded.", "warn")
        os.remove(part)
        have = 0
    os.makedirs(os.path.dirname(part), exist_ok=True)
    if have < size:
        if have:
            say("Resuming an interrupted download...")
        p = subprocess.Popen([CURL, "-L", "--fail", "--retry", "3", "--retry-delay", "5", "--connect-timeout", "30", "-C", "-", "-sS", "-o", part, url],
                             stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, creationflags=NO_WINDOW)
        window = [(time.monotonic(), have)]  # (time, bytes) of the last seconds: the download speed
        while p.poll() is None:
            time.sleep(0.25)  # how often the size of the .part file is read; it does not slow the download
            if cancel_requested():
                p.terminate()
                p.wait()
                say("Download cancelled. The partial file is kept: the next installation resumes it.", "warn")
                raise Cancelled()
            now = os.path.getsize(part) if os.path.isfile(part) else 0
            window = [w for w in window if w[0] > time.monotonic() - 3] + [(time.monotonic(), now)]
            seconds = window[-1][0] - window[0][0]
            progress(now, (window[-1][1] - window[0][1]) / seconds if seconds > 0.5 else None)
        err = p.stderr.read().decode(errors="replace").strip()
        if p.returncode:
            say(f"ERROR: the download failed (curl {p.returncode}{': ' + err if err else ''}). Any partial file is kept: install again to resume.", "error")
            return False
    have = os.path.getsize(part) if os.path.isfile(part) else 0
    progress(have, None)
    if have < size:
        say("ERROR: the download is incomplete. Install again to resume.", "error")
        return False
    if not verify(part, size, digest):
        say("The downloaded file is not valid: it was removed.", "error")
        os.remove(part)
        return False
    return True


def install_file(i, progress):
    """:item_run. "downloaded", "skipped" or "failed"."""
    path = i["path"]
    if os.path.exists(path):
        say("Already present: checking it...")
        if not verify(path, i["size"], i["sha256"], cached=True):
            say("This file is not the supported one. It was NOT changed. Remove it, then install again.", "error")
            return "failed"
        say("Valid, skipped.")
        return "skipped"
    if not download(i["part"], i["url"], i["size"], i["sha256"], progress):
        return "failed"
    if os.path.exists(path):
        say(f"ERROR: {os.path.basename(path)} appeared during the download. Nothing was overwritten.", "error")
        return "failed"
    os.rename(i["part"], path)  # refuses to replace an existing file
    if i["sha256"]:
        remember_hash(path, i["sha256"])  # just checked: the refreshed list does not hash it again
    say("Installed.")
    return "downloaded"


def install_segmentation(i, progress):
    """:segmentation_line. Only model.onnx is needed. The archive is kept under a .part name, so a user's own archive is
    never used or deleted. It is removed only after model.onnx has been extracted and checked."""
    seg, seg_dir, arc = i["path"], os.path.dirname(i["path"]), i["part"]
    xtmp = os.path.join(i["folder"], ".nexustools-extract.tmp")
    if os.path.exists(seg):
        if os.path.getsize(seg) == 0:
            say("The existing file is empty. It was NOT changed. Remove it, then install again.", "error")
            return "failed"
        say("Already present, skipped.")
        return "skipped"
    say("Archive sherpa-onnx-pyannote-segmentation-3-0.tar.bz2")
    if not download(arc, i["url"], i["size"], None, progress):
        return "failed"
    shutil.rmtree(xtmp, ignore_errors=True)  # this utility's own temporary folder
    os.makedirs(xtmp)
    say("Extracting model.onnx...")
    # tar.exe takes only legacy code page paths: run it inside xtmp with relative ASCII paths.
    rc = subprocess.run([TAR, "-xjf", "..\\" + SEG_ARCHIVE, SEG_DIR + "/model.onnx"], cwd=xtmp, stdin=subprocess.DEVNULL, capture_output=True, creationflags=NO_WINDOW).returncode
    out = os.path.join(xtmp, SEG_DIR, "model.onnx")
    try:
        if rc != 0:
            say("ERROR: the archive could not be extracted. It was kept for the next try.", "error")
            return "failed"
        if not os.path.isfile(out) or os.path.getsize(out) == 0:
            say("ERROR: model.onnx is missing or empty in the archive.", "error")
            return "failed"
        os.makedirs(seg_dir, exist_ok=True)
        if os.path.exists(seg):
            say("ERROR: model.onnx appeared during the download. Nothing was overwritten.", "error")
            return "failed"
        os.rename(out, seg)
    finally:
        shutil.rmtree(xtmp, ignore_errors=True)
    os.remove(arc)
    say(f"Installed [{os.path.getsize(seg)} bytes]. Temporary archive removed.")
    return "downloaded"


def cmd_install(req):
    stage("Preparing the installation")
    try:
        _, plans, _ = install_plans(req)
    except ValueError as e:
        say(f"{e} Nothing was downloaded.", "error")
        return False, {}
    plan = next((p for p in plans if p["index"] is not None and p["index"] == req.get("dest")), None)
    if not plan or plan["error"]:
        say((plan or {}).get("error") or "This destination cannot be used for these models. Nothing was downloaded.", "error")
        return False, {}
    if plan["token"] != req.get("token"):
        say("The destination changed since you chose it (the model folders or extra_model_paths.yaml changed). Nothing was downloaded or changed: choose again.", "error")
        return False, {}
    reg = plan["register"]
    if reg:  # registered first: a cancelled or failed download leaves its .part files in a folder ComfyUI already knows
        stage("Registering the external models folder in extra_model_paths.yaml")
        try:
            saved = apply_registration(reg)
        except (ValueError, OSError) as e:
            say(f"extra_model_paths.yaml could not be changed safely: {e}. Nothing was downloaded.", "error")
            return False, {}
        for c in reg["values"]:
            os.makedirs(plan["folders"][c], exist_ok=True)
        say(f'Registered {", ".join(reg["values"])} in section "{reg["section"]}" of extra_model_paths.yaml. The previous file is saved as "{saved}".')
        say("Restart ComfyUI to use the new folders: ComfyUI reads extra_model_paths.yaml only when it starts (R is not enough).")
    items = plan["items"]
    todo = sum(i["size"] - i["partial"] for i in items) or 1
    counts = {"downloaded": 0, "skipped": 0, "failed": 0}
    failed, done_before = [], 0
    try:
        for n, i in enumerate(items, 1):
            stage(f"Installing {os.path.basename(i['path'])}", n, len(items))
            say(f'"{i["path"]}"')
            start = i["partial"]

            def progress(have, speed, i=i, start=start):
                emit("progress", file=i["path"], done=have, total=i["size"], speed=speed, overall_done=done_before + max(0, have - start), overall_total=todo)

            got = (install_segmentation if i["kind"] == "S" else install_file)(i, progress)
            counts[got] += 1
            if got == "failed":
                failed.append(i["path"])
            done_before += i["size"] - start
            if cancel_requested() and n < len(items):
                say("Installation cancelled. Partial files are kept for the next installation.", "warn")
                return False, {"cancelled": True, **counts, "failed_files": failed}
    except Cancelled:
        return False, {"cancelled": True, **counts, "failed_files": failed}
    say(f"Downloaded: {counts['downloaded']}, skipped (already valid): {counts['skipped']}, failed: {counts['failed']}.")
    if counts["failed"] == 0:
        say("Restart ComfyUI, or press R in ComfyUI, to see the new models.")
    return counts["failed"] == 0, {**counts, "failed_files": failed}


# ---------------------------------------------------------------------------
# Removing models: only the catalogue files of the chosen groups, never a folder's other files
# ---------------------------------------------------------------------------
def removal_plan(req):
    found = folders_data()[1]
    if not found:
        raise ValueError("the model folders cannot be known: see the Paths section")
    roots = found[0]
    rows, _ = inventory(roots)
    chosen = [r for r in rows if r["id"] in req.get("groups", [])]
    kept_groups = [r for r in rows if r["id"] not in req.get("groups", []) and r["status"] != "Missing"]
    keep = {k for r in kept_groups for k in GROUP_KEYS[r["id"]]}
    files, kept, seen = [], [], set()
    inside = os.path.normcase(os.path.join(COMFY, "models")) + os.sep

    def add(path, group):
        if os.path.normcase(path) in seen or not os.path.isfile(path):
            return
        seen.add(os.path.normcase(path))
        files.append({"path": path, "size": os.path.getsize(path), "group": group, "external": not os.path.normcase(path).startswith(inside)})

    for r in chosen:
        if r["id"] == "cosyvoice":
            for paths in cosyvoice_folders(roots).values():
                for p in paths:
                    add(p, r["label"])
                    add(p + ".part", r["label"])
            for root in roots["cosyvoice"]:
                for name in discovery().ARTIFACT_NAMES:
                    add(os.path.join(root, CV_FOLDER, name + ".part"), r["label"])
            continue
        for k in GROUP_KEYS[r["id"]]:
            cat, rel, *_ = FILES[k]
            users = [g["label"] for g in kept_groups if k in GROUP_KEYS[g["id"]]]
            for root in roots[cat]:
                path = os.path.join(root, *rel.split("/"))
                part = os.path.join(root, SEG_ARCHIVE) if k == "segmentation" else path + ".part"
                if k in keep:
                    if os.path.isfile(path):
                        kept.append({"path": path, "reason": "also used by " + ", ".join(users)})
                    continue
                add(path, r["label"])
                add(part, r["label"])
    external = any(f["external"] for f in files)
    folders, edits = external_cleanup(roots, files, found[2], inside)
    plan = {"groups": [r["id"] for r in chosen], "files": files, "kept": kept, "total": sum(f["size"] for f in files), "folders": folders, "yaml": edits,
            "warning": "Some of these files are outside this ComfyUI installation, in a folder registered in extra_model_paths.yaml. Other ComfyUI installations may use the same folder." if external else ""}
    plan["token"] = token([f["path"] for f in files], folders, edits)
    return plan


def is_link(p):
    """A symbolic link or a junction (any reparse point): never followed, never removed as a folder."""
    try:
        return os.path.islink(p) or bool(getattr(os.lstat(p), "st_file_attributes", 0) & 0x400)  # FILE_ATTRIBUTE_REPARSE_POINT
    except OSError:
        return False


def tree(folder):
    """Every entry below folder, hidden ones too, without entering links or junctions."""
    out = []
    with os.scandir(folder) as it:
        for e in it:
            out.append(e.path)
            if not is_link(e.path) and e.is_dir(follow_symlinks=False):
                out += tree(e.path)
    return out


def external_cleanup(roots, files, externals, inside):
    """(folders, edits) for the model-type folders outside ComfyUI that hold files to delete. A folder goes, with its entry in a
    NexusTools section of extra_model_paths.yaml, only when nothing but those files is in it (case A); a folder with anything
    else in it (case B: other files, empty folders, links; case C: other NexusTools models), a link or junction, a base_path
    folder, or one that a section not written by NexusTools lists, stays and the file is not changed.
    folders: [{path, action: "remove" | "keep", reason, subfolders (deepest first)}]; edits: [{section, key, path}]."""
    doomed = {os.path.normcase(f["path"]) for f in files}
    if not externals or not any(not d.startswith(inside) for d in doomed):
        return [], []
    yml, config = read_yaml()
    here = os.path.dirname(os.path.abspath(yml))
    users = {}  # normcase(folder): [(section, key, lines in that value)] for every model type of every section
    for name, conf in (config or {}).items():
        if not isinstance(conf, dict):
            continue
        base = section_base(conf, here, name)
        for k, v in conf.items():
            if k in YAML_SETTINGS or not isinstance(v, str):
                continue
            lines = [x for x in v.split("\n") if x]
            for line in lines:
                users.setdefault(os.path.normcase(section_path(base, here, line)), []).append((str(name), str(k), len(lines)))
    bases = {os.path.normcase(e["base"]) for e in externals if e["base"]} | {os.path.normcase(COMFY), os.path.normcase(os.path.join(COMFY, "models"))}
    known = {os.path.normcase(os.path.join(r, *FILES[k][1].split("/"))) for k in FILES for r in roots[FILES[k][0]]}
    try:
        known |= {os.path.normcase(p) for paths in cosyvoice_folders(roots).values() for p in paths}
    except Exception:  # discovery.py needs Python 3.12 or later: those files then count as other files (the folder stays)
        pass
    folders, edits, done = [], [], set()
    for cat in CATEGORIES:
        for root in roots[cat]:
            nc = os.path.normcase(root)
            if nc in done or nc.startswith(inside) or not any(d.startswith(nc + os.sep) for d in doomed):
                continue
            done.add(nc)
            keep = lambda why: folders.append({"path": root, "action": "keep", "reason": why, "subfolders": []})
            if nc in bases:
                keep("it is a base folder of extra_model_paths.yaml, never removed")
                continue
            if is_link(root):
                keep("it is a link or junction")
                continue
            entries = tree(root)
            other = [p for p in entries if os.path.normcase(p) not in doomed and (is_link(p) or not os.path.isdir(p))]
            other += [p for p in entries if os.path.isdir(p) and not is_link(p) and not any(d.startswith(os.path.normcase(p) + os.sep) for d in doomed)]
            if other:
                mine = [p for p in other if os.path.normcase(p) in known]
                keep(f"other NexusTools model files remain ({len(mine)})" if mine else f"other files or folders remain ({len(other)}), for example \"{other[0]}\"")
                continue
            listed = users.get(nc, [])
            foreign = [s for s, _, _ in listed if not OWN_SECTION.fullmatch(s)]
            if foreign or any(n > 1 for _, _, n in listed):
                keep(f'section "{(foreign or [listed[0][0]])[0]}" of extra_model_paths.yaml lists it: the folder and the file are left as they are')
                continue
            folders.append({"path": root, "action": "remove", "reason": "empty once these files are deleted",
                            "subfolders": sorted((p for p in entries if os.path.isdir(p)), key=lambda p: -p.count(os.sep))})
            edits += [{"section": s, "key": k, "path": root} for s, k, _ in listed]
    for e in edits:  # a NexusTools section left with base_path alone goes too
        gone = {x["key"] for x in edits if x["section"] == e["section"]}
        e["section_removed"] = not [k for k in config[e["section"]] if k not in YAML_SETTINGS and k not in gone]
    return folders, edits


def cmd_remove_plan(req):
    stage("Preparing the removal")
    return True, removal_plan(req)


def cmd_remove(req):
    stage("Preparing the removal")
    plan = removal_plan(req)  # made again now: the files, the folders and extra_model_paths.yaml as they are at this moment
    confirmed = {os.path.normcase(p) for p in req.get("files", [])}
    if {os.path.normcase(f["path"]) for f in plan["files"]} != confirmed or plan["token"] != req.get("token"):
        say("The model files, their folders or extra_model_paths.yaml changed since you confirmed the removal. Nothing was deleted: check the list again.", "error")
        return False, {}
    removed, errors, freed = 0, [], 0
    folders = set()
    for n, f in enumerate(plan["files"], 1):
        emit("progress", file=f["path"], done=n - 1, total=len(plan["files"]), action="Deleting")
        try:
            os.remove(f["path"])
            removed += 1
            freed += f["size"]
            folders.add(os.path.dirname(f["path"]))
            say(f'Deleted "{f["path"]}"')
        except OSError as e:
            errors.append(f["path"])
            say(f'Not deleted: "{f["path"]}" ({e.strerror or e})', "error")
    # The model folders this utility creates go too once empty (os.rmdir: never a folder with anything left inside).
    for d in folders:
        if os.path.basename(d) in (SEG_DIR, CV_FOLDER):
            try:
                os.rmdir(d)
                say(f'Removed the empty folder "{d}"')
            except OSError:
                pass
    emit("progress", file="", done=len(plan["files"]), total=len(plan["files"]), action="Deleting")
    say(f"Deleted: {removed} files ({freed / 1e9:.2f} GB). Not deleted: {len(errors)}.")
    # External model-type folders left empty (case A): their subfolders, then the folder, each only once found empty (os.rmdir,
    # never recursive); then their NexusTools entries in extra_model_paths.yaml, only for the folders actually removed.
    gone, file_errors = set(), bool(errors)
    for f in plan["folders"]:
        if f["action"] != "remove" or file_errors:
            if f["action"] == "keep":
                say(f'Kept the folder "{f["path"]}": {f["reason"]}.')
            continue
        try:
            for d in f["subfolders"] + [f["path"]]:
                if os.path.isdir(d) and not is_link(d):
                    if os.listdir(d):
                        raise OSError(f'"{d}" is not empty')
                    os.rmdir(d)
            gone.add(os.path.normcase(f["path"]))
            say(f'Removed the empty folder "{f["path"]}"')
        except OSError as e:
            errors.append(f["path"])
            say(f'The folder "{f["path"]}" was kept: {e.strerror or e}. extra_model_paths.yaml still lists it.', "error")
    edits = [e for e in plan["yaml"] if os.path.normcase(e["path"]) in gone]
    saved = ""
    if edits:
        try:
            saved = apply_unregistration(edits)
            for e in edits:
                say(f'Removed "{e["key"]}" from section "{e["section"]}" of extra_model_paths.yaml' + (", and the section, now empty." if e["section_removed"] else "."))
            say(f'The previous extra_model_paths.yaml is saved as "{saved}". Restart ComfyUI to apply it.')
        except (ValueError, OSError) as e:
            errors.append("extra_model_paths.yaml")
            say(f"extra_model_paths.yaml could not be changed safely: {e}. It still lists the removed folder(s): ComfyUI ignores a missing folder, and you can remove the line(s) by hand.", "error")
    return not errors, {"removed": removed, "freed": freed, "errors": errors, "yaml_saved": saved}


# ---------------------------------------------------------------------------
# extra_model_paths.yaml (Paths section): an existing file only
# ---------------------------------------------------------------------------
def yaml_change(req):
    """(lines to add, change) for registering req["folder"]; change is None and lines is a reason when it is not possible.
    change = (yml, raw, text, new, expected, base)."""
    import yaml
    yml = os.path.join(COMFY, "extra_model_paths.yaml")
    if not os.path.isfile(yml):
        return "There is no extra_model_paths.yaml: the models use the default ComfyUI models folders.", None, None
    folder = (req.get("folder") or "").strip().strip('"').strip()
    if not (folder and os.path.isabs(folder) and os.path.isdir(folder)):
        return "This is not the full path of an existing folder.", None, None
    folder = os.path.normpath(folder)
    if re.search(r"[%^$]", folder):
        return "A path with %, ^ or $ is not supported here: ComfyUI reads $ and % as variables.", None, None
    found = folders_data()[1]
    if not found:
        return "extra_model_paths.yaml cannot be read as ComfyUI reads it: correct it first.", None, None
    roots = found[0]
    cats = [c for c in CATEGORIES if os.path.normpath(os.path.join(folder, c + "/")) not in roots[c]]
    if not cats:
        return "This folder is already registered for the three model types.", None, None
    base = folder.replace("\\", "/")
    block = ["nexustools:", f'    base_path: "{base}"'] + [f"    {c}: {c}/" for c in cats]
    with open(yml, "rb") as f:
        raw = f.read()
    try:
        text = raw.decode("utf-8")
        old = yaml.safe_load(text)
    except (UnicodeDecodeError, yaml.YAMLError) as e:
        return f"The file cannot be read safely ({type(e).__name__}).", None, block
    old = {} if old is None else old
    if not isinstance(old, dict):
        return "The file does not have the usual structure.", None, block
    name = free_section(old, text)  # "nexustools", or "nexustools_2"... when the setup already added one
    block[0] = name + ":"
    nl = "\r\n" if b"\r\n" in raw else "\n"
    lines = [f"# Added by the NexusTools setup utility on {datetime.datetime.now():%Y-%m-%d %H:%M}."] + block
    new = text + ("" if not text or text.endswith("\n") else nl) + (nl if text else "") + nl.join(lines) + nl
    expected = dict(old, **{name: {"base_path": base, **{c: c + "/" for c in cats}}})
    return lines, (yml, raw, new, expected), block


def cmd_yaml_plan(req):
    lines, change, block = yaml_change(req)
    if change is None:
        say(lines, "warn")
        return True, {"possible": False, "reason": lines, "manual": block or []}
    return True, {"possible": True, "file": change[0], "lines": lines}


def cmd_yaml_add(req):
    """Appends the "nexustools" section. The rest of the file is kept byte for byte, after a verified backup; the new file is
    read back with PyYAML, as ComfyUI reads it, before it replaces the old one (atomically)."""
    import yaml
    lines, change, block = yaml_change(req)
    if change is None:
        say(f"{lines} extra_model_paths.yaml was not changed.", "error")
        return False, {"manual": block or []}
    if lines[1:] != (req.get("lines") or [None])[1:]:  # the first line is the dated comment
        say("The lines to add changed since you confirmed them. Nothing was changed.", "error")
        return False, {}
    yml, raw, new, expected = change
    try:
        saved = write_yaml(yml, raw, new, expected)
    except (OSError, ValueError) as e:
        say(f"The change could not be made safely: {e}.", "error")
        return False, {"manual": block}
    say(f'Added. The previous file is saved as "{saved}".')
    say("Restart ComfyUI to use it: ComfyUI reads extra_model_paths.yaml only when it starts (R is not enough).")
    return True, {"saved": saved}


# The sections the setup writes: "nexustools", "nexustools_2"... Only these are ever extended or reduced; every other section
# of the file is left byte for byte. Each change is made on the text (comments, order, encoding and line ends kept), then
# checked by reading the result back with PyYAML and comparing it with the expected content.
OWN_SECTION = re.compile(r"nexustools(_\d+)?")
NOTE = "# Added by the NexusTools setup utility on "


def free_section(config, text):
    n, name = 1, "nexustools"
    while name in config or re.search(r"^" + re.escape(name) + r"\s*:", text, re.M):
        n += 1
        name = f"nexustools_{n}"
    return name


def yaml_scalar(s):
    """s as a YAML value: plain when that is unambiguous, else single-quoted (no escapes: any Windows path reads back as is)."""
    return s if re.fullmatch(r"[A-Za-z0-9_][A-Za-z0-9_./-]*", s) else "'" + s.replace("'", "''") + "'"


def section_span(lines, name):
    """(first, end) line indexes of the top-level block section name: its "name:" line, to after its last indented line.
    None when there is no such plain block (a flow mapping, or no section)."""
    head = re.compile(re.escape(name) + r"\s*:\s*(#.*)?\r?\n?")
    for i, line in enumerate(lines):
        if head.fullmatch(line):
            end = i + 1
            for j in range(i + 1, len(lines)):
                s = lines[j]
                if not s.strip() or s.lstrip().startswith("#"):
                    continue
                if s[0] not in " \t":
                    break
                end = j + 1
            return i, end
    return None


def child_indent(lines, first, end):
    body = [s for s in lines[first + 1:end] if s.strip() and not s.lstrip().startswith("#")]
    if not body or any(s.startswith("\t") or re.match(r" +\t", s) for s in body):
        raise ValueError("the NexusTools section is indented with tabs, or empty: change it by hand")
    return re.match(r" +", body[0]).group(0)


def load_yaml_text():
    """(yml, raw bytes, text, parsed mapping, line end) of extra_model_paths.yaml."""
    import yaml
    yml = os.path.join(COMFY, "extra_model_paths.yaml")
    with open(yml, "rb") as f:
        raw = f.read()
    try:
        text = raw.decode("utf-8")
        config = yaml.safe_load(text)
    except (UnicodeDecodeError, yaml.YAMLError) as e:
        raise ValueError(f"the file cannot be read safely ({type(e).__name__})") from None
    config = {} if config is None else config
    if not isinstance(config, dict):
        raise ValueError("the file does not have the usual structure")
    return yml, raw, text, config, "\r\n" if b"\r\n" in raw else "\n"


def yaml_registration(e, dest, cats, externals):
    """What registering dest[c] for the categories cats needs: {section, new, base, values {category: value}, lines}, the
    lines being what the user is shown; a reason (str) when it cannot be done. The values are relative to the section's
    base_path, written as in the user's own section, so ComfyUI resolves them the same way."""
    if not e or not e["base"]:
        return "these folders are not registered in extra_model_paths.yaml, and no base_path says where they are"
    if not os.path.isdir(e["base"]):
        return f'the external models folder "{e["base"]}" does not exist'
    if not isinstance(e["raw_base"], str) or re.search(r"[\x00-\x1f]", e["raw_base"]):
        return f'the base_path of {e["label"]} cannot be copied safely'
    values = {}
    for c in cats:
        try:
            rel = os.path.relpath(dest[c], e["base"]).replace("\\", "/")
        except ValueError:  # another drive
            rel = ".."
        if rel.startswith("..") or os.path.isabs(rel):
            return f'"{dest[c]}" is not inside "{e["base"]}"'
        values[c] = rel + "/"
    own = next((x for x in externals if OWN_SECTION.fullmatch(x["name"]) and x["base"] and os.path.normcase(x["base"]) == os.path.normcase(e["base"])), None)
    try:
        _, _, text, config, _ = load_yaml_text()
    except (OSError, ValueError) as err:
        return f"extra_model_paths.yaml cannot be read safely ({err})"
    if own and any(c in (config.get(own["name"]) or {}) for c in cats):
        own = None  # it lists the model type elsewhere (another base): a new section, rather than changing that line
    section = own["name"] if own else free_section(config, text)
    base = own["raw_base"] if own else e["raw_base"]
    lines = [] if own else [f"{section}:", f"    base_path: {yaml_scalar(base)}"]
    lines += [f"    {c}: {yaml_scalar(v)}" for c, v in values.items()]
    return {"section": section, "new": not own, "base": base, "values": values, "lines": lines}


def apply_registration(reg):
    """Adds reg's lines to extra_model_paths.yaml: into its NexusTools section, or as a new section at the end. The backup path."""
    yml, raw, text, config, nl = load_yaml_text()
    sec, values = reg["section"], reg["values"]
    lines = text.splitlines(keepends=True)
    if reg["new"]:
        if sec in config or re.search(r"^" + re.escape(sec) + r"\s*:", text, re.M):
            raise ValueError(f'a section "{sec}" appeared meanwhile')
        block = [f"{NOTE}{datetime.datetime.now():%Y-%m-%d %H:%M}.", f"{sec}:", f"    base_path: {yaml_scalar(reg['base'])}"]
        block += [f"    {c}: {yaml_scalar(v)}" for c, v in values.items()]
        new = text + ("" if not text or text.endswith("\n") else nl) + (nl if text.strip() else "") + nl.join(block) + nl
        expected = dict(config, **{sec: {"base_path": reg["base"], **values}})
    else:
        span = section_span(lines, sec)
        if span is None or not isinstance(config.get(sec), dict) or any(c in config[sec] for c in values):
            raise ValueError(f'section "{sec}" changed or is not a simple list: register the folder by hand')
        first, end = span
        indent = child_indent(lines, first, end)
        if not lines[end - 1].endswith("\n"):
            lines[end - 1] += nl
        lines[end:end] = [f"{indent}{c}: {yaml_scalar(v)}{nl}" for c, v in values.items()]
        new = "".join(lines)
        expected = dict(config, **{sec: dict(config[sec], **values)})
    return write_yaml(yml, raw, new, expected)


def apply_unregistration(edits):
    """Removes the edits' lines from their NexusTools sections, and a section left with only its settings (with the note the
    setup wrote above it). The backup path."""
    yml, raw, text, config, nl = load_yaml_text()
    lines = text.splitlines(keepends=True)
    expected = dict(config)
    spans = []
    for sec in {e["section"] for e in edits}:
        span = section_span(lines, sec)
        if span is None or not isinstance(config.get(sec), dict):
            raise ValueError(f'section "{sec}" changed or is not a simple list: remove the lines by hand')
        spans.append((span, sec))
    for (first, end), sec in sorted(spans, reverse=True):  # from the end of the file: the earlier line numbers stay right
        keys = {e["key"] for e in edits if e["section"] == sec}
        if not [k for k in config[sec] if k not in YAML_SETTINGS and k not in keys]:
            if first and lines[first - 1].startswith(NOTE):
                first -= 1
            if first and not lines[first - 1].strip():
                first -= 1
            del lines[first:end]
            del expected[sec]
            continue
        for k in keys:
            at = [j for j in range(first + 1, end) if re.match(r"\s+" + re.escape(k) + r"\s*:\s*\S", lines[j])]
            if len(at) != 1:
                raise ValueError(f'"{k}" in section "{sec}" is not on one line: remove it by hand')
            del lines[at[0]]
            end -= 1
        expected[sec] = {k: v for k, v in config[sec].items() if k not in keys}
    return write_yaml(yml, raw, "".join(lines), expected)


def write_yaml(yml, raw, new, expected):
    """Replaces extra_model_paths.yaml (read as raw) with the text new: a verified backup first, then new is written beside it,
    read back with PyYAML (as ComfyUI reads it) and compared with expected, refused if the file changed meanwhile, and swapped
    in atomically (os.replace). The backup path; ValueError when it cannot be done safely: the file is then unchanged."""
    import yaml
    tmp = yml + ".nexustools-tmp"
    folder = os.path.join(BACKUP, "configuration", datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
    first, n = folder, 1
    while os.path.exists(folder):  # two changes in the same second: each keeps its own backup
        n += 1
        folder = f"{first}-{n}"
    saved = os.path.join(folder, "extra_model_paths.yaml")
    try:
        os.makedirs(folder)
        shutil.copy2(yml, saved)
        with open(saved, "rb") as f:
            if f.read() != raw:
                raise OSError("the backup copy does not match the file")
        with open(tmp, "xb") as f:
            f.write(new.encode("utf-8"))
            f.flush()
            os.fsync(f.fileno())
        with open(tmp, encoding="utf-8") as f:
            back = yaml.safe_load(f)
        if (back if back is not None else {}) != expected:
            raise ValueError("the new file does not read back as expected")
        with open(yml, "rb") as f:
            if f.read() != raw:
                raise ValueError("another program changed the file meanwhile")
        os.replace(tmp, yml)
    except (OSError, ValueError, yaml.YAMLError) as e:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise ValueError(f"{e}. extra_model_paths.yaml was not changed") from None
    return saved


COMMANDS = {"diagnose": cmd_diagnose, "models": cmd_models, "gpu": cmd_gpu, "install-plan": cmd_install_plan, "install": cmd_install,
            "remove-plan": cmd_remove_plan, "remove": cmd_remove, "repair": cmd_repair, "protect": cmd_protect, "rollback": cmd_rollback,
            "yaml-plan": cmd_yaml_plan, "yaml-add": cmd_yaml_add}


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if COMMAND not in COMMANDS or not (COMFY and BACKUP and STATE):
        emit("result", ok=False, error="usage: NexusTools-Setup.py <command> <ComfyUI folder> <backup folder> <session folder> [<request.json>]", data={})
        return 2
    try:
        ok, data = COMMANDS[COMMAND](request())
    except Exception as e:  # the window always gets a result
        say(f"Stopped unexpectedly ({type(e).__name__}: {e}).", "error")
        emit("result", ok=False, error=f"{type(e).__name__}: {e}", data={})
        return 1
    emit("result", ok=bool(ok), error="", data=data)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
