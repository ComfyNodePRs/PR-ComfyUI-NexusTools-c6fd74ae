// Regions Generator / Regions Assembler - NexusTools: their interfaces (the nodes do not run yet).
//
// Regions Generator lists the parts its Load Video - NexusTools leaves to generate, with their exact frames: Load Video's own region_plan,
// asked from the server for the Load Video's current settings (GET /nexustools/load_video/region_plan, nodes/load_video_api.py) -- nothing is
// computed here. Each region is six DOM widgets (PARTS), always shown whole on one band: top (its "Region #N a–b s" header; First Frame
// and Last Frame, the original frames right before and right after it; its timeline, in output time: paintTimeline); prompt (its box,
// whose height the grip under it sets, and the socket region_<key>_prompt that takes an external STRING instead); controls (Mode [Replace |
// Extend] -- the modes the Load Video policy allows (none for Video Keep + Audio Keep: the node says so); Target Duration in seconds, slider + field, stored as whole frames, set
// to the smallest total when a mode that takes one is chosen without one; Last Frame Anchor [Off | On], for Replace and Extend; Continue [Off | On]:
// H3 starts from the 5 original frames before the region instead of the one -- only where nodes/region_plan.py continue_problem allows it,
// in Replace and Extend alike; turning it On also turns the Last Frame Anchor On, which stays free -- start conditioning, not end); seed (a field and New Seed -- a
// region gets a random seed when its settings are first made, and only New Seed or the field change it, never a Run -- and the socket
// region_<key>_seed that takes an external INT instead: the field then shows that seed where it is known, not editable); frames (First Frame
// and Last Frame image: each its socket region_<key>_first_frame / _last_frame, the linked image's thumbnail and its own Original | External
// (saved as first_frame_on / last_frame_on) -- External and linked, the image takes the place of the original frame before the region / its end anchor, where the region has that anchor, and of its
// preview at the top; its picture is a file loader's file before a run, else the one the last run got, while what feeds it is unchanged);
// refs (References: a row per reference socket, shown on demand -- refSockets -- with the tag H3 gives it, refTags, and its picture,
// first frame or waveform, from the same sources as the First / Last Frame pictures; Play where a playable file is known: a Load Video /
// Load Audio file before a run, an audio's small copy after one, with its playhead; each connected one its Off | On switch; under them the
// count of slots in use); bottom (the region's own messages, wrapped: errors and warnings only). The header's
// chevron folds a region to its header and its sockets' rows. A linked socket replaces its value at run
// time; the saved one is kept. A region shown always has a mode: its first settings are made when it appears (fillModes), a mode its policy no longer allows is back to Replace; an out-of-range Target Duration is kept and named in red, never clamped; a duration typed
// between two frames is kept as the nearest frame and said so. Which regions H3 makes is the backend's choice on each run: those whose kept clip is missing or no longer matches
// (nodes/regions_generator.py).
// State: the hidden `regions_state` widget (JSON, saved with the workflow and sent with the prompt):
//   { version: 4, ids: ["<Load Video region id>", ...], regions: { "<key>": { mode, target_frames, end_anchor, prompt, seed, selection?, first_frame_on?,
//     last_frame_on?, continue? } }, refs_off?: { "<key>": ["ref_image_2", ...] } }   (refs_off: the references switched Off, absent when none;
//     continue: true when On, absent when Off)
// seed: 0 to MAX_SEED, given when the region's settings are first made.
// A region's key: in Replace (the plan's targets are Load Video's regions), the region's stable id (Load Video's
// node.properties.nexustoolsRegionIds), so moving or resizing it there keeps its settings, its prompt socket and that socket's link; a Keep
// part, the ids of the regions around it "<before>-<after>" ("start" / "end" at the video's ends: moving a boundary keeps it, adding or
// deleting a region next to it makes new parts). `ids` is Load Video's id list as this node last took it -- in the same Undo
// step as the Load Video edit (REGIONS_EDITED_EVENT), when region_plan is connected, when a workflow is loaded -- so the ids reach the backend
// with the workflow and the API prompt, not only from this page: target i is region ids[i], and only while their counts match (Load Video
// joins touching regions and drops those under a frame: then no region is matched, nothing is guessed). The settings and sockets of a
// region deleted on Load Video go with it (dropGone). selection: "replace" for a Replace region, absent for Keep. target_frames is null for
// Replace (the region's own frames). The region widgets are rebuilt from it and never serialized; the prompt socket is a widget input
// "region_<key>_prompt", the seed and First / Last Frame ones plain inputs set on their rows (all saved by ComfyUI with the node's inputs). View state, saved in node.properties:
// nexustoolsFoldedRegions (keys of the folded regions); nexustoolsPromptHeights ({key: px}); nexustoolsRegionPlan (the last plan shown:
// with no Load Video linked, the regions stay editable from it, without the previews -- PLAN_PROPERTY).
// Standard / Advanced (node.properties.nexustoolsRegionsGenerator.output_mode), Load Video's rule: presentation only, the backend outputs
// never change. Standard shows regions, seed and region_context (8, 9, 11); Advanced also the separate outputs region_context carries
// (ADVANCED_OUTPUTS) -- classic through getOutputPos / widgets_start_y, Vue Nodes through socketStyle's rule. A linked advanced output
// always shows Advanced.
// Regions Assembler shows, read only, what its Regions Generator will send: each region generated or reused from its kept result.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { flipTransform, REGION_IDS, REGIONS_EDITED_EVENT, selectionQuery, viewURL } from "./nexustools_load_video.js";
import { button, COLORS as TIMELINE_COLORS, onWaveformColor, paintWaveform, peaksGain, waveformColor } from "./nexustools_audio_timeline.js";
import { filePeaks, knownSlice } from "./nexustools_load_audio.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { ACCENT, colorChoice, createSettingsPanelHost, el, FONT, SECONDARY_CSS } from "./nexustools_settings_panel.js";
import { REGIONS_CACHE_CHOICES, REGIONS_CACHE_HOURS_RANGE, SETTING_IDS, getNexusToolsSetting, regionsCacheHours, validCacheHours } from "./nexustools_settings.js";
import { validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, linkSource, vueNodesEnabled } from "./nexustools_ui_utils.js";

const NODE = "NexusTools_RegionsGenerator";
const ASSEMBLER = "NexusTools_RegionsAssembler";
const INTERNAL = ["regions_state", "h3_chain"]; // h3_chain: written by the server into each queued prompt (nodes/regions_generator.py add_h3_chain)
const LOAD_VIDEO = "NexusTools_LoadVideo";
const PLAN_PATH = "/nexustools/load_video/region_plan"; // nodes/load_video_api.py, Keep or Replace (selection_mode)
// The last plan shown, without its Load Video (node.properties, saved with the workflow): while no Load Video is linked, the regions stay
// shown from it (offline), their sockets on their rows, without the source's pictures. A newly linked Load Video's plan takes its place.
const PLAN_PROPERTY = "nexustoolsRegionPlan";
const CONNECT = "Connect the video and region_plan outputs of a Load Video - NexusTools.";
const sourceLinked = (node) => ["video", "region_plan"].every((name) => node.inputs?.some((i) => i.name === name && i.link != null && linkSource(node.graph, i.link)?.type === LOAD_VIDEO));
const H3_FPS = 24; // nodes/region_plan.py
const MAX_FRAMES = 15 * H3_FPS;
const MAX_SEED = Number.MAX_SAFE_INTEGER; // nodes/region_plan.py
export const newSeed = () => Math.floor(Math.random() * (MAX_SEED + 1));
export const validSeed = (v) => Number.isSafeInteger(v) && v >= 0;
// What the seed field says of a text that is not a seed (null: it is one); the region then keeps its seed
export const seedRefusal = (text) => (text.trim() !== "" && validSeed(Number(text)) ? null : `Seed not changed: enter a whole number from 0 to ${MAX_SEED}.`);
const MODE_LABEL = { replace: "Replace", extend: "Extend" };
const REPLACE_COLOR = "#e99535"; // Load Video's Replace selection (nexustools_load_video.js); Keep is the waveform color
// the region blocks' rows (px): header, a preview's title and picture, the timeline bar and its scale, a control row, a text line
const ROW = { header: 24, label: 16, panel: 110, bar: 10, scale: 16, control: 22, line: 16, gap: 4, frame: 32 };
const REGION_GAP = 14; // the space above each region's band
// the prompt box: its height (px) is the user's, from the grip under it (node.properties.nexustoolsPromptHeights {key: px})
const PROMPT_HEIGHTS = "nexustoolsPromptHeights";
const PROMPT_H = { min: 40, initial: 72, max: 600, grip: 8 };
const PARTS = ["top", "prompt", "controls", "seed", "frames", "refs", "bottom"]; // a region's widgets, in order; prompt carries its socket
const FRAMES = ["first_frame", "last_frame"]; // a region's First / Last Frame image sockets region_<key>_first_frame / _last_frame, on the frames piece
const PLACED = ["seed", ...FRAMES]; // the plain sockets set on their rows (placedSocketPosition, socketStyle): region_<key>_seed (INT) on the seed piece
// A region's references (nodes/regions_generator.py references: MiniMaxH3ReferenceToVideo's own inputs), each its plain socket
// region_<key>_<what>_<n> on a row of the refs piece, placed like the others. A Video takes IMAGE frames or a VIDEO; a video's soundtrack
// (ref_video_audio_<n>, AUDIO) is paired with it by number.
const REFS = [
	{ what: "ref_image", type: "IMAGE", max: 9, name: "Image" },
	{ what: "ref_video", type: "IMAGE,VIDEO", max: 3, name: "Video" },
	{ what: "ref_audio", type: "AUDIO", max: 3, name: "Audio" },
];
const REF_SOCKET = /^region_(.+)_(ref_image|ref_video_audio|ref_video|ref_audio)_(\d+)$/;
const refType = (name) => REFS.find((k) => k.what === REF_SOCKET.exec(name)[2])?.type ?? "AUDIO";
const NO_POSITION = -1e7;
// The node's settings (its ⚙ panel), node.properties.nexustoolsRegionsGenerator: output_mode, and what a region's settings start with when
// they are first made (edit): default_mode, end_anchor, seed ("random": a new one each time, or a fixed whole number); button_color, the lit
// buttons' color (null: the NexusTools Default Color setting). A new node copies the saved defaults; a key a node was saved without is the factory one.
const SETTINGS_PROPERTY = "nexustoolsRegionsGenerator";
export const FACTORY_SETTINGS = Object.freeze({ output_mode: "standard", default_mode: "replace", end_anchor: true, seed: "random", button_color: null });
export function normalizeSettings(raw) {
	const s = raw && typeof raw === "object" ? raw : {};
	return {
		output_mode: s.output_mode === "advanced" ? "advanced" : "standard",
		default_mode: s.default_mode === "extend" ? "extend" : "replace",
		end_anchor: s.end_anchor !== false,
		seed: validSeed(s.seed) ? s.seed : "random",
		button_color: validateColor(s.button_color, null),
	};
}
const settingsOf = (node) => normalizeSettings(node.properties?.[SETTINGS_PROPERTY]);
const nodeDefaults = () => normalizeSettings(activeNodeDefaultsProfile()?.node_defaults?.[NODE]);
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
export const ADVANCED_OUTPUTS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 10]); // what region_context (11) carries
const STANDARD_REFUSED = "Disconnect the advanced outputs to return to Standard mode.";
const outputMode = (node) => settingsOf(node).output_mode;
const writeOutputMode = (node, mode) => (node.properties[SETTINGS_PROPERTY] = { ...settingsOf(node), output_mode: mode });
const advancedLinkCount = (node) => ADVANCED_OUTPUTS.reduce((n, slot) => n + (node.outputs?.[slot]?.links?.length ?? 0), 0);
const shownStandard = (node) => outputMode(node) === "standard" && !advancedLinkCount(node);
// Where output `slot` is drawn: its rank among the shown ones, or -1 when hidden.
export function outputRow(slot, standard) {
	if (!standard) return slot;
	if (ADVANCED_OUTPUTS.includes(slot)) return -1;
	return slot - ADVANCED_OUTPUTS.filter((hidden) => hidden < slot).length;
}
// a switch of the view is its own Undo step; never to Standard while an advanced output is linked
function setMode(node, mode) {
	if ((mode === "standard") === shownStandard(node)) return;
	if (mode === "standard" && advancedLinkCount(node)) {
		app.extensionManager.toast.add({ severity: "warn", summary: "Regions Generator", detail: STANDARD_REFUSED, life: 4000 });
		return;
	}
	writeOutputMode(node, mode);
	render(node);
	markChanged();
}
let uids = 0;
const MODES_FOR = { "black|mute": ["replace", "extend"], "black|keep": ["replace"], "keep|mute": ["replace"], "keep|keep": [] }; // nodes/region_plan.py
// a native slot label's type (measured on 1.55 Classic -- the canvas draws "12px Inter" -- and Nodes 2.0 -- "12px Inter, Arial, sans-serif",
// 400, #a0a0a0): the font and least size of every text here; dim is its color
const NATIVE_FONT = "Inter, Arial, sans-serif";
const COLORS = { text: "#d6d8dc", dim: "#a0a0a0", warn: "#e0b36a", error: "#ff8a8a" };
// the time Extend adds on the timeline, hatched
const EXTEND_COLOR = "#4a90e2";
const hatched = (color) => `repeating-linear-gradient(135deg,${color} 0 3px,${color}59 3px 6px)`;
const LINE_H = 16;

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const policyKey = (p) => `${p.video}|${p.audio}`;
const policyText = (p) => `Video ${p.video === "black" ? "Black" : "Keep"} + Audio ${p.audio === "mute" ? "Mute" : "Keep"}`;
const modeOf = (label) => Object.keys(MODE_LABEL).find((m) => MODE_LABEL[m] === label);

function readState(node) {
	try {
		const s = JSON.parse(widgetOf(node, "regions_state")?.value || "{}");
		return { ids: Array.isArray(s.ids) ? s.ids : [], regions: s.regions && typeof s.regions === "object" ? s.regions : {},
			refs_off: s.refs_off && typeof s.refs_off === "object" ? s.refs_off : {} };
	} catch {
		return { ids: [], regions: {}, refs_off: {} };
	}
}

function writeState(node, state) {
	const refsOff = Object.fromEntries(Object.entries(state.refs_off).filter(([, slots]) => slots.length)); // (absent: all On)
	widgetOf(node, "regions_state").value = JSON.stringify({ version: 4, ids: state.ids, regions: state.regions, ...(Object.keys(refsOff).length ? { refs_off: refsOff } : {}) });
	node.graph?.change?.();
}

// An edit made in the region blocks is its own Undo step now, not folded into the next gesture on the canvas
// (frontend 1.43.17 only has checkState(), which 1.52.7 deprecates for captureCanvasState())
function markChanged() {
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	(tracker?.captureCanvasState ?? tracker?.checkState)?.call(tracker);
}

// What the plan's late answer changes (the prompt sockets, the heights) belongs to the step that asked for the plan: folded into the
// tracker's current state, as 1.55's squashState does, never an Undo step of its own (undoing to it would make the change again and
// drop Redo). Only for those answers: an edit made here is its own step (markChanged). Copied through JSON, as the tracker copies its
// states: a structured clone keeps undefined fields, which the tracker then sees as a change -- an empty step that the next Undo undoes.
// Never while a workflow loads (ChangeTracker.isLoadingGraph): the tab still active is the previous one, and the graph is half built.
function foldIntoCurrentStep() {
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	if (tracker?.activeState && !tracker._restoringState && !tracker.constructor.isLoadingGraph) tracker.activeState = JSON.parse(JSON.stringify((app.rootGraph ?? app.graph).serialize()));
}

// The Load Video feeding `region_plan`, else `video` (through reroutes), or null.
function sourceLoadVideo(node) {
	for (const name of ["region_plan", "video"]) {
		const slot = node.inputs?.find((i) => i.name === name);
		const src = slot?.link != null && linkSource(node.graph, slot.link);
		if (src?.type === LOAD_VIDEO) return src;
	}
	return null;
}

// A region's settings belong to the selection they were made for ("selection", absent = keep): a Keep part and a Replace region on the same
// frames are different regions, so settings of the other selection are never applied -- they are kept for when it is chosen again.
const selectionOf = (plan) => (plan?.selection_mode === "replace" ? "replace" : "keep");
const settingsFor = (state, key, plan) => {
	const cfg = state.regions[key];
	return cfg && (cfg.selection === "replace" ? "replace" : "keep") === selectionOf(plan) ? cfg : undefined;
};

