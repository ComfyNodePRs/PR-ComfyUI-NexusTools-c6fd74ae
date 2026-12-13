# Reverse Reverb

Reverse Reverb makes a reverb swell in before each sound and stop where the sound starts, like a reverb played backwards: the classic ghost, dream and flashback voice. The words themselves are not reversed: only the reverb runs backwards.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search field) and click **Reverse Reverb**: it is added at the end of the **CHAIN**. The factory presets **Reverse Reverb**, **Ghost** and **Hallucination** of the **Presets** tab already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- A ghost, a spirit, a voice from beyond: each word seems to be sucked in from nowhere.
- Dreams, flashbacks, hallucinations, a voice heard in the head: an unnatural, "time running backwards" feel.
- A dramatic rise into one word or one sound effect (a swoosh into a hit).
- Not for an ordinary room or hall: that is the [Space](#doc/guides/space). Not for repeats after the sound: that is the [Echo](#doc/guides/echo). It adds nothing after the sound: put a Space after it for a tail (the **Ghost** preset does).

## Settings

In the Mixer and Voice Changer FX area, **Simple** shows the essential settings (**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**) and **Advanced** shows them all. A hidden setting keeps its value and still applies (see [FX controls](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, then the profiles named after the catalogue presets that use it, **Reverse Reverb**, **Ghost** and **Hallucination** (table below), then your own saved presets. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell** (0.1 to 3 s, by 0.05 s; default 1 s): how long the reverb swells in before each sound. **Longer**: a slow, eerie rise, words more blurred into each other. **Shorter**: a quick "whoosh" just before each word, the speech easier to follow. 0.5 to 1 s for speech. Live, the playback is late by the Swell (see [Limitations](#limitations)).
- **Wet** (-60 to +12 dB, by 0.5 dB; default -6 dB): the swell's level. **Dry** (-60 to +12 dB; default 0 dB): the original sound's level; lower it to make the voice more ghostly (**Ghost**: -4 dB). **Low Cut** (Off, or 1 to 1000 Hz; default 80 Hz): removes the bass below this frequency from the swell only (a gentle 12 dB/octave filter).
- The room, as in [Space](#doc/guides/space): **Length**, **Width** (0.3 to 500 m; defaults 30 m and 20 m), **Height** (0.3 to 300 m; default 12 m), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling** (0 to 99 %; default 85 % each), **Decay** (0.05 to 12 s; default 2 s), **HF Decay** (10 to 150 %; default 60 %), **LF Decay** (50 to 200 %; default 110 %), **Pre-delay** (0 to 200 ms; default 0 ms), **Early Time** (10 to 2000 ms; default 80 ms), **Early** (-24 to +12 dB; default 0 dB), **Late** (-40 to +12 dB; default 0 dB), **Stereo** (0 to 100 %; default 70 %) and **Seed** (0 to 9999; default 1). Each one means what the Space page says; here they shape the swell, played backwards (see below).

| Profile | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0.9 s | -3 dB | -4 dB |
| Hallucination | 0.6 s | -10 dB | 0 dB |

All four use the same room: 30 × 20 × 12 m, surfaces 85 %, Decay 2 s, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz.

## How the settings work together

- The effect builds the room's reverb (the same model as [Space](#doc/guides/space)), keeps its first **Swell** seconds and plays them backwards in front of each sound: the reverb's loud beginning lands just before the sound, its quiet end at the start of the swell. So the swell rises slowly, then faster and faster into the sound.
- **Decay** sets the shape of the rise. A **Decay** long compared with the **Swell**: the swell starts already loud and rises evenly. A short **Decay**: almost nothing is heard until just before the sound.
- The swell cannot be longer than the reverb itself: about Pre-delay + 1.3 × Decay (× LF Decay when above 100 %) + 0.05 s. With the default room (Decay 2 s) that is about 2.9 s. A longer **Swell** then simply uses the whole reverb: it adds nothing more, live or in a run.
- **Pre-delay**, played backwards, becomes a short silence between the end of the swell and the sound: a small gap that lets each word start clean.
- The early reflections are the reverb's first part, so, backwards, they come at the very end of the swell, right before the sound: **Early** higher gives a sharper, rattling burst just before each word.
- Every sound gets its own swell, and they add up: in fast speech, the swells of the next words already rise during the current one. A shorter **Swell** or a lower **Wet** keeps the words apart.

## Cinematic uses

- **Reverse Reverb** (**Creative**): the effect alone (Wet -4 dB), then a [Gain](#doc/guides/gain).
- **Ghost** (**Creative**): Reverse Reverb (Swell 0.9 s, Wet -3 dB, Dry -4 dB), then a slow chorus ([Modulation](#doc/guides/modulation)), a [Tone](#doc/guides/tone) and a church [Space](#doc/guides/space) that adds the tail after each word.
- **Hallucination** (**Creative**): a vibrato, a slight [Pitch Shift](#doc/guides/pitch_shift) (+30 cents), a ping-pong [Echo](#doc/guides/echo), then a short Reverse Reverb (Swell 0.6 s, Wet -10 dB).
- A swell into one word or one hit: put the line on its own Mixer track or region with Reverse Reverb, Swell 1.5 to 3 s and a long **Decay** (3 to 6 s), so the rise is long and even.

## Limitations

- Live, the effect must hear a sound before it can swell into it: what you hear is late by the swell (**Swell**, or the whole reverb when that is shorter; up to 3 s). The playhead shows what you hear, and the Mixer keeps its tracks together. A run has no such delay.
- A sound at the very start of the audio has no swell before it: the timeline is kept and nothing is added before 0. There is no **Extend**: nothing is added after the audio either.
- A mono track gets a mono swell: **Stereo** needs a stereo track.
- The room's reverb is computed again for each change of the room or of **Swell** (live, 150 ms after you stop moving a slider). **Wet**, **Dry** and **Low Cut** change at once.
