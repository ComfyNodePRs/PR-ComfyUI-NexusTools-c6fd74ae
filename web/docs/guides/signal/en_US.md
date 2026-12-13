# Signal

Signal damages the transmission itself: the voice drops out, fades in and out, loses packets, stutters in digital glitches, dies away for good, or comes in as a radio is being tuned.

In the **FX Loader - NexusTools**, open the **FX** tab (or type its name in the search field) and click **Signal**: it is added at the end of the **CHAIN**. The Transmission presets and several Device presets already use it (**Presets** tab, [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); you hear them live while you move them. The **?** of its row in the FX tab, or at the right end of the strip's FX tab row, opens this page.

## When to use it

- A radio or a phone call with bad reception: short dropouts, slow fading, lost packets.
- A digital failure: stutters and crunchy glitches, a video call breaking up.
- A story moment: the signal is lost at a precise time, or a voice emerges from the noise as a radio is tuned in.
- The cut lows and highs, distortion and lo-fi color of the device: use [Device](#doc/guides/device). Static, hiss or hum: [Noise](#doc/guides/noise). Squelch and roger beeps at the end of a transmission: [Radio Events](#doc/guides/radio_events).

## Settings

- **Profile**: **Default**, then the settings Signal has in the factory presets, named after them (CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), then your own presets. Moving a control adds "· Modified" to the profile name. **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (default Dropout): what happens to the transmission. The controls the chosen Type does not use are greyed out (their values are kept).
- **Dropout** (Rate, Length, Depth, Seed): the sound falls away for short moments, at random: on average **Rate** dropouts per second, each **Length** long, falling by **Depth**.
- **Fading** (Rate, Depth, Seed): the level wanders slowly and smoothly, as on a distant AM or shortwave station. **Rate** new levels per second, each a random level between 0 dB and minus **Depth**.
- **Packet Loss** (Length, Loss, Seed): the choppy, robotic break-up of a mobile or internet call. Such calls send the voice in short pieces (packets), here **Length** long; some of them are lost. A lost packet is replaced by the one before it, at half level (6 dB down); a second lost packet in a row is silent.
- **Glitch** (Rate, Length, Seed): on average **Rate** times per second, a stretch of **Length** stutters: its first quarter repeats four times, with a coarse, crunchy grain.
- **Signal Lost** (At, Seed): over the 0.8 s before **At**, more and more 30 ms bits of sound drop out; from **At** to the end there is nothing at all.
- **Radio Tuning** (At, Noise, Seed): from the start, the voice is thin (only 700 Hz to 2.2 kHz), under static and a whistle sliding down in pitch, at **Noise** level; it clears smoothly and is fully clean at **At**. Its static and whistle follow the strip's regions, as [Noise](#doc/guides/noise#limitations)'s.
- **Rate** (0.05 to 10 per second; default 0.5/s; Dropout, Fading, Glitch): how often. **Higher**: more frequent dropouts or glitches, a faster, more nervous fading. **Lower**: rare events, a slow drift.
- **Length** (5 to 1000 ms; default 80 ms; Dropout, Packet Loss, Glitch): how long one dropout, one packet or one glitch lasts. 20 ms is a typical voice packet; 50 to 200 ms gives clearly audible holes or stutters.
- **Depth** (0 to 90 dB; default 60 dB; Dropout, Fading): how far the level falls. 60 dB and more: the sound is gone. 3 to 6 dB: a gentle wobble; 12 to 20 dB: a clearly unstable signal.
- **Loss** (0 to 50 %; default 5 %; Packet Loss only): how many packets are lost. After a lost packet the next one is often lost too, so a little more is lost in all (about 7 % at 5 %, 14 % at 10 %). 1 to 3 %: an occasional hiccup; 10 % and more: a call breaking up.
- **At** (0 to 600 s; default 3.5 s; Signal Lost, Radio Tuning): when the signal is gone, or when the radio is tuned in, in seconds from the start of the strip's timeline.
- **Noise** (-60 to 0 dB; default -20 dB; Radio Tuning only): the level of the whistle and the static. **Lower**: the voice comes through earlier and cleaner.
- **Seed** (0 to 9999; default 1; every Type): which random pattern is played: where the dropouts fall, which packets are lost, the fading curve, the static. The same Seed always gives exactly the same pattern; another Seed gives another, equally random one.

## How the settings work together

- Rate and Length together set how much is hit: Dropout and Glitch hit about Rate × Length of the time (0.5/s × 80 ms = 4 % of the time). When Rate × Length reaches 1, every stretch is hit.
- Dropout and Signal Lost fade over 3 ms at their edges, so they do not click. Packet Loss and Glitch switch at once, so their edges can click, as real digital errors do.
- Packet Loss repeats what came just before: on a held vowel it sounds smooth, on speech it sounds robotic.
- Place Signal after [Device](#doc/guides/device) so that the holes cut the device's sound, and before [Noise](#doc/guides/noise) if the static must go on through the holes (the Bad Reception preset: Device, two Signals, then Noise).
- Several Signal effects can be stacked (Fading plus Dropout). Two of the same Type with the same Seed hit at the same moments: give them different Seeds.

## Cinematic uses

- A distant radio: the **Signal Fading** profile (Fading, 0.35/s, 18 dB), or **AM Radio** (0.25/s, 3 dB) for a gentle drift.
- A walkie-talkie at the edge of range: **Bad Reception** (Fading 12 dB) with **Bad Reception 2** (Dropout, 60 ms, 40 dB).
- A video or mobile call breaking up: **Packet Loss** (20 ms, 12 %); **Mobile Phone** (3 %) for occasional hiccups.
- A corrupted transmission: **Digital Glitch** (1.5/s, 140 ms).
- The signal dies at a key moment: **Signal Lost** (At 3.2 s) with static from [Noise](#doc/guides/noise) that goes on after it.
- A voice found on the dial: **Radio Tuning** (At 1.8 s).

## Limitations

- It imitates what you hear when a transmission fails; it does not simulate a real network or a real phone codec.
- The patterns count from the start of the audio the strip processes (its timeline), not from where playback starts: every run, every Continue and every jump to another point while playing live gives the same result at the same moment.
- It adds no delay and no tail; the live sound and the run give the same result.
