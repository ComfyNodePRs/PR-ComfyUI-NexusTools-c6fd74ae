import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { GATE_BORDER, _cpDrawRow, buttonGradientCss, gateColor, gateSegment, paintedPoint } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { SAVE_AUDIO_CLASS, addPauseQueueParticipant, addQueueRefusal, computePauseTargets, LAST_RUN_TITLE, addResultsClearer, createLastRun, forgetResults, installPauseQueue, nodeDeleted, ownerOf, pausedRun } from "./nexustools_pause.js";
import { isOutputNodeClass, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { colorChoice, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { chainOf, noteContinue, uncheckedText } from "./nexustools_resume_context.js";
import { buildResumed } from "./nexustools_speaker_output.js";
import { DEFAULT_SPEAKER_SETTINGS, validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, formatTime, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";
import {
	AUDIO_MIN_W, COLORS, FONT, MODE_TITLES, REGION_CAPS, TIMELINE_MODES, audioIdentity, audioLabel, blockHeight, blockStyle, button, createWaveform, editedRegions, onWaveformColor, peaksGain, pinClassicSize,
	playheadField, regionsForAudio, regionsInfo, rowStyle, savedRegions, shownRegions, spanOf, WAVEFORM_HINT, factoryResetSharedColor, waveformColor, zoomChanged,
} from "./nexustools_audio_timeline.js";

// Save Audio - NexusTools: the waveform of the AUDIO the last successful save received, uncut (nodes/save_audio.py sends its peaks,
// bounded, beside ComfyUI's own "audio" result: "nexustools_save_audio"), and its player: the FILE that save wrote when it holds all of that
// AUDIO, else the "source" it names (a FLAC of the AUDIO in the temp folder). The waveform is the AUDIO nodes' timeline and editor
// (nexustools_audio_timeline.js, as on Load Audio and Preview Audio): regions drawn, moved, resized, the selected one removed by Delete /
// Backspace, all of them by Reset (the eraser); a click plays / pauses, the triangle moves the playhead (heard); Play
// and Loop play what the file will hold. The regions live in the hidden `regions` widget, on the received AUDIO's seconds, and
// `timeline_mode` is FULL | TRIM | MERGE: nodes/save_audio.py cuts the file and the AUDIO output with them at the next Run or Save.
//
// Runtime only, never in the workflow: a new or reloaded node shows an empty strip until it saves; a workflow tab switch shows the tab's own
// last result again (ComfyUI's per-tab node outputs). A save that fails empties it and stops it: no waveform, file name or playback claims
// a file that was not written.
//
// Pause | Pass is Save Video's gate (nexustools_gate_control.js), standing for the hidden `gate` widget. Pass: saved at once. Pause: the
// file is a preview in the temp folder, played here; the run holds what follows (nexustools_pause.js) and notifies once
// (notifyUserAttention: the node's Global or Custom settings); Save queues NexusTools_InternalSaveAudioContinue in the node's place
// (buildResumed: inside its resume chain, never released in it) with the regions and mode set then: the preview's exact bytes when they hold the same samples, else one encode of
// the received AUDIO through them -- published to the output folder, once. Pause is root-only: in a subgraph the Run is
// refused. The ⚙ panel edits the node's naming, format, Sample Rate, Audio Quality, Behavior, waveform color and notifications; Save as default makes them
// (notifications aside) what every NEW Save Audio starts with -- a saved, copied or reloaded node keeps its own.

const NODE_CLASS = SAVE_AUDIO_CLASS;
const UI_KEY = "nexustools_save_audio";
const BLOCK_H = blockHeight(3);
const MIN_W = AUDIO_MIN_W;
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const toast = (severity, detail) => toastAs(app, "Save Audio - NexusTools", severity, detail);
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const nodeLocatorOf = (node) => (node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id));
const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);
// a Run of another tab: ComfyUI still hands its results to the node with that id on screen
const otherTab = (promptId) => {
	const run = pausedRun(promptId);
	return !!run && run.workflow !== activeWorkflow();
};
let executingPrompt = null;
api.addEventListener("execution_start", ({ detail }) => (executingPrompt = detail?.prompt_id ?? null));

// --- settings: the widgets the panel edits, the node's waveform color, the defaults of a NEW node -----------------------------------------
// node.properties.nexustoolsSaveAudio = { waveform_color: "#RRGGBB" | null }: null (or a node saved without it) draws in the NexusTools
// Waveform Color (the global one, nexustools_audio_timeline.js). Everything else the panel edits is a widget value. The node defaults profile entry of
// NexusTools_SaveAudio holds DEFAULT_KEYS + waveform_color.
export const SETTINGS_PROPERTY = "nexustoolsSaveAudio";
export const DEFAULT_KEYS = Object.freeze(["filename", "delimiter", "digits", "format", "sample_rate", "gate", "audio_quality", "embed_workflow"]);
// widgets_values, in the order nodes/save_audio.py defines the inputs (the optional sample_rate, gate, audio_quality, regions,
// timeline_mode and embed_workflow after the required ones: each one added last, so an older workflow's values keep their places)
export const WIDGET_ORDER = Object.freeze(["prefix", "delimiter", "digits", "filename", "format", "sample_rate", "gate", "audio_quality", "regions", "timeline_mode", "embed_workflow"]);
// set by the node only, never a link: gate (the Pause | Pass row), regions / timeline_mode (FULL | TRIM | MERGE: no editor yet, they keep
// their values -- none: the audio is saved whole), embed_workflow (the settings panel)
const INTERNAL_WIDGETS = ["gate", "regions", "timeline_mode", "embed_workflow"];
// the naming a waiting preview's Save takes as it is at the click, with Embed Workflow
const NAMING = ["prefix", "delimiter", "digits", "filename", "embed_workflow"];
// Audio Quality is the bitrate of an MP3 or Opus file; WAV and FLAC are lossless: the node hides it, its value kept.
export const LOSSLESS_FORMATS = Object.freeze(["wav", "flac"]);
// What the Sample Rates a format cannot hold are (nodes/save_audio.py _FORMAT_RATES, among the node's choices); Python refuses them too.
const FORMAT_REFUSES = Object.freeze({ mp3: ["96 kHz"], opus: ["44.1 kHz", "96 kHz"] });
let nodeSpec = null; // { key: { default, options?, min?, max? } } of DEFAULT_KEYS: from the node definition

// The filename part as nodes/save_audio.py _sanitize_component makes it (what decides whether it is empty).
const sanitizedComponent = (value) => String(value).replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim().replace(/[ .]+$/, "");

// The filename as nodes/save_audio.py _file_name reads it: its last part, and the output folder's subfolders before it ("" for none; null
// when one is not a folder inside the output folder: a drive, a leading / or \, an empty, . or .. folder).
export function filenameParts(value) {
	const folders = String(value).split(/[\\/]/);
	const leaf = sanitizedComponent(folders.pop());
	const subfolder = folders.map(sanitizedComponent);
	return { leaf, subfolder: subfolder.every(Boolean) && !/^[A-Za-z]:/.test(folders[0] ?? "") ? subfolder.join("/") : null };
}

export function factorySettings(spec) {
	const settings = { waveform_color: null };
	for (const key of DEFAULT_KEYS) settings[key] = spec[key].default;
	return settings;
}

// Why `settings` cannot be saved, or null. Nothing is clamped or changed: an invalid value is refused.
export function settingsError(settings, spec) {
	const { min, max } = spec.digits;
	if (!Number.isInteger(settings.digits) || settings.digits < min || settings.digits > max) return `Digits must be a whole number from ${min} to ${max}.`;
	if (typeof settings.filename !== "string" || !filenameParts(settings.filename).leaf) return "Filename must not be empty.";
	if (filenameParts(settings.filename).subfolder === null) return "Filename must stay inside the output folder: subfolders like Voices/Audio, without a drive, a leading / or \\, or an empty, . or .. folder.";
	if (typeof settings.delimiter !== "string") return "Delimiter must be text.";
	for (const key of ["format", "sample_rate", "gate", "audio_quality"]) if (!spec[key].options.includes(settings[key])) return `${settings[key]} is not a valid ${key.replace("_", " ")}.`;
	if (FORMAT_REFUSES[settings.format]?.includes(settings.sample_rate)) return `An ${settings.format.toUpperCase()} file cannot be ${settings.sample_rate}. Choose another Sample Rate or format.`;
	if (settings.waveform_color !== null && validateColor(settings.waveform_color, null) === null) return "Waveform color must be a #RRGGBB color.";
	if (typeof settings.embed_workflow !== "boolean") return "Embed Workflow must be on or off.";
	return null;
}

// A valid copy of `raw` (a profile entry): each missing or invalid field takes its factory value.
export function normalizeSettings(raw, spec) {
	const factory = factorySettings(spec);
	const r = raw && typeof raw === "object" ? raw : {};
	const settings = { ...factory };
	for (const key of [...DEFAULT_KEYS, "waveform_color"]) if (key in r && !settingsError({ ...factory, [key]: r[key] }, spec)) settings[key] = r[key];
	if (settingsError(settings, spec)) settings.sample_rate = factory.sample_rate; // a format and a Sample Rate valid alone but not together
	return settings;
}

// A workflow saved before Sample Rate and Pause | Pass (five values), before Audio Quality (seven), before the regions (eight) or before
// Embed Workflow (ten): it loads saving as it did -- Source, Pass, Default, no region -- never with the defaults a new node takes, and
// embeds the workflow (the factory On). Exactly eleven values are kept.
export function migrateLegacyValues(info) {
	const values = info?.widgets_values;
	if (!Array.isArray(values) || values.length < 5 || values.length === WIDGET_ORDER.length) return false;
	info.widgets_values = [...values.slice(0, 5), values[5] ?? "Source", values[6] ?? "pass", values[7] ?? "Default", values[8] ?? "[]", values[9] ?? "full", values[10] ?? true];
	return true;
}

// Shows Audio Quality on an MP3 / Opus node only -- and whenever Format comes through a link: the run's format is not known here (the
// backend ignores it for WAV / FLAC). `resize`: a real change -- the classic node takes its natural height; a restore (creation, load)
// keeps the saved size. Vue Nodes size the node themselves, rebuilding its rows when its widget list changes.
const isLinked = (node, name) => (node.inputs ?? []).some((i) => i.widget?.name === name && i.link != null);
const formatLinked = (node) => isLinked(node, "format");
const NO_POSITION = -1e7;
function showQuality(node, resize) {
	const w = widgetOf(node, "audio_quality");
	const visible = formatLinked(node) || !LOSSLESS_FORMATS.includes(widgetOf(node, "format")?.value);
	// classic canvas: hidden, it is never laid out and its input slot would stay at the node's top, connectable while a link is dragged --
	// placed where nothing is (onConnectInput refuses it); a linked one stays where its link is drawn
	if (w && !visible && !isLinked(node, "audio_quality")) w.y = NO_POSITION;
	if (!w || !!w.hidden === !visible) return;
	w.hidden = !visible;
	w.options.hidden = !visible;
	if (vueNodesEnabled(app)) node.widgets.push(node.widgets.pop());
	else if (resize && node.size) node.setSize([node.size[0], node.computeSize()[1]]);
	node.setDirtyCanvas(true, true);
}

const nodeDefaults = () => normalizeSettings(activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS], nodeSpec);
const nodeColor = (node) => validateColor(node.properties?.[SETTINGS_PROPERTY]?.waveform_color, null);

