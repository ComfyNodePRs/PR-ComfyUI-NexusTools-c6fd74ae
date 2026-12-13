// The common header of the production NexusTools nodes, the same under the classic canvas and Vue Nodes:
//   - its ⚙ and ? in ComfyUI's selection toolbox (the bar above a selection), shown while the selection is that one node: a ⚙ for a node
//     type whose own file has a settings panel (setNodeSettings), and a Help button for every one -- its own Help page, or the Help home
//     while it has none. ComfyUI shows no toolbox when its Show selection toolbox setting is off: the node then has neither;
//   - its title bar and body colors, the global NexusTools Node Header / Node Body Colors, as DEFAULTS only: a color given to a node itself
//     (node.color / node.bgcolor, saved in the workflow) still wins, and nothing is written to a node or a workflow;
//   - the socket color of the NexusTools data types (ComfyUI has none for them): one fixed color, not a setting;
//   - the ComfyUI side of the notifications (nexustools_notifications.js): notifyUserAttention(node, eventKey, workflow) for a node that has just
//     finished and now waits for the user -- the sound, or the toast with the node's outline (and how long it lasts) or a centered message
//     box, with that node's settings (its own, or the global ones it follows) -- what a node settings panel needs to edit them
//     (NOTIFICATION_PANEL_OPTIONS), and the one row of Settings > NexusTools > Notifications, made of the same controls.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { closeNexusToolsHelp, openNexusToolsHelp } from "./nexustools_help.js";
import { documentForNode } from "./nexustools_help_registry.js";
import {
	CUSTOM_SOUND_PATH,
	NODE_SOUNDS_DIR,
	NOTIFICATION_COLORS,
	createAttentionRegistry,
	createNotifier,
	effectiveNotificationSettings,
	notificationControls,
	oneChannel,
	playBuffer,
	playBuiltInSound,
	storeChosenSound,
} from "./nexustools_notifications.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { ACCENT } from "./nexustools_settings_panel.js";

// the production node ids
const NODES = new Set([
	"NexusTools_SpeakerDiarization",
	"NexusTools_DiarizationModelsLoader",
	"NexusTools_LoadSeparationModel",
	"NexusTools_LoadAudio",
	"NexusTools_StartSeconds",
	"NexusTools_DurationSeconds",
	"NexusTools_IsGroupActive",
	"NexusTools_IsActiveGroupSwitch",
	"NexusTools_SaveAudio",
	"NexusTools_PreviewAudio",
	"NexusTools_Mixer",
	"NexusTools_LoadPreset",
	"NexusTools_FxLoader",
	"NexusTools_LoadVideo",
	"NexusTools_VideoFrameExtractor",
	"NexusTools_VideoCompare",
	"NexusTools_RegionsGenerator",
	"NexusTools_RegionsAssembler",
	"NexusTools_H3RegionReferences",
	"NexusTools_SaveVideo",
	"NexusTools_VUMeter",
	"NexusTools_VoiceChanger",
	"NexusTools_VoiceChangerModelLoader",
	"NexusTools_ClearResults", // frontend-only (nexustools_clear_results.js)
]);
// type -> its socket / link color: the model and context types one teal; an FX chain (configuration, not audio) a muted violet of its own
const DATA_TYPE_COLORS = { NEXUSTOOLS_DIARIZATION_MODELS: "#008080", NEXUSTOOLS_SEPARATION_MODEL: "#008080", NEXUSTOOLS_COSYVOICE3_VC_MODEL: "#008080", NEXUSTOOLS_REGION_CONTEXT: "#008080", NEXUSTOOLS_FX_CHAIN: "#9a7fc4" };

const settingsPanels = {}; // node_id -> { open(node, anchor), close(node) }
const nodeClasses = [];
const liveNodes = new Set();

// The ⚙ of a node type: `open(node, anchor)` opens (or, open already, closes) its settings panel, `close(node)` closes it.
export function setNodeSettings(type, panel) {
	settingsPanels[type] = panel;
}

