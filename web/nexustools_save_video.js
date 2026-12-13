import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { GATE_BORDER, _cpDrawRow, buttonGradientCss, gateSegment, paintedPoint } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { addPauseQueueParticipant, addResultsClearer, computePauseTargets, LAST_RUN_TITLE, createLastRun, forgetResults, installPauseQueue, nodeDeleted, ownerOf, pausedRun } from "./nexustools_pause.js";
import { isOutputNodeClass, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import {
	ADVANCED_OUTPUTS,
	ADVANCED_WIDGETS,
	DEFAULT_KEYS,
	EMBED_WIDGET,
	FILENAME_INPUT,
	FILENAME_TOKENS,
	GATE_OF_SAVE_MODE,
	LEGACY_WIDGETS,
	LOSSLESS_AUDIO,
	MANAGED_WIDGETS,
	REGION_WIDGETS,
	SAVE_MODE_OF_GATE,
	SAVE_VIDEO_PROPERTY,
	VIDEO_INPUT,
	audioCodecsFor,
	digitsProblem,
	factorySettings,
	filenameProblem,
	formatTime,
	hiddenWidgets,
	insertToken,
	legacyWidgetSet,
	migrateLegacyNode,
	migrateOutputOrder,
	normalizeSettings,
	outputRow,
	settingsError,
	willSaveAs,
} from "./nexustools_save_video_settings.js";
import {
	COLORS, DOWNLOAD_ICON_SVG, FONT, FULLSCREEN_ICON_SVG, MODE_TITLES, PAD, REGION_CAPS, ROW_H, TIMELINE_MODES, VIDEO_MIN_W, VIDEO_PREVIEW_H, WAVE_MIN_H, blackout as blackoutOverlay, button,
	besideToggle, createWaveform, editedRegions, emittedSeconds, iconButton, modeSelector, muteButton, onWaveformColor, outsideRow, outsideValue, paintModeSelector, paintOutsideRow, peaksGain, pictureBlack,
	placePlayhead,
	playheadField, playheadToRegions, rowStyle, shownRegions, waveformColor,
	zoomChanged,
} from "./nexustools_audio_timeline.js";
import { ACCENT, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { frameStart } from "./nexustools_waveform_core.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { chainOf, noteContinue, uncheckedText } from "./nexustools_resume_context.js";
import { buildResumed } from "./nexustools_speaker_output.js";
import { DEFAULT_SPEAKER_SETTINGS } from "./nexustools_speaker_settings.js";

// Save Video - NexusTools: the player of nodes/save_video.py's last saved file, its waveform timeline, Open / Download, Standard / Advanced
// and the ⚙ panel.
//
// The player is always there (an empty frame before the first run) and shows the file the last run saved, from the node's "video" UI
// result; the waveform comes with it ("nexustools_save_video": peaks of the muxed audio, computed by the backend, so any container or codec
// draws). The playhead, play / pause and mute are page state only: never saved, never in the prompt. Controls sit under the picture, never
// over it. On the waveform, as on Load Audio: a click plays / pauses from the playhead, a drag moves the playhead and seeks the video (a
// playing video pauses for the drag and plays on from the drop).
//
// Standard / Advanced (node.properties.nexustoolsSaveVideo.output_mode), Load Audio's rule: presentation only, the backend inputs and
// outputs never change. Standard shows fps, prefix, filename and Pause | Pass, and the outputs video, audio, video_frames, filename (0-3); Advanced
// adds the encoding and audio widgets (ADVANCED_WIDGETS), the filename builder and the other outputs (ADVANCED_OUTPUTS) -- classic through
// getOutputPos (the shown outputs drawn on consecutive rows, indexes unchanged) / widgets_start_y, Vue Nodes through one stylesheet rule
// keyed on this node's block. A linked advanced socket always shows Advanced. Independently of the mode, Audio Off hides the audio codec and
// quality and a lossless codec hides the quality; trim_to_audio / audio_fade_ms only show (in Advanced) while they change the file.
//
// Pause | Pass is the node's gate, right after filename (after the builder in Advanced): the Speaker's segmented control itself
// (nexustools_gate_control.js, painted on the canvas, in the Speaker's factory colors). The save_mode widget it stands for stays, hidden, and keeps the saved values: Pass =
// "save", Pause = "preview". Pause is a real Pause (nexustools_pause.js): a Run holds what is downstream of the node, which waits with its
// video in the player and a Save button -- the Continue action: it saves that exact preview and continues the workflow. Continue queues
// the node's own replay -- NexusTools_InternalSaveVideoContinue in its place plus what is downstream (buildResumed inside its resume chain, never released in it; the Speaker's
// Continue builder) -- which saves THAT preview file to the output folder: no second encode. A Pause notifies as the node's Notifications
// setting says (Global or Custom); Pass and Save never do.
//
// REGIONS, Load Video's (nodes/video_regions.py; the same waveform, mouse, FULL | TRIM | MERGE and Outside regions row): drawn on the
// waveform of the last result -- the video BEFORE the regions (its "timeline": the uncut video the run also wrote to the temp folder when it
// cut the file, else the file itself), so they are where they were drawn whatever the last run made of them. Kept in the hidden widgets
// `regions`, `timeline_mode`, `outside_video`, `outside_audio` (each edit one Undo step), they cut the file at the next Run (Pass) -- and
// at the Save of a waiting preview: the Save takes them as they are at the click (with the naming); a preview whose content they do not
// change is copied as it is, else made again ONCE from the source the Pause kept (nodes/save_video.py). No region: the video saved whole.
// The player shows what the file will hold: black over the picture outside the regions (FULL Video Black, TRIM, MERGE) and the sound muted
// there (FULL Audio Mute, TRIM); MERGE skips the gaps. A result the node lets go of (a newer one, the node deleted) has its temporary
// files discarded (POST /nexustools/save_video/discard): the source a Pause kept, the uncut video of a cut file.
//
// The filename builder (Advanced, right under filename) inserts the tokens nodes/save_video.py fills into the filename widget itself,
// and shows the name a run would give, computed here.
//
// The ⚙ panel edits a draft of DEFAULT_KEYS: Save writes it to this node's widgets (one change), Save as default also stores it in the node
// defaults profile, which a NEW node starts from. A workflow saved before V2 (filename_prefix) is migrated when it loads
// (migrateLegacyNode): same file name, MP4 / H.264 / AAC, Audio On only if its audio input was connected.

const NODE_CLASS = "NexusTools_SaveVideo";
const MIN_W = VIDEO_MIN_W + 20; // its Save is a word, 19 px wider than an icon: the playhead stays on the buttons' row
const BLOCK_H = VIDEO_PREVIEW_H + WAVE_MIN_H + ROW_H * 4 + PAD * 7; // the picture, the waveform and four rows
const NO_POSITION = -1e7;
const STANDARD_REFUSED = "Disconnect the advanced sockets to return to Standard mode.";
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
installPauseQueue(app, api); // the Pause engine's queue wrapper: a preview holds what follows it, with or without a Speaker loaded
let nodeSpec = null; // { key: { default, options? } } of DEFAULT_KEYS, and the container table: from the node definition
let compatibility = {};

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;

const toast = (severity, detail) => toastAs(app, "Save Video - NexusTools", severity, detail);
// the managed widgets whose input takes no new link while hidden (filename is socketless: never a slot of its own to offer)
const GUARDED_WIDGETS = MANAGED_WIDGETS.filter((name) => name !== "filename");
// set by the node only, never a link: the typed filename (a text comes by filename_input), the regions (the waveform) and Embed Workflow
// (the settings panel)
const INTERNAL_WIDGETS = ["filename", ...REGION_WIDGETS, EMBED_WIDGET];

const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);

// --- settings ------------------------------------------------------------------------------------------------------------------------

const outputMode = (node) => (node.properties?.[SAVE_VIDEO_PROPERTY]?.output_mode === "advanced" ? "advanced" : "standard");
const writeOutputMode = (node, mode) => (node.properties[SAVE_VIDEO_PROPERTY] = { output_mode: mode });
// What a NEW node starts with (and Reset shows): the saved defaults, else the factory ones.
const nodeDefaults = () => normalizeSettings(activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS], nodeSpec);

function currentSettings(node) {
	const settings = { output_mode: outputMode(node) };
	for (const key of DEFAULT_KEYS) if (key !== "output_mode") settings[key] = widgetOf(node, key).value;
	return settings;
}

