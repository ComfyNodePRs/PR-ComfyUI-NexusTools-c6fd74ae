// NexusTools AUDIO CHECKPOINT capture + transactional lifecycle (Phase 6D-E1).
//
// On a normal Speaker run whose Speaker sits inside a group, the EXECUTION PROMPT (an isolated copy, never the graph, the workflow
// or the prompt object graphToPrompt returned) gets one virtual "NexusTools Internal Audio Checkpoint" node in CAPTURE mode per
// unique AUDIO origin (node id + output slot) that feeds the group from outside:
//
//     outside AUDIO source -> virtual checkpoint (capture) -> inside node(s)
//
// The backend node stores the exact boundary audio as a NEW immutable generation file in ComfyUI's temp folder and reports the
// generation back through its UI output (which ComfyUI re-sends on every successful run, even when the node is served from cache).
// This module keeps the lifecycle TRANSACTIONAL, per Speaker:
//
//     candidate B is written by a run; the previous active checkpoint A stays active and untouched until the Speaker SUCCEEDS;
//     success   -> the Speaker's baseline references B, then (and only then) the superseded A is deleted;
//     failure / interrupt -> A stays, the candidate B is deleted (and that slot's cache key is rotated, see `epoch`);
//     rejected submission -> nothing ran, nothing to clean.
//
// Cache transparency: the prompt carries a STABLE slot key ("nx-<session>-<speaker>-<origin>-<slot>-e<epoch>"), so the checkpoint node, the
// Speaker and everything downstream keep their normal ComfyUI cache keys WITHIN one page; the unique generation id is minted by the node
// when it really executes. `epoch` only changes when a slot's cached capture became unusable (its file was deleted or is missing), which
// forces one fresh capture. `session` (Phase 6D-E2.1) is a runtime-only random namespace of the page: two tabs never share a slot, a
// cache entry or a file, so one tab's promotion / deletion can never touch the other tab's active generation (a reload = a new
// session = one fresh capture; the previous page's file is orphaned until the server restarts and clears its temp folder).
//
// The replay side (markReplay / noteReplay / finalizeReplay) serves the scoped Regenerate. Everything is runtime-only: no path or id is ever put into a
// workflow. Pure planning functions are exported for tests; the manager takes its dependencies (api, graph, node lookup) as arguments.

import { discoverRegenerateScope, DATA_LINK_TYPES } from "./nexustools_regenerate_scope.js";
import { graphToScopeData } from "./nexustools_regenerate_queue.js";
import { ancestrySignature, isPromptLink as isLink, keepNewest } from "./nexustools_pause_primitives.js";

export { ancestrySignature };

export const CHECKPOINT_CLASS = "NexusTools_InternalAudioCheckpoint";
export const UI_KEY = "nexustools_audio_checkpoint";
export const VIRTUAL_PREFIX = "nexustools_audio_ckpt_"; // no ":" (a colon means a subgraph path); real ids are integers or "a:b"
export const STATUS_PATH = "/nexustools/audio_checkpoints/status";
export const DISCARD_PATH = "/nexustools/audio_checkpoints/discard";

const clone = (v) => JSON.parse(JSON.stringify(v));
const digits = (v) => /^[0-9]{1,9}$/.test(String(v));
const cmpNum = (a, b) => Number(a) - Number(b) || (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0);

// "audio" = exactly AUDIO; "configuration" = no DATA type at all; anything else that carries data (IMAGE / VIDEO / LATENT / MASK, or a
// multi-type socket mixing them with AUDIO) is "unsupported": this phase does not checkpoint it and must not pretend to.
export function boundaryKind(type) {
	const data = String(type == null ? "" : type).split(",").map((p) => p.trim()).filter((p) => DATA_LINK_TYPES.includes(p));
	if (!data.length) return "configuration";
	return data.length === 1 && data[0] === "AUDIO" ? "audio" : "unsupported";
}

