// NexusTools scoped-Regenerate SCOPE RESOLVER (Phase 6D-C).
//
// A PURE function over plain, serializable data: no imports, no ComfyUI / LiteGraph objects, no DOM, no
// globals, no registrations, no mutation of its input. It answers one question for a later phase: "if the
// user asks for a Regenerate scoped to the Speaker's group, which nodes stay current, which are frozen to
// the checkpoint baseline, and is that scope honourable at all?". It never falls back to a full-workflow
// scope itself: an unusable scope comes back as `usable: false` with a structured reason and the caller
// decides what to do.
//
//     import { resolveRegenerateScope } from "./nexustools_regenerate_scope.js";
//     const scope = resolveRegenerateScope({ speakerId, nodes, links, groups, baseline });
//
// INPUT (all plain data; ids may be numbers or strings, compared by their string form):
//   speakerId  the Speaker node id
//   nodes      [{ id, type, pos: [x, y], size: [w, h], bounding?: [x, y, w, h], loopBoundary?: "start"|"end" }]
//              `bounding` (LiteGraph node.boundingRect, title bar included) wins over pos/size for the centre.
//              Unrelated nodes are ignored; only the Speaker and its upstream need geometry.
//   links      [{ originId, originSlot, targetId, targetInput, type }]   `type` is the socket type ("AUDIO", ...)
//   groups     [{ id, bounding: [x, y, w, h] }]   (LGraphGroup bounding, plain array)
//   baseline   null | { nodes: [{ id, type, in: [[inputName, originId, originSlot], ...] }] }
//              i.e. the checkpoint baseline's `state.up` (Phase 6D-B). Widget values are deliberately not read.
//
// OUTPUT (deterministic, JSON-safe; every array sorted, independent of input order):
//   { usable, reason, speakerId, groupId, insideNodeIds, frozenNodeIds, configurationNodeIds, boundaryEdges }
//   reason: null when usable, else { code, message, nodeIds } with code from SCOPE_REASONS.
//   boundaryEdges: [{ originId, originSlot, targetId, targetInput, type, kind: "data" | "configuration" }]
//   On an unusable result the fields computed before the failing check are still filled in (the rest stay
//   empty), which is only meant for diagnostics.

export const DATA_LINK_TYPES = Object.freeze(["AUDIO", "IMAGE", "VIDEO", "LATENT", "MASK"]);
const DATA_TYPE_SET = new Set(DATA_LINK_TYPES);

export const SCOPE_REASONS = Object.freeze({
	invalidInput: "invalid_input", // no Speaker, missing geometry, a link from a node that is not in `nodes`, duplicate ids
	noGroup: "no_group", // the Speaker centre is inside no group
	nonConvex: "non_convex", // a frozen node is (geometrically) inside the group: the path leaves and re-enters it
	loopBoundary: "loop_boundary", // a loop start/end is frozen, or a loop is split by the group boundary
	sharedUpstreamConflict: "shared_upstream_conflict", // one node would have to be both frozen and current
	noBaseline: "no_baseline", // something must be frozen but there is no baseline
	baselineNodeMissing: "baseline_node_missing", // a frozen node has no baseline entry
	baselineTypeMismatch: "baseline_type_mismatch", // a frozen node's class changed since the baseline
	baselineLinksChanged: "baseline_links_changed", // a frozen node's input links changed since the baseline
});

// V1 rule: these socket types carry DATA (frozen when they cross into the group); everything else (models,
// bundles, clip/vae, primitive values, ...) is CONFIGURATION and always stays current. A multi-type socket
// ("IMAGE,MASK") counts as data when any of its parts is a data type.
export function classifyLinkType(type) {
	return String(type == null ? "" : type)
		.split(",")
		.some((part) => DATA_TYPE_SET.has(part.trim()))
		? "data"
		: "configuration";
}

// Total order over ids: numbers first (numerically), then everything else by its string form.
function compareIds(a, b) {
	const ra = typeof a === "number" ? 0 : 1;
	const rb = typeof b === "number" ? 0 : 1;
	if (ra !== rb) return ra - rb;
	if (ra === 0) return a < b ? -1 : a > b ? 1 : 0;
	const sa = String(a);
	const sb = String(b);
	return sa < sb ? -1 : sa > sb ? 1 : 0;
}

const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function compareEdges(a, b) {
	return (
		compareIds(a.originId, b.originId) ||
		a.originSlot - b.originSlot ||
		compareIds(a.targetId, b.targetId) ||
		cmpStr(a.targetInput, b.targetInput)
	);
}

function rectOf(b) {
	if (!b || b.length < 4) return null;
	const [x, y, w, h] = [Number(b[0]), Number(b[1]), Number(b[2]), Number(b[3])];
	if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
	return { x, y, w, h };
}

function centreOf(node) {
	const r = rectOf(node.bounding);
	if (r) return [r.x + r.w / 2, r.y + r.h / 2];
	const p = node.pos;
	const s = node.size;
	if (!p || !s) return null;
	const c = [Number(p[0]) + Number(s[0]) / 2, Number(p[1]) + Number(s[1]) / 2];
	return c.every(Number.isFinite) ? c : null;
}

