// Clear Results - NexusTools: one button that lets go of every result the NexusTools nodes of the workflow on screen show (subgraphs included),
// so that its next Run computes them again. A frontend-only node: no input, no output, never part of a Run (isVirtualNode, like ComfyUI's
// Note); its definition is given here (addCustomNodeDefs), not by the server.
//
// One click, refused while a Run is running or queued, or while the same workflow is open in another tab (both tabs share its results on
// the server: clearing one would empty the other's):
//   1. the server drops each node's Continue records and Video Compare sessions and bumps its results generation (POST
//      /nexustools/results/forget {owners, clear: true}, nodes/results_api.py): every one of them runs afresh at the next Run of this workflow,
//      and the nodes after them too (their cache keys include it). Loaders and model loaders stay cached. Nothing changes on screen when it fails.
//   2. each node lets go of what it shows of runs (its file's addResultsClearer): waits, "Last Run", remembered results, players, Speaker
//      baselines and checkpoints; the resume chains of the tab end. Its settings, sources, regions and Manual edits stay.
//   3. ComfyUI's own outputs of those nodes (app.nodeOutputs) go, so a tab switch does not show them again.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { VIRTUAL_PREFIX } from "./nexustools_audio_checkpoints.js";
import { PAUSE_CLASSES, SPEAKER_CLASS, noteResultsCleared, resultsClearer } from "./nexustools_pause.js";
import { CAPTURE_PREFIX } from "./nexustools_speaker_output.js";
import { endChainsOf } from "./nexustools_resume_context.js";
import { actionButton, el } from "./nexustools_settings_panel.js";

const NODE_CLASS = "NexusTools_ClearResults";
const FORGET_PATH = "/nexustools/results/forget";
const MAX_OWNERS = 64; // the route's limit per request
const COLORS = { done: "#8fd18f", warn: "#e6b450", error: "#ff7b72", dim: "#9aa0a6" };

const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const stateOf = (workflow) => workflow?.activeState ?? workflow?.changeTracker?.activeState ?? null;

// Every node of `graph` and of the subgraphs inside it: { node, id (its id in a Run: "<instance>:<inner>" inside a subgraph), locator (its key
// in app.nodeOutputs: "<subgraph id>:<inner>") }.
function nodesOf(graph, prefix = "", out = []) {
	for (const node of graph?.nodes ?? []) {
		out.push({ node, id: `${prefix}${node.id}`, locator: graph.isRootGraph === false ? `${graph.id}:${node.id}` : String(node.id) });
		if (node.subgraph) nodesOf(node.subgraph, `${prefix}${node.id}:`, out);
	}
	return out;
}

// Why a clear cannot start now, or null.
async function refusal(workflow, root) {
	const queue = await api.getQueue();
	if (queue.Running?.length || queue.Pending?.length) return "A workflow is running or queued: wait for it to finish, then clear.";
	const twin = (app.extensionManager?.workflow?.openWorkflows ?? []).find((w) => w !== workflow && String(stateOf(w)?.id) === String(root.id));
	return twin ? `This workflow is also open in the tab "${twin.filename ?? twin.path}": close one of them, then clear.` : null;
}

