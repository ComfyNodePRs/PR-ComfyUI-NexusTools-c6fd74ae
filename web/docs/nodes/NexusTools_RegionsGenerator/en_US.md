# Regions Generator - NexusTools (Beta)

Have MiniMax H3, an AI video model, generate new picture and sound for selected parts of a video: remake a part at its own length, or replace it with a longer one.

Use it to fix an unwanted moment, try another version of a scene, or lengthen a shot, also past the video's original end.

You draw the parts, called regions, on Load Video. Here, each region gets its own prompt, mode, duration and seed. H3 Region Conditioning turns each region into H3's input, and Regions Assembler puts the generated clips back into the video.

## Beta

The node works, and **Continue** gives a smooth start (the frames before the region are kept as they are, with a short sound
lead-in), but it stays **Beta** until it has been tested on more real footage:

- The result still depends a lot on the model, the prompt, the seed and the scene itself.
- Sound continuity is not guaranteed: footsteps, voices, music and ambience may change. Even with the lead-in, H3 can invent sound
  that fits the picture but is not the source's.

![Regions Generator in Standard mode: a region with its First and Last Frame thumbnails, prompt, mode, duration, seed and references](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## Before you start

- Set Load Video's `force_fps` to **24**: H3 generates 24 frames per second, and the node refuses any other frame rate (it says so
  in red).
- Load Video's policy inside the regions (**Video** Black or Keep, **Audio** Mute or Keep) decides what H3 makes and which modes are
  offered:

| Load Video policy | Modes | H3 makes |
| --- | --- | --- |
| Black + Mute | Replace, Extend | picture and sound |
| Black + Keep | Replace | the picture; the region's own sound is kept and guides H3 |
| Keep + Mute | Replace | the sound only (experimental: H3 has no true video-to-sound mode) |
| Keep + Keep | none | nothing: Load Video keeps the whole region |

## Connections

| Sockets | What they are |
| --- | --- |
| `video` (input) | The VIDEO output of Load Video. |
| `region_plan` (input) | The `region_plan` output of the same Load Video: the regions to generate and their Black / Mute policy. |
| `regions` (output) | The plan and every region's settings, for the Regions Assembler. |
| `seed` (output) | Each region's seed, for the sampler's seed. |
| `region_context` (output) | Everything H3 needs for each region in one cable, for H3 Region Conditioning: prompt, size, length, first frame, guides (original picture or sound H3 must follow), end anchor (the frame the clip must end on) and references. |
| Other outputs (Advanced) | The same items one by one: `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

**Standard / Advanced**, on the status row: Standard shows `regions`, `seed` and `region_context`; Advanced shows every output. While an
advanced output is connected, the node stays in Advanced. The status row also names the Load Video it reads (**Load Video #id**).

![Regions Generator in Advanced mode: every output shown](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## Regions

Each region has its own band: **Region #N** with its times, its **First Frame** and **Last Frame** pictures (the original frames just
before and just after it) and its timeline, then:

- **Prompt**: what H3 should make for this region. Its socket takes a STRING from another node instead; the typed prompt is kept for
  when the socket is unlinked.
- **Mode**: **Replace** makes the region again, at its own length. **Extend** puts **Target Duration** of new content in place of the
  region: longer than the region, 15 s at most.
- **Last Frame Anchor** (Off | On): the clip ends on the original frame right after the region (with Extend: after the whole Target
  Duration), so it joins the rest of the video. Only with Video Black, and only where there is a frame after the region.
- **Continue** (Off | On): H3 starts from the 5 original frames right before the region instead of one, so it carries on their
  motion. See [Continue](#continue).
- **Seed** and **New Seed**: a region gets a random seed (0 to 9007199254740991) when its settings are first made. Only the field or
  **New Seed** change it, never a Run. Its socket takes an INT from another node instead.
- **First Frame** / **Last Frame** (Original | External): connect an IMAGE to the row's socket and choose External, and that image
  takes the place of the original frame before the region (not with Continue), or of its end anchor. An External Last Frame turns the
  Last Frame Anchor On, also on a region that ends the video: the clip then ends on that image, and nothing is added after the video.
  Both need Video Black.
- **References**: sockets for H3's reference pictures, videos and sounds: up to 9 Image, 3 Video (IMAGE frames or a VIDEO, each with
  its own soundtrack socket) and 3 Audio. Each connected reference has an Off | On switch: Off keeps the cable but leaves the
  reference out of H3.

The chevron in a region's header folds the region down to its header and its sockets.

## Which regions are generated

At each Run, a region is generated only when it has no kept clip for its current settings: it was never generated, or its prompt,
seed, mode, source frames or the nodes that make the clips (model, LoRA, sampler, H3 conditioning) changed, or its file was deleted.
Every other region reuses its kept clip. Going back to an earlier seed finds that seed's clip again.

## Continue

Continue needs:

- Load Video's **Video Black** and **Audio Mute**;
- the 5 original frames before the region, not covered by another region.

When one is missing, the switch's tooltip says which.

Continue only shapes the start of the region: it does not need the **Last Frame Anchor**, so a region that ends the video can use it.
Turning Continue On also turns the anchor On where the region can have one; you can turn it Off.

When the video has sound, H3 also hears the first 200 ms of those 5 frames. This usually keeps the generated ambience closer to the
source's, but it is not guaranteed: H3 can still change it, and the prompt and the seed matter too. None of the region's own sound is
used.

### Recommended settings

The best visual results with Continue were observed at **1152×640** and **1344×768**. Tested configuration of the nodes after the
Regions Generator:

| Setting | Value |
| --- | --- |
| Model | MiniMax H3 FL2VA |
| LoRA | None |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

The seed can strongly change how smooth the motion is, its path and the region's transitions, especially near the Last Frame
Anchor: if the motion is not smooth, try another seed with **New Seed**. These are observations, not requirements or guarantees;
lower resolutions are allowed.

## Settings

The node's **⚙** opens **Regions Generator Settings**:

- **New regions**: **Default Mode**, **Last Frame Anchor**, **Default Seed** (Random or Fixed) and **Fixed Seed**, used when a region's
  settings are first made. Extend falls back to Replace where the policy has no Extend, and the anchor is set only where a region can
  have one. Regions already set keep theirs, and **New Seed** still draws a random seed.
- **Appearance**: the color of the node's lit buttons, **Global** or **Custom**.
  - **Global**: the **NexusTools Default Color** setting, followed live.
  - **Custom**: click the swatch (the color picker opens at once) and choose another color. Opening and closing the picker without
    choosing a color changes nothing, and a later change of the Default Color does not reach a Custom node. **Use global color**
    gives the node the Default Color again, without changing that setting.
- **Node**: **Outputs** (Standard or Advanced).

**Save** applies the settings to this node. **Save as default** also makes them the starting point of every new Regions Generator,
the button color included (Global, or the Custom color). **Reset** shows your saved defaults and **Factory reset** the built-in ones
(buttons in Global); both apply only once you save, and neither changes the NexusTools Default Color. Closing the panel with **×**
leaves the node as it was.

![The Regions Generator Settings panel: New regions, Appearance (the buttons' color, Custom) and Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
