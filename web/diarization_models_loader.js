// Diarization Models Loader - NexusTools: the compact A / B / C / D panel (Phase 5B, redesigned in Phase 7A).
//
//     A · SortFormer v2.1                          [switch]     <- the node's own NATIVE BOOLEAN widget (enable_a)
//       ✓ Ready
//     B · Sherpa - Pyannote 3.0 + ERes2Net Base    [switch]     <- the node's own NATIVE BOOLEAN widget (enable_b)
//       Missing model              Installation instructions
//     C · Nemotron-3 Diarization                   [switch]     <- the node's own NATIVE BOOLEAN widget (enable_c, OFF by default)
//       ✓ Ready
//     D · ERes2Net Fixed Centroids                 [switch]     <- the node's own NATIVE BOOLEAN widget (enable_d, OFF by default)
//       ✓ Ready
//     [ Refresh ]                                               <- a native button widget
//
// WHAT IS NATIVE. enable_a / enable_b / enable_c / enable_d are the schema BOOLEAN inputs of the node (prompt, cache key, saved workflow, exactly as
// before), and they are now shown by ComfyUI itself: the Vue renderer draws its own switch (WidgetToggleSwitch: it does so as long
// as the widget has no custom on / off labels, which is why the Python schema no longer sets them), the classic canvas its own toggle
// (BooleanWidget). Nothing imitates a switch any more. The identity text is the widget's label (schema display name "A · <model>", from
// the Python catalogue). Refresh is a native `button` widget. The only hand-drawn parts are the text-only status lines (custom,
// non-serialized canvas widgets, painted by both renderers, like the Speaker's checkpoint block).
//
// EXCLUSIVE. At most one model is on: switching one on switches the others off, in the same callback -- one change for the change
// tracker, so one Undo. All off is allowed (the Speaker then asks for a model).
//
// LONG LABELS. The Vue widget ellipsizes its label by itself. The classic BooleanWidget draws its label with a plain fillText that would
// run into the value text, so its drawLabel() is replaced (on these four widget instances only) by the same drawing with an ellipsis: the
// widget, its toggle, its click and its callback stay the native ones. The full text is the widget's tooltip in both renderers.
//
// STATUS. Runtime-only and PER LOADER NODE (nexustools_loader_status.js + the shared instance in nexustools_loader_runtime.js): fetched
// when the node is created, after a workflow is loaded, when the user presses Refresh, when the window regains focus, after a Run
// (as documented in the Help). Never saved, never in the prompt: a refresh
// cannot dirty a workflow. No timers, no polling, no watchers. Status text comes from the backend catalogue; this file knows no path.
//
// "Installation instructions" opens the common NexusTools Help (nexustools_help.js) on that model's page; the Python catalogue names
// the page (help_document), so this file knows no document path.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { paintedPoint } from "./nexustools_gate_control.js";
import { openNexusToolsHelp } from "./nexustools_help.js";
import { loaderStatusStore } from "./nexustools_loader_runtime.js";
import { LOADER_NODE, SLOTS, enableWidgetName, onLoaderEvent, statusWords } from "./nexustools_loader_status.js";
import { vueNodesEnabled } from "./nexustools_ui_utils.js";

const NODE_MIN_WIDTH = 300;
const NODE_DEFAULT_WIDTH = 380;

const REFRESH_NAME = "nexustools_refresh";
const statusName = (slot) => `nexustools_status_${slot}`;
const LINE_H = 16;
const FONT_LINE = "10.5px 'Segoe UI', sans-serif";
const MARGIN_CLASSIC = 30; // where the classic toggle starts its label (2 x the widget margin)
const MARGIN_VUE = 12; // the Vue widgets start their label at the row edge (the node padding)

const isVueNodes = () => {
	try {
		return vueNodesEnabled(app);
	} catch (e) {
		return false;
	}
};
const widgetOf = (node, name) => (node.widgets ? node.widgets.find((w) => w.name === name) || null : null);

function ellipsize(ctx, text, maxWidth) {
	if (maxWidth <= 0) return "";
	if (ctx.measureText(text).width <= maxWidth) return text;
	let t = text;
	while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
	return t + "…";
}

// --- nodes -------------------------------------------------------------------------------------
function allLoaders() {
	const graphs = new Set();
	const root = app.rootGraph || app.graph;
	if (root) graphs.add(root);
	if (app.graph) graphs.add(app.graph);
	for (const graph of [...graphs]) {
		const subgraphs = graph.subgraphs;
		if (subgraphs && typeof subgraphs.values === "function") for (const sub of subgraphs.values()) graphs.add(sub);
	}
	const out = [];
	for (const graph of graphs) for (const node of graph._nodes || graph.nodes || []) if (node && node.type === LOADER_NODE && !out.includes(node)) out.push(node);
	return out;
}

