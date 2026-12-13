import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { GATE_BORDER, _cpDrawRow, buttonGradientCss, gateSegment, paintedPoint } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import {
	AUDIO_MIN_W, COLORS, CONTINUE_ICON_SVG, MODE_TITLES, REGION_CAPS, TIMELINE_MODES, audioIdentity, audioLabel, blockHeight, blockStyle, createWaveform, editedRegions, iconButton, newSource,
	WAVEFORM_HINT, onWaveformColor, peaksGain, pinClassicSize, playheadField, regionsForAudio, regionsInfo, rowStyle, savedRegions as savedRegionsOf, shownRegions as shownRegionsOf, spanOf, waveformColor, zoomChanged,
} from "./nexustools_audio_timeline.js";
import { filePeaks, knownSourceFile } from "./nexustools_load_audio.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { PREVIEW_AUDIO_CLASS, addPauseQueueParticipant, addQueueRefusal, computePauseTargets, LAST_RUN_TITLE, addResultsClearer, createLastRun, forgetRemembered, forgetResults, installPauseQueue, nodeDeleted, ownerOf, pausedRun, resultsCleared, workflowIdOf } from "./nexustools_pause.js";
import { isOutputNodeClass, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { colorChoice, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { buildResumed } from "./nexustools_speaker_output.js";
import { chainOf, noteContinue, uncheckedText } from "./nexustools_resume_context.js";
import { DEFAULT_SPEAKER_SETTINGS, validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, formatTime, toastAs } from "./nexustools_ui_utils.js";

// Preview Audio - NexusTools: the player of the AUDIO nodes/preview_audio.py received -- its waveform, its duration, play / pause and a
// playhead that follows the playback -- and the node's Pause | Pass. Every waveform it draws is Load Audio - NexusTools' own data for the same
// file (filePeaks: the file decoded in the browser), so a known source and the audio a run received look as Load Audio shows them.
//
// The player is the node's own DOM block, drawn on its own canvas: it shows the last result it was given ("executed", or the tab's outputs
// ComfyUI hands back on a tab switch: onNodeOutputsUpdated) until a newer one comes, and repaints whenever its canvas changes size (resize,
// collapse / expand, Classic <-> Vue). The mouse on the waveform is the NexusTools waveform core's, with Load Audio - NexusTools' regions:
// drawn, moved, resized, the selected one removed by Delete / Backspace, all of them by Reset (the eraser); a click plays
// / pauses, the playhead's triangle moves it (createScrub: the audio follows). The regions live in the hidden `regions` widget, on the
// timeline of the audio the node RECEIVED (what the player shows), and `timeline_mode` is FULL | TRIM | MERGE: nodes/preview_audio.py cuts
// the output with them (Load Audio's rules), at the next Run or Continue. Playback is Load Audio's: the regions' span, silent between them
// in FULL / TRIM, the gaps skipped in MERGE, and its Loop. Playback state and Loop are page state only: never saved, never in the prompt.
//
// Another audio (a different one: its identity, not a new run of the same) clears the regions unless Keep Regions is on (regionsForAudio);
// kept, they show cut at its end and those wholly past it are left out (the backend does the same). An edit writes back only what it changed -- a region left as it was shown keeps its
// saved seconds, one past the end stays as saved. An edit that reaches the end writes Load Audio's END_OF_SOURCE (the audio's end).
//
// Pause | Pass is Save Video's gate, painted the same way (nexustools_gate_control.js) and standing for the hidden `gate` widget. In Pause a
// Run holds what is downstream (nexustools_pause.js); the node then waits with its audio in the player and a Continue button, and notifies
// once (notifyUserAttention: its Global or Custom settings). Continue queues the node's replay -- NexusTools_InternalPreviewAudioContinue in
// its place plus what is downstream (buildContinueReplay) -- which passes on the exact AUDIO the paused run recorded: nothing upstream runs.
// Pass, also while a preview waits, only changes the gate (Save Video's rule). Pause is root-only: in a subgraph the Run is refused.
//
// The node is an AUDIO buffer, never a Reroute: its output exists only once a run has executed it (Pass) or its Continue has released what
// a Pause run captured -- nothing downstream ever sees through it (Load Audio's linkSource stops there). Pause | Pass is what the NEXT run
// does; a waiting capture belongs to the run that made it, and only its Continue releases it, whatever the gate says meanwhile.
// What the player shows, first match wins: a capture waiting for its Continue; a source known before the run -- an input file Load Audio -
// NexusTools shows (knownSourceFile + filePeaks: the same file, decoded the same way), in Pause and Pass alike; the last run's result (or the
// one restored after a reload).

const NODE_CLASS = PREVIEW_AUDIO_CLASS;
const UI_KEY = "nexustools_preview_audio";
const MIN_W = AUDIO_MIN_W;
const BLOCK_H = blockHeight(3);
const FONT = "'Segoe UI', system-ui, sans-serif";
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const toast = (severity, detail) => toastAs(app, "Preview Audio - NexusTools", severity, detail);
const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);
const defaultGate = () => (activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS]?.gate === "pause" ? "pause" : "pass");
const nodeLocatorOf = (node) => (node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id));