// A node's rect on the page (the anchor its panels and Help are placed beside).
export function nodeClientRect(node) {
	const box = app.canvas.canvas.getBoundingClientRect();
	const { scale, offset } = app.canvas.ds;
	const titleH = window.LiteGraph.NODE_TITLE_HEIGHT;
	const left = box.left + (node.pos[0] + offset[0]) * scale;
	const top = box.top + (node.pos[1] - titleH + offset[1]) * scale;
	return { left, top, right: left + node.size[0] * scale, bottom: top + (node.size[1] + titleH) * scale };
}

// --- ⚙ and ? in ComfyUI's selection toolbox ------------------------------------------------------------------------------------------------
// ComfyUI asks every extension which commands its toolbox shows for each selected item, and runs a command without telling it which item
// it was shown for: both the hook and the commands read the selection, which must be ONE production node.
export const SETTINGS_COMMAND = "NexusTools.Node.Settings";
export const HELP_COMMAND = "NexusTools.Node.Help";
// the class of the <i> the toolbox draws a command's icon with
export const SETTINGS_ICON = "nexustools-toolbox-settings";
const HELP_ICON = "icon-[lucide--circle-question-mark]"; // ComfyUI's own (1.52.7 and 1.43.17)

// The node the toolbox's ⚙ ? are for: the selection when it is one production node, else null.
export function toolboxNode(selection) {
	if (selection?.size !== 1) return null;
	const [item] = selection;
	return NODES.has(item?.type) ? item : null;
}

// The commands shown for `node`: ⚙ (when its type has a settings panel), then ?.
export const toolboxCommands = (node) => (node ? (settingsPanels[node.type] ? [SETTINGS_COMMAND, HELP_COMMAND] : [HELP_COMMAND]) : []);

// What a settings panel takes for its ⚙: a press on the toolbox's ⚙ is the toggle (a second click closes the panel), not a press outside
// the panel. Only that button: its Help, Pin or any native button is outside.
export const SETTINGS_ANCHOR = { contains: (target) => !!target?.closest?.(".selection-toolbox button")?.querySelector(`i.${SETTINGS_ICON}`) };

function openSettings() {
	const node = toolboxNode(app.canvas.selectedItems);
	const panel = node && settingsPanels[node.type];
	if (!panel) return;
	closeNexusToolsHelp(); // Help beside a node stays open while the graph is used: the settings panel takes its place
	panel.open(node, SETTINGS_ANCHOR);
}

function openHelp() {
	const node = toolboxNode(app.canvas.selectedItems);
	if (!node) return;
	settingsPanels[node.type]?.close(node); // an open settings panel is closed first: its draft is discarded, never saved
	return openNexusToolsHelp({ document: documentForNode(node.type)?.id, anchor: nodeClientRect(node) }); // beside the node, never over it
}

// A solid 8-tooth gear on a 24 x 24 grid (the teeth are straight segments between an outer and an inner radius); its hub is cut out.
function gearPath() {
	const points = [];
	const step = (Math.PI * 2) / 8;
	const half = step * 0.17;
	for (let i = 0; i < 8; i++) {
		const a = i * step - Math.PI / 2;
		for (const [r, t] of [[7.3, a - half * 1.7], [10, a - half], [10, a + half], [7.3, a + half * 1.7]]) points.push([12 + r * Math.cos(t), 12 + r * Math.sin(t)]);
	}
	return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
}

// The gear as a mask filled with its text color, sized like ComfyUI's own icon classes (1.2em square).
const GEAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${gearPath()}M15.2 12a3.2 3.2 0 1 0-6.4 0a3.2 3.2 0 1 0 6.4 0Z"/></svg>`;
const gearMask = `url("data:image/svg+xml,${encodeURIComponent(GEAR_SVG)}") center / contain no-repeat`;
// Both icons fill with their color (a mask over currentColor): the NexusTools Default Color, on the ⚙ ? of the toolbox only -- ComfyUI's own
// circle-question elsewhere and the toolbox's other icons keep theirs.
const GEAR_CSS =
	`.${SETTINGS_ICON}{display:inline-block;width:1.2em;height:1.2em;background-color:currentColor;-webkit-mask:${gearMask};mask:${gearMask};}` +
	`.selection-toolbox i.${SETTINGS_ICON},.selection-toolbox i[class~="${HELP_ICON}"]{color:${ACCENT};}`;

