# Preview Audio - NexusTools

Listen to audio at any point in your workflow and see its waveform and duration, without saving a file.

Use it to check a sound before going further, to keep only some parts of it with regions, or to pause the workflow until you are happy with it. The audio is passed on to the next node, whole or cut to its regions. The player plays a copy written to ComfyUI's temp folder, which ComfyUI empties each time it starts.

![Preview Audio in Pass: the waveform with a region, Play, Loop, Keep Regions and FULL | TRIM | MERGE](asset/help/nodes/nexustools_preview-audio_01_main.webp)

## Player

- **Play / Pause** plays from the playhead; the playhead follows the playback.
- A **click** in a region plays from that region (from the playhead when it is already inside it); while playing, a click in another
  region goes there and plays on, a click in the region playing pauses. A click outside the regions plays or pauses from the playhead.
  A click takes effect a fifth of a second later, so that a double click is not also read as a click.
- The playhead moves with its **triangle**: drag it and you hear the audio where it passes. You can also type its time in the
  **▶ 0:00.000** field on the bottom line, or step it with **↑** / **↓** or the wheel, as in Start / End; **Escape** takes it back.
- Before any run, when its input comes from a Load Audio showing a file, the player already shows that file.
- After a page reload the last preview comes back, as long as its temp file still exists (until ComfyUI restarts).
- A batch of several clips shows its first clip; audio with more than two channels plays its first two. The output keeps every clip
  and every channel.
- The waveform is drawn like Load Audio's and Save Audio's, in the shared waveform color or this node's own ([Waveform color](#waveform-color)).

## Regions

The regions work as on Load Audio, on the audio the node received:

- **Drag** on the waveform to draw a region; draw several. Drag a region to move it, drag its edges to resize it. Regions never
  overlap. While playback is stopped, an edge dragged close to the playhead snaps to it.
- A press selects a region (its two grips turn carmine red while it is selected); **Delete** or **Backspace** removes the selected region.
- **Start** / **End** (under the buttons): the selected region's edges, shown as **0:03.719** (minutes:seconds). Type **1:05.250** or
  seconds (**65.25**), then **Enter** (leaving the field also applies it); **Escape** restores it. **↑** / **↓**, or the mouse wheel
  over the focused field, step the digit after the cursor (1 s before the decimal point, then 100, 10 or 1 ms). A value past a neighbour
  or the end stops there (amber border); a Start after its End, or an End before its Start, is refused (red border). Both fields are empty
  and greyed out while no region is selected.
- **Reset** (the eraser) removes every region, including those past the end of this audio, in one change. The mode
  and Pause | Pass stay.
- Every change can be undone (Ctrl+Z) and redone, and is saved with the workflow.

**FULL | TRIM | MERGE** decides what goes out at the next run or Continue:

- **FULL**: the whole length, silent outside the regions.
- **TRIM**: from the first region's start to the last region's end; the gaps between regions are silent.
- **MERGE**: the regions end to end, without the gaps.

Without a region the audio goes out unchanged, whatever the mode. The line under the buttons shows the regions and how long the
output will be.

The bottom line gives the audio's channels, sample rate and length, such as **Stereo · 48 kHz · 0:25.000** (channels and rate only
after a run), then the playhead time.

**Keep Regions** (next to Loop, saved with the workflow) decides what happens when a different audio arrives. Off (the default), the
regions and the selection are cleared. On, they stay at the same times: a region that runs past the new end is cut there, and one
entirely past it is left out. The line under the buttons says so; if no region falls inside the audio, the run stops with a message:
**Reset** them or draw new ones. The same audio again (a new run that gives the same sound) changes nothing. The run that brought the
new audio still used the regions it had. The eraser (**Reset**) also switches Keep Regions off.

## Playback and Loop

- **Play** plays what the output will hold: in FULL the whole audio, silent outside the regions; in TRIM from the first region's start to the last region's end, the gaps silent; in MERGE the regions only, the gaps skipped. Without a region, it plays the whole audio. Playback stops at the end of what it plays.
- **Loop** (the button next to Play) repeats playback instead of stopping. In FULL it repeats the selected region (a click selects
  another one), or the whole source when none is selected. In TRIM and MERGE it repeats the whole result -- from the first region's start
  to the last region's end, the gaps silent (TRIM), or the regions one after another, the gaps skipped (MERGE) -- and selecting a region
  does not change that. With Loop on, a **double click** on a region repeats that region alone, at once; a click on a region gives back
  the whole result. A double click never removes a region. Press Play to stop. Loop follows a region's edges while you drag them; it affects
  listening only: it is not saved and never changes the output.

## Pause and Pass

**Pause | Pass**, as on Speaker Diarization and Save Video:

- **Pass**: the audio goes straight on, through its regions.
- **Pause**: a run stops after Preview Audio. The audio is in the player and **Continue** (the blue ▶ at the end of the row of buttons) appears; the nodes after it wait.
  While it waits you can change the regions and the mode. **Continue** passes on the received audio through the regions and mode set
  at that moment, and runs what follows: nothing before Preview Audio runs again. Each Continue starts from the received audio.
  Pause notifies once, as its Notifications setting says; Pass and Continue never do.

Choosing Pass while the node waits only changes what the next run does. Pause works in the main workflow only: a Preview Audio in
Pause inside a subgraph is refused when the workflow is queued.

## Settings

The ⚙ panel: **Workflow** (Behavior, Pause or Pass), **Waveform** (the waveform color, **Global** or **Custom**: see below) and
**Notifications** (Global, or this node's own).

**Save** applies them to this node. **Save as default** also makes the Behavior the one every new Preview Audio starts with; the
waveform color and the notifications are not part of the defaults (a new Preview Audio starts in Global). **Reset** shows the saved
default Behavior, Global and the global notifications; **Factory reset** shows Pass, Global and the global notifications. Nothing is
kept until you press Save, and neither button changes the shared Waveform Color. The panel's Reset does not touch the regions (the
eraser does that).

![The Preview Audio Settings panel: Workflow, Waveform (Custom) and Notifications](asset/help/nodes/nexustools_preview-audio_02_settings.webp)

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