function currentSettings(node) {
	const settings = { waveform_color: nodeColor(node) };
	for (const key of DEFAULT_KEYS) settings[key] = widgetOf(node, key).value;
	return settings;
}

function applySettings(node, settings) {
	for (const key of DEFAULT_KEYS) {
		const w = widgetOf(node, key);
		if (w.value === settings[key]) continue;
		w.value = settings[key];
		w.callback?.(settings[key]);
	}
	node.properties ??= {};
	node.properties[SETTINGS_PROPERTY] = { waveform_color: settings.waveform_color };
	redrawGate(node);
	draw(node); // the color, at once: the player itself is not touched
}

// --- the player and its regions -----------------------------------------------------------------------------------------------------------

const label = (wave) =>
	`${audioLabel(wave.channels, wave.sample_rate)} · ${formatTime(wave.duration)}` +
	(wave.file_sample_rate && wave.file_sample_rate !== wave.sample_rate ? ` → ${wave.file_sample_rate / 1000} kHz file` : "");
// the timeline: the received AUDIO's (the regions are its seconds; a lossy file played can last a little longer)
const duration = (st) => st.wave?.duration ?? 0;
const isPreview = (file) => file?.type === "temp";
// what a waiting preview says on the info line (after the audio's label; Save is on the buttons' row)
const PREVIEW_STATUS = "Ready to save";
const timelineMode = (node) => (TIMELINE_MODES.includes(widgetOf(node, "timeline_mode")?.value) ? widgetOf(node, "timeline_mode").value : "full");
// the saved regions against the audio shown, and an edit written back (nexustools_audio_timeline.js); one change for Undo
const regionsValue = (node) => widgetOf(node, "regions")?.value;
const regionsOf = (node) => savedRegions(regionsValue(node), duration(node._ntsa));
const shownOf = (node) => shownRegions(regionsValue(node), duration(node._ntsa));