// The Load Video regions the ids name: a Replace plan's targets, else its regions (Keep parts lie between them).
const idRegions = (plan) => (selectionOf(plan) === "replace" ? plan.targets.map((t) => t.frames) : plan.regions ?? []);
// The regions of the plan with their keys (see the top): [] when the plan's regions are not one per id (see matchProblem).
export const regionsOf = (plan, state) => {
	const targets = plan?.targets ?? [];
	const ids = state.ids;
	const replace = selectionOf(plan) === "replace";
	const regions = idRegions({ ...plan, targets });
	if (ids.length !== regions.length) return [];
	const around = (frame, side, none) => ids[regions.findIndex((r) => r[side] === frame)] ?? none;
	const key = (t, i) => (replace ? ids[i] : `${around(t.frames[0], 1, "start")}-${around(t.frames[1], 0, "end")}`);
	return targets.map((t, i) => ({ key: key(t, i), a: t.frames[0], b: t.frames[1], index: i + 1 }));
};
const regionIds = (lv) => (lv?.type === LOAD_VIDEO && Array.isArray(lv.properties?.[REGION_IDS]) ? lv.properties[REGION_IDS] : []);
// Why the plan's regions have no keys, or null.
export function matchProblem(plan, state) {
	if (!plan.targets || plan.offline) return null; // offline: the ids are the state's own
	const ids = regionIds(plan.lv);
	if (ids.length && ids.length !== idRegions(plan).length) return `Load Video #${plan.lv.id} joins touching regions or drops one shorter than a frame: separate them so that each keeps its own settings.`;
	if (JSON.stringify(ids) !== JSON.stringify(state.ids)) return `Not in step with the regions of Load Video #${plan.lv.id}: Link to them below.`;
	return null;
}
// a region's widget or socket name: a Keep part's key "<before>-<after>" makes region_<before>_<after>_prompt
const socketName = (key, what) => `region_${key.replace("-", "_")}_${what}`;

// The reference sockets a region shows, in H3's order (images, videos -- each with its soundtrack once one of them is connected -- then
// audios): of each kind, every one up to the last connected and one more, Autogrow's way. Never renumbered: a link stays on its socket.
// `linked(name)`: whether that socket is connected.
export function refSockets(key, linked) {
	const names = [];
	for (const { what, max } of REFS) {
		const at = (n) => socketName(key, `${what}_${n}`);
		const track = (n) => socketName(key, `ref_video_audio_${n}`);
		const paired = (n) => what === "ref_video" && (linked(at(n)) || linked(track(n)));
		let last = 0;
		for (let n = 1; n <= max; n++) if (linked(at(n)) || paired(n)) last = n;
		for (let n = 1; n <= Math.min(max, last + 1); n++) names.push(at(n), ...(paired(n) ? [track(n)] : []));
	}
	return names;
}

// The tag H3 gives each effective reference, as nodes/regions_generator.py references() does: {socket: "<Picture 2>"} -- ordinals count the
// effective ones (`linked(name)`: connected and not switched Off); a soundtrack's <Audio j> comes right before its video's <Video k>; a
// soundtrack without its video effective has none.
export function refTags(names, linked) {
	const count = { Picture: 0, Video: 0, Audio: 0 };
	const tags = {};
	const tag = (name, kind) => { tags[name] = `<${kind} ${++count[kind]}>`; };
	for (const name of names) {
		const [, , what, n] = REF_SOCKET.exec(name);
		if (!linked(name) || what === "ref_video_audio") continue;
		if (what === "ref_video") {
			const track = name.replace(/_ref_video_\d+$/, `_ref_video_audio_${n}`);
			if (linked(track)) tag(track, "Audio");
		}
		tag(name, { ref_image: "Picture", ref_video: "Video", ref_audio: "Audio" }[what]);
	}
	return tags;
}

// Every key a Load Video with these region ids can give, in either selection (regionsOf): Replace, each id; Keep, the parts around them, "start" /
// "end" at the video's ends.
export function validKeys(ids) {
	const ends = ["start", ...ids, "end"];
	return new Set([...ids, ...ends.slice(1).map((id, i) => `${ends[i]}-${id}`)]);
}
// A reference's slot in its region ("ref_image_2"): what its Off | On switch is saved under, regions_state refs_off {key: [slot]} (absent:
// On). Switching is its own Undo step; a socket newly linked or unlinked is On again (clearRefOff, inside that link's step), so a slot
// reused later never inherits an old Off.
const refSlot = (name) => REF_SOCKET.exec(name).slice(2, 4).join("_");
function setRefOn(node, name, on) {
	const key = keyOfSocket(name);
	const s = readState(node);
	const off = new Set(s.refs_off[key] ?? []);
	on ? off.delete(refSlot(name)) : off.add(refSlot(name));
	s.refs_off[key] = [...off].sort();
	writeState(node, s);
	render(node);
	markChanged();
}
function clearRefOff(node, name) {
	const key = keyOfSocket(name);
	const s = readState(node);
	if (!s.refs_off[key]?.includes(refSlot(name))) return;
	s.refs_off[key] = s.refs_off[key].filter((slot) => slot !== refSlot(name));
	writeState(node, s);
}
const keyOfSocket = (name) => (REF_SOCKET.exec(name ?? "") ?? /^region_(.+)_(?:prompt|seed|first_frame|last_frame)$/.exec(name ?? ""))?.[1].replace("_", "-");

// The settings and sockets (their links with them) of the regions a Load Video no longer has -- a region deleted there, a Keep part it
// split or joined -- removed in the step that changed its regions (REGIONS_EDITED_EVENT), or folded into the step that asked for the plan
// (a load, a newly linked Load Video): its Undo brings them back. Only once this node has its ids, never while a workflow is configured;
// moving or resizing a region keeps its id, and either selection's settings stay. Kept clips (the clip store) are never touched. Returns
// whether anything was removed.
function dropGone(node) {
	const lv = sourceLoadVideo(node);
	const s = readState(node);
	if (lv?.type !== LOAD_VIDEO || app.configuringGraph || JSON.stringify(s.ids) !== JSON.stringify(regionIds(lv))) return false;
	const valid = validKeys(s.ids);
	const gone = Object.keys(s.regions).filter((k) => !valid.has(k));
	for (const k of gone) delete s.regions[k];
	const goneOff = Object.keys(s.refs_off).filter((k) => !valid.has(k));
	for (const k of goneOff) delete s.refs_off[k];
	if (gone.length || goneOff.length) writeState(node, s);
	let removed = gone.length > 0;
	let unlinked = 0;
	for (let i = node.inputs.length - 1; i >= 0; i--) {
		const key = keyOfSocket(node.inputs[i].name);
		if (key && !valid.has(key)) {
			if (node.inputs[i].link != null) unlinked++;
			node.removeInput(i);
			removed = true;
		}
	}
	if (unlinked) app.extensionManager?.toast?.add({ severity: "warn", summary: `Regions Generator #${node.id}`, life: 6000,
		detail: `${unlinked} link${unlinked > 1 ? "s" : ""} removed with regions Load Video #${lv.id} does not have. Undo brings ${unlinked > 1 ? "them" : "it"} back.` });
	return removed;
}

// Takes the linked Load Video's region ids: inside its edit's Undo step (REGIONS_EDITED_EVENT), on a link, after a load. Returns whether they changed.
// `linked`: a link just made. From another Load Video with as many regions (none of its ids known here), region i keeps its settings, its
// sockets and their links under the new region's id (renameKeys) instead of losing them to dropGone.
function linkIds(node, linked = false) {
	const s = readState(node);
	const lv = sourceLoadVideo(node);
	const ids = regionIds(lv);
	if (!lv || JSON.stringify(ids) === JSON.stringify(s.ids)) return false; // none linked: the ids stay, its regions with them
	if (linked && ids.length && ids.length === s.ids.length && !ids.some((id) => s.ids.includes(id))) renameKeys(node, s, new Map(s.ids.map((id, i) => [id, ids[i]])));
	s.ids = [...ids];
	writeState(node, s);
	return true;
}

// The keys of the state `s` (written by the caller), the view state and the sockets moved to other ids (`ids`: old -> new). A socket is
// renamed in place, its link kept; the region widgets are made again under the new names (as configure does), the plan shows them.
function renameKeys(node, s, ids) {
	const renamed = (key) => key.split("-").map((id) => ids.get(id) ?? id).join("-");
	const rekey = (obj) => Object.fromEntries(Object.entries(obj ?? {}).map(([k, v]) => [renamed(k), v]));
	s.regions = rekey(s.regions);
	s.refs_off = rekey(s.refs_off);
	node.properties[PROMPT_HEIGHTS] = rekey(node.properties[PROMPT_HEIGHTS]);
	if (node.properties[FOLDED]) node.properties[FOLDED] = node.properties[FOLDED].map(renamed);
	// first the sockets: removing a widget unbinds its input. A new slot object (Vue Nodes redraw a slot only when it is replaced), not tied to
	// the old widget (_widget) but named after the new one
	node.inputs.forEach(({ _widget, ...input }, i) => {
		const key = keyOfSocket(input.name);
		if (!key || renamed(key) === key) return;
		const name = socketName(renamed(key), input.name.slice(socketName(key, "").length));
		node.inputs.splice(i, 1, new node.inputs[i].constructor({ ...input, name, ...(input.widget ? { widget: { name } } : {}) }, node));
	});
	const ui = node._ntrg;
	for (const set of ui.sets.values()) for (const w of set.all) node.removeWidget(w);
	const keys = [...ui.sets.keys()].map(renamed);
	ui.sets.clear();
	for (const key of keys) ui.sets.set(key, createSection(node, { key }));
	ui.structure = null;
}
// the original frame right after the generated sequence (Replace: after the region; Extend: after its whole total): region_plan.layout --
// or, `image`, the region's own Last Frame image, which needs no frame after it (a region that ends the video): end_anchor_allowed
export const anchorAllowed = (plan, r, mode, image = false) => (mode === "replace" || mode === "extend") && plan.policy.video === "black" && (image || r.b < plan.frames);
// the original frame before the region, which a First Frame image replaces (nodes/region_plan.py layout's first_frame)
export const firstAllowed = (plan, r) => plan.policy.video === "black" && r.a > 0;
// Why a region cannot use Continue, as nodes/region_plan.py continue_problem says it (null: it can)
const HISTORY = 5;
export function continueProblem(plan, r) {
	if (plan.policy.video !== "black" || plan.policy.audio !== "mute") return "Continue needs Load Video's Video Black and Audio Mute.";
	if (r.a < HISTORY) return `Continue needs the ${HISTORY} original frames before the region, and it starts at frame ${r.a}.`;
	const over = plan.targets.find((t) => t.frames[0] < r.a && t.frames[1] > r.a - HISTORY);
	return over ? `Continue needs the ${HISTORY} original frames before the region, and region ${over.frames[0]}-${over.frames[1]} covers some of them.` : null;
}
// The node an input really comes from: Reroutes, and KJNodes Get -> Set, walked (null: none).
function sourceNode(graph, linkId) {
	let src = linkSource(graph, linkId);
	for (let hops = 0; src?.type === "GetNode" && hops < 8; hops++) {
		const name = src.widgets?.[0]?.value;
		const set = graph._nodes.find((n) => n.type === "SetNode" && n.widgets?.[0]?.value === name);
		src = set ? linkSource(graph, set.inputs?.[0]?.link) : null;
	}
	return src;
}

// The picture of a linked image known before a run: a file loader's file, which it outputs as it is -- Load Image; Pixaroma's Load Image and
// Load Image Mini with their resize Off (bad state JSON reads as Off there too) and a file of the input folder (one of the user's own folders
// is refreshed at the run). Any other source or setting is known after a run only (run_ui): null, never a picture that might not be H3's.
function pixaromaAsIs(src) {
	if (src.properties?.pixLiFolderPick) return false;
	try {
		return (JSON.parse(src.properties?.loadImagePixState || "{}").mode ?? "off") === "off";
	} catch {
		return true;
	}
}
const FILE_LOADERS = { LoadImage: () => true, PixaromaLoadImage: pixaromaAsIs, PixaromaLoadImageMini: pixaromaAsIs };
export function imageURL(src) {
	return fileURL(imageFile(src));
}
const imageFile = (src) => (src?.mode === 0 && FILE_LOADERS[src.type]?.(src) ? src.widgets?.find((w) => w.name === "image")?.value || null : null);
// The file a core Load Video outputs as it is (a video reference's preview and playback before a run), or null.
const videoFile = (src) => (src?.mode === 0 && src.type === "LoadVideo" ? src.widgets?.find((w) => w.name === "file")?.value || null : null);
// the file's own name, for a row (never a node's name)
const baseName = (raw) => String(raw).replace(/ \[(input|output|temp)\]$/, "").split("/").pop();
function fileURL(raw) {
	const value = String(raw ?? "");
	if (!value) return null;
	const [, path, type] = /^(.*?)(?: \[(input|output|temp)\])?$/.exec(value);
	const i = path.lastIndexOf("/");
	return api.apiURL(`/view?${new URLSearchParams({ filename: path.slice(i + 1), subfolder: i < 0 ? "" : path.slice(0, i), type: type ?? "input" })}`);
}

// A linked seed known before a run: a primitive's value, sent as shown -- unless ComfyUI changes it before queueing (Comfy.WidgetControlMode
// "before", a control other than fixed); Seed Pixaroma's seed in its Fixed mode (its state, node.properties.seedState: Random rolls one at
// each run). Else null: the last run's (run_ui), or none. Pixaroma's seed is read as digits: it may pass JavaScript's exact integers.
function seedBefore(src) {
	if (src?.type === "PixaromaSeed") {
		const raw = src.properties?.seedState;
		const seed = typeof raw === "string" && /"mode"\s*:\s*"fixed"/.test(raw) && /"seed"\s*:\s*(\d+)/.exec(raw);
		return src.mode === 0 && seed ? seed[1] : null;
	}
	if (src?.type !== "PrimitiveNode" && src?.type !== "PrimitiveInt") return null;
	const [value, control] = (src.widgets ?? []).map((w) => w.value);
	const before = app.ui.settings.getSettingValue("Comfy.WidgetControlMode") === "before";
	return validSeed(value) && (!before || control == null || control === "fixed") ? value : null;
}

// What feeds a socket: every node its value comes from (type, mode, widget values, properties) and the links between them, walked
// through Reroutes and KJNodes Get -> Set; null when it is not data. A picture the last run got is shown only while this is the same.
function upstreamOf(graph, linkId) {
	const parts = [];
	const seen = new Set();
	const todo = [linkId];
	while (todo.length && seen.size < 200) {
		const id = todo.pop();
		const link = graph.links?.get?.(id) ?? graph.links?.[id];
		const n = link && graph.getNodeById(link.origin_id);
		if (!n) continue;
		parts.push([id, n.id, link.origin_slot]);
		if (seen.has(n.id)) continue;
		seen.add(n.id);
		// (its settings only: a widget not saved -- Load Image's preview, added by a run, its upload button -- changes nothing it outputs)
		parts.push([n.type, n.mode, n.widgets?.filter((w) => w.serialize !== false && w.options?.serialize !== false).map((w) => w.value), n.properties]);
		for (const i of n.inputs ?? []) if (i.link != null) todo.push(i.link);
		const set = n.type === "GetNode" && graph._nodes.find((x) => x.type === "SetNode" && x.widgets?.[0]?.value === n.widgets?.[0]?.value);
		if (set && set.inputs?.[0]?.link != null) todo.push(set.inputs[0].link);
	}
	try {
		return JSON.stringify(parts);
	} catch {
		return null;
	}
}

// --- what the last run got (the node's ui output: nodes/regions_generator.py run_ui) -------------------------------------------------
// At queueing, what feeds each linked seed and First / Last Frame socket, by prompt id: a run's pictures and seeds are shown while that is
// still the same (in memory only: after a reload, from the next run on).
const queuedUpstream = new Map();
const queuePrompt = api.queuePrompt;
api.queuePrompt = async function () {
	const at = {};
	for (const n of app.graph?._nodes ?? []) {
		if (n.type === NODE) at[n.id] = Object.fromEntries(n.inputs.filter((i) => isPlacedSocket(i.name) && i.link != null).map((i) => [i.name, upstreamOf(n.graph, i.link)]));
	}
	const res = await queuePrompt.apply(this, arguments);
	if (res?.prompt_id) {
		queuedUpstream.set(res.prompt_id, at);
		if (queuedUpstream.size > 32) queuedUpstream.delete(queuedUpstream.keys().next().value);
	}
	return res;
};
api.addEventListener("executed", ({ detail }) => {
	const node = app.graph?.getNodeById(detail?.node);
	if (node?.type !== NODE || !node._ntrg) return;
	const at = queuedUpstream.get(detail.prompt_id)?.[node.id] ?? {};
	const view = (f) => api.apiURL(`/view?${new URLSearchParams({ filename: f.filename, subfolder: f.subfolder, type: f.type })}`);
	for (const f of detail.output?.nexustools_frames ?? []) node._ntrg.run[f.socket] = { url: view(f), upstream: at[f.socket] ?? null, frames: f.frames, video: f.video };
	for (const s of detail.output?.nexustools_sounds ?? []) node._ntrg.run[s.socket] = { url: view(s), upstream: at[s.socket] ?? null, peaks: s.peaks, duration: s.duration };
	for (const x of detail.output?.nexustools_seeds ?? []) node._ntrg.runSeeds[x.socket] = { seed: x.seed, upstream: at[x.socket] ?? null };
	render(node);
});