// the tooltips are locales/en/commands.json's (nexustools_selection_pin.js gives them in another UI language)
export const TOOLBOX_COMMANDS = [
	{ id: SETTINGS_COMMAND, icon: SETTINGS_ICON, label: "Node settings", function: openSettings },
	{ id: HELP_COMMAND, icon: HELP_ICON, label: "Node Help", function: openHelp },
];

// --- header and body colors ---------------------------------------------------------------------------------------------------------------
// Classic: the node class's color / bgcolor, which LiteGraph draws a node with when the node has none of its own. Vue Nodes read only the
// node's own colors, so there the header and body surface variables are set on the NexusTools nodes of the graph shown (an own color is an
// inline style: it wins). The header paints from --node-header, the body from --node.
let classicColors = "";
let vueKey = "";
const vueStyle = document.createElement("style");

function syncHeaderColor() {
	const color = getNexusToolsSetting(SETTING_IDS.nodeHeaderColor);
	const bgcolor = getNexusToolsSetting(SETTING_IDS.nodeBodyColor);
	if (`${color}|${bgcolor}` !== classicColors) {
		classicColors = `${color}|${bgcolor}`;
		for (const nodeClass of nodeClasses) Object.assign(nodeClass, { color, bgcolor });
		app.canvas.setDirty(true, true);
	}
	const graph = app.canvas.graph;
	const ids = [...liveNodes].filter((node) => node.graph === graph).map((node) => node.id);
	const key = `${color}|${bgcolor}|${ids}`;
	if (key === vueKey) return;
	vueKey = key;
	vueStyle.textContent = ids.length ? `${ids.map((id) => `.lg-node[data-node-id="${id}"]`).join(",")}{--node-header:${color};--node:${bgcolor}}` : "";
}

// --- sockets -----------------------------------------------------------------------------------------------------------------------------
// A color palette resets every type's color when it loads (to its own color for the type, or none), so the classic maps answer with
// DATA_TYPE_COLORS whenever the palette gives none; Vue Nodes read --color-datatype-<TYPE>, which a palette sets inline over this.
function colorDataTypes() {
	for (const colors of [app.canvas.default_connection_color_byType, app.canvas.constructor.link_type_colors]) {
		for (const type of Object.keys(DATA_TYPE_COLORS)) {
			let palette = colors[type];
			Object.defineProperty(colors, type, {
				configurable: true,
				enumerable: true,
				get: () => palette || DATA_TYPE_COLORS[type],
				set: (value) => (palette = value),
			});
		}
	}
	const style = document.createElement("style");
	style.textContent =
		`:root{${Object.entries(DATA_TYPE_COLORS).map(([type, color]) => `--color-datatype-${type}:${color};`).join("")}}` +
		// the Pause notifications row of the settings dialog: its controls under its title, the full width
		`[data-setting-id="${NOTIFICATIONS_ROW.id}"]>div{flex-direction:column;align-items:stretch;}` +
		`[data-setting-id="${NOTIFICATIONS_ROW.id}"] .form-input>*{flex:1 1 auto;}` +
		// the toolbox's ⚙ ?
		GEAR_CSS +
		// a workflow tab that holds a waiting node while another workflow is on screen (see paintTabs)
		`.workflow-tab.${TAB_ALERT}{box-shadow:inset 0 0 0 2px var(--${TAB_ALERT});background-color:color-mix(in srgb,var(--${TAB_ALERT}) 30%,transparent);border-radius:6px;}`;
	document.head.append(style, vueStyle, attentionStyle);
}

// --- notifications: sounds -------------------------------------------------------------------------------------------------------------
let audioContext = null;
const decoded = new Map(); // user-data path -> the stored sound, decoded once (a promise of an AudioBuffer, or of null)

// The custom file a Custom sound plays: the node's own (customSound: { ref }), else the global one -- or none.
const customSoundPath = (customSound) => (customSound ? `${NODE_SOUNDS_DIR}/${customSound.ref}` : getNexusToolsSetting(SETTING_IDS.notifyCustomSound) ? CUSTOM_SOUND_PATH : null);

