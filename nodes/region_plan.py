"""The rules shared by Regions Generator and Regions Assembler - NexusTools: which modes a Load Video policy allows, the durations a region
may take, MiniMax H3's frame grid, and where each part of a region's H3 clip goes -- the LAYOUT the Generator conditions H3 with and the
Assembler rebuilds the video from. Pure functions on the plan of Load Video (video_regions.region_plan) and the Generator's settings.

Modes by the (global) policy of the parts to generate:
  black + mute   Replace, Extend
  black + keep   Replace
  keep  + mute   Replace (the audio only, experimental: H3 has no real video-to-audio mode)
  keep  + keep   none: Load Video keeps the whole region, there is nothing for H3 to make
Replace keeps the region's length; Extend takes a total of more than the region and at most MAX_FRAMES, in its place. Durations are frames
at H3_FPS; a value out of range is refused, never rounded or clamped.

Layout of a region [a, b) (L = b - a frames, T its total, the clip's frame c at c / H3_FPS, its sample j at the clip's own timeline):
  - black video: H3 starts from the original frame a - 1 (when there is one) as first_frame, so the region's frames start at clip frame 1,
    and may end on the original frame b (end_anchor, an image guide at the clip frame right after the generated sequence -- after the
    region for Replace, after its whole total for Extend; the Assembler places only the parts, so frame b stays the source's own);
  - kept video / kept audio (Replace): the region's own frames / audio guide H3 (MiniMaxH3AddGuide) at the start of the clip; a video guide
    is cut by H3 to 17k + 5 frames (guided_length), the rest of the region unguided;
  - Extend: the T clip frames replace the region.
The Assembler takes each part's picture and sound from the clip, or from Load Video's output where the policy keeps them.

Continue (settings "continue", absent = Off): H3 starts from the HISTORY original frames right before the region, at clip frame 0 instead
of the single first frame, so the region's frames start at clip frame HISTORY. Their guide is marked "mask": H3 Region Conditioning
writes them into the clip's own first latent frames and keeps them there with the denoise mask instead of adding them as a guide H3 may
redraw (2026-11 E3: an External Last Frame from another shot no longer pulls the history away from the source). It is start
conditioning only: the end anchor, when the region has one, follows the generated sequence as usual (Replace: the region's frames; Extend:
its whole total), and without one the clip simply ends after them -- a region that ends the video included. The 2026-11 research (G5)
validated it on black + mute regions, with an end anchor (Replace: drone, fighter, walk; Extend: theatre) and without one (the open
continuations B-22 / C5), so it is refused on any other policy or without its history (continue_problem), never turned into another mode;
the history frames are never output. When the source has sound, the history also carries it: an audio guide at clip frame 0, HISTORY_AUDIO_LATENTS of H3's 25 ms audio latents (200 ms, the whole ones inside the 208 ms of the history) of Load Video's sound
from the first history frame. It helps the generated ambience continue the source's rather than be invented from the prompt (2026-11
R3A tests, two seeds), with no guarantee: H3, the prompt and the seed can still change it. It ends before the region, so none of the
region's own sound is heard.

Each region has its own sampler seed (settings "seed", a whole number up to MAX_SEED, exact in JavaScript), part of its clip key.

first_frame_image / last_frame_image ({input, digest}: the region's own First / Last Frame socket, put there by the Generator only where the
anchor exists) replace the picture of an anchor the layout already has -- the original frame before a black region, the end anchor --
never its place: the layout is the same with or without them. A region that ends the video has no original frame after it, so it can end
on a Last Frame image only (end_anchor_allowed); that picture is a guide, never an output frame, so nothing is added after the video.
"""

import hashlib
import json
import math