// A linked image, copied at the previews' height once loaded (the full picture is not kept): a canvas, null while it loads, false when it
// could not be read. The render timer shows it once there.
const EXT_CACHE = 16;
const extImages = new Map();
function externalImage(url) {
	if (!extImages.has(url)) {
		extImages.set(url, null);
		const img = new Image();
		img.onload = () => {
			const c = document.createElement("canvas");
			c.height = FRAME_H;
			c.width = Math.max(1, Math.round((FRAME_H * img.naturalWidth) / img.naturalHeight));
			c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
			extImages.set(url, c);
			if (extImages.size > EXT_CACHE) extImages.delete(extImages.keys().next().value);
		};
		img.onerror = () => extImages.set(url, false);
		img.src = url;
	}
	return extImages.get(url);
}
// An input file's waveform, decoded once by Load Audio's own low-rate decoder (filePeaks: a peak per 10 ms, the samples not kept):
// {peaks, duration}; null while it loads, false when the browser could not read it.
const PEAKS_PER_S = 100;
const decodedPeaks = new Map();
function audioPeaks(url) {
	if (!decodedPeaks.has(url)) {
		decodedPeaks.set(url, null);
		filePeaks(url, url).then((p) => decodedPeaks.set(url, p), () => decodedPeaks.set(url, false));
		if (decodedPeaks.size > EXT_CACHE) decodedPeaks.delete(decodedPeaks.keys().next().value);
	}
	return decodedPeaks.get(url);
}

// An AUDIO known before a run as a slice of an input file: { name, start, end (null: the file's end), loop }, else null (known after a run
// only). Core Load Audio and VideoHelperSuite's Load Video from its first frame without a cap: the whole file. Load Audio - NexusTools:
// its one slice (knownSlice; several regions are known after a run only). Load Audio Pixaroma (its file and window in
// node.properties.loadAudioState, nodes/node_load_audio.py): from its start, the whole rest or its length (past the file's end: silence,
// or the file again with Loop) -- not while its seconds input is wired (that length is known at run time).
export function knownAudio(src) {
	if (src?.mode !== 0) return null;
	const value = (name) => src.widgets?.find((w) => w.name === name)?.value;
	const whole = (name) => (typeof name === "string" && name ? { name, start: 0, end: null, loop: false } : null);
	if (src.type === "LoadAudio") return whole(value("audio"));
	if (src.type === "VHS_LoadVideo") return value("skip_first_frames") === 0 && value("frame_load_cap") === 0 ? whole(value("video")) : null;
	if (src.type === "NexusTools_LoadAudio") {
		const slice = knownSlice(src);
		return slice && !slice.regions ? { ...slice, loop: false } : null;
	}
	if (src.type !== "PixaromaLoadAudio" || src.inputs?.find((i) => i.name === "seconds")?.link != null) return null;
	const st = src.properties?.loadAudioState;
	const file = whole(st?.file);
	if (!file) return null;
	const start = Math.max(0, Number(st.start) || 0);
	const length = st.whenUnwired === "length" ? Math.max(0, Number(st.length) || 0) : 0; // 0: the rest of the file
	return { ...file, start, end: length ? start + length : null, loop: st.whenShort === "loop" };
}

// The peaks of `known` (knownAudio) cut from its file's: {peaks, duration} of the slice -- silence past the file's end -- or null while
// decoding, false when unreadable, "loop" when it would run past the end with Loop (shown after a run).
function slicePeaks(known, file) {
	if (!file) return file;
	const end = known.end ?? file.duration;
	if (known.loop && end > file.duration + 1e-3) return "loop";
	const from = Math.round(known.start * PEAKS_PER_S);
	const to = Math.max(from, Math.round(end * PEAKS_PER_S));
	const peaks = new Float32Array(to - from);
	peaks.set(file.peaks.subarray(from, Math.min(to, file.peaks.length)));
	return { peaks, duration: Math.max(0, end - known.start) };
}
const allowedModes = (plan) => MODES_FOR[policyKey(plan.policy)];
// an Extend total: more than the region's `length` frames, at most MAX_FRAMES (nodes/region_plan.py check_settings)
export const validTotal = (total, length) => Number.isInteger(total) && total > length && total <= MAX_FRAMES;

// --- the plan, from the server --------------------------------------------------------------------------------------------------------
function refreshPlan(node) {
	const ui = node._ntrg;
	const lv = sourceLoadVideo(node);
	const query = lv && selectionQuery(lv);
	if (query) {
		query.outside_video = widgetOf(lv, "outside_video")?.value ?? "black";
		query.outside_audio = widgetOf(lv, "outside_audio")?.value ?? "mute";
		query.selection_mode = widgetOf(lv, "selection_mode")?.value === "replace" ? "replace" : "keep";
	}
	const key = JSON.stringify([lv?.id ?? null, query ?? null]);
	if (key === ui.planKey) return;
	ui.planKey = key;
	const token = ++ui.planToken;
	if (!lv) return setPlan(node, node.properties[PLAN_PROPERTY] ? { ...node.properties[PLAN_PROPERTY], offline: true } : { status: CONNECT });
	if (query === null) return setPlan(node, { lv, status: `Load Video #${lv.id}: the selection is set by connected seconds, known only at run time.` });
	if (!query.filename) return setPlan(node, { lv, status: `Load Video #${lv.id}: no video chosen.` });
	const params = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
	ui.asking = true; // render waits for the answer (see render)
	api.fetchApi(`${PLAN_PATH}?${params}`).then((res) => res.json()).catch(() => null).then((body) => {
		if (token !== ui.planToken) return; // a newer question
		setPlan(node, !body ? { lv, status: `Load Video #${lv.id}: the region plan could not be read.` } : body.error ? { lv, status: `Load Video #${lv.id}: ${body.error}` } : { lv, query, ...body });
	});
}

function setPlan(node, plan) {
	if (!plan.status && plan.targets) {
		if (!plan.mode) plan.status = `Load Video #${plan.lv.id}: no region drawn.`;
		else if (plan.mode === "merge") plan.status = `Load Video #${plan.lv.id}: MERGE leaves nothing to generate.`;
		else if (!plan.targets.length) plan.status = selectionOf(plan) === "replace" ? `Load Video #${plan.lv.id}: no region selected to replace.` : `Load Video #${plan.lv.id}: no part left to generate.`;
		else if (!allowedModes(plan).length) plan.status = `Load Video #${plan.lv.id} keeps both the picture and the sound of its regions (Video Keep + Audio Keep): nothing for H3 to make. Set its Video to Black or its Audio to Mute.`;
	}
	node._ntrg.plan = plan;
	node._ntrg.asking = false;
	if (plan.lv && plan.targets && !plan.status) {
		const { fps, frames, mode, selection_mode, policy, regions, targets } = plan;
		node.properties[PLAN_PROPERTY] = { fps, frames, mode, selection_mode, policy, regions, targets: targets.map((t) => ({ frames: t.frames })) };
	}
	const dropped = !!plan.targets && !plan.status && dropGone(node);
	const filled = !!plan.targets && !plan.status && fillModes(node);
	if (render(node) || dropped || filled) foldIntoCurrentStep();
}

// Every region shown has a mode: one with no settings yet (a Load Video just linked, a region just drawn) takes its first settings
// (newRegionSettings: the Default Mode), one whose mode the policy no longer allows goes back to Replace. Returns whether any changed.
function fillModes(node) {
	const plan = node._ntrg.plan;
	const s = readState(node);
	if (matchProblem(plan, s)) return false;
	const modes = allowedModes(plan);
	let changed = false;
	for (const r of regionsOf(plan, s)) {
		const cfg = settingsFor(s, r.key, plan);
		if (cfg && modes.includes(cfg.mode)) continue;
		const fixed = cfg ? Object.assign(cfg, { mode: "replace", target_frames: null }) : newRegionSettings(plan, r, settingsOf(node));
		if (fixed.mode !== "replace" && r.b - r.a < MAX_FRAMES) fixed.target_frames = r.b - r.a + 1; // as edit(): a total starts at its smallest
		s.regions[r.key] = fixed;
		changed = true;
	}
	if (changed) writeState(node, s);
	return changed;
}

// --- region sections ------------------------------------------------------------------------------------------------------------------
function noSerialize(w) {
	w.serialize = false;
	w.options.serialize = false;
	return w;
}

const FOLDED = "nexustoolsFoldedRegions"; // keys of the regions folded to their header and socket rows
const keySet = (node, prop) => new Set(node.properties?.[prop] ?? []);
const seconds = (frames) => (frames / H3_FPS).toFixed(2);
const MODE_TITLES = {
	replace: "Replace: H3 makes the region again, at its own length",
	extend: "Extend: H3 makes Target Duration in place of the region",
};

function toggleKey(node, prop, key) {
	const keys = keySet(node, prop);
	keys.has(key) ? keys.delete(key) : keys.add(key);
	node.properties[prop] = [...keys];
	render(node);
	markChanged();
}

// the small rounded chevron that folds a region (or a list)
function chevron(title, toggle) {
	const c = el("span", "flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:14px;box-sizing:border-box;border:1px solid #3d4148;"
		+ "border-radius:7px;background:#26282c;color:#b9bec6;font-size:9px;line-height:1;cursor:pointer;");
	c.classList.add("ntrg-hit");
	c.title = title;
	c.addEventListener("pointerdown", (e) => e.stopPropagation());
	c.addEventListener("click", toggle);
	return c;
}

const row = (...children) => {
	const r = el("div", `flex:none;display:flex;align-items:center;gap:6px;height:${ROW.control}px;`);
	r.append(...children);
	return r;
};
const rowLabel = (text) => el("span", `flex:none;width:120px;color:${COLORS.dim};white-space:nowrap;`, text);
// the height of rows stacked with ROW.gap between them
const stack = (...heights) => heights.reduce((a, b) => a + b, 0) + (heights.length - 1) * ROW.gap;

// One piece of a region: each its own widget (PARTS), so that the sockets sit on their rows. A stacking context (z-index 0), so that the
// region's band, drawn once from the top piece behind the others (fitFrame), stays under every piece's content. The pieces leave the canvas
// every point that is not a control (the style below; the frontend's box around a widget sets its own inline, hence !important): a socket on
// a row is the canvas's to grab -- a link dragged off it, its menu.
const regionPiece = (edge) => {
	const piece = el("div", `position:relative;z-index:0;box-sizing:border-box;display:flex;flex-direction:column;gap:${ROW.gap}px;`
		+ `padding:${edge === "top" ? REGION_GAP + 4 : ROW.gap}px 15px ${edge === "bottom" ? 10 : 0}px;font:12px ${NATIVE_FONT};color:${COLORS.text};`);
	piece.className = "ntrg-piece";
	return piece;
};
document.head.append(el("style", "", ".dom-widget:has(> .ntrg-piece){pointer-events:none !important;}.ntrg-piece{pointer-events:none;user-select:none;}.ntrg-piece :is(button,input,textarea,.ntrg-hit){pointer-events:auto;}.ntrg-piece textarea{user-select:text;}"));

// The band behind a region: from its top piece to the bottom of its last one, as the renderer laid them out (it puts its own space
// between widgets, and keeps a linked socket's row). Measured on the page: a piece not shown keeps the last height.
function fitFrame(set) {
	const top = set.top.root.getBoundingClientRect();
	const k = top.height / set.top.root.offsetHeight; // the canvas zoom
	if (k > 0) set.top.frame.style.height = `${(set.bottom.root.getBoundingClientRect().bottom - top.top) / k - REGION_GAP}px`;
}

// The lit buttons' color: the node's Buttons Color (--ntrg-accent on each of its pieces: paintButtonColor), else the NexusTools Default
// Color (a CSS variable: a change of the setting repaints them at once, nothing redrawn)
const BUTTON_ACCENT = `var(--ntrg-accent, ${ACCENT})`;
// The color on every piece of the node: the ⚙ panel's draft while it is open (ui.previewColor, never saved), else the saved one.
function paintButtonColor(node) {
	const ui = node._ntrg;
	const color = ui.previewColor !== undefined ? ui.previewColor : settingsOf(node).button_color;
	for (const root of [ui.status, ...[...ui.sets.values()].flatMap((set) => PARTS.map((part) => set[part].root))]) {
		if (color) root.style.setProperty("--ntrg-accent", color);
		else root.style.removeProperty("--ntrg-accent");
	}
}

// [a | b | c] in Load Video's Keep | Replace style, the chosen one lit in the node's button color. `items`: [[value, text, title]].
function segmented(items, pick, css = "flex:1 1 0;") {
	const group = el("span", `${css}min-width:0;display:flex;`);
	const buttons = {};
	items.forEach(([value, text, title], i) => {
		const radius = i === 0 ? "4px 0 0 4px" : i === items.length - 1 ? "0 4px 4px 0" : "0";
		const b = button(text, title, `flex:1 1 0;min-width:0;border-radius:${radius};${i ? "border-left:0;" : ""}font:12px ${NATIVE_FONT};`);
		b.addEventListener("click", () => !b.disabled && pick(value));
		buttons[value] = b;
		group.append(b);
	});
	return { el: group, buttons };
}

function paintSegmented(seg, value, allowed) {
	for (const [v, b] of Object.entries(seg.buttons)) {
		const on = v === value;
		const off = !allowed(v);
		Object.assign(b.style, { background: on ? BUTTON_ACCENT : "#222", color: on ? "#111" : TIMELINE_COLORS.text, borderColor: on ? BUTTON_ACCENT : "#4a4a4a",
			opacity: off ? "0.35" : "", cursor: off ? "not-allowed" : "pointer" });
		b.disabled = off;
	}
}

// A First Frame / Last Frame panel: what the region uses there, short ("Last · Original #145"; its title says it in full), and the picture (or
// why there is none).
function anchorPanel() {
	const root = el("div", "flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:2px;");
	const label = el("span", "min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;");
	const head = el("div", `flex:none;display:flex;height:${ROW.label}px;line-height:${ROW.label}px;`);
	head.append(label);
	const frame = el("div", `flex:none;position:relative;height:${ROW.panel}px;border-radius:4px;background:#141518;overflow:hidden;`);
	const canvas = el("canvas", "position:absolute;inset:0;width:100%;height:100%;display:none;");
	const note = el("div", `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 8px;text-align:center;color:${COLORS.dim};`);
	frame.append(canvas, note);
	root.append(head, frame);
	return { root, head, label, frame, canvas, note, drawn: null };
}

// A timeline (timelineBar): the bar, and under it this region's place and the video's length, in output and source time.
function timeline() {
	const bar = el("div", `flex:none;position:relative;height:${ROW.bar}px;border-radius:2px;background:#4b4f56;`);
	bar.classList.add("ntrg-hit"); // its title
	const scale = el("div", `flex:none;display:flex;justify-content:space-between;gap:8px;height:${ROW.scale}px;line-height:${ROW.scale}px;color:${COLORS.dim};font-variant-numeric:tabular-nums;white-space:nowrap;`);
	const place = el("span", "min-width:0;overflow:hidden;text-overflow:ellipsis;");
	const end = el("span", "flex:none;");
	scale.append(place, end);
	return { bar, scale, place, end };
}

// The region's top: the header (its fold chevron at the right), the First / Last Frame previews and its timeline.
function regionTop(node, key) {
	const root = regionPiece("top");
	// recessed: darker than the node, shadowed under its top edge, lit along its bottom one -- no side edges, never across a socket
	const frame = el("div", `position:absolute;z-index:-1;left:0;right:0;top:${REGION_GAP}px;background:#00000038;`
		+ "box-shadow:inset 0 2px 0 #00000080,inset 0 8px 10px -6px #000000b0,inset 0 -1px 0 #ffffff26;pointer-events:none;");
	const header = el("div", `flex:none;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:${ROW.header}px;`);
	const title = el("span", "flex:none;font-weight:700;font-size:14px;");
	const time = el("span", "flex:none;font-variant-numeric:tabular-nums;");
	const summary = el("span", `flex:1 1 0;min-width:0;text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:${COLORS.dim};`);
	const fold = chevron("Fold or unfold this region (its sockets stay on their rows)", () => toggleKey(node, FOLDED, key));
	header.append(title, time, summary, fold);
	const first = anchorPanel();
	const last = anchorPanel();
	const previews = el("div", "flex:none;display:flex;gap:6px;");
	previews.append(first.root, last.root);
	const line = timeline();
	root.append(frame, header, previews, line.bar, line.scale);
	return { root, frame, title, time, summary, fold, first, last, previews, timeline: line };
}

const promptHeight = (node, key) => node.properties[PROMPT_HEIGHTS]?.[key] ?? PROMPT_H.initial;

