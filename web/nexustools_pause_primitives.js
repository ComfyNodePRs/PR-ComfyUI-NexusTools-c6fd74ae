// The small primitives the Pause / Continue / Regenerate engine and its notifications share: how an API-prompt input names a link, a
// node's ancestry signature in a prompt, a canvas link through virtual nodes, whether the frontend's node registry calls a class an output node, and the two ways a runtime
// record is kept bounded, and the toast text of a failed queue call. Functions with no imports (a leaf: every module of the engine can use them without an import cycle).

// The toast for a queue call (Continue, Regenerate, Save, Generate ...) that threw, with the full error kept in the console. Three cases:
//   the server answered with a refusal  ComfyUI's PromptExecutionError ({ response, status }): its reason and the first failing node
//                                       (class, id, message, details: the input and value for a validation error)
//   the server could not be reached     fetch's TypeError
//   anything else                       thrown in the browser (a queue wrapper, a check, a bad answer): the server sent no refusal
const _cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
export function queueFailure(e, action) {
	const response = e && typeof e.status === "number" && e.response && typeof e.response === "object" ? e.response : null;
	console.error(`[NexusTools] ${action} failed:`, response ? { status: e.status, error: response.error, node_errors: response.node_errors } : e, e);
	if (response) {
		const err = response.error;
		const reason = typeof err === "string" ? err : typeof err?.message === "string" ? err.message : typeof response.message === "string" ? response.message : "";
		const nodes = Object.entries(response.node_errors || {}).filter(([, n]) => n && Array.isArray(n.errors) && n.errors.length);
		let text = `${action} was refused by the server (HTTP ${e.status})${reason ? `: ${_cut(reason, 120)}` : "."}`;
		if (nodes.length) {
			const [id, n] = nodes[0];
			const first = n.errors[0];
			text += `${reason ? "." : ""} ${n.class_type || "Node"} #${id}: ${_cut(`${first.message || ""}${first.details ? `: ${first.details}` : ""}`, 200)}`;
			if (nodes.length > 1) text += ` (+${nodes.length - 1} more node${nodes.length > 2 ? "s" : ""}, see the console)`;
		}
		return text;
	}
	const message = _cut(String(e?.message ?? e ?? "unknown error"), 160);
	if (e instanceof TypeError && /fetch|network|load failed/i.test(message)) return `${action} could not reach the server (${message}).`;
	return `${action} failed in the browser (the server sent no refusal): ${message}`;
}

// A ComfyUI API-prompt input link is exactly [originNodeId, originSlot].
export function isPromptLink(v) {
	return Array.isArray(v) && v.length === 2 && (typeof v[0] === "string" || typeof v[0] === "number") && typeof v[1] === "number";
}

// A stable signature of a node's ancestry in a PROMPT: its class and inputs and, recursively, those of every node upstream of it -- what
// ComfyUI's own cache key is made of for that node. Two prompts with the same signature for a node are the same execution state for it.
export function ancestrySignature(prompt, rootId) {
	if (!prompt || !prompt[String(rootId)]) return null;
	const seen = new Set();
	const stack = [String(rootId)];
	const rows = [];
	while (stack.length) {
		const id = stack.pop();
		if (seen.has(id)) continue;
		seen.add(id);
		const n = prompt[id];
		if (!n) {
			rows.push([id, null]);
			continue;
		}
		const inputs = n.inputs || {};
		rows.push([id, n.class_type, Object.keys(inputs).sort().map((k) => [k, inputs[k]])]);
		for (const v of Object.values(inputs)) if (isPromptLink(v)) stack.push(String(v[0]));
	}
	rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
	return JSON.stringify(rows);
}

// The canvas link a node really reads: through virtual nodes (Pixaroma / KJ Set and Get ...: isVirtualNode + getInputLink) to the real
// origin, the way ComfyUI's graphToPrompt resolves them, so a graph walk sees the same source the prompt does. null when it leads nowhere.
export function resolveVirtualLink(graph, link) {
	for (let hops = 0; link && hops < 64; hops++) {
		const origin = graph.getNodeById(link.origin_id);
		if (!origin || !origin.isVirtualNode || typeof origin.getInputLink !== "function") return link;
		link = origin.getInputLink(link.origin_slot);
	}
	return null;
}

// Is `classType` an output node in `registry` (LiteGraph.registered_node_types; may be missing)? Each caller reads the registry its own way.
export function isOutputNodeClass(registry, classType) {
	return !!(registry && registry[classType] && registry[classType].nodeData && registry[classType].nodeData.output_node);
}

// A Map or Set kept to its `limit` newest entries: the oldest go first (insertion order; a key set again keeps its place).
export function keepNewest(collection, limit) {
	while (collection.size > limit) collection.delete(collection.keys().next().value);
}

// One entry added past `limit`: the oldest one goes (a single removal, for records that grow one entry at a time).
export function dropOldestOver(collection, limit) {
	if (collection.size > limit) collection.delete(collection.keys().next().value);
}
