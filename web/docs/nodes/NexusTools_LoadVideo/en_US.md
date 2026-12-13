# Load Video - NexusTools

Load a video file, watch it in the node, and send its picture (**VIDEO**) and its sound (**AUDIO**) to the rest of your workflow.

You can change its frame rate, length and size, flip it, and mark regions: to keep only some parts (**Keep**), or to choose the parts that [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) will regenerate (**Replace**). Frames are decoded only when a node needs them: loading the file does not decode the video, and a workflow that only uses the sound never decodes a frame. An **IMAGE** batch of the frames is available on request.

![Load Video in Standard mode: the player, the waveform with a region, FULL | TRIM | MERGE and the Outside regions row](asset/help/nodes/nexustools_load_video_01_standard.webp)

## Source

`video` is a file from ComfyUI's input folder (sub-folders included): MP4, MOV, MKV, WebM, AVI, M4V, GIF, MPG, MPEG, WMV, FLV, OGV or
TS. Add one with the upload button, or drop a video file on the node or its player. With *Settings > NexusTools > Drag & Drop > Video*
set to **NexusTools — Load Video**, a video dropped on an empty spot of the canvas creates this node.

A file already in the input folder is reused; a different file with a taken name is stored as `name (1).ext`. A file larger than
ComfyUI's upload limit is sent in a stream instead, with its progress shown under the player (such a file is always stored as a new
copy). The file is selected once it is stored;
a failed upload keeps the current file and says why.

Load Video runs again when its file changes on disk, even under the same name.

## Player

The player plays the chosen file at once, no run needed: **Play / Pause** (or a click on the picture), **Loop**, **Sound** (mutes the player only, never the outputs), the waveform, the playhead time, **Download** and **Fullscreen**. The
flips show on the picture. Resizing and `force_fps` are not shown: the player always plays the source file's own frames.

### Waveform and selection

Under the video, the file's audio is drawn over the **whole file**. A video without audio shows
a flat line and **No audio**; the player works the same. The waveform is read from the audio track only (the frames are not decoded) and
appears after a moment on a long video ("Analysing audio…").

It is the waveform of [Load Audio](#doc/nodes/NexusTools_LoadAudio), in the global Waveform Color (*Settings > NexusTools >
Load Audio > Waveform Color*), with its playhead and controls. The part the run will load is tinted and its bars lit, the rest grey,
and its times and length are written under the waveform. That part is worked out by the same rules as the run (frame rounding,
`force_fps`, variable frame rate), from the first of these that is set:

