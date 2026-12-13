import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import {
	IS_GROUP_ACTIVE_FACTORY,
	IS_GROUP_ACTIVE_PROPERTY,
	clickSelection,
	defaultsEntry,
	effectiveSelection,
	groupActive,
	normalizeIsGroupActiveSettings,
	buttonColor,
	readableText,
	sensorValue,
	visibleGroups,
} from "./nexustools_is_group_active_rules.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";

// Is Group Active - NexusTools (nodes/is_group_active.py): a read-only sensor of the standard groups of the node's OWN graph.
//
// The node lists the groups (All, or the ones Picked in its ⚙ panel) as buttons: a click only chooses which groups it observes. The answer
// (nexustools_is_group_active_rules.js) is computed from that graph when the prompt is built -- the hidden `active` widget's serializeValue --
// so it is the groups' state at Queue time. Nothing here ever writes a node's mode or a group: only this node's own properties change.
// Every group is looked up in node.graph, never across workflows: ids are only unique inside one graph.
// The list follows the graph after every canvas frame (a group added, removed, renamed or recolored, a node muted or bypassed).

// the sensor, and the switch that routes input_A / input_B on the same answer (nodes/is_active_group_switch.py): node class -> its title
const NODE_CLASSES = { NexusTools_IsGroupActive: "Is Group Active", NexusTools_IsActiveGroupSwitch: "Is Active Group Switch" };
const MIN_W = 300;
const PAD = 6;
const ROW_H = 24;
const GAP = 4;
const STATUS_H = 16;
const FONT = "'Segoe UI', system-ui, sans-serif";
const NEUTRAL = "#2a2a2a";
const GROUP_MODES = [["all", "All"], ["pick", "Pick"]];
const SELECTION_MODES = [["free", "Free"], ["one", "Only one at a time"], ["keep_one", "Always keep one on"]];
const COLOR_MODE_OPTIONS = [["nexustools", "NexusTools"], ["group", "Group colors"], ["custom", "Custom"]];
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
const liveNodes = new Set();

const activeWidget = (node) => node.widgets?.find((w) => w.name === "active");
const markChanged = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();
const toast = (severity, detail) => toastAs(app, "NexusTools", severity, detail);

const readSettings = (node) => normalizeIsGroupActiveSettings(node.properties?.[IS_GROUP_ACTIVE_PROPERTY]);
const writeSettings = (node, settings) => (node.properties[IS_GROUP_ACTIVE_PROPERTY] = normalizeIsGroupActiveSettings(settings));
// The factory settings: Color mode NexusTools, and the Custom color the NexusTools Default Color AS IT IS NOW (read at each call, copied).
const nexustoolsColor = () => getNexusToolsSetting(SETTING_IDS.accentColor);
const factory = () => normalizeIsGroupActiveSettings({ ...IS_GROUP_ACTIVE_FACTORY, custom_color: nexustoolsColor() });
// a new node: its class's saved preferences (never ids), else the factory ones
const nodeDefaults = (nodeClass) => {
	const saved = activeNodeDefaultsProfile()?.node_defaults?.[nodeClass];
	return normalizeIsGroupActiveSettings(defaultsEntry(saved ? normalizeIsGroupActiveSettings(saved) : factory()));
};
const graphGroups = (node) => node.graph?.groups ?? [];
const graphNodes = (node) => node.graph?.nodes ?? [];
const value = (node) => sensorValue(readSettings(node), graphGroups(node), graphNodes(node), node);

// What the block shows, as plain data: drawn again only when it changes. The colors are the open panel's draft while it previews them
// (node._ig.appearance); everything else -- and the value -- is the node's saved settings.
function view(node) {
	const s = readSettings(node);
	const look = { ...s, ...node._ig.appearance };
	const groups = visibleGroups(s, graphGroups(node));
	const observed = effectiveSelection(s, groups.map((g) => g.id));
	return {
		s,
		rows: groups.map((g) => ({ id: g.id, title: g.title, color: buttonColor(look, g, nexustoolsColor()), active: groupActive(g, graphNodes(node), node), observed: observed.includes(g.id) })),
		value: sensorValue(s, graphGroups(node), graphNodes(node), node),
		none: graphGroups(node).length === 0,
	};
}

// --- the block ---------------------------------------------------------------

