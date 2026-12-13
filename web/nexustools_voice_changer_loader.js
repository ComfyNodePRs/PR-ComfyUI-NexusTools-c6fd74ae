// Voice Changer Model Loader - NexusTools: a warning under model_name when the selected model cannot load -- the saved model is not
// installed (another folder name, removed), no CosyVoice3 model is installed, or its folder lacks VC files.
//
// The text is the server's (GET /nexustools/voice_changer/model, the very check prompt validation runs), so this file knows no rule,
// file name or folder. It is asked when the node is created or loaded, when model_name changes and when the window regains focus: never
// while painting. The warning is runtime-only (not saved, not in the prompt) and never changes model_name: the user picks the model.
// A loaded workflow with a problem also shows it once as a toast, as the node may be off-screen.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { toastAs, vueNodesEnabled, wrapText } from "./nexustools_ui_utils.js";

const LOADER = "NexusTools_VoiceChangerModelLoader";
const WARNING = "nexustools_model_warning";
const LINE_H = 15;
const FONT = "10.5px 'Segoe UI', sans-serif";
const measure = document.createElement("canvas").getContext("2d");
const toasted = new Set(); // a tab switch reloads the workflow: the same problem is toasted once per page

const modelWidget = (node) => node.widgets?.find((w) => w.name === "model_name");
const isVue = () => {
	try {
		return vueNodesEnabled(app);
	} catch (e) {
		return false;
	}
};
const margin = () => (isVue() ? 12 : 15);
// the width the widget is painted at: a Vue node keeps a 12 px padding on each side of its widgets
const paintedWidth = (node) => node.size[0] - (isVue() ? 24 : 0);
function lines(node, width) {
	if (!node.nexustoolsModelProblem) return [];
	measure.font = FONT;
	return wrapText(measure, `⚠ ${node.nexustoolsModelProblem}`, width - 2 * margin());
}

function show(node, problem) {
	if ((node.nexustoolsModelProblem ?? null) === problem) return;
	node.nexustoolsModelProblem = problem;
	const height = node.computeSize?.()[1];
	if (height && node.size) node.setSize([node.size[0], problem ? Math.max(node.size[1], height) : height]);
	const warning = node.widgets?.find((w) => w.name === WARNING);
	if (warning) {
		// Nodes 2.0 sizes a canvas widget by the computedHeight the classic layout stored at its last pass: give it the new text's now
		warning.computedHeight = lines(node, paintedWidth(node)).length * LINE_H;
		warning.triggerDraw?.();
	}
	node.setDirtyCanvas?.(true, true);
}

async function check(node, loaded = false) {
	const widget = modelWidget(node);
	if (!widget) return;
	const name = widget.value;
	let problem;
	try {
		const res = await api.fetchApi(`/nexustools/voice_changer/model?name=${encodeURIComponent(name ?? "")}`, { cache: "no-store" });
		if (!res.ok) return;
		problem = (await res.json()).problem ?? null;
	} catch (e) {
		return; // no answer: the last warning stays
	}
	if (widget.value !== name) return; // changed meanwhile: that change has its own check
	show(node, problem);
	if (problem && loaded && !toasted.has(problem)) {
		toasted.add(problem);
		toastAs(app, "Voice Changer Model Loader - NexusTools", "warn", problem);
	}
}

function setup(node) {
	const widget = modelWidget(node);
	if (!widget || node.widgets.some((w) => w.name === WARNING)) return;
	const callback = widget.callback;
	widget.callback = function () {
		const r = callback?.apply(this, arguments);
		check(node);
		return r;
	};
	node.addCustomWidget({
		name: WARNING,
		type: WARNING,
		value: "",
		options: { serialize: false },
		serialize: false,
		computeSize: () => [0, lines(node, paintedWidth(node)).length * LINE_H],
		draw(ctx, n, width, y) {
			const text = lines(n, width);
			if (!text.length) return;
			ctx.save();
			ctx.font = FONT;
			ctx.fillStyle = "#d9a441";
			ctx.textAlign = "left";
			ctx.textBaseline = "middle";
			text.forEach((t, i) => ctx.fillText(t, margin(), y + i * LINE_H + LINE_H / 2));
			ctx.restore();
		},
	});
}

const loaders = () => [app.rootGraph ?? app.graph, ...(app.rootGraph?.subgraphs?.values?.() ?? [])].flatMap((g) => (g?.nodes ?? g?._nodes ?? []).filter((n) => n.type === LOADER));
window.addEventListener("focus", () => loaders().forEach((n) => check(n)));

app.registerExtension({
	name: "NexusTools.VoiceChangerModelLoader",
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== LOADER) return;
		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			setup(this);
			check(this);
			return r;
		};
		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			check(this, true);
			return r;
		};
	},
});
