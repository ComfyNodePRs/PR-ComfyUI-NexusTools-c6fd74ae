import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import {
	COLORS, FONT, FULLSCREEN_ICON_SVG, PAD, REGION_CAPS, ROW_H, VIDEO_PREVIEW_H, audioLabel, button, createWaveform, iconButton, paintWaveform, playheadField,
	rowStyle, waveCanvas, zoomChanged,
} from "./nexustools_audio_timeline.js";
import { CompareMedia, editedRegions, placedPeaks, shownRegions } from "./nexustools_compare_media.js";
import { CP_FONT, CP_FONT_ACTIVE, CP_RADIUS, GATE_BORDER, _cpDrawRow, _cpRoundRectPath, buttonGradient, gateSegment, mixColor, paintedPoint } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { createMiniTransport } from "./nexustools_mini_transport.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { upstreamSignature } from "./nexustools_mixer_state.js";
import { addPauseQueueParticipant, addResultsClearer, computePauseTargets, forgetRemembered, forgetResults, gatesHolding, installPauseQueue, nodeDeleted, ownerOf, pausedRun, resultsCleared, upstreamOf, whenWorkflowClosed, workflowIdOf } from "./nexustools_pause.js";
import { isOutputNodeClass, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { chainOf, continueOf, noteContinue, runChain, uncheckedText } from "./nexustools_resume_context.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, RESET_CLASS, RESET_CSS, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { buildResumed } from "./nexustools_speaker_output.js";
import { validateColor } from "./nexustools_speaker_settings.js";
import { attachWaveform, clickPlayStart } from "./nexustools_waveform_core.js";
import { dropInternalSlots, dropInternalSlotsLater, formatTime, replacesInternalLink, shortNodeList, toastAs } from "./nexustools_ui_utils.js";

// Video Compare - NexusTools: two videos in one synchronized player (nodes/video_compare.py makes their browser previews: a VIDEO, or frames
// with an audio), compared by picture (seven display modes, CSS on the two <video> elements), by sound (one heard at a time: a mute swap)
// and on two waveforms with one timeline, playhead and regions; then ONE of them is sent on whole (the backend returns the VIDEO it compared,
// never the preview).
//
// Timeline: T is A's clock; B plays at T - offset (CompareMedia, nexustools_compare_media.js): the whole combined timeline, black and
// silent where a side does not exist. Offset B is set by dragging waveform B (Offset B on) or the Move buttons. The regions are kept on T in
// node.properties: an offset change never moves, cuts or deletes them. Playback, Loop, FULL | TRIM | MERGE, the triangle and the regions
// are the shared waveform's (createWaveform drives track A with CompareMedia as its media; track B is a second waveform core on the same
// state). Mini (nexustools_mini_transport.js) is the same state in one row; the picture takes the room the waveforms leave.
//
// Pause | Pass: the row above it holds Send A / Send B (enabled while this node holds a paused run's sources) over Pause, and the Pass A | B
// selector over Pass. Pass sends pass_choice at once. Pause is a NexusTools gate (nexustools_pause.js): the run ends here, the queue is free,
// and Send A / Send B continue it from this node like the other gates' Continue (see "Pause -> Send A / Send B"). The general Reset (upper
// right) restores the node's defaults; it never sends nor queues.

const NODE_CLASS = "NexusTools_VideoCompare";
const UI_KEY = "nexustools_video_compare";
const PROPERTY = "nexustoolsVideoCompare";
const MIN_W = 560;
const TRACK_H = 44;
const TOOL_H = 26; // the comparison toolbar's two rows: taller buttons
// toolbar x2, the stage, the tracks, transport, Offset B + info beside the big A | B (Mini: its row instead of the tracks and the transport)
const BLOCK_H = VIDEO_PREVIEW_H + TRACK_H * 2 + 4 + TOOL_H * 3 + ROW_H * 2 + 4 + PAD * 9;
const OFFSET_TITLE = "Offset B: drag waveform B to move B in time (+ later, − earlier; A is the reference). Off: the waveform edits regions again. Preview only: never Send";
const OFFSET_LOCKED = "Remove all regions before changing the video offset.";
const offsetLocked = (node) => props(node).regions.length > 0;
// the side heard, after its label (the speaker of nexustools_audio_timeline.js's sound button)
const SPEAKER_ICON_SVG = '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="margin-left:4px;vertical-align:-1px"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const markHeard = (el, text, on) => {
	el.textContent = text;
	if (on) el.insertAdjacentHTML("beforeend", SPEAKER_ICON_SVG);
};
const LEVEL_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M9 6v12M14 3v18M19 9v6"/></svg>';
const CLICK_PX = 5; // a press that moves less is a click (Play / pause), more a drag
const SPEEDS = [0.25, 0.5, 1, 1.5, 2];
const MODES = [
	["wipe_h", "Wipe ↔", "Wipe left / right: A left, B right of the divider (drag it)"],
	["wipe_v", "Wipe ↕", "Wipe top / bottom: A above, B below the divider (drag it)"],
	["side", "Side", "Side by side: A left, B right"],
	["stack", "Stack", "Stacked: A above, B below"],
	["overlay", "Overlay", "B over A, half transparent: drag across the picture for B's opacity"],
	["diff", "Diff", "Difference: |A - B|, black where they are the same"],
	["toggle", "A/B", "A/B toggle: one picture at a time, switched by the A | B toggle (lower right)"],
];
const FACTORY = { gate: "pass", labels: true, color_a: "#4FC3F7", color_b: "#FFB74D" };
const DEFAULT_STATE = { mode: "wipe_h", view: "full", compare: "both", hear: "auto", show: "a", match: false, offset: 0, timeline: "full", wipe: 0.5,
	opacity: 0.5, vol_a: 1, vol_b: 1, speed: 1, regions: [], ...FACTORY };
const INTERNAL_WIDGETS = ["gate", "pass_choice", "workflow_id"];

const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const toast = (severity, detail) => toastAs(app, "Video Compare - NexusTools", severity, detail);
const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);
const nodeDefaults = () => activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS] ?? {};
const defaultGate = () => (nodeDefaults().gate === "pause" ? "pause" : "pass");
const nodeLocatorOf = (node) => (node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id));
const currentGate = (node) => (widgetOf(node, "gate")?.value === "pause" ? "pause" : "pass");
const passChoice = (node) => (widgetOf(node, "pass_choice")?.value === "b" ? "b" : "a");
const other = (k) => (k === "a" ? "b" : "a");
const confirmed = (title, message) => (typeof app.extensionManager?.dialog?.confirm === "function" ? app.extensionManager.dialog.confirm({ title, message, type: "default" }) : Promise.resolve(window.confirm(message)));

// node.properties.nexustoolsVideoCompare: the node's display and timeline state (saved with the workflow) and its ⚙ settings
const props = (node) => (node.properties[PROPERTY] = { ...DEFAULT_STATE, ...node.properties?.[PROPERTY] });
function setProp(node, values, undoable = true) {
	Object.assign(props(node), values);
	if (undoable) tracker()?.checkState?.();
	apply(node);
}

// --- Pause | Pass (Preview Audio's row) ----------------------------------------------------------------------------------------------------
const GATE_WIDGET = "nexustools_video_compare_gate";
const GATE_MARGIN = 15;
const GATE_ROW_H = 22;
const GATE_PAD_TOP = 1;
const gateRect = (width, y) => ({ x: GATE_MARGIN, y: y + GATE_PAD_TOP, w: Math.max(0, width - GATE_MARGIN * 2), h: GATE_ROW_H });

function drawGate(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, GATE_WIDGET)._ntvcPainted = { width, y };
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
	const painted = widgetOf(node, GATE_WIDGET)._ntvcPainted;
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
	node.setDirtyCanvas(true, false);
	widgetOf(node, GATE_WIDGET)?.triggerDraw?.();
	tracker()?.checkState?.();
	paintSend(node);
}
function choosePass(node, choice) {
	const w = widgetOf(node, "pass_choice");
	if (w.value === choice) return;
	w.value = choice;
	tracker()?.checkState?.();
	paintSend(node);
}