// The prompt box (its socket takes an external STRING instead: the frontend then hides this piece) and the grip that sets its height.
function regionPrompt(node, key) {
	const root = regionPiece("");
	const box = document.createElement("textarea");
	box.placeholder = "H3 prompt of this region";
	box.spellcheck = false;
	box.style.cssText = `flex:none;box-sizing:border-box;width:100%;margin:0;padding:4px 6px;resize:none;overflow-y:auto;border:1px solid #3d4148;border-radius:4px 4px 0 0;background:#26282c;color:${COLORS.text};font:12px/16px ${NATIVE_FONT};`;
	box.addEventListener("input", () => edit(node, key, { prompt: box.value }, false)); // saved as typed; one Undo step when it is left
	box.addEventListener("change", markChanged);
	box.addEventListener("wheel", (e) => box.scrollHeight > box.clientHeight && e.stopPropagation()); // scrolls the text, not the canvas
	const grip = el("div", `flex:none;height:${PROMPT_H.grip}px;margin-top:-${ROW.gap}px;box-sizing:border-box;border:1px solid #3d4148;border-top:0;border-radius:0 0 4px 4px;background:#2d3036;cursor:ns-resize;display:flex;align-items:center;justify-content:center;`);
	grip.append(el("span", "width:28px;height:2px;border-radius:1px;background:#6b717b;pointer-events:none;"));
	grip.title = "Drag to make the prompt box taller or shorter";
	grip.classList.add("ntrg-hit");
	grip.addEventListener("pointerdown", (e) => {
		e.stopPropagation();
		e.preventDefault();
		grip.setPointerCapture(e.pointerId);
		const from = e.clientY;
		const start = promptHeight(node, key);
		const move = (m) => {
			const h = Math.round(Math.min(PROMPT_H.max, Math.max(PROMPT_H.min, start + (m.clientY - from) / (app.canvas.ds.scale || 1))));
			node.properties[PROMPT_HEIGHTS] = { ...node.properties[PROMPT_HEIGHTS], [key]: h };
			render(node);
		};
		grip.addEventListener("pointermove", move);
		grip.addEventListener("lostpointercapture", () => {
			grip.removeEventListener("pointermove", move);
			markChanged();
		}, { once: true });
	});
	const label = el("span", `flex:none;height:${ROW.label}px;line-height:${ROW.label}px;color:${COLORS.dim};`, "Prompt");
	root.append(label, box, grip);
	return { root, label, box, grip };
}

// Mode, Target Duration, Last Frame Anchor and Continue.
function regionControls(node, key) {
	const root = regionPiece("");
	const mode = segmented(Object.keys(MODE_LABEL).map((m) => [m, MODE_LABEL[m], MODE_TITLES[m]]), (m) => edit(node, key, { mode: m }));
	const slider = document.createElement("input");
	slider.type = "range";
	slider.step = "1"; // whole frames
	slider.style.cssText = "flex:1 1 0;min-width:0;margin:0;cursor:pointer;";
	const field = document.createElement("input");
	field.type = "number";
	field.step = String(1 / H3_FPS); // the arrows move one frame
	field.style.cssText = `flex:none;box-sizing:border-box;width:62px;height:20px;padding:0 3px;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:${COLORS.text};font:12px ${NATIVE_FONT};text-align:right;`;
	for (const x of [slider, field]) x.addEventListener("pointerdown", (e) => e.stopPropagation());
	slider.addEventListener("input", () => { field.value = seconds(+slider.value); });
	slider.addEventListener("change", () => setTarget(node, key, +slider.value, null));
	field.addEventListener("change", () => {
		const s = parseFloat(field.value);
		if (!Number.isFinite(s)) return render(node); // the saved value comes back
		const frames = Math.round(s * H3_FPS);
		setTarget(node, key, frames, Math.abs(frames / H3_FPS - s) > 1e-6 ? s : null);
	});
	const anchor = segmented([["off", "Off", "No end anchor"], ["on", "On", "End the clip on the original frame right after this region (Extend: after the whole Target Duration)"]],
		(v) => edit(node, key, { end_anchor: v === "on" }), "flex:none;width:96px;");
	const cont = segmented([["off", "Off", "H3 starts from the original frame right before this region"],
		["on", "On", "H3 starts from the 5 original frames right before this region, so it continues their motion; the Last Frame Anchor stays your choice"]],
		(v) => edit(node, key, { continue: v === "on" }), "flex:none;width:96px;");
	root.append(row(rowLabel("Mode"), mode.el), row(rowLabel("Target Duration"), slider, field, el("span", `flex:none;color:${COLORS.dim};`, "s")), row(rowLabel("Last Frame Anchor"), anchor.el),
		row(rowLabel("Continue"), cont.el));
	return { root, mode, slider, field, anchor, cont };
}

// Seed and New Seed, and on the row the socket region_<key>_seed (a plain INT input, placedSocketPosition) that takes an external INT instead:
// the field then shows that seed where it is known and edits nothing; the saved seed is kept.
function regionSeed(node, key) {
	const root = regionPiece("");
	const seed = document.createElement("input");
	seed.type = "number";
	seed.step = "1";
	seed.min = "0";
	seed.max = String(MAX_SEED);
	seed.style.cssText = `flex:1 1 0;min-width:0;box-sizing:border-box;height:20px;padding:0 3px;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:${COLORS.text};font:12px ${NATIVE_FONT};text-align:right;font-variant-numeric:tabular-nums;`;
	seed.addEventListener("pointerdown", (e) => e.stopPropagation());
	seed.addEventListener("change", () => {
		const refusal = seedRefusal(seed.value);
		if (refusal) { // the saved seed comes back (render leaves a focused field alone)
			app.extensionManager.toast.add({ severity: "warn", summary: "Regions Generator", detail: `${refusal} The region keeps its seed.`, life: 6000 });
			seed.blur();
			return render(node);
		}
		edit(node, key, { seed: Number(seed.value) });
	});
	const reseed = button("New Seed", "Give this region another random seed: its next Run makes a new clip (the clips of earlier seeds are kept, and come back with their seed)", `flex:none;padding:0 8px;font:12px ${NATIVE_FONT};`);
	reseed.addEventListener("click", () => edit(node, key, { seed: newSeed() }));
	const line = row(rowLabel("Seed"), seed, reseed);
	line.style.position = "relative";
	line.prepend(el("span", `position:absolute;left:0;top:0;width:1px;height:100%;anchor-name:${anchorName(node, socketName(key, "seed"))};`));
	root.append(line);
	return { root, seed, reseed };
}

const anchorName = (node, socket) => `--ntrg${node._ntrg.uid}-${socket}`;

// First Frame and Last Frame image: on each row its socket (placedSocketPosition, socketStyle), the linked image's thumbnail -- veiled red
// when the region does not use it -- and its own Off | On; what the region does with it is said in its messages.
function regionFrames(node, key) {
	const root = regionPiece("");
	const rows = {};
	for (const which of FRAMES) {
		const line = el("div", `flex:none;position:relative;display:flex;align-items:center;gap:6px;height:${ROW.frame}px;`);
		line.append(el("span", `position:absolute;left:0;top:0;width:1px;height:100%;anchor-name:${anchorName(node, socketName(key, which))};`));
		const frame = el("div", "flex:none;position:relative;width:48px;height:28px;box-sizing:border-box;border:1px solid #3d4148;border-radius:3px;background:#141518;overflow:hidden;");
		frame.classList.add("ntrg-hit"); // its title
		const canvas = el("canvas", "position:absolute;inset:0;width:100%;height:100%;display:none;");
		const note = el("div", `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:${COLORS.dim};font-size:11px;`);
		const unused = el("div", "position:absolute;inset:0;background:rgba(220,60,60,0.4);");
		frame.append(canvas, note, unused);
		const name = which === "first_frame" ? "First Frame" : "Last Frame";
		const toggle = segmented([["off", "Original", `The original frame as the ${name}`], ["on", "External", `The image linked to this row's socket as the ${name}, in place of the original frame`]],
			(v) => edit(node, key, { [`${which}_on`]: v === "on" }), "flex:none;width:136px;");
		line.append(rowLabel(name), frame, toggle.el);
		root.append(line);
		rows[which] = { frame, canvas, note, unused, toggle, drawn: null };
	}
	return { root, rows };
}

// The References header, a row per reference socket (refSockets, made again when those change: paintRefs) and, under them, the count of
// connected references.
function regionRefs() {
	const root = regionPiece("");
	const head = el("div", `flex:none;display:flex;align-items:center;height:${ROW.control}px;font-weight:600;`, "References");
	const list = el("div", `display:flex;flex-direction:column;gap:${ROW.gap}px;`);
	const count = el("div", `flex:none;height:${ROW.line}px;line-height:${ROW.line}px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:${COLORS.dim};font-variant-numeric:tabular-nums;`);
	root.append(head, list, count);
	return { root, head, list, count, rows: new Map() };
}

// One reference row: its socket's anchor, its label ("Image 2": its H3 tag's number), its picture (image; video: its first frame, Play on it
// when a playable file is known) or its waveform and Play / Pause (audio, soundtrack), its file's name or length, and once connected its
// Off | On switch (setRefOn). `body`: what an Off reference shows subdued.
function refRow(node, name) {
	const what = REF_SOCKET.exec(name)[2];
	const line = el("div", `flex:none;position:relative;display:flex;align-items:center;gap:6px;height:${ROW.frame}px;`);
	line.append(el("span", `position:absolute;left:0;top:0;width:1px;height:100%;anchor-name:${anchorName(node, name)};`));
	const row = { node, name, what, line, label: rowLabel(""), info: el("span", `flex:1 1 0;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:${COLORS.dim};`), drawn: null };
	row.label.style.width = "84px";
	row.body = el("div", "flex:1 1 0;min-width:0;display:flex;align-items:center;gap:6px;");
	row.toggle = segmented([["off", "Off", "Keep the cable, but leave this reference out of H3"], ["on", "On", "Send this reference to H3"]],
		(v) => setRefOn(node, name, v === "on"), "flex:none;width:64px;");
	line.append(row.label, row.body, row.toggle.el);
	if (what === "ref_video_audio") Object.assign(row.label.style, { boxSizing: "border-box", paddingLeft: "14px" }); // under its video
	if (what.endsWith("audio")) {
		row.wave = el("canvas", "flex:1 1 0;min-width:0;height:24px;border-radius:3px;");
		row.play = button("▶", "Play / Pause", `flex:none;width:28px;padding:0;font:12px ${NATIVE_FONT};`);
		row.play.addEventListener("click", () => togglePlay(node, row));
		row.info.style.flex = "none";
		row.body.append(row.wave, row.play, row.info);
		return row;
	}
	row.frame = el("div", "flex:none;position:relative;width:48px;height:28px;box-sizing:border-box;border:1px solid #3d4148;border-radius:3px;background:#141518;overflow:hidden;");
	row.frame.classList.add("ntrg-hit"); // its title, Play
	row.canvas = el("canvas", "position:absolute;inset:0;width:100%;height:100%;display:none;");
	row.note = el("div", `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:${COLORS.dim};font-size:11px;`);
	row.frame.append(row.canvas, row.note);
	if (what === "ref_video") {
		row.badge = el("div", "position:absolute;inset:0;display:none;align-items:center;justify-content:center;color:#fff;font-size:13px;text-shadow:0 0 3px #000,0 0 6px #000;cursor:pointer;", "▶");
		row.frame.append(row.badge);
		row.frame.addEventListener("click", () => togglePlay(node, row));
	}
	row.body.append(row.frame, row.info);
	return row;
}

// An audio row's waveform (row.sound: {peaks, duration} of what it plays, or the message row.waveMsg), with the playhead while it is the
// node's player -- playing or paused -- at its place in the slice. Drawn again only, never decoded again.
function paintSound(row) {
	const p = row.node._ntrg.player;
	const at = p?.row === row ? Math.max(0, p.media.currentTime - (p.from ?? 0)) : null;
	const { sound } = row;
	paintWaveform(row.wave, { peaks: sound ? sound.peaks : null, gain: sound ? peaksGain(sound.peaks) : 1, duration: sound?.duration, regions: [],
		color: waveformColor(null), playhead: sound?.duration ? (at == null ? null : Math.min(at, sound.duration)) : null, message: row.waveMsg });
}
// While an audio plays: its playhead each frame, until it pauses or stops (stopPlayer cancels it).
function tick(ui) {
	const p = ui.player;
	if (!p?.row.wave) return;
	paintSound(p.row);
	p.raf = p.media.paused ? null : requestAnimationFrame(() => tick(ui));
}

// One reference plays at a time per node, in its row (a video in its thumbnail); Play again pauses it, a third time goes on. row.playable:
// { url, from, to (null: the file's end), key } -- the slice H3 gets; none, no Play. A file the browser cannot play is said on its row.
function togglePlay(node, row) {
	const ui = node._ntrg;
	if (ui.player?.row === row) {
		const { media } = ui.player;
		media.paused ? media.play().catch(() => failPlay(node, row)) : media.pause();
		return paintPlay(row, !media.paused);
	}
	stopPlayer(ui);
	const spec = row.playable;
	if (!spec) return;
	row.playFailed = null;
	const media = row.wave ? new Audio() : el("video", "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;");
	media.preload = "auto";
	media.src = spec.url;
	if (!row.wave) row.frame.insertBefore(media, row.badge);
	if (spec.from) media.addEventListener("loadedmetadata", () => { media.currentTime = spec.from; }, { once: true });
	media.addEventListener("timeupdate", () => {
		if (spec.to != null && media.currentTime >= spec.to) return stopPlayer(ui);
		if (row.wave && ui.player?.media === media) paintSound(row); // (where frames are throttled -- a hidden tab -- the playhead still moves)
	});
	media.addEventListener("ended", () => stopPlayer(ui));
	media.addEventListener("error", () => failPlay(node, row));
	media.addEventListener("playing", () => ui.player?.media === media && !ui.player.raf && tick(ui));
	media.addEventListener("pause", () => ui.player?.media === media && paintSound(row));
	ui.player = { media, row, key: spec.key, from: spec.from, raf: null };
	media.play().catch((e) => e?.name !== "AbortError" && failPlay(node, row));
	paintPlay(row, true);
}
function failPlay(node, row) {
	if (node._ntrg.player?.row === row) stopPlayer(node._ntrg);
	row.playFailed = row.playable?.key ?? null;
	render(node);
}
function stopPlayer(ui) {
	if (!ui.player) return;
	const { media, row, raf } = ui.player;
	ui.player = null;
	if (raf) cancelAnimationFrame(raf);
	media.pause();
	media.removeAttribute("src");
	media.load(); // aborts a download still running: a retired element must not hold a connection
	media.remove();
	paintPlay(row, false);
	if (row.wave) paintSound(row); // no playhead
}
function paintPlay(row, playing) {
	if (row.play) row.play.textContent = playing ? "⏸" : "▶";
	if (row.badge) row.badge.textContent = playing ? "⏸" : "▶";
}

// The region's messages (only what needs the user: errors, warnings): the band's bottom.
function regionBottom() {
	const root = regionPiece("bottom");
	const messages = el("div", `display:flex;flex-direction:column;gap:2px;line-height:${ROW.line}px;white-space:normal;overflow-wrap:anywhere;`);
	root.append(messages);
	return { root, messages };
}

// shown with its own display (flex, block), or not at all
const show = (e, on) => {
	e.dataset.display ??= e.style.display || "block";
	e.style.display = on ? e.dataset.display : "none";
};

function setTarget(node, key, frames, typed) {
	const set = node._ntrg.sets.get(key);
	if (set) set.typed = typed; // seconds typed between two frames: said under the region, never hidden
	edit(node, key, { target_frames: frames });
}

// A region's widgets (PARTS). Its prompt socket is a widget input on its piece, its seed and First / Last Frame sockets plain inputs placed on
// their rows (PLACED): rebuild adds them once the region is known (configure makes the widgets of saved sockets before the saved inputs come
// back: adding sockets there would shift them).
function createSection(node, r) {
	const set = { key: r.key, top: regionTop(node, r.key), prompt: regionPrompt(node, r.key), controls: regionControls(node, r.key), seed: regionSeed(node, r.key), frames: regionFrames(node, r.key),
		refs: regionRefs(), bottom: regionBottom(), placed: PLACED.map((what) => socketName(r.key, what)), refNames: [], refsHead: true,
		typed: null, height: Object.fromEntries(PARTS.map((p) => [p, p === "top" ? ROW.header + 2 : 0])) };
	set.all = PARTS.map((part) => {
		const w = noSerialize(node.addDOMWidget(socketName(r.key, part), "div", set[part].root, { serialize: false, margin: 0, getMinHeight: () => set.height[part], getMaxHeight: () => set.height[part] }));
		w.computeSize = (width) => [width, set.height[part]]; // margin 0: the piece's height is its rows' (the default takes 16 px)
		return w;
	});
	set.sockets = [[set.all[1], "STRING", "Prompt", "This region's H3 prompt. Its socket takes a STRING from another node instead."]];
	for (const [w, , label, tooltip] of set.sockets) Object.assign(w, { label, tooltip }).options.tooltip = tooltip; // label: Vue Nodes' row for a linked socket
	return set;
}

// labelled when made: Vue Nodes do not redraw a label changed later (render keeps it up to date for the classic canvas). A placed socket's
// label is blank: its row names it, right beside it.
function addSockets(node, set, index) {
	for (const [w, type] of set.sockets) if (!node.inputs.some((i) => i.name === w.name)) node.addInput(w.name, type, { widget: { name: w.name }, label: `region ${index} prompt` });
	for (const name of set.placed) if (!node.inputs.some((i) => i.name === name)) node.addInput(name, name.endsWith("_seed") ? "INT" : "IMAGE", { label: " " });
	syncRefs(node, set);
}

// A region's reference sockets made as refSockets says: the ones it shows added, the unlinked ones it no longer shows removed (a linked one
// is never removed here). Returns whether the inputs changed.
function syncRefs(node, set) {
	const linked = (name) => node.inputs.find((i) => i.name === name)?.link != null;
	const want = refSockets(set.key, linked);
	const prefix = socketName(set.key, "ref_");
	let changed = false;
	for (let i = node.inputs.length - 1; i >= 0; i--) {
		const { name, link } = node.inputs[i];
		if (name.startsWith(prefix) && REF_SOCKET.test(name) && link == null && !want.includes(name)) {
			node.removeInput(i);
			changed = true;
		}
	}
	for (const name of want) {
		if (node.inputs.some((i) => i.name === name)) continue;
		node.addInput(name, refType(name), { label: " " });
		changed = true;
	}
	set.refNames = want;
	set.placed = [...PLACED.map((what) => socketName(set.key, what)), ...want];
	return changed;
}
const socketNames = (set) => [...set.sockets.map(([w]) => w.name), ...set.placed];

