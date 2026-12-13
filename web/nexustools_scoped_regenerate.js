// NexusTools SCOPED REGENERATE by AUDIO REPLAY (Phase 6D-E2).
//
// A Speaker that sits inside a group regenerates from the AUDIO checkpoint of its last successful run instead of re-running the
// group's upstream: the submitted execution prompt (an isolated copy) replaces every checkpointed boundary with a virtual
// "Internal Audio Checkpoint" node in REPLAY mode (no audio input) and drops the upstream that only fed that boundary, so the
// expensive DATA source is not merely cached but absent from the request:
//
//     outside AUDIO source -> [capture] -> inside consumer        (the successful run)
//     virtual checkpoint (replay, generation_id) -> inside consumer   (Regenerate; the source chain is not in the prompt)
//
// Everything inside the scope and every configuration input outside it (Models Loader, MODEL / CLIP / VAE, primitives) is taken from
// the CURRENT graph. The request targets natively (partial_execution_targets): Pause -> the Speaker only; Pass -> the Speaker plus the
// output nodes of its own downstream branch, chosen exactly as a normal run would (so other Speakers' Pause checkpoints still hold).
//
// Phase 6D-E2.1 SAFETY CONTRACT: when a scoped Regenerate is accepted, every outside DATA value its target graph needs is EITHER supplied
// by a verified checkpoint OR not in the submitted prompt at all. Never "left in the prompt in the hope ComfyUI's cache holds it":
//   * a downstream node that reads the very same checkpointed origin (exact origin node + output slot) is fed by the checkpoint too
//     (the "diamond reroute");
//   * an outside DATA input from a node that is not upstream of the Speaker (Pass: a Voice Changer's reference voice) runs exactly as in a
//     normal run, as in a Speaker Continue; one from the frozen upstream (Pass: Load Video's VIDEO for Save Video) only once
//     verifySources() found it an unchanged file source of the workflow's last Run (`trusted`);
//   * any other outside DATA input still reachable from the targets makes the request unsupported -> refused, nothing is queued;
//   * the submitted prompt is pruned to the closure of the targets.
//
// SAFETY RULE: a Speaker in a group NEVER silently falls back to a Full Workflow run. Only the Full Workflow path keeps the old
// full-workflow Regenerate: the global Regenerate Scope setting (Phase 6D-E3, see nexustools_regenerate_policy.js) "workflow" (the user's
// explicit choice: no group and no checkpoint is consulted at all) or "automatic" with the Speaker outside every group. A Speaker in a
// group ("automatic" or "group") whose replay cannot be honoured (missing / corrupt generation, unsupported or changed boundary, unusable
// scope, no checkpoint, an outside DATA dependency) gets a compact toast and NOTHING is queued; so does "group" mode without a group.
// The replayed generations are verified (existence AND integrity) BEFORE the queue call, so the failure is found before any execution starts.
//
// Pure functions are exported for tests; createScopedRegenerate() takes every dependency (app, api, the checkpoint manager, ...).

import { classifyLinkType, discoverRegenerateScope } from "./nexustools_regenerate_scope.js";
import { graphToScopeData } from "./nexustools_regenerate_queue.js";
import { boundaryKind, CHECKPOINT_CLASS, virtualNodeIdOf } from "./nexustools_audio_checkpoints.js";
import { DEFAULT_REGENERATE_SCOPE, regeneratePath, validateRegenerateScope } from "./nexustools_regenerate_policy.js";
import { isPromptLink as isLink, queueFailure } from "./nexustools_pause_primitives.js";
import { adoptContinue, liveChainOf, nodeLabel, noteContinue, verifySources } from "./nexustools_resume_context.js";

export const MESSAGES = Object.freeze({
	no_usable_group: "Speaker is not inside a usable group.",
	checkpoint_missing: "Speaker checkpoint is no longer available. Run the workflow again.",
	unsupported_boundary: "Scoped Regenerate currently supports AUDIO group boundaries only.",
	boundary_changed: "The Speaker group boundary changed. Run the workflow again before Regenerate.",
	scope_unusable: "This Speaker group cannot be used for scoped Regenerate. Run the workflow again.",
	verify_failed: "Could not verify the Speaker checkpoint. Try again, or run the workflow again.",
	targets_unavailable: "Could not work out what to run for this Speaker. Run the workflow again.",
	outside_data_dependency: "A node in this run needs outside data that has no checkpoint. Run the workflow again.",
});

