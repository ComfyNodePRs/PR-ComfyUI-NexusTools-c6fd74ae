// NexusTools Pause: the queue planner every pause-capable node shares (pure: runs under node --test).
//
// A GATE is a node that stops a normal Run after itself and waits for the user's Continue: what is downstream of it does not run.
//   Speaker Diarization  its Pause | Pass property (node.properties.nexustoolsGate, read from the workflow submitted with the prompt)
//   Save Video           save_mode "preview": the preview file is the thing the user validates (its Continue saves it)
//   Preview Audio        gate "pause": the audio it shows is the thing the user validates (its Continue passes it on)
//   Mixer                gate "pause": the user edits its regions and presets on the audio it received (its Continue passes it on)
//   Save Audio           gate "pause": the preview file is the thing the user validates (its Save publishes it)
//   Voice Changer  gate "pause": the Mixer's (nodes/voice_changer.py)
//   Video Compare  gate "pause": the user compares the two videos it received (its Send A / Send B passes one on)
// Its queue wrapper (installPauseQueue, installed by every pause-capable node file, once) plans every browser Run with computePauseTargets
// and notes, for each accepted Run, the tab it was queued from and the Save Video / Preview Audio gates it holds (notePausedRun), which
// nexustools_save_video.js and nexustools_preview_audio.js read. The Speaker takes part in each request through addPauseQueueParticipant.

import { isOutputNodeClass, isPromptLink, keepNewest } from "./nexustools_pause_primitives.js";
import { adoptContinue, continueOf, endChain, runChain, startChain } from "./nexustools_resume_context.js";
import { shortNodeList, toastAs } from "./nexustools_ui_utils.js";

export { isPromptLink };

export const SPEAKER_CLASS = "NexusTools_SpeakerDiarization";
export const SAVE_VIDEO_CLASS = "NexusTools_SaveVideo";
export const PREVIEW_AUDIO_CLASS = "NexusTools_PreviewAudio";
export const MIXER_CLASS = "NexusTools_Mixer";
export const SAVE_AUDIO_CLASS = "NexusTools_SaveAudio";
export const VOICE_CHANGER_CLASS = "NexusTools_VoiceChanger";
export const VIDEO_COMPARE_CLASS = "NexusTools_VideoCompare";
export const PAUSE_CLASSES = new Set([SPEAKER_CLASS, SAVE_VIDEO_CLASS, PREVIEW_AUDIO_CLASS, MIXER_CLASS, SAVE_AUDIO_CLASS, VOICE_CHANGER_CLASS, VIDEO_COMPARE_CLASS]);
const RESUMABLE_CLASSES = new Set([MIXER_CLASS, VOICE_CHANGER_CLASS]); // their Update output after a Pass Run (a kept copy)
export const GATE_PROP = "nexustoolsGate";

// Resolves a PROMPT node id to its gate mode from the SERIALIZED workflow that was
// built together with the prompt (same instant, same state). Top-level ids are
// plain ("4"); nodes inside a subgraph are "<instance>:<inner>", looked up through
// the workflow's subgraph definitions. Anything it cannot resolve is Pass.
export function gateModeFromWorkflow(workflow, promptId) {
	const parts = String(promptId).split(":");
	let nodes = workflow && workflow.nodes;
	let node = null;
	for (let i = 0; i < parts.length; i++) {
		node = (nodes || []).find((n) => String(n.id) === parts[i]);
		if (!node) return "pass";
		if (i < parts.length - 1) {
			const def = ((workflow.definitions && workflow.definitions.subgraphs) || []).find((s) => s.id === node.type);
			if (!def) return "pass";
			nodes = def.nodes;
		}
	}
	return node.properties && node.properties[GATE_PROP] && node.properties[GATE_PROP].gate === "pause" ? "pause" : "pass";
}

// Is prompt node `id` a gate in Pause for this request? A Save Video's save_mode linked to another node is not a known "preview": Pass.
export function isPausedGate(out, workflow, id) {
	const entry = out && out[id];
	if (!entry) return false;
	if (entry.class_type === SPEAKER_CLASS) return gateModeFromWorkflow(workflow, id) === "pause";
	if (entry.class_type === PREVIEW_AUDIO_CLASS || entry.class_type === MIXER_CLASS || entry.class_type === SAVE_AUDIO_CLASS || entry.class_type === VOICE_CHANGER_CLASS || entry.class_type === VIDEO_COMPARE_CLASS) return entry.inputs?.gate === "pause";
	return entry.class_type === SAVE_VIDEO_CLASS && !!entry.inputs && entry.inputs.save_mode === "preview";
}