function dropSocket(node, name) {
	const i = node.inputs.findIndex((x) => x.name === name);
	if (i >= 0 && node.inputs[i].link == null) node.removeInput(i);
}

// A region's settings when they are first made (its first edit), from the node's settings: its Default Mode where the policy allows it (else
// the first mode it does), the Last Frame Anchor where the region can have one, and its seed -- drawn now when Random, never at a run.
export function newRegionSettings(plan, r, settings) {
	const modes = allowedModes(plan);
	const mode = modes.includes(settings.default_mode) ? settings.default_mode : modes[0];
	return { mode, target_frames: null, end_anchor: settings.end_anchor && anchorAllowed(plan, r, mode), prompt: "",
		seed: settings.seed === "random" ? newSeed() : settings.seed, selection: selectionOf(plan) };
}

// `mark`: the edit is its own Undo step now (typing marks it once, when the box is left)
function edit(node, key, patch, mark = true) {
	const plan = node._ntrg.plan;
	const s = readState(node);
	const r = regionsOf(plan, s).find((x) => x.key === key);
	if (!r) return;
	const cfg = settingsFor(s, key, plan) ?? newRegionSettings(plan, r, settingsOf(node));
	Object.assign(cfg, patch);
	if (patch.continue === false) delete cfg.continue; // Off is no key: the region's clip key stays the one it had before Continue
	if (patch.continue) cfg.end_anchor = true;
	if (patch.mode === "replace") cfg.target_frames = null;
	const length = r.b - r.a; // a mode with a total starts at its smallest, whole frames: never on an error; a total already set is kept
	if (cfg.mode !== "replace" && cfg.target_frames == null && length < MAX_FRAMES) cfg.target_frames = length + 1;
	if (!("target_frames" in patch)) node._ntrg.sets.get(key).typed = null;
	s.regions[key] = cfg;
	writeState(node, s);
	render(node);
	if (mark) markChanged();
}


// The region sections, in order; only when the list or the folded ones change (typing keeps its textarea). Without a plan (none saved, a
// Load Video status), the sections are kept hidden: a linked prompt or seed is not dropped while Load Video is being read.
function rebuild(node, regions, known) {
	const ui = node._ntrg;
	for (const [key, set] of ui.sets) {
		if (!known || regions.some((r) => r.key === key)) continue;
		for (const w of set.all) node.removeWidget(w);
		for (const name of socketNames(set)) dropSocket(node, name);
		ui.sets.delete(key);
	}
	for (const r of regions) {
		if (!ui.sets.has(r.key)) ui.sets.set(r.key, createSection(node, r));
		addSockets(node, ui.sets.get(r.key), r.index);
	}
	const shown = regions.map((r) => r.key);
	const kept = [...ui.sets.keys()].filter((k) => !shown.includes(k));
	node.widgets.splice(0, node.widgets.length, widgetOf(node, "regions_state"), ui.statusWidget, ...shown.flatMap((k) => ui.sets.get(k).all), ui.footerWidget,
		...kept.flatMap((k) => ui.sets.get(k).all));
	// never options.hidden = w.hidden: from 1.55 a linked widget reads hidden (by its connection), and that copy would keep it hidden once unlinked
	for (const [key, set] of ui.sets) {
		const hidden = !shown.includes(key);
		for (const w of set.all) w.hidden = w.options.hidden = hidden;
	}
}

// --- the First / Last Frame previews: the source's own frames, decoded by the browser ---------------------------------------------------
// One hidden <video> per file, on the same /view URL as Load Video's player (the browser's cache serves it): it seeks to each frame a
// preview shows, one at a time, and copies it into a canvas. The copies are kept (FRAME_CACHE at most, the oldest dropped) so a frame is
// decoded once while it is kept; the server is asked nothing else. A frame not decoded yet, or not there, is never replaced by another.
const FRAME_H = 2 * ROW.panel; // the copy's height: sharp at the node's usual zooms
const FRAME_CACHE = 64;
const frameCache = new Map(); // "<url>|<frame>|<fps>" -> canvas; null while it is decoded; false when it could not be
const grabbers = new Map(); // url -> { video, queue, busy, aspect, failed, nodes }

function grabber(url) {
	let g = grabbers.get(url);
	if (g) return g;
	const video = document.createElement("video");
	video.muted = true;
	video.preload = "auto";
	g = { video, queue: [], busy: false, aspect: null, failed: false, nodes: new Set() };
	video.addEventListener("loadedmetadata", () => {
		g.aspect = video.videoWidth / video.videoHeight;
		pump(g);
	});
	video.addEventListener("error", () => {
		g.failed = true;
		g.queue.length = 0;
		repaint(g);
	});
	video.src = url;
	grabbers.set(url, g);
	return g;
}

function releaseGrabbers(node) {
	for (const [url, g] of grabbers) {
		g.nodes.delete(node);
		if (g.nodes.size) continue;
		g.video.removeAttribute("src");
		g.video.load();
		grabbers.delete(url);
	}
}

const repaint = (g) => { for (const n of g.nodes) render(n); };

async function pump(g) {
	if (g.busy || !g.aspect) return;
	g.busy = true;
	while (g.queue.length && !g.failed) {
		const { key, time } = g.queue.shift();
		let ok = false;
		const seeked = new Promise((done) => {
			g.video.addEventListener("seeked", () => { ok = true; done(); }, { once: true });
			setTimeout(done, 3000);
		});
		g.video.currentTime = time;
		await seeked;
		if (!ok) { // a seek that never ends: no picture for that frame, never the one the video was on
			frameCache.set(key, false);
			repaint(g);
			continue;
		}
		const c = document.createElement("canvas");
		c.height = FRAME_H;
		c.width = Math.round(c.height * g.aspect);
		c.getContext("2d").drawImage(g.video, 0, 0, c.width, c.height);
		frameCache.set(key, c);
		if (frameCache.size > FRAME_CACHE) frameCache.delete(frameCache.keys().next().value);
		repaint(g);
	}
	g.busy = false;
}

function sourceFrame(g, url, frame, fps) {
	const key = `${url}|${frame}|${fps}`;
	if (!frameCache.has(key)) {
		frameCache.set(key, null);
		g.queue.push({ key, time: (frame + 0.5) / fps }); // the middle of the frame: never the one before it
		pump(g);
	}
	return frameCache.get(key);
}

// Where the plan's output frame k sits in the file: k / fps, unless Load Video skips frames or starts at a set second (an offset the plan
// does not give): then no preview rather than a wrong one.
const offsetUnknown = (q) => !!(Number(q?.skip_first_frames) || Number(q?.start_seconds));
function frameSource(plan) {
	const { lv, query } = plan;
	if (!lv || !query?.filename || offsetUnknown(query)) return null;
	return { url: viewURL(query.filename), flip: flipTransform(!!widgetOf(lv, "flip_horizontal")?.value, !!widgetOf(lv, "flip_vertical")?.value) };
}

// A preview or thumbnail ({frame, canvas, note, drawn}) without a picture: `text` in its place.
function blank(panel, text) {
	panel.canvas.style.display = "none";
	panel.note.textContent = text;
	panel.drawn = null;
}

// `img` drawn to cover the panel, centered and cropped (`sig` names the picture: drawn again only when it or the panel's size changes).
function cover(panel, img, sig, transform = "") {
	const w = panel.frame.clientWidth;
	const h = panel.frame.clientHeight;
	if (!w || !h) return blank(panel, "");
	sig = `${sig}|${w}x${h}|${transform}`;
	if (panel.drawn === sig) return;
	const c = panel.canvas;
	c.width = Math.round(w * 2);
	c.height = Math.round(h * 2);
	const k = Math.max(c.width / img.width, c.height / img.height);
	c.getContext("2d").drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
	c.style.transform = transform;
	c.style.display = "block";
	panel.note.textContent = "";
	panel.drawn = sig;
}

