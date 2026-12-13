"""Regions Assembler - NexusTools: rebuilds a Load Video selection with each region's MiniMax H3 clip at its exact frames and samples.

The job (Regions Generator's `regions` output, region_plan.build_job) holds Load Video's plan and every region's layout (region_plan.layout).
The Generator's lists run the H3 chain once per REGENERATED region; this node receives those lists (is_input_list) in the same order:
generated_frames and generated_audio (each region's final sound: straight from the H3 audio decoder, or after Normalize / Speaker / Voice Changer /
Mixer, used as it comes). Both are lazy: a run that regenerates no region never asks for them, so the generation chain does not run.
A regenerated region's clip is kept in ComfyUI's system user directory user/__nexustools_regions (persistent across restarts, never
served over HTTP), in a folder per clip key (clip_key: what the clip is made from -- its region, settings and the source frames and
samples it conditions on, nothing of the other regions): every generation is a version of its own (never written over another),
and current.json names the one the region uses. A run keeps its new clips, then points the regions at them, only once the whole
rebuild has succeeded; a failed run leaves every region on the version it had. A region not regenerated this run takes its current
version -- refused with a message when it has none, never filled.

Retention (CACHE_HOURS): each clip folder's expires.json holds when it may go ({"expires": epoch seconds}). Every successful run that uses a
clip -- new or reused -- moves it to at least now + the node's cache_hours (a longer keep, by another node, is never shortened).
cleanup_expired runs once when ComfyUI starts (the pack's on_load: before any prompt runs) and removes the folders past their time. A
folder without expires.json (made before retention, or its file lost) is not removed then: it gets now + LEGACY_GRACE_HOURS and is logged.
Only folders named as clip keys (40 hex digits) are ever removed, each first renamed to <key>.deleting (a removal cut short is finished by
the next cleanup); a folder Windows will not remove stays and is logged. flush() (the node's Flush Cache) removes every clip, refused while
a prompt runs.

Assembly: Load Video's output is cut at the parts to generate; each region becomes its layout's parts, in order -- picture and sound from
the clip, or from the source where the policy keeps them. Source samples are copied unchanged (the plan's own sample cuts); a clip's sound
is placed with its frame 0 at the output frame the layout gives it and fills up to its last part's output end, so picture and sound never
drift by more than a sample. 10 ms crossfades join the clip's sound to the source's on the clip's side only. The untouched parts of the
source stay bit-identical. The whole result is in RAM (frames as float32, as a VIDEO built from components); the VIDEO carries the rebuilt
soundtrack, and the `audio` output is that same soundtrack.
"""

import hashlib
import json
import logging
import os
import secrets
import shutil
import time
from fractions import Fraction

import numpy as np
import torch

import comfy.audio
import folder_paths
from comfy_api.latest import InputImpl, Types, io

from .checkpoint_files import compact
from .region_plan import H3_FPS
from .video_regions import sample_index

_NODE_NAME = "Regions Assembler - NexusTools"
RegionsJob = io.Custom("NEXUSTOOLS_REGIONS")
XFADE = 0.01  # seconds
STORE = "nexustools_regions"
SILENT_RATE = 32000  # MiniMax H3's audio rate: the sound of a source without one
# a new clip's end-anchor frame vs the original frame b (mean abs, 0-255): ~3 when H3 received the anchor (VAE round trip; 2.75 - 3.5 in
# the 2026-10-27/28 H3 runs, with and without the turbo LoRA), 24 - 30 when it never reached the sampler
END_ANCHOR_MAD = 12
# the generation contract a kept clip was made under, part of its clip key: 2 = the guides reach the sampler and each region has its own
# seed (2026-10-28). Clips of contract 1 may have been made without their guides; they stay on disk, never matched again.
CLIP_CONTRACT = 2
# how long a clip is kept after its last use: the Keep Cache choices (hours), the factory one, the custom range
CACHE_HOURS = (24, 48, 168, 720)
DEFAULT_CACHE_HOURS = 48
MIN_CACHE_HOURS, MAX_CACHE_HOURS = 1, 8760
LEGACY_GRACE_HOURS = 48
EXPIRES = "expires.json"
DELETING = ".deleting"


def _out_sample(k: int, sr: int) -> int:
    return sample_index(k / H3_FPS, sr)


