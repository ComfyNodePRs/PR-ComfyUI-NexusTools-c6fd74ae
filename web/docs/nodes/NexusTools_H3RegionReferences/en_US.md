# H3 Region Conditioning - NexusTools

Turn each region planned by [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) into the input MiniMax H3 generates it from. From the Generator's `region_context`, it builds the region's conditioning (what the sampler follows: prompt, first frame, guides, end anchor and references) and its empty latent (the canvas at the right size and length).

Place it between Regions Generator and the sampler. It runs once for each region to generate, uses only ComfyUI's own MiniMax H3 nodes, and has no settings panel. You do not need to wire guides or sizes by hand.

![H3 Region Conditioning: the clip, region_context, vae and audio_vae inputs, task and ref_image_size, and the positive and LATENT outputs](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## Connections

| Socket | What it is |
| --- | --- |
| `clip` (input) | The H3 text encoder. |
| `region_context` (input) | The Regions Generator's `region_context` output. |
| `vae` (input, optional) | The H3 video VAE. Needed as soon as a region has a picture: a first frame, a video guide, an end anchor, a reference image or video. |
| `audio_vae` (input, optional) | The H3 audio VAE. Needed as soon as a region has a sound: an audio guide, a reference audio or soundtrack. |
| `positive` (output) | The conditioning, for the sampler's positive. |
| `LATENT` (output) | The empty latent at the region's size and length, for the sampler. |

The size is Load Video's frame size and the length is the one the Regions Generator computed, so the clips fit the
[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) as they are.

## task

Choose the task that matches the H3 checkpoint you loaded:

| Value | What it builds |
| --- | --- |
| `ref2va` (default) | H3 Reference to Video, with the region's references numbered as the Regions Generator shows them. The first frame is added as a latent guide at frame 0 only: the text encoder does not see it, so this is not the same as `fl2va`. Not validated on the GPU yet. |
| `fl2va` | H3 Image to Video: the text encoder sees the first frame, which is also anchored as a keyframe. It reads no reference. |

## ref_image_size

Only with `ref2va`, for reference images: `max` (default) keeps up to a 2048 px short edge (more detail, slower, more VRAM); `match`
scales each one down to the generation's pixel area.

## Guides and end anchor

A guide is an original picture or sound that H3 must follow at a given frame. After the conditioning, the node adds the region's
video and audio guides at `guide_index` and its end anchor at `end_anchor_index`, as the Regions Generator planned them (Keep, **Last
Frame Anchor**, First / Last Frame External). Do not also feed these guides to an **Add Guide** node after this one: the picture would
be anchored twice.

With **Continue**, the 5 frames before the region are not added as a guide: they are written into the start of the latent and kept
there unchanged while H3 generates the rest, so H3 continues them instead of redrawing them. Their sound stays a guide at frame 0.

## Messages

| Message | What to do |
| --- | --- |
| **first_frame needs the vae input** (or `video_guide`, `end_anchor`) | Connect the H3 video VAE to `vae`. |
| **references need task ref2va: H3 fl2va does not read them** | Choose `ref2va` and its checkpoint, or switch the region's references Off on the Regions Generator. |
| **reference images and videos need the vae input** | Connect `vae`. |
| **reference audio and soundtracks need the audio_vae input** | Connect `audio_vae`. |
| **audio_guide needs the audio_vae input** | The region guides the generation with its own sound (or, with Continue, the sound before it): connect the H3 audio VAE to `audio_vae`. |
| **... and ... both anchor a picture at frame N** | Two pictures land on the same frame: change the region's settings on the Regions Generator. |
