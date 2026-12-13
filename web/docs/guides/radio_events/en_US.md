# Radio Events

Radio Events adds the sounds a two-way radio makes around each line of dialogue: the click of the talk button, the noise burst of the receiver, beeps, your own sound files, and a soft hiss under the voice. It does not change the voice itself: for the narrow, distorted radio voice, use a [Device](#doc/guides/device) before it.

The words you will meet on this page:

- **Transmission**: one stretch of speech sent over the radio, from the moment the talk button is pressed to the moment it is released.
- **Push-to-talk (PTT)**: the radio's talk button. Pressing and releasing it makes a short click.
- **Squelch**: the circuit that keeps a receiver silent while nobody talks. When a signal arrives or leaves, it opens or closes with a short burst of noise.
- **Roger Beep**: the beep some radios send when the talk button is released, to say "over". CB radios each have their own.
- **Courtesy tone**: the beep a repeater (a relay station that rebroadcasts the radio) sends after a speaker stops, to say the channel is free.
- **Carrier**: the radio signal itself. Here, the faint hiss of an open channel while someone transmits.

In the **FX Loader - NexusTools** node, open the **FX** tab of the library (or type its name in the search field) and click **Radio Events**: it is added at the end of the **CHAIN**. You can also add a factory preset that uses it (**Presets** tab, see the [catalogue](#doc/guides/fx_catalogue)). Its settings are edited in the **FX** area of the strip the FX Loader is connected to: a [Mixer](#doc/nodes/NexusTools_Mixer) track or Master, or a [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) strip. Everything is heard live while you move it. The **?** of its row in the FX tab, and the **?** at the right end of the strip's FX tab row, open this page.

## When to use it

- Walkie-talkie, CB, police, military or intercom dialogue: the clicks and beeps tell the listener "this is a radio". Put it after a [Device](#doc/guides/device) that gives the voice its radio sound, as the Device presets do.
- Dialogue cut into Mixer regions or separate lines: each line becomes one transmission with its own start and end sounds (**Trigger** = **Sample Boundaries**).
- One long recording with natural pauses (room tone between phrases): **Trigger** = **Speech Detection** finds the phrases by their loudness.
- A Roger Beep or courtesy tone as a "message over" cue in a sci-fi or game scene.
- Not for the radio voice itself (narrow, distorted): that is [Device](#doc/guides/device). Not for a steady hiss or hum: that is [Noise](#doc/guides/noise). Not for dropouts, glitches or tuning: that is [Signal](#doc/guides/signal).

## Settings

In the Mixer and Voice Changer FX area, **Simple** shows the essential settings (**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**) and **Advanced** shows them all. A hidden setting keeps its value and still applies (see [FX controls](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, then the settings the factory presets give it, named after them: **Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception**; then your own saved presets. Moving a control shows the profile as modified (for example **CB Radio · Modified**, or **Custom**). **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).

### Finding the transmissions

- **Trigger** (default **Sample Boundaries**): how the effect decides where a transmission starts and ends.
  - **Sample Boundaries**: a transmission is each stretch of audio between two digital silences. Digital silence means the samples are at zero, or almost: what Mixer regions leave between them, or true silence between lines. A pause that still contains room tone does not end a transmission.
  - **Speech Detection**: a transmission is each phrase louder than **Threshold** (loudness measured over 10 ms). It ends **Hold** after the last loud moment. A burst of 50 ms or less is ignored.
- **Silence** (Sample Boundaries; -120 to -40 dB; default -90 dB): how quiet the audio must be to count as digital silence. **Higher**: quiet passages (a faint tail, very low noise) count as silence too, so transmissions end earlier and split more often. **Lower**: only true digital silence ends a transmission.
- **Min Gap** (Sample Boundaries; 50 to 300 ms; default 300 ms): the shortest silence that separates two transmissions. **Higher**: short gaps are bridged, so there are fewer transmissions. **Lower**: every short silence starts a new transmission, with its own clicks and beeps.
- **Threshold** (Speech Detection; -80 to 0 dB; default -42 dB): how loud a sound must be to count as speech. **Higher**: only loud phrases count, soft words may be missed. **Lower**: breaths and background noise may count too.
- **Hold** (Speech Detection; 50 to 2000 ms; default 450 ms): how long a pause must last to end the transmission. **Higher**: one transmission covers several phrases, and the end sounds come later after the last word. **Lower**: every short pause ends the transmission.

### Start sounds

- **PTT Press** (Push-To-Talk Press; Off / On; default On): the click of the talk button, 0.12 s before the transmission.
- **Squelch In** (Off / On; default Off): an 80 ms noise burst as the receiver opens, just before the transmission.
- **Intro Beep** (Off / On; default Off): a 250 ms beep that ends just before the transmission. Its pitch is 2.5 times **Beep Freq**.
- **Start File** (default None): your own start sound, an audio file from ComfyUI's input folder (the same list as Load Audio, mixed to mono). It ends where the transmission starts. **None**: no file.

### End sounds

Turning on any end sound, or choosing another Roger Beep, also turns **Extend** on, so that the end sounds of the last line are heard in full.

- **Roger Beep** (default **Generic Two-Tone**): the beep at the end of the transmission.
  - **Off**: no beep.
  - **Generic Two-Tone**: two 70 ms tones, at **Beep Freq** then 1.6 times higher.
  - The beep of one of 20 real CB sets, rebuilt from an analysis of its recording (its pitch, its sweeps, its tone colour and its length): **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release** (Off / On; default On): the click of the talk button being released, just after the Roger Beep.
- **Squelch Tail** (Off / On; default Off): the 230 ms noise burst of the receiver closing when the signal drops, after the release click.
- **Courtesy** (Off / On; default Off): a repeater's courtesy tone, two 100 ms tones (800 Hz then 600 Hz), 0.35 s after the other end sounds.
- **End File** (default None): your own end sound, an audio file from ComfyUI's input folder, played after all the other end sounds.

### Level, beeps and hiss

- **Level** (-60 to 0 dB; default -16 dB): the loudness of all the start and end sounds. **Higher**: louder clicks and beeps. **Lower**: discreet ones under the voice.
- **Beep Freq** (Beep Frequency; active when **Intro Beep** is on or **Roger Beep** is **Generic Two-Tone**; 300 to 3000 Hz; default 1000 Hz): the pitch of the Intro Beep and of the generic Roger Beep. **Higher**: a sharper, thinner beep. **Lower**: a duller one.
- **Roger Level** (active when **Roger Beep** is not Off; -24 to +6 dB; default 0 dB): the Roger Beep's loudness compared with the other sounds; 0 dB = the same as **Level**.
- **Roger Pitch** (active when **Roger Beep** is not Off; -12 to +12 st; default 0 st): moves the Roger Beep up or down in semitones (st; 12 semitones = one octave). 0 = as recorded (a CB set) or at **Beep Freq** (generic).
- **Roger Length** (active when **Roger Beep** is not Off; 25 to 400 %; default 100 %): makes the Roger Beep longer or shorter without changing its pitch. 100 % = as recorded (a CB set) or 70 ms per tone (generic). **Higher**: a slower, longer beep. **Lower**: a quick chirp.
- **Carrier** (-90 to -20 dB; default Off): a soft hiss (no highs above 5 kHz) that plays only during each transmission, like an open channel. **Off** at -90 dB. Around -48 to -36 dB: clearly audible under the voice (the presets use -46, -48 and -36 dB).
- **Seed** (0 to 9999; default 1): another random variation of the clicks, the squelch bursts and the hiss.
- **Extend** (Extend Duration; Off / On; default On): keeps the end sounds that come after the end of the audio. On a Mixer track or the Master, the timeline grows until they finish; live, the playback goes on until they finish. **Off**: the timeline is kept, and an end sound that runs past the end is faded out.

## How the settings work together

- First the transmissions are found (**Trigger** and its two controls). Then each one gets its start sounds before it and its end sounds after it. Start and end sounds can be combined freely.
- The transmissions are found in the audio as it enters the FX chain. So a [Noise](#doc/guides/noise) or [Signal](#doc/guides/signal) placed before Radio Events never hides a gap or creates a false one: the noise plays all the time, but the clicks and beeps follow the lines of the original audio.
- With **Sample Boundaries**, the start sounds come in this order: **Start File** (ends at the start), **Intro Beep** (ends 20 ms before), **PTT Press** (0.12 s before), **Squelch In** (0.09 s before). None of them begins more than 0.35 s before the transmission (a longer Start File overlaps the voice), nor before the end of the previous transmission.
- With **Speech Detection**, all the start sounds begin at the detected start of the phrase, so they overlap its first moment, and the end sounds start **Hold** after the last loud moment.
- The end sounds follow each other: **Roger Beep**, **PTT Release** (10 ms later), **Squelch Tail**, **Courtesy** (0.35 s later), **End File**.
- **Level** sets all the start and end sounds; **Roger Level** raises or lowers the Roger Beep on top of it. **Carrier** has its own level.
- **Extend** is turned on for you by the end sounds, but you can turn it off again afterwards.

## Cinematic uses

- Walkie-talkie: the **Walkie-Talkie** preset (Device family): PTT Press, Generic Two-Tone with Beep Freq at 1400 Hz, PTT Release, Squelch Tail and a carrier at -46 dB.
- CB trucker: the **CB Radio** preset uses the **President Lincoln** Roger Beep. Try another set, then **Roger Pitch** and **Roger Length** to make it your own.
- Police dispatch: **Police Radio** (PTT Press, PTT Release, Squelch Tail, no beep, and a light hiss while it transmits: **Carrier** -44 dB); **Police Radio in Office** adds a room.
- Military: **Military Radio** (PTT Press, Squelch In, PTT Release). A pilot or an astronaut: **Helmet Comms** (Intro Beep and Generic Two-Tone with Beep Freq at 1010 Hz, no clicks).
- Repeater or ham radio: **Repeater Courtesy Tone** (Squelch Tail, then the courtesy tone).
- Bad reception: **Walkie Bad Reception** (Signal fading and dropouts before Radio Events, carrier at -36 dB).
- Branded sounds: **Custom Start and End**, then choose a **Start File** and an **End File** from your input folder.

## Limitations

- Live, the effect listens 0.35 s ahead so that the start sounds can play before the voice, as in a run: what you hear starts 0.35 s after Play (0.7 s with two Radio Events in one chain). The playhead shows what you hear, and with **Loop** the next pass starts only once the end sounds have played.
- The end sounds of the last line need **Extend** when the audio ends right after it. In the Voice Changer, the voice sent to the conversion keeps its length (an end sound past its end is faded out there); the section's own output and playback keep the whole tail.
- **Sample Boundaries** needs real digital silence (at or below **Silence**, longer than **Min Gap**). A recording with room tone between lines counts as one single transmission: use **Speech Detection**, or cut it into regions.
- The CB Roger Beeps are rebuilt from an analysis of the pitch and loudness of a recording: close to the original, but not the recording itself (no recording ships with NexusTools).
- A **Start File** or **End File** must be a file of ComfyUI's input folder. If it is missing, the run stops with an error. Live, the browser loads it, and it is heard once loaded.
