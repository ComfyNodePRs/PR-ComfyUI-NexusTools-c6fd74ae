# VU Meter - NexusTools

Watch the level of one Mixer track or Voice Changer section, or of a master, on a classic analog VU meter: a needle that swings with the
loudness of the sound while it plays.

Connect its `source` to one of the **VU** outputs of a Mixer - NexusTools (`track_1_vu` … `track_10_vu` for a track, `master_vu` for the master) or of a Voice Changer - NexusTools (`track_1_vu` for New voice, `track_2_vu` for Original voice, `master_vu`). Everything below says "Mixer"; a Voice Changer works the same way. The meter is **display only**: it takes no audio, saves nothing and never changes the sound. It has no output, so a Run never executes it.

## What it shows

![A VU Meter at rest, with no VU source connected](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **Mono track**: one dial.
- **Stereo track, or the master**: two dials, **L** and **R**. A Mixer's master is always stereo. A Voice Changer's master shows one
  dial while it is dual mono (the same signal on both channels), and **L** and **R** once it is stereo.

Under the dials, a caption names the strip shown (**Track 3**, **Master**). With nothing connected, it reads **No VU source connected**
and the needles rest on the left stop.

The meter learns whether a track is mono or stereo once the Mixer knows that track's source. Until then (no source yet, or a source
only known at run time), it shows one dial.

## When it moves

The needles move while the Mixer **plays** that strip: the master's playback, or the track's own. They show exactly what the strip's own
meter in the Mixer reads, at the same point: after the strip's Level, regions, EQ, FX and, for a stereo track, Pan. When the Mixer
stops, the needles fall back to rest.

Several meters can show the same VU output at once. They move together and do not slow down the Mixer's playback.

Like the Mixer's own meters, the needles stop moving while the browser tab is hidden.

## Scale

The scale runs from **−20** to **+3 VU**; the red zone is **0 to +3**.

- **0 VU** is a steady test tone at **−18 dBFS** (decibels below digital full scale, the loudest level a file can hold), the European
  broadcast alignment (EBU R68). The needle follows the strip's average level (RMS), not its short peaks.
- As on a mechanical VU meter, the needle's swing is proportional to the signal's amplitude, so the marks crowd together toward the
  left.
- Above +3 VU the needle stops just past the end of the scale.

The needle rises and falls at the same speed: after a sudden change it covers 99 % of the way in 300 ms. Only the needle's movement
is smoothed; the levels are the Mixer's own.

## Size

Resize the node freely. Its height follows its width, so the dials keep their shape. A mono dial keeps the size of one of two dials,
centered. Nothing but the node's size is saved; after a reload the needles start at rest.
