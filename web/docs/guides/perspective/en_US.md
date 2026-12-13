# Perspective

Perspective places the sound in the scene: close to the microphone or far away, behind a door, a wall or glass, through a mask or a helmet, heard by one ear, approaching, moving away or passing by. A moving source can have its Doppler effect: the pitch rises while it comes closer and falls while it moves away, like a passing siren. Perspective changes the level, the highs, the bass and the timing the way distance and obstacles do; it adds no room (no reverb).

In the **FX Loader - NexusTools** node, open the **FX** tab of the library (or type its name in the search field) and click **Perspective**: it is added at the end of the **CHAIN**. You can also add a factory preset that uses it (**Presets** tab, see the [catalogue](#doc/guides/fx_catalogue)). Its settings are edited in the **FX** area of the strip the FX Loader is connected to: a [Mixer](#doc/nodes/NexusTools_Mixer) track or Master, or a [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) strip. Everything is heard live while you move it. The **?** of its row in the FX tab, and the **?** at the right end of the strip's FX tab row, open this page.

## When to use it

- A character off-screen, across the street or at the back of the set: **Distance** with **Level** and **Air** makes them quieter and duller, "further away".
- A voice in the next room, behind a door or a window, outside a car: the occlusion controls (occlusion: an obstacle between the source and the listener; **Occl. LP**, **Occl. Loss**, the resonance).
- A voice through a gas mask, a space helmet or under a blanket: a gentle occlusion with a resonance.
- A close, intimate voice (voice-over, ASMR, podcast): **Proximity** adds the bass of a microphone used close up.
- A car, a drone or a character that approaches, moves away or passes by: **Motion** with **Doppler**.
- A thought or a radio heard in one ear only, on a stereo track: **Ear**.
- Not for the room around the sound (reflections, reverb tail): that is [Space](#doc/guides/space); put it after Perspective for a distant voice in a hall. Not for a phone or radio sound: that is [Device](#doc/guides/device). Not for general tone shaping: that is [Tone](#doc/guides/tone). Not for left-right placement of a mono track: use the track's **Pan** in the [Mixer](#doc/nodes/NexusTools_Mixer).

## Settings

In the Mixer and Voice Changer FX area, **Simple** shows the essential settings (**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**) and **Advanced** shows them all. A hidden setting keeps its value and still applies (see [FX controls](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, then the settings the factory presets give it, named after them: **Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast**; then your own saved presets. Moving a control shows the profile as modified (for example **Behind Door · Modified**, or **Custom**). **Save Profile** / **Load Profile**: see [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Motion** (default **Static**): **Static**: the source stays at **Distance**. **Approaching**: it moves from **From** to **To**. **Moving Away**: from **To** to **From**. **Pass-By**: it passes in front of the listener: at **From** when the motion starts and ends, at **To** (the closest) halfway through.
- **Distance** (shown with Static; 0.05 to 500 m; default 5 m): how far the source is. **Higher**: quieter (with **Level**) and duller (with **Air**). **Lower**: louder and brighter; closer than **Ref.** it gets louder than the original.
- **From** (shown with a motion; 0.5 to 500 m; default 20 m): Approaching / Moving Away: the far distance; Pass-By: the distance at both ends.
- **To** (shown with a motion; 0.5 to 500 m; default 1.5 m): Approaching / Moving Away: the near distance; Pass-By: the closest distance.
- **Start** (shown with a motion; 0 to 600 s; default 0.5 s): when the motion starts, in seconds of the timeline. Approaching / Moving Away: before it, the source waits at its first distance. Pass-By: the source moves at a steady speed all the time and is at **From** at **Start**.
- **Duration** (shown with a motion; 0.1 to 600 s; default 4 s): how long the motion lasts. Approaching and Moving Away ease in and out, then the source stays at its last distance; Pass-By goes on moving away after it. **Lower**: a faster motion, a stronger Doppler effect.
- **Doppler** (shown with a motion; 0 to 100 %; default 100 %): how strong the pitch change of a moving source is. **100 %**: the real effect, with sound travelling at 343 m/s. **Lower**: a smaller pitch change. **0 %**: none.
- **Ref.** (Reference distance; 0.1 to 10 m; default 1 m): the distance at which the sound keeps its own level, and beyond which **Air** starts to dull it.
- **Level** (Level Follow; 0 to 100 %; default 100 %): how much the level follows the distance. **100 %**: the natural rule, -6 dB each time the distance doubles beyond **Ref.** (5 m with a 1 m Ref.: about -14 dB). **Lower**: a gentler drop. **0 %**: the level is kept, only the tone and timing change.
- **Air** (Off / On; default On): the highs that the air absorbs over a distance. The frequencies above about 5 kHz are lowered by 0.08 dB per metre beyond **Ref.**, by 24 dB at most. Subtle up close, clearly duller beyond 50 to 100 m.
- **Proximity** (-12 to +12 dB; default 0 dB): the extra bass a microphone picks up very close to the mouth: boosts or cuts the frequencies below about 120 Hz. **Higher**: warmer, fuller, "on the mic". **Lower**: thinner, as from a distant or small microphone. It does not follow **Distance**: set it yourself.
- **Occl. LP** (Occlusion Low-Pass; 0 to 20000 Hz; default Off): the highest frequency that still passes through the obstacle (door, wall, mask); everything above it is cut. **Off** at 0. **Lower**: more muffled (a wall around 400 Hz, a door around 900 Hz, glass around 3500 Hz). **Higher**: a lighter obstacle.
- **Occl. Slope** (Occlusion Slope; active when **Occl. LP** is on; **12 dB/oct** or **24 dB/oct**; default 12 dB/oct): how sharply the highs are cut above **Occl. LP**. **24 dB/oct**: a thick, solid obstacle. **12 dB/oct**: softer, more natural for glass or fabric.
- **Occl. Loss** (Occlusion Loss; 0 to 60 dB; default 0 dB): the level lost through the obstacle, whatever **Occl. LP** is.
- **Res. Freq** (Resonance Frequency; 0 to 8000 Hz; default Off): the pitch of the obstacle's own resonance, the note it rings at (a door's boom, a helmet's ring). **Off** at 0.
- **Res. Gain** (Resonance Gain; active when **Res. Freq** is on; -12 to +18 dB; default 0 dB): the resonance's boost or cut. At 0 dB the resonance does nothing.
- **Res. Q** (Resonance Q; active when **Res. Freq** is on; 0.3 to 10; default 1.5): how narrow the resonance is. **Higher**: a narrow, ringing note. **Lower**: a broad colour.
- **Ear** (**Both**, **Left** or **Right**; default **Both**): heard by one ear, on a stereo track: the other ear gets the sound duller, 7 dB quieter and 0.65 ms late (the head's shadow). A mono track stays mono: place it with its **Pan**.

## How the settings work together

- Inside the effect the order is: the obstacle (**Occl. LP**, the resonance, **Occl. Loss**), then **Proximity**, then the distance (**Air**, the Doppler delay, **Level**), then **Ear**.
- **Distance** (or, with a motion, the changing distance) drives **Level** and **Air**, both measured from **Ref.**. With **Level** at 0 % and **Air** Off, **Distance** does nothing for a static source.
- In the obstacle presets (**Behind Door** ... **Through Helmet**) **Distance** equals **Ref.** (1 m): the level change comes only from **Occl. Loss**. The distance presets change the level on purpose (a distant voice is quieter); the near-voice presets (**Close**, **Voice Over**, **Radio Announcer**, **Podcast**) keep it with **Level** at 0 % and **Air** Off.
- **Default** is a source at 5 m with **Level** at 100 %: adding Perspective makes the sound about 14 dB quieter. Raise the track, or set **Level** lower, to compensate.
- With a motion, **Doppler** makes the sound arrive later the further the source is beyond its closest point (about 1 s per 343 m at 100 %), as in reality: the pitch change comes from that changing delay.
- **Pass-By** on a stereo track also pans the source from left to right as it passes.

## Cinematic uses

- Off-screen voice: **Distant** (8 m, **Level** 50 %) or **Very Distant** (30 m); add [Space](#doc/guides/space) after it for the room.
- Argument in the next room: **Behind Wall** (**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, a 120 Hz resonance) or **Next Room** (1500 Hz, 6 dB).
- Someone knocking and talking at the door: **Behind Door** (900 Hz, 24 dB/oct, 8 dB, a 250 Hz resonance).
- A shop window or a control-room glass: **Behind Glass** (3500 Hz, 12 dB/oct, 10 dB, a narrow 2200 Hz ring).
- Inside or outside a car: **Inside Vehicle**, **Outside Vehicle**.
- Gas mask or astronaut: **Through Mask** (a light 4500 Hz cut), **Through Helmet** (2500 Hz with a 650 Hz resonance at +8 dB); combine with a Device for the radio.
- Narration or podcast: **Voice Over**, **Radio Announcer**, **Podcast** (0.3 m, **Proximity** +2 to +5 dB, level kept).
- A car passing by: **Doppler** (Pass-By from 30 m to 3 m over 4.6 s); **Approaching** and **Moving Away** (25 m to 1.5 m over 4.2 s) for an arrival or a departure. Set **Start** to the moment of the scene.
- A ringing ear after an explosion: the **Tinnitus** preset (Creative family) uses Perspective's muffling.

## Limitations

- It is not a room simulation and not a 3D panner: no reflections, no height, no front or back. Use [Space](#doc/guides/space) for the room.
- **Ear** and the Pass-By panning work on stereo tracks only; a mono track stays mono.
- With **Doppler** on, the sound is late while the source is far (up to about 1.5 s at 500 m): the start of an Approaching sound arrives late, and the end of a Moving Away or Pass-By sound runs past the end of the audio. Perspective has no **Extend**: that part is faded out at the end, unless another effect of the same chain with **Extend** on (on a Mixer track or the Master) keeps the tail.