// The switches are socketless (nothing can drive them from outside). Python says so (`socketless`, honoured by the Vue renderer); the
// classic canvas still adds an input entry for every widget, so those entries are removed (on creation, and again after loading, which
// re-adds saved ones). The widgets themselves, their values, the prompt and the cache key are untouched.
function dropEnableSockets(node) {
	if (!node.inputs) return;
	const names = SLOTS.map(enableWidgetName);
	for (let n = 0, idx = node.inputs.findIndex((i) => names.includes(i.name)); idx >= 0 && n < names.length; n++, idx = node.inputs.findIndex((i) => names.includes(i.name))) {
		node.removeInput(idx);
	}
}

// --- repaint (both renderers) -----------------------------------------------------------------
// Classic repaints the node on its next frame; a Vue node paints these lines on canvases of their own that the frontend only redraws on
// request (widget.triggerDraw).
function repaintLoader(node) {
	try {
		const refresh = widgetOf(node, REFRESH_NAME);
		if (refresh) refresh.label = loaderStatusStore.get(node).phase === "loading" ? "Refreshing…" : "Refresh";
		if (node.graph && node.graph.setDirtyCanvas) node.graph.setDirtyCanvas(true, true);
		for (const name of SLOTS.map(statusName)) {
			const w = widgetOf(node, name);
			if (w && typeof w.triggerDraw === "function") w.triggerDraw();
		}
	} catch (e) {
		// cosmetic
	}
}
onLoaderEvent((event) => {
	if (event.type === "status" && event.loader && event.loader.type === LOADER_NODE) repaintLoader(event.loader);
});

function refreshAll() {
	for (const node of allLoaders()) loaderStatusStore.refresh(node);
}
// A model file installed (or a package added) while ComfyUI runs shows up when the user comes back to this tab ...
window.addEventListener("focus", refreshAll);
document.addEventListener("visibilitychange", () => {
	if (!document.hidden) refreshAll();
});
// ... and after every Run, so the panel matches what that Run just saw on disk (both are documented in the Help).
for (const type of ["execution_success", "execution_error"]) api.addEventListener(type, refreshAll);

// --- the text lines (custom canvas widgets, painted by both renderers) ------------------------------
function textX() {
	return isVueNodes() ? MARGIN_VUE : MARGIN_CLASSIC;
}

// Line 2 of a model: its runtime status, and for a problem the link to the Help page that explains the installation.
function paintStatus(node, slot, ctx, width, y, lowQuality, widget) {
	if (lowQuality) return;
	const record = loaderStatusStore.get(node);
	const model = record.models ? record.models[slot] : null;
	const status = model ? model.status : record.phase === "error" ? "unavailable" : "checking";
	const problem = status === "missing" || status === "incomplete" || status === "runtime_missing";
	const right = width - 15;
	const x0 = textX();
	const cy = y + LINE_H / 2 + 0.5;
	ctx.save();
	ctx.textBaseline = "middle";
	ctx.textAlign = "left";
	ctx.font = FONT_LINE;
	let text = statusWords(status);
	widget._nexustoolsLink = null;
	if (problem && model && model.helpDocument) {
		const linkText = "Installation instructions";
		const linkW = ctx.measureText(linkText).width;
		text = ellipsize(ctx, text, right - x0 - linkW - 12);
		const textW = ctx.measureText(text).width;
		ctx.fillStyle = "#d9a441";
		ctx.fillText(text, x0, cy);
		const linkX = Math.max(x0 + textW + 12, right - linkW);
		ctx.fillStyle = "#7fb2e5";
		ctx.fillText(linkText, linkX, cy);
		ctx.fillRect(linkX, y + LINE_H - 2, linkW, 1); // underline: it is a link, not a label
		widget._nexustoolsLink = { x: linkX - 3, y, w: linkW + 6, h: LINE_H, document: model.helpDocument };
	} else {
		ctx.fillStyle = status === "ready" ? "#78b08e" : problem ? "#d9a441" : "#8a8f98";
		ctx.fillText(ellipsize(ctx, text, right - x0), x0, cy);
	}
	ctx.restore();
}

function addLineWidget(node, name, paint) {
	const widget = node.addCustomWidget({
		name,
		type: name,
		value: "",
		// serialize:false keeps it out of the saved widget values, options.serialize:false out of the prompt
		options: { serialize: false },
		serialize: false,
		computeSize: () => [0, LINE_H],
		draw: (ctx, n, width, y, H, lowQuality) => {
			widget._nexustoolsGeo = { width, y }; // the layout this line was LAST painted with: the pointer is expressed in that space
			try {
				paint(n, ctx, width, y, !!lowQuality, widget);
			} catch (e) {
				// cosmetic: a failed paint must never break the canvas frame
			}
		},
		// the press belongs to the line (no node drag, no wrapper warning); only the "Installation instructions" link does anything
		onPointerDown: (pointer, n, canvas) => {
			const e = pointer && pointer.eDown;
			if ((e && e.button) || (n.flags && n.flags.collapsed)) return false;
			const gm = canvas && canvas.graph_mouse;
			const link = widget._nexustoolsLink;
			if (!gm || !link) return true;
			const [x, y] = paintedPoint(n, widget._nexustoolsGeo?.width ?? n.size[0], gm);
			if (x >= link.x && x <= link.x + link.w && y >= link.y && y <= link.y + link.h) openNexusToolsHelp({ document: link.document });
			return true;
		},
	});
	return widget;
}