H3_FPS = 24
MAX_FRAMES = 15 * H3_FPS  # an Extend total
MAX_SEED = 2 ** 53 - 1  # JavaScript's Number.MAX_SAFE_INTEGER; KSampler takes up to 2 ** 64 - 1
HISTORY = 5  # Continue's original frames before the region: the smallest clip MiniMaxH3AddGuide takes (17k + 5)
HISTORY_AUDIO_LATENTS = 8  # their sound for H3: 8 x 25 ms, no padded latent reaching into the region
MODES_FOR = {
    ("black", "mute"): ("replace", "extend"),
    ("black", "keep"): ("replace",),
    ("keep", "mute"): ("replace",),
    ("keep", "keep"): (),
}


def h3_length(frames: int) -> int:
    """The H3 clip length for at least `frames` frames: the next 17k + 5 (MiniMaxH3ImageToVideo snaps the same way)."""
    n = max(5, frames)
    return n + (5 - n % 17) % 17


def guided_length(frames: int) -> int:
    """How many of a region's `frames` a video guide holds: MiniMaxH3AddGuide keeps the largest 17k + 5 (one frame under 5)."""
    if frames < 5:
        return min(frames, 1)
    return frames - (frames - 5) % 17


def modes_for(policy: dict) -> tuple:
    return MODES_FOR[(policy["video"], policy["audio"])]


def check_settings(plan: dict, target: dict, settings: dict) -> None:
    """ValueError naming what is wrong with one region's settings ({mode, target_frames, end_anchor, prompt, seed}); nothing is adjusted."""
    a, b = target["frames"]
    if plan["fps"] != [H3_FPS, 1]:
        raise ValueError(f"the Load Video selection runs at {plan['fps'][0]}/{plan['fps'][1]} fps; MiniMax H3 generates {H3_FPS} fps: set Force FPS to {H3_FPS}.")
    mode = settings.get("mode")
    if mode not in modes_for(plan["policy"]):
        raise ValueError(f"region {a}-{b}: mode {mode!r} is not available with the policy {plan['policy']['video']} + {plan['policy']['audio']} "
                         f"(available: {', '.join(modes_for(plan['policy']))}).")
    total = settings.get("target_frames")
    if mode == "replace":
        if total is not None:
            raise ValueError(f"region {a}-{b}: Replace keeps the region's {b - a} frames; it takes no target duration.")
    elif not (isinstance(total, int) and not isinstance(total, bool) and b - a < total <= MAX_FRAMES):
        raise ValueError(f"region {a}-{b}: the total duration must be a whole number of frames from {b - a + 1} to {MAX_FRAMES} "
                         f"(at most {MAX_FRAMES // H3_FPS} s), got {total!r}.")
    if settings.get("end_anchor") and not end_anchor_allowed(plan, target, mode, bool(settings.get("last_frame_image"))):
        raise ValueError(f"region {a}-{b}: an end anchor needs Replace or Extend, a black region and an original frame after it (or a Last Frame image).")
    if settings.get("continue") and (problem := continue_problem(plan, target)):
        raise ValueError(f"region {a}-{b}: {problem}")
    seed = settings.get("seed")
    if not (isinstance(seed, int) and not isinstance(seed, bool) and 0 <= seed <= MAX_SEED):
        raise ValueError(f"region {a}-{b}: the seed must be a whole number from 0 to {MAX_SEED}, got {seed!r}.")


def end_anchor_allowed(plan: dict, target: dict, mode: str, image: bool = False) -> bool:
    """Whether a region can end on an end anchor: Replace or Extend, a black region, and the original frame after it -- or, `image`, its own
    Last Frame image, which needs no frame after it (a region that ends the video)."""
    return mode in ("replace", "extend") and plan["policy"]["video"] == "black" and (image or target["frames"][1] < plan["frames"])


def continue_problem(plan: dict, target: dict) -> str | None:
    """Why a region cannot use Continue (None: it can): only where the research validated it -- a black + mute region (Replace or Extend)
    and the HISTORY frames before it original (in the video, in no other region). The end anchor is not one of them."""
    a = target["frames"][0]
    if plan["policy"] != {"video": "black", "audio": "mute"}:
        return "Continue needs Load Video's Video Black and Audio Mute."
    if a < HISTORY:
        return f"Continue needs the {HISTORY} original frames before the region, and it starts at frame {a}."
    for t in plan["targets"]:
        c, d = t["frames"]
        if c < a and d > a - HISTORY:
            return f"Continue needs the {HISTORY} original frames before the region, and region {c}-{d} covers some of them."
    return None


