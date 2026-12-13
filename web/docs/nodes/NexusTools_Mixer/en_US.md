# Mixer - NexusTools

Mix up to ten audio tracks into one stereo result, like a small mixing desk inside ComfyUI.

Use it to set each track's Level and Pan, mute or solo tracks, keep only some parts with regions, shape the sound with a graphic EQ and an FX chain, and listen live before you run. Presets, meters and Pause are built in. The Mixer never normalizes or limits the audio, so the levels you set are the levels you get.

## Layout

Each strip's title gives its name, a symbol for its channels and its sample rate when they are known, for example **Track 1 · 48 kHz**
(the Master is always stereo, at the [Mixer Sample Rate](#sample-rate)). The row under each waveform shows the **Start** and **End** of
the selected region (type a value and press Enter to apply it), the audio (for example **Mono · 48 kHz · Src: 31.00 s**) and the length
its FULL / TRIM / MERGE gives (for example **TRIM: 12.00 s**). The counter in the buttons row is the playhead's position.

![The Mixer: the Pause | Pass row, the Master strip and two tracks with their waveforms, regions, faders and meters](asset/help/nodes/nexustools_mixer_01_main.webp)

From the top: the node's sockets, **Pause | Pass**, the row with [Collapse All](#collapse), [Reset All](#reset-all), the status line and **Continue**, the
**Master** strip (the bus, set apart from the tracks), then **Track 1** to **Track 10**.

Each strip has its title; its buttons **Play**, **Loop** (the repeat icon), **Loop to Master** (on a track: the repeat icon between two bars), **Clear** (the eraser icon), **EQ**, **FX** and
**FULL | TRIM | MERGE** (a track also has **M**, **S** and its on / off switch); its waveform, with a vertical **Level** fader and a
meter on its right (and a track's [Pan](#pan) under its Level); and, when opened, its EQ and FX areas under the waveform.

| Sockets | What they are |
| --- | --- |
| `track_1` ... `track_10` (inputs) | The audio of each track. |
| `master`, `track_1` ... `track_10` (outputs) | The stereo mix, and each track as the Mixer hears it (see [Tracks](#tracks)). |
| `preset` (input and output) | A complete Mixer preset (see [Presets](#presets)). |
| `master_preset`, `track_N_preset` (inputs and outputs) | The preset of one strip. |
| **FX** inputs: `track_1_fx` ... `track_10_fx`, `master_fx` | The [FX Loader](#doc/nodes/NexusTools_FxLoader) of each strip (see [EQ and FX](#eq-and-fx)). |
| **VU** outputs: `track_1_vu` ... `track_10_vu`, `master_vu` | Each strip's meter, for a [VU Meter](#doc/nodes/NexusTools_VUMeter) (see [VU outputs](#vu-outputs)). |

The audio sockets and the complete **preset** input and output are the node's own socket rows at its top. Each strip's **FX** input sits
at the left end of its buttons row and its **VU** output at the right end, labeled **FX** and **VU**. On the classic canvas, each
strip's own preset socket (**master_preset**, **track_N_preset**) sits on that strip's title row; with Nodes 2.0 the preset sockets stay
in the node's socket list: the audio sockets and the complete preset first, then the strip presets.

## Tracks

- **track_1** is there from the start. Connecting it shows **track_2**, connecting that shows **track_3**, and so on up to **track_10**.
  A linked track always stays shown, with every track before it, and removing a link never moves another track: track_3 stays
  Track 3. A shown track with no audio connected shows only its title and sockets. All ten tracks work the same way; with many tracks
  the node is simply taller.
- The **track_1** to **track_10** outputs give each track as the Mixer hears it: at its Level, silent outside its regions, on its own
  **FULL / TRIM / MERGE** timeline, through its EQ and FX (and its Pan for a stereo track), and all silent when the track is switched
  off. Each keeps its own channels (a mono track stays mono) and clips, at the [Mixer Sample Rate](#sample-rate). The output of a track
  with no audio connected is silence as long as the **master**, with the master's clips and channels: a node reading it still runs, and
  nothing of it reaches the master.
- **master** is always there and always **stereo**. Each enabled track goes into it as it comes out (Level, regions, its own
  FULL / TRIM / MERGE, EQ, FX, Pan): a **mono** track placed at its [Pan](#pan) (centered, it plays on both sides about 3 dB lower, so
  it sounds as loud as before), a **stereo** track as it is. The tracks are added together from the start (a shorter track is padded with
  silence), then the Master timeline (**FULL / TRIM / MERGE**), the Master EQ and FX and the **Master Level** are applied. The mix is
  **not normalized, not limited and not clipped**: loud tracks can go above full scale.
- Every track must be mono or stereo and have the same number of clips: otherwise the Mixer says which track differs. The tracks'
  sample rates may differ ([Sample rate](#sample-rate)).

## Sample rate

Every Mixer works at one sample rate: the **Mixer Sample Rate** in the NexusTools settings (**NexusTools > Audio**: 44.1 kHz,
**48 kHz** by default, or 96 kHz). A track at another rate is converted automatically as it enters the Mixer, before its Level, regions,
EQ and FX, so tracks at different rates mix together. The **track_N** and **master** outputs are at the Mixer Sample Rate. The nodes
before the Mixer, such as Load Audio, keep their audio at its own rate.

- Live, the browser converts the tracks; a run uses a high-quality converter. Both keep each track's timing and pitch; only the last
  bits of the samples can differ.
- Changing the setting stops the Mixer's playback; the next Play and the next run use the new rate. A Mixer waiting for Continue keeps
  its run's audio: after a change of rate, run the workflow again.
- 96 kHz uses more CPU and memory, live and in runs.
- It is your own setting, not the workflow's: it is never saved in a workflow or a preset. A workflow opened by someone whose setting is
  96 kHz runs at 96 kHz there.
- A track's title shows its source's own rate; the Master's shows the Mixer Sample Rate.

## Waveforms

A track's waveform shows before any run when its audio is really known:

- from a **Load Audio - NexusTools** reading a file, the waveform is what it gives: its regions with its FULL / TRIM / MERGE, or the one
  region its `start_seconds` / `duration_seconds` make when their values are known (a Start Seconds, a Duration Seconds or a constant
  Float);
- from another file loader, such as the core Load Audio, the whole file.

Changing that file, selection or value updates it. Audio computed by other nodes, or a timing value computed by another node, is only
known once the workflow has run: its waveform appears after the run. After a run, each track shows the audio it really received, as long
as its source is the one of that run (for a Load Audio: the same file, regions, mode and timing inputs; a change upstream of the node
computing a timing value is not seen before the next run). While the Mixer waits in Pause, it shows the paused run's audio. After a
page reload, the last run's waveforms come back as long as ComfyUI still has the run's temporary files.

**Last Run**: when you queue a Run that brings the Mixer new audio (the Mixer runs in it, or a node before it does, such as a Voice
Changer's Generate or a node pausing before the Mixer), each track showing a run's audio is dimmed and marked **Last Run** (the Master
too, while it mixes such a track) until the Mixer itself receives that Run's audio. It is the earlier run's audio, kept as a reference;
a track showing its known source is never marked. A Run that does not reach the Mixer (it pauses before it, or fails) leaves the mark.

The **Master** is a **live monitor** of the mix: it plays the tracks shown, mixed in the browser with the same rules as the run (each
track's Level, regions, FULL / TRIM / MERGE, EQ, FX and Pan, mono into stereo, padding, sum, then the Master's FULL / TRIM / MERGE, EQ,
FX and Level; never normalized or limited). Move a fader or change a region while the Master plays: you hear it at once and the playback
goes on at the same moment of the music. Nothing reloads and no run is needed. Its waveform is that mix before the Master's
FULL / TRIM / MERGE, drawn to scale (full height is full scale) at the Master Level; it is redrawn a moment after a change, without
interrupting the sound. It needs mono or stereo tracks: otherwise the Master says why and plays nothing, and the run refuses the mix.
The monitor is for listening and looking: the outputs always come from the run, and match it.

If a run fails in the Mixer, its status line (under Pause | Pass) says **Last run failed** with the reason; the strips keep what they
showed before.

The mouse on a waveform:

- A **click** stops a playing strip where it is. On a stopped strip, it plays to the end of the audio (with **Loop**, the whole
  waveform over and over): from the playhead when there is no region or when the playhead is already in a region; otherwise from the
  start of the region you clicked, or of the first one. The click acts a fifth of a second later, so that a double click does not play.
- The playhead moves only with its **triangle**: drag it and the line follows, and you hear the audio where it passes. Where you let go
  is the new playhead; a playing strip plays on from there.
- A movement of more than **5 pixels** is a drag, not a click: on empty space it draws a region, inside a region it moves it, on an edge
  it resizes it. Every strip, the **Master** included, can have as many regions as you like. A region you draw, move or resize stops at
  its neighbours: regions never overlap and are never joined (two regions may touch).
- A press on a region **selects** it (a little brighter); **Delete** or **Backspace** then removes it (only the waveform takes the key,
  never the node).
- A **double click** does nothing: it removes no region, moves nothing, and neither of its clicks plays or stops.
- The **Clear** button (the eraser) removes every region of its strip, and nothing else: the other strips' regions, the playhead, the
  playback, Loop, FULL / TRIM / MERGE, Level and the switch stay as they were.

The **Play** button is different from a click: it plays the strip's output in its own mode. In **FULL**, Play plays from the playhead to
the end, whatever the regions, and **Loop** loops the whole timeline. In **TRIM** or **MERGE**, Play plays from the **first region's
start to the last region's end**, wherever the playhead is: once, or over and over with **Loop**. A track plays **its output**: in FULL
and TRIM the gaps between its regions stay silent, in MERGE its regions follow one another with no gap (see
[Track timeline](#track-timeline-full-trim-merge)). Pressing Play again pauses. Only one strip plays at a time: Play on any strip, the
Master included, stops every other one (a looping one too, which does not start again).

**A track's regions are where it is active.** With **no region**, the whole track is active. With **one or more regions**, only the
parts inside them are heard: outside every region the track is silent (in its output, in the Master and when you play the track), and
the gaps between regions stay gaps. Inside them the track plays where it is: nothing is moved to the start, shortened or joined.
Removing every region gives the whole track back. Region edges snap to the nearest sample, as in Load Audio. The **Master**'s regions
act on the mix (see [Master timeline](#master-timeline-full-trim-merge)).

## Track timeline: FULL / TRIM / MERGE

Each track has its own **FULL | TRIM | MERGE** (FULL for a new track). It shapes that track's **output**: what **track_N** gives, what
the track plays and what it brings to the Master. Its waveform does not change: it stays the **source**, where you draw and edit the
regions. For example, with regions at 8-12 s, 20-26 s and 40-43 s:

- **FULL**: the regions stay where they are on the source timeline, silent outside them (the output has the source's length).
- **TRIM**: only the time before the first region and after the last one goes. The output is the source's 8 to 43 s, starting at 0:
  35 s long, with the silences from 12 to 20 s and from 26 to 40 s still there.
- **MERGE**: the regions one after the other, in their source order, with no gap: 4 + 6 + 3 = 13 s.

Without a region, TRIM and MERGE are the same as FULL. A track in TRIM or MERGE whose regions hold no sample at all stops the run with a
clear message.

TRIM and MERGE move that track against the others: in the example, MERGE puts the source's 8 s at 0 s. That is the edit: nothing
re-aligns the tracks. While a track plays, its playhead shows the **source** moment it plays: in MERGE it jumps from the end of one
region to the start of the next. A click in a region starts at that region (in MERGE, at its place in the merged output). Switching a
track's mode while the Master plays keeps that track at the same moment of its source (a moment that MERGE removes goes to the next
region; if none is left, the track is silent from there), and the Master goes on.

## Same source on several tracks

The very same audio output cannot feed two tracks: the new connection is refused, the first one stays, and the Mixer says which track
already has it. Only the very same output counts (a Reroute in between changes nothing): another output of the same node, or another
loader of the same file, is a different source and is accepted.

## Track switch

The small switch at the right end of each track's buttons is **green** when the track is on and **red** when it is off. A track switched
off is silent: it leaves the Master (you hear it at once, even while the Master plays), its **track_N** output is silence of the same
length, sample rate, channels and clips (and of its own FULL / TRIM / MERGE length), and playing the track on its own strip is silent
too. It does not count for the Master's FULL, TRIM or MERGE. Nothing is lost: its waveform, regions, Level and preset stay as they are,
and switching it on again gives it back. A Run with every connected track switched off stops with a clear message, and so does a Run
with no track connected.

## Mute and Solo

**M** (Mute) and **S** (Solo), in each track's buttons, decide only what the **Master** hears. A track's own **track_N** output and its
own strip's playback never change with them (the track switch does that).

- **Mute**: the track is left out of the Master.
- **Solo**: as soon as one **switched-on** track has Solo, the Master hears only the soloed tracks. Several soloed tracks are heard
  together.
- Mute wins: a soloed track that is also muted is silent, and the other tracks stay out. The Master is then silent; it does not fall
  back to them.
- Solo on a track that is switched off, or whose audio is not connected, filters nothing.

Both are heard at once, even while the Master plays, and the Master's waveform follows. They never change the Master's **FULL** length
(the longest switched-on track), so the playhead and the Master's regions stay where they are. In **TRIM** and **MERGE** without a Master
region, only the tracks the Master hears decide the kept parts. When the Master hears no track at all, it is silence over the FULL
length, in every mode.

## Master timeline: FULL / TRIM / MERGE

**FULL | TRIM | MERGE** in the Master's buttons chooses the Master's timeline (FULL for a new Mixer), independently of the tracks' own.
It works on the tracks **as they come out** of their own FULL / TRIM / MERGE: a track in MERGE counts from 0 to the end of its merged
output, never at its source times. The Master's waveform always shows that whole **mix**, from 0 to the end of the longest **enabled**
track output, whatever its mode.

The Master can have **regions** of its own, drawn on its waveform. They follow the same rules as a track's, on the mix:

- **FULL**: the whole mix, silent outside the Master's regions.
- **TRIM**: from the start of the Master's first region to the end of its last one, starting at 0; the gaps between them stay silent.
- **MERGE**: only the Master's regions, end to end (two regions that touch are one piece).

A Master region that goes past the end of the mix is cut there. In TRIM or MERGE, regions that hold nothing of the mix stop the run with
the reason (the Master shows it too).

**Without a Master region**, TRIM and MERGE keep what the tracks make **active**: a track is active inside its regions, or all along when
it has no region; switched-off tracks never count.

- **FULL**: the Master runs from 0 to the end of the longest **enabled** track output. Track regions only silence: they do not shorten it.
- **TRIM**: only the unused time at the start and at the end goes. The Master runs from the first to the last moment any track it hears
  (Mute / Solo) is active, and starts there at 0. Silence between active parts is **kept**.
- **MERGE**: only the active parts are kept, **end to end**: the silent gaps where no track it hears is active are **removed**. Parts of
  several tracks that overlap or touch count as one part (nothing is played twice).

An example, both tracks in FULL: Track 1 with regions 5-10 s and 20-25 s, Track 2 with regions 8-15 s and 30-35 s. Together they are
active from 5 to 15 s, 20 to 25 s and 30 to 35 s.

- FULL: the whole tracks, from 0.
- TRIM: 5 to 35 s, 30 s long; the silences from 15 to 20 s and 25 to 30 s are still there.
- MERGE: 5-15 s, then 20-25 s, then 30-35 s, one after the other: 20 s long. Master 0-10 s is the music's 5-15 s, Master 10-15 s is
  20-25 s, Master 15-20 s is 30-35 s.

The same tracks with Track 1 in **MERGE** (10 s: its 5-10 s then its 20-25 s) and Track 2 in **TRIM** (its 8 to 35 s: 27 s, active 0-7 s
and 22-27 s): Master FULL is 27 s (not 40); TRIM is 27 s too (something is active from 0 to 27 s); MERGE keeps 0-10 s and 22-27 s: 15 s.

The mode and the Master's regions change what you hear, the Master's length and the **master** output of the next run alike; the
**track_N** outputs follow their own track, never the Master's mode or regions. Each EQ, FX chain and Level is applied once. While the
Master plays, each track's playhead follows the source moment it plays, and jumps where the Master's MERGE or the track's own TRIM /
MERGE leaves something out.

The Master's waveform, regions and playhead are on the mix: switching the Master's mode moves none of them. A track change that moves the
mix (a region drawn, moved, resized or removed, a track switched on or off, another source, a track's own FULL / TRIM / MERGE) leaves the
Master's regions where they are on the mix: check them after such a change. A playing Master goes on at the same moment of the music (a
moment that is no longer kept goes to the start of the next kept part; past the last one, the playback stops at the end). When one
track's own timeline moved (its mode, a TRIM start, or a MERGE region that became longer or shorter), the Master follows **that track's**
audio. Loop stays as it is.

**Workflows and presets saved before Master regions** (schema 10 and older) may hold one Master region that only chose what Play played.
It stays exactly that, a **playback region**, drawn faint on the Master's waveform: Play and Loop play it, and the **master** output is
the same as before. Drawing a Master region replaces it with regions of the new kind; **Clear** removes it.

## Master Duration

The **Duration** menu, at the end of the Master's Speed and Pitch row, chooses what sets the length of the mix:

- **Auto (Longest)** (default): the longest enabled track, as described above.
- **Track 1** to **Track 10**: the mix is exactly as long as that track as it enters the mix: its Speed, its FULL / TRIM / MERGE and,
  when one of its effects has **Extend Duration** on, the tail its effects are given to ring out. Longer tracks are cut there, shorter
  ones are padded with silence.

Example: Track 1 a 10 s voice, Track 2 a 40 s sound effect, Track 3 a 25 s music, **Duration** set to **Track 1**: the mix is 10 s; the
effect and the music are heard only during those 10 s, and stop there.

Only tracks with audio connected that do not use Loop to Master can be chosen (only those are listed, under their own number). Mute, Solo and the track switch
never change it. If the chosen track loses its audio, the menu goes back to **Auto (Longest)**. The chosen track cannot switch Loop to
Master on (it says why); a preset that sets both switches the loop off.

The tracks themselves are never cut: their waveforms, regions, settings, own playback and **track_N** outputs stay complete. The Master's
waveform, playback, playhead and **master** output use the new length. The Master's regions keep their values: the part inside the mix
is used, and they come back whole when the mix gets longer again. In TRIM or MERGE, Master regions that lie entirely after the end hold
nothing and stop the run with the reason (in FULL the mix is silent there). The Master's own FULL / TRIM / MERGE, Volume Envelope, EQ, FX
(with their Extend Duration), Speed and Pitch come after it: the Master Speed and an Extend tail can still change the final length.

The choice is saved with the workflow and travels in Mixer and Master presets (a preset without it: **Auto (Longest)**); Reset All puts
it back to Auto.

## Level

The vertical fader on the right of each waveform sets the strip's **Level** in dB, from -60.0 to +12.0 dB in 0.1 dB steps (0.0 dB by
default). The field under it shows the value and accepts a typed one; a value outside the range is brought back into it. A double click
on the fader resets it to 0.0 dB.

Level is a plain volume change. -60 dB is very quiet, not silent; +12 dB is four times the amplitude and may go above full scale
(nothing limits it). A **track** Level changes that track's output and its part of the master; the **Master** Level changes only the
master output. You hear a Level change at once, without running the workflow, even while the Master plays. Level is saved with the
workflow and travels in presets; Continue uses the Levels and regions as they are when you press it.

## Pan

Each track has a **Pan** slider under its Level field: from -1.00 (left) through 0 (center, the mark) to +1.00 (right), in 0.01 steps.
Its value is in its tooltip; a double click puts it back to center. The Master has no Pan.

- A **stereo** track is panned in its own **track_N** output, then goes into the master as it is. Center changes nothing.
- A **mono** track keeps its one channel in **track_N**: its Pan only decides where it sits in the master (centered, it plays on both
  sides at equal loudness).

Pan is heard at once, even while the Master plays, and the run applies the same panning as the browser. It comes after the track's EQ
and FX. Pan is saved with the workflow and travels in track presets.

## Speed and Pitch

Every strip, the Master included, has a **Speed** and a **Pitch** row under its info row, with the same controls, ranges and processing
as the Voice Changer. Each is a slider with its field; a double click on the slider puts it back to its default. While a strip plays,
every change is heard at once, as you drag.

- **Speed**: 0.50× to 2.00× in 0.01 steps, **1.00×** by default. Faster or slower, with the pitch kept.
- **Pitch**: -12 to +12 semitones in 0.1 steps, **0** by default. Higher or lower, with the length kept. The formants (the resonances
  that give a voice its character) move with the pitch, so a voice's character changes too.

A value typed outside its range is refused (the field turns red): nothing is ever clamped.

**A track's** Speed and Pitch act on its **whole source, first**; then come its Level, regions, FULL / TRIM / MERGE, EQ, FX and Pan. Its
waveform shows that changed source (its length divided by Speed) with its regions where they fall on it; its **Start** / **End** fields,
info row and playhead are in that time. The regions are saved in the source's own seconds: setting Speed back to 1.00× gives exactly the
same boundaries. While you drag a track's Speed you hear it at once; its waveform, regions and position follow when you release the
slider.

**The Master's** Speed and Pitch act on the mix after its FULL / TRIM / MERGE and regions, before its EQ, FX and Level: the whole mix
faster or slower, higher or lower. Its waveform and regions stay those of the mix; their times are shown divided by its Speed, and its
regions are saved in the mix's own time (1.00× gives the same boundaries again). A track's own output never has the Master's Speed or Pitch. On
the Master, a track plays at its own Speed times the Master's: 0.25× to 4.00× in all, always allowed.

The live playback and the run use the same method, but not the same samples: they sound alike, not identical. Live, at a combined speed
above 1×, the very highest frequencies are lost (above 12 kHz at 2×, above 6 kHz at 4×, at 48 kHz); the run keeps them. Live, Speed and
Pitch add 40 to 200 ms between Play and the sound; the playhead follows what you hear. At 1.00× and 0 on every strip, the Mixer plays
exactly as without them, and workflows and presets saved before them play exactly as before. Speed and Pitch are saved with the
workflow, travel in presets and are used by Continue.

## Loop to Master

Each track has a **Loop to Master** button right of **Loop** (the repeat icon between two bars). The two are independent and can
be on together:

- **Loop** (the Playback Loop) only repeats what you listen to; the run is not changed.
- **Loop to Master** changes the track itself: its region is repeated until the end of the Master, in the playback and in the run (its
  track output too). Typical uses: ambience, a music bed, an engine or a machine, a crowd, any repetitive sound.

**The panel.** The button opens or closes the track's **Loop to Master** panel, under its Speed and Pitch, set apart by a line like the
Volume Envelope editor. Showing the panel and switching the loop on are separate: the panel's **Power** switches it on or off, its
**Reset** (eraser) puts Start Offset and Phase Offset back to 0 s and Crossfade to 10 ms (on / off, the region and the rest of the track
stay), its **Close** hides the panel and leaves the loop as it is. The very first time you open the panel of a track that can loop, the
loop switches on; after that, opening or closing never changes it. Panel closed, the button shows a colored dot while the loop is on.
Several panels can be open at once, beside the Volume Envelope editors.

Each setting has a slider and a field. Drag the slider (it is applied when you let go: one Undo step), or type a value: Enter applies it,
Escape restores the field, Up / Down move it one step (with Shift, ten).

**What it needs.** The track's audio, **TRIM** and **exactly one region**: that region is what repeats. FULL, MERGE, TRIM without a
region or with several regions are refused: *Loop to Master requires TRIM mode with exactly one region.* It also needs another enabled
track that does not loop to set the length: *Loop to Master requires at least one non-looping track to define the Master duration.* If
an active loop becomes impossible (another mode, a region added or removed, the last other track disabled or disconnected), it switches
off and says why. Your regions are never changed, and its values are kept for when you switch it on again. Switching it off is always
possible.

**The Master duration** it fills is the length of the longest enabled track that does not loop, as that track enters the mix: its Speed,
its FULL / TRIM / MERGE and, when one of its effects has **Extend Duration** on, the whole tail its effects are given to ring out. Mute
and Solo never change it, and a looping track never sets it. The playback, the Master's waveform and the run use the same duration. The
Master's own regions, FULL / TRIM / MERGE and Speed / Pitch come after it, as for any track.

When the Master's **Duration** menu names a track, that track's length is the Master duration instead (see Master Duration).

- **Start Offset** (seconds, 0 by default): where the repetitions begin on the Master's time; the track is silent before it. Its slider
  goes from 0 to the Master duration; a longer value is brought back to it.
- **Phase Offset** (seconds, 0 by default): where the first repetition starts in the region. At 1 s, it plays from 1 s into the region
  to its end, then from its start again. It adds no silence. It is measured on the region as it sounds at the track's Speed. Its slider
  covers one repetition; a longer value can be typed and is kept: it wraps around, and the note beside the field shows the position used.
- **Crossfade** (milliseconds, 10 by default, 0 to 100): the end of each repetition blends into the start of the next, so the joins do
  not click; 0 joins them end to end. The blend overlaps the two repetitions, so each one starts that much earlier. It is at most half
  the region (the note shows the value used when that limits it).

The last repetition is cut exactly at the end of the Master: a 3 s loop in a 14 s Master plays four whole repetitions and 2 s of the
fifth.

The track's **Speed and Pitch** apply to the region first; it repeats as it then sounds. Its **Volume Envelope** repeats with the region:
each repetition gets the part of the curve under it (Pre-FX or Post-FX alike), and at a join the two parts blend like the sound. Its
**EQ and FX** run once over the whole repeated track, never restarted at a join: echoes, reverbs, modulations and radio transmissions
carry on across the repetitions, and an added noise such as Static plays from the Start Offset to the end, silence inside the region
included. What the track's effects still ring at the end of the Master fades out in 10 ms; the Master's own effects keep their Extend
Duration.

The track's waveform stays its original audio with its region; while it plays, its playhead goes round inside the region. The Master's
waveform shows the repeated track. Play, Stop, a click or the triangle anywhere on the Master, and the Playback Loop work as on any
track. Loop to Master and its values are saved with the workflow and travel in track presets (a preset without them leaves the loop off);
Reset All and a track's reset switch it off.

## Volume Envelope

Every strip, the Master included, has an **E** button after **FX**. It opens the strip's **Volume Envelope** right under its waveform:
the strip's volume over time, on the waveform's own time axis. Closing the editor keeps the envelope working. Open or closed, the **E**
button shows a colored dot whenever the envelope changes the sound (on and not flat).

The scale is a fader's: **+12 dB** at the top, **0 dB** on the brighter line (the default: a flat line that changes nothing), room around
the usual gains, and true digital silence (**-∞**) at the bottom.

- **Click the curve**: a point there; the curve keeps its shape.
- **Drag a point**: its time and gain. The first and last points stay at the start and the end (only their gain moves) and cannot be
  removed; points never pass each other.
- **Double click a point**: Corner (straight lines) or Smooth (a curve with two Bézier handles, shown on the selected point).
- **Drag a handle**: the curve's shape. A handle stays inside its segment and inside the scale: the curve never goes back in time nor
  above +12 dB.
- **Right click a point**: removed. **Right click elsewhere**: Copy Envelope, Paste Envelope, Mirror Horizontal (the curve reversed in
  time) and, when the audio's length differs from the envelope's, Fit End to Audio.
- Hovering or dragging a point shows its time and gain; a click elsewhere deselects; Delete removes the selected point. Keys pressed
  there never reach ComfyUI (Ctrl / Cmd shortcuts such as Undo still do). There is no mouse-wheel gain.

A drag is drawn at once and stored when you release it: one Undo step per edit.

The toolbar under the curve:

- **Preset**: the default presets (Flat, Fade In, Fade Out, Fade In / Out, Duck, Swell, Linear Fade In, Linear Fade Out, Pulse) and
  yours. A preset is drawn over the strip's whole length, in proportion, and becomes a curve you edit freely. The list shows
  **Custom** for a curve that matches no preset and **\<preset\> · Modified** once you edit one.
- **Pre-FX / Post-FX**: the pictogram shows the order (curve → FX, or FX → curve); it can be switched while playing. Pre-FX before the strip's EQ and FX; **Post-FX** (the default) after its FX, so it also shapes their tails, in
  time with what they give out (their latency followed).
- **Power**: on, or Bypass (the curve is kept, not applied).
- **Reset** (eraser): a flat 0 dB curve. No preset is deleted.
- **Save** (disk): the curve as a new preset of yours, or Update the preset of yours it came from. A name already used is refused:
  nothing is ever replaced without Update.
- **Delete** (trash): the preset of yours shown, after a confirmation. The default presets cannot be deleted.

Your presets are saved in ComfyUI's user data (`nexustools/envelope_presets`), apart from the EQ and FX presets. They hold the curve
only, its times as shares of the length (never Bypass or Pre / Post), so they fit any strip of any length. Copy / Paste works the same
way between any tracks and the Master.

**Time.** A track's envelope follows its **source**: each point stays on the same audio whatever its regions, its FULL / TRIM / MERGE
(each piece kept keeps its own part of the curve) and its Speed (at 2.00×, a point at 6 s of the source is heard at 3 s); Pitch does
not move it. The Master's envelope follows the **mix** its waveform shows, before its regions and FULL / TRIM / MERGE, and its Speed
like a track's.

**Another audio** never moves an edited envelope: its points keep their seconds. Longer audio: the curve holds its last level to the end
(dashed). Shorter audio: the points past its end are kept but not heard (the graph says so). **Fit End to Audio** (right click) moves
the end to the audio's length when you choose to.

The envelope is a gain of its own: Level, Pan, Mute and Solo work as before (a muted track stays silent), every channel gets the same
gain and the stereo balance is kept. A flat or bypassed envelope leaves the sound exactly as it was. The Master's waveform includes the
tracks' envelopes; the live playback and the run apply the same curve. The envelope is saved with the workflow, travels in track,
Master and Mixer presets and is used by Continue.

## Meters

Beside each fader, a thin meter moves while that strip is heard in the node's playback: the bar is the **RMS** (the average level), the
line the **Peak** (the highest sample), from -60 dBFS (the bottom, also shown for silence) to 0 dBFS (full scale, the top; the line
turns red at 0 dBFS and above). Its tooltip gives both in dBFS. Peak is the largest sample of either channel; RMS is over every sample
of both channels (a mono track counts the same on both sides). A **track** meter shows the track itself (its Level, regions,
FULL / TRIM / MERGE, EQ, FX, a stereo track's Pan, its switch) and keeps moving when Mute or another track's Solo leaves it out of the
master. The **Master** meter shows exactly what the master plays, at the Master Level. The meters only listen: they change nothing you
hear, run nothing, save nothing, and go back to rest when the playback stops.

### VU outputs

Each strip's **VU** output (`track_1_vu` ... `track_10_vu`, `master_vu`) feeds a [VU Meter](#doc/nodes/NexusTools_VUMeter): an analog
needle display of that strip's meter. It carries no audio: the VU Meter moves while the Mixer plays that strip, and a run does not
execute it.

## EQ and FX

![A track's open EQ: Enabled, Reset, Preamp and the ten bands from 31 Hz to 16 kHz](asset/help/nodes/nexustools_fx_eq_01_main.webp)

**EQ** and **FX** open an area under that strip's waveform (each strip on its own; both can be open at once). Whether they are open is
saved with the workflow, never in a preset; opening the EQ does not turn it on.

The EQ is a graphic equalizer: **Enabled** (off by default), **Reset** (every slider back to 0.0 dB, Enabled unchanged), a **Preamp**
and ten bands, 31 Hz to 16 kHz, one octave apart, each -12 to +12 dB (double click a slider: 0.0 dB; its value is in its tooltip). A
track's EQ is in its `track_N` output and in its share of the master; the Master EQ is in the master only, after the master timeline and
before the Master Level. Off, or with every slider at 0.0 dB, nothing is processed. The EQ is part of the strip's settings and of its
presets.

**FX** shows the effects of the [FX Loader](#doc/nodes/NexusTools_FxLoader) connected to the strip's **FX** input, and the selected
effect's settings (for example [De-Plosive](#doc/guides/de_plosive)). Without a Loader it says **No FX Loader connected**; with an
empty Loader, **No FX**. The Loader holds the chain (which effects, their order, ON / OFF), and the settings you edit here are stored in
it. While the Mixer waits in Pause, the FX you edit here are the ones Continue runs. A track's FX run after its EQ and before its Pan;
the Master's after the Master EQ and before the Master Level. One FX Loader controls one strip.

- **One tab per effect**, in processing order: the effect's name, or its icon when the names do not fit in the row. A bypassed
  effect's tab is dimmed. Click a tab to show its settings.
- A single effect's tab has a blue left edge. The modules of a factory preset are framed together in orange; the frame turns red once
  the preset has been changed (see the FX Loader's [colored marks](#doc/nodes/NexusTools_FxLoader#colored-marks)).
- **Drag a tab, or a preset's frame, to reorder the chain**, as on the FX Loader: a frame moves the whole preset, a module's tab moves
  only inside its frame.
- At the right of the tab row: the name of the chain preset the Loader's chain came from (green, or red with **· Modified**); a
  **PRESET** badge when the FX shown are a connected preset's, read-only (as its last run played them, until the next run writes them
  into the strip's FX Loader); and a **?** that opens the selected effect's Help page.
- Under the tabs: the selected effect's controls, with its **Profile**, **Save Profile** and **Load Profile** (see
  [FX presets](#fx-presets)). Every change is heard live while you make it.

### FX controls

- **Sliders**: drag a slider to change a setting. You hear the change at once, while you drag; it is stored when you release the slider
  (one Undo step).
- **Value fields**: the box beside each slider shows the exact value. Click it, type a new value, with or without its unit (`-12`,
  `-12 dB`, `1.2k`, `1.2 kHz`, `50%`, `Off`), and press **Enter**. **Escape**, or clicking elsewhere, cancels. A value the setting cannot
  take (outside its range, or not a number) is refused: the box turns red and nothing changes. The **▲** and **▼** buttons, or the
  **Up** and **Down** keys in the box, go to the slider's next or previous step. The mouse wheel never changes a value: it keeps moving
  the ComfyUI canvas.
- **Greyed-out controls**: a setting that does nothing with the current settings (for example **Res. Gain** while **Res. Freq** is Off,
  or the controls the chosen **Type** does not use) is greyed out and locked, in its usual place. Its value is kept, and it works again
  as soon as the setting it depends on is turned back on.
- **Simple / Advanced**: Device, Radio Events, Space, Reverse Reverb and Perspective have many settings. **Simple** shows the essential
  ones, **Advanced** shows them all. This only changes what the area shows: a hidden setting keeps its value and still applies. A dot
  on **Advanced** means a hidden setting is not at the effect's Default (its tooltip names it). The choice is remembered for each
  effect, in this browser.
- **Height**: the area is as tall as the tallest effect of the chain needs in its current mode, so it does not change when you switch
  tabs or move a value. It changes when you add or remove an effect, switch Simple / Advanced, or resize the node.
- **After the audio ends**, the effects ring on as in a run: echo repeats, reverb, a filter's ring, a modulation's delayed copy, Radio
  Events' end sounds. With **Extend** On, the playback goes on until they finish; with Extend Off, it stops at the end of the timeline.

### FX presets

Each effect with a Profile (every effect except Gain) has **Save Profile** and **Load Profile** beside its settings. They work on the
selected tab's effect only, and on its own settings only.

- **Profile** lists the effect's factory profiles, then the profiles you saved. Choosing one puts its settings on the effect. Once you
  move a control, it shows **"\<name\> · Modified"** (the profile the settings came from), or **Custom**.
- **Save Profile → Save to `<effect>` profile list…** (for example *Save to De-Plosive profile list…*) keeps the current settings under a
  name. The name then appears in that effect's **Profile** list, after the factory profiles, in every workflow and after a restart. A
  name already in use is refused: choose another one.
- **Save Profile → Save as file…** downloads them as a portable JSON file, `FX_<name>_<NNN>.json` (NNN: one more than the last number
  exported).
- **Load Profile** reads such a file and puts its settings on the selected effect. A file made for another effect is refused. A loaded
  file is not added to the list: use **Save to … profile list** for that.

A profile only holds that effect's settings. Saving never changes the sound; choosing a Profile or loading a file is an edit of the
selected effect in the strip's FX Loader, like any other. To keep the whole chain (its effects, presets, order and settings), use the FX
Loader's **Save Chain** ([Save Chain and My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Presets

A preset holds settings only, never audio: each track's regions, switch, Mute, Solo, Pan and own FULL / TRIM / MERGE; the Master's
regions and FULL / TRIM / MERGE; each strip's Loop, Level, Speed, Pitch, EQ and FX chain. The current preset format is
`schema_version` 11. There are three kinds, so a socket only takes the right one:

- **preset** (input and output): the complete Mixer, the master and the ten tracks. The input also takes a Voice Changer preset: its
  New voice sets Track 1, its Original voice Track 2 and its Master the master. Its Speed, Pitch, Auto / Manual and Stereo Position are
  not applied, and a message says so.
- **track_1_preset** to **track_10_preset**: one track. A track preset fits any track.
- **master_preset**: the master.

A connected preset **initializes** a strip; it never locks it. A **track_N_preset** or **master_preset** sets its own strip; a complete
**preset** sets every strip that has no preset of its own.

- A preset known before any run, from a **Load & Save Preset - NexusTools** whose JSON is valid, sets the strip at once.
- Any other preset is only known when a run receives it. Until then the strip is read-only and shows what the last run used (an edit
  would be replaced). The run sets the strip, says so, and the strip is editable from then on.

Then edit the strip freely: EQ, regions, FULL / TRIM / MERGE, Level, Pan, Speed, Pitch, Mute / Solo, Loop, and its FX in the FX Loader.
Running again with the **same** preset keeps your changes, and they are what the run uses. A preset whose content **really changes**
sets the strip again. Disconnecting the preset keeps the strip as it is; linking a strip to another preset not known yet makes it
read-only until the next run. The preset outputs give the settings the run used. While the Mixer waits in Pause, the presets of that run
stay as they were: your edits in Pause are what Continue uses.

A preset of another kind, of an unknown version or with an unknown field is refused with its reason, and so are overlapping track
regions (regions saved out of time order are put in order). Older presets (schemas 1 to 10) are still read, with what they meant:

- presets of the first version (without Level) get 0.0 dB;
- presets saved before the track switch and FULL / TRIM get every track on and in FULL;
- presets with one region per track get a list holding that region;
- presets saved before the tracks had their own mode get every track in FULL;
- presets and workflows saved when the Mixer had four tracks keep those four exactly; tracks 5 to 10 start as new tracks;
- presets saved before Mute and Solo have both off; before Pan, tracks are centered; before the track EQ, it is off; before FX, there
  are none;
- the Master's former three-band EQ becomes the closest graphic EQ;
- a Master region of schema 10 or older is its playback region (see [Master timeline](#master-timeline-full-trim-merge)).

A preset's **FX chain** is written into the strip's FX Loader when the preset initializes the strip, replacing the Loader's chain (a
preset without FX empties it); the Loader's chain is what runs from then on. With no FX Loader connected to the strip, its FX cannot
play and the strip says so. A chain with an effect this version of NexusTools lacks, or with settings it cannot use, is not applied (the
Loader stays as it is) and the strip says why; the preset still keeps that chain when it is saved again.

### JSON files

In the ⚙ panel, **Presets** has **Load JSON** and **Save JSON** for the complete Mixer, the master and each track:

- **Save JSON** downloads the settings the node shows as a readable JSON file (your browser decides where it goes).
- **Load JSON** reads a file you pick, checks it and applies it at once (one Undo step). An invalid file changes nothing and says why.

## Collapse

The small **▾** button at the right end of each strip's buttons row (right of a track's switch) collapses the strip to its title and
buttons rows; **▸** expands it again as it was (waveform, regions, playhead, open areas). Collapsing is display only: a collapsed track is
still heard in the Master and still output by a Run, a playback goes on, and none of its settings change. While a strip is collapsed, its
buttons row shows only its switch and the Collapse button.

**Collapse All**, left of Reset All, collapses the Master and every track with audio; once they are all collapsed it reads **Expand All**
and expands every strip. A track without audio shows only its title and buttons rows anyway and has no Collapse button; a track whose audio
is disconnected comes back expanded. The collapsed strips are saved with the workflow, for this node only; Reset All does not change them.

## Reset All

**Reset All**, left of the status line, puts every track and the Master back to their factory settings (regions, Loop, Level, Pan,
Speed, Pitch, the switch, Mute, Solo, FULL / TRIM / MERGE, EQ and Volume Envelope) in one change (one Undo step), after a confirmation.

- A strip whose connected preset is known here (a **Load & Save Preset - NexusTools**) gets that preset's settings again, and its FX go
  back into its FX Loader.
- A strip whose connected preset is only known by a run gets factory settings and stays read-only until that run sets it; its FX Loader
  stays as it is.
- Without a preset, the strip gets factory settings and its FX Loader keeps its effects, their order and ON / OFF; each effect's
  settings go back to factory (an effect this version of NexusTools does not know keeps its own).

Pause | Pass, the colors and the waveform height, the connections and the preset nodes stay as they are. While the Mixer waits in Pause,
Continue then passes on the paused run's audio with the reset settings. After a Pass run, Reset All keeps Pass and does not offer
Continue by itself. Reset All waits while a Continue is on its way.

## Pause and Pass

**Pause | Pass** works as on Preview Audio (its colors are the NexusTools Pause and Pass colors, **NexusTools > Appearance**):

- **Pass**: the audio goes straight on.
- **Pause**: a run stops after the Mixer; the nodes after it wait and **Continue** appears. Edit the strips and presets, then press
  **Continue**: the Mixer passes on the audio it received in that run, with its settings as they are at that moment (regions, Levels,
  Pan, Speed, Pitch, EQ, the FX of its FX Loaders, switches, Mute, Solo, the tracks' and the Master's FULL / TRIM / MERGE). Nothing
  before the Mixer runs again. Continue then goes away until you make a change that changes the sound: edit and press it again, as often
  as you like, each time from that run's audio. Loop, the playhead, a selection or the view never bring it back. A pause made by an older
  NexusTools asks for a new run. Pause notifies you once, as its Notifications setting says.

After a **Pass** run, the Mixer keeps that run's audio too when it fits (up to 1 GB, with room left in ComfyUI's temp folder). The first
change that changes the sound then switches the Mixer to **Pause** and shows **Continue**: the next ordinary Run pauses here, so choose
Pass to run straight on again. When a run's audio could not be kept, the first change says why and the Mixer stays in Pass.

A track whose Load Audio or file loader you change after the run (its regions, its mode, its file) is shown as it is now, and Continue
runs that loader again for it; the other tracks still come from the run's audio.

A track you connect, reconnect or empty after the run follows the same rule: a Load Audio, Load Video or file loader is run again for
it, a Voice Changer or Speaker Diarization that delivered its audio (Continue or Update output; a Voice Changer also from a Pass run, not edited since) gives that audio without running
again, and an emptied track is left out. Any other new source is only known after a run: Continue is then not offered, and the
message names the track, its source node and what to do.

Continue is not offered, and says why, when what the run's audio came from has changed: a track's source computed by another node, a
preset upstream, the Mixer Sample Rate, or a setting upstream of the Mixer, checked when you press it (a seed that ComfyUI changes after
each run does not count). Run the workflow again then. Each Continue runs what follows the Mixer again: a Save node there saves a new
file each time, never over an earlier one. The kept audio stays in ComfyUI's temp folder until a newer run of the same Mixer replaces it
or ComfyUI restarts; after a page reload, run the workflow again to continue.

Choosing Pass while the node waits only changes what the next run does. Pause | Pass changes only when you choose it, or after a Pass run
whose audio was kept, at the first change that changes the sound (above). A Mixer waiting for Continue keeps it in its own workflow tab:
switching tabs or opening another workflow never shows it on another Mixer, and it is there again when you come back. Pause works in the
main workflow only: a Mixer in Pause inside a subgraph is refused when the workflow is queued.

If NexusTools cannot check what Continue reuses, a kept result or a source file (the check timed out or failed), nothing is queued and the message says so: try again. Only a file that is really missing or has changed is reported as missing or changed.

## Settings

The ⚙ panel: **Workflow** (Behavior, Pause or Pass), **Waveforms** (the waveform height of every strip, 100 px for a new Mixer, and a
color for each strip), **Presets** (the JSON files above) and **Notifications** (Global, or this node's own). **Save as default** makes
the Behavior, the waveform height and the colors those of every new Mixer. EQ, FX and Level are on the strips, not in this panel.

![The Mixer Settings panel: Workflow, Waveforms, Presets and Notifications](asset/help/nodes/nexustools_mixer_02_settings.webp)

## Older workflows

`gate`, `state` and `sample_rate` are set by the node only (the Pause | Pass row, the strips, the Mixer Sample Rate setting) and have no
input socket. An older workflow's link on one of them is kept and still replaces what the node shows and sets (a linked `sample_rate`
overrides the Mixer Sample Rate setting), and a warning says so when the workflow loads. Such a link cannot be replaced by another one;
remove it to give the node its own values back.
