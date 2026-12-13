import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { SPEAKER_SETTINGS_PROPERTY, migrateFactoryButtonColors, readSpeakerSettings, storedMinimumRegionDuration, validateMinimumRegionDuration, writeSpeakerSettings } from "./nexustools_speaker_settings.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveSpeakerNodeDefaults, speakerMigrationDefaults, speakerNodeDefaults } from "./nexustools_node_defaults.js";
import { closeSpeakerSettingsPanel, openSpeakerSettingsPanel } from "./nexustools_speaker_settings_panel.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { installAudioCheckpoints } from "./nexustools_audio_checkpoints.js";
import { createScopedRegenerate, regenerateAvailability } from "./nexustools_scoped_regenerate.js";
import { classifyContinue, continueButtonState, createContinue, installSpeakerOutputCheckpoints, stillShowsCheckpoint } from "./nexustools_speaker_output.js";
import { NORMALIZE_REMOVED_NODES, withoutRemovedNormalize } from "./nexustools_normalize_migration.js";
import { CP_FONT, CP_FONT_ACTIVE, GATE_BORDER, _cpDrawRow, buttonGradient, gateSegment, mixColor, paintedPoint } from "./nexustools_gate_control.js";
import { ERASER_ICON_SVG, liveTimeField } from "./nexustools_audio_timeline.js";
import { GATE_PROP, addPauseQueueParticipant, addQueueRefusal, addResultsClearer, computePauseTargets, gateModeFromWorkflow as _gateModeFromWorkflow, installPauseQueue, nodeDeleted, whenWorkflowClosed, workflowIdOf } from "./nexustools_pause.js";
import { ancestrySignature, dropOldestOver, isOutputNodeClass, resolveVirtualLink } from "./nexustools_pause_primitives.js";
import { vueNodesEnabled } from "./nexustools_ui_utils.js";
import { DRAG_THRESHOLD_PX, commitRegionsKey, committedRegionsFor, createEditHistory, passedDragThreshold, pasteConflict, recordEdit, redoEdit, resultRegionsKey, undoEdit } from "./nexustools_manual_edit.js";

// Speaker Diarization - NexusTools: waveform editor, playback and checkpoint controls.
//
// DISPLAY. Python sends a compact envelope per lane (speaker_1..4, vocals, non_vocals) once per execution via
// NodeOutput(ui={"nexustools_waveform": [...]}) on the "executed" event -- never full-resolution PCM, never a graph link.
// ComfyUI re-sends "executed" for a cached node that is executed in the run; a Speaker served from cache without it
// (the "execution_cached" listener below) reads its last matching result back from /history (fetchLastGoodWaveformPayload,
// matched against the full upstream state), never forcing a re-execution.
//
// EDITING. Automatic results are read-only: only Manual Selection edits regions (canEditRegions); turning it ON adopts
// the displayed regions (adoptRegionsForManual) and Clear Regions empties the four lanes. Regions live in
// node._nexustoolsEditableRegions (seconds); create / move / resize / delete and the numeric Start/End fields all clamp
// to legalInterval() (no overlap within a lane), and every finished change writes ALL four lanes through the hidden,
// socketless STRING widget nexustools_edited_regions (commitEditedRegions), so prompt and cache key follow it like any
// widget. Undo / Redo / Cut / Paste: nexustools_manual_edit.js.
//
// PLAYBACK. One AudioContext per node, unlocked by a user gesture (armAudio). Vocals are decoded once per result; hovering
// a region loops it; a lane's Play loops the whole track from the shared playhead (node._nexustoolsCursorSec), and a
// speaker lane is built at Play time from the vocals and its CURRENT regions (buildSpeakerBuffer, reseated live by
// refreshSpeakerPlayback). All of it is transient per-node state: never serialized, never in a prompt.
//
// CHECKPOINT BLOCK (CHECKPOINT_WIDGET_NAME, a canvas-drawn non-serialized widget): Pause | Pass, Regenerate | Continue,
// Manual Selection | Clear Regions. Pause | Pass is the node property nexustoolsGate (GATE_PROP); on a normal Run a
// wrapper around api.queuePrompt sets partialExecutionTargets so outputs downstream of a paused Speaker do not run
// (computePauseTargets). Regenerate is enabled when the checkpoint state (checkpointSnapshot) differs from the baseline
// of the last successful Speaker execution (_cpPromote); scoped Regenerate replays the audio checkpoint
// (nexustools_scoped_regenerate.js, nexustools_audio_checkpoints.js) and Continue replays the Speaker output checkpoint
// (nexustools_speaker_output.js) without running the Speaker again. A Speaker reaching Pause calls notifyUserAttention.
//
// SETTINGS. Each Speaker owns its settings in node.properties.nexustoolsSettings (nexustools_speaker_settings.js, panel
// in nexustools_speaker_settings_panel.js); its palette and lane heights are derived per node (speakerAppearance ->
// applyAppearance). None of it reaches a prompt, a cache key or the Regenerate baseline, except the Minimum Region
// Duration, which is a schema input (min_duration_on_ms). Inputs of older workflows (the pre-5C model inputs, stale
// sockets of the hidden widgets) are dropped on load (LEGACY_MODEL_INPUTS, dropInternalSockets).

const TARGET_NODE = "NexusTools_SpeakerDiarization";
const EDITED_REGIONS_WIDGET_NAME = "nexustools_edited_regions";
const EDITED_REGIONS_SCHEMA_VERSION = 1;
const MANUAL_WIDGET_NAME = "manual_selection";
// The Minimum Region Duration of the Speaker settings (⚙) reaches the backend through this schema input (prompt, cache key, edit provenance):
// hidden, socketless, and written only from the SAVED settings (syncMinimumRegionWidget).
const MIN_REGION_WIDGET_NAME = "min_duration_on_ms";
// The model inputs Speaker Diarization had before Phase 5C (it now has ONE optional
// `diarization_models` input). A workflow saved earlier still lists them; see dropInternalSockets.
const LEGACY_MODEL_INPUTS = ["diarization_backend", "diarization_model_a", "diarization_model_b"];
const LEGACY_INPUTS = ["speaker_context"]; // removed input (no node produced it): a workflow saved with its socket entry loses it on load
const COMMIT_ROUND_DECIMALS = 4; // matches the precision Python's own envelope already uses

const CANVAS_BG = "#1b1b1b"; // fixed dark canvas background regardless of app theme
const CENTER_LINE_COLOR = "rgba(255, 255, 255, 0.07)";
// Waveform tones: speaker lanes show the SHARED vocals envelope dimmed so the
// speaker-colored overlay reads clearly on top; the vocals / non_vocals lanes are drawn in the node's own stem colors
// (settings waveform.stem_colors: by default the brighter vocals reference and a darker non_vocals).
const WAVE_COLOR_SPEAKER_BG = "#5a5a5a";

// speaker_1..4 always map to the node's speaker color of the same index (`speaker`); vocals / non_vocals to its stem color of their id.
const TRACK_DEFS = [
	{ id: "speaker_1", label: "speaker_1", speaker: 0 },
	{ id: "speaker_2", label: "speaker_2", speaker: 1 },
	{ id: "speaker_3", label: "speaker_3", speaker: 2 },
	{ id: "speaker_4", label: "speaker_4", speaker: 3 },
	{ id: "vocals", label: "vocals" },
	{ id: "non_vocals", label: "non_vocals" },
];
const isSpeakerDef = (def) => def.speaker !== undefined;

// --- Phase 2E: lane layout ------------------------------------------------------
// All CONSTANTS, never live measurements: the widget's minimum height feeds
// node.size, and a measured value that drifts by a pixel between save and
// reload would rewrite node.size and dirty an untouched workflow. Canvas CSS
// boxes are also never derived from their own backing store (that was the
// feedback loop that made Pixaroma's Load Audio grow taller on every redraw):
// the backing store is only ever sized FROM the measured CSS box, and the CSS
// box comes from flex + min-height alone (flex-basis 0, no intrinsic ratio).
// The three canvas heights and the gap between two lanes are the node's own (`heights` = its settings' waveform.lane_heights, defaults
// 46 / 30 / 30; `gap` = waveform.lane_gap, default 3): plain numbers for layout, never a per-frame settings read, never a DOM measurement.
const LANE_HEADER_H = 14;
const LANE_INNER_GAP = 2;
const AXIS_H = 13;
const WRAPPER_PADDING = 6;
const laneCanvasMinH = (def, heights) => (isSpeakerDef(def) ? heights.speaker : heights[def.id]);
// The widget's constant minimum height: at the defaults 383 px, exactly what it always was.
function wrapperMinHeight(heights, gap) {
	return WRAPPER_PADDING * 2 + TRACK_DEFS.reduce((h, d) => h + LANE_HEADER_H + LANE_INNER_GAP + laneCanvasMinH(d, heights) + gap, 0) + AXIS_H;
}
const NODE_WIDTH = 380; // the Speaker's normal (and smallest) width: see its computeSize
const BACKING_CAP = 6000; // longest backing-store side, so a deep zoom can't allocate a giant canvas
const BAR_PITCH_PX = 1.5; // CSS px between waveform bars (bars are 70% of this): ~230 bars on a default Speaker, at most one per envelope point

// --- Phase 2A: region editing constants ---------------------------------------
const MIN_REGION_DURATION_SEC = 0.05; // small non-zero floor; keeps drag interaction stable
const HANDLE_HIT_PX = 9; // forgiving invisible handle hit zone, in CSS pixels (visual handle is much thinner)
const MIN_REGION_HIT_PX = 10; // a region narrower than this on screen still gets this wide an interactive body
const MIN_REGION_VISIBLE_PX = 3; // narrowest a region is DRAWN (geometry/state are never altered)
const HANDLE_GRIP_W = 5;
// The global playhead's triangle (one per lane, all at the same position) and its much larger hit zone, in CSS px of the lane.
const PLAYHEAD_HANDLE_HALF_W = 5;
const PLAYHEAD_HANDLE_H = 7;
const PLAYHEAD_HIT_HALF_W = 10;
const PLAYHEAD_HIT_H = 16;
// Phase 3B: an empty-lane press only becomes a create-drag once the pointer has moved DRAG_THRESHOLD_PX
// screen pixels horizontally; below it, it is a plain click. MANUAL-04: a press on a region or a resize handle
// only becomes a move / resize past the same distance (passedDragThreshold); below it nothing moves.
// Phase 3B: Play with the shared playhead this close to the end restarts from 0.
const END_RESTART_SEC = 0.25;
// Phase 3C: tolerance for "these two same-lane times are the same instant"
// (touching regions, A.end == B.start, must stay legal despite float noise).
const REGION_EPS = 1e-9;
const SPEAKER_TRACK_IDS = new Set(["speaker_1", "speaker_2", "speaker_3", "speaker_4"]);

// --- Phase 2C: Delete/Suppr editing context -------------------------------------
// The node whose speaker canvas was most recently pointer-down'd on. A
// single module-level window "keydown" listener (registered once, below)
// uses this to scope Delete/Suppr to "the editor the user was just
// interacting with", without installing a per-node or overly broad global
// handler, and without ever touching ComfyUI's own Delete-to-remove-node
// behavior (that keydown listener runs in the capture phase and only calls
// stopPropagation when it actually deletes a region).
let _nexustoolsActiveNode = null;

// MANUAL-02/03: the Speaker whose Manual editor the user is working in RIGHT NOW -- set by a press in its lanes, its Start / End fields or its
// Manual Selection / Clear Regions controls, and cleared by any other press on the page. Only this editor may take Ctrl+Z / Ctrl+Shift+Z /
// Ctrl+Y / Ctrl+C / Ctrl+X / Ctrl+V away from ComfyUI (see the keydown listener), so the graph's own shortcuts work everywhere else.
// ComfyUI's own graph Undo cannot be vetoed by an extension listener (its capture listener is registered first and acts a frame later), but
// it stands aside while an input has the keyboard focus. So a press in a Manual editor gives the editor the focus -- an invisible read-only
// input of its own (node._nexustoolsKeySink) -- and any press elsewhere takes it back: ComfyUI's Undo never reloads the graph (and with it the
// Speaker's result) from inside a Manual editor, and works as always everywhere else. In Automatic the editor takes no focus at all.
let _nexustoolsEditorFocus = null;
window.addEventListener(
	"pointerdown",
	() => {
		const sink = _nexustoolsEditorFocus && _nexustoolsEditorFocus._nexustoolsKeySink;
		_nexustoolsEditorFocus = null;
		if (sink && document.activeElement === sink) sink.blur();
	},
	true // capture: runs before the editor's own handler, which takes the focus again for a press inside it
);

function focusManualEditor(node) {
	_nexustoolsEditorFocus = node;
	const sink = node._nexustoolsKeySink;
	if (!sink || !isManualMode(node)) return;
	sink.focus({ preventScroll: true });
	// the canvas / renderer may move the focus again while this press is still being handled: take it back once it is over
	setTimeout(() => {
		if (_nexustoolsEditorFocus === node && isManualMode(node) && document.activeElement !== sink) sink.focus({ preventScroll: true });
	}, 0);
}

function _nexustoolsIsTypingTarget(target) {
	if (!target) return false;
	if (target.dataset && target.dataset.nexustoolsKeySink) return false; // the Manual editor's own focus: not a text field
	const tag = target.tagName;
	if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
	if (target.isContentEditable) return true;
	return false;
}

const UI_FONT = "'Segoe UI', system-ui, sans-serif";
// Inline SVG (fill = currentColor) rather than text glyphs: U+25B6 renders as
// a color emoji on some platforms, and SVG stays crisp at any zoom.
const PLAY_ICON_SVG = '<svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><path d="M1 0.6 8.2 5 1 9.4Z" fill="currentColor"/></svg>';
const PAUSE_ICON_SVG ='<svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><rect x="1" y="0.8" width="2.4" height="8.4" rx="0.5" fill="currentColor"/><rect x="5.6" y="0.8" width="2.4" height="8.4" rx="0.5" fill="currentColor"/></svg>';

const EDITOR_BORDER = "#4a4a4a";
const EDITOR_BORDER_FOCUS = "#8ab4ff";
const EDITOR_BORDER_REJECT = "#ff6b6b";
const EDITOR_BORDER_NORMALIZED = "#ffc857";
const EDITOR_TEXT = "#e6e6e6";
const EDITOR_TEXT_READONLY = "#8a8a8a";
const EDITOR_READONLY_TITLE = "Read-only in Automatic – turn Manual Selection ON to edit";

// "Start [ 0.630 ] s  End [ 4.200 ] s" -- two plain text inputs (not type=number:
// no spinner, no wheel-edits, no locale surprises); parsing/validation is ours.
function createRegionEditor() {
	const box = document.createElement("div");
	box.style.cssText = "display:none;align-items:center;gap:3px;flex:none;color:#9a9a9a;font-size:10px;line-height:1;";
	const mkText = (t) => {
		const el = document.createElement("span");
		el.textContent = t;
		return el;
	};
	const mkInput = (title) => {
		const el = document.createElement("input");
		el.type = "text";
		el.inputMode = "decimal";
		el.spellcheck = false;
		el.autocomplete = "off";
		el.title = title;
		el._nxEditTitle = title; // restored when the field leaves read-only (see syncRegionEditor)
		el.setAttribute("aria-label", title);
		el.style.cssText =
			`width:50px;height:12px;box-sizing:border-box;margin:0;padding:0 3px;border:1px solid ${EDITOR_BORDER};border-radius:2px;` +
			`background:#242424;color:${EDITOR_TEXT};font:10px/10px ${UI_FONT};font-variant-numeric:tabular-nums;text-align:right;outline:none;`;
		return el;
	};
	const startInput = mkInput("Region start in seconds (Enter = apply, Esc = cancel)");
	const endInput = mkInput("Region end in seconds (Enter = apply, Esc = cancel)");
	box.appendChild(mkText("Start"));
	box.appendChild(startInput);
	box.appendChild(mkText("s"));
	const endLabel = mkText("End");
	endLabel.style.marginLeft = "3px";
	box.appendChild(endLabel);
	box.appendChild(endInput);
	box.appendChild(mkText("s"));
	return { box, startInput, endInput };
}

// Each lane: a slim header (dot + label on the left, live region readout on
// the right) directly above its own full-width canvas -- the label sits with
// the waveform it names instead of in a detached side column -- plus a single
// time axis row under the last lane.
function createWaveformSection(appearance) {
	const wrapper = document.createElement("div");
	wrapper.style.cssText =
		"display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;" +
		`min-height:${wrapperMinHeight(appearance.heights, appearance.gap)}px;gap:${appearance.gap}px;background:#111;border-radius:4px;` +
		`padding:${WRAPPER_PADDING}px;overflow:hidden;font-family:${UI_FONT};`;

	const rows = TRACK_DEFS.map((def) => {
		const isSpeaker = isSpeakerDef(def);
		const region = isSpeaker ? appearance.palette[def.speaker] : null; // this node's own palette entry
		const canvasMinH = laneCanvasMinH(def, appearance.heights);
		const laneColor = isSpeaker ? region.dot : appearance.stems[def.id];

		const row = document.createElement("div");
		// flex-basis 0 + min-height: the lane's height comes from the flex
		// line alone (speaker lanes get a bigger share when the node is made
		// taller), never from the canvas's own intrinsic size.
		row.style.cssText =
			`display:flex;flex-direction:column;gap:${LANE_INNER_GAP}px;min-height:${LANE_HEADER_H + LANE_INNER_GAP + canvasMinH}px;` +
			`flex:${isSpeaker ? 3 : 2} 1 0;min-width:0;`;

		const header = document.createElement("div");
		header.style.cssText =
			`display:flex;align-items:center;justify-content:space-between;gap:6px;height:${LANE_HEADER_H}px;` +
			"flex:none;white-space:nowrap;overflow:hidden;font-size:11px;line-height:1;";
		const label = document.createElement("div");
		label.style.cssText = "display:flex;align-items:center;gap:4px;min-width:0;";
		// Phase 2F: compact full-track Play/Pause (replaces the color dot;
		// the glyph carries the lane color). Wired in attachPlayButton().
		const playBtn = document.createElement("button");
		playBtn.type = "button";
		playBtn.title = `Play / pause ${def.label} (full track)`;
		playBtn.style.cssText =
			`flex:none;width:16px;height:14px;padding:0;margin:0;border:0;border-radius:3px;background:transparent;` +
			`color:${laneColor};display:flex;align-items:center;justify-content:center;cursor:pointer;`;
		playBtn.innerHTML = PLAY_ICON_SVG;
		const text = document.createElement("span");
		text.textContent = def.label;
		text.style.cssText = `color:${laneColor};font-weight:${isSpeaker ? 600 : 500};`;
		label.appendChild(playBtn);
		label.appendChild(text);
		// Phase 3B: speaker lanes get a compact numeric Start/End editor that is
		// only shown while one of THEIR regions is selected (see
		// syncRegionEditor); the other lanes keep an empty span.
		const editor = isSpeaker ? createRegionEditor() : null;
		header.appendChild(label);
		header.appendChild(editor ? editor.box : document.createElement("span"));
		const canvas = document.createElement("canvas");
		// No canvas width/height ATTRIBUTES are ever used for layout; the CSS box
		// below is authoritative and drawLane() sizes the backing store from it.
		canvas.style.cssText =
			`display:block;width:100%;flex:1 1 0;min-height:${canvasMinH}px;background:${CANVAS_BG};` +
			"border-radius:3px;box-shadow:0 0 0 1px #2b2b2b;touch-action:none;";

		row.appendChild(header);
		row.appendChild(canvas);
		return { id: def.id, speaker: def.speaker, region, wave: isSpeaker ? null : appearance.stems[def.id], row, canvas, editor, playBtn, nameEl: text, playState: "play" };
	});

	const axis = document.createElement("div");
	axis.style.cssText =
		`display:flex;justify-content:space-between;align-items:center;height:${AXIS_H}px;flex:none;` +
		"font-size:10px;color:#7d7d7d;font-variant-numeric:tabular-nums;padding:0 1px;";
	const axisLeft = document.createElement("span");
	const axisRight = document.createElement("span");
	// Phase 3A: short mode/status hint between the two time labels.
	const axisMid = document.createElement("span");
	axisMid.style.cssText = "flex:1 1 auto;min-width:0;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 8px;";
	axis.appendChild(axisLeft);
	axis.appendChild(axisMid);
	axis.appendChild(axisRight);

	rows.forEach((r) => wrapper.appendChild(r.row));
	wrapper.appendChild(axis);
	// MANUAL-02: the Manual editor's keyboard focus (see focusManualEditor). An invisible read-only input: no caret, no on-screen keyboard.
	const keySink = document.createElement("input");
	keySink.readOnly = true;
	keySink.tabIndex = -1;
	keySink.setAttribute("inputmode", "none");
	keySink.setAttribute("aria-hidden", "true");
	keySink.dataset.nexustoolsKeySink = "1";
	keySink.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;border:0;padding:0;margin:0;";
	wrapper.appendChild(keySink);
	return { wrapper, rows, axisLeft, axisRight, axisMid, keySink };
}