const registryIsOutput = (classType) => isOutputNodeClass(typeof window !== "undefined" && window.LiteGraph && window.LiteGraph.registered_node_types, classType);

// The native partial-execution targets that make every paused gate a checkpoint:
//   every OUTPUT node that is not downstream of any paused gate
//   (+ the paused gates that are not downstream of another one; they are output
//   nodes themselves, so the union normally adds nothing -- it is kept explicit so a
//   checkpoint can never be dropped by a stale output-node flag).
// An output node downstream of a paused gate is simply not a target, so it does
// not run; independent outputs stay targets, so they do. Nothing is deleted or
// rewritten: the prompt is submitted intact. Returns null when Pause changes
// nothing (no paused gate, or nothing downstream of one to hold back) and on
// anything unexpected -- the caller then leaves the queue request untouched.
//
// Phase 4C -- `released` (a Set of prompt ids) is the one-shot Continue: those
// gates are treated as Pass for THIS request only, exactly as if their property
// said "pass"; every other paused gate is still a checkpoint. So with A -> ... -> B
// both paused, releasing A yields targets = every output not downstream of B: the run
// goes past A and stops at B. If nothing stays paused the result is null -- a plain
// full Run. The property itself is never touched.
// A paused gate UPSTREAM of a released one is released with it: the released one
// can only be reached (and only has a result to continue from) because the run
// already got past those, so "Continue B" after "Continue A" must not stop at A again.
// Gates downstream of it and in independent branches stay checkpoints.
// `isOutput` (class type -> bool): the frontend's node registry by default.
export function computePauseTargets(out, workflow, released, isOutput = registryIsOutput) {
	if (!out || typeof out !== "object" || !workflow) return null;
	const ids = Object.keys(out);
	let passed = released;
	if (released && released.size > 0) {
		passed = new Set(released);
		const seen = new Set(released);
		const stack = [...released];
		while (stack.length) {
			const id = stack.pop();
			const inputs = out[id] && out[id].inputs;
			if (!inputs) continue;
			for (const key of Object.keys(inputs)) {
				if (!isPromptLink(inputs[key])) continue;
				const origin = String(inputs[key][0]);
				if (seen.has(origin)) continue;
				seen.add(origin);
				if (out[origin] && PAUSE_CLASSES.has(out[origin].class_type)) passed.add(origin); // a paused gate upstream: passed already
				stack.push(origin);
			}
		}
	}
	const gates = ids.filter((id) => !(passed && passed.has(id)) && isPausedGate(out, workflow, id));
	if (gates.length === 0) return null;
	const isOutputNode = (id) => !!(out[id] && isOutput(out[id].class_type));

	const consumers = new Map(); // origin id -> ids consuming any of its outputs
	for (const id of ids) {
		const inputs = out[id] && out[id].inputs;
		if (!inputs) continue;
		for (const key of Object.keys(inputs)) {
			if (!isPromptLink(inputs[key])) continue;
			const origin = String(inputs[key][0]);
			if (!consumers.has(origin)) consumers.set(origin, []);
			consumers.get(origin).push(id);
		}
	}
	const downstream = new Set();
	const stack = [...gates];
	while (stack.length) {
		for (const consumer of consumers.get(stack.pop()) || []) {
			if (!downstream.has(consumer)) {
				downstream.add(consumer);
				stack.push(consumer);
			}
		}
	}
	const held = gates.filter((g) => !downstream.has(g));
	const suppressed = ids.filter((id) => downstream.has(id) && isOutputNode(id));
	if (suppressed.length === 0) return null; // nothing downstream to hold back
	const targets = ids.filter((id) => !downstream.has(id) && (isOutputNode(id) || gates.includes(id)));
	if (targets.length === 0 || held.length === 0) return null;
	return { targets, held };
}