// A First / Last Frame panel's label: `side` "First" | "Last", `what` "External" | "Original" | null (not used: `none` says why), the
// Original frame shown (null: none on that side). -> { text: "Last · Original #145", title: "Last Frame · Original · frame 145 · 4.83 s" }
export function anchorLabel(side, what, none, frame, fps) {
	const at = what === "Original" && frame != null;
	return { text: `${side} · ${what ?? "Off"}${at ? ` #${frame}` : ""}`, title: `${side} Frame · ${what ?? none}${at ? ` · frame ${frame} · ${(frame / fps).toFixed(2)} s` : ""}` };
}

// One panel: `frame` (an output frame, or null when the region has none on that side).
function paintPanel(panel, g, source, frame, fps, none) {
	if (frame == null) return blank(panel, none);
	if (!g) return blank(panel, "Preview not available");
	const img = sourceFrame(g, source.url, frame, fps);
	if (img === false) return blank(panel, "Preview not available");
	if (!img) return blank(panel, ""); // being decoded: dark until it is there
	cover(panel, img, `${source.url}|${frame}`, source.flip);
}

// The original frame right before the region (First Frame) and right after it (Last Frame) -- or the linked image the region uses in its
// place (`ext`, by FRAMES: {active, url, picture}) -- labelled with what H3 gets there: External, Original and the frame shown, or, dimmed,
// Off (no First Frame / no end anchor); the label's title in full ("First Frame · Not used", the frame's time). `used`: by FRAMES, whether
// the region has that anchor. Returns a note when the previews cannot be shown.
function paintPreviews(node, set, plan, r, ext, used) {
	const { first, last } = set.top;
	const fps = plan.fps[0] / plan.fps[1];
	const source = frameSource(plan);
	const g = source && grabber(source.url);
	if (g) g.nodes.add(node);
	const usable = g && !g.failed ? g : null;
	const sides = [[first, "first_frame", "First", "Not used", r.a > 0 ? r.a - 1 : null], [last, "last_frame", "Last", "Disabled", r.b < plan.frames ? r.b : null]];
	for (const [panel, which, side, none, frame] of sides) {
		const what = ext[which].active ? "External" : used[which] ? "Original" : none;
		const { text, title } = anchorLabel(side, what === none ? null : what, none, frame, fps);
		panel.label.textContent = text;
		panel.head.title = title;
		panel.frame.style.opacity = used[which] ? "" : "0.35";
	}
	const linked = (panel, e) => {
		if (e.picture) cover(panel, e.picture, `ext|${e.url}`);
		else blank(panel, e.picture === false ? "The linked image could not be read" : e.url ? "" : "Linked image: shown after a Run");
	};
	if (ext.first_frame.active) linked(first, ext.first_frame);
	else paintPanel(first, usable, source, r.a > 0 ? r.a - 1 : null, fps, "No frame before this region");
	if (ext.last_frame.active) linked(last, ext.last_frame);
	else paintPanel(last, usable, source, r.b < plan.frames ? r.b : null, fps, "No frame after this region");
	if (g?.failed) return "No previews: the browser could not read this video.";
	return !source && offsetUnknown(plan.query) ? "No previews: Load Video skips frames or starts later, so their place in the file is not known here." : null;
}

// --- the timeline: the Assembler's video, in output time (region_plan.layout, regions_assembler.assemble) ---------------------------
// Each region at its total (Replace, or a Target Duration not valid: its own length), after the regions before it at theirs: {spans: [{r,
// mode, at: its first output frame, n: its own frames, total}], frames: the output's length, source: the source's}.
export function outputLayout(plan, state, regions) {
	let shift = 0;
	const spans = regions.map((r) => {
		const c = settingsFor(state, r.key, plan);
		const n = r.b - r.a;
		const mode = c?.mode ?? "replace";
		const total = mode !== "replace" && validTotal(c.target_frames, n) ? c.target_frames : n;
		const span = { r, mode, at: r.a + shift, n, total };
		shift += total - n;
		return span;
	});
	return { spans, frames: plan.frames + shift, source: plan.frames };
}

// Where a region's frames lie in the output: its own n frames, then the time Extend adds (Extend's clip is all generated: its first n frames
// stand where the region's were, the rest is added).
export const spanParts = (s) => ({ own: [s.at, s.at + s.n], added: s.total > s.n ? [s.at + s.n, s.at + s.total] : null });

// `layout` on a bar, in output time: the source's untouched frames grey; each region's own frames in the selection's color (Replace
// orange, else the waveform color) -- filled where H3 makes them again, outlined where the video keeps them; the time Extend adds hatched.
// `focus`: that region lit, the others dimmed.
function timelineBar(bar, plan, layout, focus) {
	const sig = JSON.stringify([layout.spans.map((s) => [s.at, s.n, s.total, s.mode]), layout.frames, focus, plan.policy.video, selectionOf(plan)]);
	if (bar.dataset.sig === sig) return;
	bar.dataset.sig = sig;
	const color = selectionOf(plan) === "replace" ? REPLACE_COLOR : waveformColor(null);
	const pct = (f) => `${(100 * f) / layout.frames}%`;
	const box = ([from, to], css) => el("div", `position:absolute;top:0;bottom:0;left:${pct(from)};width:${pct(to - from)};box-sizing:border-box;${css}`);
	const parts = [];
	for (const s of layout.spans) {
		const lit = s.r.key === focus;
		const dim = lit ? "" : "opacity:0.4;";
		const { own, added } = spanParts(s);
		parts.push(box(own, plan.policy.video === "black" ? `background:${color};${dim}` : `border:1px solid ${color};${dim}`));
		if (added) parts.push(box(added, `background:${hatched(EXTEND_COLOR)};${dim}`));
	}
	bar.replaceChildren(...parts);
}

// A region's timeline: the bar, its place in the output and in the source, the output's length and the source's.
function paintTimeline(line, plan, layout, key) {
	const s = layout.spans.find((x) => x.r.key === key);
	const fps = plan.fps[0] / plan.fps[1];
	const t = (frames) => (frames / fps).toFixed(2);
	timelineBar(line.bar, plan, layout, key);
	const added = s.total - s.n;
	line.place.textContent = `${t(s.at)}–${t(s.at + s.total)} s${added ? ` · +${t(added)} s` : ""}`;
	line.end.textContent = layout.frames === layout.source ? `${t(layout.frames)} s` : `${t(layout.frames)} s (source ${t(layout.source)} s)`;
	line.bar.title = `Region #${s.r.index}: source ${t(s.r.a)}–${t(s.r.b)} s, output ${t(s.at)}–${t(s.at + s.total)} s of ${t(layout.frames)} s`
		+ (added ? ` -- Extend adds ${t(added)} s (hatched)` : "")
		+ ". Grey: the source kept as it is; the other regions dimmed, at their place in the output.";
}

// A region's reference rows (one per socket refSockets shows, made again when those change) painted from what feeds each: "Image 2" for its
// tag <Picture 2> (in the label's title), then a file loader's file before a run (Load Image's picture and file name; Load Video's first
// frame, playable; an audio known as a slice of a file -- knownAudio -- its waveform, playable), else what the last run got while what
// feeds it is unchanged (picture, a video's length and kind, an audio's waveform and small copy) -- never a picture, name or sound that
// might not be what H3 gets: "Run" / "After Run" until then, and no Play. A connected reference has its Off | On switch: Off keeps its
// preview and Play, subdued, without a number (H3 numbers the effective ones). The line under the rows counts the slots in use.
// Returns the region's reference messages.
const REF_KIND = { ref_image: "Image", ref_video: "Video", ref_audio: "Audio", ref_video_audio: "Soundtrack" };
function paintRefs(node, set) {
	const ui = node._ntrg;
	const { refs } = set;
	const input = (name) => node.inputs.find((i) => i.name === name);
	const linked = (name) => input(name)?.link != null;
	if (refs.list.dataset.sig !== set.refNames.join()) {
		refs.list.dataset.sig = set.refNames.join();
		if (ui.player && refs.rows.get(ui.player.row.name) === ui.player.row && !set.refNames.includes(ui.player.row.name)) stopPlayer(ui);
		refs.rows = new Map(set.refNames.map((name) => [name, refs.rows.get(name) ?? refRow(node, name)]));
		refs.list.replaceChildren(...[...refs.rows.values()].map((row) => row.line));
	}
	const off = new Set(readState(node).refs_off[set.key] ?? []);
	const switchedOff = (name) => off.has(refSlot(name));
	const tags = refTags(set.refNames, (name) => linked(name) && !switchedOff(name)); // H3 numbers the effective ones only
	const msgs = [];
	for (const row of refs.rows.values()) {
		const slot = input(row.name);
		const on = slot?.link != null;
		const src = on ? sourceNode(node.graph, slot.link) : null;
		const n = REF_SOCKET.exec(row.name)[3];
		const tag = tags[row.name];
		const enabled = on && !switchedOff(row.name);
		// "Image 2" for <Picture 2>: the same number as its prompt tag; Off (or a soundtrack whose video is Off): no number; a free socket "+ Image"
		const kind = REF_KIND[row.what] === "Soundtrack" ? "Audio" : REF_KIND[row.what];
		row.label.textContent = tag ? tag.slice(1, -1).replace("Picture", "Image") : !on ? `+ ${REF_KIND[row.what]}` : enabled ? kind : `${kind} · Off`;
		row.label.style.color = tag ? COLORS.text : COLORS.dim;
		row.label.title = tag ? `In this region's prompt: ${tag}` : !on ? "" : !enabled ? "Off: not sent to H3 (its cable stays)" : `Not sent to H3: Video ${n} is Off`;
		show(row.toggle.el, on);
		paintSegmented(row.toggle, enabled ? "on" : "off", () => true);
		row.body.style.opacity = on && !tag ? "0.45" : "";
		if (on && row.what === "ref_video_audio" && !linked(row.name.replace(/_ref_video_audio_(\d+)$/, "_ref_video_$1"))) {
			msgs.push([COLORS.warn, `Soundtrack ${n} is connected without Video ${n}: not used.`]);
		}
		const last = on && ui.run[row.name];
		const ran = last && last.upstream != null && last.upstream === upstreamOf(node.graph, slot.link) ? last : null;
		if (row.wave) {
			const known = on ? knownAudio(src) : null;
			const knownURL = known && fileURL(known.name);
			const sliced = known ? slicePeaks(known, audioPeaks(knownURL)) : null;
			const useKnown = !!known && sliced !== "loop";
			const sound = useKnown ? sliced : ran;
			row.playable = useKnown ? (sliced ? { url: knownURL, from: known.start, to: known.end, key: `${knownURL}|${known.start}|${known.end}` } : null)
				: ran ? { url: ran.url, from: 0, to: null, key: ran.url } : null;
			if (ui.player?.row === row && ui.player.key !== row.playable?.key) stopPlayer(ui); // disconnected, or another file or slice
			const failed = !!row.playable && row.playFailed === row.playable.key;
			show(row.play, !!row.playable && !failed);
			row.sound = sound || null;
			row.waveMsg = !on ? (row.what === "ref_audio" ? "Connect an AUDIO" : `Connect the soundtrack of Video ${n}`) : sound === false ? "Not readable here" : sound || useKnown ? "" : "After Run";
			paintSound(row);
			row.info.textContent = failed ? "Cannot play" : sound?.duration ? `${sound.duration.toFixed(2)} s` : "";
			row.info.style.color = failed ? COLORS.warn : COLORS.dim;
			row.line.title = !on ? "" : useKnown ? baseName(known.name) : ran ? "As the last Run got it" : "Its sound is known after a Run";
			continue;
		}
		const name = on ? (row.what === "ref_image" ? imageFile(src) : videoFile(src)) : null;
		const file = fileURL(name);
		const g = row.what === "ref_video" && file ? grabber(file) : null;
		if (g) g.nodes.add(node);
		const url = g ? file : file ?? ran?.url ?? null;
		const picture = g ? (g.failed ? false : sourceFrame(g, file, 0, H3_FPS)) : url ? externalImage(url) : null;
		if (!on) blank(row, "—");
		else if (picture) cover(row, picture, `ref|${url}`);
		else blank(row, picture === false ? "×" : url ? "" : "Run");
		row.playable = g && !g.failed ? { url: file, from: 0, to: null, key: file } : null;
		if (ui.player?.row === row && ui.player.key !== row.playable?.key) stopPlayer(ui);
		if (row.badge) row.badge.style.display = row.playable ? "flex" : "none";
		// its file's name when a loader gives it as it is; after a run a video's length and kind; else nothing (never a node's name)
		row.info.textContent = !on ? "" : ran?.frames ? `${name ? `${baseName(name)} · ` : ""}${(ran.frames / H3_FPS).toFixed(2)} s · ${ran.video ? "VIDEO" : "IMAGE frames"}`
			: name ? baseName(name) : "";
		row.frame.title = !on ? `Connect ${row.what === "ref_image" ? "an IMAGE" : "IMAGE frames or a VIDEO"}` : !url ? "Its picture is shown after a Run"
			: `${name ? baseName(name) : "As the last Run got it"}${row.playable ? " · click to play" : ""}`;
	}
	// under the rows, the slots in use -- connected, On or Off, never the free sockets: Images 2/9 · Audio 1/3 · Videos 0/3 (· Soundtracks
	// once a video or a soundtrack is connected)
	const used = (what) => set.refNames.filter((name) => linked(name) && REF_SOCKET.exec(name)[2] === what).length;
	const videos = used("ref_video");
	const tracks = used("ref_video_audio");
	refs.count.textContent = [`Images ${used("ref_image")}/9`, `Audio ${used("ref_audio")}/3`, `Videos ${videos}/3`, ...(videos || tracks ? [`Soundtracks ${tracks}/3`] : [])].join(" · ");
	return msgs;
}

// While a newer plan is being asked for, the node stays as it is: the old plan's regions against the new ids would hide them for a moment,
// a state Undo would record as a step of its own; the answer lays it out, folded into the step that changed Load Video (setPlan).
function render(node) {
	const ui = node._ntrg;
	if (!ui || (ui.asking && ui.plan)) return false;
	const plan = ui.plan ?? {};
	const state = readState(node);
	const unmatched = plan.status ? null : matchProblem(plan, state);
	const regions = plan.status || unmatched ? [] : regionsOf(plan, state);
	const known = !!plan.targets && !plan.status && !unmatched;
	const pictures = !plan.offline && sourceLinked(node); // the First / Last Frame previews: only from the video linked now
	const folded = keySet(node, FOLDED);
	const structure = JSON.stringify([known, regions.map((r) => r.key), ui.sets.size]);
	const rebuilt = structure !== ui.structure;
	if (rebuilt) {
		ui.structure = structure;
		rebuild(node, regions, known);
	}
	const out = known ? outputLayout(plan, state, regions) : null;
	let set = 0;
	let layout = "";
	let refsChanged = false;
	for (const r of regions) {
		const w = ui.sets.get(r.key);
		const { top, prompt, controls, frames, refs, bottom } = w;
		refsChanged = syncRefs(node, w) || refsChanged;
		const saved = settingsFor(state, r.key, plan);
		const cfg = saved ?? { mode: allowedModes(plan)[0], target_frames: null, end_anchor: false, prompt: "" };
		const length = r.b - r.a;
		const modeOk = allowedModes(plan).includes(cfg.mode);
		const fixed = cfg.mode === "replace";
		const targetOk = fixed || validTotal(cfg.target_frames, length);
		const promptInput = node.inputs.find((x) => x.name === w.sockets[0][0].name);
		if (promptInput) promptInput.label = `region ${r.index} prompt`;
		const promptLinked = promptInput?.link != null;
		const seedInput = node.inputs.find((x) => x.name === socketName(r.key, "seed"));
		const seedLinked = seedInput?.link != null;
		const msgs = []; // [color, text]: this region's messages, under its references
		if (saved) set++;
		// header
		top.title.textContent = `Region #${r.index}`;
		top.time.textContent = `${seconds(r.a)}–${seconds(r.b)} s`;
		// the Last Frame Anchor: the manual switch (saved as end_anchor), turned on by itself -- and locked -- while the Last Frame image is On and
		// linked where the region can have an end anchor (nodes/regions_generator.py job_state; a region ending the video: only then); the manual
		// choice is kept for when it is not
		const lastLinked = !!saved?.last_frame_on && node.inputs.find((i) => i.name === socketName(r.key, "last_frame"))?.link != null;
		const anchorOk = anchorAllowed(plan, r, cfg.mode, lastLinked);
		const lastForced = anchorOk && lastLinked;
		const anchorOn = anchorOk && (lastForced || (!!saved && !!cfg.end_anchor));
		// Continue: start conditioning, switched On only where it can apply (turning it On also turns the anchor On, which stays free)
		const contOn = !!saved?.continue;
		const contProblem = continueProblem(plan, r);
		const fold = folded.has(r.key);
		top.summary.textContent = !saved ? "not set" : `${MODE_LABEL[cfg.mode] ?? cfg.mode}${fixed ? "" : ` · ${cfg.target_frames == null ? "?" : seconds(cfg.target_frames)} s`}${anchorOn ? " · Anchor" : ""}${contOn ? " · Continue" : ""}`;
		top.fold.textContent = fold ? "▸" : "▾";
		for (const e of [top.timeline.bar, top.timeline.scale, controls.root, refs.head, refs.count]) show(e, !fold);
		show(top.previews, !fold && pictures);
		w.refsHead = !fold;
		// the prompt box, at the user's height; linked or folded, its row only (1.55+ hides a linked piece itself, 1.43.17 does not)
		for (const e of [prompt.box, prompt.grip]) show(e, !promptLinked && !fold);
		prompt.label.textContent = "Prompt";
		const promptH = promptHeight(node, r.key);
		prompt.box.style.height = `${promptH}px`;
		if (document.activeElement !== prompt.box && prompt.box.value !== (cfg.prompt ?? "")) prompt.box.value = cfg.prompt ?? "";
		paintSegmented(controls.mode, saved ? cfg.mode : null, (m) => allowedModes(plan).includes(m));
		for (const [m, b] of Object.entries(controls.mode.buttons)) b.title = allowedModes(plan).includes(m) ? MODE_TITLES[m] : `${MODE_LABEL[m]}: not available with ${policyText(plan.policy)}`;
		// Target Duration: whole frames, shown in seconds; Replace keeps the region's own
		const { slider, field } = controls;
		slider.min = String(fixed ? 1 : length + 1);
		slider.max = String(Math.max(MAX_FRAMES, length + 1));
		slider.value = String(fixed ? length : cfg.target_frames ?? length + 1);
		slider.disabled = field.disabled = fixed;
		if (document.activeElement !== field) field.value = fixed ? seconds(length) : cfg.target_frames == null ? "" : seconds(cfg.target_frames);
		field.placeholder = fixed ? "" : "—";
		slider.title = field.title = fixed ? `Replace keeps the region's ${seconds(length)} s (${length} frames).`
			: `Region and extension: from ${seconds(length + 1)} s (${length + 1} frames) to ${seconds(MAX_FRAMES)} s, in whole frames at ${H3_FPS} fps${cfg.target_frames == null ? "" : ` (now ${cfg.target_frames} frames)`}.`;
		paintSegmented(controls.anchor, anchorOn ? "on" : "off", () => anchorOk && !lastForced);
		if (lastForced) controls.anchor.buttons.on.style.opacity = ""; // locked On, lit
		controls.anchor.el.title = lastForced ? "On while the Last Frame image is External and connected: it is the end anchor. Your own choice comes back when it is Original or unlinked."
			: anchorOk ? "" : !["replace", "extend"].includes(cfg.mode) ? "Only with Replace or Extend." : plan.policy.video !== "black" ? "Only when Load Video blacks out the video inside the regions."
			: "No original frame after this region: it ends the video. A Last Frame image, External and connected, can still end it.";
		paintSegmented(controls.cont, contOn ? "on" : "off", (v) => v === "off" || !contProblem);
		controls.cont.el.title = contProblem && !contOn ? contProblem : "";
		if (contOn && contProblem) msgs.push([COLORS.error, `${contProblem} Turn Continue Off, or change the region so that it applies.`]);
		// Seed: the saved one; a region not set gets one with its first setting. Linked: the
		// external seed where it is known (seedBefore, else the last run's on this link), not editable; the saved one is kept
		const seed = saved ? saved.seed : null;
		const seedField = w.seed.seed;
		const seedSrc = seedLinked ? sourceNode(node.graph, seedInput.link) : null;
		const seedKnown = seedSrc ? seedBefore(seedSrc) : null;
		const ranSeed = seedLinked && ui.runSeeds[seedInput.name];
		const ran = ranSeed && ranSeed.upstream != null && ranSeed.upstream === upstreamOf(node.graph, seedInput.link) ? ranSeed.seed : null;
		const external = seedKnown ?? ran;
		seedField.disabled = w.seed.reseed.disabled = seedLinked;
		Object.assign(seedField.style, { opacity: seedLinked ? "0.6" : "", fontStyle: seedLinked ? "italic" : "", cursor: seedLinked ? "not-allowed" : "" });
		Object.assign(w.seed.reseed.style, { opacity: seedLinked ? "0.35" : "", cursor: seedLinked ? "not-allowed" : "" });
		if (document.activeElement !== seedField) seedField.value = seedLinked ? (external == null ? "" : String(external)) : seed == null ? "" : String(seed);
		seedField.placeholder = seedLinked ? "pending" : "set with the region";
		seedField.title = seedLinked ? ""
			: `This region's sampler seed (the seed output), a whole number from 0 to ${MAX_SEED}. The same seed and settings reuse the kept clip; another seed makes a new one. `
			+ "So does another model, LoRA, sampler setting or H3 conditioning on the way to the Regions Assembler.";
		if (seedLinked) {
			seedField.title = `From ${seedSrc ? `${seedSrc.title || seedSrc.type} #${seedSrc.id}` : "the linked node"}: ${seedKnown != null ? "as it is set there" : ran != null ? "the one the last Run got"
				: "known after a Run"}. This region's own seed${seed == null ? "" : ` ${seed}`} is kept for when it is unlinked.`;
			if (seedKnown != null && Number(seedKnown) > MAX_SEED) msgs.push([COLORS.error, `Seed ${seedKnown} is above ${MAX_SEED}: the Run will refuse it.`]);
		}
		// First / Last Frame image: used when its switch is On, its socket linked and the region has that anchor (a frame before it; an end
		// anchor -- which a linked Last Frame image switched On turns on by itself)
		const used = { first_frame: firstAllowed(plan, r) && !contOn, last_frame: anchorOn };
		const unusedWhy = { first_frame: plan.policy.video !== "black" ? "the video is kept" : contOn ? `Continue starts H3 from the ${HISTORY} original frames before the region` : "no frame before this region",
			last_frame: plan.policy.video !== "black" ? "the video is kept" : "no frame after this region" };
		const ext = {};
		for (const which of FRAMES) {
			const name = which === "first_frame" ? "First Frame" : "Last Frame";
			const input = node.inputs.find((i) => i.name === socketName(r.key, which));
			const linked = input?.link != null;
			const src = linked ? sourceNode(node.graph, input.link) : null;
			const on = !!saved?.[`${which}_on`];
			const before = imageURL(src);
			const ranImage = linked && ui.run[input.name];
			const url = before ?? (ranImage && ranImage.upstream != null && ranImage.upstream === upstreamOf(node.graph, input.link) ? ranImage.url : null);
			const picture = url ? externalImage(url) : null;
			const active = on && linked && used[which];
			ext[which] = { active, url, picture, title: src ? `${src.title || src.type} #${src.id}` : "the linked node" };
			const line = frames.rows[which];
			paintSegmented(line.toggle, on ? "on" : "off", () => true);
			if (!linked) blank(line, "—");
			else if (picture) cover(line, picture, `ext|${url}`);
			else blank(line, picture === false ? "×" : url ? "" : "Run");
			show(line.unused, linked && !active);
			line.frame.title = !linked ? `Connect an IMAGE to this row's socket for this region's ${name}` : before ? ext[which].title : url ? `${ext[which].title}: as the last Run got it`
				: `${ext[which].title}: its picture is shown after a Run (its source is not a file loader as it is, or changed since the last Run)`;
			if (on && !linked) msgs.push([COLORS.warn, `${name} is External but not connected: the original frame is used.`]);
			else if (on && !used[which]) msgs.push([COLORS.warn, `${name} image not used: ${unusedWhy[which]}.`]);
		}
		msgs.push(...paintRefs(node, w));
		const stripNote = pictures ? paintPreviews(node, w, plan, r, ext, used) : null;
		if (contOn && firstAllowed(plan, r)) { // the frame shown is the last of the history H3 starts from
			top.first.label.textContent = `First · Continue (${HISTORY})`;
			top.first.head.title = `First Frame · Continue (${HISTORY} frames): H3 starts from the ${HISTORY} original frames right before this region; the last of them is shown`;
			top.first.frame.style.opacity = "";
		}
		paintTimeline(top.timeline, plan, out, r.key);
		// this region's messages: errors and warnings only
		if (stripNote) msgs.unshift([COLORS.warn, stripNote]);
		if (saved && !modeOk) msgs.push([COLORS.error, `${MODE_LABEL[cfg.mode] ?? cfg.mode} is not available with ${policyText(plan.policy)}.`]);
		if (saved && modeOk && !targetOk) msgs.push([COLORS.error, `Target Duration must be from ${seconds(length + 1)} s (${length + 1} frames) to ${seconds(MAX_FRAMES)} s${cfg.target_frames == null ? " (not set)" : `, not ${seconds(cfg.target_frames)} s (${cfg.target_frames} frames)`}.`]);
		if (w.typed != null && !fixed) msgs.push([COLORS.warn, `${w.typed} s falls between two frames at ${H3_FPS} fps: kept as ${cfg.target_frames} frames (${(cfg.target_frames / H3_FPS).toFixed(3)} s).`]);
		if (!promptLinked && saved && !(cfg.prompt ?? "").trim()) msgs.push([COLORS.warn, "The prompt is empty."]);
		const sig = JSON.stringify(msgs);
		if (bottom.messages.dataset.sig !== sig) {
			bottom.messages.dataset.sig = sig;
			bottom.messages.replaceChildren(...msgs.map(([color, text]) => el("div", `color:${color};`, text)));
		}
		show(bottom.messages, msgs.length > 0);
		// wrapped lines: their height as laid out (a piece not on the page yet counts a line each, until the next render measures it)
		const msgH = msgs.length ? (bottom.messages.offsetHeight || msgs.length * ROW.line) : 0;
		// folded: its header and the rows of its sockets (prompt label, seed, First / Last Frame, references), so that every socket keeps its own row
		w.height.top = REGION_GAP + 4 + (fold ? ROW.header : stack(ROW.header, ...(pictures ? [ROW.label + 2 + ROW.panel] : []), ROW.bar, ROW.scale));
		w.height.prompt = promptLinked || fold ? ROW.label : ROW.gap + stack(ROW.label, promptH) + PROMPT_H.grip; // linked: the renderer hides it, keeping its socket's row
		w.height.controls = fold ? 0 : ROW.gap + stack(ROW.control, ROW.control, ROW.control, ROW.control);
		w.height.seed = ROW.gap + ROW.control;
		w.height.frames = ROW.gap + stack(ROW.frame, ROW.frame);
		w.height.refs = ROW.gap + stack(...(fold ? [] : [ROW.control]), ...w.refNames.map(() => ROW.frame), ...(fold ? [] : [ROW.line])); // + the count under the rows
		w.height.bottom = (msgH ? ROW.gap + msgH : 0) + 10; // + the padding under
		layout += `${PARTS.map((p) => w.height[p])};`;
		fitFrame(w);
	}
	// under the regions: the summary and the settings that belong to no region of this plan, until removed
	ui.statusText.textContent = plan.status ?? unmatched ?? (plan.targets && !pictures ? CONNECT : plan.lv ? `Load Video #${plan.lv.id}` : "Reading the region plan…");
	ui.statusText.title = ui.statusText.textContent;
	ui.statusText.style.color = plan.status || unmatched || (plan.targets && !pictures) ? COLORS.warn : COLORS.text;
	const standard = shownStandard(node);
	paintButtonColor(node);
	paintSegmented(ui.view, standard ? "standard" : "advanced", () => true);
	ui.view.buttons.standard.title = !standard && advancedLinkCount(node) ? STANDARD_REFUSED : "Standard: the outputs regions, seed and region_context";
	layout += standard ? "S" : "A";
	const fpsWrong = !plan.status && !plan.offline && plan.fps &&(plan.fps[0] !== H3_FPS || plan.fps[1] !== 1);
	const footer = [];
	if (unmatched && [0, idRegions(plan).length].includes(regionIds(plan.lv).length)) { // ids from elsewhere (a workflow edited outside this page): taken only when asked
		const relink = button("Link to Load Video's regions", "Take the region ids Load Video has now; the settings and sockets of ids it does not have are removed", "flex:none;padding:0 8px;");
		relink.addEventListener("click", () => {
			if (!linkIds(node)) return;
			dropGone(node);
			render(node);
			markChanged();
		});
		footer.push(row(relink));
	}
	if (fpsWrong) footer.push(el("div", `color:${COLORS.error};`, `Load Video runs at ${(plan.fps[0] / plan.fps[1]).toFixed(3)} fps; MiniMax H3 needs ${H3_FPS}: set Force FPS to ${H3_FPS}.`));
	if (regions.length) footer.push(el("div", `color:${COLORS.dim};`, `${regions.length} regions · ${set} set`));
	ui.footer.replaceChildren(...footer);
	ui.footerHeight = (fpsWrong ? LINE_H : 0) + (regions.length ? LINE_H : 0) + 6;
	layout += ui.footerHeight;
	// Vue Nodes rebuild a node's widget rows (hidden, heights) only when its widget list changes: the same list, seated again
	const changed = rebuilt || refsChanged || layout !== ui.layout;
	socketStyle(node);
	const slot = window.LiteGraph.NODE_SLOT_HEIGHT; // the classic canvas: the widgets under the outputs, whatever the count of First / Last Frame inputs
	const outputs = node.outputs.length - (standard ? ADVANCED_OUTPUTS.length : 0);
	node.widgets_start_y = (Math.max(outputs, node.inputs.filter((i) => !i.widget && !isPlacedSocket(i.name)).length) - 0.3) * slot + slot / 2 + 2;
	if (changed && vueNodesEnabled(app)) node.widgets.push(node.widgets.pop());
	if (changed && !vueNodesEnabled(app)) node.setSize([node.size[0], node.computeSize()[1]]);
	ui.layout = layout;
	if (changed) requestAnimationFrame(() => regions.forEach((r) => ui.sets.has(r.key) && fitFrame(ui.sets.get(r.key)))); // once laid out again
	node.setDirtyCanvas(true, true);
	return changed;
}