// -> stop() of the sound now playing, or undefined when nothing plays.
async function playSound(id, customSound) {
	// before any click or key press in the page the browser refuses to start audio: stay silent instead of having it log a warning
	if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
	audioContext ??= new AudioContext();
	if (audioContext.state === "suspended") await audioContext.resume();
	if (id !== "custom") return playBuiltInSound(audioContext, id);
	// Custom sound: the file chosen in a panel and not saved yet (from memory), else the stored file, or nothing at all (never another sound)
	if (customSound?.file) return audioContext.decodeAudioData(await customSound.file.arrayBuffer()).then((buffer) => playBuffer(audioContext, buffer), () => {});
	const path = customSoundPath(customSound);
	if (!path) return;
	if (!decoded.has(path)) decoded.set(path, api.getUserData(path).then((r) => (r.ok ? r.arrayBuffer() : null)).then((data) => data && audioContext.decodeAudioData(data)).catch(() => null));
	const buffer = await decoded.get(path);
	if (buffer) return playBuffer(audioContext, buffer);
	decoded.delete(path); // read again next time
}

// Plays a sound once, at the user's request: a preview still playing is cut first. Nothing else happens -- no toast, no outline, no waiting
// cycle used up -- and Beep does not matter.
let stopPreview = null;
let previewToken = 0;
export async function previewNotificationSound(id, customSound = null) {
	const token = ++previewToken;
	stopPreview?.();
	stopPreview = null;
	const stop = await playSound(id, customSound);
	if (token !== previewToken) stop?.(); // a newer preview started meanwhile
	else stopPreview = stop || null;
}

const reportError = (detail) => app.extensionManager.toast.add({ severity: "error", summary: "NexusTools notification sound", detail, life: 8000 });

// A node's own custom sound: stored once under a new name, never overwritten (see NODE_SOUNDS_DIR). Only at the panel's Save: until then
// the chosen file is a draft in memory ({ name, file }), and Cancel leaves no file behind.
async function storeNodeSound(file) {
	const ref = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
	await api.storeUserData(`${NODE_SOUNDS_DIR}/${ref}`, file, { overwrite: false, stringify: false, throwOnError: true });
	return { ref, name: file.name };
}

// What a node settings panel passes to its Notifications controls (nexustools_notifications.js notificationControls).
export const NOTIFICATION_PANEL_OPTIONS = Object.freeze({
	withMode: true,
	preview: (draft) => previewNotificationSound(draft.sound, draft.customSound),
	chooseCustomSound: (file) => ({ name: file.name, file }),
	saveCustomSound: (draft) => storeChosenSound(draft, storeNodeSound),
	// a Custom node saved before nodes had their own file plays the global one
	customSoundName: (draft) => draft.customSound?.name || (getNexusToolsSetting(SETTING_IDS.notifyCustomSound) ? `${getNexusToolsSetting(SETTING_IDS.notifyCustomSound)} (global)` : ""),
	reportError,
});

// --- notifications: what the user sees ---------------------------------------------------------------------------------------------------
// An outline around the node, in its Visual Color, until the user works in that workflow again (a press on its canvas or one of its nodes),
// Blink 10 Seconds at most 10 s. Classic: drawn over the canvas (drawAttention); Vue Nodes: a box-shadow on the node's element, from a style
// sheet rebuilt for the workflow on screen. A blinking outline is redrawn by one timer while any outline is left.
const attention = createAttentionRegistry();
const attentionStyle = document.createElement("style");
let attentionTimer = 0;
const activeWorkflow = () => app.extensionManager.workflow?.activeWorkflow ?? null;
// a node of the graph on screen, inside a subgraph or not
const nodeKey = (node) => `${node.graph?.id ?? ""}:${node.id}`;
const graphNode = (key) => {
	const at = key.lastIndexOf(":");
	return app.canvas.graph && String(app.canvas.graph.id ?? "") === key.slice(0, at) ? app.canvas.graph.getNodeById(key.slice(at + 1)) : null;
};

