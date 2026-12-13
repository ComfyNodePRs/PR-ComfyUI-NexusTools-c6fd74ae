"""H3 Region Conditioning - NexusTools (node id NexusTools_H3RegionReferences): MiniMax H3 conditioning for one region at
a time from the Regions Generator's region_context list, through the core nodes only. `task` picks the core path, the loaded checkpoint
must match it:
- fl2va: MiniMaxH3ImageToVideo, the first frame seen by Qwen as <Picture 1> and anchored as a keyframe. It reads no references.
- ref2va: MiniMaxH3ReferenceToVideo with the region's references, tagged as the Generator shows them; the first frame only as a latent
  guide (MiniMaxH3AddGuide at frame 0). Qwen does not see it, so this is not native fl2va: not validated on the GPU yet.
Then the region's video / audio guide at guide_index and its end anchor at end_anchor_index (MiniMaxH3AddGuide). An Add Guide chained
after this node and fed the same guide anchors it a second time.
With Continue (history_mask) the video guide is the history: it is not added as a guide but written into the clip's own first latent
frames and kept there by the denoise mask (history_latent), so H3 continues it instead of redrawing it; its sound stays a guide at 0."""

import torch

import comfy.nested_tensor
import comfy.utils
from comfy_api.latest import io
from comfy_extras.nodes_minimax_h3 import MiniMaxH3AddGuide, MiniMaxH3ImageToVideo, MiniMaxH3ReferenceToVideo

from .regions_generator import RegionContext


def history_latent(latent: dict, frames: torch.Tensor, vae) -> dict:
    """Continue: the history frames encoded as MiniMaxH3AddGuide encodes a guide clip (lanczos, centre crop to the latent's size), written
    into the target's first latent frames and kept there by the noise mask -- 0 on them, 1 on the rest; the sampler gives the audio
    stream 1s itself."""
    video, audio = latent["samples"].unbind()
    z = vae.encode(comfy.utils.common_upscale(frames[..., :3].movedim(-1, 1), video.shape[4] * 16, video.shape[3] * 16, "lanczos", "center").movedim(1, -1))
    video = video.clone()
    video[:, :, :z.shape[2]] = z.to(video)
    mask = torch.ones_like(video[:, :1])
    mask[:, :, :z.shape[2]] = 0
    return {**latent, "samples": comfy.nested_tensor.NestedTensor((video, audio)), "noise_mask": mask}


class H3RegionReferencesNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_H3RegionReferences",
            display_name="H3 Region Conditioning - NexusTools",
            category="NexusTools/Video",
            description="MiniMax H3 conditioning for the Regions Generator's region_context. task fl2va = H3 Image to Video (first frame seen by "
                        "the text encoder); ref2va = H3 Reference to Video with each region's references, first frame added as a latent "
                        "guide only (not the same as fl2va, not validated on the GPU yet). Guides are added here: do not also feed them to "
                        "an Add Guide after this node. With Continue, the history frames are kept in the latent (denoise mask), not added as a guide.",
            inputs=[
                io.Clip.Input("clip"),
                RegionContext.Input("region_context", tooltip="The Regions Generator's region_context output."),
                io.Vae.Input("vae", optional=True, tooltip="Video VAE: needed for any picture (first frame, reference image or video, guide, end anchor)."),
                io.Vae.Input("audio_vae", optional=True, tooltip="Audio VAE: needed for any sound (reference audio or soundtrack, audio guide)."),
                io.Combo.Input("task", options=["ref2va", "fl2va"], default="ref2va",
                               tooltip="The H3 conditioning to build; load the matching checkpoint. fl2va reads no references."),
                io.Combo.Input("ref_image_size", options=["max", "match"], default="max",
                               tooltip="ref2va reference image sizing: 'max' keeps up to a 2048px short edge (more detail, slower, more VRAM), 'match' scales "
                                       "each down to the generation's pixel area."),
            ],
            outputs=[io.Conditioning.Output(display_name="positive"), io.Latent.Output()],
        )

    @classmethod
    def execute(cls, clip, region_context, task="ref2va", ref_image_size="max", vae=None, audio_vae=None) -> io.NodeOutput:
        c = region_context
        first_frame, references = c["first_frame"], c["references"]
        history = c["history_mask"]
        guides = ((None if history else c["video_guide"], c["audio_guide"], c["guide_index"]), (c["end_anchor"], None, c["end_anchor_index"]))
        pictures = {}
        for name, image, frame in (("first_frame", first_frame, 0), ("video_guide", c["video_guide"], c["guide_index"]), ("end_anchor", c["end_anchor"], c["end_anchor_index"])):
            if image is None:
                continue
            if vae is None:
                raise ValueError(f"{name} needs the vae input")
            if frame in pictures:
                raise ValueError(f"{pictures[frame]} and {name} both anchor a picture at frame {frame}")
            pictures[frame] = name
        if c["audio_guide"] is not None and audio_vae is None:
            raise ValueError("audio_guide needs the audio_vae input: this region guides the generation with its original sound (or, with Continue, "
                             "the sound before it); connect the H3 audio VAE")
        if references:
            if task == "fl2va":
                raise ValueError("references need task ref2va: H3 fl2va does not read them")
            if vae is None and (references["ref_images"] or references["ref_videos"]):
                raise ValueError("reference images and videos need the vae input")
            if audio_vae is None and (references["ref_video_audios"] or references["ref_audios"]):
                raise ValueError("reference audio and soundtracks need the audio_vae input")

        size = {"prompt": c["prompt"], "width": c["width"], "height": c["height"], "length": c["length"]}
        if task == "fl2va":
            positive, latent = MiniMaxH3ImageToVideo.execute(clip=clip, vae=vae, first_frame=first_frame, **size).args
        else:
            positive, latent = MiniMaxH3ReferenceToVideo.execute(clip=clip, ref_image_size=ref_image_size, vae=vae, audio_vae=audio_vae, **size, **(references or {})).args
            if first_frame is not None:  # one picture, as fl2va takes: a longer batch would be anchored as a clip
                guides = ((first_frame[:1], None, 0), *guides)
        if history:
            latent = history_latent(latent, c["video_guide"], vae)
        for image, audio, frame_idx in guides:
            if image is not None or audio is not None:
                positive = MiniMaxH3AddGuide.execute(positive=positive, latent=latent, frame_idx=frame_idx, vae=vae, audio_vae=audio_vae,
                                                     image=image, audio=audio).args[0]
        return io.NodeOutput(positive, latent)
