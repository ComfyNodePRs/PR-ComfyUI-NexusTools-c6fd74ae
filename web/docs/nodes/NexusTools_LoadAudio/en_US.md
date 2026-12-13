# Load Audio - NexusTools

Load an audio file, or the AUDIO of another node, see its waveform and listen to it.

Use it to keep only the parts you need, for example one sentence of a recording: mark them as **regions**, choose how they are laid out (**FULL**, **TRIM** or **MERGE**), and send the result to the rest of your workflow. The sound itself is untouched: nothing is resampled, mixed or changed in level, and the output keeps the source's sample rate and all its channels.

![Load Audio in Standard mode: a file, its waveform with two regions, Play, FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## Source

The `audio` row is the source. It is one of:

- **A file** from ComfyUI's input folder, chosen in the list. Audio files and video files (their soundtrack) are listed. Add one with
  **choose file to upload**, or drop an audio file on the node. A file already in the input folder is reused; a different file with
  a taken name is stored as `name (1).ext`.
- **Any AUDIO** connected to the `audio` socket. The row then shows where it comes from, and the file you had chosen comes back when you
  disconnect it. Choosing, uploading or dropping a file while it is connected removes that connection first.

The waveform shows before any run when the source is a file, or a link from a file loader (such as the core Load Audio). Audio computed
by other nodes is only known once the workflow has run: the row shows **External Source** and the waveform appears after the run.

A new source starts without regions, since the regions you drew belonged to the previous audio (unless **Keep Regions** is on, see
below). Reloading the workflow, Undo or a tab switch is not a new source: the regions stay.

Load Audio runs again when its file changes on disk, even under the same name.

## Regions

A region is a part of the source to keep. **No region means the whole source.**

- **Draw** a region: drag on empty waveform space (a movement of 5 pixels or more is a drag, not a click). Add as many as you like.
- **Move** it: drag its body. **Resize** it: drag an edge. Regions never overlap and are never joined: a region you move or resize stops
  at its neighbours (two regions may touch). While playback is stopped, an edge dragged close to the playhead snaps to it.
- **Select** it: press on it (its two grips turn carmine red while it is selected). **Delete** or **Backspace** then removes it (the key
  does not reach the rest of the canvas).
- **Start** / **End** (under the buttons): the selected region's edges, shown as **0:03.719** (minutes:seconds). Type **1:05.250** or
  seconds (**65.25**), then **Enter** (leaving the field also applies it); **Escape** restores it. **↑** / **↓**, or the mouse wheel
  over the focused field, step the digit after the cursor (1 s before the decimal point, then 100, 10 or 1 ms). A value past a neighbour
  or the end stops there (amber border); a Start after its End, or an End before its Start, is refused (red border). Both fields are empty
  and greyed out while no region is selected.
- **Clear** (the eraser button) removes every region: the whole source again. A double click never removes a region.
- **Keep Regions** (next to Loop, saved with the workflow): off (the default), choosing another source clears the regions; on, they
  stay at the same times (cut at the end of a shorter source). A linked audio known only after a run counts as another source when its
  sound differs, never when a new run gives the same sound. The eraser (**Clear**) also switches Keep Regions off.
- Every change can be undone (Ctrl+Z) and redone, and is saved with the workflow.

Region edges are rounded to the nearest audio sample (a half sample rounds up). A region that runs past the end of the source (because a
connected audio, or the file on disk, became shorter) is cut at the end; a region entirely past the end holds nothing (see
[Errors](#doc/nodes/NexusTools_LoadAudio#errors)).

## FULL, TRIM and MERGE

The three buttons decide how the regions become the output. For example, regions at 8-12 s, 20-26 s and 40-43 s of a 60 s source:

| Mode | Output | Length |
| --- | --- | --- |
| **FULL** (default) | The source timeline as it is, silent outside the regions. | 60 s |
| **TRIM** | From the first region's start to the last region's end, moved to start at 0. The gaps between regions stay, silent. | 35 s |
| **MERGE** | The regions one after the other, in source order, with no gap. | 13 s |

Without a region, the three modes give the whole source unchanged. The same rule is used by the Mixer's tracks, and a Mixer fed by
Load Audio shows its selection before any run.

## Playback

- **Play** (▶) plays what the output will hold, from the playhead: in FULL the whole file, silent outside the regions; in TRIM from the first region's start to the last region's end, the gaps silent; in MERGE the regions only, the gaps skipped. Press it again to pause.
- A **click** in a region plays from that region (from the playhead when it is already inside it); while playing, a click in another
  region goes there and plays on, a click in the region playing pauses. A click outside the regions plays or pauses from the playhead.
  A click takes effect a fifth of a second later, so that a double click is not also read as a click.
- The playhead moves with its **triangle**: drag it and you hear the audio where it passes. You can also type its time in the
  **▼ 0:00.000** field at the end of the bottom line, or step it with **↑** / **↓** or the wheel, as in Start / End; **Escape** takes it back.
- **Loop** (the button next to Play) repeats playback instead of stopping. In FULL it repeats the selected region (a click selects
  another one), or the whole source when none is selected. In TRIM and MERGE it repeats the whole result -- from the first region's start
  to the last region's end, the gaps silent (TRIM), or the regions one after another, the gaps skipped (MERGE) -- and selecting a region
  does not change that. With Loop on, a **double click** on a region repeats that region alone, at once; a click on a region gives back
  the whole result. A double click never removes a region. Press Play to stop. Loop follows a region's edges while you drag them; it affects
  listening only: it is not saved and never changes the output.

Playback works once the waveform is shown (for an **External Source**: after a run). It is not saved in the workflow.

## Start and duration inputs

In Advanced, two optional inputs replace the regions with **one** region:

- `start_seconds` alone: the span of your regions (from the first start to the last end; the whole source without a region) moves to
  start there and keeps its length.
- `duration_seconds` alone: the span keeps its start and takes this length.
- Both: the region is exactly start → start + duration.

The region is cut at the end of the source (never padded), and the FULL / TRIM / MERGE mode applies to it. While they are connected the
waveform shows their region and cannot be edited.

[Start Seconds](#doc/nodes/NexusTools_StartSeconds) and [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) are made for them:
their value shows on the waveform before any run, and their own value cannot go past the source's length (a value they receive on
`value_in` is passed on as it is, then cut at the end of the source). Each one only feeds its own input: Start Seconds into
`duration_seconds` (or the other way round) is refused. A Primitive Float is also shown before the run; a value computed by any other
node (including a Seconds node in Input mode fed by one) is only known after a run.

When the source changes (another file, or a link to another known file), a connected Start Seconds is set to 0 and a Duration Seconds
to the new length -- unless that Seconds node also feeds another loader.

## Outputs

| Output | Type | Value |
| --- | --- | --- |
| `audio` | AUDIO | The selection, every channel. |
| `filename` | STRING | The file name without extension; empty for a connected AUDIO. |
| `filename_ext` | STRING | The file name with extension; empty for a connected AUDIO. |
| `seconds` | FLOAT | The length of `audio`. |
| `left` | AUDIO | Channel 1 of `audio`, as mono. |
| `right` | AUDIO | Channel 2 of `audio`, as mono (channel 1 again for a mono source). |
| `start_seconds` | FLOAT | Where `audio` starts in the source: 0 in FULL, the first region's start in TRIM and MERGE. |
| `end_seconds` | FLOAT | Where `audio` ends in the source: the source's end in FULL, the last region's end in TRIM and MERGE. |
| `source_seconds` | FLOAT | The length of the whole source. |
| `channels` | INT | The source's channel count. |
| `sample_rate` | INT | The source's sample rate. |

In MERGE the gaps are removed, so `seconds` is shorter than `end_seconds` - `start_seconds`.

### Standard and Advanced

**Standard** shows only the `audio` and `filename` outputs; **Advanced** shows every output and the two start / duration inputs. The
**STD | ADV** toggle (at the right of the buttons and Start / End; the current mode is lit) switches them; the outputs keep their numbers in both. A connected advanced socket is never hidden: the node stays in
Advanced, and **Disconnect Advanced** removes only those links (the `audio` and `filename` links stay).

![Load Audio in Advanced mode: the start_seconds / duration_seconds inputs and every output](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## Errors

- **the regions hold no sample**: every region is outside the source (for example when a connected audio, or the file on disk, became
  shorter: choosing another file clears the regions unless Keep Regions is on). Clear or redraw them.
- **the selection ... is empty or outside**: `start_seconds` is at or past the end of the source, or `duration_seconds` is 0.
- **the regions ... overlap**: only possible with regions written by hand in the workflow file.

## Settings

The ⚙ panel holds this node's own settings:

- **Waveform**: the waveform color, **Global** or **Custom** ([Waveform color](#waveform-color) below).
- **Outputs**: Standard or Advanced, and **Disconnect Advanced**.

**Save** applies them to this node. **Save as default** saves them on this node, then writes the global Load Audio settings: the
**Default Output Mode** every new Load Audio starts with and, when the node is Custom, its color as the shared Waveform Color (the node
itself stays Custom). A new Load Audio starts in Global. **Reset** shows the global settings (Global, the Default Output Mode) until you
save. **Factory reset** at once restores the shared Waveform Color to `#6FB3FF` (saved, for every node in Global) and puts this node back
in Global (saved: **×** does not undo it); the factory output mode, Standard, is shown until you save.

![The Load Audio Settings panel: Waveform color and Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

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

## Older workflows

A workflow saved with the former single Start / End selection loads with the same samples: no selection becomes no region in FULL, a
selection becomes one region in TRIM.

`regions` and `timeline_mode` are set on the node only and have no input socket. An older workflow's link on one of them is kept
and still replaces the value set on the node: a warning says so when the workflow loads. Remove that link to edit the node again.
