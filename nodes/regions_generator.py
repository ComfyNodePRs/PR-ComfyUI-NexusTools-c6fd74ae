"""Regions Generator - NexusTools: plans one MiniMax H3 generation per region Load Video leaves to generate (each region's prompt, mode and
total duration in frames, edited on the node, web/nexustools_regions_generator.js), and hands the regions to regenerate to the H3 chain as
per-region LISTS (native list mapping: the chain runs once per item) and the whole job to the Regions Assembler.

regions_state (v4) keys a Load Video Replace region by its stable id: `ids` is Load Video's id list saved with it, so plan target i is
region ids[i] -- only while len(ids) == len(targets) (Load Video joins touching regions and drops those under a frame: then it refuses,
never guesses). A Keep part (between regions, or before the first / after the last in FULL) is keyed by the ids around it, so moving a
boundary keeps its settings, while adding or deleting a region next to it makes new parts (the old settings become orphans). A region's
settings count only for the selection they were made for (`selection`).
A linked prompt or seed socket (region_<key>_prompt / region_<key>_seed, "-" as "_") replaces the saved prompt or seed, and is part of the
settings the job (and so the Assembler's clip key) carries; the saved one is kept for when it is unlinked. build_job takes frame keys: the ids are translated to their targets' frames here, and every refused setting
is refused there (region_plan.check_settings).

The regions to regenerate are chosen here, by the Assembler's own rule: a region is regenerated when its clip key
(regions_assembler.clip_key: its target, effective settings -- prompt and seed among them -- and the source frames / samples it conditions
on) has no kept version whose file is there (kept_version) -- never generated, or anything it depends on changed, or its file gone; every
other region reuses its kept clip, and going back to an earlier seed finds that seed's clip again. Its fingerprint for ComfyUI's cache is
the kept results' state (store_token): a run after a new version, or a deleted file, decides again. What makes the clips downstream -- the model, LoRA, sampler, H3 conditioning node and its task, which Generator outputs
it reads (First Frame, guides, references) -- comes in as the h3_chain input (clip_chain(), written into every queued prompt by the server's
prompt handler add_h3_chain, from the browser or the API alike), in every region's settings: changing any of it runs the Generator again
and is another clip; changing it back finds the earlier clip.

Outputs, one item per regenerated region in timeline order, from Load Video's own output (the VIDEO given here) and the region's layout
(region_plan.layout): prompt; first_frame (the frame before it, clip frame 0); length (the H3 clip's frames, 17k+5); video_guide and
audio_guide (the kept picture / sound of the region; with Continue, the 5 frames before it and, when the video has sound, their first 200 ms
of it, both at 0, and first_frame None) at
guide_index; end_anchor at end_anchor_index (the clip frame right after the
generated sequence, not the clip's last frame). region_context (output 11) holds them all with the references and Load Video's frame
width / height, for H3 Region Conditioning (nodes/h3_region_references.py), and history_mask (Continue: the video guide is the history,
which that node keeps in the latent with the denoise mask); the separate outputs carry the same objects. A
region's First / Last Frame image (its own sockets
region_<key>_first_frame / region_<key>_last_frame, each used while its switch is On -- settings first_frame_on / last_frame_on -- and the
region has that anchor: a frame before it; for the Last Frame, Replace or Extend of a black region, with a frame after it or ending the
video -- a linked Last Frame image switched On turns the end anchor on by itself, the manual Last Frame Anchor applying otherwise) takes the place of the original frame in first_frame / end_anchor; the
layout does not change. What a region has none of is None. seed (output 9, after `regions` so the earlier sockets keep their indices) is
each region's own seed, for the sampler's seed. references (output 10) is each region's references (references(): its Image / Video /
Audio reference sockets, a video's soundtrack paired with it by number) as MiniMaxH3ReferenceToVideo takes them -- None for a region
without any; their contents are in the region's settings, so in its
clip key. A reference switched Off on the node (regions_state refs_off, by region key and slot) keeps its link but is left out of all
three: payload, H3 numbering and clip key. A Video reference takes IMAGE frames or a VIDEO, whose decoded frames (get_components) are used as they are: H3 reads reference
frames as 24 fps, and a VIDEO's own sound is not its soundtrack. With no region to regenerate, each list holds one silent ExecutionBlocker: a
node fed by the chain (a preview) is skipped instead of failing on an empty list, and the Assembler (lazy) never asks for the chain.

The node shows what each run got (run_ui): a small picture of every linked First / Last Frame image and Image / Video reference, a small
Opus copy and the peaks of every linked audio reference or soundtrack, in ComfyUI's temp folder, and every linked seed, by socket -- whatever node they come from; the web UI keeps them while what feeds the socket is unchanged.

A list that carries something for a regenerated region but that no node of the run's prompt reads (unlinked, or its reader muted or
bypassed: the frontend leaves those out of the prompt) never reaches H3, while the kept clip is keyed as if it had: that is logged. A list
read by a node whose result goes nowhere is not seen here (the Assembler's end-anchor check catches that case for end_anchor).
"""

