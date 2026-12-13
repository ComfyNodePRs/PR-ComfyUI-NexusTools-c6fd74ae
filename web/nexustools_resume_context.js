// NexusTools RESUME CONTEXT: what the Continues that follow ONE Pause Run share (runtime only, this page only).
//
// A Continue is built from the graph of now with its own gate replaced by its replay. Gates continued BEFORE it in the same chain (the
// Speaker, a first Voice Changer ...) are then plain graph nodes again: they would be held again or recomputed. A chain remembers them:
//
//   chain       { id (the Pause Run's prompt id), workflow (the tab's workflow object it was queued from), basePrompt (that Run's prompt),
//                 sources: Map(node id -> Promise<file identity | null>), released: Map(gate id -> { entry, check }), stale }
//   identity    a chain belongs to ONE workflow object and ONE Pause Run; every Continue queued from it is mapped to it by prompt id. A newer
//               Pause Run of the same workflow makes the older chains stale (their Continues behave as before: nothing is composed).
//   released    each gate continued in the chain: the replay entry it was continued with (prompt-ready, its configuration links included)
//               and check() -- does that gate still stand for that replay now (its result, its settings)? Asked before each later Continue.
//   sources     SOURCE CONSISTENCY: a file loader upstream of a checkpoint (Load Video -> Speaker) may run again in a Continue (Save Video
//               needs its VIDEO) only when its file is the one the Pause Run read. The identity is ComfyUI's own for that file, mtime_ns + size
//               (Load Video's / Load Audio's fingerprint_inputs, the ETag of /view), read when the Run is accepted and again before the Continue.
//   provisional a Pass Regenerate runs the downstream again as a Run does and starts its own chain, but only its SUCCESS makes the older chains
//               stale (endChain): a failed or interrupted one leaves the last valid Run's chain as it was and its own goes stale.

import { isPromptLink, keepNewest } from "./nexustools_pause_primitives.js";

const chains = new Map(); // chain id -> chain
const byPrompt = new Map(); // prompt id (the Pause Run, each Continue of it) -> chain
const continuing = new WeakMap(); // a Continue's built prompt -> { chain, gateId, entry, check, basePrompt } (a Pass Regenerate's: { basePrompt, rerun }), until the wrapper sees it queued
const ended = new Map(); // prompt id -> succeeded: a prompt's end that came before its chain was started (endChain)

// The loaders whose only input that matters is an input-folder file: class -> that input. Anything else upstream of a checkpoint stays refused.
const FILE_SOURCES = Object.freeze({ NexusTools_LoadVideo: "video", NexusTools_LoadAudio: "audio", LoadAudio: "audio" });

// The /view query of a source entry's file, or null when it is not a plain input-folder file (a link, an annotated or absolute name).
function fileQuery(entry) {
	const input = entry && FILE_SOURCES[entry.class_type];
	const name = input && entry.inputs && entry.inputs[input];
	if (typeof name !== "string" || !name || /\s\[(input|output|temp)\]$/.test(name) || /^[\\/]|^[a-zA-Z]:/.test(name)) return null;
	const cut = name.replace(/\\/g, "/").lastIndexOf("/");
	return new URLSearchParams({ filename: name.slice(cut + 1), subfolder: cut < 0 ? "" : name.slice(0, cut).replace(/\\/g, "/"), type: "input" });
}

// Why a check could not conclude: "timeout" (fetchApi's own limit) or "failed" (any other failure). Never a verdict on what was checked.
export const uncheckedReason = (e) => (e?.name === "TimeoutError" ? "timeout" : "failed");

// The file's identity now (the ETag ComfyUI's /view sends: mtime_ns and size; null without one), MISSING when the server says it is not
// there (404), or { unchecked: reason } when the check could not conclude. Never throws.
const MISSING = Symbol("missing");
async function fileIdentity(fetchApi, query) {
	try {
		const res = await fetchApi(`/view?${query}`, { method: "HEAD", cache: "no-store" });
		return res.ok ? res.headers.get("ETag") : res.status === 404 ? MISSING : { unchecked: "failed" };
	} catch (e) {
		return { unchecked: uncheckedReason(e) };
	}
}

// A Pause Run was accepted: it starts a chain (older chains of that workflow go stale). `prompt` is what the graph sent, before any participant.
// `provisional` (a Pass Regenerate): the older chains stay live until endChain says it succeeded.
export function startChain(promptId, workflow, prompt, fetchApi, provisional = false) {
	if (!provisional) for (const c of chains.values()) if (c.workflow === workflow) c.stale = true;
	const chain = { id: promptId, workflow, basePrompt: prompt, sources: new Map(), released: new Map(), stale: false, provisional };
	for (const [id, entry] of Object.entries(prompt || {})) {
		const query = fileQuery(entry);
		if (query) chain.sources.set(id, fileIdentity(fetchApi, query));
	}
	chains.set(promptId, chain);
	keepNewest(chains, 16);
	byPrompt.set(promptId, chain);
	keepNewest(byPrompt, 64);
	if (provisional && ended.has(promptId)) endChain(promptId, ended.get(promptId));
	return chain;
}

// The prompt `promptId` ended (`ok`: execution_success). A provisional chain becomes its workflow's chain (the older ones go stale), or goes
// stale itself; any other chain: nothing.
export function endChain(promptId, ok) {
	const chain = chains.get(promptId);
	if (!chain) {
		ended.set(promptId, ok);
		keepNewest(ended, 64);
		return;
	}
	if (!chain.provisional) return;
	chain.provisional = false;
	if (!ok) chain.stale = true;
	else if (!chain.stale) for (const c of chains.values()) if (c === chain) break; else if (c.workflow === chain.workflow) c.stale = true;
}

