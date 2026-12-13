# Tone

Tone is a quick tone shaper for voices: it removes rumble, adds body or air, cleans up boxiness and brings a voice forward. It has its own filters and never changes the strip's [EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx).

In the **FX Loader - NexusTools**, open the **FX** tab (or type its name in the search field) and click **Tone**: it is added at the end of the **CHAIN**. Many factory presets already use it (**Presets** tab, [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); you hear them live while you move them. The **?** of its row in the FX tab, or at the right end of the strip's FX tab row, opens this page.

## When to use it

- Dialogue clean-up before a compressor: a Low Cut against rumble and handling noise, a little less Mud for a clearer voice.
- A broadcast or trailer voice: more Warmth and Presence, a touch of Air.
- A muffled or dull character (a dream, an inner voice, hearing loss): Air and Presence turned down.
- A precise correction at a frequency of your choice: use the strip's EQ instead; Tone's frequencies are fixed.
- A telephone, radio or loudspeaker sound: use [Device](#doc/guides/device), which also cuts the lows and highs and adds the device's resonances and distortion.

## Settings

- **Profile**: **Default**, then the settings Tone has in the factory presets, named after them (Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), then your own presets. Moving a control adds "· Modified" to the profile name. **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets). The Default is not neutral: Low Cut 80 Hz, Warmth +2 dB, Mud 0 dB, Presence +3 dB, Air +2 dB, Output 0 dB.
- **Low Cut** (Off, 1 Hz to 1 kHz; default 80 Hz): removes the sound below this frequency, gradually (12 dB per octave: 12 dB quieter at half the frequency). **Higher**: thinner, less rumble and boom; above 300 Hz, a small, telephone-like voice. **Lower** / Off: the full low end. 60 to 120 Hz is usual for dialogue.
- **Warmth** (-12 to +12 dB; default +2 dB): raises or lowers everything below about 150 Hz (a "low shelf"). **Higher**: fuller, deeper, closer (the "radio voice"). **Lower**: lighter, thinner.
- **Mud** (-12 to +12 dB; default 0 dB): raises or lowers a band centered on 350 Hz (a "bell": strongest at that frequency, less and less around it). **Lower** (negative): clearer, less boxy or "cardboard". **Higher**: thicker, muffled. -2 to -3 dB is a common dialogue clean-up.
- **Presence** (-12 to +12 dB; default +3 dB): a bell centered on 4 kHz, where speech is most intelligible. **Higher**: more forward and easier to understand, harsh if pushed. **Lower**: further back, softer, duller.
- **Air** (-12 to +12 dB; default +2 dB): raises or lowers everything above about 11 kHz (a "high shelf"). **Higher**: brighter, breathier, more open. **Lower**: darker, muffled, older.
- **Output** (-24 to +24 dB; default 0 dB): a gain after the tone shaping. Boosts make the sound louder: lower Output by about the boost you added to get back to the level you had before.

## How the settings work together

- The order is fixed: Low Cut, then Warmth, Mud, Presence, Air, then Output. Each band works on its own frequencies, so they barely interact.
- With Low Cut Off and every gain at 0 dB, the sound is unchanged.
- Boosts also push the next effects harder: a compressor works more, a limiter catches more peaks.
- In the Processing presets, Tone comes first, before a compressor and a limiter: the compressor then reacts to the shaped voice.

## Cinematic uses

- Clean dialogue: the **Clean Dialogue** profile (Low Cut 80 Hz, Mud -2 dB, Presence +1.5 dB), or **Cinema Dialogue** for a little more weight and air.
- Trailer or radio announcer: **Movie Trailer** or **Radio Announcer** (Warmth +4 to +6 dB, Presence +2.5 to +3 dB, Air +2 dB), followed by a compressor.
- Intimate voice: **ASMR** (Low Cut 40 Hz, Warmth +4 dB, Air +5 dB).
- Muffled hearing: **Hearing Loss** (Presence -6 dB, Air -12 dB), then [Device](#doc/guides/device) and a ringing tone from [Noise](#doc/guides/noise).
- Behind a window: **Behind Glass** (Low Cut 250 Hz) after [Perspective](#doc/guides/perspective).

## Limitations

- The five frequencies and the Low Cut's steepness are fixed: you cannot move a band or make it narrower or wider. The strip's EQ can.
- It shapes all of the sound the same way, loud or quiet: it cannot tame harsh "s" sounds only when they occur, nor remove noise.
- In audio with a low sample rate (below about 24 kHz), Air moves down to 45 % of the sample rate, the highest it can reach there.
- It adds no delay and no tail; the live sound and the run give the same result.