import hashlib
import json
import logging
import re

import comfy.utils
import torch
from comfy_api.latest import io, ui
from comfy_execution.graph_utils import ExecutionBlocker, is_link

from .audio_waveform import waveform_peaks
from .region_plan import build_job, end_anchor_allowed, first_frame_of
from .regions_assembler import RegionsJob, clip_key, kept_version, source_arrays, store_token
from .video_regions import RegionPlan

_NODE_NAME = "Regions Generator - NexusTools"
_LISTS = 11  # the per-region outputs: 8 before `regions`, then `seed`, `references` and `region_context`
_PREVIEW_H = 220  # the web UI's preview copies (FRAME_H in web/nexustools_regions_generator.js)
_OUTPUTS = ("prompt", "first_frame", "length", "video_guide", "audio_guide", "guide_index", "end_anchor", "end_anchor_index", "regions", "seed", "references",
            "region_context")
_IN_CONTEXT = {0, 1, 2, 3, 4, 5, 6, 7, 10}  # the output slots region_context carries
REFS = {"ref_image": 9, "ref_video": 3, "ref_video_audio": 3, "ref_audio": 3}  # a region's reference sockets region_<key>_<kind>_<n>, n from 1
RegionReferences = io.Custom("NEXUSTOOLS_REGION_REFERENCES")
RegionContext = io.Custom("NEXUSTOOLS_REGION_CONTEXT")
_PREVIEWED = re.compile(r"region_.+_(first_frame|last_frame|ref_image_\d+|ref_video_\d+|ref_video_audio_\d+|ref_audio_\d+)")


def _frame_key(target: dict) -> str:
    return f"{target['frames'][0]}-{target['frames'][1]}"


def region_keys(plan: dict, state: dict) -> list[str]:
    """The key of each plan target: its Load Video id in Replace; in Keep the ids of the regions around it, "<before>-<after>" ("start" /
    "end" at the video's ends). ValueError when the plan's regions are not one per id."""
    targets, ids = plan["targets"], state.get("ids") or []
    replace = plan.get("selection_mode") == "replace"
    regions = targets if replace else plan["regions"]
    if len(ids) != len(regions):
        raise ValueError(f"{_NODE_NAME}: {len(regions)} region(s) in Load Video's plan, {len(ids)} on this node: Load Video joins touching regions and "
                         "drops one shorter than a frame, or the regions were changed outside this workflow's editor. Separate the regions, "
                         "or open the workflow so the node takes Load Video's regions again.")
    if replace:
        return list(ids)
    after = {r[1]: i for i, r in zip(ids, regions)}
    before = {r[0]: i for i, r in zip(ids, regions)}
    return [f"{after.get(t['frames'][0], 'start')}-{before.get(t['frames'][1], 'end')}" for t in targets]


def _image_digest(image) -> str:
    return hashlib.sha256(json.dumps(list(image.shape)).encode() + image.contiguous().cpu().numpy().tobytes()).hexdigest()


def _audio_digest(audio: dict) -> str:
    waveform = audio["waveform"]
    return hashlib.sha256(json.dumps([audio["sample_rate"], list(waveform.shape)]).encode() + waveform.contiguous().cpu().numpy().tobytes()).hexdigest()