// The paused gates that still hold prompt node `id` back once the gates in `released` are passed: the held ones (computePauseTargets) upstream
// of it. Nothing new reaches `id` until each of them is continued too.
export function gatesHolding(out, workflow, released, id, isOutput = registryIsOutput) {
	const upstream = upstreamOf(out, id);
	return (computePauseTargets(out, workflow, released, isOutput)?.held ?? []).filter((g) => upstream.has(g));
}

// Every prompt node `id` reads from, through any chain of links (not `id` itself).
export function upstreamOf(out, id) {
	const seen = new Set();
	const stack = [String(id)];
	while (stack.length) {
		for (const v of Object.values(out?.[stack.pop()]?.inputs ?? {})) {
			if (isPromptLink(v) && !seen.has(String(v[0]))) {
				seen.add(String(v[0]));
				stack.push(String(v[0]));
			}
		}
	}
	return seen;
}

// --- accepted Runs: the tab each was queued from, and the Save Video gates it holds ------------------------------------------------------
// prompt id -> { workflow, gates: Map(prompt node id -> { id, type, title, properties, graph: { id } }) }. Runtime only, bounded. The
// workflow is the ComfyWorkflow object the Run was queued from -- the identity the notifications use -- so a node of another tab with the
// same id is never taken for it. (The Speaker keeps its own record of its submissions.)
const runs = new Map();

export function notePausedRun(promptId, workflow, gates) {
	runs.set(promptId, { workflow, gates });
	keepNewest(runs, 64);
}

export const pausedRun = (promptId) => runs.get(promptId) ?? null;

// --- the queue wrapper ------------------------------------------------------------------------------------------------------------------
// ONE wrapper around api.queuePrompt(number, { output, workflow }, options) -- the
// single funnel every browser Run goes through -- and only to ADD native
// `partialExecutionTargets` when the request is a normal global Run. Rules:
//   * options.partialExecutionTargets already set (Queue Selected Output Nodes,
//     another extension): the caller's explicit targets win, untouched. Pause never
//     rewrites or merges into an explicit request.
//   * nothing is mutated -- not the prompt, not the workflow, not the options object
//     (a copy is passed on); graphToPrompt is not patched, so Export (API) and every
//     other consumer of the prompt see the normal, complete prompt.
//   * FAIL OPEN: any exception while planning => the original arguments go through
//     as they were. Only the planning is guarded; errors from the real queue call
//     propagate exactly as before.
//   * rgthree-comfy's "queue these output nodes" is also an EXPLICIT request, but it
//     expresses it by pruning the prompt to those nodes' ancestry (no native targets,
//     so it looks like an ordinary small Run from here). While its own marker
//     (window.rgthree.queueNodeIds) is set, the Run is treated as explicit too;
//     if that marker is ever absent/renamed this simply stops applying.
// Headless/API callers never go through this function at all.
function thirdPartyExplicitRun() {
	const ids = window.rgthree && window.rgthree.queueNodeIds;
	return Array.isArray(ids) && ids.length > 0;
}

// Participants take part in every request, in the order they were added (the Speaker: its baselines and checkpoints). run = { submittedFrom
// (the tab the request is queued from), plan (computePauseTargets' result or null), explicit } and whatever a participant keeps on it.
//   prepare(args, run) -> args     before the request is sent: the arguments to send (a participant fails open inside)
//   refused(args, run)             the request threw (refused by the server); the error is then rethrown
//   accepted(args, result, run)    after an accepted request (bookkeeping only; a failure is logged, the Run stays accepted)
const participants = [];

export function addPauseQueueParticipant(participant) {
	participants.push(participant);
}

// Save Video's Pause is root-only: its Save / Continue know main-graph nodes only, so a preview inside a subgraph (prompt id
// "<instance>:<inner>") would hold what follows it with nothing to release it. Such a Run is refused before anything reaches the server:
//   app.queuePrompt (Run, Regenerate...)  checked on the graph before ComfyUI builds or sends anything: one NexusTools toast, nothing else
//                                         happens (no request, no afterQueued widget change, no promptQueued). ComfyUI shows any error
//                                         thrown from api.queuePrompt in its "Prompt execution failed" dialog, hence this earlier check.
//   api.queuePrompt (direct callers)      the same rule on the prompt itself: the request is rejected with SUBGRAPH_PAUSE_REFUSED.
const SUBGRAPH_PAUSE_DETAIL = "Pause is not supported inside a subgraph. Use Pass, or move Save Video to the root workflow.";
export const SUBGRAPH_PAUSE_REFUSED = `Save Video - NexusTools: ${SUBGRAPH_PAUSE_DETAIL}`;