def _source_sample(plan: dict, k: int, total_samples: int) -> int:
    """The source sample of output frame `k`, one of the plan's cuts (0, a part's ends, the selection's end)."""
    if k == 0:
        return 0
    if k == plan["frames"]:
        return total_samples
    for t in plan["targets"]:
        for f, s in zip(t["frames"], t["samples"]):
            if f == k:
                return s
    raise ValueError(f"{_NODE_NAME}: frame {k} is not a cut of the plan")


def assemble(job: dict, frames: np.ndarray, audio: np.ndarray, sr: int, clips: dict) -> tuple[np.ndarray, np.ndarray]:
    """The rebuilt (frames uint8 [N, H, W, 3], audio float32 [C, S]) from Load Video's frames / audio (at `sr`) and `clips` {key: (frames
    uint8, audio float32 [C, S] at `sr`)}."""
    plan = job["plan"]
    pieces, f = [], 0  # (n frames, video ("source", frame) | (key, clip frame), audio ("source", frame) | (key, clip frame))
    for r in job["regions"]:
        a, b = r["target"]["frames"]
        if a > f:
            pieces.append((a - f, ("source", f), ("source", f)))
        for part in r["layout"]["parts"]:
            c0, c1 = part["clip"]
            src = part.get("source", [a])[0]
            pieces.append((c1 - c0, ("source", src) if part["video"] == "source" else (r["key"], c0),
                           ("source", src) if part["audio"] == "source" else (r["key"], c0)))
        f = b
    if f < plan["frames"]:
        pieces.append((plan["frames"] - f, ("source", f), ("source", f)))
    for key, (cf, _) in clips.items():
        if cf.shape[1:] != frames.shape[1:]:
            raise ValueError(f"{_NODE_NAME}: region {key}'s clip is {cf.shape[2]}x{cf.shape[1]}, Load Video's selection {frames.shape[2]}x{frames.shape[1]}: "
                             "set the H3 width and height to the selection's.")
    out_frames, out_audio, k, pos = [], [], 0, 0
    xf = round(XFADE * sr)
    ramp = np.linspace(0, 1, xf, endpoint=False, dtype=np.float32)
    for i, (n, (vk, v0), (ak, a0)) in enumerate(pieces):
        if vk == "source":
            out_frames.append(frames[v0:v0 + n])
        else:
            cf = clips[vk][0]
            if cf.shape[0] < v0 + n:
                raise ValueError(f"{_NODE_NAME}: region {vk}'s clip has {cf.shape[0]} frames, its layout needs {v0 + n}.")
            out_frames.append(cf[v0:v0 + n])
        if ak == "source":
            seg = audio[:, _source_sample(plan, a0, audio.shape[1]):_source_sample(plan, a0 + n, audio.shape[1])]
        else:
            ca = clips[ak][1]
            end = _out_sample(k + n, sr)
            start = _out_sample(k, sr) - _out_sample(k - a0, sr)  # clip frame 0 at output frame k - a0
            seg = ca[:, start:start + end - pos]
            if seg.shape[1] < end - pos:
                if end - pos - seg.shape[1] > sr // H3_FPS:
                    raise ValueError(f"{_NODE_NAME}: region {ak}'s clip audio ends {(end - pos - seg.shape[1]) / sr:.3f} s before its frames.")
                seg = np.pad(seg, ((0, 0), (0, end - pos - seg.shape[1])))
            seg = seg.copy()
            if i > 0 and pieces[i - 1][2][0] == "source" and xf <= seg.shape[1]:  # the source's own continuation fades into the clip
                prev = _source_sample(plan, pieces[i - 1][2][1] + pieces[i - 1][0], audio.shape[1])
                if prev + xf <= audio.shape[1]:
                    seg[:, :xf] = audio[:, prev:prev + xf] * (1 - ramp) + seg[:, :xf] * ramp
            if i + 1 < len(pieces) and pieces[i + 1][2][0] == "source" and xf <= seg.shape[1]:
                nxt = _source_sample(plan, pieces[i + 1][2][1], audio.shape[1])
                if nxt >= xf:
                    seg[:, -xf:] = seg[:, -xf:] * (1 - ramp) + audio[:, nxt - xf:nxt] * ramp
        out_audio.append(seg)
        k += n
        pos += seg.shape[1]
    return np.concatenate(out_frames), np.concatenate(out_audio, axis=1).astype(np.float32)