// Writes `settings` to the node: its widgets (through their callbacks, as a pick in the widget would) and its output mode.
function applySettings(node, settings) {
	for (const key of DEFAULT_KEYS) {
		if (key === "output_mode") continue;
		const w = widgetOf(node, key);
		if (w.value === settings[key]) continue;
		w.value = settings[key];
		w.callback?.(w.value);
	}
	writeOutputMode(node, settings.output_mode);
	applyLayout(node, true);
}

// --- Standard / Advanced, and which widgets show ------------------------------------------------------------------------------------

const linkedWidgets = (node) => new Set((node.inputs ?? []).filter((i) => i.widget && i.link != null).map((i) => i.widget.name));

function advancedLinkCount(node) {
	let count = 0;
	for (const slot of ADVANCED_OUTPUTS) count += node.outputs[slot]?.links?.length ?? 0;
	const linked = linkedWidgets(node);
	for (const name of [...ADVANCED_WIDGETS, ...LEGACY_WIDGETS]) if (linked.has(name)) count++;
	return count;
}

const shownMode = (node) => (outputMode(node) === "advanced" || advancedLinkCount(node) > 0 ? "advanced" : "standard");

// Applies the shown mode and the widgets' visibility. `resize` (classic canvas): true -- a real change, the node grows or shrinks by the
// rows shown or hidden, so the player keeps its size; false -- it does when the shown widgets changed; null -- a restore (creation, load,
// undo): the saved size is kept, so loading never modifies a workflow. Vue Nodes size a node to its content themselves; a taller node gives
// its room to the player.
function applyLayout(node, resize) {
	const st = node._ntsv;
	if (!st) return;
	const before = resize !== null && !vueNodesEnabled(app) ? node.computeSize()[1] : 0;
	const wiredSlot = node.inputs?.find((i) => i.name === FILENAME_INPUT);
	if (wiredSlot && !wiredSlot.label && wiredSlot.localized_name !== "filename") wiredSlot.label = "filename"; // 1.43 names it by its id
	const standard = shownMode(node) === "standard";
	const hidden = hiddenWidgets({
		mode: standard ? "standard" : "advanced",
		audioEnabled: widgetOf(node, "audio_enabled").value,
		audioCodec: widgetOf(node, "audio_codec").value,
		linked: linkedWidgets(node),
		legacySet: new Set(LEGACY_WIDGETS.filter((name) => legacyWidgetSet(name, widgetOf(node, name).value))),
		videoSource: node.inputs?.find((i) => i.name === VIDEO_INPUT)?.link != null,
	});
	let changed = false;
	const show = (w, visible) => {
		if (!w || !!w.hidden === !visible) return;
		changed = true;
		w.hidden = !visible;
		w.options.hidden = !visible;
	};
	for (const w of node.widgets) if (MANAGED_WIDGETS.includes(w.name)) show(w, !hidden.has(w.name));
	// classic canvas: a hidden widget is never laid out, so its input slot would stay at the node's top -- drawn and connectable while a link
	// is dragged. Placed where nothing is, as the hidden outputs (getOutputPos); onConnectInput refuses it. A linked widget is always shown.
	for (const name of GUARDED_WIDGETS) if (hidden.has(name)) widgetOf(node, name).y = NO_POSITION;
	show(widgetOf(node, GATE_WIDGET), hidden.has("save_mode")); // a linked save_mode shows its own row instead
	show(widgetOf(node, BUILDER_WIDGET), !standard);
	// Vue Nodes rebuild a node's widget rows (reading options.hidden) only when its widget list changes: the same list, seated again
	if (changed && vueNodesEnabled(app)) node.widgets.push(node.widgets.pop());
	node._ntsvStandard = standard;
	const slot = window.LiteGraph.NODE_SLOT_HEIGHT;
	// the slot rows above the widgets: the outputs shown, or the socket inputs (video_frames, audio, filename, video) when they are more
	const rows = Math.max(node.outputs.length - (standard ? ADVANCED_OUTPUTS.length : 0), node.inputs.filter((i) => !i.widget).length);
	node.widgets_start_y = standard ? (rows - 0.3) * slot + slot / 2 + 2 : undefined;
	st.wrapper.dataset.nexustoolsSaveVideoMode = standard ? "standard" : "advanced";
	renderFilename(node);
	const links = advancedLinkCount(node);
	paintModeSelector(st.view, standard ? "standard" : "advanced", ACCENT);
	st.view.buttons.standard.title = !standard && links ? STANDARD_REFUSED : "Standard: the common options and outputs";
	st.view.buttons.advanced.title = "Advanced: also the encoding options, the filename builder and every output";
	redrawGate(node);
	if (!resize && !(resize === false && changed)) return;
	if (!vueNodesEnabled(app)) node.setSize([node.size[0], Math.max(node.size[1] + node.computeSize()[1] - before, node.computeSize()[1])]);
	node.setDirtyCanvas(true, true);
}

// Pause | Pass: a canvas widget right after filename, the Speaker's own row (nexustools_gate_control.js: gateSegment + _cpDrawRow) with
// its geometry (speaker_diarization_waveform.js CP_MARGIN, CP_ROW_H, CP_PAD_TOP) and factory colors.
const GATE_WIDGET = "nexustools_save_video_gate";
const GATE_MARGIN = 15;
const GATE_ROW_H = 22;
const GATE_PAD_TOP = 1;

const gateRect = (width, y) => ({ x: GATE_MARGIN, y: y + GATE_PAD_TOP, w: Math.max(0, width - GATE_MARGIN * 2), h: GATE_ROW_H });
const currentGate = (node) => GATE_OF_SAVE_MODE[widgetOf(node, "save_mode").value] ?? "pass";

// Vue Nodes paint the row on a canvas of its own, redrawn only on request (the Speaker's redrawCheckpointBlock does the same)
function redrawGate(node) {
	node.setDirtyCanvas(true, false);
	widgetOf(node, GATE_WIDGET)?.triggerDraw?.();
}

function drawGate(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, GATE_WIDGET)._ntsvPainted = { width, y }; // the layout LAST painted, by whichever renderer painted it (see gatePointerDown)
	const row = gateRect(width, y);
	const half = row.w / 2;
	const gate = currentGate(node);
	const seg = (key, rect) => gateSegment(ctx, rect, key, gate === key);
	ctx.save();
	_cpDrawRow(ctx, row, [seg("pause", { ...row, w: half }), seg("pass", { ...row, x: row.x + half, w: row.w - half })], GATE_BORDER, lowQ);
	ctx.restore();
}

// The Speaker's hit test: the pointer is in the space of the renderer that painted the row (node-local in Classic, the row's own canvas in
// Vue), the (width, y) drawGate recorded.
function gatePointerDown(node, pointer, canvas) {
	if (pointer?.eDown?.button || node.flags?.collapsed) return false;
	const painted = widgetOf(node, GATE_WIDGET)._ntsvPainted;
	const gm = canvas?.graph_mouse;
	if (!painted || !gm) return true;
	const row = gateRect(painted.width, painted.y);
	const [x, y] = paintedPoint(node, painted.width, gm);
	if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) chooseGate(node, x < row.x + row.w / 2 ? "pause" : "pass");
	return true;
}

function chooseGate(node, gate) {
	const w = widgetOf(node, "save_mode");
	const value = SAVE_MODE_OF_GATE[gate];
	if (w.value === value || linkedWidgets(node).has("save_mode")) return;
	w.value = value;
	w.callback?.(value);
	redrawGate(node);
	tracker()?.checkState?.();
}

// The Filename editor, shown in place of the filename widget -- which stays, hidden, and keeps the typed value: the one place it is kept --
// a text field; in Advanced the builder under it: the token buttons (inserted at the caret, over the selection), Clear, Reset (the default
// filename) and the name a run would give now ("Will save as"), with what the run would refuse. While the filename input is connected
// its text is the filename (nodes/save_video.py): the field keeps showing the typed value, disabled, and so is the builder; the typed value
// is back in use when the link goes.
const EDITOR_WIDGET = "nexustools_save_video_filename";
const EDITOR_H = 46;
const BUILDER_WIDGET = "nexustools_save_video_name_builder";
const BUILDER_H = 104;
const number = (value) => String(Number(value.toFixed(3)));
const pad2 = (value) => String(value).padStart(2, "0");
const filenameWired = (node) => node.inputs?.find((i) => i.name === FILENAME_INPUT)?.link != null;
// The naming a waiting preview's Save takes: the node's prefix, filename and digits, but the linked ones (filename: its socket, or an older
// workflow's link on the typed one)
function namingOf(node) {
	const linked = linkedWidgets(node);
	if (filenameWired(node)) linked.add("filename");
	return Object.fromEntries(["prefix", "filename", "digits"].filter((name) => !linked.has(name)).map((name) => [name, widgetOf(node, name).value]));
}

