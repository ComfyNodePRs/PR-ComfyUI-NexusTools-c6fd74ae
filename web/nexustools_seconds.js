import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import {
	SECONDS_FACTORY,
	SECONDS_SETTINGS_PROPERTY,
	clampSet,
	effectiveValue,
	formatPreset,
	formatValue,
	normalizeSecondsSettings,
	parseSeconds,
	presetEnabled,
	secondsSettingsError,
	sliderMax,
} from "./nexustools_seconds_settings.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { validateColor } from "./nexustools_speaker_settings.js";
import { linkSource, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, SECONDARY_CSS, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";

// Start Seconds / Duration Seconds - NexusTools (nodes/start_seconds.py, nodes/duration_seconds.py): one constant FLOAT each.
//
// The value lives ONLY in the node's socketless `value` widget, hidden here: saved with the workflow, sent in the prompt. The block under the
// output shows it in one of three modes -- preset buttons + field, slider + field, or the field alone -- from the node's own settings
// (nexustools_seconds_settings.js), edited in its ⚙ panel. A click, a slide, a typed value or Arrow Up / Down changes the widget at once and
// repaints the canvas; the change tracker records it when the gesture ends.
//
// Context limit: when the node feeds Load Audio / Load Video - NexusTools nodes (directly or through legacy Reroutes) whose source duration the browser
// already knows (their nexustoolsSourceDuration()), the shortest one is the node's range: the slider runs to it (whatever the configured
// Max, which only serves a node without that context), presets beyond it are disabled, the field cannot go past it, and a stored value beyond it is SHOWN and OUTPUT as the duration (nexustoolsValue(): what Load Audio previews,
// and the widget's serializeValue: what the prompt gets). The stored value and the settings are never rewritten by it, so a longer file
// gives the old value back and loading a workflow never modifies it. Checked after every canvas frame (a file change, a link, a decode).

const NODE_CLASSES = new Set(Object.keys(SECONDS_FACTORY));
const TITLES = { NexusTools_StartSeconds: "Start Seconds", NexusTools_DurationSeconds: "Duration Seconds" };
// the loaders with start_seconds / duration_seconds inputs, and their names in messages
const LOADERS = { NexusTools_LoadAudio: "Load Audio", NexusTools_LoadVideo: "Load Video" };
// Display mode Input: the `value_in` socket. In Input mode a value connected there is the output (the field is used while nothing is); in
// Buttons / Slider the socket refuses new links and the backend never runs what an existing one carries (nodes/start_seconds.py: lazy,
// requested only in Input mode) -- its label says "(inactive)". The hidden `mode` widget is the Display mode as the backend reads it,
// written with the settings (writeSettings) and again when a workflow is restored. No Start <-> Duration crossing, no loop.
// `value` and `mode` are widgets only: ComfyUI still gives every widget an input slot (it ignores the Python `socketless` flag), so those
// slots are removed (Speaker Diarization's rule), on creation and again after loading. A workflow saved before value_in may hold a link
// on the old `value` slot: it did set the output, so one whose meaning is certain (a FLOAT, no crossing, no loop) moves to value_in with
// the node in Input mode -- the same run; any other stays where it was, still setting the output as before, and is pointed out at load.
// the timing input each class feeds (the same rule as web/nexustools_load_audio.js SECONDS_INPUTS)
const LOADER_INPUT = { NexusTools_StartSeconds: "start_seconds", NexusTools_DurationSeconds: "duration_seconds" };
const MIN_W = 320;
const PAD = 6;
const ROW_H = 24;
const GAP = 4;
const ROW_GAP = 6;
const BUTTON_MIN_W = 28;
const FIELD_W = 64;
const UNIT_W = 8;
const FONT = "'Segoe UI', system-ui, sans-serif";
const MODES = [["buttons", "Buttons"], ["slider", "Slider"], ["input", "Input"]];
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
const liveNodes = new Set(); // Seconds nodes in a graph, whose context is checked after every canvas frame

const VALUE_IN = "value_in";
const WIDGET_ONLY_INPUTS = ["value", "mode"];
const valueWidget = (node) => node.widgets?.find((w) => w.name === "value");
const inputOf = (node, name) => node.inputs?.find((i) => i.name === name);
const markChanged = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();

const toast = (severity, detail) => toastAs(app, "NexusTools", severity, detail);

const readSettings = (node) => normalizeSecondsSettings(node.type, node.properties?.[SECONDS_SETTINGS_PROPERTY]);
function writeSettings(node, settings) {
	node.properties[SECONDS_SETTINGS_PROPERTY] = normalizeSecondsSettings(node.type, settings);
	syncMode(node);
}
// the hidden `mode` widget: the Display mode, for the backend
function syncMode(node) {
	const w = node.widgets?.find((w) => w.name === "mode");
	if (w) w.value = readSettings(node).mode;
}
// What a NEW node of this class starts with (and what Reset shows): its saved defaults, else the factory ones.
const nodeDefaults = (nodeClass) => normalizeSecondsSettings(nodeClass, activeNodeDefaultsProfile()?.node_defaults?.[nodeClass]);
// What the node shows: its own settings, or the open panel's draft while it is previewed.
const shownSettings = (node) => node._nts.preview ?? readSettings(node);

// --- context: the Load Audio / Load Video nodes this one feeds ----------------------

// Every Load Audio / Load Video input reached from `node`'s output `slot`, legacy Reroutes walked downstream: [{ target, name }].
function loaderInputs(node, slot) {
	const graph = node.graph;
	const found = [];
	const seen = new Set();
	const visit = (from, s) => {
		for (const id of from.outputs?.[s]?.links ?? []) {
			const link = graph.links?.get?.(id) ?? graph.links?.[id];
			const target = link && graph.getNodeById(link.target_id);
			if (!target || seen.has(target)) continue;
			seen.add(target);
			if (target.type === "Reroute") visit(target, 0);
			else if (target.type in LOADERS) found.push({ target, name: target.inputs?.[link.target_slot]?.name });
		}
	};
	if (graph) visit(node, slot);
	return found;
}

// The shortest source duration among the loaders this node feeds that know theirs, or null.
function context(node) {
	let shortest = null;
	for (const { target } of loaderInputs(node, 0)) {
		const d = target.nexustoolsSourceDuration();
		if (d !== null && (shortest === null || d < shortest)) shortest = d;
	}
	return shortest;
}

const shownValue = (node) => effectiveValue(valueWidget(node).value, node._nts.context);

// The link the output comes from, or null (the node's own value): value_in in Input mode, or an old link kept on `value`.
function feedingLink(node) {
	const legacy = inputOf(node, "value")?.link;
	if (legacy != null) return legacy;
	const link = inputOf(node, VALUE_IN)?.link;
	return link != null && readSettings(node).mode === "input" ? link : null;
}

const allLinks = (graph) => (graph?.links instanceof Map ? [...graph.links.values()] : Object.values(graph?.links ?? {}));

// Whether node `from`'s value depends on node id `id` (`from` itself included), from the graph's link records (legacy Reroutes included).
function dependsOn(graph, from, id) {
	const links = allLinks(graph);
	const seen = new Set();
	const stack = [from.id];
	while (stack.length) {
		const at = stack.pop();
		if (String(at) === String(id)) return true;
		if (seen.has(String(at))) continue;
		seen.add(String(at));
		for (const l of links) if (l && String(l.target_id) === String(at)) stack.push(l.origin_id);
	}
	return false;
}

// Why `source` may not feed this node's value_in, or null.
function refusedSource(node, source, id = node.id) {
	if (!source) return null;
	if (source.type in TITLES && source.type !== node.type) return `${TITLES[node.type]} cannot take the value of a ${TITLES[source.type]}`;
	if (dependsOn(node.graph, source, id)) return `${TITLES[node.type]}: this link would make a loop`;
	return null;
}

// An old link on `value` (in a saved workflow being configured as node id `id`) whose meaning is certain: a FLOAT, no crossing, no loop.
function certainLegacyLink(node, linkId, id) {
	const link = node.graph?.links?.get?.(linkId) ?? node.graph?.links?.[linkId];
	const source = link && link.type === "FLOAT" ? linkSource(node.graph, linkId) : null;
	return !!source && !refusedSource(node, source, id);
}

// The widget-only slots ComfyUI adds anyway, removed while unlinked (an old link on `value` stays, see feedingLink).
function dropWidgetSlots(node) {
	for (let i = node.inputs?.length - 1; i >= 0; i--) {
		if (WIDGET_ONLY_INPUTS.includes(node.inputs[i].name) && node.inputs[i].link == null) node.removeInput(i);
	}
}

// --- the block ---------------------------------------------------------------

// One row: [preset buttons (wrapping) | min slider max] [field] s -- the field stays at the top right.
function createBlock(node) {
	const wrapper = el("div", `width:100%;height:100%;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:11px ${FONT};color:#e6e6e6;`);
	const content = el("div", `display:flex;align-items:flex-start;gap:${ROW_GAP}px;`);
	const buttons = el("div", `flex:1 1 0;min-width:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(${BUTTON_MIN_W}px,1fr));gap:${GAP}px;`);
	const minLabel = el("span", `flex:none;line-height:${ROW_H}px;color:#8a8a8a;`);
	const slider = el("input", `flex:1 1 auto;min-width:40px;height:${ROW_H}px;margin:0;accent-color:${ACCENT};cursor:pointer;`);
	slider.type = "range";
	const maxLabel = el("span", `flex:none;line-height:${ROW_H}px;color:#8a8a8a;`);
	const field = el("input", `flex:none;box-sizing:border-box;width:${FIELD_W}px;height:22px;margin:1px 0 0 auto;padding:0 5px;border:1px solid #4a4a4a;border-radius:4px;background:#1b1b1b;color:#e6e6e6;font:12px ${FONT};text-align:right;outline:none;`);
	field.type = "text";
	field.inputMode = "decimal";
	const unit = el("span", `flex:none;width:${UNIT_W}px;line-height:${ROW_H}px;color:#8a8a8a;`, "s");
	content.append(buttons, minLabel, slider, maxLabel, field, unit);
	wrapper.appendChild(content);

	for (const c of [slider, field, buttons]) {
		c.addEventListener("pointerdown", (e) => e.stopPropagation()); // never a node drag
		c.addEventListener("keydown", (e) => e.stopPropagation()); // never a graph shortcut
	}
	buttons.addEventListener("click", (e) => {
		const v = e.target.dataset?.value;
		if (v !== undefined && !e.target.disabled) setValue(node, Number(v), true);
	});
	const userValue = (v) => (v === null ? null : clampSet(v, readSettings(node), node._nts.context));
	slider.addEventListener("input", () => setValue(node, userValue(parseSeconds(slider.value)), false));
	slider.addEventListener("change", markChanged);
	field.addEventListener("input", () => setValue(node, userValue(parseSeconds(field.value)), false));
	field.addEventListener("change", () => {
		sync(node, true);
		markChanged();
	});
	field.addEventListener("keydown", (e) => {
		if (e.key === "Enter") field.blur();
		if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
		e.preventDefault();
		const { step } = readSettings(node);
		setValue(node, userValue(shownValue(node) + (e.key === "ArrowUp" ? step : -step)), false);
		sync(node, true);
	});
	// a held arrow is one change: recorded when it is released
	field.addEventListener("keyup", (e) => {
		if (e.key === "ArrowUp" || e.key === "ArrowDown") markChanged();
	});
	return { wrapper, content, buttons, minLabel, slider, maxLabel, field, context: null };
}

// The block from the shown settings and the context: which parts, the slider range, the buttons.
function render(node) {
	const st = node._nts;
	const s = shownSettings(node);
	st.context = context(node);
	st.buttons.style.display = s.mode === "buttons" && s.presets.length ? "grid" : "none";
	st.buttons.replaceChildren(
		...s.presets.map((p) => {
			const b = el("button", `min-width:0;height:${ROW_H}px;padding:0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #4a4a4a;border-radius:4px;font:12px ${FONT};`, formatPreset(p));
			b.type = "button";
			b.dataset.value = String(p);
			b.disabled = !presetEnabled(p, st.context);
			b.title = b.disabled ? `${formatValue(p)} s: longer than the connected audio` : `${formatValue(p)} s`;
			return b;
		})
	);
	const slider = s.mode === "slider";
	const max = sliderMax(s, st.context);
	for (const c of [st.minLabel, st.slider, st.maxLabel]) c.style.display = slider ? "" : "none";
	st.minLabel.textContent = formatPreset(s.min);
	st.maxLabel.textContent = formatPreset(max);
	st.maxLabel.title = st.context === null ? "" : "Length of the connected audio";
	st.slider.min = s.min;
	st.slider.max = max;
	st.slider.step = s.step;
	const socket = inputOf(node, VALUE_IN);
	const label = readSettings(node).mode === "input" ? VALUE_IN : `${VALUE_IN} (inactive)`;
	// Vue Nodes draw a slot from its object and redraw only a new one: the slot is rebuilt as configure() builds it (its class, its link),
	// with the new label, in its place
	if (socket && socket.label !== label) node.inputs.splice(node.inputs.indexOf(socket), 1, new socket.constructor({ ...socket, label }, node));
	// fed by a link: the controls are not what the node outputs
	const fed = feedingLink(node) != null;
	// the buttons / slider greyed; the field (sync) shows the value received, read only
	for (const c of [st.buttons, st.minLabel, st.slider, st.maxLabel]) c.style.opacity = fed ? "0.4" : "";
	st.content.style.pointerEvents = fed ? "none" : "";
	st.wrapper.title = fed ? (inputOf(node, "value")?.link != null ? "An old link on value sets the output (see the message shown at load)" : "The value connected to value_in is the output") : "";
	sync(node, true);
	measure(node);
}

// After a canvas frame or a graph change: drawn again when the context changed, the field again when the value received did (display only:
// nothing is written to the workflow).
function refresh(node) {
	if (context(node) !== node._nts.context) return render(node);
	if (feedingLink(node) != null && node.nexustoolsValue() !== node._nts.fedValue) sync(node, true);
}

// The controls from the shown value: the field (not while it is being typed in, unless `field`), the slider, the buttons' states.
function sync(node, field) {
	const st = node._nts;
	const v = shownValue(node);
	const color = shownSettings(node).button_color ?? ACCENT;
	// fed by a link: the field shows what the node outputs (nexustoolsValue, the loaders' preview), never the stored value it keeps for later;
	// nothing known before a run says so
	const fed = feedingLink(node) != null;
	st.fedValue = fed ? node.nexustoolsValue() : undefined;
	st.field.readOnly = fed;
	st.field.placeholder = fed ? "at run" : "";
	st.field.style.borderStyle = fed ? "dashed" : "solid";
	st.field.title = !fed ? `${TITLES[node.type]} (seconds). Arrow Up / Down: ± step` : st.fedValue === null ? "The connected value is known when the workflow runs" : "The value received (read only)";
	if (fed) st.field.value = st.fedValue === null ? "" : formatValue(st.fedValue);
	else if (field || document.activeElement !== st.field) st.field.value = formatValue(v);
	st.slider.value = v;
	for (const b of st.buttons.children) {
		const on = !b.disabled && Math.abs(Number(b.dataset.value) - v) < 1e-9;
		b.style.background = on ? color : b.disabled ? "transparent" : "#222";
		b.style.borderColor = on ? color : b.disabled ? "#333" : "#4a4a4a";
		b.style.borderStyle = b.disabled ? "dashed" : "solid";
		b.style.color = on ? "#ffffff" : b.disabled ? "#555" : "#e6e6e6";
		b.style.cursor = b.disabled ? "not-allowed" : "pointer";
	}
}

function setValue(node, v, commit) {
	if (v === null) return;
	const w = valueWidget(node);
	if (w.value !== v) {
		w.value = v;
		w.callback?.(v);
	}
	sync(node, false);
	node.graph?.setDirtyCanvas(true, true); // a frame now: Load Audio previews a connected selection from it
	if (commit) markChanged();
}

// The block's height from the shown settings and a node width, as the classic canvas lays it out (a DOM widget has a 10 px margin on each
// side; the buttons share the row with the field and never get narrower than BUTTON_MIN_W).
function blockHeight(node, nodeWidth) {
	const s = shownSettings(node);
	if (s.mode !== "buttons" || !s.presets.length) return PAD * 2 + ROW_H;
	const width = Math.max(nodeWidth, MIN_W) - 20 - PAD * 2 - FIELD_W - UNIT_W - ROW_GAP * 2;
	const rows = Math.ceil(s.presets.length / Math.max(1, Math.floor((width + GAP) / (BUTTON_MIN_W + GAP))));
	return PAD * 2 + rows * ROW_H + (rows - 1) * GAP;
}

// The block's height under Vue Nodes: its laid-out content's when it is on screen (Vue lays it out at its own width), else blockHeight.
// The classic canvas uses blockHeight directly (widget.computeSize), at the width it asks for.
function measure(node) {
	const st = node._nts;
	const h = vueNodesEnabled(app) && st.content.offsetHeight;
	st.height = h ? h + PAD * 2 : blockHeight(node, node.size?.[0] ?? 0);
	st.wrapper.style.minHeight = `${st.height}px`; // what Vue Nodes keep the node at least as tall as
}

// The node at its natural height. Vue Nodes clamp a smaller size to their content but keep the asked size: once laid out, the node takes
// the height it is drawn with, so the workflow never stores the placeholder. Resolves once the size is final.
function fit(node) {
	node.setDirtyCanvas(true, true);
	if (!vueNodesEnabled(app)) return node.setSize([node.size[0], node.computeSize()[1]]);
	node.setSize([node.size[0], 1]);
	return new Promise((resolve) =>
		setTimeout(() => {
			const el = node._nts.wrapper.closest("[data-node-id]");
			if (el && node.size[1] === 1) node.setSize([node.size[0], Math.round(el.getBoundingClientRect().height / app.canvas.ds.scale) - window.LiteGraph.NODE_TITLE_HEIGHT]);
			resolve();
		}, 50)
	);
}

// The settings panel: the Load Audio / Speaker shell and footer. Two kinds of controls:
//   PRESENTATION -- Display mode (Buttons | Slider | Input), Button color, Use NexusTools default (IMMEDIATE_KEYS) -- is IMMEDIATE: a change is
//   written to the node at once (its saved settings) and recorded as its own undoable change. Only Undo takes it back: closing the panel
//   keeps it, and Reset / Factory reset leave it alone.
//   Everything else -- Min, Max, Step, the presets and their order -- edits a DRAFT previewed on the node (node._nts.preview) while the
//   workflow's change tracking is held, so a preview never marks the workflow modified; closing without Save (×, Escape, a press or a wheel
//   outside, ?, the node going away) puts back those settings and the node's size.
//   Reset            the draft becomes this class's saved defaults (the factory ones when none were saved), presentation kept
//   Factory reset    the draft becomes the factory settings, presentation kept; the saved defaults are not touched
//   Save             writes the draft to this node, closes: the workflow sees ONE change
//   Save as default  the same Save, then makes the node's settings -- with its current presentation -- the defaults of new nodes of this class
const IMMEDIATE_KEYS = ["mode", "button_color"];
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: `${TITLES[node.type]} Settings`, width: 300, marker: "nexustoolsSecondsSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;

	const INPUT_CSS = `box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
	const SMALL_CSS = `flex:none;width:24px;height:24px;padding:0;border:1px solid #454951;border-radius:4px;background:transparent;color:#b9bec6;font:12px ${FONT};cursor:pointer;`;
	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";
	const numberInput = (onValue) => {
		const input = el("input", INPUT_CSS);
		input.type = "number";
		input.step = "any";
		input.addEventListener("input", () => onValue(input.value === "" ? NaN : Number(input.value)));
		return input;
	};

	// what a Cancel puts back: the node's settings and size (both move with an immediate display-mode change)
	const before = { size: [...node.size] };
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	tracker?.beforeChange?.();
	let draft = structuredClone(readSettings(node));
	const inherited = () => getNexusToolsSetting(SETTING_IDS.accentColor);

	// --- display mode: immediate -------------------------------------------------
	const modeRow = el("div", "display:flex;gap:0;");
	const modeButtons = MODES.map(([value, label], i) => {
		const b = el("button", `flex:1 1 0;height:26px;padding:0 6px;border:1px solid #454951;${i ? "border-left:0;" : ""}border-radius:${i === 0 ? "5px 0 0 5px" : i === MODES.length - 1 ? "0 5px 5px 0" : "0"};font:12px ${FONT};cursor:pointer;`, label);
		b.type = "button";
		b.dataset.mode = value;
		b.addEventListener("click", () => applyNow({ mode: value }, true));
		modeRow.appendChild(b);
		return b;
	});
	const modeSection = section("Display mode");
	modeSection.append(modeRow, el("div", hintCss, "Display mode and button color apply at once."));
	const paintModes = () => {
		const mode = readSettings(node).mode;
		for (const b of modeButtons) {
			const on = b.dataset.mode === mode;
			b.setAttribute("aria-pressed", String(on));
			b.style.background = on ? ACCENT : "transparent";
			b.style.color = on ? "#ffffff" : "#b9bec6";
		}
	};
	// A presentation change goes to the node's SAVED settings (and to the draft, which carries it to Save). `record`: the gesture is over --
	// the node is shown without the draft at its own size, and the change tracker, held by this panel, is released once to record exactly
	// that, then held again; the draft is previewed again afterwards. A color dragged in the picker is written live, recorded on 'change'.
	let pending = Promise.resolve();
	function applyNow(patch, record) {
		pending = pending.then(async () => {
			Object.assign(draft, patch);
			writeSettings(node, { ...readSettings(node), ...patch });
			if (record) {
				node._nts.preview = undefined;
				render(node);
				await fit(node);
				tracker?.afterChange?.();
				tracker?.beforeChange?.();
				before.size = [...node.size];
			}
			paintModes();
			paintColor();
			preview();
		});
	}

	// --- the draft ---------------------------------------------------------------
	const colorSection = section("Button color");
	const colorRow = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;");
	colorRow.appendChild(el("span", "color:#b9bec6;", "Selected button"));
	const color = colorSwatch({ title: "Pick this node's own selected-button color", defaultColor: inherited });
	colorRow.appendChild(color);
	const inheritRow = el("label", "display:flex;align-items:center;gap:6px;margin-top:6px;color:#b9bec6;cursor:pointer;");
	const inherit = el("input", "margin:0;cursor:pointer;");
	inherit.type = "checkbox";
	inheritRow.append(inherit, el("span", "", "Use NexusTools default"));
	colorSection.append(colorRow, inheritRow, el("div", hintCss, "The default is Settings › NexusTools › Appearance › NexusTools Default Color; it follows that setting."));
	// the swatch is always usable: clicking it while the node inherits gives it its own color (the inherited one) and opens the picker
	color.addEventListener("click", () => {
		if (readSettings(node).button_color === null) applyNow({ button_color: validateColor(color.value, inherited()) }, true);
	});
	color.addEventListener("input", () => applyNow({ button_color: validateColor(color.value, inherited()) }, false));
	color.addEventListener("change", () => applyNow({ button_color: validateColor(color.value, inherited()) }, true));
	inherit.addEventListener("change", () => applyNow({ button_color: inherit.checked ? null : validateColor(color.value, inherited()) }, true));
	const paintColor = () => {
		const own = readSettings(node).button_color;
		inherit.checked = own === null;
		color.value = (own ?? inherited()).toLowerCase();
	};

	const range = el("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;");
	const rangeInputs = {};
	for (const [key, label] of [["min", "Min"], ["max", "Max"], ["step", "Step"]]) {
		const cell = el("label", "display:flex;flex-direction:column;gap:3px;color:#b9bec6;");
		rangeInputs[key] = numberInput((v) => {
			draft[key] = v;
			preview();
		});
		cell.append(el("span", "", label), rangeInputs[key]);
		range.appendChild(cell);
	}
	section("Slider").appendChild(range);

	const presets = section("Preset buttons");
	const list = el("div", "display:flex;flex-direction:column;gap:4px;");
	const addBtn = el("button", SECONDARY_CSS + "flex:none;width:100%;margin-top:6px;", "Add");
	addBtn.type = "button";
	addBtn.title = "Add a button with the node's current value";
	addBtn.addEventListener("click", () => {
		draft.presets.push(shownValue(node));
		update();
	});
	presets.append(list, addBtn);

	// the preset rows, rebuilt only when the list itself changes (a typed value keeps its field and focus)
	function renderPresets() {
		list.replaceChildren(
			...draft.presets.map((p, i) => {
				const row = el("div", "display:flex;align-items:center;gap:4px;");
				const input = numberInput((v) => {
					draft.presets[i] = v;
					preview();
				});
				input.value = String(p);
				const tool = (text, title, enabled, action) => {
					const b = el("button", SMALL_CSS + (enabled ? "" : "opacity:0.35;cursor:default;"), text);
					b.type = "button";
					b.title = title;
					b.disabled = !enabled;
					b.addEventListener("click", () => {
						action();
						update();
					});
					return b;
				};
				const move = (to) => draft.presets.splice(to, 0, ...draft.presets.splice(i, 1));
				row.append(
					input,
					tool("↑", "Move up", i > 0, () => move(i - 1)),
					tool("↓", "Move down", i < draft.presets.length - 1, () => move(i + 1)),
					tool("×", "Remove", true, () => draft.presets.splice(i, 1))
				);
				return row;
			})
		);
		if (!draft.presets.length) list.appendChild(el("div", "color:#8b919a;font-size:11px;", "No preset buttons."));
	}

	// the draft on the node (its valid parts: an invalid field shows the error and blocks Save)
	function preview() {
		const error = secondsSettingsError(draft);
		message.textContent = error ?? "";
		message.style.display = error ? "block" : "none";
		saveBtn.disabled = defaultBtn.disabled = !!error;
		saveBtn.style.opacity = defaultBtn.style.opacity = error ? "0.5" : "";
		const old = node._nts.height;
		node._nts.preview = normalizeSecondsSettings(node.type, { ...draft, presets: draft.presets.filter((p) => Number.isFinite(p) && p >= 0) });
		render(node);
		if (node._nts.height !== old) fit(node);
	}
	// the whole panel from the draft (after Reset, Factory reset, Add, a move or a removal)
	function update() {
		paintModes();
		paintColor();
		for (const key of ["min", "max", "step"]) rangeInputs[key].value = String(draft[key]);
		renderPresets();
		preview();
	}

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults on this node (display mode and button color stay). Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings on this node (display mode and button color stay). Nothing is saved until you press Save.";
	defaultBtn.title = `Save on this node, then make these settings, the display mode and the button color the defaults of every new ${TITLES[node.type]} node.`;

	const presentation = () => Object.fromEntries(IMMEDIATE_KEYS.map((key) => [key, readSettings(node)[key]]));
	resetBtn.addEventListener("click", () => {
		draft = { ...nodeDefaults(node.type), ...presentation() };
		update();
	});
	factoryBtn.addEventListener("click", () => {
		draft = { ...normalizeSecondsSettings(node.type, SECONDS_FACTORY[node.type]), ...presentation() };
		update();
	});
	let saved = false;
	saveBtn.addEventListener("click", () => {
		writeSettings(node, draft);
		saved = true;
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		writeSettings(node, draft);
		saved = true;
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, node.type, readSettings(node));
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});

	update();
	shell.show(nodeClientRect(node), () => {
		// after a display-mode change still being applied: the node's settings then hold the new mode, and `before` its size
		pending.then(() => {
			node._nts.preview = undefined;
			render(node);
			node.setDirtyCanvas(true, true);
			// a Save is recorded once the node has its final size, as one change; a Cancel (the node as it was, display mode included) leaves nothing
			return saved ? fit(node) : node.setSize([...before.size]);
		}).then(() => tracker?.afterChange?.());
	});
}