const clone = (v) => JSON.parse(JSON.stringify(v));
const cmpNum = (a, b) => Number(a) - Number(b) || (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0);

// The Speaker's current scope: { inGroup, scope }. Outside every group (the scope resolver says no_group, or the Speaker is unknown)
// the old full-workflow Regenerate applies.
export function groupScopeOf(graph, speakerId) {
	const scope = discoverRegenerateScope({ ...graphToScopeData(graph), speakerId });
	const inGroup = scope.usable || !(scope.reason && (scope.reason.code === "no_group" || scope.reason.code === "invalid_input"));
	return { inGroup, scope };
}

const edgeKey = (originId, slot, targetId, input) => `${originId}:${slot}>${targetId}.${input}`;

// Is the group's current DATA boundary exactly the one the checkpoints were captured for? -> { ok } | { ok:false, code }
export function checkpointTopology(scope, checkpoints) {
	const dataEdges = scope.boundaryEdges.filter((e) => e.kind === "data");
	if (dataEdges.some((e) => boundaryKind(e.type) !== "audio")) return { ok: false, code: "unsupported_boundary" };
	const now = new Set(dataEdges.map((e) => edgeKey(e.originId, e.originSlot, e.targetId, e.targetInput)));
	const then = new Set();
	for (const b of (checkpoints && checkpoints.boundaries) || []) for (const c of b.consumers || []) then.add(edgeKey(b.origin.id, b.origin.slot, c.id, c.input));
	const same = now.size === then.size && Array.from(now).every((k) => then.has(k));
	return same ? { ok: true } : { ok: false, code: "boundary_changed" };
}

// The state comparison of a SCOPED Regenerate: the Speaker's own widgets and links, plus the entries of the nodes INSIDE the group and of
// the configuration nodes feeding it. The frozen upstream chain (the DATA source and everything behind it: a video seed advancing,
// a sampler changed) is deliberately ignored: it is exactly what the checkpoint replaces. Manual commit still counts, as everywhere.
export function scopedDirty({ baseline, current, scope, manual = false }) {
	if (!baseline || !baseline.settled || !current) return false;
	const relevant = new Set([...scope.insideNodeIds, ...scope.configurationNodeIds].map(String));
	const key = (state) => JSON.stringify({ w: state.w, in: state.in, up: (state.up || []).filter((e) => relevant.has(String(e.id))) });
	if (key(current.state) !== key(baseline.state)) return true;
	return manual && current.commit !== baseline.commit;
}

// A group that holds its own audio source has no boundary to capture: its replay is the group itself, run from the current graph.
const noDataBoundary = (cp) => !!cp && cp.status === "none" && cp.reason === "no_data_boundary";

// What a Regenerate click means BEFORE any file is looked at: { kind: "full" } (the Full Workflow path: "workflow" mode, or "automatic" with
// the Speaker outside every group), { kind: "refuse", code } or { kind: "scoped", checkpoints, scope }. `mode` is the Regenerate Scope setting.
export function classifyRegenerate({ scopeInfo, baseline, mode = DEFAULT_REGENERATE_SCOPE }) {
	const path = regeneratePath(mode, scopeInfo.inGroup);
	if (path === "full") return { kind: "full" };
	if (path === "no_group") return { kind: "refuse", code: "no_usable_group" };
	const { scope } = scopeInfo;
	if (!scope.usable) return { kind: "refuse", code: "scope_unusable" };
	const cp = baseline && baseline.checkpoints;
	if (!baseline || !baseline.settled || !cp) return { kind: "refuse", code: "checkpoint_missing" };
	if (cp.status === "unsupported_boundary") return { kind: "refuse", code: "unsupported_boundary" };
	if (!noDataBoundary(cp) && (cp.status !== "complete" || !cp.boundaries || !cp.boundaries.length || cp.boundaries.some((b) => !b.generationId || b.present === false))) return { kind: "refuse", code: "checkpoint_missing" };
	const topo = checkpointTopology(scope, cp);
	if (!topo.ok) return { kind: "refuse", code: topo.code };
	return { kind: "scoped", checkpoints: cp, scope };
}