function editRegions(node, edited) {
	const st = node._ntsa;
	const d = duration(st);
	widgetOf(node, "regions").value = editedRegions(regionsValue(node), edited, d);
	tracker()?.checkState?.();
	const [a, b] = spanOf(shownOf(node), d);
	if (timelineMode(node) !== "full" && (st.playhead < a || st.playhead > b)) { // TRIM / MERGE play the regions' span, FULL the whole audio
		st.playhead = a;
		if (st.playing) st.audio.currentTime = a; // keep playing, inside the new regions
	}
	draw(node);
}

// Reset (the eraser): every region goes, the hidden ones too; the mode and the gate stay. One change for Undo.
function resetRegions(node) {
	node._ntsa.ctl.selected = null;
	widgetOf(node, "regions").value = "[]";
	tracker()?.checkState?.();
	draw(node);
}

function setTimelineMode(node, mode) {
	const w = widgetOf(node, "timeline_mode");
	if (w.value === mode) return;
	w.value = mode;
	tracker()?.checkState?.();
	draw(node);
}

// What the next Run / Save does with the regions, for the info line
function paintInfo(node) {
	const st = node._ntsa;
	const [text, warn] = st.wave ? regionsInfo(regionsValue(node), timelineMode(node), duration(st)) : ["", false];
	st.info.textContent = text;
	st.info.title = [text, MODE_TITLES[timelineMode(node)]].filter(Boolean).join("\n");
	st.info.style.color = warn ? COLORS.warn : COLORS.dim;
}

// A save (wave + file), a failure, or nothing yet: the old audio stops and is let go, the playhead is back at 0. What plays is the received
// AUDIO uncut (the regions are drawn on it): the file itself, else the "source" the save names in the temp folder.
let showSeq = Date.now();
function show(node, wave, file = null, failure = null) {
	const st = node._ntsa;
	st.wf.stop();
	clearTimeout(st.ctl?.clickTimer); // a click still waiting was for the old file
	Object.assign(st, { wave, gain: wave?.peaks ? peaksGain(wave.peaks) : 1, file: wave && file ? file : null, failure, unplayable: false, playhead: 0 });
	const source = st.file && (wave.source ? { filename: wave.source, subfolder: "", type: "temp" } : st.file);
	// a temp file's name comes back after a restart (ComfyUI empties that folder): never the browser's copy of an older one
	if (source) st.audio.src = viewURL(source) + (source.type === "temp" ? `&t=${++showSeq}` : "");
	else {
		st.audio.removeAttribute("src");
		st.audio.load();
	}
	st.audio.currentTime = 0;
	st.canvas.title = !st.file ? "" : `${isPreview(st.file) ? "Not saved yet: its Save button puts it in the output folder, through the regions.\n" : ""}Drag: a region. Click: play / pause. Drag the triangle: move the playhead. Delete: the selected region; the eraser: all of them`;
	st.name.title = !st.file || isPreview(st.file) ? "" : `${st.file.subfolder ? `${st.file.subfolder}/` : ""}${st.file.filename} (${st.file.type})`;
	if (wave?.peaks) regionsForAudio(node, st, audioIdentity(wave.peaks, wave.duration), () => resetRegions(node)); // another audio: Keep Regions decides
	draw(node);
}

// The info rows, then the timeline's drawing (createWaveform: the peaks scaled to the loudest, the regions, the playhead, the controls).
function draw(node) {
	const st = node._ntsa;
	const last = st.file && node.graph?.isRootGraph !== false ? lastRun.label(activeWorkflow(), keyOf(node)) : "";
	st.status.textContent = [last, isPreview(st.file) ? PREVIEW_STATUS : ""].filter(Boolean).join(" · ");
	st.status.title = last && LAST_RUN_TITLE;
	st.name.textContent = isPreview(st.file) ? "" : (st.file?.filename ?? "");
	st.label.textContent = st.wave ? label(st.wave) : "";
	st.error.textContent = st.unplayable ? "This browser cannot play this file" : "";
	st.showTime(st.file && !st.unplayable ? formatTime(st.playhead) : "");
	paintInfo(node);
	st.wf.paint();
}