def first_frame_of(policy: dict, a: int) -> int | None:
    """The original frame a region's clip starts from (its frame 0): the one before a black region; None at 0."""
    return a - 1 if policy["video"] == "black" and a > 0 else None


def layout(plan: dict, target: dict, settings: dict) -> dict:
    """Where the parts of one region's H3 clip go (see the module text). Frames: output frames of Load Video's selection; clip: clip frames."""
    check_settings(plan, target, settings)
    a, b = target["frames"]
    n, mode, policy = b - a, settings["mode"], plan["policy"]
    total = n if mode == "replace" else settings["target_frames"]
    black = policy["video"] == "black"
    history = bool(settings.get("continue"))
    first = None if history else first_frame_of(policy, a)
    start = HISTORY if history else 1 if first is not None else 0  # the clip frame the generated sequence starts at
    if mode == "extend":
        parts = [{"clip": [start, start + total], "video": "clip", "audio": "clip"}]
    else:
        parts = [{"clip": [start, start + n], "source": [a, b], "video": "clip" if black else "source",
                  "audio": "clip" if policy["audio"] == "mute" else "source"}]
    guides = []  # a kept picture or sound: Replace only (Extend is black + mute); Continue's history, a picture of the frames before
    if history:
        guides.append({"kind": "video", "frames": [a - HISTORY, a], "frame_idx": 0, "mask": True})
        sr = plan["sample_rate"]
        if sr:  # the history's sound, from the first history frame (the region's own first sample minus the history, video_regions' rounding)
            s0 = max(0, target["samples"][0] - math.floor(HISTORY * sr / H3_FPS + 0.5))
            guides.append({"kind": "audio", "frames": [a - HISTORY, a], "samples": [s0, s0 + HISTORY_AUDIO_LATENTS * sr // 40], "frame_idx": 0})
    if not black:
        guides.append({"kind": "video", "frames": [a, a + guided_length(n)], "frame_idx": start})
    if policy["audio"] == "keep":
        guides.append({"kind": "audio", "frames": [a, b], "samples": target["samples"], "frame_idx": start})
    end = b if settings.get("end_anchor") else None
    if end is not None:
        guides.append({"kind": "image", "frames": [b, b + 1], "frame_idx": start + total})
    clip_frames = h3_length(start + total + (1 if end is not None else 0))
    return {"mode": mode, "total": total, "first_frame": first, "end_anchor": end, "guides": guides, "parts": parts, "clip_frames": clip_frames}


def region_key(target: dict) -> str:
    return f"{target['frames'][0]}-{target['frames'][1]}"


def build_job(plan: dict, state: dict) -> dict:
    """What the Generator hands the Assembler: the plan and, for every part to generate (in timeline order), its key, settings and layout
    (the Generator adds the keys it regenerates). ValueError for a policy that leaves nothing to make, a part without settings, or any
    refused setting."""
    if not modes_for(plan["policy"]):
        raise ValueError("Load Video keeps both the picture and the sound of its regions (Video Keep + Audio Keep): there is nothing for H3 to make. "
                         "Set its Video to Black or its Audio to Mute.")
    regions = state.get("regions", {})
    out = []
    for target in plan["targets"]:
        key = region_key(target)
        if key not in regions:
            raise ValueError(f"region {key} has no settings: open it on the Regions Generator and save its prompt, mode and duration.")
        settings = dict(regions[key])
        out.append({"key": key, "target": target, "settings": settings, "layout": layout(plan, target, settings),
                    "fingerprint": hashlib.sha256(json.dumps([target, settings], sort_keys=True).encode()).hexdigest()})
    return {"plan": plan, "regions": out}