def _channels(audio: np.ndarray, channels: int) -> np.ndarray:
    if audio.shape[0] == channels:
        return audio
    if channels == 1:
        return audio.mean(0, keepdims=True)
    return np.repeat(audio.mean(0, keepdims=True), channels, axis=0)


def clip_key(job: dict, region: dict, frames: np.ndarray, audio: np.ndarray, sr: int) -> str:
    """What a region's clip is made from, as far as this pack sees it: CLIP_CONTRACT, its target, settings (the prompt and the seed among
    them) and layout (region_plan.layout), the plan's fps, policy and selection, Load Video's frame size, sample rate and channels, and the
    very frames and samples its layout conditions H3 on -- the first frame, the end anchor, the video and audio guides -- read from Load
    Video's output (frames uint8, audio). A change to any of them is another clip; another region, or any frame or sample this one does not
    read, leaves it valid. A First / Last Frame image (settings first_frame_image / last_frame_image: the Generator puts the image's digest
    there) stands for the original frame it replaces, which is then not read. The nodes that make the clip (model, LoRA, sampler, H3
    conditioning and its wiring) are in the settings too, as their digest h3_chain (regions_generator.clip_chain)."""
    plan, lay = job["plan"], region["layout"]
    h = hashlib.sha256(json.dumps([CLIP_CONTRACT, plan["fps"], plan["policy"], plan.get("selection_mode"), region["target"], region["settings"], lay,
                                   list(frames.shape[1:]), sr, audio.shape[0]], sort_keys=True).encode())
    settings = region["settings"]
    if lay["first_frame"] is not None and not settings.get("first_frame_image"):
        h.update(np.ascontiguousarray(frames[lay["first_frame"]]).tobytes())
    for guide in lay["guides"]:
        if guide["kind"] == "audio":
            h.update(np.ascontiguousarray(audio[:, guide["samples"][0]:guide["samples"][1]]).tobytes())
        elif not (guide["kind"] == "image" and settings.get("last_frame_image")):  # the video guide, the end anchor
            h.update(np.ascontiguousarray(frames[guide["frames"][0]:guide["frames"][1]]).tobytes())
    return h.hexdigest()


def _region_dir(key: str) -> str:
    """The folder of one clip key (clip_key): every generation kept for it, and current.json naming the one used."""
    return os.path.join(folder_paths.get_system_user_directory(STORE), key[:40])


def _replace_file(path: str, write) -> None:
    staging = path + ".part"
    write(staging)
    os.replace(staging, path)


def store_clip(key: str, clip: tuple) -> str:
    """Keeps `clip` as a NEW version of `key` (never over another one) and returns its name; `key` still uses its current version until
    select_clip."""
    base = _region_dir(key)
    os.makedirs(base, exist_ok=True)
    while True:
        version = f"{time.strftime('%Y%m%d-%H%M%S')}-{secrets.token_hex(3)}"
        if not os.path.exists(os.path.join(base, version + ".pt")):
            break
    data = {"frames": compact(torch.from_numpy(clip[0])), "audio": compact(torch.from_numpy(clip[1]))}
    _replace_file(os.path.join(base, version + ".pt"), lambda path: torch.save(data, path))
    return version


def select_clip(key: str, version: str) -> None:
    """Makes `version` (store_clip's) the clip `key` uses."""
    def write(path):
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"version": version}, f)
    _replace_file(os.path.join(_region_dir(key), "current.json"), write)


def _expires(base: str) -> float | None:
    """When the clip folder `base` may go (epoch seconds), None when not known (no or a malformed expires.json)."""
    try:
        with open(os.path.join(base, EXPIRES), encoding="utf-8") as f:
            value = json.load(f)["expires"]
    except (OSError, ValueError, KeyError, TypeError):
        return None
    return float(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def _keep_until(base: str, expires: float) -> None:
    def write(path):
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"expires": expires}, f)
    _replace_file(os.path.join(base, EXPIRES), write)