function createFilenameEditor(node) {
	const editor = document.createElement("div");
	editor.style.cssText = `flex:none;display:flex;flex-direction:column;gap:3px;width:100%;height:${EDITOR_H - 4}px;box-sizing:border-box;padding:0 ${GATE_MARGIN - 2}px;font:11px ${FONT};color:${COLORS.text};`;
	const label = document.createElement("span");
	label.textContent = "Filename";
	label.style.cssText = `font-size:10px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${COLORS.dim};`;
	const field = document.createElement("input");
	field.type = "text";
	field.spellcheck = false;
	field.style.cssText = `box-sizing:border-box;width:100%;height:22px;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
	// the field's keys and presses are its own: never a graph shortcut (Delete, Ctrl+A / C / V / Z) or a node drag
	for (const type of ["keydown", "keyup", "pointerdown", "wheel"]) field.addEventListener(type, (e) => e.stopPropagation());
	field.addEventListener("input", () => writeFilename(node, field.value));
	field.addEventListener("change", () => tracker()?.checkState?.());
	editor.append(label, field);

	const builder = document.createElement("div");
	builder.style.cssText = `flex:none;display:flex;flex-direction:column;gap:3px;width:100%;height:${BUILDER_H - 4}px;box-sizing:border-box;padding:0 ${GATE_MARGIN - 2}px;font:11px ${FONT};color:${COLORS.text};`;
	const tokens = document.createElement("div");
	tokens.style.cssText = "display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;";
	const small = "height:18px;min-width:0;padding:0 6px;font-size:10.5px;overflow:hidden;text-overflow:ellipsis;";
	const builderButtons = [];
	for (const token of FILENAME_TOKENS) {
		const b = button(`{${token}}`, `Insert {${token}} at the cursor`, small);
		b.addEventListener("click", () => {
			const at = insertToken(field.value, field.selectionStart ?? field.value.length, field.selectionEnd ?? field.value.length, `{${token}}`);
			editFilename(node, at.value);
			field.focus();
			field.setSelectionRange(at.caret, at.caret);
		});
		tokens.appendChild(b);
		builderButtons.push(b);
	}
	const actions = document.createElement("div");
	actions.style.cssText = "display:flex;gap:3px;";
	const clear = button("Clear", "Empty the filename", small);
	const reset = button("Reset", "Back to the default filename", small);
	clear.addEventListener("click", () => editFilename(node, ""));
	reset.addEventListener("click", () => editFilename(node, nodeDefaults().filename));
	actions.append(clear, reset);
	builderButtons.push(clear, reset);
	const previewLabel = document.createElement("span");
	previewLabel.textContent = "Will save as";
	previewLabel.style.cssText = `height:13px;line-height:13px;font-size:10px;color:${COLORS.dim};`;
	const preview = document.createElement("span");
	preview.style.cssText = `height:15px;line-height:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
	builder.append(tokens, actions, previewLabel, preview);
	return { editor, filenameField: field, builder, builderButtons, builderPreview: preview };
}

// The typed filename, from the editor (as it is typed) or one of its buttons.
function writeFilename(node, value) {
	const w = widgetOf(node, "filename");
	if (w.value === value) return;
	w.value = value;
	w.callback?.(value);
	renderFilename(node);
}

// A button's edit: the field shows it, and it is one change for the workflow.
function editFilename(node, value) {
	node._ntsv.filenameField.value = value;
	writeFilename(node, value);
	tracker()?.checkState?.();
}

// The connected input's text, when the node it comes from shows it (a single text widget, as a String primitive): for the preview only.
function wiredFilename(node) {
	const slot = node.inputs?.find((i) => i.name === FILENAME_INPUT);
	const graph = node.graph;
	const link = graph?.links?.get?.(slot?.link) ?? graph?.links?.[slot?.link];
	const texts = graph?.getNodeById(link?.origin_id)?.widgets?.filter((w) => typeof w.value === "string") ?? [];
	return texts.length === 1 ? texts[0].value : null;
}