// Strict interior, like LiteGraph's own isInsideRectangle (a centre exactly on the edge is not inside).
const contains = (r, c) => c[0] > r.x && c[0] < r.x + r.w && c[1] > r.y && c[1] < r.y + r.h;

// The group that scopes a Speaker centred at `centre`: candidates are the groups containing it; the smaller
// area wins, then the lower id. "Innermost first" falls out of that (a group nested in another is never the
// larger one; identical bounds tie on id). It reads only the given bounds: never graph.groups order, never
// recomputeInsideNodes(), never a cached group._nodes. Returns { id, rect } or null.
function pickGroup(centre, groups) {
	let best = null;
	for (const g of groups || []) {
		const rect = g && rectOf(g.bounding);
		if (!rect || !contains(rect, centre)) continue;
		const cand = { id: g.id, rect, area: rect.w * rect.h };
		if (!best || cand.area < best.area || (cand.area === best.area && compareIds(cand.id, best.id) < 0)) best = cand;
	}
	return best;
}

export function selectScopeGroup(centre, groups) {
	const g = pickGroup(centre, groups);
	return g ? g.id : null;
}

// Every node reachable upstream of `startKeys` (start nodes included). With `stopAt`, those nodes are neither
// included nor expanded.
function upstream(startKeys, incoming, stopAt) {
	const seen = new Set();
	const stack = [];
	for (const k of startKeys) {
		if (!seen.has(k) && !(stopAt && stopAt.has(k))) {
			seen.add(k);
			stack.push(k);
		}
	}
	while (stack.length) {
		for (const link of incoming.get(stack.pop()) || []) {
			const k = link.originKey;
			if (!seen.has(k) && !(stopAt && stopAt.has(k))) {
				seen.add(k);
				stack.push(k);
			}
		}
	}
	return seen;
}

// A node's input structure as a canonical, comparable list.
function structureKey(entries) {
	return JSON.stringify(
		entries.map((e) => [String(e[0]), String(e[1]), Number(e[2])]).sort((a, b) => cmpStr(JSON.stringify(a), JSON.stringify(b))),
	);
}