// The node's waveform (createWaveform): its regions in the hidden widgets, played and edited as on Load Audio and Preview Audio; a click
// plays / pauses, the triangle moves the playhead.
function createPlayer(node) {
	const st = node._ntsa;
	st.wf = createWaveform(st, {
		media: () => st.audio,
		view: () => {
			// the saved regions as this audio holds them; none inside it: nothing lit (the run will refuse them)
			const saved = regionsOf(node);
			return { peaks: st.wave?.peaks, gain: st.gain, regions: saved && (saved.shown.length || !saved.beyond.length) ? shownOf(node) : null,
				playhead: !!st.file, message: st.failure ? "Not saved: the last run failed" : "Run the workflow to see the saved audio", error: !!st.failure };
		},
		duration: () => duration(st),
		ready: () => !!(st.file && st.wave),
		mode: () => timelineMode(node),
		color: () => waveformColor(st.previewColor !== undefined ? st.previewColor : nodeColor(node)), // the ⚙ panel's draft while it is open
		keepRegions: node,
		caps: REGION_CAPS,
		regions: () => shownOf(node),
		editable: () => !!regionsOf(node),
		commit: (regions) => editRegions(node, regions),
		regionFields: true,
		redraw: () => draw(node),
		loop: true,
		modes: (mode) => setTimelineMode(node, mode),
		reset: () => resetRegions(node),
		resetTitle: "Reset: clear all regions (the audio is saved whole). The mode stays",
		resetDisabled: () => regionsValue(node) === "[]",
		onPlayError: (e) => toast("error", `Cannot play ${st.file?.filename} in the browser: ${e.message}`),
		signal: st.listeners.signal,
	});
	Object.assign(st, { play: st.wf.play, loopBtn: st.wf.loopBtn, modeButtons: st.wf.modeButtons, resetBtn: st.wf.resetBtn }); // where its rows (and tests) reach them
	st.audio.addEventListener("error", () => {
		if (!st.file) return; // the src just removed
		st.unplayable = true;
		draw(node);
	}, { signal: st.listeners.signal });
	st.saveBtn.addEventListener("click", () => continuePreview(node), { signal: st.listeners.signal });
}

// this tab's Run failed in this node: its waveform and file go, its playback stops
api.addEventListener("execution_error", ({ detail }) => {
	if (otherTab(detail?.prompt_id)) return;
	const node = detail?.node_id == null ? null : app.graph?.getNodeById(String(detail.node_id));
	if (node?.type === NODE_CLASS && node._ntsa) show(node, null, null, true);
});

// --- Pause | Pass --------------------------------------------------------------------------------------------------------------------------
// Preview Audio's row: geometry pinned to the Speaker's (CP_MARGIN, CP_ROW_H, CP_PAD_TOP), its factory colors, its painted-geometry hit test.
const GATE_WIDGET = "nexustools_save_audio_gate";
const GATE_MARGIN = 15;
const GATE_ROW_H = 22;
const GATE_PAD_TOP = 1;

const gateRect = (width, y) => ({ x: GATE_MARGIN, y: y + GATE_PAD_TOP, w: Math.max(0, width - GATE_MARGIN * 2), h: GATE_ROW_H });
const currentGate = (node) => (widgetOf(node, "gate")?.value === "pause" ? "pause" : "pass");

function redrawGate(node) {
	node.setDirtyCanvas?.(true, false);
	widgetOf(node, GATE_WIDGET)?.triggerDraw?.();
}

function drawGate(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, GATE_WIDGET)._ntsaPainted = { width, y };
	const row = gateRect(width, y);
	const half = row.w / 2;
	const gate = currentGate(node);
	const seg = (key, rect) => gateSegment(ctx, rect, key, gate === key);
	ctx.save();
	_cpDrawRow(ctx, row, [seg("pause", { ...row, w: half }), seg("pass", { ...row, x: row.x + half, w: row.w - half })], GATE_BORDER, lowQ);
	ctx.restore();
}

function gatePointerDown(node, pointer, canvas) {
	if (pointer?.eDown?.button || node.flags?.collapsed) return false;
	const painted = widgetOf(node, GATE_WIDGET)._ntsaPainted;
	const gm = canvas?.graph_mouse;
	if (!painted || !gm) return true;
	const row = gateRect(painted.width, painted.y);
	const [x, y] = paintedPoint(node, painted.width, gm);
	if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) chooseGate(node, x < row.x + row.w / 2 ? "pause" : "pass");
	return true;
}

function chooseGate(node, gate) {
	const w = widgetOf(node, "gate");
	if (w.value === gate) return;
	w.value = gate;
	w.callback?.(gate);
	redrawGate(node);
	tracker()?.checkState?.();
}

// --- Pause -> Save -------------------------------------------------------------------------------------------------------------------------
// Preview Audio's bookkeeping: the previews waiting for their Save per workflow TAB (the ComfyWorkflow a Run was queued from) and main-graph
// node id; the Saves in flight by their replay id (unique per Save: two tabs may hold the same node id). Runtime only.
const CONTINUE_CLASS = "NexusTools_InternalSaveAudioContinue";
const CONTINUE_PREFIX = "nexustools_save_audio_continue_";
const CONTINUE_REFUSED = {
	prompt_mismatch: "Save Audio is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after Save Audio. Run the workflow again.",
	outside_data_dependency: "A node after Save Audio needs outside data that Save does not bring. Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
};
const SUBGRAPH_REFUSED = "Pause is not supported inside a subgraph. Use Pass, or move Save Audio to the root workflow.";
const waiting = new WeakMap(); // workflow -> Map(node key -> { promptId, file, wave })
const saved = new WeakMap(); // workflow -> Map(node key -> { file, wave }): a Save's result, until a newer result of that node
const continuations = new Map(); // replay node id -> { workflow, key, promptId }
let continueSeq = 0;
const endedPrompts = new Map(); // prompt id -> true: a Save can end before its HTTP answer arrives
const keyOf = (node) => String(node.id);
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);

