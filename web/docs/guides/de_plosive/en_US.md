# De-Plosive

De-Plosive reduces microphone **pops**: the bursts of air a "p" or a "b" pushes into a microphone, heard as a dull thump at the start of
a word. It listens for each pop and treats only that moment; everywhere else the audio is not changed at all. It is meant for speech
and dialogue.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search
field) and click **De-Plosive**: it is added at the end of the **CHAIN**. No factory preset of the
[catalogue](#doc/guides/fx_catalogue) uses it. Its settings are in the **FX** area of the strip the FX Loader is connected to, on the
[Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You
hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open
this page.

## When to use it

- A voice recorded close to the microphone, or without a pop filter: the thumps on "p", "b" and similar sounds.
- Before a [Compressor](#doc/guides/compressor) or a boost, which would make the pops louder.
- Not for a rumble or a low hum that lasts: it only acts on pops. Not for background noise between phrases: that is the
  [Gate / Expander](#doc/guides/gate_expander).

## Settings

![The De-Plosive tab of a Mixer strip's FX area, Balanced profile](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile**: the factory profiles **Mild**, **Balanced** (the default) and **Strong**, then your own saved presets. Choosing one sets
  the three values below. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the
  Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Sensitivity** (0 to 100 %, by 1 %; default 50 %): how easily a pop is detected. **Higher**: weaker pops are caught too, and a few
  strong low sounds that are not pops may be treated as well. **Lower**: only the clearest pops are treated.
- **Strength** (0 to 100 %, by 1 %; default 50 %): how far each detected pop is turned down: 18 dB at 50 %, 36 dB at 100 %. **Higher**:
  the thump is removed more fully. **Lower**: it is only softened. 0 % changes nothing.
- **Freq. Limit** (Frequency Limit; 80 to 350 Hz, by 5 Hz; default 250 Hz): during a pop, everything below this frequency is turned
  down. **Higher**: more of the thump goes, but the start of the word also loses more of the voice's low body and can sound thin.
  **Lower**: the voice stays fuller, but the upper part of the thump remains.

| Profile | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## How the settings work together

- Sensitivity decides **which** moments are treated; Strength and Freq. Limit decide **how much**. Each treatment is short: the cut
  is held 15 ms, then fades out over about 30 ms.
- A pop is detected as a sudden jump in the deepest bass (around 20 to 60 Hz, below the voice itself). A low sound that lasts more than
  120 ms is not a pop and is left alone.
- Start with **Balanced**. If a pop remains, raise Strength first, then Freq. Limit, then Sensitivity.

## Cinematic uses

- Close-miked narration or voice-over: **Balanced**, first in the chain, before the tone and the compression.
- A whispered or intimate voice very close to the microphone: **Strong**.
- A recording with only light pops, where the voice's body matters: **Mild**.

## Limitations

- It looks 10 ms ahead: it reads the sound slightly before it plays it, to catch the very start of each pop. So, while the Mixer plays,
  the strip it is on is 10 ms late; the Mixer delays the other tracks by the same amount, so everything stays in sync. The run's
  outputs are not delayed at all. The delay stays when De-Plosive is turned **OFF**, so switching it never shifts the track.
- The strongest pops, and pops recorded very close to the microphone, are reduced but not always removed, especially when they start
  very suddenly.
- While a pop is being reduced, the sound just around the Frequency Limit can dip briefly.
- A voice that starts at full level straight after digital silence (a hard cut, with no fade) can be taken for a pop. A short fade-in
  avoids it.
- The channels of a stereo track are treated together: a pop on one side reduces both.
