# Limiter

The Limiter keeps every sample of the sound at or below the **Ceiling**: only the peaks that would go above it are turned down, for as
short a time as possible. Below the Ceiling the sound is not changed. It is the safety net at the end of a chain: louder, without
clipping (the harsh crackle of a sound pushed past the highest digital level).

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Limiter**: it is added at the end of the **CHAIN**, which is usually where it belongs. Many factory presets of the
**Presets** tab already end with it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings
are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end
of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- After anything that makes the sound louder ([Gain](#doc/guides/gain), a Compressor's Makeup,
  [Saturation / Distortion](#doc/guides/saturation)): it stops the peaks from clipping above 0 dBFS, the highest level digital audio
  can hold.
- On the Master, last: a fixed top level for the whole mix.
- To make a voice louder overall: raise the level before it, and let it catch the peaks.
- Not for evening out loud and soft words: that is the [Compressor](#doc/guides/compressor), which works on the whole level, not only
  the peaks. Not for a plain volume change: use [Gain](#doc/guides/gain).

## Settings

![The Limiter tab of a Mixer strip's FX area, Balanced profile](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**: the factory profiles **Transparent**, **Balanced** (the default) and **Fast**, then your own saved presets. Moving a
  control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file;
  **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling** (-12 to 0 dBFS, by 0.1 dB; default -1 dBFS): the highest level a sample may reach. **Lower**: more peaks are turned
  down, and the result is quieter. **Higher**: louder, closer to 0 dBFS. -1 dBFS is a usual value (see
  [Limitations](#limitations)).
- **Release** (10 to 1000 ms; default 100 ms): how fast the level comes back up after a peak. **Shorter**: louder overall, but heavy
  limiting can be heard as pumping (the level audibly going up and down) or as distortion. **Longer**: smoother and cleaner, but the
  sound stays down longer after each peak.

| Profile | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## How the settings work together

- The Limiter never raises the level by itself: the harder you push into it (a [Gain](#doc/guides/gain) before it), the more it works.
  A few dB of reduction on the peaks goes unnoticed; much more flattens the sound and can be heard.
- Ceiling sets the top level; Release only decides how the sound recovers after each peak.

## Cinematic uses

- The **Processing** presets **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast** and **ASMR** end with a Limiter at -1 dBFS (Release 50 to 150 ms), right after a
  [Gain](#doc/guides/gain) that sets their loudness. **Cinema Dialogue** leaves more room: -2 dBFS.
- A fast, loud broadcast voice: the **Fast** profile, or the 50 ms Release of **Advertising** and **Radio Announcer**.

## Limitations

- It looks 5 ms ahead: it reads the sound slightly before it plays it, so a peak is already turned down when it arrives. While the
  Mixer plays, the strip it is on is therefore 5 ms late; the Mixer delays the other tracks by the same amount, so everything stays in
  sync. The run's outputs are not delayed at all. The delay stays when the Limiter is turned **OFF**, so switching it never shifts the
  track.
- The level drops in one step, 5 ms before the peak (there is no Attack control). A very large reduction can be heard as a click or a
  crunch: turn the level going into it down instead.
- It checks the level of each sample, not the wave between two samples. After playback through a converter, or export to a compressed
  format such as MP3 or AAC, the wave can go slightly above the Ceiling. That is why a little room, such as -1 dBFS, is usual.
- Both channels of a stereo track are turned down together, so the stereo image (where each sound sits between left and right) does
  not move.
