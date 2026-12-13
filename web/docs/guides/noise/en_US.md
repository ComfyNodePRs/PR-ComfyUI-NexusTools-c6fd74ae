# Noise

Noise adds a sound of its own on top of the input: radio static, tape hiss, vinyl crackle, mains hum, a phone's interference buzz, a feedback howl, a ringing tone or a low engine rumble. It never removes noise.

In the **FX Loader - NexusTools**, open the **FX** tab (or type its name in the search field) and click **Noise**: it is added at the end of the **CHAIN**. Many factory presets already use it, often two or three times (**Presets** tab, [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); you hear them live while you move them. The **?** of its row in the FX tab, or at the right end of the strip's FX tab row, opens this page.

## When to use it

- The background of a transmission or an old medium: static on a radio, hiss on tape or FM, crackle on a record or an old phone line.
- Electrical problems: mains hum, the buzz of a mobile phone near a speaker, a PA feedback howl.
- Subjective sound: a tinnitus ring after an explosion, a high tone for hearing loss.
- A vehicle or cabin bed: Rumble.
- Removing noise from a recording: use [Gate / Expander](#doc/guides/gate_expander) instead. Dropouts or a dying signal: [Signal](#doc/guides/signal). Squelch bursts and roger beeps: [Radio Events](#doc/guides/radio_events).

## Settings

- **Profile**: **Default**, then the settings Noise has in the factory presets, named after them, with a number when a preset uses it more than once (CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... 39 in all), then your own presets. Moving a control adds "· Modified" to the profile name. **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (default Static): what is added. The controls the chosen Type does not use are greyed out (their values are kept).
- **Static**: radio static, a rushing noise between 300 Hz and **Color**.
- **Hiss**: a bright hiss between 2.5 and 12 kHz (tape, FM, an open line).
- **Crackle**: random clicks and pops, **Density** per second (a record, an old phone line).
- **Hum**: mains hum, a low tone at **Freq** plus five higher overtones (50 Hz in Europe, 60 Hz in North America; 400 Hz on aircraft).
- **Interference**: the 217 Hz buzz an older (GSM) mobile phone makes in a nearby speaker, switching on and off at random in 0.7 s steps.
- **Feedback**: a howl at **Freq**, with a slight wobble, that grows while the input is louder than **Threshold**.
- **Tone**: a pure tone (a sine wave) at **Freq**, steady or fading (**Fade**): a ring, a test tone, a TV line whistle.
- **Rumble**: a deep, slowly swelling rumble between 20 and 90 Hz (an engine, a cabin, wind on a microphone).
- **Level** (-90 to 0 dBFS; default -40 dB): the added sound's level, whatever the input's. dBFS counts down from 0, the highest level digital audio can hold. Level is the noise's average loudness (its RMS level); for Crackle and Feedback, it is their peak. **Higher**: more noise. A noise bed under dialogue usually sits between -60 and -40 dB; crackle peaks between -26 and -14 dB.
- **Color** (500 Hz to 16 kHz; default 6 kHz; Static only): Static's highest frequency. **Lower**: darker, rounder, like AM or a cheap radio. **Higher**: brighter, harsher.
- **Freq** (Frequency; 20 Hz to 20 kHz; default 50 Hz; Hum, Feedback and Tone): Hum's mains frequency, or the pitch of the howl or the tone. Feedback usually sits between 2 and 4 kHz; a tinnitus between 4 and 8 kHz.
- **Density** (0.1 to 100 per second; default 10/s; Crackle only): how many clicks per second. **Lower**: sparse pops. **Higher**: a dense, frying crackle.
- **Follow** (0 to 100 %; default 0 %; all Types except Feedback): how much the noise plays only while the input is above **Threshold**. 0 %: all the time, in the pauses too. 100 %: only under the sound, silent in the pauses (like a noise that comes with the transmission).
- **Threshold** (-80 to 0 dB; default -45 dB; shown for Feedback, or when Follow is above 0 %): with Follow, the input level that counts as sound. With Feedback, the input level where the howl starts; it reaches its full Level about 12 dB above. **Lower**: the noise plays, or the howl starts, on quieter words.
- **Fade** (Off, 0.05 to 60 s; default Off; Tone only): the tone fades from the start of the strip's timeline; after Fade seconds it is about 9 dB down, and it keeps fading. Off: steady.
- **Seed** (0 to 9999; default 1; Static, Hiss, Crackle, Interference and Rumble): which random pattern is played (for Interference, only its on and off steps). The same Seed always gives exactly the same noise; another Seed gives another, equally random pattern of the same kind. Hum, Feedback and Tone are not random and have no Seed.

## How the settings work together

- Noise is added to the input, it does not process it: the input passes unchanged, and the added sound has its own fixed level. Lower the noise with **Level**, not with the strip's fader (that lowers the voice too).
- Its place in the chain matters. After [Device](#doc/guides/device), the noise keeps its full range, as noise on the line. Before Device, it is filtered and distorted with the voice, as noise in the room picked up by the microphone (the Aircraft Radio preset puts its Rumble before the Device).
- Several Noise effects can be stacked (static plus crackle plus hum). Two of the same Type with the same Seed play exactly the same noise: give them different Seeds.
- Static, Hiss, Crackle and Rumble are different in each channel of a stereo track (a wide noise); Hum, Interference and Tone are the same in both channels.

## Cinematic uses

- CB radio: the **CB Radio** preset stacks Static (-40 dB, Color 4 kHz), Crackle (-24 dB, 6/s) and a faint 1.65 kHz Tone after a [Device](#doc/guides/device).
- Old record: **Vinyl** (Crackle -22 dB) and **Vinyl 2** (Hiss -60 dB); **Gramophone** uses denser crackle (14/s, -16 dB).
- Phone buzz in a meeting: the **Interference** profile (-36 dB).
- Microphone feedback during a speech: **Feedback** (2.6 kHz, Threshold -35 dB, Level -24 dB): the howl comes on the loudest words.
- After an explosion: **Tinnitus** (Tone 6.8 kHz, -28 dB, Fade 4 s), with the voice dulled by [Tone](#doc/guides/tone).
- Inside a car or a plane: Rumble, as in **Car Interior** (-48 dB) or **Aircraft Cabin** (-40 dB).
- Old TV: **Vintage TV** (60 Hz Hum) and **Vintage TV 2** (a 15.734 kHz Tone, the line whistle of an NTSC set).

## Limitations

- The noise is generated, not recorded: it is a convincing texture, not a field recording of a real device.
- Feedback is a synthetic howl: it follows the input's level and never exceeds its Level, so it cannot run away like a real one between a microphone and a loudspeaker.
- The patterns and Tone's Fade count from the start of the audio the strip processes (its timeline), not from where playback starts: every run, every Continue and every jump to another point while playing live gives the same noise at the same moment.
- The noise follows the strip's regions, never the audio's level: it plays throughout each region (a silence in it included) and over the whole strip without a region, a silent one too; it stops outside the regions and where the strip's audio ends, as reverb tails ring on. It adds no tail of its own and no delay.