// --- Pause | Pass ----------------------------------------------------------------------------------------------------------------------
// Save Video's row: geometry pinned to the Speaker's (CP_MARGIN, CP_ROW_H, CP_PAD_TOP), its factory colors, its painted-geometry hit test.
const GATE_WIDGET = "nexustools_preview_audio_gate";
const GATE_MARGIN = 15;
const GATE_ROW_H = 22;
const GATE_PAD_TOP = 1;

const gateRect = (width, y) => ({ x: GATE_MARGIN, y: y + GATE_PAD_TOP, w: Math.max(0, width - GATE_MARGIN * 2), h: GATE_ROW_H });
const INTERNAL_WIDGETS = ["gate", "regions", "timeline_mode", "workflow_id"];
const currentGate = (node) => (widgetOf(node, "gate")?.value === "pause" ? "pause" : "pass");

function redrawGate(node) {
	node.setDirtyCanvas(true, false);
	widgetOf(node, GATE_WIDGET)?.triggerDraw?.();
}

function drawGate(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, GATE_WIDGET)._ntpaPainted = { width, y };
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
	const painted = widgetOf(node, GATE_WIDGET)._ntpaPainted;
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

// --- Pause -> Continue -------------------------------------------------------------------------------------------------------------------
// Save Video's bookkeeping: the previews waiting for their Continue per workflow TAB (the ComfyWorkflow a Run was queued from) and main-graph
// node id; the Continues in flight by their replay id (unique per Continue: two tabs may hold the same node id). Runtime only.
const CONTINUE_CLASS = "NexusTools_InternalPreviewAudioContinue";
const CONTINUE_PREFIX = "nexustools_preview_audio_continue_";
const CONTINUE_REFUSED = {
	prompt_mismatch: "Preview Audio is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after Preview Audio. Run the workflow again.",
	outside_data_dependency: "A node after Preview Audio needs outside data that Continue does not bring. Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
};
const SUBGRAPH_REFUSED = "Pause is not supported inside a subgraph. Use Pass, or move Preview Audio to the root workflow.";
const waiting = new WeakMap(); // workflow -> Map(node key -> { promptId, file })
const continuations = new Map(); // replay node id -> { workflow, key, promptId }
let continueSeq = 0;
const endedPrompts = new Map(); // prompt id -> true: a Continue can end before its HTTP answer arrives
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const keyOf = (node) => String(node.id);
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);

function waitingIn(workflow) {
	let map = waiting.get(workflow);
	if (!map) waiting.set(workflow, (map = new Map()));
	return map;
}
const sameFile = (a, b) => a?.filename === b?.filename && (a?.subfolder ?? "") === (b?.subfolder ?? "") && a?.type === b?.type;
const pendingOf = (node) => (node.graph?.isRootGraph === false ? null : (waiting.get(activeWorkflow())?.get(keyOf(node)) ?? null));
const continuingOf = (node) => [...continuations.values()].some((c) => c.workflow === activeWorkflow() && c.key === keyOf(node));

function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?._ntpa ? node : null;
}

