// NexusTools DIARIZATION MODELS LOADER: runtime status (Phase 7A).
//
// One small module used by the Loader's UI (diarization_models_loader.js). It knows NO ComfyUI object of its own and every side effect
// (the fetch, the repaint) is injected, so the whole of it is unit-tested under Node with fakes.
//
// Rules this module enforces (Phase 7A):
//  * STATUS IS RUNTIME-ONLY. `ready | missing | incomplete | runtime_missing` (and "checking" / "unavailable") live in memory, PER LOADER
//    NODE: never in a widget value, a node property, the workflow, the prompt or the cache key, so a refresh can never dirty a workflow.

export const LOADER_NODE = "NexusTools_DiarizationModelsLoader";
export const CATALOGUE_URL = "/nexustools/diarization/models";
export const SLOTS = Object.freeze(["a", "b", "c", "d"]); // the catalogue, in its order
export const enableWidgetName = (slot) => `enable_${slot}`;

// Concise per-model wording (line 2 of a Loader row). "checking" and "unavailable" describe the request itself, not a model.
export const STATUS_WORDS = Object.freeze({
	ready: "✓ Ready",
	missing: "Missing model",
	incomplete: "Incomplete installation",
	runtime_missing: "Runtime dependency missing",
	checking: "Checking…",
	unavailable: "Status unavailable",
});
export const statusWords = (status) => STATUS_WORDS[status] || String(status || "");
const KNOWN_MODEL_STATUS = new Set(["ready", "missing", "incomplete", "runtime_missing"]);

// ---------------------------------------------------------------------------------------------------------------------------------
// the catalogue answer (GET /nexustools/diarization/models) -> { a, b, c, d } | null
export function parseCatalogue(json) {
	if (!json || !Array.isArray(json.models)) return null;
	const out = {};
	for (const slot of SLOTS) {
		const m = json.models.find((x) => x && x.slot === slot);
		if (!m || typeof m.label !== "string") return null;
		out[slot] = {
			slot,
			label: m.label,
			status: KNOWN_MODEL_STATUS.has(m.status) ? m.status : "unavailable",
			helpDocument: typeof m.help_document === "string" ? m.help_document : "",
			runtimePackage: m.runtime && typeof m.runtime.package === "string" ? m.runtime.package : "",
		};
	}
	return out;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// STATUS STORE: one runtime record per Loader node.
//   record: { phase: "idle" | "loading" | "ready" | "error", models: {a, b, c, d} | null, error: string | null, promise: Promise | null }
// A refresh keeps the previous answer on screen while it runs. A failed request keeps nothing that pretends to be fresh: phase "error".
// `fetchCatalogue()` -> the parsed JSON; `onChange(node, record)` runs after every change of a record (repaint / notify).
export function createLoaderStatusStore({ fetchCatalogue, onChange = () => {} }) {
	const records = new WeakMap();
	const get = (node) => {
		let r = records.get(node);
		if (!r) records.set(node, (r = { phase: "idle", models: null, error: null, promise: null }));
		return r;
	};
	const changed = (node) => {
		try { onChange(node, get(node)); } catch (e) { /* a repaint must never break a refresh */ }
	};

	async function run(node) {
		const r = get(node);
		r.phase = "loading";
		r.error = null;
		changed(node);
		try {
			const models = parseCatalogue(await fetchCatalogue());
			if (!models) throw new Error("unexpected response");
			r.models = models;
			r.phase = "ready";
		} catch (e) {
			r.models = null; // never keep an answer that may no longer be true
			r.phase = "error";
			r.error = String((e && e.message) || e);
		}
		return r;
	}

	return {
		get,
		// A refresh joins one already in flight.
		refresh(node) {
			const r = get(node);
			if (r.promise) return r.promise;
			const tracked = run(node).finally(() => {
				if (r.promise === tracked) r.promise = null;
				changed(node);
			});
			r.promise = tracked;
			return tracked;
		},
	};
}

// ---------------------------------------------------------------------------------------------------------------------------------
// A tiny event line from the status store to the Loader UI: { type: "status", loader, record }.
const listeners = new Set();
export function onLoaderEvent(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}
export function emitLoaderEvent(event) {
	for (const fn of [...listeners]) {
		try { fn(event); } catch (e) { /* one listener must not break the others */ }
	}
}
