import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { LOAD_AUDIO_OUTPUT_MODES, SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, formatTime, linkSource, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";
import { ACCENT, SECONDARY_CSS, colorChoice, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import {
	AUDIO_MIN_W, COLORS, END_OF_SOURCE, REGION_CAPS, TIMELINE_MODES, audioIdentity, audioLabel, blockHeight, blockStyle, createWaveform, emittedSeconds, newSource,
	WAVEFORM_HINT, besideToggle, factoryResetSharedColor, modeToggle, onWaveformColor, paintModeToggle, pinClassicSize, playheadField, regionsForAudio, rowStyle, spanOf, waveformColor as timelineColor, zoomChanged,
} from "./nexustools_audio_timeline.js";

// Load Audio - NexusTools: waveform, regions and FULL / TRIM / MERGE for nodes/load_audio.py.
//
// The regions live ONLY in the node's socketless widgets `regions` (JSON [{ start, end }] in seconds, in time order, never overlapping;
// none = the whole source) and `timeline_mode` ("full" | "trim" | "merge"), hidden here: they are saved with the workflow, sent in the
// prompt and part of the cache key like any widget, and a restore never writes them (so a reload / tab switch does not mark the workflow
// modified). Everything else is transient. A workflow saved with the former single selection (`start` / `end`, end 0 = end of file) is
// migrated as it is configured (migrateSelection): the same samples come out. The waveform is decoded in the browser at a low rate just
// for drawing; playback streams the file through an <audio>, in source time: what the output will hold is heard (FULL / TRIM: silent
// between the regions; MERGE: the gaps skipped).
//
// Files come from ComfyUI's own input list and upload endpoint (/upload/image, type input, no overwrite: a different
// file with a taken name is stored as "name (1).ext", the same file again reuses the existing one). A file dropped ON
// this node goes through the node-level drop API (node.onDragOver / onDragDrop); drops elsewhere keep the default.
//
// Node-local settings live in node.properties.nexustoolsLoadAudio = { waveform_color, output_mode }: waveform_color null = inherit
// the global NexusTools Load Audio waveform color (live), output_mode "standard" | "advanced". A new node takes the global default
// mode. Standard / Advanced is presentation only: the backend outputs (11, fixed indexes) always exist; Standard hides every output
// after `filename` -- Classic through getOutputPos (no position = not drawn, not hittable) and widgets_start_y; Vue Nodes through one
// stylesheet rule keyed on this node's own block plus a setSize, which makes Vue re-measure its slots (a hidden slot then has no layout,
// so nothing can hit it). The two optional inputs start_seconds / duration_seconds are Advanced too (hidden the same way, getInputPos).
// A connected advanced socket always shows Advanced: Standard is refused while one is connected, and a link made to one (e.g. dropped
// on the node body) switches the node to Advanced. "Disconnect Advanced" (node and panel, one helper) removes only those links.
//
// SOURCE: ONE row, the `audio` file list, whose socket also takes any AUDIO (COMBO,AUDIO in nodes/load_audio.py). While it is linked
// the row's value is the linked source's name (syncSourceRow; the file it held waits in node.properties until the link goes) and the
// list stays usable (updateComputedDisabled: the frontend disables a linked widget, this one row excepted): picking a file there, like
// uploading or dropping one, disconnects the link first. The linked source (sourceKey) is the file of a FILE_LOADERS node reached through legacy Reroutes (a known sample: waveform, duration,
// playback), else "External Source" (no waveform: nothing about it is known before a run). Whenever the source changes (sourceChanged: another file, a link made, removed or now leading elsewhere) the manual
// regions go unless Keep Regions is on (newSource): the whole new source is active -- regions belong to their audio. A linked AUDIO known
// only from a run is judged by what it received (regionsForAudio: another audio, not a new run of the same). A restore (reload, Undo, tab
// switch) is not a change and keeps the saved regions.

const NODE_CLASS = "NexusTools_LoadAudio";
const MIN_W = AUDIO_MIN_W;
const BLOCK_H = blockHeight(3);
const PEAK_RATE = 3000; // decode rate for drawing only (the lowest every browser accepts)
const PEAK_BUCKET = 30; // decoded frames per peak: 10 ms
const SETTINGS_PROPERTY = "nexustoolsLoadAudio";
const STANDARD_OUTPUTS = 2; // audio, filename
const ADVANCED_INPUTS = ["start_seconds", "duration_seconds"];
const NO_POSITION = -1e7; // where a hidden output "is" on the classic canvas: never drawn on screen, never under a pointer
const STANDARD_REFUSED = "Disconnect the advanced inputs and outputs to return to Standard mode.";
const liveNodes = new Set(); // Load Audio nodes in a graph, repainted when the inherited global waveform color changes

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);

// The waveform's pointer handling suppresses the mouseup ComfyUI's change tracker listens to: ask it to look now.
const markChanged = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();

const toast = (severity, detail) => toastAs(app, "Load Audio - NexusTools", severity, detail);
// set by the node only (its waveform, its FULL | TRIM | MERGE): never a link (dropInternalSlots)
const INTERNAL_WIDGETS = ["regions", "timeline_mode"];


export function viewURL(name) {
	const i = name.lastIndexOf("/");
	const [subfolder, filename] = i === -1 ? ["", name] : [name.slice(0, i), name.slice(i + 1)];
	return api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=input&subfolder=${encodeURIComponent(subfolder)}`);
}

// A workflow saved with the former single selection: its start / end (end 0 = end of file) -> regions and timeline mode giving the same
// samples. The whole-file default is no region, FULL; a real selection is that region, TRIM (FULL would keep the file's length); so are
// connected timing inputs, which cut. Pinned against the old outputs by the dev test suite's support/load_audio_legacy_cases.json.
export function migrateSelection(start, end, timed) {
	const regions = start <= 0 && end <= 0 ? [] : [{ start, end: end > 0 ? end : END_OF_SOURCE }];
	return { regions, timeline_mode: regions.length || timed ? "trim" : "full" };
}

// The waveform's own regions, clamped to the decoded duration for the editor (an END_OF_SOURCE end is the waveform's end). What the widget
// holds is never repaired here: invalid data shows no region and the run refuses it.
function ownRegions(node) {
	const d = node._ntla.duration;
	let raw;
	try {
		raw = JSON.parse(widgetOf(node, "regions").value);
	} catch {
		raw = [];
	}
	return (Array.isArray(raw) ? raw : []).map((r) => ({ start: Math.min(r.start, d), end: Math.min(r.end, d) })).filter((r) => r.end > r.start);
}

const timelineMode = (node) => (TIMELINE_MODES.includes(widgetOf(node, "timeline_mode").value) ? widgetOf(node, "timeline_mode").value : "full");

// A connected start_seconds / duration_seconds input makes the one region (nodes/load_audio.py: effective_samples). The frontend only
// KNOWS the value it will receive when it comes from a constant Float node (through legacy Reroutes): core PrimitiveFloat's output is its
// first widget; NexusTools Start / Duration Seconds give theirs with nexustoolsValue() (their value capped by this node's source duration,
// web/nexustools_seconds.js). Any other upstream node computes its value at execution, so the range is then the one the last run reported
// (onExecuted).
// Each Seconds node feeds only its own timing input (SECONDS_INPUTS): onConnectInput refuses the crossed link before it is made.
export const SECONDS_INPUTS = { NexusTools_StartSeconds: "start_seconds", NexusTools_DurationSeconds: "duration_seconds" };
const CONSTANT_FLOAT_NODES = new Set(["PrimitiveFloat", ...Object.keys(SECONDS_INPUTS)]);

export { linkSource }; // web/nexustools_ui_utils.js: Load Video and Load & Save Preset import it from here

// undefined: not connected; null: connected, value only known at execution; a number: the value the run will receive.
export function timingValue(node, name) {
	const slot = node.inputs?.find((i) => i.name === name);
	if (slot?.link == null) return undefined;
	const origin = linkSource(node.graph, slot.link);
	if (!origin || !CONSTANT_FLOAT_NODES.has(origin.type) || origin.mode !== 0) return null;
	const value = origin.type in SECONDS_INPUTS ? origin.nexustoolsValue?.() : origin.widgets?.[0]?.value;
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

// { regions: [{ start, end }] | null, locked }. locked: a timing input is connected and makes ONE region (nodes/load_audio.py: the span of
// the regions moved / resized by it), the waveform only shows it; regions null: it depends on a value only known at execution and no run
// reported it yet.
function effectiveRegions(node) {
	const st = node._ntla;
	const start = timingValue(node, "start_seconds");
	const length = timingValue(node, "duration_seconds");
	const own = ownRegions(node);
	if (start === undefined && length === undefined) return { regions: own, locked: false };
	if (start === null || length === null) return { regions: st.executedRange ? [{ start: st.executedRange[0], end: st.executedRange[1] }] : null, locked: true };
	const d = st.duration;
	const [m0, m1] = spanOf(own, d);
	const a = Math.min(Math.max(start ?? m0, 0), d);
	return { regions: [{ start: a, end: Math.min(a + Math.max(length ?? m1 - m0, 0), d) }], locked: true };
}

const EXTERNAL_SOURCE = "External Source";
// Linked loaders whose AUDIO is known before a run -- a whole input file, decoded by the same loader as ours -- and the file they give:
// core Load Audio's `audio`; VideoHelperSuite's Load Video (Upload) `video` while it loads from the first frame without a cap (its audio
// is then the file's whole track; a skipped start or a frame cap cuts it, so that is an External Source).
const FILE_LOADERS = new Map([
	["LoadAudio", (origin) => widgetOf(origin, "audio")?.value],
	["VHS_LoadVideo", (origin) => (widgetOf(origin, "skip_first_frames")?.value === 0 && widgetOf(origin, "frame_load_cap")?.value === 0 ? widgetOf(origin, "video")?.value : null)],
]);

const sourceLinked = (node) => node.inputs?.find((i) => i.name === "audio")?.link != null;

// The input file an AUDIO link carries, known before a run (a FILE_LOADERS file), else null. Preview Audio - NexusTools reads its own input
// with it too.
export function knownSourceFile(graph, linkId) {
	const origin = linkSource(graph, linkId);
	const file = origin?.mode === 0 ? FILE_LOADERS.get(origin.type)?.(origin) : null;
	return typeof file === "string" && file ? file : null;
}

// The audio the node cuts: "file:<name>" (its own file, or a FILE_LOADERS file it is linked to), else "input:<origin node>".
function sourceKey(node) {
	const slot = node.inputs?.find((i) => i.name === "audio");
	if (slot?.link == null) return `file:${widgetOf(node, "audio").value ?? ""}`;
	const file = knownSourceFile(node.graph, slot.link);
	return file ? `file:${file}` : `input:${linkSource(node.graph, slot.link)?.id}`;
}

// What the `audio` output is before any run, when it is made of a known input file: { name, start, end (null: the file's end) } -- no
// region (the whole file), or one region in TRIM / MERGE (one contiguous slice) -- else { name, start: 0, end: null, regions, mode }: the
// file through its regions and timeline mode as nodes/load_audio.py cuts it (FULL: silence around them; TRIM / MERGE: several regions).
// Connected timing inputs make the one region effectiveRegions shows, known once their values are (timingValue) and the file is decoded
// (its duration cuts the region, as the backend's effective_samples does); an empty one fails the run, so it previews nothing.
// A timing value only known at run time, no known file or invalid data is null: Mixer - NexusTools then shows the run's audio rather than
// a wrong preview (selectionKey tells it when that audio no longer stands). Read from the node's widgets and links only.
export function knownSlice(node) {
	const link = node.inputs?.find((i) => i.name === "audio")?.link;
	const name = link != null ? knownSourceFile(node.graph, link) : widgetOf(node, "audio")?.value;
	if (!name) return null;
	let regions;
	try {
		regions = JSON.parse(widgetOf(node, "regions")?.value);
	} catch {
		return null;
	}
	if (!Array.isArray(regions)) return null;
	if (ADVANCED_INPUTS.some((n) => node.inputs?.find((i) => i.name === n)?.link != null)) {
		const st = node._ntla;
		if (!st?.peaks || st.key !== `file:${name}` || ADVANCED_INPUTS.some((n) => timingValue(node, n) === null)) return null; // (not the range a run reported)
		const [r] = effectiveRegions(node).regions;
		if (!(r?.end > r.start)) return null;
		regions = [{ start: r.start, end: r.end >= st.duration ? END_OF_SOURCE : r.end }];
	}
	if (!regions.length) return { name, start: 0, end: null };
	const mode = widgetOf(node, "timeline_mode")?.value;
	if (!["full", "trim", "merge"].includes(mode) || !regions.every((r) => r?.start >= 0 && r.end > r.start)) return null;
	const [r] = regions;
	if (regions.length === 1 && mode !== "full") return { name, start: r.start, end: r.end >= END_OF_SOURCE ? null : r.end };
	return { name, start: 0, end: null, regions: regions.map(({ start, end }) => ({ start, end })), mode };
}

// What the `audio` output depends on as far as the page can tell, as one key: its source, regions, timeline mode and each timing input --
// its value, or for a value only known at run time the node computing it and that node's widgets (what it computes from further upstream
// is not seen). Mixer - NexusTools keeps a run's audio only while this key is the one the run had.
export function selectionKey(node) {
	const timing = ADVANCED_INPUTS.map((name) => {
		const value = timingValue(node, name);
		if (value !== null) return value ?? "-";
		const origin = linkSource(node.graph, node.inputs.find((i) => i.name === name).link);
		return origin ? [origin.id, origin.mode, origin.widgets?.map((w) => w.value)] : "?";
	});
	return JSON.stringify([sourceKey(node), widgetOf(node, "regions")?.value, widgetOf(node, "timeline_mode")?.value, timing]);
}

// What the `audio` row says while its socket is linked.
const linkedLabel = (node) => (sourceKey(node).startsWith("file:") ? sourceKey(node).slice("file:".length) : EXTERNAL_SOURCE);

// While the socket is linked the row's VALUE is the linked source's name -- what every renderer shows, and what its list opens on; the
// backend never reads it then (a linked input sends the link). The file the row held waits in node.properties and comes back when the
// link goes, unless a file was chosen meanwhile (the callback drops it).
const LOCAL_FILE_PROPERTY = "nexustoolsLocalFile";

function syncSourceRow(node) {
	const w = widgetOf(node, "audio");
	if (sourceLinked(node)) {
		if (!(LOCAL_FILE_PROPERTY in node.properties)) node.properties[LOCAL_FILE_PROPERTY] = w.value;
		w.value = linkedLabel(node);
	} else if (LOCAL_FILE_PROPERTY in node.properties) {
		w.value = node.properties[LOCAL_FILE_PROPERTY];
		delete node.properties[LOCAL_FILE_PROPERTY];
	}
	node.setDirtyCanvas(true, false);
}

// The source changed: its regions go unless Keep Regions is on (all of the new source is active), what the last run reported is gone, the playhead goes back to 0. Once the new source is decoded (a known sample), the NexusTools time controllers feeding this node follow it:
// Start Seconds 0, Duration Seconds its length (resetTimeControllers). The change tracker is held meanwhile, so the source change and that
// reset are ONE change for Undo; an External Source (no duration known) changes no controller.
async function sourceChanged(node) {
	const st = node._ntla;
	const key = sourceKey(node);
	newSource(node, st, () => setRegions(node, []));
	st.executedRange = null;
	st.playhead = 0;
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	tracker?.beforeChange?.();
	try {
		await loadWaveform(node);
		if (st.peaks && st.key === key && key.startsWith("file:")) {
			resetTimeControllers(node);
			st.playhead = 0; // a frame drawn before the reset (old controller values) may have moved it
			draw(node);
		}
	} finally {
		tracker?.afterChange?.();
	}
}

// Only Start / Duration Seconds - NexusTools on their own input (through legacy Reroutes) that feed no other loader are set; any other FLOAT
// source, and a Seconds node shared with another loader, stays as it is.
function resetTimeControllers(node) {
	const duration = Math.round(node._ntla.duration * 1e6) / 1e6;
	for (const [name, value] of [["start_seconds", 0], ["duration_seconds", duration]]) {
		const link = node.inputs?.find((i) => i.name === name)?.link;
		const origin = link == null ? null : linkSource(node.graph, link);
		if (origin && SECONDS_INPUTS[origin.type] === name && origin.nexustoolsLoaders().length === 1) origin.nexustoolsSetValue(value);
	}
}

// The regions written to their widget, to the microsecond; one ending at the waveform's end ends at the source's end (END_OF_SOURCE).
function setRegions(node, regions) {
	const round = (t) => Math.round(t * 1e6) / 1e6;
	const d = node._ntla.duration;
	widgetOf(node, "regions").value = JSON.stringify(regions.map((r) => ({ start: r.start <= 0 ? 0 : round(r.start), end: d && r.end >= d ? END_OF_SOURCE : round(r.end) })));
}

// --- node-local settings -------------------------------------------------------

function readSettings(node) {
	const raw = node.properties?.[SETTINGS_PROPERTY] ?? {};
	return {
		waveform_color: validateColor(raw.waveform_color, null),
		output_mode: LOAD_AUDIO_OUTPUT_MODES.includes(raw.output_mode) ? raw.output_mode : "standard",
	};
}

function writeSettings(node, settings) {
	node.properties[SETTINGS_PROPERTY] = { waveform_color: settings.waveform_color, output_mode: settings.output_mode };
}

// This node's color, or the global one it inherits. The open settings panel's draft color wins while it is previewed.
function waveformColor(node) {
	return timelineColor(node._ntla.previewColor ?? readSettings(node).waveform_color);
}

// --- Standard / Advanced outputs ------------------------------------------------

const advancedInputIndexes = (node) => ADVANCED_INPUTS.map((name) => node.inputs?.findIndex((i) => i.name === name) ?? -1).filter((i) => i >= 0);

// How many links end on an advanced socket (every output after `filename`, and the two optional inputs).
function advancedLinkCount(node) {
	let count = 0;
	for (const o of node.outputs.slice(STANDARD_OUTPUTS)) count += o.links?.length ?? 0;
	for (const i of advancedInputIndexes(node)) if (node.inputs[i].link != null) count++;
	return count;
}
const advancedConnected = (node) => advancedLinkCount(node) > 0;
// What the node shows: its own mode (or the one the open settings panel previews), except that a connected advanced socket is never hidden.
function shownMode(node) {
	return (node._ntla.previewMode ?? readSettings(node).output_mode) === "advanced" || advancedConnected(node) ? "advanced" : "standard";
}

// The ONE "Disconnect Advanced" action (node button and settings panel): every link of an advanced socket goes, the audio / filename
// links stay. It is one undoable change, and the node stays Advanced (a destructive action never also switches the mode).
function disconnectAdvanced(node) {
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	tracker?.beforeChange?.();
	try {
		const settings = readSettings(node);
		if (settings.output_mode !== "advanced") writeSettings(node, { ...settings, output_mode: "advanced" });
		for (let i = STANDARD_OUTPUTS; i < node.outputs.length; i++) if (node.outputs[i].links?.length) node.disconnectOutput(i);
		for (const i of advancedInputIndexes(node)) if (node.inputs[i].link != null) node.disconnectInput(i);
	} finally {
		tracker?.afterChange?.();
	}
	applyOutputMode(node, false);
	node.setDirtyCanvas(true, true);
}

// Applies the shown mode. `resize`: a real switch (not a restore) -- the node takes its new natural height.
function applyOutputMode(node, resize) {
	const standard = shownMode(node) === "standard";
	node._ntlaHiddenFrom = standard ? STANDARD_OUTPUTS : Infinity;
	node._ntlaHiddenInputs = standard ? new Set(advancedInputIndexes(node)) : null;
	// classic: the widgets start right under the last visible output, where LiteGraph would put them
	const slot = window.LiteGraph.NODE_SLOT_HEIGHT;
	node.widgets_start_y = standard ? (STANDARD_OUTPUTS - 0.3) * slot + slot / 2 + 2 : undefined;
	const st = node._ntla;
	st.wrapper.dataset.nexustoolsOutputMode = standard ? "standard" : "advanced"; // the Vue Nodes rule (ensureOutputModeStyle)
	const links = advancedLinkCount(node);
	paintModeToggle(st.modeBtn, !standard, ACCENT); // a click switches it
	st.modeBtn.title = standard ? "Standard: only audio and filename. Click for Advanced: every input and output" : links ? `Advanced. ${STANDARD_REFUSED}` : "Advanced: every input and output. Click for Standard: only audio and filename";
	st.disconnectBtn.textContent = `Disconnect Advanced (${links})`;
	st.disconnectBtn.style.display = links ? "" : "none";
	if (!resize) return;
	// Vue Nodes keep a node at least as tall as its content: asking for less gives the natural height (and re-measures the slots)
	if (vueNodesEnabled(app)) node.setSize([node.size[0], 1]);
	else node.setSize([node.size[0], node.computeSize()[1]]);
	node.setDirtyCanvas(true, true);
}

function setOutputMode(node, mode) {
	if (mode === "standard" && advancedConnected(node)) {
		toast("warn", STANDARD_REFUSED);
		return false;
	}
	const settings = readSettings(node);
	if (settings.output_mode === mode) return true;
	writeSettings(node, { ...settings, output_mode: mode });
	applyOutputMode(node, true);
	markChanged();
	return true;
}

// One rule for every Load Audio node under Vue Nodes, keyed on the node's own block (node ids repeat across subgraphs).
function ensureOutputModeStyle() {
	if (document.getElementById("nexustools-load-audio-output-mode")) return;
	const style = document.createElement("style");
	style.id = "nexustools-load-audio-output-mode";
	const standard = '[data-node-id]:has([data-nexustools-output-mode="standard"])';
	// the advanced outputs follow audio / filename; the advanced inputs are the node's first non-widget inputs, at the top of the
	// input column (a widget's own input socket sits in its widget row, never in that column, and must stay)
	style.textContent =
		`${standard} .lg-slot--output:nth-child(n+${STANDARD_OUTPUTS + 1}){display:none !important;}` +
		`${standard} .lg-slot--input:not(.lg-node-widget .lg-slot--input):nth-child(-n+${ADVANCED_INPUTS.length}){display:none !important;}`;
	document.head.appendChild(style);
}

// The source's channels and rate ("Stereo · 44.1 kHz · 0:02.000" on the last line, with its length: draw)
function showSource(node, info) {
	const st = node._ntla;
	st.sourceInfo = info;
	st.source.title = info ? `${info.channels} channel${info.channels === 1 ? "" : "s"} · ${info.sample_rate} Hz` : "";
	draw(node);
}

async function loadSourceInfo(node, name, token) {
	const st = node._ntla;
	try {
		const res = await api.fetchApi(`/nexustools/load_audio/info?filename=${encodeURIComponent(name)}`, { cache: "no-store" });
		if (token !== st.token) return;
		showSource(node, res.ok ? await res.json() : null);
	} catch (e) {
		if (token === st.token) showSource(node, null);
	}
}

async function loadWaveform(node) {
	const st = node._ntla;
	const key = sourceKey(node);
	if (st.key === key && (st.peaks || st.loading || !st.name)) return;
	node._ntla.wf.stop();
	const token = ++st.token;
	st.key = key;
	st.playhead = 0;
	if (st.audio) st.audio.src = "";
	st.audio = null;
	st.url = null; // a received audio (showReceived) belongs to the source it came from
	st.received = null;
	if (key.startsWith("input:")) {
		// External Source: no waveform, no duration, no playback
		Object.assign(st, { name: null, peaks: null, duration: 0, loading: false, error: false, message: "" });
		showSource(node, null);
		st.play.disabled = true;
		st.play.style.opacity = "0.4";
		node.graph?.setDirtyCanvas(true, false);
		return draw(node);
	}
	const name = key.slice("file:".length);
	st.play.disabled = false;
	st.play.style.opacity = "";
	Object.assign(st, { name, peaks: null, duration: 0, loading: true, error: false, message: name ? "Loading…" : "Drop an audio file here or upload one" });
	showSource(node, null);
	draw(node);
	if (!name) {
		st.loading = false;
		return;
	}
	loadSourceInfo(node, name, token);
	try {
		const { peaks, duration } = await filePeaks(name);
		if (token !== st.token) return;
		let max = 0;
		for (const v of peaks) if (v > max) max = v;
		Object.assign(st, { peaks, gain: max > 1e-4 ? 1 / max : 1, duration, message: "" });
		node.graph?.setDirtyCanvas(true, false); // a frame: the Seconds nodes feeding this one follow its new duration (sourceDuration)
	} catch (e) {
		if (token !== st.token) return;
		Object.assign(st, { error: true, message: e.name === "EncodingError" ? `Cannot preview ${name} in the browser` : e.message });
	} finally {
		if (token === st.token) st.loading = false;
	}
	draw(node);
}

// What a linked AUDIO really was in the last run (nodes/load_audio.py writes it to the temp folder): an External Source shows it -- waveform,
// duration, playback -- until its source changes (loadWaveform). The file is decoded like an input file (filePeaks).
async function showReceived(node, received) {
	const st = node._ntla;
	if (!sourceKey(node).startsWith("input:")) return;
	node._ntla.wf.stop();
	const token = ++st.token;
	if (st.audio) st.audio.src = "";
	st.audio = null;
	const url = api.apiURL(`/view?filename=${encodeURIComponent(received.filename)}&type=temp&subfolder=${encodeURIComponent(received.subfolder ?? "")}`);
	Object.assign(st, { url, peaks: null, loading: true, error: false, message: "Loading…", playhead: 0 });
	showSource(node, received);
	draw(node);
	try {
		const { peaks, duration } = await filePeaks(received.filename, url);
		if (token !== st.token) return;
		let max = 0;
		for (const v of peaks) if (v > max) max = v;
		Object.assign(st, { peaks, gain: max > 1e-4 ? 1 / max : 1, duration, message: "" });
		regionsForAudio(node, st, audioIdentity(peaks, duration), () => { // another received audio: Keep Regions decides
			setRegions(node, []);
			markChanged();
		});
		st.play.disabled = false;
		st.play.style.opacity = "";
	} catch (e) {
		if (token !== st.token) return;
		Object.assign(st, { error: true, message: e.name === "EncodingError" ? "Cannot preview the received audio in the browser" : e.message });
	} finally {
		if (token === st.token) st.loading = false;
	}
	draw(node);
}

// An audio file as fetched now (never from the HTTP cache): { bytes, decoded: Map(rate -> Promise<AudioBuffer>) }. `kept`: the file the same
// URL gave before (a Mixer / Voice Changer track's previous view: its Load Audio's regions or mode changed) -- taken again when the bytes are
// the same, its decodings with it, so an edit never decodes the source again; other bytes (a file replaced under its name) start afresh.
// `signal`: aborts the request (a view replaced before its answer: nothing of it is transferred).
export async function audioFile(url, kept, signal) {
	const res = await fetch(url, { cache: "no-store", signal });
	// (a NexusTools route says why: a Load Video's audio with an empty selection, or none)
	if (!res.ok) throw Object.assign(new Error((await res.json().catch(() => null))?.error ?? `${res.status} ${res.statusText}`), { status: res.status });
	const bytes = new Uint8Array(await res.arrayBuffer());
	const old = await kept?.catch(() => null);
	return old && sameBytes(old.bytes, bytes) ? old : { bytes, decoded: new Map() };
}

function sameBytes(a, b) {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
	return true;
}

// The file's samples at `rate`, decoded once per rate (a copy of its bytes: the decoder detaches what it is given). The AudioBuffer is shared:
// read only. A decoding the browser refuses is tried once more (Chromium refuses with "Unable to decode audio data" a result it cannot
// allocate just then); a failed one is not kept: the next call decodes again.
export function decodedAt(file, rate) {
	let decoding = file.decoded.get(rate);
	if (!decoding) {
		const decode = () => Promise.resolve(floatWav(file.bytes, rate)).then((buffer) => buffer ?? new OfflineAudioContext(1, 1, rate).decodeAudioData(file.bytes.slice().buffer));
		decoding = decode().catch(decode);
		file.decoded.set(rate, decoding);
		decoding.catch(() => file.decoded.get(rate) === decoding && file.decoded.delete(rate));
	}
	return decoding;
}

// A 32-bit float WAV already at `rate` (a Load Video's audio at the Mixer rate: nodes/load_video_api.py AUDIO_PATH) as an AudioBuffer of its
// samples as they are -- never decoded (a long one decoded several times at once failed in Chromium: "Unable to decode audio data"); else null.
function floatWav(bytes, rate) {
	const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (bytes.length < 44 || v.getUint32(0) !== 0x52494646 || v.getUint32(8) !== 0x57415645) return null; // RIFF / WAVE
	let fmt = null;
	for (let at = 12; at + 8 <= bytes.length; ) {
		const id = v.getUint32(at);
		const size = v.getUint32(at + 4, true);
		if (id === 0x666d7420) fmt = { format: v.getUint16(at + 8, true), channels: v.getUint16(at + 10, true), rate: v.getUint32(at + 12, true), bits: v.getUint16(at + 22, true) }; // fmt
		else if (id === 0x64617461) { // data
			if (fmt?.format !== 3 || fmt.bits !== 32 || fmt.rate !== rate || !fmt.channels) return null;
			const n = fmt.channels;
			const frames = Math.floor(Math.min(size, bytes.length - at - 8) / (4 * n));
			if (!frames) return null;
			const start = bytes.byteOffset + at + 8;
			const all = start % 4 ? new Float32Array(bytes.slice(at + 8, at + 8 + frames * n * 4).buffer) : new Float32Array(bytes.buffer, start, frames * n);
			const buffer = new AudioBuffer({ length: frames, numberOfChannels: n, sampleRate: rate });
			for (let c = 0; c < n; c++) {
				const data = buffer.getChannelData(c);
				for (let i = 0; i < frames; i++) data[i] = all[i * n + c];
			}
			return buffer;
		}
		at += 8 + size + (size & 1);
	}
	return null;
}

// An audio file decoded in the browser for drawing: { peaks (one per 10 ms, all channels), duration }. `url`: an input file's by default;
// `file`: its audioFile, when the caller keeps one; `rate`: the decoding drawn (PEAK_RATE, or one the caller plays from anyway).
export async function filePeaks(name, url = viewURL(name), file = audioFile(url), rate = PEAK_RATE) {
	const fetched = await file.catch((e) => {
		throw e.status === 404 ? new Error(`File not found in input: ${name}`) : e;
	});
	const buffer = await decodedAt(fetched, rate); // (another rate: a decoding the caller plays too, its 10 ms per peak)
	const bucket = Math.round((PEAK_BUCKET * rate) / PEAK_RATE);
	const peaks = new Float32Array(Math.ceil(buffer.length / bucket));
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		const data = buffer.getChannelData(c);
		for (let i = 0; i < data.length; i++) {
			const v = Math.abs(data[i]);
			const k = (i / bucket) | 0;
			if (v > peaks[k]) peaks[k] = v;
		}
	}
	return { peaks, duration: buffer.duration };
}

function draw(node) {
	const st = node._ntla;
	st.source.textContent = [st.sourceInfo && audioLabel(st.sourceInfo.channels, st.sourceInfo.sample_rate), st.peaks && formatTime(st.duration)].filter(Boolean).join(" · ");
	if (!st.peaks) {
		st.info.textContent = "";
		st.showTime("");
		return st.wf.paint();
	}
	const d = st.duration;
	const { regions: own, locked } = effectiveRegions(node);
	const regions = st.ctl?.preview ?? own; // the regions being dragged, else the node's
	const mode = timelineMode(node);
	st.canvas.title = !locked ? "" : regions ? "Region set by the start_seconds / duration_seconds inputs" : "Region set by the inputs: shown after the next run";
	const [a, b] = regions ? spanOf(regions, d) : [0, 0];
	// TRIM / MERGE: regions moved away from a resting playhead take it to their start (FULL plays the whole file: it stays)
	if (regions && mode !== "full" && !st.playing && !st.scrub?.active && (st.playhead < a || st.playhead > b)) st.playhead = a;
	// beside Start / End: how many regions and how long the output lasts (a window of the inputs: its times and length, it has no field;
	// the whole file: nothing to say)
	const emitted = regions && emittedSeconds(regions, mode, d);
	const whole = a <= 0 && b >= d - 1e-3;
	st.info.textContent = !regions ? "set by inputs · shown after the next run" : locked ? (whole ? "" : `${formatTime(a)} – ${formatTime(b)}  (${(b - a).toFixed(3)} s)`)
		: regions.length ? `${regions.length} region${regions.length > 1 ? "s" : ""} → ${emitted.toFixed(3)} s` : "";
	st.info.title = regions ? `${formatTime(a)} – ${formatTime(b)} · ${mode.toUpperCase()}: the output lasts ${emitted.toFixed(3)} s` : "";
	st.showTime(formatTime(st.playhead));
	st.wf.paint();
}

// --- region editing -----------------------------------------------------------

// The mouse is the NexusTools waveform core's (nexustools_waveform_core.js): any number of regions, drawn, moved, resized (each stops at
// its neighbours: never an overlap, never a merge), the selected one removed by Delete / Backspace (the key never reaches ComfyUI), all of
// them by Clear -- no region is the whole source. A click plays / pauses (from the playhead, or the regions' start); the
// triangle moves the playhead within the regions' span, heard (createScrub). With timing inputs connected the region is theirs: only
// clicks and the triangle. (nexustools_audio_timeline.js: REGION_CAPS, createWaveform)

// The regions changed by the user: written (one change for the tracker), the playhead kept inside their span in TRIM / MERGE (FULL plays the
// whole file).
function editRegions(node, regions) {
	const st = node._ntla;
	setRegions(node, regions);
	markChanged();
	const [a, b] = spanOf(regions, st.duration);
	if (timelineMode(node) !== "full" && (st.playhead < a || st.playhead > b)) {
		st.playhead = a;
		if (st.playing) st.audio.currentTime = a; // keep playing, inside the new regions
	}
	draw(node);
}

function setTimelineMode(node, mode) {
	const w = widgetOf(node, "timeline_mode");
	if (w.value === mode) return;
	w.value = mode;
	markChanged();
	draw(node);
}

// --- playback ----------------------------------------------------------------

// The playhead (st.playhead, seconds; transient, never saved) stays where playback pauses or ends. Play plays the whole file in FULL, the
// regions' span in TRIM / MERGE (the whole file without a region), from it -- or from the start when it is at the end -- and stops at the
// end. Outside the regions what the output holds is heard: silence in FULL / TRIM (the <audio> muted), nothing in MERGE (the gap skipped).
// Loop (st.loop, transient: never saved, never in the prompt) starts that span again at its end instead of stopping -- or, when a region
// is selected, plays that region only, again and again; the region being dragged is followed live (the waveform core's preview). The
// transport is the waveform's (createWaveform, timer-driven playbackStep); the <audio> is made at the first Play or scrub of a source.
function togglePlayback(node) {
	const st = node._ntla;
	if (!st.peaks || !(st.name || st.url)) return;
	if (!st.playing && !effectiveRegions(node).regions) return toast("warn", "The region is set by the inputs and is shown after the next run.");
	st.wf.toggle();
}



// --- upload / drop -----------------------------------------------------------

async function uploadAndSelect(node, file) {
	const st = node._ntla;
	if (!file.type.startsWith("audio/")) return toast("error", `"${file.name}" is not a supported audio file.`);
	if (st.uploading) return toast("warn", "An upload is already in progress.");
	st.uploading = true;
	try {
		const body = new FormData();
		body.append("image", file); // ComfyUI's upload field name, whatever the media
		body.append("type", "input");
		const res = await api.fetchApi("/upload/image", { method: "POST", body });
		if (res.status !== 200) throw new Error(`${res.status} ${res.statusText}`);
		const { name, subfolder } = await res.json();
		const value = subfolder ? `${subfolder}/${name}` : name;
		const w = widgetOf(node, "audio");
		if (!w.options.values.includes(value)) w.options.values.push(value);
		w.value = value;
		w.callback?.(value);
		node.graph?.setDirtyCanvas(true, false);
		markChanged();
	} catch (e) {
		toast("error", `Upload of "${file.name}" failed: ${e.message}`);
	} finally {
		st.uploading = false;
	}
}

const draggingFiles = (e) => !!e?.dataTransfer?.types?.includes("Files");

function selectFile(node) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = "audio/*";
	input.onchange = () => input.files[0] && uploadAndSelect(node, input.files[0]);
	input.click();
}

// The Load Audio settings panel: the same shell and buttons as the Speaker's ⚙ panel (beside the node; closed by ×, Escape, a press or a
// wheel outside it, a window resize, ?, the node going away, or its ⚙ again). Every control edits a DRAFT that is PREVIEWED on this node at
// once -- the waveform color (node._ntla.previewColor) and the output mode (node._ntla.previewMode, with the node's size) -- while the
// workflow's change tracking is held (ChangeTracker.beforeChange / afterChange, as the Speaker panel does), so a preview never marks the
// workflow modified. Closing without Save puts back the exact settings and size the node had when the panel opened.
//   Reset            the draft becomes the configured NexusTools defaults (inherited color, the global default output mode)
//   Factory reset    the shared Waveform Color back to the factory one and this node back to it, both saved at once; the rest of the draft
//                    becomes the built-in defaults (Standard); the saved defaults are not touched
//   Save             writes the draft to this node (node.properties), closes: the workflow sees ONE change
//   Save as default  the same Save, then makes the draft the global defaults (Settings > NexusTools > Load Audio)
// Standard is never previewed while an advanced socket is connected: the draft stays Advanced and the panel says why. Disconnect Advanced
// (the node's own action) is offered here too; it is a real change, not a draft, and is kept whatever the panel ends with.
const FONT = "'Segoe UI', system-ui, sans-serif";
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Load Audio Settings", width: 300, marker: "nexustoolsLoadAudioSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;

	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";

	// what the panel puts back unless Save: the node's settings and size as they are now
	const before = { settings: readSettings(node), size: [...node.size] };
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	tracker?.beforeChange?.();
	const draft = { ...before.settings };
	const inherited = () => getNexusToolsSetting(SETTING_IDS.loadAudioWaveformColor);

	const waveform = section("Waveform");
	const color = colorChoice("This node's waveform color", inherited, (c) => {
		draft.waveform_color = c;
		render();
	});
	waveform.append(color.row, el("div", hintCss, WAVEFORM_HINT));

	const outputs = section("Outputs");
	const mode = el("select", `box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 4px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;cursor:pointer;`);
	for (const [value, label] of [["standard", "Standard"], ["advanced", "Advanced"]]) {
		const o = el("option", "", label);
		o.value = value;
		mode.appendChild(o);
	}
	outputs.appendChild(mode);
	const modeHint = el("div", hintCss);
	outputs.appendChild(modeHint);
	const disconnect = el("button", SECONDARY_CSS + "flex:none;width:100%;margin-top:8px;");
	disconnect.type = "button";
	disconnect.title = "Remove every link of the advanced inputs and outputs. The audio and filename links stay.";
	outputs.appendChild(disconnect);

	const showMessage = (text) => {
		message.textContent = text ?? "";
		message.style.display = text ? "block" : "none";
	};

	// the draft on the panel AND on the node
	function render(note) {
		const links = advancedLinkCount(node);
		let blocked = false;
		if (draft.output_mode === "standard" && links) {
			draft.output_mode = "advanced"; // a connected socket is never hidden
			blocked = true;
		}
		color.show(draft.waveform_color);
		mode.value = draft.output_mode;
		mode.options[0].disabled = links > 0;
		modeHint.textContent = links ? STANDARD_REFUSED : draft.output_mode === "standard" ? "Shows audio and filename." : "Shows every input and output.";
		disconnect.textContent = `Disconnect Advanced (${links})`;
		disconnect.style.display = links ? "" : "none";
		showMessage(blocked ? `${note ?? "Standard"} is not available while advanced sockets are connected: the node stays Advanced. Use Disconnect Advanced first.` : null);
		node._ntla.previewColor = draft.waveform_color ?? inherited();
		const shownBefore = shownMode(node);
		node._ntla.previewMode = draft.output_mode;
		applyOutputMode(node, shownMode(node) !== shownBefore);
		draw(node);
	}
	mode.addEventListener("change", () => {
		draft.output_mode = mode.value;
		render();
	});
	disconnect.addEventListener("click", () => {
		disconnectAdvanced(node);
		render();
	});
	// a link added or removed while the panel is open (its own Disconnect Advanced included) updates it
	node._ntla.onAdvancedChange = () => queueMicrotask(() => shell.panel.isConnected && render());
	render();

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults on this node. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings until you press Save. Also restores the shared Waveform Color (#6FB3FF) for this node and every node using it, saved at once.";
	defaultBtn.title = "Save on this node, then make these the defaults (Settings › NexusTools › Load Audio).";

	resetBtn.addEventListener("click", () => {
		draft.waveform_color = null;
		draft.output_mode = getNexusToolsSetting(SETTING_IDS.loadAudioOutputMode);
		render("The default mode (Standard)");
	});
	factoryBtn.addEventListener("click", async () => {
		await factoryResetSharedColor();
		writeSettings(node, { ...readSettings(node), waveform_color: null }); // saved with the shared color: closing does not bring the own one back
		draft.waveform_color = null;
		draft.output_mode = "standard";
		render("The factory mode (Standard)");
	});
	let saved = false;
	const save = () => {
		writeSettings(node, draft);
		saved = true;
	};
	saveBtn.addEventListener("click", () => {
		save();
		close();
	});
	defaultBtn.addEventListener("click", async () => {
		save();
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const settings = app.extensionManager.setting;
			if (draft.waveform_color) await settings.set(SETTING_IDS.loadAudioWaveformColor, draft.waveform_color.slice(1).toLowerCase()); // stored as ComfyUI's color control stores it
			await settings.set(SETTING_IDS.loadAudioOutputMode, draft.output_mode);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});

	shell.show(nodeClientRect(node), () => {
		const st = node._ntla;
		st.onAdvancedChange = null;
		st.previewColor = undefined;
		st.previewMode = undefined;
		applyOutputMode(node, false);
		if (!saved) node.setSize([...before.size]); // Cancel: the node exactly as it was (its settings were never written)
		node.setDirtyCanvas(true, true);
		draw(node);
		tracker?.afterChange?.(); // a Save (and a Disconnect Advanced) is recorded now, as one change; a Cancel leaves nothing
	});
}

// The ⚙ in the node's header (nexustools_node_header.js); its Help opens the node's own page once nexustools_help_registry.js lists
// nodes/NexusTools_LoadAudio, the Help home until then.
setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node --------------------------------------------------------------------

function createBlock(node) {
	// the timeline's block (createWaveform: the waveform, its regions, playback, Loop, FULL | TRIM | MERGE and Clear); then this node's own:
	// its source, Disconnect Advanced, the mode
	const st = node._ntla;
	const wrapper = document.createElement("div");
	wrapper.style.cssText = blockStyle(3);
	st.wf = createWaveform(st, {
		media: () => (st.audio ||= st.url || st.name ? new Audio(st.url ?? viewURL(st.name)) : null),
		view: () => {
			if (!st.peaks) return { peaks: null, message: st.message, error: st.error };
			const { regions, locked } = effectiveRegions(node);
			return { peaks: st.peaks, gain: st.gain, regions, locked, playhead: !!regions };
		},
		duration: () => st.duration,
		ready: () => !!(st.peaks && effectiveRegions(node).regions),
		playable: () => !!(st.peaks && (st.name || st.url) && effectiveRegions(node).regions),
		mode: () => timelineMode(node),
		color: () => waveformColor(node),
		keepRegions: node,
		caps: REGION_CAPS,
		regions: () => effectiveRegions(node).regions ?? [],
		editable: () => !effectiveRegions(node).locked,
		commit: (regions) => editRegions(node, regions),
		regionFields: true,
		redraw: () => draw(node),
		loop: true,
		modes: (mode) => setTimelineMode(node, mode),
		reset: () => {
			st.ctl.selected = null;
			editRegions(node, []);
		},
		resetTitle: "Clear all regions (the whole file again)",
		resetDisabled: () => effectiveRegions(node).locked || !ownRegions(node).length, // unavailable while timing inputs decide
		onPlay: () => togglePlayback(node),
		onPlayError: (e) => toast("error", `Cannot play ${st.name ?? "the received audio"}: ${e.message}`),
	});
	const { play, loopBtn, keepBtn, modes, modeButtons, resetBtn: clearBtn } = st.wf;
	play.title = "Play / pause the regions";
	play.addEventListener("pointerenter", () => (play.title = play.disabled ? "Playback needs a file source" : "Play / pause the regions"));
	// three rows: every button and, under them, Start / End and the regions' line, with STD | ADV (Standard / Advanced) at their right;
	// then, centred, the source's channels, rate and length, Disconnect Advanced, the playhead
	const row = document.createElement("div");
	row.style.cssText = rowStyle(4);
	row.append(play, loopBtn, keepBtn, modes, clearBtn);
	const info = document.createElement("span");
	info.style.cssText = "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;";
	st.wf.regionRow.append(info);
	const modeBtn = modeToggle();
	const row2 = document.createElement("div");
	row2.style.cssText = rowStyle(8) + "justify-content:center;";
	const source = document.createElement("span");
	source.style.cssText = `flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`;
	const disconnectBtn = document.createElement("button");
	disconnectBtn.type = "button";
	disconnectBtn.title = "Remove every link of the advanced inputs and outputs. The audio and filename links stay.";
	disconnectBtn.style.cssText = `flex:none;height:20px;padding:0 4px;border:1px solid #4a4a4a;border-radius:4px;background:transparent;color:${COLORS.dim};cursor:pointer;font:11px 'Segoe UI', system-ui, sans-serif;`;
	const total = document.createElement("span");
	total.title = "Playhead";
	total.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	row2.append(source, disconnectBtn, total);
	wrapper.append(st.canvas, besideToggle(row, st.wf.regionRow, modeBtn), row2);
	wrapper.dataset.nexustoolsLoadAudio = "1";

	disconnectBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
	disconnectBtn.addEventListener("click", () => disconnectAdvanced(node));
	modeBtn.addEventListener("click", () => setOutputMode(node, shownMode(node) === "standard" ? "advanced" : "standard"));
	// Classic canvas: a drop on the DOM part never reaches the graph canvas's dragover, so point ComfyUI's document drop listener at this
	// node. Vue Nodes route drops over the node themselves; setting it there could leave it pointing here after the file left the node.
	wrapper.addEventListener("dragover", (e) => {
		if (!draggingFiles(e)) return;
		e.preventDefault();
		if (!vueNodesEnabled(app)) app.dragOverNode = node;
	});
	Object.assign(st, { wrapper, play, loopBtn, modeButtons, clearBtn, info, total, source, modeBtn, disconnectBtn, showTime: playheadField(total, "▼", st.wf.seek) });
}

app.registerExtension({
	name: "NexusTools.LoadAudio",
	setup() {
		ensureOutputModeStyle();
		// A constant Float feeding a timing input can change at any time: after every canvas frame, repaint the nodes whose inputs changed.
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of liveNodes) {
				if (node._ntla.settled && sourceLinked(node) && sourceKey(node) !== node._ntla.key) {
					sourceChanged(node);
					syncSourceRow(node);
				}
				const key = `${timingValue(node, "start_seconds")}|${timingValue(node, "duration_seconds")}`;
				if (node._ntla.inputsKey !== key) {
					node._ntla.inputsKey = key;
					draw(node);
				}
			}
			return r;
		};
		onWaveformColor(() => liveNodes.forEach(draw)); // the nodes that inherit it follow at once
	},
	// Vue Nodes disable a linked widget themselves (a linked slot makes its options `disabled`; there is no per-node hook, unlike the classic
	// updateComputedDisabled): a press on a Load Audio's linked `audio` row opens the list LiteGraph's own combo opens (LiteGraph.ContextMenu),
	// and a choice goes through the widget's callback like a pick in the classic list. Only that row of this node class is concerned.
	init() {
		document.addEventListener(
			"pointerdown",
			(e) => {
				if (e.button !== 0 || !vueNodesEnabled(app) || e.target.closest?.(".lg-slot")) return; // a press on its socket still drags a link
				const row = e.target.closest?.(".lg-node-widget");
				const nodeEl = row?.querySelector('[role="combobox"][aria-label="audio"]') && row.closest("[data-node-id]");
				const node = nodeEl && [...liveNodes].find((n) => n._ntla.wrapper.closest("[data-node-id]") === nodeEl);
				if (!node || !sourceLinked(node)) return;
				e.preventDefault();
				e.stopPropagation();
				const w = widgetOf(node, "audio");
				new window.LiteGraph.ContextMenu(w.options.values, {
					event: e,
					callback: (value) => {
						w.value = value;
						w.callback?.(value);
					},
				});
			},
			true
		);
	},
	// A loaded graph is complete now (a linked loader may have been configured after this node): each node takes its source as it is --
	// a restore, not a change -- and follows later changes.
	afterConfigureGraph() {
		for (const node of liveNodes) {
			syncSourceRow(node); // a workflow saved before the row showed its linked source
			loadWaveform(node);
			node._ntla.settled = true;
		}
		// a link on an internal widget (made before its slot was removed) is kept, still deciding as it did, and pointed out once
		const linked = [...liveNodes].filter((node) => node.graph === app.graph && node.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Load Audio #${node.id}`).join(", ")}: an internal input (regions / timeline_mode) is linked (an older workflow). The link replaces the value set on the node: remove it.`);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			dropInternalSlots(this, INTERNAL_WIDGETS);
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				w.computeSize = () => [0, -4];
				w.type = "hidden";
				w.draw = () => {};
				w.tooltip = undefined;
				w.options.tooltip = undefined;
				w.options.hidden = true; // Vue Nodes: no widget row
			}
			const audioWidget = widgetOf(this, "audio");
			// a NEW node starts without a source, not on the list's first file; a saved or copied node gets its file back from configure()
			audioWidget.value = "";
			const callback = audioWidget.callback;
			audioWidget.callback = (...args) => {
				const cr = callback?.apply(audioWidget, args);
				if (!app.configuringGraph) {
					// a file chosen (uploaded, dropped) is the source now: a linked AUDIO goes first -- one change for the change tracker
					const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
					tracker?.beforeChange?.();
					const slot = this.inputs.findIndex((i) => i.name === "audio");
					delete this.properties[LOCAL_FILE_PROPERTY]; // the chosen file, not the one remembered, is the row's value now
					if (this.inputs[slot]?.link != null) this.disconnectInput(slot);
					sourceChanged(this);
					tracker?.afterChange?.();
				}
				return cr;
			};
			const upload = this.addWidget("button", "upload", null, () => selectFile(this), { serialize: false });
			upload.label = "choose file to upload";
			upload.serialize = false;

			this._ntla = { token: 0, name: null, peaks: null, duration: 0, audio: null, message: "", settled: !app.configuringGraph };
			createBlock(this);
			// a new node takes the global default mode; configure() then puts a saved or copied node's own settings back over it
			writeSettings(this, { waveform_color: null, output_mode: getNexusToolsSetting(SETTING_IDS.loadAudioOutputMode) });
			const widget = this.addDOMWidget("nexustools_load_audio", "div", this._ntla.wrapper, { serialize: false });
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), BLOCK_H];
			applyOutputMode(this, false);
			if (this.size) this.size = this.computeSize();
			queueMicrotask(() => loadWaveform(this)); // after configure() when the node comes from a saved workflow
			return r;
		};

		// Workflows saved while the AUDIO source was a separate `source_audio` input: its link moves onto the `audio` socket (the same
		// source, now one row); the input itself goes. Workflows saved with the single selection (widgets_values [audio, start, end], two
		// numbers where the regions and the timeline mode are now): migrateSelection. Both done on the saved data, before the frontend lays
		// the inputs out by name and gives the widgets their values by index.
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info) {
			const values = info?.widgets_values;
			if (Array.isArray(values) && typeof values[1] === "number" && typeof values[2] === "number") {
				const timed = !!info.inputs?.some((i) => ADVANCED_INPUTS.includes(i.name) && i.link != null);
				const { regions, timeline_mode } = migrateSelection(values[1], values[2], timed);
				values.splice(1, 2, JSON.stringify(regions), timeline_mode);
				// their saved widget inputs (socketless: never linked) would stay behind as slots of widgets that no longer exist
				if (info.inputs) info.inputs = info.inputs.filter((i) => !(["start", "end"].includes(i.name) && i.widget && i.link == null));
			}
			const inputs = info?.inputs;
			const old = inputs?.findIndex((i) => i.name === "source_audio") ?? -1;
			if (old !== -1) {
				const audio = inputs.find((i) => i.name === "audio");
				const linkId = inputs[old].link;
				inputs.splice(old, 1);
				const link = linkId == null ? null : (this.graph?.links?.get?.(linkId) ?? this.graph?.links?.[linkId]);
				if (audio && link && audio.link == null) {
					audio.link = linkId;
					link.target_slot = inputs.indexOf(audio);
				}
			}
			return configure.apply(this, arguments);
		};

		// The frontend disables a widget whose socket is linked. The `audio` list stays usable: choosing a file there is how the user goes
		// back from a linked AUDIO to a file (its callback disconnects the link). Only this widget of this node class.
		const updateComputedDisabled = nodeType.prototype.updateComputedDisabled;
		nodeType.prototype.updateComputedDisabled = function () {
			const r = updateComputedDisabled?.apply(this, arguments);
			const w = widgetOf(this, "audio");
			if (w) w.computedDisabled = !!w.disabled;
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back (after the timing inputs: the hidden indexes stay right)
			applyOutputMode(this, false); // its saved mode and links; its saved size is kept (a restore is not a modification)
			loadWaveform(this);
			return r;
		};

		// Classic canvas: a hidden output has no position on the node, so it is neither drawn nor found under the pointer.
		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			return slot >= this._ntlaHiddenFrom ? [NO_POSITION, NO_POSITION] : getOutputPos.apply(this, arguments);
		};

		const getInputPos = nodeType.prototype.getInputPos;
		nodeType.prototype.getInputPos = function (slot) {
			return this._ntlaHiddenInputs?.has(slot) ? [NO_POSITION, NO_POSITION] : getInputPos.apply(this, arguments);
		};

		// A link made to an advanced socket (dropped on the node body, pasted...) switches the node to Advanced: it is never hidden.
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function (type, slot, connected) {
			const r = onConnectionsChange?.apply(this, arguments);
			// an older workflow's internal link removed: its slot goes too (once LiteGraph has finished the disconnection; the internal
			// slots come after the timing inputs, whose hidden indexes stay right)
			if (this.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link == null)) dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			// configure() (a copy pasted, an Alt+drag duplicate) reports every input as connected, a link or not: only a link that exists counts --
			// else a copied Standard node would turn Advanced and see its source "change"
			if (connected && !(type === window.LiteGraph.OUTPUT ? this.outputs[slot]?.links?.length : this.inputs[slot]?.link != null)) return r;
			if (this._ntla && type !== window.LiteGraph.OUTPUT && this.inputs[slot]?.name === "audio" && !app.configuringGraph) {
				syncSourceRow(this);
				sourceChanged(this);
			}
			const advanced = type === window.LiteGraph.OUTPUT ? slot >= STANDARD_OUTPUTS : advancedInputIndexes(this).includes(slot);
			if (this._ntla && type !== window.LiteGraph.OUTPUT && advanced) {
				this._ntla.executedRange = null; // another source now: what the last run reported no longer applies
				draw(this);
			}
			if (this._ntla && advanced && !app.configuringGraph) {
				const settings = readSettings(this);
				if (connected && settings.output_mode === "standard") writeSettings(this, { ...settings, output_mode: "advanced" });
				const shown = this._ntlaHiddenFrom === Infinity ? "advanced" : "standard";
				applyOutputMode(this, shownMode(this) !== shown); // also refreshes the Disconnect Advanced count
				this._ntla.onAdvancedChange?.();
			}
			return r;
		};

		// The decoded source duration (seconds), or null while it is unknown: the context limit of the Start / Duration Seconds nodes that
		// feed this node (web/nexustools_seconds.js). Read only; no decoding happens for them.
		nodeType.prototype.nexustoolsSourceDuration = function () {
			return this._ntla?.peaks ? this._ntla.duration : null;
		};

		// A Start Seconds feeds start_seconds, a Duration Seconds duration_seconds (also through legacy Reroutes, whichever end the link was
		// dragged from: LiteGraph asks the target node before it creates any link). Any other FLOAT source, and these nodes elsewhere, are free.
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot, type, output, originNode) {
			if (replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			const name = this.inputs?.[slot]?.name;
			const source = originNode?.type === "Reroute" ? linkSource(this.graph, originNode.inputs?.[0]?.link) : originNode;
			const expected = SECONDS_INPUTS[source?.type];
			if (expected && (name === "start_seconds" || name === "duration_seconds") && name !== expected) {
				toast("warn", `${source.type === "NexusTools_StartSeconds" ? "Start" : "Duration"} Seconds connects to ${expected}`);
				return false;
			}
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		nodeType.prototype.onDragOver = draggingFiles;
		// Every file drop on this node is its own (loaded, or rejected with a toast). It is claimed SYNCHRONOUSLY: frontend 1.43.17's Vue node
		// calls onDragDrop from its own drop listener and only stops the event when the returned value is already `true` -- an async
		// function's promise is not, so without this the document listener handled the same drop again (or created a core Load Audio).
		nodeType.prototype.onDragDrop = function (e) {
			const files = [...(e.dataTransfer?.files || [])];
			if (!files.length) return false;
			e.preventDefault();
			e.stopPropagation();
			if (app.dragOverNode === this) app.dragOverNode = null;
			uploadAndSelect(this, files[0]);
			return true;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		const onResize = nodeType.prototype.onResize;
		nodeType.prototype.onResize = function (size) {
			pinClassicSize(this, size);
			return onResize?.apply(this, arguments);
		};

		// A graph zoom changes the backing-store sharpness but fires no ResizeObserver.
		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function (ctx) {
			if (this._ntla && zoomChanged(this._ntla)) draw(this);
			return onDrawForeground?.apply(this, arguments);
		};

		const onAdded = nodeType.prototype.onAdded;
		nodeType.prototype.onAdded = function () {
			const r = onAdded?.apply(this, arguments);
			if (this._ntla) liveNodes.add(this);
			return r;
		};

		// What the run really emitted (nodes/load_audio.py sends it): the range shown when an input's value is only known at execution, and
		// for a linked AUDIO the audio it received.
		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const ran = message?.nexustools_load_audio?.[0];
			if (this._ntla && ran) {
				this._ntla.executedRange = [ran.start, ran.end];
				if (ran.received && ran.received.filename !== this._ntla.received) {
					this._ntla.received = ran.received.filename;
					showReceived(this, ran.received);
				}
				draw(this);
			}
			return r;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			liveNodes.delete(this);
			if (this._ntla) {
				this._ntla.wf.dispose();
				this._ntla.token++;
				if (this._ntla.audio) this._ntla.audio.src = "";
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
