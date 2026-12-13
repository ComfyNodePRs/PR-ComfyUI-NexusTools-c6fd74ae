# Gate / Expander

The Gate / Expander turns the quiet parts down: background noise, breathing, room sound between phrases. When the sound falls below the
**Threshold** it is pushed further down; when it comes back above, it is let through unchanged. With a low **Ratio** it is a gentle
expander, which only lowers the pauses; with a high Ratio and **Range** it becomes a gate, which silences them.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Gate / Expander**: it is added at the end of the **CHAIN**. No factory preset of the
[catalogue](#doc/guides/fx_catalogue) uses it. Its settings are in the **FX** area of the strip the FX Loader is connected to, on the
[Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You
hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open
this page.

## When to use it

- A voice recorded with hiss, hum or room noise: the pauses between phrases become quieter or silent.
- Breaths and small noises between lines that you want lower, but not gone (an expander with a small Range).
- Before a [Compressor](#doc/guides/compressor), which would otherwise bring the background noise up in the pauses.
- Not for noise under the voice itself: it only acts when the sound is below the Threshold, so the noise during words stays. Not for
  microphone pops: that is the [De-Plosive](#doc/guides/de_plosive).

## Settings

![The Gate / Expander tab of a Mixer strip's FX area, Voice Gate profile](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile**: the factory profiles **Expander**, **Voice Gate** (the default) and **Hard Gate**, then your own saved presets. Moving a
  control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file;
  **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold; -80 to 0 dB, by 0.5 dB; default -40 dB): below this level the sound is turned down. Set it just above the
  noise in the pauses and below the softest words. **Higher**: more is cut, including the soft ends of words. **Lower**: only the
  quietest noise is touched.
- **Ratio** (1:1 to 20:1, by 0.1 up to 5:1 then by 0.5; default 6:1): how strongly the sound below the Threshold is pushed down. At
  2:1, a sound 1 dB under the Threshold comes out 2 dB under it; at 20:1 it is practically cut. **Higher**: a hard gate. **Lower**: a
  gentle, natural expander. 1:1 changes nothing.
- **Range** (0 to 80 dB, by 0.5 dB; default 40 dB): the most it turns the sound down. **Smaller**: some of the background stays, more
  natural. **Larger**: the pauses become silent. 0 dB changes nothing.
- **Attack** (0.1 to 100 ms; default 5 ms): how fast it opens when the sound comes back above the Threshold. **Shorter**: the start of
  each word is kept, but a hard gate can click. **Longer**: softer, but the first moment of each word is faded in.
- **Hold** (0 to 500 ms, by 1 ms up to 100 then by 5; default 50 ms): how long it stays open after the sound falls below the Threshold.
  **Longer**: it bridges short gaps and keeps the ends of words. **Shorter**: it closes sooner, and on a voice that hovers around the
  Threshold it can flutter open and shut (chatter).
- **Release** (10 to 2000 ms; default 150 ms): once the Hold is over, how fast it closes. **Shorter**: tighter, but the tails of words
  and of the room's echo are cut off. **Longer**: a natural fade into the pause.

| Profile | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## How the settings work together

- Threshold decides **when** it acts; Ratio and Range decide **how much**: the further the sound falls below the Threshold and the
  higher the Ratio, the more it is turned down, but never by more than the Range.
- In time: it opens with the Attack as soon as the sound rises again; once the sound falls back, it waits for the Hold, then closes with
  the Release. Every new rise restarts the Hold.
- In a chain, place it before the effects that raise quiet sounds (a [Compressor](#doc/guides/compressor), a
  [Saturation / Distortion](#doc/guides/saturation)) and before a reverb or echo, so their tails are not cut.

## Cinematic uses

- Clean a dialogue recorded in a noisy room: **Voice Gate**, then lower the Threshold until the softest words open it.
- Tight, "studio" silence between lines (a radio host, a game announcer): **Hard Gate**, with a longer Hold if the ends of words are cut.
- Keep the room alive but quieter: **Expander** (2:1, 18 dB Range): the background is lowered, not removed.

## Limitations

- Both channels of a stereo track open and close together, following the louder one.
- It reacts to the sound as it arrives, without looking ahead: it adds no delay, but a word that starts out of a deep pause is faded in
  over the Attack time.
- It only knows the level, not what the sound is: a loud noise above the Threshold opens it, and a soft word below it is turned down.
  If soft word endings are cut, lower the Threshold, or lengthen the Hold and the Release.