def references(key: str, linked: dict, off=()) -> tuple[dict | None, list]:
    """A region's references as MiniMaxH3ReferenceToVideo takes them -- {ref_images, ref_videos, ref_video_audios, ref_audios}, under its
    input names, numbered as the region's sockets -- and, in the order H3 presents them, [{tag, input, digest}]: the images <Picture i>,
    then each video, its soundtrack's <Audio j> right before its <Video k>, then the standalone audios. Only the effective ones: connected
    and not switched Off (`off`: the region's slot names, regions_state refs_off); a soundtrack only with its own video effective (H3
    pairs them by number). Ordinals count the effective ones, as H3's do. (None, []) without any."""
    prefix = f"region_{key.replace('-', '_')}_"
    item = {"ref_images": {}, "ref_videos": {}, "ref_video_audios": {}, "ref_audios": {}}
    tags, count = [], {"Picture": 0, "Video": 0, "Audio": 0}

    def get(name):
        return None if name in off else linked.get(prefix + name)

    def add(name, kind, value, digest):
        item[f"{name.rsplit('_', 1)[0]}s"][name] = value
        count[kind] += 1
        tags.append({"tag": f"<{kind} {count[kind]}>", "input": prefix + name, "digest": digest})

    for n in range(1, REFS["ref_image"] + 1):
        if (image := get(f"ref_image_{n}")) is not None:
            add(f"ref_image_{n}", "Picture", image, _image_digest(image[:1]))
    for n in range(1, REFS["ref_video"] + 1):
        if (frames := get(f"ref_video_{n}")) is None:
            continue
        if (soundtrack := get(f"ref_video_audio_{n}")) is not None:
            add(f"ref_video_audio_{n}", "Audio", soundtrack, _audio_digest(soundtrack))
        add(f"ref_video_{n}", "Video", frames, _image_digest(frames))
    for n in range(1, REFS["ref_audio"] + 1):
        if (audio := get(f"ref_audio_{n}")) is not None:
            add(f"ref_audio_{n}", "Audio", audio, _audio_digest(audio))
    return (item if tags else None), tags


def refs_off(state: dict, key: str) -> set:
    """The reference slots of region `key` switched Off on the node (regions_state refs_off {key: ["ref_image_2", ...]}): none in a state
    saved before the switches."""
    return set((state.get("refs_off") or {}).get(key) or ())


def clip_chain(prompt: dict, node_id: str) -> str:
    """What makes the clips of Generator `node_id` in the API `prompt`, as canonical JSON: from the inputs a clip comes in through on each
    Regions Assembler fed by its `regions` (generated_frames, audio), every node upstream with its class, its typed values and, input by
    input, where each link comes from -- numbered in the order a walk by sorted input names meets them, so node ids do not count and the
    wiring does. A link from the Generator is ["RG", output], from a node it reads itself ["SRC", output]: what those carry is in the clip
    key already, and nothing is walked past them."""
    upstream, stack = set(), [node_id]
    while stack:
        nid = stack.pop()
        if nid not in upstream:
            upstream.add(nid)
            stack += [v[0] for v in prompt[nid]["inputs"].values() if is_link(v)]
    index, nodes = {}, []

    def ref(link):
        nid, slot = link
        if nid == node_id:
            return ["RG", slot]
        if nid in upstream:
            return ["SRC", slot]
        if nid not in index:
            index[nid] = len(nodes)
            nodes.append(None)
            node = prompt[nid]
            # a whole number as one: validation (after the prompt handler) makes a FLOAT widget's 0 the 0.0 execute sees
            nodes[index[nid]] = [node["class_type"], {name: ref(v) if is_link(v) else int(v) if isinstance(v, float) and v.is_integer() else v
                                                      for name, v in sorted(node["inputs"].items())}]
        return ["@", index[nid], slot]

    # ponytail: several Assemblers on one Generator are taken in node-id order, renumbering them can make another chain
    roots = [{name: ref(n["inputs"][name]) for name in ("generated_frames", "generated_audio") if is_link(n["inputs"].get(name))}
             for _, n in sorted(prompt.items()) if n["class_type"] == "NexusTools_RegionsAssembler" and n["inputs"].get("regions") == [node_id, 8]]
    return json.dumps([roots, nodes], sort_keys=True, separators=(",", ":"))


def add_h3_chain(json_data: dict) -> dict:
    """The server's prompt handler (PromptServer.add_on_prompt_handler): every Regions Generator of a queued prompt gets its h3_chain input,
    before validation. Unreadable, it is left empty and logged: the Generator then refuses to run (its check in execute) rather than reuse a
    clip another chain made."""
    prompt = json_data.get("prompt")
    if isinstance(prompt, dict):
        for nid, node in prompt.items():
            if isinstance(node, dict) and node.get("class_type") == "NexusTools_RegionsGenerator" and isinstance(node.get("inputs"), dict):
                try:
                    node["inputs"]["h3_chain"] = clip_chain(prompt, nid)
                except Exception:  # anything a prompt may hold: the empty chain makes the Generator say so, never a stale clip
                    logging.exception("%s #%s: the nodes after it could not be read", _NODE_NAME, nid)
                    node["inputs"]["h3_chain"] = ""
    return json_data


