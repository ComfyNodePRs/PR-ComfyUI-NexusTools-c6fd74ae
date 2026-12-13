# Is Group Active - NexusTools

Check whether the groups you choose are switched on, and send the answer, `status` (a BOOLEAN: TRUE or FALSE), to any node that takes a BOOLEAN.

Use it to make part of a workflow depend on a group: turn the group on or off, queue, and the nodes that read `status` follow.

The node only **reads** the groups. It never mutes, bypasses or activates a group or a node, and never moves a node in or out of a
group. Clicking a group on the node only chooses which group it **observes**. To turn a group on or off, use ComfyUI's own commands
(the group's menu, or the mute / bypass shortcuts on its nodes); the node then reports the new state.

## Active

A group is **active** when at least one node inside it is neither muted (**Never**) nor bypassed (**Bypass**). A node counts as inside
a group when its centre is in the group, the same rule ComfyUI uses. The Is Group Active node never counts itself.

| Nodes in the group | Group |
| --- | --- |
| all Always | active |
| all Never | inactive |
| all Bypass | inactive |
| Always + Never, or Always + Bypass | active |
| none (empty group) | inactive |

`status` is TRUE when **every** observed group is active, and FALSE as soon as one of them is not. It is read when the workflow is
queued: change a group's mode, queue again, and `status` follows. An empty group is simply inactive, never an error.

## The group buttons

![Is Group Active listing two groups, both inactive, with Selection status FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

Each button is one group. It shows the group's title, a check box and an outline when the group is **observed**, and its current state
(**active** / **inactive**). The button's color is only decoration (see [Appearance](#appearance)); it never shows the state.

The line under the buttons, **Selection status → TRUE** or **FALSE**, is the value `status` will send if you queue now, Inverse
included. With Inverse on, the line ends with **(Inverse)**.

The node follows a group by its internal id, not by its title. Renaming a group or changing its color keeps it observed, two groups
with the same title are two separate buttons, and a deleted group simply disappears from the node.

Only the groups of the graph the node is in are listed: the main workflow, or the subgraph that holds the node. Groups of other
workflow tabs are never read.

## Settings

The node's **⚙** opens its settings panel. The controls apply in two ways:

- **Groups** (All / Pick) and the Pick boxes apply **at once**: the node's list changes immediately, without Save, and closing the
  panel keeps them.
- **Selection**, **Inverse**, **Color mode** and **Custom color** wait for **Save**. Until then the node and the next run keep the saved
  values, and closing the panel (×, Escape) drops the changes. The colors are previewed on the node's buttons while the panel is open.

**Save as default** saves the node, then makes Groups, Selection, Inverse, Color mode and Custom color the starting values of every new
Is Group Active node. The groups picked or observed are never defaults: they belong to one workflow. **Reset** shows your saved
defaults and **Factory reset** the built-in ones, for Selection, Inverse and the colors only (Groups is left as it is); press Save to
keep them.

### Groups

- **All** (factory): every group of the workflow is listed; a new group appears, a deleted one disappears.
- **Pick**: only the groups ticked in the panel are listed. With none ticked, the node lists nothing and `status` is FALSE.

### Selection

- **Free**: any number of groups can be observed. `status` is TRUE only when **all** of them are active.
- **Only one at a time** (factory): at most one group. Clicking another group moves the selection to it; clicking the observed one
  leaves none.
- **Always keep one on**: exactly one group, as long as the node lists any. Clicking the observed group keeps it; when it is deleted,
  the first listed group is observed.

### Output

**Inverse** flips the answer once the observed groups are combined: all active gives FALSE, otherwise TRUE. When nothing is
observed (no group chosen, or the chosen group deleted), `status` is **always FALSE**, with or without Inverse.

### Appearance

- **Color mode**:
  - **NexusTools**: every button takes the **NexusTools Default Color** (Settings › NexusTools) and follows it.
  - **Group colors**: each button takes its group's ComfyUI color and follows it live.
  - **Custom**: every button takes the **Custom color**.
- **Custom color**: the color used by Custom. Picking a color switches Color mode to Custom.

A new node without a saved default, and **Factory reset**, use Color mode NexusTools, with the current NexusTools Default Color as
Custom color. The text stays readable on light and dark colors, and observed groups stay outlined.

![The Is Group Active Settings panel: Groups, Selection, Output and Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## Older workflows

The node sets its internal `active` value itself; it has no socket for it. A workflow made with an older version may still have a link
on `active`. That link is kept and overrides the groups' state, and a warning says so when the workflow opens. Remove the link to let
the node read the groups again. The same applies to Is Active Group Switch.
