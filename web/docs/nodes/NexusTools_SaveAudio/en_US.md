# Save Audio - NexusTools

Save one mono or stereo audio clip as a WAV, FLAC, MP3 or Opus file in ComfyUI's output folder. You can see its waveform and listen to it in the node.

Use it to keep a voice, a mix or any sound your workflow makes, whole or only the parts you select with regions. Each file gets a new number, so an existing file is never overwritten.

Save Audio runs on every Run, even when nothing changed: every Run (in Pass) makes a new file.

![Save Audio after a run: its file name settings, format, Sample Rate, the Pause | Pass row and the saved file's waveform](asset/help/nodes/nexustools_save_audio_01_main.webp)

## Connections

| Input / output | What it is |
| --- | --- |
| `audio` | The clip to save: **one** clip (batch size 1), **mono or stereo**. Anything else stops the run with a message. |
| `prefix` | Optional first part of the file name. Typed, or connected to any text (for example Save Video's `Filename` output). |
| `audio` (output) | What the file holds, at the audio's own sample rate: without a region, the audio received, unchanged; with regions, their cut. The Sample Rate chosen for the file never changes it. |

## File name

The file is named **prefix**, **filename** and **counter**, joined by the **delimiter**: `Take_Audio_001.wav` with the prefix `Take`. An
empty part is left out: with an empty prefix the file is `Audio_001.wav`.

| Setting | Default | Rule |
| --- | --- | --- |
| `prefix` | empty | Optional. |
| `delimiter` | `_` | Placed between the parts. May be empty, or a space. |
| `digits` | 3 | 1 to 8: the counter's minimum width, zero-padded. A larger counter is never cut (3 digits: `1234`). |
| `filename` | `Audio` | Must not be empty. |

Characters a file name cannot hold (`< > : " / \ | ? *`) and control characters are replaced by `_`, leading and trailing spaces
and trailing dots are removed; accents, spaces and other Unicode characters are kept.
**Subfolders** go in `filename`: `NexusTools/Audio` (or `NexusTools\Audio`) saves `NexusTools/Audio_001.wav` in the output folder, and `NexusTools/Voices/Audio` saves `NexusTools/Voices/Audio_001.wav`; a missing folder is made, and each folder has its own counter. They must stay inside the output folder: a drive (`C:`), a leading `/` or `\`, or an empty, `.` or `..` folder is refused. Unlike Save Video, the prefix cannot name a subfolder: there a `/` becomes `_`.

**Counter**: the highest number already used for this exact name and extension, plus one. Gaps are not filled (with `Audio_001` and
`Audio_003` in the folder, the next file is `Audio_004`), and an existing file is never overwritten, even when two runs finish at the
same time. Each format counts on its own: `Audio_001.wav` and `Audio_001.mp3` can both exist.

## Format, Sample Rate and Quality

| Format | Encoding | Audio Quality |
| --- | --- | --- |
| `wav` (default) | 32-bit float PCM, lossless | not used |
| `flac` | lossless | not used |
| `mp3` | Default: V0 (variable bitrate). A chosen bitrate is constant. | Default, 96, 128, 192, 256, 320 kbps |
| `opus` | Default: 128 kbps. A chosen bitrate is a variable-bitrate target. | Default, 96, 128, 192, 256, 320 kbps |

**Audio Quality** (**Quality** on the node) only shows for MP3 and Opus; its value is kept while it is hidden. A mono Opus file goes up
to 256 kbps: 320 kbps is refused.

**Sample Rate** is the rate of the file:

- **Source** (default): the audio's own rate. For Opus, a rate Opus cannot hold steps up to the next one it takes (8, 12, 16, 24 or
  48 kHz; above 48 kHz: 48 kHz).
- **44.1 kHz**, **48 kHz**, **96 kHz**: the audio is resampled for the file only, after the regions have cut it.

A combination the format cannot hold is refused with a message, never changed: MP3 goes up to 48 kHz (so not 96 kHz, nor, with Source, a
source rate above 48 kHz), and Opus is only 48 kHz among these choices.

## Waveform and player

After a run the node shows the waveform of the audio it **received**, whole, whatever its regions, and three lines:

- **Play**, **Loop**, **Keep Regions**, **FULL | TRIM | MERGE**, **Reset** (the eraser), and **Save** while a preview waits.
- **Start** / **End** of the selected region (a press on a region selects it: its two grips turn carmine red while it is selected), and what the regions make, such as **2 regions → 1.300 s**.
- The audio's channels, sample rate and length, such as **Stereo · 48 kHz · 0:25.000** (with **→ 44.1 kHz file** when the file's rate differs), the saved file's name (or **Ready to save** while a preview waits), and the playhead time.

The waveform is drawn like Load Audio's and Preview Audio's, and plays the audio received: the saved file itself when it holds all of it
(a Pass without a region), else a lossless copy of the audio received, kept in ComfyUI's temp folder.

- A **click** in a region plays from that region (from the playhead when it is already inside it); while playing, a click in another
  region goes there and plays on, a click in the region playing pauses. A click outside the regions plays or pauses from the playhead.
  A click takes effect a fifth of a second later, so that a double click is not also read as a click.
- The playhead moves with its **triangle**: drag it and you hear the audio where it passes. You can also type its time in the
  **▼ 0:00.000** field on the bottom line, or step it with **↑** / **↓** or the wheel, as in Start / End; **Escape** takes it back.
- **Play** plays what the file will hold, from the playhead: in FULL the whole audio, silent outside the regions; in TRIM from the first region's start to the last region's end, the gaps silent; in MERGE the regions only, the gaps skipped. Without a region, it plays the whole audio. Playback stops at the end of what it plays.
- **Loop** (the button next to Play) repeats playback instead of stopping. In FULL it repeats the selected region (a click selects
  another one), or the whole source when none is selected. In TRIM and MERGE it repeats the whole result -- from the first region's start
  to the last region's end, the gaps silent (TRIM), or the regions one after another, the gaps skipped (MERGE) -- and selecting a region
  does not change that. With Loop on, a **double click** on a region repeats that region alone, at once; a click on a region gives back
  the whole result. A double click never removes a region. Press Play to stop. Loop follows a region's edges while you drag them; it affects
  listening only: it is not saved and never changes the file.

The waveform appears after the first run: before it the node has no audio to show.
The player is only a display: it is not saved in the workflow, and a run that fails empties it.

## Regions

The regions work as on Load Audio, on the audio the node received:

- **Drag** on the waveform to draw a region; draw several. Drag a region to move it, drag its edges to resize it. Regions never
  overlap. While playback is stopped, an edge dragged close to the playhead snaps to it.
- A press selects a region; **Delete** or **Backspace** removes the selected region.
- **Start** / **End** (under the buttons): the selected region's edges, shown as **0:03.719** (minutes:seconds). Type **1:05.250** or
  seconds (**65.25**), then **Enter** (leaving the field also applies it); **Escape** restores it. **↑** / **↓**, or the mouse wheel
  over the focused field, step the digit after the cursor (1 s before the decimal point, then 100, 10 or 1 ms). A value past a neighbour
  or the end stops there (amber border); a Start after its End, or an End before its Start, is refused (red border). Both fields are empty
  and greyed out while no region is selected.
- **Reset** (the eraser) removes every region, including those past the end of this audio, in one change. The mode
  and Pause | Pass stay.
- Every change can be undone (Ctrl+Z) and redone, and is saved with the workflow.

**FULL | TRIM | MERGE** decides what the file and the `audio` output hold:

- **FULL**: the whole length, silent outside the regions.
- **TRIM**: from the first region's start to the last region's end; the gaps between regions are silent.
- **MERGE**: the regions end to end, without the gaps.

Without a region the whole audio is saved, whatever the mode. The regions cut the audio at its own sample rate, before the file's
Sample Rate and its encoding: the file and the `audio` output hold the same samples. The second line shows the regions and how long the
file will be.

**Keep Regions** (next to Loop, saved with the workflow) decides what happens when a different audio arrives. Off (the default), the
regions and the selection are cleared. On, they stay at the same times: a region that runs past the new end is cut there, and one
entirely past it is left out. The second line says so; if no region falls inside the audio, the run stops with a message: **Reset** them
or draw new ones. The same audio again (a new run that gives the same sound) changes nothing. The run that brought the new audio still
used the regions it had. The eraser (**Reset**) also switches Keep Regions off.

## Pause and Pass

**Pause | Pass**, as on [Save Video](#doc/nodes/NexusTools_SaveVideo#pause-and-pass) (its colors are the NexusTools Pause and Pass colors):

- **Pass** (default): the file is saved to the output folder at once, and the workflow goes on.
- **Pause**: the file is made once, into ComfyUI's temp folder, as a preview to listen to. The nodes after Save Audio do not run yet,
  and a notification tells you it is waiting (the node's **Notifications** setting).
- **Save** appears while a preview waits, and saves it to the output folder with the next counter; then the nodes after Save Audio run.
  Nothing before Save Audio runs again. A preview is saved once.

While the preview waits:

- **The regions and the mode** can change: Save uses them as they are when you press it, always from the audio the paused run
  received, uncut.
- **The file name** can change: Save uses the prefix, delimiter, digits and filename as they are when you press it, with the same
  rules and counter as a run. A name part connected to a link keeps the value the paused run received: what it is linked to does not
  run again.
- **Format, Sample Rate and Audio Quality** stay the paused run's: changing them applies to the next run.

When the regions and the mode give the very samples of the preview (the name may have changed), Save puts the preview in the output
folder as it is: its exact bytes, not encoded again. Otherwise Save encodes the file once, from the audio received, in the paused run's
format, Sample Rate and quality. The node's `audio` output is what the saved file holds.

- If Save is refused (for example no region inside the audio, or an empty filename), the preview keeps waiting: fix it and press Save
  again.
- To change the audio itself, edit the workflow and run it again: the new preview replaces the waiting one.
- A preview waits only while ComfyUI and the page stay open: ComfyUI clears its temp folder when it restarts.
- If a node after Save Audio needs data from before it, Save cannot run it and says so: run the workflow again.
- Pause works in the main workflow only: a Save Audio in Pause inside a subgraph is refused when the workflow is queued.

Pass and Save never notify.

## Settings

The ⚙ panel sets this node in one place:

- **File name**: Filename, Delimiter, Digits.
- **Format**: Format, Sample Rate, Audio Quality (MP3 and Opus only).
- **Workflow**: Behavior, Pause or Pass.
- **Waveform**: the waveform color, **Global** or **Custom** ([Waveform color](#waveform-color) below).
- **Metadata**: **Embed Workflow** (On by default) saves this workflow inside each saved file (WAV, FLAC, MP3, Opus): drop the file on
  ComfyUI to open the workflow again (with a NexusTools Drag & Drop loader set for audio, hold Ctrl while dropping; Workflow > Open
  opens it too). A preview never holds it: its Save embeds the workflow as it is at that click. Off: no workflow in the file. A WAV file
  that cannot hold the workflow (over 4 GB, for example) is not saved: the run stops and asks you to turn Embed Workflow off.
- **Notifications**: Global (the NexusTools settings) or Custom, this node's own: **Beep** (with its sound) or **Beep Visual** (with its
  effect and color), one at a time, or neither.

**Save** applies them to this node. **Save as default** also makes them what every new Save Audio starts with -- its waveform color
included (Global, or the Custom color), without changing the shared Waveform Color -- except the prefix, which is not in the panel, and
the notifications, which a new node takes from Global. **Reset** shows your saved defaults (their color included) until you save.
**Factory reset** at once restores the shared Waveform Color to `#6FB3FF` (saved, for every node in Global) and puts this node back in
Global (saved: **×** does not undo it), then shows the other built-in settings (Pass, WAV, Source) until you save. The panel never
touches the regions.

![The Save Audio Settings panel: File name, Format, Workflow, Waveform and Notifications](asset/help/nodes/nexustools_save_audio_02_settings.webp)

### Waveform color

The Waveform row of the ⚙ panel shows **Global** or **Custom**, then the color swatch:

- **Global**: the node draws in the shared Waveform Color (*Settings > NexusTools > Load Audio > Waveform Color*). Its factory value is
  `#6FB3FF`, but you may have changed it there. A change of the shared color reaches every node in Global at once.
- **Custom**: the node has its own color. Click the swatch: the color picker opens at once, and choosing another color makes it this
  node's own -- there is nothing to switch on first. Opening and closing the picker without choosing another color changes nothing. A
  change of the shared color does not reach a Custom node.
- **Use global color** (shown in Custom only): removes this node's own color; the waveform takes the shared color again at once. The
  shared color itself is not changed.

The waveform shows the color while you choose it. It is kept only by **Save** (or **Save as default**); closing the panel with **×**
puts back the color the node had. The node's own color is saved with the workflow.