// Is a Save Video in Pause inside a subgraph instance of `graph` -- one graphToPrompt would send as "<instance>:<inner>"? Muted and bypassed
// nodes (and everything inside such an instance) are not sent; a linked save_mode is not a known "preview".
function subgraphPausedSaveVideo(graph, inside = false) {
	for (const node of graph?.nodes ?? []) {
		if (node.mode === 2 || node.mode === 4) continue; // LiteGraph NEVER (muted) / BYPASS
		if (node.subgraph && subgraphPausedSaveVideo(node.subgraph, true)) return true;
		const linked = node.inputs?.some((i) => i.widget?.name === "save_mode" && i.link != null);
		if (inside && node.type === SAVE_VIDEO_CLASS && !linked && node.widgets?.find((w) => w.name === "save_mode")?.value === "preview") return true;
	}
	return false;
}

// A node file's own Run refusals, checked at the same two points as Save Video's: { title, graph(rootGraph), prompt(output) }, each check
// returning the refusal's detail or null. graph: before app.queuePrompt does anything (one toast); prompt: a direct api.queuePrompt caller's
// request is rejected with "<title>: <detail>". A check that fails lets the Run through.
const queueRefusals = [];

export function addQueueRefusal(refusal) {
	queueRefusals.push(refusal);
}