function renderContinue(node) {
	const st = node._ntpa;
	const pending = pendingOf(node);
	const busy = continuingOf(node);
	st.continueBtn.style.display = pending || busy ? "" : "none";
	st.continueBtn.disabled = busy;
	st.continueBtn.title = busy ? "Continuing…" : "Continue: pass this audio on and run what follows";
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
		// the regions and mode as they are now: the replay cuts the recorded (uncut) audio with them
		const inputs = { preview_filename: pending.file.filename, regions: widgetOf(node, "regions").value, timeline_mode: widgetOf(node, "timeline_mode").value };
		const chain = chainOf(pending.promptId, entry.workflow); // the resume chain of the run it holds (nexustools_resume_context.js), or null
		const built = await buildResumed({
			chain,
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(node.graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			replayNode: { id: replayId, class_type: CONTINUE_CLASS, inputs },
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Preview Audio Continue refused: outside data after it:", built.violations);
			toast("warn", uncheckedText(built, node.graph) ?? CONTINUE_REFUSED[built.code] ?? CONTINUE_REFUSED.targets_unavailable);
			return finishContinue(replayId);
		}
		// in its chain this node stands for this replay while its regions and mode are still those it was continued with
		noteContinue(built.prompt, {
			chain,
			gateId: id,
			entry: built.prompt[replayId],
			basePrompt: output,
			check: () => {
				const n = nodeOnScreen(entry.workflow, entry.key);
				return !!n && widgetOf(n, "regions").value === inputs.regions && widgetOf(n, "timeline_mode").value === inputs.timeline_mode;
			},
		});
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

// A paused gate's result: the preview waits, and the user is told once. A Pass result of that node ends an older wait; the replay node's
// result ends the wait its Continue was for.
// A fast Run can report its result before its queue request has answered (the Run is not noted yet): that result waits in `early` until the
// queue wrapper accepts the request (the participant below), then is handled as if it had just come.
const early = new Map(); // prompt id -> [executed detail]
api.addEventListener("executed", ({ detail }) => onPreviewExecuted(detail));
installPauseQueue(app, api);
addPauseQueueParticipant({
	accepted(args, result, run) {
		lastRun.accepted(args, result, run); // (before a result that came first)
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onPreviewExecuted(detail);
	},
});

// "Last Run" while a newer Run has not reached the node yet (createLastRun)
const lastRun = createLastRun(app, NODE_CLASS, (workflow, key) => {
	const node = nodeOnScreen(workflow, key);
	if (node) draw(node);
});

function onPreviewExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const file = detail?.output?.[UI_KEY]?.[0];
	if (!id || !file) return;
	if (id.startsWith(CONTINUE_PREFIX)) {
		const entry = continuations.get(id);
		if (!entry) return;
		waitingIn(entry.workflow).delete(entry.key);
		const node = nodeOnScreen(entry.workflow, entry.key);
		if (node) renderContinue(node);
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
		waits.delete(id);
		const node = nodeOnScreen(run.workflow, id);
		if (node) renderContinue(node);
		return;
	}
	const key = String(gate.id);
	waits.set(key, { promptId: detail.prompt_id, file });
	const node = nodeOnScreen(run.workflow, key);
	if (node) renderContinue(node);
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
		for (const [replayId, entry] of continuations) if (entry.promptId === pid) finishContinue(replayId); // a failed Continue keeps its wait
	});
}

// Pause is root-only (Save Video's rule): a Preview Audio in Pause inside a subgraph is refused before anything is queued.
function subgraphPausedPreview(graph, inside = false) {
	for (const node of graph?.nodes ?? []) {
		if (node.mode === 2 || node.mode === 4) continue; // muted / bypassed: not sent
		if (node.subgraph && subgraphPausedPreview(node.subgraph, true)) return true;
		if (inside && node.type === NODE_CLASS && currentGate(node) === "pause") return true;
	}
	return false;
}

addQueueRefusal({
	title: "Preview Audio - NexusTools",
	graph: (root) => (subgraphPausedPreview(root) ? SUBGRAPH_REFUSED : null),
	prompt: (output) => (Object.entries(output).some(([id, n]) => id.includes(":") && n.class_type === NODE_CLASS && n.inputs?.gate === "pause") ? SUBGRAPH_REFUSED : null),
});

// --- the last preview, across a page reload ------------------------------------------------------------------------------------------------
// ComfyUI gives no node its outputs back after a page reload. The last preview each player showed is kept in this browser (localStorage,
// per workflow path and node, the newest 32) and shown again when its workflow loads, if its temp file is still on the server (ComfyUI clears
// the temp folder when it starts). A per-viewer convenience: never in the workflow, and a blocked storage only loses it.
const LAST_PREVIEWS = "NexusTools.PreviewAudio.lastPreviews";
const lastKey = (node) => (activeWorkflow()?.path ? `${activeWorkflow().path}|${nodeLocatorOf(node)}` : null);

