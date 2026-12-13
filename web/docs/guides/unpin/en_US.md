# Unpin

Unpinning frees a pinned node or group, so it can be moved and resized again. NexusTools adds an **Unpin** button to ComfyUI's own
selection toolbox (the small bar shown above a selection), so you can unpin the selected nodes and groups in one click. It saves the
most steps on groups:

- **Without NexusTools:** right-click the group → **Edit Group** → **Unpin**.
- **With NexusTools:** select the group → click **Unpin** in the selection toolbox.

NexusTools does not unpin anything itself: the button runs ComfyUI's own **Pin/Unpin Selected Items** command, so the result is
exactly ComfyUI's own unpin. It works on every node and group, NexusTools or not.

![The selection toolbox with the Unpin button, second from the right](asset/help/nodes/nexustools_unpin_01_main.webp)

## How to use it

1. Select one or more groups or nodes that are all pinned (see [Pin](#doc/guides/pin)).
2. Click **Unpin** (the crossed-out pin icon) in the selection toolbox.

The button then becomes **Pin** again.

## What changes

An unpinned group can be moved and resized again.

An unpinned node can be moved, resized and collapsed again, loses the pin mark next to its title and moves with its group again.

Nothing else changes: inputs, widgets and outputs are kept. The workflow saves the change: the item opens unpinned the next time.

## When to use it

- Free a pinned group in one click, without going through its right-click menu.
- Rearrange a workflow whose layout was locked with Pin.
- Resize a pinned Mixer or Speaker Diarization node.

## Limits

- The button is shown only when every selected node or group is pinned. A selection that mixes pinned and unpinned items shows neither
  Pin nor Unpin: ComfyUI's command would unpin some of them and pin the others.
- Only nodes and groups are unpinned. Other selected items, such as reroutes, are not changed.
- ComfyUI's own menus stay as they are: a node's right-click menu has **Pin** / **Unpin**, and a group's has **Edit Group** →
  **Pin** / **Unpin**. With Nodes 2.0, recent ComfyUI versions show no Unpin in a group's right-click menu: the toolbox button is then
  the direct way.

## Turning it on or off

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (default): the Pin and Unpin buttons are shown.
- **Disabled**: NexusTools shows no Pin or Unpin button. Items already pinned stay pinned; to unpin them, use ComfyUI's own menus, or
  set the setting back to **Enabled**.

The change applies at once, without restarting ComfyUI.