// Wraps api.queuePrompt once per api object, whichever node file calls it first and however often it is called.
export function installPauseQueue(app, api) {
	installDeletionProbe(globalThis.LiteGraph?.LGraph);
	if (!app._nexustoolsSubgraphPauseChecked) {
		app._nexustoolsSubgraphPauseChecked = true;
		const originalAppQueuePrompt = app.queuePrompt;
		app.queuePrompt = async function (...args) {
			let refusal = null;
			try {
				const graph = app.rootGraph ?? app.graph;
				if (subgraphPausedSaveVideo(graph)) refusal = { title: "Save Video - NexusTools", detail: SUBGRAPH_PAUSE_DETAIL };
				for (const r of queueRefusals) {
					const detail = refusal ? null : r.graph(graph);
					if (detail) refusal = { title: r.title, detail };
				}
			} catch (e) {
				// fail open: api.queuePrompt still refuses such a prompt
			}
			if (!refusal) return originalAppQueuePrompt.apply(this, args);
			toastAs(app, refusal.title, "warn", refusal.detail);
			return false;
		};
	}
	if (api._nexustoolsQueueWrapped) return;
	api._nexustoolsQueueWrapped = true;
	const originalQueuePrompt = api.queuePrompt;
	api.queuePrompt = async function (...args) {
		const prompt = args[1] && args[1].output;
		for (const id of Object.keys(prompt || {})) {
			if (id.includes(":") && prompt[id].class_type === SAVE_VIDEO_CLASS && prompt[id].inputs?.save_mode === "preview") throw new Error(SUBGRAPH_PAUSE_REFUSED);
		}
		for (const r of queueRefusals) {
			let detail = null;
			try {
				detail = r.prompt(prompt || {});
			} catch (e) {
				// fail open: the server still refuses what it cannot run
			}
			if (detail) throw new Error(`${r.title}: ${detail}`);
		}
		const submittedFrom = app.extensionManager?.workflow?.activeWorkflow || null; // the tab this request is queued from
		let plan = null;
		let explicit = false;
		try {
			const options = args[2];
			explicit = !!(options && Array.isArray(options.partialExecutionTargets) && options.partialExecutionTargets.length > 0) || thirdPartyExplicitRun();
			const payload = args[1];
			if (!explicit && payload && payload.output) {
				plan = computePauseTargets(payload.output, payload.workflow, new Set());
				if (plan) args = [args[0], args[1], { ...(options || {}), partialExecutionTargets: plan.targets }, ...args.slice(3)];
			}
		} catch (e) {
			plan = null;
			console.warn("[NexusTools] Pause target planning failed; queueing normally", e);
		}
		// basePrompt: the graph's prompt this request stands for -- a Continue's replay prompt stands for the prompt it was built from, so a
		// participant comparing what a node ran with against the graph later reads the same shape (nexustools_resume_context.js)
		const resume = continueOf(args[1] && args[1].output);
		const basePrompt = resume ? resume.basePrompt : args[1] && args[1].output;
		// a Pass Regenerate runs the downstream again as a Run does (with its own explicit targets): here it is a Run of basePrompt
		const rerun = !!resume?.rerun;
		// a Voice Changer or a Mixer in Pass (root graph) keeps a copy its Update output can deliver later: an ordinary Run keeps what that
		// delivery needs from before it -- the resume chain (nexustools_resume_context.js), the checkpoint of a Pass Speaker it reads
		const sent = args[1] && args[1].output;
		const resumable = ((explicit || resume) && !rerun) || !sent ? [] : Object.keys(sent).filter((id) => !id.includes(":") && RESUMABLE_CLASSES.has(sent[id]?.class_type) && !isPausedGate(sent, args[1].workflow, id));
		const run = { submittedFrom, plan, explicit, basePrompt, resumable, rerun };
		for (const participant of participants) if (participant.prepare) args = participant.prepare(args, run);
		// the other gates (Save Video in preview, Preview Audio in Pause) of the prompt sent, read from the graph on screen NOW: the user may switch tab during the request
		const out = args[1] && args[1].output;
		const gates = new Map();
		try {
			for (const id of Object.keys(out || {})) {
				const node = out[id].class_type !== SPEAKER_CLASS && isPausedGate(out, args[1].workflow, id) && app.graph && app.graph.getNodeById(id);
				if (node) gates.set(id, { id: node.id, type: node.type, title: node.title, properties: node.properties, graph: { id: node.graph?.id } });
			}
		} catch (e) {
			// bookkeeping only: a failure here must never affect the Queue
		}
		let result;
		try {
			result = await originalQueuePrompt.apply(this, args);
		} catch (e) {
			for (const participant of participants) participant.refused?.(args, run);
			throw e;
		}
		const promptId = result && typeof result.prompt_id === "string" ? result.prompt_id : null;
		if (promptId && out) notePausedRun(promptId, submittedFrom, gates); // the tab this Run is from and what its gates' notifications need
		try {
			if (promptId && resume && !rerun) adoptContinue(promptId, resume);
			else if (promptId && (plan || resumable.length)) startChain(promptId, submittedFrom, basePrompt, (...a) => api.fetchApi(...a), rerun);
		} catch (e) {
			console.error("[NexusTools] resume context bookkeeping failed after the Run was queued", e);
		}
		// The server took the Run: a participant's bookkeeping failure must neither report it as failed nor skip the ones after it
		for (const participant of participants) {
			try {
				participant.accepted?.(args, result, run);
			} catch (e) {
				console.error("[NexusTools] Pause bookkeeping failed after the Run was queued", e);
			}
		}
		return result;
	};
	for (const type of ["execution_success", "execution_error", "execution_interrupted"]) api.addEventListener(type, ({ detail }) => detail?.prompt_id && endChain(detail.prompt_id, type === "execution_success"));
}

// --- what a gate node leaves on the server, let go of when the user deletes the node or closes its workflow --------------------------------
// A node deleted runs onRemoved inside LGraph.remove; a graph cleared -- a tab switch, a load, an Undo -- runs it too, but not there: only a
// deletion lets the node's results go (counted around LGraph.prototype.remove, wrapped once by installPauseQueue).
let removing = 0;
function installDeletionProbe(LGraph) {
	const remove = LGraph?.prototype.remove;
	if (!remove || remove.nexustoolsProbe) return;
	LGraph.prototype.remove = function () {
		removing++;
		try {
			return remove.apply(this, arguments);
		} finally {
			removing--;
		}
	};
	LGraph.prototype.remove.nexustoolsProbe = true;
}
// Is the onRemoved running now a deletion by the user (not a tab switch, a load or an Undo)?
export const nodeDeleted = () => removing > 0;

// A root node's owner of its records on the server: "<workflow id>|<node id>" (nodes/checkpoint_files.py owner_of); null in a subgraph.
export function ownerOf(node) {
	const graph = node?.graph;
	return graph && graph.isRootGraph !== false && graph.id != null ? `${graph.id}|${node.id}` : null;
}