function createBlock(node) {
	const wrapper = el("div", `width:100%;height:100%;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:12px ${FONT};color:#e6e6e6;`);
	const content = el("div", `display:flex;flex-direction:column;gap:${GAP}px;`);
	const list = el("div", `display:flex;flex-direction:column;gap:${GAP}px;`);
	const status = el("div", `height:${STATUS_H}px;line-height:${STATUS_H}px;font-size:11px;color:#8a8a8a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`);
	content.append(list, status);
	wrapper.appendChild(content);
	list.addEventListener("pointerdown", (e) => e.stopPropagation()); // never a node drag
	list.addEventListener("click", (e) => {
		const row = e.target.closest?.("[data-group-id]");
		if (!row) return;
		const s = readSettings(node);
		const visible = visibleGroups(s, graphGroups(node)).map((g) => g.id);
		writeSettings(node, { ...s, selected: clickSelection(s, visible, Number(row.dataset.groupId)) });
		render(node);
		node.graph?.setDirtyCanvas(true, true);
		markChanged();
	});
	return { wrapper, content, list, status, key: "", rowCount: -1, height: 0, appearance: null };
}

function render(node) {
	const st = node._ig;
	const v = view(node);
	const key = JSON.stringify(v);
	if (key === st.key) return;
	st.key = key;
	st.list.replaceChildren(
		...v.rows.map((r) => {
			const text = readableText(r.color) || "#e6e6e6";
			const b = el("button", `display:flex;align-items:center;gap:6px;width:100%;height:${ROW_H}px;margin:0;padding:0 6px;box-sizing:border-box;border-radius:4px;cursor:pointer;font:12px ${FONT};text-align:left;` +
				`background:${r.color};color:${text};border:2px solid ${r.observed ? ACCENT : "transparent"};${r.observed ? "" : "opacity:0.75;"}`);
			b.type = "button";
			b.dataset.groupId = String(r.id);
			b.title = `${r.observed ? "Observed" : "Click to observe"} — ${r.active ? "group active" : "group inactive (muted, bypassed or empty)"}. Clicking never changes the group.`;
			const check = el("span", `flex:none;width:14px;height:14px;box-sizing:border-box;border:1.5px solid ${text};border-radius:3px;font-size:11px;line-height:11px;text-align:center;`, r.observed ? "✓" : "");
			const title = el("span", "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;", r.title);
			const state = el("span", `flex:none;padding:0 5px;border-radius:3px;background:rgba(0,0,0,0.35);color:${r.active ? "#7ee08a" : "#b0b0b0"};font-size:10.5px;`, r.active ? "active" : "inactive");
			b.append(check, title, state);
			return b;
		})
	);
	if (!v.rows.length) st.list.appendChild(el("div", `height:${ROW_H}px;line-height:${ROW_H}px;color:#8a8a8a;`, v.none ? "No groups in this workflow." : "No groups picked (⚙ › Groups)."));
	st.status.textContent = `Selection status → ${v.value ? "TRUE" : "FALSE"}${v.s.inverse ? " (Inverse)" : ""}${node.type === "NexusTools_IsActiveGroupSwitch" ? ` → output ${v.value ? "input_A" : "input_B"}` : ""}`;
	if (Math.max(1, v.rows.length) !== st.rowCount) {
		st.rowCount = Math.max(1, v.rows.length);
		measure(node);
		if (!app.configuringGraph) fit(node);
	}
}

const blockHeight = (node) => PAD * 2 + node._ig.rowCount * ROW_H + node._ig.rowCount * GAP + STATUS_H;

// Under Vue Nodes the laid-out content's height when it is on screen; the classic canvas uses blockHeight.
function measure(node) {
	const st = node._ig;
	const h = vueNodesEnabled(app) && st.content.offsetHeight;
	st.height = h ? h + PAD * 2 : blockHeight(node);
	st.wrapper.style.minHeight = `${st.height}px`;
}

// The node at its natural height (the Start Seconds rule: Vue Nodes keep an asked size, so the node takes the height it is drawn with).
function fit(node) {
	node.setDirtyCanvas(true, true);
	if (!vueNodesEnabled(app)) return node.setSize([node.size[0], node.computeSize()[1]]);
	node.setSize([node.size[0], 1]);
	return new Promise((resolve) =>
		setTimeout(() => {
			const box = node._ig.wrapper.closest("[data-node-id]");
			if (box && node.size[1] === 1) node.setSize([node.size[0], Math.round(box.getBoundingClientRect().height / app.canvas.ds.scale) - window.LiteGraph.NODE_TITLE_HEIGHT]);
			resolve();
		}, 50)
	);
}

