// NexusTools scoped-Regenerate QUEUE ENGINE (Phase 6D-D).
//
// Runs the Speaker's group scope without re-running the expensive DATA work outside the group: the queued
// prompt is a HYBRID of the current prompt and the checkpoint baseline's prompt, executed with a native
// partial-execution target on the Speaker alone, so ComfyUI's ordinary cache serves the frozen work.
//
//   hybrid = current prompt, except every FROZEN node (the resolver's frozen set: each outside DATA source
//            feeding the group plus its whole upstream closure) which uses its entry from baseline.prompt.
//            Its cache signature is then exactly the checkpoint's, so its chain is a cache hit; everything
//            else (inside the group, and configuration such as a Models Loader) stays CURRENT.
//   queue  = api.queuePrompt(0, { output: hybrid, workflow }, { partialExecutionTargets: [speaker id] })
//
// Nothing else is involved: no temporary files, no graph edits, no graphToPrompt patch, no seed tricks, no
// backend cache access. The explicit target makes the Speaker queue wrapper skip its Pause planning
// (explicit native targets always win), and the request is a direct api.queuePrompt call, so no widget
// control_after_generate runs for it.
//
// NOT ACTIVATED: nothing imports this module. The Regenerate button still queues the whole workflow. A later
// phase connects it (with a setting); until then it is exercised by tests / a controlled harness only:
//     const engine = await import(".../nexustools_regenerate_queue.js");
//     const report = await engine.queueScopedRegenerate({ app, api }, speakerNode);
//
// Cache safety (see queueScopedRegenerate): ComfyUI has no way to ask "is this node still cached?" without
// running it, so an evicted frozen node can only be DETECTED, not prevented: the earliest signal is the
// `execution_cached` message, which the server emits before its first node but does not wait for the client to
// react to. From that list and the hybrid prompt's own links the engine works out which frozen nodes the
// scheduler WOULD run (a cached node shields everything upstream of it, so a cached Speaker needs nothing);
// if there are any it interrupts at once, reports `frozen_cache_miss` and never keeps a baseline from that run.
// What had already started running may finish first.
//
// Everything before the queue call (scope, hybrid prompt, refusals) is pure and unit-tested with plain data.

import { resolveRegenerateScope } from "./nexustools_regenerate_scope.js";
import { isPromptLink as isLink, resolveVirtualLink } from "./nexustools_pause_primitives.js";

export const QUEUE_REFUSALS = Object.freeze({
	unsupportedGraph: "unsupported_graph", // the Speaker is not in the root graph
	queueBusy: "queue_busy", // another app.queuePrompt is in flight
	promptBuildFailed: "prompt_build_failed",
	speakerNotInPrompt: "speaker_not_in_prompt",
	noBaseline: "no_baseline", // no settled baseline of a successful Speaker execution
	baselineUnsettled: "baseline_unsettled",
	frozenModeChanged: "frozen_mode_changed", // a frozen node was muted / bypassed (or un-muted) since the baseline
	baselinePromptEntryMissing: "baseline_prompt_entry_missing", // a frozen node has no entry in baseline.prompt
	hybridDanglingLink: "hybrid_dangling_link", // the hybrid prompt would link to a node it does not contain
});

const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clone = (v) => JSON.parse(JSON.stringify(v)); // API prompts are plain JSON

// Prompt ids are strings: integer-like ones ascending numerically, then the rest lexicographically.
function comparePromptIds(a, b) {
	const na = /^\d+$/.test(a);
	const nb = /^\d+$/.test(b);
	if (na && nb) return Number(a) - Number(b) || (a < b ? -1 : a > b ? 1 : 0);
	if (na !== nb) return na ? -1 : 1;
	return a < b ? -1 : a > b ? 1 : 0;
}

const refusal = (code, message, nodeIds = []) => ({ ok: false, reason: { code, message, nodeIds: nodeIds.map(String).sort(comparePromptIds) } });

