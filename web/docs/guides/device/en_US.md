# Device

Device makes a sound come out of a loudspeaker or a machine: a walkie-talkie, a telephone, a megaphone, a TV, a laptop, a gramophone. It keeps only the part of the sound the device can reproduce (no deep bass, no high treble), adds the ring of its casing, its compression and distortion, and digital degradation if you want it. Film sound editors call this "futzing" a sound.

In the **FX Loader - NexusTools**, open the **FX** tab (or type its name in the search field) and click **Device**: it is added at the end of the **CHAIN**. It is the base of the Device presets and of many others (**Presets** tab, [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); you hear them live while you move them. The **?** of its row in the FX tab, or at the right end of the strip's FX tab row, opens this page.

## When to use it

- A voice heard through a phone, a radio, an intercom, a PA or a TV in the scene.
- A lo-fi or digital texture: a reduced sample rate or bit depth, telephone coding, hard clipping.
- A creative character (robot, android, memory): the Creative presets use it lightly.
- Static, hum or crackle on the line: add [Noise](#doc/guides/noise). Dropouts, fading or lost packets: add [Signal](#doc/guides/signal). Push-to-talk clicks and roger beeps: [Radio Events](#doc/guides/radio_events).
- A voice behind a wall or a door: use [Perspective](#doc/guides/perspective). A simple tone correction: [Tone](#doc/guides/tone). Warm saturation only: [Saturation / Distortion](#doc/guides/saturation).

## Settings

In the Mixer and Voice Changer FX area, **Simple** shows the essential settings (**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**) and **Advanced** shows them all. A hidden setting keeps its value and still applies (see [FX controls](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, then the settings Device has in the factory presets, named after them (Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... 35 in all), then your own presets. Moving a control adds "· Modified" to the profile name. **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Mono** (Off / On; default Off): both channels mixed into one, as from a single loudspeaker. A stereo track stays stereo, with the same sound in both channels; a sound panned to one side comes out 6 dB quieter.
- **Low Cut** (Off, 1 Hz to 2 kHz; default 300 Hz): the device's lowest frequency; the sound below it is removed. **Higher**: a smaller, thinner device (a small speaker starts around 300 to 600 Hz). **Lower**: a bigger box.
- **High Cut** (Off, 1 Hz to 20 kHz; default 3.4 kHz): the device's highest frequency; the sound above it is removed. **Lower**: duller, more muffled (a telephone stops at about 3 to 3.4 kHz, AM radio at 4.5 kHz). **Higher**: clearer, more modern.
- **Slope** (12 dB/oct or 24 dB/oct; default 24 dB/oct; active only when Low Cut or High Cut is on): how sharply the sound fades out beyond the cuts (in dB per octave). 24 dB/oct is sharper and sounds more like a real small speaker; 12 dB/oct is gentler.
- **Res. Freq** (Resonance frequency; Off, 1 Hz to 8 kHz; default 1.5 kHz) and **Res. Gain** (Resonance gain; -12 to +18 dB; default +3 dB; active when Res. Freq is on): the frequency where the loudspeaker or the casing rings, and how much. **More gain**: more honky, nasal or boxy. Around 1 kHz: a "cardboard" honk; 2 to 3 kHz: a hard, piercing radio.
- **Res. 2 Freq** / **Res. 2 Gain** (Off, 1 Hz to 8 kHz; -12 to +18 dB; default Off / 0 dB; the gain active when Res. 2 Freq is on): a second resonance, for a more complex casing.
- **Res. Q** (0.3 to 10; default 2; active when a resonance is on): how narrow the resonances are; one setting for both. **Higher**: a narrow, ringing peak. **Lower**: a broad coloring.
- **Squash** (0 to 100 %; default 40 %): the device's own compression (a radio's automatic gain, a phone's processing). **Higher**: loud and soft words come out closer in level; the sound gets denser and somewhat quieter. 0 %: none.
- **Drive** (0 to 24 dB; default 4 dB): distortion of the amplifier or loudspeaker. **Higher**: grittier, more broken, and louder. 0 dB: none.
- **Clip** (Off, -40 to -0.5 dB; default Off): every peak above this level is flattened (hard clipping). **Lower**: harsher, buzzing, overdriven, with quieter peaks. -6 dB is a strained megaphone, -18 dB a badly overloaded line.
- **Rate** (Off, 2 to 48 kHz; default Off): the sample rate of a digital device, how many times per second it measures the sound. **Lower**: fewer highs, and a grainy, metallic grit made of tones that are not in the original (aliasing, the classic "digital" sound). 16 kHz: a modern phone call; 8 kHz: an old digital radio or telephone line.
- **Bits** (Off, 1 to 16 bits; default Off): the bit depth, how finely each measure of the level is stored (16 bits is CD quality). **Lower**: more grit and noise, especially on quiet parts; 8 bits and below is clearly crushed.
- **µ-law** (Off / On; default Off): the 8-bit coding of digital telephone lines (µ-law, the G.711 standard). It adds a light grain that follows the voice; quiet parts keep more detail than with Bits at 8.
- **Output** (-24 to +24 dB; default 0 dB): a gain after the device, to match the level.

## How the settings work together

- The order is fixed: Mono, Low Cut / High Cut, the two resonances, Squash, Drive, Clip, Rate, µ-law, Bits, then Output.
- The cuts come before the distortion: Drive and Clip shape an already thin sound, as in a real small loudspeaker.
- Squash comes before Drive: it evens the level, so the distortion stays about the same on loud and quiet words.
- Squash does not bring the level back up, and Drive changes it: correct with **Output**, or with a [Gain](#doc/guides/gain) after it, as the factory presets do (their last effect is a Gain).
- Rate also removes everything above about 45 % of the reduced rate; with Rate set, High Cut only matters when it is lower.
- With Mono Off, both cuts and both resonances Off, Squash, Drive, Clip, Rate and Bits at Off or 0, and µ-law Off, the sound is unchanged.

## Cinematic uses

- Walkie-talkie: the **Walkie-Talkie** profile (Mono, 500 Hz to 3 kHz, resonances at 2.3 and 1 kHz, Squash 60 %, Drive 10 dB), with [Radio Events](#doc/guides/radio_events) for the clicks and the squelch.
- Landline call: **Vintage Telephone** (400 Hz to 3 kHz, two resonances, Drive 10 dB), or **Codec Degradation** (200 Hz to 3.6 kHz, Rate 8 kHz, µ-law) for a digital line.
- Mobile phone: **Mobile Phone** (100 Hz to 7 kHz, Rate 16 kHz), with Packet Loss from [Signal](#doc/guides/signal).
- Megaphone: **Megaphone** (600 Hz to 4.5 kHz, strong resonances, Drive 16 dB, Clip -6 dB), followed by a large [Space](#doc/guides/space).
- Old radio: **AM Radio** (120 Hz to 4.5 kHz, Squash 70 %) with Static from [Noise](#doc/guides/noise) and light Fading from Signal.
- Digital robot: **Android** (Rate 16 kHz, Bits 10) or **Cyborg** (Bits 8, Drive 4 dB).

## Limitations

- It imitates how devices sound; it does not reproduce a real phone codec (the coding a digital line uses) or a recording of a real loudspeaker.
- Rate's grit is intended: nothing filters the highs before the rate is reduced, as a clean converter would.
- It adds no delay and no tail; the live sound and the run give the same result.