// Another open workflow tab holding `owner`'s node: the same workflow opened twice sends one id, so they share its records.
function openElsewhere(app, workflow, owner) {
	const at = owner.lastIndexOf("|");
	const [id, nodeId] = [owner.slice(0, at), owner.slice(at + 1)];
	return (app.extensionManager?.workflow?.openWorkflows ?? []).some((w) => {
		const state = w !== workflow && (w.activeState ?? w.changeTracker?.activeState);
		return !!state && String(state.id) === id && (state.nodes ?? []).some((n) => String(n.id) === nodeId);
	});
}

// The server lets go of these owners' Continue records and Video Compare sessions (nodes/results_api.py): never what another open tab of
// the same workflow still holds, a queued Continue or Send names, a saved file or a preview. Best effort: ComfyUI empties its temp folder at
// its next start anyway.
export function forgetResults(app, api, workflow, owners) {
	const gone = owners.filter((owner) => owner && !openElsewhere(app, workflow, owner));
	if (!gone.length) return;
	api.fetchApi("/nexustools/results/forget", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owners: gone }) }).catch(() => {});
}

// A deleted node's last result kept for a page reload (localStorage `name`, keyed `<workflow path>|<node locator>`) goes too.
export function forgetRemembered(name, key) {
	if (!key) return;
	try {
		const all = JSON.parse(localStorage.getItem(name) || "{}");
		if (!(key in all)) return;
		delete all[key];
		localStorage.setItem(name, JSON.stringify(all));
	} catch (e) {
		// storage blocked: nothing was kept
	}
}

// The hidden `workflow_id` input of the gate nodes and the Speaker: the id of the workflow the node is in, sent with each Run (never saved,
// the widget keeps ""). The server keys each node's results generation by it (nodes/checkpoint_files.py generation): one workflow's Clear
// Results or lost Continue record makes that node run afresh in that workflow only.
export const workflowIdOf = (node) => String((node.graph?.rootGraph ?? node.graph)?.id ?? "");

// --- Clear Results - NexusTools (nexustools_clear_results.js) ------------------------------------------------------------------------------
// Each node file registers how one of its nodes lets go of what it shows of runs: clear(node, workflow) -> (a promise of) the files it could
// not delete, or nothing. resultsCleared() counts the clears: a restore that started before one (a remembered result checked on the server)
// is dropped when it answers after it.
const clearers = new Map(); // node class -> clear
let clears = 0;
export function addResultsClearer(nodeClass, clear) {
	clearers.set(nodeClass, clear);
}
export const resultsClearer = (nodeClass) => clearers.get(nodeClass) ?? null;
export const resultsCleared = () => clears;
export const noteResultsCleared = () => ++clears;

// `release()` once ComfyUI no longer has `workflow` open -- its tab closed, never a switch. One per `key` and workflow. Polled every 2 s,
// only while something waits (ComfyUI announces no closing to extensions).
const closing = new Map(); // workflow -> Map(key -> release)
let closingTimer = 0;
export function whenWorkflowClosed(app, workflow, key, release) {
	if (!workflow || !app.extensionManager?.workflow?.openWorkflows) return;
	if (!closing.has(workflow)) closing.set(workflow, new Map());
	closing.get(workflow).set(key, release);
	closingTimer ||= setInterval(() => {
		const open = app.extensionManager.workflow.openWorkflows;
		for (const [w, releases] of closing) {
			if (open.includes(w)) continue;
			closing.delete(w);
			for (const r of releases.values()) {
				try {
					r();
				} catch (e) {
					console.error("[NexusTools] letting go of a closed workflow's results failed", e);
				}
			}
		}
		if (!closing.size) closingTimer = void clearInterval(closingTimer) ?? 0;
	}, 2000);
}

