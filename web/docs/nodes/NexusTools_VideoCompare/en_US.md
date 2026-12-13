# Video Compare - NexusTools

Compare two videos in one synchronized player, then send one of them on, whole.

Use it to choose between two versions of a clip: two renders, two settings, two takes. Video A is the reference: it sets the aspect
ratio and the time origin. B must have the same aspect ratio (within 1 %); its resolution, frame rate and duration may differ. Two
videos with different aspect ratios stop the run with a message. The player plays copies written to ComfyUI's temp folder, which
ComfyUI empties each time it starts. Nothing you do in the player changes the output.

![Video Compare in Pass: the Send row, the wipe, the two waveforms, the Offset B row and the large A | B toggle](asset/help/nodes/nexustools_video_compare_01_main.webp)

## Inputs

Each side, A and B, needs one picture source: **video_a** (a VIDEO) or **video_frames_a** (an IMAGE batch), and optionally
**audio_a** (an AUDIO). The same for B.

- **VIDEO**: sent on exactly as it arrived.
- **VIDEO + AUDIO**: the VIDEO's frames, at its own frame rate, with the AUDIO instead of its sound.
- **IMAGE + AUDIO**: a video made of the frames at **fps_a** / **fps_b**, with the AUDIO.
- **IMAGE** alone: the same, silent.

A VIDEO and an IMAGE on the same side, or an AUDIO without a picture, stop the run with a message. Nothing is cut, looped, stretched or
resampled. When an AUDIO is longer than its frames, it stays whole in the VIDEO sent, but ComfyUI ends the sound at the last frame when
the video is saved; the line under the player says so. A VIDEO + AUDIO side decodes every frame into memory: keep long clips as VIDEO
alone.

## Display modes

The second row picks how the pictures are compared:

- **Wipe ↔** / **Wipe ↕**: A on one side of a divider, B on the other. Drag on the picture to move the divider.
- **Side** / **Stack**: A and B next to each other, or one above the other.
- **Overlay**: B over A, half transparent. Drag across the picture to set B's opacity.
- **Diff**: the difference between A and B: black where they are the same.
- **A/B**: one video at a time, switched with the large **A** | **B** toggle.

