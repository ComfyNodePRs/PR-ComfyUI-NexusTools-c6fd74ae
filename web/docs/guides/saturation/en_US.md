# Saturation / Distortion

Saturation / Distortion rounds off the peaks of the sound wave. This adds new overtones (harmonics: higher tones related to the
original, the "color" of analog gear): from a light warmth and density at low **Drive** to a clearly distorted, aggressive sound at high
Drive.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Saturation / Distortion**: it is added at the end of the **CHAIN**. Several factory presets of the **Presets** tab
already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the
**FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end
of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- A voice that sounds thin or too clean: a little Drive adds warmth, density and presence (an analog, "tape" color).
- A monster, demon or robot voice: a high Drive gives grit and aggression, often after a pitch shift.
- A broadcast or trailer voice that must cut through: a few dB of Drive, blended with the Mix.
- Not for the sound of a specific device (radio, phone, megaphone): that is the [Device](#doc/guides/device) effect. Not for making
  the sound louder: use [Gain](#doc/guides/gain).

## Settings

![The Saturation / Distortion tab of a Mixer strip's FX area, Balanced profile](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**: the factory profiles **Light**, **Balanced** (the default) and **Heavy**, then your own saved presets. Moving a control
  shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file;
  **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive** (0 to 24 dB, by 0.5 dB; default 6 dB): how hard the sound is pushed into the saturation. **0 dB** changes nothing.
  **Higher**: more overtones, a denser sound with louder quiet parts, then clear distortion. **Lower**: a subtle warmth. 2 to 6 dB adds
  color; 10 dB and more distorts.
- **Mix** (0 to 100 %, by 1 %; default 100 %): how much of the saturated sound is heard, blended with the original. **0 %** is the
  original sound. **Lower**: the original stays clear and the saturation adds body underneath (called parallel saturation).
- **Output** (-24 to +12 dB, by 0.5 dB; default 0 dB): a gain at the very end, after the Mix. The level is never corrected for you, and
  Drive makes the quiet parts louder: about +2 dB at 6 dB of Drive, nearly the Drive itself at 24 dB. Lower Output by about that much,
  so that switching the effect **ON** / **OFF** compares the color, not the loudness.

| Profile | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## How the settings work together

- A low Mix with a high Drive keeps the words clear and adds grit underneath.
- What goes in matters: a louder input is saturated more. A [Compressor](#doc/guides/compressor) before it gives a steadier color.
- Drive 0 dB or Mix 0 %, with Output 0 dB, leaves the audio exactly as it is.

## Cinematic uses

- **Creative**: **Demon** (8 dB) and **Monster** (12 dB) distort after a pitch shift; **Demon in Cathedral** (**Combination**) adds a
  large space after it.
- **Processing**: **Advertising** (3 dB), **Movie Trailer** (5 dB, Mix 60 %) and **Radio Announcer** (2 dB, Mix 50 %) add density to
  a compressed voice; **Analog Tape** (5 dB, Mix 80 %) starts its chain with it for a tape color.
- A worn loudspeaker or a voice in a rage: **Heavy** (16 dB, Output -3 dB).

## Limitations

- With Output at 0 dB, a sample at full scale (0 dBFS, the highest level digital audio can hold) stays at full scale: the curve rounds
  peaks off, it does not push them higher.
- One smooth curve only, the same for the upper and lower halves of the wave: there is no tone control and no choice of distortion
  type. Shape the result with a [Tone](#doc/guides/tone) after it.
- The strongest settings, on bright sounds, also add some harsh tones that are not related to the original (the effect does not work
  at a higher internal rate to prevent them). They suit creative distortion, not the subtle saturation of mastering.
- It adds no delay; the run gives what you heard live.