// --- the row above it: Send A / Send B over Pause (action buttons, enabled while this node holds a session), the Pass selector over Pass ---
const SEND_WIDGET = "nexustools_video_compare_send";
// eighths of the row: Send A, Send B at the left edge (over Pause), the Pass A | B selector at the right edge (over Pass), the middle empty
function sendRects(width, y) {
	const row = gateRect(width, y);
	const e = row.w / 8;
	return { a: { ...row, w: e - 2 }, b: { ...row, x: row.x + e + 2, w: e - 2 }, pass: { ...row, x: row.x + row.w - e * 2, w: e * 2 } };
}
function sendButton(ctx, rect, text, color, enabled, lowQ) {
	ctx.globalAlpha = enabled ? 1 : 0.4;
	_cpRoundRectPath(ctx, rect, CP_RADIUS);
	ctx.fillStyle = "#2b2f35";
	ctx.fill();
	ctx.lineWidth = 1.5;
	ctx.strokeStyle = enabled ? color : GATE_BORDER;
	ctx.stroke();
	if (!lowQ) {
		ctx.font = CP_FONT_ACTIVE;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = enabled ? color : "#9aa0a8";
		ctx.fillText(text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
	}
	ctx.globalAlpha = 1;
}
function drawSend(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, SEND_WIDGET)._ntvcPainted = { width, y };
	const p = props(node);
	const r = sendRects(width, y);
	const enabled = !!sessionOf(node) && !sendingOf(node);
	ctx.save();
	for (const k of ["a", "b"]) sendButton(ctx, r[k], `Send ${k.toUpperCase()}`, p[`color_${k}`], enabled, lowQ);
	const choice = passChoice(node);
	const seg = (k, rect) => ({ rect, fill: choice === k ? buttonGradient(ctx, rect, p[`color_${k}`]) : mixColor(p[`color_${k}`], "#26282b", 0.86),
		text: choice === k ? "#111111" : "#9aa0a8", label: `Send ${k.toUpperCase()}`, font: choice === k ? CP_FONT_ACTIVE : CP_FONT });
	const half = r.pass.w / 2;
	ctx.globalAlpha = currentGate(node) === "pass" ? 1 : 0.4;
	_cpDrawRow(ctx, r.pass, [seg("a", { ...r.pass, w: half }), seg("b", { ...r.pass, x: r.pass.x + half, w: r.pass.w - half })], GATE_BORDER, lowQ);
	ctx.restore();
}
function sendPointerDown(node, pointer, canvas) {
	if (pointer?.eDown?.button || node.flags?.collapsed) return false;
	const painted = widgetOf(node, SEND_WIDGET)._ntvcPainted;
	const gm = canvas?.graph_mouse;
	if (!painted || !gm) return true;
	const r = sendRects(painted.width, painted.y);
	const [x, y] = paintedPoint(node, painted.width, gm);
	const hit = (q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h;
	for (const k of ["a", "b"]) if (hit(r[k])) send(node, k); // nothing without a session
	if (hit(r.pass) && currentGate(node) === "pass") choosePass(node, x < r.pass.x + r.pass.w / 2 ? "a" : "b");
	return true;
}

// --- Pause -> Send A / Send B (Preview Audio's Continue) -----------------------------------------------------------------------------------
// A Pause run ends at this node: nodes/video_compare.py keeps the two sources it compared under a token (its session) and blocks what follows.
// Send A / Send B queue what follows from here, an internal Send node in this node's place (buildResumed, the gates' shared Continue): it
// hands on the chosen source whole, as the run had it. Repeatable while the server keeps the session; refused when what feeds this node
// changed since the run. Per workflow TAB (the ComfyWorkflow a Run was queued from) and main-graph node id, runtime only -- but the token
// goes with the last preview across a reload, offered again once the server confirms it.
const SEND_CLASS = "NexusTools_InternalVideoCompareSend";
const SEND_PREFIX = "nexustools_video_compare_send_";
const SESSIONS_URL = "/nexustools/video_compare/sessions/status";
const SEND_REFUSED = {
	prompt_mismatch: "Video Compare is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after Video Compare. Run the workflow again.",
	outside_data_dependency: "A node after Video Compare needs outside data that Send does not bring. Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
};
const UPSTREAM_CHANGED = "Something upstream of Video Compare changed since its run: run the workflow again (Send hands on the run's videos).";
const sessions = new WeakMap(); // workflow -> Map(node id -> { promptId, token, owner, pair, snap, sent })
const sends = new Map(); // replay node id -> { workflow, key, promptId, choice }: Sends queued and not over yet
const runSnaps = new Map(); // "<prompt id>|<node id>" -> upstreamSignature() the node was queued with
const endedPrompts = new Map(); // prompt id -> { ok, failed (the node that failed) }: a Send can end before its HTTP answer arrives
let sendSeq = 0; // each Send's replay id is new: nothing after it comes from the cache, two tabs may hold the same node id
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);
// the inputs ComfyUI moves after queueing (control_after_generate): what ran was the value before (the Mixer's rule)
const movedInputs = (graph) => (id) =>
	new Set((graph?.getNodeById?.(id)?.widgets ?? []).filter((w) => w.linkedWidgets?.some((l) => l.name === "control_after_generate")).map((w) => w.name));
function sessionsIn(workflow) {
	let map = sessions.get(workflow);
	if (!map) {
		sessions.set(workflow, (map = new Map()));
		// its workflow closed (never a tab switch): the server lets go of the comparisons its nodes kept in RAM for a Send
		whenWorkflowClosed(app, workflow, "videoCompare", () => forgetResults(app, api, workflow, [...map.values()].map((s) => s.owner)));
	}
	return map;
}
// a workflow being loaded is built while the previous tab is still the active one: that tab's sessions are not its nodes'
const loadingGraph = () => !!activeWorkflow()?.changeTracker?.constructor?.isLoadingGraph;
const sessionOf = (node) => (node.graph?.isRootGraph === false || loadingGraph() ? null : (sessions.get(activeWorkflow())?.get(String(node.id)) ?? null));
const sendingOf = (node) => [...sends.values()].find((s) => s.workflow === activeWorkflow() && s.key === String(node.id)) ?? null;
function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?.type === NODE_CLASS && node._ntvc ? node : null; // (the Voice Changer keeps its state under _ntvc too)
}
// the tokens the server still keeps; throws when it cannot tell (a timeout, a network failure)
async function aliveTokens(tokens) {
	const res = await api.fetchApi(SESSIONS_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tokens }), cache: "no-store" });
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return (await res.json()).alive ?? [];
}

// the node an execution id ("12", or "12:5" inside subgraph instance 12) stands for, in the graph tree on screen
function nodeAt(execId) {
	let graph = app.rootGraph ?? app.graph;
	let node = null;
	for (const id of String(execId).split(":")) {
		node = graph?.getNodeById?.(Number(id)) ?? graph?.getNodeById?.(id);
		if (!node) return null;
		graph = node.subgraph;
	}
	return node;
}