// --- the settings panel ------------------------------------------------------
// Two kinds of controls:
//   LIVE  -- All | Pick and the Pick boxes -- apply AT ONCE to the node (its list, the next Queue) and are recorded as one change each;
//            closing never takes them back.
//   DRAFT -- Selection, Inverse, Color mode, Custom color (DRAFT_KEYS) -- stay in the panel until Save: the node and the next Queue keep the
//            saved values, and closing without Save (×, Escape, a press outside) drops them. The two colors (APPEARANCE_KEYS) are only
//            PREVIEWED on the node's buttons while the panel is open (node._ig.appearance); closing without Save shows the saved ones again.
//   Reset / Factory reset   the draft becomes the saved defaults / the factory ones
//   Save                    writes the draft to this node, closes
//   Save as default         the same Save, then makes the preferences (never group ids) the defaults of new nodes
const DRAFT_KEYS = ["selection", "inverse", "color_mode", "custom_color"];
const APPEARANCE_KEYS = ["color_mode", "custom_color"];
const draftOf = (settings) => Object.fromEntries(DRAFT_KEYS.map((key) => [key, settings[key]]));
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: `${NODE_CLASSES[node.type]} Settings`, width: 300, marker: "nexustoolsIsGroupActiveSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { section, close } = shell;
	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";

	let draft = draftOf(readSettings(node));
	const shown = () => ({ ...readSettings(node), ...draft });
	const commit = (settings) => {
		writeSettings(node, settings);
		render(node);
		node.graph?.setDirtyCanvas(true, true);
		markChanged();
	};
	// a draft key goes to the draft, anything else to the node at once
	const set = (patch) => {
		if (Object.keys(patch).every((key) => DRAFT_KEYS.includes(key))) Object.assign(draft, patch);
		else commit({ ...readSettings(node), ...patch });
		paint();
	};

	const segmented = (options, key, vertical) => {
		const row = el("div", `display:flex;${vertical ? "flex-direction:column;gap:4px;" : ""}`);
		const buttons = options.map(([v, label], i) => {
			const radius = vertical ? "5px" : i === 0 ? "5px 0 0 5px" : i === options.length - 1 ? "0 5px 5px 0" : "0";
			const b = el("button", `flex:1 1 0;height:26px;padding:0 6px;border:1px solid #454951;${!vertical && i ? "border-left:0;" : ""}border-radius:${radius};font:12px ${FONT};cursor:pointer;`, label);
			b.type = "button";
			b.addEventListener("click", () => set({ [key]: v }));
			row.appendChild(b);
			return [v, b];
		});
		const paint = (s) => {
			for (const [v, b] of buttons) {
				const on = s[key] === v;
				b.setAttribute("aria-pressed", String(on));
				b.style.background = on ? ACCENT : "transparent";
				b.style.color = on ? "#ffffff" : "#b9bec6";
			}
		};
		return { row, paint };
	};
	const checkbox = (label, key) => {
		const row = el("label", "display:flex;align-items:center;gap:6px;color:#b9bec6;cursor:pointer;");
		const input = el("input", "margin:0;cursor:pointer;");
		input.type = "checkbox";
		input.addEventListener("change", () => set({ [key]: input.checked }));
		row.append(input, el("span", "", label));
		return { row, paint: (s) => (input.checked = s[key]) };
	};

	const groupsMode = segmented(GROUP_MODES, "groups", false);
	const pickList = el("div", "display:flex;flex-direction:column;gap:3px;margin-top:8px;");
	section("Groups").append(groupsMode.row, pickList, el("div", hintCss, "All: every group of this workflow. Pick: only the groups ticked here."));
	const selection = segmented(SELECTION_MODES, "selection", true);
	section("Selection").append(selection.row, el("div", hintCss, "Free: several groups; TRUE only when all of them are active."));
	const inverse = checkbox("Inverse", "inverse");
	section("Output").append(inverse.row, el("div", hintCss, "Nothing observed: always FALSE, Inverse or not."));
	const colorMode = segmented(COLOR_MODE_OPTIONS, "color_mode", false);
	const colorRow = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin-top:8px;");
	colorRow.appendChild(el("span", "color:#b9bec6;", "Custom color"));
	const color = colorSwatch({ title: "The color of every group button in Custom", defaultColor: nexustoolsColor });
	colorRow.appendChild(color);
	section("Appearance").append(colorMode.row, colorRow, el("div", hintCss, "Color mode: NexusTools Default Color, each group's own color, or the Custom color. Only the look: the badge shows each group's state."));
	// picking a color means using it: it switches the draft to Custom
	color.addEventListener("input", () => set({ color_mode: "custom", custom_color: validateColor(color.value, nexustoolsColor()) }));

	function paintPickList(s) {
		pickList.style.display = s.groups === "pick" ? "flex" : "none";
		const groups = graphGroups(node);
		pickList.replaceChildren(
			...groups.map((g) => {
				const row = el("label", "display:flex;align-items:center;gap:6px;color:#d6d8dc;cursor:pointer;");
				const input = el("input", "margin:0;cursor:pointer;");
				input.type = "checkbox";
				input.checked = s.pick.includes(g.id);
				input.addEventListener("change", () => {
					const pick = readSettings(node).pick;
					set({ pick: input.checked ? [...pick, g.id] : pick.filter((id) => id !== g.id) });
				});
				row.append(input, el("span", `flex:none;width:10px;height:10px;border-radius:2px;background:${g.color ?? NEUTRAL};`), el("span", "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;", g.title));
				return row;
			})
		);
		if (!groups.length) pickList.appendChild(el("div", "color:#8b919a;font-size:11px;", "No groups in this workflow."));
	}
	function paint() {
		const s = shown();
		for (const c of [groupsMode, selection, inverse, colorMode]) c.paint(s);
		color.value = (s.custom_color ?? nexustoolsColor()).toLowerCase();
		colorRow.style.opacity = s.color_mode === "custom" ? "" : "0.5";
		paintPickList(s);
		node._ig.appearance = Object.fromEntries(APPEARANCE_KEYS.map((key) => [key, draft[key]]));
		render(node);
	}

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved Selection, Inverse and colors (previewed on the node). Nothing is saved until you press Save.";
	factoryBtn.title = "Show the factory Selection, Inverse and colors -- the NexusTools Default Color -- (previewed on the node). Nothing is saved until you press Save.";
	saveBtn.title = "Save Selection, Inverse and the colors on this node (Groups and Pick are already applied).";
	defaultBtn.title = `Save on this node, then make Groups, Selection, Inverse and the colors the defaults of every new ${NODE_CLASSES[node.type]} node. Group choices are never defaults.`;
	resetBtn.addEventListener("click", () => {
		draft = draftOf(nodeDefaults(node.type));
		paint();
	});
	factoryBtn.addEventListener("click", () => {
		draft = draftOf(factory());
		paint();
	});
	saveBtn.addEventListener("click", () => {
		commit(shown());
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		commit(shown());
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, node.type, defaultsEntry(readSettings(node)));
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});

	paint();
	// closed in any way: the buttons show the saved colors again (after a Save, the saved colors ARE the previewed ones)
	shell.show(nodeClientRect(node), () => {
		node._ig.appearance = null;
		render(node);
	});
}