// The ⚙ in the node's header (nexustools_node_header.js)
for (const type of Object.keys(TITLES)) setNodeSettings(type, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// A loader timing input fed by the wrong Seconds class, reached through `node`'s output (null: none).
function crossedInput(node) {
	return loaderInputs(node, 0).find(({ name }) => (name === "start_seconds" || name === "duration_seconds") && name !== LOADER_INPUT[node.type]) ?? null;
}

// --- node --------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.Seconds",
	setup() {
		// A connected Load Audio can decode another file, be linked or unlinked at any time: after every canvas frame, the nodes whose context
		// changed are drawn again (Load Audio re-reads their value in the same way).
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of liveNodes) refresh(node);
			return r;
		};
		// Vue Nodes draw no canvas frame for a widget edit upstream, and frontend 1.43.17 reports the change before the value lands: a node fed
		// by a link also looks again 4 times a second (reading one link: cheap)
		api.addEventListener("graphChanged", () => liveNodes.forEach(refresh));
		setInterval(() => liveNodes.forEach((node) => feedingLink(node) != null && refresh(node)), 250);
	},
	// A crossed link in a loaded workflow (made before the connection rule existed) is kept as it is -- it still runs as a plain FLOAT -- and
	// pointed out once, for the user to reconnect.
	afterConfigureGraph() {
		const legacy = [...liveNodes].filter((node) => node.graph === app.graph && inputOf(node, "value")?.link != null);
		if (legacy.length) {
			const names = legacy.map((node) => `${TITLES[node.type]} #${node.id}`).join(", ");
			toast("warn", `${names}: an old link on value (crossed Start / Duration, a loop or not a FLOAT) was kept as it was and still sets the output. Remove it, then connect to value_in in Display mode Input.`);
		}
		const crossed = [...liveNodes].filter((node) => node.graph === app.graph && crossedInput(node));
		if (!crossed.length) return;
		const names = crossed.map((node) => `${TITLES[node.type]} #${node.id} → ${crossedInput(node).name} of ${LOADERS[crossedInput(node).target.type]} #${crossedInput(node).target.id}`);
		toast("warn", `Crossed timing link: ${names.join(", ")}. Start Seconds connects to start_seconds, Duration Seconds to duration_seconds.`);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (!NODE_CLASSES.has(nodeData.name)) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const w = valueWidget(this);
			w.computeSize = () => [0, -4];
			w.type = "hidden";
			w.draw = () => {};
			w.options.hidden = true; // Vue Nodes: no widget row
			w.serializeValue = () => effectiveValue(w.value, context(this)); // the prompt gets the value the node shows (context-capped); the workflow keeps w.value
			const m = this.widgets.find((w) => w.name === "mode");
			Object.assign(m, { computeSize: () => [0, -4], type: "hidden", draw: () => {} });
			m.options.hidden = true;
			dropWidgetSlots(this);
			// a new node starts from its class's defaults; configure() then puts a saved or copied node's own settings back over them
			writeSettings(this, nodeDefaults(this.type));
			this._nts = { ...createBlock(this), height: 0 };
			const widget = this.addDOMWidget("nexustools_seconds", "div", this._nts.wrapper, { serialize: false });
			// classic: the height at the node's own width (LiteGraph passes its minimum width here)
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), vueNodesEnabled(app) ? this._nts.height : blockHeight(this, this.size?.[0] ?? 0)];
			render(this);
			if (this.size) this.size = this.computeSize();
			// the buttons wrap with the node's width: the node follows its content's height
			this._ntsObserver = new ResizeObserver(() => {
				const old = this._nts.height;
				measure(this);
				if (this._nts.height !== old && !app.configuringGraph) fit(this);
			});
			this._ntsObserver.observe(this._nts.content);
			return r;
		};

		// The value this node outputs (Load Audio / Load Video preview with it): its stored value capped by the connected loaders' duration;
		// fed by a link, the value upstream when known before a run (a Seconds node, a Primitive Float), else null.
		nodeType.prototype.nexustoolsValue = function (seen = new Set()) {
			const link = feedingLink(this);
			if (link == null) return effectiveValue(valueWidget(this).value, context(this));
			if (seen.has(this)) return null;
			seen.add(this);
			const origin = linkSource(this.graph, link);
			if (!origin || origin.mode !== 0) return null;
			if (origin.nexustoolsValue) return origin.nexustoolsValue(seen);
			return origin.type === "PrimitiveFloat" && typeof origin.widgets?.[0]?.value === "number" ? origin.widgets[0].value : null;
		};

		// Load Audio / Load Video set a controller connected to their own timing input when their source changes (resetTimeControllers),
		// inside the change they record -- only one that feeds no other loader (nexustoolsLoaders).
		nodeType.prototype.nexustoolsSetValue = function (value) {
			if (feedingLink(this) == null) setValue(this, value, false); // fed by a link: its value is not the node's to change
		};

		// The loaders this node feeds (through legacy Reroutes), each once.
		nodeType.prototype.nexustoolsLoaders = function () {
			return [...new Set(loaderInputs(this, 0).map(({ target }) => target))];
		};

		// A saved link on the old `value` slot whose meaning is certain becomes value_in's, the node in Input mode (the same run): the saved
		// entry is renamed before ComfyUI restores it, so the link keeps its record and its slot.
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info) {
			const legacy = info?.inputs?.find((i) => i.name === "value" && i.link != null);
			const migrate = !!legacy && !info.inputs.some((i) => i.name === VALUE_IN) && certainLegacyLink(this, legacy.link, info.id);
			if (migrate) {
				Object.assign(legacy, { name: VALUE_IN, localized_name: VALUE_IN, label: VALUE_IN });
				delete legacy.widget;
			}
			const r = configure.apply(this, arguments);
			if (migrate) writeSettings(this, { ...readSettings(this), mode: "input" });
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			syncMode(this); // the saved Display mode is the truth
			dropWidgetSlots(this);
			render(this); // its saved settings and value; its saved size is kept (a restore is not a modification)
			return r;
		};

		// value_in only, in Input mode, from no Seconds node of the other kind and never making a loop.
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot, type, output, originNode) {
			if (this.inputs?.[slot]?.name !== VALUE_IN) return false;
			if (readSettings(this).mode !== "input") {
				toast("warn", `${TITLES[this.type]}: value_in works in Display mode Input (⚙)`);
				return false;
			}
			const source = originNode?.type === "Reroute" ? linkSource(this.graph, originNode.inputs?.[0]?.link) : originNode;
			const refused = refusedSource(this, source) ?? (originNode && dependsOn(this.graph, originNode, this.id) ? `${TITLES[this.type]}: this link would make a loop` : null);
			if (refused) {
				toast("warn", refused);
				return false;
			}
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			if (this._nts) render(this);
			return r;
		};

		// Linked into a legacy Reroute that already leads to a loader timing input of the other kind: refused before the link exists (a
		// direct link to a loader is checked by the loader itself).
		const onConnectOutput = nodeType.prototype.onConnectOutput;
		nodeType.prototype.onConnectOutput = function (slot, type, input, targetNode) {
			if (targetNode?.type === "Reroute") {
				const wrong = loaderInputs(targetNode, 0).find(({ name }) => (name === "start_seconds" || name === "duration_seconds") && name !== LOADER_INPUT[this.type]);
				if (wrong) {
					toast("warn", `${TITLES[this.type]} connects to ${LOADER_INPUT[this.type]}`);
					return false;
				}
			}
			return onConnectOutput ? onConnectOutput.apply(this, arguments) : true;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		// Classic canvas: the block's height is its content's, so a taller node would only add empty space. Vue lays the node out itself.
		const onResize = nodeType.prototype.onResize;
		nodeType.prototype.onResize = function (size) {
			if (!app.configuringGraph && size && this._nts && !vueNodesEnabled(app)) {
				const normal = this.computeSize();
				if (size[0] < normal[0]) size[0] = normal[0];
				size[1] = normal[1];
			}
			return onResize?.apply(this, arguments);
		};

		const onAdded = nodeType.prototype.onAdded;
		nodeType.prototype.onAdded = function () {
			const r = onAdded?.apply(this, arguments);
			if (this._nts) liveNodes.add(this);
			return r;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			this._ntsObserver?.disconnect();
			closeSettingsPanel(this);
			liveNodes.delete(this);
			return onRemoved?.apply(this, arguments);
		};
	},
});
