# Compressor

The Compressor evens out the level: when the sound gets louder than the **Threshold**, it is turned down, gently or firmly. A voice
sounds closer, steadier and easier to follow under music; quiet passages are not changed.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Compressor**: it is added at the end of the **CHAIN**. Many factory presets of the **Presets** tab already contain it
(see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip
the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger):
its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the
right end of the FX area's tab row, open this page.

## When to use it

- A voice that jumps between soft and loud words: it brings the loud ones down, so the whole line sits at one level.
- Dialogue or narration that must stay clear over music or ambience: steadier level, more presence.
- A "broadcast" or "trailer" voice: a low Threshold, a high Ratio and a short Attack give the dense, upfront sound of radio and ads.
- Not for stopping peaks above a fixed level: that is the [Limiter](#doc/guides/limiter). Not for turning background noise down
  between phrases: that is the [Gate / Expander](#doc/guides/gate_expander). Not for a plain volume change: use [Gain](#doc/guides/gain).

## Settings

![The Compressor tab of a Mixer strip's FX area, Balanced profile](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**: the factory profiles **Gentle**, **Balanced** (the default) and **Strong**, then your own saved presets. Moving a
  control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file;
  **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold; -60 to 0 dB, by 0.5 dB; default -18 dB): the level above which the sound is turned down. **Lower**: more of
  the sound is turned down; denser and flatter. **Higher**: only the loudest words are touched. For speech, -30 to -18 dB is a usual
  start.
- **Ratio** (1:1 to 20:1, by 0.1 up to 5:1 then by 0.5; default 4:1): how firmly the part above the Threshold is turned down. At 4:1, a
  sound 4 dB above the Threshold comes out only 1 dB above it. **Higher**: firmer, flatter, more "squashed". **Lower**: gentler and
  more natural. 2:1 to 3:1 suits natural dialogue, 4:1 to 6:1 a broadcast voice. At 1:1 nothing is compressed; with Makeup at 0 dB too,
  the audio is left exactly as it is.
- **Knee** (0 to 24 dB, by 0.5 dB; default 6 dB): how gradually the compression starts. **0 dB**: it starts all at once at the
  Threshold (a "hard knee"), which can be heard on loud words. **Higher**: it fades in over a zone around the Threshold, starting half
  the Knee below it: softer and less noticeable.
- **Attack** (0.1 to 200 ms; default 10 ms): how fast it turns the sound down when it gets louder. **Shorter**: it catches the very
  start of each word, but the voice sounds duller, and on a deep voice the low notes can distort. **Longer**: the start of each word
  gets through before the reduction: punchier.
- **Release** (10 to 2000 ms; default 120 ms): how fast the level comes back when the sound gets quieter. **Shorter**: denser, but the
  level can be heard going up and down (an effect called pumping). **Longer**: smoother, but a loud word can keep the next soft one
  down.
- **Makeup** (-12 to +24 dB, by 0.5 dB; default 0 dB): a gain added after the compression. Compression makes the sound quieter, and
  Makeup is never set for you: raise it until switching the Compressor **ON** / **OFF** gives the same loudness. Otherwise the louder
  version always seems better.

| Profile | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## How the settings work together

- Threshold and Ratio set how much is taken off: the lower the Threshold and the higher the Ratio, the more the sound is turned down.
  Knee only softens the start of the compression; Attack and Release only set how fast it follows the sound.
- What goes in decides how hard it works: a [Gain](#doc/guides/gain) before it, or a louder recording, pushes more of the sound over the
  Threshold.

## Cinematic uses

- Clean, cinema or documentary dialogue: the **Processing** presets **Clean Dialogue** (-24 dB, 2.5:1), **Cinema Dialogue** (-22 dB,
  3:1) and **Documentary** (-24 dB, 2:1, slow 20 ms / 250 ms) compress gently after a [Tone](#doc/guides/tone).
- Broadcast and ads: **Advertising** (-28 dB, 6:1, 3 ms / 80 ms), **Movie Trailer** (-30 dB, 6:1), **Radio Announcer** (-30 dB, 5:1),
  **News Broadcast** and **Voice Over** compress harder, then a [Gain](#doc/guides/gain) and a [Limiter](#doc/guides/limiter) finish the
  chain.
- **Podcast** uses two Compressors in a row: a slow one (-26 dB, 3:1) for the overall level, then a fast one (-14 dB, 6:1, 2 ms) that
  only catches the peaks. **ASMR** (-30 dB, 3:1, soft 10 dB Knee) brings the smallest details up close.
- **Street Interview** compresses moderately (-26 dB, 2.5:1, 15 ms / 150 ms) and keeps more natural dynamics than **News Broadcast**.
- **Inner Voice** (**Creative**) compresses with 4 dB of Makeup before a modulation and a space, for a close, intimate thought voice.

## Limitations

- Both channels of a stereo track are turned down together, by the louder one, so the stereo image (where each sound sits between
  left and right) does not move.
- It reacts to the sound as it arrives, without looking ahead: it adds no delay, but with a long Attack the first moment of a loud
  sound gets through untouched.
- It does not stop the output from going above 0 dBFS (the highest level digital audio can hold; Makeup can push it there). Put a
  [Limiter](#doc/guides/limiter) after it.
- The run gives exactly what you heard live.
