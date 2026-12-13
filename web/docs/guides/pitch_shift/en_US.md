# Pitch Shift

Pitch Shift makes a voice or a sound higher or lower without changing its duration, alone or blended with the original: demons and monsters (down), aliens and small creatures (up), a doubled voice (a few cents), a disguised voice.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search field) and click **Pitch Shift**: it is added at the end of the **CHAIN**. Several factory presets of the **Presets** tab already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- A deeper, bigger, more menacing voice (a demon, a monster, a giant): a few semitones down to an octave down.
- A higher, smaller voice (an alien, a creature, a cartoon): a few semitones up.
- Two voices at once: the original blended with a shifted copy (an octave down for a demon; a few cents for a doubled, slightly unreal voice).
- Placed in a chain before or after other effects (for instance before a ring modulator), which the strip's own **Pitch** cannot do.
- Not for a speed change: to make speech slower or faster (its duration changes, the pitch kept), use the strip's **Speed** ([Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). Not for a voice that wavers: that is the **Vibrato** of the [Modulation](#doc/guides/modulation). Not for turning one voice into another person's: that is the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Settings

- **Profile**: **Default**, then the profiles named after the catalogue presets that use it (table below), then your own saved presets. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones** (-12 to +12 st, by 1; default -3 st): the pitch change in semitones (st), the steps of a musical scale; ±12 is one octave. **Down**: deeper, bigger, darker. **Up**: higher, smaller, thinner. The duration is kept.
- **Cents** (-100 to +100 ct, by 1; default 0 ct): a fine pitch change, in hundredths of a semitone, added to **Semitones**. 10 to 30 cents with a blend: a doubled, slightly detuned voice.
- **Mix** (0 to 100 %; default 100 %; active when **Semitones** or **Cents** is not 0): how much of the shifted voice is heard, blended with the original. **100 %**: the shifted voice only. **About 50 %**: two voices at once, the original and the shifted one. **0 %**: the original only.

| Profile | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## How the settings work together

- The shift is **Semitones** + **Cents** / 100. When the total is 0 (for instance -1 st and +100 ct), the effect passes the sound through untouched and **Mix** does nothing.
- The formants (the resonances of the throat and mouth that give a voice its character) move with the pitch: down, the voice also sounds bigger, like a larger person; up, smaller, like a child or a cartoon. It is not the same person speaking higher or lower, and this cannot be corrected.
- Two Pitch Shifts in a row: the second one shifts everything the first one gives, the original included. The **Demon** preset (-12 st at 45 %, then -5 st at 50 %) layers the original with voices 5, 12 and 17 semitones down.
- With a blend (**Mix** below 100 %), the shifted voice and the original are kept in time with each other, live and in a run.

## Cinematic uses

- **Demon** (**Creative**): two Pitch Shifts (-12 st at 45 %, then -5 st at 50 %), a [Saturation](#doc/guides/saturation), a [Tone](#doc/guides/tone) and a large [Space](#doc/guides/space). **Demon in Cathedral** (**Combination**) puts it in a cathedral.
- **Monster** (-7 st, 85 %) before a low ring modulator ([Modulation](#doc/guides/modulation)); **Cyborg** (-3 st, 50 %) before a ring modulator, a [Device](#doc/guides/device) and a short [Echo](#doc/guides/echo).
- **Alien** (+5 st, 50 %) before a ring modulator and a fast vibrato.
- **Double Voice** (+18 ct, 50 %) before a one-voice chorus; **Hallucination** (+30 ct, 40 %) in a dreamlike chain.
- **Slow Motion** (-5 st, 100 %): a deeper voice as in a slowed-down shot, then a [Tone](#doc/guides/tone) and a large [Space](#doc/guides/space); the duration does not change.
- **Anonymous** (-4 st, 100 %) followed by a [Device](#doc/guides/device) and a [Tone](#doc/guides/tone): a creative voice disguise, not a guaranteed anonymization (a voice can still be recognized).

## Limitations

- The pitch is changed by cutting the sound into short overlapping pieces and playing them faster or slower (the Voice Changer's method). Large shifts, especially upward, can sound grainy, phasey or slightly "doubled" on consonants and transients; music, noise and several voices at once suffer more than a single voice.
- Live, it uses the Voice Changer's live pitch engine, which delays the sound by about 30 to 60 ms (more for shifts down); the Mixer keeps its tracks together. A run gives a result close to, but not sample-identical with, what you heard live.
- There is no **Extend** and no tail: the duration never changes.