function renderFilename(node) {
	const st = node._ntsv;
	if (!st?.filenameField) return;
	const typed = String(widgetOf(node, "filename").value ?? "");
	if (document.activeElement !== st.filenameField && st.filenameField.value !== typed) st.filenameField.value = typed;
	const wired = filenameWired(node);
	st.filenameField.disabled = wired;
	st.filenameField.style.opacity = wired ? "0.5" : "";
	st.filenameField.title = wired ? "The connected filename input gives the filename. This typed one is used again when it is disconnected." : "";
	for (const b of st.builderButtons) {
		b.disabled = wired;
		b.style.opacity = wired ? "0.4" : "";
		b.style.cursor = wired ? "default" : "pointer";
	}
	const filename = wired ? wiredFilename(node) : typed;
	st.wiredShown = wired ? filename : undefined;
	if (filename === null) {
		st.builderPreview.textContent = "the text of the filename input, when the workflow runs";
		st.builderPreview.title = "";
		st.builderPreview.style.color = COLORS.dim;
		return;
	}
	const problem = filenameProblem(filename);
	const now = new Date();
	const values = { date: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`, time: `${pad2(now.getHours())}-${pad2(now.getMinutes())}-${pad2(now.getSeconds())}` };
	const fps = widgetOf(node, "fps");
	if (!linkedWidgets(node).has("fps") && Number.isFinite(fps.value)) values.fps = number(fps.value);
	const name = willSaveAs(String(widgetOf(node, "prefix").value ?? ""), filename, `.${String(widgetOf(node, "container").value).toLowerCase()}`, values);
	st.builderPreview.textContent = problem ?? name;
	st.builderPreview.title = problem ?? `${name}: {counter} is the next free number; {width}, {height}, {duration}, {frames} come from the video.`;
	st.builderPreview.style.color = problem ? COLORS.error : COLORS.text;
}

function toggleMode(node) {
	const next = shownMode(node) === "standard" ? "advanced" : "standard";
	if (next === "standard" && advancedLinkCount(node)) return toast("warn", STANDARD_REFUSED);
	tracker()?.beforeChange?.();
	writeOutputMode(node, next);
	applyLayout(node, true);
	tracker()?.afterChange?.();
}

// One rule for every Save Video node under Vue Nodes, keyed on the node's own block (node ids repeat across subgraphs).
function ensureModeStyle() {
	if (document.getElementById("nexustools-save-video-mode")) return;
	const style = document.createElement("style");
	style.id = "nexustools-save-video-mode";
	const scope = '[data-node-id]:has([data-nexustools-save-video-mode="standard"])';
	style.textContent = `${ADVANCED_OUTPUTS.map((slot) => `${scope} .lg-slot--output:nth-child(${slot + 1})`).join(",")}{display:none !important;}`;
	document.head.appendChild(style);
}

// The audio codec list follows the container (the table nodes/save_video.py sends); a codec the new container does not take is kept and
// pointed out -- never replaced -- and the run refuses it with the same message.
function syncAudioCodecs(node, announce) {
	const container = widgetOf(node, "container").value;
	const codec = widgetOf(node, "audio_codec");
	const allowed = audioCodecsFor(compatibility, container);
	if (allowed.length) codec.options.values = allowed;
	if (announce && widgetOf(node, "audio_enabled").value && !allowed.includes(codec.value)) toast("warn", `${codec.value} audio is not available in ${container}: choose another audio codec.`);
}

// --- Preview -> Continue -------------------------------------------------------------------------------------------------------------------
// The previews waiting for their Continue, per workflow TAB (the ComfyWorkflow object a Run was queued from: the notifications' identity, so a
// node of another tab with the same id is never concerned) and per node id of its main graph (a tab's graph id changes when the tab is
// opened again; a Save Video in a subgraph is not a gate). Runtime only: a reload starts with none.
const CONTINUE_CLASS = "NexusTools_InternalSaveVideoContinue";
const CONTINUE_PREFIX = "nexustools_save_video_continue_";
const CONTINUE_REFUSED = {
	prompt_mismatch: "Save Video is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after Save Video. Run the workflow again.",
	outside_data_dependency: "A node after Save Video needs outside data that Continue does not bring. Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
};
const waiting = new WeakMap(); // workflow -> Map(node key -> { promptId, file, meta })
// The last file each node of a tab saved (a Pass, a saved Continue), even one that came while its tab was off screen: what its player shows
// when the tab comes back. A reload has none: the node's SAVED_PROPERTY takes over.
const lastSaved = new WeakMap(); // workflow -> Map(node key -> { file, meta })
const SAVED_PROPERTY = "nexustoolsSaveVideoFile"; // { file, meta }: the last file the node showed that is in the output folder
const continuations = new Map(); // replay node id -> { workflow, key, promptId }: Continues queued and not over yet
let continueSeq = 0; // makes each Continue's replay id unique: two tabs may hold a Save Video with the same node id
const endedPrompts = new Map(); // prompt id -> true: Runs already over (a Continue can end before its HTTP answer arrives)
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const keyOf = (node) => String(node.id);
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);

function waitingIn(workflow) {
	let map = waiting.get(workflow);
	if (!map) waiting.set(workflow, (map = new Map()));
	return map;
}
function noteSaved(workflow, key, file, meta) {
	if (!workflow || file.type !== "output") return;
	if (!lastSaved.has(workflow)) lastSaved.set(workflow, new Map());
	lastSaved.get(workflow).set(key, { file, meta });
}
const sameFile = (a, b) => a?.filename === b?.filename && (a?.subfolder ?? "") === (b?.subfolder ?? "") && a?.type === b?.type;
const pendingOf = (node) => (node.graph?.isRootGraph === false ? null : (waiting.get(activeWorkflow())?.get(keyOf(node)) ?? null));
const continuingOf = (node) => [...continuations.values()].some((c) => c.workflow === activeWorkflow() && c.key === keyOf(node));

// The Save Video of the tab on screen that `key` names, if it is on screen.
function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?._ntsv ? node : null;
}

function renderContinue(node) {
	const st = node._ntsv;
	const pending = pendingOf(node);
	const busy = continuingOf(node);
	st.continueBtn.style.display = pending || busy ? "" : "none";
	fitPlayhead(st);
	st.continueBtn.disabled = busy;
	st.continueBtn.title = busy ? "Saving the preview" : "Save this preview to the output folder and continue the workflow";
	st.name.title = pending ? `${st.name.textContent}: preview, waiting for Save` : st.name.title;
}

async function continuePreview(node) {
	const pending = pendingOf(node);
	if (!pending || continuingOf(node)) return;
	if (node.graph?.isRootGraph === false) return toast("warn", "Continue works for a Save Video in the main graph only. Run the workflow again.");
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
			// the naming as it is now (a linked part is the run's: what it is linked to does not run again)
			replayNode: { id: replayId, class_type: CONTINUE_CLASS, inputs: { preview_filename: pending.file.filename, preview_subfolder: pending.file.subfolder ?? "", ...namingOf(node),
				...Object.fromEntries([...REGION_WIDGETS, EMBED_WIDGET].map((name) => [name, widgetOf(node, name).value])) } }, // as they are now: the Save applies them
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Save Video Continue refused: outside data after it:", built.violations);
			toast("warn", uncheckedText(built, node.graph) ?? CONTINUE_REFUSED[built.code] ?? CONTINUE_REFUSED.targets_unavailable);
			return finishContinue(replayId);
		}
		noteContinue(built.prompt, { chain, basePrompt: output }); // in the chain, never released in it: its preview is published once
		const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
		entry.promptId = answer?.prompt_id ?? null;
		if (!entry.promptId || endedPrompts.has(entry.promptId)) finishContinue(replayId);
	} catch (e) {
		toast("error", queueFailure(e, "Continue"));
		finishContinue(replayId);
	}
}

function finishContinue(replayId) {
	const entry = continuations.get(replayId);
	continuations.delete(replayId);
	const node = entry && nodeOnScreen(entry.workflow, entry.key);
	if (node) renderContinue(node);
}

// A new Pause's preview starts with no region: the regions drawn on the result before it belonged to that one, and its Run was sent
// without them (the regions widget's serializeValue). Once per preview -- `fresh`, cleared here --, as soon as the node is on screen:
// never again on a tab switch, an Undo or a Save. The mode and FULL's choices stay; the playhead goes to the start of the new video.
function startFresh(node) {
	const pending = pendingOf(node);
	if (!pending?.fresh) return;
	pending.fresh = false;
	const st = node._ntsv;
	if (st.ctl) st.ctl.selected = null;
	st.playhead = st.video.currentTime = 0;
	if (regionsValue(node) !== "[]") {
		widgetOf(node, "regions").value = "[]";
		tracker()?.checkState?.();
	}
	draw(node);
}

// The temporary files of a result the node lets go of: the source a waiting preview kept (`file`), the uncut video a cut file was shown on
// (`meta.timeline.source`). Best effort: the temp folder is emptied at the next start anyway.
function discard(file, meta) {
	const timeline = meta?.timeline?.source ?? null;
	if (!file && !timeline) return;
	const body = JSON.stringify({ preview: file ? { filename: file.filename, subfolder: file.subfolder ?? "" } : null, timeline });
	api.fetchApi("/nexustools/save_video/discard", { method: "POST", headers: { "Content-Type": "application/json" }, body }).catch(() => {});
}

// What a Run reports about a Save Video: a preview of a gate is now waiting (and the user is told, once, through the common notification);
// a plain save of that node ends an older wait; the Continue node's result is the saved file, which the player then shows. A wait a newer
// result replaces lets go of its files.
// A fast Run can report its result before its queue request has answered (the Run is not noted yet): that result waits in `early` until the
// queue wrapper accepts the request (the participant below), then is handled as if it had just come.
const early = new Map(); // prompt id -> [executed detail]
api.addEventListener("executed", ({ detail }) => onSaveVideoExecuted(detail));
addPauseQueueParticipant({
	accepted(args, result, run) {
		lastRun.accepted(args, result, run); // (before a result that came first)
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onSaveVideoExecuted(detail);
	},
});

// "Last Run" while a newer Run has not reached the node yet (createLastRun)
const lastRun = createLastRun(app, NODE_CLASS, (workflow, key) => {
	const node = nodeOnScreen(workflow, key);
	if (node) draw(node);
});

// Clear Results: the player lets go of the last saved file (which stays on disk) or waiting preview (the temp folder's rule), and the node
// forgets the file it saved (SAVED_PROPERTY); its regions stay.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	if (!node._ntsv) return;
	if (node.graph?.isRootGraph !== false) {
		for (const map of [waiting, lastSaved]) map.get(workflow)?.delete(keyOf(node));
		lastRun.forget(workflow, keyOf(node));
	}
	if (node.properties) delete node.properties[SAVED_PROPERTY];
	showFile(node, null);
});

function onSaveVideoExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const file = detail?.output?.video?.[0];
	if (!id || !file || !detail.output.nexustools_save_video) return;
	const meta = detail.output.nexustools_save_video[0] ?? null;
	if (id.startsWith(CONTINUE_PREFIX)) {
		const entry = continuations.get(id);
		if (!entry) return;
		waitingIn(entry.workflow).delete(entry.key);
		noteSaved(entry.workflow, entry.key, file, meta);
		const node = nodeOnScreen(entry.workflow, entry.key);
		if (node) {
			showFile(node, file, meta);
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
	const gate = run.gates.get(id);
	const waits = waitingIn(run.workflow);
	if (!gate) {
		const old = waits.get(id);
		if (old) discard(old.file, old.meta);
		waits.delete(id);
		noteSaved(run.workflow, id, file, meta);
		const node = nodeOnScreen(run.workflow, id);
		if (node) renderContinue(node);
		return;
	}
	const key = String(gate.id);
	const old = waits.get(key);
	if (old && !sameFile(old.file, file)) discard(old.file, old.meta);
	waits.set(key, { promptId: detail.prompt_id, file, meta, fresh: true });
	const node = nodeOnScreen(run.workflow, key);
	if (node) {
		startFresh(node);
		renderContinue(node);
	}
	notifyUserAttention(node ?? gate, `${detail.prompt_id}:${id}`, run.workflow);
}

let executingPrompt = null; // the Run whose "executed" messages ComfyUI hands to the nodes on screen
api.addEventListener("execution_start", ({ detail }) => (executingPrompt = detail?.prompt_id ?? null));
for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, ({ detail }) => {
		const pid = detail?.prompt_id;
		if (!pid) return;
		endedPrompts.set(pid, true);
		keepNewest(endedPrompts, 64);
		for (const [replayId, entry] of continuations) if (entry.promptId === pid) finishContinue(replayId); // a failed Continue keeps its preview waiting
	});
}

// --- player ------------------------------------------------------------------------------------------------------------------------

// Lucide folder-open (ISC), inline as the other icons
const ICONS = {
	open: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>',
};

// The video before the regions (nodes/save_video.py _timeline: a result saved before them has none -- its file is that video)
const timelineOf = (st) => st.meta?.timeline ?? (st.meta ? { duration: st.meta.duration, peaks: st.meta.peaks, source: null } : null);
const duration = (st) => timelineOf(st)?.duration || (Number.isFinite(st.video.duration) ? st.video.duration : 0);
const timelineMode = (node) => (TIMELINE_MODES.includes(widgetOf(node, "timeline_mode")?.value) ? widgetOf(node, "timeline_mode").value : "full");
const outside = (node, name) => outsideValue(name, widgetOf(node, name)?.value);
// the saved regions as the video shown holds them (cut at its end), and an edit written back: one change for Undo (nexustools_audio_timeline.js)
const regionsValue = (node) => widgetOf(node, "regions")?.value;
const shownOf = (node) => shownRegions(regionsValue(node), duration(node._ntsv));

function editRegions(node, edited) {
	const st = node._ntsv;
	const region = edited[st.ctl?.selected ?? -1] ?? null; // the region the gesture made, moved or resized
	widgetOf(node, "regions").value = editedRegions(regionsValue(node), edited, duration(st));
	tracker()?.checkState?.();
	playheadToRegions(st, st.video, shownOf(node), timelineMode(node), region);
	draw(node);
}

// Reset (the eraser): every region goes, the mode and its choices stay
function resetRegions(node) {
	node._ntsv.ctl.selected = null;
	widgetOf(node, "regions").value = "[]";
	tracker()?.checkState?.();
	draw(node);
}

// FULL | TRIM | MERGE and FULL's Outside regions choices
function setChoice(node, name, value) {
	const w = widgetOf(node, name);
	if (w.value === value) return;
	w.value = value;
	tracker()?.checkState?.();
	draw(node);
}

// The playhead beside the buttons while they leave it room (placePlayhead), asked again when the row's width, the time's length or Save changes
function fitPlayhead(st) {
	const fit = `${st.row.clientWidth}|${st.file ? formatTime(st.playhead).length : 0}|${st.continueBtn.style.display}`;
	if (fit === st.playheadFit) return;
	st.playheadFit = fit;
	placePlayhead(st.row, st.row2, st.time, st.openBtn);
}

// The time, the regions' line and FULL's choices, the black over the picture outside the regions, then the waveform (createWaveform): the
// video before the regions -- peaks of its audio --, or a flat line and "No audio".
function draw(node) {
	const st = node._ntsv;
	// at rest the playhead is the start of the frame the player shows, the file's frame rate: its line, its time and a Start / End snapped
	// to it are one frame boundary (playing and scrubbing keep the media's time)
	if (!st.playing && !st.drag && st.meta?.fps) st.playhead = frameStart(st.playhead, st.meta.fps);
	st.showTime(st.file ? formatTime(st.playhead) : "");
	fitPlayhead(st);
	st.total.textContent = st.file ? formatTime(duration(st)) : "";
	const last = st.file && node.graph?.isRootGraph !== false ? lastRun.label(activeWorkflow(), keyOf(node)) : "";
	st.size.textContent = [last, st.file && st.video.videoWidth ? `Res ${st.video.videoWidth}×${st.video.videoHeight}` : ""].filter(Boolean).join(" · ");
	st.size.title = last && LAST_RUN_TITLE;
	const regions = st.file ? shownOf(node) : [];
	const mode = timelineMode(node);
	const choices = { outside_video: outside(node, "outside_video"), outside_audio: outside(node, "outside_audio") };
	paintOutsideRow(st.outside, mode === "full" && regions.length > 0, choices, ACCENT);
	st.blackout.style.display = st.file && pictureBlack(regions, st.playhead, mode, choices.outside_video) ? "flex" : "none";
	// beside Start / End: how many regions and what they make; nothing without one (the save says what is wrong)
	const text = regions.length ? `${regions.length} region${regions.length > 1 ? "s" : ""} → ${emittedSeconds(regions, mode, duration(st)).toFixed(3)} s` : "";
	st.info.textContent = text;
	st.info.title = text && `${text}\n${MODE_TITLES[mode]}${mode === "full" ? `; outside the regions: video ${choices.outside_video}, audio ${choices.outside_audio}` : ""}.` +
		(pendingOf(node) ? "\nThe preview's Save applies them as they are at the click." : "\nThey apply at the next run.");
	st.wf.paint();
}

function showMessage(node, text, error = false) {
	const st = node._ntsv;
	st.message.textContent = text;
	st.message.style.color = error ? COLORS.error : COLORS.dim;
	st.message.style.display = text ? "flex" : "none";
}

function setButtonsEnabled(node, enabled) {
	const st = node._ntsv;
	for (const b of [st.play, st.mute, st.fullscreen, st.openBtn, st.downloadBtn]) {
		b.disabled = !enabled;
		b.style.opacity = enabled ? "" : "0.4";
		b.style.cursor = enabled ? "pointer" : "default";
	}
}

// The file a run saved (or null: the empty player). The player plays the video before the regions: the file itself, or the uncut video
// a cut file came with. A saved file's uncut video the node lets go of is discarded (a waiting preview's: by its wait).
let showSeq = Date.now();
function showFile(node, file, meta) {
	const st = node._ntsv;
	st.wf.stop();
	const old = st.meta?.timeline?.source;
	if (old && old !== meta?.timeline?.source && st.file?.type === "output") discard(null, st.meta);
	if (st.ctl) st.ctl.selected = null; // another video: its regions are where the saved seconds fall in it
	st.file = file;
	st.meta = meta;
	st.playhead = 0;
	st.name.textContent = file ? (file.subfolder ? `${file.subfolder}/${file.filename}` : file.filename) : "";
	st.name.title = file ? `${st.name.textContent} (${file.type})${meta?.timeline?.source ? ": the player shows the video before its regions" : ""}` : "";
	setButtonsEnabled(node, !!file);
	if (file) {
		if (file.type === "output") node.properties[SAVED_PROPERTY] = { file: { filename: file.filename, subfolder: file.subfolder ?? "", type: file.type }, meta };
		showMessage(node, "");
		const source = meta?.timeline?.source;
		// a temp file's name comes back after a restart (ComfyUI empties that folder): never the browser's copy of an older one
		st.video.src = source ? `${viewURL({ filename: source, subfolder: meta.timeline.subfolder ?? "", type: "temp" })}&t=${++showSeq}` : viewURL(file);
		playheadToRegions(st, st.video, shownOf(node), timelineMode(node)); // regions kept from the last result (Pass): the picture inside them
	} else {
		st.video.removeAttribute("src");
		st.video.load();
		showMessage(node, "No video yet: run the workflow");
	}
	draw(node);
}

function attachVideo(node) {
	const v = node._ntsv.video;
	v.addEventListener("loadedmetadata", () => draw(node));
	v.addEventListener("error", () => {
		const st = node._ntsv;
		const file = st.file;
		if (!file) return;
		// a saved file's uncut video is a temp file, gone after a restart: the saved file itself plays then
		if (file.type === "output" && st.meta?.timeline?.source) return showFile(node, file, { ...st.meta, timeline: undefined });
		const ext = file.filename.slice(file.filename.lastIndexOf(".") + 1).toUpperCase();
		showMessage(node, `This browser cannot play this ${ext} file here. Open or Download it to watch it.`, true);
		fetch(viewURL(file), { method: "HEAD" }).then((res) => {
			if (res.status === 404 && st.file === file) showMessage(node, `${file.filename} is no longer in the ${file.type} folder.`, true);
		}, () => {});
	});
	// fullscreen is the browser's own; its controls are only shown there (the node's controls are out of reach)
	v.addEventListener("fullscreenchange", () => (v.controls = document.fullscreenElement === v));
}

async function openFile(node) {
	const file = node._ntsv.file;
	if (!file) return;
	try {
		const res = await api.fetchApi("/nexustools/save_video/open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(file) });
		if (res.status === 404) throw new Error("the file is no longer there");
		if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status} ${res.statusText}`);
	} catch (e) {
		toast("error", `Cannot open ${file.filename}: ${e.message}`);
	}
}