// The workflow tabs on screen: workflow -> its tab element. Read from ComfyUI's own WorkflowTab components (their workflowOption.workflow is
// the workflow object itself, the one a Run was submitted from; workflowTabRef is the element they render), never from a tab's text or
// place. None when ComfyUI shows no tabs (Workflow Tabs Position other than Topbar).
const TAB_ALERT = "nexustools-tab-alert";
function workflowTabElements() {
	const tabs = new Map();
	const walk = (vnode) => {
		if (!vnode || typeof vnode !== "object") return;
		if (vnode.component) {
			const c = vnode.component;
			if (c.type.__name === "WorkflowTab" && c.refs.workflowTabRef) tabs.set(c.props.workflowOption?.workflow, c.refs.workflowTabRef);
			return walk(c.subTree);
		}
		if (vnode.suspense) walk(vnode.suspense.activeBranch);
		if (Array.isArray(vnode.children)) for (const child of vnode.children) walk(child);
	};
	walk(document.getElementById("vue-app")?._vnode);
	return tabs;
}

let paintedTabs = new Set();
function paintTabs(lit) {
	const painted = new Set();
	if (lit.length) {
		for (const [workflow, element] of workflowTabElements()) {
			const hit = lit.find((tab) => tab.workflow === workflow);
			if (!hit) continue;
			element.style.setProperty(`--${TAB_ALERT}`, NOTIFICATION_COLORS[hit.color].hex);
			element.classList.add(TAB_ALERT);
			painted.add(element);
		}
	}
	for (const element of paintedTabs) if (!painted.has(element)) element.classList.remove(TAB_ALERT);
	paintedTabs = painted;
}

function refreshAttention() {
	const now = performance.now();
	attention.expire(now);
	const open = app.extensionManager.workflow?.openWorkflows;
	if (open) attention.forget((workflow) => open.includes(workflow));
	paintTabs(attention.litTabs(activeWorkflow(), now));
	const lit = attention.lit(activeWorkflow(), now).filter(({ node }) => graphNode(node));
	attentionStyle.textContent = lit
		.map(({ node, color }) => `.lg-node[data-node-id="${node.slice(node.lastIndexOf(":") + 1)}"]{box-shadow:0 0 0 4px ${NOTIFICATION_COLORS[color].hex},0 0 18px 6px ${NOTIFICATION_COLORS[color].hex};}`)
		.join("");
	app.canvas.setDirty(true, false);
	if (!attention.size) {
		clearInterval(attentionTimer);
		attentionTimer = 0;
	}
}

function drawAttention(ctx) {
	if (!attention.size || app.extensionManager.setting.get("Comfy.VueNodes.Enabled")) return;
	for (const { node, color } of attention.lit(activeWorkflow(), performance.now())) {
		const target = graphNode(node);
		if (!target) continue;
		const [x, y, w, h] = target.boundingRect;
		ctx.save();
		ctx.strokeStyle = NOTIFICATION_COLORS[color].hex;
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 10);
		ctx.stroke();
		ctx.restore();
	}
}

// The user works in the workflow on screen (a press in the graph area): its outlines end.
window.addEventListener(
	"pointerdown",
	(e) => {
		const area = app.canvas?.canvas?.parentElement;
		if (attention.size && area?.contains(e.target) && attention.dismissWorkflow(activeWorkflow())) refreshAttention();
	},
	{ capture: true, passive: true }
);