def register_prompt_handler():
    try:
        from server import PromptServer
    except Exception:
        return
    instance = getattr(PromptServer, "instance", None)
    if instance is not None and add_h3_chain not in instance.on_prompt_handlers:
        instance.add_on_prompt_handler(add_h3_chain)


def job_state(plan: dict, state: dict, linked: dict, chain: str = "") -> dict:
    """The frame-keyed state build_job reads: each live region's own settings (made for this selection), its linked prompt and seed
    (`linked`: region_<key>_prompt / region_<key>_seed) in place of the saved ones, and its First / Last Frame image as {input, digest} of
    its own socket (the first image of its batch) where it is used, and its references (references(): tags, sockets, digests) where it
    has any, and the digest of the nodes that make its clip (`chain`: clip_chain()). Switched On but not connected: left out, and logged --
    the region keeps its original frame."""
    selection = "replace" if plan.get("selection_mode") == "replace" else "keep"
    saved, regions = state.get("regions") or {}, {}
    keys = region_keys(plan, state)
    for key, target in zip(keys, plan["targets"]):
        cfg = saved.get(key)
        if cfg is None or (cfg.get("selection") or "keep") != selection:
            continue  # build_job names the region that has no settings
        cfg = dict(cfg)
        if not cfg.get("continue"):
            cfg.pop("continue", None)  # Off: no key, so the clips made before Continue keep theirs
        cfg["h3_chain"] = hashlib.sha256(chain.encode()).hexdigest()
        for name in ("prompt", "seed"):
            value = linked.get(f"region_{key.replace('-', '_')}_{name}")
            if value is not None:
                cfg[name] = value
        refs = references(key, linked, refs_off(state, key))[1]
        if refs:
            cfg["references"] = refs  # none: no key, so the clips kept before references keep theirs
        last_linked = bool(cfg.get("last_frame_on")) and linked.get(f"region_{key.replace('-', '_')}_last_frame") is not None
        if not end_anchor_allowed(plan, target, cfg.get("mode"), last_linked):  # a region that ends the video ends on its Last Frame image only
            if cfg.get("end_anchor"):
                cfg["end_anchor"] = False  # the manual Last Frame Anchor is a choice kept across modes: it applies where a region can have one
        elif last_linked:
            cfg["end_anchor"] = True  # an image linked and switched On ends the clip whatever the manual Last Frame Anchor (kept as saved)
        anchors = {"first_frame": first_frame_of(plan["policy"], target["frames"][0]) is not None and not cfg.get("continue"),  # Continue: no first frame
                   "last_frame": bool(cfg.get("end_anchor"))}
        for which, used in anchors.items():
            socket = f"region_{key.replace('-', '_')}_{which}"
            if not (cfg.pop(f"{which}_on", False) and used):
                continue
            if linked.get(socket) is None:
                logging.warning("%s: region %s's %s image is On but not connected: its original frame is used.", _NODE_NAME, _frame_key(target),
                                which.replace("_", " "))
            else:
                cfg[f"{which}_image"] = {"input": socket, "digest": _image_digest(linked[socket][:1])}
        regions[_frame_key(target)] = cfg
    return {"regions": regions}


def run_ui(linked: dict, from_video=frozenset()) -> dict:
    """What the node shows of this run, each by its socket, whatever node it comes from: a small picture of every First / Last Frame image
    and Image / Video reference it got (its first image, the one a region uses; a video's first frame, with its frame count and whether it
    came as a VIDEO, `from_video`), in ComfyUI's temp folder; a small mono Opus copy, the peaks and the duration of every audio reference
    and soundtrack; every linked seed."""
    frames, sounds = [], []
    for name, value in linked.items():
        what = _PREVIEWED.fullmatch(name)
        if value is None or not what:
            continue
        if "audio" in what[1]:
            waveform, sr = value["waveform"][0], value["sample_rate"]
            saved = ui.AudioSaveHelper.save_audio({"waveform": waveform.mean(0, keepdim=True)[None], "sample_rate": sr}, "NexusTools_RG_preview",
                                                  io.FolderType.temp, None, format="opus", quality="64k")[0]
            sounds.append({"socket": name, "peaks": waveform_peaks(waveform), "duration": waveform.shape[-1] / sr, **saved})
            continue
        h, w = value.shape[1:3]
        small = comfy.utils.common_upscale(value[:1].movedim(-1, 1), max(1, round(w * _PREVIEW_H / h)), _PREVIEW_H, "area", "disabled").movedim(1, -1)
        frame = {"socket": name, **ui.ImageSaveHelper.save_images(small, "NexusTools_RG_preview", io.FolderType.temp, None, compress_level=1)[0]}
        if what[1].startswith("ref_video"):
            frame.update(frames=value.shape[0], video=name in from_video)
        frames.append(frame)
    seeds = [{"socket": name, "seed": v} for name, v in linked.items() if v is not None and re.fullmatch(r"region_.+_seed", name)]
    return {"nexustools_frames": frames, "nexustools_sounds": sounds, "nexustools_seeds": seeds}