function rememberPreview(node, file) {
	try {
		const key = lastKey(node);
		if (!key) return;
		const all = JSON.parse(localStorage.getItem(LAST_PREVIEWS) || "{}");
		delete all[key];
		all[key] = file;
		for (const old of Object.keys(all).slice(0, -32)) delete all[old];
		localStorage.setItem(LAST_PREVIEWS, JSON.stringify(all));
	} catch (e) {
		// storage blocked or full: the player just starts empty after a reload
	}
}

async function recallPreview(node) {
	let file = null;
	try {
		file = JSON.parse(localStorage.getItem(LAST_PREVIEWS) || "{}")[lastKey(node)] ?? null;
	} catch (e) {
		return;
	}
	if (!file || knownSourceOf(node)) return; // a source known now is the authority
	const clears = resultsCleared();
	const res = await api.fetchApi(`/view?filename=${encodeURIComponent(file.filename)}&type=temp&subfolder=`, { method: "HEAD" }).catch(() => null);
	if (res?.ok && !node._ntpa.file && !knownSourceOf(node) && clears === resultsCleared()) showFile(node, file);
}

// Clear Results: the run's preview goes (its wait, "Last Run", the remembered one); a source known before a run is shown again, regions kept.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	const st = node._ntpa;
	if (!st) return;
	if (node.graph?.isRootGraph !== false) {
		waiting.get(workflow)?.delete(keyOf(node));
		lastRun.forget(workflow, keyOf(node));
	}
	forgetRemembered(LAST_PREVIEWS, lastKey(node));
	showFile(node, null);
	st.sourceKey = undefined; // followSource's first look: a known source is shown, nothing is reset
	followSource(node);
	renderContinue(node);
});

// --- a source known before the run -------------------------------------------------------------------------------------------------------
// Followed on every canvas frame (as Load Audio follows its own link), by the source's identity -- its known file, else the link and the node
// it comes from: a new known file is shown; another source known only at run time empties the player (what it showed came from the old
// source). A run's result replaces it as usual, and a waiting preview is never replaced: it is what Continue passes on.

function knownSourceOf(node) {
	const link = node.inputs?.find((i) => i.name === "audio")?.link;
	return link == null ? null : knownSourceFile(node.graph, link);
}

async function followSource(node) {
	const st = node._ntpa;
	if (pendingOf(node)) return; // the capture stays the authority; the source is looked at again once its wait is over
	const link = node.inputs?.find((i) => i.name === "audio")?.link;
	const name = knownSourceOf(node);
	const key = name ? `file:${name}` : `link:${link}:${node.graph?.links?.get?.(link)?.origin_id ?? node.graph?.links?.[link]?.origin_id}`;
	if (key === st.sourceKey) return;
	const first = st.sourceKey === undefined; // the node just shown (created, loaded): what it shows already is kept
	st.sourceKey = key;
	if (!first) newSource(node, st, () => resetRegions(node)); // another source: Keep Regions decides
	const i = name ? name.lastIndexOf("/") : -1;
	if (name) showFile(node, { filename: name.slice(i + 1), subfolder: i === -1 ? "" : name.slice(0, i), type: "input" });
	else if (!first) showFile(node, null);
}

// --- player ------------------------------------------------------------------------------------------------------------------------------

const duration = (st) => st.wave?.duration || st.file?.duration || 0;
const timelineMode = (node) => (TIMELINE_MODES.includes(widgetOf(node, "timeline_mode")?.value) ? widgetOf(node, "timeline_mode").value : "full");
// node.properties.nexustoolsPreviewAudio = { waveform_color: "#RRGGBB" | null }: null (or a node saved without it) draws in the NexusTools
// Waveform Color (the global one); the open ⚙ panel's draft (st.previewColor) wins while it is shown
const SETTINGS_PROPERTY = "nexustoolsPreviewAudio";
const nodeColor = (node) => validateColor(node.properties?.[SETTINGS_PROPERTY]?.waveform_color, null);
const color = (node) => waveformColor(node._ntpa.previewColor !== undefined ? node._ntpa.previewColor : nodeColor(node));

// the saved regions against the audio shown, and an edit written back (nexustools_audio_timeline.js); one change for Undo
const regionsValue = (node) => widgetOf(node, "regions")?.value;
const savedRegions = (node) => savedRegionsOf(regionsValue(node), duration(node._ntpa));
const shownRegions = (node) => shownRegionsOf(regionsValue(node), duration(node._ntpa));