A click on the picture plays or pauses; a drag only moves the divider or sets the opacity, it never starts or stops playback. The **A**
and **B** labels mark each video ([Settings](#settings)); a small speaker marks the one you hear. Fullscreen (the square icon) shows the picture
alone. **Waveform** | **Mini** (right end of the transport row): Mini replaces the waveforms and the transport row by one compact player row (play, seek bar,
time, volume, fullscreen) and gives the picture their room. Switching keeps the playhead and whether it plays.

## Picture and sound

**Compare** chooses what you compare:

- **Both**: pictures and sound. **Hear Auto** plays the sound of the side the picture shows most: the larger side of a wipe, B from 50 %
  opacity in Overlay, the video shown in A/B, A otherwise. **Hear A** / **Hear B** override it.
- **Video**: the display modes compare the pictures; the sound stays on the side chosen in Hear (A when Auto).
- **Audio**: one picture (**Show A** / **Show B**) while Hear switches the sound. With **Wipe ↔** or **Wipe ↕** chosen, the divider stays over that picture: drag it past the middle to hear A or B.

The large **A** | **B** toggle (bottom right) switches what the mode lets you switch: the picture and the sound in A/B, the sound in the
other modes (the wipe, side, stack, overlay and diff compositions stay as they are). In Compare Video it switches the picture in A/B
only; in Compare Audio, the sound only (Show picks the picture). A sound chosen with the toggle replaces Hear Auto until you press Auto again. The toggle is for the preview only: it
never sends, and never changes the Pass choice.

Only one sound plays at a time; switching is instant, without restarting playback. A video without audio cannot be heard, and its
waveform says so. **Match** (Volume Match) turns the louder side down to the quieter one's level, for listening only. The sliders beside
the waveforms set each side's listening volume.

The small level icon marks **Match**: it equalizes the listening volume of both videos without modifying the original audio.

## Timeline, waveforms and regions

The two waveforms, **A** above and **B** below, share one timeline, one playhead and one set of regions, and both players follow the same
regions and loop. They work as on Load Audio: a click plays or pauses (in a region: plays from it), drag the playhead's triangle, draw,
move, resize and delete regions on either waveform. **FULL** | **TRIM** | **MERGE** choose what plays: FULL the whole timeline, silent
outside the regions; TRIM from the first region's start to the last region's end, the gaps silent; MERGE the regions end to end. **Loop**
repeats the selected region in FULL, the whole result in TRIM and MERGE; a double click on a region loops it alone. The regions are for
listening and looking only: Send always sends the whole video.

The transport row also has **◀|** / **|▶** (one frame of A), the speed (0.25× to 2×, both videos), the playhead's time and the eraser
(removes every region).

## Offset

**Offset B** moves B, picture and sound together, against A: **+** B starts later, **−** B starts earlier. Press **Offset B** and drag
waveform B left or right: the offset, the waveform and the playback follow as you drag. While Offset B is on, waveform B only moves: it
does not play, seek or edit regions; press Offset B again to go back. **Move**: **−1f** / **+1f** (one frame of B, at B's own frame
rate), **−10ms** / **+10ms**. **Reset Offset** sets it back to 0.

The timeline runs from the first start to the last end: where one video does not exist (before its start, after its end) its picture
is black and it is silent. Changing the offset never moves, cuts or deletes the regions: they keep their place in time.

The line under the player gives each video's size, frame rate, length and audio; its tooltip gives the length of each stream (video,
audio, container). The timeline uses the longest of them; the picture ends with the video stream. Frame stepping uses the frame rate the
file declares: with a variable frame rate it is approximate.

While at least one region exists, **Offset B**, **Move** and **Reset Offset** are greyed out: the offset stays shown and applied, but
cannot change. Remove all regions to change it again; the general **Reset** still clears both. At the natural end each video keeps its
last frame (a shorter one is black, as it no longer exists); Play then starts again from the beginning of the range.

## Reset

**Reset** (top right) brings this Video Compare back to its defaults after a confirmation: display mode, Compare, Hear, offset,
regions, playhead, speed, loop, volumes, Volume Match, Waveform | Mini, labels, Pause | Pass and the Pass choice. The inputs and the
videos in the player stay. Reset never sends, never ends a waiting Pause and never queues a run.

## Pause and Pass

The Send row sits above **Pause** | **Pass**:

- **Pass**: the video chosen on the right (**Send A** | **Send B**) goes on at once.
- **Pause**: the run stops at Video Compare with both videos in the player and ends: the queue is free and ComfyUI is idle while you
  compare. **Send A** or **Send B** on the left then runs what follows Video Compare with that video, whole, as the run had it. Pause
  notifies once, as its Notifications setting says.

The buttons of the mode not in use stay visible, greyed out. Send works like Continue on the other NexusTools nodes: the nodes before
Video Compare do not run again, and you can send again (the other video, or the same one after changing what follows) for as long as the
buttons stay lit. A Send never changes the Pass choice. Display mode, offset, regions and the other player settings are for comparing
only: they never change the video sent.

Send is refused, with the reason, when something before Video Compare changed since the run, when a source file changed, or when the
videos are no longer kept (ComfyUI restarted, or a newer run of this node replaced them): run the workflow again. ComfyUI keeps the
videos of the last Pause run of each Video Compare, and only a few in all; videos built from frames use memory until then. After a page
reload, Send works again while ComfyUI still keeps them.

**API and headless runs**: a run in Pause stops at Video Compare and ends; what follows does not run. Use Pass for unattended runs.
Pause inside a subgraph is refused: use Pass, or move Video Compare to the root workflow.

**After other NexusTools pauses**: when nodes in Pause upstream (Speaker Diarization, Mixer, Save Video…) hold the run, Video Compare runs
only once they are continued. Until then its Send buttons stay greyed out and the line under them says *Waiting for \<node\> (Continue)*:
press Continue on that node (*Update output* on a Voice Changer, which the line then names); Send A / Send B light up when Video Compare itself pauses.

## Settings

The ⚙ panel: **Workflow** (Behavior, Pause or Pass), **Display** (the A / B labels shown or hidden, the A and B colors used for the
labels, waveforms and Send buttons) and **Notifications** (Global, or this node's own). **Save** applies them to this node; **Save as
default** also makes them the ones every new Video Compare starts with. **Reset** shows your saved defaults, **Factory reset** the
built-in ones; nothing is kept until you press Save.

![The Video Compare Settings panel: Workflow, Display and Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

The display mode, Compare, Hear, offset, FULL | TRIM | MERGE, regions, speed and volumes are saved with the workflow. After a page reload
the last comparison comes back, as long as its temp files still exist (until ComfyUI restarts).