// The time row's clock, to the tenth: "0:12.3", "2:04.7", "1:02:03.4" (hours past an hour, never 62 minutes).
function formatSeconds(sec) {
	const tenths = Math.round(Math.max(0, sec) * 10);
	const s = Math.floor(tenths / 10);
	const pad = (n) => String(n).padStart(2, "0");
	const clock = s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}` : `${Math.floor(s / 60)}`;
	return `${clock}:${pad(s % 60)}.${tenths % 10}`;
}

// --- Phase 2A: one consistent seconds <-> pixel conversion --------------------
// Every place that needs to go from a region's time (seconds) to a canvas x
// coordinate, or back, goes through these two functions. Region state itself
// is always stored in seconds (never pixels), so a node/canvas resize only
// changes what these two functions return -- never the stored start/end.

function pixelForTime(timeSec, durationSec, widthPx) {
	return durationSec > 0 ? (timeSec / durationSec) * widthPx : 0;
}

function timeForPixel(xPx, durationSec, widthPx) {
	return widthPx > 0 ? (xPx / widthPx) * durationSec : 0;
}

function clamp(value, lo, hi) {
	return Math.max(lo, Math.min(hi, value));
}

// Pixel-space hit test. A region's true start/end (seconds) never change, but
// one narrower than MIN_REGION_HIT_PX on screen still gets a MIN_REGION_HIT_PX
// wide interactive body centered on it, so short diarization regions stay
// selectable/hoverable. Last-in-array is drawn topmost; hit-test topmost-first
// so overlapping regions resolve the same way visually and interactively.
function findRegionAtPixel(regions, xPx, durationSec, widthPx) {
	for (let i = regions.length - 1; i >= 0; i--) {
		const r = regions[i];
		const x0 = pixelForTime(r.start, durationSec, widthPx);
		const x1 = pixelForTime(r.end, durationSec, widthPx);
		const pad = Math.max(0, (MIN_REGION_HIT_PX - (x1 - x0)) / 2);
		if (xPx >= x0 - pad && xPx <= x1 + pad) return r;
	}
	return null;
}

// Handle zones are forgiving and biased OUTWARD (HANDLE_HIT_PX outside the
// edge) but only reach at most a third of the region inward, so the body of a
// short selected region stays grabbable for a move instead of being swallowed
// entirely by its two handles. If both zones cover the pointer, the nearer
// edge wins.
function hitTestHandle(region, xPx, durationSec, widthPx) {
	const x0 = pixelForTime(region.start, durationSec, widthPx);
	const x1 = pixelForTime(region.end, durationSec, widthPx);
	const inner = Math.min(HANDLE_HIT_PX, Math.max(0, (x1 - x0) / 3));
	const inStart = xPx >= x0 - HANDLE_HIT_PX && xPx <= x0 + inner;
	const inEnd = xPx >= x1 - inner && xPx <= x1 + HANDLE_HIT_PX;
	if (inStart && inEnd) return Math.abs(xPx - x0) <= Math.abs(xPx - x1) ? "start" : "end";
	if (inStart) return "start";
	if (inEnd) return "end";
	return null;
}

// --- Phase 2A: editable region state -------------------------------------------
// Seeded fresh from each backend result's final, already-post-processed
// segments (never reconstructed from waveform amplitude). A frontend-local
// id (lane + index + random suffix) is enough identity for this phase --
// no change to segments_info, no persistent id scheme.

let _nexustoolsRegionIdCounter = 0;

function buildEditableRegions(tracks) {
	const map = {};
	for (const t of tracks || []) {
		if (!SPEAKER_TRACK_IDS.has(t.id)) continue;
		map[t.id] = (t.regions || []).map((r) => ({
			id: `${t.id}-${_nexustoolsRegionIdCounter++}`,
			start: r.start_sec,
			end: r.end_sec,
		}));
	}
	return map;
}

// Applies a fresh result payload (real execution or Phase 1 cache-restore):
// resets waveform data and discards any transient visual edits/selection,
// per Phase 2A rule 8 ("a genuine new execution replaces edited visual
// regions"). Also stores the fresh provenance token for a future commit,
// and clears the hidden commit widget unless THIS result is itself what a
// committed edit produced (payload.source === "edited") -- see the
// module-level comment for why.
//
// Phase 4B-0: the node is an OUTPUT node, so ComfyUI re-emits its cached UI on
// every cache hit (an identical Queue, or a partial run up to this node) and the
// /history fallback below can deliver the same result a second time moments
// later. Re-applying a result that is ALREADY displayed would stop playback,
// clear the selection and drop the decoded audio for nothing -- measured, not
// assumed -- so an identical payload is a no-op. A genuinely new execution always
// carries new random temp preview filenames, so it can never look identical.
function _payloadKey(payload) {
	return [
		payload.provenance || "",
		payload.source || "",
		String(payload.committed_applied),
		(payload.preview_audio && payload.preview_audio.filename) || "",
		JSON.stringify(payload.preview_tracks || null),
	].join("|");
}

function applyFreshTracks(node, payload) {
	const key = _payloadKey(payload);
	if (node._nexustoolsTracks && node._nexustoolsPayloadKey === key) return;
	showResult(node, payload, key);
	// Keep the hidden commit widget only if the committed edit was actually
	// APPLIED to this result (Phase 3A: python reports it explicitly, since a
	// manual result is "manual" whether or not a commit was applied); an
	// older payload without the field falls back to the Phase 2B rule.
	const commitApplied = payload.committed_applied ?? payload.source === "edited";
	if (!commitApplied && node._nexustoolsCommitWidget) {
		node._nexustoolsCommitWidget.value = "";
	}
	node._nexustoolsRedraw?.();
	redrawCheckpointBlock(node); // Phase 4C: Continue / Regenerate availability depends on there being a result
}

// A workflow tab switch rebuilds every node from the saved workflow, then ComfyUI hands the tab's last outputs back
// (ChangeTracker.restore -> app.nodeOutputs -> the onNodeOutputsUpdated hook below); no "executed" is replayed. This shows that result
// again WITHOUT touching a widget: when the committed regions (nexustools_edited_regions, saved with the workflow) belong to it, they are
// what the editor showed -- Manual edits included -- so they replace the payload's regions, and the workflow is never modified.
function restoreResult(node, payload) {
	if (node._nexustoolsTracks) return; // something is displayed already: a real result always wins
	// a Run that finished while this tab was not on screen: nothing has displayed its result yet, so it is applied as the new result it is
	if (_unseenBaselines.delete(node._nexustoolsBaseline)) {
		applyFreshTracks(node, payload);
		return;
	}
	showResult(node, payload, _payloadKey(payload));
	const commit = committedRegionsFor(node._nexustoolsCommitWidget && node._nexustoolsCommitWidget.value, payload);
	if (commit) {
		node._nexustoolsEditableRegions = buildEditableRegions(commit.tracks);
		node._nexustoolsProvenance = commit.provenance;
		if (commit.manual) node._nexustoolsResultSource = "manual";
		if (commit.manual) node._nexustoolsModelSlot = committedModelSlot(node);
		node._nexustoolsPayloadKey = null; // as in adoptRegionsForManual: the screen is not the payload as delivered, so the next result replaces it
		resetEditHistory(node);
	}
	node._nexustoolsRedraw?.();
	redrawCheckpointBlock(node);
}

// The display state of one result payload (shared by a fresh result and a restored one). Callers repaint.
function showResult(node, payload, key) {
	node._nexustoolsPayloadKey = key;
	const prevDuration = getTimelineDuration(node);
	node._nexustoolsTracks = payload.tracks;
	node._nexustoolsEditableRegions = buildEditableRegions(payload.tracks);
	node._nexustoolsSelection = null;
	node._nexustoolsDrag = null;
	// MANUAL-02/03: a new result is a new editing base -- Undo can never bring back regions of an earlier result, and a region copied from it
	// is not pasted into this one
	resetEditHistory(node);
	node._nexustoolsClipboard = null;
	node._nexustoolsProvenance = payload.provenance || "";
	// Phase 3C: the MANUAL-mode source token for this same audio, computed by
	// python (never re-derived in JS). It is what lets the displayed regions be
	// adopted into Manual Selection without another Queue. A manual result's own
	// provenance already is that token; an older payload without the field
	// simply cannot be adopted (editing waits for the next Queue, as before).
	node._nexustoolsManualProvenance = payload.manual_provenance || (payload.source === "manual" ? payload.provenance || "" : "");
	// Which mode produced the DISPLAYED result ("automatic" | "edited" |
	// "manual"); editing is only allowed while it matches the current mode
	// toggle (see canEditRegions).
	node._nexustoolsResultSource = payload.source || "automatic";
	// the diarization model these regions come from: the automatic result's own; a Manual result's is the one its commit came from
	node._nexustoolsModelSlot = payload.model_slot || (payload.source === "manual" ? committedModelSlot(node) : null);
	// Phase 2D: a genuine new result invalidates whatever was previously
	// playing/decoded -- the vocals content a region's numbers would loop
	// from may have changed even when the numbers themselves happen to
	// coincide, so stop any loop and drop the cached decoded buffer; the
	// next hover lazily re-fetches/decodes from the fresh preview_audio URL.
	setActiveLoopRegion(node, null);
	node._nexustoolsPreviewBufferPromise = null;
	node._nexustoolsPreviewUrl = _resourceURLForPreviewAudio(payload.preview_audio);
	node._nexustoolsReplayFiles = _replayFiles(payload);
	// Phase 2F: the full-track previews belong to THIS result only. Stop
	// whatever full-track playback existed, drop every cached decoded lane
	// buffer, and adopt the fresh per-lane pointers -- so a play after an
	// edit-and-Queue can never sound like the pre-edit output.
	stopFullTrack(node);
	node._nexustoolsTrackBuffers = new Map();
	node._nexustoolsSpeakerBuf = null; // Phase 4B.2: the derived speaker preview belongs to the previous vocals
	node._nexustoolsPreviewTracks = _previewTrackMap(payload.preview_tracks);
	// Phase 3B: the shared playhead survives a re-Queue of the same audio, but a
	// timeline of a different length (source changed) starts over at 0.
	if (Math.abs(getTimelineDuration(node) - prevDuration) > 0.001) {
		node._nexustoolsCursorSec = 0;
		node._nexustoolsCursorShown = false;
	}
}

// --- Phase 3A/3C: Manual Selection mode ------------------------------------------
// The mode lives in a normal schema-backed BOOLEAN widget (MANUAL_WIDGET_NAME),
// so python sees a real true/false, it is part of the cache signature, and it is
// saved with the workflow. It is the ONLY source of truth for the mode: nothing
// here keeps a second copy. Everything else is transient editor state.
// Phase 4C.3: the widget is frontend-controlled -- hidden and socketless -- and flipped
// by the Manual Selection button of the checkpoint block (toggleManual). Nothing can
// drive it from outside any more.

// Phase 4C / 4C.3: the internal widgets (nexustools_edited_regions, manual_selection) must
// not be connectable SOCKETS. Python declares both `socketless` (the supported V3 flag,
// honoured by the Vue renderer), but the classic canvas still adds an input socket for
// each widget. Removing those input entries is what makes them socketless here: the
// widgets themselves, their values, the prompt and the cache key are untouched.
// ComfyUI's configure() re-adds saved inputs the definition does not list, so a
// workflow saved before this change brings the entries back -- a stale Boolean link to
// manual_selection included; removeInput drops that link together with its entry.
// Both entries were the LAST inputs, so no other input changes index. This therefore
// also runs after loading.
// Phase 5C: the same cleanup covers the three model inputs an older Speaker Diarization
// had (LEGACY_MODEL_INPUTS): a workflow saved before 5C re-adds them as ghost sockets, with their
// links to the old Load Diarization Model; removeInput drops those links with the entries, and the
// node then simply asks for the new Diarization Models Loader (Manual keeps working without one).
const INTERNAL_INPUTS = [EDITED_REGIONS_WIDGET_NAME, MANUAL_WIDGET_NAME, MIN_REGION_WIDGET_NAME, "workflow_id", ...LEGACY_MODEL_INPUTS, ...LEGACY_INPUTS];

// A LINKED entry can only be removed cleanly once the node at the other end of its link has been
// CONFIGURED: removeInput -> disconnectInput bails out (leaving the link record in the graph and the
// input's link id lost) when the origin's output does not list the link yet -- which is the case while a
// workflow is loading and the origin node comes later in the file (it exists, but configure() has not
// restored its outputs). Such an entry is left for the extension's afterConfigureGraph pass (every node is
// configured by then), which runs this again.
function _originLoaded(node, linkId) {
	const link = node.graph?.links?.get?.(linkId) ?? node.graph?.links?.[linkId];
	if (!link) return true; // no link record: nothing to leave behind
	const origin = node.graph.getNodeById(link.origin_id);
	const out = origin && origin.outputs && origin.outputs[link.origin_slot];
	return !!(out && Array.isArray(out.links) && out.links.includes(linkId));
}

function dropInternalSockets(node) {
	if (!node.inputs) return false;
	const removable = (i) => INTERNAL_INPUTS.includes(i.name) && (i.link == null || _originLoaded(node, i.link));
	const find = () => node.inputs.findIndex(removable);
	let dropped = false;
	for (let n = 0, idx = find(); idx >= 0 && n < INTERNAL_INPUTS.length; n++, idx = find()) {
		node.removeInput(idx);
		dropped = true;
	}
	return dropped;
}

// The saved Minimum Region Duration -> the Speaker's min_duration_on_ms input. Written only when it differs, so a node that already matches
// (every node being loaded) is never touched.
function syncMinimumRegionWidget(node) {
	const widget = node.widgets?.find((w) => w.name === MIN_REGION_WIDGET_NAME);
	const value = readSpeakerSettings(node.properties).diarization.minimum_region_duration_ms;
	if (widget && widget.value !== value) widget.value = value;
}

function isManualMode(node) {
	const w = node.widgets?.find((x) => x.name === MANUAL_WIDGET_NAME);
	return !!(w && w.value);
}

// Phase 4B.2: AUTOMATIC IS READ-ONLY. Only Manual Selection edits regions, and
// only against state that matches the mode: the commit carries a source token,
// python rejects one from the other mode, and a silently rejected edit would lose
// the user's work. So editing needs the mode to be Manual (the widget) AND
// manual-state regions on screen (a manual result, or displayed regions
// adopted into manual by adoptRegionsForManual). An automatic/edited result --
// whatever the toggle says -- can be inspected and played but never modified;
// turning Manual ON adopts it and makes it editable immediately.
function canEditRegions(node) {
	return !!node._nexustoolsTracks && node._nexustoolsResultSource === "manual" && isManualMode(node);
}

function _emptyRegionMap() {
	return { speaker_1: [], speaker_2: [], speaker_3: [], speaker_4: [] };
}

// Automatic -> Manual, WITHOUT destroying anything: the regions on screen (fresh,
// edited or cache-restored) are kept exactly as they are and become the manual
// starting state. Only the source token changes -- to the manual token python
// computed for this same audio -- and the state is committed through the normal
// commit widget, so a Queue right now renders exactly these regions. No Queue is
// needed for editing to be live. If there is nothing displayed yet, manual just
// starts empty at the first result; if the displayed payload predates the token
// (older python) it cannot be adopted safely and editing waits for the next Queue.
function adoptRegionsForManual(node) {
	if (!node._nexustoolsTracks) return;
	if (node._nexustoolsResultSource === "manual") return; // already manual state (e.g. ON -> OFF -> ON)
	const token = node._nexustoolsManualProvenance;
	if (!token || !node._nexustoolsCommitWidget) return;
	node._nexustoolsProvenance = token;
	node._nexustoolsResultSource = "manual";
	// The screen no longer shows any backend payload as it was delivered, so no incoming
	// payload may be skipped as "identical to what is displayed" (applyFreshTracks): the
	// next result -- even a cached, byte-identical Automatic one -- must replace it.
	node._nexustoolsPayloadKey = null;
	resetEditHistory(node); // the adopted regions are where Manual editing starts: Undo stops here
	commitEditedRegions(node);
}

// Regenerate while Manual is ON: Regenerate is the Automatic checkpoint, so it
// leaves local Manual behind for this Run -- manual_selection -> false and the manual
// commit is dropped (the changed automatic parameters are kept; old manual regions are
// not resurrected: the displayed Manual view is replaced by the Automatic result). The
// previous values are returned so a Regenerate that never produces a Speaker result can
// put the user's manual work back (restoreLocalManual) -- otherwise the regions would
// stay on screen with nothing committed and the next Manual Queue would run empty.
function abandonLocalManual(node) {
	const widget = node.widgets?.find((w) => w.name === MANUAL_WIDGET_NAME);
	if (!widget || !widget.value) return null;
	const commit = node._nexustoolsCommitWidget;
	const rollback = { commit: commit ? commit.value : "", promptId: null };
	widget.value = false;
	if (commit) commit.value = "";
	node._nexustoolsPayloadKey = null; // the Automatic result must replace the manual view even if it was displayed before
	onManualToggled(node); // Manual is OFF now: selection / drag / number fields drop out of edit mode
	return rollback;
}

function restoreLocalManual(node, rollback) {
	const widget = node.widgets?.find((w) => w.name === MANUAL_WIDGET_NAME);
	const commit = node._nexustoolsCommitWidget;
	// only if nothing has touched the toggle since (the user may have flipped it meanwhile)
	if (!widget || widget.value || (commit && commit.value)) return;
	widget.value = true;
	if (commit) commit.value = rollback.commit;
	node._nexustoolsRedraw?.();
	redrawCheckpointBlock(node);
}

// --- A diarization model selected after the Manual regions' own one ------------------------------------------------------------------
// Manual regions remember the model of the automatic result they were adopted from (the commit's `model`, saved with them). While that
// model is still the selected one, a Run renders them; once another one is selected, a normal Run diarizes with it, Pass or Pause: the
// switch Regenerate makes (abandonLocalManual), just before the Run's prompt is built, with the same rollback -- Manual and its regions
// come back when this Speaker produces no result. Continue never runs a model, and changing the selection alone never touches the regions.
const _commitModels = { value: null, model: null }; // the last commit read (the redraw asks every frame)
function committedModelSlot(node) {
	const value = node._nexustoolsCommitWidget ? String(node._nexustoolsCommitWidget.value || "") : "";
	if (value !== _commitModels.value) {
		let model = null;
		try {
			model = value ? JSON.parse(value).model ?? null : null;
		} catch (e) {
			model = null;
		}
		Object.assign(_commitModels, { value, model: typeof model === "string" ? model : null });
	}
	return _commitModels.model;
}

// The model the Speaker's Diarization Models Loader has selected (its one enabled switch, "a".."d"), or null when it cannot be told.
function selectedModelSlot(node) {
	const graph = node.graph;
	const linkOf = (id) => (id == null ? null : (graph?.links?.get?.(id) ?? graph?.links?.[id]));
	let origin = linkOf(node.inputs?.find((i) => i.name === "diarization_models")?.link);
	origin = origin && graph.getNodeById(origin.origin_id);
	while (origin?.type === "Reroute") {
		const link = linkOf(origin.inputs?.[0]?.link);
		origin = link && graph.getNodeById(link.origin_id);
	}
	if (origin?.type !== MODELS_LOADER || origin.mode !== 0) return null;
	const on = ["a", "b", "c", "d"].filter((slot) => origin.widgets?.find((w) => w.name === `enable_${slot}`)?.value === true);
	return on.length === 1 ? on[0] : null;
}

function pendingModelChange(node) {
	if (!isManualMode(node)) return false;
	const from = committedModelSlot(node);
	const selected = from && selectedModelSlot(node);
	return !!selected && selected !== from;
}

function applyPendingModel(node) {
	if (node.mode === 2 || node.mode === 4 || node._nexustoolsRollback || !pendingModelChange(node)) return; // muted / bypassed: it does not run
	const rollback = abandonLocalManual(node);
	if (rollback) node._nexustoolsRollback = { ...rollback, run: true };
}

// A Run that never reached the server with this Speaker (refused, the prompt not built): its Manual comes back at once. One accepted keeps
// its rollback until it ends (_cpPromote / the end of the run decide, as for Regenerate).
function settleRunRollbacks() {
	for (const node of app.graph?._nodes ?? []) {
		const rb = node.type === TARGET_NODE ? node._nexustoolsRollback : null;
		if (rb && rb.run && !rb.promptId) {
			node._nexustoolsRollback = null;
			restoreLocalManual(node, rb);
		}
	}
}

// The user flipped the toggle. Never a reset: turning it ON adopts what is
// displayed; turning it OFF keeps the manual regions on screen (locked, since
// they cannot be committed as automatic edits) until the next Queue produces the
// automatic result -- which replaces them, as any fresh result does. Regions are
// only ever removed by the explicit Clear Regions button.
function onManualToggled(node) {
	blurRegionEditors(node);
	if (isManualMode(node)) adoptRegionsForManual(node);
	if (!canEditRegions(node)) {
		node._nexustoolsSelection = null;
		node._nexustoolsDrag = null;
	}
	redrawCheckpointBlock(node);
	node._nexustoolsRedraw?.();
}

// Clear Regions is a Manual Selection operation, available whenever the editor is
// live in manual mode.
function clearRegionsAvailable(node) {
	return canEditRegions(node);
}

// The one deliberate "start again": all four speaker lanes emptied, committed
// through the same commit path as every other edit. Touches nothing else --
// vocals/non_vocals, the source, models, the playhead and the Manual toggle
// itself are untouched, and it never queues.
function clearAllRegions(node) {
	if (!clearRegionsAvailable(node)) return false;
	blurRegionEditors(node);
	setActiveLoopRegion(node, null); // a running loop would point at a region that is about to vanish
	node._nexustoolsEditableRegions = _emptyRegionMap();
	node._nexustoolsSelection = null;
	node._nexustoolsDrag = null;
	node._nexustoolsRedraw?.();
	commitUserEdit(node); // ONE undo step: Ctrl+Z brings every lane back
	return true;
}

// The Manual Selection button of the checkpoint block flips the real widget and lets the
// editor follow through the same callback a widget click always used (onManualToggled):
// ON adopts the displayed regions -- no Queue -- and OFF keeps the manual regions on
// screen, locked, until the next result. It is never disabled: it can always be flipped. Its color (while on) and Clear Regions' are the
// node's own (appearance.button_colors); its icon is Lucide's mouse-pointer-2 (ISC), Clear Regions' the waveforms' eraser.
const MANUAL_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/></svg>';
const MANUAL_ON_BORDER = "#3fd08e";

function toggleManual(node) {
	const widget = node.widgets?.find((w) => w.name === MANUAL_WIDGET_NAME);
	if (!widget) return;
	widget.value = !widget.value;
	if (widget.callback) widget.callback(widget.value);
	markWorkflowChanged();
}

function isVueNodesEnabled() {
	try {
		return vueNodesEnabled(app);
	} catch (e) {
		return false;
	}
}

function showToast(detail) {
	const toast = app.extensionManager && app.extensionManager.toast;
	if (toast && typeof toast.add === "function") toast.add({ severity: "warn", summary: "NexusTools", detail, life: 7000 });
	else console.warn("[NexusTools]", detail);
}

// --- Phase 2D: region-hover loop playback --------------------------------------
// One AudioContext per node instance (created lazily on the user's first
// pointerdown anywhere in this node's editor -- see ensureAudioContext()),
// one decoded AudioBuffer per execution result (cached until showResult
// above invalidates it), and at most one live AudioBufferSourceNode at a
// time (stopLoop() always stops the previous one before a new one starts).

// The result's own vocals / non_vocals preview files (bare names in ComfyUI's temp folder) and whether python found them unclipped when it wrote
// them (payload.preview_audio_safe; an older payload without it is not safe): a result with no Continue checkpoint -- a Pass run -- renders
// its Manual regions onto them (see manualContinueSource).
function _replayFiles(payload) {
	const vocals = payload.preview_audio;
	const nonVocals = payload.preview_tracks && payload.preview_tracks.non_vocals;
	const inTemp = (info) => info && info.filename && (info.type || "temp") === "temp" && !info.subfolder;
	if (!inTemp(vocals) || !inTemp(nonVocals)) return null;
	const files = { vocals: vocals.filename, non_vocals: nonVocals.filename, safe: payload.preview_audio_safe === true };
	return files;
}

function _resourceURLForPreviewAudio(info) {
	if (!info || !info.filename) return null;
	const params = new URLSearchParams({ filename: info.filename, type: info.type || "temp", subfolder: info.subfolder || "" });
	return api.apiURL(`/view?${params.toString()}`);
}

function ensureAudioContext(node) {
	if (!node._nexustoolsAudioCtx) {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return null;
		node._nexustoolsAudioCtx = new Ctx();
	}
	if (node._nexustoolsAudioCtx.state === "suspended") {
		// Only succeeds inside a real user-gesture call stack (browser
		// autoplay policy); a rejection here just means it wasn't one --
		// startLoop() re-checks ctx.state before ever playing anything.
		node._nexustoolsAudioCtx.resume().catch(() => {});
	}
	return node._nexustoolsAudioCtx;
}

// Called from every real pointerdown in the editor. Unlocks/resumes the
// AudioContext (the "audio armed" gesture), and if a region was already the
// hover target while the context was still suspended (so nothing started),
// starts its loop now that the context is running.
function armAudio(node) {
	const ctx = ensureAudioContext(node);
	if (!ctx || ctx.state === "running") return;
	ctx.resume().then(() => {
		const active = node._nexustoolsActiveLoopRegion;
		if (active && !node._nexustoolsLoop) startLoop(node, active.trackId, active.regionId);
	}).catch(() => {});
}

function stopLoop(node) {
	const loop = node._nexustoolsLoop;
	if (!loop) return;
	try {
		loop.sourceNode.stop();
	} catch (e) {
		// already stopped/never started -- nothing to clean up
	}
	try {
		loop.sourceNode.disconnect();
	} catch (e) {
		// already disconnected -- nothing to clean up
	}
	node._nexustoolsLoop = null;
	if (canEditRegions(node)) redrawAll(node, true); // its local playhead goes with it
}

// Fetches + decodes the current execution's vocals preview exactly once;
// concurrent/later hovers reuse the same in-flight or resolved promise
// instead of re-fetching. Cleared by showResult() on every new result.
function getPreviewBuffer(node) {
	if (!node._nexustoolsPreviewUrl || !node._nexustoolsAudioCtx) return Promise.resolve(null);
	if (node._nexustoolsPreviewBufferPromise) return node._nexustoolsPreviewBufferPromise;
	const ctx = node._nexustoolsAudioCtx;
	// A failure (e.g. ComfyUI already purged the temp preview file behind a
	// cache-restored result) is remembered as a resolved-null promise until
	// the next real result replaces the URL, so hovering never re-fetches or
	// re-warns on every pointermove. Re-executing regenerates the file.
	node._nexustoolsPreviewBufferPromise = fetch(node._nexustoolsPreviewUrl)
		.then((res) => {
			if (!res.ok) throw new Error(`preview audio unavailable (HTTP ${res.status})`);
			return res.arrayBuffer();
		})
		.then((arr) => ctx.decodeAudioData(arr))
		.catch((e) => {
			console.warn("[NexusTools] region preview audio unavailable; re-run to regenerate it:", e);
			return null;
		});
	return node._nexustoolsPreviewBufferPromise;
}

// Starts (or re-targets) the loop for one region. Async because fetch/decode
// may not have happened yet; re-validates against the CURRENT active target
// and CURRENT region bounds once the buffer is ready, so a fast hover-away
// (or delete) while decoding never starts audio for a region that is no
// longer relevant.
async function startLoop(node, trackId, regionId) {
	const ctx = ensureAudioContext(node);
	if (!ctx) return;
	if (ctx.state === "suspended") {
		// resume() is async; give it a moment when the browser allows it. A
		// policy-blocked resume can stay pending forever, hence the timeout.
		await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 250))]);
	}
	if (ctx.state !== "running") return; // no user gesture yet -- real browser autoplay limit, not a bug (armAudio retries on the next click)
	const buffer = await getPreviewBuffer(node);
	if (!buffer) return;

	const active = node._nexustoolsActiveLoopRegion;
	if (!active || active.trackId !== trackId || active.regionId !== regionId) return; // superseded while decoding
	const regions = node._nexustoolsEditableRegions[trackId];
	const region = regions && regions.find((r) => r.id === regionId);
	if (!region) return; // deleted while decoding

	stopFullTrack(node); // Phase 2F: the region loop takes ownership from any full-track playback
	stopLoop(node); // only one loop plays at a time
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	source.loop = true;
	const start = clamp(region.start, 0, buffer.duration);
	const end = clamp(Math.max(region.end, start + 0.001), start + 0.001, buffer.duration);
	source.loopStart = start;
	source.loopEnd = end;
	source.connect(ctx.destination);
	try {
		source.start(0, start);
	} catch (e) {
		console.warn("[NexusTools] region preview playback failed to start:", e);
		return;
	}
	// the local playhead's clock: at AudioContext time t0 the source was at p0 (seconds of the buffer)
	node._nexustoolsLoop = { trackId, regionId, sourceNode: source, t0: ctx.currentTime, p0: start };
	_startPlayheadLoop(node);
}

// Declares which region SHOULD be looping right now (hover target, or the
// region currently being resized/moved/created); a no-op if it's already
// the current target. This is the single entry point everything else below
// goes through, so "only one loop at a time" and "stop when nothing should
// be playing" hold everywhere without each call site re-implementing them.
function setActiveLoopRegion(node, target) {
	const p = node._nexustoolsPlay;
	if (p && p.state === "playing") target = null; // the global playback is never interrupted by a region preview
	const current = node._nexustoolsActiveLoopRegion;
	if (current && target && current.trackId === target.trackId && current.regionId === target.regionId) return;
	node._nexustoolsActiveLoopRegion = target;
	if (!target) {
		stopLoop(node);
		return;
	}
	startLoop(node, target.trackId, target.regionId);
}

// Cheap live update while a resize/move/create drag is in progress: mutates
// loopStart/loopEnd directly on the ALREADY-PLAYING source node (a native
// Web Audio AudioBufferSourceNode property write, not a restart), so the
// loop follows the drag without any audible glitching, and exactly matches
// the final boundaries the instant the drag ends. No-op unless the region
// being dragged is the one actually looping right now.
function updateLoopBoundsIfActive(node, trackId, regionId) {
	const loop = node._nexustoolsLoop;
	if (!loop || loop.trackId !== trackId || loop.regionId !== regionId) return;
	const regions = node._nexustoolsEditableRegions[trackId];
	const region = regions && regions.find((r) => r.id === regionId);
	if (!region) {
		stopLoop(node);
		return;
	}
	const buffer = loop.sourceNode.buffer;
	const start = clamp(region.start, 0, buffer.duration);
	const end = clamp(Math.max(region.end, start + 0.001), start + 0.001, buffer.duration);
	// re-anchor the local playhead where the audio is now (a position outside the new bounds restarts at the new start, as the source does)
	const now = loopPositionSec(node);
	loop.t0 = node._nexustoolsAudioCtx.currentTime;
	loop.p0 = now != null && now >= start && now < end ? now : start;
	loop.sourceNode.loopStart = start;
	loop.sourceNode.loopEnd = end;
}

// Where the region preview loop is in the buffer now (seconds), from the AudioContext clock: p0 + elapsed, wrapped into [loopStart, loopEnd)
// the way the source loops. null without a loop.
function loopPositionSec(node) {
	const loop = node._nexustoolsLoop;
	const ctx = node._nexustoolsAudioCtx;
	if (!loop || !ctx || loop.t0 == null) return null;
	const { loopStart, loopEnd } = loop.sourceNode;
	const t = loop.p0 + (ctx.currentTime - loop.t0);
	return t < loopEnd ? t : loopStart + ((t - loopStart) % (loopEnd - loopStart));
}

// The Manual editing aid: the preview loop's position inside the region being heard -- only while the editor is live in Manual.
function localPlayhead(node) {
	const loop = node._nexustoolsLoop;
	if (!loop || !canEditRegions(node)) return null;
	const sec = loopPositionSec(node);
	return sec == null ? null : { trackId: loop.trackId, sec };
}

// --- Phase 2F: full-track Play/Pause + playhead ---------------------------------
// One node-level playback OWNER at a time, sharing the SAME AudioContext the
// Phase 2D region loop uses: either one region loop (node._nexustoolsLoop) or
// one full-track playback (node._nexustoolsPlay), never both. Whoever starts
// last stops the other (startFullTrack -> setActiveLoopRegion(null);
// startLoop -> stopFullTrack), and both go through a single decoded-buffer
// path per lane. Everything is plain per-node transient state -- never a widget
// value, never serialized.
//
// Phase 4B.2: SPEAKER lanes no longer play the backend's rendered speaker_N file
// (that file is a snapshot of the LAST Queue, so it kept sounding like the old
// regions after any edit). They are derived, at Play time, from the decoded
// VOCALS buffer (the one hover-preview already decodes) and the CURRENT regions
// of that lane -- see buildSpeakerBuffer. vocals/non_vocals still play their files.
// Full-track Play LOOPS (0 -> end -> 0 ...) until it is paused.

// Only lanes that still play a backend file need a pointer here: non_vocals
// (vocals uses the Phase 2D preview_audio pointer; speakers are derived).
function _previewTrackMap(raw) {
	if (!raw || typeof raw !== "object") return null;
	const map = {};
	for (const [id, info] of Object.entries(raw)) {
		if (SPEAKER_TRACK_IDS.has(id)) continue;
		if (info && info.filename) map[id] = { url: _resourceURLForPreviewAudio(info) };
	}
	return map;
}

function _laneHasPreview(node, id) {
	// vocals is Phase 2D's own pointer; a speaker lane is derived from the same decoded vocals.
	if (id === "vocals" || SPEAKER_TRACK_IDS.has(id)) return !!node._nexustoolsPreviewUrl;
	return !!(node._nexustoolsPreviewTracks && node._nexustoolsPreviewTracks[id]);
}

// Backend SEGMENT_FADE_MS (nodes/diarization_common.py): the linear edge ramp the
// rendered speaker_N tracks have, mirrored so the preview sounds the same.
const SPEAKER_FADE_MS = 10;

// The speaker preview: the vocals timeline with sound ONLY inside `regions`
// (silence everywhere else, empty lane = full-duration silence). Same channel
// count, sample rate and length as the decoded vocals it is derived from --
// never the original mix, never concatenated. The gain is the backend's
// _speaker_gain_mask: 1.0 inside a region, a linear SPEAKER_FADE_MS ramp at each
// edge (shortened for a region shorter than two ramps), the union (max) of
// overlapping regions. A new AudioBuffer is needed because Web Audio cannot
// loop a gain schedule: one native looping source over one buffer keeps the
// loop sample-accurate and the seek/pause/resume code unchanged. Only the lane
// being played has one (see getSpeakerBuffer); it is small next to the four
// decoded speaker files this replaces.
function buildSpeakerBuffer(ctx, vocals, regions) {
	const sr = vocals.sampleRate;
	const n = vocals.length;
	const out = ctx.createBuffer(vocals.numberOfChannels, n, sr); // zero-filled = silence outside every region
	if (!regions || regions.length === 0) return out;
	const fade = Math.max(1, Math.round((sr * SPEAKER_FADE_MS) / 1000));
	const ramp = (k, len) => (len > 1 ? k / (len - 1) : 0); // np.linspace(0, 1, len)[k]
	const mask = new Float32Array(n); // temporary, mono; freed when this returns
	const spans = [];
	for (const r of regions) {
		const s = Math.max(0, Math.round(r.start * sr));
		const e = Math.min(n, Math.round(r.end * sr));
		if (e <= s) continue;
		spans.push([s, e]);
		const fi = Math.min(fade, e - s);
		if (s + fi < e - fi) mask.fill(1, s + fi, e - fi); // full-gain interior
		for (let i = s; i < s + fi; i++) {
			let g = ramp(i - s, fi);
			if (e - 1 - i < fi) g *= ramp(e - 1 - i, fi); // region shorter than two ramps: both ramps apply
			if (g > mask[i]) mask[i] = g;
		}
		for (let i = Math.max(s + fi, e - fi); i < e; i++) {
			const g = ramp(e - 1 - i, fi);
			if (g > mask[i]) mask[i] = g;
		}
	}
	for (let c = 0; c < vocals.numberOfChannels; c++) {
		const src = vocals.getChannelData(c);
		const dst = out.getChannelData(c);
		for (const [s, e] of spans) for (let i = s; i < e; i++) dst[i] = src[i] * mask[i];
	}
	return out;
}

function _regionsSignature(regions) {
	return (regions || []).map((r) => `${r.start}:${r.end}`).join("|");
}

// The speaker lane's preview buffer for its regions AS THEY ARE NOW. One slot per
// node (the lane being played): reused while that lane's regions and the vocals
// buffer are unchanged (Play / Pause / Play, seeking), rebuilt the moment either
// differs -- so a preview can never be older than the last edit. Nothing here is
// fetched, encoded or queued.
async function getSpeakerBuffer(node, id) {
	const vocals = await getPreviewBuffer(node);
	const ctx = node._nexustoolsAudioCtx;
	if (!vocals || !ctx) return null;
	const regions = (node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[id]) || []; // read AFTER the decode: latest state
	const sig = _regionsSignature(regions);
	const c = node._nexustoolsSpeakerBuf;
	if (c && c.id === id && c.sig === sig && c.vocals === vocals) return c.buffer;
	try {
		const buffer = buildSpeakerBuffer(ctx, vocals, regions);
		node._nexustoolsSpeakerBuf = { id, sig, vocals, buffer };
		return buffer;
	} catch (e) {
		// e.g. the browser refusing an audio buffer this large: no preview, never a crash
		console.warn(`[NexusTools] ${id} preview could not be built:`, e);
		node._nexustoolsSpeakerBuf = null;
		return null;
	}
}

// Same fetch/decode-once/cache-the-promise rules as getPreviewBuffer(); a
// failure is remembered (resolved-null) until the next result replaces it.
function getTrackBuffer(node, id) {
	if (id === "vocals") return getPreviewBuffer(node);
	if (SPEAKER_TRACK_IDS.has(id)) return getSpeakerBuffer(node, id);
	const meta = node._nexustoolsPreviewTracks && node._nexustoolsPreviewTracks[id];
	const ctx = node._nexustoolsAudioCtx;
	if (!meta || !ctx) return Promise.resolve(null);
	let p = node._nexustoolsTrackBuffers.get(id);
	if (p) return p;
	p = fetch(meta.url)
		.then((res) => {
			if (!res.ok) throw new Error(`preview audio unavailable (HTTP ${res.status})`);
			return res.arrayBuffer();
		})
		.then((arr) => ctx.decodeAudioData(arr))
		.catch((e) => {
			console.warn(`[NexusTools] ${id} preview audio unavailable; re-run to regenerate it:`, e);
			return null;
		});
	node._nexustoolsTrackBuffers.set(id, p);
	return p;
}

// Position of the ACTIVE full-track playback (null when stopped). Phase 3B's
// shared timeline cursor is getCursorSec() below. Playback loops, so the
// position wraps at the end of the buffer.
function getPlayheadSec(node) {
	const p = node._nexustoolsPlay;
	if (!p) return null;
	if (p.state === "paused") return p.offsetSec;
	const ctx = node._nexustoolsAudioCtx;
	if (!ctx) return p.offsetSec;
	const t = p.offsetSec + (ctx.currentTime - p.startCtxTime);
	return p.duration > 0 ? t % p.duration : t;
}

// --- Phase 3B: shared playhead ---------------------------------------------------
// ONE cursor per node, in seconds. While a full-track playback exists (playing
// or paused) the cursor IS that playback's position; otherwise it is the value
// last set by a click (node._nexustoolsCursorSec). Every lane draws it at the
// same time; nothing here is a widget value or is ever serialized.

function getTimelineDuration(node) {
	const tracks = node._nexustoolsTracks || [];
	const t = tracks.find((x) => x.id === "vocals") || tracks[0];
	return (t && t.duration_sec) || 0;
}

function getCursorSec(node) {
	const playing = getPlayheadSec(node);
	if (playing != null) return playing;
	return clamp(node._nexustoolsCursorSec || 0, 0, getTimelineDuration(node));
}

function cursorVisible(node) {
	return !!node._nexustoolsPlay || !!node._nexustoolsCursorShown;
}

// A click on the timeline. Idle: just moves the cursor. Paused: moves the paused
// resume position too (the click is an intentional seek, and resuming somewhere
// other than the visible cursor would be confusing). Playing: seeks the SAME
// playback in place (see seekFullTrack) -- never starts another lane.
function setCursorSec(node, sec) {
	const dur = getTimelineDuration(node);
	if (!(dur > 0)) return;
	const t = clamp(sec, 0, dur);
	node._nexustoolsCursorSec = t;
	node._nexustoolsCursorShown = true;
	const p = node._nexustoolsPlay;
	if (p && p.state === "paused") p.offsetSec = t;
	else if (p && p.state === "playing") seekFullTrack(node, t);
	node._nexustoolsRedraw?.();
}

function _dropPlaySource(node) {
	const p = node._nexustoolsPlay;
	if (!p || !p.source) return;
	try {
		p.source.stop();
	} catch (e) {
		// already stopped -- nothing to clean up
	}
	try {
		p.source.disconnect();
	} catch (e) {
		// already disconnected -- nothing to clean up
	}
	p.source = null;
}

function _stopPlayheadLoop(node) {
	if (node._nexustoolsRaf) {
		cancelAnimationFrame(node._nexustoolsRaf);
		node._nexustoolsRaf = 0;
	}
}

// requestAnimationFrame runs ONLY while a full-track playback is actually
// playing (the global playhead, shared by every lane) or a Manual region preview
// loop is (its local playhead); an idle node runs no timer.
function _startPlayheadLoop(node) {
	if (node._nexustoolsRaf) return;
	const tick = () => {
		const p = node._nexustoolsPlay;
		if ((!p || p.state !== "playing") && !localPlayhead(node)) {
			node._nexustoolsRaf = 0;
			return;
		}
		redrawAll(node, true); // shared playhead: every lane shows it
		node._nexustoolsRaf = requestAnimationFrame(tick);
	};
	node._nexustoolsRaf = requestAnimationFrame(tick);
}

// Full stop/reset: source, playhead, timer, and any start still awaiting a
// decode (the token bump makes that pending start abort instead of stealing
// ownership back later).
function stopFullTrack(node) {
	node._nexustoolsPlayToken = (node._nexustoolsPlayToken || 0) + 1;
	const p = node._nexustoolsPlay;
	if (!p) return;
	// Phase 3B: the shared cursor stays where playback was when someone else
	// (region loop, new result, mode flip) took the stage.
	node._nexustoolsCursorSec = getPlayheadSec(node) ?? 0;
	node._nexustoolsCursorShown = true;
	_dropPlaySource(node);
	node._nexustoolsPlay = null;
	_stopPlayheadLoop(node);
	syncPlayButtons(node);
	redrawAll(node);
}

function pauseFullTrack(node) {
	const p = node._nexustoolsPlay;
	if (!p || p.state !== "playing") return;
	p.offsetSec = getPlayheadSec(node);
	_dropPlaySource(node);
	p.state = "paused";
	_stopPlayheadLoop(node);
	syncPlayButtons(node);
	redrawAll(node);
}

// The one place a full-track AudioBufferSourceNode is created and adopted as
// node._nexustoolsPlay; used by a fresh start AND by a live seek, so seeking
// never needs a second controller. `start` is used as given (callers decide
// the end-of-track policy), except that a start at/after the end wraps to 0.
// Phase 4B.2: the source LOOPS natively -- Play runs 0 -> end -> 0 ... until
// pauseFullTrack/stopFullTrack, so there is no "reached the end" state any more
// (getPlayheadSec wraps the position the same way).
function _beginPlayback(node, id, buffer, start) {
	const ctx = node._nexustoolsAudioCtx;
	_dropPlaySource(node);
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	source.loop = true;
	source.connect(ctx.destination);
	const from = start >= buffer.duration ? 0 : Math.max(0, start);
	try {
		source.start(0, from);
	} catch (e) {
		console.warn("[NexusTools] full-track playback failed to start:", e);
		return false;
	}
	node._nexustoolsPlay = { trackId: id, state: "playing", source, startCtxTime: ctx.currentTime, offsetSec: from, duration: buffer.duration };
	_startPlayheadLoop(node);
	syncPlayButtons(node);
	redrawAll(node);
	return true;
}

// Live seek of the ACTIVE playback (synchronous, same lane, same buffer).
function seekFullTrack(node, sec) {
	const p = node._nexustoolsPlay;
	if (!p || p.state !== "playing" || !p.source || !p.source.buffer) return;
	_beginPlayback(node, p.trackId, p.source.buffer, sec);
}

// `resume` continues a paused playback exactly where it stopped; a FRESH start
// (from the shared playhead) that is at/near the end restarts from 0 instead.
async function startFullTrack(node, id, offsetSec, resume) {
	const token = ++node._nexustoolsPlayToken;
	const ctx = ensureAudioContext(node);
	if (!ctx) return;
	if (ctx.state === "suspended") {
		await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 250))]);
	}
	if (ctx.state !== "running") return; // browser autoplay policy; the Play click itself normally unlocks it
	const buffer = await getTrackBuffer(node, id);
	if (!buffer || token !== node._nexustoolsPlayToken) return; // unavailable, or superseded while decoding

	// Take ownership: no region loop, no other lane, ever alongside this one.
	setActiveLoopRegion(node, null);
	// End-of-track policy for a FRESH start: within END_RESTART_SEC of the end,
	// restart from 0 so Play never looks broken with the cursor parked on the
	// last pixel/sample (a last-pixel click is not exactly the end). A resume is
	// never moved (the paused position is always inside the track).
	const nearEnd = offsetSec >= buffer.duration - (resume ? 0.001 : END_RESTART_SEC);
	_beginPlayback(node, id, buffer, nearEnd ? 0 : Math.max(0, offsetSec));
}

// Phase 3B: a stopped lane starts from the SHARED playhead; only a paused
// playback of this same lane resumes from its own paused position.
function togglePlayTrack(node, id) {
	const cur = node._nexustoolsPlay;
	if (cur && cur.trackId === id) {
		if (cur.state === "playing") return pauseFullTrack(node);
		if (cur.state === "paused") return startFullTrack(node, id, cur.offsetSec, true); // resume
	}
	return startFullTrack(node, id, getCursorSec(node));
}

// Phase 4B.2: an edit just changed the regions of a speaker lane. Every edit ends
// in commitEditedRegions(), which calls this. A speaker lane that is PLAYING must
// not keep sounding like the old regions, so it is reseated at once: the buffer is
// rebuilt for the CURRENT regions and playback continues from the same position
// (a brief re-start at the swap -- simpler and more predictable than rescheduling
// a live loop). A paused lane needs nothing: resuming goes through
// getSpeakerBuffer, which rebuilds by signature. Edits to another lane, or ones
// that leave this lane's regions unchanged, do nothing. Never queues, never fetches.
function refreshSpeakerPlayback(node) {
	const p = node._nexustoolsPlay;
	if (!p || p.state !== "playing" || !SPEAKER_TRACK_IDS.has(p.trackId)) return;
	const id = p.trackId;
	const cached = node._nexustoolsSpeakerBuf;
	const sig = _regionsSignature(node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[id]);
	if (cached && cached.id === id && cached.sig === sig && p.source && p.source.buffer === cached.buffer) return; // nothing changed for this lane
	const token = node._nexustoolsPlayToken; // observed, not bumped: any start/stop/seek-to-another-lane meanwhile aborts this
	getSpeakerBuffer(node, id).then((buffer) => {
		const cur = node._nexustoolsPlay;
		if (!buffer || token !== node._nexustoolsPlayToken || !cur || cur.trackId !== id || cur.state !== "playing") return; // stopped/superseded meanwhile
		if (cur.source && cur.source.buffer === buffer) return; // an earlier edit's reseat already put it on this buffer
		_beginPlayback(node, id, buffer, getPlayheadSec(node));
	});
}

function syncPlayButtons(node) {
	const p = node._nexustoolsPlay;
	for (const row of node._nexustoolsRows || []) {
		const playing = !!p && p.trackId === row.id && p.state === "playing";
		const state = playing ? "pause" : "play";
		if (row.playState !== state) {
			row.playState = state;
			row.playBtn.innerHTML = playing ? PAUSE_ICON_SVG : PLAY_ICON_SVG;
		}
		const enabled = _laneHasPreview(node, row.id);
		row.playBtn.style.opacity = enabled ? "1" : "0.3";
		row.playBtn.style.cursor = enabled ? "pointer" : "default";
	}
}

function attachPlayButton(node, row) {
	const btn = row.playBtn;
	btn.addEventListener("pointerenter", () => {
		btn.style.background = "rgba(255, 255, 255, 0.14)";
	});
	btn.addEventListener("pointerleave", () => {
		btn.style.background = "transparent";
	});
	btn.addEventListener("pointerdown", (event) => {
		if (event.button !== 0) return;
		event.stopPropagation(); // never start a node/graph drag from the button
		armAudio(node); // the press is itself a real user gesture: unlock/resume audio
	});
	btn.addEventListener("click", (event) => {
		event.stopPropagation();
		if (!_laneHasPreview(node, row.id)) return;
		togglePlayTrack(node, row.id);
	});
}

// The global playhead on one lane: a 1 px line and the triangle that drags it (attachPlayheadHandle). Every lane draws the same position.
function drawPlayhead(row, durationSec, sec) {
	const canvas = row.canvas;
	const cssW = canvas.clientWidth;
	const cssH = canvas.clientHeight;
	if (!(cssW > 0 && cssH > 0 && durationSec > 0) || sec == null) return;
	const s = canvas.width / cssW;
	const ctx = canvas.getContext("2d");
	ctx.setTransform(s, 0, 0, s, 0, 0);
	const x = clamp(pixelForTime(sec, durationSec, cssW), 1, cssW - 1);
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(Math.round((x - 0.5) * s) / s, 0, 1, cssH);
	ctx.beginPath();
	ctx.moveTo(x - PLAYHEAD_HANDLE_HALF_W, 0);
	ctx.lineTo(x + PLAYHEAD_HANDLE_HALF_W, 0);
	ctx.lineTo(x, PLAYHEAD_HANDLE_H);
	ctx.closePath();
	ctx.fill();
}

// --- The global playhead's handle: drag the triangle ---------------------------------------------------------------------------
// Its hit zone is much larger than the triangle. Paused / stopped: the playhead (and the time row) follow the pointer silently. Playing:
// the playback is paused for the drag -- silent, never a scrub -- and resumes from the drop position on release. Every lane has one; they all
// move the ONE global playhead. Listeners run in the capture phase on each lane's canvas, so a press on a handle never reaches the region
// editor underneath.
function playheadHandleHit(node, canvas, clientX, clientY) {
	if (!cursorVisible(node)) return false;
	const duration = getTimelineDuration(node);
	const rect = canvas.getBoundingClientRect();
	if (!(duration > 0 && rect.width > 0)) return false;
	const scale = rect.width / canvas.clientWidth; // the graph zoom: the hit zone is in CSS px of the lane
	const x = pixelForTime(getCursorSec(node), duration, canvas.clientWidth);
	return Math.abs((clientX - rect.left) / scale - x) <= PLAYHEAD_HIT_HALF_W && (clientY - rect.top) / scale <= PLAYHEAD_HIT_H;
}

function attachPlayheadHandle(node, row) {
	const canvas = row.canvas;
	const secAt = (clientX) => {
		const rect = canvas.getBoundingClientRect();
		const duration = getTimelineDuration(node);
		return clamp(timeForPixel(clientX - rect.left, duration, rect.width), 0, duration);
	};
	canvas.addEventListener(
		"pointerdown",
		(event) => {
			if (event.button !== 0 || !playheadHandleHit(node, canvas, event.clientX, event.clientY)) return;
			event.stopImmediatePropagation();
			event.preventDefault();
			armAudio(node);
			const p = node._nexustoolsPlay;
			const resume = p && p.state === "playing" ? p.trackId : null;
			if (resume) pauseFullTrack(node);
			node._nexustoolsPlayheadDrag = { pointerId: event.pointerId, resume };
			canvas.setPointerCapture(event.pointerId);
			setCursorSec(node, secAt(event.clientX));
		},
		true,
	);
	canvas.addEventListener(
		"pointermove",
		(event) => {
			const drag = node._nexustoolsPlayheadDrag;
			if (drag && drag.pointerId === event.pointerId) {
				event.stopImmediatePropagation();
				setCursorSec(node, secAt(event.clientX));
			} else if (!drag && playheadHandleHit(node, canvas, event.clientX, event.clientY)) {
				event.stopImmediatePropagation(); // over the handle: no region hover, no region cursor
				canvas.style.cursor = "ew-resize";
			}
		},
		true,
	);
	const end = (event) => {
		const drag = node._nexustoolsPlayheadDrag;
		if (!drag || drag.pointerId !== event.pointerId) return;
		event.stopImmediatePropagation();
		node._nexustoolsPlayheadDrag = null;
		if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
		const p = node._nexustoolsPlay;
		if (drag.resume && p && p.trackId === drag.resume && p.state === "paused") startFullTrack(node, drag.resume, p.offsetSec, true);
	};
	canvas.addEventListener("pointerup", end, true);
	canvas.addEventListener("pointercancel", end, true);
}

// The region preview's local playhead: a thin, lighter line -- no outline, no triangle -- so it never reads as the global one.
function drawLocalPlayhead(row, durationSec, sec) {
	const canvas = row.canvas;
	const cssW = canvas.clientWidth;
	const cssH = canvas.clientHeight;
	if (!(cssW > 0 && cssH > 0 && durationSec > 0)) return;
	const s = canvas.width / cssW;
	const ctx = canvas.getContext("2d");
	ctx.setTransform(s, 0, 0, s, 0, 0);
	const x = clamp(pixelForTime(sec, durationSec, cssW), 0, cssW - 1);
	ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
	ctx.fillRect(Math.round(x * s) / s, 0, 1, cssH);
}

// --- Phase 2B: commit payload -------------------------------------------------
// The committed payload always represents the CURRENT, COMPLETE state of all
// four speaker lanes (never a patch of just the last-changed region), with
// deterministic ordering (speakers 1..4 in order; each lane's regions sorted
// by start time) -- matching diarization_common's own seconds-based
// contract. No waveform envelope, no PCM, no backend objects.

function buildCommitPayload(node) {
	const tracks = [];
	// Rounding to 4 decimals can push a region that ends exactly at the end of the
	// audio a hair PAST it (e.g. 15.13946 -> 15.1395); python rejects a payload
	// whose end exceeds the timeline, which would drop the WHOLE edit. Never
	// serialize an end beyond the real duration. (Rounding is monotone, so it can
	// never create a same-lane overlap out of two legal, non-overlapping times.)
	const durationSec = getTimelineDuration(node);
	for (let i = 0; i < 4; i++) {
		const trackId = `speaker_${i + 1}`;
		const regions = (node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[trackId]) || [];
		const sorted = regions
			.map((r) => ({
				start: Math.round(r.start * 10 ** COMMIT_ROUND_DECIMALS) / 10 ** COMMIT_ROUND_DECIMALS,
				end: Math.round(r.end * 10 ** COMMIT_ROUND_DECIMALS) / 10 ** COMMIT_ROUND_DECIMALS,
			}))
			.map((r) => (durationSec > 0 && r.end > durationSec ? { start: r.start, end: durationSec } : r))
			.sort((a, b) => a.start - b.start);
		tracks.push({ speaker: i + 1, regions: sorted });
	}
	const payload = { version: EDITED_REGIONS_SCHEMA_VERSION, provenance: node._nexustoolsProvenance || "", tracks };
	if (node._nexustoolsModelSlot) payload.model = node._nexustoolsModelSlot; // where Manual regions came from: saved with them (python ignores it)
	return payload;
}

// Writes the full current edit state to the hidden widget. A real widget
// value change: it will be included the next time the user presses Queue
// Prompt (ordinary ComfyUI prompt serialization) and correctly participates
// in ordinary input-signature caching -- no custom endpoint, no custom cache.
function commitEditedRegions(node) {
	refreshSpeakerPlayback(node); // Phase 4B.2: a speaker lane that is playing follows the edit (no Queue)
	if (!node._nexustoolsCommitWidget || !node._nexustoolsProvenance) return;
	const widget = node._nexustoolsCommitWidget;
	widget.value = JSON.stringify(buildCommitPayload(node));
	if (widget.callback) widget.callback(widget.value);
	redrawCheckpointBlock(node);
}

// --- MANUAL-02: local Undo / Redo --------------------------------------------------
// Runtime-only, per Speaker (node._nexustoolsHistory; nexustools_manual_edit.js): every finished USER edit -- a whole move / resize / create
// gesture, a numeric Start / End, Delete, Clear Regions, Cut, Paste -- is recorded once, AFTER it is complete, then committed as always.
// A new result or adopting regions into Manual starts a new history (resetEditHistory). Selection, the playhead and Copy are not edits.
function resetEditHistory(node) {
	node._nexustoolsHistory = createEditHistory(node._nexustoolsEditableRegions);
}

function commitUserEdit(node, kind) {
	if (!node._nexustoolsHistory) resetEditHistory(node);
	recordEdit(node._nexustoolsHistory, node._nexustoolsEditableRegions, kind);
	commitEditedRegions(node);
	markWorkflowChanged(); // a finished edit is a graph change at once (graphChanged: what reads these regions downstream looks again)
}

// Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y. Nothing to undo / redo is a quiet no-op.
function stepEditHistory(node, redo) {
	if (!canEditRegions(node) || !node._nexustoolsHistory) return;
	const regions = redo ? redoEdit(node._nexustoolsHistory) : undoEdit(node._nexustoolsHistory);
	if (!regions) return;
	blurRegionEditors(node);
	setActiveLoopRegion(node, null); // the looping region may be gone
	node._nexustoolsEditableRegions = regions;
	node._nexustoolsSelection = null;
	node._nexustoolsDrag = null;
	node._nexustoolsRedraw?.();
	commitEditedRegions(node);
	markWorkflowChanged();
}

// --- MANUAL-03: Copy / Cut / Paste between speaker lanes -----------------------------
// A per-Speaker, runtime-only clipboard ({ start, end, sourceTrackId }); never the OS clipboard, never saved. Paste puts EXACTLY the copied
// start / end into the ACTIVE lane (the speaker lane pressed last, outlined in its color): the speaker changes, the time does not. A paste that
// would overlap a region of that lane is refused with a message -- never merged, never trimmed. Copy then Paste into another lane duplicates
// the time range (genuine overlap); Cut then Paste is ONE undoable move.
function _selectedRegion(node) {
	const sel = node._nexustoolsSelection;
	const lane = sel && node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[sel.trackId];
	return lane ? lane.find((r) => r.id === sel.regionId) || null : null;
}

function copySelectedRegion(node, cut) {
	if (!canEditRegions(node)) return;
	const region = _selectedRegion(node);
	if (!region) return;
	node._nexustoolsClipboard = { start: region.start, end: region.end, sourceTrackId: node._nexustoolsSelection.trackId };
	if (cut) deleteSelectedRegion(node, { cut: true });
}

function pasteRegion(node) {
	const clip = node._nexustoolsClipboard;
	if (!canEditRegions(node) || !clip) return;
	const trackId = node._nexustoolsActiveLane || clip.sourceTrackId;
	const lane = node._nexustoolsEditableRegions[trackId] || (node._nexustoolsEditableRegions[trackId] = []);
	const blocker = pasteConflict(lane, clip.start, clip.end);
	if (blocker) {
		showToast(`Paste refused: ${trackId} already has a region at ${formatEditSeconds(blocker.start)}-${formatEditSeconds(blocker.end)} s.`);
		return;
	}
	const region = { id: `${trackId}-${_nexustoolsRegionIdCounter++}`, start: clip.start, end: clip.end };
	lane.push(region);
	node._nexustoolsSelection = { trackId, regionId: region.id };
	node._nexustoolsRedraw?.();
	commitUserEdit(node, { paste: true });
}

// --- Phase 2E: crisp lane rendering --------------------------------------------
// Backing-store scale = devicePixelRatio x max(1, graph zoom), capped. A
// ResizeObserver never fires on a pure graph zoom (the element's layout size
// is unchanged; only ComfyUI's CSS transform scale changes), so without the
// zoom term a zoomed-in canvas is just its low-res backing store stretched by
// the browser -- the blur. Never below dpr (zoomed OUT is already sharp).
function backingScale(cssW, cssH) {
	const dpr = window.devicePixelRatio || 1;
	const zoom = Math.max(1, app.canvas?.ds?.scale || 1);
	let s = dpr * zoom;
	const longCss = Math.max(cssW || 0, cssH || 0);
	if (longCss > 0 && longCss * s > BACKING_CAP) s = BACKING_CAP / longCss;
	return s;
}

// Reduces a track's compact min/max envelope (already in the payload -- no new
// data is sent) to one |amplitude| per bucket plus a display gain that fills
// the lane, cached per track object for the lifetime of that result. The cache stays OFF the track: the track belongs to the node output
// ComfyUI keeps, which a workflow-tab switch clones (as JSON on 1.59, turning the Map into {}).
const _ampsCache = new WeakMap();
function ampsFor(track) {
	if (!track) return null;
	const cached = _ampsCache.get(track);
	if (cached) return cached;
	const p = track.peaks || [];
	const n = Math.floor(p.length / 2);
	const a = new Float32Array(n);
	let max = 0;
	for (let i = 0; i < n; i++) {
		const v = Math.max(Math.abs(p[i * 2]), Math.abs(p[i * 2 + 1]));
		a[i] = v;
		if (v > max) max = v;
	}
	const amps = { a, gain: max > 0.0001 ? 1 / max : 1, byCols: new Map() };
	_ampsCache.set(track, amps);
	return amps;
}

// Buckets -> `cols` display bars (max over each column's buckets), cached per
// column count, so a wide node gets more bars and a narrow one never draws
// sub-pixel slivers.
function barsFor(amps, cols) {
	let bars = amps.byCols.get(cols);
	if (bars) return bars;
	const n = amps.a.length;
	bars = new Float32Array(cols);
	for (let c = 0; c < cols; c++) {
		const from = Math.floor((c * n) / cols);
		const to = Math.max(from + 1, Math.floor(((c + 1) * n) / cols));
		let m = 0;
		for (let i = from; i < to && i < n; i++) if (amps.a[i] > m) m = amps.a[i];
		bars[c] = m;
	}
	if (amps.byCols.size > 6) amps.byCols.clear();
	amps.byCols.set(cols, bars);
	return bars;
}

function drawBars(ctx, bars, gain, pitch, cssH, snap, color, xFrom, xTo) {
	const mid = cssH / 2;
	const maxH = cssH - 8;
	const cFrom = Math.max(0, Math.floor(xFrom / pitch));
	const cTo = Math.min(bars.length - 1, Math.ceil(xTo / pitch));
	const bw = Math.max(1, pitch * 0.7);
	ctx.fillStyle = color;
	for (let c = cFrom; c <= cTo; c++) {
		const h = Math.max(1, Math.min(maxH, bars[c] * gain * maxH));
		ctx.fillRect(snap(c * pitch + (pitch - bw) / 2), snap(mid - h / 2), bw, snap(h));
	}
}

// `showHandles`: the selected region's grips are an editing affordance, so a
// read-only lane (Automatic) draws the selection without them.
function drawLane(row, tracksById, editableRegions, selectedRegionId, showHandles) {
	const canvas = row.canvas;
	const cssW = canvas.clientWidth;
	const cssH = canvas.clientHeight;
	if (cssW <= 0 || cssH <= 0) return; // wrapper hidden (node off-screen / zoomed far out): nothing to size against
	const s = backingScale(cssW, cssH);
	const pw = Math.max(1, Math.round(cssW * s));
	const ph = Math.max(1, Math.round(cssH * s));
	if (canvas.width !== pw) canvas.width = pw;
	if (canvas.height !== ph) canvas.height = ph;

	const ctx = canvas.getContext("2d");
	ctx.setTransform(s, 0, 0, s, 0, 0);
	ctx.clearRect(0, 0, cssW, cssH);
	ctx.fillStyle = CANVAS_BG;
	ctx.fillRect(0, 0, cssW, cssH);

	// Snap to the DEVICE pixel grid (not the CSS one) so edges/bars stay crisp
	// at any dpr x zoom combination.
	const snap = (v) => Math.round(v * s) / s;
	const hair = 1 / s;

	ctx.fillStyle = CENTER_LINE_COLOR;
	ctx.fillRect(0, snap(cssH / 2), cssW, Math.max(hair, 1 / s));

	const own = tracksById[row.id];
	// Speaker lanes show the SHARED vocals envelope (the region masks are what
	// belong to each speaker), so there is always audio context to edit against;
	// vocals/non_vocals show their own.
	const src = row.region ? tracksById.vocals || own : own;
	const duration = (own && own.duration_sec) || (src && src.duration_sec) || 0;
	const amps = ampsFor(src);
	if (!amps || amps.a.length === 0 || !(duration > 0)) return;

	const cols = Math.max(1, Math.min(amps.a.length, Math.floor(cssW / BAR_PITCH_PX)));
	const bars = barsFor(amps, cols);
	const pitch = cssW / cols;
	const baseColor = row.region ? WAVE_COLOR_SPEAKER_BG : row.wave;
	drawBars(ctx, bars, amps.gain, pitch, cssH, snap, baseColor, 0, cssW);

	if (!row.region || !editableRegions || editableRegions.length === 0) return;

	const color = row.region;
	let selected = null;
	for (const region of editableRegions) {
		const rx0 = pixelForTime(region.start, duration, cssW);
		const rx1 = pixelForTime(region.end, duration, cssW);
		// Only the DRAWN box is widened for very short regions; the region's
		// start/end (seconds) are never touched.
		const vis = Math.max(rx1 - rx0, MIN_REGION_VISIBLE_PX);
		const x0 = clamp((rx0 + rx1) / 2 - vis / 2, 0, Math.max(0, cssW - vis));
		const x1 = x0 + vis;
		const isSel = region.id === selectedRegionId;

		ctx.fillStyle = `rgba(${color.rgb}, ${isSel ? 0.26 : 0.14})`;
		ctx.fillRect(x0, 0, vis, cssH);
		// The same shared waveform, redrawn in the speaker's color inside the region.
		ctx.save();
		ctx.beginPath();
		ctx.rect(x0, 0, vis, cssH);
		ctx.clip();
		drawBars(ctx, bars, amps.gain, pitch, cssH, snap, color.dot, x0, x1);
		ctx.restore();

		// Only the start and end boundaries, each inside the region (no top / bottom edge): light for a region, stronger for the selected one.
		// Two touching regions therefore show both of their edges side by side. What is drawn is not what is hit (HANDLE_HIT_PX, hitTestHandle).
		const lw = isSel ? 2 : 1;
		ctx.fillStyle = color.dot;
		ctx.globalAlpha = isSel ? 1 : 0.6;
		ctx.fillRect(snap(x0), 0, lw, cssH);
		ctx.fillRect(snap(x1) - lw, 0, lw, cssH);
		ctx.globalAlpha = 1;
		if (isSel) selected = { x0, x1 };
	}

	// Handles for the selected region, drawn last so they sit on top of any
	// overlapping neighbours: the colored boundary above is the edge; the white
	// grip is the AFFORDANCE (compact, ~30% of lane height). The pointer hit zone
	// (HANDLE_HIT_PX, see hitTestHandle) is far wider than this visible geometry.
	if (selected && showHandles) {
		const gripH = Math.max(10, cssH * 0.3);
		for (const gx of [selected.x0, selected.x1]) {
			const cx = clamp(gx, HANDLE_GRIP_W / 2, cssW - HANDLE_GRIP_W / 2);
			ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
			ctx.fillRect(snap(cx - HANDLE_GRIP_W / 2) - hair, snap((cssH - gripH) / 2) - hair, HANDLE_GRIP_W + 2 * hair, gripH + 2 * hair);
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(snap(cx - HANDLE_GRIP_W / 2), snap((cssH - gripH) / 2), HANDLE_GRIP_W, gripH);
		}
	}
}

// `frameOnly` (playhead timer): repaint just the lanes -- skip the axis/hint and
// play-button bookkeeping, which cannot change between animation frames.
function redrawAll(node, frameOnly) {
	const rows = node._nexustoolsRows;
	if (!rows) return;
	const tracksById = {};
	for (const t of node._nexustoolsTracks || []) tracksById[t.id] = t;
	const selection = node._nexustoolsSelection;
	const duration = (tracksById.vocals && tracksById.vocals.duration_sec) || 0;
	// Phase 3B: ONE shared playhead (time in seconds; x derived per canvas), drawn
	// on every lane while it is positioned, playing or paused.
	const showCursor = cursorVisible(node);
	const cursorSec = showCursor ? getCursorSec(node) : null;
	const local = localPlayhead(node); // the region preview's own position: never the global one, never the time row
	const canEdit = canEditRegions(node); // Phase 4B.2: read-only lanes show no grips and read-only numbers
	for (const row of rows) {
		if (row.region) {
			// MANUAL-03: the lane Ctrl+V pastes into is outlined in its own color while the editor is live
			const shadow = canEdit && node._nexustoolsActiveLane === row.id ? `0 0 0 1px ${row.region.dot}` : "0 0 0 1px #2b2b2b";
			if (row._nxShadow !== shadow) row.canvas.style.boxShadow = row._nxShadow = shadow;
		}
		const editableRegions = (node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[row.id]) || null;
		const selectedRegionId = selection && selection.trackId === row.id ? selection.regionId : null;
		drawLane(row, tracksById, editableRegions, selectedRegionId, canEdit);
		if (showCursor) drawPlayhead(row, duration, cursorSec);
		if (local && local.trackId === row.id) drawLocalPlayhead(row, duration, local.sec);
		// Numeric Start/End editor: only on the lane with the active selection;
		// tracks resize/move drags live (a focused field is left alone, see
		// syncRegionEditor).
		if (row.editor) {
			const r = selectedRegionId && editableRegions ? editableRegions.find((x) => x.id === selectedRegionId) : null;
			syncRegionEditor(row, r || null, undefined, !canEdit);
		}
	}
	// The shared time row under the lanes: its center is the GLOBAL playhead's position (0:00.0 until the playhead is placed), so it also follows
	// every playback frame. A region's hover loop never moves the global playhead, so it never changes this value.
	const clock = duration > 0 ? formatSeconds(showCursor ? cursorSec : 0) : null;
	if (clock && node._nexustoolsAxis && node._nexustoolsAxis.mid.textContent !== clock) node._nexustoolsAxis.mid.textContent = clock;
	if (frameOnly) return;
	if (node._nexustoolsAxis) {
		const left = duration > 0 ? "0:00" : "";
		const right = duration > 0 ? formatSeconds(duration) : "";
		if (node._nexustoolsAxis.left.textContent !== left) node._nexustoolsAxis.left.textContent = left;
		if (node._nexustoolsAxis.right.textContent !== right) node._nexustoolsAxis.right.textContent = right;
		// Mode hint (Phase 3A, updated in 3C). Editor live in Manual: how to use
		// it. Mode not matching the displayed state (editing locked, see
		// canEditRegions): say what the next Queue does.
		const manual = isManualMode(node);
		const src = node._nexustoolsResultSource;
		let hint = "";
		let hintColor = "#7d7d7d";
		if (manual && canEditRegions(node)) {
			hint = "Manual – drag a speaker lane to add a region";
			hintColor = MANUAL_ON_BORDER;
		} else if (manual) {
			hint = "Manual Selection ON – Queue Prompt to start";
			hintColor = MANUAL_ON_BORDER;
		} else if (node._nexustoolsTracks && src === "manual") {
			hint = "Automatic – Queue Prompt to run diarization";
		} else if (node._nexustoolsTracks && src) {
			hint = "Automatic – read-only; use Manual Selection to edit"; // Phase 4B.2
		}
		// With a result the center shows the playhead time (above) and the hint is its tooltip, keeping its color; without one, the hint itself.
		const mid = node._nexustoolsAxis.mid;
		if (mid) {
			if (!clock && mid.textContent !== hint) mid.textContent = hint;
			if (mid.title !== hint) mid.title = hint;
			if (mid.style.color !== hintColor) mid.style.color = hintColor;
		}
	}
	syncPlayButtons(node); // enabled/disabled follows whether this result has preview media
}

// --- Phase 2A: pointer interaction (select / resize / move) -------------------
// Pointer Events throughout (setPointerCapture keeps a drag alive even if the
// pointer leaves the canvas). Geometry only, in seconds via applyDrag(); the
// same pixelForTime/timeForPixel pair used for drawing is used here too, so
// dragging and rendering never disagree.

// --- Phase 3C: same-lane collision -------------------------------------------------
// ONE calculation of where an interval [s0, e0] may live on its lane, shared by
// body-move, both resize handles, create-drag and the numeric Start/End fields:
// the legal [lo, hi] given every OTHER region of the SAME lane (never other
// lanes -- different speakers may overlap freely). A neighbour that ends at or
// before s0 (touching allowed) caps lo; one that starts at or after e0 caps hi.
// A neighbour that ALREADY overlaps [s0, e0] (an automatic backend result, or a
// workflow saved before this rule) is never "fixed" or removed: it just freezes
// the edge(s) that would deepen the overlap, so the current position always
// stays legal and an edit can only ever reduce such an overlap. Order in the
// array is irrelevant (every other region is examined). Creation asks with a
// zero-length interval at the pointerdown time.
function legalInterval(regions, s0, e0, exceptId, durationSec) {
	let lo = 0;
	let hi = durationSec;
	for (const o of regions || []) {
		if (exceptId != null && o.id === exceptId) continue;
		if (o.end <= s0 + REGION_EPS) lo = Math.max(lo, o.end);
		else if (o.start >= e0 - REGION_EPS) hi = Math.min(hi, o.start);
		else {
			if (o.start <= s0) lo = Math.max(lo, s0);
			if (o.end >= e0) hi = Math.min(hi, e0);
		}
	}
	return { lo: Math.min(lo, s0), hi: Math.max(hi, e0) };
}

function applyDrag(node, drag, deltaSec) {
	const regions = node._nexustoolsEditableRegions[drag.trackId];
	const region = regions && regions.find((r) => r.id === drag.regionId);
	if (!region) return;
	// lo/hi come from legalInterval() at pointerdown (the neighbours never change
	// during a drag, only the dragged region does).
	const lo = drag.lo ?? 0;
	const hi = drag.hi ?? drag.durationSec;

	if (drag.mode === "resize-start") {
		region.start = clamp(drag.originStart + deltaSec, lo, Math.max(lo, drag.originEnd - MIN_REGION_DURATION_SEC));
		region.end = drag.originEnd;
	} else if (drag.mode === "resize-end") {
		region.end = clamp(drag.originEnd + deltaSec, Math.min(hi, drag.originStart + MIN_REGION_DURATION_SEC), hi);
		region.start = drag.originStart;
	} else if (drag.mode === "move") {
		// A solid object: duration is preserved, it stops at the nearest legal
		// boundary and never compresses, pushes or passes a neighbour.
		const span = drag.originEnd - drag.originStart;
		const newStart = clamp(drag.originStart + deltaSec, lo, Math.max(lo, hi - span));
		region.start = newStart;
		region.end = newStart + span;
	} else if (drag.mode === "create") {
		// Grows from the pointerdown anchor in either direction, clamped to the
		// free interval around the anchor (so it can never cross a same-lane
		// neighbour), with the same non-zero minimum duration enforced on every
		// move so the region drawn mid-drag is always itself valid.
		const nowSec = clamp(drag.anchorSec + deltaSec, lo, hi);
		let start = Math.min(drag.anchorSec, nowSec);
		let end = Math.max(drag.anchorSec, nowSec);
		if (end - start < MIN_REGION_DURATION_SEC) {
			end = Math.min(hi, start + MIN_REGION_DURATION_SEC);
			if (end - start < MIN_REGION_DURATION_SEC) start = Math.max(lo, end - MIN_REGION_DURATION_SEC);
		}
		region.start = start;
		region.end = end;
	}
	// Phase 2D: if this exact region is the one currently looping, keep the
	// loop glued to it (cheap live property update, no restart -- see
	// updateLoopBoundsIfActive's own comment for why).
	updateLoopBoundsIfActive(node, drag.trackId, drag.regionId);
}

// --- Phase 2C: region creation / deletion ---------------------------------------

function createRegionAt(node, trackId, anchorSec, lo, hi) {
	const start = clamp(anchorSec, lo, Math.max(lo, hi - MIN_REGION_DURATION_SEC));
	const end = Math.min(hi, start + MIN_REGION_DURATION_SEC);
	const region = { id: `${trackId}-${_nexustoolsRegionIdCounter++}`, start, end };
	if (!node._nexustoolsEditableRegions[trackId]) node._nexustoolsEditableRegions[trackId] = [];
	node._nexustoolsEditableRegions[trackId].push(region);
	return region;
}

// Deletes the currently selected region (if any) from its lane, clears
// selection, redraws, and commits the new complete four-lane state through
// the existing Phase 2B mechanism -- the same commit path creation, move,
// and resize all already use. A lane left with zero regions is valid: it
// renders as full-timeline silence (see nodes/speaker_diarization.py,
// unchanged this phase) and remains available for new region creation.
function deleteSelectedRegion(node, kind) {
	const selection = node._nexustoolsSelection;
	if (!selection) return false;
	if (!canEditRegions(node)) return false; // read-only (Automatic / not manual state): nothing to delete
	blurRegionEditors(node);
	const regions = node._nexustoolsEditableRegions[selection.trackId];
	const idx = regions ? regions.findIndex((r) => r.id === selection.regionId) : -1;
	if (idx === -1) return false;
	// Phase 2D: never leave orphaned playback behind after a delete.
	const active = node._nexustoolsActiveLoopRegion;
	if (active && active.trackId === selection.trackId && active.regionId === selection.regionId) {
		setActiveLoopRegion(node, null);
	}
	regions.splice(idx, 1);
	node._nexustoolsSelection = null;
	node._nexustoolsRedraw?.();
	commitUserEdit(node, kind); // `kind` = { cut: true } when this delete is a Cut
	return true;
}

// A pending empty-lane press that has travelled past the threshold becomes the
// existing Phase 2C create-drag: region anchored at the pointerdown time, grows
// either way from there via applyDrag's "create" branch (which keeps the
// minimum-duration rule and timeline clamp), selected immediately, previewable
// immediately. Nothing here depends on the threshold value. Returns false (and
// creates nothing) when the free space around the anchor cannot hold even the
// minimum region -- neighbours are never moved or shrunk to make room.
function promotePendingCreate(node, drag) {
	const lane = node._nexustoolsEditableRegions[drag.trackId] || [];
	const { lo, hi } = legalInterval(lane, drag.anchorSec, drag.anchorSec, null, drag.durationSec);
	if (hi - lo < MIN_REGION_DURATION_SEC - REGION_EPS) return false;
	drag.lo = lo;
	drag.hi = hi;
	const region = createRegionAt(node, drag.trackId, drag.anchorSec, lo, hi);
	node._nexustoolsSelection = { trackId: drag.trackId, regionId: region.id };
	drag.mode = "create";
	drag.regionId = region.id;
	setActiveLoopRegion(node, { trackId: drag.trackId, regionId: region.id });
	node._nexustoolsRedraw?.();
	return true;
}

// --- Phase 3B: numeric Start/End editor ------------------------------------------
// Seconds only. Accepts "0.63", "4.20", "12.345", ".5", "3." and "1,5" (comma as
// a decimal separator); rejects empty text, NaN/Infinity, exponents and words.
const NUMERIC_SECONDS_RE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

function parseSecondsText(text) {
	const t = String(text).trim();
	if (!NUMERIC_SECONDS_RE.test(t)) return null;
	const v = Number(t.replace(",", "."));
	return Number.isFinite(v) ? v : null;
}

function roundToCommitPrecision(v) {
	const f = 10 ** COMMIT_ROUND_DECIMALS;
	return Math.round(v * f) / f;
}

function formatEditSeconds(sec) {
	return sec.toFixed(3);
}

function _editorInputs(row) {
	return row.editor ? [row.editor.startInput, row.editor.endInput] : [];
}

// Show the editor only for the lane with a selected region and mirror that
// region's times into the fields -- except a field the user is typing in
// (`force` names the one input that must be refreshed regardless).
// `readOnly` (Phase 4B.2, Automatic): the numbers still show the selected region's
// times but cannot be typed into -- a real `readOnly` input, so no key or paste can
// change them, and the dimmed text says so.
function syncRegionEditor(row, region, force, readOnly) {
	if (!row.editor) return;
	const box = row.editor.box;
	const display = region ? "flex" : "none";
	if (box.style.display !== display) box.style.display = display;
	if (!region) return;
	const ro = !!readOnly;
	for (const input of _editorInputs(row)) {
		if (input.readOnly === ro) continue;
		input.readOnly = ro;
		input.style.color = ro ? EDITOR_TEXT_READONLY : EDITOR_TEXT;
		input.style.cursor = ro ? "default" : "";
		input.title = ro ? EDITOR_READONLY_TITLE : input._nxEditTitle;
	}
	const pairs = [
		[row.editor.startInput, region.start],
		[row.editor.endInput, region.end],
	];
	for (const [input, value] of pairs) {
		if (input === document.activeElement && input !== force) continue;
		const text = formatEditSeconds(value);
		if (input.value !== text) input.value = text;
		input._nxShown = text;
	}
}

function _flashEditorInput(input, color, message) {
	input.style.borderColor = color;
	input.title = message;
	clearTimeout(input._nxFlashTimer);
	input._nxFlashTimer = setTimeout(() => {
		input.style.borderColor = input === document.activeElement ? EDITOR_BORDER_FOCUS : EDITOR_BORDER;
	}, 900);
}

// Validates + applies ONE numeric edit to the selected region of `row`. The same
// state object, loop-bound update and commitEditedRegions() the drag path uses
// -- no separate numeric path. Returns { ok, changed, note }.
//   Start is clamped up to the legal lo, End down to the legal hi -- from the
//   same legalInterval() the drags use, i.e. 0 / the audio duration / the end of
//   the previous and the start of the next region ON THIS LANE (reported via
//   `note`, never a silent change). Anything that would then leave
//   start >= end - minimum duration is REJECTED (never swapped, never silently
//   moved). Typed values are rounded to the commit precision; a clamp lands on
//   the neighbour's exact time. `live` (typed / stepped, liveTimeField): shown as a
//   drag shows it, committed once by Enter / blur (row.editor.dirty).
function applyNumericEdit(node, row, which, text, live) {
	if (!canEditRegions(node)) return { ok: false, changed: false, note: "Read-only – turn Manual Selection ON to edit" };
	const selection = node._nexustoolsSelection;
	const regions = node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[row.id];
	const region = selection && selection.trackId === row.id && regions ? regions.find((r) => r.id === selection.regionId) : null;
	if (!region) return { ok: false, changed: false, note: "No region selected" };
	const track = (node._nexustoolsTracks || []).find((t) => t.id === row.id);
	const duration = (track && track.duration_sec) || getTimelineDuration(node);
	const raw = parseSecondsText(text);
	if (raw === null) return { ok: false, changed: false, note: "Enter a number of seconds" };

	const { lo, hi } = legalInterval(regions, region.start, region.end, region.id, duration);
	let value;
	let note = "";
	if (which === "start") {
		const typed = roundToCommitPrecision(raw);
		value = Math.max(lo, typed);
		if (typed < lo) note = lo <= REGION_EPS ? "Start clamped to 0" : "Start clamped: another region on this lane is in the way";
		if (value > region.end - MIN_REGION_DURATION_SEC + 1e-9) {
			return { ok: false, changed: false, note: `Start must be at least ${MIN_REGION_DURATION_SEC}s before End` };
		}
	} else {
		const typed = roundToCommitPrecision(raw);
		value = Math.min(hi, typed);
		if (typed > hi) note = hi >= duration - REGION_EPS ? "End clamped to the audio duration" : "End clamped: another region on this lane is in the way";
		if (value < region.start + MIN_REGION_DURATION_SEC - 1e-9) {
			return { ok: false, changed: false, note: `End must be at least ${MIN_REGION_DURATION_SEC}s after Start` };
		}
	}
	if (roundToCommitPrecision(region[which]) === roundToCommitPrecision(value)) return { ok: true, changed: false, note, value };

	region[which] = value;
	updateLoopBoundsIfActive(node, row.id, region.id); // same live loop-bound follow as a drag
	node._nexustoolsRedraw?.();
	if (live) row.editor.dirty = true;
	else commitUserEdit(node); // once, full four-lane state; one undo step
	return { ok: true, changed: true, note, value };
}

// Enter / blur. Untouched text is a no-op; a valid edit is applied+committed (with
// what the field showed live); an invalid one is reverted to the region's value
// before the field's live edits (committed state is never touched).
function commitEditorField(node, row, which, keepFocus) {
	const input = which === "start" ? row.editor.startInput : row.editor.endInput;
	const dirty = row.editor.dirty;
	row.editor.dirty = false;
	if (input.value === input._nxShown && !dirty) return;
	const result = applyNumericEdit(node, row, which, input.value);
	if (dirty && !result.ok) applyNumericEdit(node, row, which, input._nxShown, true);
	else if (dirty && !result.changed) commitUserEdit(node);
	row.editor.dirty = false;
	const selection = node._nexustoolsSelection;
	const regions = node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[row.id];
	const region = selection && selection.trackId === row.id && regions ? regions.find((r) => r.id === selection.regionId) : null;
	if (region) syncRegionEditor(row, region, input, !canEditRegions(node)); // always leave a valid value showing
	else input.value = input._nxShown ?? "";
	if (!result.ok) _flashEditorInput(input, EDITOR_BORDER_REJECT, result.note);
	else if (result.note) _flashEditorInput(input, EDITOR_BORDER_NORMALIZED, result.note);
	if (keepFocus && document.activeElement === input) input.select();
}

function blurRegionEditors(node) {
	const a = document.activeElement;
	if (!a || a.tagName !== "INPUT") return;
	for (const row of node._nexustoolsRows || []) {
		if (_editorInputs(row).includes(a)) a.blur(); // blur handler commits or reverts
	}
}

function attachRegionEditor(node, row) {
	if (!row.editor) return;
	for (const which of ["start", "end"]) {
		const input = which === "start" ? row.editor.startInput : row.editor.endInput;
		// Never let a press inside the field start a node/graph drag.
		for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) {
			input.addEventListener(type, (event) => event.stopPropagation());
		}
		input.addEventListener("pointerdown", () => {
			_nexustoolsActiveNode = node;
			_nexustoolsEditorFocus = node;
		});
		input.addEventListener("focus", () => {
			input.style.borderColor = EDITOR_BORDER_FOCUS;
			input.select();
		});
		// Keys typed in the field are the field's: Delete/Backspace edit text,
		// and nothing reaches ComfyUI's graph shortcuts or the region-Delete
		// listener (which also ignores typing targets on its own).
		input.addEventListener("keydown", (event) => {
			event.stopPropagation();
			if (event.key === "Enter") {
				event.preventDefault();
				commitEditorField(node, row, which, true);
			} else if (event.key === "Escape") {
				event.preventDefault();
				if (row.editor.dirty) applyNumericEdit(node, row, which, input._nxShown, true); // the live edits undone
				row.editor.dirty = false;
				input.value = input._nxShown ?? ""; // cancel: restore, no commit
				input.blur();
			}
		});
		liveTimeField(input, (text) => {
			const result = applyNumericEdit(node, row, which, text, true);
			return result.ok ? result.value : null;
		});
		input.addEventListener("keyup", (event) => event.stopPropagation());
		input.addEventListener("keypress", (event) => event.stopPropagation());
		input.addEventListener("blur", () => {
			input.style.borderColor = EDITOR_BORDER;
			commitEditorField(node, row, which, false);
		});
	}
}

// Single hit-test drives both the hover cursor (Phase 2A/2C) and the
// hover-loop target (Phase 2D) -- one hover state, not two independently
// computed ones that could disagree about which region the pointer is over.
function updateHoverState(node, row, canvas, clientX) {
	const track = (node._nexustoolsTracks || []).find((t) => t.id === row.id);
	if (!track || !track.duration_sec) {
		canvas.style.cursor = "default";
		return;
	}
	const rect = canvas.getBoundingClientRect();
	const xPx = clientX - rect.left;
	const widthPx = rect.width;
	const regions = (node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[row.id]) || [];
	const selection = node._nexustoolsSelection;
	// Phase 4B.2: read-only (Automatic): no resize/grab/crosshair cursors -- nothing
	// here can be dragged -- but hover-preview of a region still works.
	const canEdit = canEditRegions(node);

	if (canEdit && selection && selection.trackId === row.id) {
		const selRegion = regions.find((r) => r.id === selection.regionId);
		if (selRegion && hitTestHandle(selRegion, xPx, track.duration_sec, widthPx)) {
			canvas.style.cursor = "ew-resize";
			// Still hovering the selected region's own body (via a handle) --
			// keep it as the loop target.
			setActiveLoopRegion(node, { trackId: row.id, regionId: selRegion.id });
			return;
		}
	}
	const hitRegion = findRegionAtPixel(regions, xPx, track.duration_sec, widthPx);
	// Empty space now starts a create-drag (Phase 2C); "crosshair" hints that,
	// same as it does over the existing region body/handles logic above.
	canvas.style.cursor = canEdit ? (hitRegion ? "grab" : "crosshair") : "default";
	setActiveLoopRegion(node, hitRegion ? { trackId: row.id, regionId: hitRegion.id } : null);
}

function attachRegionInteraction(node, row) {
	const canvas = row.canvas;

	canvas.addEventListener("pointerdown", (event) => {
		if (event.button !== 0) return;
		event.stopPropagation(); // keep node/graph dragging from ever engaging over this canvas
		// This canvas is now the user's active editing context: Delete/Suppr
		// only ever acts against whichever node's speaker lane was most
		// recently interacted with (see the window "keydown" listener below).
		_nexustoolsActiveNode = node;
		focusManualEditor(node);
		node._nexustoolsActiveLane = row.id; // MANUAL-03: Ctrl+V pastes into the lane pressed last (a press on a region or on empty space alike)
		// Phase 2D: a pointerdown is a real user gesture -- the smallest
		// unobtrusive place to unlock/resume this node's AudioContext, per
		// browser autoplay policy. Cheap and idempotent if already running.
		armAudio(node);
		const rect = canvas.getBoundingClientRect();
		const xPx = event.clientX - rect.left;
		const widthPx = rect.width;
		const track = (node._nexustoolsTracks || []).find((t) => t.id === row.id);
		const durationSec = track ? track.duration_sec : 0;
		const regions = (node._nexustoolsEditableRegions && node._nexustoolsEditableRegions[row.id]) || [];
		if (!durationSec) return;
		// A field still holding focus commits/reverts NOW, against the region it was
		// editing, before this press can change the selection (Phase 3B).
		blurRegionEditors(node);
		// Phase 4B.2: READ-ONLY (Automatic, or any result that is not manual state).
		// No drag of any kind: a press only INSPECTS -- it selects the region under
		// the pointer (drawn without handles, numeric fields read-only) and moves the
		// shared playhead, exactly what a click on empty space already did.
		if (!canEditRegions(node)) {
			const hit = findRegionAtPixel(regions, xPx, durationSec, widthPx);
			node._nexustoolsSelection = hit ? { trackId: row.id, regionId: hit.id } : null;
			setCursorSec(node, clamp(timeForPixel(xPx, durationSec, widthPx), 0, durationSec));
			node._nexustoolsRedraw?.();
			event.preventDefault();
			return;
		}

		const selection = node._nexustoolsSelection;
		if (selection && selection.trackId === row.id) {
			const selRegion = regions.find((r) => r.id === selection.regionId);
			const handle = selRegion ? hitTestHandle(selRegion, xPx, durationSec, widthPx) : null;
			if (selRegion && handle) {
				node._nexustoolsDrag = {
					mode: handle === "start" ? "resize-start" : "resize-end",
					trackId: row.id,
					regionId: selRegion.id,
					pointerId: event.pointerId,
					armed: true, // MANUAL-04: nothing changes until the pointer has travelled DRAG_THRESHOLD_PX screen pixels
					downClientX: event.clientX,
					downClientY: event.clientY,
					originStart: selRegion.start,
					originEnd: selRegion.end,
					originTimeSec: timeForPixel(xPx, durationSec, widthPx),
					durationSec,
					...legalInterval(regions, selRegion.start, selRegion.end, selRegion.id, durationSec), // lo/hi: same-lane collision bounds
				};
				// Phase 2D: pin the loop to the region being resized so hover-
				// driven retargeting can't fight the drag (pointermove's drag
				// branch never calls updateHoverState while dragging).
				setActiveLoopRegion(node, { trackId: row.id, regionId: selRegion.id });
				canvas.setPointerCapture(event.pointerId);
				event.preventDefault();
				return;
			}
		}

		const timeSec = timeForPixel(xPx, durationSec, widthPx);
		const hitRegion = findRegionAtPixel(regions, xPx, durationSec, widthPx);
		if (hitRegion) {
			node._nexustoolsSelection = { trackId: row.id, regionId: hitRegion.id };
			node._nexustoolsDrag = {
				mode: "move",
				trackId: row.id,
				regionId: hitRegion.id,
				pointerId: event.pointerId,
				armed: true, // MANUAL-04: selected now; moved only past DRAG_THRESHOLD_PX screen pixels
				downClientX: event.clientX,
				downClientY: event.clientY,
				originStart: hitRegion.start,
				originEnd: hitRegion.end,
				originTimeSec: timeSec,
				durationSec,
				...legalInterval(regions, hitRegion.start, hitRegion.end, hitRegion.id, durationSec), // lo/hi: same-lane collision bounds
			};
			setActiveLoopRegion(node, { trackId: row.id, regionId: hitRegion.id });
			canvas.setPointerCapture(event.pointerId);
			node._nexustoolsRedraw?.();
			event.preventDefault();
			return;
		}

		// Empty speaker-lane space (Phase 3B): the press is only a CANDIDATE. Below
		// DRAG_THRESHOLD_PX of horizontal travel it is a plain click (playhead only,
		// no region); past it, pointermove promotes it to a create-drag anchored at
		// this pointerdown time (see promotePendingCreate).
		const anchor = clamp(timeSec, 0, durationSec);
		node._nexustoolsDrag = {
			mode: "pending",
			trackId: row.id,
			regionId: null,
			pointerId: event.pointerId,
			downClientX: event.clientX,
			anchorSec: anchor,
			originTimeSec: anchor,
			durationSec,
		};
		canvas.setPointerCapture(event.pointerId);
		event.preventDefault();
	});

	canvas.addEventListener("pointermove", (event) => {
		const drag = node._nexustoolsDrag;
		if (drag && drag.trackId === row.id && drag.pointerId === event.pointerId) {
			if (drag.mode === "pending") {
				if (Math.abs(event.clientX - drag.downClientX) < DRAG_THRESHOLD_PX) return;
				drag.dragged = true; // a deliberate drag, whatever happens next: on release it is NOT a click
				if (!promotePendingCreate(node, drag)) return; // no room for a minimum region here
			} else if (drag.armed) {
				// a press on a region / handle: jitter below the threshold is still a click (the region never moves); past it the region
				// follows the pointer from where it was pressed, so it stays under the pointer
				if (!passedDragThreshold(drag.downClientX, drag.downClientY, event.clientX, event.clientY)) return;
				drag.armed = false;
			}
			const rect = canvas.getBoundingClientRect();
			const xPx = event.clientX - rect.left;
			const nowSec = timeForPixel(xPx, drag.durationSec, rect.width);
			applyDrag(node, drag, nowSec - drag.originTimeSec);
			node._nexustoolsRedraw?.();
			event.preventDefault();
			return;
		}
		if (!node._nexustoolsDrag) {
			updateHoverState(node, row, canvas, event.clientX);
		}
	});

	const endDrag = (event) => {
		const drag = node._nexustoolsDrag;
		if (drag && drag.trackId === row.id && drag.pointerId === event.pointerId) {
			node._nexustoolsDrag = null;
			try {
				canvas.releasePointerCapture(event.pointerId);
			} catch (e) {
				// already released / capture never taken -- nothing to clean up
			}
			const regions = node._nexustoolsEditableRegions[drag.trackId];
			const region = regions && regions.find((r) => r.id === drag.regionId);
			if (drag.mode === "pending") {
				// A click that never became a drag: position the shared playhead and
				// clear the selection (click on empty space). No region, no commit.
				// A drag that could not create anything (no room for a minimum region
				// between neighbours) is not a click either.
				if (event.type === "pointerup" && !drag.dragged) {
					if (node._nexustoolsSelection) node._nexustoolsSelection = null;
					setCursorSec(node, drag.anchorSec);
					node._nexustoolsRedraw?.();
				}
			} else if (drag.mode === "create") {
				// A create-drag only exists once the pointer really travelled (the
				// region is created at promotion), so it is always a real edit.
				if (region) commitUserEdit(node);
			} else if (region && (region.start !== drag.originStart || region.end !== drag.originEnd)) {
				// Commit only on an actual edit (start/end genuinely changed)
				// -- a plain click-to-select with zero movement must not
				// dirty the workflow or touch the commit widget. The whole
				// gesture is ONE undo step.
				commitUserEdit(node);
			}
		}
	};
	canvas.addEventListener("pointerup", endDrag);
	canvas.addEventListener("pointercancel", endDrag);
	canvas.addEventListener("pointerleave", () => {
		if (node._nexustoolsDrag) return; // pointer capture keeps a drag alive outside canvas bounds -- don't stop it
		canvas.style.cursor = "default";
		// Phase 2D: pointer left this lane entirely -- stop looping whatever
		// this lane was playing (only if it's still this lane's region; a
		// prior pointerdown elsewhere may already have moved it on).
		const active = node._nexustoolsActiveLoopRegion;
		if (active && active.trackId === row.id) setActiveLoopRegion(node, null);
	});
}

// vocals/non_vocals: click = deselect + playhead only (Phase 3B); no regions, no drag,
// no cursor changes, no hover-loop (Phase 2D adds none here -- section 13).
function attachDeselectOnly(node, row) {
	row.canvas.addEventListener("pointerdown", (event) => {
		if (event.button !== 0) return;
		event.stopPropagation();
		// Still a real user gesture inside the editor -- fine to unlock audio
		// here too, same as the speaker lanes.
		armAudio(node);
		focusManualEditor(node);
		blurRegionEditors(node);
		if (node._nexustoolsSelection) node._nexustoolsSelection = null;
		// Phase 3B: a click on the reference lanes positions the shared playhead too.
		const dur = getTimelineDuration(node);
		const rect = row.canvas.getBoundingClientRect();
		if (dur > 0 && rect.width > 0) setCursorSec(node, timeForPixel(event.clientX - rect.left, dur, rect.width));
		node._nexustoolsRedraw?.();
	});
}

// --- Phase 2C: Delete/Suppr -------------------------------------------------
// One listener for the whole page (not per-node, not per-canvas), registered
// in the capture phase so it can veto ComfyUI's own Delete-to-remove-node
// handling on the rare occasion it actually deletes a region -- and stays
// completely inert otherwise. It only acts when ALL of the following hold:
//   - the key is Delete (this is also what a "Suppr" key reports as
//     KeyboardEvent.key across locales/OSes -- "Suppr" is just the French
//     label for the same physical/forward-delete key, not a distinct value);
//   - some speaker canvas was the last thing pointer-down'd on
//     (_nexustoolsActiveNode), and it is still attached to a graph;
//   - that node currently has a region selected -- if not, this listener
//     does nothing at all, so ComfyUI's own node-deletion (e.g. the user
//     selected this node on the canvas and pressed Delete to remove it
//     entirely) is completely unaffected;
//   - focus is not in a text input/textarea/select/contenteditable/ComfyUI
//     widget-value editor (those are always real DOM elements here).
window.addEventListener(
	"keydown",
	(event) => {
		if (event.key !== "Delete") return;
		const node = _nexustoolsActiveNode;
		if (!node || !node.graph) return;
		if (!node._nexustoolsSelection) return;
		if (_nexustoolsIsTypingTarget(event.target)) return;
		// Phase 4B.2: a selection in a READ-ONLY lane (Automatic) is inspection only.
		// Delete does nothing there -- and must not fall through to ComfyUI's own
		// Delete either, which would remove the whole node the user was inspecting.
		if (!canEditRegions(node)) {
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		if (deleteSelectedRegion(node)) {
			event.preventDefault();
			event.stopPropagation();
		}
	},
	true
);

// --- MANUAL-02/03: Undo / Redo / Copy / Cut / Paste ---------------------------------------
// Same capture-phase listener pattern, scoped tighter: only while a press was last made INSIDE a Speaker's editor (_nexustoolsEditorFocus)
// and that Speaker is in Manual Selection. Then these shortcuts belong to the editor and never reach ComfyUI -- whose own Ctrl+Z reloads the
// graph and with it drops the Speaker's result -- even when there is nothing to undo (a quiet no-op). Anywhere else, and in Automatic, they
// are ComfyUI's as always. A text field keeps its own editing keys.
window.addEventListener(
	"keydown",
	(event) => {
		if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
		const node = _nexustoolsEditorFocus;
		if (!node || !node.graph || !isManualMode(node)) return;
		if (_nexustoolsIsTypingTarget(event.target)) return;
		const key = event.key.toLowerCase();
		if (key === "z") stepEditHistory(node, event.shiftKey);
		else if (key === "y" && !event.shiftKey) stepEditHistory(node, true);
		else if ((key === "c" || key === "x") && !event.shiftKey) copySelectedRegion(node, key === "x");
		else if (key === "v" && !event.shiftKey) pasteRegion(node);
		else return;
		event.preventDefault(); // also cancels the browser's copy / paste events, which ComfyUI would turn into node copy / paste
		event.stopImmediatePropagation();
	},
	true
);

// --- Phase 4B: Pause / Pass ------------------------------------------------------
// FRONTEND-ONLY. The mode is a node PROPERTY, node.properties.nexustoolsGate =
// { gate: "pause" | "pass" } -- not a schema widget, never in the prompt, so it
// cannot touch the python cache key and an API/headless run never sees it. A node
// without the property (every workflow saved before this phase) is Pass, and
// READING never writes the default, so opening an old workflow cannot dirty it.

// node._nexustoolsGatePreview: the Pause | Pass an open Settings panel previews (Factory reset), shown until it is saved or cancelled
function getGate(node) {
	if (node._nexustoolsGatePreview) return node._nexustoolsGatePreview;
	return node.properties && node.properties[GATE_PROP] && node.properties[GATE_PROP].gate === "pause" ? "pause" : "pass";
}

function setGate(node, gate) {
	node.properties = node.properties || {};
	node.properties[GATE_PROP] = { gate: gate === "pause" ? "pause" : "pass" };
	node._nexustoolsAction = null; // a new mode supersedes whatever the last checkpoint action was
}

// --- Phase 4C / 4C.2 / 4C.3: the checkpoint controls (3 rows, in the node body) ----
// The title-bar Pause | Pass of Phase 4B.1 was temporary: the title bar is reserved
// for the common node actions (Settings / Help). The checkpoint block is
// a real (never serialized, never in the prompt) node WIDGET placed right after the
// parameter widgets and before the waveform lanes:
//
//     [ Pause             |  Pass            ]   persistent STATE  (node.properties.nexustoolsGate)
//     [ Regenerate        |  Continue        ]   momentary ACTIONS (one Queue each, nothing stored)
//                                                (small gap)
//     [ Manual Selection  |  Clear Regions   ]   Manual mode (the schema BOOLEAN) | momentary action
//
// Phase 4C.3: the Manual Selection toggle and Clear Regions moved here from a widget row
// of their own (the real manual_selection widget is hidden and socketless; this button
// flips it), and the status line is gone -- the button states say it all.
// Being a widget, the frontend's own layout gives the block the same content width as the
// widgets around it at any node width, reserves its height, hides it when the node is
// collapsed and hit-tests it. It is painted in draw() and pressed through onPointerDown()
// -- nothing global is patched. All of it is transient frontend state: only the gate
// property (Phase 4B, unchanged) and the Manual value (its own widget) are ever saved,
// and none of the block reaches the prompt, the cache key or the backend.

const CHECKPOINT_WIDGET_NAME = "nexustools_checkpoint";
const CP_MARGIN = 15; // left / right inset: the same as the parameter widgets above
const CP_ROW_H = 20; // with the 10 px gaps, the block keeps its original 81 px: a Speaker saved before them loads unchanged
const CP_ROW_GAP = 10; // the same gap between all three rows (Pause / Pass, Regenerate / Continue, Manual Selection / Clear Regions)
const CP_PAD_TOP = 1; // inside the widget, above the first row (the frontend adds its own gap between widgets); the block keeps its height
const CP_MANUAL_SHARE = 0.66; // Manual Selection's label is the longer one
const CP_HEIGHT = CP_PAD_TOP + CP_ROW_H * 3 + CP_ROW_GAP * 2;

// The six controls for a widget `width` wide whose top is at `y` (node-local coordinates).
// Everything derives from the width the frontend passes, so it fits the minimum width and
// follows a wider node without any magic number.
function checkpointGeometry(width, y) {
	const x = CP_MARGIN;
	const w = Math.max(0, width - CP_MARGIN * 2);
	const half = w / 2;
	const manualW = Math.round(w * CP_MANUAL_SHARE);
	const y1 = y + CP_PAD_TOP;
	const y2 = y1 + CP_ROW_H + CP_ROW_GAP;
	const y3 = y2 + CP_ROW_H + CP_ROW_GAP;
	const h = CP_ROW_H;
	return {
		rows: [
			{ x, y: y1, w, h },
			{ x, y: y2, w, h },
			{ x, y: y3, w, h },
		],
		buttons: {
			pause: { x, y: y1, w: half, h },
			pass: { x: x + half, y: y1, w: w - half, h },
			regenerate: { x, y: y2, w: half, h },
			continue: { x: x + half, y: y2, w: w - half, h },
			manual: { x, y: y3, w: manualW, h },
			clear: { x: x + manualW, y: y3, w: w - manualW, h },
		},
	};
}

// --- Phase 4C.1: the checkpoint STATE Regenerate compares ---------------------------
// "Did anything that changes what this Speaker computes change since the last time it
// successfully ran?" is answered by COMPARING two small deterministic snapshots -- never
// by a sticky dirty flag -- so 2 -> 3 -> 2 is clean again. A snapshot is
//   core    the node's own serializable widget values and input links, plus, for
//           everything UPSTREAM of it (this ComfyUI's cache key is the node and all its
//           ancestors), each node's widget values, modes and links. So a changed
//           num_speakers / min_duration_on_ms, a swapped model, a different
//           audio source or Manual Selection itself all show up,
//           and a future input is covered without naming it here.
//   commit  the committed Manual regions (nexustools_edited_regions). It is only
//           compared while the effective mode is Manual: in Automatic python ignores it,
//           so a Manual ON -> OFF round trip returns to clean.
// Left out on purpose: the gate, Continue / Regenerate state, playback, selection, hover,
// node position / size -- none of them changes the result.
// Nothing random, no timestamps, nothing in the prompt or the cache key, nothing saved.
function _cpWidgetEntries(node, skip) {
	const entries = [];
	for (const w of node.widgets || []) {
		if (!w || !w.name || (skip && skip(w))) continue;
		if (w.serialize === false || (w.options && w.options.serialize === false) || w.type === "button") continue; // display-only (DOM previews, buttons)
		// a widget whose socket is linked is replaced by that link: its own value does not run
		if (node.inputs && node.inputs.some((i) => i.link != null && ((i.widget && i.widget.name === w.name) || i.name === w.name))) continue;
		const v = w.value;
		if (v === undefined || typeof v === "function") continue;
		entries.push([w.name, v]);
	}
	return entries;
}

function _cpLinkEntries(node) {
	const links = node.graph?.links; // a LinkMap: the current frontend has no _links any more
	const entries = [];
	for (const input of node.inputs || []) {
		if (input.link == null) continue;
		// through a Set / Get to the real origin: a change there (another audio file, another diarization model) must count
		const link = resolveVirtualLink(node.graph, links?.get?.(input.link) ?? links?.[input.link]);
		entries.push([input.name, link ? link.origin_id : null, link ? link.origin_slot : null]);
	}
	return entries;
}

function _cpUpstream(node) {
	const seen = new Set();
	const stack = [];
	const visit = (id) => {
		if (id != null && !seen.has(id)) {
			seen.add(id);
			stack.push(id);
		}
	};
	for (const e of _cpLinkEntries(node)) visit(e[1]);
	const list = [];
	while (stack.length) {
		const id = stack.pop();
		const n = node.graph.getNodeById(id);
		if (!n) {
			list.push({ id, missing: true }); // e.g. a subgraph boundary: the id itself is what identifies it
			continue;
		}
		const links = _cpLinkEntries(n);
		list.push({ id: n.id, type: n.type, mode: n.mode, w: _cpWidgetEntries(n), in: links });
		for (const e of links) visit(e[1]);
	}
	list.sort((a, b) => (a.id > b.id) - (a.id < b.id));
	return list;
}

// null when it cannot be computed (a Regenerate then simply stays disabled).
// Phase 6D-B: the state stays STRUCTURED ({ w, in, up }: the node's own widgets and links, and every upstream
// node's id / type / mode / widgets / links) instead of one pre-stringified blob, so a later phase can compare
// it by scope. It is only stringified, once and cached, to compare two of them (_cpStateKey).
let _cpWarned = false; // this runs every frame: say so once, not sixty times a second
function checkpointSnapshot(node) {
	try {
		const state = {
			w: _cpWidgetEntries(node, (w) => w.name === EDITED_REGIONS_WIDGET_NAME),
			in: _cpLinkEntries(node),
			up: _cpUpstream(node),
		};
		const commit = node._nexustoolsCommitWidget ? String(node._nexustoolsCommitWidget.value || "") : "";
		return { state, commit };
	} catch (e) {
		if (!_cpWarned) {
			_cpWarned = true;
			console.warn("[NexusTools] checkpoint state could not be computed:", e);
		}
		return null;
	}
}

const _cpStateKeys = new WeakMap(); // state object -> its JSON (a baseline's is computed once, not every frame)
function _cpStateKey(state) {
	let key = _cpStateKeys.get(state);
	if (key === undefined) {
		key = JSON.stringify(state);
		_cpStateKeys.set(state, key);
	}
	return key;
}

// Current state != the SETTLED baseline of the last successful Speaker execution. A baseline whose queue-side
// effects have not settled yet (see the "Phase 6D-B" block below) is not compared: its state is not final.
function checkpointDirty(node) {
	const base = node._nexustoolsBaseline;
	if (!base || !base.settled) return false; // no successful checkpoint (yet): nothing to regenerate from
	const cur = checkpointSnapshot(node);
	if (!cur) return false;
	if (_cpStateKey(cur.state) !== _cpStateKey(base.state)) return true;
	return isManualMode(node) && cur.commit !== base.commit;
}

// ONE place decides what each control may do, and both the painting and the click use
// it, so a control that looks disabled IS disabled.
//   Pause / Pass    always usable; the current one is drawn active.
//   Continue        Pause mode + a usable current result (something to proceed with).
//   Regenerate      a successful Speaker execution to compare with + a state that DIFFERS from it, in Pause AND Pass. WHAT counts
//                   as different and what a click does follow the global Regenerate Scope setting (Phase 6D-E3): the Full Workflow
//                   path (setting "workflow", or "automatic" outside every group) compares the whole upstream (checkpointDirty);
//                   the scoped path ("automatic" inside a group, or "group") compares only what its audio replay would re-run
//                   (the Speaker, the nodes inside the group, the configuration feeding them; NOT the frozen upstream). A
//                   difference that cannot be replayed is still offered ("refusable") so the click can say why.
//   Both actions    off while this node's own Continue / Regenerate is in flight, and off
//                   for a Speaker inside a subgraph (its prompt id is a path this frontend
//                   code does not resolve; Pause / Pass still work there).
// Phase 6D-E2.1: the ONE computation behind the painting, the click, node._nexustoolsCp. It reads the graph and the
// baseline, never anything a paint left behind, so it is exactly as true for a Vue block (a canvas of its own that is only repainted on
// request) as for a Classic one. `fresh` skips the 250 ms reuse of the scoped inspection: a click wants the truth of THIS moment.
function checkpointState(node, { fresh = false } = {}) {
	const gate = getGate(node);
	const a = node._nexustoolsAction;
	const busy = !!(a && a.phase !== "done");
	const root = !(node.graph && node.graph.isRootGraph === false);
	const hasResult = !!node._nexustoolsTracks;
	const scoped = root && !busy && hasResult ? _scopedRegenerate.inspect(node, { fresh }) : null; // null: the Speaker is outside every group
	const manualActive = hasResult && isManualMode(node) && node._nexustoolsResultSource === "manual"; // a Run would render these regions again
	return regenerateAvailability({ gate, hasResult, busy, root, mode: getRegenerateScope(node), scoped, wholeUpstreamDirty: () => checkpointDirty(node), manualActive });
}

// Phase 6D-E3, node-local: THIS Speaker's Regenerate Scope (validated: automatic / workflow / group; "automatic" for a node without settings).
// Read fresh by the state rule and by the click, so both always follow the node's current value. Reading writes nothing.
function getRegenerateScope(node) {
	return readSpeakerSettings(node && node.properties).regenerate.scope;
}

function checkpointButtonStates(node, st) {
	const a = node._nexustoolsAction;
	const running = a && a.phase !== "done" ? a.kind : null;
	return {
		pause: { label: "Pause", active: st.gate === "pause", enabled: true },
		pass: { label: "Pass", active: st.gate === "pass", enabled: true },
		regenerate: { label: "Regenerate", enabled: st.canRegenerate, running: running === "regenerate" },
		continue: { label: "Continue", running: running === "continue", ...continueState(node, st) },
		// Manual Selection is a toggle that can always be flipped (inactive is not disabled);
		// Clear Regions is a momentary action that only exists while the editor is live in Manual.
		manual: { label: "Manual Selection", active: isManualMode(node), enabled: true },
		clear: { label: "Clear Regions", enabled: clearRegionsAvailable(node) },
	};
}

// The block's state or look may have changed. Classic repaints the node on the next canvas frame; a Vue node paints the block on a canvas of
// its own that the frontend only redraws on request (widget.triggerDraw), so ask it too. `invalidate` first: a repaint must never be served
// from a scoped inspection older than the change that caused it.
function redrawCheckpointBlock(node) {
	if (!node) return;
	try {
		_scopedRegenerate.invalidate(node);
		if (node.graph && node.graph.setDirtyCanvas) node.graph.setDirtyCanvas(true, true);
		const widget = node._nexustoolsCheckpointWidget;
		if (widget && typeof widget.triggerDraw === "function") widget.triggerDraw();
	} catch (e) {
		// cosmetic
	}
}

// The widget's draw(): `y` is the widget's top in node-local coordinates, `width` the
// widget width the frontend derived from the node.
function drawCheckpointBlock(node, ctx, width, y, lowQ) {
	if (!ctx || (node.flags && node.flags.collapsed)) return;
	const geo = checkpointGeometry(width, y);
	const widget = node._nexustoolsCheckpointWidget;
	if (widget) widget._nexustoolsGeo = { width, y }; // the layout this block was LAST painted with, by whichever renderer painted it (see checkpointHit)
	const cp = checkpointState(node); // the same rule the click uses; its scoped part is reused for 250 ms between frames
	const states = checkpointButtonStates(node, cp);
	ctx.save();

	// Pause / Pass / Regenerate / Continue / Manual Selection / Clear Regions: one visual family (geometry, fonts, icons). Pause and Pass take
	// the global NexusTools colors (as every Pause | Pass), the others THIS node's own (appearance.button_colors); every other tone of a
	// button -- idle, disabled, running -- is mixed from its color.
	const colors = node._nexustoolsAppearance.buttons;

	// row 1 -- persistent STATE: the current half is filled in its own colour, the other one is quiet (a dark hint of its colour)
	const stateSeg = (key) => gateSegment(ctx, geo.buttons[key], key, states[key].active);
	_cpDrawRow(ctx, geo.rows[0], [stateSeg("pause"), stateSeg("pass")], GATE_BORDER, lowQ);

	// row 2 -- momentary ACTIONS: raised in their colour when usable, brighter while running, flat and dim (a dark hint of it) when not
	const actionSeg = (key, icon) => {
		const s = states[key];
		const rect = geo.buttons[key];
		const color = colors[key];
		if (s.running) return { rect, fill: mixColor(color, "#ffffff", 0.22), text: "#ffffff", label: s.label, font: CP_FONT_ACTIVE, icon };
		if (s.enabled) return { rect, fill: buttonGradient(ctx, rect, color), text: "#ffffff", label: s.label, font: CP_FONT, icon };
		return { rect, fill: mixColor(color, "#222325", 0.84), text: mixColor(color, "#666a70", 0.72), label: s.label, font: CP_FONT, icon };
	};
	const anyUsable = states.regenerate.enabled || states.continue.enabled || states.regenerate.running || states.continue.running;
	_cpDrawRow(ctx, geo.rows[1], [actionSeg("regenerate", "regenerate"), actionSeg("continue", "continue")], anyUsable ? "#8a93a1" : "#38393c", lowQ);

	// row 3 -- Manual Selection (a toggle: orange while Manual, neutral -- never disabled --
	// in Automatic) | Clear Regions (a momentary action: dim until the editor is live in Manual)
	const manualRect = geo.buttons.manual;
	const manualOn = states.manual.active;
	const manualSeg = {
		rect: manualRect,
		fill: manualOn ? buttonGradient(ctx, manualRect, colors.manual) : "#26282b",
		text: manualOn ? "#ffffff" : "#9aa0a8",
		label: states.manual.label,
		font: manualOn ? CP_FONT_ACTIVE : CP_FONT,
		icon: MANUAL_ICON_SVG,
	};
	const clearRect = geo.buttons.clear;
	const clearSeg = states.clear.enabled
		? { rect: clearRect, fill: buttonGradient(ctx, clearRect, colors.clear), text: "#ffffff", label: states.clear.label, font: CP_FONT, icon: ERASER_ICON_SVG }
		: { rect: clearRect, fill: "#222325", text: "#666a70", label: states.clear.label, font: CP_FONT, icon: ERASER_ICON_SVG };
	_cpDrawRow(ctx, geo.rows[2], [manualSeg, clearSeg], "#5a5f66", lowQ);
	ctx.restore();
}

function checkpointHit(node, pos) {
	const widget = node._nexustoolsCheckpointWidget;
	if (!widget || !pos) return null;
	// The frontend expresses the pointer in the space of the renderer that painted the block: node-local coordinates in a Classic node,
	// the block's own canvas (painted at y = 1) in a Vue node. Either way that is exactly the (width, y) the block was last PAINTED with,
	// which draw() records. `last_y` is only a Classic layout leftover: stale (or absent) once Vue paints the block.
	const painted = widget._nexustoolsGeo;
	const width = painted ? painted.width : widget.width || node.size[0];
	const y = painted ? painted.y : widget.last_y;
	if (y === undefined) return null;
	const geo = checkpointGeometry(width, y);
	for (const key of Object.keys(geo.buttons)) {
		const r = geo.buttons[key];
		if (pos[0] >= r.x && pos[0] <= r.x + r.w && pos[1] >= r.y && pos[1] <= r.y + r.h) return key;
	}
	return null;
}

// The widget's onPointerDown (called by the frontend before anything else on a press
// inside the widget): true = "this press was mine" (no drag, no selection). The gaps
// belong to the widget too, and a DISABLED control swallows the press and does nothing.
// Only the primary button acts.
function checkpointPointerDown(node, pointer, canvas) {
	const e = pointer && pointer.eDown;
	if ((e && e.button) || (node.flags && node.flags.collapsed)) return false;
	const gm = canvas && canvas.graph_mouse;
	if (!gm) return true;
	const key = checkpointHit(node, paintedPoint(node, node._nexustoolsCheckpointWidget?._nexustoolsGeo?.width ?? node.size[0], gm));
	if (!key) return true;
	const pressed = checkpointButtonStates(node, checkpointState(node, { fresh: true }))[key];
	if (!(key === "continue" ? pressed.clickable : pressed.enabled)) return true;
	if (key === "pause" || key === "pass") chooseGate(node, key);
	else if (key === "manual") toggleManual(node);
	else if (key === "clear") clearAllRegions(node);
	else if (key === "continue") continueAction(node);
	else checkpointAction(node, key);
	if (key === "manual" || key === "clear") focusManualEditor(node); // editor controls: Ctrl+Z right after Clear Regions undoes it
	return true;
}

// --- Regenerate: ONE queue, through the same funnel as the Run button --------------------
// Regenerate calls app.queuePrompt() (or, for a Speaker in a group, the scoped replay): the prompt, the cache key and the workflow are exactly
// what a normal Run would send, so Manual edits (already committed to the nexustools_edited_regions widget) are consumed as they are.
//   Regenerate  = a normal Pause-style Run. There is NO supported way to invalidate one node's ancestry in this ComfyUI (see the Phase 4C
//                 report: the only server-side control is /free, which replaces the WHOLE cache), so it recomputes exactly what ComfyUI itself
//                 considers changed -- including what the frontend's own control_after_generate widgets changed -- and stops at the Speaker
//                 again. Nothing is forced or faked. (Phase 4C.1: it is only available when the state differs from the last successful Speaker
//                 execution; with LOCAL Manual ON it first leaves Manual -- abandonLocalManual -- and puts it back if no Speaker result comes.)
//   Continue    = Phase 6D-F1.1: NOT a queue of the whole workflow any more -- see continueAction() below (replay of the paused Speaker output
//                 checkpoint; the Speaker and its ancestry do not run at all).

async function checkpointAction(node, kind) {
	const st = checkpointState(node, { fresh: true });
	if (kind !== "regenerate" || !st.canRegenerate) return;
	node._nexustoolsAction = { kind, phase: "queued", promptId: null };
	// Phase 6D-E2: a Speaker inside a group regenerates by SCOPED AUDIO REPLAY, or is refused with a toast -- NEVER by a silent full-workflow
	// run. (Only a Speaker outside every group keeps the full-workflow Regenerate below.) Decided, and the checkpoint files verified, before
	// anything is changed or queued.
	let scoped = null;
	if (kind === "regenerate") {
		try {
			scoped = await _scopedRegenerate.prepare(node);
		} catch (e) {
			console.warn("[NexusTools] scoped Regenerate could not be prepared:", e);
			scoped = { kind: "refuse" };
		}
		if (scoped.kind === "refuse") {
			node._nexustoolsAction = null;
			redrawCheckpointBlock(node);
			return;
		}
	}
	// Regenerate is the Automatic checkpoint: a LOCAL Manual toggle is left behind first.
	const rollback = kind === "regenerate" ? abandonLocalManual(node) : null;
	node._nexustoolsRollback = rollback;
	redrawCheckpointBlock(node);
	let refusedBeforeQueue = false;
	try {
		if (scoped && scoped.kind === "scoped") {
			const outcome = await scoped.submit();
			// a replay the safety check refused (an outside DATA dependency): the toast is shown and nothing was queued
			refusedBeforeQueue = !!(outcome && outcome.queued === false && outcome.code);
		} else await app.queuePrompt(0, 1);
	} catch (e) {
		console.warn(`[NexusTools] ${kind} could not queue:`, e);
	} finally {
		if (rollback) {
			// app.queuePrompt reports a rejected / failed Queue by a dialog, not by throwing:
			// the wrapper below stamps the prompt id on a Queue that reached the server (and
			// `failed` on one it refused), so wait a moment for either before deciding the
			// Regenerate never happened. A refusal before any queue call needs no waiting at all.
			const t0 = Date.now();
			while (!refusedBeforeQueue && !rollback.promptId && !rollback.failed && Date.now() - t0 < 1500) await new Promise((r) => setTimeout(r, 50));
			if (!rollback.promptId && node._nexustoolsRollback === rollback) {
				node._nexustoolsRollback = null;
				restoreLocalManual(node, rollback);
			}
		}
		const a = node._nexustoolsAction;
		if (a && a.phase === "queued") node._nexustoolsAction = null; // never reached the server (validation error, cancelled)
		redrawCheckpointBlock(node);
	}
}

// --- Phase 6D-F1.1: Continue = REPLAY of the paused Speaker's OUTPUT checkpoint ---------------------
// The click is authoritative (the button only hints): the decision (no checkpoint / stale / over the limit / missing), the file verification and the
// replay prompt are all made here, BEFORE anything is queued, and a refusal is one compact toast -- never a Full Workflow fallback. A successful
// Continue runs the replay node + the downstream only: no Speaker, nothing upstream of it, no new checkpoint, no baseline change, so it can be
// repeated against the same paused result (the CURRENT downstream graph / settings are used every time).
// MANUAL-01: Manual Selection is authoritative. When the ONLY difference from the paused result is Manual itself -- the committed regions
// and the manual_selection flag; the Speaker's other widgets, its links and everything upstream are unchanged, so the paused vocals are still
// exactly the vocals these regions belong to -- Continue renders the committed regions onto the checkpoint's vocals (the replay's
// `manual_regions`, the Speaker's own Manual renderer on the server) instead of refusing as stale. No separation, no diarization, no upstream
// runs; the checkpoint file is not rewritten, so the previous result stays intact whatever happens. The regions must be manual state made for
// this same audio (their token is the paused result's manual token) and the editor must be live in Manual (canEditRegions). Otherwise null,
// and Continue behaves exactly as before.
const _manualStripped = new WeakMap(); // baseline state -> its key without the manual_selection flag (computed once per baseline)
function _stateKeyWithoutManual(state, cache) {
	let key = cache ? _manualStripped.get(state) : undefined;
	if (key === undefined) {
		// the diarization model's switches are left out too: Manual regions are rendered onto the paused vocals, which no model produced
		key = JSON.stringify({ ...state, w: state.w.filter(([name]) => name !== MANUAL_WIDGET_NAME), up: (state.up || []).filter((e) => e.type !== MODELS_LOADER) });
		if (cache) _manualStripped.set(state, key);
	}
	return key;
}

function manualContinueRegions(node) {
	if (!canEditRegions(node)) return null;
	const base = node._nexustoolsBaseline;
	if (!base || !base.settled) return null;
	const cur = checkpointSnapshot(node);
	if (!cur || !cur.commit) return null;
	if (_stateKeyWithoutManual(cur.state, false) !== _stateKeyWithoutManual(base.state, true)) return null;
	let token = null;
	try {
		token = JSON.parse(cur.commit).provenance;
	} catch (e) {
		return null;
	}
	return token && token === node._nexustoolsManualProvenance ? cur.commit : null;
}

// The regions the Speaker's outputs were last rendered with: those of the last Manual Continue of this result, else the result's own.
function renderedRegionsKey(node) {
	const base = node._nexustoolsBaseline;
	return (base && base.continuedKey) || resultRegionsKey(node._nexustoolsTracks);
}

// A result's preview files, offered to Continue only while the committed Manual regions differ from what was last rendered: a Pass result
// (nothing captured) then renders them onto the files; once that Continue has run, the same regions are clean again.
function manualContinueSource(node, manualRegions) {
	const files = node._nexustoolsReplayFiles;
	return manualRegions && files && commitRegionsKey(manualRegions) !== renderedRegionsKey(node) ? files : null;
}

// Continue is live in Pause (the checkpoint Continue) and, in Pass, for Manual regions that have not been rendered yet.
function continueState(node, st) {
	const root = !(node.graph && node.graph.isRootGraph === false);
	const idle = root && !st.busy;
	const manualRegions = idle ? manualContinueRegions(node) : null;
	const previewSource = manualContinueSource(node, manualRegions);
	const live = idle && (st.gate === "pause" || !!previewSource);
	const decision = classifyContinue({ baseline: node._nexustoolsBaseline, regenerate: st.regenerate, manualRegions: live ? manualRegions : null, previewSource });
	return continueButtonState({ live, hasResult: st.hasResult, decision });
}

async function continueAction(node) {
	const st = checkpointState(node, { fresh: true });
	if (!continueState(node, st).clickable) return;
	const regenerate = st.regenerate; // read BEFORE the action below marks the node busy: a busy node always reports "clean", which would hide a stale checkpoint
	const manualRegions = manualContinueRegions(node); // the regions as they are at the click
	const previewSource = manualContinueSource(node, manualRegions);
	// what a successful Continue renders (see _finishAction): the same regions are then clean
	node._nexustoolsAction = { kind: "continue", phase: "queued", promptId: null, renderedKey: manualRegions ? commitRegionsKey(manualRegions) : null };
	redrawCheckpointBlock(node);
	try {
		const prepared = await _continue.prepare(node, { regenerate, manualRegions, previewSource });
		if (prepared.kind !== "continue") return;
		const outcome = await prepared.submit();
		const a = node._nexustoolsAction;
		if (a && a.kind === "continue" && a.phase === "queued" && outcome && outcome.queued && outcome.promptId) {
			// the replay prompt has no Speaker, so the queue wrapper cannot stamp this action with the prompt id: do it here
			a.promptId = outcome.promptId;
			if (_finishedPrompts.has(outcome.promptId)) _finishAction(node, _finishedPrompts.get(outcome.promptId)); // already over (fully cached Run)
			else a.phase = "running";
		}
	} catch (e) {
		console.warn("[NexusTools] Continue could not queue:", e);
	} finally {
		const a = node._nexustoolsAction;
		if (a && a.kind === "continue" && a.phase === "queued") node._nexustoolsAction = null; // refused, or never reached the server
		redrawCheckpointBlock(node);
	}
}

// A finished prompt ends the action of the node that started it: Continue leaves a
// "Continued" status until the next Run supersedes it; Regenerate simply falls back to
// the checkpoint state ("Paused here"); a failed / interrupted run clears it.
// A fully cached Run finishes in a few milliseconds, so its completion event can reach
// the browser BEFORE the HTTP answer that carries the prompt id: finished ids are
// remembered (bounded), and an action that learns its id afterwards is ended at once.
const _finishedPrompts = new Map(); // prompt id -> the event type that finished it

function _finishAction(node, type) {
	const a = node._nexustoolsAction;
	if (!a) return;
	const base = node._nexustoolsBaseline;
	if (type === "execution_success" && a.kind === "continue" && a.renderedKey && base) base.continuedKey = a.renderedKey; // kept with the tab's baseline
	node._nexustoolsAction = type === "execution_success" && a.kind === "continue" ? { kind: "continue", phase: "done", promptId: a.promptId } : null;
	redrawCheckpointBlock(node);
}

// --- Phase 4C.1: the baseline of the last SUCCESSFUL Speaker execution ------------------
// The state a Queue was SUBMITTED with is snapshotted by the queue wrapper; it becomes a
// node's baseline only when ComfyUI reports that this Speaker really executed for that
// prompt (`executed`) or was served from cache for it (`execution_cached`) -- never on
// submission alone, so a rejected / failed Queue leaves the old baseline and the
// difference (Regenerate stays enabled). Any successful Speaker execution counts: a
// normal Run, a Regenerate, a Continue. The baseline is runtime-only (a plain property
// of the live node, never serialized, workflow untouched), so a freshly loaded node has
// none and Regenerate stays disabled until a result exists.
// A fully cached Run can finish before the HTTP answer that reveals its prompt id, so
// both orders are handled: results are remembered per prompt (bounded) and promoted as
// soon as the submission's snapshot is registered.
const _cpRuns = new Map(); // prompt id -> { snaps: Map(node id -> candidate baseline), done: Set(node id), workflow: the tab it was queued from }
const _cpResults = new Map(); // prompt id -> Set(node id): nodes that executed / were served from cache
let _executingPrompt = null; // the prompt the server is executing: every "executed" until the next execution_start belongs to it
api.addEventListener("execution_start", (event) => {
	_executingPrompt = event.detail?.prompt_id || null;
});

// The baselines of each open workflow TAB. A tab switch (or ComfyUI's own Undo) rebuilds every node of the graph, but ComfyUI keeps the tab's
// ComfyWorkflow object -- its change tracker and last outputs -- until the tab is closed: the baselines live beside it, workflow -> Map(Speaker
// id -> baseline), and are collected with it. Runtime-only, never serialized. node._nexustoolsBaseline reads / writes the ACTIVE tab's entry
// (the nodes on screen are always the active tab's; see onNodeCreated); a Run is promoted into the tab it was queued from, even when another
// tab is on screen by the time the Speaker finishes.
const _tabBaselines = new WeakMap();
const _baselineTabs = new WeakMap(); // baseline -> the workflow tab it was promoted into
const _unseenBaselines = new WeakSet(); // promoted while their tab was not on screen: their result has not been displayed yet
function activeWorkflowOf() {
	return app.extensionManager?.workflow?.activeWorkflow || null;
}
// ComfyUI's node locator id: "<id>" in the root graph, "<subgraph uuid>:<id>" inside a subgraph (the key of its node outputs too).
function nodeLocatorOf(node) {
	return node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id);
}
function tabBaselines(workflow) {
	if (!workflow) return null;
	let map = _tabBaselines.get(workflow);
	if (!map) {
		map = new Map();
		_tabBaselines.set(workflow, map);
	}
	return map;
}
// The checkpoint lifecycles ask this instead of looking at the node on screen, which may belong to another tab by the time a run ends.
function isSpeakerBaseline(speakerId, candidate) {
	return tabBaselines(_baselineTabs.get(candidate))?.get(String(speakerId)) === candidate;
}

function _cpPromote(promptId) {
	const run = _cpRuns.get(promptId);
	const seen = _cpResults.get(promptId);
	const baselines = run && tabBaselines(run.workflow);
	if (!seen || !baselines) return;
	const onScreen = run.workflow === activeWorkflowOf();
	for (const id of seen) {
		const snap = run.snaps.get(id);
		if (!snap || run.done.has(id)) continue;
		run.done.add(id);
		baselines.set(id, snap);
		_baselineTabs.set(snap, run.workflow);
		if (!onScreen) _unseenBaselines.add(snap); // its "executed" reached no node of that tab: restoreResult shows it as a fresh result
		const waiting = run.paused && run.paused.get(id); // submitted in Pause and now holding its result: it waits for the user
		const node = onScreen && app.graph ? app.graph.getNodeById(id) : null;
		if (!node || node.type !== TARGET_NODE) {
			if (waiting) notifyUserAttention(waiting, `${promptId}:${id}`, run.workflow); // its tab is not on screen: notified all the same
			continue;
		}
		// a Regenerate that abandoned local Manual has now really produced its result: keep it abandoned
		if (node._nexustoolsRollback && node._nexustoolsRollback.promptId === promptId) node._nexustoolsRollback = null;
		redrawCheckpointBlock(node);
		const a = node._nexustoolsAction; // a Continue of this Speaker is not a wait
		if (waiting && !(a && a.kind === "continue" && a.promptId === promptId)) notifyUserAttention(node, `${promptId}:${id}`, run.workflow);
	}
}

// Every reported node id is noted: _cpPromote only promotes the Speakers the submission snapshotted, and the Speaker may belong to a tab that
// is not on screen any more.
function _cpNoteResults(promptId, nodeIds) {
	if (!promptId) return;
	for (const id of nodeIds) {
		if (!_cpResults.has(promptId)) {
			_cpResults.set(promptId, new Set());
			dropOldestOver(_cpResults, 64);
		}
		_cpResults.get(promptId).add(String(id));
	}
	_cpPromote(promptId);
}

// --- Phase 6D-B: the baseline is two things, captured at two different moments -----------------
//   prompt   the API prompt that was SUBMITTED for this Speaker execution (a reference, nothing is copied):
//            what produced the checkpoint, for the scoped Regenerate / Continue of a later phase.
//   state    the graph / widget state once the queue's own side effects have SETTLED: what the checkpoint
//            dirty comparison uses. app.queuePrompt runs beforeQueued -> graphToPrompt -> api.queuePrompt ->
//            afterQueued, and afterQueued is where `control_after_generate` advances a seed. The submission
//            snapshot therefore still holds the OLD seed while the workflow already shows the new one: a
//            checkpoint that was just reached would look changed. The state is re-read when ComfyUI reports
//            `promptQueued` -- the frontend's own "this queue call has finished, afterQueued included" event,
//            dispatched once per app.queuePrompt item after every batch -- so no timer is involved.
//   commit   the committed Manual regions the prompt was built with (unchanged, compared only in Manual).
// A candidate is { id, prompt, state, commit, settled }. Until it settles, `state` is the submission snapshot
// and `settled` is false (checkpointDirty then compares nothing). A submission that did not come through
// app.queuePrompt (another extension calling api.queuePrompt) has no afterQueued to wait for and is settled at
// once. Everything is runtime-only: a plain property of the live node, never serialized.
const _cpUnsettled = new Map(); // accepted candidate still waiting for its app.queuePrompt call to finish -> the workflow tab it was queued from

function _cpSettle() {
	for (const [candidate, workflow] of _cpUnsettled) {
		// another tab on screen: its node with this id is not this Speaker, so the candidate keeps its submission state
		const node = workflow === activeWorkflowOf() && app.graph && app.graph.getNodeById(candidate.id);
		const snap = node && node.type === TARGET_NODE ? checkpointSnapshot(node) : null;
		if (snap) candidate.state = snap.state; // a node that is gone keeps its submission state
		candidate.settled = true;
		redrawCheckpointBlock(node);
	}
	_cpUnsettled.clear();
}
api.addEventListener("promptQueued", _cpSettle);

// The Speakers of a submission, snapshotted at the instant the request is built.
function _cpSnapshotSubmission(payload) {
	const out = payload && payload.output;
	if (!out || !app.graph) return null;
	const snaps = new Map();
	for (const id of Object.keys(out)) {
		if (!out[id] || out[id].class_type !== TARGET_NODE) continue;
		const node = app.graph.getNodeById(id);
		if (!node || node.type !== TARGET_NODE) continue;
		const snap = checkpointSnapshot(node);
		if (snap) snaps.set(id, { id, prompt: out, state: snap.state, commit: snap.commit, settled: false, checkpoints: null, outputCheckpoint: null });
	}
	return snaps.size > 0 ? snaps : null;
}

api.addEventListener("executed", (event) => {
	const d = event.detail;
	if (d && d.prompt_id && d.node != null) _cpNoteResults(d.prompt_id, [d.node]);
});

// The Run's model switch (applyPendingModel) is settled once ComfyUI's queue call is over: a failure there skips afterQueued
const _appQueuePrompt = app.queuePrompt;
app.queuePrompt = async function (...args) {
	try {
		return await _appQueuePrompt.apply(this, args);
	} finally {
		settleRunRollbacks();
	}
};

for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, (event) => {
		const pid = event.detail && event.detail.prompt_id;
		if (!pid) return;
		_finishedPrompts.set(pid, type);
		dropOldestOver(_finishedPrompts, 64);
		if (!app.graph) return;
		for (const node of app.graph._nodes || []) {
			if (node.type !== TARGET_NODE) continue;
			const a = node._nexustoolsAction;
			if (a && a.promptId === pid) _finishAction(node, type);
			// the Run is over and this Speaker never produced a result for it: put local Manual back
			const rb = node._nexustoolsRollback;
			if (rb && rb.promptId === pid) {
				node._nexustoolsRollback = null;
				restoreLocalManual(node, rb);
			}
		}
	});
}

// Events that can change what the checkpoint blocks may offer without touching a Speaker: an edit anywhere upstream (graphChanged, the
// frontend's change tracker: widget values, links, group / node moves) or a run starting / ending. Each one repaints the blocks ONCE.
function refreshAllCheckpointBlocks() {
	try {
		forEachSpeakerNode(redrawCheckpointBlock);
	} catch (e) {
		// cosmetic
	}
}
for (const type of ["graphChanged", "execution_start", "execution_success", "execution_error", "execution_interrupted", "execution_cached"]) api.addEventListener(type, refreshAllCheckpointBlocks);

function chooseGate(node, gate) {
	if (getGate(node) === gate) return; // no change: never dirties the workflow
	setGate(node, gate);
	redrawCheckpointBlock(node);
	markWorkflowChanged();
}

// A property edit is not a widget edit: ask ComfyUI's change tracker to look now, so the
// workflow is marked modified (and the change is undoable / saved).
function markWorkflowChanged() {
	try {
		app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();
	} catch (e) {
		// tracker unavailable -- the next normal interaction picks the change up
	}
}

// The Pause planner (computePauseTargets, gateModeFromWorkflow, isPromptLink) is shared with Save Video: nexustools_pause.js.

// An output node of the frontend's registry: what the scoped Regenerate and the Continue run after the Speaker.
const isRegistryOutput = (classType) => isOutputNodeClass(window.LiteGraph && window.LiteGraph.registered_node_types, classType);

// Phase 6D-E1: internal AUDIO checkpoint capture + its transactional lifecycle (see nexustools_audio_checkpoints.js). Runtime-only;
// it only adds capture nodes to the SUBMITTED prompt copy and never changes Regenerate, Continue, Pause or Pass.
const _audioCheckpoints = installAudioCheckpoints({
	app,
	api,
	speakerClass: TARGET_NODE,
	isBaseline: isSpeakerBaseline,
	onStateChanged: (node) => redrawCheckpointBlock(node),
	watchOwner: (owner, release) => whenWorkflowClosed(app, owner, "audioCheckpoints", release), // its tab closed: its checkpoints go
});

// Phase 6D-E2: Regenerate of a Speaker inside a group = scoped AUDIO replay (nexustools_scoped_regenerate.js). Pause -> the Speaker is the
// native target; Pass -> the Speaker plus its downstream outputs, picked by the same planner a normal Run uses.
const _scopedRegenerate = createScopedRegenerate({
	app,
	api,
	manager: _audioCheckpoints,
	getGate,
	getMode: getRegenerateScope,
	activeWorkflow: () => app.extensionManager?.workflow?.activeWorkflow ?? null,
	resultChain: (node, tab) => _continue.resultChain(node, tab),
	snapshot: checkpointSnapshot,
	isManual: isManualMode,
	planTargets: (prompt, workflow) => {
		const plan = computePauseTargets(prompt, workflow, new Set());
		return plan ? plan.targets : null;
	},
	isOutput: isRegistryOutput,
	toast: showToast,
});

// Phase 6D-F1.1: the Continue OUTPUT checkpoint of a paused Speaker result (nexustools_speaker_output.js) -- a second, independent lifecycle next to the
// boundary checkpoint above. The capture nodes go into the SUBMITTED prompt copy only; the "Continue checkpoint limit" setting is read at each
// Pause submission (never subscribed to: changing it queues nothing, changes no baseline and deletes no checkpoint).
const _speakerOutputs = installSpeakerOutputCheckpoints({
	app,
	api,
	watchOwner: (owner, release) => whenWorkflowClosed(app, owner, "speakerOutput", release), // its tab closed: its checkpoints go
	speakerClass: TARGET_NODE,
	isBaseline: isSpeakerBaseline,
	// THIS Speaker's Continue checkpoint limit (3 for a node without settings), read at each Pause submission. Reading writes nothing.
	getLimitMinutes: (speakerId) => {
		const node = app.graph && app.graph.getNodeById(speakerId);
		return readSpeakerSettings(node && node.type === TARGET_NODE ? node.properties : null).continue.checkpoint_limit_minutes;
	},
	onStateChanged: (node) => redrawCheckpointBlock(node),
	// a Pass Speaker's checkpoint stands for it in its Run's resume chain while it still shows that result (the same check as its Continue's)
	stillShows: (speakerId, generationId) => {
		const n = app.graph?.getNodeById(speakerId);
		return n?.type === TARGET_NODE && stillShowsCheckpoint(_continue.decide(n), generationId, n._nexustoolsBaseline?.commit);
	},
});
// Clear Results: the Speaker's result goes -- what it shows, its baseline of this tab (Regenerate and Continue wait for the next Run) and both its
// checkpoints of this tab on the server. Its Manual edits (nexustools_edited_regions, saved with the workflow) and settings stay. Resolves with
// the checkpoint ids that could not be deleted.
addResultsClearer(TARGET_NODE, async (node, workflow) => {
	stopLoop(node);
	stopFullTrack(node);
	setActiveLoopRegion(node, null);
	tabBaselines(workflow)?.delete(nodeLocatorOf(node));
	node._nexustoolsAction = node._nexustoolsRollback = node._nexustoolsScopeCache = null;
	node._nexustoolsTracks = node._nexustoolsSelection = node._nexustoolsDrag = node._nexustoolsResultSource = node._nexustoolsModelSlot = node._nexustoolsPayloadKey = null;
	node._nexustoolsEditableRegions = {};
	node._nexustoolsProvenance = node._nexustoolsManualProvenance = "";
	node._nexustoolsPreviewUrl = node._nexustoolsPreviewBufferPromise = node._nexustoolsReplayFiles = node._nexustoolsSpeakerBuf = node._nexustoolsPreviewTracks = node._nexustoolsClipboard = null;
	node._nexustoolsTrackBuffers = new Map();
	node._nexustoolsCursorSec = 0;
	node._nexustoolsCursorShown = false;
	resetEditHistory(node);
	node._nexustoolsRedraw?.();
	redrawCheckpointBlock(node);
	if (node.graph?.isRootGraph === false) return [];
	return (await Promise.all([_speakerOutputs.release(workflow, String(node.id)), _audioCheckpoints.release(workflow, String(node.id))])).flat();
});

const _continue = createContinue({
	app,
	api,
	manager: _speakerOutputs,
	getRegenerate: (node) => checkpointState(node, { fresh: true }).regenerate,
	getManualRegions: (node) => manualContinueRegions(node),
	getPreviewSource: manualContinueSource,
	planTargets: (prompt, workflow, released) => {
		const plan = computePauseTargets(prompt, workflow, released || new Set());
		return plan ? plan.targets : null;
	},
	isOutput: isRegistryOutput,
	toast: showToast,
});

// D · ERes2Net Fixed Centroids cannot count speakers: a Run that would give it num_speakers 0 (Automatic) is refused before anything is
// sent or started (nodes/speaker_diarization.py refuses it too, for prompts that do not come from this page). Only a certain case is
// refused here: a linked num_speakers / Manual Selection / switch, or a loader the graph does not resolve, goes on to that check.
const FIXED_CENTROIDS_AUTOMATIC = "ERes2Net Fixed Centroids requires num_speakers from 1 to 4.";
const MODELS_LOADER = "NexusTools_DiarizationModelsLoader";
const onlyModelD = (enabled) => enabled("enable_d") === true && ["enable_a", "enable_b", "enable_c"].every((name) => enabled(name) === false);

function fixedCentroidsAutomaticInGraph(graph) {
	const linkOf = (id) => (id == null ? null : (graph.links?.get?.(id) ?? graph.links?.[id]));
	const linked = (node, name) => node.inputs?.some((i) => (i.widget?.name ?? i.name) === name && i.link != null);
	const value = (node, name) => (linked(node, name) ? undefined : node.widgets?.find((w) => w.name === name)?.value);
	for (const node of graph?.nodes ?? []) {
		if (node.mode === 2 || node.mode === 4) continue; // muted / bypassed: not sent
		if (node.subgraph && fixedCentroidsAutomaticInGraph(node.subgraph)) return true;
		if (node.type !== TARGET_NODE || value(node, "num_speakers") !== 0) continue;
		if (linked(node, MANUAL_WIDGET_NAME) || (value(node, MANUAL_WIDGET_NAME) ?? false) !== false) continue; // Manual runs no model
		let origin = linkOf(node.inputs?.find((i) => i.name === "diarization_models")?.link);
		origin = origin && graph.getNodeById(origin.origin_id);
		while (origin?.type === "Reroute") {
			const link = linkOf(origin.inputs?.[0]?.link);
			origin = link && graph.getNodeById(link.origin_id);
		}
		if (origin?.type === MODELS_LOADER && origin.mode === 0 && onlyModelD((name) => value(origin, name))) return true;
	}
	return false;
}

addQueueRefusal({
	title: "Speaker Diarization - NexusTools",
	graph: (root) => (fixedCentroidsAutomaticInGraph(root) ? FIXED_CENTROIDS_AUTOMATIC : null),
	prompt: (output) => {
		for (const node of Object.values(output)) {
			const inputs = node.class_type === TARGET_NODE ? node.inputs || {} : null;
			if (!inputs || inputs.num_speakers !== 0 || (inputs[MANUAL_WIDGET_NAME] ?? false) !== false) continue;
			const loader = Array.isArray(inputs.diarization_models) ? output[inputs.diarization_models[0]] : null;
			if (loader?.class_type === MODELS_LOADER && onlyModelD((name) => loader.inputs?.[name] ?? false)) return FIXED_CENTROIDS_AUTOMATIC;
		}
		return null;
	},
});

// The Speaker's part of every browser Run (the queue wrapper itself is the Pause engine's: nexustools_pause.js installPauseQueue):
// its baselines, its checkpoint captures and its action status.
installPauseQueue(app, api);
addPauseQueueParticipant({
	prepare(args, run) {
		const { plan } = run;
		// The submitted Speakers themselves, found now: by the server's answer the user may be on another tab, whose node with the same id
		// is not one of them (accepted() uses these, never a new lookup).
		const nodes = new Map();
		try {
			const out = args[1] && args[1].output;
			for (const id of Object.keys(out || {})) {
				const node = out[id] && out[id].class_type === TARGET_NODE && app.graph && app.graph.getNodeById(id);
				if (node && node.type === TARGET_NODE) nodes.set(id, node);
			}
		} catch (e) {
			// status only
		}
		// Phase 4C.1: the checkpoint state this request is submitted with (promoted to a
		// baseline only once the Speaker has really executed / been served from cache).
		let snaps = null;
		let paused = null; // the snapshotted Speakers submitted in Pause: id -> what their notification needs, should their tab be off screen then
		try {
			snaps = _cpSnapshotSubmission(args[1]);
			paused = snaps && new Map();
			for (const id of snaps ? snaps.keys() : []) {
				const node = app.graph.getNodeById(id);
				// node.properties itself: a notification setting saved while this tab is still on screen is the one used
				if (getGate(node) === "pause") paused.set(id, { id: node.id, type: node.type, title: node.title, properties: node.properties, graph: { id: node.graph?.id } });
			}
		} catch (e) {
			snaps = null;
		}
		// Phase 6D-E1: capture nodes go into an isolated COPY of the prompt that is actually submitted (fail open); the candidate baseline
		// above already holds the original, unmodified prompt.
		let cpPlan = null;
		const cpOriginalOutput = args[1] && args[1].output; // a scoped replay is marked by this object
		try {
			const prepared = _audioCheckpoints.prepare(args[1], run.submittedFrom);
			if (prepared.plan) {
				cpPlan = prepared.plan;
				args = [args[0], prepared.payload, ...args.slice(2)];
			}
		} catch (e) {
			cpPlan = null;
		}
		// Phase 6D-F1.1: one Continue output-capture node behind every PAUSED Speaker that really executes in this request (fail open). It is an output
		// node and becomes a native target next to the Speaker, so the Pause run is  ancestors -> Speaker -> capture  and the downstream stays held.
		// A Pass Speaker gets one when a held gate reads it, or a Voice Changer / Mixer in Pass whose Update output may need it later (run.resumable).
		let outPlan = null;
		try {
			const workflowOf = args[1] && args[1].workflow;
			const readers = [...(plan ? plan.held : []), ...(run.resumable ?? [])];
			const prepared = _speakerOutputs.prepare({ payload: args[1], options: args[2], isPaused: (id) => _gateModeFromWorkflow(workflowOf, id) === "pause", held: plan || readers.length ? readers : null, owner: run.submittedFrom });
			if (prepared.plan) {
				outPlan = prepared.plan;
				args = [args[0], prepared.payload, prepared.options === undefined ? args[2] : prepared.options, ...args.slice(3)];
			}
		} catch (e) {
			outPlan = null;
		}
		run.speaker = { nodes, snaps, paused, cpPlan, cpOriginalOutput, outPlan };
		return args;
	},
	refused(args, run) {
		// refused by the server (e.g. validation): tell a waiting Regenerate of the submitted Speakers that nothing was queued
		try {
			for (const node of run.speaker.nodes.values()) {
				if (node._nexustoolsRollback && !node._nexustoolsRollback.promptId) node._nexustoolsRollback.failed = true;
			}
		} catch (e2) {
			// cosmetic
		}
	},
	accepted(args, result, run) {
		const { submittedFrom, explicit } = run;
		const { nodes, snaps, paused, cpPlan, cpOriginalOutput, outPlan } = run.speaker;
		try {
			// Status only (an accepted submission): which Speakers this Run held at the checkpoint,
			// and which prompt a Continue / Regenerate started (its completion event ends the action).
			const promptId = result && typeof result.prompt_id === "string" ? result.prompt_id : null;
			// ComfyUI accepts a prompt whose VALID branches can run and reports the rest in node_errors;
			// such a Queue did not really carry out a Continue / Regenerate, so it must not claim it did.
			const rejected = !!(result && result.node_errors && Object.keys(result.node_errors).length > 0);
			for (const node of nodes.values()) {
				const rb = node._nexustoolsRollback;
				if (rb && !rb.promptId && promptId) rb.promptId = promptId; // decided by the Speaker's own result, not by node_errors
				const a = node._nexustoolsAction;
				if (a && a.phase === "queued" && rejected) {
					node._nexustoolsAction = null;
				} else if (a && a.phase === "queued" && promptId) {
					a.promptId = promptId;
					if (_finishedPrompts.has(promptId)) _finishAction(node, _finishedPrompts.get(promptId)); // already over (fully cached Run)
					else a.phase = "running";
				} else if (a && a.phase === "done" && !explicit) {
					node._nexustoolsAction = null; // a newer Run supersedes "Continued"
				}
				redrawCheckpointBlock(node); // the checkpoint block repaints on the next frame
			}
		} catch (e) {
			// status is cosmetic
		}
		try {
			const out = args[1] && args[1].output;
			const promptId = result && typeof result.prompt_id === "string" ? result.prompt_id : null;
			// Phase 4C.1: this submission's snapshots are now identifiable; results that already
			// arrived (a fully cached Run is over before this answer) are promoted right away.
			if (promptId && out) {
				_cpSubmitted.set(promptId, out);
				dropOldestOver(_cpSubmitted, 64);
			}
			if (promptId && snaps) {
				// Phase 6D-B: an accepted submission. Through app.queuePrompt its afterQueued side effects
				// (a seed advancing) are still to come: settle when `promptQueued` says they are done.
				// Anything else (a direct api.queuePrompt caller) has none to wait for.
				for (const candidate of snaps.values()) {
					if (app.processingQueue) _cpUnsettled.set(candidate, submittedFrom);
					else candidate.settled = true;
				}
				_cpRuns.set(promptId, { snaps, done: new Set(), workflow: submittedFrom, paused });
				dropOldestOver(_cpRuns, 64);
				_cpPromote(promptId);
				// Phase 6D-E1: after the promotion check, so the checkpoint lifecycle sees which candidate became the baseline
				if (cpPlan) _audioCheckpoints.noteSubmission(promptId, cpPlan, snaps, submittedFrom);
				_audioCheckpoints.noteReplay(promptId, cpOriginalOutput, snaps); // Phase 6D-E2: a scoped replay never captures
				if (outPlan) _speakerOutputs.noteSubmission(promptId, outPlan, snaps, submittedFrom); // Phase 6D-F1.1: the Continue output checkpoint follows the same promotion
			}
			// ... and a Run that is already over without a Speaker result gives local Manual back
			if (promptId && _finishedPrompts.has(promptId)) {
				for (const node of nodes.values()) {
					const rb = node._nexustoolsRollback;
					if (rb && rb.promptId === promptId) {
						node._nexustoolsRollback = null;
						restoreLocalManual(node, rb);
					}
				}
			}
		} catch (e) {
			// bookkeeping only: a failure here must never affect the Queue
		}
	},
});

// The exact widget-value inputs (not socket-connected ones) that identify
// "which run" a history entry actually corresponds to for this node.
const _PROVENANCE_WIDGET_NAMES = ["num_speakers", "min_duration_on_ms", EDITED_REGIONS_WIDGET_NAME, MANUAL_WIDGET_NAME];

function _currentWidgetValues(node) {
	const values = {};
	for (const name of _PROVENANCE_WIDGET_NAMES) {
		const w = node.widgets?.find((w) => w.name === name);
		if (w) values[name] = w.value;
	}
	return values;
}

function _widgetValuesMatch(recordedInputs, currentValues) {
	for (const [name, value] of Object.entries(currentValues)) {
		if (!(name in recordedInputs) || recordedInputs[name] !== value) return false;
	}
	return true;
}

// The prompt a Queue submitted, by prompt id (the WebSocket can announce a fully cached run before the
// HTTP answer that carries the id, so a caller may have to wait a moment for it).
const _cpSubmitted = new Map();

async function _cpAwaitSubmitted(promptId, ms = 1500) {
	const t0 = Date.now();
	while (!_cpSubmitted.has(promptId) && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 50));
	return _cpSubmitted.get(promptId) || null;
}

async function fetchLastGoodWaveformPayload(node, nodeId, submittedOutput = null) {
	try {
		const res = await api.fetchApi(`/history?max_items=32`);
		if (!res.ok) return null;
		const hist = await res.json();
		const currentValues = _currentWidgetValues(node);
		const wantedSignature = submittedOutput ? ancestrySignature(submittedOutput, nodeId) : null;

		// /history's key order is NOT a reliable recency signal on this
		// installed backend (confirmed empirically: it returns oldest-first,
		// not newest-first) -- sort explicitly by each entry's own
		// execution_success timestamp, most recent first.
		const entries = Object.values(hist)
			.map((item) => {
				const successMsg = item.status?.messages?.find((m) => m[0] === "execution_success");
				return { item, timestamp: successMsg ? successMsg[1].timestamp : 0 };
			})
			.sort((a, b) => b.timestamp - a.timestamp);

		for (const { item } of entries) {
			const nodeOut = item.outputs?.[nodeId];
			const payload = nodeOut?.nexustools_waveform?.[0];
			if (!payload || !Array.isArray(payload.tracks)) continue;
			// A cache hit for this node means SOME prior run's effective
			// inputs are unchanged -- but multiple history entries can share
			// this node id. Only accept an entry whose recorded widget
			// inputs for THIS node match its current widget values, so we
			// restore the run that was actually just cache-hit, not merely
			// the most recent run that happens to have any payload at all.
			// Phase 5C: when the prompt this cache hit belongs to is known, the entry must have the
			// SAME execution state for this node -- its own inputs AND everything upstream (the
			// loader's A / B / C / D switches, models, audio) -- so a result computed for
			// another model configuration can never be restored into this one. Without it (an
			// unusual race), the widget values of the node itself decide, as before.
			if (wantedSignature) {
				if (ancestrySignature(item.prompt?.[2], nodeId) === wantedSignature) return payload;
				continue;
			}
			const recordedInputs = item.prompt?.[2]?.[nodeId]?.inputs;
			if (recordedInputs && _widgetValuesMatch(recordedInputs, currentValues)) {
				return payload;
			}
		}
	} catch (e) {
		console.warn("[NexusTools] waveform cache-hit lookup via /history failed:", e);
	}
	return null;
}

// Fires once per prompt with the ids of every node served from cache. Never
// triggers re-execution -- only reads back an already-computed result. Only
// acts when the node currently has nothing displayed (a fresh page load /
// newly opened workflow); an already-populated node is left untouched.
api.addEventListener("execution_cached", async (event) => {
	const nodeIds = event.detail?.nodes;
	if (!Array.isArray(nodeIds)) return;
	// Phase 4C.1: a Speaker served from cache for this prompt is a successful Speaker
	// execution at the state the prompt was submitted with (baseline, see _cpPromote).
	_cpNoteResults(event.detail?.prompt_id, nodeIds);
	const run = _cpRuns.get(event.detail?.prompt_id);
	if (run && run.workflow !== activeWorkflowOf()) return; // queued from another tab: never restore into this tab's Speakers
	for (const nodeId of nodeIds) {
		const node = app.graph.getNodeById(nodeId);
		// Nothing displayed yet, OR displayed state was reset by a mode flip and
		// this Queue was fully cached (no "executed" will follow): restore the
		// matching prior result from history.
		if (!node || node.type !== TARGET_NODE || (node._nexustoolsTracks && node._nexustoolsResultSource)) continue;
		const submitted = await _cpAwaitSubmitted(event.detail?.prompt_id);
		const payload = await fetchLastGoodWaveformPayload(node, String(nodeId), submitted);
		// Phase 5C: an `executed` re-emit of the cached result may have been displayed while this
		// lookup was in flight -- that one is exact by construction; never overwrite it.
		if (node._nexustoolsTracks && node._nexustoolsResultSource) continue;
		if (payload) {
			applyFreshTracks(node, payload);
		}
	}
});

// --- Phase 6C, node-local: this Speaker's colors + lane heights ---------------------------------------
// From the node's own settings (node.properties.nexustoolsSettings via readSpeakerSettings: "#RRGGBB" colors, in-range integer heights, the
// built-in defaults for a node without the property). Reading writes nothing. Appearance only -- see the header.

// "#RRGGBB" -> "R, G, B" (the form the translucent region fill needs). The settings model guarantees
// the input is a valid "#RRGGBB".
function hexToRgbTriplet(hex) {
	const n = parseInt(hex.slice(1), 16);
	return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

// A NEW { palette: [4 x { dot, rgb }], heights, buttons } for a node with these (complete, valid) settings -- its own objects, never shared with
// another node. `buttons`: the colors of its Regenerate / Continue.
function speakerAppearance(settings) {
	const waveform = settings.waveform;
	return {
		palette: waveform.speaker_colors.map((dot) => ({ dot, rgb: hexToRgbTriplet(dot) })),
		stems: { ...waveform.stem_colors },
		heights: waveform.lane_heights,
		gap: waveform.lane_gap,
		buttons: { ...settings.appearance.button_colors },
	};
}

// Restyles ONE Speaker node for its saved settings -- or, while its ⚙ panel previews a draft, for `settings` -- and repaints it. Touches only
// styles and the canvases: not the size (only the settings panel sizes a node), the audio, the selection, the regions, the playhead, the
// widgets or the graph -- so loading can never mark a workflow modified.
function applyAppearance(node, settings = readSpeakerSettings(node.properties)) {
	const rows = node._nexustoolsRows;
	if (!rows) return;
	const appearance = speakerAppearance(settings);
	node._nexustoolsAppearance = appearance;
	for (const row of rows) {
		const canvasMinH = row.region ? appearance.heights.speaker : appearance.heights[row.id];
		row.row.style.minHeight = `${LANE_HEADER_H + LANE_INNER_GAP + canvasMinH}px`;
		row.canvas.style.minHeight = `${canvasMinH}px`;
		if (row.region) {
			Object.assign(row.region, appearance.palette[row.speaker]); // the row keeps its own palette object
			row.playBtn.style.color = row.region.dot;
			if (row.nameEl) row.nameEl.style.color = row.region.dot;
			row._nxShadow = null; // the active-lane outline is drawn in the lane color
		} else {
			// a vocals / non_vocals lane: its waveform, its title and its play button take its stem color
			row.wave = appearance.stems[row.id];
			row.playBtn.style.color = row.wave;
			if (row.nameEl) row.nameEl.style.color = row.wave;
		}
	}
	if (node._nexustoolsWrapper) {
		node._nexustoolsWrapper.style.minHeight = `${wrapperMinHeight(appearance.heights, appearance.gap)}px`;
		node._nexustoolsWrapper.style.gap = `${appearance.gap}px`;
	}
	node._nexustoolsRedraw?.();
	redrawCheckpointBlock(node);
}

// Every live Speaker Diarization node: the root graph, the graph on screen (a subgraph maybe) and every
// subgraph definition. Walked at change time only, so nothing here can go stale or leak.
function forEachSpeakerNode(fn) {
	const graphs = new Set();
	const root = app.rootGraph || app.graph;
	if (root) graphs.add(root);
	if (app.graph) graphs.add(app.graph);
	for (const graph of [...graphs]) {
		const subgraphs = graph.subgraphs;
		if (subgraphs && typeof subgraphs.values === "function") for (const sub of subgraphs.values()) graphs.add(sub);
	}
	const seen = new Set();
	for (const graph of graphs) {
		for (const node of graph._nodes || graph.nodes || []) {
			if (node && node.type === TARGET_NODE && !seen.has(node)) {
				seen.add(node);
				try {
					fn(node);
				} catch (e) {
					console.warn("[NexusTools] Speaker Diarization appearance update failed", e); // one node must not stop the others
				}
			}
		}
	}
}

const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

// What the ⚙ panel needs from this file (nexustools_speaker_settings_panel.js). While it is open the workflow's own change tracking is held
// (ChangeTracker.beforeChange / afterChange, what the canvas does around a drag): previewing never marks the workflow modified or leaves an
// undo step, and a Save is recorded once when it is released. Regenerate reads the scope and a Pause submission the Continue limit from the
// node when they need them, so restyling + repainting is all the refresh needed. A successful Save as default replaces the active defaults
// profile: Speakers created from now on start from it; existing ones keep their own.
const settingsPanelEffects = {
	applyAppearance,
	previewGate: (node, gate) => {
		node._nexustoolsGatePreview = gate;
		redrawCheckpointBlock(node);
	},
	saveGate: (node, gate) => {
		node._nexustoolsGatePreview = null;
		setGate(node, gate); // like a click on it (the panel's own change tracking records it)
		redrawCheckpointBlock(node);
	},
	applyExecutionSettings: syncMinimumRegionWidget,
	beginEdit: () => {
		const tracker = app.extensionManager.workflow.activeWorkflow?.changeTracker;
		tracker?.beforeChange();
		return tracker;
	},
	endEdit: (tracker) => tracker?.afterChange(),
	nodeDefaults: () => speakerNodeDefaults(activeNodeDefaultsProfile()), // Reset: what a new Speaker would get now
	nodeRect: nodeClientRect,
	saveDefaults: (settings) => saveSpeakerNodeDefaults(nodeDefaultsIO, settings),
	notifications: NOTIFICATION_PANEL_OPTIONS,
};

// The ⚙ in the Speaker's header (nexustools_node_header.js); its Help opens the Speaker's own page.
setNodeSettings(TARGET_NODE, { open: (node, button) => openSpeakerSettingsPanel(node, button, settingsPanelEffects), close: closeSpeakerSettingsPanel });

app.registerExtension({
	name: "NexusTools.SpeakerDiarizationWaveform",
	// Phase 5C: every node of a loaded workflow exists now, so a legacy model input whose link origin
	// was still missing during the node's own configure() can be removed together with its link.
	afterConfigureGraph() {
		for (const node of app.graph?._nodes || []) {
			if (node.type === TARGET_NODE && dropInternalSockets(node)) redrawCheckpointBlock(node);
		}
	},
	// A workflow tab switch (and opening a job from the queue) gives the rebuilt graph its last outputs back, keyed by node locator id.
	onNodeOutputsUpdated(outputs) {
		forEachSpeakerNode((node) => {
			const payload = outputs?.[nodeLocatorOf(node)]?.nexustools_waveform?.[0];
			if (payload && Array.isArray(payload.tracks)) restoreResult(node, payload);
		});
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (NORMALIZE_REMOVED_NODES.includes(nodeData.name)) {
			const configure = nodeType.prototype.configure;
			nodeType.prototype.configure = function (info) {
				return configure.call(this, withoutRemovedNormalize(info));
			};
		}
		if (nodeData.name !== TARGET_NODE) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const result = onNodeCreated?.apply(this, arguments);

			// every Speaker starts with its own copy of the node defaults; configure() then replaces it with a saved or copied node's settings,
			// or onConfigure with the legacy migration defaults. The workflow's change tracker starts from the configured graph, so migrating is
			// not a modification, and the node is independent of the profile from here on.
			writeSpeakerSettings(this.properties, speakerNodeDefaults(activeNodeDefaultsProfile()));
			// ... and its Pause | Pass: the defaults' "New node behavior" (a restored node takes its own back in onConfigure)
			setGate(this, readSpeakerSettings(this.properties).new_node.gate);
			syncMinimumRegionWidget(this); // a new Speaker runs with the default Minimum Region Duration (configure() then restores a saved node's own)
			this._nexustoolsAppearance = speakerAppearance(readSpeakerSettings(this.properties)); // re-applied by onConfigure for a configured node
			const { wrapper, rows, axisLeft, axisRight, axisMid, keySink } = createWaveformSection(this._nexustoolsAppearance);
			this._nexustoolsWrapper = wrapper;
			this._nexustoolsKeySink = keySink;
			this._nexustoolsRows = rows;
			this._nexustoolsAction = null; // Phase 4C: { kind: "continue"|"regenerate", phase: "queued"|"running"|"done", promptId } -- transient, never serialized
			// Phase 4C.1 / 6D-B / 6D-E1: { id, prompt, state, commit, settled, checkpoints } of the last successful Speaker execution -- runtime only,
			// never serialized. Kept per workflow tab (tabBaselines), so the node a tab switch rebuilds finds its baseline and Continue checkpoint again.
			Object.defineProperty(this, "_nexustoolsBaseline", {
				get: () => tabBaselines(activeWorkflowOf())?.get(nodeLocatorOf(this)) || null,
				set: (baseline) => {
					const baselines = tabBaselines(activeWorkflowOf());
					if (baselines && baseline) baselines.set(nodeLocatorOf(this), baseline);
					else baselines?.delete(nodeLocatorOf(this));
				},
				configurable: true,
				enumerable: false,
			});
			this._nexustoolsRollback = null; // Phase 4C.1: what a Regenerate that abandoned local Manual would put back if it produced no result
			this._nexustoolsAxis = { left: axisLeft, right: axisRight, mid: axisMid };
			this._nexustoolsResultSource = null; // mode the displayed editor state belongs to ("automatic" | "edited" | "manual"); see canEditRegions
			this._nexustoolsManualProvenance = ""; // Phase 3C: manual source token from the last payload (python-computed)
			this._nexustoolsLastZoom = -1;
			this._nexustoolsTracks = null;
			// Phase 2A transient editing state (selection/drag) -- never
			// serialized, never sent to Python on its own.
			this._nexustoolsEditableRegions = {};
			this._nexustoolsSelection = null;
			this._nexustoolsDrag = null;
			this._nexustoolsProvenance = "";
			this._nexustoolsRedraw = () => redrawAll(this);
			// Phase 2D: audio preview/loop state, entirely transient JS state --
			// never a widget value, never serialized, never part of any cache
			// signature. See the module-level comment for the full design.
			this._nexustoolsAudioCtx = null;
			this._nexustoolsPreviewUrl = null;
			this._nexustoolsPreviewBufferPromise = null;
			this._nexustoolsActiveLoopRegion = null;
			this._nexustoolsLoop = null;
			// Phase 2F: full-track playback state (transient, never serialized).
			this._nexustoolsPlay = null; // { trackId, state, source, startCtxTime, offsetSec, duration }
			this._nexustoolsPlayToken = 0;
			this._nexustoolsRaf = 0;
			this._nexustoolsTrackBuffers = new Map();
			this._nexustoolsSpeakerBuf = null; // Phase 4B.2: { id, sig, vocals, buffer } -- the derived preview of the lane being played
			this._nexustoolsPreviewTracks = null;
			// Phase 3B: shared playhead (seconds). Transient; never serialized.
			this._nexustoolsCursorSec = 0;
			this._nexustoolsCursorShown = false;

			// Phase 2B: locate the real Python-declared commit widget (a normal
			// STRING input; see nodes/speaker_diarization.py) and hide it
			// visually only. It stays a genuine widget -- serialized with the
			// workflow and included in ordinary prompt execution -- computeSize
			// just gives it zero on-canvas footprint, the standard ComfyUI
			// pattern for a node-owned, non-visible widget.
			const commitWidget = this.widgets?.find((w) => w.name === EDITED_REGIONS_WIDGET_NAME);
			if (commitWidget) {
				commitWidget.computeSize = () => [0, -4];
				commitWidget.type = "hidden"; // suppresses the draw call itself, not just layout size
				commitWidget.draw = () => {}; // belt-and-suspenders no-op, in case `type` alone isn't honored
				// It has no on-canvas footprint, so its tooltip must never show up
				// over a neighbouring widget (it was appearing on the Manual toggle).
				commitWidget.tooltip = undefined;
				if (commitWidget.options) commitWidget.options.tooltip = undefined;
				if (commitWidget.element) commitWidget.element.style.display = "none";
			}
			this._nexustoolsCommitWidget = commitWidget || null;

			// Phase 3A/3C/4C.3: the Manual Selection toggle. Stock boolean widget (its value is
			// the ONLY manual state -- nothing mirrors it here; value, prompt input and
			// serialization untouched). Since 4C.3 it is HIDDEN and has no socket: the Manual
			// Selection button of the checkpoint block draws its state and flips it (toggleManual).
			// The callback fires on a real flip and merely lets the editor follow: turning ON
			// adopts the displayed regions, nothing is ever cleared by the flip itself. It is
			// idempotent and skipped while a workflow is loading, so opening a saved workflow
			// changes nothing.
			const manualWidget = this.widgets?.find((w) => w.name === MANUAL_WIDGET_NAME);
			if (manualWidget) {
				const origCallback = manualWidget.callback;
				manualWidget.callback = (...args) => {
					const r = origCallback?.apply(manualWidget, args);
					if (!app.configuringGraph) onManualToggled(this);
					return r;
				};
				manualWidget.computeSize = () => [0, -4]; // no on-canvas footprint (same pattern as the commit widget)
				manualWidget.beforeQueued = (options) => { if (!options?.isPartialExecution) applyPendingModel(this); }; // a normal Run (app.queuePrompt), just before its prompt is built
				manualWidget.type = "hidden";
				manualWidget.draw = () => {};
				manualWidget.tooltip = undefined;
				if (manualWidget.options) manualWidget.options.tooltip = undefined;
			}
			// Minimum Region Duration: the ⚙ panel is its only control; the input it feeds is hidden like the ones above.
			// ... and the workflow id each Run sends (its results generation, nexustools_pause.js workflowIdOf)
			for (const w of this.widgets?.filter((w) => w.name === MIN_REGION_WIDGET_NAME || w.name === "workflow_id") ?? []) {
				w.computeSize = () => [0, -4];
				w.type = "hidden";
				w.draw = () => {};
				w.tooltip = undefined;
				if (w.options) w.options.tooltip = undefined;
				if (w.name === "workflow_id") w.serializeValue = () => workflowIdOf(this);
			}
			dropInternalSockets(this); // no socket for any of the internal widgets

			for (const row of rows) {
				if (row.region) {
					attachRegionInteraction(this, row);
				} else {
					attachDeselectOnly(this, row);
				}
				attachPlayButton(this, row);
				attachRegionEditor(this, row);
			}
			for (const row of rows) attachPlayheadHandle(this, row);
			syncPlayButtons(this);

			// Phase 4C.2/4C.3: the checkpoint block (Pause | Pass / Regenerate | Continue /
			// Manual Selection | Clear Regions) sits after the parameter widgets, before the
			// waveform lanes. A plain
			// canvas-drawn widget: `serialize: false` keeps it out of the saved widget values
			// (the frontend skips it when saving and loading) and `options.serialize: false`
			// out of the prompt -- so it is neither in the workflow nor the cache key. It must
			// be added BEFORE the DOM widget below so the lanes stay last.
			this._nexustoolsCheckpointWidget = this.addCustomWidget({
				name: CHECKPOINT_WIDGET_NAME,
				type: CHECKPOINT_WIDGET_NAME,
				value: "",
				options: { serialize: false },
				serialize: false,
				computeSize: () => [0, CP_HEIGHT],
				draw: (ctx, node, width, y, H, lowQuality) => {
					try {
						drawCheckpointBlock(node, ctx, width, y, !!lowQuality);
					} catch (e) {
						// cosmetic: a failed paint must never break the canvas frame
					}
				},
				onPointerDown: (pointer, node, canvas) => checkpointPointerDown(node, pointer, canvas),
			});
			// what the block may offer right now (read-only, for inspection): computed on read, so it is true whether or not anything painted it
			Object.defineProperty(this, "_nexustoolsCp", { get: () => checkpointState(this, { fresh: true }), configurable: true, enumerable: false });
			// Phase 6D-F1.1: what the Continue segment shows / does for this Speaker (computed on read, like _nexustoolsCp; never stored or serialized)
			Object.defineProperty(this, "_nexustoolsContinue", {
				get: () => {
					const st = checkpointState(this, { fresh: true });
					const manualRegions = manualContinueRegions(this);
					const decision = classifyContinue({ baseline: this._nexustoolsBaseline, regenerate: st.regenerate, manualRegions, previewSource: manualContinueSource(this, manualRegions) });
					return { ...continueState(this, st), decision, outputCheckpoint: this._nexustoolsBaseline ? this._nexustoolsBaseline.outputCheckpoint : null };
				},
				configurable: true,
				enumerable: false,
			});

			// serialize:false -- this is transient display data (re-sent fresh
			// on every execution), never part of the saved workflow. The
			// waveform/region data is also never assigned to widget.value, so
			// it is excluded from workflow serialization regardless.
			const widget = this.addDOMWidget("nexustools_waveform", "div", wrapper, {
				serialize: false,
			});
			// Constant height, never a live measurement (see the layout constants above). A wider node simply gives the lanes more real
			// horizontal resolution (bar count follows canvas width).
			widget.computeSize = (nodeWidth) => [Math.max(nodeWidth || 0, NODE_WIDTH), wrapperMinHeight(this._nexustoolsAppearance.heights, this._nexustoolsAppearance.gap)];

			// A FRESH node starts at its normal size, set synchronously so configure() (which runs right after onNodeCreated when a workflow
			// loads) still restores a saved size over it.
			if (this.size) this.size = this.computeSize();

			if (typeof ResizeObserver !== "undefined") {
				const observer = new ResizeObserver(() => this._nexustoolsRedraw?.());
				observer.observe(wrapper);
				this._nexustoolsResizeObserver = observer;
			}

			return result;
		};

		// A loaded workflow restores the toggle value without a user flip; just repaint (the
		// Manual button / hint read the widget directly). A workflow saved earlier still lists
		// the internal inputs -- and possibly an old Boolean link to manual_selection --
		// which configure() re-adds; they are dropped again here.
		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function (info) {
			const r = onConfigure?.apply(this, arguments);
			// a Speaker saved before it had local settings takes the frozen legacy migration defaults, not the new-node copy onNodeCreated made
			const savedMinimum = storedMinimumRegionDuration(info.properties);
			// configure() only ADDS the saved properties: a restored Speaker that never stored its Pause | Pass loses the one onNodeCreated gave
			// it, so it keeps the historical fallback (no property = Pass)
			if (!(info.properties && GATE_PROP in info.properties)) delete this.properties[GATE_PROP];
			if (!(info.properties && SPEAKER_SETTINGS_PROPERTY in info.properties)) writeSpeakerSettings(this.properties, speakerMigrationDefaults(activeNodeDefaultsProfile()));
			// Minimum Region Duration: saved settings that hold it drive the input. A Speaker saved before the setting existed keeps its
			// min_duration_on_ms as it is; a non-zero one is adopted as its setting (0 is the setting's default: nothing is written).
			if (savedMinimum !== null) syncMinimumRegionWidget(this);
			else {
				const legacy = validateMinimumRegionDuration(this.widgets?.find((w) => w.name === MIN_REGION_WIDGET_NAME)?.value, 0);
				if (legacy > 0) {
					const settings = readSpeakerSettings(this.properties);
					settings.diarization.minimum_region_duration_ms = legacy;
					writeSpeakerSettings(this.properties, settings);
				}
			}
			// button colors still exactly the previous factory set move to today's: during configure, so the workflow's change tracker starts
			// from the moved colors and loading does not mark it modified
			migrateFactoryButtonColors(this.properties);
			dropInternalSockets(this);
			applyAppearance(this); // the colors / lane heights of the saved or copied settings; never resizes a node being loaded
			this._nexustoolsRedraw?.();
			return r;
		};

		// The Speaker's NORMAL size: exactly as tall as its content (ComfyUI's own computeSize: the slots and every widget, the waveform
		// block and its time row at their constant height) and NODE_WIDTH wide. ComfyUI's "Resize" (node menu) and "Resize Selected Nodes"
		// set exactly this size, and a new Speaker starts at it.
		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], NODE_WIDTH);
			return size;
		};

		// Classic canvas: any width from the normal one up; the height is always the content's -- the waveform block does not stretch
		// there, so a taller node would only show an empty band under it. Vue Nodes lay the node out themselves and give any extra height
		// to the lanes, so nothing is clamped there (a clamped node.size would disagree with the size Vue keeps). Skipped while a workflow
		// is loading/configuring so a saved node.size is never rewritten (which would flag an untouched workflow as modified).
		const onResize = nodeType.prototype.onResize;
		nodeType.prototype.onResize = function (size) {
			if (!app.configuringGraph && size && !isVueNodesEnabled()) {
				const normal = this.computeSize();
				if (size[0] < normal[0]) size[0] = normal[0];
				size[1] = normal[1];
			}
			return onResize?.apply(this, arguments);
		};

		// Graph ZOOM changes neither the element's layout size nor fire the
		// ResizeObserver above, but they DO change how sharp a fixed-size
		// backing store looks (ComfyUI CSS-scales the DOM widget). Watching the
		// zoom here -- the node's own draw hook, a plain number compare with no
		// DOM read -- repaints only when the zoom actually changes, instead of
		// running a separate per-frame loop.
		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function () {
			const zoom = Math.max(1, app.canvas?.ds?.scale || 1);
			if (Math.abs(zoom - this._nexustoolsLastZoom) > 0.005) {
				this._nexustoolsLastZoom = zoom;
				this._nexustoolsRedraw?.();
			}
			return onDrawForeground?.apply(this, arguments);
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const result = onExecuted?.apply(this, arguments);
			// ComfyUI hands a result to the node with that id in the graph ON SCREEN: a Speaker of another tab that happens to share the id must not
			// take it (it would replace that Speaker's regions and clear its Manual commit). The Run's own tab shows it on return (restoreResult).
			const run = _cpRuns.get(_executingPrompt);
			if (run && run.workflow !== activeWorkflowOf()) return result;
			const payloadList = message?.nexustools_waveform;
			const payload = Array.isArray(payloadList) ? payloadList[0] : null;
			if (payload && Array.isArray(payload.tracks)) {
				// A genuine new execution: discard any transient visual edits and
				// reseed from the fresh backend segments (Phase 2A rule 8), unless
				// this result IS itself a committed-edit render (applyFreshTracks
				// handles that distinction via payload.source).
				applyFreshTracks(this, payload);
			}
			return result;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			this._nexustoolsResizeObserver?.disconnect();
			closeSpeakerSettingsPanel(this);
			if (_nexustoolsActiveNode === this) _nexustoolsActiveNode = null;
			// Phase 2D: stop any active loop and release the AudioContext --
			// no leaked Audio/AudioContext objects or dangling source nodes
			// once this node instance is gone.
			stopLoop(this);
			stopFullTrack(this); // also cancels the playhead timer and any pending start
			// deleted (not a tab switch, a load or an Undo): its Continue checkpoint of this tab goes
			if (nodeDeleted() && this.graph?.isRootGraph !== false) {
				_speakerOutputs.release(app.extensionManager?.workflow?.activeWorkflow, String(this.id));
				_audioCheckpoints.release(app.extensionManager?.workflow?.activeWorkflow, String(this.id)); // and its Regenerate checkpoints
			}
			this._nexustoolsSpeakerBuf = null;
			if (this._nexustoolsAudioCtx) {
				try {
					this._nexustoolsAudioCtx.close();
				} catch (e) {
					// already closed -- nothing to clean up
				}
				this._nexustoolsAudioCtx = null;
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
