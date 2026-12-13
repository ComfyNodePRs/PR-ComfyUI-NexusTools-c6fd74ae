// NexusTools SPEAKER OUTPUT CHECKPOINT + CACHE-INDEPENDENT CONTINUE (Phase 6D-F1.1).
//
// Two SEPARATE checkpoint concepts exist. The Regenerate BOUNDARY checkpoint (nexustools_audio_checkpoints.js / nexustools_scoped_regenerate.js) protects the
// expensive UPSTREAM of a Speaker. This module is the second one: the Continue OUTPUT checkpoint of a Speaker's successful, PAUSED result, so Continue
// can resume the downstream without running the Speaker or anything upstream of it -- with ComfyUI's cache playing no part at all.
//
//   capture   a paused Speaker gets ONE internal capture node in the submitted prompt (an isolated copy: never the graph, the workflow or graphToPrompt):
//
//                 Speaker --(vocals, non_vocals, segments_info, num_speakers)--> capture
//
//             The capture node is an output node, so it is a native `partial_execution_targets` entry: a Pause run is  ancestors -> Speaker -> capture  and the
//             ordinary downstream does not run. It stores the COMPACT result (speaker_1..4 are re-rendered on replay) as a NEW immutable generation file and
//             reports it through its UI output. Audio longer than the "Continue checkpoint limit" setting is not captured (report `limit_exceeded`); the Speaker
//             run itself is never affected.
//   replay    Continue rewires every downstream link [speaker, k] of a COPY of the current prompt to a replay node [replay, k], removes the Speaker and its
//             whole ancestry, keeps configuration inputs current, prunes to the closure of the downstream OUTPUT nodes and submits those as explicit targets.
//             DATA the closure still needs from the Speaker's ancestry is REFUSED (never recomputed, never left to the cache); independent sources run.
//
// BASELINE RULE (found in F0, kept here): the checkpoint follows the Speaker BASELINE (promoted when the Speaker executes or is served from cache):
//     baseline did not move (the Speaker failed / never ran)                        -> the active checkpoint A stays;
//     baseline moved, capture B complete + verified                                  -> B replaces A (A is deleted only AFTER B is referenced);
//     baseline moved, no complete capture (failed, interrupted, over the limit ...)  -> A describes an OLDER result: it is detached and deleted; the new
//                                                                                     baseline carries `outputCheckpoint` = limit_exceeded / missing / unavailable.
// `baseline.outputCheckpoint` is runtime-only (a plain property of the live baseline object): no id or path is ever put into a workflow.
//
// Cache transparency and tab isolation follow the boundary checkpoint (E1 / E2.1): the prompt carries a STABLE slot key "nx-<session>-<speaker>-e<epoch>"
// (a runtime-only random page namespace), the node mints the unique generation id when it really executes, `has_intermediate_output` re-sends its report on a
// cached run, and two pages can never resolve to the same slot, cache entry or file.
//
// Pure functions are exported for tests; the manager and the Continue orchestrator take every dependency (api, graph lookups, toast ...) as arguments.

