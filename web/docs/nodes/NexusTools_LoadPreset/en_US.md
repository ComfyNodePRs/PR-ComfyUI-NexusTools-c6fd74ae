# Load & Save Preset - NexusTools

Load a preset from JSON text and give it to a Mixer or a Voice Changer, or save the current settings of a Mixer or Voice Changer as a
preset file.

Use it to reuse the same mix or voice settings in another workflow, or to share them. A preset is one of four kinds:

- a **Track** preset: one Mixer track, or one Voice Changer section;
- a **Master** preset: the master of a Mixer or Voice Changer;
- a **general** preset: a whole Mixer, every track and the master;
- a **Voice Changer** preset: a whole Voice Changer, Speed and Pitch included.

The node has two modes, chosen by what is connected:

| Mode | When | What it does |
| --- | --- | --- |
| **Load** | nothing on `master_preset_in` / `track_preset_in` / `preset_in` | Reads a preset from JSON (typed, pasted, a file or a connected `preset_json`), checks it and gives it to a Mixer or Voice Changer. |
| **Save** | a Mixer or Voice Changer on `master_preset_in`, `track_preset_in` or `preset_in` | Shows those settings as JSON, live, and writes them to a file when you click **Save**. |

The **Load** button becomes **Save** in Save mode, and back. Workflows saved with the earlier **Load Preset** node open unchanged: it
is the same node; its old default title takes the new name, and a title of your own is kept.

![Load & Save Preset with a Mixer Track preset in its editor, its buttons and the Valid Mixer Track preset status](asset/help/nodes/nexustools_load_preset_01_main.webp)

## Sockets

| Socket | Type | What it is |
| --- | --- | --- |
| `master_preset_in` (input) | Master preset | Save mode: a Mixer's or Voice Changer's `master_preset` output, read live. |
| `track_preset_in` (input) | Track preset | Save mode: a Mixer's or Voice Changer's `track_N_preset` output, read live. |
| `preset_json` (input) | STRING | Load mode: JSON text from any STRING output. Only a NexusTools Mixer **Track**, **Master** or **general** preset (checked with the Mixer's rules, schema 1 to 11) or a **Voice Changer** preset is accepted. |
| `preset_in` (input) | preset | Save mode: a Mixer's `preset` output (its general preset) or a Voice Changer's (its Voice Changer preset), read live. |
| `master_preset_out` (output) | Master preset | Load mode: the Master preset of the JSON, for a `master_preset` input. |
| `track_preset_out` (output) | Track preset | Load mode: the Track preset of the JSON, for a `track_N_preset` input (several tracks allowed). |
| `preset_out` (output) | preset | Load mode: the general or Voice Changer preset of the JSON, for a Mixer's or Voice Changer's `preset` input. |

Workflows saved before these names keep their links exactly: each link stays on the same kind of preset (Track stays Track, Master
stays Master); only the names shown changed. For API prompts the socket ids are unchanged: the inputs are `master_source`,
`track_source`, `text` and `mixer_source` (for `preset_in`); the outputs go by index, 0 the Track preset, 1 the Master preset, 2
`preset_out` (added after them, so older links never move).

## Load mode

The node turns JSON text into a preset and sends it out of the output that matches its kind. Connect `track_preset_out` to a Mixer's
`track_N_preset` input, for example: that track then takes the preset's settings (regions, Loop, Level, Pan, Enabled, Mute, Solo,
FULL / TRIM / MERGE, EQ, FX chain).

While the JSON is valid, the connected Mixer tracks show and play it at once, without a run. While it is invalid (being typed), they
keep the last valid one, never part of an invalid one. A connected text that is only known at run time reaches the Mixer after a run.

### Source

The node reads one JSON text:

- the connected `preset_json` input (any STRING output, a Text node for example) while it is connected;
- otherwise its own editor.

While `preset_json` is connected, the editor is **read-only** and shows the connected text: at once when it comes from a plain text
node (String, String (Multiline), a Primitive), otherwise after a run has received it. Copy still works; Replace, Load, Clear, Template
and Var are unavailable. Your own text is kept and comes back when you disconnect. The node never disconnects anything.

A new node starts with an empty editor. The text is kept exactly as you wrote it: indentation, line breaks and any Unicode character.

### Outputs

The JSON's `preset_kind` field decides which output carries it:

| Output | Gives | Connect it to |
| --- | --- | --- |
| `master_preset_out` | a Master preset (`nexustools_mixer_master`) | a `master_preset` input |
| `track_preset_out` | a Track preset (`nexustools_mixer_track`) | a `track_N_preset` input |
| `preset_out` | a general preset (`nexustools_mixer`) or a Voice Changer preset (`nexustools_voice_changer`) | a Mixer's or Voice Changer's `preset` |

