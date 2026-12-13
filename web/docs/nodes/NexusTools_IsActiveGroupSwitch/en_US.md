# Is Active Group Switch - NexusTools

Choose between two inputs depending on whether the groups you pick are switched on: `input_A` when they are active, `input_B` when they are not.

Use it to swap two images, models, texts or any other values by turning a group on or off. The chosen value comes out exactly as it came in: nothing is converted or copied.

The groups are chosen and read exactly as on [Is Group Active](#doc/nodes/NexusTools_IsGroupActive): the same buttons, the same ⚙
settings (Groups, Selection, Output, Appearance) and the same rule for **active**. The line under the buttons shows the answer and the
input that will be sent if you queue now, for example **Selection status → TRUE → output input_A**; with Inverse on, **(Inverse)**
follows TRUE or FALSE. A link left on the internal `active` input by an older workflow is handled as on Is Group Active.

![Is Active Group Switch with input_A, input_B and its group buttons: Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![The Is Active Group Switch Settings panel, the same as Is Group Active's](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## Only the chosen input runs

The answer is read when the workflow is queued. Only the chosen input is then computed: when it is `input_A`, the nodes that feed
`input_B` do not run for this switch, and the other way around. Change a group's state and queue again: the switch follows, and the
other branch runs (or comes from ComfyUI's cache if it ran before).

Two cases are outside the switch's control: a node of the unchosen branch still runs when something else needs it (another output, or
a node both branches share), and a result ComfyUI already has in its cache is reused.

## Inputs

- `input_A`, `input_B`: any type. Once one is connected, the other input and `output` take its type.
- Either may be left unconnected, or come from a muted group: only the chosen one must reach the switch. When the chosen one is
  missing, the run stops with an error naming it, instead of sending nothing.
