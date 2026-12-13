# Cinematic FX catalogue

Ready-made sound treatments for film and video: radios and phones, rooms and places, distance and walls, creature and dream voices,
broadcast polish. The **Presets** tab of the [FX Loader](#doc/nodes/NexusTools_FxLoader) holds 131 factory presets: 123 single
treatments and 8 combinations, sorted by family. Click a preset to add it at the end of the chain, then adjust it to your shot.

- **Hover a preset** to read its tooltip: what it is for and what you hear, then the effects it is made of, in order.
- **Search**: in the **Presets** tab, type part of a preset's name or of its family. In the **FX** tab, a preset's name finds the
  effects it uses (*Walkie-Talkie* lists Device, Radio Events and Gain).

## Families

| Family | Presets |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## How a preset works

- A preset adds its effects to the chain in order, as one foldable group marked with an orange ★. Each effect in it stays separate:
  you can adjust it, turn it **OFF**, move it inside the preset or remove it, and (except Gain) give it another **Profile**. Once you
  change anything, the mark turns red and the name shows **· Modified**.
- You edit the effects' settings in the **FX** area of the strip the FX Loader is connected to (a
  [Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx) track or Master, or a Voice Changer section), where a preset's effects are framed
  together.
- A **Gain** at the end of a preset brings the result back to about the loudness of the original speech. Change it or remove it freely.
- Presets combine: add several, reorder them, or start from a **Combination**. Keep the result with **Save Chain**
  ([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Duration and synchronization

- By default the length of the audio does not change. Reverbs, echoes and radio end sounds ring on into the silence that follows, and
  fade out where the audio ends.
- **Extend** (on Space, Echo and Radio Events) keeps the whole tail instead: the Mixer track or Master, or the Voice Changer's Master,
  gets longer, live and in the run. In a Voice Changer's New voice or Original voice section, the section's own output gets longer, but the
  voice sent to the conversion keeps its length.
- The presets with a radio end sound have **Extend** on, so the last transmission's end sounds are heard after the audio.
- The start of the audio never moves: audio and video stay in sync.

## Good to know

- **Custom Start and End** needs your own sounds: choose them as **Start File** and **End File** in its Radio Events effect.
- **Anonymous** is a creative voice disguise, not a guaranteed anonymization.
- **Codec Degradation** imitates a poor digital phone line; it is not a real codec.