// Scope / boundary DISCOVERY: the group, inside / outside, boundary edges, frozen + configuration sets and the contradictions
// (non-convex, loop, shared upstream). It needs no baseline: the checkpoint capture of Phase 6D-E1 uses exactly this.
function discover(input) {
	const { speakerId, nodes, links, groups } = input || {};
	const result = {
		usable: false,
		reason: null,
		speakerId: speakerId === undefined ? null : speakerId,
		groupId: null,
		insideNodeIds: [],
		frozenNodeIds: [],
		configurationNodeIds: [],
		boundaryEdges: [],
	};
	const fail = (code, message, nodeIds = []) => {
		result.usable = false;
		result.reason = { code, message, nodeIds: nodeIds.slice().sort(compareIds) };
		return { result, ctx: null };
	};

	// ---- index the plain data ----
	const nodeByKey = new Map();
	for (const n of nodes || []) {
		if (!n || n.id == null) continue;
		const key = String(n.id);
		if (nodeByKey.has(key)) return fail(SCOPE_REASONS.invalidInput, "Duplicate node id.", [n.id]);
		nodeByKey.set(key, n);
	}
	const incoming = new Map(); // target key -> [normalized link]
	for (const l of links || []) {
		if (!l || l.originId == null || l.targetId == null) continue;
		const link = {
			originId: l.originId,
			originKey: String(l.originId),
			originSlot: Number(l.originSlot),
			targetId: l.targetId,
			targetInput: String(l.targetInput),
			type: l.type,
		};
		const key = String(l.targetId);
		if (!incoming.has(key)) incoming.set(key, []);
		incoming.get(key).push(link);
	}
	const speakerKey = String(speakerId);
	if (speakerId == null || !nodeByKey.has(speakerKey)) return fail(SCOPE_REASONS.invalidInput, "The Speaker node is not in the graph data.", speakerId == null ? [] : [speakerId]);

	// ---- the Speaker's upstream; every node it needs must be known ----
	const ancestors = upstream([speakerKey], incoming); // includes the Speaker
	const unknown = [];
	for (const k of ancestors) {
		if (!nodeByKey.has(k)) unknown.push(k);
	}
	if (unknown.length) return fail(SCOPE_REASONS.invalidInput, "An upstream link comes from a node that is not in the graph data.", unknown);
	const centres = new Map();
	const noGeometry = [];
	for (const k of ancestors) {
		const c = centreOf(nodeByKey.get(k));
		if (c) centres.set(k, c);
		else noGeometry.push(nodeByKey.get(k).id);
	}
	if (noGeometry.length) return fail(SCOPE_REASONS.invalidInput, "A node has no usable geometry.", noGeometry);

	// ---- group, inside / outside ----
	const group = pickGroup(centres.get(speakerKey), groups);
	if (!group) return fail(SCOPE_REASONS.noGroup, "The Speaker is not inside any group.");
	result.groupId = group.id;
	const inside = new Set();
	for (const k of ancestors) {
		if (k === speakerKey || contains(group.rect, centres.get(k))) inside.add(k);
	}
	const idOf = (k) => nodeByKey.get(k).id;
	const ids = (keys) => Array.from(keys, idOf).sort(compareIds);
	result.insideNodeIds = ids(inside);

	// ---- boundary edges: outside ancestor -> inside node ----
	const edges = [];
	for (const k of inside) {
		for (const link of incoming.get(k) || []) {
			if (inside.has(link.originKey)) continue;
			edges.push({
				originId: link.originId,
				originSlot: link.originSlot,
				targetId: link.targetId,
				targetInput: link.targetInput,
				type: link.type == null ? null : link.type,
				kind: classifyLinkType(link.type),
				originKey: link.originKey,
			});
		}
	}
	edges.sort(compareEdges);
	result.boundaryEdges = edges.map(({ originKey, ...edge }) => edge);

	// ---- frozen (data sources + everything upstream of them) and configuration (stays current) ----
	const dataSources = new Set(edges.filter((e) => e.kind === "data").map((e) => e.originKey));
	const configSources = new Set(edges.filter((e) => e.kind === "configuration").map((e) => e.originKey));
	const frozen = upstream(dataSources, incoming);
	// Current configuration chains stop at inside nodes: those are re-run anyway and their own inputs are
	// handled by their own boundary edges.
	const configuration = upstream(configSources, incoming, inside);
	result.frozenNodeIds = ids(frozen);
	result.configurationNodeIds = ids(configuration);

	// ---- contradictions ----
	const reentering = Array.from(frozen).filter((k) => inside.has(k));
	if (reentering.length) return fail(SCOPE_REASONS.nonConvex, "A frozen node lies inside the group: the data path leaves and re-enters it.", reentering.map(idOf));

	const isLoop = (k) => {
		const n = nodeByKey.get(k);
		return n.loopBoundary === "start" || n.loopBoundary === "end" || n.type === "StartLoop" || n.type === "EndLoop";
	};
	const frozenLoops = Array.from(frozen).filter(isLoop);
	if (frozenLoops.length) return fail(SCOPE_REASONS.loopBoundary, "A loop start/end would be frozen.", frozenLoops.map(idOf));
	const isStart = (k) => nodeByKey.get(k).loopBoundary === "start" || nodeByKey.get(k).type === "StartLoop";
	const insideLoops = Array.from(inside).filter(isLoop);
	if (insideLoops.filter(isStart).length * 2 !== insideLoops.length) return fail(SCOPE_REASONS.loopBoundary, "A loop is split by the group boundary.", insideLoops.map(idOf));

	const both = Array.from(frozen).filter((k) => configuration.has(k));
	if (both.length) return fail(SCOPE_REASONS.sharedUpstreamConflict, "A node would have to be frozen for the data path and current for a configuration input.", both.map(idOf));

	result.usable = true;
	return { result, ctx: { nodeByKey, incoming, frozen, idOf } };
}

// Discovery + the OLD (6D-D) requirement that every frozen node is compatible with the checkpoint baseline: identity, class and link
// structure, never widget values. Used by the cache-dependent scoped-Regenerate engine; the checkpoint architecture does not need it.
export function resolveRegenerateScope(input) {
	const { baseline } = input || {};
	const { result, ctx } = discover(input);
	if (!ctx) return result;
	const { nodeByKey, incoming, frozen, idOf } = ctx;
	const fail = (code, message, nodeIds = []) => {
		result.usable = false;
		result.reason = { code, message, nodeIds: nodeIds.slice().sort(compareIds) };
		return result;
	};
	if (frozen.size) {
		if (!baseline || !Array.isArray(baseline.nodes)) return fail(SCOPE_REASONS.noBaseline, "There is no checkpoint baseline to freeze against.");
		const baseByKey = new Map();
		for (const b of baseline.nodes) {
			if (b && b.id != null && !b.missing) baseByKey.set(String(b.id), b);
		}
		const missing = [];
		const retyped = [];
		const relinked = [];
		for (const k of frozen) {
			const base = baseByKey.get(k);
			if (!base) {
				missing.push(k);
				continue;
			}
			if (String(base.type) !== String(nodeByKey.get(k).type)) retyped.push(k);
			const now = (incoming.get(k) || []).map((l) => [l.targetInput, l.originId, l.originSlot]);
			if (structureKey(now) !== structureKey(Array.isArray(base.in) ? base.in : [])) relinked.push(k);
		}
		if (missing.length) return fail(SCOPE_REASONS.baselineNodeMissing, "A frozen node has no entry in the baseline.", missing.map(idOf));
		if (retyped.length) return fail(SCOPE_REASONS.baselineTypeMismatch, "A frozen node's class differs from the baseline.", retyped.map(idOf));
		if (relinked.length) return fail(SCOPE_REASONS.baselineLinksChanged, "A frozen node's links differ from the baseline.", relinked.map(idOf));
	}

	return result;
}

export function discoverRegenerateScope(input) {
	return discover(input).result;
}