// Phase 6D-E2.1: every page load owns ONE runtime-only session namespace (16 random hex digits). It is part of every slot key, so two tabs
// with the very same workflow and upstream state can never resolve to the same capture node, cache entry, generation id or file.
// It lives only in the manager's memory: never in a workflow, a node property, a widget, storage or a user / account identifier.
export const SESSION_ID_RE = /^[0-9a-f]{16}$/;
export function newSessionId(cryptoLike = globalThis.crypto) {
	const bytes = new Uint8Array(8);
	if (cryptoLike && typeof cryptoLike.getRandomValues === "function") cryptoLike.getRandomValues(bytes);
	else {
		// no Web Crypto (an unusual embedding): time + Math.random still make two pages distinct
		let seed = (Date.now() ^ Math.floor((typeof performance !== "undefined" ? performance.now() : 0) * 1000)) >>> 0;
		for (let i = 0; i < bytes.length; i++) {
			seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
			bytes[i] = (Math.floor(Math.random() * 256) ^ (seed >>> 24)) & 255;
		}
	}
	return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const slotBaseOf = (speakerId, originId, slot) => `${speakerId}-${originId}-${slot}`;
export const slotKeyOf = (sessionId, speakerId, originId, slot, epoch = 0) => `nx-${sessionId}-${slotBaseOf(speakerId, originId, slot)}-e${epoch}`;
export const virtualNodeIdOf = (speakerId, originId, slot) => `${VIRTUAL_PREFIX}${speakerId}_${originId}_${slot}`;
// The session a generation id (or slot key) belongs to, or null when it does not have the expected shape.
export const sessionOfId = (id) => {
	const m = /^nx-([0-9a-f]{16})-[0-9]+-[0-9]+-[0-9]+-e[0-9]+(?:-g[0-9a-f]{16})?$/.exec(String(id));
	return m ? m[1] : null;
};

// ---------------------------------------------------------------------------------------------------------------------------------
// PLAN: which Speakers of this prompt get a capture, and the transformed copy of the prompt. Pure.
//   prompt      the API prompt (never mutated)          graphData   graphToScopeData(graph)
//   epochOf     (slotBase) -> epoch number              speakerClass  class_type of a Speaker
//   sessionId   this page's runtime namespace (SESSION_ID_RE): part of every slot key
// -> { prompt: <same object when nothing was inserted, else a new copy>, speakers: [{ speakerId, status, reason, slots, unsupported }] }
//   status: "capture" | "none" (no group / no data boundary / scope not usable) | "unsupported_boundary" | "skipped"
export function planAudioCapture({ prompt, graphData, epochOf = () => 0, speakerClass, sessionId, excludeSpeakerIds = [] }) {
	if (!SESSION_ID_RE.test(String(sessionId))) throw new Error("planAudioCapture needs this page's session id");
	const excluded = new Set(excludeSpeakerIds.map(String));
	const speakerIds = Object.keys(prompt || {}).filter((id) => prompt[id] && prompt[id].class_type === speakerClass && !excluded.has(id)).sort(cmpNum);
	let out = null;
	const rewired = new Map(); // "consumer\0input" -> virtual id: one input can only read from one checkpoint
	const speakers = [];
	for (const speakerId of speakerIds) {
		const info = { speakerId, status: "none", reason: null, slots: [], unsupported: [] };
		speakers.push(info);
		const node = (graphData.nodes || []).find((n) => String(n.id) === speakerId);
		if (!node || !digits(speakerId)) { info.reason = "not_in_root_graph"; continue; }
		const scope = discoverRegenerateScope({ ...graphData, speakerId: node.id });
		if (!scope.usable) { info.reason = scope.reason.code; continue; }
		const dataEdges = scope.boundaryEdges.filter((e) => e.kind === "data");
		if (!dataEdges.length) { info.reason = "no_data_boundary"; continue; }
		const unsupported = dataEdges.filter((e) => boundaryKind(e.type) !== "audio");
		if (unsupported.length) {
			info.status = "unsupported_boundary";
			info.reason = "unsupported_data_boundary";
			info.unsupported = unsupported.map((e) => ({ originId: String(e.originId), originSlot: e.originSlot, type: e.type }));
			continue;
		}
		const linked = dataEdges.every((e) => {
			const v = prompt[String(e.targetId)] && prompt[String(e.targetId)].inputs && prompt[String(e.targetId)].inputs[e.targetInput];
			return isLink(v) && String(v[0]) === String(e.originId) && Number(v[1]) === Number(e.originSlot) && digits(e.originId);
		});
		if (!linked) { info.reason = "prompt_mismatch"; continue; }
		const origins = new Map();
		for (const e of dataEdges) {
			const key = `${e.originId}\u0000${e.originSlot}`;
			if (!origins.has(key)) origins.set(key, { originId: String(e.originId), slot: Number(e.originSlot), consumers: [] });
			origins.get(key).consumers.push({ id: String(e.targetId), input: e.targetInput });
		}
		const list = Array.from(origins.values()).sort((a, b) => cmpNum(a.originId, b.originId) || a.slot - b.slot);
		if (list.some((o) => o.consumers.some((c) => rewired.has(`${c.id}\u0000${c.input}`)))) { info.status = "skipped"; info.reason = "shared_boundary_consumer"; continue; }
		out = out || clone(prompt);
		for (const o of list) {
			const virtualId = virtualNodeIdOf(speakerId, o.originId, o.slot);
			const slotBase = slotBaseOf(speakerId, o.originId, o.slot);
			const slotKey = slotKeyOf(sessionId, speakerId, o.originId, o.slot, epochOf(slotBase));
			out[virtualId] = { class_type: CHECKPOINT_CLASS, inputs: { mode: "capture", slot_key: slotKey, audio: [o.originId, o.slot] } };
			for (const c of o.consumers) { out[c.id].inputs[c.input] = [virtualId, 0]; rewired.set(`${c.id}\u0000${c.input}`, virtualId); }
			info.slots.push({ virtualId, slotBase, slotKey, origin: { id: o.originId, slot: o.slot }, consumers: o.consumers, originSignature: ancestrySignature(prompt, o.originId) });
		}
		info.status = "capture";
	}
	return { prompt: out || prompt, speakers };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// LIFECYCLE MANAGER (runtime-only state; every dependency is injected)
//   api          { fetchApi(path, init) -> Response-like }
//   getGraph     () -> the root graph (or null)           findNode  (speakerId) -> the live Speaker node (or null)
//   isBaseline   (speakerId, candidate) -> is that candidate the Speaker's current baseline (the Speaker may be in a workflow tab that is not on screen)
//   watchOwner   (owner, release): call release() once the workflow tab `owner` is closed
export function createAudioCheckpointManager({ api, getGraph, findNode, isBaseline = (speakerId, candidate) => findNode(speakerId)?._nexustoolsBaseline === candidate, speakerClass, sessionId = newSessionId(), onStateChanged = null, watchOwner = null, warn = (...a) => console.warn(...a) }) {
	if (!SESSION_ID_RE.test(String(sessionId))) throw new Error("invalid audio checkpoint session id");
	// OWNERSHIP (V240, the Speaker Continue manager's rule): a checkpoint belongs to one Speaker of one workflow TAB
	// (the ComfyWorkflow object a run is queued from; none: the page's own key). Two tabs holding a Speaker with the same id each have their own
	// slots (an epoch no other tab of that slot takes: another capture input, cache entry and file), active checkpoints, retries and lifecycle.
	const owners = new WeakMap(); // tab -> its number
	const closed = new WeakSet(); // tabs closed: a run of theirs still ending keeps nothing
	let ownerSeq = 0;
	const keyOf = (id, owner = null) => {
		if (!owner || typeof owner !== "object") return String(id);
		if (!owners.has(owner)) owners.set(owner, ++ownerSeq);
		return `${owners.get(owner)}|${id}`;
	};
	const speakerOf = (key) => key.slice(key.indexOf("|") + 1);
	const epochs = new Map(); // keyOf(slotBase, owner) -> epoch (this page only)
	const nextEpoch = new Map(); // slotBase -> the next epoch no tab has taken
	const active = new Map(); // key -> { ids: Set, slots: Map(slotKey -> { id, originSignature }) }: the checkpoints of that tab's Speaker's active baseline
	const retry = new Map(); // key -> Set(ids whose deletion failed): retried with the next lifecycle step of that tab's Speaker
	const pending = new Map(); // promptId -> { owner, speakers: Map(speakerId -> { info, candidate }), reports: Map(virtualId -> report), ended, done }
	const early = new Map(); // promptId -> { reports, ended }: events that arrived before the submission was registered
	const chain = new Map(); // key -> Promise: lifecycle steps of one tab's Speaker never interleave
	const replayMarks = new WeakMap(); // submitted prompt object -> replay info (Phase 6D-E2): set by the scoped Regenerate, read by the queue wrapper
	const replays = new Map(); // promptId -> { info, candidate, ended }: replay submissions in flight

	// A Speaker's baseline / checkpoint state just changed: the block that offers Regenerate must show it (the host decides how: a Classic
	// canvas repaint, a Vue block redraw ...). Never throws.
	const changed = (node) => {
		try {
			if (onStateChanged) onStateChanged(node);
			else if (node && node.graph && node.graph.setDirtyCanvas) node.graph.setDirtyCanvas(true, true);
		} catch (e) { /* cosmetic */ }
	};
	const epochOf = (slotBase, owner = null) => {
		const k = keyOf(slotBase, owner);
		if (!epochs.has(k)) {
			const e = nextEpoch.get(slotBase) ?? 0;
			epochs.set(k, e);
			nextEpoch.set(slotBase, e + 1);
		}
		return epochs.get(k);
	};
	const bump = (slotBase, owner = null) => {
		const e = Math.max(nextEpoch.get(slotBase) ?? 0, epochOf(slotBase, owner) + 1);
		epochs.set(keyOf(slotBase, owner), e);
		nextEpoch.set(slotBase, e + 1);
	};

	async function post(path, ids, verify = false, keepalive = false) {
		const res = await api.fetchApi(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(verify ? { ids, verify: true } : { ids }), keepalive });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return res.json();
	}
	// Deletes, never throws: what could not be deleted is remembered and retried at that Speaker's next lifecycle step.
	const inFlightReplayIds = () => new Set(Array.from(replays.values()).flatMap((r) => r.info.boundaries.map((b) => b.generationId)));
	async function discard(key, ids) {
		const guarded = inFlightReplayIds();
		// only this page's own generations are ever deleted (an id of another session is not ours, whatever asked for it), never an active one (any tab's)
		const keep = new Set(Array.from(active.values()).flatMap((a) => [...a.ids]));
		const all = Array.from(new Set([...ids, ...(retry.get(key) || [])])).filter((id) => sessionOfId(id) === sessionId && !keep.has(id));
		const blocked = all.filter((id) => guarded.has(id)); // a scoped replay is about to load these: try again at this Speaker's next step
		const wanted = all.filter((id) => !guarded.has(id));
		if (!wanted.length) {
			retry.set(key, new Set(blocked));
			return { deleted: [], failed: [] };
		}
		try {
			const r = await post(DISCARD_PATH, wanted);
			const failed = Object.keys(r.failed || {});
			if (failed.length) warn("[NexusTools] could not delete audio checkpoint file(s); will retry with this Speaker's next run:", r.failed);
			retry.set(key, new Set([...failed, ...blocked]));
			return { deleted: r.deleted || [], failed };
		} catch (e) {
			warn("[NexusTools] audio checkpoint cleanup request failed; will retry with this Speaker's next run:", e);
			retry.set(key, new Set([...wanted, ...blocked]));
			return { deleted: [], failed: wanted };
		}
	}
	const reportedBy = (key, exceptPromptId) => {
		const ids = new Set();
		const speakerId = speakerOf(key);
		for (const [pid, e] of pending) {
			if (pid === exceptPromptId || !e.speakers.has(speakerId) || keyOf(speakerId, e.owner) !== key) continue;
			for (const s of e.speakers.get(speakerId).info.slots) if (e.reports.has(s.virtualId)) ids.add(e.reports.get(s.virtualId).generation_id);
		}
		return ids;
	};

	async function finalizeSpeaker(promptId, speakerId, { info, candidate }, reports, owner) {
		const key = keyOf(speakerId, owner);
		const node = findNode(speakerId);
		const promoted = !!candidate && !(owner && closed.has(owner)) && isBaseline(speakerId, candidate);
		const prev = active.get(key) || { ids: new Set(), slots: new Map() };
		const others = reportedBy(key, promptId);
		const mine = info.slots.map((s) => (reports.has(s.virtualId) ? reports.get(s.virtualId).generation_id : null));

		if (!promoted) {
			// failed / interrupted / superseded run: its NEW files are deleted, the active ones (and other runs' files) stay
			const doomed = mine.filter((id) => id && !prev.ids.has(id) && !others.has(id));
			if (doomed.length || (retry.get(key) || {}).size) await discard(key, doomed);
			// a deleted candidate can still be the cached result of its capture node: rotate that slot so the next run captures again
			info.slots.forEach((s, i) => { if (mine[i] && doomed.includes(mine[i])) bump(s.slotBase, owner); });
			return;
		}

		const boundaries = info.slots.map((s, i) => {
			let generationId = mine[i];
			let source = generationId ? "reported" : null;
			if (!generationId) { // capture cached AND shielded by a cached Speaker with no report: reuse the active one when its state is unchanged
				const p = prev.slots.get(s.slotKey);
				if (p && p.originSignature === s.originSignature) { generationId = p.id; source = "reused"; }
			}
			return { slotKey: s.slotKey, slotBase: s.slotBase, virtualId: s.virtualId, origin: s.origin, consumers: s.consumers, originSignature: s.originSignature, generationId, source, present: false };
		});
		const ids = boundaries.map((b) => b.generationId).filter(Boolean);
		let verified = true;
		if (ids.length) {
			try {
				const r = await post(STATUS_PATH, ids);
				boundaries.forEach((b) => { b.present = !!b.generationId && r.present && r.present[b.generationId] === true; });
			} catch (e) {
				verified = false;
				warn("[NexusTools] could not verify audio checkpoint files:", e);
			}
		}
		const complete = info.status === "capture" && boundaries.length > 0 && boundaries.every((b) => b.present);
		const status = info.status !== "capture" ? info.status : verified ? (complete ? "complete" : "incomplete") : "unverified";
		candidate.checkpoints = { status, reason: info.status !== "capture" ? info.reason : complete ? null : verified ? "missing_generation" : "verify_failed", promptId, boundaries, unsupported: info.unsupported };
		if (verified) boundaries.forEach((b) => { if (!b.present) bump(b.slotBase, owner); }); // that slot's capture is not usable: capture again next time
		const kept = boundaries.filter((b) => b.present);
		active.set(key, { ids: new Set(kept.map((b) => b.generationId)), slots: new Map(kept.map((b) => [b.slotKey, { id: b.generationId, originSignature: b.originSignature }])) });
		if (verified) { // superseded generations go only AFTER the new baseline references its own
			const keep = new Set(kept.map((b) => b.generationId));
			await discard(key, Array.from(prev.ids).filter((id) => !keep.has(id)));
		}
		changed(node);
	}

	// A scoped REPLAY run never captures: when its Speaker succeeds the new baseline simply references the generations it replayed.
	async function finalizeReplay(promptId, { info, candidate }) {
		const key = keyOf(info.speakerId, info.owner);
		const node = findNode(info.speakerId);
		const promoted = !!candidate && !(info.owner && closed.has(info.owner)) && isBaseline(info.speakerId, candidate);
		replays.delete(promptId);
		if (!promoted) {
			// failed / interrupted / superseded: the previous baseline and its checkpoints stay exactly as they were
			if ((retry.get(key) || new Set()).size) await discard(key, []);
			return;
		}
		const ids = info.boundaries.map((b) => b.generationId);
		if (!ids.length) { // a group holding its own audio source: still nothing to capture
			candidate.checkpoints = { status: "none", reason: "no_data_boundary", promptId, boundaries: [], unsupported: [] };
			changed(node);
			return;
		}
		let complete = true;
		try {
			const r = await post(STATUS_PATH, ids);
			complete = ids.every((id) => r.present && r.present[id] === true);
		} catch (e) {
			complete = false;
			warn("[NexusTools] could not verify audio checkpoint files after a replay:", e);
		}
		candidate.checkpoints = {
			status: complete ? "complete" : "incomplete",
			reason: complete ? null : "generation_missing_after_replay",
			promptId,
			boundaries: info.boundaries.map((b) => ({ ...b, source: "replayed", present: complete })),
			unsupported: [],
		};
		// the frozen upstream was NOT used by this run: it keeps its checkpoint-time state, so whole-upstream comparisons stay honest
		const before = new Map(((info.previousState && info.previousState.up) || []).map((e) => [String(e.id), e]));
		const frozen = new Set((info.frozenNodeIds || []).map(String));
		if (candidate.state && Array.isArray(candidate.state.up) && before.size) {
			candidate.state = { ...candidate.state, up: candidate.state.up.map((e) => (frozen.has(String(e.id)) && before.has(String(e.id)) ? before.get(String(e.id)) : e)) };
		}
		if ((retry.get(key) || new Set()).size) await discard(key, []);
		changed(node);
	}

	function maybeFinalizeReplay(promptId) {
		const r = replays.get(promptId);
		if (!r || !r.ended || r.done) return;
		r.done = true;
		const key = keyOf(r.info.speakerId, r.info.owner);
		chain.set(key, (chain.get(key) || Promise.resolve()).then(() => finalizeReplay(promptId, r)).catch((err) => warn("[NexusTools] audio checkpoint replay finalize failed:", err)));
	}

	function maybeFinalize(promptId) {
		const e = pending.get(promptId);
		if (!e || !e.ended || e.done) return;
		e.done = true;
		const jobs = [];
		for (const [speakerId, s] of e.speakers) {
			const key = keyOf(speakerId, e.owner);
			const run = (chain.get(key) || Promise.resolve()).then(() => finalizeSpeaker(promptId, speakerId, s, e.reports, e.owner)).catch((err) => warn("[NexusTools] audio checkpoint finalize failed:", err));
			chain.set(key, run);
			jobs.push(run);
		}
		Promise.all(jobs).then(() => { pending.delete(promptId); });
	}

	const manager = {
		epochOf,
		sessionId, // runtime-only page namespace (never stored anywhere)
		ownsId: (id) => sessionOfId(id) === sessionId,
		activeOf: (speakerId, owner = null) => (active.get(keyOf(speakerId, owner)) ? { ids: new Set(active.get(keyOf(speakerId, owner)).ids) } : null),
		// The submission the Speaker queue wrapper is about to make -> { payload, plan }; `owner` the tab it is queued from. FAIL OPEN: any problem => the original payload.
		prepare(payload, owner = null) {
			try {
				const graph = getGraph();
				if (!payload || !payload.output || !graph) return { payload, plan: null };
				const replay = replayMarks.get(payload.output); // a scoped replay: that Speaker's boundary is already replay nodes
				const planned = planAudioCapture({ prompt: payload.output, graphData: graphToScopeData(graph), epochOf: (slotBase) => epochOf(slotBase, owner), speakerClass, sessionId, excludeSpeakerIds: replay ? [replay.speakerId] : [] });
				if (!planned.speakers.length) return { payload, plan: null };
				return { payload: planned.prompt === payload.output ? payload : { ...payload, output: planned.prompt }, plan: planned.speakers };
			} catch (e) {
				warn("[NexusTools] audio checkpoint planning failed; queueing normally", e);
				return { payload, plan: null };
			}
		},
		// The server accepted the prompt: `candidates` are the Speakers' candidate baselines of this submission (speakerId -> object); `owner`
		// the tab it was queued from (prepare's).
		noteSubmission(promptId, plan, candidates, owner = null) {
			if (!promptId || !plan) return;
			const speakers = new Map();
			for (const info of plan) {
				const candidate = candidates && candidates.get(info.speakerId);
				if (!candidate) continue;
				candidate.checkpoints = { status: info.status === "capture" ? "pending" : info.status, reason: info.reason, promptId, boundaries: [], unsupported: info.unsupported };
				speakers.set(info.speakerId, { info, candidate });
			}
			if (!speakers.size) return;
			if (owner && watchOwner) watchOwner(owner, () => manager.release(owner));
			const seen = early.get(promptId);
			early.delete(promptId);
			pending.set(promptId, { owner, speakers, reports: (seen && seen.reports) || new Map(), ended: seen ? seen.ended : null, done: false });
			keepNewest(pending, 64);
			maybeFinalize(promptId);
		},
		// ---- Phase 6D-E2: scoped replay ----
		// info = { speakerId, owner (the tab clicked in), boundaries: [{ slotKey, origin, consumers, generationId, ... }], frozenNodeIds, currentPrompt, previousState }
		markReplay(output, info) {
			replayMarks.set(output, info);
		},
		// The server accepted a replay submission (originalOutput is the object that was marked): its candidate baseline references the
		// CURRENT normal prompt, and its checkpoints are decided when the run ends.
		noteReplay(promptId, originalOutput, candidates) {
			const info = originalOutput && replayMarks.get(originalOutput);
			if (!promptId || !info) return;
			const candidate = candidates && candidates.get(String(info.speakerId));
			if (!candidate) return;
			candidate.prompt = info.currentPrompt;
			candidate.checkpoints = { status: "pending", reason: null, promptId, boundaries: [], unsupported: [] };
			const seen = early.get(promptId);
			early.delete(promptId);
			replays.set(promptId, { info, candidate, ended: seen ? seen.ended : null, done: false });
			keepNewest(replays, 64);
			maybeFinalizeReplay(promptId);
		},
		// A replay preflight found these generations missing or corrupt: rotate their slots so the NEXT normal run captures fresh instead of the
		// (possibly still cached) capture node handing the same unusable generation out again.
		noteUnusable(ids) {
			for (const id of ids || []) {
				const m = /^nx-([0-9a-f]{16})-([0-9]+-[0-9]+-[0-9]+)-e([0-9]+)-g[0-9a-f]{16}$/.exec(String(id));
				if (!m || m[1] !== sessionId) continue; // only THIS page's slots: another page's generation is none of our business
				// the tab that took that slot's epoch (an epoch is never shared by two tabs)
				for (const [k, e] of Array.from(epochs)) {
					if (e !== Number(m[3]) || (k !== m[2] && !k.endsWith(`|${m[2]}`))) continue;
					const next = Math.max(nextEpoch.get(m[2]) ?? 0, e + 1);
					epochs.set(k, next);
					nextEpoch.set(m[2], next + 1);
				}
			}
		},
		// Reads every named generation once (existence AND integrity): { ok, problems: { id: reason } }. Never throws.
		async verify(ids) {
			try {
				const r = await post(STATUS_PATH, ids, true);
				const problems = { ...(r.problems || {}) };
				for (const id of ids) if (!problems[id] && !(r.valid && r.valid[id] === true)) problems[id] = "not verified";
				for (const id of r.invalid || []) problems[id] = "invalid id";
				return { ok: Object.keys(problems).length === 0, problems };
			} catch (e) {
				return { ok: false, problems: {}, error: String((e && e.message) || e) };
			}
		},
		onExecuted(detail) {
			const id = detail && detail.node != null ? String(detail.node) : "";
			if (!id.startsWith(VIRTUAL_PREFIX) || !detail.prompt_id) return;
			const report = detail.output && detail.output[UI_KEY] && detail.output[UI_KEY][0];
			if (!report || typeof report.generation_id !== "string") return;
			// never adopt (and so never later delete) a generation that belongs to another page's session
			if (sessionOfId(report.generation_id) !== sessionId) { warn("[NexusTools] ignoring an audio checkpoint report from another session:", report.generation_id); return; }
			let e = pending.get(detail.prompt_id) || early.get(detail.prompt_id);
			if (!e) { e = { reports: new Map(), ended: null }; early.set(detail.prompt_id, e); keepNewest(early, 64); }
			e.reports.set(id, report);
		},
		onEnd(detail, type) {
			const pid = detail && detail.prompt_id;
			if (!pid) return;
			const rp = replays.get(pid);
			if (rp) { rp.ended = type; maybeFinalizeReplay(pid); return; }
			const e = pending.get(pid);
			if (e) { e.ended = type; maybeFinalize(pid); return; }
			let n = early.get(pid);
			if (!n) { n = { reports: new Map(), ended: null }; early.set(pid, n); keepNewest(early, 64); }
			n.ended = type;
		},
		// The tab `owner` closed (or, given `speakerId`, that Speaker of it was deleted / its results cleared): its checkpoints can never be replayed,
		// they go -- not one a scoped replay is about to read (inFlightReplayIds; the server refuses one a queued replay names).
		// Resolves with the ids that could not be deleted (retried later).
		release(owner, speakerId = null) {
			if (!owner || !owners.has(owner)) return Promise.resolve([]);
			if (speakerId == null) closed.add(owner);
			const mine = speakerId == null ? `${owners.get(owner)}|` : keyOf(speakerId, owner);
			const jobs = [];
			for (const key of new Set([...active.keys(), ...retry.keys()])) {
				if (speakerId == null ? !key.startsWith(mine) : key !== mine) continue;
				const gone = active.get(key) ? [...active.get(key).ids] : [];
				active.delete(key);
				manager.noteUnusable(gone); // a cached capture node would hand the deleted generation out again: capture afresh next run
				const job = (chain.get(key) || Promise.resolve()).then(() => discard(key, gone)).catch((err) => (warn("[NexusTools] audio checkpoint cleanup failed:", err), { failed: gone }));
				chain.set(key, job);
				jobs.push(job);
			}
			return Promise.all(jobs).then((done) => done.flatMap((d) => d.failed));
		},
		// The page goes: no other page can replay this session's checkpoints, they go (the server keeps one a queued replay names).
		leave() {
			const ids = [...Array.from(active.values()).flatMap((a) => [...a.ids]), ...Array.from(retry.values()).flatMap((s) => [...s])].filter((id) => sessionOfId(id) === sessionId);
			for (let i = 0; i < ids.length; i += 64) post(DISCARD_PATH, ids.slice(i, i + 64), false, true).catch(() => {}); // the route's limit; keepalive: outlives the page
		},
		// resolves when every lifecycle step scheduled so far has finished (tests / shutdown)
		async settled() { await Promise.all(Array.from(chain.values())); await Promise.all(Array.from(chain.values())); },
		snapshot() { return { replays: replays.size, epochs: new Map(epochs), active: new Map(Array.from(active, ([k, v]) => [k, { ids: new Set(v.ids), slots: new Map(v.slots) }])), retry: new Map(Array.from(retry, ([k, v]) => [k, new Set(v)])), pending: pending.size, early: early.size }; },
	};
	return manager;
}

// Production wiring: one manager per page, fed by the frontend's own execution events.
export function installAudioCheckpoints({ app, api, speakerClass, isBaseline, onStateChanged = null, watchOwner = null }) {
	const manager = createAudioCheckpointManager({
		api,
		speakerClass,
		isBaseline,
		onStateChanged,
		watchOwner,
		getGraph: () => app.graph || null,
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
