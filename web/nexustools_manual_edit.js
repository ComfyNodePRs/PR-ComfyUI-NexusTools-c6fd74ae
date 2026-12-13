// NexusTools Manual Selection editor: the drag threshold, the local edit history (Undo / Redo), the committed regions of a restored node and the
// clipboard paste rule.
// A PURE module: no ComfyUI / DOM / globals (its one import, the shared drag threshold, is pure too). Everything here is runtime-only per Speaker node: nothing is serialized, nothing reaches a
// workflow, a prompt or the OS clipboard.
//
// A region map is { speaker_1: [{ id, start, end }], ..., speaker_4: [...] } -- the editor's own state (node._nexustoolsEditableRegions).

// A press on a region or on a resize handle only becomes a drag once the pointer has travelled this far, in SCREEN (client) pixels -- the same
// physical distance at any ComfyUI zoom, in Classic and in Vue Nodes, for a mouse and for a pen. Below it the press is a click: nothing moves.
// One value for every NexusTools waveform: the waveform core's.
import { DRAG_THRESHOLD_PX } from "./nexustools_waveform_core.js";
export { DRAG_THRESHOLD_PX } from "./nexustools_waveform_core.js";

export function passedDragThreshold(downX, downY, x, y) {
	return Math.hypot(x - downX, y - downY) >= DRAG_THRESHOLD_PX;
}

export function cloneRegionMap(map) {
	const out = {};
	for (const [lane, regions] of Object.entries(map || {})) out[lane] = (regions || []).map((r) => ({ id: r.id, start: r.start, end: r.end }));
	return out;
}

// --- Undo / Redo ----------------------------------------------------------------------------------------------------------------
// Snapshot history: `base` is the state after the last edit (or the state the editor started from); every recorded edit pushes the state it
// replaced. One gesture (a whole drag, a resize, a numeric field, Delete, Clear Regions, a paste) is recorded ONCE, after it is complete.
// A Cut followed directly by a Paste is ONE move: the Paste does not push the cut state, so Undo returns to the state before the Cut.
const MAX_UNDO = 200;

export function createEditHistory(base) {
	return { undo: [], redo: [], base: cloneRegionMap(base), cutMark: -1 };
}

// `now` is the region map AFTER the edit. `cut`: this edit is a Cut (a Paste right after it completes the move). `paste`: this edit is a Paste.
export function recordEdit(history, now, { cut = false, paste = false } = {}) {
	const completesCut = paste && history.cutMark === history.undo.length && history.redo.length === 0;
	if (!completesCut) {
		history.undo.push(history.base);
		if (history.undo.length > MAX_UNDO) history.undo.shift();
	}
	history.redo = [];
	history.base = cloneRegionMap(now);
	history.cutMark = cut ? history.undo.length : -1;
}

// -> the region map to restore, or null when there is nothing to undo / redo
export function undoEdit(history) {
	if (!history.undo.length) return null;
	history.redo.push(history.base);
	history.base = history.undo.pop();
	history.cutMark = -1;
	return cloneRegionMap(history.base);
}

export function redoEdit(history) {
	if (!history.redo.length) return null;
	history.undo.push(history.base);
	history.base = history.redo.pop();
	history.cutMark = -1;
	return cloneRegionMap(history.base);
}

// --- Restoring a rebuilt Speaker ------------------------------------------------------------------------------------------------
// A workflow tab switch rebuilds the node and hands back only the last result payload; the committed regions (the hidden
// nexustools_edited_regions value, saved with the workflow) are what the editor showed. They belong to that result only when their
// provenance is the result's own token or its Manual token. -> { provenance, manual, tracks: [{ id: "speaker_N", regions: [{ start_sec,
// end_sec }] }] } (the payload's track shape), or null when there is no matching, well-formed commit.
export function committedRegionsFor(commitValue, payload) {
	if (!commitValue || !payload) return null;
	let commit;
	try {
		commit = JSON.parse(commitValue);
	} catch (e) {
		return null;
	}
	const provenance = commit && commit.provenance;
	if (!provenance || !Array.isArray(commit.tracks)) return null;
	const manual = provenance === payload.manual_provenance || (payload.source === "manual" && provenance === payload.provenance);
	if (!manual && provenance !== payload.provenance) return null;
	const tracks = [];
	for (const t of commit.tracks) {
		if (!t || !Number.isInteger(t.speaker) || t.speaker < 1 || t.speaker > 4 || !Array.isArray(t.regions)) return null;
		if (!t.regions.every((r) => r && Number.isFinite(r.start) && Number.isFinite(r.end))) return null;
		tracks.push({ id: `speaker_${t.speaker}`, regions: t.regions.map((r) => ({ start_sec: r.start, end_sec: r.end })) });
	}
	return { provenance, manual, tracks };
}

// --- What was last rendered ------------------------------------------------------------------------------------------------------
// One text for the four speaker lanes (each lane's regions sorted, times at the commit's 4-decimal precision): two sets of regions render
// the same Speaker outputs exactly when their keys are equal. Built from the committed regions (nexustools_edited_regions JSON) or from a
// result payload's tracks; null when the commit cannot be read.
function regionsKey(lanes) {
	const at = (t) => Math.round(t * 1e4) / 1e4;
	return JSON.stringify(lanes.map((lane) => lane.map(([s, e]) => [at(s), at(e)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])));
}

export function commitRegionsKey(commitValue) {
	try {
		const lanes = [[], [], [], []];
		for (const t of JSON.parse(commitValue).tracks) lanes[t.speaker - 1].push(...t.regions.map((r) => [r.start, r.end]));
		return regionsKey(lanes);
	} catch (e) {
		return null;
	}
}

export function resultRegionsKey(tracks) {
	return regionsKey([1, 2, 3, 4].map((n) => ((tracks || []).find((t) => t.id === `speaker_${n}`)?.regions || []).map((r) => [r.start_sec, r.end_sec])));
}

// --- Clipboard ------------------------------------------------------------------------------------------------------------------
// A paste keeps start and end EXACTLY; only the lane (speaker) changes. Regions of one lane may not overlap (touching is allowed), so a paste
// that would overlap a region of the target lane is refused -- never merged, never trimmed. -> the region in the way, or null.
export function pasteConflict(regions, start, end, eps = 1e-9) {
	for (const r of regions || []) if (r.start < end - eps && r.end > start + eps) return r;
	return null;
}
