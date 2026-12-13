# Pin

Pinning locks a node or a group in place, so a stray click or drag cannot move or resize it. NexusTools adds a **Pin** button to
ComfyUI's own selection toolbox (the small bar shown above a selection), so you can pin the selected nodes and groups in one click.
It saves the most steps on groups:

- **Without NexusTools:** right-click the group → **Edit Group** → **Pin**.
- **With NexusTools:** select the group → click **Pin** in the selection toolbox.

NexusTools does not pin anything itself: the button runs ComfyUI's own **Pin/Unpin Selected Items** command, so the result is exactly
ComfyUI's own pin. It works on every node and group, NexusTools or not.

![The selection toolbox with the Pin button, second from the right](asset/help/nodes/nexustools_pin_01_main.webp)

## How to use it

1. Select one or more groups or nodes that are not pinned.
2. Click **Pin** (the pin icon) in the selection toolbox.

The button then becomes [Unpin](#doc/guides/unpin), which takes the pin off the same way.

## What changes

A pinned group cannot be moved or resized.

A pinned node:

- cannot be moved or resized, and cannot be collapsed;
- shows a pin mark next to its title;
- stays where it is when the group around it is moved;
- keeps working as before: its inputs, widgets and outputs are not changed.

The pin is saved in the workflow: a pinned item is still pinned when the workflow is opened again.

## When to use it

- Lock a group in place in one click, without going through its right-click menu.
- Keep a large node, such as the Mixer or Speaker Diarization, from being moved by a click that missed its widgets.
- Lock the layout of a finished workflow before sharing it.
- Move a group without moving some of the nodes inside it: pin those nodes first.

## Limits

- The button is shown only when no selected node or group is pinned. A selection that mixes pinned and unpinned items shows neither
  Pin nor Unpin: ComfyUI's command would pin some of them and unpin the others.
- Only nodes and groups are pinned. Other selected items, such as reroutes, are not changed.
- ComfyUI's own menus stay as they are: a node's right-click menu has **Pin** / **Unpin**, and a group's has **Edit Group** →
  **Pin** / **Unpin**. With Nodes 2.0, recent ComfyUI versions show no Pin in a group's right-click menu: the toolbox button is then
  the direct way.

## Turning it on or off

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (default): the Pin and Unpin buttons are shown.
- **Disabled**: NexusTools shows no Pin or Unpin button. Items already pinned stay pinned, and ComfyUI's own menus still work.

The change applies at once, without restarting ComfyUI.
