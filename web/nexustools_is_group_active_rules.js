// Is Group Active - NexusTools: the node's settings and its answer (pure: runs under node --test). The UI is nexustools_is_group_active.js.
//
// node.properties.nexustoolsIsGroupActive = { groups, pick, selection, inverse, color_mode, custom_color, selected }:
//   groups         "all": every standard group of the node's graph is listed | "pick": only the ids in `pick`
//   pick           group ids (Pick); ids of this workflow only, never saved as a default
//   selection      "free" | "one" (Only one at a time) | "keep_one" (Always keep one on)
//   inverse        the answer is inverted -- only when at least one listed group is selected
//   color_mode     the buttons' color: "nexustools" (the NexusTools Default Color, live) | "group" (each group's own) | "custom"
//   custom_color   the Custom color, "#RRGGBB" (null: none chosen yet -- the panel offers the NexusTools Default Color)
//   selected       the observed group ids; ids of this workflow only, never saved as a default
// Group ids are the graph's own (LGraphGroup.id): a title or a color is only shown. An id whose group is gone is simply ignored -- the stored
// lists are never rewritten for it, so an Undo that brings the group back brings its place back too.
//
// A group is ACTIVE when at least one node inside it -- ComfyUI's rule: the node's centre is in the group -- is neither Never (muted) nor
// Bypass. An empty group is an inactive group. The answer is true when EVERY observed group is active (AND), then Inverse.

import { validateColor } from "./nexustools_speaker_settings.js";

export const IS_GROUP_ACTIVE_PROPERTY = "nexustoolsIsGroupActive";
export const GROUP_MODES = Object.freeze(["all", "pick"]);
export const SELECTION_MODES = Object.freeze(["free", "one", "keep_one"]);
// what Save as default keeps: the ids belong to one workflow
export const COLOR_MODES = Object.freeze(["nexustools", "group", "custom"]);
export const DEFAULT_KEYS = Object.freeze(["groups", "selection", "inverse", "color_mode", "custom_color"]);
export const IS_GROUP_ACTIVE_FACTORY = Object.freeze({ groups: "all", pick: Object.freeze([]), selection: "one", inverse: false, color_mode: "nexustools", custom_color: null, selected: Object.freeze([]) });

const NEVER = 2; // LGraphEventMode.NEVER
const BYPASS = 4; // LGraphEventMode.BYPASS

const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter(Number.isInteger))] : []);

// A new, valid copy of `raw`: each missing or invalid field takes the factory value.
export function normalizeIsGroupActiveSettings(raw) {
	const r = raw && typeof raw === "object" ? raw : {};
	const f = IS_GROUP_ACTIVE_FACTORY;
	return {
		groups: GROUP_MODES.includes(r.groups) ? r.groups : f.groups,
		pick: ids(r.pick),
		selection: SELECTION_MODES.includes(r.selection) ? r.selection : f.selection,
		inverse: typeof r.inverse === "boolean" ? r.inverse : f.inverse,
		color_mode: COLOR_MODES.includes(r.color_mode) ? r.color_mode : f.color_mode,
		custom_color: validateColor(r.custom_color, null),
		selected: ids(r.selected),
	};
}

// The Save as default entry: the generic preferences only.
export const defaultsEntry = (settings) => Object.fromEntries(DEFAULT_KEYS.map((key) => [key, settings[key]]));

// The groups the node lists, in the graph's order.
export const visibleGroups = (settings, groups) => (settings.groups === "all" ? [...groups] : groups.filter((g) => settings.pick.includes(g.id)));

// The observed ids among `visible` (ids, in order): Only one keeps the first, Always keep one on falls back to the first listed group.
export function effectiveSelection(settings, visible) {
	const selected = visible.filter((id) => settings.selected.includes(id));
	if (settings.selection === "free") return selected;
	if (settings.selection === "one") return selected.slice(0, 1);
	return selected.length ? selected.slice(0, 1) : visible.slice(0, 1);
}

// The new `selected` after a click on group `id`.
export function clickSelection(settings, visible, id) {
	const current = effectiveSelection(settings, visible);
	if (settings.selection === "keep_one") return [id];
	if (current.includes(id)) return current.filter((x) => x !== id);
	return settings.selection === "one" ? [id] : [...current, id];
}

// Whether a node's centre is in a rect [x, y, w, h] (LiteGraph's containsCentre).
function centreIn(rect, box) {
	const x = box[0] + box[2] * 0.5;
	const y = box[1] + box[3] * 0.5;
	return x >= rect[0] && x < rect[0] + rect[2] && y >= rect[1] && y < rect[1] + rect[3];
}

// The nodes inside `group`, computed without touching it (group.recomputeInsideNodes would rewrite its children and the graph's group order).
export const groupNodes = (group, nodes) => nodes.filter((node) => centreIn(group.boundingRect, node.boundingRect));

// `self` (the sensor node) is not counted: it would make a group it sits in look active.
export const groupActive = (group, nodes, self = null) => groupNodes(group, nodes).some((node) => node !== self && node.mode !== NEVER && node.mode !== BYPASS);

// The node's answer: false while nothing is observed (Inverse included), else whether every observed group is active, then Inverse.
export function sensorValue(settings, groups, nodes, self = null) {
	const visible = visibleGroups(settings, groups);
	const observed = effectiveSelection(settings, visible.map((g) => g.id));
	if (!observed.length) return false;
	return visible.filter((g) => observed.includes(g.id)).every((g) => groupActive(g, nodes, self)) !== settings.inverse;
}

// A group button's color: `nexustools` is the NexusTools Default Color of the moment; a group without a color of its own takes it too.
export const buttonColor = (settings, group, nexustools) =>
	(settings.color_mode === "group" ? group.color : settings.color_mode === "custom" ? settings.custom_color : null) ?? nexustools;

// Text that stays readable on a "#rgb" / "#rrggbb" background (black or white), null for anything else.
export function readableText(color) {
	const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color ?? "");
	if (!m) return null;
	const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
	const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
	return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111111" : "#ffffff";
}