// The live chain a gate's held result belongs to: the one of the prompt that produced it, of that workflow, not stale. Else null.
export function chainOf(promptId, workflow) {
	const chain = promptId ? byPrompt.get(promptId) : null;
	return chain && !chain.stale && chain.workflow === workflow ? chain : null;
}

// The live chain of a workflow tab (a newer Run of it makes the older ones stale: one at most; a Regenerate still running is not it yet), or null.
export function liveChainOf(workflow) {
	let live = null;
	for (const c of chains.values()) if (c.workflow === workflow && !c.stale && !c.provisional) live = c;
	return live;
}

// The live chain a Pause Run itself started (`promptId`: that Run's), or null.
export function runChain(promptId) {
	const chain = chains.get(promptId);
	return chain && !chain.stale ? chain : null;
}

// A gate's Continue is about to be queued with `prompt` (its built replay prompt). The queue wrapper adopts it when the server accepts it.
export function noteContinue(prompt, info) {
	continuing.set(prompt, info);
}
export const continueOf = (prompt) => (prompt ? continuing.get(prompt) ?? null : null);

// The request was accepted as `promptId`: it joins its chain, and a Continue's gate counts as released there (a Generate, no gateId, releases
// nothing: the node it ran still holds its result). `verify` (optional, async -> bool): what the entry replays still exists, asked before a
// later Continue is queued (buildResumed).
export function adoptContinue(promptId, info) {
	if (!info.chain) return;
	byPrompt.set(promptId, info.chain);
	keepNewest(byPrompt, 64);
	if (info.gateId != null) info.chain.released.set(String(info.gateId), { entry: info.entry, check: info.check, verify: info.verify ?? null });
}

// The gates released in `chain` but `gateId` (only those in `among`, when given): { ok, ids, resolved: [{ id, entry }] } | { ok: false, gateId }
// (that gate changed since its Continue).
export function releasedOf(chain, gateId, among = null) {
	const resolved = [];
	for (const [id, r] of chain ? chain.released : []) {
		if (id === String(gateId) || (among && !among.has(id))) continue;
		let ok = false;
		try {
			ok = !!r.check();
		} catch (e) {
			ok = false;
		}
		if (!ok) return { ok: false, gateId: id };
		resolved.push(r.verify ? { id, entry: r.entry, verify: r.verify } : { id, entry: r.entry });
	}
	return { ok: true, ids: resolved.map((r) => r.id), resolved };
}

// Which of the frozen origins `ids` may run again in a Continue of `chain`: each must be a file source (no linked input) of the Pause Run whose
// prompt entry is unchanged and whose file identity now is the one read for that Run.
// -> { ok: true, trusted: Set } | { ok: false, code: "outside_data_dependency" (not a file source) | "source_changed" | "source_unknown", id,
//    missing (source_unknown: the file is not there now), reason (source_unknown: the check now could not conclude, uncheckedReason) }
// Only a verified difference is "source_changed"; whatever could not be verified is never trusted.
export async function verifySources(chain, prompt, ids, fetchApi) {
	const trusted = new Set();
	for (const id of ids) {
		const now = prompt[id];
		const query = fileQuery(now);
		if (!query || !chain.sources.has(id) || Object.values(now.inputs).some(isPromptLink)) return { ok: false, code: "outside_data_dependency", id };
		const then = chain.basePrompt[id];
		if (!then || now.class_type !== then.class_type || JSON.stringify(now.inputs) !== JSON.stringify(then.inputs)) return { ok: false, code: "source_changed", id };
		const [was, is] = [await chain.sources.get(id), await fileIdentity(fetchApi, query)];
		if (is === MISSING) return { ok: false, code: "source_unknown", id, missing: true };
		if (is?.unchecked) return { ok: false, code: "source_unknown", id, reason: is.unchecked };
		if (typeof was !== "string" || typeof is !== "string") return { ok: false, code: "source_unknown", id }; // (no identity read for the Run, or none sent now)
		if (was !== is) return { ok: false, code: "source_changed", id };
		trusted.add(id);
	}
	return { ok: true, trusted };
}

// A node as the messages name it: its title without " - NexusTools", and its id.
export function nodeLabel(graph, id) {
	const n = graph?.getNodeById?.(id);
	return `${String(n?.title || n?.type || "node").replace(/ - NexusTools$/, "")} #${id}`;
}

// What a refused Continue says when a check could not conclude (buildResumed's answer), or null for the caller's own message: a file that is
// gone is missing, a check that timed out or failed says so -- never "changed", and nothing was queued.
export function uncheckedText(result, graph) {
	const how = result?.reason === "timeout" ? "the check timed out" : "the check failed";
	if (result?.code === "verify_failed") return `Could not check the result kept by ${nodeLabel(graph, result.gateId)} (${how}). Nothing was queued: try again.`;
	if (result?.code !== "source_unknown" || result.id == null) return null;
	if (result.missing) return `${nodeLabel(graph, result.id)} is missing: its file is no longer there. Nothing was queued: run the workflow again.`;
	return result.reason ? `Could not check ${nodeLabel(graph, result.id)} against the run (${how}). Nothing was queued: try again.` : null;
}

// Clear Results: the chains of `workflow` end (their Continues compose nothing any more).
export function endChainsOf(workflow) {
	for (const c of chains.values()) if (c.workflow === workflow) c.stale = true;
}

// tests
export function resetResumeContext() {
	chains.clear();
	byPrompt.clear();
	ended.clear();
}