async function send(node, choice) {
	const session = sessionOf(node);
	if (!session || sendingOf(node)) return; // a second click while one is on its way: nothing
	const id = String(node.id);
	const graph = node.graph;
	const replayId = `${SEND_PREFIX}${id}_${++sendSeq}`;
	const entry = { workflow: activeWorkflow(), key: id, promptId: null, choice };
	sends.set(replayId, entry);
	paintSend(node);
	try {
		const { output, workflow } = await app.graphToPrompt();
		const now = upstreamSignature(output, id, movedInputs(graph));
		const was = session.snap;
		if (was && [...new Set([...Object.keys(now), ...Object.keys(was)])].some((name) => now[name] !== was[name])) {
			toast("warn", UPSTREAM_CHANGED);
			return finishSend(replayId);
		}
		const chain = chainOf(session.promptId, entry.workflow); // the resume chain of the run it holds (nexustools_resume_context.js), or null
		const built = await buildResumed({
			chain,
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			replayNode: { id: replayId, class_type: SEND_CLASS, inputs: { token: session.token, choice, owner: session.owner } },
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Video Compare Send refused: outside data after it:", built.violations);
			toast("warn", uncheckedText(built, graph) ?? SEND_REFUSED[built.code] ?? SEND_REFUSED.targets_unavailable);
			return finishSend(replayId);
		}
		// in its chain this node stands for this Send while the server keeps the session (a Continue after it sends it again)
		noteContinue(built.prompt, {
			chain,
			gateId: id,
			entry: built.prompt[replayId],
			basePrompt: output,
			check: () => true,
			verify: async () => (await aliveTokens([session.token])).includes(session.token),
		});
		const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
		entry.promptId = answer?.prompt_id ?? null;
		if (!entry.promptId) finishSend(replayId);
		else if (endedPrompts.has(entry.promptId)) sendEnded(replayId, entry, endedPrompts.get(entry.promptId));
	} catch (e) {
		toast("error", queueFailure(e, `Send ${choice.toUpperCase()}`));
		finishSend(replayId);
	}
}
// the Send node itself failed: its session is gone or a source file changed, only a new run helps (the error says which)
function sendEnded(replayId, entry, ended) {
	if (ended.failed === replayId) sessionsIn(entry.workflow).delete(entry.key);
	finishSend(replayId, ended.ok);
}
function finishSend(replayId, sent = false) {
	const entry = sends.get(replayId);
	sends.delete(replayId);
	if (!entry) return;
	const session = sessionsIn(entry.workflow).get(entry.key);
	if (session && sent) session.sent = entry.choice;
	const node = nodeOnScreen(entry.workflow, entry.key);
	if (node) paintSend(node);
}

// A Run never reaches a Video Compare in Pause while a NexusTools gate in Pause upstream holds it (nexustools_pause.js: an output node after
// a paused gate is not a target): that Run ends without it, it has no session yet. Each tab's last Run (or Continue) says which gates hold
// which node, so the node names them: on the graph's prompt the request stands for (a Continue's replay holds only what leads to its next
// gate), less the gates its chain has continued. tab (ComfyWorkflow) -> Map(execution id -> { promptId, gates: [execution ids] })
const held = new Map();
// A paused run's result: its session, and the user is told once; a Pass result ends an older session. A fast Run can report its result
// before its queue request has answered (the Run is not noted yet): it waits in `early` until the participant below accepts the request.
const early = new Map(); // prompt id -> [executed detail]
api.addEventListener("executed", ({ detail }) => onCompareExecuted(detail));
installPauseQueue(app, api);
addPauseQueueParticipant({
	// what feeds each root Video Compare of a request, as the graph has it: a Continue's replay prompt holds replay nodes, and the queue
	// wrapper's basePrompt is that replay prompt when its gate did not note the graph's -- then the graph itself is read (at once: an edit
	// after the click is the next run's)
	prepare(args, run) {
		const prompt = args[1]?.output ?? {};
		const graph = app.rootGraph ?? app.graph;
		const ids = Object.keys(prompt).filter((id) => prompt[id]?.class_type === NODE_CLASS && !id.includes(":"));
		if (!ids.length) return args;
		const base = run.basePrompt ?? prompt;
		const replay = Object.values(base).some((n) => n?.class_type?.startsWith("NexusTools_Internal"));
		run.compares = (replay ? app.graphToPrompt().then((r) => r.output) : Promise.resolve(base)).then((p) => ids.map((id) => [id, upstreamSignature(p, id, movedInputs(graph))]));
		return args;
	},
	accepted(args, result, run) {
		const prompt = args[1]?.output ?? {};
		const targets = args[2]?.partialExecutionTargets;
		// (read before this node reports: the graph's prompt is ready in milliseconds, a run takes far longer; none -- no check)
		run.compares?.then((list) => {
			for (const [id, snap] of list) runSnaps.set(`${result?.prompt_id}|${id}`, snap);
			keepNewest(runSnaps, 64);
		});
		for (const id of Object.keys(prompt)) {
			if (prompt[id]?.class_type !== NODE_CLASS || id.includes(":")) continue;
			// a request that runs this node or what feeds it (even stopping at a gate before it) brings it other sources: its session is no
			// Send's any more
			const before = upstreamOf(prompt, id);
			if (!targets?.length || targets.some((t) => String(t) === id || before.has(String(t)) || upstreamOf(prompt, t).has(id))) sessionsIn(run.submittedFrom).delete(id);
		}
		const out = run.basePrompt ?? prompt;
		const chain = continueOf(args[1]?.output)?.chain ?? runChain(result?.prompt_id);
		const released = new Set(chain ? chain.released.keys() : []);
		const tab = held.get(run.submittedFrom) ?? new Map();
		for (const id of Object.keys(out)) {
			if (out[id]?.class_type !== NODE_CLASS || out[id].inputs?.gate !== "pause") continue;
			const gates = gatesHolding(out, args[1].workflow, released, id);
			if (gates.length) tab.set(id, { promptId: result?.prompt_id, gates });
			else tab.delete(id);
		}
		held.set(run.submittedFrom, tab);
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onCompareExecuted(detail);
		refreshSends();
	},
});
const heldOf = (node) => [...(held.get(activeWorkflow())?.entries() ?? [])].find(([id]) => nodeAt(id) === node)?.[1] ?? null;
const compareNodes = () => (app.graph?._nodes ?? []).filter((n) => n.type === NODE_CLASS && n._ntvc);
function refreshSends() {
	for (const node of compareNodes()) paintSend(node);
}

function onCompareExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const result = detail?.output?.[UI_KEY]?.[0];
	if (!id || !result || id.includes(":")) return;
	const run = pausedRun(detail.prompt_id);
	if (!run) {
		if (!early.has(detail.prompt_id)) early.set(detail.prompt_id, []);
		early.get(detail.prompt_id).push(detail);
		keepNewest(early, 16);
		return;
	}
	const gate = run.gates.get(id);
	const all = sessionsIn(run.workflow);
	if (gate && result.token) all.set(id, { promptId: detail.prompt_id, token: result.token, owner: result.owner, pair: result, snap: runSnaps.get(`${detail.prompt_id}|${id}`) ?? null, sent: null });
	else all.delete(id);
	held.get(run.workflow)?.delete(id); // it ran: no longer held
	const node = nodeOnScreen(run.workflow, id);
	if (node) {
		showPair(node, result);
		rememberPreview(node, result);
		paintSend(node);
	}
	if (gate && result.token) notifyUserAttention(node ?? gate, `${detail.prompt_id}:${id}`, run.workflow);
}

for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, ({ detail }) => {
		const pid = detail?.prompt_id;
		if (!pid) return;
		const ended = { ok: type === "execution_success", failed: type === "execution_error" ? String(detail.node_id ?? "") : null };
		endedPrompts.set(pid, ended);
		keepNewest(endedPrompts, 64);
		// a Run stopped before its gates paused holds nothing
		if (type !== "execution_success") for (const tab of held.values()) for (const [id, h] of tab) if (h.promptId === pid) tab.delete(id);
		for (const [replayId, entry] of sends) if (entry.promptId === pid) sendEnded(replayId, entry, ended);
		refreshSends();
	});
}

// --- the last previews, across a page reload (Preview Audio's rule: this browser only, the newest 32) ----------------------------------------
// A paused one keeps its session's token and the upstream it ran with: Send is offered again once the server says the token is kept.
const LAST_PREVIEWS = "NexusTools.VideoCompare.lastPreviews";
const lastKey = (node) => (activeWorkflow()?.path ? `${activeWorkflow().path}|${nodeLocatorOf(node)}` : null);
function rememberPreview(node, pair) {
	try {
		const key = lastKey(node);
		if (!key) return;
		const all = JSON.parse(localStorage.getItem(LAST_PREVIEWS) || "{}");
		delete all[key];
		const session = sessionOf(node);
		all[key] = session && samePair(session.pair, pair) ? { a: pair.a, b: pair.b, token: session.token, owner: session.owner, snap: session.snap } : { a: pair.a, b: pair.b };
		for (const old of Object.keys(all).slice(0, -32)) delete all[old];
		localStorage.setItem(LAST_PREVIEWS, JSON.stringify(all));
	} catch (e) {
		// storage blocked or full: the player just starts empty after a reload
	}
}
async function recallPreview(node) {
	let pair = null;
	try {
		pair = JSON.parse(localStorage.getItem(LAST_PREVIEWS) || "{}")[lastKey(node)] ?? null;
	} catch (e) {
		return;
	}
	if (!pair?.a || !pair?.b) return;
	const clears = resultsCleared();
	const alive = async (f) => (await api.fetchApi(`/view?filename=${encodeURIComponent(f.filename)}&type=temp&subfolder=`, { method: "HEAD" }).catch(() => null))?.ok;
	const workflow = activeWorkflow();
	if (!(await alive(pair.a)) || !(await alive(pair.b)) || node._ntvc.pair || clears !== resultsCleared()) return;
	showPair(node, pair);
	if (!pair.token || node.graph?.isRootGraph === false) return;
	const kept = await aliveTokens([pair.token]).catch(() => []);
	if (!kept.includes(pair.token) || sessionsIn(workflow).has(String(node.id)) || clears !== resultsCleared()) return;
	sessionsIn(workflow).set(String(node.id), { promptId: null, token: pair.token, owner: pair.owner, pair, snap: pair.snap ?? null, sent: null });
	paintSend(node);
}

// Clear Results: the pair goes (its session in RAM too: the server dropped it), the player is empty until the next Run; settings stay.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	const st = node._ntvc;
	if (!st?.compare) return;
	if (node.graph?.isRootGraph !== false) sessions.get(workflow)?.delete(String(node.id));
	forgetRemembered(LAST_PREVIEWS, lastKey(node));
	st.wf.stop();
	st.compare.pause();
	st.pair = st.peaksKey = null;
	st.compare.info = { a: null, b: null };
	for (const v of Object.values(st.video)) {
		v.removeAttribute("src");
		v.load();
	}
	apply(node);
	paintSend(node);
});

// --- the pair shown ----------------------------------------------------------------------------------------------------------------------
const samePair = (x, y) => x?.a?.filename === y?.a?.filename && x?.b?.filename === y?.b?.filename;
const hasAudio = (st, k) => !!st.pair?.[k]?.has_audio;

function showPair(node, pair) {
	const st = node._ntvc;
	if (samePair(st.pair, pair)) return;
	st.wf.stop();
	const T = st.compare.time;
	st.pair = pair;
	st.peaksKey = null;
	for (const k of ["a", "b"]) {
		const m = pair[k];
		st.compare.info[k] = { duration: m.duration, videoDuration: m.video_duration || m.duration, fps: m.fps };
		st.video[k].src = viewURL(m);
	}
	const max = Math.max(...["a", "b"].map((k) => Math.max(0, ...(pair[k].peaks ?? [0]))));
	st.gain = max > 1e-4 ? 1 / max : 1; // one scale for both tracks: their loudness compares
	apply(node);
	st.compare.seek(T);
	st.playhead = st.compare.currentTime;
	draw(node);
}

