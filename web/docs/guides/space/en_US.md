# Space

Space puts the sound in a place: a small room, a studio, a hall, a cathedral, a car, a tunnel, a forest or a canyon. You hear two things: first the walls answering the voice (the **early reflections**, the first echoes off each surface), then the room ringing on and dying away (the **late reverb**). The reverb is calculated from the room you describe (its size and how hard its surfaces are), not taken from a recording of a real room.

In an [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), open the **FX** tab of the library (or type its name in the search field) and click **Space**: it is added at the end of the **CHAIN**. Most factory presets of the **Presets** tab that place a voice somewhere already contain it (see [Cinematic uses](#cinematic-uses) and the [catalogue](#doc/guides/fx_catalogue)). Its settings are in the **FX** area of the strip the FX Loader is connected to, on the [Mixer](#doc/nodes/NexusTools_Mixer) or the [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): its own tab, its controls below. You hear every change live. The **?** at the end of its row in the **FX** tab, and the **?** at the right end of the FX area's tab row, open this page.

## When to use it

- A dry recording (a close microphone, a generated voice) that must sound as if it was recorded in the scene's room: give it that room.
- Matching voices recorded in different places: the same Space on each track puts them in one room.
- Large or special places: a church, a cave, a stairwell, a parking garage, a tunnel, a car interior, a helmet, outdoors.
- A natural canyon echo, or rapid echoes bouncing between two far walls: the room model makes them (see the **Hall** and **Canyon Echo** profiles).
- Not for repeats at a fixed rhythm: that is the [Echo](#doc/guides/echo). Not for a reverb that swells in before the words: that is the [Reverse Reverb](#doc/guides/reverse_reverb). Not for moving a voice further away, behind a door or a wall: that is the [Perspective](#doc/guides/perspective) (its presets add a Space after it).

## Settings

In the Mixer and Voice Changer FX area, **Simple** shows the essential settings (**Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**, **HF Decay**, **Extend**) and **Advanced** shows them all. A hidden setting keeps its value and still applies (see [FX controls](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, then one profile for each catalogue preset that gives Space its own settings, named after it: **Speakerphone**, **Megaphone**, **PA System**, **Television**, **Recording Studio**, **Small Room**, **Living Room**, **Kitchen**, **Bathroom**, **Office**, **Corridor**, **Stairwell**, **Basement**, **Bunker**, **Warehouse**, **Theatre**, **Movie Theatre**, **Concert Hall**, **Hall**, **Church**, **Cathedral**, **Cave**, **Tunnel**, **Sewer**, **Parking Garage**, **Car Interior**, **Aircraft Cabin**, **Elevator**, **Forest**, **Open Field**, **City Street**, **Canyon**, **Canyon Echo**, **Underwater**, **Near**, **Distant**, **Very Distant**, **Behind Wall**, **Next Room**, **Outside Vehicle**, **Through Helmet**, **Reverb**, **Ghost**, **Demon**, **Monster**, **Inner Voice**, **Dream**, **Memory**, **Telepathy**, **Slow Motion**, **Movie Trailer**, **Police Radio in Office**, **Phone Call from Cathedral** (a preset that gives the same settings as an earlier one adds no profile). Then your own saved presets. Moving a control shows "\<name\> · Modified" (or **Custom**). **Save Profile** keeps the current values in the Profile list or in a file; **Load Profile** reads such a file ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Wet** (-60 to +12 dB, by 0.5 dB; default -8 dB): the reverb's level. **Higher**: a bigger, more distant, washier sound. **Lower**: the room is only suggested. -16 to -10 dB for a natural room behind dialogue, -6 to -4 dB for a church or a cathedral.
- **Dry** (-60 to +12 dB; default 0 dB): the original sound's level. Lower it to push the voice away from the listener (the **Distant** profile: -6 dB; **Very Distant**: -12 dB). -60 dB leaves almost only the reverb.
- **Low Cut** (Off, or 1 to 1000 Hz; default 80 Hz): removes the bass below this frequency from the reverb only, never from the dry sound (a gentle 12 dB/octave filter). **Higher**: a lighter, cleaner reverb without boom. **Off**: the full low end of the room, which can sound muddy.
- **Length**, **Width** (0.3 to 500 m; defaults 6 m and 4.5 m) and **Height** (0.3 to 300 m; default 2.8 m): the room's size. They set when the early reflections arrive: a small room gives close, dense reflections (a boxy sound); a large one spaces them out. A long, narrow shape gives a corridor or a tunnel. How long the reverb lasts is set by **Decay**, not by the size.
- **Decay** (0.05 to 12 s; default 0.5 s): how long the late reverb takes to die away (to fall by 60 dB, practically to silence, in the mid frequencies; acousticians call it RT60). **Longer**: a bigger, more reverberant place. Car interior about 0.1 s, living room 0.45 s, studio 0.25 s, church 3.2 s, cathedral 6 s.
- **HF Decay** (10 to 150 %; default 60 %): how long the high frequencies last, as a percentage of **Decay**. **Below 100 %**: the highs die first, a darker, softer, furnished room (most real places). **Above 100 %**: a bright, hard room (tiles, glass). It also darkens the early reflections. **Underwater** uses 20 %.
- **LF Decay** (50 to 200 %; default 110 %): how long the low frequencies (below about 400 Hz) last, as a percentage of **Decay**. **Above 100 %**: a warmer, boomier room (a stone basement, a concert hall). **Below 100 %**: a thinner, tighter room.
- **Pre-delay** (0 to 200 ms; default 0 ms): silence between the original sound and the start of the reverb. **Longer**: the words stay clear in front of a large reverb, and the place sounds bigger. 20 to 40 ms for a hall or a church.
- **Early Time** (10 to 2000 ms; default 80 ms): how long the early reflections go on, counted from the original sound. Reflections that would arrive later are left out: from there on, only the late reverb is heard. **Longer**: more distinct reflections, up to separate echoes in a very large place (**Canyon**: 1500 ms; **Canyon Echo**: 2000 ms).
- **Early** (-24 to +12 dB; default 0 dB): the early reflections' level, compared with the late reverb. **Higher**: a closer, boxier, more "real room" sound. **Lower**: a smoother, more distant reverb.
- **Late** (-40 to +12 dB; default 0 dB): the late reverb's level, compared with the early reflections. **Lower**: only the walls are heard, without the ringing room (outdoors, or distinct echoes: the **Hall** and **Canyon Echo** profiles use -40 dB).
- **Walls (L)** (0 to 99 %; default 80 %): how much sound the two walls at each end of the length send back. **Walls (W)** (0 to 99 %; default 80 %): the two side walls. **Floor** (0 to 99 %; default 75 %): the floor or the ground. **Ceiling** (0 to 99 %; default 80 %): the ceiling. **Higher**: hard surfaces (concrete, tiles, stone): stronger, longer-lasting reflections. **Lower**: soft or absorbing ones (curtains, carpet). **0 %**: no surface there: open air.
- **Stereo** (0 to 100 %; default 70 %): how different the late reverb is in the left and right channels. **Higher**: a wider reverb around the voice. **0 %**: the same late reverb in both, centred. Only on stereo tracks.
- **Seed** (0 to 9999; default 1): another variation of the same late reverb (same room, same decay, another random pattern). Try another one if a reverb has a ringing or uneven spot. The early reflections do not change.
- **Extend** (Extend Duration; **Off** / **On**; default **Off**): what happens to the reverb still ringing when the audio ends. **Off**: the timeline is kept, and the cut tail is faded out over 10 ms. **On**: the tail is kept (until it falls below -96 dBFS, practically silent) and the audio gets longer, on a Mixer track or the Master, where the timeline can grow; a Voice Changer run keeps its length. Live, the playback goes on while the tail rings.

## How the settings work together

- The reverb has two parts. The early reflections come from a model of a box-shaped room: each echo off the six surfaces is calculated from the room's size and from how much each surface reflects. **Length**, **Width**, **Height**, the four surface controls and **Early Time** shape them. The late reverb is a dense, smooth decay: **Decay** sets its length, **HF Decay** and **LF Decay** change it for the highs and the lows. Size and Decay are independent: a large room with a short Decay, or a small one with a long Decay, are both possible.
- **Early** and **Late** set the balance between the two parts; **Wet** sets the level of the whole. The reverb is brought back to the same overall level after the balance, so raising Early and Late by the same amount changes nothing. When every surface is at 0 %, there are no early reflections and **Early** does nothing.
- The source and the listener stand at fixed places inside the room, near its middle, at most 1.6 m above the floor. You cannot move them: to move a voice away, lower **Dry**, or put a [Perspective](#doc/guides/perspective) before the Space.
- **Pre-delay** moves the whole reverb (early and late) later. **Low Cut** acts on the whole reverb, after it.
- Loudness: the dry sound and the reverb are added. A high **Wet** with **Dry** at 0 dB makes the result louder; most factory presets end with a [Gain](#doc/guides/gain) that brings the loudness back.
- Several effects that ring on in one chain (Echo then Space): with **Extend** on in one of them, the tails of the whole chain are kept; with it off everywhere, the timeline is kept.

## Cinematic uses

- Ordinary rooms behind dialogue: **Small Room** (3.5 × 3 × 2.5 m, walls 85 %, Decay 0.45 s, Wet -10 dB), **Living Room** (5.5 × 4.5 × 2.6 m, Decay 0.45 s, Wet -12 dB), **Office**, **Kitchen**, **Recording Studio** (Decay 0.25 s, Wet -16 dB).
- Hard, ringing rooms: **Bathroom** (2.5 × 2 × 2.5 m, walls 96 %, Decay 1.1 s, HF Decay 100 %), **Bunker**, **Elevator**, **Stairwell** (14 m high, Decay 2.6 s).
- Large places: **Church** (30 × 15 × 15 m, Decay 3.2 s, Pre-delay 20 ms, Wet -5 dB), **Cathedral** (80 × 30 × 30 m, walls 93 %, Decay 6 s, Pre-delay 35 ms, Wet -4 dB), **Warehouse**, **Theatre**, **Concert Hall**, **Cave**, **Parking Garage** (50 × 40 × 2.8 m: a low concrete ceiling).
- Long and narrow: **Corridor** (15 × 2 m), **Tunnel** (100 × 6 × 6 m, end walls 30 %), **Sewer**.
- Small enclosures: **Car Interior** (2 × 1.5 × 1.2 m, Decay 0.08 s, Early +4 dB), **Aircraft Cabin**, **Through Helmet** (a 0.4 m box, Early +8 dB, Low Cut 200 Hz).
- Outdoors: **Open Field** (walls and ceiling 0 %, ground 60 %, Decay 0.15 s, Late -20 dB), **Forest**, **City Street** (200 × 18 × 30 m, no ceiling, facades 75 %), **Canyon**.
- Distinct echoes from the room model: **Hall** (only the side walls 24 m apart reflect, Early Time 900 ms, Late -40 dB: a rapid series of echoes) and **Canyon Echo** (side walls 320 m apart, Early Time 2000 ms, Late -40 dB: one far echo coming back).
- Distance and walls: the **Perspective** presets end with a Space: **Distant** (Wet -6 dB, Dry -6 dB), **Very Distant** (Dry -12 dB), **Next Room** (Wet -4 dB, Dry -10 dB).
- Creative: **Reverb** (a large hall, Decay 1.8 s), **Dream** (Decay 3 s, Pre-delay 40 ms, Wet -4 dB), **Telepathy** (Pre-delay 60 ms, Stereo 100 %), **Inner Voice** (a small room, Stereo 0 %, Wet -18 dB: close and centred), **Ghost**, **Demon**, **Slow Motion**, and **Movie Trailer** in the **Processing** family.
- Devices in a place: **Speakerphone**, **Megaphone**, **PA System** and **Television** put a [Device](#doc/guides/device) in a room; the Combinations **Phone Call from Cathedral**, **Megaphone in Parking Garage**, **Police Radio in Office** and **Echo then Space** chain it with other effects.

## Limitations

- The room is a rectangular box with flat surfaces. Domes, open doors, furniture and a moving listener are not modelled; the late reverb is a smooth random decay, not a measured room.
- The reverb lasts at most Pre-delay + 1.3 × Decay (× LF Decay when above 100 %) + 0.05 s, 12 s at most, and its last tenth is faded out. **HF Decay** above 100 % cannot make the highs last beyond that.
- At most 60 reflections per direction are calculated (200,000 in all): in a small room, a long **Early Time** cannot be filled; after the last calculated reflection, only the late reverb is heard.
- A mono track gets a mono reverb: **Stereo** needs a stereo track. On a stereo track, the early reflections also differ slightly between the two channels (two ears 17 cm apart).
- The reverb is calculated again for each change of the room (live, 150 ms after you stop moving a slider; a large room takes a moment). Live and run use the same calculated reverb. **Wet**, **Dry** and **Low Cut** change at once.
- The same settings and **Seed** always give the same reverb.
