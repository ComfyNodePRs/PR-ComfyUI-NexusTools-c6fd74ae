# Modulation

Modulation makes the sound move by changing it slowly and regularly, over and over: a chorus that thickens a voice, a flanger's sweep, a vibrato's pitch wobble, a tremolo's pulsing level, a ring modulator's robot or alien buzz, and the unsteady speed of old tape and vinyl.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search field) and click **Modulation**: it is added at the end of the **CHAIN**. Many factory presets of the **Presets** tab already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- A thicker, doubled or dreamy voice: **Chorus**.
- A slow, swooshing sweep, a "jet" or android colour: **Flanger** with a short **Delay**.
- A voice that wavers (underwater, drunk, unwell, alien): **Vibrato**.
- A pulsing, throbbing level (a failing signal, a helicopter-like pulse): **Tremolo**.
- Robots, Daleks, aliens, metallic voices: **Ring**.
- The unsteady speed of a worn tape, a gramophone or a vinyl record: **Wow / Flutter**.
- Not for a fixed pitch change: that is the [Pitch Shift](#doc/guides/pitch_shift). Not for repeats: that is the [Echo](#doc/guides/echo). Not for widening a stereo track: that is the [Stereo Width](#doc/guides/stereo_width).

## Settings

- **Profile**: **Default**, then the profiles named after the catalogue presets that use it (table below), then your own saved presets. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type** (default **Chorus**): the kind of modulation. The controls that Type does not use are greyed out (their values are kept).
  - **Chorus**: one to four copies of the sound, each played a little late by a slowly changing amount, mixed with the original: thicker, wider, like several voices at once.
  - **Flanger**: one copy, a few milliseconds late by a changing amount, mixed with the original: a hollow, sweeping "whoosh".
  - **Vibrato**: only the copy is heard, its delay moving: the pitch wavers up and down.
  - **Tremolo**: the level goes down and up regularly.
  - **Ring**: a ring modulator. The sound is multiplied by a steady tone at **Freq**, which moves every frequency of the voice up and down by Freq. The voice loses its natural harmony: a metallic, robotic sound.
  - **Wow / Flutter**: the speed of a worn tape or record. A slow drift (wow, 0.55 times per second) plus a fast, smaller one (flutter, 6.5 times per second, at 15 % of the depth); only the copy is heard.
- **Rate** (0.05 to 20 Hz, by 0.01 Hz up to 1 Hz, then by 0.1 Hz; default 0.8 Hz; Chorus, Flanger, Vibrato and Tremolo): the modulation's speed, in cycles per second. **Slower** (0.1 to 1 Hz): a gentle, floating movement. **Faster** (5 to 10 Hz): a nervous warble or flutter.
- **Depth** (0 to 20 ms, by 0.1 ms; default 3 ms; Chorus, Flanger, Vibrato and Wow / Flutter): how far the copy's delay moves. **More**: a stronger pitch wobble and a wider sweep. 1 to 5 ms for a chorus, 0.3 to 2 ms for a vibrato, 0.15 to 1.2 ms for tape and vinyl.
- **Depth** (0 to 100 %; default 50 %; Tremolo): how deep the level goes down. **100 %**: down to silence at each cycle. **Less**: a gentle pulse.
- **Delay** (0.1 to 50 ms, by 0.1 ms; default 18 ms; Chorus and Flanger): how late the copies are, before **Depth** moves them. 15 to 30 ms for a chorus, 0.5 to 5 ms for a flanger (the default 18 ms is a chorus value: lower it for a flanger).
- **Voices** (1 to 4; default 2; Chorus): how many copies. **More**: a thicker ensemble. Their movements are spread evenly over the cycle.
- **Freq** (1 to 2000 Hz; default 60 Hz; Ring): the ring modulator's tone. **Low** (30 to 60 Hz): a buzzing robot. **Higher** (200 to 500 Hz): a metallic, alien sound, the words harder to follow. Below about 10 Hz it sounds like a fast tremolo instead.
- **Mix** (0 to 100 %; default 40 %; Chorus, Flanger and Ring): how much of the modulated sound is heard, blended with the original. **0 %**: the original only. **100 %**: the modulated sound only. Vibrato, Tremolo and Wow / Flutter are always fully applied.

| Profile | Type | Settings |
|---|---|---|
| Default | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1.2 ms |
| Underwater | Vibrato | Rate 0.3 Hz, Depth 1.5 ms |
| Ghost | Chorus | Rate 0.8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0.25 Hz, Depth 1 ms, Delay 1.5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0.4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0.8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0.4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0.8 ms |
| Hallucination | Vibrato | Rate 0.9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0.3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0.3 ms |
| Early Talkies | Wow / Flutter | Depth 0.5 ms |
| Analog Tape | Wow / Flutter | Depth 0.25 ms |
| Vinyl | Wow / Flutter | Depth 0.15 ms |

## How the settings work together

- The controls a Type hides keep their values: switching **Type** back brings them back as they were.
- For Chorus, Flanger, Vibrato and Wow / Flutter, the pitch wobble grows with both **Depth** and **Rate**: a fast Rate needs a small Depth (**Alien 2**: 7 Hz, 0.4 ms), a slow one can take more (**Underwater**: 0.3 Hz, 1.5 ms).
- **Delay** sets the character of Chorus and Flanger: around 1 ms, a sweeping flanger; from about 15 ms, separate voices (a chorus, a doubled voice).
- **Wow / Flutter** has no Rate: its two speeds are fixed, **Depth** alone sets how worn the tape sounds. **Ring** has no Rate either: **Freq** is its only speed.
- On a stereo track, Chorus and Flanger move the right channel a quarter of a cycle ahead of the left: a wider, moving image. Vibrato, Tremolo, Ring and Wow / Flutter are the same on both channels.
- The movement follows the timeline: the same at every run, after a Continue and after a live seek.

## Cinematic uses

- Old recordings: **Gramophone** (**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape** and **Vinyl** (**Processing**) use **Wow / Flutter** from 1.2 ms (a worn gramophone) down to 0.15 ms (a good record), with noise and a [Device](#doc/guides/device) or a [Tone](#doc/guides/tone). **Memory** (**Creative**: 0.8 ms) gives a remembered voice the same instability.
- Robots and creatures: **Robot** (Ring 50 Hz, Mix 80 %, then a short [Echo](#doc/guides/echo)), **Cyborg** (Ring 55 Hz), **Monster** (Ring 35 Hz, Mix 30 %, after a [Pitch Shift](#doc/guides/pitch_shift) down), **Alien** (a ring at 380 Hz and a fast vibrato, after a pitch shift up), **Android** (a slow flanger, Delay 1.5 ms).
- Dreams and the supernatural: **Ghost** and **Dream** (a slow chorus, Mix 50 %), **Telepathy** (3 voices), **Hallucination** (a vibrato), **Inner Voice** (a faint chorus, Mix 15 %).
- **Double Voice** (**Creative**): one chorus voice 25 ms late, slowly moving, plus a few cents of pitch shift: the same actor twice.
- **Underwater** (**Space**): a slow vibrato after a dark room.

## Limitations

- **Flanger** has no feedback: a gentle sweep, not the strong resonant "jet" of a hardware flanger.
- **Ring** at **Mix** 100 % leaves nothing of the original voice, only its shifted copy: blend it (the factory profiles use 25 to 80 %).
- The movement is always a smooth, regular wave (a sine): no other shape, no tempo sync, no random movement. Chorus voices only differ by their place in the cycle.
- Vibrato and Wow / Flutter make the sound slightly late (Vibrato at least 0.5 ms, Wow / Flutter about 2 ms or more): inaudible on its own, but noticeable if you blend the same voice unprocessed on another track.
- There is no **Extend**: the few milliseconds that run past the end of the audio are cut, with a 10 ms fade.
- Live and run sound the same.
