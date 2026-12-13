# Voice Changer - NexusTools

Make one voice sound like another: **Original voice** is spoken again with the timbre of **New voice**, aiming to keep the same words, timing and pauses. Results depend on the recordings and may vary.

Use it to replace a speaker's voice, for example on a track from [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization). The conversion is made by the Fun-CosyVoice3-0.5B-2512 model, loaded by a [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). The model runs on your machine; nothing is downloaded. Each voice has its own section to prepare it before the conversion, and the **Master** section treats the converted voice before it leaves the node.

![Voice Changer: Pause | Pass, Auto / Manual, LEVEL MATCH and the Master, New voice and Original voice sections](asset/help/nodes/voice_changer_01_main.webp)

## Layout

From the top: the node's sockets, **Pause | Pass**, **Auto / Manual** with two status lines (the conversion's, then the outputs'), the
buttons row (**Collapse All**, **Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match), then three sections:
**Master · Converted voice**, **New voice** and **Original voice**.

Each section is built like a [Mixer](#doc/nodes/NexusTools_Mixer) strip: its title; its buttons (**Play**, **Loop**, **Clear**, **EQ**,
**FX**, **E**, **FULL | TRIM | MERGE**, and on the Master the [Stereo Position](#stereo-position) toggle after **MERGE**); its waveform with
its regions, its **Level** fader and meter (a voice section also has a **Pan** slider); a **Speed** and **Pitch** row; and its EQ and FX
areas when opened. The **▸** button of a section folds it down to its title row (display only).

| Sockets | What they are |
| --- | --- |
| `voice_changer_model` (input) | The model, from a [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). |
| `new_voice` (input) | The voice to speak with: its timbre is taken. |
| `original_voice` (input) | The voice that speaks: its words and timing are kept. |
| `master` (output) | The converted voice after the Master section, always stereo, at the Mixer Sample Rate. |
| `new_voice`, `original_voice` (outputs) | Each voice as its section plays it (Speed, Pitch, Level, regions, timeline, EQ, FX and Pan), as a Mixer's track outputs. |
| `preset` (input and output) | The Voice Changer preset: the whole node, Speed, Pitch, Auto / Manual and Stereo Position included; the input also takes a Mixer preset (see [Presets](#presets)). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (inputs and outputs) | The preset of one section, as on the Mixer (see [Presets](#doc/nodes/NexusTools_Mixer#presets)). |
| **FX** inputs, **VU** outputs | Each section's [FX Loader](#doc/nodes/NexusTools_FxLoader) (one Loader per section) and meter, as on the Mixer. The section's **FX** area shows one tab per effect, the selected one's settings with its **Profile**, **Save Profile** and **Load Profile**, and a **?** for its Help page (see [EQ and FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)). |

Each voice can last **30 seconds at most** (the model's limit): shorten a longer one with its regions or with a
[Load Audio](#doc/nodes/NexusTools_LoadAudio) region.

## Generate and Update output

Two status lines sit under **Auto / Manual**: the first says where the conversion stands, the second what **Update output** will do.

- **Generate** (Pause only) is a preview: it runs the workflow up to this node and shows the result in the Master section, so you can listen to it. It sends nothing to the nodes after the Voice Changer. In **Pass** there is no Generate: a Run converts and delivers.
- **Update output** (Pause or Pass, after a Run) sends the node's current settings to the nodes after the Voice Changer, in one click. It renders the Master again, refreshes it in the node, and when a change needs a new CosyVoice3 conversion it makes that conversion itself. Edit and update as often as you like without running the workflow again; Pause | Pass stays as you set it.

**Generate is not needed before Update output** for any change made in the node: Level, regions, timeline, EQ, FX, Volume Envelope, Speed or Pitch of any section, Auto / Manual, Stereo Position, or the model. This holds even when the change needs a new conversion. Generate then Update output renders twice; Update output alone renders once.

- **No new conversion**: a change in the Master section, to Stereo Position, or to Auto / Manual. The kept conversion is **reused**: only the Master is rendered again.
- **A new conversion**: a change to what a voice sends to the model (its regions, timeline, Level, EQ, FX, Speed or Pitch, in Auto as in Manual), or another model. Update output converts again by itself. A voice's Volume Envelope and Pan only change its own output: never a new conversion.
- When the node has changed since the last Generate, the Master keeps showing that conversion, marked **· last Generate**.

**When Generate or a Run is needed:**

- **A voice's source audio changed since the run**: another file, its regions on the Load Audio, a Speaker result, a diarization model switch... Update output works from the audio that run recorded, so it cannot bring the new audio: it is greyed out, and its tooltip and the second status line name what changed, for example *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (in Pass: *… Run the workflow again.*). In **Pause**, **Generate** brings in the new audio, then **Update output** sends it on. In **Pass**, run the workflow. Undoing the change makes Update output available again. The FX Loaders and the Voice Changer Model Loader never block it.
- **No run is kept**: the node never ran, the page was reloaded, or the run kept no result (the status line says why). Generate (Pause) or run the workflow.
- What follows the Voice Changer also needs data from before it (a Speaker result, a video) and that run kept none: the status line asks you to run the workflow first.
- NexusTools cannot check what it reuses (the check timed out or failed): nothing is sent and the message says so. Try again.

After a Speaker **Regenerate** in Pass, Update output works from the new Speaker result without another Run.

**Status messages**

| First line | Meaning |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | No conversion yet. |
| **Converting…** / **Generating…** | A run or a Generate is on its way. |
| **Converted** / **Converted (reused)** | The Master shown matches the settings; *(reused)*: rendered again from the kept conversion. |
| **Edited (no new conversion)** | Update output applies the change from the kept conversion. |
| **Edited (new conversion needed)** | Update output converts again and applies the change. |
| **Source changed: Generate** / **…: run the workflow** | A voice's source audio changed: see above. |
| **Out of date: Generate** / **…: run the workflow** | Update output cannot apply it (no kept run, or a Run is needed); *(no new conversion)*: the conversion would be reused. |

| Second line | Meaning |
| --- | --- |
| **Update output applies the changes** | One click sends the edits on. |
| **Update output converts and applies the changes** | One click converts again and sends the result on. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | The Master in the node is ready: one click sends it on. |
| **Update output unavailable — …** | It names what changed and what to do. |

See [Pause and Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass) for how Pause, Pass and the Mixer's waiting gates work.

## Auto and Manual

- **Auto** (the default) matches the converted voice's loudness to Original voice: one gain per speech region, within ±12 dB, with
  peaks kept at or below -1 dBFS. Every section's Level, Pan, EQ, FX, Volume Envelope, Speed and Pitch are applied as set, presets and FX
  Loaders included: Auto only locks their controls. Switch to Manual to edit them.
- **Manual** applies the same treatments, without the automatic matching, and lets you edit them.
- Switching between Auto and Manual never changes a setting and never needs a new conversion: only the Master is rendered again.

## Sections

- **New voice** and **Original voice** are treated before the conversion: regions and
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), Level, EQ, FX, Speed and Pitch. The model hears each
  voice as one channel (the average of its channels; when two channels are in opposite polarity, one is flipped first so that the voice
  does not cancel out). A voice section's **Pan** only acts on its own output, never on what the model hears.
- **Master · Converted voice** treats the conversion: first its [Stereo Position](#stereo-position), then its regions and timeline, EQ,
  FX and Level, then its Speed and Pitch.
- The silences of Original voice stay silent in the conversion.
- **Speed** (0.50× to 2.00×) changes the duration and keeps the pitch. **Pitch** (-12 to +12 semitones) keeps the duration; it also
  moves the formants (the resonances that give a voice its character), so the voice's character changes too. The Master's Pitch is the
  one that sets the converted voice's pitch. If a New voice Speed under 1.00× would make it longer than 30 s, the 30 s with the most
  speech are used, and the status line says which part.
- An effect's **Extend** switch lengthens New voice's and Original voice's own output and playback by the tail, as on the Mixer; the voice
  sent to the conversion keeps its length, so that the converted voice stays in step with Original voice. On the Master it works as on the
  Mixer.
- **Reset All** puts the three sections back to their factory settings, or to their connected preset's (with a Voice Changer preset,
  its Speed and Pitch too). Pause | Pass, Auto / Manual, Stereo Position and the connections stay.

## Volume Envelope

New voice, Original voice and Master each have their own **Volume Envelope**: the **E** button after **FX** opens it right under the
section's waveform. It is the [Mixer's](#doc/nodes/NexusTools_Mixer#volume-envelope) editor and works the same way: the curve and its points, Corner / Smooth and
Bézier handles, the presets, Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to Audio and Undo. The **E**
button shows a colored dot while the envelope changes the sound.

- **The output's volume only.** New voice's and Original voice's envelopes shape their own output and playback, never the voice sent
  to the conversion: editing them never converts again, and the converted voice keeps its timing. The Master's envelope shapes the
  converted voice: **Update output** renders the Master again with no new conversion.
- **Auto and Manual.** Like Level, EQ and FX, the envelopes apply in both modes. In **Auto** they are shown read-only: edit them in
  **Manual**.
- **Time.** New voice's and Original voice's envelopes follow their **source**: each point stays on the same audio whatever the
  regions, FULL / TRIM / MERGE and Speed. The Master's follows the **converted voice** its waveform shows, before its regions and
  FULL / TRIM / MERGE; the Master's Speed and Pitch come after it.
- **A new conversion** of another length never moves the Master's envelope: its points keep their seconds. Longer audio: the last
  level holds to the end; shorter audio: the points past its end are kept, not heard. **Fit End to Audio** (right click) moves the end
  when you choose to.
- **Pre-FX / Post-FX** (Post-FX by default) as on the Mixer, switchable while playing. Effects that add a continuous noise (Noise,
  Radio Tuning) follow the section's regions: a Pre-FX envelope at silence does not stop them, a Post-FX one does. Effect tails (echo,
  reverb, Roger Beep, Extend) ring on, at the curve's last level when Post-FX.
- **Presets and Copy / Paste** are shared with the Mixer: a preset saved on any Mixer strip or Voice Changer section is in every list,
  and a curve copied on one pastes on any other. Both bring the curve only, fitted to the section's length: the section's Pre / Post
  and Bypass stay.
- The envelopes are saved with the workflow, travel in the section and Voice Changer presets and are used by Continue.

## Stereo Position

Set it with the toggle in the Master's buttons row, right after **MERGE**, or in the node's **⚙** settings, **Master** section: both
show the same choice and follow each other at once. The toggle shows **two arrows** (lit) for Preserve Original and **a dot** (neutral)
for Center; one click switches, and its tooltip says which mode is on. The model always produces one channel; Stereo Position decides
how that converted voice is placed on the Master's two channels.

| Choice | What it does |
| --- | --- |
| **Preserve Original** (the default) | The converted voice is placed where Original voice is, left or right, and follows it when it moves. |
| **Center** | The converted voice on two identical channels (dual mono), as before this setting existed. |

- Only the **position** is kept: the converted voice is never made wider, and Original voice's **reverb, echoes and stereo effects are
  not reproduced**. Add them again with the Master's FX if you need them.
- A **mono** or **dual-mono** Original voice (two identical channels) stays centered: nothing is invented.
- The total loudness stays the same wherever the voice is placed. A voice far to one side is louder on that channel and quieter on the
  other, as the original was; a peak that would go above -1 dBFS is lowered on both channels.
- The Master's meter and a [VU Meter](#doc/nodes/NexusTools_VUMeter) on `master_vu` show **one level** while the Master is dual mono
  (the same signal on both channels), and **L** and **R** once it is stereo: a placed voice, or a stereo FX such as a reverb. The
  `master` output always has two channels.
- Changing Stereo Position never converts again: the Master is rendered again from the same conversion (**Update output** sends it on; no Generate needed).
- The Master's title shows the stereo symbol (two circles) when the Master is stereo (a placed conversion, or a stereo FX such as a
  reverb), the mono symbol (one circle) when it is dual mono; its tooltip also says where Stereo Position put the voice and why (Center, or a mono or dual-mono Original voice).
- A voice that jumps from one side to the other glides there in about 0.15 s; across a very short pause, the edges of the phrases may
  lean slightly toward the center.

## LEVEL MATCH

The panel between the buttons row and the Master compares the speech loudness (RMS: the average level) of **New voice**, **Original
voice** and the delivered **Master**. It shows **Master vs Original voice** in dB, with their two level curves over time. It is
measured at each run; Level changes you make afterwards are followed live, other changes mark it **(last Generate)**.

LEVEL MATCH measures **all channels** (their average power), so a voice reads the same level wherever Stereo Position places it.
**Auto** matches the Master to Original voice measured the same way, so a voice far to one side keeps its loudness.

## Presets

- **Voice Changer preset**: connect `preset` to a [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)'s `preset_in` to save the
  whole node as a `.json` file, or a Load & Save Preset's `preset_out` to this `preset` input to load one. A loaded preset sets the three
  sections, Speed and Pitch, Auto / Manual and Stereo Position **at once**, without a run and without converting (**Update output** applies it when you are ready, converting again if needed; Generate previews it). It sets them once: your changes stay, also after saving and reopening the workflow, until a different preset
  arrives. A section's own preset input comes first for that section.
- **A Mixer preset** on `preset` (a Mixer's `preset`, a general preset file) sets the three sections only: Speed, Pitch, Auto / Manual
  and Stereo Position stay as set here, and a message says so when it is connected and when a run sets the sections.
- **⚙ Settings → Presets → Complete Voice Changer** saves and loads the same Voice Changer preset as a file; an older complete preset
  file (a Mixer preset) still loads, without Speed, Pitch, Auto / Manual and Stereo Position.
- A preset never holds audio, the model, a conversion, Pause | Pass or the display settings.

## Settings

The **⚙** of the node opens **Voice Changer Settings**: **Workflow** (Pause or Pass), **Master** ([Stereo Position](#stereo-position)),
**Waveforms** (height and colors), **Buttons** (colors), **Section Visibility** (which sections start folded), **Presets** (Load JSON /
Save JSON) and **Notifications**. Nothing changes until **Save**; **Factory reset** shows the factory settings (Stereo Position:
Preserve Original). **Save as default** also makes its Stereo Position the one every new Voice Changer starts with; a saved workflow
always keeps its own.

![The Voice Changer Settings panel: Master, Waveforms, Buttons, Section visibility, Presets and Notifications](asset/help/nodes/voice_changer_02_settings.webp)