// Save As where the browser has a save dialog (Chromium on localhost or https): the user picks the place and name, and the browser asks
// before replacing a file. Elsewhere: a normal download (the browser's own download folder and naming).
async function downloadFile(node) {
	const file = node._ntsv.file;
	if (!file) return;
	const url = viewURL(file);
	if (window.showSaveFilePicker) {
		let handle;
		try {
			handle = await window.showSaveFilePicker({ suggestedName: file.filename });
		} catch (e) {
			if (e.name === "AbortError") return; // the user cancelled
		}
		if (handle) {
			try {
				const res = await fetch(url);
				if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
				await res.body.pipeTo(await handle.createWritable());
			} catch (e) {
				toast("error", `Save As of ${file.filename} failed: ${e.message}`);
			}
			return;
		}
	}
	const link = document.createElement("a");
	link.href = url;
	link.download = file.filename;
	link.click();
}

function createBlock(node) {
	const st = node._ntsv;
	const wrapper = document.createElement("div");
	wrapper.style.cssText = `display:flex;flex-direction:column;gap:${PAD}px;width:100%;height:100%;min-height:${BLOCK_H}px;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:11px ${FONT};color:${COLORS.text};`;
	const frame = document.createElement("div");
	frame.style.cssText = `position:relative;flex:1 1 0;min-height:${VIDEO_PREVIEW_H}px;border-radius:3px;background:#000;overflow:hidden;`;
	const video = document.createElement("video");
	video.preload = "metadata";
	video.playsInline = true;
	video.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;";
	const message = document.createElement("div");
	message.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 12px;text-align:center;color:${COLORS.dim};pointer-events:none;`;
	const blackout = blackoutOverlay(); // the output's picture outside the regions
	frame.append(video, blackout, message);
	Object.assign(st, { wrapper, video, message, blackout });
	// the AUDIO nodes' waveform (createWaveform) with Load Video's regions: drawn, moved, resized, Delete / Reset clear them
	st.wf = createWaveform(st, {
		media: () => video,
		view: () => {
			if (!st.file) return { peaks: null };
			const peaks = timelineOf(st)?.peaks ?? [];
			return { peaks, gain: peaksGain(peaks), regions: shownOf(node), message: peaks.length ? "" : "No audio" };
		},
		duration: () => duration(st),
		ready: () => !!st.file,
		mode: () => timelineMode(node),
		muteGaps: () => timelineMode(node) !== "full" || outside(node, "outside_audio") === "mute",
		color: () => waveformColor(null),
		caps: REGION_CAPS,
		regions: () => shownOf(node),
		editable: () => !!st.file,
		commit: (regions) => editRegions(node, regions),
		regionFields: true,
		redraw: () => draw(node),
		grow: false,
		loop: true,
		modes: (mode) => setChoice(node, "timeline_mode", mode),
		// a Start / End snapped to the playhead: the start of the frame it shows, never while playing or before a run gave the frame rate
		snapTime: () => (st.playing || !st.meta?.fps ? null : frameStart(st.playhead, st.meta.fps)),
		reset: () => resetRegions(node),
		resetTitle: "Reset: remove every region (the video is saved whole). The mode stays",
		resetDisabled: () => regionsValue(node) === "[]",
		onPlayError: (e) => toast("error", `Cannot play ${st.file?.filename} in the browser: ${e.message}. Use Open or Download.`),
	});
	st.canvas.title = "Drag: draw a region the file keeps (edges resize, body moves; Delete removes the selected one, the eraser all of them). Click: play / pause. Drag the playhead's triangle: move it";
	// Load Video's rows: every button (Play, Loop, Mute, FULL | TRIM | MERGE, Reset, the playhead -- first on the information line when the
	// row cannot hold it --, then at the right Open, Save while a preview waits, Download, Fullscreen); Start / End of the selected region
	// and what the regions make over FULL's Outside regions row, the Standard / Advanced selector at the right of both; then, centred, the
	// length, the size, the file
	const row = document.createElement("div");
	row.style.cssText = rowStyle();
	const mute = muteButton(video);
	const color = DEFAULT_SPEAKER_SETTINGS.appearance.button_colors.continue;
	// the word, as Save Audio's Save
	const continueBtn = button("Save", "Save this preview to the output folder and continue the workflow", `display:none;padding:0 8px;border-color:${color};background:${buttonGradientCss(color)};color:#ffffff;font-weight:600;font-size:11px;`);
	const openBtn = iconButton(ICONS.open, "Open the video with this computer's default video player");
	const downloadBtn = iconButton(DOWNLOAD_ICON_SVG, "Download: save a copy of the video (Save As where the browser offers it). It does not validate a preview: Save does");
	const fullscreen = iconButton(FULLSCREEN_ICON_SVG, "Fullscreen");
	const time = document.createElement("span");
	time.title = "Playhead";
	time.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	row.append(st.wf.play, st.wf.loopBtn, mute, st.wf.modes, st.wf.resetBtn, time, openBtn, continueBtn, downloadBtn, fullscreen);
	const row2 = document.createElement("div");
	row2.style.cssText = rowStyle(8) + "justify-content:center;";
	const total = document.createElement("span");
	total.title = "Length of the video";
	total.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	const size = document.createElement("span");
	size.style.cssText = `flex:none;color:${COLORS.dim};`;
	size.title = "Size of the video";
	const info = document.createElement("span");
	info.style.cssText = "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;";
	const name = document.createElement("span");
	name.style.cssText = `flex:0 1 auto;min-width:0;color:${COLORS.dim};overflow:hidden;text-overflow:ellipsis;`;
	const view = modeSelector(() => toggleMode(node)); // the other mode: the lit one does nothing
	row2.append(total, size, name);
	st.wf.regionRow.append(info);
	const outsideControls = outsideRow((name, value) => setChoice(node, name, value));
	wrapper.append(frame, st.canvas, row, besideToggle(st.wf.regionRow, outsideControls.row, view.el), row2);

	// the whole player goes fullscreen, as Load Video's: its controls stay at hand
	fullscreen.addEventListener("click", () => wrapper.requestFullscreen?.().catch((e) => toast("error", `Fullscreen is not available: ${e.message}`)));
	openBtn.addEventListener("click", () => openFile(node));
	downloadBtn.addEventListener("click", () => downloadFile(node));
	continueBtn.addEventListener("click", () => continuePreview(node));
	Object.assign(st, { showTime: playheadField(time, "▼", st.wf.seek), play: st.wf.play, loopBtn: st.wf.loopBtn, modeButtons: st.wf.modeButtons, resetBtn: st.wf.resetBtn, row, row2, mute, time, total, size, fullscreen, continueBtn, name,
		openBtn, downloadBtn, view, info, outside: outsideControls });
}