function mapIn(store, workflow) {
	let map = store.get(workflow);
	if (!map) store.set(workflow, (map = new Map()));
	return map;
}
const pendingOf = (node) => (node.graph?.isRootGraph === false ? null : (waiting.get(activeWorkflow())?.get(keyOf(node)) ?? null));
const continuingOf = (node) => [...continuations.values()].some((c) => c.workflow === activeWorkflow() && c.key === keyOf(node));

function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?._ntsa ? node : null;
}

function renderContinue(node) {
	const st = node._ntsa;
	const busy = continuingOf(node);
	st.saveBtn.style.display = pendingOf(node) || busy ? "" : "none";
	st.saveBtn.disabled = busy;
	st.saveBtn.textContent = busy ? "Saving…" : "Save";
}

async function continuePreview(node) {
	const pending = pendingOf(node);
	if (!pending || continuingOf(node)) return;
	const id = String(node.id);
	const replayId = `${CONTINUE_PREFIX}${id}_${++continueSeq}`;
	const entry = { workflow: activeWorkflow(), key: keyOf(node), promptId: null };
	continuations.set(replayId, entry);
	renderContinue(node);
	try {
		const { output, workflow } = await app.graphToPrompt();
		const chain = chainOf(pending.promptId, entry.workflow); // the resume chain of the run it holds (nexustools_resume_context.js), or null
		const built = await buildResumed({
			chain,
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(node.graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			// the regions, mode and naming as they are now: the Save cuts the recorded (uncut) audio with them and names the file so; a linked
			// naming input is the paused run's value (what it is linked to does not run again)
			replayNode: { id: replayId, class_type: CONTINUE_CLASS, inputs: { preview_filename: pending.file.filename, regions: widgetOf(node, "regions").value, timeline_mode: widgetOf(node, "timeline_mode").value,
				...Object.fromEntries(NAMING.filter((name) => !isLinked(node, name)).map((name) => [name, widgetOf(node, name).value])) } },
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Save Audio Save refused: outside data after it:", built.violations);
			toast("warn", uncheckedText(built, node.graph) ?? CONTINUE_REFUSED[built.code] ?? CONTINUE_REFUSED.targets_unavailable);
			return finishContinue(replayId);
		}
		noteContinue(built.prompt, { chain, basePrompt: output }); // in the chain, never released in it: its preview is published once
		const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
		entry.promptId = answer?.prompt_id ?? null;
		if (!entry.promptId || endedPrompts.has(entry.promptId)) finishContinue(replayId);
	} catch (e) {
		toast("error", queueFailure(e, "Save"));
		finishContinue(replayId);
	}
}

function finishContinue(replayId) {
	const entry = continuations.get(replayId);
	continuations.delete(replayId);
	const node = entry && nodeOnScreen(entry.workflow, entry.key);
	if (node) renderContinue(node);
}

// A paused gate's result: the preview waits, and the user is told once. Any other result of that node ends an older wait; the replay node's
// result is the saved file, shown as a normal save's, and ends the wait its Save was for.
// A fast Run can report its result before its queue request has answered (the Run is not noted yet): that result waits in `early` until the
// queue wrapper accepts the request (the participant below), then is handled as if it had just come.
const early = new Map(); // prompt id -> [executed detail]
api.addEventListener("executed", ({ detail }) => onSaveExecuted(detail));
installPauseQueue(app, api); // records the tab each Run is queued from (pausedRun) and the gates it holds
addPauseQueueParticipant({
	accepted(args, result, run) {
		lastRun.accepted(args, result, run); // (before a result that came first)
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onSaveExecuted(detail);
	},
});

// "Last Run" while a newer Run has not reached the node yet (createLastRun)
// Clear Results: the player lets go of the last save or waiting preview (the saved file stays on disk), its regions kept.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	if (!node._ntsa) return;
	if (node.graph?.isRootGraph !== false) {
		for (const map of [waiting, saved]) map.get(workflow)?.delete(keyOf(node));
		lastRun.forget(workflow, keyOf(node));
	}
	show(node, null);
	renderContinue(node);
});

const lastRun = createLastRun(app, NODE_CLASS, (workflow, key) => {
	const node = nodeOnScreen(workflow, key);
	if (node) draw(node);
});

function onSaveExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const file = detail?.output?.audio?.[0];
	const wave = detail?.output?.[UI_KEY]?.[0];
	if (!id || !file || !wave) return;
	if (id.startsWith(CONTINUE_PREFIX)) {
		const entry = continuations.get(id);
		if (!entry) return;
		mapIn(waiting, entry.workflow).delete(entry.key);
		mapIn(saved, entry.workflow).set(entry.key, { file, wave });
		const node = nodeOnScreen(entry.workflow, entry.key);
		if (node) {
			show(node, wave, file);
			renderContinue(node);
		}
		return;
	}
	const run = pausedRun(detail.prompt_id);
	if (!run) {
		if (!early.has(detail.prompt_id)) early.set(detail.prompt_id, []);
		early.get(detail.prompt_id).push(detail);
		keepNewest(early, 16);
		return;
	}
	if (lastRun.arrived(run.workflow, id, detail.prompt_id)) {
		const node = nodeOnScreen(run.workflow, id);
		if (node) draw(node);
	}
	mapIn(saved, run.workflow).delete(id);
	const gate = run.gates.get(id);
	const waits = mapIn(waiting, run.workflow);
	if (!gate) {
		waits.delete(id);
		const node = nodeOnScreen(run.workflow, id);
		if (node) renderContinue(node);
		return;
	}
	const key = String(gate.id);
	waits.set(key, { promptId: detail.prompt_id, file, wave });
	const node = nodeOnScreen(run.workflow, key);
	if (node) renderContinue(node);
	notifyUserAttention(node ?? gate, `${detail.prompt_id}:${id}`, run.workflow);
}