// Center Alert: a message box in the middle of ComfyUI (not the browser's alert(), which would stop the page), closed by OK or Escape. A
// newer one replaces it.
let closeCenterAlert = null;
function openCenterAlert(message) {
	closeCenterAlert?.();
	const backdrop = document.createElement("div");
	backdrop.dataset.nexustoolsCenterAlert = "1";
	backdrop.style.cssText = "position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.35);";
	const box = document.createElement("div");
	box.setAttribute("role", "alertdialog");
	box.setAttribute("aria-label", "NexusTools");
	box.style.cssText =
		"min-width:280px;max-width:480px;padding:18px 20px 14px;border:1px solid #3d4148;border-radius:8px;background:#202125;color:#e6e6e6;font:13px 'Segoe UI', system-ui, sans-serif;box-shadow:0 12px 40px rgba(0,0,0,0.5);";
	const title = document.createElement("div");
	title.textContent = "NexusTools";
	title.style.cssText = "margin-bottom:8px;font-weight:600;font-size:14px;";
	const text = document.createElement("div");
	text.textContent = message;
	text.style.cssText = "margin-bottom:14px;line-height:1.4;white-space:pre-wrap;";
	const ok = document.createElement("button");
	ok.type = "button";
	ok.textContent = "OK";
	ok.className = "p-button p-component p-button-sm";
	ok.style.cssText = "display:block;margin-left:auto;";
	box.append(title, text, ok);
	backdrop.appendChild(box);
	const onKey = (e) => {
		if (e.key !== "Escape" && e.key !== "Enter") return;
		e.stopPropagation();
		close();
	};
	function close() {
		backdrop.remove();
		window.removeEventListener("keydown", onKey, true);
		if (closeCenterAlert === close) closeCenterAlert = null;
	}
	ok.addEventListener("click", close);
	window.addEventListener("keydown", onKey, true);
	document.body.appendChild(backdrop);
	ok.focus();
	closeCenterAlert = close;
}

function startAttention(node, { effect, color, message }, workflow = activeWorkflow()) {
	if (effect === "center") return openCenterAlert(message);
	// on screen: a toast and the node's outline; in a workflow not on screen: its tab alone, until the user returns there (then the outline)
	if (workflow === activeWorkflow()) app.extensionManager.toast.add({ severity: "info", summary: "NexusTools", detail: message, life: 5000 });
	attention.start(workflow, nodeKey(node), { effect, color }, performance.now());
	attentionTimer ||= setInterval(refreshAttention, 125);
	refreshAttention();
}

// the global settings, as a notification reads them (one channel: an older pair of both is Beep alone)
const globalNotifications = () =>
	oneChannel({
		beep: getNexusToolsSetting(SETTING_IDS.notifyBeep),
		sound: getNexusToolsSetting(SETTING_IDS.notifySound),
		visual: getNexusToolsSetting(SETTING_IDS.notifyVisual),
		visualEffect: getNexusToolsSetting(SETTING_IDS.notifyVisualEffect),
		visualColor: getNexusToolsSetting(SETTING_IDS.notifyVisualColor),
		alertMessage: getNexusToolsSetting(SETTING_IDS.notifyAlertMessage),
	});

const notify = createNotifier({
	// read when the notification happens: a node that follows the global settings always gets the current ones
	settings: (node) => effectiveNotificationSettings(node.properties, globalNotifications()),
	playSound,
	startAttention,
});

// A production NexusTools node has just finished and now waits for the user. `eventKey` names this waiting cycle: a key notifies once.
// `node` may be the node on screen or what its event knows of it -- { id, type, title, properties, graph: { id } } -- when its workflow
// tab (`workflow`, default: the one on screen) is not on screen. Never throws, and does nothing to the node beyond the transient outline.
export function notifyUserAttention(node, eventKey, workflow) {
	return NODES.has(node?.type) ? notify(node, eventKey, workflow) : false;
}

// --- Settings > NexusTools > Notifications: ONE row, the same controls as a node panel --------------------------------------------------
// The values stay separate settings (nexustools_settings.js); this row shows them and writes each change at once. Its rows show and hide
// inside it, so what is shown always follows the values -- nothing depends on when the dialog redraws its own rows.
const NOTIFICATION_KEYS = { beep: "notifyBeep", sound: "notifySound", visual: "notifyVisual", visualEffect: "notifyVisualEffect", visualColor: "notifyVisualColor", alertMessage: "notifyAlertMessage" };

function dialogField(parent, label, control) {
	const row = document.createElement("div");
	row.style.cssText = "display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;min-height:34px;";
	const text = document.createElement("span");
	text.textContent = label;
	const right = document.createElement("span");
	right.style.cssText = "display:flex;align-items:center;justify-content:flex-end;";
	right.appendChild(control);
	row.append(text, right);
	parent.appendChild(row);
}