// --- the stage: two <video>, CSS per mode ----------------------------------------------------------------------------------------------------
function heard(node) {
	const p = props(node);
	const st = node._ntvc;
	let k = p.hear === "b" ? "b" : "a"; // Video / Audio Only: the side chosen (Auto: A)
	const wipe = p.mode === "wipe_h" || p.mode === "wipe_v";
	if (p.hear === "auto" && (p.compare === "both" || (p.compare === "audio" && wipe))) { // Audio: the wipe's divider is the sound's switch
		if (wipe) k = p.wipe < 0.5 ? "b" : "a";
		else if (p.mode === "overlay") k = p.opacity >= 0.5 ? "b" : "a";
		else if (p.mode === "toggle") k = p.show;
	}
	return hasAudio(st, k) || !hasAudio(st, other(k)) ? k : other(k);
}

function layoutStage(node) {
	const p = props(node);
	const st = node._ntvc;
	const { a, b } = st.video;
	const mode = p.compare === "audio" ? "single" : p.mode;
	const grid = mode === "side" || mode === "stack";
	// the picture's box: A's aspect ratio (x2 wide side by side, x2 tall stacked), as large as the stage holds; the divider and labels on it
	const m = st.pair?.a;
	const aspect = (m ? m.width / m.height : 16 / 9) * (mode === "side" ? 2 : mode === "stack" ? 0.5 : 1);
	const W = st.stage.clientWidth;
	const H = st.stage.clientHeight;
	const w = Math.min(W, H * aspect);
	const h = w / aspect;
	Object.assign(st.box.style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${(H - h) / 2}px`,
		display: grid ? "grid" : "block", gridTemplateColumns: mode === "side" ? "1fr 1fr" : "", gridTemplateRows: mode === "stack" ? "1fr 1fr" : "" });
	for (const [k, v] of Object.entries(st.video)) {
		Object.assign(v.style, grid ? { position: "relative", inset: "", width: "100%", height: "100%", minHeight: "0" } : { position: "absolute", inset: "0", width: "100%", height: "100%" });
		Object.assign(v.style, { clipPath: "", opacity: "1", mixBlendMode: "normal", display: "block" });
		v.style.zIndex = k === "b" ? "1" : "0";
	}
	const shown = mode === "single" ? p.show : mode === "toggle" ? p.show : null;
	if (shown) st.video[other(shown)].style.display = "none";
	if (mode === "wipe_h") b.style.clipPath = `inset(0 0 0 ${p.wipe * 100}%)`;
	if (mode === "wipe_v") b.style.clipPath = `inset(${p.wipe * 100}% 0 0 0)`;
	if (mode === "overlay") b.style.opacity = String(p.opacity);
	if (mode === "diff") b.style.mixBlendMode = "difference";
	// the divider of the wipes; in Compare Audio too, over the one picture shown: its drag switches the sound there
	const wipe = p.mode === "wipe_h" || p.mode === "wipe_v";
	Object.assign(st.divider.style, { display: wipe && st.pair ? "block" : "none", background: "#fff" });
	if (p.mode === "wipe_h") Object.assign(st.divider.style, { left: `calc(${p.wipe * 100}% - 1px)`, top: "0", width: "2px", height: "100%", cursor: "ew-resize" });
	if (p.mode === "wipe_v") Object.assign(st.divider.style, { top: `calc(${p.wipe * 100}% - 1px)`, left: "0", height: "2px", width: "100%", cursor: "ns-resize" });
	// the labels
	const at = {
		wipe_h: { a: "top:4px;left:4px;", b: "top:4px;right:4px;" }, wipe_v: { a: "top:4px;left:4px;", b: "bottom:4px;left:4px;" },
		side: { a: "top:4px;left:4px;", b: "top:4px;left:calc(50% + 4px);" }, stack: { a: "top:4px;left:4px;", b: "top:calc(50% + 4px);left:4px;" },
		overlay: { a: "top:4px;left:4px;", b: "top:4px;right:4px;" }, diff: { a: "top:4px;left:4px;", b: "top:4px;right:4px;" },
	}[mode] ?? { [shown]: "top:4px;left:4px;" };
	const sound = st.compare.audio;
	for (const k of ["a", "b"]) {
		const label = st.labels[k];
		const css = at[k];
		label.style.cssText = `position:absolute;z-index:3;padding:1px 6px;border-radius:3px;background:rgba(0,0,0,0.6);color:${p[`color_${k}`]};font:600 11px ${FONT};pointer-events:none;${css ?? ""}`;
		label.style.display = p.labels && css && st.pair ? "" : "none";
		const text = k === "b" && mode === "overlay" ? `B ${Math.round(p.opacity * 100)} %` : k === "b" && mode === "diff" ? "|A − B|" : k.toUpperCase();
		markHeard(label, text, sound === k && hasAudio(st, k));
	}
	st.empty.style.display = st.pair ? "none" : "flex";
}

// a click on the picture: Play / pause; a drag: the wipe's divider (wipes) or B's opacity (Overlay), never both, never the picture moved
function stagePointer(node, e) {
	const st = node._ntvc;
	const p = props(node);
	if (e.button !== 0 || !st.pair) return;
	e.stopPropagation();
	const rect = st.box.getBoundingClientRect();
	const frac = (ev) => [Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width)), Math.min(1, Math.max(0, (ev.clientY - rect.top) / rect.height))];
	const mode = p.compare === "audio" ? "single" : p.mode;
	const drag = p.mode === "wipe_h" || p.mode === "wipe_v" ? "wipe" : mode === "overlay" ? "opacity" : null;
	st.endPress?.(false); // a press whose release never arrived (outside the window): ended, never a click
	let moved = false;
	const move = (ev) => {
		if (ev.pointerId !== e.pointerId) return;
		if (!(ev.buttons & 1)) return end(false); // released where no pointerup reached us
		if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < CLICK_PX) return;
		moved = true;
		const [x, y] = frac(ev);
		const wipe = p.mode === "wipe_h" ? x : y;
		// Compare Audio: a drag gives the sound back to the divider (Hear Auto: the larger side heard, see heard()); the picture stays the one shown
		if (drag === "wipe") setProp(node, p.compare === "audio" ? { wipe, hear: "auto" } : { wipe }, false);
		else if (drag === "opacity") setProp(node, { opacity: Math.round(x * 100) / 100 }, false);
	};
	// capture phase: Nodes 2.0 stops the moves before they bubble up; a cancelled pointer ends the press, never as a click
	const end = (click) => {
		window.removeEventListener("pointermove", move, true);
		window.removeEventListener("pointerup", up, true);
		window.removeEventListener("pointercancel", cancel, true);
		st.endPress = null;
		if (click && !moved) st.wf.toggle();
		else if (moved && drag) tracker()?.checkState?.();
	};
	const up = (ev) => ev.pointerId === e.pointerId && end(true);
	const cancel = (ev) => ev.pointerId === e.pointerId && end(false);
	st.endPress = end;
	window.addEventListener("pointermove", move, true);
	window.addEventListener("pointerup", up, true);
	window.addEventListener("pointercancel", cancel, true);
}

// the big A | B (lower right): what it switches follows Compare -- Both: the sound, and the picture in A/B; Video: the picture in A/B only;
// Audio: the sound. The wipes, Side, Stack, Overlay and Diff keep their composition (only the sound switches). A manual sound stays until
// Auto is chosen again. Never Send, never the Pass choice.
const switchesPicture = (p) => p.compare !== "audio" && p.mode === "toggle";
const switchesSound = (p) => p.compare !== "video";
function chooseSide(node, k) {
	const p = props(node);
	const values = {};
	if (switchesPicture(p)) values.show = k;
	if (switchesSound(p)) values.hear = k;
	if (Object.keys(values).length) setProp(node, values);
}

// Offset B on: a drag on waveform B moves B in time (its picture and sound together, A the reference); the waveform core gets nothing
function dragOffset(node, e) {
	const st = node._ntvc;
	const width = st.canvasB.getBoundingClientRect().width;
	if (e.button !== 0 || !st.pair || !(width > 0) || offsetLocked(node)) return; // a hidden waveform (Mini) has no scale: the offset became NaN, playback dead
	const perPx = st.compare.duration / width; // the scale at the press, kept while the timeline grows
	const from = props(node).offset;
	const move = (ev) => setProp(node, { offset: Math.round((from + (ev.clientX - e.clientX) * perPx) * 1000) / 1000 }, false);
	const up = () => {
		window.removeEventListener("pointermove", move, true);
		window.removeEventListener("pointerup", up, true);
		tracker()?.checkState?.();
	};
	window.addEventListener("pointermove", move, true);
	window.addEventListener("pointerup", up, true);
}

// --- what CompareMedia, the stage and the controls follow --------------------------------------------------------------------------------
function apply(node) {
	const st = node._ntvc;
	if (!st) return;
	const p = props(node);
	const c = st.compare;
	if (c.offset !== p.offset) c.setOffset(p.offset); // T kept: absolute positions
	c.audio = heard(node);
	if (c.speed !== p.speed) c.setSpeed(p.speed);
	const rms = st.pair && p.match && st.pair.a.rms > 0 && st.pair.b.rms > 0 ? { a: st.pair.a.rms, b: st.pair.b.rms } : null;
	const quiet = rms ? Math.min(rms.a, rms.b) : 1;
	c.gain = { a: p.vol_a * (rms ? quiet / rms.a : 1), b: p.vol_b * (rms ? quiet / rms.b : 1) };
	c.volume = c.volume; // routes the new gains
	if (!st.playing) st.playhead = c.currentTime;
	layoutStage(node);
	paintControls(node);
	draw(node);
}

// --- drawing ---------------------------------------------------------------------------------------------------------------------------
function peaksOf(node) {
	const st = node._ntvc;
	const c = st.compare;
	const key = `${c.origin}|${c.duration}|${c.offset}|${st.pair?.a?.filename}|${st.pair?.b?.filename}`;
	if (st.peaksKey !== key) {
		st.peaksKey = key;
		st.peaks = { a: null, b: null };
		if (st.pair) for (const k of ["a", "b"]) st.peaks[k] = placedPeaks(st.pair[k].has_audio ? st.pair[k].peaks : [], st.pair[k].duration, k === "a" ? 0 : c.offset, c.origin, c.duration);
	}
	return st.peaks;
}
const shown = (node) => shownRegions(props(node).regions, node._ntvc.compare.origin, node._ntvc.compare.duration).shown;
const message = (node, k) => (!node._ntvc.pair ? "Run the workflow to compare A and B" : !hasAudio(node._ntvc, k) ? `${k.toUpperCase()}: no audio` : "");

function draw(node) {
	const st = node._ntvc;
	if (!st?.ctlB) return;
	const p = props(node);
	const c = st.compare;
	// one selection for both tracks: the one last pressed
	if (st.pressed === "b") st.ctl.selected = st.ctlB.selected;
	else st.ctlB.selected = st.ctl.selected;
	st.wf.paint();
	paintWaveform(st.canvasB, { peaks: peaksOf(node).b, gain: st.gain, duration: c.duration, regions: st.ctl.preview ?? st.ctlB.preview ?? shown(node),
		selected: st.ctlB.selected, color: p.color_b, playhead: st.pair ? st.playhead : null, message: message(node, "b") });
	st.showTime(st.pair ? formatTime(st.playhead) : "");
	st.mini.paint();
}

// --- the controls ----------------------------------------------------------------------------------------------------------------------
const SEG_CSS = (i, n) => (n === 1 ? "" : i === 0 ? "border-radius:4px 0 0 4px;" : i === n - 1 ? "border-radius:0 4px 4px 0;border-left:0;" : "border-radius:0;border-left:0;");
const TOOL_CSS = "height:24px;padding:0 8px;font-size:11px;border-radius:4px;";
// a segmented choice: [[value, text, title]] -> { el, buttons }; `apart`: the buttons a little apart, each one whole (the toolbar)
function segmented(choices, pick, css = "", apart = false) {
	const wrap = document.createElement("span");
	wrap.style.cssText = `flex:none;display:inline-flex;${apart ? "gap:3px;" : ""}`;
	const buttons = {};
	choices.forEach(([value, text, title], i) => {
		const b = button(text, title, (apart ? "" : SEG_CSS(i, choices.length)) + css);
		b.addEventListener("click", () => !b.disabled && pick(value));
		buttons[value] = b;
		wrap.append(b);
	});
	return { el: wrap, buttons };
}
function light(b, on, color = ACCENT, enabled = true) {
	b.disabled = !enabled;
	Object.assign(b.style, { background: on ? color : "#222", color: on ? "#111" : COLORS.text, borderColor: on ? color : "#4a4a4a", opacity: enabled ? "" : "0.4", cursor: enabled ? "pointer" : "default" });
}
const label = (text) => {
	const s = document.createElement("span");
	s.textContent = text;
	s.style.cssText = `flex:none;color:${COLORS.dim};`;
	return s;
};

// the big A | B's right edge under Waveform's: past it, Mini, the 3 px between them and, on the transport row, its gap and Fullscreen
function alignSides(st) {
	const mini = st.viewButtons.mini.offsetWidth, after = st.views.nextElementSibling;
	if (mini > 0) st.sides.style.marginRight = mini + 3 + (after ? 4 + after.offsetWidth : 0) + "px";
}

function paintControls(node) {
	const st = node._ntvc;
	const p = props(node);
	const c = st.compare;
	const audioOnly = p.compare === "audio";
	for (const [m, b] of Object.entries(st.modeButtons)) light(b, p.mode === m, ACCENT, !audioOnly || m === "wipe_h" || m === "wipe_v"); // Audio: the divider's direction
	for (const [v, b] of Object.entries(st.viewButtons)) light(b, p.view === v);
	for (const [v, b] of Object.entries(st.compareButtons)) light(b, p.compare === v);
	const anyAudio = hasAudio(st, "a") || hasAudio(st, "b") || !st.pair;
	st.hearGroup.style.display = anyAudio ? "inline-flex" : "none";
	const auto = p.compare === "both";
	const autoOn = auto && p.hear === "auto";
	for (const [v, b] of Object.entries(st.hearButtons)) {
		const enabled = v === "auto" ? auto : !st.pair || hasAudio(st, v);
		light(b, v === "auto" ? autoOn : !autoOn && heard(node) === v, v === "auto" ? ACCENT : p[`color_${v}`], enabled);
	}
	st.showGroup.style.display = audioOnly ? "inline-flex" : "none";
	for (const [v, b] of Object.entries(st.showButtons)) light(b, p.show === v, p[`color_${v}`]);
	const matchable = !!(st.pair?.a?.rms > 0 && st.pair?.b?.rms > 0);
	light(st.matchBtn, p.match && matchable, ACCENT, matchable);
	st.matchBtn.style.display = anyAudio ? "" : "none";
	// Waveform / Mini
	const mini = p.view === "mini";
	st.tracks.style.display = st.transport.style.display = mini ? "none" : "flex";
	st.miniRow.style.display = mini ? "flex" : "none";
	if (mini) st.miniRow.append(st.views);
	else st.transport.insertBefore(st.views, st.fullBtn);
	alignSides(st);
	st.speed.value = String(p.speed);
	const sound = c.audio;
	for (const k of ["a", "b"]) {
		st.vol[k].value = String(p[`vol_${k}`]);
		st.vol[k].disabled = !!st.pair && !hasAudio(st, k);
		st.trackLabel[k].style.color = p[`color_${k}`];
		markHeard(st.trackLabel[k], k.toUpperCase(), sound === k && hasAudio(st, k));
	}
	// Offset B: waveform B in move mode. Regions lock the offset (align first, then cut): its value stays, applied
	const locked = offsetLocked(node);
	if (locked) st.offsetDrag = false;
	light(st.offsetBtn, st.offsetDrag, p.color_b, !!st.pair && !locked);
	st.offsetBtn.title = locked ? OFFSET_LOCKED : OFFSET_TITLE;
	for (const b of st.nudges) {
		b.disabled = locked;
		b.style.opacity = locked ? "0.4" : "";
		b.title = locked ? OFFSET_LOCKED : b._ntvcTitle;
	}
	Object.assign(st.canvasB.style, { cursor: st.offsetDrag ? "ew-resize" : "", outline: st.offsetDrag ? `1px dashed ${p.color_b}` : "", outlineOffset: "-1px" });
	st.offsetValue.textContent = `${formatOffset(p.offset)} s`;
	st.resetOffset.disabled = p.offset === 0 || locked;
	st.resetOffset.style.opacity = st.resetOffset.disabled ? "0.4" : "";
	st.resetOffset.title = locked ? OFFSET_LOCKED : "Offset B back to exactly 0";
	// the big A | B: the side heard where it switches the sound, else the picture shown
	const enabled = !!st.pair && (switchesPicture(p) || switchesSound(p));
	const lit = switchesSound(p) ? sound : p.show;
	for (const [k, b] of Object.entries(st.sideButtons)) {
		light(b, enabled && lit === k, p[`color_${k}`], enabled);
		b.title = !enabled ? (st.pair ? "Compare Video: the A | B toggle switches the picture in the A/B mode only" : "A and B appear after a Run")
			: `${k.toUpperCase()}: ${[switchesPicture(p) && "its picture", switchesSound(p) && "its sound"].filter(Boolean).join(" and ")} (preview only: never Send nor Pass)`;
	}
	paintInfo(node);
	paintSend(node);
}

function formatOffset(s) {
	return `${s < 0 ? "−" : "+"}${Math.abs(s).toFixed(3)}`;
}

function sideInfo(m) {
	if (!m) return "";
	const parts = [`${m.width}×${m.height}`, `${Number(m.fps.toFixed(3))} fps`, formatTime(m.duration), m.has_audio ? audioLabel(m.channels, m.sample_rate) : "no audio"];
	return parts.filter(Boolean).join(" · ");
}
function paintInfo(node) {
	const st = node._ntvc;
	const p = props(node);
	if (!st.pair) {
		st.info.textContent = "A and B appear after a Run";
		st.info.title = "";
		return;
	}
	// an AUDIO longer than its frames: kept whole in the VIDEO, but a saved video (and this preview) ends its sound at the last frame
	const beyond = ["a", "b"].filter((k) => st.pair[k].audio_beyond >= 1 / st.pair[k].fps).map((k) => `audio_${k} ${st.pair[k].audio_beyond.toFixed(3)} s past the last frame`);
	const warn = beyond.length ? `  ·  ${beyond.join(", ")}` : "";
	st.info.textContent = `A ${sideInfo(st.pair.a)}   |   B ${sideInfo(st.pair.b)}${warn}`;
	st.info.style.color = warn ? COLORS.warn : COLORS.dim;
	const streams = (k) => {
		const m = st.pair[k];
		return `${k.toUpperCase()}: ${m.frames} frames · video ${formatTime(m.video_duration)} · audio ${m.has_audio ? formatTime(m.audio_duration) : "none"} · container ${formatTime(m.duration)}`;
	};
	st.info.title = `${streams("a")}\n${streams("b")}\nThe timeline uses the longest of each side's streams; its picture ends with its video stream.` +
		(beyond.length ? "\nAn AUDIO longer than its frames stays whole in the VIDEO sent, but ComfyUI ends the sound at the last frame when a video is saved (this preview too)." : "");
}

// the Send row and the Pause | Pass row (canvas widgets) painted again; the stage says when this node holds a paused run's sources
function paintSend(node) {
	const st = node._ntvc;
	if (!st) return;
	const session = sessionOf(node);
	const busy = sendingOf(node);
	const gates = !session && currentGate(node) === "pause" ? (heldOf(node)?.gates ?? []).map(nodeAt).filter(Boolean) : [];
	st.waitChip.textContent = busy ? `Sending ${busy.choice.toUpperCase()}…` : session ? (session.sent ? `Sent ${session.sent.toUpperCase()}` : "Waiting for Send A / Send B")
		: gates.length ? `Waiting for ${shortNodeList(gates)} (${gates.every((g) => g.type === "NexusTools_VoiceChanger") ? "Update output" : "Continue"})` : "";
	st.waitChip.style.display = session || gates.length ? "" : "none";
	node.setDirtyCanvas?.(true, false);
	for (const name of [SEND_WIDGET, GATE_WIDGET]) widgetOf(node, name)?.triggerDraw?.();
}

// --- the block --------------------------------------------------------------------------------------------------------------------------
function row(gap = 4, extra = "") {
	const r = document.createElement("div");
	r.style.cssText = rowStyle(gap) + extra;
	return r;
}

function createBlock(node) {
	const st = node._ntvc;
	const p = props(node);
	const wrapper = document.createElement("div");
	wrapper.style.cssText = `display:flex;flex-direction:column;gap:${PAD}px;width:100%;height:100%;min-height:${BLOCK_H}px;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:11px ${FONT};color:${COLORS.text};`;
	st.wrapper = wrapper;

	// the stage
	const stage = document.createElement("div");
	stage.style.cssText = `position:relative;flex:1 1 0;min-height:${VIDEO_PREVIEW_H}px;border-radius:3px;background:#000;overflow:hidden;isolation:isolate;cursor:crosshair;`;
	st.video = { a: document.createElement("video"), b: document.createElement("video") };
	for (const v of Object.values(st.video)) v.style.cssText = "object-fit:contain;background:transparent;pointer-events:none;";
	st.divider = document.createElement("div");
	st.divider.style.cssText = "position:absolute;z-index:2;pointer-events:none;box-shadow:0 0 3px #000;";
	st.labels = { a: document.createElement("span"), b: document.createElement("span") };
	st.empty = document.createElement("div");
	st.empty.style.cssText = `position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;color:${COLORS.dim};`;
	st.empty.textContent = "Run the workflow to compare A and B";
	st.waitChip = document.createElement("div");
	st.waitChip.style.cssText = `position:absolute;z-index:4;top:6px;left:50%;transform:translateX(-50%);padding:2px 10px;border-radius:10px;background:rgba(0,0,0,0.7);color:${COLORS.text};font:600 11px ${FONT};pointer-events:none;display:none;`;
	st.box = document.createElement("div");
	st.box.style.cssText = "position:absolute;overflow:hidden;";
	st.box.append(st.video.a, st.video.b, st.divider, st.labels.a, st.labels.b);
	stage.append(st.box, st.empty, st.waitChip);
	st.stageObserver = new ResizeObserver(() => { layoutStage(node); alignSides(st); });
	st.stageObserver.observe(stage);
	stage.addEventListener("pointerdown", (e) => stagePointer(node, e));
	st.stage = stage;
	st.compare = new CompareMedia(st.video);

	// row 1: Compare, Hear, Show, Match at the left, the general Reset at the right; row 2: the seven modes, centred
	const compare = segmented([["both", "Both", "Compare picture and sound"], ["video", "Video", "Compare pictures: the sound stays on the side chosen in Hear"],
		["audio", "Audio", "Compare sound: one picture (Show); Hear, A | B or the wipe's divider switches the sound"]], (v) => setProp(node, { compare: v }), TOOL_CSS, true);
	const hear = segmented([["auto", "Auto", "Auto: the side the picture shows most (wipe: the larger side; overlay: the stronger; A/B: the one shown; else A)"],
		["a", "A", "Hear A"], ["b", "B", "Hear B"]], (v) => setProp(node, { hear: v }), TOOL_CSS, true);
	const show = segmented([["a", "A", "Show A's picture"], ["b", "B", "Show B's picture"]], (v) => setProp(node, { show: v }), TOOL_CSS, true);
	const match = button("", "Equalize the listening volume of both videos without modifying the original audio.", `${TOOL_CSS}display:inline-flex;align-items:center;gap:4px;`);
	match.innerHTML = `${LEVEL_ICON_SVG}<span>Match</span>`;
	match.addEventListener("click", () => !match.disabled && setProp(node, { match: !props(node).match }));
	st.hearGroup = document.createElement("span");
	st.hearGroup.style.cssText = "display:inline-flex;align-items:center;gap:4px;";
	st.hearGroup.append(label("Hear"), hear.el);
	st.showGroup = document.createElement("span");
	st.showGroup.style.cssText = "display:inline-flex;align-items:center;gap:4px;";
	st.showGroup.append(label("Show"), show.el);
	const resetAll = button("Reset", "Reset Video Compare: every setting back to its default (regions, offset, display, sound, speed, Loop, Pause | Pass, labels and colors). The videos stay; nothing is sent or queued", `${TOOL_CSS}padding:0 12px;font-weight:600;margin-left:auto;${RESET_CSS}`);
	resetAll.classList.add(RESET_CLASS);
	resetAll.addEventListener("click", () => resetNode(node));
	const r1 = row(10, `height:${TOOL_H}px;`);
	r1.append(label("Compare"), compare.el, st.hearGroup, st.showGroup, match, resetAll);
	const modes = segmented(MODES, (m) => setProp(node, { mode: m }), TOOL_CSS, true);
	const r2 = row(10, `height:${TOOL_H}px;justify-content:center;`);
	r2.append(modes.el);
	Object.assign(st, { compareButtons: compare.buttons, hearButtons: hear.buttons, showButtons: show.buttons, matchBtn: match, modeButtons: modes.buttons });

	// the two tracks: A (the shared waveform) and B (a second waveform core on the same state), a volume each
	st.wf = createWaveform(st, {
		media: () => st.compare,
		view: () => ({ peaks: peaksOf(node).a, gain: st.gain, regions: st.ctlB?.preview ?? shown(node), message: message(node, "a"), playhead: st.pair ? undefined : false }),
		duration: () => st.compare.duration,
		ready: () => !!st.pair && st.compare.duration > 0,
		mode: () => props(node).timeline,
		modes: (m) => {
			st.regionLoop = null;
			setProp(node, { timeline: m });
		},
		color: () => props(node).color_a,
		caps: REGION_CAPS,
		regions: () => shown(node),
		editable: () => !!st.pair,
		commit: (regions) => commitRegions(node, regions),
		redraw: () => draw(node),
		loop: true,
		reset: () => commitRegions(node, null),
		resetTitle: "Reset: clear all regions (preview only: the output is never cut)",
		resetDisabled: () => !props(node).regions.length,
		onPlayError: (e) => toast("error", `Cannot play the previews in the browser: ${e.message}`),
	});
	st.canvasB = waveCanvas();
	for (const cv of [st.canvas, st.canvasB]) Object.assign(cv.style, { flex: "none", height: `${TRACK_H}px`, minHeight: `${TRACK_H}px`, width: "100%" });
	st.canvas.addEventListener("pointerdown", () => (st.pressed = "a"), { capture: true });
	// Offset B on: the waveform core of track B gets no pointer at all (no region, seek, Play), the drag is the offset's -- registered first
	st.canvasB.addEventListener("pointerdown", (e) => {
		if (!st.offsetDrag) return;
		e.stopImmediatePropagation();
		dragOffset(node, e);
	}, { capture: true });
	for (const type of ["pointermove", "pointerup", "dblclick", "keydown"]) st.canvasB.addEventListener(type, (e) => st.offsetDrag && e.stopImmediatePropagation(), { capture: true });
	let pressedAt = 0;
	st.canvasB.addEventListener("pointerdown", () => ((st.pressed = "b"), (pressedAt = st.playhead)), { capture: true });
	const goTo = (t) => {
		st.compare.currentTime = t;
		st.playhead = t;
	};
	const regionAt = (t) => shown(node).findIndex((r) => t >= r.start && t < r.end);
	st.ctlB = attachWaveform(st.canvasB, {
		caps: REGION_CAPS,
		duration: () => (st.pair ? st.compare.duration : 0),
		playhead: () => st.playhead,
		regions: () => shown(node),
		editable: () => !!st.pair,
		// track A's click rule (createWaveform): in a region, play from it; elsewhere Play / pause; in TRIM / MERGE a click gives Loop back
		// the whole result
		click: (t) => {
			const whole = props(node).timeline === "full";
			const alone = !whole && st.regionLoop !== null;
			if (!whole) st.regionLoop = null;
			const regions = shown(node);
			const r = regions[regionAt(t)];
			if (!r) return st.wf.toggle();
			if (st.playing) {
				if (pressedAt >= r.start && pressedAt < r.end) return alone ? draw(node) : st.wf.toggle();
				goTo(r.start);
				return draw(node);
			}
			goTo(clickPlayStart(regions, pressedAt, t));
			st.wf.toggle();
		},
		// a double click in a region with Loop on: that region alone, from its start (FULL: the selected one; TRIM / MERGE: st.regionLoop)
		dblclick: (t) => {
			const i = regionAt(t);
			if (!st.loop || i < 0) return;
			st.regionLoop = i;
			st.ctl.selected = st.ctlB.selected = i;
			goTo(shown(node)[i].start);
			if (!st.playing) st.wf.toggle();
			else draw(node);
		},
		scrubStart: (t) => st.wf.seek.seek(t),
		scrubMove: (t) => st.wf.seek.seek(t),
		scrubEnd: () => st.wf.seek.end(),
		commit: (regions) => commitRegions(node, regions),
		redraw: () => draw(node),
		snapTime: () => (st.playing ? null : st.playhead),
	});
	const lanes = document.createElement("div");
	lanes.style.cssText = "flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;";
	lanes.append(st.canvas, st.canvasB);
	lanes.addEventListener("pointerdown", (e) => e.stopPropagation());
	const side = document.createElement("div");
	side.style.cssText = "flex:none;display:flex;flex-direction:column;gap:4px;width:64px;";
	st.vol = {};
	st.trackLabel = {};
	for (const k of ["a", "b"]) {
		const box = document.createElement("div");
		box.style.cssText = `height:${TRACK_H}px;display:flex;flex-direction:column;justify-content:center;gap:4px;`;
		const name = document.createElement("span");
		name.style.cssText = "font-weight:700;";
		name.textContent = k.toUpperCase();
		const v = document.createElement("input");
		Object.assign(v, { type: "range", min: "0", max: "1", step: "0.01", title: `${k.toUpperCase()}'s listening volume (the preview only)` });
		v.style.cssText = "width:60px;height:12px;margin:0;accent-color:var(--nexustools-accent);";
		v.addEventListener("pointerdown", (e) => e.stopPropagation());
		v.addEventListener("input", () => setProp(node, { [`vol_${k}`]: Number(v.value) }, false));
		v.addEventListener("change", () => tracker()?.checkState?.());
		box.append(name, v);
		side.append(box);
		st.vol[k] = v;
		st.trackLabel[k] = name;
	}
	const tracks = document.createElement("div");
	tracks.style.cssText = `flex:none;display:flex;gap:6px;height:${TRACK_H * 2 + 4}px;`;
	tracks.append(side, lanes);
	st.tracks = tracks;

	// transport (Full)
	const stepBack = button("◀|", "One frame of A back");
	const stepFwd = button("|▶", "One frame of A forward");
	stepBack.addEventListener("click", () => frameStep(node, -1));
	stepFwd.addEventListener("click", () => frameStep(node, 1));
	const speed = document.createElement("select");
	speed.title = "Playback speed (both videos)";
	speed.style.cssText = `flex:none;height:20px;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};font:10px ${FONT};`;
	for (const s of SPEEDS) speed.add(new Option(`${s}×`, String(s)));
	speed.addEventListener("pointerdown", (e) => e.stopPropagation());
	speed.addEventListener("change", () => setProp(node, { speed: Number(speed.value) }));
	const time = document.createElement("span");
	time.style.cssText = `flex:none;margin:0 6px;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	const full = iconButton(FULLSCREEN_ICON_SVG, "Fullscreen: the picture");
	full.addEventListener("click", () => stage.requestFullscreen?.().catch(() => {}));
	// Waveform | Mini at the right of the transport row, or of the Mini row (paintControls moves it)
	const views = segmented([["full", "Waveform", "Waveform: the two waveforms and every control"], ["mini", "Mini", "Mini: one compact player row (the same playback); the picture takes the room"]],
		(v) => setProp(node, { view: v }), TOOL_CSS, true);
	views.el.style.marginLeft = "auto";
	const transport = row(4, `height:${TOOL_H}px;`);
	transport.append(st.wf.play, st.wf.loopBtn, stepBack, stepFwd, speed, time, st.wf.modes, st.wf.resetBtn, views.el, full);
	Object.assign(st, { transport, speed, views: views.el, viewButtons: views.buttons, fullBtn: full, showTime: playheadField(time, "▼", st.wf.seek) });

	// Mini (the same state), with its own fullscreen
	st.mini = createMiniTransport({ st, wf: st.wf, media: () => st.compare, duration: () => st.compare.duration, fullscreenTarget: () => stage });
	st.mini.el.style.flex = "1 1 auto";
	st.miniRow = row(6);
	st.miniRow.append(st.mini.el);

	// lower left: Offset B (waveform B in move mode), its value, Reset Offset; Move by frames of B / 10 ms
	const offsetBtn = button("Offset B", OFFSET_TITLE);
	offsetBtn.addEventListener("click", () => {
		if (offsetBtn.disabled || offsetLocked(node)) return;
		st.offsetDrag = !st.offsetDrag;
		paintControls(node);
	});
	const offsetValue = document.createElement("span");
	offsetValue.style.cssText = `flex:none;min-width:64px;text-align:right;color:${COLORS.text};font-variant-numeric:tabular-nums;`;
	const resetOffset = button("Reset Offset", "Offset B back to exactly 0");
	resetOffset.addEventListener("click", () => !offsetLocked(node) && setProp(node, { offset: 0 }));
	const nudges = [];
	const nudge = (text, title, delta) => {
		const b = button(text, title);
		b._ntvcTitle = title;
		b.addEventListener("click", () => !offsetLocked(node) && setProp(node, { offset: Math.round((props(node).offset + delta()) * 1e6) / 1e6 }));
		nudges.push(b);
		return b;
	};
	const bFrame = () => 1 / (st.pair?.b?.fps || 30);
	// the Offset B row: Offset B, its value, Reset Offset, Move by frames of B / 10 ms; the source info under it;
	// the big A | B (preview only) at the right of both rows, its right edge under Waveform's (paintControls)
	const offsetRow = row();
	offsetRow.append(offsetBtn, offsetValue, resetOffset, label("Move"), nudge("−1f", "One frame of B earlier", () => -bFrame()), nudge("+1f", "One frame of B later", bFrame),
		nudge("−10ms", "10 ms earlier", () => -0.01), nudge("+10ms", "10 ms later", () => 0.01));
	const info = document.createElement("div");
	info.style.cssText = `flex:none;height:${ROW_H}px;line-height:${ROW_H}px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`;
	const left = document.createElement("div");
	left.style.cssText = "flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;";
	left.append(offsetRow, info);
	const sides = segmented([["a", "A", ""], ["b", "B", ""]], (k) => chooseSide(node, k), "height:100%;min-width:44px;font:700 15px " + FONT + ";");
	sides.el.style.cssText += "height:100%;";
	const bottom = document.createElement("div");
	bottom.style.cssText = `display:flex;flex:none;gap:4px;height:${ROW_H * 2 + 4}px;`;
	bottom.append(left, sides.el);
	Object.assign(st, { offsetBtn, offsetValue, resetOffset, nudges, info, sides: sides.el, sideButtons: sides.buttons, offsetDrag: false });

	wrapper.append(r1, r2, stage, tracks, transport, st.miniRow, bottom);
	st.compare.speed = p.speed;
}

function commitRegions(node, edited) {
	const st = node._ntvc;
	const c = st.compare;
	if (!edited) st.ctl.selected = st.ctlB.selected = null; // Reset; an edit keeps the waveform core's selection (Loop repeats it)
	setProp(node, { regions: edited ? editedRegions(props(node).regions, c.origin, c.duration, edited) : [] });
}

// one frame of A (the reference), from the frame shown
function frameStep(node, dir) {
	const st = node._ntvc;
	if (!st.pair) return;
	st.wf.stop();
	const fps = st.pair.a.fps || 30;
	const T = st.compare.time;
	st.compare.seek((Math.floor(T * fps + 1e-6) + dir) / fps);
	st.playhead = st.compare.currentTime;
	draw(node);
}

// the general Reset: the node's defaults (your saved ones, else the factory's) for every setting and the playback, once confirmed; the
// videos, their previews and the connections stay. It never sends, never queues: a run waiting keeps its Send buttons.
async function resetNode(node) {
	if (!(await confirmed("Reset Video Compare", "Reset this Video Compare to its defaults? Its regions, offset, display, sound, speed, Pause | Pass and label settings are lost. The videos stay; nothing is sent."))) return;
	const st = node._ntvc;
	if (!st) return;
	const start = startValues();
	st.wf.stop();
	Object.assign(st, { loop: false, regionLoop: null, offsetDrag: false });
	st.ctl.selected = st.ctlB.selected = null;
	tracker()?.beforeChange?.();
	node.properties[PROPERTY] = { ...DEFAULT_STATE, labels: start.labels, color_a: start.color_a, color_b: start.color_b };
	writeNodeNotifications(node.properties, readNodeNotifications(undefined));
	widgetOf(node, "pass_choice").value = "a";
	chooseGate(node, start.gate);
	tracker()?.afterChange?.(); // one change for Undo
	apply(node);
	st.compare.currentTime = 0;
	st.playhead = 0;
	paintSend(node);
	draw(node);
}

// --- the ⚙ panel: Behavior, labels, A / B colors, Notifications ----------------------------------------------------------------------------
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Video Compare Settings", width: 330, marker: "nexustoolsVideoCompareSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message: msg, section, close } = shell;
	const SELECT_CSS = `box-sizing:border-box;height:24px;margin:0;padding:0 4px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;cursor:pointer;`;
	const field = (parent, text, control) => {
		const r = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin:0 0 4px;");
		r.appendChild(el("span", "color:#b9bec6;white-space:nowrap;", text));
		const right = el("span", "display:flex;align-items:center;gap:5px;min-width:0;");
		control.style.maxWidth = "100%";
		right.appendChild(control);
		r.appendChild(right);
		parent.appendChild(r);
	};
	const choice = (values, labels, value, onChange) => {
		const s = el("select", SELECT_CSS);
		for (const v of values) s.add(new Option(labels[v], String(v)));
		s.value = String(value);
		s.addEventListener("change", () => onChange(s.value));
		return s;
	};
	const swatch = (title, value, defaultColor, onChange) => {
		const s = colorSwatch({ title, defaultColor });
		s.value = value;
		s.addEventListener("input", () => onChange(s.value.toUpperCase()));
		return s;
	};
	const hintCss = "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;";
	const p = props(node);
	const draft = { gate: currentGate(node), labels: p.labels, color_a: p.color_a, color_b: p.color_b };
	const notifications = readNodeNotifications(node.properties);
	const workflow = section("Workflow");
	const behavior = choice(["pause", "pass"], { pause: "Pause", pass: "Pass" }, draft.gate, (v) => (draft.gate = v));
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", hintCss, "Pause: the run ends here; Send A / Send B then run what follows with that video (again as often as needed). Pass: the A | B choice goes on at once."));
	const display = section("Display");
	const labels = choice(["on", "off"], { on: "Shown", off: "Hidden" }, draft.labels ? "on" : "off", (v) => (draft.labels = v === "on"));
	field(display, "A / B labels", labels);
	const colorA = swatch("A color", draft.color_a, FACTORY.color_a, (c) => (draft.color_a = c));
	const colorB = swatch("B color", draft.color_b, FACTORY.color_b, (c) => (draft.color_b = c));
	field(display, "A color", colorA);
	field(display, "B color", colorB);
	display.appendChild(el("div", hintCss, "The colors of the labels, the waveforms and the Send buttons."));
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field, select: choice, ...NOTIFICATION_PANEL_OPTIONS });

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make them the ones every new Video Compare node starts with.";
	const reset = (values) => {
		Object.assign(draft, values);
		behavior.value = draft.gate;
		labels.value = draft.labels ? "on" : "off";
		colorA.value = draft.color_a.toLowerCase();
		colorB.value = draft.color_b.toLowerCase();
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
	};
	resetBtn.addEventListener("click", () => reset(startValues()));
	factoryBtn.addEventListener("click", () => reset({ ...FACTORY }));
	const save = async () => {
		try {
			await NOTIFICATION_PANEL_OPTIONS.saveCustomSound(notifications);
		} catch (e) {
			msg.textContent = `The notification sound could not be saved: ${e?.message || e}`;
			msg.style.display = "block";
			return false;
		}
		tracker()?.beforeChange?.();
		writeNodeNotifications(node.properties, notifications);
		Object.assign(props(node), { labels: draft.labels, color_a: draft.color_a, color_b: draft.color_b });
		chooseGate(node, draft.gate);
		tracker()?.afterChange?.(); // one change for Undo
		apply(node);
		return true;
	};
	saveBtn.addEventListener("click", async () => {
		if (await save()) close();
	});
	defaultBtn.addEventListener("click", async () => {
		if (!(await save())) return;
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { gate: draft.gate, labels: draft.labels, color_a: draft.color_a, color_b: draft.color_b });
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});
	shell.show(nodeClientRect(node), () => {});
}

// what a new node starts with: the saved defaults, else the factory ones
function startValues() {
	const d = nodeDefaults();
	return {
		gate: defaultGate(),
		labels: typeof d.labels === "boolean" ? d.labels : FACTORY.labels,
		color_a: validateColor(d.color_a, FACTORY.color_a),
		color_b: validateColor(d.color_b, FACTORY.color_b),
	};
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ----------------------------------------------------------------------------------------------------------------------------------
let executingPrompt = null; // the Run whose "executed" messages ComfyUI hands to the nodes on screen
api.addEventListener("execution_start", ({ detail }) => (executingPrompt = detail?.prompt_id ?? null));

app.registerExtension({
	name: "NexusTools.VideoCompare",
	afterConfigureGraph() {
		setTimeout(() => {
			for (const node of compareNodes()) if (!node._ntvc.pair && !sessionOf(node)) recallPreview(node);
			refreshSends();
		}, 0);
	},
	// a workflow tab switch: each node shows the tab's last result again (its session's pair first)
	onNodeOutputsUpdated(outputs) {
		for (const node of compareNodes()) {
			const pair = sessionOf(node)?.pair ?? outputs?.[nodeLocatorOf(node)]?.[UI_KEY]?.[0];
			if (pair?.a && pair?.b) showPair(node, pair);
			paintSend(node);
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const start = startValues();
			this.properties ??= {};
			this.properties[PROPERTY] = { ...DEFAULT_STATE, labels: start.labels, color_a: start.color_a, color_b: start.color_b };
			this._ntvc = { pair: null, gain: 1, pressed: "a" };
			createBlock(this);
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				w.hidden = true;
				w.options.hidden = true;
			}
			widgetOf(this, "workflow_id").serializeValue = () => workflowIdOf(this); // its results generation's workflow (nexustools_pause.js)
			widgetOf(this, "gate").value = start.gate;
			dropInternalSlots(this, INTERNAL_WIDGETS);
			this.addCustomWidget({
				name: SEND_WIDGET,
				type: SEND_WIDGET,
				value: "",
				options: { serialize: false },
				serialize: false,
				computeSize: () => [0, GATE_PAD_TOP + GATE_ROW_H],
				draw: (ctx, node, width, y, H, lowQuality) => drawSend(node, ctx, width, y, !!lowQuality),
				onPointerDown: (pointer, node, canvas) => sendPointerDown(node, pointer, canvas),
			});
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
			const widget = this.addDOMWidget("nexustools_video_compare", "div", this._ntvc.wrapper, { serialize: false, getMinHeight: () => BLOCK_H });
			widget.serialize = false;
			// no computeSize: the picture takes the node's spare height, in both renderers (Save Video's player)
			widget.computeLayoutSize = () => ({ minHeight: BLOCK_H, minWidth: 1 });
			apply(this);
			if (this.size) this.size = this.computeSize();
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			if (this._ntvc) apply(this); // its saved state
			return r;
		};

		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const pair = message?.[UI_KEY]?.[0];
			// ComfyUI hands a Run's result to the node with that id on screen, even when the Run is another tab's: not this node's pair then
			const run = pausedRun(executingPrompt);
			if (this._ntvc && pair?.a && pair?.b && !(run && run.workflow !== activeWorkflow())) {
				showPair(this, pair);
				rememberPreview(this, pair);
			}
			return r;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};

		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function () {
			if (this._ntvc && zoomChanged(this._ntvc)) draw(this);
			return onDrawForeground?.apply(this, arguments);
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			closeSettingsPanel(this);
			const st = this._ntvc;
			if (st) {
				st.wf.dispose();
				st.mini.dispose();
				st.compare.dispose();
				st.stageObserver.disconnect();
				for (const v of Object.values(st.video)) {
					v.removeAttribute("src");
					v.load(); // aborts a download still running
				}
			}
			if (nodeDeleted() && this.graph?.isRootGraph !== false) { // deleted, not a tab switch, a load or an Undo: its session in RAM goes
				sessions.get(activeWorkflow())?.delete(String(this.id));
				forgetRemembered(LAST_PREVIEWS, lastKey(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
