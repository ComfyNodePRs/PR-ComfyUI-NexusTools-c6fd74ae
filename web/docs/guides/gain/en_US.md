# Gain

Gain makes a sound louder or quieter by a fixed amount, in decibels (dB). It changes nothing else: no tone, no dynamics, no stereo
image.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **Gain**: it is added at the end of the **CHAIN**. Most factory presets of the **Presets** tab contain one (see
[Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its setting is in the **FX** area of the strip the FX
Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own
tab, its control below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of
the FX area's tab row, open this page.

## When to use it

- Bring an effect chain back to the level of the dry sound, so switching it **ON** / **OFF** compares the sound, not the loudness.
- Drive the next effect harder or softer: before a [Compressor](#doc/guides/compressor), a [Limiter](#doc/guides/limiter) or a
  [Saturation / Distortion](#doc/guides/saturation), it changes how much they work.
- Not for evening out the level over time: that is the [Compressor](#doc/guides/compressor). Not for a whole track's level in the mix:
  the strip's **Level** fader on the [Mixer](#doc/nodes/NexusTools_Mixer) does that.

## Settings

![The Gain tab of a Mixer strip's FX area](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain** (-24 to +24 dB, by 0.1 dB, 0 dB by default): a slider and its dB field. **Higher**: louder; +6 dB roughly doubles the
  height of the sound wave. **Lower**: quieter; -6 dB halves it. At **0 dB** the audio is left exactly as it is. A value typed outside
  -24 to +24 dB is refused (the field turns red) and the previous value stays.

## How the settings work together

- In a chain, Gain acts where it sits: before a [Compressor](#doc/guides/compressor) it changes how hard the sound is compressed,
  after it only how loud the result is.
- Gain has no profiles: the **Profile**, **Save Profile** and **Load Profile** of the other effects are not shown for it. Several Gains
  in one chain simply add up.

## Cinematic uses

- The factory presets use Gain to match their loudness to the dry voice: for example +2.5 dB in **Walkie-Talkie**, +10 dB in
  **AM Radio**, -3.5 dB in **Cathedral**, -9 dB in **Megaphone**. It is usually the last effect of the preset.
- In the **Processing** presets (**Clean Dialogue**, **Voice Over**, **Podcast**...) it sits between the
  [Compressor](#doc/guides/compressor) and the final [Limiter](#doc/guides/limiter): it sets how loud the voice ends up, and the
  Limiter catches the peaks.

## Limitations

- Gain never limits its output: a boost can push peaks above 0 dBFS (the highest level digital audio can hold) and make them clip.
  Follow it with a [Limiter](#doc/guides/limiter) if the result must not clip.
- It adds no delay; the run gives what you heard live.
- Workflows and Mixer presets saved when this effect was called **Test Gain** open unchanged: it is the same effect, under its new name.
