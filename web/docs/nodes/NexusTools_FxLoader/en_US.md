# FX Loader - NexusTools

Build a chain of audio effects, such as a compressor, a limiter or a de-plosive, for one track or for the master of a [Mixer](#doc/nodes/NexusTools_Mixer), or for one section of a [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

The FX Loader holds the list of effects, their order and their settings, but no audio. The strip it is connected to plays the chain
live while you listen and applies it when the workflow runs. You edit each effect's settings on that strip (see
[Where the settings are](#where-the-settings-are)).

| Output | What it is |
| --- | --- |
| `fx` | The FX chain. Connect it to one **FX** input: on a Mixer, `track_1_fx` ... `track_10_fx` for a track, `master_fx` for the master; on a Voice Changer, the **FX** input of the Master, New voice or Original voice section. |

The node has no input. Its chain is saved with the workflow. (An older workflow may still have a link on the hidden `chain` input: it
is kept, a warning says so when the workflow loads, and you should remove it.)

![An FX Loader controlling Track 1: the FX tab with a ? on each effect, and a chain holding the Walkie-Talkie preset unfolded, then Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

From the top: three tabs (**FX**, **Presets**, **My Presets**), a search field, the library list, then the **CHAIN** header and the
chain itself.

## One Loader, one strip

An FX Loader controls **one** strip: a Mixer track or the master, or one Voice Changer section. Its title line shows which one, for
example **→ Track 1**, **→ Master** or **→ New voice**.

A second link from its `fx` output is refused: duplicate the Loader and connect one copy to each strip. An older workflow with one
Loader feeding several strips still opens, but the title line shows **ONE DESTINATION ONLY** in red, and the Mixer or Voice Changer
refuses to run until each strip has its own Loader.

The Loader's chain is the strip's working chain. When a Mixer or Voice Changer preset sets the strip (for example from a
[Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)), the preset's effects replace what the Loader held; you then edit them freely.

## The library

The three tabs choose what the list shows (the node remembers the open tab):

- **FX**: the single effects, one by one.
- **Presets**: the factory presets of the [Cinematic FX catalogue](#doc/guides/fx_catalogue), by family.
- **My Presets**: your saved chain presets (see [Save Chain and My Presets](#save-chain-and-my-presets)).

The **search** field filters the open tab; every word you type must match. In **FX**, it finds an effect by its name, by the names of
its controls and their choices, by the name of a factory preset that uses it, and by a few common words: *reverb* also finds Space,
*delay* also finds Echo. In **Presets**, it searches the preset and family names; in **My Presets**, your preset names.

**Click a row to add it at the end of the chain**: an effect with its default settings, or a factory preset with all its modules. You
can add the same effect or preset as many times as you want. In **My Presets**, a click loads that chain preset in place of the whole
chain (you are asked first if the chain is not empty).

Each row starts with its colored mark (see [Colored marks](#colored-marks)). At its right end:

- in **FX**, a **?** opens that effect's Help page; it never adds anything;
- **ON** when the item is in the chain and at least one copy plays, **OFF** when every copy is bypassed, plus **×N** when it is in the
  chain N times;
- in **My Presets**, **IN USE** on the chain preset the chain came from.

Hover a factory preset to read its tooltip: what it is for and what you hear, then its modules in order (for example *Device → Radio
Events → Gain*).

The effects of the **FX** tab:

| Effect | Guide |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## The chain

The **CHAIN** header shows the chain preset the chain came from (its name, with **· Modified** once the chain differs from what was
saved), the number of effects, and **Save Chain**.

The rows are in processing order: the first row runs first, and each number is the effect's position. A single effect is one row:

- its mark, its number and name;
- **ON** / **OFF**: OFF bypasses the effect (its settings are kept);
- **↑** / **↓**: move it up or down;
- **✕**: remove it.

**A factory preset is one foldable group**: **▸** / **▾** shows or hides its modules, then come its mark, number, name and number of
modules, and **ON** / **OFF**, **↑** / **↓** and **✕** for the whole preset. Unfolded, each module has its own **ON** / **OFF**,
**↑** / **↓** (inside the preset) and **✕**. Once you change a module (a setting, the order, ON / OFF, a module removed), the preset's
mark turns red and its name shows **· Modified**.

**Drag and drop** a row to reorder the chain: drop it on the upper half of another row to place it before, on the lower half to place it
after. A preset's header moves the whole preset; a module moves only inside its own preset.

An empty chain, or a chain whose effects are all OFF, leaves the audio unchanged.

## Save Chain and My Presets

**Save Chain** keeps the whole chain -- its effects, presets, settings, order and ON / OFF -- as a chain preset of yours, listed in **My
Presets** in every workflow. It opens a menu:

- **Save as new chain preset…** asks for a name. A name already in use is refused: choose another one.
- **Update "\<name\>"**, shown when the chain came from one of your chain presets, replaces that preset with the chain as it is now.

Saving never overwrites a preset by surprise: only **Update** replaces one, and only when you choose it.

A chain preset is not a **Profile**: a Profile holds one effect's settings and is saved with **Save Profile** in the strip's FX area
([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)); a chain preset holds the whole chain.

## Colored marks

The same marks are used on the FX Loader (library and chain) and in the FX area of the Mixer and Voice Changer strips:

| Mark | Meaning | In the strip's FX area |
| --- | --- | --- |
| blue ◆ | A single effect | Its tab has a blue left edge. |
| orange ★ | A factory preset, as added | Its modules' tabs are framed in orange. |
| green ★ | Your chain preset, as saved | Its name, at the right of the tab row. |
| red ★ | A preset changed since it was added or saved (**· Modified**) | The frame, or the chain preset's name, turns red. |

## Where the settings are

The FX Loader builds the chain; **you edit each effect's settings on the strip it is connected to**. Open the **FX** area of that
Mixer track or Master ([EQ and FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)) or of that Voice Changer section. It shows one tab per
effect, the selected effect's settings with its **Profile**, **Save Profile** and **Load Profile**
([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)), and a **?** that opens that effect's Help page. What you change there is stored
in this FX Loader, and you hear it at once.

In the Mixer, a track's chain runs after the track's EQ and before its Pan; the master's chain runs after the Master EQ and before the
Master Level. In a Voice Changer section, the chain runs after the section's EQ.