const isPlacedSocket = (name) => /^region_.+_(seed|first_frame|last_frame)$/.test(name ?? "") || REF_SOCKET.test(name ?? "");
// (a reference socket by its key too: a region not shown -- the other selection's -- keeps the reference sockets it was saved with)
const setOfSocket = (node, name) => [...node._ntrg.sets.values()].find((s) => s.placed.includes(name) || (REF_SOCKET.test(name) && name.startsWith(socketName(s.key, "ref_"))));

// A placed socket's piece and the middle of its row below the piece's top: the seed piece's row, a row of the frames piece, a reference row
// (under the References header, unless folded); null for a reference socket not on a row.
function socketSpot(set, name) {
	if (name === socketName(set.key, "seed")) return { w: set.all[PARTS.indexOf("seed")], dy: ROW.gap + ROW.control / 2 };
	const f = FRAMES.findIndex((what) => socketName(set.key, what) === name);
	if (f >= 0) return { w: set.all[PARTS.indexOf("frames")], dy: ROW.gap + f * (ROW.frame + ROW.gap) + ROW.frame / 2 };
	const r = set.refNames.indexOf(name);
	return r < 0 ? null : { w: set.all[PARTS.indexOf("refs")], dy: ROW.gap + (set.refsHead ? ROW.control + ROW.gap : 0) + r * (ROW.frame + ROW.gap) + ROW.frame / 2 };
}

// Classic canvas: a placed socket on its row (socketSpot); one of a region not shown (the other selection's) has no place, unless it is
// linked (LiteGraph's own row). Null: LiteGraph's own place (Vue Nodes: socketStyle).
function placedSocketPosition(node, input, rowAt) {
	if (!node._ntrg || !isPlacedSocket(input?.name) || node.flags?.collapsed || vueNodesEnabled(app)) return null;
	const set = setOfSocket(node, input.name);
	const spot = set && socketSpot(set, input.name);
	if (!spot || spot.w.hidden) return input.link != null ? null : [NO_POSITION, NO_POSITION];
	if (spot.w.y == null) return null;
	return [rowAt(0)[0], node.pos[1] + spot.w.y + spot.dy];
}

// Vue Nodes: each placed socket taken out of the node's socket column onto its row, by CSS anchor positioning (as the Mixer's
// FX inputs): the frontend measures a slot element where it is, so links and drops follow it. A socket of a region not shown is not
// displayed, unless it is linked (left in the column). Keyed on the slot's index (data-slot-key "<node>-in-<i>"): rewritten when the inputs change.
// Above the widget row's own socket column (z-index 10), which would take its pointer.
function socketStyle(node) {
	const ui = node._ntrg;
	const block = `[data-node-id]:has([data-ntrg="${ui.uid}"])`;
	const placed = [];
	const hidden = [];
	node.inputs.forEach((input, i) => {
		const set = isPlacedSocket(input.name) && setOfSocket(node, input.name);
		if (!set || (set.all[0].hidden && input.link != null)) return;
		const slot = `${block} .lg-slot--input:has([data-slot-key$="-in-${i}"])`;
		if (set.all[0].hidden) hidden.push(slot);
		else placed.push(`${slot}{position:absolute;left:0;top:anchor(center);translate:0 -50%;position-anchor:${anchorName(node, input.name)};z-index:20;}`);
	});
	if (shownStandard(node)) hidden.push(...ADVANCED_OUTPUTS.map((slot) => `${block} .lg-slot--output:nth-child(${slot + 1})`));
	const css = `${hidden.length ? `${hidden.join(",")}{display:none !important;}` : ""}@supports (anchor-name: --a){${placed.join("")}}`;
	if (ui.style.textContent !== css) ui.style.textContent = css;
}

// --- Regions Assembler: what its Regions Generator sends -------------------------------------------------------------------------------
// Read only: the Generator, then each region -- its number, its source interval, its mode and what it adds -- over its timeline (the
// Generator's: timelineBar). No generation status: which regions a run makes is decided by that run (nodes/regions_generator.py).
const ASSEMBLER_ROW = LINE_H + 6 + 6; // a region's line, its bar, the space under
function renderAssembler(node) {
	const ui = node._ntra;
	const slot = node.inputs?.find((i) => i.name === "regions");
	const rg = slot?.link != null ? linkSource(node.graph, slot.link) : null;
	const plan = rg?.type === NODE ? rg._ntrg?.plan : null;
	if (rg?.type === NODE && !plan) return; // the Generator's plan is still being read (a load, an Undo): no shrink-then-grow, which Undo would record
	const state = rg?.type === NODE ? readState(rg) : null;
	const regions = plan && !plan.status && !matchProblem(plan, state) ? regionsOf(plan, state) : [];
	const sig = JSON.stringify([rg?.id, plan?.status, plan?.frames, regions.map((r) => [r.key, r.a, r.b, rg.inputs.find((i) => i.name === socketName(r.key, "last_frame"))?.link]), state]);
	if (sig === ui.sig) return;
	ui.sig = sig;
	const layout = regions.length ? outputLayout(plan, state, regions) : null;
	const fps = plan?.fps ? plan.fps[0] / plan.fps[1] : H3_FPS;
	const t = (frames) => (frames / fps).toFixed(2);
	const head = rg?.type !== NODE ? "Connect the regions output of a Regions Generator - NexusTools."
		: plan?.status ? `Regions Generator #${rg.id}: ${plan.status}`
		: `Regions Generator #${rg.id} · ${regions.length} region${regions.length === 1 ? "" : "s"}${layout ? ` · ${t(layout.frames)} s` : ""}`;
	const clip = "min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;";
	const rows = (layout?.spans ?? []).flatMap((x) => {
		const cfg = settingsFor(state, x.r.key, plan);
		const added = x.total - x.n;
		const lastLinked = !!cfg?.last_frame_on && rg.inputs.find((i) => i.name === socketName(x.r.key, "last_frame"))?.link != null;
		const anchor = cfg && anchorAllowed(plan, x.r, x.mode, lastLinked) && (cfg.end_anchor || lastLinked);
		const what = !cfg ? "not set" : `${MODE_LABEL[x.mode] ?? x.mode}${added ? ` +${t(added)} s` : ""}${anchor ? " · Anchor" : ""}${cfg.continue ? " · Continue" : ""}`;
		const full = `Region #${x.r.index}: source ${t(x.r.a)}–${t(x.r.b)} s, output ${t(x.at)}–${t(x.at + x.total)} s of ${t(layout.frames)} s · ${what}`;
		const line = el("div", `flex:none;display:grid;grid-template-columns:26px max-content minmax(0,1fr);gap:8px;height:${LINE_H}px;line-height:${LINE_H}px;`);
		line.title = full;
		line.append(el("span", "font-weight:600;", `#${x.r.index}`), el("span", `color:${COLORS.dim};font-variant-numeric:tabular-nums;`, `${t(x.r.a)}–${t(x.r.b)} s`),
			el("span", `${clip}color:${cfg ? COLORS.text : COLORS.dim};`, what));
		const bar = el("div", `flex:none;position:relative;height:6px;margin:0 0 6px;border-radius:2px;background:#4b4f56;`);
		bar.title = full;
		timelineBar(bar, plan, layout, x.r.key);
		return [line, bar];
	});
	ui.wrapper.replaceChildren(Object.assign(el("div", `${clip}flex:none;height:${LINE_H}px;line-height:${LINE_H}px;margin-bottom:4px;color:${rg?.type === NODE && !plan?.status ? COLORS.text : COLORS.warn};`, head), { title: head }), ...rows);
	ui.height = LINE_H + 4 + (layout?.spans.length ?? 0) * ASSEMBLER_ROW + 10;
	const height = node.size[1];
	if (!vueNodesEnabled(app)) node.setSize([Math.max(node.size[0], 360), node.computeSize()[1]]);
	if (node.size[1] !== height) foldIntoCurrentStep(); // its rows follow the Generator's step
	node.setDirtyCanvas(true, true);
}

// --- the ⚙ panel ----------------------------------------------------------------------------------------------------------------------
// The NexusTools panel shell; its controls edit a DRAFT, nothing reaches the node before Save (the Buttons Color is only shown on the node
// while the panel is open: ui.previewColor, dropped when it closes).
//   Reset            the draft becomes the saved defaults (what a new node gets)
//   Factory reset    the draft becomes the built-in settings; the saved defaults are not touched
//   Save             writes the draft to this node, as one change, and closes
//   Save as default  the same Save, then the draft becomes the settings of every NEW Regions Generator
// Only the node's settings change: the regions, their settings, the kept clips and the files are never touched.
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();
const INPUT_CSS = `box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
const HINT_CSS = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";

// Why a draft cannot be saved, or null.
export const settingsError = (draft) => (draft.seed === "random" || validSeed(draft.seed) ? null : `Fixed seed must be a whole number from 0 to ${MAX_SEED}.`);

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Regions Generator Settings", width: 320, marker: "nexustoolsRegionsGeneratorSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;
	const ui = node._ntrg;
	let draft = settingsOf(node);
	let fixedSeed = String(draft.seed === "random" ? 0 : draft.seed); // the Fixed field's text, kept while Random is chosen

	const field = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:110px 1fr;align-items:center;gap:8px;min-height:26px;");
		row.append(el("span", "color:#b9bec6;", label), control);
		parent.appendChild(row);
		return row;
	};
	const select = (values, onChange) => {
		const s = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
		for (const [value, label] of values) s.add(new Option(label, value));
		s.addEventListener("change", () => {
			onChange(s.value);
			update();
		});
		return s;
	};

	const regionsSection = section("New regions");
	const mode = select([["replace", "Replace"], ["extend", "Extend"]], (v) => (draft.default_mode = v));
	const anchorSelect = select([["on", "On"], ["off", "Off"]], (v) => (draft.end_anchor = v === "on"));
	const seedKind = select([["random", "Random"], ["fixed", "Fixed"]], (v) => (draft.seed = v === "random" ? "random" : seedValue()));
	const seedField = el("input", INPUT_CSS + "text-align:right;font-variant-numeric:tabular-nums;");
	seedField.inputMode = "numeric";
	const seedValue = () => (seedRefusal(fixedSeed) ? fixedSeed : Number(fixedSeed));
	seedField.addEventListener("input", () => {
		fixedSeed = seedField.value;
		draft.seed = seedValue();
		update();
	});
	field(regionsSection, "Default Mode", mode);
	field(regionsSection, "Last Frame Anchor", anchorSelect);
	field(regionsSection, "Default Seed", seedKind);
	const seedRow = field(regionsSection, "Fixed Seed", seedField);
	regionsSection.appendChild(el("div", HINT_CSS, "Used when a region's settings are first made (its first edit). Extend falls back to Replace where the policy has no Extend; the anchor is set only where a region can have one. Regions already set keep theirs; New Seed still draws a random seed."));

	const appearance = section("Appearance");
	// Global: the NexusTools Default Color; Custom: this node's own (the audio nodes' waveform row)
	const color = colorChoice("This node's color for its lit buttons", () => getNexusToolsSetting(SETTING_IDS.accentColor), (c) => {
		draft.button_color = validateColor(c, null);
		update();
	});
	appearance.append(color.row, el("div", HINT_CSS, "The lit buttons. Global: Settings › NexusTools › Appearance › NexusTools Default Color, followed live. Pick a color in the swatch to give this node its own."));

	const nodeSection = section("Node");
	const outputs = select([["standard", "Standard"], ["advanced", "Advanced"]], (v) => (draft.output_mode = v));
	field(nodeSection, "Outputs", outputs);
	const outputsHint = el("div", HINT_CSS);
	nodeSection.appendChild(outputsHint);

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make them the settings every new Regions Generator starts with.";

	// the whole panel from the draft, and its Buttons Color on the node
	function update() {
		mode.value = draft.default_mode;
		anchorSelect.value = draft.end_anchor ? "on" : "off";
		seedKind.value = draft.seed === "random" ? "random" : "fixed";
		if (draft.seed !== "random" && document.activeElement !== seedField) fixedSeed = seedField.value = String(draft.seed);
		seedRow.style.display = draft.seed === "random" ? "none" : "grid";
		color.show(draft.button_color);
		const links = advancedLinkCount(node);
		if (links) draft.output_mode = "advanced"; // a linked advanced output is never hidden
		outputs.value = draft.output_mode;
		outputs.options[0].disabled = links > 0;
		outputsHint.textContent = links ? STANDARD_REFUSED : draft.output_mode === "standard" ? "Shows the outputs regions, seed and region_context." : "Also shows the separate outputs region_context carries.";
		ui.previewColor = draft.button_color;
		paintButtonColor(node);
		const error = settingsError(draft);
		message.textContent = error ?? "";
		message.style.display = error ? "block" : "none";
		saveBtn.disabled = defaultBtn.disabled = !!error;
	}

	resetBtn.addEventListener("click", () => {
		draft = nodeDefaults();
		update();
	});
	factoryBtn.addEventListener("click", () => {
		draft = normalizeSettings(FACTORY_SETTINGS);
		update();
	});
	const save = () => {
		node.properties[SETTINGS_PROPERTY] = normalizeSettings(draft);
		render(node);
		markChanged(); // one change for Undo
	};
	saveBtn.addEventListener("click", () => {
		save();
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		save();
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE, normalizeSettings(draft));
			if (!result.ok) app.extensionManager.toast.add({ severity: "error", summary: "Regions Generator", detail: `Saved on this node. Save as default failed: ${result.error}.`, life: 6000 });
		} catch (e) {
			app.extensionManager.toast.add({ severity: "error", summary: "Regions Generator", detail: `Saved on this node. Save as default failed: ${e.message || e}`, life: 6000 });
		}
		close();
	});

	update();
	shell.show(nodeClientRect(node), () => {
		delete ui.previewColor; // the saved color again (or the one just saved)
		paintButtonColor(node);
	});
}

// --- Regions Assembler ⚙: Keep Cache and the shared kept clips ------------------------------------------------------------------------------
// Keep Cache is the node's hidden cache_hours widget (nodes/regions_assembler.py): how long each clip its runs use stays after that use. A
// new node takes the global default (Settings › NexusTools › Regions Assembler: regionsCacheHours); a saved one keeps its own.
//   Reset            the draft becomes the global default          Factory reset  the draft becomes 48 hours (the global default untouched)
//   Save             writes the draft to this node, one change     Save as default  the same Save, then the draft becomes the global default
// Current Cache Size and Flush Cache are about the WHOLE store every Regions Assembler shares (GET / POST /nexustools/regions_cache): read when
// the panel opens and after a flush, never on a repaint. Flush Cache acts at once, after a confirmation; the server refuses it while a prompt
// runs, and says what it removed.
const FACTORY_CACHE_HOURS = 48;
const CACHE_PATH = "/nexustools/regions_cache";
const assemblerPanels = createSettingsPanelHost();
export const formatBytes = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(2)} GB` : `${(b / 1e6).toFixed(1)} MB`);
export const cacheChoiceOf = (hours) => (REGIONS_CACHE_CHOICES.some(([h]) => h === hours) ? hours : 0);

