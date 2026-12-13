# Save Video - NexusTools

Save your video as an MP4 or MKV file and watch it right in the node, with or without sound.

Use it at the end of a workflow to keep the result, to save only some parts of the video with regions, or to pause the workflow so you can check the video before it is saved. It accepts either a VIDEO or a batch of frames.

![Save Video in Standard mode, waiting in Pause: the preview, its waveform with a region, FULL | TRIM | MERGE, Outside regions and Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## Source

Connect **one** source -- not both, and not neither (the run stops with a message):

| Input | What it is | How it is written |
| --- | --- | --- |
| `video_frames` | An IMAGE batch: each image is one frame. | Encoded here, at **fps** (default 24), with the chosen video codec. |
| `video` | A VIDEO, for example from [Load Video](#doc/nodes/NexusTools_LoadVideo). | Its streams are kept: **fps** is not used (the VIDEO keeps its own rate) and is hidden while `video` is connected. |

A VIDEO is copied stream by stream when it can be, and re-encoded only when the container or the codec has to change. The chosen codecs
are checked against what is written, never silently swapped:

- **H.264**: always possible. A VIDEO that is not H.264 already is re-encoded to H.264.
- **H.265**: only for a VIDEO file that already is H.265 and is copied as it is (same container, not trimmed or cropped); otherwise
  the run stops: choose H.264, or connect `video_frames`. With [regions](#regions) that change the video, H.265 always works: the VIDEO
  is then decoded and encoded by the node itself.

Only the VIDEO's first video stream is kept, with at most one audio stream (see [Audio](#audio)).

## File name

The file is named **prefix**\_**filename**\_**counter**, for example `Shot_Take_00001.mp4`. An empty part is left out:
with an empty prefix the file is `Take_00001.mp4`. Prefix and filename cannot both be empty.

- **prefix** may name a subfolder of the output folder (`clips/Shot`) and use ComfyUI's `%date:...%`-style variables, like
  ComfyUI's own save nodes.
- **filename** may name subfolders too (`Tina/Take`, or `Tina\Take`): `Tina/Take` saves `Tina/Take_00001.mp4` in the output folder, below the prefix's own subfolder. A missing folder is made, and each folder has its own counter. They must stay inside the output folder: a drive (`C:`), a leading `/` or `\`, an empty, `.` or `..` folder, or a token in a folder is refused. A Pause keeps its preview in the same subfolder of the temp folder.
- Accents, spaces and other Unicode characters are kept. Only characters a file name cannot hold (`< > : " / \ | ? *`) and
  control characters are replaced by `_`; leading and trailing spaces and trailing dots are removed.

### Tokens

**filename** may hold tokens, filled when the file is saved:

| Token | Value |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | the counter, placed here |
| `{width}`, `{height}` | frame size, `1280`, `720` |
| `{fps}` | frame rate, `24`, `23.976` |
| `{duration}` | seconds, `2.5` |
| `{frames}` | number of frames |

`Video_{date}_{counter}` gives `Video_2026-10-03_00001.mp4`; `{width}x{height}_{fps}fps` gives `1280x720_24fps_00001.mp4`.
Without `{counter}` the counter is added at the end, as for a plain name; `{counter}` may appear once. Any other `{word}` stops
the run with a message listing the known tokens.

### Filename field and filename input

The **Filename** field of the node is where the filename is typed (a normal text field: cursor, selection, copy and paste).
In Advanced, the **filename builder** under it inserts a token at the cursor, or in place of the selected text; **Clear**
empties the filename, **Reset** puts back the default one, and **Will save as** shows the name a run would give now
(`{counter}` and the video's own values stay as tokens until the run).

The **filename** input socket takes a text from another node instead. While it is connected, that text is the filename
(tokens included): the field and the builder are disabled, and the typed filename is kept as it is. Disconnect it and the typed
filename is used again. A workflow saved before keeps its typed filename, and a connection it had to the filename moves to this
input.

## Counter

The counter is the highest number already used for this exact name (with the text around `{counter}`) and extension, plus one. Gaps are not filled: with
`file_00001` and `file_00003` in the folder, the next file is `file_00004`. An existing file is never overwritten, even when
two runs finish at the same time. MP4 and MKV files count separately.

**digits** (Advanced, 1 to 8, default 5) is the counter's minimum width, zero-padded: 3 gives `Video_001`. A larger counter is never
cut (3 digits: `Video_1234`).

## Format

| Setting | Choices |
| --- | --- |
| **container** | MP4, MKV |
| **video_codec** | H.264 (plays nearly everywhere), H.265 (smaller files) |
| **audio_codec** | MP4: AAC, MP3. MKV: AAC, MP3, FLAC, PCM 16-bit, Opus |
| **audio_quality** | 96 to 320 kbps, for AAC, MP3 and Opus |

MKV is a container, like MP4: one file holding the video stream and the audio stream together. It simply accepts more audio
codecs. FLAC and PCM are lossless, so they have no quality setting. Opus takes 8, 12, 16, 24 or 48 kHz: another rate is stored at the next one up (above 48 kHz: 48 kHz). MP3 above 48 kHz is
written at 48 kHz.

Only these combinations are offered. A choice the container does not accept is never replaced by another one: the node
stops with a message saying what to change.

## Audio

**Audio Off**: the file has no audio stream, whatever is connected (a VIDEO's own audio is removed). The audio options are hidden.

**Audio On** depends on the source:

| Source | `audio` connected | `audio` not connected |
| --- | --- | --- |
| `video_frames` | The audio is encoded with **audio_codec** and **audio_quality**, and cut at the end of the video. | The run stops: connect an AUDIO or set Audio Off. |
| `video` | The connected audio **replaces** the VIDEO's own, encoded as for `video_frames` and cut at the end of the video. | The VIDEO's own first audio stream is **copied** as it is, up to the end of the video, with its own bitrate. It must already be in the chosen **audio_codec**, otherwise the run says which codec it is: choose that codec, connect an AUDIO, or set Audio Off. A VIDEO without audio stops the run: set Audio Off. When the VIDEO itself has to be re-encoded, its audio becomes AAC. |

**trim_to_audio** and **audio_fade_ms** are kept for older workflows: they show (in Advanced) only while they are set.

- **trim_to_audio** shortens the video to the audio when the audio is shorter. It needs `video_frames`: with a VIDEO the run stops (a
  VIDEO is saved whole).
- **audio_fade_ms** fades the end of the audio out. It needs a connected AUDIO: a VIDEO's copied audio cannot be faded, and the run
  stops while it is above 0.

## Regions

Regions are drawn on the waveform under the player, as in [Load Video](#doc/nodes/NexusTools_LoadVideo#regions), and decide what the
file keeps. They are drawn on the last result: the waveform and the player then show the video **before** the regions (when that result
was cut, the node plays an uncut copy the run wrote to the temp folder), so the regions stay where you drew them.

| On the waveform | What it does |
| --- | --- |
| Drag on empty space | Draws a region. Draw as many as you need. |
| Drag an edge / inside it | Resizes it / moves it. While playback is stopped, an edge dragged close to the playhead snaps to the start of the frame shown. |
| **Delete** / **Backspace** (after pressing on a region) | Removes that region. |
| Press on a region | Selects it: its two grips turn carmine red. |
| **Start** / **End** (under the buttons, a region selected) | Its edges, shown as **0:03.719** (minutes:seconds): type **1:05.250** or seconds (**65.25**), then **Enter** (leaving the field also applies it); **Escape** restores it. **↑** / **↓**, or the wheel over the focused field, step the digit after the cursor (1 s, then 100, 10 or 1 ms). A value past a neighbour or the end stops there (amber border); a Start after its End, or an End before its Start, is refused (red border). |
| **Reset** (the eraser) | Removes every region. |
| Click | In a region: plays from it (while playing: goes there; in the region playing: pauses). Elsewhere: play / pause. |
| **Loop** (next to Play) | FULL: the selected region, else the whole video. TRIM / MERGE: the whole result; a double click on a region loops it alone, a click gives back the whole result. |
| Drag the playhead's triangle | Moves in the video. You can also type the time in the **▼ 0:00.000** field, or step it with **↑** / **↓** or the wheel. |

Each edit is one Undo step; the regions are saved with the workflow. **FULL | TRIM | MERGE**, under the waveform, works as in Load Video:

| Mode | The file |
| --- | --- |
| **FULL** | The whole video. Outside the regions, the **Outside regions** row decides: **Video** Black or Keep, **Audio** Mute or Keep. |
| **TRIM** | From the first region's start to the last region's end; black frames and silence between the regions. |
| **MERGE** | The regions end to end: no black frame, no silence, no repeated frame at the joins. |

The four FULL combinations: **Black + Mute** (black and silent outside the regions), **Keep + Mute** (the picture goes on, the sound
stops), **Black + Keep** (black picture, the sound goes on), **Keep + Keep** (the original video: use it to compare, the regions stay).
The Outside regions row shows in FULL while there is a region; its values are kept otherwise.

- **No region** (and FULL Keep + Keep): the file is the one Save Video always made, nothing is cut.
- Regions that touch or overlap are joined. Regions drawn but none holding a frame stop the run with a message: draw them again, or
  remove them.
- Each region becomes whole frames with Load Video's rounding. In MERGE each region's sound starts exactly at its first frame, so
  sound and picture stay in sync at every join, whatever the frame rate.
- **audio_fade_ms** fades the end of the file's audio once, after the regions (without regions it works as before).
- The player shows what the file will hold: the picture goes black outside the regions (FULL Video Black, TRIM, and MERGE, where those parts are not in the file) and the sound is muted there (FULL Audio Mute, TRIM); Play covers the whole video in FULL and the regions' span in TRIM, and MERGE jumps over the gaps. The picture inside the regions is the source's.
- The regions apply at the next run with **Pass**, and to a waiting preview when you press **Save** (see below). A run with **Pause**
  always makes the preview of the whole video and starts it without regions: draw them on that preview (the mode and the Outside
  regions choices stay).
- In TRIM and MERGE, drawing, moving or resizing a region puts the playhead (and the picture) at that region's start; deleting the region under the playhead puts it on a region left. In FULL the playhead stays where it is.
- A VIDEO with regions is decoded and encoded once with the node's codecs; its own audio is encoded with **audio_codec** (it cannot be
  cut while copied). Quality: a VIDEO is already compressed -- the file is one more encoding of it, as any re-encode.

## Pause and Pass

Pause works in the main workflow only: a Save Video in Pause inside a subgraph is refused when the workflow is queued.

**Pause | Pass**, right after filename (after the filename builder in Advanced), chooses what a run does with the video,
like Speaker Diarization's Pause | Pass:

- **Pass** saves the video to ComfyUI's output folder at once, and the workflow goes on. Every run makes a new file.
- **Pause** makes the video once, into ComfyUI's temp folder, as a preview to review in the player. The nodes after Save Video
  do not run yet, and a notification tells you it is waiting (the node's **Notifications** setting: Global or its own).
- **Save** (the blue button in the row of buttons: `[Open] [Save] [Download] [Fullscreen]`) appears while a preview waits. It saves that very preview to the output folder as it is (not
  encoded again), named with prefix, filename and the next counter as Pass would name it, then the workflow continues: the
  nodes after Save Video run, with its outputs pointing to the saved file. Pass and Save never notify.
- While the preview waits, the **regions**, the mode and the Outside regions choices can change too: Save applies them as they are when
  you press it. When they change nothing in the preview, Save copies it as it is (bit for bit, even renamed). When they do, Save makes
  the file again, once, from the **source the Pause kept** -- never from the compressed preview:
  - `video_frames`: a lossless copy of the frames, written next to the preview in ComfyUI's temp folder while the run makes the
    preview. It takes disk space -- roughly 0.75 to 2.5 MB per 1080p frame, so 1 to 4 GB per minute at 24 fps -- and a little more time
    for the run. When the temp folder lacks the room (or fills up), the preview is still made, without that copy: Save then keeps the
    preview as it is and refuses changed regions with a message (run again instead).
  - `video`: the VIDEO itself as the run wrote it (its own streams when they could be copied): Save encodes once from it.
  - The copy is deleted once the preview is saved, and when a newer run of the node or the node's deletion lets the preview go. If a
    Save fails, the copy stays so that Save can be tried again. Whatever is left is cleared when ComfyUI restarts (as the temp folder).
- While the preview waits, **prefix**, **filename** and **digits** can still change: Save names the file with them as they are when
  you press it, with the same rules, tokens and counter as a run -- `{date}` / `{time}` then being the moment of the Save, the other
  tokens the video's. A part connected to a link (the `filename` socket, a linked prefix) keeps the value the paused run received: what
  it is linked to does not run again. Left unchanged, the file takes the name the run gave it. The container, codecs, quality and audio
  settings stay the paused run's: they apply to the next run.
- **Open** and **Download** only show or copy the video: they do not save the preview, and the workflow keeps waiting until
  Save.
- To change the video instead, edit the workflow and run it again: the new preview replaces the waiting one.
- A preview waits only while ComfyUI and the page stay open: the temp folder is cleared when ComfyUI restarts, and a reloaded
  page has nothing waiting.
- If a node after Save Video needs data from before it (for example the same audio from a Load Audio), Save cannot run it
  without the workflow and says so: run the workflow again with Pass.

Workflows keep their setting: Pass is stored as `save` and Pause as `preview` in the node's `save_mode`.

## Player

The player shows the last file the node saved; before the first run it is an empty frame. Under the picture:

- **Play / Pause**, **Loop**, **Sound** (mutes the player only, never the saved file), the playhead time and **Fullscreen**.
- The **waveform** of the video's audio (before the [regions](#regions)) is its timeline -- the waveform of Load Audio, 90 px, in the global Waveform Color (*Settings >
  NexusTools > Load Audio > Waveform Color*). A click in a region plays from it; elsewhere it plays or pauses (a fifth of a second later, so that a
  double click is not also read as a click); drag the playhead's triangle to move it and seek the video. While you drag, the picture follows and, with Sound on, short bits of the
  audio play; when you let go, the video is playing again only if it was playing before. With Audio Off the timeline is a flat line and
  **No audio**.
- **Open** (the folder icon) opens the file with the default video player of the computer running ComfyUI.
- **Download** (the arrow icon) saves a copy. Where the browser offers it, a Save As dialog lets you choose the folder and the name, and asks
  before replacing a file; otherwise the browser downloads it to its download folder.

Some browsers cannot play every file (for example H.265 or MKV): the player says so, and Open or Download still work.

## Standard and Advanced

The **Standard** / **Advanced** buttons, stacked at the right of the Start / End and Outside regions rows, switch between them; the current mode is lit.

- **Standard**: fps (hidden while `video` is connected), prefix, the Filename field, Pause | Pass, and the outputs video, audio,
  video_frames, filename.
- **Advanced**: also container, video_codec, Audio, audio_codec, audio_quality (the audio rows with Audio On), digits, the filename
  builder, and the outputs filename_ext, duration, fps, width, height, frame_count, source_video.

The outputs keep their numbers (the table below) in both views: Standard only hides some.

A connected socket is never hidden: the node stays in Advanced while one of its advanced sockets is connected.

![Save Video in Advanced mode: the filename builder, container, codecs, Audio, digits and every output](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## Settings

The ⚙ button sets this node in one place, and **Save as default** makes it the start of every new Save Video node:

- **File name**: Prefix, Filename, Digits.
- **Workflow**: Behavior, Pause or Pass.
- **Format**: Container, Video codec.
- **Audio**: Audio On / Off, Audio codec, Audio quality (the codec and quality rows hide with Audio Off; their values stay).
- **Metadata**: **Embed Workflow** (On by default) saves this workflow inside each saved file: drop an MP4 on ComfyUI to open the
  workflow again (with a NexusTools Drag & Drop loader set for video, hold Ctrl while dropping). An MKV holds it too, but ComfyUI does not
  open MKV files. A preview never holds it: its Save embeds the workflow as it is at that click. Off: no workflow in the file.
- **Notifications**: Global (the NexusTools settings) or Custom, this node's own, as on the Speaker: **Beep** (with its sound) or
  **Beep Visual** (with its effect and color), one at a time, or neither.
- **Node**: View, Standard or Advanced.

**Save** applies them to this node; **Reset** shows your saved defaults, **Factory reset** the built-in ones (Pass, Standard).
Nothing changes until you save. Notifications are not part of the defaults: a new node, Reset and Factory reset use Global.

![The Save Video Settings panel: File name, Workflow, Format, Audio, Metadata, Notifications and Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## Outputs

| # | Output | Type | Value |
| --- | --- | --- | --- |
| 0 | video | VIDEO | The saved file |
| 1 | audio | AUDIO | The audio in the file (connected audio: faded and cut at the end of the video; a VIDEO's copied audio: up to the end of the video; with regions: as the regions made it); nothing with Audio Off |
| 2 | video_frames | IMAGE | The connected `video_frames`, passed on unchanged |
| 3 | filename | STRING | The file name without extension |
| 4 | filename_ext | STRING | The file name with extension |
| 5 | duration | FLOAT | Video duration in seconds |
| 6 | fps | FLOAT | Frame rate |
| 7 | width | INT | Frame width |
| 8 | height | INT | Frame height |
| 9 | frame_count | INT | Number of frames |
| 10 | source_video | VIDEO | The connected `video`, passed on unchanged |

`video_frames` and `source_video` pass on the source exactly as it came in: the same frames or the same VIDEO, never copied,
decoded, converted or cut (`trim_to_audio` only shortens the saved file, so `frame_count` may then be smaller than the frames passed
on). Only the output of the connected source carries something; the other one is unavailable. After a **Save** of a paused preview
(Continue) both are unavailable: the source is no longer there. An unavailable output does nothing while unconnected; connected, it
stops only the nodes that read it, with a message saying why (run again with Pass to use it). `video` (0) is always the saved file.

Since V175 the outputs follow the inputs' order (video, audio, video_frames, filename, then the others): a workflow saved before keeps each link on the same output.

## Older workflows

A workflow saved with an earlier Save Video loads unchanged: its **filename_prefix** becomes **prefix** (with its connection,
if any), filename is empty, and the node keeps making MP4 / H.264 files with AAC audio at 128 kbps, named as before. Audio is
On if its audio input was connected, Off otherwise.
