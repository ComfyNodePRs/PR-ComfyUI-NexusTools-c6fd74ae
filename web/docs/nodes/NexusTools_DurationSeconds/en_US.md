# Duration Seconds - NexusTools

Set a length in seconds, with buttons, a slider or a number field, and send it to [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) or [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) to choose how much they keep.

Its `duration_seconds` output is a plain number (FLOAT), so it also works with any other FLOAT input. It works exactly like [Start Seconds](#doc/nodes/NexusTools_StartSeconds), with different defaults:

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| Default value | 0 s | 5 s |
| Factory preset buttons | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| Factory slider Min / Max / Step | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Duration Seconds in Buttons mode](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Duration Seconds in Slider mode](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Duration Seconds in Input mode](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

Everything else works as described on the Start Seconds page:

- the three [display modes](#doc/nodes/NexusTools_StartSeconds#setting-the-value) (Buttons, Slider, Input), the number field and
  Arrow Up / Arrow Down;
- the [value_in socket](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket), active in Input mode only; a link from a Start Seconds
  (a start and a duration crossed) or one that makes a loop is refused;
- the [Load Audio / Load Video limit](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video): connected to a
  loader whose file length is known, the node cannot go past that length, and a longer stored value is output as the file's length
  but kept; choosing another file on that loader sets the node to the new file's full length, unless it also feeds another loader;
- the [⚙ panel](#doc/nodes/NexusTools_StartSeconds#settings), **Save as default** included. Each node type has its own defaults: saving
  Duration Seconds defaults never changes those of Start Seconds.

Duration Seconds only connects to a `duration_seconds` input of Load Audio or Load Video: a link to their `start_seconds` is refused.

![The Duration Seconds Settings panel, the same as Start Seconds' with a duration's defaults](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
