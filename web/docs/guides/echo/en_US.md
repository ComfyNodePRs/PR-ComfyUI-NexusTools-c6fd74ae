# Echo

Echo repeats the sound after a delay, each repeat softer and darker than the one before: a slap-back off a wall, a canyon, a PA in a stadium, a dream voice. With very short delays, the repeats merge into a metallic, robotic ring.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search field) and click **Echo**: it is added at the end of the **CHAIN**. Several factory presets of the **Presets** tab already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- Distinct repeats of a voice or a sound: a shout in the mountains, an announcement in a stadium, a voice in a dream.
- A short slap-back (one repeat, 80 to 150 ms) that thickens a voice or suggests a hard wall nearby.
- A robot or a machine voice: a delay of 10 to 20 ms with a high **Feedback** makes the voice ring at a fixed metallic pitch.
- Not for the sound of a room: that is the [Space](#doc/guides/space) (its **Canyon Echo** and **Hall** profiles also make natural echoes from a room model). Not for a swell before the sound: that is the [Reverse Reverb](#doc/guides/reverse_reverb). Not for a chorus or a flanger: that is the [Modulation](#doc/guides/modulation).

## Settings

- **Profile**: **Default**, then the profiles named after the catalogue presets that use it (table below), then your own saved presets. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Time** (1 to 2000 ms: by 0.5 ms up to 20 ms, by 1 ms up to 100 ms, by 5 ms up to 500 ms, then by 10 ms; default 350 ms): the delay between the sound and its first repeat, and between repeats. **Longer**: a larger, more distant place (300 to 600 ms: a canyon or a stadium). **Shorter**: a nearby wall (80 to 150 ms: a slap-back, a single quick repeat). Below about 30 ms the repeats are no longer heard one by one: they merge into a metallic ring whose pitch is about 1000 ÷ Time in Hz (12 ms: about 83 Hz).
- **Feedback** (0 to 95 %; default 35 %): how much of each repeat comes back as the next one. **0 %**: a single repeat. **Higher**: more repeats, a longer tail (at 35 % and 350 ms, about 2.8 s until the repeats fall by 60 dB). It never runs away: 95 % is the maximum.
- **Damping** (500 Hz to 20 kHz; default 4 kHz): softens the highs above this frequency each time a repeat comes back. The first repeat keeps the full sound; each further repeat is softened once more, so the repeats get darker and darker, as in a real place or on a tape echo. **Lower**: darker, quickly muffled repeats. **20 kHz**: every repeat as bright as the first.
- **Ping-Pong** (**Off** / **On**; default **Off**): the repeats bounce between left and right. **On**: both channels are mixed into the first repeat, on the left; the second comes on the right, and so on, while the original stays where it is. Only on stereo tracks: on a mono track it is ignored.
- **Wet** (-60 to +12 dB, by 0.5 dB; default -9 dB): the repeats' level. **Dry** (-60 to +12 dB; default 0 dB): the original sound's level. -18 to -12 dB for a discreet echo behind speech, -8 dB for an obvious one.
- **Extend** (Extend Duration; **Off** / **On**; default **Off**): what happens to repeats still sounding when the audio ends. **Off**: the timeline is kept, and the cut tail is faded out over 10 ms. **On**: the repeats are kept (until they fall below -96 dBFS, practically silent) and the audio gets longer, on a Mixer track or the Master, where the timeline can grow; a Voice Changer run keeps its length. Live, the playback goes on while the repeats ring.

| Profile | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3.5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3.5 kHz | Off | -8 dB | 0 dB |

## How the settings work together

- **Time** sets the spacing, **Feedback** the number of repeats, **Damping** how fast they lose their highs, **Wet** how loud they all are. A long Time with a high Feedback gives a tail of many seconds.
- **Damping** only acts from the second repeat on: with **Feedback** at 0 % there is a single repeat, and Damping does nothing.
- Loudness: the repeats are added to the original. A high **Wet** with a high **Feedback** makes the result louder; most factory presets end with a [Gain](#doc/guides/gain) that brings the loudness back.
- Echo then Space (the Combination): the repeats also get the room. With **Extend** on in either effect, the tails of the whole chain are kept; with it off everywhere, the timeline is kept.

## Cinematic uses

- A plain echo: **Echo** (**Creative**: 380 ms, 40 %, 3.5 kHz). **Echo then Space** (**Combination**) adds a room after it, with more feedback (50 %).
- A stadium or station announcement: **PA System** (**Device**) puts a loudspeaker [Device](#doc/guides/device) in a large [Space](#doc/guides/space) with a faint 180 ms echo (Wet -18 dB).
- Robots and machines: **Robot** (a ring modulator, then a 12 ms echo with 55 % feedback for a metallic buzz, then a [Device](#doc/guides/device)); **Cyborg** (a 15 ms echo after a pitch shift and a ring modulator). The ring modulator is a type of [Modulation](#doc/guides/modulation).
- Dreams and thoughts: **Dream** (450 ms, Wet -14 dB, before a large hall), **Telepathy** and **Hallucination** (ping-pong repeats moving around the head).
- A slap-back off a nearby wall: Time 100 to 120 ms, Feedback 0 to 10 %, Wet -12 dB.

## Limitations

- **Time** is in milliseconds, not synced to a tempo. The repeats are exact copies (darker each time): no pitch wobble as on a tape echo; add a [Modulation](#doc/guides/modulation) for that.
- **Damping** is gentle (6 dB/octave): even at 500 Hz the first repeats stay fairly bright.
- Live, moving **Time** clears the repeats that are already sounding; a run uses one Time for the whole audio.