async function forgetOnServer(owners) {
	for (let i = 0; i < owners.length; i += MAX_OWNERS) {
		const res = await api.fetchApi(FORGET_PATH, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owners: owners.slice(i, i + MAX_OWNERS), clear: true }) });
		if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status} ${res.statusText}`);
	}
}

// -> { cleared: number of nodes, failed: checkpoint ids not deleted yet } or { refused | error: text }
export async function clearResults() {
	const workflow = activeWorkflow();
	const root = app.rootGraph ?? app.graph;
	if (!workflow || !root) return { refused: "No workflow is open." };
	try {
		const why = await refusal(workflow, root);
		if (why) return { refused: why };
	} catch (e) {
		return { error: `Could not read the queue (${e.message}). Nothing was cleared.` };
	}
	const entries = nodesOf(root).filter(({ node }) => PAUSE_CLASSES.has(node.type) && resultsClearer(node.type));
	if (!entries.length) return { cleared: 0, failed: [] };
	try {
		await forgetOnServer(entries.map(({ id }) => `${root.id}|${id}`));
	} catch (e) {
		return { error: `The server could not clear the results (${e.message}). Nothing was cleared on screen: try again.` };
	}
	noteResultsCleared();
	endChainsOf(workflow);
	const failed = [];
	for (const node of new Set(entries.map((e) => e.node))) {
		try {
			failed.push(...((await resultsClearer(node.type)(node, workflow)) ?? []));
		} catch (e) {
			console.error(`[NexusTools] Clear Results: ${node.type} #${node.id}`, e);
			failed.push(`${node.title} #${node.id}`);
		}
	}
	const outputs = { ...app.nodeOutputs };
	for (const { locator } of entries) delete outputs[locator];
	// a root Speaker's checkpoint capture nodes (prompt-only ids) name the checkpoints its clearer just deleted
	const speakers = entries.filter(({ node, id }) => node.type === SPEAKER_CLASS && !String(id).includes(":")).map(({ id }) => String(id));
	for (const key of Object.keys(outputs)) if (speakers.some((id) => key === `${CAPTURE_PREFIX}${id}` || key.startsWith(`${VIRTUAL_PREFIX}${id}_`))) delete outputs[key];
	app.nodeOutputs = outputs;
	// Save Video forgot the file it saved (a node property). Frontend 1.43.17 only has checkState(), which 1.52.7 deprecates.
	const tracker = workflow.changeTracker;
	(tracker?.captureCanvasState ?? tracker?.checkState)?.call(tracker);
	app.canvas?.setDirty(true, true);
	return { cleared: entries.length, failed };
}

function report(result) {
	if (result.refused) return [result.refused, COLORS.warn];
	if (result.error) return [result.error, COLORS.error];
	if (!result.cleared) return ["No NexusTools result to clear in this workflow.", COLORS.dim];
	const what = `Cleared the results of ${result.cleared} node${result.cleared > 1 ? "s" : ""}: the next Run computes them again.`;
	return result.failed.length ? [`${what} ${result.failed.length} item(s) could not be deleted yet (retried at the next run): ${result.failed.join(", ")}.`, COLORS.warn] : [what, COLORS.done];
}

app.registerExtension({
	name: "NexusTools.ClearResults",
	addCustomNodeDefs(defs) {
		defs[NODE_CLASS] = {
			name: NODE_CLASS,
			display_name: "Clear Results - NexusTools",
			description: "Clears every NexusTools result of the workflow on screen (subgraphs included): the next Run computes them again. Settings, sources, regions and saved files stay.",
			category: "NexusTools/Utils",
			input: { required: {}, optional: {} },
			output: [],
			output_name: [],
			output_is_list: [],
			output_node: false,
			python_module: "custom_nodes.ComfyUI-NexusTools",
		};
	},
	beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;
		nodeType.prototype.isVirtualNode = true; // never sent with a Run
		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const wrapper = el("div", "display:flex;flex-direction:column;gap:6px;padding:4px 2px;box-sizing:border-box;width:100%;");
			const button = actionButton("clearResults");
			button.style.flex = "none";
			const status = el("div", `min-height:30px;font:12px Arial,sans-serif;line-height:15px;color:${COLORS.dim};white-space:normal;`, "Clears what the NexusTools nodes of this workflow show of runs.");
			button.addEventListener("click", async () => {
				button.disabled = true;
				status.style.color = COLORS.dim;
				status.textContent = "Clearing…";
				const [text, color] = report(await clearResults().catch((e) => ({ error: `Clear failed (${e.message}).` })));
				status.textContent = text;
				status.style.color = color;
				button.disabled = false;
			});
			wrapper.append(button, status);
			this.addDOMWidget("nexustools_clear_results", "div", wrapper, { serialize: false, getMinHeight: () => 70 });
			this.size = [300, Math.max(this.size?.[1] ?? 0, 110)];
			return r;
		};
	},
});
