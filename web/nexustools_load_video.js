import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { SECONDS_INPUTS, linkSource, timingValue } from "./nexustools_load_audio.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import {
	COLORS as TIMELINE_COLORS, DOWNLOAD_ICON_SVG, FONT, FULLSCREEN_ICON_SVG, PAD, REGION_CAPS, ROW_H, TIMELINE_MODES, VIDEO_MIN_W, VIDEO_PREVIEW_H, WAVE_MIN_H, blackout as blackoutOverlay,
	button, createWaveform, emittedSeconds, iconButton, modeSelector, muteButton, onWaveformColor, outsideRow, outsideValue, paintModeSelector, paintOutsideRow, peaksGain, pictureBlack,
	placePlayhead,
	playheadField, playheadToRegions, rowStyle, waveformColor, zoomChanged,
} from "./nexustools_audio_timeline.js";
import { ACCENT, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { frameStart } from "./nexustools_waveform_core.js";
import { dropInternalSlots, formatTime, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";

// Load Video - NexusTools: the source preview of nodes/load_video.py, its upload button, Standard / Advanced and the ⚙ panel.
//
// The player shows the file chosen in the `video` list, straight from the input folder (/view): it plays at once, no run needed. Play /
// pause, the seek bar, the time, Download and Fullscreen are page state only, never saved. The flips show on the preview as a CSS
// mirror of the <video> (the file is never touched); Fullscreen takes the whole player, so the mirror and the controls stay.
//
// Every way a file reaches this node -- the upload button, a drop on the node or its player, a drop on the canvas with NexusTools Load
// Video as the preferred video loader (nexustools_image_drop.js hands the file to onDragDrop) -- ends in uploadAndSelect, which picks the
// route from File.size before anything is sent (uploadRoute): a file that fits ComfyUI's --max-upload-size, as the server announces it
// (feature flag max_upload_size, bytes), less the multipart envelope, goes through ComfyUI's own /upload/image (type input: it stores any
// file; a different file with a taken name is stored as "name (1).ext", the same file again reuses the existing one); a larger one goes
// through the node's streaming endpoint (nodes/load_video_api.py: same answer, same "(1)" naming, an identical file is stored again, up
// to MAX_LARGE_UPLOAD), sent with XMLHttpRequest for its upload progress, shown in the size line of the player. The file is selected only
// once the server has answered 200 with its stored name; a failed upload keeps the file shown and says why; one upload at a time per
// node. A file dropped ON this node goes through the node-level drop API (node.onDragOver / onDragDrop, claimed synchronously like Load
// Audio's): the first video file of the drop is uploaded and selected, nothing else of the node changes; no new node is created.
//
// Standard / Advanced (node.properties.nexustoolsLoadVideo.output_mode), Save Video's rule: presentation only, the backend inputs and outputs
// never change, no value is ever reset. Standard shows the file, the flips, upload, the player and the outputs video, audio, filename,
// filename_ext, width, height, region_plan (0-5, 10: it came last so saved links keep their indexes, and Standard draws it right under
// height); Advanced adds Pixaroma's loading controls and generate_video_frames (ADVANCED_WIDGETS) and the outputs fps, frame_count, duration,
// video_frames (6-9: video_frames needs generate_video_frames, so the two show together) -- classic through getOutputPos / widgets_start_y, Vue Nodes through one stylesheet rule keyed on this node's block. A
// linked advanced socket always shows Advanced. Loading controls left set while Standard is shown are named under the player
// (activeAdvanced): switch to Advanced to show them.
//
// start_seconds / duration_seconds: two sockets, shown in both modes, for Start / Duration Seconds - NexusTools (any FLOAT works). While
// either is connected the backend selects in seconds and ignores max_frames / skip_first_frames: their values stay, and the line under the
// player says they are ignored. Each Seconds node feeds only its own input (onConnectInput, Load Audio's rule); a Seconds node feeding this
// node alone is set to 0 / the video's length when a file is chosen here (never when a workflow loads), one shared with other loaders is
// left as it is. nexustoolsSourceDuration() (the preview's duration) is the Seconds nodes' range.
//
// WAVEFORM. Under the video, in place of a seek bar: the source's audio over the whole file (peaks computed by the server from the audio
// stream alone: nodes/load_video_api.py, PEAKS_PATH), the AUDIO nodes' waveform (nexustools_audio_timeline.js createWaveform: its drawing,
// 90 px, the global Waveform Color, its playback, Loop and scrub), or a flat line and "No audio". The selection the run
// will load is shown on it -- tinted, its bars lit, its times under the waveform -- as the server computes it with the run's own rule (SELECTION_PATH:
// select_frames, rounding, force_fps and VFR included; never computed here): the start / duration inputs when connected, else the region,
// else max_frames / skip_first_frames (locked: no grips). A timing value only known at run time shows "Selection set at run". While a selection leaves part
// of the file out, the preview plays only it: Play starts at its start, playback stops at its end, a scrub stays inside. Times are the
// file's own (from its first frame). Asked again only when what decides it changes (a file, a widget, a link, a Seconds value, the region:
// selectionQuery's key, checked after canvas frames and graph changes); answers that a newer question overtook are dropped.
//
// REGIONS. Drawn on the waveform with Load Audio's mouse (createWaveform, REGION_CAPS): a drag on empty space draws one, its edges resize
// it, its body moves it; Delete removes the selected one, Reset (the eraser) all of them; a click plays / stops, the
// playhead's triangle scrubs. Stored in the hidden `region` widget (JSON, seconds; saved with the workflow, one change for Undo), they
// replace max_frames / skip_first_frames like the seconds inputs, through FULL | TRIM | MERGE (hidden `timeline_mode`) and, in FULL, the
// Outside regions row -- Video Black | Keep, Audio Mute | Keep (hidden `outside_video` / `outside_audio`) --, shown only while a region
// is (its values stay when it is not). No region: the whole file in every mode. A workflow saved with the one region of before (no mode
// saved) loads in TRIM: what it loaded. ComfyUI gives every widget an input slot (it ignores the Python `socketless` flag): these four
// lose theirs (Speaker Diarization's rule), on creation and again after loading, so nothing can be connected to them. While a start /
// duration input is connected the seconds decide: the regions are kept but ignored and cannot be edited (no second source of truth, no
// Seconds node ever written from here). A file chosen here clears them.
// The preview follows the output: in the gaps the picture goes black (FULL with Video Black, TRIM, and outside the regions in MERGE --
// not in the output) and the sound is muted (FULL with Audio Mute, TRIM); MERGE skips the gaps while playing; Video Keep + Audio Keep
// shows the source.

const NODE_CLASS = "NexusTools_LoadVideo";
const PROPERTY = "nexustoolsLoadVideo";
export const ADVANCED_WIDGETS = Object.freeze(["max_frames", "force_fps", "skip_first_frames", "custom_width", "custom_height", "generate_video_frames"]);
export const ADVANCED_OUTPUTS = Object.freeze([6, 7, 8, 9]); // fps, frame_count, duration, video_frames; region_plan (10) is a Standard output
export const TIMING_INPUTS = Object.freeze(["start_seconds", "duration_seconds"]);
const IGNORED_WHILE_TIMED = ["max_frames", "skip_first_frames"];
export const INTERNAL_WIDGETS = Object.freeze(["region", "timeline_mode", "outside_video", "outside_audio", "selection_mode"]); // set by the node only, never linked
export const VIDEO_EXTENSIONS = Object.freeze(["mp4", "mov", "mkv", "webm", "avi", "m4v", "gif", "mpg", "mpeg", "wmv", "flv", "ogv", "ts"]); // nodes/load_video.py
const SHORT_NAMES = { max_frames: "max", force_fps: "fps", skip_first_frames: "skip", custom_width: "w", custom_height: "h", generate_video_frames: "frames" };
const MIN_W = VIDEO_MIN_W;
const DEFAULT_H = 540; // a new node (Pixaroma's): a comfortable preview; a saved node keeps its own size
export const PEAKS_PATH = "/nexustools/load_video/peaks";
export const SELECTION_PATH = "/nexustools/load_video/selection";
export const AUDIO_PATH = "/nexustools/load_video/audio";
const PEAKS_CACHE = 8; // files whose peaks the page keeps
const SELECTION_DELAY_MS = 60; // a burst of changes (a Seconds slider) asks once
const EDGE = 1e-3; // seconds: at the end of the window
const BLOCK_MIN_H = VIDEO_PREVIEW_H + WAVE_MIN_H + ROW_H * 4 + PAD * 7; // its six rows: five gaps and the padding above and below
const NO_POSITION = -1e7;
const COLORS = { ...TIMELINE_COLORS, accent: "#e8a33c" }; // the timeline's, and the indicator's accent
const STANDARD_REFUSED = "Disconnect the advanced sockets to return to Standard mode.";
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;

// Stable region identity, for Regions Generator: node.properties.nexustoolsRegionIds, one id per region of the `region` widget, in its
// order, kept by the edits that make them (editRegion, a new file) in the same Undo step. The editor never reorders regions, so a region
// moved or resized keeps its id, a new one gets a new id, a deleted one takes its id away. Ids that do not match the regions (a workflow
// from before them, an edit made elsewhere) are all replaced: never an id on another region. The `region` widget and the backend never
// see them. REGIONS_EDITED_EVENT tells the Generators, synchronously, inside the edit's Undo step.
export const REGION_IDS = "nexustoolsRegionIds";
export const REGIONS_EDITED_EVENT = "nexustools:load-video-regions-edited";
// After every repaint of the preview (a file, a region, a seek, a playback tick, a load or an Undo): { node }. Nodes that follow a Load Video
// read it again through nexustoolsLiveSource(); nothing of the Load Video changes.
export const LOAD_VIDEO_STATE_EVENT = "nexustools:load-video-state";
const sameRegion = (x, y) => Math.abs(x.start - y.start) < 1e-6 && Math.abs(x.end - y.end) < 1e-6;
const firstDifference = (a, b) => {
	const i = a.findIndex((r, k) => !b[k] || !sameRegion(r, b[k]));
	return i < 0 ? Math.min(a.length, b.length) : i;
};

export function nextRegionIds(before, ids, after, edited) {
	const taken = new Set();
	const fresh = () => {
		let id;
		do id = `r${Math.random().toString(36).slice(2, 8)}`; while (taken.has(id) || ids?.includes?.(id));
		taken.add(id);
		return id;
	};
	const valid = Array.isArray(ids) && ids.length === before.length && new Set(ids).size === ids.length && ids.every((id) => typeof id === "string" && /^r[0-9a-z]+$/.test(id));
	if (!valid) return after.map(fresh);
	if (after.length === before.length) return [...ids]; // moved or resized: an edit never changes the order
	if (after.length === before.length + 1) {
		const at = Number.isInteger(edited) && edited >= 0 && edited < after.length ? edited : firstDifference(after, before);
		return [...ids.slice(0, at), fresh(), ...ids.slice(at)];
	}
	if (after.length === before.length - 1) {
		const at = firstDifference(before, after);
		return ids.filter((_, i) => i !== at);
	}
	return after.map(fresh); // anything else (all cleared included): new ids only
}

function setRegionIds(node, ids) {
	node.properties[REGION_IDS] = ids;
	window.dispatchEvent(new CustomEvent(REGIONS_EDITED_EVENT, { detail: { node } }));
}

// Selection Mode (nodes/load_video.py): Keep -- Load Video's own behavior, the regions in the waveform color (blue); Replace -- the
// regions are what Regions Generator replaces, always FULL, the Video / Audio policy inside them, drawn orange (REPLACE_COLOR). The regions themselves never
// change with the mode. A Regions Generator takes either: Replace, the regions; Keep, the parts FULL / TRIM leaves between them.
const REPLACE_COLOR = "#e99535"; // orange
export const selectionMode = (node) => (widgetOf(node, "selection_mode")?.value === "replace" ? "replace" : "keep");
const replacing = (node) => selectionMode(node) === "replace";
const regionColor = (node) => (replacing(node) ? REPLACE_COLOR : waveformColor(null));

// Keep | Replace, one change for Undo: Replace also selects FULL; the regions stay as they are.
function setSelectionMode(node, mode) {
	if (selectionMode(node) === mode && (mode === "keep" || timelineMode(node) === "full")) return;
	tracker()?.beforeChange?.();
	widgetOf(node, "selection_mode").value = mode;
	if (mode === "replace") widgetOf(node, "timeline_mode").value = "full";
	tracker()?.afterChange?.();
	refreshSelection(node);
	draw(node);
}
const toast = (severity, detail) => toastAs(app, "Load Video - NexusTools", severity, detail);

// nodes/load_video.py's rule (os.path.splitext): the text after the last dot, never a leading one
export const isVideoFile = (name) => name.lastIndexOf(".") > 0 && VIDEO_EXTENSIONS.includes(name.slice(name.lastIndexOf(".") + 1).toLowerCase());

// The `video` value of an upload's answer: the file relative to the input folder.
export const uploadedValue = ({ name, subfolder }) => (subfolder ? `${subfolder}/${name}` : name);

export function viewURL(value) {
	const i = value.lastIndexOf("/");
	const [subfolder, filename] = i === -1 ? ["", value] : [value.slice(0, i), value.slice(i + 1)];
	return api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=input&subfolder=${encodeURIComponent(subfolder)}`);
}

// The preview's mirror for the flips (the file is never changed).
export const flipTransform = (horizontal, vertical) => (horizontal || vertical ? `scale(${horizontal ? -1 : 1}, ${vertical ? -1 : 1})` : "");

// The advanced controls that change the outputs (every default is 0 or false): [name, value] pairs, in the node's order.
export const activeAdvanced = (values) => ADVANCED_WIDGETS.filter((name) => !!Number(values[name])).map((name) => [name, values[name]]);

// What decides the selection the run will load: the query the server answers (SELECTION_PATH), or null while a connected timing value is
// only known at run time.
export function selectionQuery(node) {
	const query = { filename: widgetOf(node, "video")?.value || "" };
	for (const name of ["max_frames", "force_fps", "skip_first_frames"]) query[name] = Number(widgetOf(node, name)?.value) || 0;
	query.region = JSON.stringify(ownRegions(node)); // the server's priority: connected seconds win over it
	query.timeline_mode = timelineMode(node);
	for (const name of TIMING_INPUTS) {
		const value = timingValue(node, name);
		if (value === null) return null;
		if (value !== undefined) query[name] = value;
	}
	return query;
}

// What a Mixer / Voice Changer track's Loop repeats of the `audio` output in FULL (their sourceLoopSpan, as Load Audio's regions first
// start to last end): its part outside_audio Mute leaves audible, first frame to last, on the frames the server answered for the regions
// (st.selection) -- Keep: the regions; Replace: around the silent regions at either end. null when nothing at its ends is silent, or not
// known yet.
export function audibleSpan(node) {
	const st = node?._ntlv;
	const sel = st?.selection;
	if (!sel || sel.state !== "set" || st.selectionPending || !sel.regions?.length || timelineMode(node) !== "full" || widgetOf(node, "outside_audio")?.value === "keep") return null;
	let [start, end] = [sel.start, sel.end];
	if (widgetOf(node, "selection_mode")?.value === "replace") {
		for (const [a, b] of sel.regions) if (a <= start) start = Math.max(start, b);
		for (const [a, b] of [...sel.regions].reverse()) if (b >= end) end = Math.min(end, a);
		if (start === sel.start && end === sel.end) return null;
	} else [start, end] = [sel.regions[0][0], sel.regions.at(-1)[1]];
	return end > start ? { start: start - sel.start, end: end - sel.start } : null;
}

// What the `audio` output is before any run, when every value it is made from is known now: { name (the video), url, start: 0, end: null } -- the run's own audio of
// those values (AUDIO_PATH: nodes/load_video.py run_selection / run_audio, the frames never decoded), else null (a timing value only known at
// run time). Mixer / Voice Changer - NexusTools play it as they play a Load Audio's known slice.
export function knownAudio(node) {
	const query = selectionQuery(node);
	if (!query?.filename) return null;
	query.region = widgetOf(node, "region")?.value || "[]"; // as the run reads it
	for (const [name, value] of [["outside_video", "black"], ["outside_audio", "mute"], ["selection_mode", "keep"]]) query[name] = widgetOf(node, name)?.value ?? value;
	return { name: query.filename, url: api.apiURL(`${AUDIO_PATH}?${new URLSearchParams(query)}`), start: 0, end: null };
}

// What the `audio` output depends on as far as the page can tell, as one key (Load Audio's selectionKey): its widgets and each timing input --
// its value, or for a value only known at run time the node computing it and that node's widgets. A Mixer / Voice Changer keeps a run's
// audio only while this key is the one the run had.
export function audioKey(node) {
	const timing = TIMING_INPUTS.map((name) => {
		const value = timingValue(node, name);
		if (value !== null) return value ?? "-";
		const origin = linkSource(node.graph, node.inputs.find((i) => i.name === name).link);
		return origin ? [origin.id, origin.mode, origin.widgets?.map((w) => w.value)] : "?";
	});
	return JSON.stringify([["video", "max_frames", "force_fps", "skip_first_frames", ...INTERNAL_WIDGETS].map((name) => widgetOf(node, name)?.value ?? null), timing]);
}

// The `region` widget: [{ start, end }, ...] (seconds), in time order.
export function ownRegions(node) {
	let raw;
	try {
		raw = JSON.parse(widgetOf(node, "region")?.value || "[]");
	} catch {
		return [];
	}
	return (Array.isArray(raw) ? raw : []).filter((r) => Number.isFinite(r?.start) && Number.isFinite(r?.end) && r.start >= 0 && r.end > r.start)
		.map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start);
}

export const timelineMode = (node) => (TIMELINE_MODES.includes(widgetOf(node, "timeline_mode")?.value) ? widgetOf(node, "timeline_mode").value : "full");
const outside = (node, name) => outsideValue(name, widgetOf(node, name)?.value);

// The regions as the waveform shows them: inside the file (cut at its end), none while the seconds decide.
function liveRegions(node) {
	const d = durationOf(node._ntlv);
	return timed(node) || !d ? [] : ownRegions(node).filter((r) => r.start < d).map((r) => ({ start: r.start, end: Math.min(r.end, d) }));
}

// A workflow saved with the one region of before (widgets_values ending with it, no mode): TRIM, the extraction it loaded. Its other saved
// values are untouched; a workflow without a region, or saved with the modes, is left as it is.
export function migrateLegacyValues(values) {
	if (!Array.isArray(values) || values.length !== 10 || typeof values[9] !== "string") return;
	let regions;
	try {
		regions = JSON.parse(values[9]);
	} catch {
		return;
	}
	if (Array.isArray(regions) && regions.length) values.push("trim");
}

// The part of the file the preview plays: the selection when it leaves something out, else null (the whole file).
export function playWindow(selection, duration) {
	if (selection?.state !== "set" || !(selection.end > selection.start)) return null;
	return selection.start <= EDGE && selection.end >= duration - EDGE ? null : { start: selection.start, end: selection.end };
}

// Where output `slot` is drawn: its rank among the shown ones (Standard draws region_plan right under height), or -1 when hidden.
export function outputRow(slot, standard) {
	if (!standard) return slot;
	if (ADVANCED_OUTPUTS.includes(slot)) return -1;
	return slot - ADVANCED_OUTPUTS.filter((hidden) => hidden < slot).length;
}

// --- Standard / Advanced ------------------------------------------------------------------------------------------------------------

const defaultMode = () => (activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS]?.output_mode === "advanced" ? "advanced" : "standard");
const outputMode = (node) => (node.properties?.[PROPERTY]?.output_mode === "advanced" ? "advanced" : "standard");
const writeOutputMode = (node, mode) => (node.properties[PROPERTY] = { output_mode: mode });
const linkedWidgets = (node) => new Set((node.inputs ?? []).filter((i) => i.widget && i.link != null).map((i) => i.widget.name));

function advancedLinkCount(node) {
	let count = 0;
	for (const slot of ADVANCED_OUTPUTS) count += node.outputs?.[slot]?.links?.length ?? 0;
	const linked = linkedWidgets(node);
	return count + ADVANCED_WIDGETS.filter((name) => linked.has(name)).length;
}

const shownMode = (node) => (outputMode(node) === "advanced" || advancedLinkCount(node) > 0 ? "advanced" : "standard");
const timed = (node) => TIMING_INPUTS.some((name) => node.inputs?.find((i) => i.name === name)?.link != null);

// Applies the shown mode. `resize` (classic canvas): true -- a real switch, the node grows or shrinks by the rows shown or hidden, so the
// preview keeps its size; null -- a restore (creation, load, undo): the saved size is kept, so loading never modifies a workflow.
function applyLayout(node, resize) {
	const st = node._ntlv;
	if (!st) return;
	const standard = shownMode(node) === "standard";
	const before = resize && !vueNodesEnabled(app) ? node.computeSize()[1] : 0;
	const linked = linkedWidgets(node);
	let changed = false;
	for (const name of ADVANCED_WIDGETS) {
		const w = widgetOf(node, name);
		const hidden = standard && !linked.has(name);
		// classic canvas: a hidden widget is never laid out, so its input slot would stay at the node's top -- drawn and connectable right
		// above start_seconds while a link is dragged. Placed where nothing is, as the hidden outputs (getOutputPos).
		if (w && hidden) w.y = NO_POSITION;
		if (!w || !!w.hidden === hidden) continue;
		changed = true;
		w.hidden = hidden;
		w.options.hidden = hidden;
	}
	// Vue Nodes rebuild a node's widget rows (reading options.hidden) only when its widget list changes: the same list, seated again
	if (changed && vueNodesEnabled(app)) node.widgets.push(node.widgets.pop());
	node._ntlvStandard = standard;
	const slot = window.LiteGraph.NODE_SLOT_HEIGHT;
	// the slot rows above the widgets: the outputs shown, or the socket inputs when they are more
	const rows = Math.max(node.outputs.length - ADVANCED_OUTPUTS.length, node.inputs.filter((i) => !i.widget).length);
	node.widgets_start_y = standard ? (rows - 0.3) * slot + slot / 2 + 2 : undefined;
	st.wrapper.dataset.nexustoolsLoadVideoMode = standard ? "standard" : "advanced";
	const links = advancedLinkCount(node);
	paintViewSelector(st.view, standard ? "standard" : "advanced");
	st.view.buttons.standard.title = !standard && links ? STANDARD_REFUSED : "Standard: the common options and outputs";
	st.view.buttons.advanced.title = "Advanced: also the loading options (frames, fps, size) and every output";
	renderIndicator(node);
	if (resize && !vueNodesEnabled(app)) node.setSize([node.size[0], Math.max(node.size[1] + node.computeSize()[1] - before, node.computeSize()[1])]);
	node.setDirtyCanvas(true, true);
}

// Standard with loading controls still set: they are named under the player, never silently ignored or reset. In both modes, max_frames /
// skip_first_frames set while the seconds inputs or the region decide are named as ignored, and so is a region while the seconds decide.
// Information only: the indicator does nothing when clicked (the mode switch alone changes the view). Reset (the eraser) is enabled while a
// region exists, ignored or not.
function renderIndicator(node) {
	const st = node._ntlv;
	const values = Object.fromEntries(ADVANCED_WIDGETS.map((name) => [name, widgetOf(node, name)?.value]));
	const label = ([name, value]) => (typeof value === "boolean" ? SHORT_NAMES[name] : `${SHORT_NAMES[name]} ${value}`);
	const region = ownRegions(node).length > 0;
	const by = timed(node) ? "seconds" : region ? "regions" : null;
	const ignored = by ? activeAdvanced(values).filter(([name]) => IGNORED_WHILE_TIMED.includes(name)) : [];
	const active = node._ntlvStandard ? activeAdvanced(values).filter(([name]) => !ignored.some(([i]) => i === name)) : [];
	const regionIgnored = by === "seconds" && region;
	const parts = [...(ignored.length ? [`${by}: ${ignored.map(label).join(", ")} ignored`] : []), ...(regionIgnored ? ["regions ignored"] : []), ...active.map(label)];
	st.indicator.style.display = parts.length ? "" : "none";
	st.indicator.textContent = `● ${parts.join(" · ")}`;
	st.indicator.title = [
		ignored.length ? `${by === "seconds" ? "start_seconds / duration_seconds set" : "The regions drawn on the waveform set"} the selection: ${ignored.map(([name, value]) => `${name} = ${value}`).join(", ")} kept but ignored.` : "",
		regionIgnored ? "start_seconds / duration_seconds are connected: the regions drawn on the waveform are kept but ignored until they are disconnected." : "",
		active.length ? `Advanced loading options in use: ${active.map(([name, value]) => `${name} = ${value}`).join(", ")}. Switch to Advanced to show them.` : "",
	].filter(Boolean).join(" ");
	st.wf.paint(); // Reset follows the region at once
}

function setMode(node, mode) {
	if (mode === shownMode(node)) return;
	if (mode === "standard" && advancedLinkCount(node)) return toast("warn", STANDARD_REFUSED);
	tracker()?.beforeChange?.();
	writeOutputMode(node, mode);
	applyLayout(node, true);
	tracker()?.afterChange?.();
}

// One rule for every Load Video node under Vue Nodes, keyed on the node's own block (node ids repeat across subgraphs).
function ensureModeStyle() {
	if (document.getElementById("nexustools-load-video-mode")) return;
	const style = document.createElement("style");
	style.id = "nexustools-load-video-mode";
	const scope = '[data-node-id]:has([data-nexustools-load-video-mode="standard"])';
	style.textContent = `${ADVANCED_OUTPUTS.map((slot) => `${scope} .lg-slot--output:nth-child(${slot + 1})`).join(",")}{display:none !important;}`;
	document.head.appendChild(style);
}

// --- the player -----------------------------------------------------------------------------------------------------------------------

function showSource(node) {
	const st = node._ntlv;
	const value = widgetOf(node, "video")?.value || "";
	if (value === st.shown) return;
	st.shown = value;
	st.video.pause();
	st.size.textContent = "";
	if (value) {
		st.message.textContent = "";
		st.video.src = viewURL(value);
	} else {
		st.video.removeAttribute("src");
		st.video.load();
		st.message.textContent = "No video: choose one above or upload one";
	}
	loadPeaks(node);
	refreshSelection(node);
}

// --- waveform and selection -----------------------------------------------------------------------------------------------------------

const peaksCache = new Map(); // file -> the promise of its peaks ({ duration, peaks } | null), the PEAKS_CACHE latest

function peaksOf(file) {
	let peaks = peaksCache.get(file);
	if (!peaks) {
		peaks = api.fetchApi(`${PEAKS_PATH}?filename=${encodeURIComponent(file)}`).then((res) => (res.ok ? res.json() : null), () => null);
		peaks.then((body) => body || peaksCache.delete(file)); // a failure is asked again next time
		peaksCache.set(file, peaks);
		if (peaksCache.size > PEAKS_CACHE) peaksCache.delete(peaksCache.keys().next().value);
	}
	return peaks;
}

function loadPeaks(node) {
	const st = node._ntlv;
	const token = ++st.peaksToken;
	Object.assign(st, { peaks: undefined, duration: null });
	draw(node);
	if (!st.shown) return;
	peaksOf(st.shown).then((body) => {
		if (token !== st.peaksToken) return; // another file meanwhile
		Object.assign(st, { peaks: body ? body.peaks : null, duration: body?.duration ?? null, peaksFailed: !body });
		draw(node);
	});
}

const durationOf = (st) => st.duration || (Number.isFinite(st.video.duration) ? st.video.duration : 0);
const windowOf = (node) => playWindow(node._ntlv.selection, durationOf(node._ntlv));

// The selection, asked again when what decides it changed (cheap to call on every canvas frame).
function refreshSelection(node) {
	const st = node._ntlv;
	if (!st) return;
	const query = st.shown ? selectionQuery(node) : undefined;
	const key = JSON.stringify(query ?? null) + (query === null ? "?" : "");
	if (key === st.selectionKey) return;
	st.selectionKey = key;
	const token = ++st.selectionToken;
	clearTimeout(st.selectionTimer);
	st.selectionPending = !!query;
	if (query === undefined) return setSelection(node, { state: "none" });
	if (query === null) return setSelection(node, { state: "unknown" });
	st.selectionTimer = setTimeout(async () => {
		const params = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
		const body = await api.fetchApi(`${SELECTION_PATH}?${params}`).then((res) => (res.ok ? res.json() : null), () => null);
		if (token !== st.selectionToken) return; // a newer question
		st.selectionPending = false;
		setSelection(node, !body ? { state: "failed" } : body.error ? { state: "empty", message: body.error } : { state: "set", ...body });
	}, SELECTION_DELAY_MS);
}

// A new selection: the preview stays inside it (loops over the whole file only when nothing is left out).
function setSelection(node, selection) {
	const st = node._ntlv;
	st.selection = selection;
	const win = windowOf(node);
	const t = st.video.currentTime || 0;
	if (win && (t < win.start - EDGE || t > win.end + EDGE)) st.video.currentTime = st.playhead = win.start;
	// after an edit, the regions now to the frame: a playhead a hair before its region's first frame goes to it (else the picture is black)
	const { regions, own, dragged } = shownSelection(node);
	if (st.snapPlayhead && own && !dragged && !st.selectionPending) {
		st.snapPlayhead = false;
		playheadToRegions(st, st.video, regions, timelineMode(node));
	}
	draw(node);
}

// What the waveform shows and plays: the regions being dragged; else the regions drawn, each as the run's frames once the server has
// answered for them (one answer per region: else as drawn); else the run's window, locked (set by the seconds inputs or max_frames /
// skip_first_frames); unknown until the run: none.
function shownSelection(node) {
	const st = node._ntlv;
	const sel = st.selection;
	const dragged = st.ctl?.preview ?? null;
	const own = liveRegions(node);
	const ran = sel.state === "set" && !st.selectionPending && sel.regions?.length === own.length ? sel.regions.map(([start, end]) => ({ start, end })) : null;
	const regions = dragged ?? (own.length ? (ran ?? own) : null);
	const win = regions ? null : windowOf(node);
	return { dragged, regions: regions ?? (win ? [win] : sel.state === "unknown" ? null : []), own: !!regions, win };
}

// With Preview, the picture of the output at the playhead is black, on the regions as played (to the frame once the server answered): Keep,
// pictureBlack (outside the regions); Replace, inside them under Video Black. Without Preview the source shows everywhere.
function blackedOut(node) {
	if (!previewing(node)) return false;
	const { regions, own } = shownSelection(node);
	if (replacing(node)) return own && outside(node, "outside_video") === "black" && insideRegion(regions, node._ntlv.playhead);
	return own && pictureBlack(regions, node._ntlv.playhead, timelineMode(node), outside(node, "outside_video"));
}
const insideRegion = (regions, t) => regions.some((r) => t >= r.start - 1e-3 && t < r.end + 0.05);

// Without Preview, a tint over the picture where the run changes it: Replace, a light blue where the playhead is outside every region -- the
// part the run keeps (no region: all of it); Keep, a light yellow where the run makes it black (pictureBlack: outside the regions under
// Video Black, TRIM's gaps). Only the displayed image (object-fit: contain), never its letterbox; never the frames themselves.
const PRESERVED_TINT = "rgba(50, 120, 210, 0.20)";
const BLACKED_TINT = "rgba(235, 200, 60, 0.22)";
function paintPreserved(node) {
	const st = node._ntlv;
	const v = st.video;
	const { regions, own } = shownSelection(node);
	const t = st.playhead;
	const tint = previewing(node) || !st.shown || !(v.videoWidth > 0) ? null
		: replacing(node) ? (own && insideRegion(regions, t) ? null : PRESERVED_TINT)
		: own && pictureBlack(regions, t, timelineMode(node), outside(node, "outside_video")) ? BLACKED_TINT : null;
	st.preserved.style.display = tint ? "block" : "none";
	if (!tint) return;
	st.preserved.style.background = tint;
	const fw = st.frame.clientWidth;
	const fh = st.frame.clientHeight;
	const scale = Math.min(fw / v.videoWidth, fh / v.videoHeight);
	const w = v.videoWidth * scale;
	const h = v.videoHeight * scale;
	Object.assign(st.preserved.style, { left: `${(fw - w) / 2}px`, top: `${(fh - h) / 2}px`, width: `${w}px`, height: `${h}px` });
}
// With Preview in Replace, the regions are silent under Audio Mute (Keep's gaps: createWaveform's muteGaps); without Preview, the source's sound
const silencedAt = (node, t) => {
	const { regions, own } = shownSelection(node);
	return previewing(node) && replacing(node) && own && outside(node, "outside_audio") === "mute" && insideRegion(regions, t);
};

function draw(node) {
	const st = node._ntlv;
	const v = st.video;
	const d = durationOf(st);
	if (!st.playing && !st.drag) st.playhead = restingPlayhead(st); // at rest the video says where it is (a seek, a new file)
	const position = formatTime(st.playhead);
	st.showTime(position);
	// a new width (the waveform's ResizeObserver redraws) or one more digit (minutes, an hour): does it still fit beside the buttons?
	const fit = `${st.bar.clientWidth}|${position.length}`;
	if (fit !== st.playheadFit) {
		st.playheadFit = fit;
		placePlayhead(st.bar, st.row2, st.time, st.download);
	}
	st.total.textContent = d ? `Duration: ${formatTime(d)}` : "";
	const ready = !!st.shown;
	for (const b of [st.play, st.mute, st.download, st.fullscreen]) b.disabled = !ready;
	st.bar.style.opacity = ready ? "" : "0.4";
	const mode = timelineMode(node);
	const choices = mode === "full" && liveRegions(node).length > 0; // FULL's Outside regions row: only while a region is
	paintOutsideRow(st.outside, choices, { outside_video: outside(node, "outside_video"), outside_audio: outside(node, "outside_audio") }, ACCENT);
	paintSelectionRow(node);
	st.blackout.style.display = ready && blackedOut(node) ? "flex" : "none";
	paintPreserved(node);
	st.mute.apply(); // Replace + Audio Mute: the regions are silent, the rest is heard -- unless the Mute button is off
	st.wf.paint();
	for (const [m, b] of Object.entries(st.modeButtons)) { // Replace is always FULL: TRIM / MERGE shown, not offered
		const off = replacing(node) && m !== "full";
		b.disabled = off;
		b.style.opacity = off ? "0.35" : "";
		b.style.cursor = off ? "not-allowed" : "";
		b.title = off ? "Replace mode always loads the whole video (FULL)" : b.dataset.title ?? b.title;
	}
	if (!ready) return (st.info.textContent = "");
	// beside Start / End, as Load Audio: how many regions and what they make (a window of the inputs: its times, it has no field)
	const { dragged, regions, own, win } = shownSelection(node);
	const sel = st.selection;
	const span = (r) => `${formatTime(r.start)} – ${formatTime(r.end)}  (${(r.end - r.start).toFixed(3)} s)`;
	const known = sel.state === "set" && !st.selectionPending && !dragged;
	const emitted = known && own ? sel.frames / sel.fps : emittedSeconds(regions ?? [], mode, d);
	const regionsText = () => `${regions.length} region${regions.length > 1 ? "s" : ""} → ${emitted.toFixed(3)} s`; // the mode is lit above
	const regionsTitle = replacing(node) ? `Replace: the whole video; inside the regions (replaced by Regions Generator), video ${outside(node, "outside_video")}, audio ${outside(node, "outside_audio")}; outside them, the source unchanged`
		: { full: `FULL: the whole video; outside the regions, video ${outside(node, "outside_video")}, audio ${outside(node, "outside_audio")}`,
			trim: "TRIM: first region start to last region end, black and silent between", merge: "MERGE: the regions end to end" }[mode];
	const [text, color, title] = st.peaks === undefined ? ["Analysing audio…", COLORS.dim, ""]
		: !regions ? ["Selection set at run", COLORS.dim, "A connected value is only known when the workflow runs"]
		: sel.state === "empty" && !dragged ? ["Empty selection: the run will stop", COLORS.error, sel.message ?? ""]
		: own ? [regionsText(), COLORS.text, `The regions drawn on the waveform. ${regionsTitle}. Output: ${emitted.toFixed(3)} s`]
		: win ? [span(win), COLORS.text, "Set by start_seconds / duration_seconds or max_frames / skip_first_frames"] : ["", COLORS.text, ""]; // the whole file: nothing to say
	Object.assign(st.info, { textContent: text, title });
	st.info.style.color = color;
}

// A file chosen here (never a workflow load): once the browser knows its length, the Start / Duration Seconds nodes that feed this node
// alone (through legacy Reroutes) are set to 0 / that length, as Load Audio does, inside one change for Undo. One feeding other loaders too
// is left as it is.
function sourceChosen(node) {
	const st = node._ntlv;
	const value = widgetOf(node, "video")?.value || "";
	if (app.configuringGraph || !value || !timed(node)) return;
	const t = tracker();
	t?.beforeChange?.();
	const done = (ok) => {
		st.video.removeEventListener("loadedmetadata", onMeta);
		st.video.removeEventListener("error", onError);
		if (ok && st.shown === value) resetTimeControllers(node);
		t?.afterChange?.();
	};
	const onMeta = () => done(true);
	const onError = () => done(false);
	st.video.addEventListener("loadedmetadata", onMeta);
	st.video.addEventListener("error", onError);
}

function resetTimeControllers(node) {
	const duration = Math.round(node._ntlv.video.duration * 1e6) / 1e6;
	for (const [name, value] of [["start_seconds", 0], ["duration_seconds", duration]]) {
		const link = node.inputs?.find((i) => i.name === name)?.link;
		const origin = link == null ? null : linkSource(node.graph, link);
		if (origin && SECONDS_INPUTS[origin.type] === name && origin.nexustoolsLoaders().length === 1) origin.nexustoolsSetValue(value);
	}
}

function showFlips(node) {
	node._ntlv.video.style.transform = flipTransform(!!widgetOf(node, "flip_horizontal")?.value, !!widgetOf(node, "flip_vertical")?.value);
}

function download(node) {
	const st = node._ntlv;
	if (!st.shown) return;
	const link = document.createElement("a");
	link.href = viewURL(st.shown);
	link.download = st.shown.slice(st.shown.lastIndexOf("/") + 1);
	link.click();
}

// [Keep | Replace] at the right end of the Start / End row.
function selectionGroup(node) {
	const group = document.createElement("span");
	group.style.cssText = "flex:none;display:flex;width:96px;margin-left:auto;";
	const buttons = {
		keep: button("Keep", "Keep: the regions are what the run loads (FULL / TRIM / MERGE, the Outside regions policy)", "flex:1 1 0;border-radius:4px 0 0 4px;"),
		replace: button("Replace", "Replace: the regions are what Regions Generator replaces; the whole video (FULL), the Inside regions policy, the rest unchanged", "flex:1 1 0;border-radius:0 4px 4px 0;border-left:0;"),
	};
	for (const [mode, b] of Object.entries(buttons)) {
		b.addEventListener("click", () => setSelectionMode(node, mode));
		group.appendChild(b);
	}
	return { group, buttons };
}

// Standard | Advanced in Keep | Replace's style (font, border, the lit one in the NexusTools Default Color, the other #222), at its own widths
const VIEW_WIDTHS = { standard: 67, advanced: 70 };
function styleViewSelector(view) {
	Object.assign(view.el.style, { flexDirection: "row", flex: "none" });
	for (const [mode, b] of Object.entries(view.buttons)) {
		Object.assign(b.style, { width: `${VIEW_WIDTHS[mode]}px`, fontSize: "10px", fontWeight: "400", border: "1px solid #4a4a4a",
			borderRadius: mode === "standard" ? "4px 0 0 4px" : "0 4px 4px 0" });
	}
	view.buttons.advanced.style.borderLeft = "0";
}
function paintViewSelector(view, mode) {
	paintModeSelector(view, mode, ACCENT); // its lit state (and the click it refuses on the lit one)
	for (const [m, b] of Object.entries(view.buttons)) {
		const on = m === mode;
		Object.assign(b.style, { background: on ? ACCENT : "#222", color: on ? "#111" : COLORS.text, borderColor: on ? ACCENT : "#4a4a4a" });
	}
}

// Preview (node.properties, saved with the workflow, never in the prompt): on, the player plays what the run makes -- Keep: black and / or
// silent outside the regions as the policy says (FULL), TRIM's black and silent gaps; Replace: black and / or silent inside them. Off, the
// source as it is, picture and sound, with a tint where the run changes the picture: Keep, yellow where it goes black; Replace, blue where it
// is kept (outside the regions).
const PREVIEW_PROPERTY = "nexustoolsLoadVideoPreview";
const previewing = (node) => !!node.properties?.[PREVIEW_PROPERTY];

function previewToggle(node) {
	const label = document.createElement("label");
	label.style.cssText = `flex:none;display:inline-flex;align-items:center;gap:4px;color:${COLORS.dim};cursor:pointer;`;
	label.title = "Preview: play what the run makes of the regions (black and silent parts as the Video / Audio policy says). Off: the source, with a tint where the run changes the picture";
	const box = document.createElement("input");
	box.type = "checkbox";
	box.style.cssText = "margin:0;cursor:pointer;";
	label.addEventListener("pointerdown", (e) => e.stopPropagation()); // never a node drag
	box.addEventListener("change", () => {
		tracker()?.beforeChange?.();
		node.properties[PREVIEW_PROPERTY] = box.checked;
		tracker()?.afterChange?.();
		draw(node);
	});
	label.append(box, document.createTextNode("Preview"));
	return { label, box };
}

function paintSelectionRow(node) {
	const st = node._ntlv;
	const mode = selectionMode(node);
	for (const [m, b] of Object.entries(st.selectionButtons)) {
		const on = m === mode;
		const color = m === "replace" ? REPLACE_COLOR : ACCENT;
		Object.assign(b.style, { background: on ? color : "#222", color: on ? "#111" : COLORS.text, borderColor: on ? color : "#4a4a4a" });
	}
	// FULL's policy row: inside the regions in Replace, outside them in Keep
	const where = mode === "replace" ? "inside" : "outside";
	st.policyText.textContent = mode === "replace" ? "Inside regions" : "Outside regions";
	st.outsideRow.title = mode === "replace" ? "Replace keeps everything outside the regions. Inside them: Video Black or Keep, Audio Mute or Keep (what Regions Generator works from)"
		: "FULL keeps the video's length. Outside the regions: Video Black or Keep, Audio Mute or Keep (Keep + Keep = the source, to compare)";
	for (const [name, choices] of Object.entries(st.outsideButtons)) {
		for (const [value, b] of Object.entries(choices)) b.title = `${name === "outside_video" ? "Video" : "Audio"} ${where} the regions: ${{ black: "black frames", keep: name === "outside_video" ? "the source's frames" : "the source's sound", mute: "silence" }[value]}`;
	}
	st.previewBox.checked = previewing(node);
	st.blackout.textContent = mode === "replace" ? "Replaced region" : "Outside the regions";
	window.dispatchEvent(new CustomEvent(LOAD_VIDEO_STATE_EVENT, { detail: { node } }));
}

// The playhead at rest: the start of the frame the player shows (frameStart, at the selection's fps), so its line, its time and a snapped
// edge are one frame boundary -- the media's own time (3.872 s at 24 fps) is inside that frame (frame 92, 3.833 s). Nothing is sought;
// playing and scrubbing keep the media's time.
function restingPlayhead(st) {
	const t = st.video.currentTime || 0;
	const fps = st.selection.state === "set" ? st.selection.fps : 0;
	return fps ? frameStart(t, fps) : t;
}

// The regions drawn: one change for Undo.
function editRegion(node, regions) {
	const st = node._ntlv;
	const round = (t) => Math.round(t * 1e6) / 1e6;
	const edited = regions[st.ctl?.selected ?? -1] ?? null; // the region the gesture made, moved or resized
	const ids = nextRegionIds(ownRegions(node), node.properties[REGION_IDS], regions, st.ctl?.selected);
	tracker()?.beforeChange?.();
	widgetOf(node, "region").value = JSON.stringify(regions.map((r) => ({ start: round(r.start), end: round(r.end) })));
	setRegionIds(node, ids);
	tracker()?.afterChange?.();
	playheadToRegions(st, st.video, liveRegions(node), timelineMode(node), edited); // Replace is FULL: the playhead stays
	st.snapPlayhead = regions.length > 0; // to its first frame once the server has put the regions on frames (setSelection)
	renderIndicator(node);
	refreshSelection(node);
	draw(node); // the Outside regions row and the picture follow at once
}

// FULL | TRIM | MERGE and FULL's Outside regions choices: one change for Undo each.
function setChoice(node, name, value) {
	const w = widgetOf(node, name);
	if (w.value === value) return;
	tracker()?.beforeChange?.();
	w.value = value;
	tracker()?.afterChange?.();
	refreshSelection(node);
	draw(node);
}

function createBlock(node) {
	const st = node._ntlv;
	const wrapper = document.createElement("div");
	wrapper.style.cssText = `display:flex;flex-direction:column;gap:${PAD}px;width:100%;height:100%;min-height:${BLOCK_MIN_H}px;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:11px ${FONT};color:${COLORS.text};`;
	const frame = document.createElement("div");
	frame.style.cssText = `position:relative;flex:1 1 0;min-height:${VIDEO_PREVIEW_H}px;border-radius:3px;background:#000;overflow:hidden;cursor:pointer;`;
	frame.title = "Click: play / pause";
	const video = document.createElement("video");
	video.preload = "metadata";
	video.playsInline = true;
	video.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;";
	const message = document.createElement("div");
	message.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 12px;text-align:center;color:${COLORS.dim};pointer-events:none;`;
	// the output's picture outside the regions (blackedOut): black over the source
	const blackout = blackoutOverlay();
	const preserved = document.createElement("div");
	preserved.style.cssText = `position:absolute;display:none;background:${PRESERVED_TINT};pointer-events:none;`;
	frame.append(video, preserved, blackout, message);
	const frameObserver = new ResizeObserver(() => paintPreserved(node)); // the node resized: the displayed image moves
	frameObserver.observe(frame);
	Object.assign(st, { wrapper, frame, video, message, blackout, preserved, frameObserver });

	// the waveform (createWaveform): the video's audio, its regions (Reset: the eraser), the run's window locked, playback inside the window
	st.wf = createWaveform(st, {
		media: () => video,
		view: () => {
			const d = durationOf(st);
			if (!st.shown || !d || st.peaks === undefined) return { peaks: null };
			const peaks = st.peaks ?? [];
			const { regions, own } = shownSelection(node);
			return { peaks, gain: peaksGain(peaks), regions, locked: !own, message: peaks.length ? "" : "No audio" };
		},
		duration: () => durationOf(st),
		ready: () => !!st.shown,
		mode: () => timelineMode(node),
		// with Preview only; Replace mutes inside the regions instead (draw: silencedAt), never the gaps
		muteGaps: () => previewing(node) && !replacing(node) && (timelineMode(node) !== "full" || outside(node, "outside_audio") === "mute"),
		color: () => regionColor(node),
		caps: REGION_CAPS,
		regions: () => liveRegions(node),
		editable: () => !timed(node),
		commit: (regions) => editRegion(node, regions),
		regionFields: true,
		redraw: () => draw(node),
		grow: false,
		loop: true,
		modes: (mode) => (!replacing(node) || mode === "full") && setChoice(node, "timeline_mode", mode),
		// a Start / End snapped to the playhead: the start of the frame it shows (restingPlayhead), never while playing or before the frame
		// rate is known
		snapTime: () => (st.playing || st.selection.state !== "set" ? null : frameStart(st.playhead, st.selection.fps)),
		reset: () => {
			st.ctl.selected = null;
			editRegion(node, []);
		},
		resetTitle: "Remove every region drawn on the waveform (connected Start / Duration Seconds are not changed)",
		resetDisabled: () => !ownRegions(node).length,
		onPlayError: (e) => toast("error", `Cannot play ${st.shown} in the browser: ${e.message}. The node can still load it.`),
	});
	st.canvas.title = "The source's audio. Drag: draw a region the run loads (edges resize, body moves; Delete removes the selected one, the eraser all of them). Click: play / pause. Drag the playhead's triangle: seek";

	// Save Video's rows: every button (Play, Loop, Mute, FULL | TRIM | MERGE, Reset, the playhead, then at the right Download and
	// Fullscreen; the playhead goes first on the information line when the row cannot hold it: placePlayhead); Start / End of the selected
	// region and the selection's line over FULL's Outside regions row, the Standard / Advanced selector at the right of both; then, centred, the
	// information (the length, the size, the indicator)
	const bar = document.createElement("div");
	bar.style.cssText = rowStyle();
	const mute = muteButton(video, () => !silencedAt(node, node._ntlv.playhead));
	const downloadBtn = iconButton(DOWNLOAD_ICON_SVG, "Download this video");
	const fullscreen = iconButton(FULLSCREEN_ICON_SVG, "Fullscreen");
	const time = document.createElement("span");
	time.title = "Playhead";
	time.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	bar.append(st.wf.play, st.wf.loopBtn, mute, st.wf.modes, st.wf.resetBtn, time, downloadBtn, fullscreen);

	const row2 = document.createElement("div");
	row2.style.cssText = rowStyle(8);
	const total = document.createElement("span");
	total.title = "Length of the source video";
	total.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	const size = document.createElement("span");
	size.style.cssText = `flex:none;color:${COLORS.dim};`;
	size.title = "Size of the source video (the outputs width / height follow the resize options)";
	const info = document.createElement("span"); // the selection's line, as Load Audio's
	info.style.cssText = "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;";
	const indicator = document.createElement("span");
	indicator.style.cssText = `display:none;flex:0 1 auto;min-width:0;height:20px;line-height:18px;box-sizing:border-box;padding:0 6px;border:1px solid ${COLORS.accent};border-radius:4px;color:${COLORS.accent};overflow:hidden;text-overflow:ellipsis;cursor:default;`;
	const view = modeSelector((mode) => setMode(node, mode));
	styleViewSelector(view); // side by side at the right of the bottom row (the shared selector stacks them)
	const clipInfo = document.createElement("span"); // length, size and the indicator, centred in the room left of Standard | Advanced
	clipInfo.style.cssText = "flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:8px;overflow:hidden;";
	clipInfo.append(total, size, indicator);
	row2.append(clipInfo, view.el);
	const selection = selectionGroup(node);
	st.wf.regionRow.append(info, selection.group);
	const outsideControls = outsideRow((name, value) => setChoice(node, name, value)); // FULL with regions: what lies outside them (Replace: inside)
	const preview = previewToggle(node);
	const policyRow = document.createElement("div"); // the policy row (kept in place while hidden) and, always shown, Preview right after it
	policyRow.style.cssText = rowStyle(8);
	outsideControls.row.style.flex = "none";
	preview.label.style.marginLeft = "3px"; // 11 px after Audio's Mute | Keep
	// "Outside regions" / "Inside regions" in one cell as wide as the longer one, so nothing after it moves with the mode
	const policyLabel = outsideControls.row.firstChild;
	const policyText = document.createElement("span");
	const policyWidest = document.createElement("span");
	policyWidest.textContent = "Outside regions";
	policyWidest.style.visibility = "hidden";
	for (const s of [policyText, policyWidest]) s.style.gridArea = "1 / 1";
	policyLabel.textContent = "";
	policyLabel.style.display = "inline-grid";
	policyLabel.append(policyText, policyWidest);
	policyRow.append(outsideControls.row, preview.label);
	for (const b of Object.values(st.wf.modeButtons)) b.dataset.title = b.title; // given back when Replace releases TRIM / MERGE
	wrapper.append(frame, st.canvas, bar, st.wf.regionRow, policyRow, row2);

	frame.addEventListener("click", (e) => {
		e.stopPropagation();
		st.wf.toggle();
	});
	downloadBtn.addEventListener("click", () => download(node));
	// the whole player goes fullscreen (a fullscreen <video> loses its CSS mirror and has no controls of its own here)
	fullscreen.addEventListener("click", () => wrapper.requestFullscreen?.().catch((e) => toast("error", `Fullscreen is not available: ${e.message}`)));
	// Classic canvas: a drop on the DOM part never reaches the graph canvas's dragover, so point ComfyUI's document drop listener at this
	// node. Vue Nodes route drops over the node themselves.
	wrapper.addEventListener("dragover", (e) => {
		if (!draggingFiles(e)) return;
		e.preventDefault();
		if (!vueNodesEnabled(app)) app.dragOverNode = node;
	});
	for (const type of ["timeupdate", "loadedmetadata", "durationchange", "seeked"]) video.addEventListener(type, () => draw(node));
	video.addEventListener("loadedmetadata", () => showProgress(node, null));
	video.addEventListener("error", () => {
		if (!st.shown) return;
		const ext = st.shown.slice(st.shown.lastIndexOf(".") + 1).toUpperCase();
		message.textContent = `This browser cannot preview this ${ext} file. The node can still load it.`;
	});
	Object.assign(st, { showTime: playheadField(time, "▼", st.wf.seek), bar, row2, play: st.wf.play, mute, time, total, download: downloadBtn, fullscreen, size, indicator, view, resetBtn: st.wf.resetBtn, info, outside: outsideControls, outsideRow: outsideControls.row, outsideButtons: outsideControls.buttons,
		modeButtons: st.wf.modeButtons, selectionButtons: selection.buttons, previewBox: preview.box, policyText });
}

// --- upload ---------------------------------------------------------------------------------------------------------------------------

export const NATIVE_UPLOAD_DEFAULT = 100 * 1024 * 1024; // ComfyUI's default --max-upload-size, for a server that announces none
export const MULTIPART_MARGIN = 64 * 1024; // the form's boundary lines and part headers count toward the server's limit
export const MAX_LARGE_UPLOAD = 4 * 1024 ** 3; // nodes/load_video_api.py MAX_UPLOAD_BYTES
export const LARGE_UPLOAD_PATH = "/nexustools/load_video/upload";

// The route of a file of `size` bytes: ComfyUI's, when the whole form fits its limit, else the node's streaming one.
export const uploadRoute = (size, nativeLimit) => (size + MULTIPART_MARGIN <= nativeLimit ? "native" : "nexustools");

function nativeUploadLimit() {
	const limit = api.getServerFeature?.("max_upload_size");
	return Number.isFinite(limit) && limit > 0 ? limit : NATIVE_UPLOAD_DEFAULT;
}

const sizeText = (bytes) => (bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(2)} GiB` : `${Math.round(bytes / 1024 ** 2)} MiB`);

// The streaming route; resolves like a Response (status, statusText, json()), rejects when the connection drops. fetch() reports no
// upload progress, XMLHttpRequest does; the File itself is sent, never a copy.
function uploadLarge(file, onProgress) {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("POST", api.apiURL(LARGE_UPLOAD_PATH));
		if (api.user) xhr.setRequestHeader("Comfy-User", api.user); // what api.fetchApi adds
		xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
		xhr.onload = () => resolve({ status: xhr.status, statusText: xhr.statusText, json: async () => JSON.parse(xhr.responseText) });
		xhr.onerror = () => reject(new Error("the connection was lost during the upload"));
		xhr.onabort = () => reject(new Error("the upload was interrupted"));
		const body = new FormData();
		body.append("file", file);
		xhr.send(body);
	});
}

