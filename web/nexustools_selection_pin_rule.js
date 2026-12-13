// Which Pin / Unpin button the selection toolbox shows (pure; nexustools_selection_pin.js registers it).
//
// Both buttons run ComfyUI's own "Pin/Unpin Selected Items" command, which flips every selected node and group. The button therefore says
// what that command will do: Pin when none of them is pinned, Unpin when all of them are. A selection that mixes pinned and unpinned items
// gets no button (the command would pin some and unpin others), and neither does one without a node or a group.

export const NATIVE_PIN_COMMAND = "Comfy.Canvas.ToggleSelected.Pin";
export const PIN_COMMAND = "NexusTools.Selection.Pin";
export const UNPIN_COMMAND = "NexusTools.Selection.Unpin";

// selection: the selected items; pinnable(item): whether the native command pins that item. -> [] or [one command id]
export function pinToolboxCommands(selection, pinnable) {
	const items = [...selection].filter(pinnable);
	if (!items.length) return [];
	const pinned = items.filter((item) => item.pinned).length;
	if (pinned === 0) return [PIN_COMMAND];
	if (pinned === items.length) return [UNPIN_COMMAND];
	return [];
}