def unread_outputs(prompt: dict, node_id: str, lists: list) -> list[str]:
    """The names of the outputs that carry something for a regenerated region (an item not None) and that no node of the API `prompt` reads.
    region_context is named through what it carries: read, all of it is."""
    read = {link[1] for node in prompt.values() for link in node.get("inputs", {}).values()
            if isinstance(link, list) and len(link) == 2 and str(link[0]) == str(node_id)}
    read |= _IN_CONTEXT if 11 in read else {11}
    slots = [i if i < 8 else i + 1 for i in range(len(lists))]  # `regions` sits between the lists
    return [_OUTPUTS[slot] for slot, items in zip(slots, lists) if any(x is not None for x in items) and slot not in read]


class RegionsGeneratorNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_RegionsGenerator",
            display_name=f"{_NODE_NAME} (Beta)",  # Beta in the name shown only: node_id and messages unchanged
            category="NexusTools/Video",
            description="Plans one H3 generation per region of a Load Video selection: each region's prompt, mode and total duration. "
                        "Outputs are per-region lists, so the H3 nodes downstream run once per regenerated region. Beta: audio / video "
                        "continuity depends on the model, prompt, seed and scene and is not guaranteed (see Help).",
            inputs=[
                io.Video.Input("video", tooltip="The Load Video - NexusTools output whose regions are generated."),
                RegionPlan.Input("region_plan", tooltip="Load Video's region_plan output: the parts left to generate and their Black / Silence policy."),
                io.String.Input("regions_state", default="{}", optional=True, socketless=True,
                                tooltip="The per-region settings edited on the node (JSON), saved with the workflow."),
                io.String.Input("h3_chain", default="", optional=True, socketless=True,
                                tooltip="Written by the server into every queued prompt (add_h3_chain): the nodes that make the clips."),
            ],
            outputs=[
                io.String.Output("prompt", is_output_list=True, tooltip="One prompt per regenerated region."),
                io.Image.Output("first_frame", is_output_list=True, tooltip="One start anchor per region (the original frame before it, or the region's First Frame image), at clip frame 0."),
                io.Int.Output("length", is_output_list=True, tooltip="One H3 frame count per region (17k+5 grid)."),
                io.Image.Output("video_guide", is_output_list=True, tooltip="One original-video guide per region when the policy keeps the picture, at guide_index."),
                io.Audio.Output("audio_guide", is_output_list=True, tooltip="One original-audio guide per region when the policy keeps the sound, or with Continue the sound of the frames before it, at guide_index."),
                io.Int.Output("guide_index", is_output_list=True, tooltip="The clip frame each region's video / audio guide starts at."),
                io.Image.Output("end_anchor", is_output_list=True,
                                tooltip="One end anchor per region (the original frame after it, or the region's Last Frame image), for Replace / Extend with an end anchor, "
                                        "at end_anchor_index -- not the clip's last frame."),
                io.Int.Output("end_anchor_index", is_output_list=True, tooltip="The clip frame right after each region's generated frames, where its end anchor goes."),
                RegionsJob.Output("regions", tooltip="The plan and every region's settings, for the Regions Assembler."),
                io.Int.Output("seed", is_output_list=True,
                              tooltip="Each region's own seed (New Seed on the region), for the sampler's seed: a kept clip is reused only for the same seed."),
                RegionReferences.Output("references", is_output_list=True,
                                        tooltip="Each region's references (its Image / Video / Audio reference sockets); none for a region without any."),
                RegionContext.Output("region_context", is_output_list=True,
                                     tooltip="Each region's prompt, size, length, first frame, guides, end anchor and references in one cable, for H3 Region Conditioning."),
            ],
            hidden=[io.Hidden.prompt, io.Hidden.unique_id],
        )

    @classmethod
    def fingerprint_inputs(cls, **inputs):
        return store_token()

    @classmethod
    def execute(cls, video, region_plan, regions_state="{}", h3_chain="", **linked) -> io.NodeOutput:  # region_<key>_prompt / _seed / _first_frame / _last_frame / _ref_*
        try:
            state = json.loads(regions_state or "{}")
        except json.JSONDecodeError as e:
            raise ValueError(f"{_NODE_NAME}: its saved region settings are not valid JSON ({e}).") from None
        if cls.hidden is not None and cls.hidden.prompt and h3_chain != clip_chain(cls.hidden.prompt, cls.hidden.unique_id):
            raise ValueError(f"{_NODE_NAME}: the nodes that make its clips were not read when this run was queued (see the log), so no kept "
                             "clip can be trusted: queue it again.")
        from_video = {name for name, v in linked.items() if re.fullmatch(r"region_.+_ref_video_\d+", name) and v is not None and not isinstance(v, torch.Tensor)}
        for name in from_video:
            linked[name] = linked[name].get_components().images  # a VIDEO: its decoded frames
        try:
            job = build_job(region_plan, job_state(region_plan, state, linked, h3_chain))
        except ValueError as e:
            raise ValueError(str(e) if str(e).startswith(_NODE_NAME) else f"{_NODE_NAME}: {e}") from None
        comps = video.get_components()
        images = comps.images
        if images.shape[0] != region_plan["frames"]:
            raise ValueError(f"{_NODE_NAME}: the video has {images.shape[0]} frames, Load Video's plan {region_plan['frames']}: connect the same Load Video to both.")
        frames, audio, sr = source_arrays(comps)
        job["regenerate"] = [r["key"] for r in job["regions"] if kept_version(clip_key(job, r, frames, audio, sr)) is None]
        if not job["regenerate"]:
            blocked = [[ExecutionBlocker(None)] for _ in range(_LISTS)]
            return io.NodeOutput(*blocked[:8], job, *blocked[8:], ui=run_ui(linked, from_video))
        lists = [[] for _ in range(_LISTS)]
        regions = {r["key"]: r for r in job["regions"]}
        socket_keys = dict(zip((_frame_key(t) for t in region_plan["targets"]), region_keys(region_plan, state)))
        for key in job["regenerate"]:
            r = regions[key]
            lay = r["layout"]
            guides = {g["kind"]: g for g in lay["guides"]}
            video_guide, audio_guide, end = guides.get("video"), guides.get("audio"), guides.get("image")
            region_guide = video_guide or audio_guide
            first_image, last_image = (r["settings"].get(name) for name in ("first_frame_image", "last_frame_image"))
            if audio_guide and comps.audio is None:
                raise ValueError(f"{_NODE_NAME}: region {key} keeps Load Video's sound as its guide, but the video has no audio.")
            items = [
                r["settings"].get("prompt") or "",
                linked[first_image["input"]][:1].clone() if first_image else images[lay["first_frame"]][None].clone() if lay["first_frame"] is not None else None,
                lay["clip_frames"],
                images[video_guide["frames"][0]:video_guide["frames"][1]].clone() if video_guide else None,
                {"waveform": comps.audio["waveform"][:, :, audio_guide["samples"][0]:audio_guide["samples"][1]].clone(),
                 "sample_rate": comps.audio["sample_rate"]} if audio_guide else None,
                region_guide["frame_idx"] if region_guide else None,
                linked[last_image["input"]][:1].clone() if last_image else images[end["frames"][0]:end["frames"][1]].clone() if end else None,
                end["frame_idx"] if end else None,
                r["settings"]["seed"],
                references(socket_keys[key], linked, refs_off(state, socket_keys[key]))[0],
            ]
            items.append({**dict(zip(("prompt", "first_frame", "length", "video_guide", "audio_guide", "guide_index", "end_anchor", "end_anchor_index"), items)),
                          "references": items[9], "width": images.shape[2], "height": images.shape[1],
                          "history_mask": bool(video_guide and video_guide.get("mask"))})
            for out, item in zip(lists, items):
                out.append(item)
        if cls.hidden is not None and cls.hidden.prompt:  # (a direct call has no prompt)
            unread = unread_outputs(cls.hidden.prompt, cls.hidden.unique_id, lists)
            if unread:
                logging.warning("%s: %s reach(es) no node in this run, so H3 does not get it for region(s) %s, whose new clip is still kept as "
                                "if it had: connect region_context to H3 Region Conditioning, and seed to the sampler's seed.",
                                _NODE_NAME, ", ".join(unread), ", ".join(job["regenerate"]))
        return io.NodeOutput(*lists[:8], job, *lists[8:], ui=run_ui(linked, from_video))