async function failureText(res, route) {
	if (route === "native" && res.status === 413) return "HTTP 413, the file is larger than ComfyUI's upload limit (--max-upload-size, 100 MB by default). A video already in the input folder can still be chosen in the list";
	let error = "";
	try {
		error = (await res.json())?.error ?? "";
	} catch {} // not a JSON answer (a proxy, a server page)
	return `HTTP ${res.status} ${error || res.statusText || ""}`.trim();
}

// The size line of the player: the upload's progress while one runs, the source's size otherwise.
function showProgress(node, text) {
	const st = node._ntlv;
	st.size.textContent = text ?? (st.video.videoWidth ? `Res: ${st.video.videoWidth}x${st.video.videoHeight}` : "");
}


export async function uploadAndSelect(node, file) {
	const st = node._ntlv;
	if (!isVideoFile(file.name)) return toast("error", `"${file.name}" is not a supported video file (${VIDEO_EXTENSIONS.join(", ")}).`);
	if (st.uploading) return toast("warn", `"${st.uploading}" is still uploading to this node: "${file.name}" was not uploaded. Drop it again once it is done.`);
	st.uploading = file.name;
	try {
		const route = uploadRoute(file.size, nativeUploadLimit());
		if (route === "nexustools" && file.size > MAX_LARGE_UPLOAD) throw new Error(`${sizeText(file.size)} is above the ${sizeText(MAX_LARGE_UPLOAD)} limit of the NexusTools upload`);
		let res;
		if (route === "native") {
			const body = new FormData();
			body.append("image", file); // ComfyUI's upload field name, whatever the media
			body.append("type", "input");
			res = await api.fetchApi("/upload/image", { method: "POST", body });
		} else {
			showProgress(node, `Uploading 0 % · ${file.name}`);
			res = await uploadLarge(file, (ratio) => showProgress(node, `Uploading ${Math.floor(ratio * 100)} % · ${file.name}`));
		}
		if (res.status !== 200) throw new Error(await failureText(res, route));
		const value = uploadedValue(await res.json());
		const w = widgetOf(node, "video");
		if (!w.options.values.includes(value)) w.options.values.push(value);
		w.value = value;
		w.callback?.(value);
		node.graph?.setDirtyCanvas(true, false);
		tracker()?.checkState?.();
	} catch (e) {
		toast("error", `Upload of "${file.name}" failed: ${e.message}`);
	} finally {
		st.uploading = null;
		if (st.size.textContent.startsWith("Uploading")) showProgress(node, null);
	}
}