import { newSessionId, SESSION_ID_RE } from "./nexustools_audio_checkpoints.js";
import { isDataOutputType, outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { isPromptLink as isLink, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { adoptContinue, chainOf, noteContinue, releasedOf, runChain, uncheckedReason, uncheckedText, verifySources } from "./nexustools_resume_context.js";

export const CAPTURE_CLASS = "NexusTools_InternalSpeakerOutputCapture";
export const REPLAY_CLASS = "NexusTools_InternalSpeakerOutputReplay";
export const UI_KEY = "nexustools_speaker_output_checkpoint";
export const CAPTURE_PREFIX = "nexustools_speaker_out_capture_"; // no ":" (a colon means a subgraph path); real ids are integers or "a:b"
export const REPLAY_PREFIX = "nexustools_speaker_out_replay_";
export const RESUME_PREFIX = "nexustools_resume_"; // a gate continued earlier in the chain, replayed again (buildContinueReplay `resolved`)
export const STATUS_PATH = "/nexustools/speaker_output_checkpoints/status";
export const DISCARD_PATH = "/nexustools/speaker_output_checkpoints/discard";
export const OUTPUT_NAMES = Object.freeze(["speaker_1", "speaker_2", "speaker_3", "speaker_4", "vocals", "non_vocals", "segments_info", "num_speakers"]);

// the four compact values the capture node consumes: [output name, Speaker output index]
const CAPTURE_INPUTS = Object.freeze([["vocals", 4], ["non_vocals", 5], ["segments_info", 6], ["num_speakers", 7]]);

// What Continue tells the user. Compact, one toast each (the public ComfyUI toast): no modal, no alert().
export const CONTINUE_MESSAGES = Object.freeze({
	no_checkpoint: "No Speaker Continue checkpoint is available.",
	preview_unsafe: "This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again.",
	preview_missing: "Speaker preview audio is no longer available. Run the workflow again.",
	checkpoint_missing: "Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again.",
	stale: "Speaker changed. Regenerate before Continue.",
	verify_failed: "Could not verify the Speaker Continue checkpoint. Try again, or run the workflow again.",
	no_downstream_output: "Nothing after Speaker to continue.",
	prompt_mismatch: "Could not work out what to run after Speaker. Run the workflow again.",
	targets_unavailable: "Could not work out what to run after Speaker. Run the workflow again.",
	outside_data_dependency: "A node after Speaker needs outside data that has no checkpoint. Run the workflow again.",
	source_changed: "A source file before Speaker changed since its run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before Speaker are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
});
export const limitExceededMessage = (minutes) => `Continue checkpoint was not created: audio exceeds the ${minutes}-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again.`;

const clone = (v) => JSON.parse(JSON.stringify(v));
const digits = (v) => /^[0-9]{1,9}$/.test(String(v));
const cmpId = (a, b) => Number(a) - Number(b) || (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0);

export const captureIdOf = (speakerId) => `${CAPTURE_PREFIX}${speakerId}`;
export const replayIdOf = (speakerId) => `${REPLAY_PREFIX}${speakerId}`;
export const slotKeyOf = (sessionId, speakerId, epoch = 0) => `nx-${sessionId}-${speakerId}-e${epoch}`;
// The page session of a slot key / generation id of THIS concept, or null when it does not have the expected shape.
export const sessionOfId = (id) => {
	const m = /^nx-([0-9a-f]{16})-[0-9]{1,9}-e[0-9]{1,6}(?:-g[0-9a-f]{16})?$/.exec(String(id));
	return m ? m[1] : null;
};

// ---------------------------------------------------------------------------------------------------------------------------------
// CAPTURE PLANNING (pure)

// Which Speakers of a submission get a capture node: a Speaker that is PAUSED and will really EXECUTE in this request -- and a Speaker in PASS
// that a gate HELD by this Run reads (`pass`): that gate's Continue resumes from this Run's Speaker result, never from the Speaker run again
// or ComfyUI's cache (installSpeakerOutputCheckpoints onPassCheckpoint puts it into the Run's resume chain).
//   isPaused(id)   the Speaker's gate is Pause (from the workflow submitted with the prompt)
//   held           the Pause planner's held gates (a paused Speaker downstream of another held gate does not run), or null when it did not plan
//   targets        the request's explicit partial_execution_targets, or null
// -> [{ speakerId, capture, reason, pass? }]   (one entry per Speaker of the prompt, sorted)
export function planSpeakerCaptures({ prompt, speakerClass, isPaused, held = null, targets = null }) {
	const heldSet = held ? new Set(held.map(String)) : null;
	const targetSet = targets ? new Set(targets.map(String)) : null;
	const ids = Object.keys(prompt || {}).filter((id) => prompt[id] && prompt[id].class_type === speakerClass).sort(cmpId);
	const readsSpeaker = (gate, speakerId) => {
		const seen = new Set();
		const stack = [String(gate)];
		while (stack.length) {
			const id = stack.pop();
			if (seen.has(id) || !prompt[id]) continue;
			seen.add(id);
			for (const v of Object.values(prompt[id].inputs || {})) if (isLink(v)) stack.push(String(v[0]));
		}
		return gate !== speakerId && seen.has(speakerId);
	};
	return ids.map((speakerId) => {
		if (!digits(speakerId)) return { speakerId, capture: false, reason: "not_in_root_graph" };
		let paused = false;
		try {
			paused = !!isPaused(speakerId);
		} catch (e) {
			paused = false;
		}
		if (!paused) return heldSet && [...heldSet].some((g) => readsSpeaker(g, speakerId)) ? { speakerId, capture: true, reason: null, pass: true } : { speakerId, capture: false, reason: "not_paused" };
		if (heldSet) return heldSet.has(speakerId) ? { speakerId, capture: true, reason: null } : { speakerId, capture: false, reason: "not_held" };
		if (targetSet) return targetSet.has(speakerId) ? { speakerId, capture: true, reason: null } : { speakerId, capture: false, reason: "not_a_target" };
		return { speakerId, capture: true, reason: null };
	});
}

// The transformed COPY of the prompt: one capture node per capturing Speaker. Never mutates `prompt`.
//   decisions   planSpeakerCaptures(...)      epochOf   (speakerId) -> epoch
//   limitMinutesOf  (speakerId) -> the validated Continue checkpoint limit of THAT Speaker (each Speaker has its own)
// -> { prompt (the same object when nothing was inserted), speakers: [{ speakerId, capture, reason, captureId, slotKey, limitMinutes }] }
export function planOutputCapture({ prompt, decisions, epochOf = () => 0, sessionId, limitMinutesOf }) {
	if (!SESSION_ID_RE.test(String(sessionId))) throw new Error("planOutputCapture needs this page's session id");
	let out = null;
	const speakers = [];
	for (const d of decisions) {
		const limitMinutes = limitMinutesOf(d.speakerId);
		const info = { speakerId: d.speakerId, capture: false, reason: d.reason || null, captureId: null, slotKey: null, limitMinutes, ...(d.pass ? { pass: true } : {}) };
		speakers.push(info);
		if (!d.capture) continue;
		if (!prompt[d.speakerId] || !digits(d.speakerId)) {
			info.reason = "prompt_mismatch";
			continue;
		}
		out = out || clone(prompt);
		const captureId = captureIdOf(d.speakerId);
		const slotKey = slotKeyOf(sessionId, d.speakerId, epochOf(d.speakerId));
		const inputs = { slot_key: slotKey, limit_minutes: limitMinutes };
		for (const [name, index] of CAPTURE_INPUTS) inputs[name] = [String(d.speakerId), index];
		out[captureId] = { class_type: CAPTURE_CLASS, inputs };
		Object.assign(info, { capture: true, reason: null, captureId, slotKey });
	}
	return { prompt: out || prompt, speakers };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// CONTINUE DECISION (pure)
//   baseline     node._nexustoolsBaseline (or null)
//   regenerate   the existing tri-state of regenerateAvailability(): "clean" | "ready" | "refusable". Anything but "clean" means the Speaker's state
//                differs from the settled baseline that the checkpoint was captured for (a Manual edit, Clear Regions, a changed setting / link /
//                Loader switch ...): the checkpoint is STALE for Continue. Downstream-only changes never count.
//   manualRegions  MANUAL-01: the committed Manual Selection regions (the nexustools_edited_regions JSON) when the ONLY difference from the paused
//                result is Manual Selection itself, else null. Then the paused vocals are still valid and Continue renders these regions onto
//                them (the replay's `manual_regions`) instead of refusing as stale. Every other refusal (no checkpoint, over the limit, missing)
//                still applies.
//   previewSource  a result with NO checkpoint (a Pass run captures nothing): { vocals, non_vocals, safe } -- the result's own preview files -- given
//                only while its Manual regions differ from what was last rendered. The regions are then rendered onto those files instead;
//                files that were clipped when written (safe false) are refused, never used.
// -> { kind: "ready", generationId, manualRegions? } | { kind: "ready", preview: { vocals, non_vocals }, manualRegions } | { kind: "refuse", code, limitMinutes? }
export function classifyContinue({ baseline, regenerate, manualRegions = null, previewSource = null }) {
	const oc = baseline && baseline.outputCheckpoint;
	if (baseline && manualRegions && previewSource && (!oc || oc.status === "unavailable")) {
		if (!previewSource.safe) return { kind: "refuse", code: "preview_unsafe" };
		const preview = { vocals: previewSource.vocals, non_vocals: previewSource.non_vocals };
		return { kind: "ready", preview, manualRegions };
	}
	if (!baseline || !oc || oc.status === "pending" || oc.status === "unavailable") return { kind: "refuse", code: "no_checkpoint" };
	if (regenerate !== "clean" && !manualRegions) return { kind: "refuse", code: "stale" };
	if (oc.status === "limit_exceeded") return { kind: "refuse", code: "limit_exceeded", limitMinutes: oc.limitMinutes };
	if (oc.status !== "complete" || typeof oc.generationId !== "string") return { kind: "refuse", code: "checkpoint_missing" };
	return manualRegions ? { kind: "ready", generationId: oc.generationId, manualRegions } : { kind: "ready", generationId: oc.generationId };
}

// The prompt that produced the result a Speaker shows (its Continue's resume chain: chainOf), or null
const resultPromptId = (node) => node._nexustoolsBaseline?.outputCheckpoint?.promptId ?? null;

// A Pass Speaker's checkpoint still stands for it in its Run's resume chain (its decision of now: classifyContinue): that very generation, and
// no Manual regions to render but the ones that Run rendered (`renderedCommit`, its baseline's commit) -- in Manual Selection the committed
// regions are always offered, rendered or not. (pure)
export function stillShowsCheckpoint(decision, generationId, renderedCommit) {
	return !!decision && decision.kind === "ready" && decision.generationId === generationId && (!decision.manualRegions || decision.manualRegions === renderedCommit);
}

// What the Continue segment of the block shows and whether a press does anything (the click path stays authoritative and explains a refusal):
//   live         Pause gate, the Speaker in the root graph, no action in flight
//   hasResult    the Speaker has a result on display (a result restored by a workflow tab switch has no runtime checkpoint: no_checkpoint)
// -> { clickable, enabled, kind: "ready" | "refusable" | "unavailable", code }
export function continueButtonState({ live, hasResult, decision }) {
	if (!live) return { clickable: false, enabled: false, kind: "unavailable", code: null };
	if (!hasResult || decision.code === "no_checkpoint") return { clickable: true, enabled: false, kind: "unavailable", code: "no_checkpoint" };
	if (decision.kind === "ready") return { clickable: true, enabled: true, kind: "ready", code: null };
	return { clickable: true, enabled: true, kind: "refusable", code: decision.code };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// CONTINUE REPLAY PROMPT (pure)
//   prompt        the CURRENT prompt (what a normal Run would send), Speaker included
//   generationId  the ACTIVE checkpoint of this Speaker
//   isOutput      (classType) -> bool            outputTypeOf  (id, slot) -> socket type | null
//   planTargets   optional (prompt) -> ids | null   the normal Pause planner with THIS Speaker released
//   manualRegions optional committed Manual regions (MANUAL-01): the replay renders them onto the paused vocals
//   preview       instead of a generation: { vocals, non_vocals } preview file names of a Pass result, the regions are
//                 rendered onto them
//   replayNode    another gate's own replay { id, class_type, inputs } (Save Video's Continue): it replaces `speakerId` (the gate) the same way,
//                 and being an output node itself it runs even with nothing downstream
//   resolved      the gates continued earlier in the same resume chain: [{ id, entry }] (nexustools_resume_context.js). Each one that is not
//                 downstream of this gate is replaced by its own replay entry too (a gate downstream of this one is computed again instead), and
//                 planTargets(prompt, ids) is told their ids so the planner treats them as passed
//   trusted       frozen origins verified as unchanged file sources of the chain (verifySources): their DATA may run again
// -> { ok, prompt, targets, replayId, rewired, composed, removedNodeIds, retainedConfigIds } | { ok: false, code, violations? }
export function buildContinueReplay({ prompt, speakerId, generationId, isOutput, outputTypeOf, planTargets = null, manualRegions = null, preview = null, replayNode = null, resolved = [], trusted = null }) {
	const speaker = String(speakerId);
	if (!prompt || !prompt[speaker]) return { ok: false, code: "prompt_mismatch" };
	if (typeof isOutput !== "function") return { ok: false, code: "targets_unavailable" };
	const replayId = replayNode ? replayNode.id : replayIdOf(speaker);
	const out = clone(prompt);

	// the Speaker's downstream: everything that (transitively) reads any of its outputs
	const consumers = new Map();
	for (const [id, entry] of Object.entries(out)) {
		for (const v of Object.values((entry && entry.inputs) || {})) {
			if (!isLink(v)) continue;
			const origin = String(v[0]);
			if (!consumers.has(origin)) consumers.set(origin, []);
			consumers.get(origin).push(id);
		}
	}
	const downstreamOf = (root) => {
		const seen = new Set();
		const walk = [root];
		while (walk.length) for (const c of consumers.get(walk.pop()) || []) if (!seen.has(c)) { seen.add(c); walk.push(c); }
		return seen;
	};
	const downstream = downstreamOf(speaker);
	const composed = resolved.filter((r) => r.id !== speaker && out[r.id] && !downstream.has(r.id));
	const recomputed = new Set(downstream); // what runs again from a replay: this gate's downstream and every composed gate's
	for (const r of composed) for (const id of downstreamOf(r.id)) recomputed.add(id);

	// which output nodes run: the downstream ones the normal planner would run (or all of them), never the Speaker itself
	const planned = planTargets ? planTargets(out, composed.map((r) => r.id)) : null;
	const universe = (planned || Object.keys(out).filter((id) => out[id] && isOutput(out[id].class_type))).map(String);
	const targets = universe.filter((id) => downstream.has(id) && id !== speaker).sort(cmpId);
	if (replayNode) targets.push(replayId);
	if (targets.length === 0) return { ok: false, code: "no_downstream_output" };

	// every downstream link [speaker, k] -> [replay, k] (all eight indexes; one output -> several consumers, several outputs -> one consumer)
	// NO Speaker input: nothing upstream is asked for
	let inputs = { generation_id: generationId };
	if (preview) inputs = { generation_id: "", manual_regions: manualRegions, vocals_file: preview.vocals, non_vocals_file: preview.non_vocals };
	else if (manualRegions) inputs = { generation_id: generationId, manual_regions: manualRegions };
	out[replayId] = replayNode ? { class_type: replayNode.class_type, inputs: replayNode.inputs } : { class_type: REPLAY_CLASS, inputs };
	const rewired = [];
	for (const id of Array.from(downstream).sort(cmpId)) {
		const inputs = out[id].inputs || {};
		for (const input of Object.keys(inputs)) {
			const v = inputs[input];
			if (isLink(v) && String(v[0]) === speaker) {
				inputs[input] = [replayId, Number(v[1])];
				rewired.push({ consumerId: id, input, slot: Number(v[1]) });
			}
		}
	}
	// the gates continued earlier in the chain: their own replays, every link [gate, k] -> [its replay, k]
	const replayIds = new Set([replayId]);
	for (const r of composed) {
		const rid = `${RESUME_PREFIX}${r.id}`;
		replayIds.add(rid);
		out[rid] = clone(r.entry);
		for (const id of downstreamOf(r.id)) {
			const inputs = out[id].inputs || {};
			for (const input of Object.keys(inputs)) if (isLink(inputs[input]) && String(inputs[input][0]) === r.id) inputs[input] = [rid, Number(inputs[input][1])];
		}
	}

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
	const needed = closureOf(targets);
	const ancestry = closureOf([speaker, ...composed.map((r) => r.id)]);

	// SAFETY (the E2.1 principle): the checkpoint stands for the Speaker's result, so the Speaker's ANCESTRY must not run again. Every link inside the
	// still-needed closure comes from the replay node, from this request's own downstream, from an independent node (not upstream of the Speaker: it
	// runs exactly as in a normal run, e.g. a Voice Changer's reference audio), or from an ancestor whose output is NOT data (configuration: models,
	// numbers ... stays current and runs). DATA from the ancestry -- AUDIO, IMAGE / VIDEO / LATENT / MASK, an unknown or wildcard type -- would be
	// recomputed or left to ComfyUI's cache: refuse, queue nothing -- unless the caller verified that origin as an unchanged file source (`trusted`).
	const violations = [];
	for (const id of Array.from(needed).sort(cmpId)) {
		const inputs = out[id].inputs || {};
		for (const input of Object.keys(inputs)) {
			const v = inputs[input];
			if (!isLink(v)) continue;
			const origin = String(v[0]);
			if (replayIds.has(origin) || recomputed.has(origin) || !ancestry.has(origin) || (trusted && trusted.has(origin))) continue;
			const type = typeof outputTypeOf === "function" ? outputTypeOf(origin, Number(v[1])) : null;
			if (isDataOutputType(type)) violations.push({ consumerId: id, input, originId: origin, originSlot: Number(v[1]), type: type == null ? null : String(type) });
		}
	}
	if (violations.length) return { ok: false, code: "outside_data_dependency", violations };

	// prune: the Speaker, its ancestry and everything the request does not need are not submitted at all
	const removedNodeIds = Object.keys(out).filter((id) => !needed.has(id)).sort(cmpId);
	for (const id of removedNodeIds) delete out[id];
	const retainedConfigIds = Array.from(needed).filter((id) => !replayIds.has(id) && !recomputed.has(id)).sort(cmpId);
	return { ok: true, prompt: out, targets, replayId, rewired, composed: composed.map((r) => r.id).filter((id) => needed.has(`${RESUME_PREFIX}${id}`)), removedNodeIds, retainedConfigIds };
}

// A gate's Continue inside its resume chain (null: none, the plain build): the gates continued before it are composed, and a frozen file source
// a node still needs (Load Video -> Speaker, its VIDEO -> Save Video) may run again only once verifySources() found it unchanged since the
// Pause Run. A released gate's verify() resolves whether its kept result is there and throws when it cannot tell.
// -> what buildContinueReplay returns | { ok: false, code: "chain_changed" (changed, or its kept result gone) | "verify_failed" (that check
//    could not conclude: gateId, reason) | "source_changed" | "source_unknown" (id, missing | reason), violations? }
export async function buildResumed({ chain, fetchApi, ...args }) {
	const released = chain ? releasedOf(chain, args.speakerId) : { ok: true, resolved: [] };
	if (!released.ok) return { ok: false, code: "chain_changed", gateId: released.gateId };
	for (const r of released.resolved) {
		if (!r.verify) continue;
		let present;
		try {
			present = await r.verify();
		} catch (e) {
			return { ok: false, code: "verify_failed", gateId: r.id, reason: uncheckedReason(e) };
		}
		if (!present) return { ok: false, code: "chain_changed", gateId: r.id }; // (its checkpoint file is gone)
	}
	const built = buildContinueReplay({ ...args, resolved: released.resolved });
	if (built.ok || built.code !== "outside_data_dependency" || !chain) return built;
	const sources = await verifySources(chain, args.prompt, [...new Set(built.violations.map((v) => v.originId))], fetchApi);
	if (!sources.ok) return sources.code === "outside_data_dependency" ? built : { ...sources, violations: built.violations };
	return buildContinueReplay({ ...args, resolved: released.resolved, trusted: sources.trusted });
}

// A request for `target` alone inside its resume chain (a Voice Changer's Generate): every released gate upstream of it is replaced by its replay,
// as a Continue composes it, so the frozen ancestry is never evaluated again (a Speaker evaluated again moves its baseline and loses its
// Continue checkpoint). -> { ok, prompt (pruned to what the target needs), checks (async () -> bool: what each replay reads still exists, to await
// before queueing) } | { ok: false, code: "chain_changed", gateId (the gate continued earlier that changed) }
export function composeTarget(chain, prompt, target) {
	const closureOf = (p, roots) => {
		const seen = new Set();
		const stack = [...roots];
		while (stack.length) {
			const id = stack.pop();
			if (seen.has(id) || !p[id]) continue;
			seen.add(id);
			for (const v of Object.values(p[id].inputs || {})) if (isLink(v)) stack.push(String(v[0]));
		}
		return seen;
	};
	const released = releasedOf(chain, target, closureOf(prompt, [String(target)]));
	if (!released.ok) return { ok: false, code: "chain_changed", gateId: released.gateId };
	const out = clone(prompt);
	for (const r of released.resolved) {
		const rid = `${RESUME_PREFIX}${r.id}`;
		out[rid] = clone(r.entry);
		for (const entry of Object.values(out)) for (const [k, v] of Object.entries(entry.inputs || {})) if (isLink(v) && String(v[0]) === r.id) entry.inputs[k] = [rid, Number(v[1])];
	}
	const needed = closureOf(out, [String(target)]);
	for (const id of Object.keys(out)) if (!needed.has(id)) delete out[id];
	return { ok: true, prompt: out, checks: released.resolved.filter((r) => r.verify && needed.has(`${RESUME_PREFIX}${r.id}`)).map((r) => r.verify) };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// LIFECYCLE MANAGER (runtime-only state; every dependency is injected)
//   api           { fetchApi(path, init) -> Response-like }
//   findNode      (speakerId) -> the live Speaker node (or null)
//   getLimitMinutes  (speakerId) -> that Speaker's validated Continue checkpoint limit (1 | 3 | 5 | 10 | 20)
//   isBaseline    (speakerId, candidate) -> is that candidate the Speaker's current baseline (the Speaker may be in a workflow tab that is not on screen)
//   onPassCheckpoint  (promptId, speakerId, generationId): the verified checkpoint of a PASS Speaker a held gate reads (planSpeakerCaptures `pass`)
export function createSpeakerOutputManager({ api, findNode, isBaseline = (speakerId, candidate) => findNode(speakerId)?._nexustoolsBaseline === candidate, speakerClass, getLimitMinutes, sessionId = newSessionId(), onStateChanged = null, onPassCheckpoint = null, watchOwner = null, warn = (...a) => console.warn(...a) }) {
	if (!SESSION_ID_RE.test(String(sessionId))) throw new Error("invalid speaker output session id");
	// OWNERSHIP: a checkpoint belongs to one Speaker of one workflow TAB (the ComfyWorkflow object a run is queued from; none: the page's own key).
	// Two tabs may hold a Speaker with the same id: each has its own key, its own slot (an epoch no other tab of that Speaker id takes: another
	// capture node input, another cache entry, another file), its own active checkpoint, and its lifecycle supersedes and deletes only its own.
	const owners = new WeakMap(); // tab -> its number
	const closed = new WeakSet(); // tabs closed: a run of theirs still ending keeps nothing
	let ownerSeq = 0;
	const keyOf = (speakerId, owner = null) => {
		if (!owner || typeof owner !== "object") return String(speakerId);
		if (!owners.has(owner)) owners.set(owner, ++ownerSeq);
		return `${owners.get(owner)}|${speakerId}`;
	};
	const speakerOf = (key) => key.slice(key.indexOf("|") + 1);
	const epochs = new Map(); // key -> epoch (this page only)
	const nextEpoch = new Map(); // speakerId -> the next epoch no tab of that Speaker id has taken
	const active = new Map(); // key -> { generationId, slotKey }: the COMPLETE checkpoint of that tab's Speaker's current baseline
	const retry = new Map(); // key -> Set(ids whose deletion failed): retried with the next lifecycle step of that tab's Speaker
	const pending = new Map(); // promptId -> { owner, speakers: Map(speakerId -> { info, candidate }), reports: Map(captureId -> report), ended, done }
	const early = new Map(); // promptId -> { reports, ended }: events that arrived before the submission was registered
	const chain = new Map(); // key -> Promise: lifecycle steps of one tab's Speaker never interleave
	const holds = new Set(); // Continue submissions in flight: { generationId, key, promptId }: their generation must not be deleted under them

	const changed = (node) => {
		try {
			if (onStateChanged) onStateChanged(node);
			else if (node && node.graph && node.graph.setDirtyCanvas) node.graph.setDirtyCanvas(true, true);
		} catch (e) { /* cosmetic */ }
	};
	const epochOf = (key) => {
		if (!epochs.has(key)) {
			const e = nextEpoch.get(speakerOf(key)) ?? 0;
			epochs.set(key, e);
			nextEpoch.set(speakerOf(key), e + 1);
		}
		return epochs.get(key);
	};
	const bump = (key) => {
		const e = Math.max(nextEpoch.get(speakerOf(key)) ?? 0, epochOf(key) + 1);
		epochs.set(key, e);
		nextEpoch.set(speakerOf(key), e + 1);
	};

	async function post(path, ids, verify = false, keepalive = false) {
		const res = await api.fetchApi(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(verify ? { ids, verify: true } : { ids }), keepalive });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return res.json();
	}
	const guarded = () => new Set(Array.from(holds, (h) => h.generationId));

	// Deletes, never throws: what could not be deleted is remembered and retried at that tab's Speaker's next lifecycle step. Only THIS page's own
	// generations are ever deleted (an id of another session is not ours, whatever asked for it), never an active one (any tab's), never one a
	// Continue is about to load.
	async function discard(key, ids) {
		const keep = new Set(Array.from(active.values(), (a) => a.generationId));
		const all = Array.from(new Set([...ids, ...(retry.get(key) || [])])).filter((id) => sessionOfId(id) === sessionId && !keep.has(id));
		const blocked = all.filter((id) => guarded().has(id));
		const wanted = all.filter((id) => !guarded().has(id));
		if (!wanted.length) {
			retry.set(key, new Set(blocked));
			return { deleted: [], failed: [] };
		}
		try {
			const r = await post(DISCARD_PATH, wanted);
			const failed = Object.keys(r.failed || {});
			if (failed.length) warn("[NexusTools] could not delete Speaker Continue checkpoint file(s); will retry with this Speaker's next run:", r.failed);
			retry.set(key, new Set([...failed, ...blocked]));
			return { deleted: r.deleted || [], failed };
		} catch (e) {
			warn("[NexusTools] Speaker Continue checkpoint cleanup request failed; will retry with this Speaker's next run:", e);
			retry.set(key, new Set([...wanted, ...blocked]));
			return { deleted: [], failed: wanted };
		}
	}
	const reportedBy = (key, exceptPromptId) => {
		const ids = new Set();
		const speakerId = speakerOf(key);
		for (const [pid, e] of pending) {
			if (pid === exceptPromptId || !e.speakers.has(speakerId) || keyOf(speakerId, e.owner) !== key) continue;
			const info = e.speakers.get(speakerId).info;
			const r = info.captureId && e.reports.get(info.captureId);
			if (r && r.generation_id) ids.add(r.generation_id);
		}
		return ids;
	};

	// The run of one submission ended: decide this Speaker's output checkpoint (see the BASELINE RULE at the top).
	async function finalizeSpeaker(promptId, speakerId, { info, candidate }, reports, owner) {
		const key = keyOf(speakerId, owner);
		const node = findNode(speakerId);
		const promoted = !!candidate && !(owner && closed.has(owner)) && isBaseline(speakerId, candidate);
		const prev = active.get(key) || null;
		const report = info.captureId ? reports.get(info.captureId) || null : null;
		const mine = report && report.status === "complete" && typeof report.generation_id === "string" ? report.generation_id : null;

		if (!promoted) {
			// failed / interrupted / superseded run: the baseline did not move, so the active checkpoint stays; the NEW file of this run is deleted
			const others = reportedBy(key, promptId);
			const doomed = mine && !(prev && prev.generationId === mine) && !others.has(mine) ? [mine] : [];
			if (doomed.length || (retry.get(key) || new Set()).size) await discard(key, doomed);
			if (doomed.length) bump(key); // a deleted candidate can still be the cached result of its capture node: capture afresh next time
			return;
		}

		let outputCheckpoint;
		let verified = true;
		if (!info.captureId) {
			outputCheckpoint = { status: "unavailable", reason: info.reason || "not_captured", promptId };
		} else if (!report) {
			outputCheckpoint = { status: "missing", reason: "no_report", promptId }; // the capture never ran (interrupted, failed elsewhere)
		} else if (report.status === "limit_exceeded") {
			outputCheckpoint = { status: "limit_exceeded", limitMinutes: report.limit_minutes, durationSeconds: report.duration_seconds, promptId };
		} else if (!mine) {
			outputCheckpoint = { status: "missing", reason: report.reason || "capture_failed", promptId };
		} else {
			try {
				const r = await post(STATUS_PATH, [mine], true);
				const ok = r.valid && r.valid[mine] === true;
				outputCheckpoint = ok
					? { status: "complete", generationId: mine, slotKey: info.slotKey, limitMinutes: report.limit_minutes, durationSeconds: report.duration_seconds, bytes: report.bytes, promptId }
					: { status: "missing", reason: `not_verified: ${(r.problems && r.problems[mine]) || "unknown"}`, promptId };
				if (!ok) bump(key);
			} catch (e) {
				verified = false;
				outputCheckpoint = { status: "missing", reason: "verify_failed", promptId };
				warn("[NexusTools] could not verify the Speaker Continue checkpoint:", e);
			}
		}
		candidate.outputCheckpoint = outputCheckpoint;
		if (outputCheckpoint.status === "complete") active.set(key, { generationId: outputCheckpoint.generationId, slotKey: outputCheckpoint.slotKey });
		else active.delete(key);
		if (info.pass && outputCheckpoint.status === "complete" && onPassCheckpoint) {
			try {
				onPassCheckpoint(promptId, speakerId, outputCheckpoint.generationId);
			} catch (e) {
				warn("[NexusTools] a Pass Speaker's checkpoint could not join its Run's resume chain:", e);
			}
		}
		changed(node);
		// the previous checkpoint describes an OLDER result now: it goes only AFTER the new baseline references its own (or none)
		if (verified) {
			const keep = outputCheckpoint.generationId || null;
			await discard(key, prev && prev.generationId !== keep ? [prev.generationId] : []);
			if (mine && outputCheckpoint.status !== "complete") await discard(key, [mine]); // a generation nobody can replay
		}
	}

	function maybeFinalize(promptId) {
		const e = pending.get(promptId);
		if (!e || !e.ended || e.done) return;
		e.done = true;
		const jobs = [];
		for (const [speakerId, s] of e.speakers) {
			const key = keyOf(speakerId, e.owner);
			const run = (chain.get(key) || Promise.resolve()).then(() => finalizeSpeaker(promptId, speakerId, s, e.reports, e.owner)).catch((err) => warn("[NexusTools] Speaker Continue checkpoint finalize failed:", err));
			chain.set(key, run);
			jobs.push(run);
		}
		Promise.all(jobs).then(() => { pending.delete(promptId); });
	}

	// a step that only retries earlier deletions (e.g. once a Continue that was reading a generation has ended)
	function kick(key) {
		if (!(retry.get(key) || new Set()).size) return;
		chain.set(key, (chain.get(key) || Promise.resolve()).then(() => discard(key, [])).catch((err) => warn("[NexusTools] Speaker Continue checkpoint cleanup failed:", err)));
	}

	const manager = {
		sessionId, // runtime-only page namespace (never stored anywhere)
		epochOf: (speakerId, owner = null) => epochOf(keyOf(speakerId, owner)),
		ownsId: (id) => sessionOfId(id) === sessionId,
		activeOf: (speakerId, owner = null) => (active.get(keyOf(speakerId, owner)) ? { ...active.get(keyOf(speakerId, owner)) } : null),

		// The submission the Speaker queue wrapper is about to make. FAIL OPEN: any problem => the original payload / options.
		//   payload {output, workflow}   options (the api.queuePrompt options; its partialExecutionTargets, when present, gets the capture ids appended)
		//   isPaused(id)   held (the Pause planner's held gates, or null)   owner (the tab the request is queued from)
		// -> { payload, options, plan }   plan = [{ speakerId, capture, reason, captureId, slotKey, limitMinutes }] (one per Speaker of the prompt) | null
		prepare({ payload, options, isPaused, held = null, owner = null }) {
			try {
				if (!payload || !payload.output) return { payload, options, plan: null };
				const targets = options && Array.isArray(options.partialExecutionTargets) && options.partialExecutionTargets.length ? options.partialExecutionTargets.map(String) : null;
				const decisions = planSpeakerCaptures({ prompt: payload.output, speakerClass, isPaused, held, targets });
				if (!decisions.length) return { payload, options, plan: null };
				const planned = planOutputCapture({ prompt: payload.output, decisions, epochOf: (id) => epochOf(keyOf(id, owner)), sessionId, limitMinutesOf: getLimitMinutes });
				const captureIds = planned.speakers.filter((s) => s.captureId).map((s) => s.captureId);
				return {
					payload: planned.prompt === payload.output ? payload : { ...payload, output: planned.prompt },
					options: captureIds.length && targets ? { ...options, partialExecutionTargets: [...targets, ...captureIds] } : options,
					plan: planned.speakers,
				};
			} catch (e) {
				warn("[NexusTools] Speaker Continue capture planning failed; queueing normally", e);
				return { payload, options, plan: null };
			}
		},

		// The server accepted the prompt: `candidates` are the Speakers' candidate baselines of this submission (speakerId -> object); `owner`
		// the tab it was queued from (prepare's).
		noteSubmission(promptId, plan, candidates, owner = null) {
			if (!promptId || !plan) return;
			const speakers = new Map();
			for (const info of plan) {
				const candidate = candidates && candidates.get(String(info.speakerId));
				if (!candidate) continue;
				candidate.outputCheckpoint = info.captureId ? { status: "pending", promptId, slotKey: info.slotKey, limitMinutes: info.limitMinutes } : { status: "unavailable", reason: info.reason || "not_captured", promptId };
				speakers.set(String(info.speakerId), { info, candidate });
			}
			if (!speakers.size) return;
			if (owner && watchOwner) watchOwner(owner, () => manager.release(owner));
			const seen = early.get(promptId);
			early.delete(promptId);
			pending.set(promptId, { owner, speakers, reports: (seen && seen.reports) || new Map(), ended: seen ? seen.ended : null, done: false });
			keepNewest(pending, 64);
			maybeFinalize(promptId);
		},

		onExecuted(detail) {
			const id = detail && detail.node != null ? String(detail.node) : "";
			if (!id.startsWith(CAPTURE_PREFIX) || !detail.prompt_id) return;
			const report = detail.output && detail.output[UI_KEY] && detail.output[UI_KEY][0];
			if (!report || typeof report.status !== "string") return;
			// never adopt (and so never later delete) a generation that belongs to another page's session
			if (sessionOfId(report.slot_key) !== sessionId || (report.generation_id && sessionOfId(report.generation_id) !== sessionId)) {
				warn("[NexusTools] ignoring a Speaker Continue checkpoint report from another session:", report.slot_key);
				return;
			}
			let e = pending.get(detail.prompt_id) || early.get(detail.prompt_id);
			if (!e) { e = { reports: new Map(), ended: null }; early.set(detail.prompt_id, e); keepNewest(early, 64); }
			e.reports.set(id, report);
		},
		onEnd(detail, type) {
			const pid = detail && detail.prompt_id;
			if (!pid) return;
			for (const h of Array.from(holds)) if (h.promptId === pid) { holds.delete(h); kick(h.key); }
			const e = pending.get(pid);
			if (e) { e.ended = type; maybeFinalize(pid); return; }
			let n = early.get(pid);
			if (!n) { n = { reports: new Map(), ended: null }; early.set(pid, n); keepNewest(early, 64); }
			n.ended = type;
		},
		kick: (speakerId, owner = null) => kick(keyOf(speakerId, owner)),
		// The tab `owner` closed (or, given `speakerId`, that Speaker of it was deleted): its checkpoints can never be continued, they go -- not one a
		// Continue reads (holds; the server refuses one a queued Continue names).
		// Resolves with the ids that could not be deleted (retried later).
		release(owner, speakerId = null) {
			if (!owner || !owners.has(owner)) return Promise.resolve([]);
			if (speakerId == null) closed.add(owner);
			const mine = speakerId == null ? `${owners.get(owner)}|` : keyOf(speakerId, owner);
			const jobs = [];
			for (const key of new Set([...active.keys(), ...retry.keys()])) {
				if (speakerId == null ? !key.startsWith(mine) : key !== mine) continue;
				const gone = active.get(key)?.generationId ? [active.get(key).generationId] : [];
				active.delete(key);
				if (gone.length) bump(key); // a cached capture node would hand the deleted generation out again: capture afresh next run
				const job = (chain.get(key) || Promise.resolve()).then(() => discard(key, gone)).catch((err) => (warn("[NexusTools] Speaker Continue checkpoint cleanup failed:", err), { failed: gone }));
				chain.set(key, job);
				jobs.push(job);
			}
			return Promise.all(jobs).then((done) => done.flatMap((d) => d.failed));
		},
		// The page goes (a reload, its tab closed): no other page can continue this session's checkpoints, they go (keepalive: the request outlives
		// the page). The server keeps one a queued Continue names.
		leave() {
			const ids = [...Array.from(active.values(), (a) => a.generationId), ...Array.from(retry.values()).flatMap((s) => [...s])].filter((id) => sessionOfId(id) === sessionId);
			for (let i = 0; i < ids.length; i += 64) post(DISCARD_PATH, ids.slice(i, i + 64), false, true).catch(() => {}); // the route's limit; keepalive: outlives the page
		},

		// ---- Continue ----
		// Reads every named generation once (existence AND integrity): { ok, problems: { id: reason } }. Never throws.
		async verify(ids) {
			try {
				const r = await post(STATUS_PATH, ids, true);
				const problems = { ...(r.problems || {}) };
				for (const id of ids) if (!problems[id] && !(r.valid && r.valid[id] === true)) problems[id] = "not verified";
				for (const id of r.invalid || []) problems[id] = "invalid id";
				return { ok: Object.keys(problems).length === 0, problems };
			} catch (e) {
				return { ok: false, problems: {}, error: String((e && e.message) || e), failure: e };
			}
		},
		// A generation a Continue found missing / corrupt: forget it (no active checkpoint any more), rotate the slot so the NEXT Pause run captures
		// afresh instead of the (possibly still cached) capture node handing the same unusable generation out again.
		noteUnusable(speakerId, generationId, reason = "unusable", owner = null) {
			const id = String(speakerId);
			const key = keyOf(id, owner);
			const cur = active.get(key);
			if (cur && cur.generationId === generationId) active.delete(key);
			if (sessionOfId(generationId) === sessionId) bump(key);
			const node = findNode(id);
			const baseline = node && node._nexustoolsBaseline;
			if (baseline && baseline.outputCheckpoint && baseline.outputCheckpoint.generationId === generationId) baseline.outputCheckpoint = { status: "missing", reason, promptId: baseline.outputCheckpoint.promptId };
			changed(node);
		},
		// A Continue is about to read `generationId`: it must not be deleted under it. Returns { attach(promptId), release() }.
		holdForContinue(speakerId, generationId, owner = null) {
			const hold = { generationId, key: keyOf(speakerId, owner), promptId: null };
			holds.add(hold);
			return {
				attach: (promptId) => { hold.promptId = promptId; },
				release: () => { if (holds.delete(hold)) kick(hold.key); },
			};
		},
		// resolves when every lifecycle step scheduled so far has finished (tests / shutdown)
		async settled() { await Promise.all(Array.from(chain.values())); await Promise.all(Array.from(chain.values())); },
		snapshot() { return { epochs: new Map(epochs), active: new Map(Array.from(active, ([k, v]) => [k, { ...v }])), retry: new Map(Array.from(retry, ([k, v]) => [k, new Set(v)])), pending: pending.size, early: early.size, holds: holds.size }; },
	};
	return manager;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// THE CONTINUE ORCHESTRATOR the Speaker wires in.
//   app, api        the frontend singletons          manager       createSpeakerOutputManager(...)
//   getRegenerate   (node) -> "clean" | "ready" | "refusable"   the existing state rule (called with a fresh state)
//   getManualRegions (node) -> committed Manual regions JSON | null   MANUAL-01 (see classifyContinue)
//   getPreviewSource (node, manualRegions) -> { vocals, non_vocals, safe } | null   a Pass result's preview files (see classifyContinue)
//   planTargets(prompt, workflow, released) -> ids | null   the Pause planner with `released` Speakers treated as Pass
//   isOutput(cls)   toast(message)  the public ComfyUI toast
export function createContinue({ app, api, manager, getRegenerate, getManualRegions = () => null, getPreviewSource = () => null, planTargets, isOutput, toast }) {
	const show = (message) => {
		try { toast(message); } catch (e) { console.warn("[NexusTools]", message); }
	};
	const messageOf = (decision) => (decision.code === "limit_exceeded" ? limitExceededMessage(decision.limitMinutes) : CONTINUE_MESSAGES[decision.code] || CONTINUE_MESSAGES.no_checkpoint);

	return {
		// What the block shows for this Speaker (pure reads only). `regenerate` is the tri-state the caller already read; without it the current one is read.
		decide(node, regenerate = getRegenerate(node), manualRegions = getManualRegions(node), previewSource = getPreviewSource(node, manualRegions)) {
			return classifyContinue({ baseline: node._nexustoolsBaseline, regenerate, manualRegions, previewSource });
		},

		// The live resume chain of the result this Speaker shows -- the one its Continue verifies the frozen file sources against -- or null
		resultChain(node, tab) {
			return chainOf(resultPromptId(node), tab);
		},

		// Both preview files still exist in the temp folder (ComfyUI's own /view route, headers only). Never throws.
		async previewPresent(preview) {
			try {
				for (const filename of [preview.vocals, preview.non_vocals]) {
					const res = await api.fetchApi(`/view?${new URLSearchParams({ filename, type: "temp", subfolder: "" })}`, { method: "HEAD" });
					if (!res.ok) return false;
				}
				return true;
			} catch (e) {
				return false;
			}
		},

		// The decision + file preflight of a Continue click, BEFORE anything is queued.
		//   regenerate                      the state tri-state read BEFORE the click marked the Speaker busy: a busy Speaker always reports "clean"
		//                                   (nothing to regenerate while an action is in flight), which would hide a stale checkpoint
		//   { kind: "refuse", code }        a toast was shown; the caller must not queue anything
		//   { kind: "continue", submit }    submit() builds the replay prompt from the CURRENT graph and queues it
		//   manualRegions, previewSource    read at the same moment, for the same reason
		async prepare(node, { regenerate, manualRegions, previewSource } = {}) {
			const decision = this.decide(node, regenerate, manualRegions, previewSource);
			if (decision.kind === "refuse") { show(messageOf(decision)); return decision; }
			const speakerId = String(node.id);
			if (decision.preview && !(await this.previewPresent(decision.preview))) {
				show(CONTINUE_MESSAGES.preview_missing);
				return { kind: "refuse", code: "preview_missing" };
			}
			const tab = app.extensionManager?.workflow?.activeWorkflow ?? null; // the workflow clicked in, read before anything is awaited
			const decideNow = (n) => this.decide(n);
			const runId = resultPromptId(node);
			const check = decision.preview ? { ok: true } : await manager.verify([decision.generationId]); // existence AND integrity, before any execution
			if (!check.ok) {
				const code = check.error ? "verify_failed" : "checkpoint_missing";
				if (!check.error) manager.noteUnusable(speakerId, decision.generationId, "file_unusable", tab);
				show(CONTINUE_MESSAGES[code]);
				return { kind: "refuse", code, problems: check.problems };
			}
			return {
				kind: "continue",
				generationId: decision.generationId,
				async submit() {
					// a checkpoint file must not be deleted while this Continue reads it (the preview files are ComfyUI's temp previews: nothing deletes them)
					const hold = decision.preview ? { attach() {}, release() {} } : manager.holdForContinue(speakerId, decision.generationId, tab);
					try {
						const { output, workflow } = await app.graphToPrompt();
						const graph = node.graph;
						const chain = decision.preview ? null : chainOf(runId, tab);
						const built = await buildResumed({
							chain,
							fetchApi: (...a) => api.fetchApi(...a),
							prompt: output,
							speakerId,
							generationId: decision.generationId,
							isOutput,
							outputTypeOf: (id, slot) => outputTypeIn(graph, id, slot),
							planTargets: (p, passed = []) => planTargets(p, workflow, new Set([speakerId, ...passed])),
							manualRegions: decision.manualRegions,
							preview: decision.preview || null,
						});
						if (!built.ok) {
							// nothing was queued and nothing must be: never a Full Workflow fallback
							if (built.violations) console.warn("[NexusTools] Continue refused: the replay would still need outside DATA that has no checkpoint:", built.violations);
							show(uncheckedText(built, graph) ?? CONTINUE_MESSAGES[built.code] ?? CONTINUE_MESSAGES.prompt_mismatch);
							hold.release();
							return { queued: false, code: built.code, violations: built.violations };
						}
						// this Speaker stands for its replay in the chain as long as it still shows the result continued now
						noteContinue(built.prompt, {
							chain,
							gateId: speakerId,
							entry: built.prompt[built.replayId],
							basePrompt: output,
							check: () => {
								const n = app.graph?.getNodeById(speakerId);
								const d = n && n.type === node.type ? decideNow(n) : null;
								return !!d && d.kind === "ready" && d.generationId === decision.generationId && d.manualRegions === decision.manualRegions;
							},
						});
						try {
							const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
							if (answer && answer.prompt_id) hold.attach(answer.prompt_id);
							else hold.release();
							return { queued: !!(answer && answer.prompt_id), promptId: answer && answer.prompt_id, built };
						} catch (e) {
							hold.release();
							show(queueFailure(e, "Continue"));
							throw e;
						}
					} catch (e) {
						hold.release();
						throw e;
					}
				},
			};
		},
	};
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Production wiring: one manager per page, fed by the frontend's own execution events.
//   stillShows  (speakerId, generationId) -> bool: the Speaker still shows the result of that checkpoint (its Continue's check)
export function installSpeakerOutputCheckpoints({ app, api, speakerClass, getLimitMinutes, isBaseline, onStateChanged = null, stillShows = null, watchOwner = null }) {
	// A Speaker in PASS that a gate held by its Run reads (planSpeakerCaptures `pass`): its verified checkpoint of that Run stands for it in the
	// Run's resume chain, as its own Continue would -- the held gate's Continue (a Voice Changer's Update output, a Mixer's...) replays it, never
	// the Speaker again nor the cache, while the Speaker still shows that very result and its file is still there.
	const joinRunChain = (promptId, speakerId, generationId) => {
		const chain = runChain(promptId);
		if (!chain || !stillShows) return;
		const verify = async () => {
			const r = await manager.verify([generationId]);
			if (r.error) throw r.failure; // (could not tell: never "gone")
			return r.ok;
		};
		adoptContinue(promptId, { chain, gateId: speakerId, entry: { class_type: REPLAY_CLASS, inputs: { generation_id: generationId } }, check: () => stillShows(speakerId, generationId), verify });
	};
	const manager = createSpeakerOutputManager({
		api,
		speakerClass,
		isBaseline,
		getLimitMinutes,
		onStateChanged,
		onPassCheckpoint: joinRunChain,
		watchOwner,
		findNode: (id) => {
			const n = app.graph && app.graph.getNodeById(id);
			return n && n.type === speakerClass ? n : null;
		},
	});
	addEventListener("pagehide", (e) => e.persisted || manager.leave());
	api.addEventListener("executed", (e) => { try { manager.onExecuted(e.detail); } catch (err) { /* lifecycle bookkeeping must never disturb a run */ } });
	for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
		api.addEventListener(type, (e) => { try { manager.onEnd(e.detail, type); } catch (err) { /* same */ } });
	}
	return manager;
}
