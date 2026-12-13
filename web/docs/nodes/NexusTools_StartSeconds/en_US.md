# Start Seconds - NexusTools

Set a start time in seconds, with buttons, a slider or a number field, and send it to [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) or [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) to choose where they begin.

Its `start_seconds` output is a plain number (FLOAT), so it also works with any other FLOAT input. In the **Input** display mode, the value can come from the `value_in` socket instead. The value is saved with the workflow and sent unchanged: the node computes nothing.

## Setting the value

The node shows the value in one of three **display modes**, chosen in its ⚙ panel:

| Mode | What the node shows |
| --- | --- |
| **Buttons** (default) | Preset buttons (factory: 0, 1, 2, 5, 10, 20 s) and a number field. The button of the current value is highlighted. |
| **Slider** | A slider and a number field. |
| **Input** | The number field alone, with the `value_in` socket active (see below). |

In every mode you can type a value in the field, or press **Arrow Up** / **Arrow Down** in it to move by one **Step** (not while a
link sets the output). A value never goes below the **Min** of the ⚙ panel (0 s by default) and has no upper limit, except the file
length described [below](#when-it-feeds-a-load-audio-or-a-load-video). Values are kept to the microsecond.

![Start Seconds in Buttons mode: the preset buttons and the number field](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Start Seconds in Slider mode](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Start Seconds in Input mode: the number field alone](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## The value_in socket

The node has one input socket, `value_in` (FLOAT), shown in every mode:

- **Input** mode: a value connected to `value_in` becomes the output. The field turns read-only and shows that value, or stays empty
  with **at run** when the value is only known once the workflow runs. With nothing connected, the number field is used.
- **Buttons** and **Slider** modes: the socket is **inactive**, and its label says so. A new connection is refused with a message. A
  link made in Input mode is kept when you switch mode, never disconnected, but it is ignored: the node outputs its own value, and the
  node feeding the link does not run for it.

Two links are always refused: one from a [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (a start and a duration crossed),
and one that would make a loop (this node feeding, directly or not, the node it would read). A Start Seconds may read another Start
Seconds.

A Load Audio or Load Video fed by a node in Input mode previews the connected value when it is known before the run (another Seconds
node, a Primitive Float); otherwise it says the selection is set at run. Choosing another file on that loader never changes a node
whose value comes from `value_in`.

**Older workflows.** Before `value_in` existed, a link could be attached to the node's hidden value. If that link comes from a FLOAT
that is neither a Duration Seconds nor part of a loop, it moves to `value_in` and the node switches to Input mode: the run gives the
same result. Any other such link stays where it was and still sets the output, and a message names the node when the workflow opens:
remove the link, then connect to `value_in` in Input mode.

## When it feeds a Load Audio or a Load Video

When the node is connected to the `start_seconds` input of a Load Audio or Load Video (directly or through Reroutes) and the file's
length is known, that length becomes the node's range (the shortest one when it feeds several loaders):

- the slider ends at it;
- preset buttons beyond it are disabled;
- the field cannot go past it (a value received on `value_in` is passed on unchanged);
- a stored value longer than the file is shown and output as the file's length, but the stored value itself is kept, so a longer
  file gets it back.

When another file is chosen on the Load Audio or Load Video it feeds, the node goes back to 0, unless it also feeds another of these
loaders: it is then left as it is. Opening a workflow never changes it.

Start Seconds only connects to a `start_seconds` input of Load Audio or Load Video: a link to their `duration_seconds` is refused (use
[Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) there).

## Settings

The ⚙ panel holds this node's own settings:

- **Display mode**: Buttons, Slider or Input. Applied at once.
- **Button color**: the color of the selected preset button, or **Use NexusTools default** (the **NexusTools Default Color** of
  *Settings > NexusTools > Appearance*, followed live). Applied at once.
- **Slider**: **Min**, **Max** (factory 0 to 20 s) and **Step** (factory 0.1 s). Max only applies while no Load Audio / Load Video
  file length is known.
- **Preset buttons**: the button values, in your order. **Add** adds the node's current value; each row can be moved up, moved down
  or removed.

**Save** applies the panel to this node. **Save as default** also makes these settings the starting point of every new Start Seconds
node. **Reset** shows your saved defaults and **Factory reset** the built-in ones; both leave the display mode and the button color as
they are, and nothing changes until you save. Max must be greater than Min and Step greater than 0; otherwise the panel says so and
does not save.

![The Start Seconds Settings panel: Display mode, Button color, Slider and Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