const draggingFiles = (e) => !!e?.dataTransfer?.types?.includes("Files");

// A drop on the node: the first video file is loaded; the others are named, never loaded.
function dropFiles(node, files) {
	const file = files.find((f) => isVideoFile(f.name));
	if (!file) return toast("error", `${files.map((f) => `"${f.name}"`).join(", ")}: not a supported video file (${VIDEO_EXTENSIONS.join(", ")}).`);
	if (files.length > 1) toast("warn", `Only "${file.name}" was loaded: a Load Video node holds one video.`);
	uploadAndSelect(node, file);
}

function selectFile(node) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = VIDEO_EXTENSIONS.map((ext) => `.${ext}`).join(",");
	input.onchange = () => input.files[0] && uploadAndSelect(node, input.files[0]);
	input.click();
}

// --- the ⚙ panel ----------------------------------------------------------------------------------------------------------------------
// The NexusTools panel shell; its control edits a draft, nothing reaches the node before Save.
//   Reset            the draft becomes the saved default (what a new node gets)
//   Factory reset    the draft becomes Standard; the saved default is not touched
//   Save             writes the draft to this node, as one change, and closes
//   Save as default  the same Save, then the draft becomes the view of every NEW Load Video node
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Load Video Settings", width: 300, marker: "nexustoolsLoadVideoSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { section, close } = shell;
	let draft = shownMode(node);
	const view = el("select", `box-sizing:border-box;width:100%;height:24px;padding:0 4px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};cursor:pointer;`);
	view.add(new Option("Standard", "standard"));
	view.add(new Option("Advanced", "advanced"));
	view.addEventListener("change", () => {
		draft = view.value;
		update();
	});
	const nodeSection = section("Node");
	const row = el("label", "display:grid;grid-template-columns:96px 1fr;align-items:center;gap:8px;min-height:26px;");
	row.append(el("span", "color:#b9bec6;", "View"), view);
	nodeSection.appendChild(row);
	const hint = el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;");
	nodeSection.appendChild(hint);

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved default. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in setting (Standard). Nothing is saved until you press Save.";
	saveBtn.title = "Apply this to this node.";
	defaultBtn.title = "Apply it to this node, then make it the view every new Load Video node starts with.";

	function update() {
		const links = advancedLinkCount(node);
		if (links) draft = "advanced"; // a linked advanced socket is never hidden
		view.value = draft;
		view.options[0].disabled = links > 0;
		hint.textContent = links ? STANDARD_REFUSED : draft === "standard" ? "Shows the file, the flips, the player and the outputs video, audio, filename, filename_ext, width, height, region_plan. Advanced options left set stay in use and are named under the player." : "Also shows max_frames, force_fps, skip_first_frames, custom_width, custom_height, generate_video_frames and the outputs fps, frame_count, duration, video_frames.";
	}
	resetBtn.addEventListener("click", () => {
		draft = defaultMode();
		update();
	});
	factoryBtn.addEventListener("click", () => {
		draft = "standard";
		update();
	});
	saveBtn.addEventListener("click", () => {
		setMode(node, draft);
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		setMode(node, draft);
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { output_mode: draft });
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});
	update();
	shell.show(nodeClientRect(node));
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ----------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.LoadVideo",
	setup() {
		ensureModeStyle();
		// a Seconds value, a link or an upstream widget can change at any time: the selection is checked again after every canvas frame (its
		// key only: nothing is asked unless it changed) and every graph change (Vue Nodes draw no frame for a widget edit)
		const check = () => {
			for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE_CLASS) refreshSelection(node);
		};
		// a graph zoom changes the waveform's backing-store sharpness but fires no ResizeObserver
		const zoomed = () => {
			for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntlv && zoomChanged(node._ntlv)) draw(node);
		};
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			check();
			zoomed();
			return r;
		};
		api.addEventListener("graphChanged", check);
		onWaveformColor(() => {
			for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntlv) draw(node);
		});
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntlv = { shown: null, uploading: null, peaks: undefined, duration: null, peaksToken: 0, selection: { state: "none" }, selectionKey: null,
				selectionToken: 0, selectionPending: false, selectionTimer: 0 };
			createBlock(this);
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				Object.assign(w, { computeSize: () => [0, -4], type: "hidden", draw: () => {}, tooltip: undefined });
				w.options.tooltip = undefined;
				w.options.hidden = true; // Vue Nodes: no widget row
			}
			dropInternalSlots(this, INTERNAL_WIDGETS);
			const region = widgetOf(this, "region");
			const video = widgetOf(this, "video");
			video.value = ""; // a new node (or one recreated with its values reset) holds no video, not the list's first file; configure() puts a saved one back
			const videoCallback = video.callback;
			video.callback = (...args) => {
				const cr = videoCallback?.apply(video, args);
				const chosen = (video.value || "") !== this._ntlv.shown && !app.configuringGraph;
				if (chosen) { // drawn on another file: gone before the new file's selection is asked, and their ids with them
					region.value = "[]";
					setRegionIds(this, []);
				}
				showSource(this);
				if (chosen) {
					renderIndicator(this);
					sourceChosen(this); // a new src: its loadedmetadata (or error) comes
				}
				return cr;
			};
			for (const name of ["flip_horizontal", "flip_vertical"]) {
				const w = widgetOf(this, name);
				const callback = w.callback;
				w.callback = (...args) => {
					const cr = callback?.apply(w, args);
					showFlips(this);
					return cr;
				};
			}
			for (const name of ADVANCED_WIDGETS) {
				const w = widgetOf(this, name);
				const callback = w.callback;
				w.callback = (...args) => {
					const cr = callback?.apply(w, args);
					renderIndicator(this);
					refreshSelection(this);
					return cr;
				};
			}
			// after every value widget (no hole in widgets_values), before the player: Pixaroma's order
			const upload = this.addWidget("button", "upload", null, () => selectFile(this), { serialize: false });
			upload.label = "choose video to upload";
			upload.serialize = false;
			const widget = this.addDOMWidget("nexustools_load_video", "div", this._ntlv.wrapper, { serialize: false, hideOnZoom: false, getMinHeight: () => BLOCK_MIN_H });
			widget.serialize = false;
			// no computeSize: the player takes the node's spare height, in both renderers
			widget.computeLayoutSize = () => ({ minHeight: BLOCK_MIN_H, minWidth: 1 });
			// a new node takes the default view; configure() then puts a saved or copied node's own back over it
			writeOutputMode(this, defaultMode());
			applyLayout(this, null);
			showFlips(this);
			showSource(this);
			// Save Video's width (its socket labels never widen the player), at least its content's height: frontend 1.43.17's classic rows are
			// taller than DEFAULT_H allows for
			this.size = [MIN_W, Math.max(this.size?.[1] ?? 0, DEFAULT_H, this.computeSize()[1])];
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			const regions = ownRegions(this);
			const ids = nextRegionIds(regions, this.properties[REGION_IDS], regions);
			if (JSON.stringify(ids) !== JSON.stringify(this.properties[REGION_IDS])) this.properties[REGION_IDS] = ids; // saved before them: new ids
			applyLayout(this, null); // its saved values, mode and links; its saved size is kept (a restore is not a modification)
			showFlips(this);
			showSource(this);
			refreshSelection(this); // its saved widgets and regions, without waiting for a canvas frame
			dropInternalSlots(this, INTERNAL_WIDGETS); // configure() re-adds saved ones
			draw(this);
			return r;
		};

		// a workflow saved with the one region of before: migrateLegacyValues, on the saved data, before the frontend gives the widgets their
		// values by index
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info) {
			migrateLegacyValues(info?.widgets_values);
			return configure.apply(this, arguments);
		};

		// The preview's length (seconds), or null while it is unknown: the range of the Start / Duration Seconds nodes feeding this node
		// (web/nexustools_seconds.js). Read only.
		nodeType.prototype.nexustoolsSourceDuration = function () {
			const v = this._ntlv?.video;
			return this._ntlv?.shown && v && v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0 ? v.duration : null;
		};

		// What a node following this one live reads (Video Frame Extractor): the file shown, its <video> (its time and frames are the source's
		// own: the flips are CSS, the black an overlay) and the regions drawn ([{ start, end }] seconds, ownRegions); null without a file. Read only.
		nodeType.prototype.nexustoolsLiveSource = function () {
			const st = this._ntlv;
			return st?.shown ? { file: st.shown, media: st.video, regions: ownRegions(this) } : null;
		};

		// A Start Seconds feeds start_seconds, a Duration Seconds duration_seconds (also through legacy Reroutes, whichever end the link was
		// dragged from): Load Audio's rule. Any other FLOAT source is free.
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot, type, output, originNode) {
			const name = this.inputs?.[slot]?.name;
			// a loading control hidden by Standard takes no new link -- not even from a drop on the title or body, which ComfyUI gives to the
			// first input of the link's type (max_frames for an INT, force_fps for a FLOAT once both seconds sockets are taken). A linked one
			// is never hidden.
			if (ADVANCED_WIDGETS.includes(name) && widgetOf(this, name)?.hidden) {
				toast("warn", `${name} is hidden in Standard mode: switch to Advanced to connect a link to it.`);
				return false;
			}
			const source = originNode?.type === "Reroute" ? linkSource(this.graph, originNode.inputs?.[0]?.link) : originNode;
			const expected = SECONDS_INPUTS[source?.type];
			if (expected && TIMING_INPUTS.includes(name) && name !== expected) {
				toast("warn", `${source.type === "NexusTools_StartSeconds" ? "Start" : "Duration"} Seconds connects to ${expected}`);
				return false;
			}
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			const row = outputRow(slot, !!this._ntlvStandard);
			return row < 0 ? [NO_POSITION, NO_POSITION] : getOutputPos.call(this, row);
		};

		// A link made to an advanced socket shows Advanced: it is never hidden. A copy being configured (its links not made yet) is not one.
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function (type, slot, connected) {
			const r = onConnectionsChange?.apply(this, arguments);
			if (this._ntlv && !app.configuringGraph) {
				if (connected && advancedLinkCount(this) && outputMode(this) === "standard") writeOutputMode(this, "advanced");
				applyLayout(this, null);
				refreshSelection(this);
			}
			return r;
		};

		nodeType.prototype.onDragOver = draggingFiles;
		// Every file drop on this node is its own (loaded, or refused with a message): claimed SYNCHRONOUSLY, because frontend 1.43.17's Vue
		// node only stops a drop whose onDragDrop already returned true (Load Audio's rule), and so that ComfyUI never creates a node for it.
		nodeType.prototype.onDragDrop = function (e) {
			const files = [...(e.dataTransfer?.files || [])];
			if (!files.length) return false;
			e.preventDefault();
			e.stopPropagation?.();
			if (app.dragOverNode === this) app.dragOverNode = null;
			dropFiles(this, files);
			return true;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			if (this._ntlv) {
				this._ntlv.wf.dispose();
				this._ntlv.frameObserver.disconnect();
				clearTimeout(this._ntlv.selectionTimer);
				this._ntlv.video.removeAttribute("src");
				this._ntlv.video.load(); // aborts a download still running: a retired element must not hold a connection
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