function openAssemblerSettings(node, anchor) {
	const shell = assemblerPanels.openSettingsPanel({ node, anchor, title: "Regions Assembler Settings", width: 320, marker: "nexustoolsRegionsAssemblerSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;
	const widget = widgetOf(node, "cache_hours");
	let draft = widget.value;
	let customText = String(draft);
	const field = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:120px 1fr;align-items:center;gap:8px;min-height:26px;");
		row.append(el("span", "color:#b9bec6;", label), control);
		parent.appendChild(row);
		return row;
	};
	const cache = section("Kept clips");
	const choice = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
	for (const [hours, label] of REGIONS_CACHE_CHOICES) choice.add(new Option(label, String(hours)));
	const custom = el("input", INPUT_CSS + "text-align:right;font-variant-numeric:tabular-nums;");
	custom.inputMode = "numeric";
	field(cache, "Keep Cache", choice);
	const customRow = field(cache, "Custom (hours)", custom);
	cache.appendChild(el("div", HINT_CSS, "How long a generated H3 clip is kept after the last run that used it: an unchanged region reuses it instead of generating it again. Past that time it is removed when ComfyUI starts."));
	const size = el("span", "color:#e6e6e6;font-variant-numeric:tabular-nums;", "…");
	field(cache, "Current Cache Size", size);
	const flushBtn = el("button", SECONDARY_CSS + "width:100%;margin-top:6px;", "Flush Cache…");
	flushBtn.type = "button";
	flushBtn.title = "Remove every kept clip of every Regions Assembler now (asks first). The regions are generated again at their next Run.";
	cache.append(flushBtn, el("div", HINT_CSS, "The size and Flush Cache are for the clips every Regions Assembler shares, not this node's only."));

	const customHours = () => (/^\d+$/.test(customText.trim()) ? Number(customText.trim()) : NaN);
	const error = () => (choice.value === "0" && !validCacheHours(customHours()) ? `Custom must be a whole number of hours from ${REGIONS_CACHE_HOURS_RANGE[0]} to ${REGIONS_CACHE_HOURS_RANGE[1]}.` : null);
	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show the global default (Settings › NexusTools › Regions Assembler). Nothing is saved until you press Save.";
	factoryBtn.title = "Show the factory Keep Cache, 48 hours (the global default is not changed). Nothing is saved until you press Save.";
	saveBtn.title = "Save Keep Cache on this node.";
	defaultBtn.title = "Save on this node, then make it the global default (Settings › NexusTools › Regions Assembler): what every new Regions Assembler starts with.";
	let note = null; // the last flush's result, shown until the next change
	function update() {
		const fault = error();
		customRow.style.display = choice.value === "0" ? "grid" : "none";
		if (document.activeElement !== custom) custom.value = customText;
		message.textContent = fault ?? note ?? "";
		message.style.display = message.textContent ? "block" : "none";
		saveBtn.disabled = defaultBtn.disabled = !!fault;
		saveBtn.style.opacity = defaultBtn.style.opacity = fault ? "0.5" : "";
	}
	const show = (hours) => {
		draft = hours;
		choice.value = String(cacheChoiceOf(hours));
		if (!cacheChoiceOf(hours)) customText = String(hours);
		note = null;
		update();
	};
	choice.addEventListener("change", () => {
		const hours = Number(choice.value);
		if (hours) draft = hours;
		else draft = validCacheHours(customHours()) ? customHours() : draft;
		note = null;
		update();
	});
	custom.addEventListener("input", () => {
		customText = custom.value;
		if (validCacheHours(customHours())) draft = customHours();
		note = null;
		update();
	});
	let info = null;
	async function refreshSize() {
		try {
			const r = await api.fetchApi(CACHE_PATH, { cache: "no-store" });
			if (!r.ok) throw new Error(`HTTP ${r.status}`);
			info = await r.json();
			size.textContent = `${formatBytes(info.bytes)} · ${info.clips} clip${info.clips === 1 ? "" : "s"}`;
		} catch (e) {
			info = null;
			size.textContent = "Unknown (the server did not answer)";
		}
		flushBtn.disabled = !info?.clips;
		flushBtn.style.opacity = flushBtn.disabled ? "0.5" : "";
	}
	flushBtn.addEventListener("click", async () => {
		await refreshSize(); // what is there now
		if (!info?.clips) return;
		shell.panel.style.visibility = "hidden"; // drawn over ComfyUI's dialogs
		const ok = await app.extensionManager.dialog.confirm({ title: "Flush Cache", type: "default",
			message: `Remove all ${info.clips} kept clip${info.clips === 1 ? "" : "s"} (${formatBytes(info.bytes)}) of every Regions Assembler? Their regions are generated again at their next Run. This cannot be undone.` });
		shell.panel.style.visibility = "";
		if (!ok || !shell.panel.isConnected) return;
		flushBtn.disabled = true;
		try {
			const r = await api.fetchApi(`${CACHE_PATH}/flush`, { method: "POST" });
			const body = await r.json().catch(() => ({}));
			const removed = `Removed ${body.removed} clip${body.removed === 1 ? "" : "s"} (${formatBytes(body.bytes)}).`;
			if (!r.ok) note = body.error ?? `Flush Cache failed (HTTP ${r.status}): nothing was removed.`;
			else if (body.failed) note = `${removed} ${body.failed} could not be removed (in use or locked): try again later.`;
			else app.extensionManager.toast.add({ severity: "success", summary: "Regions Assembler", detail: removed, life: 4000 });
		} catch (e) {
			note = `Flush Cache failed: ${e.message || e}.`;
		}
		await refreshSize();
		update();
	});
	resetBtn.addEventListener("click", () => show(regionsCacheHours()));
	factoryBtn.addEventListener("click", () => show(FACTORY_CACHE_HOURS));
	const save = () => {
		const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
		tracker?.beforeChange?.();
		widget.value = draft;
		tracker?.afterChange?.(); // one change for Undo
	};
	saveBtn.addEventListener("click", () => {
		if (error()) return;
		save();
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		if (error()) return;
		save();
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const settings = app.extensionManager.setting;
			const pick = cacheChoiceOf(draft);
			await settings.set(SETTING_IDS.regionsCacheRetention, pick);
			if (!pick) await settings.set(SETTING_IDS.regionsCacheCustomHours, draft);
		} catch (e) {
			app.extensionManager.toast.add({ severity: "error", summary: "Regions Assembler", detail: `Saved on this node. Save as default failed: ${e.message || e}`, life: 6000 });
		}
		close();
	});
	show(draft);
	refreshSize();
	shell.show(nodeClientRect(node));
}

setNodeSettings(NODE, { open: openSettingsPanel, close: () => closeSettingsPanel() });
setNodeSettings(ASSEMBLER, { open: openAssemblerSettings, close: () => assemblerPanels.closeSettingsPanel() });

app.registerExtension({
	name: "NexusTools.RegionsGenerator",
	setup() {
		onWaveformColor(() => {
			for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE && node._ntrg) render(node); // its waveforms follow the Waveform Color
		});
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name === ASSEMBLER) {
			const onNodeCreated = nodeType.prototype.onNodeCreated;
			nodeType.prototype.onNodeCreated = function () {
				const r = onNodeCreated?.apply(this, arguments);
				// Keep Cache: set in the ⚙ panel, never a row nor a socket; a new node takes the global default, configure() puts a saved one's back
				const keep = widgetOf(this, "cache_hours");
				if (keep) {
					Object.assign(keep, { computeSize: () => [0, -4], type: "hidden", draw: () => {}, tooltip: undefined, value: regionsCacheHours() });
					keep.options.tooltip = undefined;
					keep.options.hidden = true; // Vue Nodes: no widget row
					dropInternalSlots(this, ["cache_hours"]);
				}
				const wrapper = el("div", `display:flex;flex-direction:column;width:100%;padding:4px 6px;box-sizing:border-box;overflow:hidden;font:12px ${NATIVE_FONT};color:${COLORS.text};`);
				this._ntra = { wrapper, sig: null, height: 40 };
				const dom = this.addDOMWidget("nexustools_regions_assembler", "div", wrapper, { serialize: false, margin: 0, getMinHeight: () => this._ntra.height, getMaxHeight: () => this._ntra.height }); // margin 0: its height is its rows' (the default takes 16 px)
				dom.computeSize = (width) => [width, this._ntra.height];
				this._ntraTimer = setInterval(() => renderAssembler(this), 500); // the Generator's settings change without telling this node
				renderAssembler(this);
				if (this.size[0] < 360) this.setSize([360, this.computeSize()[1]]);
				return r;
			};
			const onRemoved = nodeType.prototype.onRemoved;
			nodeType.prototype.onRemoved = function () {
				clearInterval(this._ntraTimer);
				return onRemoved?.apply(this, arguments);
			};
			return;
		}
		if (nodeData.name !== NODE) return;
		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const w = widgetOf(this, "regions_state");
			Object.assign(w, { computeSize: () => [0, -4], type: "hidden", draw: () => {}, tooltip: undefined });
			w.options.tooltip = undefined;
			w.options.hidden = true; // Vue Nodes: no widget row
			dropInternalSlots(this, INTERNAL);
			this.properties ??= {};
			// a new node takes the saved defaults; configure() then puts a saved or copied node's own settings back over them
			this.properties[SETTINGS_PROPERTY] = nodeDefaults();
			const status = el("div", `height:20px;line-height:20px;padding:0 6px;display:flex;gap:8px;align-items:center;font:12px ${NATIVE_FONT};`);
			const statusText = el("span", "flex:1 1 0;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;");
			const view = segmented([["standard", "Standard", "Standard: the outputs regions, seed and region_context"],
				["advanced", "Advanced", "Advanced: also the separate outputs region_context carries"]], (mode) => setMode(this, mode), "flex:none;width:150px;height:20px;");
			status.append(statusText, view.el);
			const footer = el("div", `display:flex;flex-direction:column;padding:2px 6px;line-height:${LINE_H}px;font:12px ${NATIVE_FONT};`);
			const style = document.head.appendChild(document.createElement("style")); // socketStyle
			this._ntrg = { status, statusText, view, footer, footerHeight: LINE_H, sets: new Map(), plan: null, planKey: null, planToken: 0, structure: null, layout: null, uid: ++uids, style,
				run: {}, runSeeds: {} }; // what the last run got, by socket
			status.dataset.ntrg = String(this._ntrg.uid);
			this._ntrg.statusWidget = this.addDOMWidget("nexustools_regions_status", "div", status, { serialize: false, getMinHeight: () => 24 });
			this._ntrg.statusWidget.computeSize = (width) => [width, 24];
			this._ntrg.footerWidget = this.addDOMWidget("nexustools_regions_footer", "div", footer, { serialize: false, margin: 0, getMinHeight: () => this._ntrg.footerHeight });
			this._ntrg.footerWidget.computeSize = (width) => [width, this._ntrg.footerHeight];
			this._ntrgTimer = setInterval(() => { refreshPlan(this); render(this); }, 500); // Load Video's settings change without telling this node
			if (this.size[0] < 460) this.setSize([460, this.computeSize()[1]]);
			render(this);
			return r;
		};
		// A saved prompt socket keeps its link only if its widget exists while the workflow is configured: the plan comes later. A seed socket
		// saved as its widget's input (before it sat on its row) comes back as the plain socket it is now, its link kept: the frontend would
		// otherwise hide the seed row for good while it is linked.
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info, ...rest) {
			for (const input of info.inputs ?? []) {
				const key = keyOfSocket(input.name);
				if (key && !this._ntrg.sets.has(key)) this._ntrg.sets.set(key, createSection(this, { key })); // its saved sockets come back with the inputs
			}
			const plain = ({ widget, ...input }) => ({ ...input, label: " " });
			const inputs = info.inputs?.map((i) => (i.widget && /^region_.+_seed$/.test(i.name) ? plain(i) : i));
			return configure.call(this, inputs ? { ...info, inputs } : info, ...rest);
		};
		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL);
			render(this);
			return r;
		};
		// (a non-widget input's LiteGraph row is its index; the First / Last Frame sockets sit on their regions)
		const getInputPos = nodeType.prototype.getInputPos;
		nodeType.prototype.getInputPos = function (slot) {
			return placedSocketPosition(this, this.inputs?.[slot], (row) => getInputPos.call(this, row)) ?? getInputPos.apply(this, arguments);
		};
		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			const row = outputRow(slot, !!this._ntrg && shownStandard(this));
			return row < 0 ? [NO_POSITION, NO_POSITION] : getOutputPos.call(this, row);
		};
		// where a cable dropped on the node's body snaps (findInputByType)
		const getInputSlotPos = nodeType.prototype.getInputSlotPos;
		nodeType.prototype.getInputSlotPos = function (slot) {
			return placedSocketPosition(this, slot, (row) => getInputPos.call(this, row)) ?? getInputSlotPos.apply(this, arguments);
		};
		// a Load Video newly linked: its region ids (a link is its own Undo step)
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function (type, slot, connected) {
			const r = onConnectionsChange?.apply(this, arguments);
			// a link made to an advanced output shows Advanced: it is never hidden (a copy being configured has its links still to make)
			if (type === window.LiteGraph.OUTPUT && !app.configuringGraph) {
				if (connected && ADVANCED_OUTPUTS.includes(slot) && outputMode(this) === "standard") writeOutputMode(this, "advanced");
				render(this);
				return r;
			}
			const name = this.inputs?.[slot]?.name;
			if (connected && !app.configuringGraph && ["region_plan", "video"].includes(name) && linkIds(this, true)) render(this);
			// a reference linked or unlinked: its region's sockets follow (syncRefs), once the gesture is done (moving a link to the next
			// socket unlinks one, then links the other) and inside its Undo step
			if (type === window.LiteGraph.INPUT && REF_SOCKET.test(name ?? "") && !app.configuringGraph) {
				clearRefOff(this, name); // a new or removed link: On (its switch is the user's only while that link stays)
				queueMicrotask(() => render(this));
			}
			return r;
		};
		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			clearInterval(this._ntrgTimer);
			stopPlayer(this._ntrg);
			releaseGrabbers(this);
			this._ntrg.style.remove();
			return onRemoved?.apply(this, arguments);
		};
	},
	// a workflow (or an Undo / Redo state) just loaded: Load Video gave ids to regions saved before them (its onConfigure); in a state saved with
	// them, nothing changes
	afterConfigureGraph() {
		for (const node of app.graph?._nodes ?? []) if (node.type === NODE && linkIds(node)) render(node);
	},
});

// A Load Video region edit, inside its Undo step: every Generator it feeds takes the new ids at once.
window.addEventListener(REGIONS_EDITED_EVENT, (e) => {
	const lv = e.detail.node;
	for (const node of lv.graph?._nodes ?? []) {
		if (node.type !== NODE || sourceLoadVideo(node) !== lv || !linkIds(node)) continue;
		dropGone(node);
		refreshPlan(node); // its regions changed: the plan they make is asked for at once
		render(node);
	}
});