// What the checkpoint block may offer: ONE pure function shared by the painting, the click and the Settings. Nothing in it depends on the
// canvas having been drawn, so a Vue node (whose block is a canvas of its own that is only repainted on request) and a Classic node always
// agree. The Regenerate Scope setting (Phase 6D-E3) enters here and in classifyRegenerate() through the same regeneratePath() decision, so
// what the button offers and what the click does can never disagree.
//   gate      "pause" | "pass"                                   hasResult   the Speaker has a usable current result
//   busy      this node's own Continue / Regenerate is in flight     root    the Speaker lives in the root graph
//   mode      the Regenerate Scope setting: "automatic" | "workflow" | "group" (anything else reads as "automatic")
//   scoped    what inspect() returned: { inGroup, usable, dirty, invalid, replayReady }, or null (unknown / not consulted)
//   wholeUpstreamDirty () -> boolean   the whole-upstream comparison (evaluated only when the rules need it)
//   manualActive  a Manual Selection result is on display with Manual ON: a Run renders manual regions and never runs the model, so
//                 Regenerate is also the explicit way back to automatic diarization -- offered (`automatic`) while nothing differs, as long
//                 as that path can really run (a ready scoped replay, or the Full Workflow path). `regenerate` (what differs from the last
//                 run: Continue reads it) is not changed by it.
// -> { gate, hasResult, busy, dirty, canContinue, canRegenerate, regenerate, automatic, path }
//   regenerate  "clean"      nothing to regenerate (no result, busy, nothing differs)
//               "ready"      something differs and the click will do it (a scoped replay, or the Full Workflow path)
//               "refusable"  offered only so the click can explain why it cannot be done (a group scope that cannot be replayed: no /
//                            corrupt checkpoint, changed or unsupported boundary; "group" mode with no group). The click refuses with a toast.
//   path        "full" | "scoped" | "no_group": what the click resolves to (null while nothing can be regenerated at all)
// Continue is not affected by the setting: Pause only, and only with a result.
export function regenerateAvailability({ gate, hasResult, busy, root, mode = DEFAULT_REGENERATE_SCOPE, scoped, wholeUpstreamDirty, manualActive = false }) {
	const live = !!root && gate === "pause" && !busy;
	const inGroup = !!scoped && scoped.inGroup !== false;
	const path = regeneratePath(mode, inGroup);
	const out = { gate, hasResult: !!hasResult, busy: !!busy, dirty: false, canContinue: live && !!hasResult, canRegenerate: false, regenerate: "clean", automatic: false, path: null };
	if (!root || busy || !hasResult) return out; // nothing to regenerate from (or a Speaker outside the root graph, or an action in flight): no path either
	out.path = path;

	let state;
	if (path === "scoped") {
		// an unusable scope has no inside / frozen split: the whole-upstream comparison decides whether the (refusing) button is offered
		out.dirty = scoped.usable ? !!scoped.dirty : !!wholeUpstreamDirty();
		if (scoped.invalid) state = "refusable"; // the boundary changed: always offered, so the click can say so
		else if (!out.dirty) state = "clean";
		else state = scoped.usable && scoped.replayReady ? "ready" : "refusable";
	} else if (path === "no_group") {
		out.dirty = !!wholeUpstreamDirty();
		state = out.dirty ? "refusable" : "clean"; // "group" mode without a group: a difference is offered so the click can explain
	} else {
		out.dirty = !!wholeUpstreamDirty(); // the Full Workflow rules: the whole upstream counts, Pause and Pass alike
		state = out.dirty ? "ready" : "clean";
	}
	out.regenerate = state;
	out.automatic = state === "clean" && !!manualActive && (path === "full" || (path === "scoped" && !!scoped.usable && !!scoped.replayReady));
	out.canRegenerate = state !== "clean" || out.automatic;
	return out;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The replay prompt. Pure: neither `prompt` nor `scope` is touched.
//   mode          "pause" | "pass" (the Speaker's current gate)
//   planTargets(prompt) -> the output ids a NORMAL run of that prompt would target (Pause planning), or null for "every output"
//   isOutput(classType) -> is that class an OUTPUT_NODE
//   outputTypeOf(originId, slot) -> the socket type of a node output ("AUDIO", "INT", ...), or null when it is not known
//
// The replay prompt is built in five steps, all on an isolated copy:
//   1. every checkpointed boundary becomes a virtual checkpoint node in REPLAY mode (no audio input) feeding its inside consumers;
//   2. the targets are chosen: Pause -> the Speaker, Pass -> the Speaker plus its downstream outputs, exactly as a normal run would;
//   3. DIAMOND REROUTE: a node of the targets' own closure that lies DOWNSTREAM of the Speaker and reads the very same checkpointed
//      origin ([origin node id, origin output slot], an exact match, never a guess by data type) is fed by that checkpoint too;
//   4. SAFETY CHECK: every DATA link that is left in the closure must come from the checkpoint, from a node inside the group or from
//      the Speaker's own downstream branch. Any other DATA dependency (an outside source that was NOT captured) makes the whole
//      request unsupported: { ok: false, code: "outside_data_dependency" } and NOTHING may be queued. Configuration inputs (models,
//      bundles, primitives ... anything that is no DATA type) stay current and run;
//   5. the prompt is PRUNED to the closure of the targets: no upstream node the request does not need is submitted at all.
// So an accepted request never leaves an outside DATA value to ComfyUI's cache: it is supplied by a verified checkpoint or it is
// not in the submitted prompt.
// -> { ok, prompt, targets, removedNodeIds, retainedUpstreamIds, virtualIds, rerouted } | { ok: false, code, violations? }

const originKey = (id, slot) => `${String(id)}:${Number(slot)}`;

// The socket type of a node output in a LiteGraph-like graph, or null when the node or the slot is unknown (a subgraph-internal id, a
// node that was removed ...): the safety check then reads it as DATA.
export function outputTypeIn(graph, id, slot) {
	try {
		const node = graph && typeof graph.getNodeById === "function" ? graph.getNodeById(id) : null;
		const output = node && node.outputs && node.outputs[Number(slot)];
		return output && output.type != null ? String(output.type) : null;
	} catch (e) {
		return null;
	}
}

// A socket type that carries DATA, or that cannot be told apart from data (unknown / "*"): the conservative reading.
export function isDataOutputType(type) {
	const t = String(type == null ? "" : type).trim();
	return t === "" || t === "*" || classifyLinkType(t) === "data";
}

export function buildReplayRequest({ prompt, scope, boundaries, speakerId, mode, planTargets, isOutput, outputTypeOf, checkpointClass = CHECKPOINT_CLASS, trusted = null }) {
	const speaker = String(speakerId);
	if (!prompt || !prompt[speaker]) return { ok: false, code: "prompt_mismatch" };
	for (const b of boundaries) {
		for (const c of b.consumers) {
			const v = prompt[String(c.id)] && prompt[String(c.id)].inputs && prompt[String(c.id)].inputs[c.input];
			if (!isLink(v) || String(v[0]) !== String(b.origin.id) || Number(v[1]) !== Number(b.origin.slot)) return { ok: false, code: "prompt_mismatch" };
		}
	}

	// 1. virtual checkpoints
	const out = clone(prompt);
	const virtualIds = [];
	const virtualByOrigin = new Map(); // "origin:slot" -> virtual id
	for (const b of boundaries) {
		const virtualId = virtualNodeIdOf(speaker, b.origin.id, b.origin.slot);
		out[virtualId] = { class_type: checkpointClass, inputs: { mode: "replay", generation_id: b.generationId } }; // NO audio input: nothing upstream is asked for
		for (const c of b.consumers) out[String(c.id)].inputs[c.input] = [virtualId, 0];
		virtualIds.push(virtualId);
		virtualByOrigin.set(originKey(b.origin.id, b.origin.slot), virtualId);
	}

	// the Speaker and everything downstream of it
	const consumers = new Map();
	for (const [id, entry] of Object.entries(out)) for (const v of Object.values((entry && entry.inputs) || {})) if (isLink(v)) {
		const origin = String(v[0]);
		if (!consumers.has(origin)) consumers.set(origin, []);
		consumers.get(origin).push(id);
	}
	const branch = new Set([speaker]);
	const walk = [speaker];
	while (walk.length) for (const c of consumers.get(walk.pop()) || []) if (!branch.has(c)) { branch.add(c); walk.push(c); }

	// 2. which output nodes run
	let targets;
	if (mode === "pause") {
		targets = [speaker];
	} else {
		if (typeof isOutput !== "function") return { ok: false, code: "targets_unavailable" };
		const normal = planTargets ? planTargets(out) : null;
		const all = normal || Object.keys(out).filter((id) => out[id] && isOutput(out[id].class_type));
		targets = Array.from(new Set([...all.map(String).filter((id) => branch.has(id)), speaker]));
	}
	targets.sort(cmpNum);

	const closureOf = (roots) => {
		const seen = new Set();
		const stack = [...roots];
		while (stack.length) {
			const id = stack.pop();
			if (seen.has(id) || !out[id]) continue;
			seen.add(id);
			for (const v of Object.values(out[id].inputs || {})) if (isLink(v)) stack.push(String(v[0]));
		}
		return seen;
	};

	// 3. diamond reroute: only nodes downstream of the Speaker that the request really needs, only an EXACT origin node + output slot
	const rerouted = [];
	for (const id of Array.from(closureOf(targets)).filter((i) => branch.has(i)).sort(cmpNum)) {
		const inputs = out[id].inputs || {};
		for (const input of Object.keys(inputs)) {
			const v = inputs[input];
			const virtualId = isLink(v) ? virtualByOrigin.get(originKey(v[0], v[1])) : null;
			if (!virtualId) continue;
			inputs[input] = [virtualId, 0];
			rerouted.push({ consumerId: id, input, originId: String(v[0]), originSlot: Number(v[1]), virtualId });
		}
	}

	// 4. safety check over what is STILL required
	const needed = closureOf(targets);
	const inside = new Set(scope.insideNodeIds.map(String));
	// the Speaker's ancestry in the graph's own prompt (before the checkpoints replaced the boundaries): what its result stands for
	const ancestry = new Set();
	for (const stack = [speaker]; stack.length; ) {
		for (const v of Object.values(prompt[stack.pop()]?.inputs || {})) {
			if (isLink(v) && !ancestry.has(String(v[0]))) {
				ancestry.add(String(v[0]));
				stack.push(String(v[0]));
			}
		}
	}
	const violations = [];
	for (const id of Array.from(needed).sort(cmpNum)) {
		const inputs = out[id].inputs || {};
		for (const input of Object.keys(inputs)) {
			const v = inputs[input];
			if (!isLink(v)) continue;
			const origin = String(v[0]);
			if (virtualIds.includes(origin) || inside.has(origin) || branch.has(origin)) continue; // a checkpoint, the group, or this very run's own downstream
			if (!ancestry.has(origin) || (trusted && trusted.has(origin))) continue; // independent of the Speaker, or a verified unchanged file source
			const type = typeof outputTypeOf === "function" ? outputTypeOf(origin, Number(v[1])) : null;
			if (isDataOutputType(type)) violations.push({ consumerId: id, input, originId: origin, originSlot: Number(v[1]), type: type == null ? null : String(type) });
		}
	}
	if (violations.length) return { ok: false, code: "outside_data_dependency", violations };

	// 5. prune to the closure: nothing the request does not need is submitted
	const removed = Object.keys(out).filter((id) => !needed.has(id));
	for (const id of removed) delete out[id];
	const frozen = scope.frozenNodeIds.map(String);
	return {
		ok: true,
		prompt: out,
		targets,
		removedNodeIds: removed.sort(cmpNum),
		retainedUpstreamIds: frozen.filter((id) => needed.has(id)).sort(cmpNum), // former upstream nodes that are still required: configuration only (never DATA)
		virtualIds,
		rerouted,
	};
}

// Why an outside DATA dependency refuses a scoped Regenerate, naming the source and the node that needs it. `verdict`: verifySources()'s
// answer for that source ({ code, id, missing, reason }), or { code: "outside_data_dependency", id } for a source that is no file at all.
export function sourceRefusal(graph, violations, verdict) {
	const name = (id) => nodeLabel(graph, id);
	const v = violations.find((x) => x.originId === String(verdict.id)) ?? violations[0];
	const what = `${name(v.originId)} (${String(v.type ?? "data").toLowerCase()} for ${name(v.consumerId)})`;
	if (verdict.code === "source_changed") return `Regenerate not queued: ${what} changed since the run. Run the workflow again.`;
	if (verdict.code === "source_unknown" && verdict.missing) return `Regenerate not queued: ${what} is missing: its file is no longer there. Run the workflow again.`;
	if (verdict.code === "source_unknown" && verdict.reason) return `Regenerate not queued: ${what} could not be checked against the run (${verdict.reason === "timeout" ? "the check timed out" : "the check failed"}). Try again.`;
	if (verdict.code === "source_unknown") return `Regenerate not queued: ${what} could not be checked against the run. Run the workflow again.`;
	return `Regenerate not queued: ${what} has no checkpoint and cannot run again on its own. Switch the Speaker to Pause, or run the workflow again.`;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The orchestrator the Speaker wires in.
//   app, api        the frontend singletons          manager        createAudioCheckpointManager(...) (verify / markReplay)
//   getGate(node)   "pause" | "pass"
//   snapshot(node)  -> { state, commit } (the checkpoint snapshot)   isManual(node)
//   planTargets(prompt, workflow) -> ids | null       isOutput(cls)
//   toast(message)  the public ComfyUI toast
//   getMode(node)   THIS Speaker's Regenerate Scope (default "automatic")
//   activeWorkflow() the workflow tab on screen (its last Run's file identities: verifySources)
//   resultChain(node, tab) the live resume chain of the result the Speaker shows, or null (a Pause Regenerate's result joins it)
export function createScopedRegenerate({ app, api, manager, getGate, getMode = () => DEFAULT_REGENERATE_SCOPE, activeWorkflow = () => null, resultChain = () => null, snapshot, isManual, planTargets, isOutput, toast, now = () => Date.now() }) {
	const say = (text) => {
		try { toast(text); } catch (e) { console.warn("[NexusTools]", text); }
	};
	const show = (code) => say(MESSAGES[code] || MESSAGES.checkpoint_missing);

	return {
		// What the checkpoint block needs to know about the Speaker's group: { inGroup: false } outside every group, the scoped state inside one,
		// or null in "workflow" mode (the Full Workflow rules apply: the group and the checkpoint are not consulted at all) and when it cannot
		// be worked out. The result is reused for at most 250 ms so a burst of canvas frames does not recompute it every time; `fresh` (a
		// click, an explicit state read) and invalidate() (a graph / run / setting event said something changed) always recompute.
		inspect(node, { fresh = false } = {}) {
			if (validateRegenerateScope(getMode(node)) === "workflow") return null;
			const cached = node._nexustoolsScopeCache;
			if (!fresh && cached && now() - cached.t < 250) return cached.value;
			let value = null;
			try {
				const info = groupScopeOf(node.graph, node.id);
				if (!info.inGroup) {
					value = { inGroup: false };
				} else {
					const baseline = node._nexustoolsBaseline;
					const cp = baseline && baseline.checkpoints;
					const replayable = !!cp && (cp.status === "complete" || noDataBoundary(cp));
					const topo = info.scope.usable && replayable ? checkpointTopology(info.scope, cp) : { ok: true };
					const cur = info.scope.usable ? snapshot(node) : null;
					value = {
						inGroup: true,
						usable: info.scope.usable,
						dirty: info.scope.usable ? scopedDirty({ baseline, current: cur, scope: info.scope, manual: isManual(node) }) : null,
						invalid: !topo.ok,
						replayReady: replayable && topo.ok,
					};
				}
			} catch (e) {
				value = null;
			}
			node._nexustoolsScopeCache = { t: now(), value };
			return value;
		},

		invalidate(node) {
			node._nexustoolsScopeCache = null;
		},

		// The decision + file preflight of a Regenerate click, BEFORE anything is changed or queued.
		//   { kind: "full" }                      the Full Workflow path ("workflow" mode, or "automatic" outside every group): the caller does the old Regenerate
		//   { kind: "refuse", code }              a toast was shown; the caller must not queue anything
		//   { kind: "scoped", submit }            submit() builds the replay prompt from the CURRENT graph and queues it
		async prepare(node) {
			const mode = validateRegenerateScope(getMode(node));
			if (mode === "workflow") return { kind: "full" }; // explicit Full Workflow: neither the group nor a checkpoint is consulted, whatever state they are in
			const info = groupScopeOf(node.graph, node.id);
			const decision = classifyRegenerate({ scopeInfo: info, baseline: node._nexustoolsBaseline, mode });
			if (decision.kind === "full") return decision;
			if (decision.kind === "refuse") { show(decision.code); return decision; }
			const ids = decision.checkpoints.boundaries.map((b) => b.generationId);
			const check = ids.length ? await manager.verify(ids) : { ok: true }; // existence AND integrity, before any execution
			if (!check.ok) {
				const code = check.error ? "verify_failed" : "checkpoint_missing";
				if (!check.error) manager.noteUnusable(Object.keys(check.problems)); // the next normal run must capture again
				show(code);
				return { kind: "refuse", code, problems: check.problems };
			}
			const baseline = node._nexustoolsBaseline;
			const gate = getGate(node);
			return {
				kind: "scoped",
				async submit() {
					const tab = activeWorkflow(); // the workflow clicked in, read before anything is awaited
					const { output, workflow } = await app.graphToPrompt();
					const graph = node.graph;
					const build = (trusted = null) => buildReplayRequest({
						prompt: output,
						scope: decision.scope,
						boundaries: decision.checkpoints.boundaries,
						speakerId: node.id,
						mode: gate,
						planTargets: (p) => planTargets(p, workflow),
						isOutput,
						outputTypeOf: (id, slot) => outputTypeIn(graph, id, slot),
						trusted,
					});
					let built = build();
					let refusal = null; // a named reason (the sources' verdict)
					if (!built.ok && built.code === "outside_data_dependency") {
						// the frozen upstream DATA still needed (Pass: Save Video's VIDEO): an unchanged file source of the workflow's last Run may run
						// again (a Speaker Continue's own rule, verifySources); anything else stays refused
						const chain = liveChainOf(tab);
						const ids = [...new Set(built.violations.map((v) => v.originId))];
						const sources = chain ? await verifySources(chain, output, ids, (...a) => api.fetchApi(...a)) : { ok: false, code: "outside_data_dependency", id: ids[0] }; // (no Run of this tab on this page: nothing to check against)
						if (sources.ok) built = build(sources.trusted);
						else refusal = sourceRefusal(graph, built.violations, sources);
					}
					if (!built.ok) {
						// nothing was queued and nothing must be: a group Speaker never falls back to a Full Workflow run
						const code = built.code === "targets_unavailable" || built.code === "outside_data_dependency" ? built.code : "boundary_changed";
						if (built.violations) console.warn("[NexusTools] scoped Regenerate refused: the replay would still need outside DATA that has no checkpoint:", built.violations);
						if (code === "outside_data_dependency") say(refusal ?? sourceRefusal(graph, built.violations, { code, id: built.violations[0].originId }));
						else show(code);
						return { queued: false, code, violations: built.violations };
					}
					manager.markReplay(built.prompt, {
						speakerId: String(node.id),
						owner: tab,
						boundaries: decision.checkpoints.boundaries.map((b) => ({ slotKey: b.slotKey, slotBase: b.slotBase, virtualId: b.virtualId, origin: b.origin, consumers: b.consumers, originSignature: b.originSignature, generationId: b.generationId })),
						frozenNodeIds: decision.scope.frozenNodeIds.map(String),
						currentPrompt: output,
						previousState: baseline.state,
					});
					// Pass: the downstream runs again as in a Run of the graph of now; the queue wrapper keeps for it what a Run keeps (a resume chain,
					// the Pass Speaker's output checkpoint) so an Update output after it follows it -- its success replaces the last Run's chain
					if (gate === "pass") noteContinue(built.prompt, { basePrompt: output, rerun: true });
					// Pause: the new result replays the frozen audio of the result it replaces, so it belongs to that result's resume chain (its
					// Continue verifies the same file sources against the same Run); none (stale, or no Run on this page): its Continue stays refused
					const chain = gate === "pass" ? null : resultChain(node, tab);
					try {
						const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
						if (chain && answer && answer.prompt_id) adoptContinue(answer.prompt_id, { chain });
						return { queued: !!(answer && answer.prompt_id), promptId: answer && answer.prompt_id, built };
					} catch (e) {
						try { toast(queueFailure(e, "Regenerate")); } catch (e2) { /* the wrapper already marked the submission failed */ }
						throw e;
					}
				},
			};
		},
	};
}