The outputs that do not match the JSON give nothing. Left unconnected, they do no harm. Connected, the run stops at the node they feed
with a message naming the right output, and the status line warns in red beforehand (for example "connect master_preset_out, not
track_preset_out").

When each kind takes effect:

- a Track preset: at once, previewed on the Mixer without a run;
- a Master preset: at the next run;
- a general preset: at the next run (see [General preset](#general-preset));
- a Voice Changer preset on a Voice Changer: at once, without a run (see [Voice Changer preset](#voice-changer-preset)).

Use one output at a time. `track_preset_out` can feed several tracks, but while it has a link, a link from another output is refused
with a message (and the other way round): disconnect the other output first. A workflow that already has links on several outputs
opens unchanged, with a warning, and the status line stays red until only one is left. When the JSON changes kind, the links stay; the
status line says which output to use.

## Save mode

Connect a Mixer's or Voice Changer's `master_preset` output to `master_preset_in`, a `track_N_preset` output to `track_preset_in`, or
its `preset` output to `preset_in`. On a Mixer, `preset` is the general preset (every track and the master); on a Voice Changer, it is
the Voice Changer preset (its complete settings, Speed, Pitch, Auto / Manual and Stereo Position included).

- **Live, without a run.** The editor shows those settings, **read-only**, exactly as the Mixer's own **Save JSON** (in its ⚙ panel)
  writes them: regions, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ and the FX the strip plays with. Every change
  on the Mixer shows at once: a fader or Pan being dragged, a region drawn or moved, an EQ band, an FX added or set in its FX Loader,
  a preset loaded on the Mixer. No Queue Prompt is needed, and the workflow is not marked as changed.
- **Save** writes the JSON shown to a file, only when you click it. Where the browser has a save dialog (Chrome or Edge, with ComfyUI
  opened as `localhost` or over https), you choose the folder and the name, and the browser asks before replacing a file; cancelling
  writes nothing. The suggested name is `nexustools_mixer_track_N_preset.json`, `nexustools_mixer_master_preset.json` or
  `nexustools_mixer_preset.json`; for a Voice Changer, `nexustools_voice_changer_preset.json` (its Voice Changer preset) or
  `nexustools_voice_changer_..._preset.json`. Other browsers download the file to their download folder, which never replaces a file.
- **Your own JSON is kept.** Copy still works; Replace, Clear, Template and Var are unavailable. Disconnect the source and the editor
  shows the JSON it had in Load mode again.
- A saved workflow reopens in Save mode, following the Mixer again.

### Connections

| Allowed | Refused, with a message |
| --- | --- |
| one source: `master_preset_in`, `track_preset_in`, `preset_in` **or** `preset_json` | a second source while one is connected |
| `master_preset_in` / `track_preset_in` / `preset_in` from a Mixer's or Voice Changer's preset outputs | any other node on them |
| `track_preset_out` to several tracks (Load mode) | an output while a source is connected, a source while an output is connected |

Nothing is ever disconnected for you: a refused link is simply not made. A node that reads a Mixer gives no preset, so a loop through
a Mixer is impossible.

### Known limits

- **Subgraphs**: a source reached through a subgraph boundary cannot be read. The status line says so in red, the editor is empty and
  Save is unavailable, so an older text is never shown as the current one. Connect the Mixer directly.
- **Save dialog**: Firefox, Safari, or ComfyUI opened by its IP address over http have no save dialog, so the file is downloaded
  instead.
- `master_preset_in`, `track_preset_in` and `preset_in` are read by the browser only: the run never uses them, and a node in Save mode
  does not run.

## General preset

The general preset (`preset_kind` `nexustools_mixer`) is what a Mixer's `preset` output gives; the `preset` input of a Mixer and of a
Voice Changer take it. For the ten tracks it holds every section setting: regions, Loop, Level, Pan, Enabled, Mute, Solo,
FULL / TRIM / MERGE, EQ and the FX chain. For the master: its regions and playback region, Loop, Level, timeline, EQ and FX.

On a **Voice Changer**, track 1 sets New voice and track 2 Original voice; the other tracks are unused, and Enabled, Mute and Solo
always stay on / off / off whatever the preset says. A general preset holds **no** Speed, Pitch, Auto / Manual or Stereo Position: on a
Voice Changer they stay as they are, and the Voice Changer says so while a general preset is connected. A preset never holds audio, a
voice, a model, a conversion or a result.

Typical use: a Mixer's `preset` → `preset_in` → **Save** (a `.json` file); later, the file → **Load** → `preset_out` → a Mixer's (or a
Voice Changer's) `preset`. The receiving node's sections are set at the next run (until then they show "Set by the connected preset at
the next run"). After that you can edit them freely: the same preset never resets your changes, and a different one sets them again.

## Voice Changer preset

The Voice Changer preset (`preset_kind` `nexustools_voice_changer`) holds a whole Voice Changer: it is what its `preset` output gives.

| Part | What it holds |
| --- | --- |
| `new_voice`, `original_voice` | regions, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, FX chain, **Speed** and **Pitch** |
| `master` | regions and playback region, Loop, Level, FULL / TRIM / MERGE, EQ, FX chain, **Speed** and **Pitch** |
| `volume`, `stereo` | **Auto / Manual** and **Stereo Position** |

It never holds: audio, a voice, the model, a conversion or a result, Pause | Pass, the display settings (colors, heights, collapsed
sections, LEVEL MATCH open or closed), or Enabled, Mute and Solo (always on / off / off on a Voice Changer). A missing field takes its
default. An unknown field, a Speed outside 0.5 to 2 or a Pitch outside -12 to +12 semitones is refused with the reason.

Typical use: a Voice Changer's `preset` → `preset_in` → **Save** (a `.json` file); later, the file → **Load** → `preset_out` → another
Voice Changer's `preset`. Its sections, Speed and Pitch, Auto / Manual and Stereo Position are **set at once**, without a run and
without converting. After that you can edit them freely: the same preset never resets your changes (also after saving and reopening the
workflow), and a different one sets them again; **Reset All** goes back to the preset's Speed and Pitch. A section's own
`new_voice_preset` / `original_voice_preset` / `master_preset` input comes first for that section.

On a **Mixer**, a Voice Changer preset sets Track 1 (New voice), Track 2 (Original voice) and the master. Its Speed, Pitch, Auto /
Manual and Stereo Position are not applied, since the Mixer has no such settings, and the Mixer says so.

## Buttons

- **Copy**: copies the whole JSON to the clipboard. Nothing else changes.
- **Replace**: replaces the whole JSON with the clipboard's text (never appended or merged). If the browser refuses access to the
  clipboard, a message says so and the JSON is unchanged: paste with Ctrl+V in the editor instead.
- **Load**: replaces the JSON with a local `.json` file, exactly as written. The file is only read: nothing is uploaded or saved. In
  Save mode this button is **Save** (see [Save mode](#save-mode)).
- **Clear**: empties the JSON. The output is then unavailable until a valid preset is written again.
- **Template**: replaces the JSON with an example preset with default values, in the current (schema 11) format, for the output that
  is connected:
  - only `master_preset_out`: a Master preset (a default Mixer master, every field);
  - only `preset_out`: a general preset (a default Mixer, ten tracks and the master), or a Voice Changer preset (a default Voice
    Changer) when it feeds a Voice Changer;
  - otherwise, also with nothing connected: a Track preset.

  With several outputs connected it writes nothing and says so: disconnect the ones you do not need.
- **Var**: shows or hides the builder (see [Var](#var)).

## Validation

The text is checked as you type, and after every button, with the Mixer's own rules. The line under the buttons says:

- **Empty**: nothing to read yet (gray).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset** or **Valid Voice Changer preset**
  (green); red with "connect ..., not ..." while only another output is connected.
- **Invalid JSON**: a syntax error, with its position (red).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset**: valid JSON that is not such a preset, with the reason (red). For example a wrong `preset_kind`, an unknown field (a Master
  preset has `regions`, or a single `region` in older ones, and no Pan, Enabled, Mute or Solo), overlapping regions, or a Level out of
  range.

While the text is invalid the editor turns red; it stays editable. A connected text that is invalid is shown red in the editor as
well. The run checks the text again: an empty or invalid text stops the run with the same reason, and the node shows it.

## Older presets

Track, Master and general presets of older schemas (1 to 10) that the Mixer still reads are accepted ("schema N, read as schema 11"),
with the [Mixer's rules](#doc/nodes/NexusTools_Mixer#presets) for the settings they lacked (for example no Pan: centered; no EQ: off).
The editor keeps your text exactly as it is; only the output uses the current format. A schema newer than 11 is refused. A Voice
Changer preset reads its sections the same way (from its `mixer_schema_version`).

## Var

A small form for a **Track** preset's settings (with any other kind it says "Var builds Mixer Track presets only"):

- **Regions**: one row per region, **Start** and **End** in seconds of the source, **×** to remove it, **+ Region** to add one. The
  JSON lists them in time order; a row you edit stays in place until Var is opened again. No region means the whole track plays.
- **Loop**, **Enabled**, **Mute** and **Solo**: on / off (Mute and Solo only decide what the Mixer's master hears).
- **Level**: in dB, from -60 to +12.
- **Pan**: from -1 (left) through 0 (center) to +1 (right).
- **Timeline**: FULL, TRIM or MERGE.
- **EQ**: on / off, **Preamp** and the ten bands from 31 Hz to 16 kHz, each from -12 to +12 dB (the Mixer's graphic EQ).
- The **FX chain** (`effects.fx_chain`) is not edited here: it is kept exactly as written. Build an FX chain with an
  [FX Loader](#doc/nodes/NexusTools_FxLoader) and the Mixer.

Opening Var reads the fields from the JSON (an empty editor gives the defaults; an invalid one shows "Fix JSON or use Template
first"). Each change writes the whole JSON again, in schema 11. Nothing is corrected for you: overlapping regions or a value out of
range are written as they are and shown red. The builder is closed while `preset_json` is connected.

## Node size

The JSON editor fills the node: make the node taller or wider and the editor grows, with the buttons and the status line under it. A
long JSON scrolls with the scrollbar on the editor's right or with the mouse wheel over the editor; the wheel then scrolls the JSON
instead of zooming the canvas (Ctrl + wheel still zooms). A live update in Save mode keeps your place in the text and your selection.
The node has a minimum size, its size is saved with the workflow, and neither a long JSON nor the live text of Save mode resizes it.
Opening Var adds its rows under the buttons and makes the node taller by as much; closing it gives that height back.
