// Pin / Unpin in ComfyUI's selection toolbox, for every node and group (not only NexusTools ones): one button that runs ComfyUI's own
// "Pin/Unpin Selected Items" command -- this file pins nothing itself. Which button shows is decided in nexustools_selection_pin_rule.js; its
// tooltip comes from locales/en/commands.json (the toolbox reads a command's tooltip from the translations).

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { TOOLBOX_COMMANDS, toolboxCommands, toolboxNode } from "./nexustools_node_header.js";
import { NATIVE_PIN_COMMAND, PIN_COMMAND, UNPIN_COMMAND, pinToolboxCommands } from "./nexustools_selection_pin_rule.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";

// Settings > NexusTools > Canvas > Pin / Unpin: Disabled = no button, and the commands (a keybinding may still run them) do nothing.
const enabled = () => getNexusToolsSetting(SETTING_IDS.selectionPin) === "enabled";

// The items the native command pins.
const pinnable = (item) => item instanceof window.LiteGraph.LGraphNode || item instanceof window.LiteGraph.LGraphGroup;

// ComfyUI's toolbox re-reads its buttons only when the selection changes, and does not watch a group's pin (a node's it does): selecting the
// same items again makes it read them now. `shown`: the Pin / Unpin button it was last given ("" none), so a pin made elsewhere (a group's
// right-click menu) that leaves it wrong is caught at the next graph change.
let shown = "";
const pinShown = () => (enabled() ? pinToolboxCommands(app.canvas.selectedItems, pinnable).join() : "");
function refresh() {
	shown = pinShown();
	if (app.canvas?.selectedItems?.size) app.canvas.selectItems([...app.canvas.selectedItems]);
}

// Runs the native command, then has the toolbox read its buttons again, so Pin becomes Unpin and back.
async function toggle() {
	if (!enabled()) return;
	await app.extensionManager.command.execute(NATIVE_PIN_COMMAND);
	refresh();
}

const COMMANDS = [
	{ id: PIN_COMMAND, icon: "icon-[lucide--pin]", label: "Pin", function: toggle },
	{ id: UNPIN_COMMAND, icon: "icon-[lucide--pin-off]", label: "Unpin", function: toggle },
];

// ComfyUI does not fall back to locales/en for a custom node: in another UI language the toolbox gives these buttons -- and a node's ⚙ ?
// (nexustools_node_header.js) -- no tooltip. A pointed button that has none gets its English label instead (set again at every pointing: Vue
// may reuse the button when Pin becomes Unpin).
window.addEventListener(
	"pointerover",
	(e) => {
		const button = e.target instanceof Element && e.target.closest(".selection-toolbox button");
		if (!button || (button.getAttribute("aria-label") && !button.dataset.nexustoolsLabel)) return;
		const command = [...COMMANDS, ...TOOLBOX_COMMANDS].find((c) => button.querySelector(`i.${CSS.escape(c.icon)}`));
		if (!command) return;
		button.dataset.nexustoolsLabel = "1";
		button.setAttribute("aria-label", command.label);
		button.title = command.label;
	},
	{ capture: true, passive: true }
);

app.registerExtension({
	name: "NexusTools.SelectionPin",
	commands: COMMANDS,
	// the one NexusTools hook, so the toolbox shows Pin / Unpin, then a node's ⚙ ? (nexustools_node_header.js), in that order
	setup() {
		api.addEventListener("graphChanged", () => app.canvas?.selectedItems?.size && pinShown() !== shown && refresh());
	},
	getSelectionToolboxCommands(item) {
		shown = pinShown();
		const pin = enabled() && pinnable(item) ? pinToolboxCommands(app.canvas.selectedItems, pinnable) : [];
		const node = toolboxNode(app.canvas.selectedItems);
		return [...pin, ...(item === node ? toolboxCommands(node) : [])];
	},
});