for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, ({ detail }) => {
		const pid = detail?.prompt_id;
		if (!pid) return;
		endedPrompts.set(pid, true);
		keepNewest(endedPrompts, 64);
		for (const [replayId, entry] of continuations) if (entry.promptId === pid) finishContinue(replayId); // a failed Save keeps its wait
	});
}

// Pause is root-only (Save Video's rule): a Save Audio in Pause inside a subgraph is refused before anything is queued.
function subgraphPausedSave(graph, inside = false) {
	for (const node of graph?.nodes ?? []) {
		if (node.mode === 2 || node.mode === 4) continue; // muted / bypassed: not sent
		if (node.subgraph && subgraphPausedSave(node.subgraph, true)) return true;
		if (inside && node.type === NODE_CLASS && currentGate(node) === "pause") return true;
	}
	return false;
}

addQueueRefusal({
	title: "Save Audio - NexusTools",
	graph: (root) => (subgraphPausedSave(root) ? SUBGRAPH_REFUSED : null),
	prompt: (output) => (Object.entries(output).some(([id, n]) => id.includes(":") && n.class_type === NODE_CLASS && n.inputs?.gate === "pause") ? SUBGRAPH_REFUSED : null),
});

// --- the ⚙ panel ----------------------------------------------------------------------------------------------------------------------------
// The NexusTools panel shell; its controls edit a DRAFT, nothing reaches the node before Save. Reset: the saved defaults; Factory reset: the
// built-in ones; Save: this node, one change; Save as default: also what every NEW Save Audio starts with. Notifications are the node's own
// property, never part of the defaults (the Speaker's rule: Reset and Factory reset give them back to Global).
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Save Audio Settings", width: 330, marker: "nexustoolsSaveAudioSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;
	const INPUT_CSS = `box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";
	const field = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:96px 1fr;align-items:center;gap:8px;min-height:26px;");
		row.append(el("span", "color:#b9bec6;", label), control);
		parent.appendChild(row);
	};
	const text = (key) => {
		const input = el("input", INPUT_CSS);
		input.addEventListener("input", () => {
			draft[key] = input.value;
			update();
		});
		return input;
	};
	const select = (key, pairs) => {
		const s = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
		for (const [value, label] of pairs) s.add(new Option(label, value));
		s.addEventListener("change", () => {
			draft[key] = s.value;
			update();
		});
		return s;
	};
	// the select notificationControls expects (the Speaker panel's): values, their labels, the value, onChange(value)
	const choice = (values, labels, value, onChange) => {
		const s = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
		for (const v of values) s.add(new Option(labels[v], String(v)));
		s.value = String(value);
		s.addEventListener("change", () => onChange(s.value));
		return s;
	};
	// the Notifications rows as the Speaker panel lays them out: label on the left, the control on the right (shrinking to the row)
	const notificationField = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin:0 0 4px;");
		row.appendChild(el("span", "color:#b9bec6;white-space:nowrap;", label));
		const right = el("span", "display:flex;align-items:center;gap:5px;min-width:0;");
		control.style.maxWidth = "100%";
		right.appendChild(control);
		row.appendChild(right);
		parent.appendChild(row);
	};

	let draft = currentSettings(node);
	const notifications = readNodeNotifications(node.properties);
	const file = section("File name");
	const filename = text("filename");
	const delimiter = text("delimiter");
	const digits = el("input", INPUT_CSS);
	digits.type = "number";
	digits.min = String(nodeSpec.digits.min);
	digits.max = String(nodeSpec.digits.max);
	digits.step = "1";
	digits.addEventListener("input", () => {
		draft.digits = digits.value === "" ? null : Number(digits.value);
		update();
	});
	field(file, "Filename", filename);
	field(file, "Delimiter", delimiter);
	field(file, "Digits", digits);
	const fileHint = el("div", hintCss);
	file.appendChild(fileHint);
	const format = section("Format");
	const formatSelect = select("format", nodeSpec.format.options.map((v) => [v, v.toUpperCase()]));
	const rate = select("sample_rate", nodeSpec.sample_rate.options.map((v) => [v, v === "Source" ? "Source (the audio's own)" : v]));
	field(format, "Format", formatSelect);
	field(format, "Sample Rate", rate);
	format.appendChild(el("div", hintCss, "The rate of the file only: the audio output keeps its own. MP3 goes up to 48 kHz; Opus is 48 kHz."));
	const quality = select("audio_quality", nodeSpec.audio_quality.options.map((v) => [v, v === "Default" ? "Default (MP3 V0, Opus 128 kbps)" : v]));
	const qualityRow = el("div", "");
	field(qualityRow, "Audio Quality", quality);
	qualityRow.appendChild(el("div", hintCss, "The bitrate of an MP3 (constant) or Opus (variable) file. A mono Opus file goes up to 256 kbps."));
	const losslessHint = el("div", hintCss + "margin-top:8px;", "WAV and FLAC are lossless: no Audio Quality to choose.");
	format.append(qualityRow, losslessHint);
	const workflow = section("Workflow");
	const behavior = select("gate", [["pause", "Pause"], ["pass", "Pass"]]);
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", hintCss, "Pause: a preview to listen to, saved by its Save button. Pass: saved at once."));
	const waveform = section("Waveform");
	const color = colorChoice("This node's waveform color", () => validateColor(waveformColor(null), "#6FB3FF"), (c) => {
		draft.waveform_color = c;
		update();
	});
	waveform.append(color.row, el("div", hintCss, WAVEFORM_HINT));
	const metadata = section("Metadata");
	const embedRow = el("label", "display:flex;align-items:center;gap:6px;min-height:24px;color:#b9bec6;cursor:pointer;");
	const embed = el("input", "margin:0;cursor:pointer;");
	embed.type = "checkbox";
	embed.addEventListener("change", () => {
		draft.embed_workflow = embed.checked;
		update();
	});
	embedRow.append(embed, el("span", "", "Embed Workflow"));
	const embedHint = el("div", hintCss);
	metadata.append(embedRow, embedHint);
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field: notificationField, select: choice, ...NOTIFICATION_PANEL_OPTIONS });

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings until you press Save. Also restores the shared Waveform Color (#6FB3FF) for this node and every node using it, saved at once.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make them the settings every new Save Audio node starts with.";

	// the whole panel from the draft
	function update() {
		if (document.activeElement !== filename) filename.value = draft.filename;
		if (document.activeElement !== delimiter) delimiter.value = draft.delimiter;
		if (document.activeElement !== digits) digits.value = draft.digits == null ? "" : String(draft.digits);
		const counter = Number.isInteger(draft.digits) && draft.digits >= 1 && draft.digits <= 8 ? "1".padStart(draft.digits, "0") : "001";
		const { leaf, subfolder } = filenameParts(draft.filename);
		fileHint.textContent = `Saved as ${subfolder ? `${subfolder}/` : ""}prefix${draft.delimiter}${leaf || "filename"}${draft.delimiter}${counter}.${draft.format}; empty parts are left out. The prefix stays on the node.`;
		formatSelect.value = draft.format;
		rate.value = draft.sample_rate;
		quality.value = draft.audio_quality;
		const lossless = LOSSLESS_FORMATS.includes(draft.format);
		qualityRow.style.display = lossless ? "none" : "";
		losslessHint.style.display = lossless ? "" : "none";
		behavior.value = draft.gate;
		embed.checked = draft.embed_workflow;
		embedHint.textContent = "On: the workflow is saved inside the file. Open the file in ComfyUI to get the workflow back.";
		color.show(draft.waveform_color);
		node._ntsa.previewColor = draft.waveform_color; // previewed on the node, never saved before Save
		draw(node);
		const error = settingsError(draft, nodeSpec);
		message.textContent = error ?? "";
		message.style.display = error ? "block" : "none";
		saveBtn.disabled = defaultBtn.disabled = !!error;
		saveBtn.style.opacity = defaultBtn.style.opacity = error ? "0.5" : "";
	}

	resetBtn.addEventListener("click", () => {
		draft = nodeDefaults();
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
		update();
	});
	factoryBtn.addEventListener("click", async () => {
		await factoryResetSharedColor();
		tracker()?.beforeChange?.(); // saved with the shared color: closing does not bring this node's own color back
		node.properties[SETTINGS_PROPERTY] = { waveform_color: null };
		tracker()?.afterChange?.();
		draft = factorySettings(nodeSpec);
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
		update();
	});
	// a notification sound chosen in this panel is stored only now (closing stores nothing); when it cannot be, nothing is saved
	const save = async () => {
		if (settingsError(draft, nodeSpec)) return false;
		try {
			await NOTIFICATION_PANEL_OPTIONS.saveCustomSound(notifications);
		} catch (e) {
			message.textContent = `The notification sound could not be saved: ${e?.message || e}`;
			message.style.display = "block";
			return false;
		}
		tracker()?.beforeChange?.();
		writeNodeNotifications(node.properties, notifications);
		applySettings(node, draft);
		tracker()?.afterChange?.(); // one change for Undo
		return true;
	};
	saveBtn.addEventListener("click", async () => {
		if (await save()) close();
	});
	defaultBtn.addEventListener("click", async () => {
		if (!(await save())) return;
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, normalizeSettings(draft, nodeSpec));
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});

	update();
	shell.show(nodeClientRect(node), () => {
		node._ntsa.previewColor = undefined; // its saved color again (Cancel: the one it had)
		draw(node);
	});
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ----------------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.SaveAudio",
	setup() {
		onWaveformColor(() => { // the global Waveform Color, followed at once by the nodes without a color of their own
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntsa) draw(node);
		});
	},
	// a link on the gate (made before its slot was removed) is kept, still deciding as it did, and pointed out once
	afterConfigureGraph() {
		const linked = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node.inputs?.some((i) => i.name === "gate" && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Save Audio #${node.id}`).join(", ")}: its internal gate input is linked (an older workflow). The link replaces the Pause | Pass set on the node: remove it.`);
	},
	// A workflow tab switch rebuilds its nodes, then hands them the tab's last outputs: each shows its result again -- a preview still
	// waiting for its Save first, then a Save's file (its replay node is not the node: ComfyUI keeps that result elsewhere).
	onNodeOutputsUpdated(outputs) {
		for (const node of app.graph?._nodes ?? []) {
			if (node.type !== NODE_CLASS || !node._ntsa) continue;
			const own = pendingOf(node) ?? (node.graph?.isRootGraph === false ? null : saved.get(activeWorkflow())?.get(keyOf(node)));
			const out = outputs?.[nodeLocatorOf(node)];
			const wave = own?.wave ?? out?.[UI_KEY]?.[0];
			if (wave && wave !== node._ntsa.wave) show(node, wave, own?.file ?? out.audio?.[0]);
			renderContinue(node);
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;
		const specs = { ...nodeData.input?.required, ...nodeData.input?.optional };
		const specOf = (name) => {
			const [type, options] = specs[name] ?? [];
			const values = Array.isArray(type) ? type : type === "COMBO" ? options?.options : undefined;
			return { default: options?.default, options: values, ...(type === "INT" ? { min: options?.min, max: options?.max } : {}) };
		};
		nodeSpec = Object.fromEntries(DEFAULT_KEYS.map((k) => [k, specOf(k)]));

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			// the timeline's block and waveform (createWaveform), then three rows: Play, Loop, Keep Regions, FULL | TRIM | MERGE, Reset and Save;
			// Start / End of the selected region and what the regions make; centred, the audio's channels, rate and length, Ready to save (a
			// preview waits), the file, the playhead
			const wrapper = document.createElement("div");
			wrapper.style.cssText = blockStyle(3);
			const row = document.createElement("div");
			row.style.cssText = rowStyle();
			const status = document.createElement("span");
			status.style.cssText = `flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${gateColor("pause")};`; // these texts give way: the label and the time always show
			const name = document.createElement("span");
			name.style.cssText = "flex:1 10 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;"; // the file name gives way before the status
			const time = document.createElement("span");
			time.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
			const error = document.createElement("span");
			error.style.cssText = `flex:none;color:${COLORS.error};`;
			const saveColor = DEFAULT_SPEAKER_SETTINGS.appearance.button_colors.continue;
			const saveBtn = button("Save", "Save this preview through the regions to the output folder and run what follows.", `display:none;margin-left:auto;padding:0 8px;border-color:${saveColor};background:${buttonGradientCss(saveColor)};color:#ffffff;font-weight:600;font-size:11px;`);
			const label = document.createElement("span");
			label.style.cssText = "flex:none;";
			const row2 = document.createElement("div");
			row2.style.cssText = rowStyle(8) + `justify-content:center;color:${COLORS.dim};`;
			const info = document.createElement("span");
			info.style.cssText = `flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`;
			const audio = document.createElement("audio");
			audio.preload = "auto";
			this._ntsa = { wrapper, status, name, label, time, error, saveBtn, info, audio, wave: null, gain: 1, file: null, failure: null, unplayable: false, listeners: new AbortController() };
			createPlayer(this);
			const st = this._ntsa;
			row.append(st.play, st.loopBtn, st.wf.keepBtn, st.wf.modes, st.resetBtn, saveBtn);
			st.wf.regionRow.append(info);
			row2.append(label, status, name, error, time);
			st.showTime = playheadField(time, "▼", st.wf.seek);
			wrapper.append(st.canvas, row, st.wf.regionRow, row2);
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				w.hidden = true; // it keeps the value (configure() puts a saved node's back)
				w.options.hidden = true;
			}
			dropInternalSlots(this, INTERNAL_WIDGETS);
			this.addCustomWidget({
				name: GATE_WIDGET,
				type: GATE_WIDGET,
				value: "",
				options: { serialize: false },
				serialize: false,
				computeSize: () => [0, GATE_PAD_TOP + GATE_ROW_H],
				draw: (ctx, node, width, y, H, lowQuality) => drawGate(node, ctx, width, y, !!lowQuality),
				onPointerDown: (pointer, node, canvas) => gatePointerDown(node, pointer, canvas),
			});
			const widget = this.addDOMWidget(UI_KEY, "div", wrapper, { serialize: false });
			widget.serialize = false;
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), BLOCK_H];
			// a new node starts from the defaults; configure() then puts a saved or copied node's own values back over them
			const defaults = nodeDefaults();
			for (const key of DEFAULT_KEYS) widgetOf(this, key).value = defaults[key];
			const format = widgetOf(this, "format");
			const formatCallback = format.callback;
			format.callback = (...args) => {
				const cr = formatCallback?.apply(format, args);
				showQuality(this, !app.configuringGraph);
				return cr;
			};
			widgetOf(this, "audio_quality").label = "Quality"; // the node's row ("Audio Quality" does not fit the node's width); the panel says it in full
			showQuality(this, false);
			this.properties ??= {};
			this.properties[SETTINGS_PROPERTY] = { waveform_color: defaults.waveform_color };
			renderContinue(this);
			if (this.size) this.size = this.computeSize();
			return r;
		};

		// A workflow saved before Sample Rate and Pause | Pass loads saving as it did (migrateLegacyValues), on the saved data, before the
		// frontend puts the values back.
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info) {
			migrateLegacyValues(info);
			return configure.apply(this, arguments);
		};

		// a node saved without a waveform color draws in the NexusTools Waveform Color: the color a new node took is not its own
		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function (info) {
			const r = onConfigure?.apply(this, arguments);
			if (!info?.properties?.[SETTINGS_PROPERTY]) delete this.properties?.[SETTINGS_PROPERTY];
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back
			if (this._ntsa) {
				showQuality(this, false);
				redrawGate(this);
				draw(this);
			}
			return r;
		};

		// Quality hidden (a lossless format) takes no new link -- not even from a drop on the title or body, which ComfyUI gives to the first
		// input of the link's type
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			const name = this.inputs?.[slot]?.widget?.name;
			if (name === "audio_quality" && widgetOf(this, name)?.hidden) {
				toast("warn", "Quality is hidden for a lossless format: choose MP3 or Opus to connect a link to it.");
				return false;
			}
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		// a Format link made or removed shows / hides Quality at once (a load is onConfigure's)
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			// an older workflow's link on the gate removed: its slot goes too, once LiteGraph has finished the disconnection
			if (this.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link == null)) dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			if (this._ntsa && !app.configuringGraph) showQuality(this, true);
			return r;
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const wave = message?.[UI_KEY]?.[0];
			if (this._ntsa && wave && !otherTab(executingPrompt)) show(this, wave, message.audio?.[0]);
			return r;
		};

		// a graph zoom changes the backing-store sharpness but fires no ResizeObserver
		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function () {
			if (this._ntsa && zoomChanged(this._ntsa)) draw(this);
			return onDrawForeground?.apply(this, arguments);
		};

		// the AUDIO nodes' one minimum width (AUDIO_MIN_W)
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

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			if (this._ntsa) {
				show(this, null);
				this._ntsa.wf.dispose();
				this._ntsa.listeners.abort();
			}
			if (nodeDeleted() && this.graph?.isRootGraph !== false) { // deleted, not a tab switch, a load or an Undo
				waiting.get(activeWorkflow())?.delete(keyOf(this));
				saved.get(activeWorkflow())?.delete(keyOf(this));
				lastRun.forget(activeWorkflow(), keyOf(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