for (const nodeClass in NODE_CLASSES) setNodeSettings(nodeClass, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node --------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.IsGroupActive",
	// A link on `active` in a loaded workflow (made before its slot was removed) is kept -- it still replaces the groups' state, as it did --
	// and pointed out once, for the user to remove.
	afterConfigureGraph() {
		const linked = [...liveNodes].filter((node) => node.graph === app.graph && node.inputs?.some((i) => i.name === "active" && i.link != null));
		if (!linked.length) return;
		toast("warn", `${linked.map((node) => `${NODE_CLASSES[node.type]} #${node.id}`).join(", ")}: its internal "active" input is linked (an older workflow). The link replaces the groups' state: remove it to let the node read the groups.`);
	},
	setup() {
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of liveNodes) if (node.graph === app.canvas.graph) render(node);
			return r;
		};
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (!(nodeData.name in NODE_CLASSES)) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const w = activeWidget(this);
			w.computeSize = () => [0, -4];
			w.type = "hidden";
			w.draw = () => {};
			w.options.hidden = true; // Vue Nodes: no widget row
			w.serializeValue = () => value(this); // the prompt gets the groups' state now; the workflow keeps w.value
			dropInternalSlots(this, ["active"]); // set by the node only: never a link
			writeSettings(this, nodeDefaults(nodeData.name));
			this._ig = createBlock(this);
			const widget = this.addDOMWidget("nexustools_is_group_active", "div", this._ig.wrapper, { serialize: false });
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), vueNodesEnabled(app) ? this._ig.height : blockHeight(this)];
			render(this);
			if (this.size) this.size = this.computeSize();
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, ["active"]);
			render(this);
			return r;
		};

		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, ["active"])) return false;
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		// an older workflow's link on `active` removed: its slot goes too (once LiteGraph has finished the disconnection)
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			if (this.inputs?.some((i) => i.name === "active" && i.link == null)) dropInternalSlotsLater(this, ["active"]);
			return r;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		const onAdded = nodeType.prototype.onAdded;
		nodeType.prototype.onAdded = function () {
			const r = onAdded?.apply(this, arguments);
			if (this._ig) liveNodes.add(this);
			return r;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			liveNodes.delete(this);
			return onRemoved?.apply(this, arguments);
		};
	},
});