// --- the ⚙ panel ----------------------------------------------------------------------------------------------------------------------
// The NexusTools panel shell (beside the node; closed by ×, Escape, a press or a wheel outside it, a window resize, ?, the node going away,
// or its ⚙ again). Its controls edit a DRAFT; nothing reaches the node before Save.
//   Reset            the draft becomes the saved defaults (what a new node gets)
//   Factory reset    the draft becomes the built-in defaults; the saved defaults are not touched
//   Save             writes the draft to this node, as one change, and closes
//   Save as default  the same Save, then the draft becomes the defaults of every NEW Save Video node
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();
const EMBED_HINT = "On: the workflow is saved inside the file. Open an MP4 in ComfyUI to get the workflow back. MKV holds it too, but ComfyUI does not open MKV files.";

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Save Video Settings", width: 330, marker: "nexustoolsSaveVideoSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;

	const INPUT_CSS = `box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
	const field = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:96px 1fr;align-items:center;gap:8px;min-height:26px;");
		row.append(el("span", "color:#b9bec6;", label), control);
		parent.appendChild(row);
		return row;
	};
	const text = (key) => {
		const input = el("input", INPUT_CSS);
		input.addEventListener("input", () => {
			draft[key] = input.value;
			update();
		});
		return input;
	};
	const select = (key, values) => {
		const s = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
		for (const [value, label] of values) s.add(new Option(label, value));
		s.addEventListener("change", () => {
			draft[key] = key === "audio_enabled" ? s.value === "on" : s.value;
			update();
		});
		return s;
	};
	const pairs = (key) => nodeSpec[key].options.map((v) => [v, v]);
	// the select notificationControls expects (the Speaker panel's): values, their labels, the value, onChange(value)
	const choice = (values, labels, value, onChange) => {
		const s = el("select", INPUT_CSS + "padding:0 4px;cursor:pointer;");
		for (const v of values) s.add(new Option(labels[v], String(v)));
		s.value = String(value);
		s.addEventListener("change", () => onChange(s.value));
		return s;
	};

	let draft = currentSettings(node);
	// the node's notification settings: their own node property, edited here and saved with the rest -- never part of the defaults (as on
	// the Speaker: Reset and Factory reset give them back to Global, what a new node has)
	const notifications = readNodeNotifications(node.properties);
	const file = section("File name");
	const prefix = text("prefix");
	const filename = text("filename");
	const digits = el("input", INPUT_CSS);
	digits.type = "number";
	digits.min = String(nodeSpec.digits.min);
	digits.max = String(nodeSpec.digits.max);
	digits.step = "1";
	digits.addEventListener("input", () => {
		draft.digits = digits.value === "" ? null : Number(digits.value);
		update();
	});
	field(file, "Prefix", prefix);
	field(file, "Filename", filename);
	field(file, "Digits", digits);
	const fileHint = el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;");
	file.appendChild(fileHint);
	const workflow = section("Workflow");
	const behavior = select("save_mode", [["preview", "Pause"], ["save", "Pass"]]);
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Pause: a preview to review, saved by its Save button. Pass: saved at once."));
	const format = section("Format");
	const container = select("container", pairs("container"));
	const videoCodec = select("video_codec", pairs("video_codec"));
	field(format, "Container", container);
	field(format, "Video codec", videoCodec);
	const audio = section("Audio");
	const audioOn = select("audio_enabled", [["on", "On"], ["off", "Off"]]);
	const audioCodec = select("audio_codec", []);
	const audioQuality = select("audio_quality", pairs("audio_quality"));
	field(audio, "Audio", audioOn);
	const codecRow = field(audio, "Audio codec", audioCodec);
	const qualityRow = field(audio, "Audio quality", audioQuality);
	// the Notifications rows as the Speaker panel lays them out (its `field`): label on the left, the control on the right. This panel is
	// narrower than the Speaker's, so a control may shrink to its row (the Alert Message field would otherwise overflow it).
	const notificationField = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin:0 0 4px;");
		row.appendChild(el("span", "color:#b9bec6;white-space:nowrap;", label));
		const right = el("span", "display:flex;align-items:center;gap:5px;min-width:0;");
		control.style.maxWidth = "100%";
		right.appendChild(control);
		row.appendChild(right);
		parent.appendChild(row);
	};
	const metadata = section("Metadata");
	const embedRow = el("label", "display:flex;align-items:center;gap:6px;min-height:24px;color:#b9bec6;cursor:pointer;");
	const embed = el("input", "margin:0;cursor:pointer;");
	embed.type = "checkbox";
	embed.addEventListener("change", () => {
		draft.embed_workflow = embed.checked;
		update();
	});
	embedRow.append(embed, el("span", "", "Embed Workflow"));
	metadata.append(embedRow, el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", EMBED_HINT));
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field: notificationField, select: choice, ...NOTIFICATION_PANEL_OPTIONS });
	const outputs = section("Node");
	const mode = select("output_mode", [["standard", "Standard"], ["advanced", "Advanced"]]);
	field(outputs, "View", mode);
	const modeHint = el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;");
	outputs.appendChild(modeHint);

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make them the settings every new Save Video node starts with.";

	// the whole panel from the draft
	function update() {
		prefix.value = draft.prefix;
		filename.value = draft.filename;
		if (document.activeElement !== digits) digits.value = draft.digits == null ? "" : String(draft.digits);
		const counter = digitsProblem(draft.digits, nodeSpec.digits) ? "00001" : "1".padStart(draft.digits, "0");
		fileHint.textContent = `Saved as prefix_filename_${counter}; empty parts are left out; Digits is the counter's minimum width (a larger counter is never cut). Tokens: {date} {time} {counter} {width} {height} {fps} {duration} {frames}.`;
		container.value = draft.container;
		videoCodec.value = draft.video_codec;
		behavior.value = draft.save_mode;
		embed.checked = draft.embed_workflow;
		audioOn.value = draft.audio_enabled ? "on" : "off";
		const allowed = audioCodecsFor(compatibility, draft.container);
		audioCodec.replaceChildren(...allowed.map((v) => new Option(v, v)));
		if (!allowed.includes(draft.audio_codec)) audioCodec.add(new Option(`${draft.audio_codec} (not in ${draft.container})`, draft.audio_codec));
		audioCodec.value = draft.audio_codec;
		audioQuality.value = draft.audio_quality;
		codecRow.style.display = draft.audio_enabled ? "grid" : "none";
		qualityRow.style.display = draft.audio_enabled && !LOSSLESS_AUDIO.includes(draft.audio_codec) ? "grid" : "none";
		const links = advancedLinkCount(node);
		if (links) draft.output_mode = "advanced"; // a linked advanced socket is never hidden
		mode.value = draft.output_mode;
		mode.options[0].disabled = links > 0;
		modeHint.textContent = links ? STANDARD_REFUSED : draft.output_mode === "standard" ? "Shows fps, prefix, filename, Pause | Pass and the outputs video, audio, video_frames, filename." : "Also shows the encoding and audio options, the filename builder and every output.";
		const error = settingsError(draft, compatibility, nodeSpec.digits);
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
	factoryBtn.addEventListener("click", () => {
		draft = factorySettings(nodeSpec);
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
		update();
	});
	// a notification sound chosen in this panel is stored only now (closing stores nothing); when it cannot be, nothing is saved
	const save = async () => {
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
	shell.show(nodeClientRect(node));
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ----------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.SaveVideo",
	setup() {
		ensureModeStyle();
		onWaveformColor(() => { // the global Waveform Color, followed at once
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntsv) draw(node);
		});
	},
	// a connected filename input's text is shown once the node it comes from has its own values back
	afterConfigureGraph() {
		for (const node of app.graph?._nodes ?? []) if (node._ntsv) renderFilename(node);
		// a link on the typed filename (made after filename_input existed, before its slot was removed) is kept, still deciding as it did,
		// and pointed out once
		const linked = (app.graph?._nodes ?? []).filter((node) => node._ntsv && node.inputs?.some((i) => i.name === "filename" && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Save Video #${node.id}`).join(", ")}: its internal filename input is linked (an older workflow). The link replaces the filename typed on the node: remove it, then connect the text to the filename socket.`);
	},
	// A workflow tab switch rebuilds its nodes, then gives them their outputs back (the Speaker's restore point too): the tab on screen is the
	// rebuilt one by then, so a preview still waiting in it shows again, with its Continue. Without a wait, the player shows the last file the
	// node saved in this tab (lastSaved: ComfyUI's outputs miss a result that came while the tab was off screen), never a preview.
	onNodeOutputsUpdated() {
		for (const node of app.graph?._nodes ?? []) {
			if (node.type !== NODE_CLASS || !node._ntsv) continue;
			const pending = pendingOf(node);
			const saved = node.graph?.isRootGraph !== false && lastSaved.get(activeWorkflow())?.get(keyOf(node));
			if (pending && !sameFile(node._ntsv.file, pending.file)) showFile(node, pending.file, pending.meta);
			else if (!pending && saved && !sameFile(node._ntsv.file, saved.file)) showFile(node, saved.file, saved.meta);
			startFresh(node); // a preview that came while its tab was off screen
			renderContinue(node);
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;
		const specs = { ...nodeData.input?.required, ...nodeData.input?.optional };
		const specOf = (name) => {
			const [type, options] = specs[name];
			const values = Array.isArray(type) ? type : type === "COMBO" ? options?.options : undefined;
			return { default: options?.default, options: values, ...(type === "INT" ? { min: options?.min, max: options?.max } : {}) };
		};
		nodeSpec = Object.fromEntries(DEFAULT_KEYS.filter((k) => k !== "output_mode").map((k) => [k, specOf(k)]));
		compatibility = specs.container?.[1]?.nexustools_compatibility ?? {};

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntsv = { file: null, meta: null };
			createBlock(this);
			Object.assign(this._ntsv, createFilenameEditor(this));
			for (const name of [...REGION_WIDGETS, EMBED_WIDGET]) { // drawn on the waveform, set in the settings panel: no row of their own
				const w = widgetOf(this, name);
				Object.assign(w, { computeSize: () => [0, -4], type: "hidden", draw: () => {}, tooltip: undefined });
				w.options.tooltip = undefined;
				w.options.hidden = true; // Vue Nodes: no widget row
			}
			// a Run in Pause makes a new preview, never through the regions of the result before it (startFresh); Pass cuts with them
			const regionsWidget = widgetOf(this, "regions");
			regionsWidget.serializeValue = () => (currentGate(this) === "pause" ? "[]" : regionsWidget.value);
			dropInternalSlots(this, INTERNAL_WIDGETS); // typed in the node (a text comes by filename_input), drawn on the waveform
			attachVideo(this);
			const widget = this.addDOMWidget("nexustools_save_video", "div", this._ntsv.wrapper, { serialize: false, getMinHeight: () => BLOCK_H });
			// never in widgets_values: an extra "" there made ComfyUI's legacy migrateWidgetsValues (same count as the inputs) drop `digits`
			widget.serialize = false;
			// no computeSize: the player takes the node's spare height, in both renderers (Load Video's player)
			widget.computeLayoutSize = () => ({ minHeight: BLOCK_H, minWidth: 1 });
			// after the (hidden) filename widget: its editor, the builder (Advanced), then Pause | Pass; none is saved or in the prompt
			const gateWidget = this.addCustomWidget({
				name: GATE_WIDGET,
				type: GATE_WIDGET,
				value: "",
				options: { serialize: false },
				serialize: false,
				computeSize: () => [0, GATE_PAD_TOP + GATE_ROW_H],
				draw: (ctx, node, width, y, H, lowQuality) => drawGate(node, ctx, width, y, !!lowQuality),
				onPointerDown: (pointer, node, canvas) => gatePointerDown(node, pointer, canvas),
			});
			this.widgets.splice(this.widgets.indexOf(gateWidget), 1);
			this.widgets.splice(this.widgets.indexOf(widgetOf(this, "filename")) + 1, 0, gateWidget);
			const builderWidget = this.addDOMWidget(BUILDER_WIDGET, "div", this._ntsv.builder, { serialize: false, margin: 2 });
			builderWidget.serialize = false;
			builderWidget.computeSize = (width) => [width, BUILDER_H];
			builderWidget.computeLayoutSize = undefined; // Vue Nodes give the spare height to rows that have one: these two rows keep theirs
			this.widgets.splice(this.widgets.indexOf(builderWidget), 1);
			this.widgets.splice(this.widgets.indexOf(widgetOf(this, "filename")) + 1, 0, builderWidget);
			const editorWidget = this.addDOMWidget(EDITOR_WIDGET, "div", this._ntsv.editor, { serialize: false, margin: 2 });
			editorWidget.serialize = false;
			editorWidget.computeSize = (width) => [width, EDITOR_H];
			editorWidget.computeLayoutSize = undefined;
			this.widgets.splice(this.widgets.indexOf(editorWidget), 1);
			this.widgets.splice(this.widgets.indexOf(widgetOf(this, "filename")) + 1, 0, editorWidget);
			for (const name of ["fps", "prefix", "filename", "container"]) {
				const w = widgetOf(this, name);
				const callback = w.callback;
				w.callback = (...args) => {
					const cr = callback?.apply(w, args);
					renderFilename(this);
					return cr;
				};
			}
			for (const name of ["audio_enabled", "audio_codec"]) {
				const w = widgetOf(this, name);
				const callback = w.callback;
				w.callback = (...args) => {
					const cr = callback?.apply(w, args);
					applyLayout(this, app.configuringGraph ? null : false);
					return cr;
				};
			}
			const container = widgetOf(this, "container");
			const containerCallback = container.callback;
			container.callback = (...args) => {
				const cr = containerCallback?.apply(container, args);
				syncAudioCodecs(this, !app.configuringGraph);
				return cr;
			};
			// a new node starts from the defaults; configure() then puts a saved or copied node's own values back over them
			const defaults = nodeDefaults();
			for (const key of DEFAULT_KEYS) if (key !== "output_mode") widgetOf(this, key).value = defaults[key];
			writeOutputMode(this, defaults.output_mode);
			syncAudioCodecs(this, false);
			showFile(this, null, null);
			applyLayout(this, null);
			if (this.size) this.size = this.computeSize();
			return r;
		};

		// A workflow saved before V2 loads as V2, making the same file it made then (migrateLegacyNode); one saved with the V174 outputs
		// gets today's order, its links following their output (migrateOutputOrder). Done on the saved data, before the frontend lays the
		// inputs out by name (the graph's links exist by then).
		const configure = nodeType.prototype.configure;
		nodeType.prototype.configure = function (info) {
			migrateLegacyNode(info);
			for (const [id, slot] of migrateOutputOrder(info)) {
				const link = this.graph?.links?.[id];
				if (link) link.origin_slot = slot;
			}
			return configure.apply(this, arguments);
		};

		const onSerialize = nodeType.prototype.onSerialize;
		nodeType.prototype.onSerialize = function (o) {
			const r = onSerialize?.apply(this, arguments);
			if (o && Array.isArray(o.widgets_values)) o.widgets_values = this.widgets.filter((w) => w.serialize !== false).map((w) => w.value ?? null);
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back (an older filename became filename_input in configure)
			syncAudioCodecs(this, false);
			applyLayout(this, null); // its saved values, mode and links; its saved size is kept (a restore is not a modification)
			// the file it saved last, played from the output folder (a reload, a workflow opened again); a tab switch then shows a newer one
			const saved = this.properties?.[SAVED_PROPERTY];
			if (this._ntsv && saved?.file && !this._ntsv.file) showFile(this, saved.file, saved.meta);
			else if (this._ntsv) draw(this); // its saved regions
			return r;
		};

		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			const row = outputRow(slot, !!this._ntsvStandard);
			return row < 0 ? [NO_POSITION, NO_POSITION] : getOutputPos.call(this, row);
		};

		// A hidden widget takes no new link -- not even from a drop on the node's title or body, which ComfyUI gives to the first input of the
		// link's type: show it first (Advanced, its option). Links already there keep their widget shown.
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			const w = this.inputs?.[slot]?.widget && widgetOf(this, this.inputs[slot].widget.name);
			if (w?.hidden && GUARDED_WIDGETS.includes(w.name)) {
				toast("warn", `${w.name} is hidden: show it (Advanced mode, or the option it depends on) to connect a link to it.`);
				return false;
			}
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		// A link made to an advanced socket (an advanced output, an encoding widget's input) shows Advanced: it is never hidden.
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function (type, slot, connected) {
			const r = onConnectionsChange?.apply(this, arguments);
			// an older workflow's link on the typed filename removed: its slot goes too, once LiteGraph has finished the disconnection
			if (this.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link == null)) dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			if (this._ntsv && !app.configuringGraph) {
				if (connected && advancedLinkCount(this) && outputMode(this) === "standard") writeOutputMode(this, "advanced");
				applyLayout(this, false);
			}
			return r;
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const file = message?.video?.[0];
			// ComfyUI hands a Run's result to the node with that id on screen, even when the Run is another tab's: not this player's file then
			const run = pausedRun(executingPrompt);
			if (this._ntsv && file && !(run && run.workflow !== activeWorkflow())) showFile(this, file, message.nexustools_save_video?.[0] ?? null);
			return r;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		// A graph zoom changes the backing-store sharpness but fires no ResizeObserver.
		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function () {
			if (this._ntsv && zoomChanged(this._ntsv)) draw(this);
			// Classic: the "Will save as" line follows an edit of the connected text
			if (this._ntsv && filenameWired(this) && wiredFilename(this) !== this._ntsv.wiredShown) renderFilename(this);
			return onDrawForeground?.apply(this, arguments);
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			if (this._ntsv) {
				this._ntsv.wf.dispose();
				this._ntsv.video.removeAttribute("src");
				this._ntsv.video.load(); // aborts a download still running: a retired element must not hold a connection
				// deleted (not a tab switch, a load or an Undo): its wait, files and Continue records are let go of
				if (nodeDeleted() && this.graph?.isRootGraph !== false) {
					lastRun.forget(activeWorkflow(), keyOf(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
					const pending = pendingOf(this);
					if (pending) waitingIn(activeWorkflow()).delete(keyOf(this));
					discard(pending?.file ?? null, pending?.meta ?? (this._ntsv.file?.type === "output" ? this._ntsv.meta : null));
				}
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