// --- "Last Run" ----------------------------------------------------------------------------------------------------------------------------
// A Run that brings a root node of `nodeClass` new input -- the node runs in it (a target or upstream of one), or a target of it is before the
// node (a Generate, a gate pausing there: what feeds it changes; another node upstream running again for another target does not) -- makes
// what the node shows of a run the LAST run's until that node reports in that Run (`arrived`): proof the input reached it. A gate in Pause that
// a request runs explicitly (a Voice Changer's Generate) is not one: it holds its result, what it delivered stands. Per workflow tab and node,
// runtime only; `changed(workflow, key)` repaints what shows it. The node's module calls `accepted` from its queue participant, before it
// hands on a result that came first.
export const LAST_RUN = "Last Run";
export const LAST_RUN_TITLE = "The result of an earlier run: the Run queued since has not reached this node yet (a node before it paused or is still running).";
export function createLastRun(app, nodeClass, changed) {
	const behind = new WeakMap(); // workflow -> Map(node key -> prompt id)
	const holding = new WeakMap(); // workflow -> Map(node key -> gate ids)
	const mapOf = (store, workflow) => (store.get(workflow) ?? store.set(workflow, new Map()).get(workflow));
	return {
		accepted(args, result, run) {
			const prompt = args[1]?.output;
			if (!result?.prompt_id || !prompt) return;
			const targets = args[2]?.partialExecutionTargets;
			const held = (t) => run.explicit && isPausedGate(prompt, args[1].workflow, String(t));
			const upstream = (id) => {
				const seen = new Set();
				const stack = [String(id)];
				while (stack.length) {
					const n = stack.pop();
					if (seen.has(n) || !prompt[n]) continue;
					seen.add(n);
					for (const v of Object.values(prompt[n].inputs ?? {})) if (isPromptLink(v)) stack.push(String(v[0]));
				}
				return seen;
			};
			const runs = targets?.length ? new Set(targets.flatMap((t) => [...upstream(t)])) : null; // (no targets: everything runs)
			const workflow = run.submittedFrom;
			for (const id of Object.keys(prompt)) {
				if (prompt[id]?.class_type !== nodeClass || id.includes(":")) continue;
				if (runs && !runs.has(id) && !targets.some((t) => String(t) !== id && !held(t) && upstream(id).has(String(t)))) continue;
				mapOf(behind, workflow).set(id, result.prompt_id);
			}
			// the gates in Pause before each node still awaiting a run that its resume chain has not continued yet (the graph's prompt,
			// run.basePrompt): a Voice Changer delivered while another still holds the node -- `waitingFor` says which one
			const graphPrompt = run.basePrompt ?? prompt;
			const chain = continueOf(prompt)?.chain ?? runChain(result.prompt_id);
			const released = new Set(chain ? chain.released.keys() : []);
			for (const key of behind.get(workflow)?.keys() ?? []) {
				mapOf(holding, workflow).set(key, graphPrompt[key] ? gatesHolding(graphPrompt, args[1].workflow, released, key) : []);
				changed(workflow, key);
			}
		},
		// the node reported in a Run: no "Last Run" any more if that is the Run it awaited
		arrived(workflow, key, promptId) {
			const awaited = behind.get(workflow);
			const arrived = awaited?.get(key) === promptId && awaited.delete(key);
			if (arrived) holding.get(workflow)?.delete(key);
			return arrived;
		},
		shown: (workflow, key) => !!behind.get(workflow)?.has(key),
		// "Waiting for Voice Changer #114 (Update output)" while the node awaits a run those gates hold back, else null
		waitingFor(workflow, key) {
			if (!behind.get(workflow)?.has(key)) return null;
			const gates = (holding.get(workflow)?.get(key) ?? []).map((id) => app.graph?.getNodeById?.(id)).filter(Boolean);
			if (!gates.length) return null;
			return `Waiting for ${shortNodeList(gates)} (${gates.every((g) => g.type === VOICE_CHANGER_CLASS) ? "Update output" : "Continue"})`;
		},
		// "Last Run", "Last Run · Waiting for … (Continue)" or "" for a node of the tab on screen (none while a tab loads: its ids are not yet the graph's)
		label(workflow, key) {
			if (!behind.get(workflow)?.has(key) || workflow?.changeTracker?.constructor?.isLoadingGraph) return "";
			const waits = this.waitingFor(workflow, key);
			return waits ? `${LAST_RUN} · ${waits}` : LAST_RUN;
		},
		forget(workflow, key) {
			behind.get(workflow)?.delete(key);
			holding.get(workflow)?.delete(key);
		},
	};
}
