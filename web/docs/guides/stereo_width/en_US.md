# Stereo Width

Stereo Width makes a stereo sound narrower or wider. It splits the sound into what both sides share (the middle) and what differs between
them (the sides), and turns only the sides up or down: from mono (the same sound in both speakers), through the original image, to a
wider, more open sound.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Stereo Width**: it is added at the end of the **CHAIN**. No factory preset of the
[catalogue](#doc/guides/fx_catalogue) uses it. Its settings are in the **FX** area of the strip the FX Loader is connected to, on the
[Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its control below. You
hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open
this page.

## When to use it

- Make an ambience, music or a stereo reverb wider, so it wraps around a centered voice.
- Narrow a stereo sound that is too wide or too busy, or fold it to mono (a phone, a radio, a sound heard from one place).
- Check how a mix sounds in mono (0 %).
- Not for moving a sound left or right: that is the strip's **Pan** on the [Mixer](#doc/nodes/NexusTools_Mixer). Not for making a mono
  voice stereo: a mono track is not changed.

## Settings

![The Stereo Width tab of a Mixer strip's FX area, Natural profile](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile**: the factory profiles **Mono**, **Natural** (the default) and **Wide**, then your own saved presets. Moving the control
  shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current value in the Profile list or in a file;
  **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Width** (0 to 200 %, by 1 %; default 100 %): **0 %** is mono, **100 %** leaves the sound unchanged, above 100 % the sides are
  louder (200 % doubles them). **Higher**: wider and more open, but less solid in the center. **Lower**: narrower and more focused.
  120 to 150 % widens an ambience without making it sound hollow.

| Profile | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## How the settings work together

- What is the same on both sides, such as a centered voice, is not changed at any Width.
- After a stereo reverb or echo in the chain, it widens or narrows their tails too.

## Cinematic uses

- A wider city, forest or crowd ambience behind dialogue: **Wide** (140 %) on the ambience track, the voice left as it is.
- A memory or dream scene that opens up: a high Width on the music or the reverb, the voice in the center.
- A sound heard through a single speaker (a radio in the room, a phone): **Mono** before the device effect.

## Limitations

- With more than two channels, only the first two (left and right) are processed; the others pass unchanged.
- Widening can make the peaks louder, even above 0 dBFS (the highest level digital audio can hold), and the level is never corrected
  for you: add a [Limiter](#doc/guides/limiter) after it when the result comes near that level.
- A very wide setting can sound hollow, and the mix then changes more when it is heard in mono (a phone speaker, for example): the
  added width disappears.
- It adds no delay; the run gives what you heard live.