def keep_for(key: str, hours: int) -> None:
    """`key`'s clip used now: kept at least `hours` more (never shortened)."""
    base = _region_dir(key)
    _keep_until(base, max(_expires(base) or 0, time.time() + hours * 3600))


def _is_key(name: str) -> bool:
    return len(name) == 40 and all(c in "0123456789abcdef" for c in name)


def _clip_dirs() -> list[tuple[str, str]]:
    """The store's clip folders [(name, path)] -- only those named as clip keys: nothing else there is ever touched."""
    base = folder_paths.get_system_user_directory(STORE)
    if not os.path.isdir(base):
        return []
    return [(e.name, e.path) for e in os.scandir(base) if e.is_dir(follow_symlinks=False) and _is_key(e.name)]


def _folder_bytes(path: str) -> int:
    return sum(e.stat().st_size for e in os.scandir(path) if e.is_file(follow_symlinks=False))


def _remove(path: str) -> bool:
    """Removes one clip folder: renamed first (a removal cut short is never taken for a clip), then deleted. False when Windows keeps it."""
    doomed = path + DELETING
    try:
        os.replace(path, doomed)
        shutil.rmtree(doomed)
        return True
    except OSError as e:
        logging.warning("%s: could not remove the kept clip %s: %s", _NODE_NAME, os.path.basename(path), e)
        return False


def cache_info() -> dict:
    """The whole store as it is now: {clips, bytes} (file sizes only: no clip is read)."""
    dirs = _clip_dirs()
    return {"clips": len(dirs), "bytes": sum(_folder_bytes(path) for _, path in dirs)}


def cleanup_expired(now: float | None = None) -> dict:
    """Startup: removes the clip folders past their time, finishes removals cut short, gives the folders without a time (older ones) now +
    LEGACY_GRACE_HOURS. Never raises: a failure is logged and the next start tries again."""
    now = time.time() if now is None else now
    done = {"removed": 0, "bytes": 0, "legacy": 0, "failed": 0}
    try:
        base = folder_paths.get_system_user_directory(STORE)
        if not os.path.isdir(base):
            return done
        for e in os.scandir(base):
            if e.is_dir(follow_symlinks=False) and e.name.endswith(DELETING) and _is_key(e.name[:-len(DELETING)]):
                shutil.rmtree(e.path, ignore_errors=True)
        for name, path in _clip_dirs():
            expires = _expires(path)
            if expires is None:
                _keep_until(path, now + LEGACY_GRACE_HOURS * 3600)
                done["legacy"] += 1
            elif expires <= now:
                size = _folder_bytes(path)
                if _remove(path):
                    done["removed"] += 1
                    done["bytes"] += size
                else:
                    done["failed"] += 1
    except OSError as e:
        logging.warning("%s: the kept clips were not cleaned up: %s", _NODE_NAME, e)
        return done
    if done["removed"] or done["failed"]:
        failed = f", {done['failed']} could not be removed" if done["failed"] else ""
        logging.info("%s: %d expired kept clip(s) removed (%.1f MB)%s.", _NODE_NAME, done["removed"], done["bytes"] / 1e6, failed)
    if done["legacy"]:
        logging.info("%s: %d kept clip(s) had no retention time: kept %d hours from now, then removed unless a run uses them.",
                     _NODE_NAME, done["legacy"], LEGACY_GRACE_HOURS)
    return done


def flush() -> dict:
    """Removes every kept clip (the node's Flush Cache): {removed, bytes, failed}."""
    done = {"removed": 0, "bytes": 0, "failed": 0}
    for name, path in _clip_dirs():
        size = _folder_bytes(path)
        if _remove(path):
            done["removed"] += 1
            done["bytes"] += size
        else:
            done["failed"] += 1
    return done


def _prompt_running() -> bool:
    from server import PromptServer  # the running server's queue (absent in tests and tooling)
    running, _ = PromptServer.instance.prompt_queue.get_current_queue()
    return bool(running)