// The hybrid prompt: a NEW object (deep copies, sorted ids); neither input is touched. Every frozen node takes
// its baseline entry (the whole frozen closure, not just the boundary node); every other node keeps its
// current entry. A frozen id that is in neither prompt (a virtual node such as a Reroute) is skipped; one that
// only the current prompt has is a refusal.
export function buildHybridPrompt(currentPrompt, baselinePrompt, frozenNodeIds) {
	if (!isObject(currentPrompt) || !isObject(baselinePrompt)) return refusal(QUEUE_REFUSALS.noBaseline, "A prompt is missing.");
	const frozen = Array.from(new Set((frozenNodeIds || []).map(String)));
	const missing = frozen.filter((id) => !has(baselinePrompt, id) && has(currentPrompt, id));
	if (missing.length) return refusal(QUEUE_REFUSALS.baselinePromptEntryMissing, "A frozen node has no entry in the baseline prompt.", missing);
	const frozenSet = new Set(frozen.filter((id) => has(baselinePrompt, id)));
	const prompt = {};
	const ids = Array.from(new Set([...Object.keys(currentPrompt), ...frozenSet])).sort(comparePromptIds);
	for (const id of ids) prompt[id] = clone(frozenSet.has(id) ? baselinePrompt[id] : currentPrompt[id]);
	const dangling = [];
	for (const [id, entry] of Object.entries(prompt)) {
		for (const value of Object.values((entry && entry.inputs) || {})) {
			if (isLink(value) && !has(prompt, String(value[0]))) dangling.push(id);
		}
	}
	if (dangling.length) return refusal(QUEUE_REFUSALS.hybridDanglingLink, "The hybrid prompt would link to a node it does not contain.", dangling);
	return { ok: true, prompt, frozenNodeIds: Array.from(frozenSet).sort(comparePromptIds) };
}

const rect4 = (r) => (r && r.length >= 4 ? [Number(r[0]), Number(r[1]), Number(r[2]), Number(r[3])] : null);

// Plain data for the scope resolver, read from a LiteGraph-like graph (nodes, links, groups). Duck-typed.
// A node's rect is derived from its canonical pos / size (title bar included, like LiteGraph's own group
// membership test), NOT from node.boundingRect: that is a cache the frontend can leave stale after `node.pos = ...`
// (seen live), while pos / size are the state itself.
export function graphToScopeData(graph, { titleHeight = 30 } = {}) {
	const nodes = [];
	const links = [];
	const linkById = (id) => graph.links?.get?.(id) ?? graph.links?.[id] ?? null;
	const byId = new Map((graph._nodes || []).map((n) => [String(n.id), n]));
	for (const n of graph._nodes || []) {
		nodes.push({
			id: n.id,
			type: n.type,
			mode: n.mode,
			pos: n.pos ? [Number(n.pos[0]), Number(n.pos[1])] : null,
			size: n.size ? [Number(n.size[0]), Number(n.size[1])] : null,
			bounding: n.pos && n.size ? [Number(n.pos[0]), Number(n.pos[1]) - titleHeight, Number(n.size[0]), Number(n.size[1]) + titleHeight] : rect4(n.boundingRect),
		});
		for (const input of n.inputs || []) {
			const raw = input.link == null ? null : linkById(input.link);
			// a Set / Get in between: the real origin, as in the prompt
			const link = raw && byId.get(String(raw.origin_id))?.isVirtualNode ? resolveVirtualLink(graph, raw) : raw;
			if (!link) continue;
			// the link's own type; a wildcard falls back to the type of the output it comes from
			let type = link.type && link.type !== "*" ? link.type : null;
			if (!type) {
				const origin = byId.get(String(link.origin_id));
				type = (origin && origin.outputs && origin.outputs[link.origin_slot] && origin.outputs[link.origin_slot].type) || link.type;
			}
			links.push({ originId: link.origin_id, originSlot: link.origin_slot, targetId: n.id, targetInput: input.name, type });
		}
	}
	// LGraphGroup exposes its [x, y, w, h] as `boundingRect` (frontend 1.52); `bounding` / `_bounding` are fallbacks
	const groups = (graph.groups || graph._groups || []).map((g) => ({ id: g.id, bounding: rect4(g.boundingRect || g.bounding || g._bounding) }));
	return { nodes, links, groups };
}

// The frozen nodes ComfyUI's scheduler would EXECUTE (not serve from cache) for `targets`, given the ids reported by
// `execution_cached`: walk the prompt's links upstream from the targets; a cached node is used as it is and its
// ancestors are never reached. Frozen nodes that come out of this walk uncached are the misses.
export function frozenNodesThatWouldRun(prompt, targets, cachedIds, frozenNodeIds) {
	const cached = new Set((cachedIds || []).map(String));
	const frozen = new Set((frozenNodeIds || []).map(String));
	const seen = new Set();
	const stack = (targets || []).map(String);
	const running = [];
	while (stack.length) {
		const id = stack.pop();
		if (seen.has(id) || !has(prompt, id) || cached.has(id)) continue;
		seen.add(id);
		if (frozen.has(id)) running.push(id);
		for (const value of Object.values((prompt[id] && prompt[id].inputs) || {})) if (isLink(value)) stack.push(String(value[0]));
	}
	return running.sort(comparePromptIds);
}