function dialogSelect(values, labels, value, onChange) {
	const select = document.createElement("select");
	select.className = "p-inputtext p-component";
	select.style.cssText = "padding:4px 8px;cursor:pointer;";
	for (const v of values) select.add(new Option(labels[v], v));
	select.value = value;
	select.addEventListener("change", () => onChange(select.value));
	return select;
}

function notificationsRow() {
	const element = document.createElement("div");
	element.style.cssText = "width:100%;";
	const draft = { ...globalNotifications(), customSound: null };
	notificationControls(element, draft, {
		field: dialogField,
		select: dialogSelect,
		preview: (d) => previewNotificationSound(d.sound),
		chooseCustomSound: async (file) => {
			await api.storeUserData(CUSTOM_SOUND_PATH, file, { overwrite: true, stringify: false, throwOnError: true });
			decoded.delete(CUSTOM_SOUND_PATH); // the global file was replaced (a node's never is)
			await app.extensionManager.setting.set(SETTING_IDS.notifyCustomSound, file.name);
			return null;
		},
		customSoundName: () => getNexusToolsSetting(SETTING_IDS.notifyCustomSound),
		reportError,
		onChange: (d) => {
			for (const [key, id] of Object.entries(NOTIFICATION_KEYS)) {
				if (getNexusToolsSetting(SETTING_IDS[id]) !== d[key]) app.extensionManager.setting.set(SETTING_IDS[id], d[key]);
			}
		},
	});
	return element;
}
const NOTIFICATIONS_ROW = {
	id: "NexusTools.Notifications.Settings",
	name: "Pause notifications",
	type: notificationsRow,
	category: ["🛠️ NexusTools", "Notifications", "Pause notifications"],
	defaultValue: "",
	sortOrder: 94, // the Notifications group before Node Defaults (nexustools_settings.js numbers its rows 100 down)
	tooltip: "How a NexusTools node that stops at its Pause tells you: a sound (Beep) or something to see (Beep Visual), one or the other. A node can follow these settings or have its own (its ⚙ panel).",
};

app.registerExtension({
	name: "NexusTools.NodeHeader",
	settings: [NOTIFICATIONS_ROW],
	commands: TOOLBOX_COMMANDS, // shown by nexustools_selection_pin.js's toolbox hook, after Pin / Unpin
	setup() {
		colorDataTypes();
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			syncHeaderColor();
			drawAttention(arguments[0]);
			return r;
		};
	},
	beforeRegisterNodeDef(nodeType, nodeData) {
		if (!NODES.has(nodeData.name)) return;
		nodeClasses.push(nodeType);
		nodeType.color = getNexusToolsSetting(SETTING_IDS.nodeHeaderColor);
		nodeType.bgcolor = getNexusToolsSetting(SETTING_IDS.nodeBodyColor);

		// ComfyUI's Parameters panel (right side panel) draws a custom widget -- a DOM block or a canvas-drawn one -- through the node's own
		// widget and leaves its own width in widget.width (WidgetLegacy, frontends 1.43 to 1.59). The classic canvas then lays the widget out
		// at that width instead of the node's: the block is squeezed (narrow panel) or overflows the node (wide panel), until a reload.
		// Nothing sizes these widgets by widget.width, so it stays unset; core widgets (combo, number, button...) are left alone.
		const addCustomWidget = nodeType.prototype.addCustomWidget;
		nodeType.prototype.addCustomWidget = function (widget) {
			const added = addCustomWidget.apply(this, arguments);
			if (added && (widget.element || typeof widget.draw === "function")) Object.defineProperty(added, "width", { configurable: true, get: () => undefined, set: () => {} });
			return added;
		};

		// only a node really in a graph (not a search preview or a clipboard instance) gets the Vue Nodes colors
		const onAdded = nodeType.prototype.onAdded;
		nodeType.prototype.onAdded = function () {
			const r = onAdded?.apply(this, arguments);
			liveNodes.add(this);
			return r;
		};
		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			liveNodes.delete(this);
			return onRemoved?.apply(this, arguments);
		};
	},
});