def register_cache_routes() -> bool:
    """GET /nexustools/regions_cache: {clips, bytes}. POST /nexustools/regions_cache/flush: every clip removed -- 409 while a prompt runs
    (a Generator's decision and its Assembler may be between them). False outside a running ComfyUI server."""
    try:
        from aiohttp import web
        from server import PromptServer
    except ImportError:
        return False
    instance = getattr(PromptServer, "instance", None)
    if instance is None:
        return False
    headers = {"Cache-Control": "no-store"}

    @instance.routes.get("/nexustools/regions_cache")
    async def get_cache(request):
        return web.json_response(cache_info(), headers=headers)

    @instance.routes.post("/nexustools/regions_cache/flush")
    async def post_flush(request):
        if _prompt_running():
            return web.json_response({"error": "A workflow is running: flush the cache once it has finished."}, status=409, headers=headers)
        done = flush()  # {removed, bytes (freed), failed}, then what is left
        return web.json_response({**done, "clips": cache_info()["clips"]}, headers=headers)

    return True


def kept_version(key: str) -> str | None:
    """The version `key` uses, when it has one and its file is there: a kept clip valid for these inputs (clip_key); else None."""
    base = _region_dir(key)
    try:
        with open(os.path.join(base, "current.json"), encoding="utf-8") as f:
            version = json.load(f)["version"]
    except FileNotFoundError:
        return None
    return version if os.path.isfile(os.path.join(base, f"{version}.pt")) else None


def store_token() -> str:
    """The state of the kept results (every folder's current version, and whether its file is there): what a node deciding from them
    gives ComfyUI as its fingerprint, so a new version, a moved pointer or a deleted file is a change and nothing else is."""
    base = folder_paths.get_system_user_directory(STORE)
    h = hashlib.sha256()
    for key in sorted(os.listdir(base)) if os.path.isdir(base) else []:
        h.update(f"{key}:{kept_version(key)};".encode())
    return h.hexdigest()


def source_arrays(comps) -> tuple[np.ndarray, np.ndarray, int]:
    """Load Video's output as the clips are keyed and assembled from: frames uint8 [N, H, W, 3], audio float32 [C, S], its sample rate (a
    source without sound: stereo silence at SILENT_RATE)."""
    frames = (comps.images.clamp(0, 1) * 255).round().to(torch.uint8).cpu().numpy()
    if comps.audio is not None:
        return frames, comps.audio["waveform"][0].float().cpu().numpy(), int(comps.audio["sample_rate"])
    return frames, np.zeros((2, _out_sample(len(frames), SILENT_RATE)), np.float32), SILENT_RATE


def load_clip(key: str, name: str) -> tuple | None:
    """`key`'s current version, or None when it has none; `name`: the region, for the message."""
    base = _region_dir(key)
    try:
        with open(os.path.join(base, "current.json"), encoding="utf-8") as f:
            version = json.load(f)["version"]
    except FileNotFoundError:
        return None
    path = os.path.join(base, f"{version}.pt")
    if not os.path.isfile(path):
        raise ValueError(f"{_NODE_NAME}: the kept result of region {name} ({version}) is missing from {base}: regenerate the region.")
    data = torch.load(path, map_location="cpu", weights_only=True)
    return data["frames"].numpy(), data["audio"].numpy()


class RegionsAssemblerNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_RegionsAssembler",
            display_name="Regions Assembler - NexusTools",
            category="NexusTools/Video",
            description="Rebuilds the Load Video selection with each region's H3 clip at its exact frames and samples; the untouched parts stay bit-identical.",
            is_input_list=True,
            inputs=[
                io.Video.Input("video", tooltip="The same Load Video - NexusTools output as the Regions Generator."),
                RegionsJob.Input("regions", tooltip="From the Regions Generator: the plan and every region's layout."),
                io.Image.Input("generated_frames", optional=True, lazy=True, tooltip="The decoded H3 frames, one batch per regenerated region (the H3 chain's list)."),
                io.Audio.Input("generated_audio", optional=True, lazy=True,
                               tooltip="Each regenerated region's final sound, in the same order: the H3 audio decoder's, or after Normalize / Speaker / Voice Changer / Mixer."),
                io.Int.Input("cache_hours", default=DEFAULT_CACHE_HOURS, min=MIN_CACHE_HOURS, max=MAX_CACHE_HOURS, optional=True, socketless=True,
                             tooltip="Keep Cache: how long a kept clip stays after its last use, in hours (the node's settings)."),
            ],
            outputs=[
                io.Video.Output("video", tooltip="The rebuilt video with its rebuilt soundtrack, for Save Video - NexusTools."),
                io.Audio.Output("audio", tooltip="The same rebuilt soundtrack as the video's, for audio nodes downstream."),
            ],
        )

    @classmethod
    def check_lazy_status(cls, video, regions, **generated):
        # a run that regenerates nothing never asks for the generation chain: everything comes from the kept results.
        # `generated` holds only the connected ones (asking for an unconnected input is an error).
        return list(generated) if regions[0]["regenerate"] else []

    @classmethod
    def execute(cls, video, regions, generated_frames=None, generated_audio=None, cache_hours=None) -> io.NodeOutput:
        if len(video) != 1 or len(regions) != 1:
            raise ValueError(f"{_NODE_NAME}: connect one Load Video output and one Regions Generator.")
        job, comps = regions[0], video[0].get_components()
        plan = job["plan"]
        if not job["regenerate"]:  # not asked for (check_lazy_status)
            generated_frames = generated_audio = None
        sounds = generated_audio or []
        frames, audio, sr = source_arrays(comps)
        if len(frames) != plan["frames"]:
            raise ValueError(f"{_NODE_NAME}: the video has {len(frames)} frames, the Regions Generator's plan {plan['frames']}: connect the same Load Video to both.")
        wanted = len(job["regenerate"])
        for name, given in (("generated_frames", generated_frames or []), ("generated_audio", sounds)):
            if len(given) != wanted:
                raise ValueError(f"{_NODE_NAME}: {wanted} region(s) regenerated ({', '.join(job['regenerate']) or 'none'}), {len(given)} {name} received.")
        keys = {r["key"]: clip_key(job, r, frames, audio, sr) for r in job["regions"]}
        clips = {}
        for key, f, a in zip(job["regenerate"], generated_frames or [], sounds):
            wave = a["waveform"][0].float().cpu()
            if int(a["sample_rate"]) != sr:
                wave = comfy.audio.resample(wave, int(a["sample_rate"]), sr)
            clips[key] = ((f.clamp(0, 1) * 255).round().to(torch.uint8).cpu().numpy(), _channels(wave.numpy(), audio.shape[0]))
        new = dict(clips)
        for r in job["regions"]:
            if r["key"] not in clips:
                clip = load_clip(keys[r["key"]], r["key"])
                if clip is None:
                    raise ValueError(f"{_NODE_NAME}: region {r['key']} has no kept result for these settings: regenerate it on the Regions Generator.")
                clips[r["key"]] = clip
        out_frames, out_audio = assemble(job, frames, audio, sr, clips)
        for r in job["regions"]:
            end = r["layout"]["end_anchor"]
            if r["key"] in new and end is not None and not r["settings"].get("last_frame_image"):  # an image of the user's: not frame `end`
                idx = next(g["frame_idx"] for g in r["layout"]["guides"] if g["kind"] == "image")
                diff = float(np.abs(new[r["key"]][0][idx].astype(np.int16) - frames[end]).mean())
                if diff > END_ANCHOR_MAD:
                    logging.warning("%s: region %s's Last Frame Anchor was not followed (clip frame %d differs from frame %d by %.1f, ~3 when "
                                    "followed): check that H3 Region Conditioning gets region_context and feeds the sampler's positive.",
                                    _NODE_NAME, r["key"], idx, end, diff)
        # kept only once the whole rebuild succeeded: every new clip as a new version, then each region's current one -- an earlier
        # generation is never overwritten, and a failed run moves nothing
        versions = {key: store_clip(keys[key], clip) for key, clip in new.items()}
        for key, version in versions.items():
            select_clip(keys[key], version)
        hours = min(max(int((cache_hours or [DEFAULT_CACHE_HOURS])[0]), MIN_CACHE_HOURS), MAX_CACHE_HOURS)
        for r in job["regions"]:
            keep_for(keys[r["key"]], hours)  # each clip this run used, new or kept: its retention counts from now
        sound = {"waveform": torch.from_numpy(out_audio)[None], "sample_rate": sr}
        result = InputImpl.VideoFromComponents(Types.VideoComponents(images=torch.from_numpy(out_frames).float() / 255.0, audio=sound, frame_rate=Fraction(H3_FPS)))
        return io.NodeOutput(result, sound)