- `start_seconds` and / or `duration_seconds` connected: their window ([Start and duration inputs](#start-and-duration-inputs));
- otherwise the regions drawn on the waveform ([Regions](#regions));
- otherwise the window `max_frames` and `skip_first_frames` give.

While part of the file is left out, the preview **plays only the selection**: **Play** starts at its start (again from its start once
it has reached its end), playback stops at its end, and dragging the playhead stays inside it. Changing a Seconds value, a region or
a widget moves the selection and these limits at once, without a run, even while playing. With nothing left out, the whole file plays
and stops at its end. Times are the file's own, from its first frame.

- A **click** in a region plays from that region (from the playhead when it is already inside it); while playing, a click in another
  region goes there and plays on, a click in the region playing pauses. A click outside the regions plays or pauses from the playhead.
  A click takes effect a fifth of a second later, so that a double click is not also read as a click.
- The playhead moves with its **triangle**, or by typing its time in the **▼ 0:00.000** field (step it with **↑** / **↓** or the
  wheel, as in Start / End; **Escape** takes it back).
- **Loop** (the button next to Play) repeats playback instead of stopping. In FULL it repeats the selected region (a click selects
  another one), or the whole source when none is selected. In TRIM and MERGE it repeats the whole result -- from the first region's start
  to the last region's end, the gaps silent (TRIM), or the regions one after another, the gaps skipped (MERGE) -- and selecting a region
  does not change that. With Loop on, a **double click** on a region repeats that region alone, at once; a click on a region gives back
  the whole result. A double click never removes a region. Press Play to stop. Loop is not saved and never changes the outputs.

When a connected value is computed by another node, the selection is only known at run time: the waveform says **Selection set at run**
and the whole file plays. A selection that is empty (a start at or past the end, for example) says **Empty selection: the run will stop**.
The outputs are not changed by any of this.

### Regions

Regions are drawn on the waveform, as in Load Audio:

| On the waveform | What it does |
| --- | --- |
| Drag on empty space | Draws a region. Draw as many as you need. |
| Drag an edge | Resizes it. While playback is stopped, an edge dragged close to the playhead snaps to the start of the frame shown. |
| Drag inside it | Moves it. |
| **Delete** / **Backspace** (after pressing on a region) | Removes that region. |
| Press on a region | Selects it: its two grips turn carmine red. |
| **Start** / **End** (under the buttons, a region selected) | Its edges, shown as **0:03.719** (minutes:seconds): type **1:05.250** or seconds (**65.25**), then **Enter** (leaving the field also applies it); **Escape** restores it. **↑** / **↓**, or the wheel over the focused field, step the digit after the cursor (1 s, then 100, 10 or 1 ms). A value past a neighbour or the end stops there (amber border); a Start after its End, or an End before its Start, is refused (red border). |
| **Reset** (the eraser, on the row of buttons) | Removes every region, even while they are ignored. Reset is greyed out when there is none. Connected Seconds nodes are not changed. |
| Click | In a region: plays from it (while playing: goes there; in the region playing: pauses). Elsewhere: play / pause. |
| Double click on a region (Loop on) | Loops that region alone; a click gives back the whole result (TRIM / MERGE). |
| Drag the playhead's triangle | Moves in the video. |

In **Keep** (the default; see **Keep and Replace** below), the regions are the selection the run loads: video, `audio` and
`video_frames` follow them, through **FULL**, **TRIM** or **MERGE** ([Timeline](#timeline-full-trim-merge)). Each region becomes whole
frames, rounded as for the [Start and duration inputs](#start-and-duration-inputs). Regions that touch or overlap are joined: no frame is ever
loaded twice. A region too short to hold a frame, or wholly past the end of
the video, is left out; one running past the end is cut there. When regions are drawn but none of them holds a frame, the run stops
with a message (the waveform says **Empty selection: the run will stop**): draw them again, or remove them to load the whole video.

The regions **replace** `max_frames` and `skip_first_frames` (kept, named as ignored: **● regions: max 100 ignored**). They are saved
with the workflow, each edit is one Undo step, and choosing another file on this node removes them.

**No region, no change.** Without a region the video loads exactly as it does without regions, whatever
the mode and the Outside choices: every frame, the original audio, no black frame, no added silence. You never need a region over the
whole video to get the original.

While `start_seconds` or `duration_seconds` is connected, those inputs decide: the regions are kept but ignored (**● regions ignored**)
and cannot be edited; they apply again once the inputs are disconnected. **Reset** still removes them. The regions never change a Seconds
node. The ● indicator only informs: clicking it does nothing.

### Timeline: FULL, TRIM, MERGE

**FULL | TRIM | MERGE**, on the row of buttons, say what the regions make of the video. The source file is never changed.

| Mode | Result | Length |
| --- | --- | --- |
| **FULL** | The whole video. The regions keep their frames and sound; outside them, the **Outside regions** choices apply. | The video's |
| **TRIM** | From the first region's start to the last region's end. Between the regions: black frames and silence. | That span |
| **MERGE** | The regions end to end, in time order: no black frame, no silence, no repeated frame at the joins. | The regions' frames |

With one region, TRIM and MERGE give that region alone. In FULL, while at least one region exists, the row under Start / End shows
**Outside regions**:

| Video | Audio | Outside the regions |
| --- | --- | --- |
| **Black** | **Mute** | Black frames and silence. |
| **Keep** | **Mute** | The original frames, no sound. |
| **Black** | **Keep** | Black frames, the original sound without a break. |
| **Keep** | **Keep** | The original frames and sound. |

Video **Keep** + Audio **Keep** gives back the original video while keeping the regions: use it to compare the masked result with the source, then
switch back. The choices are hidden in TRIM and MERGE and while there is no region; their values stay for the next time. A new node
starts in FULL with Black and Mute. A workflow saved before the modes existed, with its one region, opens in **TRIM**: it loads what
it loaded.

Black frames have the output's size (after resizing) and are never decoded. In MERGE, each region's sound starts exactly at its first
frame on the output, so sound and picture stay in sync whatever the number of regions or the frame rate. A video without audio works in
every mode (there is still no `audio`).

**Preview** (the checkbox after the Outside regions choices, saved with the workflow; off on a new node) decides what the player
shows of the regions:

- **On**: the player shows what the run makes. Where the output is black (FULL with Video Black, TRIM's gaps, and in MERGE the parts
  left out), the picture turns black with *Outside the regions* written on it; where the output is silent (FULL with Audio Mute,
  TRIM's gaps), the sound is muted.
- **Off**: the player shows the source, picture and sound, with a light yellow tint where the run turns the picture black.

Either way, Play covers the whole video in FULL and the regions' span in TRIM, and jumps over the gaps in MERGE.

### Keep and Replace

**Keep | Replace**, at the right end of the Start / End row, decides what the regions mean. Switching never changes the regions
themselves; each switch is one Undo step.

- **Keep** (the default): the regions are what the run loads, as described above.
- **Replace**: the regions are the parts that [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) will make again. They are drawn
  in orange. The run always loads the whole video (FULL: TRIM and MERGE are greyed out), and everything outside the regions stays as
  the source. The choices row reads **Inside regions** and applies inside them: Video **Black** or **Keep**, Audio **Mute** or **Keep**.
  With **Preview** on, the picture inside the regions turns black (Video Black) with *Replaced region* written on it, and the sound
  is muted there (Audio Mute). With Preview off, a light blue tint marks the parts kept unchanged.

For Regions Generator, the parts to generate are, in Keep, the parts left out: outside the regions in FULL, between them in TRIM (none
in MERGE); in Replace, the regions themselves.

## Controls

| Control | Default | What it does |
| --- | --- | --- |
| `flip_horizontal` | off | Mirrors every frame left to right. |
| `flip_vertical` | off | Mirrors every frame top to bottom. |
| `max_frames` | 0 | How many frames to keep from the start, after `force_fps`. 0 = all. |
| `force_fps` | 0 | A steady frame rate, reached by repeating or dropping frames over the whole video. 0 = the video's own rate. |
| `skip_first_frames` | 0 | Frames removed from the front of what `max_frames` kept. |
| `custom_width` | 0 | 0 = original. Set alone: the height follows, in proportion. |
| `custom_height` | 0 | 0 = original. Set alone: the width follows, in proportion. |
| `generate_video_frames` | off | Also outputs the frames as an IMAGE batch (see [video_frames](#video-frames)). |

They apply in this order: `force_fps`, then `max_frames`, then `skip_first_frames`. Example: a 300-frame video with `max_frames` 100 and
`skip_first_frames` 10 gives frames 11 to 100 of the source: 90 frames.

- With both `custom_width` and `custom_height`, the frames fill that size and the overflow is cropped at the center: they are never
  stretched. Resizing uses Lanczos; the flips apply after it.
- A video with a **variable frame rate** is turned into a steady one: each output frame shows the source frame on screen at its time.
  The rate is `force_fps`, or the video's average rate.
- Rotation metadata and transparency are not applied: frames are read as they are stored, in RGB.
- If `skip_first_frames` removes every frame kept, the run stops with a message: lower it, or raise `max_frames`.

## Start and duration inputs

Two optional sockets, shown in Standard and Advanced, select the frames in seconds: `start_seconds` and `duration_seconds`. They are
made for [Start Seconds](#doc/nodes/NexusTools_StartSeconds) and [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (each one
only on its own socket; a crossed link is refused) and accept any FLOAT.

While at least one is connected, it **replaces** `max_frames` and `skip_first_frames`: their values are kept but ignored, and the line
under the player says so (for example **● seconds: max 100, skip 10 ignored**).

- `start_seconds` alone: from that time to the end. `duration_seconds` alone: from 0 for that length. Both: that window.
- The times are on the video after `force_fps` (or after a variable frame rate is made steady). The first frame is the one nearest
  to the start, and the duration is rounded to the nearest whole number of frames (a half frame rounds up), as Load Audio does with
  samples.
- The window stops at the end of the video. An empty one (a start at or past the end, a duration of 0) stops the run with a message.
- The audio follows the window, the frames are still decoded only when a node needs them, and `video_frames` decodes only the window.

Choosing another file on this node (list, upload or drop) sets a connected Start Seconds to 0 and Duration Seconds to the video's
length, once the browser knows it -- unless that Seconds node also feeds another Load Audio or Load Video, which is then left as it is.
Loading a workflow never changes them. While the video's length is known, it is the Seconds nodes' range, as with Load Audio.

## Audio

`audio` is the file's real soundtrack cut to the selected frames, in sync with them: the first output frame is at 0 s, and each sound
keeps its place relative to the frames (with regions, silent where the [Timeline](#timeline-full-trim-merge) says so). `force_fps` does not change the audio's speed or pitch. A file without an audio stream gives no
audio: a node that needs it then stops.

The audio of the selection is held in memory (about 1.3 GB per hour of 48 kHz stereo).

## video_frames

`video_frames` is the selection as an IMAGE batch, for nodes that take frames. It needs `generate_video_frames` on (in Advanced): every
frame is then decoded into memory at once, about width × height × 12 bytes per frame (a 1920 × 1080 frame: about 25 MB), so long or
large videos need a lot of RAM. Off, a node fed by `video_frames` stops with a message instead of receiving an empty image.

The `video` output never needs it: prefer it whenever the next node takes a VIDEO, such as
[Save Video](#doc/nodes/NexusTools_SaveVideo).

## Outputs

| Output | Type | Value |
| --- | --- | --- |
| `video` | VIDEO | The selection. Its frames are decoded by the nodes that use them. |
| `audio` | AUDIO | The soundtrack of the selection; nothing when the file has no audio. |
| `filename` | STRING | The file name without folder or extension. |
| `filename_ext` | STRING | The file name with its extension, without folder. |
| `width`, `height` | INT | The frame size after resizing. |
| `fps` | FLOAT | The frame rate of the selection (`force_fps` when set). |
| `frame_count` | INT | The number of frames in the selection. |
| `duration` | FLOAT | The length of the selection, in seconds. |
| `video_frames` | IMAGE | The selection as frames, only with `generate_video_frames` on. |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | For the Regions nodes: the regions and the parts left to generate (in Keep: outside them in FULL, between them in TRIM, none in MERGE; in Replace: the regions themselves), in frames and samples of the selection. |

A VIDEO of an unchanged constant-rate file (no control set, no region -- or FULL with Keep + Keep) is the file itself: Save Video can
then copy its streams without re-encoding. Any control, a region that changes the result, or a variable frame rate makes it a new
selection, encoded when it is saved.

The frame rate is the one every frame's timestamp fits. A file whose stated average rate does not (some MKV files, including ComfyUI's own MKV copies) keeps its real rate and frame count, and is encoded when it is saved.

## Standard and Advanced

The **Standard** / **Advanced** buttons, at the right end of the bottom row, switch between them; the current mode is lit.

- **Standard**: the file, the flips, upload, the player, and the outputs `video`, `audio`, `filename`, `filename_ext`, `width`,
  `height`, `region_plan`.
- **Advanced**: also `max_frames`, `force_fps`, `skip_first_frames`, `custom_width`, `custom_height`, `generate_video_frames`, and the
  outputs `fps`, `frame_count`, `duration`, `video_frames`.

Switching only shows or hides: no value is reset. A control left set while Standard is shown is named under the player (information
only: switch to Advanced to show it). The `start_seconds` and `duration_seconds` sockets show in both modes. A connected advanced socket is never hidden: the node stays in Advanced, and Standard is refused until that link is removed. A control
hidden in Standard takes no new link, not even one dropped on the node: switch to Advanced first (a message says so).

![Load Video in Advanced mode: the loading options and the fps, frame_count and duration outputs](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## Settings

The ⚙ panel: **Node** (View, Standard or Advanced). **Save** applies it to this node; **Save as default** also makes it the view
every new Load Video starts with. **Reset** shows your saved default and **Factory reset** shows Standard, until you press Save. While
an advanced socket is connected, the view stays Advanced.

![The Load Video Settings panel: Node, View](asset/help/nodes/nexustools_load_video_03_settings.webp)