// The whole pure pipeline: resolver -> compatibility -> hybrid prompt. `baseline` is the Speaker's runtime
// baseline { prompt, state, settled, ... }; its state.up is what the resolver compares link structure against.
export function buildScopedRegenerateRequest({ speakerId, graphData, baseline, currentPrompt }) {
	const id = String(speakerId);
	if (!isObject(currentPrompt) || !has(currentPrompt, id)) return refusal(QUEUE_REFUSALS.speakerNotInPrompt, "The Speaker is not in the current prompt.", [id]);
	if (!baseline || !isObject(baseline.prompt) || !baseline.state || !Array.isArray(baseline.state.up)) return refusal(QUEUE_REFUSALS.noBaseline, "There is no checkpoint baseline.");
	if (baseline.settled === false) return refusal(QUEUE_REFUSALS.baselineUnsettled, "The checkpoint baseline has not settled yet.");
	const scope = resolveRegenerateScope({ ...graphData, speakerId, baseline: { nodes: baseline.state.up } });
	if (!scope.usable) return { ...refusal(scope.reason.code, scope.reason.message, scope.reason.nodeIds), scope };
	// A frozen node muted / bypassed (or back) since the baseline is not the same prompt node any more.
	const modeNow = new Map((graphData.nodes || []).map((n) => [String(n.id), n.mode]));
	const changed = [];
	for (const entry of baseline.state.up) {
		if (!entry || entry.missing || !scope.frozenNodeIds.map(String).includes(String(entry.id))) continue;
		const now = modeNow.get(String(entry.id));
		if (now !== undefined && entry.mode !== undefined && String(now) !== String(entry.mode)) changed.push(entry.id);
	}
	if (changed.length) return { ...refusal(QUEUE_REFUSALS.frozenModeChanged, "A frozen node was muted or bypassed since the baseline.", changed), scope };
	const hybrid = buildHybridPrompt(currentPrompt, baseline.prompt, scope.frozenNodeIds);
	if (!hybrid.ok) return { ...hybrid, scope };
	const frontier = Array.from(new Set(scope.boundaryEdges.filter((e) => e.kind === "data").map((e) => String(e.originId)))).sort(comparePromptIds);
	return { ok: true, scope, prompt: hybrid.prompt, targets: [id], frozenNodeIds: hybrid.frozenNodeIds, frontierNodeIds: frontier };
}