function editRegions(node, edited) {
	const st = node._ntpa;
	const d = duration(st);
	widgetOf(node, "regions").value = editedRegions(regionsValue(node), edited, d);
	tracker()?.checkState?.();
	const [a, b] = spanOf(shownRegions(node), d);
	if (timelineMode(node) !== "full" && (st.playhead < a || st.playhead > b)) { // TRIM / MERGE play the regions' span, FULL the whole audio
		st.playhead = a;
		if (st.playing) st.audio.currentTime = a; // keep playing, inside the new regions
	}
	draw(node);
}

// Reset (the eraser): every region goes, the hidden ones too; the mode and the gate stay. One change for Undo.
function resetRegions(node) {
	node._ntpa.ctl.selected = null;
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

// What the next Run / Continue does with the regions, for the info line
function paintInfo(node) {
	const st = node._ntpa;
	const [text, warn] = regionsInfo(regionsValue(node), timelineMode(node), duration(st));
	st.info.textContent = text;
	st.info.title = [text, MODE_TITLES[timelineMode(node)]].filter(Boolean).join("\n");
	st.info.style.color = warn ? COLORS.warn : COLORS.dim;
}

function draw(node) {
	const st = node._ntpa;
	st.showTime(st.file ? formatTime(st.playhead) : "");
	// a run's audio: its channels and rate (a known source previewed has none), and its length once decoded
	const last = st.file && node.graph?.isRootGraph !== false ? lastRun.label(activeWorkflow(), keyOf(node)) : "";
	st.media.textContent = [last, audioLabel(st.file?.channels, st.file?.sample_rate), st.wave && formatTime(duration(st))].filter(Boolean).join(" · ");
	st.media.title = last && LAST_RUN_TITLE;
	paintInfo(node);
	st.wf.paint();
}

// The preview a result names ({ filename, subfolder, type, duration?, ... }), or null: the empty player. Its waveform is Load Audio's
// (filePeaks), decoded here: until it is, the duration line shows and the waveform waits.
function showFile(node, file) {
	const st = node._ntpa;
	st.wf.stop();
	st.file = file;
	st.wave = null;
	st.playhead = 0;
	if (file) {
		filePeaks(file.filename, viewURL(file))
			.then(({ peaks, duration }) => {
				if (st.file !== file) return;
				st.wave = { peaks, duration, gain: peaksGain(peaks) };
				// a run's audio: another one than the last run's -> Keep Regions decides (a known source previewed is followSource's)
				if (file.type === "temp") regionsForAudio(node, st, audioIdentity(peaks, duration), () => resetRegions(node));
				draw(node);
			})
			.catch(() => {
				if (st.file === file && file.type === "input") showFile(node, null); // a known source the browser cannot read: nothing to show
			});
	}
	st.play.disabled = !file;
	st.play.style.opacity = file ? "" : "0.4";
	st.canvas.title = file ? `${file.filename}${file.batch > 1 ? ` (clip 1 of ${file.batch})` : ""}\nDrag: a region. Click: play / pause. Drag the triangle: move the playhead` : "";
	if (file) st.audio.src = viewURL(file);
	else {
		st.audio.removeAttribute("src");
		st.audio.load();
	}
	draw(node);
}

// The timeline's block (createWaveform: the waveform, its regions, playback, Loop, FULL | TRIM | MERGE and Reset), with this node's Continue
function createBlock(node) {
	const st = node._ntpa;
	const wrapper = document.createElement("div");
	wrapper.style.cssText = blockStyle(3);
	const audio = document.createElement("audio");
	audio.preload = "auto";
	Object.assign(st, { wrapper, audio });
	st.wf = createWaveform(st, {
		media: () => audio,
		// the saved regions as this audio holds them; none inside it: nothing lit
		view: () => {
			const saved = savedRegions(node);
			return { peaks: st.wave?.peaks, gain: st.wave?.gain, regions: saved && (saved.shown.length || !saved.beyond.length) ? shownRegions(node) : null };
		},
		duration: () => duration(st),
		ready: () => !!(st.file && st.wave),
		playable: () => !!st.file,
		mode: () => timelineMode(node),
		color: () => color(node),
		keepRegions: node,
		caps: REGION_CAPS,
		regions: () => shownRegions(node),
		editable: () => !!savedRegions(node),
		commit: (regions) => editRegions(node, regions),
		regionFields: true,
		redraw: () => draw(node),
		loop: true,
		modes: (mode) => setTimelineMode(node, mode),
		reset: () => resetRegions(node),
		resetTitle: "Reset: clear all regions (the audio goes on whole). The mode stays",
		resetDisabled: () => regionsValue(node) === "[]",
		onPlayError: (e) => toast("error", `Cannot play ${st.file?.filename} in the browser: ${e.message}`),
	});
	Object.assign(st, { play: st.wf.play, loopBtn: st.wf.loopBtn, modeButtons: st.wf.modeButtons, resetBtn: st.wf.resetBtn }); // where its rows (and tests) reach them
	// the actions on one row, Continue at its end; Start / End and the regions' line; centred, the audio's channels, rate and length, the playhead
	const row = document.createElement("div");
	row.style.cssText = rowStyle();
	const time = document.createElement("span");
	time.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	const media = document.createElement("span");
	media.style.cssText = `flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`;
	const continueColor = DEFAULT_SPEAKER_SETTINGS.appearance.button_colors.continue;
	const continueBtn = iconButton(CONTINUE_ICON_SVG, "Continue: pass this audio on and run what follows");
	continueBtn.style.cssText += `display:none;margin-left:auto;border-color:${continueColor};background:${buttonGradientCss(continueColor)};color:#ffffff;`;
	row.append(st.play, st.loopBtn, st.wf.keepBtn, st.wf.modes, st.resetBtn, continueBtn);
	const row2 = document.createElement("div");
	row2.style.cssText = rowStyle(8) + "justify-content:center;";
	const info = document.createElement("span");
	info.style.cssText = `flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`;
	row2.append(media, time);
	st.wf.regionRow.append(info);
	wrapper.append(st.canvas, row, st.wf.regionRow, row2);
	continueBtn.addEventListener("click", () => continuePreview(node));
	Object.assign(st, { time, media, continueBtn, info, showTime: playheadField(time, "▶", st.wf.seek) });
}


// --- the ⚙ panel: Behavior (Pause | Pass), Waveform color and Notifications -------------------------------------------------------------
// The NexusTools panel shell; its controls edit a DRAFT, the waveform color previewed on the node. Reset: the saved defaults; Factory reset:
// Pass; both give the node the global Waveform Color again. Save: this node, one change; Save as default: also the Behavior every NEW
// Preview Audio starts with. The color and the notifications are the node's own properties, never part of the defaults.
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Preview Audio Settings", width: 330, marker: "nexustoolsPreviewAudioSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;
	const SELECT_CSS = `box-sizing:border-box;height:24px;margin:0;padding:0 4px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;cursor:pointer;`;
	// the Speaker panel's row: label left, control right (a control may shrink to this narrower panel)
	const field = (parent, label, control) => {
		const row = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin:0 0 4px;");
		row.appendChild(el("span", "color:#b9bec6;white-space:nowrap;", label));
		const right = el("span", "display:flex;align-items:center;gap:5px;min-width:0;");
		control.style.maxWidth = "100%";
		right.appendChild(control);
		row.appendChild(right);
		parent.appendChild(row);
	};
	const choice = (values, labels, value, onChange) => {
		const s = el("select", SELECT_CSS);
		for (const v of values) s.add(new Option(labels[v], String(v)));
		s.value = String(value);
		s.addEventListener("change", () => onChange(s.value));
		return s;
	};

	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";
	const draft = { gate: currentGate(node), waveform_color: nodeColor(node) };
	const notifications = readNodeNotifications(node.properties);
	const workflow = section("Workflow");
	const behavior = choice(["pause", "pass"], { pause: "Pause", pass: "Pass" }, draft.gate, (v) => (draft.gate = v));
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", hintCss, "Pause: the workflow waits here until Continue. Pass: the audio goes straight on."));
	const color = colorChoice("This node's waveform color", () => validateColor(waveformColor(null), "#6FB3FF"), (c) => showColor(c));
	section("Waveform").append(color.row, el("div", hintCss, WAVEFORM_HINT));
	function showColor(c) { // the draft on the panel and on the node, never saved before Save
		draft.waveform_color = c;
		color.show(c);
		node._ntpa.previewColor = c;
		draw(node);
	}
	showColor(draft.waveform_color);
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field, select: choice, ...NOTIFICATION_PANEL_OPTIONS });

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make its Behavior the one every new Preview Audio node starts with.";
	const reset = (gate) => {
		behavior.value = draft.gate = gate;
		showColor(null);
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
	};
	resetBtn.addEventListener("click", () => reset(defaultGate()));
	factoryBtn.addEventListener("click", () => reset("pass"));
	// a notification sound chosen in this panel is stored only now; when it cannot be, nothing is saved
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
		node.properties[SETTINGS_PROPERTY] = { waveform_color: draft.waveform_color };
		chooseGate(node, draft.gate);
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
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { gate: draft.gate });
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});
	shell.show(nodeClientRect(node), () => {
		node._ntpa.previewColor = undefined; // its saved color again (Cancel: the one it had)
		draw(node);
	});
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ----------------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.PreviewAudio",
	setup() {
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntpa) followSource(node);
			return r;
		};
		onWaveformColor(() => { // the global Waveform Color, followed at once
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntpa) draw(node);
		});
	},
	// a loaded workflow (a page reload too): its players show their last preview again, once the loading tab is the one on screen
	afterConfigureGraph() {
		setTimeout(() => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntpa && !node._ntpa.file) recallPreview(node);
		}, 0);
		// a link on the gate (made before its slot was removed) is kept, still deciding as it did, and pointed out once
		const linked = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node.inputs?.some((i) => i.name === "gate" && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Preview Audio #${node.id}`).join(", ")}: its internal gate input is linked (an older workflow). The link replaces the Pause | Pass set on the node: remove it.`);
	},
	// A workflow tab switch rebuilds its nodes, then hands them the tab's last outputs: each player shows its result again (a waiting preview
	// first, with its Continue).
	onNodeOutputsUpdated(outputs) {
		for (const node of app.graph?._nodes ?? []) {
			if (node.type !== NODE_CLASS || !node._ntpa) continue;
			// a known source is shown by followSource on the next frame: the tab's last outputs only stand in for an unknown one
			const file = pendingOf(node)?.file ?? (knownSourceOf(node) ? null : outputs?.[nodeLocatorOf(node)]?.[UI_KEY]?.[0]);
			if (file && !sameFile(node._ntpa.file, file)) showFile(node, file);
			renderContinue(node);
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntpa = { file: null };
			createBlock(this);
			// gate: shown as the Pause | Pass row; regions / timeline_mode: the waveform and its FULL | TRIM | MERGE. They keep their values
			// (configure() puts a saved node's back), set by the node only: never a link
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				w.hidden = true;
				w.options.hidden = true;
			}
			widgetOf(this, "workflow_id").serializeValue = () => workflowIdOf(this); // its results generation's workflow (nexustools_pause.js)
			widgetOf(this, "gate").value = defaultGate();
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
			const widget = this.addDOMWidget("nexustools_preview_audio", "div", this._ntpa.wrapper, { serialize: false });
			widget.serialize = false;
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), BLOCK_H];
			showFile(this, null);
			renderContinue(this);
			if (this.size) this.size = this.computeSize();
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back
			if (this._ntpa) {
				redrawGate(this);
				draw(this); // its saved regions and mode
			}
			return r;
		};

		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		// an older workflow's link on the gate removed: its slot goes too, once LiteGraph has finished the disconnection
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			if (this.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link == null)) dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			return r;
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const file = message?.[UI_KEY]?.[0];
			// ComfyUI hands a Run's result to the node with that id on screen, even when the Run is another tab's: not this player's audio then
			const run = pausedRun(executingPrompt);
			if (this._ntpa && file && !(run && run.workflow !== activeWorkflow())) {
				if (!sameFile(this._ntpa.file, file)) showFile(this, file);
				rememberPreview(this, file);
			}
			return r;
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
		nodeType.prototype.onDrawForeground = function () {
			if (this._ntpa && zoomChanged(this._ntpa)) draw(this);
			return onDrawForeground?.apply(this, arguments);
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			if (this._ntpa) {
				this._ntpa.wf.dispose();
				this._ntpa.audio.removeAttribute("src");
				this._ntpa.audio.load(); // aborts a download still running: a retired element must not hold a connection
			}
			if (nodeDeleted() && this.graph?.isRootGraph !== false) { // deleted, not a tab switch, a load or an Undo
				waiting.get(activeWorkflow())?.delete(keyOf(this));
				forgetRemembered(LAST_PREVIEWS, lastKey(this));
				lastRun.forget(activeWorkflow(), keyOf(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});