// --- the native switches --------------------------------------------------------------------
// Classic only: the native toggle's label with an ellipsis instead of running into the value text. Everything else about the widget is
// untouched. (The Vue widget truncates by itself.)
function clipToggleLabel(widget) {
	widget.drawLabel = function (ctx, x) {
		const text = this.displayName;
		if (!text) return;
		ctx.fillStyle = this.secondary_text_color;
		const width = this.node && this.node.size ? this.node.size[0] : 0;
		const valueText = this.value ? (this.options && this.options.on) || "true" : (this.options && this.options.off) || "false";
		const room = width - 40 - ctx.measureText(valueText).width - 10 - x;
		ctx.fillText(width ? ellipsize(ctx, text, room) : text, x, this.labelBaseline);
	};
}

// Switching a model on switches every other one off (plain value writes inside the native callback), then the change tracker records the
// whole switch at once -- one Undo. (A Vue switch would otherwise only be recorded at the next interaction.)
function exclusive(switches) {
	for (const widget of switches) {
		const previous = widget.callback;
		widget.callback = function (value) {
			if (value === true) for (const other of switches) if (other !== widget) other.value = false;
			const result = previous ? previous.apply(this, arguments) : undefined;
			app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();
			return result;
		};
	}
}

function setupLoaderNode(node) {
	dropEnableSockets(node);
	if (widgetOf(node, REFRESH_NAME)) return; // already set up
	const switches = SLOTS.map((slot) => widgetOf(node, enableWidgetName(slot)));
	if (!switches.every(Boolean)) return;
	for (const w of switches) clipToggleLabel(w);
	exclusive(switches);

	const statuses = SLOTS.map((slot) => addLineWidget(node, statusName(slot), (n, ctx, width, y, low, w) => paintStatus(n, slot, ctx, width, y, low, w)));
	const refresh = node.addWidget("button", REFRESH_NAME, null, () => loaderStatusStore.refresh(node), { serialize: false });
	refresh.label = "Refresh"; // what both renderers show (a native button shows its label, else its name)
	refresh.serialize = false; // a button has no value: never part of the saved widgets
	refresh.tooltip = "Check the installed diarization models again. Your A / B / C / D choices are not changed.";

	// the order the panel reads in: each switch followed by its status, then Refresh (the switches keep their relative order, so the saved
	// widget values stay [enable_a, enable_b, enable_c, enable_d])
	node.widgets.splice(0, node.widgets.length, ...switches.flatMap((w, i) => [w, statuses[i]]), refresh);

	// A fresh node is sized before these widgets exist: give it the real minimum now (a saved node keeps its saved size; configure() runs after this).
	// (the width ComfyUI computes from the long B label is NOT taken: a fresh Loader is the compact default width and the label is clipped)
	node.size = [NODE_DEFAULT_WIDTH, Math.max(node.size[1], node.computeSize()[1])];
	loaderStatusStore.refresh(node);
}

app.registerExtension({
	name: "NexusTools.DiarizationModelsLoader",
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== LOADER_NODE) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			setupLoaderNode(this);
			return r;
		};

		// SAVED VALUES. The frontend writes widgets_values by widget INDEX (a null for every non-serialized widget) but reads it back counting
		// only the serialized ones. The status lines sit BETWEEN the switches on screen, so the raw array would be
		// [null, a, null, b, ...] and load as a = null: the workflow must hold exactly the switches, in the order they always had.
		// (Workflows saved before C or D existed, [a, b], [a, b, ""] or [a, b, c], load with them off: see onConfigure.)
		const onSerialize = nodeType.prototype.onSerialize;
		nodeType.prototype.onSerialize = function (o) {
			const result = onSerialize ? onSerialize.apply(this, arguments) : undefined;
			const switches = SLOTS.map((slot) => widgetOf(this, enableWidgetName(slot)));
			if (switches.every(Boolean) && o && Array.isArray(o.widgets_values)) o.widgets_values = switches.map((w) => w.value);
			return result;
		};

		// A loaded workflow restores the four switch values; the status is never restored -- it is fetched again. Saved inputs the
		// definition does not list are re-added by configure(): drop them. A saved node that is now too short for its lines grows (never shrinks).
		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			// a workflow saved before C or D existed has no value for it, or the "" an older version wrote in C's place: it stays off
			for (const slot of ["c", "d"]) {
				const w = widgetOf(this, enableWidgetName(slot));
				if (w && typeof w.value !== "boolean") w.value = false;
			}
			dropEnableSockets(this);
			if (this.size && this.computeSize && this.size[1] < this.computeSize()[1]) this.size = [this.size[0], this.computeSize()[1]];
			loaderStatusStore.refresh(this);
			return r;
		};

		// Minimum width only, and never while a workflow is loading (a saved size is not rewritten).
		const onResize = nodeType.prototype.onResize;
		nodeType.prototype.onResize = function (size) {
			if (!app.configuringGraph && size && size[0] < NODE_MIN_WIDTH) size[0] = NODE_MIN_WIDTH;
			return onResize?.apply(this, arguments);
		};
	},
});