// Queues ONE scoped Regenerate for `speaker` and resolves when the run has finished. `deps` = { app, api }
// (the ComfyUI frontend singletons). Resolves (never throws) with
//   { ok, queued, outcome, promptId, reason?, scope?, frozenNodeIds, frontierNodeIds, cachedNodeIds,
//     executedNodeIds, missingFrozen, baselineKept, error? }
//   outcome: "success" | "refused" | "rejected" | "execution_error" | "interrupted" | "frozen_cache_miss" | "timeout"
// Only "success" promotes anything; on every other outcome the Speaker's previous baseline is what remains.
export async function queueScopedRegenerate(deps, speaker, options = {}) {
	const { app, api } = deps;
	const report = { ok: false, queued: false, outcome: "refused", promptId: null, frozenNodeIds: [], frontierNodeIds: [], cachedNodeIds: [], executedNodeIds: [], missingFrozen: [], baselineKept: false };
	const refuse = (r) => Object.assign(report, { reason: r.reason, scope: r.scope });
	if (!speaker || !speaker.graph || speaker.graph !== app.graph) return refuse(refusal(QUEUE_REFUSALS.unsupportedGraph, "The Speaker must be in the root graph."));
	if (app.processingQueue) return refuse(refusal(QUEUE_REFUSALS.queueBusy, "Another queue call is being processed."));

	let built;
	let workflow;
	const previous = speaker._nexustoolsBaseline || null;
	try {
		const prompt = await app.graphToPrompt();
		workflow = prompt.workflow;
		built = buildScopedRegenerateRequest({ speakerId: speaker.id, graphData: graphToScopeData(speaker.graph), baseline: previous, currentPrompt: prompt.output });
	} catch (e) {
		return refuse(refusal(QUEUE_REFUSALS.promptBuildFailed, String((e && e.message) || e)));
	}
	if (!built.ok) return refuse(built);
	Object.assign(report, { frozenNodeIds: built.frozenNodeIds, frontierNodeIds: built.frontierNodeIds, scope: built.scope });

	// ---- observe the run (events can arrive before the HTTP answer that names the prompt, so buffer by id) ----
	const runs = new Map();
	const run = (pid) => {
		if (!runs.has(pid)) runs.set(pid, { cached: null, executed: new Set(), finish: null });
		return runs.get(pid);
	};
	let ourId = null;
	let tripped = false;
	let onFinish = null;
	const guard = (pid) => {
		const r = runs.get(pid);
		if (tripped || pid !== ourId || !r || !r.cached) return;
		const missing = frozenNodesThatWouldRun(built.prompt, built.targets, Array.from(r.cached), built.frozenNodeIds);
		if (!missing.length) return; // every frozen node is cached, or shielded by a cached node downstream of it
		tripped = true;
		report.missingFrozen = missing;
		Promise.resolve(api.interrupt(pid)).catch(() => {});
	};
	const handlers = [
		["execution_cached", (e) => { const r = run(e.detail.prompt_id); r.cached = new Set((e.detail.nodes || []).map(String)); guard(e.detail.prompt_id); }],
		["executed", (e) => run(e.detail.prompt_id).executed.add(String(e.detail.node))],
		...["execution_success", "execution_error", "execution_interrupted"].map((type) => [type, (e) => {
			run(e.detail.prompt_id).finish = type;
			if (e.detail.prompt_id === ourId && onFinish) onFinish(type);
		}]),
	];
	for (const [type, fn] of handlers) api.addEventListener(type, fn);
	let timer = null;
	try {
		let answer;
		try {
			answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
		} catch (e) {
			report.outcome = "rejected";
			report.error = String((e && e.message) || e);
			report.baselineKept = true;
			return report;
		}
		const pid = answer && typeof answer.prompt_id === "string" ? answer.prompt_id : null;
		if (!pid) {
			report.outcome = "rejected";
			report.baselineKept = true;
			return report;
		}
		report.queued = true;
		report.promptId = pid;
		ourId = pid;
		if (answer.node_errors && Object.keys(answer.node_errors).length) {
			// a scoped request targets only the Speaker: node_errors means it cannot be honoured as asked
			report.error = "node_errors";
			tripped = true;
			Promise.resolve(api.interrupt(pid)).catch(() => {});
		}
		guard(pid);
		const finish = run(pid).finish || (await new Promise((resolve) => {
			onFinish = resolve;
			timer = setTimeout(() => resolve("timeout"), options.timeoutMs ?? 600000);
		}));
		const r = run(pid);
		Object.assign(report, { cachedNodeIds: Array.from(r.cached || []).sort(comparePromptIds), executedNodeIds: Array.from(r.executed).sort(comparePromptIds) });
		const ours = () => speaker._nexustoolsBaseline && speaker._nexustoolsBaseline.prompt === built.prompt; // promoted from THIS submission
		if (finish === "timeout") {
			report.outcome = "timeout";
		} else if (tripped) {
			report.outcome = report.error === "node_errors" ? "rejected" : "frozen_cache_miss";
			if (ours()) speaker._nexustoolsBaseline = previous; // a run that recomputed frozen work is never kept
			report.baselineKept = true;
		} else if (finish === "execution_success") {
			report.outcome = "success";
			report.ok = true;
			if (ours()) {
				// The result was produced by the hybrid prompt: its frozen nodes are still in their CHECKPOINT state.
				// The submission snapshot took the whole current graph, so put the frozen nodes' checkpoint entries back.
				const base = speaker._nexustoolsBaseline;
				const old = new Map(((previous && previous.state && previous.state.up) || []).map((e) => [String(e.id), e]));
				const frozen = new Set(built.frozenNodeIds);
				base.state = { ...base.state, up: (base.state.up || []).map((e) => (frozen.has(String(e.id)) && old.has(String(e.id)) ? old.get(String(e.id)) : e)) };
				speaker.graph.setDirtyCanvas && speaker.graph.setDirtyCanvas(true, true);
			}
		} else {
			report.outcome = finish === "execution_interrupted" ? "interrupted" : "execution_error";
			report.baselineKept = true;
		}
		return report;
	} finally {
		if (timer) clearTimeout(timer);
		for (const [type, fn] of handlers) api.removeEventListener(type, fn);
	}
}
