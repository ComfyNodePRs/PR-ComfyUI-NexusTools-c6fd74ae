import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { GATE_BORDER, _cpDrawRow, buttonGradientCss, gateSegment, paintedPoint } from "./nexustools_gate_control.js";
import { ERASER_ICON_SVG, liveTimeField, playheadField } from "./nexustools_audio_timeline.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { SECONDS_INPUTS, audioFile, decodedAt, filePeaks, knownSlice, knownSourceFile, selectionKey, viewURL as inputViewURL } from "./nexustools_load_audio.js";
import { audibleSpan, audioKey as videoAudioKey, knownAudio as knownVideoAudio } from "./nexustools_load_video.js";
import { VC_KIND, knownGeneralKind, knownMasterPreset, knownTrackPreset } from "./nexustools_load_preset.js";
import { FX_EDITOR_MODE_EVENT, FX_EFFECTS, capturedChain, chainLatency, chainRings, chainTail, fxChain, fxModulesReady, fxPanelHeight, fxProblemMessage, liveUnavailable, releaseFx, resetFx, resolveFx, scheduleActive, setLiveParams, syncFx } from "./nexustools_fx_chain.js";
import { chainPresetOf, editFxChain, fxEntryKeys, knownFxChain, onFxChainChange, reorderFxChain, setFxLoaderStatus } from "./nexustools_fx_loader.js";
import {
	EQ_Q,
	NEUTRAL_PACE,
	PITCH_RANGE_ST,
	SPEED_RANGE,
	isPaced,
	paceOf,
	pacedLength,
	pacedRegions,
	GEOMETRY,
	STRIPS,
	TRACKS,
	TRACK_SCOPES,
	WAVEFORM_HEIGHT_DEFAULT,
	WAVEFORM_HEIGHT_RANGE,
	WAVEFORM_HEIGHT_SLIDER_MAX,
	activeSamples,
	alignDelays,
	blockLayout,
	carryPosition,
	compose,
	eqBands,
	controlledStrips,
	defaultEq,
	defaultState,
	defaultStrip,
	effectiveTrack,
	fromSource,
	kindOf,
	levelGain,
	masterHeard,
	masterSpan,
	meterLevels,
	playPlan,
	presetFromJSON,
	presetJSON,
	presetOf,
	routeTakenBy,
	selectionSamples,
	slotPlace,
	stateFromWidget,
	stripMeta,
	channelsLabel,
	formatRate,
	stripName,
	stripOf,
	timelineOf,
	toSource,
	topRowCount,
	trackPieces,
	typedWaveformHeight,
	union,
	upstreamSignature,
	validateLevel,
	validateWaveformHeight,
	visibleTracks,
	withPreset,
	withStrip,
	vuScope,
	CROSSFADE_RANGE_MS,
	DEFAULT_LOOP,
	DURATION_FIELD,
	LOOP_FIELD,
	LOOP_MAX_OFFSET,
	LOOP_REFERENCE_ERROR,
	LOOP_REGION_ERROR,
	loopOf,
	loopPeriod,
	loopTimeline,
	loopedGain,
} from "./nexustools_mixer_state.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { MIN_REGION_SEC, clickPlayStart, resizeRegion } from "./nexustools_waveform_core.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { MIXER_CLASS, VOICE_CHANGER_CLASS, addPauseQueueParticipant, addQueueRefusal, computePauseTargets, LAST_RUN, addResultsClearer, createLastRun, forgetRemembered, forgetResults, installPauseQueue, nodeDeleted, ownerOf, pausedRun, resultsCleared, workflowIdOf } from "./nexustools_pause.js";
import { isOutputNodeClass, isPromptLink, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { MIXER_SAMPLE_RATE_EVENT, SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, RESET_CLASS, RESET_CSS, SECONDARY_CSS, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { SECTION_COLORS as COLORS, SECTION_FONT as FONT, attachSectionPointer, collapseAllButton, collapseButton, createSection, drawSectionWave, fxBodyWidth, laidOutSize, toggleStyle, paintCollapse, paintCollapseAll, paintEqArea, paintFxArea, paintSectionControls, paintSectionMeter, sectionButton as button, paintFxStatus, sizeFxArea } from "./nexustools_section_ui.js";
import { RESUME_PREFIX, buildResumed } from "./nexustools_speaker_output.js";
import { isActive as envelopeActive, isDefault as defaultEnvelope, parseEnvelope, polyline as envelopeLine, gainAt as envelopeGainAt } from "./nexustools_envelope.js";
import { POWER_SVG as ENVELOPE_POWER_SVG, createEnvelopeEditor, paintEnvelopeButton, toolButton as envelopeToolButton } from "./nexustools_envelope_editor.js";
import { TIME_PITCH_PROCESSOR, timePitchDelay, timePitchReady } from "./nexustools_vc_time_pitch.js";
import { LEVEL_TAPER, runDelivery, updateOffered } from "./nexustools_voice_changer.js"; // LEVEL_TAPER: its Level fader taper, 0 dB at 60 % of the travel on both nodes
import { chainOf, nodeLabel, releasedOf, uncheckedReason, uncheckedText } from "./nexustools_resume_context.js";
import { DEFAULT_SPEAKER_SETTINGS, validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, formatTime, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";

// Mixer - NexusTools: the strips of nodes/mixer.py -- the Master, then Track 1..4 -- each a waveform with Play, Loop, EQ, FX, a playhead, an
// editable regions and a Level fader, plus the node's Pause | Pass and its presets.
// Each strip is a section of nexustools_section_ui.js (its rows, waveform, Level, meter, EQ and FX areas); a track's Mute / Solo, Enabled
// switch, Pan and the socket gutters, and everything a strip means (state, audio, transport, presets, Pause / Continue) are this file's.
//
// LAYOUT, top to bottom: the node's slot rows, Pause | Pass, the Continue row, MASTER (the bus, set apart), TRACK 1..4. Each strip is a
// band (its title, then its buttons), its waveform with the Level fader on its right and, when open, its FX area (and the master its EQ area) below it.
//
// SOCKETS. The backend schema is FIXED (slot order grouped by strip, nodes/mixer.py); ComfyUI's Autogrow is not used (it moves later links up a
// slot on a disconnect). Everything below is presentation only -- slot indexes, names and links never change:
//   * progressive tracks: a track's sockets show once the previous track's audio is connected, or as soon as one of its own sockets is linked
//     (visibleTracks); a linked socket is never hidden. A shown track whose audio is not connected shows its band only.
//   * the AUDIO sockets (track_N in, master and track_N out) and the complete Mixer `preset` are the node's own slot rows at its top.
//   * Classic canvas: those rows are LiteGraph's (getInputPos / getOutputPos give each its row among the shown ones, slotPlace); each strip's
//     preset socket (master_preset, track_N_preset) sits on that strip's title row (blockLayout and the block widget's own y). Hidden sockets
//     have no position. The block keeps a side margin, so the socket dots stay on the canvas (a DOM widget takes the pointer over its whole
//     box), and its title rows are transparent at their sides, so LiteGraph's labels show.
//   * Vue Nodes: every socket is in the node's socket column; the strip presets are listed after the AUDIO sockets (CSS order) and the hidden
//     ones are not displayed (one stylesheet keyed on this node's block). Vue measures a socket from its own DOM element when the node is
//     resized: moving Vue's elements beside the strips would leave links on stale positions whenever a strip moves without the node changing size.
//
// STATE. The node's own settings are a Mixer preset (nexustools_mixer_state.js) in the hidden `state` widget: saved with the workflow, sent in
// the prompt -- the backend's base -- and edited here (regions, Loop, Level) and by Load JSON. A connected preset input decides its strips
// instead (own state < `preset` < track_N_preset / master_preset): those strips are read-only here and show what the last run used. A track's
// regions are where it is active (silence outside all of them), its FULL / TRIM / MERGE its own output timeline (its waveform stays its
// SOURCE: the regions are edited there). The master is edited the same way on ITS source, the whole bus of the effective tracks: its regions
// are what its TRIM / MERGE keep (the gaps of a TRIM silent; FULL keeps the whole mix); without one its TRIM / MERGE follow the tracks
// (masterSpan). An older workflow's single master region is its play_region: what Play plays, never in the output. Level is a gain
// (10^(dB/20)): each track's on its own output and into the master, then the master's. Colors, the waveform height and which EQ / FX areas
// are open are node.properties (display / workflow UI state, never in a preset).
//
// WAVEFORMS. A track shows, first match wins: the paused run's audio (what Continue passes on); the last run's audio, while its source is
// the one that run had; its source when it is really known before a run -- a Load Audio - NexusTools with its own selection or timing inputs
// of known value (knownSlice), or a file loader (knownSourceFile) -- decoded like Load Audio's. Nothing is shown for an AUDIO only known at run time. Followed on
// every canvas frame and graph change. The MASTER is the LIVE MONITOR of the effective mix, made here from the tracks shown (decoded at the
// Mixer Sample Rate, mixed like the backend: Track Level, Track regions -- silence outside them, on the track's own timeline -- mono at equal
// power into a stereo bus, summed from t = 0, Master Level; no normalization, no limit; refused when a track is neither mono nor stereo):
// what it plays is a live audio graph (transport) on its FULL / TRIM / MERGE timeline, what it shows is the whole bus to scale, its regions
// drawn on it as a track's are on its source -- monitoring only, never the backend's AUDIO.
//
// SAMPLE RATE. Every Mixer works at the ONE Mixer Sample Rate (the global NexusTools setting, mixerRate): live, the Mixer's own AudioContext
// runs at it and every source is decoded at it (the browser converts a file at another rate as it decodes it: its waveform, the master's
// mix, the playback and its FX all at that rate); a run takes it as the prompt's hidden `sample_rate` (taken when the run is queued: the
// workflow never holds it) and nodes/mixer.py converts each track as it comes in. A change of the setting restarts the live audio at the
// new rate (restartLiveAudio): nothing else is reloaded.
// The playhead, playback and the loaded audio are page state only. One transport at a time: Play on any strip stops every other one (a
// looping one included). Play with regions plays from the first one's start to the last one's end (once, or over and over with Loop)
// whatever the playhead; without one, from the playhead to the end (Loop: the whole waveform over and over). The mouse on a waveform is the
// NexusTools waveform core's (attachPointer). A strip plays its effective tracks (Level, regions) through GainNodes: a fader or a region is
// heard at once, without a run or a reload.
//
// DUPLICATE SOURCES. The very same upstream output (node + output slot) never feeds two tracks: the new link is refused, with one toast.
//
// PAUSE is Preview Audio's: in Pause a Run holds what is downstream; the node waits with its strips and a Continue button. Continue queues
// NexusTools_InternalMixerContinue in its place with the node's state at that moment: the outputs come from the paused run's record.

const NODE_CLASS = MIXER_CLASS;
const LOAD_PRESET_CLASS = "NexusTools_LoadPreset";
const UI_KEY = "nexustools_mixer";
// a track's buttons row holds the fixed position counter beside Mute / Solo and the Enabled switch: measured, 440 px puts the counter 21 px
// under the switch (480: 1 px), 520 left 19 px; the Loop to Master button (26 px + its gap) takes 30 more in the centered row: 550 leaves 6 px, 576 the 19 px again. The info row's
// longest text ("12345.67 s") also needs about 480
const MIN_W = 576;
const INFO_ROW_H = 3 + 20; // its breath + the row under each waveform (Start / End, the audio, its mode's length): infoRow
// Speed and Pitch (nodes/mixer.py pace: the Voice Changer's ranges, steps and algorithms), on every strip, heard live while playing (the
// transport's paced graph: the Voice Changer's time-pitch processor). A track's act on its WHOLE source, before its regions: its waveform
// shows that paced source (its length / Speed) and its regions, kept in source seconds, are shown and edited on it divided by its Speed
// (pacedRegions / sourceRegions). The master's act on the mixed bus after its FULL / TRIM / MERGE: its waveform and regions stay the bus's,
// its times are shown / its Speed. One row under each strip's info row (blockLayout counts it as waveform height).
const PACE = Object.freeze({
	speed: { key: "speed", label: "Speed", unit: "×", range: SPEED_RANGE, step: 0.01, neutral: NEUTRAL_PACE.speed, digits: 2 },
	pitch: { key: "pitch_semitones", label: "Pitch", unit: "st", range: PITCH_RANGE_ST, step: 0.1, neutral: NEUTRAL_PACE.pitch_semitones, digits: 1 },
});
const PACE_ROW_H = 3 + 18 + 7; // its breath, its row and 7 px of room under it: paceRow
const FX_GUTTER = 22; // a strip's FX input label room, at the left of its buttons row
const FX_ANCHOR = "--nexustools-mixer-fx-"; // + strip name: the CSS anchor of its FX input under Vue Nodes
const VU_GUTTER = 22; // a strip's VU output label room, at the right of its buttons row
const VU_ANCHOR = "--nexustools-mixer-vu-"; // + strip name: the CSS anchor of its VU output under Vue Nodes
const MARGIN = 14; // the block widget's margin: the socket dots (x 10 / width - 10) stay outside its box
const LABELS = { master: "Master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [stripName(i), `Track ${i + 1}`])) };
const SCOPE_LABEL = { mixer: "Complete Mixer", master: "Master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [i, `Track ${i + 1}`])) };
const TRACK_COLORS = ["#4FC3F7", "#FFB74D", "#81C784", "#F06292", "#FFD54F", "#4DD0E1", "#FF8A65", "#A1887F", "#90A4AE", "#DCE775"]; // one per track (TRACKS)
const FACTORY_COLORS = Object.freeze({ master: "#B39DDB", ...Object.fromEntries(TRACK_SCOPES.map((i) => [stripName(i), TRACK_COLORS[i]])) });
const COLOR_ORDER = [...TRACK_SCOPES.map(stripName), "master"]; // the settings panel's order
const NO_POSITION = -1e7;
const RESET_ALL_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'; // Lucide rotate-ccw (the Voice Changer's Reset All)
const ENABLED_COLORS = { on: "#2ea043", off: "#d1242f" }; // a track's enabled switch: green / red, whatever the strip's color
const MODE_LABELS = { trim: " · Trim", merge: " · Merge" }; // a strip's title in TRIM / MERGE
const formatSeconds = (sec) => `${sec.toFixed(3)} s`;
const SETTINGS_PROPERTY = "nexustoolsMixer";
const CONTROLLED = "Set by the connected preset at the next run";
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const toast = (severity, detail) => toastAs(app, "Mixer - NexusTools", severity, detail);
const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);
const nodeDefaults = () => activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS] ?? {};
const defaultGate = () => (nodeDefaults().gate === "pause" ? "pause" : "pass");
const nodeLocatorOf = (node) => (node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id));
const inputOf = (node, name) => node.inputs?.find((s) => s.name === name);
const outputOf = (node, name) => node.outputs?.find((s) => s.name === name);
const linked = (node, name) => inputOf(node, name)?.link != null;
const slotLinked = (slot) => slot?.link != null || slot?.links?.length > 0;

// --- the node's display settings (node.properties.nexustoolsMixer) --------------------------------------------------------------------------
//   { colors: { master, track_1..TRACKS }, waveform_height, open: { <strip>: { eq, fx, env } } (env: its Volume Envelope editor),
//     collapsed: { <strip>: bool } } (the Voice Changer's rule: display only, saved with the workflow)

const colorsFrom = (raw) => Object.fromEntries(Object.entries(FACTORY_COLORS).map(([k, c]) => [k, validateColor(raw?.[k], c)]));
const defaultColors = () => colorsFrom(nodeDefaults().colors);
const defaultHeight = () => validateWaveformHeight(nodeDefaults().waveform_height, WAVEFORM_HEIGHT_DEFAULT);

export function readSettings(node) {
	const raw = node.properties?.[SETTINGS_PROPERTY] ?? {};
	const open = Object.fromEntries(STRIPS.map((s) => [stripName(s), { eq: raw.open?.[stripName(s)]?.eq === true, fx: raw.open?.[stripName(s)]?.fx === true, env: raw.open?.[stripName(s)]?.env === true, ...(s === "master" ? {} : { loop: raw.open?.[stripName(s)]?.loop === true, loop_seen: raw.open?.[stripName(s)]?.loop_seen === true }) }]));
	return { colors: colorsFrom(raw.colors), waveform_height: validateWaveformHeight(raw.waveform_height, WAVEFORM_HEIGHT_DEFAULT), open, collapsed: Object.fromEntries(STRIPS.map((s) => [stripName(s), raw.collapsed?.[stripName(s)] === true])) };
}
const writeSettings = (node, settings) => (node.properties[SETTINGS_PROPERTY] = JSON.parse(JSON.stringify(settings)));
const colorOf = (node, scope) => (node._ntmx.previewColors ?? readSettings(node).colors)[stripName(scope)];
const waveHeightOf = (node) => node._ntmx.previewHeight ?? readSettings(node).waveform_height;

// --- the Mixer state (the `state` widget) ---------------------------------------------------------------------------------------------------

const baseState = (node) => stateFromWidget(widgetOf(node, "state").value);

// drag: a Level being dragged is only heard (the playing gains); its release redraws the strips and mixes the master's waveform again
function writeState(node, state, drag = false) {
	state = checkedLoops(node, state); // (a Loop to Master this change makes impossible: off, said)
	const w = widgetOf(node, "state");
	w.value = JSON.stringify(state);
	w.callback?.(w.value);
	if (drag) {
		syncTransport();
		return void window.dispatchEvent(new CustomEvent(MIXER_CHANGE_EVENT, { detail: node })); // a Save-mode Load & Save Preset follows it
	}
	redrawAll(node);
	refreshMaster(node); // a Level or a region: heard at once, the master's waveform mixed again
	watchContinue(node);
}

// The connected preset inputs.
export function controlled(node) {
	return controlledStrips({ preset: linked(node, "preset"), tracks: TRACK_SCOPES.map((i) => linked(node, `track_${i + 1}_preset`)), master: linked(node, "master_preset") });
}

// The preset a track_N_preset / master_preset input receives when its source knows it before a run -- a Load Preset - NexusTools (through
// legacy Reroutes): its knownTrackPreset / knownMasterPreset --, else null (only known at run time).
export function upstreamTrackPreset(node, scope) {
	const master = scope === "master";
	const link = inputOf(node, master ? "master_preset" : `track_${scope + 1}_preset`)?.link;
	const origin = link == null ? null : originOf(node.graph, link)?.node;
	return origin?.mode === 0 && origin.type === LOAD_PRESET_CLASS ? (master ? knownMasterPreset : knownTrackPreset)(origin) : null;
}

// A Voice Changer preset on `preset` (the same socket type; nodes/mixer.py takes its sections): known here when it comes from a Voice Changer
// or a Load & Save Preset's Voice Changer JSON -- what it does not set is said when it is linked and when a run sets the strips.
const VC_PRESET_NOTE = "preset is a Voice Changer preset: New voice sets Track 1, Original voice Track 2 and its Master the master. Its Speed, Pitch, Auto / Manual and Stereo Position are not applied.";
function voiceChangerPresetIn(node) {
	const link = inputOf(node, "preset")?.link;
	const origin = link == null ? null : originOf(node.graph, link)?.node;
	return origin?.mode === 0 && (origin.type === VOICE_CHANGER_CLASS || (origin.type === LOAD_PRESET_CLASS && knownGeneralKind(origin) === VC_KIND));
}

// A connected preset INITIALIZES a strip, it never locks it (nodes/mixer.py effective_state). The hidden `preset_applied` widget: {strip
// name: the preset strip it was set from}. While its preset still brings that strip, the strip's own settings -- edited since -- stand, here
// and in a run; a preset that brings another strip sets it again: at once when it is known here (adoptKnownPresets), else by the run
// (adoptRun).
let appliedRead = { text: null, value: {} };
function presetApplied(node) {
	const text = widgetOf(node, "preset_applied")?.value ?? "{}";
	if (text !== appliedRead.text) {
		let value = {};
		try {
			value = JSON.parse(text);
		} catch {
			// unreadable: no strip initialized
		}
		appliedRead = { text, value: value && typeof value === "object" && !Array.isArray(value) ? value : {} };
	}
	return appliedRead.value;
}
// A strip's effects with these FX (none: no fx_chain).
function withFx(effects, fx) {
	const { fx_chain, ...rest } = effects;
	return fx ? { ...rest, fx_chain: fx } : rest;
}
// What a preset initializes: its strip, FX included, over the factory strip (withWorkingStrip puts its FX into the strip's FX Loader).
const settingsOf = (strip) => ({ ...strip, effects: withFx(strip.effects, null) });
const presetStrip = (scope, preset) => stripOf(withPreset(defaultState(), scope, preset), scope);
const scopeOfName = (name) => (name === "master" ? "master" : Number(name.slice("track_".length)) - 1);

// What a strip's connected preset brings: null (none connected), undefined (known only by a run: a Mixer preset, a preset from another
// node), or the preset (known here). Its own track_N_preset / master_preset first, else the connected `preset`.
function incomingPreset(node, scope) {
	if (linked(node, scope === "master" ? "master_preset" : `track_${scope + 1}_preset`)) return upstreamTrackPreset(node, scope) ?? undefined;
	return linked(node, "preset") ? undefined : null;
}
// Read-only until a run brings its preset: a strip whose connected preset is not known yet and never initialized it (an edit made now
// would be replaced by that run).
const isControlled = (node, scope) => incomingPreset(node, scope) === undefined && !(stripName(scope) in presetApplied(node));

// Strips set by their preset: [[scope, strip]] -- their settings into the node's own state, their FX into their FX Loaders
// (withWorkingStrip) --, `applied` the new preset_applied (written first: the Loaders' edits are followed at once) -- one change for Undo.
function adoptPresets(node, strips, applied) {
	tracker()?.beforeChange?.();
	setPresetApplied(node, applied);
	writeState(node, strips.reduce((state, [scope, strip]) => withWorkingStrip(node, state, scope, strip), baseState(node)));
	tracker()?.afterChange?.();
}

// A strip's working FX set (a preset's, a reset's): its FX Loader's chain replaced -- the working chain from then on, edited there freely
// (one Loader per FX input); null: an empty chain. False when no Loader is known there, or when the chain cannot run here (an effect this
// NexusTools lacks, settings it cannot use: resolveFx): the FX then stay in the strip, the Loader as it is (warnFx says why).
const runnable = (fx) => !fx || !resolveFx(fx, fx).problem;
function setWorkingFx(node, scope, fx) {
	const source = fxSourceOf(node, scope);
	const chain = knownFxChain(source);
	if (!chain || !runnable(fx)) return false;
	const effects = structuredClone(fx?.effects ?? []);
	if (!sameValue(chain.effects, effects)) editFxChain(source, (list) => list.splice(0, list.length, ...effects), null, false);
	return true;
}
// `state` with a strip set from `strip`: its settings, its FX into its Loader (setWorkingFx), else kept in the strip. A whole strip: a Speed /
// Pitch it leaves out (neutral) replaces the one there.
const withWorkingStrip = (node, state, scope, strip) => withStrip(state, scope, { ...wholeStrip(scope), ...(setWorkingFx(node, scope, strip.effects.fx_chain ?? null) ? settingsOf(strip) : strip) });
// The factory strip as a whole: with its neutral Speed / Pitch (defaultStrip leaves them out, withStrip would keep the ones there).
const factoryStrip = (scope) => ({ ...defaultStrip(scope === "master" ? "master" : "track"), ...wholeStrip(scope) });
// the optional fields a strip leaves out when neutral, at their neutral values: a whole strip put in place never keeps the old ones
const wholeStrip = (scope) => ({ ...NEUTRAL_PACE, ...(scope === "master" ? { [DURATION_FIELD]: null } : { [LOOP_FIELD]: { ...DEFAULT_LOOP } }) });

// A strip's own FX (set while no FX Loader was connected to it) go into the Loader connected since: the working chain is the Loader's.
function ownFxToLoaders(node) {
	const state = baseState(node);
	const scopes = STRIPS.filter((scope) => stripOf(state, scope).effects.fx_chain && runnable(stripOf(state, scope).effects.fx_chain) && !isControlled(node, scope) && knownFxChain(fxSourceOf(node, scope)));
	if (scopes.length) writeState(node, scopes.reduce((s, scope) => withWorkingStrip(node, s, scope, stripOf(s, scope)), state));
}
function setPresetApplied(node, applied) {
	const w = widgetOf(node, "preset_applied");
	if (w) w.value = JSON.stringify(applied);
}

// A preset input just linked (not by a load) to a preset not known before a run: the strips it reaches forget theirs -- read-only until that
// run sets them, never edited and then replaced. One known here is compared by its content (adoptKnownPresets): the same keeps the edits.
function forgetUnknownPresets(node, input) {
	const scopes = input === "preset" ? STRIPS : input === "master_preset" ? ["master"] : [Number(input.slice("track_".length, -"_preset".length)) - 1];
	const applied = { ...presetApplied(node) };
	const gone = scopes.filter((scope) => incomingPreset(node, scope) === undefined && stripName(scope) in applied);
	for (const scope of gone) delete applied[stripName(scope)];
	if (!gone.length) return;
	setPresetApplied(node, applied);
	redrawAll(node);
	refreshMaster(node); // what it plays now: the last run's settings
}

// The presets known here that a strip was not initialized with set it now (not while the node waits in Pause: its Continue runs the
// paused run's presets).
function adoptKnownPresets(node) {
	if (app.configuringGraph || pendingOf(node) || !widgetOf(node, "preset_applied")) return;
	const applied = presetApplied(node);
	const strips = [];
	for (const scope of STRIPS) {
		const preset = incomingPreset(node, scope);
		if (preset && !sameValue(applied[stripName(scope)], presetStrip(scope, preset))) strips.push([scope, presetStrip(scope, preset)]);
	}
	if (strips.length) adoptPresets(node, strips, { ...applied, ...Object.fromEntries(strips.map(([scope, strip]) => [stripName(scope), strip])) });
}

// A run's result ({ applied, fresh, effective }): the strips its presets replaced (`fresh`: a preset they were not initialized with, known
// only then) take the settings it ran with -- editable from now on, kept by the next runs.
function adoptRun(node, result) {
	if (!result.applied || !result.effective || !widgetOf(node, "preset_applied")) return;
	const effective = stateFromWidget(JSON.stringify(result.effective));
	const fresh = (result.fresh ?? []).map(scopeOfName);
	const applied = { ...presetApplied(node), ...result.applied };
	if (!fresh.length && sameValue(applied, presetApplied(node))) return;
	adoptPresets(node, fresh.map((scope) => [scope, stripOf(effective, scope)]), applied); // (their FX as that run played them)
	if (fresh.length) toast("info", `${fresh.map((scope) => SCOPE_LABEL[scope]).join(", ")}: set by the connected preset. Edit it freely: the same preset keeps your changes.`);
	if (fresh.length && voiceChangerPresetIn(node)) toast("warn", VC_PRESET_NOTE);
}

// the same JSON value whatever its keys' order (a run's effective preset may list them otherwise)
const sameValue = (a, b) =>
	a === b || (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => sameValue(a[k], b[k])));
// The node connected to a strip's track_N_fx / master_fx input (through legacy Reroutes), and its FX Loader's chain (knownFxChain) or null.
function fxSourceOf(node, scope) {
	const link = inputOf(node, scope === "master" ? "master_fx" : `track_${scope + 1}_fx`)?.link;
	return link == null ? null : (originOf(node.graph, link)?.node ?? null);
}
const loaderFxOf = (node, scope) => knownFxChain(fxSourceOf(node, scope));
// The FX chain a strip runs now (nodes/mixer.py _strip_fx): its FX Loader's -- the working chain --; a strip whose FX are its own (a preset
// known only by a run, as that run played them, until the next run initializes it; none connected: no Loader to play them): those, through
// resolveFx. { chain, problem, own: the chain is its Loader's (editable there and here) }.
function stripFx(node, scope) {
	const loader = loaderFxOf(node, scope);
	const preset = shownStrip(node, scope).effects.fx_chain ?? null;
	const fx = preset && loader ? resolveFx(preset, preset) : resolveFx(preset, loader);
	const run = preset && loader && fx.problem ? { ...fx, chain: loader } : fx;
	return { ...run, own: !!loader && run.chain === loader };
}
const fxOf = (node, scope) => stripFx(node, scope).chain;

// A strip preset whose FX are not applied says why, once: again only when the reason changes (or after it was solved). Strips with audio
// and the master only -- a track with nothing to play has nothing to warn about. Each strip's FX Loader is told which strip it controls
// (setFxLoaderStatus).
function warnFx(node) {
	const st = node._ntmx;
	st.fxWarned ??= {};
	for (const scope of STRIPS) {
		const source = fxSourceOf(node, scope);
		if (source) setFxLoaderStatus(source, { destination: LABELS[stripName(scope)] });
		const { problem } = stripFx(node, scope);
		const live = problem && (scope === "master" || linked(node, `track_${scope + 1}`));
		const key = live ? JSON.stringify(problem) : null;
		if (key === (st.fxWarned[scope] ?? null)) continue;
		st.fxWarned[scope] = key;
		if (key) toast("warn", `${LABELS[stripName(scope)]}: ${fxProblemMessage(problem)}`);
	}
}
const fxKey = (node) => JSON.stringify(STRIPS.map((scope) => fxOf(node, scope)));

// The track presets known upstream now, as one key (what a preview depends on).
const upstreamKey = (node) => JSON.stringify(TRACK_SCOPES.map((i) => upstreamTrackPreset(node, i)));

// The state shown: the node's own, its controlled strips as their presets give them -- a track preset known upstream now, else as the last run
// used them (the defaults until a run reports them). An overlay only: the node's own state is never written. While the node waits in Pause
// its strips stay as that run used them: Continue uses that run's presets.
export function shownState(node) {
	let state = baseState(node);
	const effective = node._ntmx?.effective ?? defaultState();
	for (const scope of STRIPS) {
		if (isControlled(node, scope)) {
			state = withPreset(state, scope, presetOf(effective, scope));
			continue;
		}
	}
	return state;
}
// A strip as it shows and plays: a track's regions on its paced source (pacedRegions; the saved state and the presets keep source seconds)
const shownStrip = (node, scope) => {
	const strip = stripOf(shownState(node), scope);
	return scope === "master" ? strip : { ...strip, regions: pacedRegions(strip) };
};
// Regions edited on a paced track's waveform, in source seconds again: an edge left where it was keeps its stored value exactly (no rounding
// accumulates), a moved one is its time x Speed; the master's and a neutral track's as they are.
function sourceRegions(node, scope, regions) {
	const strip = stripOf(shownState(node), scope);
	const speed = scope === "master" ? 1 : paceOf(strip).speed;
	if (speed === 1) return regions;
	const shown = pacedRegions(strip);
	const edge = (t, which) => {
		const i = shown.findIndex((r) => Math.abs(r[which] - t) < 1e-6);
		return i >= 0 ? strip.regions[i][which] : Math.round(t * speed * 1e6) / 1e6;
	};
	return regions.map((r) => ({ start: edge(r.start, "start"), end: edge(r.end, "end") }));
}

// --- progressive tracks and the layout -----------------------------------------------------------------------------------------------------

export function trackCount(node) {
	return visibleTracks({
		audio: TRACK_SCOPES.map((i) => slotLinked(inputOf(node, `track_${i + 1}`))),
		sockets: TRACK_SCOPES.map((i) => [outputOf(node, `track_${i + 1}`), inputOf(node, `track_${i + 1}_preset`), outputOf(node, `track_${i + 1}_preset`), inputOf(node, `track_${i + 1}_fx`), outputOf(node, `track_${i + 1}_vu`)].some(slotLinked)),
	});
}

// How each strip shows: the master in full, a visible track in full once its audio is connected, else its band only -- a collapsed one its
// band only (display only: it is still heard, shownTracks).
function stripsShown(node, n) {
	const collapsed = readSettings(node).collapsed;
	const shown = { master: collapsed.master ? "band" : "full" };
	for (let i = 0; i < n; i++) shown[`track_${i + 1}`] = linked(node, `track_${i + 1}`) && !collapsed[`track_${i + 1}`] ? "full" : "band";
	return shown;
}

// Which tracks show their Loop to Master row (it is on): { track_N: bool }.
export const FOOTER_GAP = GEOMETRY.gap;
export function layoutOf(node) {
	node._ntmx.panels = fxPanels(node);
	const layout = blockLayout({ shown: node._ntmx.shown, open: readSettings(node).open, waveHeight: waveHeightOf(node) + INFO_ROW_H + PACE_ROW_H, panels: node._ntmx.panels }); // the info and Speed / Pitch rows count as waveform
	// the Continue row is set apart from the Master by a track gap (FOOTER_GAP, the footer's margin): every strip row below it
	return { rows: Object.fromEntries(Object.entries(layout.rows).map(([name, ys]) => [name, ys.map((y) => y + FOOTER_GAP)])), height: layout.height + FOOTER_GAP };
}

// Each strip's FX area height: the tallest controls of the chain it shows, at the area's width (fxPanelHeight) -- the same whichever tab.
function fxPanels(node) {
	const st = node._ntmx;
	const width = st.strips.map((s) => fxBodyWidth(s.canvas)).find((w) => w > 0) ?? node.size[0] - 2 * MARGIN - 14; // (an area not shown: the block less its margins, the area's padding and border)
	return Object.fromEntries(st.strips.map((s) => [s.name, fxPanelHeight(fxView(node, s.scope).chain?.effects, width)]));
}

// One rule set for every Mixer under Vue Nodes, keyed on the node's own block (node ids repeat across subgraphs). Slot order (nodes/mixer.py):
// inputs preset, master_preset, then track_N, track_N_preset; outputs preset, master, master_preset, then track_N, track_N_preset.
//   * the strip presets (even inputs; odd outputs from the 3rd) are listed after the AUDIO sockets and the complete preset (CSS order: the
//     DOM order, which Vue's slot tracking and the graph use, is unchanged)
//   * with n tracks shown, the sockets of the tracks after n -- a tail of each column -- are not displayed
//   * the FX inputs (after every older socket: track_N_fx, then master_fx) are taken out of the column onto their strips' buttons rows: the
//     real slot, placed by CSS anchor positioning on its strip's FX gutter (FX_ANCHOR). The frontend measures a slot element where it is, so
//     links and drops follow it. A browser without anchor positioning keeps them listed last in the column. Those of the tracks after n are
//     not displayed.
//   * the VU outputs (after every older output: track_N_vu, then master_vu) likewise, on the right of their strips' buttons rows (VU_ANCHOR).
function ensureSocketStyle() {
	if (document.getElementById("nexustools-mixer-sockets")) return;
	const style = document.createElement("style");
	style.id = "nexustools-mixer-sockets";
	const block = '[data-node-id]:has([data-nexustools-mixer="1"])';
	const inputs = ".lg-slot--input:not(.lg-node-widget .lg-slot--input)";
	const last = 2 + 2 * TRACKS; // the last strip preset input; the FX inputs follow
	const lastOut = 3 + 2 * TRACKS; // the last strip preset output; the VU outputs follow
	const outputs = ".lg-slot--output";
	const rules = [`${block} ${inputs}:nth-child(even):nth-child(-n+${last}),${block} ${outputs}:nth-child(2n+3):nth-child(-n+${lastOut}){order:1;}`];
	const fx = STRIPS.slice(1).concat("master").map(stripName); // the FX inputs' order: track_1_fx .. track_N_fx, master_fx (the VU outputs' too)
	const placed = fx.map((name, k) => `${block} ${inputs}:nth-child(${last + 1 + k}){position:absolute;left:0;top:anchor(center);translate:0 -50%;position-anchor:${FX_ANCHOR}${name};z-index:1;}`);
	placed.push(...fx.map((name, k) => `${block} ${outputs}:nth-child(${lastOut + 1 + k}){position:absolute;right:0;top:anchor(center);translate:0 -50%;position-anchor:${VU_ANCHOR}${name};z-index:1;}`));
	rules.push(`@supports (anchor-name: --a) and (anchor-scope: all){${block}{anchor-scope:all;}${placed.join("")}}`);
	const hidden = [];
	for (let n = 1; n < TRACKS; n++) {
		const scope = `[data-node-id]:has([data-nexustools-mixer-tracks="${n}"])`;
		hidden.push(`${scope} ${inputs}:nth-child(n+${3 + 2 * n}):nth-child(-n+${last})`, `${scope} ${outputs}:nth-child(n+${4 + 2 * n}):nth-child(-n+${lastOut})`);
		hidden.push(`${scope} ${inputs}:nth-child(n+${last + 1 + n}):nth-child(-n+${last + TRACKS})`, `${scope} ${outputs}:nth-child(n+${lastOut + 1 + n}):nth-child(-n+${lastOut + TRACKS})`);
	}
	rules.push(`${hidden.join(",")}{display:none !important;}`);
	style.textContent = rules.join("\n");
	document.head.appendChild(style);
}

// Shows the strips the links and settings call for. `resize`: a real change (not a restore): the node takes its natural height.
function applyLayout(node, resize) {
	const st = node._ntmx;
	if (!st) return;
	const n = trackCount(node);
	const shown = stripsShown(node, n);
	const settings = readSettings(node);
	const before = st.layoutKey;
	st.tracks = n;
	st.shown = shown;
	st.layout = layoutOf(node);
	st.layoutKey = `${JSON.stringify(shown)}|${JSON.stringify(settings.open)}|${waveHeightOf(node)}|${JSON.stringify(st.panels)}`;
	st.wrapper.dataset.nexustoolsMixerTracks = String(n);
	for (const strip of st.strips) {
		const how = shown[strip.name];
		const open = settings.open[strip.name];
		strip.el.style.display = how ? "" : "none";
		strip.waveRow.style.display = how === "full" ? "flex" : "none";
		strip.waveRow.style.height = `${waveHeightOf(node)}px`;
		strip.info.row.style.display = how === "full" ? "grid" : "none";
		strip.pace.row.style.display = how === "full" ? "flex" : "none"; // (blockLayout counts it with the waveform)
		if (strip.loopUi) strip.loopUi.el.style.display = how === "full" && open.loop ? "flex" : "none";
		if (strip.loopMasterBtn) strip.loopMasterBtn.dataset.on = open.loop ? "1" : "";
		if (strip.eqPanel) strip.eqPanel.style.display = how === "full" && open.eq ? "" : "none";
		strip.fxPanel.style.display = how === "full" && open.fx ? "" : "none";
		strip.env.el.style.display = how === "full" && open.env ? "flex" : "none";
		strip.envBtn.dataset.on = open.env ? "1" : "";
		sizeFxArea(strip.fx, st.panels[strip.name]);
		if (strip.eqBtn) strip.eqBtn.dataset.on = open.eq ? "1" : "";
		strip.fxBtn.dataset.on = open.fx ? "1" : "";
		const heard = strip.scope === "master" || (!!how && linked(node, strip.name)); // (shownTracks)
		if (strip.playing && !heard) stopTransport(); // (a collapsed strip plays on)
		strip.collapseBtn.style.visibility = heard ? "" : "hidden"; // (a track without audio is its band anyway)
		paintCollapse(strip, heard && settings.collapsed[strip.name], LABELS[strip.name], [strip.play, strip.loopBtn, strip.loopMasterBtn, strip.clearBtn, strip.muteBtn, strip.soloBtn, strip.eqBtn, strip.fxBtn, strip.envBtn, strip.fullBtn.parentElement, strip.time]);
	}
	paintCollapseAll(st.collapseAll, allCollapsed(node), { expand: "Expand the Master and every track (display only)", collapse: "Collapse the Master and every track to their title rows (display only: what they play and save stays)" });
	st.wrapper.style.minHeight = `${st.layout.height}px`;
	// the classic canvas: the widgets start under the shown top slot rows (LiteGraph would leave a row for every slot, strip presets included).
	// Set whatever the renderer (Vue Nodes ignore it): without it, the classic canvas puts the widgets under the lowest socket -- a strip
	// preset socket, drawn inside the block -- and grows the node on every frame after a switch from Vue Nodes.
	const slot = window.LiteGraph.NODE_SLOT_HEIGHT;
	node.widgets_start_y = (Math.max(topRowCount(n, true), topRowCount(n, false)) - 0.3) * slot + slot / 2 + 2;
	redrawAll(node);
	renderFxAreas(node);
	if (resize && before !== st.layoutKey) fitHeight(node);
}

// The node's height from its layout (its width is the user's): the renderer's own natural height for it.
function fitHeight(node) {
	const st = node._ntmx;
	// Vue Nodes keep a node at least as tall as its content: asking for less gives the natural height (and re-measures the slots), as on Load
	// Audio. Vue measures again only when the content height changes: a change that ends at the same height would leave the size asked for,
	// so the size is then taken from the node as shown.
	if (vueNodesEnabled(app)) {
		node.setSize([node.size[0], 1]);
		setTimeout(() => {
			const shownH = st.wrapper.closest("[data-node-id]")?.getBoundingClientRect().height;
			if (node.size[1] < st.layout.height && shownH) node.setSize([node.size[0], shownH / (app.canvas.ds.scale || 1) - window.LiteGraph.NODE_TITLE_HEIGHT]);
		}, 50);
	} else node.setSize([node.size[0], node.computeSize()[1]]);
	node.setDirtyCanvas(true, true);
}

// Classic canvas: where a socket sits (slotPlace) -- a top row, or its strip's title row -- or null for LiteGraph's own place (widget inputs,
// Vue Nodes, collapsed, not laid out yet). `rowAt(row)`: LiteGraph's position of a top row (its x is the node's edge).
function socketPosition(node, slot, isInput, rowAt) {
	const st = node._ntmx;
	const place = st?.layout && !slot?.widget ? slotPlace(slot?.name, isInput, st.tracks) : null;
	if (!place || node.flags?.collapsed || vueNodesEnabled(app)) return null;
	if (place.hidden) return [NO_POSITION, NO_POSITION];
	if (place.top !== undefined) return rowAt(place.top);
	const block = widgetOf(node, "nexustools_mixer");
	if (block?.y == null) return null;
	return [rowAt(0)[0], node.pos[1] + block.y + MARGIN + st.layout.rows[place.strip][place.row ?? 0]];
}

// --- Pause | Pass -------------------------------------------------------------------------------------------------------------------------
// Preview Audio's row (Save Video's geometry, pinned to the Speaker's), the global Pause / Pass colors, its painted-geometry hit test.
const GATE_WIDGET = "nexustools_mixer_gate";
// set by the node only (the Pause | Pass row, the strips, FX presets, the global Mixer Sample Rate): never a link (dropInternalSlots). They
// are the last inputs (after every socket), so removing them moves no socket's row (getInputPos / socketPosition).
const INTERNAL_WIDGETS = ["gate", "state", "sample_rate", "preset_applied", "workflow_id"];
const GATE_MARGIN = 15;
const GATE_ROW_H = 22;
const GATE_PAD_TOP = 1;

const gateRect = (width, y) => ({ x: GATE_MARGIN, y: y + GATE_PAD_TOP, w: Math.max(0, width - GATE_MARGIN * 2), h: GATE_ROW_H });
const currentGate = (node) => (widgetOf(node, "gate")?.value === "pause" ? "pause" : "pass");

function redrawGate(node) {
	node.setDirtyCanvas(true, false);
	widgetOf(node, GATE_WIDGET)?.triggerDraw?.();
}

function drawGate(node, ctx, width, y, lowQ) {
	if (node.flags?.collapsed) return;
	widgetOf(node, GATE_WIDGET)._ntmxPainted = { width, y };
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
	const painted = widgetOf(node, GATE_WIDGET)._ntmxPainted;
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

// --- Pause -> Continue, again and again (Preview Audio's bookkeeping) -----------------------------------------------------------------------
// The results a Continue can start from, per workflow TAB (the ComfyWorkflow a Run was queued from) and main-graph node id: { promptId,
// result (the run's: its master preview names the copy nodes/mixer.py kept), active (a Continue is offered: a Pause run, or a Pass run after
// an edit -- which also puts the gate in Pause), kept (the run kept its copy), reason (why not), sent (the editKey the last Continue sent,
// null: none yet), snap (the run's own keys: guardKeys, upstreamSignature), shown (the last Continue's result), refused / gone (why the last
// try was refused / the copy is gone) }. The Continues in flight by their replay id (unique per Continue: two tabs may hold the same node
// id; a new one each time, so nothing downstream comes from the cache). Runtime only.
const CONTINUE_CLASS = "NexusTools_InternalMixerContinue";
const CONTINUE_PREFIX = "nexustools_mixer_continue_";
const CONTINUE_REFUSED = {
	prompt_mismatch: "The Mixer is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after the Mixer. Run the workflow again.",
	outside_data_dependency: "A node after the Mixer needs outside data that Continue does not bring. Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node continued earlier changed since its Continue. Continue it again, or run the workflow again.",
};
const UPSTREAM_CHANGED = "Something upstream of the Mixer changed since its run: run the workflow again (Continue would use the run's audio).";
const SUBGRAPH_REFUSED = "Pause is not supported inside a subgraph. Use Pass, or move the Mixer to the root workflow.";
const waiting = new WeakMap(); // workflow -> Map(node key -> entry)
const continuations = new Map(); // replay node id -> { workflow, key, promptId, edit }
const runSnaps = new Map(); // "<prompt id>|<node id>" -> the keys a Mixer was queued with (snapOf)
let continueSeq = 0;
const endedPrompts = new Map();
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const keyOf = (node) => String(node.id);
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);

function waitingIn(workflow) {
	let map = waiting.get(workflow);
	if (!map) waiting.set(workflow, (map = new Map()));
	return map;
}
// A workflow being loaded (opened, a tab switch): ComfyUI builds its nodes while the previous tab is still the active one -- that tab's waits
// are not theirs (ChangeTracker.isLoadingGraph: from configure until the new tab is active).
const loadingGraph = () => !!activeWorkflow()?.changeTracker?.constructor?.isLoadingGraph;
const entryOf = (node) => (node.graph?.isRootGraph === false || loadingGraph() ? null : (waiting.get(activeWorkflow())?.get(keyOf(node)) ?? null));
const pendingOf = (node) => (entryOf(node)?.active ? entryOf(node) : null);
const continuingOf = (node) => [...continuations.values()].some((c) => c.workflow === activeWorkflow() && c.key === keyOf(node));

// What a Continue would give differently, as one key: the node's audio settings (not Loop nor the master's playback region), the presets it
// was initialized with, its FX override and the FX chains its strips run now. Never the gate, a playhead, a selection or a view.
function editKey(node) {
	let state;
	try {
		state = JSON.parse(widgetOf(node, "state").value);
	} catch {
		state = null;
	}
	const audio = (strip) => strip && { ...strip, loop: undefined, play_region: undefined };
	return JSON.stringify([state?.tracks?.map(audio), audio(state?.master), widgetOf(node, "preset_applied")?.value ?? "{}", fxKey(node), tracksOf(node).map((s) => s.sourceKey ?? null)]);
}
// What the run's copy was made from, as the browser knows it: each track's source, the track presets known upstream, the Mixer Sample Rate.
const guardKeys = (node) => ({ sources: JSON.stringify(tracksOf(node).map((s) => s.sourceKey ?? null)), presets: upstreamKey(node), rate: mixerRate() });
// The inputs of a prompt node whose value ComfyUI moves after queueing (control_after_generate): what ran was the value before.
const movedInputs = (graph) => (id) =>
	new Set((graph?.getNodeById?.(id)?.widgets ?? []).filter((w) => w.linkedWidgets?.some((l) => l.name === "control_after_generate")).map((w) => w.name));
const snapOf = (node, prompt) => ({ edit: editKey(node), guard: guardKeys(node), upstream: upstreamSignature(prompt, keyOf(node), movedInputs(node.graph)) });

// The tracks a Continue brings afresh -- their source is not the run's -- each with how (freshWay): Map(scope -> way). A changed source
// without a way makes the copy stale (staleReason says which track and what to do).
function freshTracks(node, entry) {
	const run = entry.snap ? JSON.parse(entry.snap.guard.sources) : null;
	const ways = new Map();
	for (const s of run ? tracksOf(node) : []) {
		const way = (s.sourceKey ?? null) !== run[s.scope] && freshWay(node, entry, s);
		if (way) ways.set(s.scope, way);
	}
	return ways;
}

// How a Continue gives a track as its source is now, else null:
//   "removed"  nothing connected: silent, as in a run
//   "file"     a source the browser knows (a loader's file through its regions and mode): that loader runs again from its settings of now
//   "loader"   a Load Audio's or Load Video's output fed by nothing but Start / Duration Seconds: it runs again from its settings of now
//   { gate }   a gate continued earlier in the run's resume chain (a Voice Changer's Update output, the Speaker's Continue): its replay, what it
//              delivered -- never run again
//   { delivery } a Voice Changer whose outputs hold what it gave in the same run (Pass): its kept copy of that run (runDelivery), never run again
const FRESH_LOADERS = new Set(["NexusTools_LoadAudio", "NexusTools_LoadVideo"]);
function freshWay(node, entry, strip) {
	if (strip.sourceKey == null) return "removed";
	if (strip.sourceKey.startsWith("file:")) return "file";
	const origin = originOf(node.graph, inputOf(node, `track_${strip.scope + 1}`)?.link);
	if (!origin || origin.node.mode !== 0) return null;
	const timing = (link) => {
		const n = originOf(node.graph, link)?.node;
		return !!n && n.mode === 0 && !!SECONDS_INPUTS[n.type] && !n.inputs?.some((i) => i.link != null);
	};
	if (FRESH_LOADERS.has(origin.node.type)) return origin.node.inputs.every((i) => i.link == null || timing(i.link)) ? "loader" : null;
	const [released] = releasedOf(chainOf(entry.promptId, activeWorkflow()), null, new Set([String(origin.node.id)])).resolved ?? [];
	if (released) return { gate: released.id, slot: origin.slot, entry: released.entry };
	return origin.node.type === VOICE_CHANGER_CLASS && runDelivery(origin.node, entry.promptId) ? { delivery: origin.node, slot: origin.slot } : null;
}

// Why a track whose source changed since the run stops the Continue, and what to do -- its source named.
function trackRefusal(node, strip) {
	const origin = originOf(node.graph, inputOf(node, `track_${strip.scope + 1}`)?.link)?.node;
	const name = origin ? nodeLabel(node.graph, origin.id) : "its source";
	if (origin && origin.mode !== 0) return `${LABELS[strip.name]}: ${name} is muted or bypassed. Enable it and run the workflow again.`;
	if (origin?.type === VOICE_CHANGER_CLASS && (widgetOf(origin, "gate")?.value === "pause" || updateOffered(origin))) return `${LABELS[strip.name]}: ${name} has not delivered its audio here. Click its Update output (the Mixer then shows it), or run the workflow again.`;
	return `${LABELS[strip.name]}: the audio of ${name} is only known after a run. Run the workflow again.`;
}

// Why the run's copy no longer stands for the graph (null: it does) -- what the browser can tell without building a prompt.
function staleReason(node, entry) {
	if (entry.gone) return entry.gone;
	const was = entry.snap?.guard;
	if (!was) return null;
	const now = guardKeys(node);
	if (now.rate !== was.rate) return "The Mixer Sample Rate changed since the run: run the workflow again.";
	const run = JSON.parse(was.sources);
	const fresh = freshTracks(node, entry);
	const lost = tracksOf(node).find((s) => !fresh.has(s.scope) && (s.sourceKey ?? null) !== run[s.scope]);
	if (lost) return trackRefusal(node, lost);
	if (now.presets !== was.presets) return "A preset upstream changed since the run: run the workflow again.";
	return null;
}

function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?._ntmx ? node : null;
}

// The Continue button and the status line: offered while the node's settings differ from what the last Continue sent (always before the
// first one), disabled while one is on its way or the copy is stale (said in the status line).
function paintContinue(node) {
	const st = node._ntmx;
	const entry = entryOf(node);
	const pending = entry?.active ? entry : null;
	const busy = continuingOf(node);
	const stale = pending && staleReason(node, pending);
	const offered = busy || (pending && (pending.sent === null || editKey(node) !== pending.sent));
	st.continueBtn.style.display = offered ? "" : "none";
	st.resetBtn.disabled = busy; // (not while a Continue is on its way: resetAll)
	st.resetBtn.style.opacity = busy ? "0.45" : "";
	const waits = waitingFor(node); // a gate before it the run still waits for: Continue would send the older audio it holds
	st.continueBtn.disabled = busy || !!stale || !!waits;
	st.continueBtn.textContent = busy ? "Continuing…" : "Continue";
	const notice = entry && !entry.active && entry.notice;
	st.status.textContent = stale || (offered && pending?.refused) || waits || (offered ? "Paused: edit the strips and presets, then Continue" : notice || (!pending && st.failure ? `Last run failed: ${st.failure}` : ""));
	st.status.style.color = stale || (!pending && st.failure && !notice) ? COLORS.error : COLORS.dim;
	st.status.title = st.status.textContent;
}

// What a node shows of its tab: a waiting result first, with its Continue, else `last` (the tab's last output, if handed).
function showTabResult(node, last) {
	if (!loadingGraph()) node._ntmx.tab = activeWorkflow();
	const result = pendingOf(node)?.shown ?? pendingOf(node)?.result ?? last;
	if (result && result.master?.filename !== node._ntmx.result?.master?.filename) showResult(node, result);
	renderFooter(node);
}

function renderFooter(node) {
	paintContinue(node);
	refreshViews(node); // a waiting result is shown before a known source
	renderFxAreas(node);
}

// After each change (followSources, every write of the state): a Pass run's copy becomes a Continue at the first edit that changes the audio
// -- the gate goes to Pause (the next ordinary Run pauses here) -- or says why it cannot; the button follows.
function watchContinue(node) {
	if (!node._ntmx || loadingGraph()) return;
	if (node._ntmx.tab !== activeWorkflow()) {
		node._ntmx.tab = activeWorkflow();
		if (pendingOf(node)) return showTabResult(node); // the first look once its tab is active: that tab's waiting result
	}
	const entry = entryOf(node);
	if (entry && !entry.active && editKey(node) !== entry.sent && !node._ntmx.resetting) { // (Reset All decides once it is done: resetAll)
		if (entry.kept) {
			entry.active = true;
			chooseGate(node, "pause");
			return renderFooter(node);
		}
		entry.notice = `Not kept for Continue: ${entry.reason}`;
	}
	paintContinue(node);
}

// The FX Loaders' chains now, for nodes/mixer.py's Continue: per strip its Loader's chain, null without one, "recorded" when the browser cannot
// read it (the run's then).
function loadersNow(node) {
	const of = (scope) => {
		const link = inputOf(node, scope === "master" ? "master_fx" : `track_${scope + 1}_fx`)?.link;
		return link == null ? null : (knownFxChain(fxSourceOf(node, scope)) ?? "recorded");
	};
	return JSON.stringify({ tracks: TRACK_SCOPES.map(of), master: of("master") });
}

async function continueMixer(node) {
	const pending = pendingOf(node);
	if (!pending || continuingOf(node) || staleReason(node, pending) || waitingFor(node)) return paintContinue(node); // a button painted for another tab goes
	const id = String(node.id);
	// this node's settings now, read before anything is awaited: an edit made while it runs is the next Continue's
	const edit = editKey(node);
	const inputs = { master_filename: pending.result.master.filename, state: widgetOf(node, "state").value, preset_applied: widgetOf(node, "preset_applied")?.value ?? "{}", fx: loadersNow(node) };
	const ways = freshTracks(node, pending);
	const fresh = [...ways.keys()].map((i) => `track_${i + 1}`);
	const replayId = `${CONTINUE_PREFIX}${id}_${++continueSeq}`;
	const entry = { workflow: activeWorkflow(), key: keyOf(node), promptId: null, edit };
	const graph = node.graph;
	continuations.set(replayId, entry);
	paintContinue(node);
	try {
		const { output, workflow } = await app.graphToPrompt();
		const now = upstreamSignature(output, id, movedInputs(graph));
		const was = pending.snap?.upstream;
		if (was && [...new Set([...Object.keys(now), ...Object.keys(was)])].some((name) => !fresh.includes(name) && now[name] !== was[name])) {
			pending.refused = UPSTREAM_CHANGED;
			toast("warn", UPSTREAM_CHANGED);
			return finishContinue(replayId);
		}
		pending.refused = null;
		const built = await buildResumed({
			chain: chainOf(pending.promptId, entry.workflow), // the resume chain of the run it holds (nexustools_resume_context.js), or null
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			replayNode: { id: replayId, class_type: CONTINUE_CLASS, inputs },
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Mixer Continue refused: outside data after it:", built.violations);
			toast("warn", uncheckedText(built, node.graph) ?? CONTINUE_REFUSED[built.code] ?? CONTINUE_REFUSED.targets_unavailable);
			return finishContinue(replayId);
		}
		// a track brought afresh, into the internal Continue: removed, silent; a loader (and what it reads) as the graph has it now; a gate
		// continued earlier, its replay (and what its replay reads)
		const removed = [];
		for (let [scope, way] of ways) {
			const name = `track_${scope + 1}`;
			if (way === "removed") {
				removed.push(name);
				continue;
			}
			let link = output[id]?.inputs?.[name];
			const stack = [String(link[0])];
			if (way.delivery) {
				// checked again on the prompt of now, and its kept copy asked for: nothing is queued on a copy that is gone or could not be checked
				const vc = way.delivery;
				const delivery = runDelivery(vc, pending.promptId, output);
				let present = false;
				try {
					present = !!delivery && (await delivery.verify());
				} catch (e) {
					toast("warn", uncheckedText({ code: "verify_failed", gateId: vc.id, reason: uncheckedReason(e) }, graph));
					return finishContinue(replayId);
				}
				if (!present) {
					toast("warn", delivery ? `${LABELS[name]}: the result kept by ${nodeLabel(graph, vc.id)} is no longer available. Run the workflow again.` : trackRefusal(node, tracksOf(node).find((s) => s.scope === scope)));
					return finishContinue(replayId);
				}
				way = { gate: String(vc.id), slot: way.slot, entry: delivery.entry };
			}
			if (way.gate) {
				link = [`${RESUME_PREFIX}${way.gate}`, way.slot];
				built.prompt[link[0]] ??= structuredClone(way.entry);
				stack.splice(0, 1, ...Object.values(way.entry.inputs ?? {}).filter(isPromptLink).map((v) => String(v[0])));
			}
			while (stack.length) {
				const n = stack.pop();
				if (built.prompt[n] || !output[n]) continue;
				built.prompt[n] = structuredClone(output[n]);
				for (const v of Object.values(output[n].inputs ?? {})) if (Array.isArray(v) && v.length === 2) stack.push(String(v[0]));
			}
			inputs[name] = link;
		}
		if (removed.length) inputs.removed = removed.join(",");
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
	if (node) paintContinue(node);
}

// A Pause run's result waits for its Continue, and the user is told once; a Pass run's waits for an edit when it kept its copy (else says
// why at the first edit); either replaces an older one of that node. The replay node's result is what that Continue sent on: shown, the wait
// kept (the next edit offers Continue again). A result reported before its queue request answered waits in `early`.
const early = new Map();
// A Run that brings a root Mixer new audio makes what its strips show of a run the last run's until the Mixer reports in that Run (createLastRun).
const lastRun = createLastRun(app, NODE_CLASS, (workflow, key) => {
	const node = nodeOnScreen(workflow, key);
	if (node) {
		redrawAll(node);
		renderFooter(node);
	}
});
const waitingFor = (node) => (loadingGraph() ? null : lastRun.waitingFor(activeWorkflow(), keyOf(node)));
api.addEventListener("executed", ({ detail }) => onMixerExecuted(detail));
installPauseQueue(app, api);
addPauseQueueParticipant({
	// what each root Mixer of an ordinary Run is queued with (a Continue's replay prompt holds no Mixer)
	prepare(args, run) {
		const prompt = args[1]?.output ?? {};
		run.mixers = Object.keys(prompt).filter((id) => prompt[id]?.class_type === NODE_CLASS && !id.includes(":")).flatMap((id) => {
			const node = app.graph?.getNodeById?.(id);
			return node?._ntmx ? [[id, snapOf(node, run.basePrompt ?? prompt)]] : []; // upstream as the graph has it: a Continue's replay prompt holds replay nodes
		});
		return args;
	},
	accepted(args, result, run) {
		for (const [id, snap] of run.mixers ?? []) runSnaps.set(`${result?.prompt_id}|${id}`, snap);
		keepNewest(runSnaps, 64);
		lastRun.accepted(args, result, run); // (before a result that came first)
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onMixerExecuted(detail);
	},
});

function onMixerExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const result = detail?.output?.[UI_KEY]?.[0];
	if (!id || !result) return;
	if (id.startsWith(CONTINUE_PREFIX)) {
		const entry = continuations.get(id);
		if (!entry) return;
		const wait = waitingIn(entry.workflow).get(entry.key);
		if (wait) Object.assign(wait, { sent: entry.edit, shown: result });
		const node = nodeOnScreen(entry.workflow, entry.key);
		if (node) {
			adoptRun(node, result);
			showResult(node, result);
			rememberResult(node, { ...result, runKeys: node._ntmx.runKeys }); // a reload shows what Continue passed on
			renderFooter(node);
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
	const gate = run.gates.get(id);
	const waits = waitingIn(run.workflow);
	const snap = runSnaps.get(`${detail.prompt_id}|${id}`) ?? null;
	const key = String(gate?.id ?? id);
	const node = nodeOnScreen(run.workflow, key);
	if (gate) waits.set(key, { promptId: detail.prompt_id, result, active: true, kept: true, sent: null, snap });
	else if (!id.includes(":")) {
		const kept = !!result.continue?.retained;
		waits.set(key, { promptId: detail.prompt_id, result, active: false, kept, reason: result.continue?.reason ?? null, sent: snap?.edit ?? (node ? editKey(node) : null), snap });
	} else waits.delete(key);
	const arrived = lastRun.arrived(run.workflow, key, detail.prompt_id);
	if (node) renderFooter(node);
	if (node && arrived) redrawAll(node); // its own audio of that Run: no "Last Run" any more
	if (gate) notifyUserAttention(node ?? gate, `${detail.prompt_id}:${id}`, run.workflow);
}

let executingPrompt = null;
api.addEventListener("execution_start", ({ detail }) => (executingPrompt = detail?.prompt_id ?? null));
// A run that failed in this Mixer says so: the strips keep what they showed (a result only while its sources and Levels still stand), never
// a result of that run. A Continue that failed can be tried again -- unless its copy is gone (the server restarted, another version).
api.addEventListener("execution_error", ({ detail }) => {
	const continued = continuations.get(String(detail?.node_id ?? ""));
	if (continued && /no longer available|another version/.test(String(detail.exception_message ?? ""))) {
		const wait = waitingIn(continued.workflow).get(continued.key);
		if (wait) wait.gone = String(detail.exception_message).trim().split("\n")[0].replace(/^Mixer - NexusTools: /, "");
	}
	const run = pausedRun(detail?.prompt_id);
	const node = detail?.node_id == null || (run && run.workflow !== activeWorkflow()) ? null : app.graph?.getNodeById(String(detail.node_id));
	if (node?.type !== NODE_CLASS || !node._ntmx) return;
	node._ntmx.failure = String(detail.exception_message ?? "error").trim().split("\n")[0].replace(/^Mixer - NexusTools: /, "");
	renderFooter(node);
});
for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, ({ detail }) => {
		const pid = detail?.prompt_id;
		if (!pid) return;
		endedPrompts.set(pid, true);
		keepNewest(endedPrompts, 64);
		for (const [replayId, entry] of continuations) if (entry.promptId === pid) finishContinue(replayId);
	});
}

// Pause is root-only (Save Video's rule): a Mixer in Pause inside a subgraph is refused before anything is queued.
function subgraphPausedMixer(graph, inside = false) {
	for (const node of graph?.nodes ?? []) {
		if (node.mode === 2 || node.mode === 4) continue;
		if (node.subgraph && subgraphPausedMixer(node.subgraph, true)) return true;
		if (inside && node.type === NODE_CLASS && currentGate(node) === "pause") return true;
	}
	return false;
}

addQueueRefusal({
	title: "Mixer - NexusTools",
	graph: (root) => (subgraphPausedMixer(root) ? SUBGRAPH_REFUSED : null),
	prompt: (output) => (Object.entries(output).some(([id, n]) => id.includes(":") && n.class_type === NODE_CLASS && n.inputs?.gate === "pause") ? SUBGRAPH_REFUSED : null),
});

// --- the last result, across a page reload (Preview Audio's rule: per workflow path and node, in this browser only) ----------------------
const LAST_RESULTS = "NexusTools.Mixer.lastResults";
const lastKey = (node) => (activeWorkflow()?.path ? `${activeWorkflow().path}|${nodeLocatorOf(node)}` : null);

function rememberResult(node, result) {
	try {
		const key = lastKey(node);
		if (!key) return;
		const all = JSON.parse(localStorage.getItem(LAST_RESULTS) || "{}");
		delete all[key];
		all[key] = result;
		for (const old of Object.keys(all).slice(0, -32)) delete all[old];
		localStorage.setItem(LAST_RESULTS, JSON.stringify(all));
	} catch (e) {
		// storage blocked or full: the waveforms just start empty after a reload
	}
}

async function recallResult(node) {
	if (loadingGraph()) return void setTimeout(() => node.graph && node._ntmx && !node._ntmx.result && recallResult(node), 100); // (its tab is not the active one yet)
	let result = null;
	try {
		result = JSON.parse(localStorage.getItem(LAST_RESULTS) || "{}")[lastKey(node)] ?? null;
	} catch (e) {
		return;
	}
	if (!result?.master?.filename) return;
	const clears = resultsCleared();
	const res = await api.fetchApi(`/view?filename=${encodeURIComponent(result.master.filename)}&type=temp&subfolder=`, { method: "HEAD" }).catch(() => null);
	if (res?.ok && !node._ntmx.result && clears === resultsCleared()) showResult(node, result, result.runKeys ?? undefined);
}

// Clear Results: what the Mixer shows of runs goes (its wait, "Last Run", the remembered result); its settings and sources stay.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	const st = node._ntmx;
	if (!st) return;
	if (transport?.node === node) stopTransport();
	if (node.graph?.isRootGraph !== false) {
		waiting.get(workflow)?.delete(keyOf(node));
		lastRun.forget(workflow, keyOf(node));
	}
	forgetRemembered(LAST_RESULTS, lastKey(node));
	st.result = st.runKeys = st.effective = st.failure = null;
	renderFooter(node);
	redrawAll(node);
});

// --- what a strip shows: a run's audio, a known source before a run, the master's preview mix -----------------------------------------------

// The output a link really comes from: legacy Reroutes are walked upstream (as Load Audio does) -> { node, slot } or null.
function originOf(graph, linkId) {
	const linkOf = (id) => (id == null ? null : (graph?.links?.get?.(id) ?? graph?.links?.[id]));
	let link = linkOf(linkId);
	let origin = link && graph.getNodeById(link.origin_id);
	while (origin?.type === "Reroute") {
		link = linkOf(origin.inputs?.[0]?.link);
		origin = link && graph.getNodeById(link.origin_id);
	}
	return origin ? { node: origin, slot: link.origin_slot } : null;
}

// The AUDIO a track input carries when it is known before any run: { name (an input file), start, end (null: its end), regions?, mode? },
// else null.
//   Load Audio - NexusTools: what it says it gives (knownSlice) -- a slice of a known file, or the file through its regions and mode.
//   Load Video - NexusTools: its run's own audio of its values of now (knownAudio: the server cuts it, its `url`).
//   A file loader (core Load Audio, VideoHelperSuite's Load Video: knownSourceFile): the whole file.
export function knownTrackSource(node, i) {
	const link = inputOf(node, `track_${i + 1}`)?.link;
	if (link == null) return null;
	const origin = originOf(node.graph, link)?.node;
	if (!origin || origin.mode !== 0) return null;
	if (origin.type === "NexusTools_LoadAudio") return knownSlice(origin);
	if (origin.type === "NexusTools_LoadVideo") return knownVideoAudio(origin);
	const name = knownSourceFile(node.graph, link);
	return name ? { name, start: 0, end: null } : null;
}

// The upstream output feeding a track: "<origin node id>:<origin slot>", or null when its input is not linked.
export function trackRoute(node, i) {
	const link = inputOf(node, `track_${i + 1}`)?.link;
	const origin = link == null ? null : originOf(node.graph, link);
	return origin ? `${origin.node.id}:${origin.slot}` : null;
}

// The key of a track whose AUDIO is only known at run time: its route, and what a Load Audio / Load Video - NexusTools there depends on
// (selectionKey / audioKey) -- a change of its file, regions, mode or timing makes the last run's audio stand for it no longer.
function routeKey(node, i) {
	const route = trackRoute(node, i);
	if (!route) return null;
	const origin = originOf(node.graph, inputOf(node, `track_${i + 1}`).link).node;
	return `route:${route}${origin.type === "NexusTools_LoadAudio" ? `|${selectionKey(origin)}` : origin.type === "NexusTools_LoadVideo" ? `|${videoAudioKey(origin)}` : ""}`;
}

const resultFile = (result, strip) => (strip.scope === "master" ? result?.master : result?.tracks?.[strip.scope]) ?? null;
const resultView = (file) => ({
	file,
	key: `result:${file.type}/${file.subfolder ?? ""}/${file.filename}`,
	name: file.filename,
	url: viewURL(file),
	start: 0,
	end: null,
	meta: { channels: file.channels, rate: file.sample_rate },
});
const tracksOf = (node) => node._ntmx.strips.filter((s) => s.scope !== "master");
const shownTracks = (node) => tracksOf(node).filter((s) => node._ntmx.shown?.[s.name] && linked(node, s.name)); // the tracks heard: shown in full, or collapsed

// Does the last run's audio still stand for each track's current source? (It was made from the sources the tracks had then.)
const runStillValid = (st, strip) => !!st.runKeys && st.runKeys[strip.scope] === strip.sourceKey;

// A Load Video's audio (knownAudio) at the Mixer rate: its samples as they come (no decoding).
const videoAudio = (url) => ({ url: `${url}&sample_rate=${mixerRate()}` });

// A known source as one key: its file (a Load Video's: its audio's URL, every value it is cut by), slice and, cut by a Load Audio's regions, those
// regions and their timeline mode.
const sourceTag = (s) => `${s.url ?? s.name}|${s.start}|${s.end}${s.regions ? `|${JSON.stringify(s.regions)}|${s.mode}` : ""}`;

// The view a track shows now: { key, name, url, start, end, meta? } or null -- the track as it comes in (its Level and region are
// applied live: what it plays, the master): the paused run's audio > the last run's while its source is unchanged > its known source.
function wantedView(node, strip) {
	const st = node._ntmx;
	const pending = pendingOf(node);
	// the paused run's track while its source is the run's (one changed since is shown as it is now: a Continue brings it afresh)
	const source = strip.source;
	const known = source ? { key: `source:${sourceTag(source)}${source.url ? `@${mixerRate()}` : ""}`, name: source.name, ...(source.url ? videoAudio(source.url) : { url: inputViewURL(source.name) }), start: source.start, end: source.end, regions: source.regions, mode: source.mode, source: true } : null;
	if (pending && (!pending.snap || JSON.parse(pending.snap.guard.sources)[strip.scope] === strip.sourceKey)) {
		const file = resultFile(pending.result, strip);
		return file ? resultView(file) : null;
	}
	const file = runStillValid(st, strip) ? resultFile(st.result, strip) : null;
	if (file) return resultView(file);
	return known;
}

function refreshViews(node) {
	const st = node._ntmx;
	if (!st) return;
	for (const strip of tracksOf(node)) {
		const view = wantedView(node, strip);
		if ((view?.key ?? null) !== (strip.view?.key ?? null)) showView(node, strip, view);
	}
	refreshMaster(node);
}

// The master's timeline now (masterSpan over the tracks shown, as soon as each is decoded): { ok, rate, segments } or null while a track is
// still decoding. `mode`: the master's timeline mode, or another one (what a switch would give).
// `looping`: a track taken as looping whatever its Power (what its loop would be: its panel's ranges).
function spanOf(node, mode = shownStrip(node, "master").timeline_mode, looping = null) {
	const shown = shownTracks(node);
	if (!shown.length || shown.some((s) => s.view?.samples?.rate !== mixerRate())) return null; // (a track decoded at an older Mixer rate: being decoded again)
	const heard = heardOf(node, shown);
	const loop = (s) => (s.scope === looping ? { ...loopOf(shownStrip(node, s.scope)), enabled: true } : loopOn(node, s.scope));
	const ref = durationRef(node);
	return masterSpan(shown.map((s, i) => ({ label: LABELS[s.name], ...pacedSamples(node, s), regions: shownStrip(node, s.scope).regions, enabled: shownStrip(node, s.scope).enabled, heard: heard[i], mode: shownStrip(node, s.scope).timeline_mode, loop: loop(s), tail: extendTail(node, s.scope), ref: s.scope === ref })), mode, shownStrip(node, "master").regions);
}

// A master whose TRIM / MERGE timeline cannot be made (st.spanReason, e.g. its regions all past the end of the mix): the run refuses it, so
// does Play (the last timeline known is never played instead).
const masterRefused = (node, strip) => strip.scope === "master" && shownStrip(node, "master").timeline_mode !== "full" && !!node._ntmx.spanReason;

// The Master Duration's track (a scope), or null for Auto (Longest) -- a track whose audio is not connected counts as Auto (nodes/mixer.py).
function durationRef(node) {
	const n = shownStrip(node, "master")[DURATION_FIELD];
	return n && linked(node, `track_${n}`) ? n - 1 : null;
}

// A track's FX Extend tail in samples (nodes/mixer.py extend_tail: its chain's tail when an effect of it has Extend on -- the time its
// effects are given to ring out --, 0 else): it counts in the Master reference duration a looping track fills.
const extendTail = (node, scope) => Math.ceil(chainTail(stripFx(node, scope).chain, mixerRate()) * mixerRate());

// A track's Loop to Master settings while it is on (nodes/mixer.py loop_of), else null.
const loopOn = (node, scope) => (scope !== "master" && loopOf(shownStrip(node, scope)).enabled ? loopOf(shownStrip(node, scope)) : null);

// Which of `tracks` (connected tracks: the shown ones) the master hears now: Mute / Solo (masterHeard, nodes/mixer.py master_heard).
const heardOf = (node, tracks) => masterHeard(tracks.map((t) => shownStrip(node, t.scope)));

// A track's own timeline (its FULL / TRIM / MERGE: its time -> its file's), once its samples are known (until then its waveform as it is).
function trackTimeline(node, strip) {
	const samples = pacedSamples(node, strip);
	if (!samples) return timelineOf(1, [[0, durationOf(node, strip)]]);
	const plan = loopOn(node, strip.scope) && node._ntmx.span?.loops?.[strip.scope];
	if (plan) return loopTimeline(plan, samples.rate); // its loop over the Master reference duration (the master's span knows it)
	const s = shownStrip(node, strip.scope);
	return timelineOf(samples.rate, trackPieces(s.regions, samples.rate, samples.length, s.timeline_mode));
}

// A track's own timeline as carryPosition compares it: where each piece starts and on what source time -- an end that moves (a
// longer source, a TRIM or last MERGE region ending later) moves nothing that plays.
const ownKey = (own) => JSON.stringify(own.map((s) => [s.start, s.sourceStart]));

// The master is the live monitor of the effective mix: what it plays follows the strips at once (syncTransport: the live graph), what it
// shows follows when its waveform is mixed again (updatePreview). A waveform never stops the playback.
// Its timeline is st.span = { mode, timeline, duration } -- timeline = { segments (master time -> the bus: the effective tracks' common
// time; FULL the same, TRIM + its start, MERGE its pieces end to end), inputs (each track: master time -> its file, its own FULL / TRIM /
// MERGE composed with them), tracks (each track's own timeline, as a key) } -- the last one known (a track still decoding leaves it as it
// was; one that cannot be made says why in st.spanReason). Its waveform, its regions and its playhead are on the BUS: a change of the
// timeline moves none of them, and a playing master follows in syncTransport.
function refreshMaster(node) {
	const st = node._ntmx;
	const master = st.strips.find((s) => s.scope === "master");
	const mode = shownStrip(node, "master").timeline_mode;
	const span = spanOf(node);
	st.spanReason = span && !span.ok ? span.reason : null;
	if (span?.ok) {
		const segments = timelineOf(span.rate, span.segments);
		const own = shownTracks(node).map((s, i) => [s.scope, span.loops[i] ? loopTimeline(span.loops[i], span.rate) : timelineOf(span.rate, span.tracks[i])]);
		const timeline = { segments, inputs: Object.fromEntries(own.map(([k, v]) => [k, compose(segments, v)])), tracks: Object.fromEntries(own.map(([k, v]) => [k, ownKey(v)])) };
		const loops = Object.fromEntries(shownTracks(node).map((s, i) => [s.scope, span.loops[i]]).filter(([, plan]) => plan));
		// the tracks the Master Duration cuts: longer than its bus (their timeline + their FX Extend tail; nodes/mixer.py mix: cuts)
		const ref = durationRef(node);
		const cuts = ref === null ? [] : shownTracks(node).filter((s, i) => !span.loops[i] && span.tracks[i].reduce((n, [a, b]) => n + b - a, 0) + extendTail(node, s.scope) > span.length).map((s) => s.scope);
		st.span = { mode, timeline, duration: segments.at(-1).end, rate: span.rate, length: span.length, loops, cuts };
	}
	updatePreview(node);
	const view = st.preview?.view ?? null;
	if (view !== master.view) {
		master.view = view;
		master.wave = view?.wave ?? null;
		if (!view && master.playing) stopTransport();
		if (view && !master.playing) master.playhead = Math.min(master.playhead, view.wave.duration);
	}
	if (master.playing && masterRefused(node, master)) stopTransport();
	syncTransport();
	draw(node, master);
}

// A strip's FULL | TRIM | MERGE: one change (refreshMaster / syncTransport move the playheads and the master's region to the new timelines).
function setTimelineMode(node, scope, mode) {
	if (isControlled(node, scope) || shownStrip(node, scope).timeline_mode === mode) return;
	writeState(node, withStrip(baseState(node), scope, { timeline_mode: mode }));
	tracker()?.checkState?.();
}

// A track's Enabled, Mute or Solo switched: one change; heard at once (syncTransport), the master's timeline and waveform follow (refreshMaster).
function toggleFlag(node, strip, key) {
	if (isControlled(node, strip.scope)) return;
	writeState(node, withStrip(baseState(node), strip.scope, { [key]: !shownStrip(node, strip.scope)[key] }));
	tracker()?.checkState?.();
}

// A view's channel count and sample rate (the container header, /nexustools/load_audio/info), read once per view.
function infoOf(view) {
	view.info ??= api.fetchApi(`/nexustools/load_audio/info?filename=${encodeURIComponent(view.name)}`, { cache: "no-store" }).then(async (res) => {
		if (!res.ok) throw new Error(`cannot read ${view.name}`);
		const info = await res.json();
		return { channels: info.channels, rate: info.sample_rate };
	});
	return view.info;
}

// Shows `view` on a track: its file's waveform (filePeaks), cut to [start, end] for a known selection. Its file (audioFile) is the one the
// strip had for that URL when the bytes are the same -- the previous view's, or the one before when the URL alternates (a paused run's
// audio and the live source a Load Audio edit brings back): a region or mode edit upstream decodes nothing again. The waveform is drawn
// from the Mixer-rate decoding the master and the playback use (decodedOf): one decoding per file, one outcome for the track and the master.
function showView(node, strip, view) {
	if (strip.playing) stopTransport();
	strip.view?.request?.abort(); // an answer not received yet is of no use any more (a Load Video's: the server skips it)
	if (strip.view !== view) forgetView(strip.view);
	if (view) {
		view.file = audioFile(view.url, strip.view?.url === view.url ? strip.view.file : (strip.files?.get(view.url) ?? null), (view.request = new AbortController()).signal);
		if (strip.view && strip.view.url !== view.url) strip.files = new Map([[strip.view.url, strip.view.file]]); // (the other URL's: one kept)
	} else strip.files = null;
	strip.view = view;
	strip.wave = null;
	strip.error = null;
	strip.playhead = 0;
	vuInfoChanged(node, strip.scope);
	if (view) {
		if (view.source)
			infoOf(view)
				.then((meta) => {
					view.meta = meta;
					draw(node, strip);
					vuInfoChanged(node, strip.scope);
				})
				.catch(() => {}); // the label just leaves them out
		filePeaks(view.name, view.url, view.file, mixerRate())
			.then(({ peaks, duration }) => {
				if (strip.view !== view) return;
				const end = Math.min(view.end ?? duration, duration);
				if (!(end > view.start)) throw new Error("the selection is outside the file");
				const rate = peaks.length / duration;
				if (view.regions) {
					// the file through a Load Audio's regions, cut as its samples are (decodedOf); its length to the microsecond
					const [part] = effectiveTrack({ rate, channels: [peaks], regions: view.regions, mode: view.mode });
					const length = trackPieces(view.regions, 1e6, Math.round(duration * 1e6), view.mode).reduce((n, [a, b]) => n + b - a, 0) / 1e6;
					if (!part.length || !(length > 0)) throw new Error("the regions are outside the file");
					let max = 0;
					for (const v of part) if (v > max) max = v;
					strip.wave = { peaks: part, duration: length, gain: max > 1e-4 ? 1 / max : 1 };
					return draw(node, strip);
				}
				const part = peaks.subarray(Math.floor(view.start * rate), Math.max(Math.floor(view.start * rate) + 1, Math.ceil(end * rate)));
				let max = 0;
				for (const v of part) if (v > max) max = v;
				strip.wave = { peaks: part, duration: end - view.start, gain: max > 1e-4 ? 1 / max : 1 };
				draw(node, strip);
			})
			.catch((e) => {
				if (strip.view === view) strip.error = e.message || String(e);
				draw(node, strip);
			});
	}
	draw(node, strip);
}

// --- the master's waveform ---------------------------------------------------------------------------------------------------------------
// What the tracks show, decoded in the browser at the Mixer Sample Rate (an OfflineAudioContext at that rate: a file at another rate is
// converted by the browser's decoder) once per view and rate, cut to a known selection with Load Audio's rule, then mixed as the backend mixes them (previewMix: Track Level, Track regions,
// mono at equal power into the stereo bus, padding, sum, FULL / TRIM / MERGE) -- its peaks are the master's waveform, drawn at the master
// Level. Mixed again when what a track shows, a track Level, regions or switch, or the mode changes: one build at a time, the latest wins, the
// previous waveform shown meanwhile.
// Monitoring data only: it never reaches a prompt or an output, and the playback never waits for it.

// The master's waveform is mixed in a worker (nexustools_mixer_preview.js) shared by every Mixer: a click never waits for the mix. Each decoded
// view's samples are handed to it once and dropped as soon as the view is shown no more (forgetView: another view, the Mixer removed, a rate
// change) -- never left to the page's garbage collector, which the worker's memory does not urge.
let previewWorker = null;
let previewBuilds = 0;
const previewReplies = new Map();
// (a decoding still under way: dropped once handed over)
const forgetView = (view) => view?.decoded?.then(({ id }) => previewWorker.postMessage({ drop: id }), () => {});
function previewer() {
	if (previewWorker) return previewWorker;
	previewWorker = new Worker(new URL("./nexustools_mixer_preview.js", import.meta.url), { type: "module" });
	previewWorker.onmessage = ({ data }) => {
		previewReplies.get(data.build)(data);
		previewReplies.delete(data.build);
	};
	return previewWorker;
}
const mixInWorker = (inputs) =>
	new Promise((resolve) => {
		const build = ++previewBuilds;
		previewReplies.set(build, resolve);
		previewer().postMessage({ build, inputs });
	});

// A view's samples cut from its file's decoding: Load Audio's regions as its run cuts them (new arrays), else its selection (views of the
// shared decoding: read only).
function cutOf(view, decoded, rate) {
	const [first, last] = selectionSamples(view.start, view.end ?? 0, rate, decoded.length);
	const selected = [...Array(decoded.numberOfChannels).keys()].map((c) => decoded.getChannelData(c).subarray(first, last));
	return view.regions ? effectiveTrack({ rate, channels: selected, regions: view.regions, mode: view.mode }) : selected;
}

// A view's samples at the Mixer Sample Rate, cut once per view and rate from its file's decoding (the rate changed: decoded again, never an older rate's samples
// taken for the new one's): { rate, id, decoded } -- `id` the samples the worker mixes the master's waveform from (handed over: the page
// keeps no copy), `decoded` the file's shared decoding.
function decodedOf(view) {
	const rate = mixerRate();
	if (view.decodedRate !== rate) {
		forgetView(view);
		Object.assign(view, { decodedRate: rate, decoded: null, buffer: null, samples: null });
	}
	if (view.decoded) return view.decoded;
	const pending = (view.decoded = (async () => {
		const decoded = await decodedAt(await (view.file ??= audioFile(view.url)), rate); // (the file decoded once per rate: shared, read only)
		const cut = cutOf(view, decoded, rate);
		const channels = view.regions ? cut : cut.map((data) => data.slice()); // (never the shared decoding's own arrays: they are transferred)
		if (view.decodedRate === rate) view.samples = { rate, length: channels[0].length, channels: channels.length }; // what the master's timeline is made of (spanOf)
		const id = ++previewBuilds;
		previewer().postMessage({ source: id, rate, channels }, channels.map((x) => x.buffer));
		return { rate, id, decoded };
	})());
	// a failure is not kept: the next master build or playback of this view decodes again (decodedAt)
	pending.catch(() => view.decoded === pending && Object.assign(view, { decoded: null, buffer: null }));
	return pending;
}

// What a strip plays and the master monitors: the view's samples as an AudioBuffer, made when first played (a view only shown costs no copy);
// the whole file is played from the shared decoding itself.
function bufferOf(view) {
	if (view.buffer && view.decodedRate === mixerRate()) return view.buffer;
	view.buffer = decodedOf(view).then(({ rate, decoded }) => {
		const channels = cutOf(view, decoded, rate);
		if (!view.regions && channels[0].length === decoded.length) return decoded;
		const buffer = new AudioBuffer({ length: Math.max(1, channels[0].length), numberOfChannels: channels.length, sampleRate: rate });
		channels.forEach((data, c) => buffer.copyToChannel(data, c));
		return buffer;
	});
	return view.buffer;
}

// Keeps st.preview = { key, view | null, reason | null, building, inputs } in step with what the tracks show, their Levels, regions, enabled
// switches and what the master hears of them (Mute / Solo): the whole bus (its FULL), what the master's regions are drawn on.
function updatePreview(node) {
	const st = node._ntmx;
	const shown = shownTracks(node);
	const missing = shown.find((s) => !s.view);
	const strip = (s) => shownStrip(node, s.scope);
	const heard = heardOf(node, shown);
	const ref = durationRef(node);
	const pending = missing && pendingOf(node);
	const continued = !!pending && freshTracks(node, pending).has(missing.scope); // (its audio comes with the Continue)
	const key = missing ? `missing:${missing.name}:${continued}` : `${mixerRate()}|${shown.map((s, i) => `${s.view.key}@${JSON.stringify([strip(s).level_db, strip(s).pan, strip(s).regions, strip(s).enabled, heard[i], strip(s).timeline_mode, paceOf(strip(s)).speed, strip(s).effects.envelope ?? null, loopOn(node, s.scope), extendTail(node, s.scope), s.scope === ref])}`).join("|")}`;
	if (st.preview?.key === key) return;
	if (!shown.length || missing) return void (st.preview = { key, view: null, reason: missing ? `${LABELS[missing.name]} is ${continued ? "heard after Continue" : "only known after a run"}` : null, building: false });
	const inputs = shown.map((s, i) => ({ label: LABELS[s.name], view: s.view, levelDb: strip(s).level_db, pan: strip(s).pan, regions: strip(s).regions, enabled: strip(s).enabled, heard: heard[i], mode: strip(s).timeline_mode, speed: paceOf(strip(s)).speed, envelope: strip(s).effects.envelope ?? null, loop: loopOn(node, s.scope), tail: extendTail(node, s.scope), ref: s.scope === ref }));
	st.preview = { key, view: st.preview?.view ?? null, reason: null, building: true, inputs };
	if (!st.previewBusy) buildPreview(node);
}

async function buildPreview(node) {
	const st = node._ntmx;
	const preview = st.preview;
	st.previewBusy = true;
	try {
		const decoded = await Promise.all(preview.inputs.map(({ view }) => decodedOf(view)));
		if (st.preview !== preview) return;
		const mix = await mixInWorker(preview.inputs.map(({ view, ...input }, i) => ({ ...input, source: decoded[i].id })));
		if (st.preview !== preview) return;
		if (!mix.ok) {
			preview.view = null;
			preview.reason = mix.reason;
			return;
		}
		const wave = { peaks: mix.peaks, duration: mix.duration, gain: 1 }; // drawn to scale
		preview.view = { key: `mix:${preview.key}`, name: "Master", mix: true, wave, meta: { channels: 2, rate: mix.rate } };
	} catch (e) {
		if (st.preview !== preview) return;
		preview.view = null;
		preview.reason = e.message || String(e);
	} finally {
		st.previewBusy = false;
		if (st.preview !== preview) {
			if (st.preview?.building) buildPreview(node); // a newer key came meanwhile: build it now
		} else {
			preview.building = false;
			// a track whose waveform failed while its audio is now decoded (the master mixed it): shown again, from that decoding
			if (preview.view) for (const s of tracksOf(node)) if (s.error && preview.inputs.some((input) => input.view === s.view)) showView(node, s, s.view);
			refreshMaster(node); // (a decode also completed the timeline: spanOf)
			for (const s of st.strips) if (s.scope !== "master") draw(node, s); // ... and the tracks' own: their info rows' TRIM / MERGE length
		}
	}
}

// Each track's source -- known before a run, or the upstream output it comes from -- followed after every canvas frame and every graph change
// (a Load Audio's file or selection may change at any time; under Vue Nodes a widget edit draws no canvas frame). `sourceKey` tells whether
// the last run's audio still stands for the track. The track presets known upstream are followed the same way: one that changes is shown and
// heard at once (redraw, refreshMaster).
function followSources(node) {
	adoptKnownPresets(node);
	const presets = upstreamKey(node);
	ownFxToLoaders(node);
	const fx = fxKey(node);
	if (fx !== node._ntmx.fxKey) {
		node._ntmx.fxKey = fx;
		if (TRACK_SCOPES.some((i) => loopOn(node, i)) || durationRef(node) !== null) refreshMaster(node); // (a reference track's Extend: the loops' / Master's length)
		else syncTransport();
	}
	warnFx(node);
	renderFxAreas(node);
	// Speed / Pitch however it changed (an edit, an Undo, a load): the waveforms, the timelines and the playing graph follow
	const state = shownState(node);
	const pace = JSON.stringify(STRIPS.map((scope) => paceOf(stripOf(state, scope))));
	if (pace !== node._ntmx.paceKey) {
		node._ntmx.paceKey = pace;
		redrawAll(node);
		refreshMaster(node);
	}
	if (presets !== node._ntmx.presetsKey) {
		node._ntmx.presetsKey = presets;
		redrawAll(node);
		refreshMaster(node);
	}
	let changed = node._ntmx.viewRate !== mixerRate(); // (a Load Video's audio is asked at the Mixer rate: again at a new one -- also where the setting's
	// change event comes before its new value can be read: restartLiveAudio saw the older one)
	node._ntmx.viewRate = mixerRate();
	for (const strip of tracksOf(node)) {
		const source = knownTrackSource(node, strip.scope);
		strip.route = trackRoute(node, strip.scope); // (the source a disconnection takes away: resetTrack)
		const key = source ? `file:${sourceTag(source)}` : routeKey(node, strip.scope);
		if (key === strip.sourceKey) continue;
		strip.sourceKey = key;
		strip.source = source;
		changed = true;
	}
	if (changed) refreshViews(node);
	watchContinue(node);
}

// A run's result: { tracks: [file | null x TRACKS], master: file, effective } -- with the track sources it was made from (runKeys; the ones of
// now for a result whose sources are not known).
function showResult(node, result, runKeys = tracksOf(node).map((s) => s.sourceKey)) {
	const st = node._ntmx;
	st.result = result;
	st.runKeys = runKeys;
	st.effective = result.effective ? stateFromWidget(JSON.stringify(result.effective)) : null; // a result remembered from an older schema migrates
	st.failure = null;
	renderFooter(node); // no failure line any more; the views follow
	redrawAll(node);
}

// --- duplicate sources ----------------------------------------------------------------------------------------------------------------------
// The very same upstream output (node + output slot, through legacy Reroutes) never feeds two tracks: the new link is refused, the first one
// stays. Another output of the same node, or another loader of the same file, is another source.

// The route a new link to track input `slot` would bring, or undefined when it cannot be told before the link exists (a native reroute or a
// subgraph input reports no origin slot): onConnectionsChange checks that one once it exists.
function newRoute(originNode, originSlot) {
	if (originNode?.type === "Reroute") {
		const origin = originOf(originNode.graph, originNode.inputs?.[0]?.link);
		return origin ? `${origin.node.id}:${origin.slot}` : null;
	}
	return originNode && originSlot >= 0 ? `${originNode.id}:${originSlot}` : undefined;
}

// The track (0..3) other than `i` already fed by `route`, or -1.
const trackTaking = (node, i, route) => routeTakenBy(TRACK_SCOPES.map((k) => trackRoute(node, k)), i, route);

const TRACK_INPUTS = TRACK_SCOPES.map(stripName);
const refuseDuplicate = (taken) => toast("warn", `This AUDIO source is already connected to Track ${taken + 1}.`);

// --- drawing ----------------------------------------------------------------------------------------------------------------------------------

// a strip's waveform length: a track's paced source (its file's / its Speed), the master's bus
const durationOf = (node, strip) => (strip.wave?.duration || 0) / (strip.scope === "master" ? 1 : paceOf(stripOf(shownState(node), strip.scope)).speed);
function pacedSamples(node, strip) {
	const samples = strip.view?.samples;
	const { speed } = paceOf(stripOf(shownState(node), strip.scope));
	return samples && speed !== 1 ? { ...samples, length: pacedLength(samples.length, speed) } : samples;
}
// The master's times as shown: its bus seconds / its Speed (a track's are already its paced source's)
const scaleOf = (node, strip) => (strip.scope === "master" ? paceOf(shownStrip(node, "master")).speed : 1);

// A strip's regions in its state (a track's on its source, the master's on the bus).
const stateRegions = (node, scope) => shownStrip(node, scope).regions;

// An older workflow's master region (play_region, on the master's timeline) on the bus its waveform shows, or null.
function playRegionShown(node) {
	const r = shownStrip(node, "master").play_region;
	const segments = node._ntmx.span?.timeline.segments;
	return r && segments ? { start: toSource(segments, r.start), end: toSource(segments, r.end, true) } : null;
}

// The regions the mouse works on: the ones being dragged, else the state's that start within the audio (an edit stores these).
function regionsOf(node, strip) {
	return strip.ctl?.preview ?? stateRegions(node, strip.scope).filter((r) => r.start < durationOf(node, strip));
}

// Every redraw follows a change of what the strips show (a setting, a preset, a run): the nodes reading this Mixer's settings live (Load
// Preset - NexusTools in Save mode) are told, with the Mixer node as the event's detail.
export const MIXER_CHANGE_EVENT = "nexustools:mixer-change";
function redrawAll(node) {
	if (!node._ntmx) return;
	for (const strip of node._ntmx.strips) draw(node, strip);
	window.dispatchEvent(new CustomEvent(MIXER_CHANGE_EVENT, { detail: node }));
}

function draw(node, strip) {
	const cv = strip.canvas;
	const editable = !isControlled(node, strip.scope);
	const settings = shownStrip(node, strip.scope);
	const color = colorOf(node, strip.scope);
	const master = strip.scope === "master";
	paintSectionControls(strip, {
		color,
		editable,
		loop: settings.loop,
		mode: settings.timeline_mode,
		levelDb: settings.level_db,
		playing: strip.playing,
		hasWave: !!strip.wave,
		controlled: CONTROLLED,
		levelTitle: editable ? `Level (dB): this ${master ? "master's" : "track's"} gain, heard at once and applied by the run. Double click: 0.0 dB` : `${CONTROLLED}: shown as the last run used it`,
	});
	for (const [b, key, title] of [[strip.muteBtn, "mute", "Mute"], [strip.soloBtn, "solo", "Solo"]]) {
		if (!b) continue;
		toggleStyle(b, settings[key], color);
		b.disabled = !editable;
		b.setAttribute("aria-pressed", String(settings[key]));
		if (!editable) b.title = `${title}: ${CONTROLLED}`;
	}
	if (strip.enabledSw) {
		const on = settings.enabled;
		strip.enabledSw.style.background = on ? ENABLED_COLORS.on : ENABLED_COLORS.off;
		strip.knob.style.left = on ? "14px" : "2px";
		strip.enabledSw.setAttribute("aria-pressed", String(on));
		strip.enabledSw.disabled = !editable;
		strip.enabledSw.style.opacity = editable ? "" : "0.6";
		strip.enabledSw.title = `${on ? "Enabled" : "Disabled: silent, out of the master"}${editable ? "" : ` (${CONTROLLED})`}`;
	}
	if (strip.panInput) {
		strip.panInput.style.accentColor = color;
		strip.panInput.disabled = !editable;
		if (strip.panInput.dataset.editing !== "1") strip.panInput.value = String(settings.pan);
		strip.panInput.title = `Pan ${formatPan(settings.pan)}: ${editable ? "-1.00 left .. 0 center .. +1.00 right, heard at once and applied by the run (a stereo track in its output, a mono one where it enters the master). Double click: center" : CONTROLLED}`;
	}
	drawEq(node, strip, editable, color);
	const envelope = settings.effects.envelope;
	const envOn = envelopeActive(envelope);
	paintEnvelopeButton(strip.envBtn, {
		open: strip.envBtn.dataset.on === "1",
		active: envOn,
		color,
		title: `Volume Envelope: show / hide its editor. ${envOn ? `Active (${envelope.position === "pre" ? "Pre-FX" : "Post-FX"}): it shapes this ${master ? "master" : "track"}'s volume over time` : envelope ? (envelope.enabled ? "Flat at 0 dB: no effect" : "Bypassed: kept, not applied") : "Flat at 0 dB: no effect"}`,
	});
	if (strip.env.el.style.display !== "none") strip.env.paint();
	const d = durationOf(node, strip);
	const regions = regionsOf(node, strip);
	// "Track 1 · Mono · 48 kHz · 31.000 s": the master bus is always stereo; an unknown part is left out
	const meta = strip.view?.meta ?? {};
	// the master's title says its timeline mode; a strip in TRIM / MERGE says its output's length after its time (its waveform and title stay
	// its source's -- the master's: the whole bus --, short enough for the preset socket labels beside it on the classic canvas; the whole of
	// it in the tooltip)
	const span = master ? node._ntmx.span : null;
	const out = !strip.wave || settings.timeline_mode === "full" ? null : master ? (span?.mode === settings.timeline_mode && !node._ntmx.spanReason ? span.duration : null) : (trackTimeline(node, strip).at(-1)?.end ?? 0);
	// the title: its name, then the audio's channels symbol and rate (durations and mode: the info row)
	const audio = { channels: master ? 2 : meta.channels, rate: meta.rate };
	strip.label.replaceChildren(LABELS[strip.name], ...(audio.rate || audio.channels ? [" · ", audioMark(audio)] : []));
	strip.label.title = stripMeta(LABELS[strip.name], { ...audio, duration: d }) + (out === null ? "" : `${MODE_LABELS[settings.timeline_mode]}: its output is ${formatSeconds(out)}`);
	const why = master && settings.timeline_mode !== "full" ? node._ntmx.spanReason : null; // e.g. Master regions past the end of the mix
	const scale = scaleOf(node, strip);
	strip.showTime(strip.wave ? formatPosition(strip.playhead / scale) : ""); // the position only: a fixed width (createStrip), nothing moves
	paintInfo(node, strip, { audio, duration: strip.wave ? d / scale : 0, result: !strip.wave ? null : settings.timeline_mode === "full" ? d / scale : out === null ? null : out / scale, mode: settings.timeline_mode, why, editable, scale });
	paintPace(node, strip, editable, color);
	if (strip.loopUi) paintLoop(node, strip, editable, color);
	const legacy = master ? playRegionShown(node) : null;
	const regionText = regions.map((r) => `Region ${formatTime(r.start / scale)} – ${formatTime(r.end / scale)}\n`).join("") +
		(legacy ? `Playback range of an older workflow ${formatTime(legacy.start)} – ${formatTime(legacy.end)}: Play plays it, the output keeps everything. Draw a region or Clear to replace it\n` : "");
	const sourceText = strip.view?.source
		? `The connected source, shown before a run (${strip.view.name})\n`
		: strip.view?.mix
			? "The live mix of the tracks shown, as the run mixes them (Level, regions, timeline; not normalized), drawn to scale at the master Level\n"
			: "";
	const lastRun = !!strip.wave && lastRunShown(node, strip);
	cv.title = !strip.wave ? "" : (lastRun ? `${LAST_RUN}: ${LAST_RUN_TITLE}
` : "") + sourceText + regionText + (editable ? "Click: play / stop. Drag the triangle: move the playhead (heard). Drag: draw, move or resize a region. Delete: the selected region" : `Click: play / stop. Drag the triangle: move the playhead. ${CONTROLLED}: the region is read-only here`);
	const preview = node._ntmx.preview;
	drawSectionWave(cv, {
		color,
		editable,
		duration: d,
		peaks: strip.wave?.peaks ?? null,
		gain: master ? levelGain(shownStrip(node, "master").level_db) : strip.wave?.gain, // the master to scale, at its Level
		regions,
		selected: strip.ctl?.selected,
		playhead: strip.playhead,
		band: legacy,
		message: strip.wave
			? null
			: strip.error
				? `Cannot show this audio: ${strip.error}`
				: strip.view
					? "Loading…"
					: !master
						? "Shown after the next run"
						: preview?.building
							? "Mixing…"
							: preview?.reason
								? `No live mix: ${preview.reason}`
								: "No mix yet: connect a track or run the workflow",
		error: !!strip.error || (master && !!preview?.reason && !strip.view),
	});
	if (lastRun) markLastRun(cv);
}

// "Last Run": a waveform of a run's audio while a newer Run is still to reach the Mixer (createLastRun) -- dimmed, the label in its corner. A
// track's own (a known source is never one); the master's live mix while a track it mixes is one.
const LAST_RUN_TITLE = "the audio of an earlier run. The Run queued since has not reached the Mixer yet (a node before it paused or still running)";
export function lastRunShown(node, strip) {
	if (node.graph?.isRootGraph === false || loadingGraph() || !lastRun.shown(activeWorkflow(), keyOf(node))) return false;
	const ofRun = (s) => !!s.view?.key?.startsWith("result:");
	return strip.scope === "master" ? shownTracks(node).some(ofRun) : ofRun(strip);
}
function markLastRun(cv) {
	const [w, h] = laidOutSize(cv);
	const ctx = cv.getContext("2d"); // (drawSectionWave's transform: CSS pixels)
	ctx.save();
	ctx.globalAlpha = 0.55;
	ctx.fillStyle = COLORS.bg;
	ctx.fillRect(0, 0, w, h);
	ctx.globalAlpha = 1;
	ctx.font = `9px ${FONT}`;
	ctx.textAlign = "right";
	ctx.textBaseline = "top";
	ctx.fillStyle = COLORS.text;
	ctx.fillText(LAST_RUN, w - 5, 4);
	ctx.restore();
}

// --- transport: the live graph, one strip at a time ---------------------------------------------------------------------------------------
// A strip plays its effective tracks through a graph that lives as long as the playback: per track, its decoded samples (an AudioBuffer,
// once per view) -> its Level (a GainNode; on the master, mono at equal power: the output's speakers up-mix puts it on both sides) -> its
// regions (a GainNode at 0 outside all of them, scheduled on the audio clock) -> its gate (a GainNode at 1 or 0: on a track's own strip its
// Enabled -- its output --, on the master whether the master hears it: Enabled, Mute, Solo) -> the strip's output (the master Level on the
// master) -> the speakers. A disabled track is silent on the master and on its own strip alike; a muted one (or one a Solo keeps out) on
// the master only.
// A track strip plays its own track; the master every track shown. A Level, a region or a source changes the graph in place (syncTransport):
// nothing is reloaded, the playback goes on where it is. Only a seek (Play, a loop, the triangle) restarts the sources, at the same instant.
// Future track processing (pan, EQ, FX) goes between the Level and the output, the master's after its output gain.
//
// The playhead is the audio clock: position = from + (now - t0), on the strip's timeline (t.timeline: the master's st.span -- its segments, and
// each track's own FULL / TRIM / MERGE composed with them --, or a track's own). Each track's buffer plays one source piece per segment of its
// composed timeline, scheduled end to end on the audio clock: a TRIM / MERGE goes from one piece to the next without a gap. A track's waveform
// stays its SOURCE: its playhead shows the source time of the position (in MERGE it jumps from one region to the next). Timer-driven: a
// hidden tab stops requestAnimationFrame, not the audio.

let context = null;
let transport = null; // { node, strip, withRegion, from, t0, timeline, inputs: Map(track scope -> input), out, timer, scrub }
let startSeq = 0; // every Stop / Play: a Play waiting for the FX modules goes on only if it is still the last one
const SCRUB_SNIPPET_SEC = 0.12; // what the triangle lets you hear at each position

// The Mixer Sample Rate (the global NexusTools setting): the rate of the live audio and of the runs.
const mixerRate = () => getNexusToolsSetting(SETTING_IDS.mixerSampleRate);

// The Mixer's own AudioContext, at the Mixer Sample Rate -- every Mixer of the page plays through it: made at the first playback, closed when
// the setting changes (restartLiveAudio). A context the browser cannot make at that rate is an error, never another rate in its place.
function audioContext() {
	if (context) return context;
	const rate = mixerRate();
	const ctx = new AudioContext({ sampleRate: rate });
	if (ctx.sampleRate !== rate) {
		ctx.close().catch(() => {});
		throw new Error(`requested ${rate} Hz, but the AudioContext was created at ${ctx.sampleRate} Hz`);
	}
	return (context = ctx);
}

// The Mixer Sample Rate changed: the live audio restarts at the new rate -- the playback stopped, the old context closed (its FX nodes, their
// AudioWorklet modules and the meters go with it), every source decoded again at the new rate when next shown or played (decodedOf), the
// master's mix made again (updatePreview). Nothing else is reloaded; a paused run keeps its own audio (its Continue runs at its rate).
function restartLiveAudio() {
	if (context && context.sampleRate !== mixerRate()) {
		stopTransport();
		context.close().catch(() => {});
		context = null;
		meterSink = null;
	}
	for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) refreshViews(node); // (a Load Video's audio asked again at the new rate; another graph's: when shown)
	app.canvas?.setDirty(true, true);
}
window.addEventListener(MIXER_SAMPLE_RATE_EVENT, restartLiveAudio);
// (a loop scheduled ahead: the pass playing until it starts)
const positionOf = (t) => (t.t0 === null ? t.from : loopPending(t) ? t.before.from + (context.currentTime - t.before.t0) * t.ms : t.from + Math.max(0, context.currentTime - t.t0) * t.ms);
const loopPending = (t) => t.ahead === t.t0 && t.t0 !== null && context.currentTime < t.t0;
// From when a schedule replaces what is there: a playback that starts later (a loop scheduled ahead) or audio that reaches the node later
// (`offset`) keeps the values scheduled before -- the pass still playing; else all of it.
const replacedFrom = (t, at, offset = 0) => (offset || (t.t0 ?? 0) > context.currentTime ? at : 0);
export const playingStrip = () => (transport?.strip.playing ? transport.strip : null);
export const playbackPosition = () => (transport && transport.t0 !== null ? positionOf(transport) : null);

// A strip's timeline (carryPosition's shape): the master's (st.span; until it is known, its waveform's time is every track's), a track's own
// (its time is its output's: one segment over it, its file through its own pieces).
function timelineFor(node, strip) {
	if (strip.scope !== "master") {
		const own = trackTimeline(node, strip);
		const d = own.at(-1)?.end ?? 0;
		return { segments: [{ start: 0, end: d, sourceStart: 0, sourceEnd: d }], inputs: { [strip.scope]: own }, tracks: { [strip.scope]: ownKey(own) } };
	}
	if (node._ntmx.span) return node._ntmx.span.timeline;
	const d = durationOf(node, strip);
	const one = [{ start: 0, end: d, sourceStart: 0, sourceEnd: d }];
	return { segments: one, inputs: Object.fromEntries(shownTracks(node).map((s) => [s.scope, one])), tracks: {} };
}
const timelineEnd = (t) => t.timeline.segments.at(-1)?.end ?? 0;
const piecesOf = (t, scope) => t.timeline.inputs[scope] ?? [];
// what the strip's waveform shows, against its time: the master's bus (its segments), a track's source (its pieces)
const sourceOf = (t) => (t.strip.scope === "master" ? t.timeline.segments : piecesOf(t, t.strip.scope));
// the waveform's time <-> the strip's time
const timeOf = (t, shown) => fromSource(sourceOf(t), shown);
const shownOf = (t, time) => toSource(sourceOf(t), time);

// What Play plays (playPlan, on the strip's time): in TRIM / MERGE the strip's regions carried onto its own timeline; in FULL none (the
// whole timeline); a master without one, an older workflow's play_region (already on that timeline), in every mode.
function planRegions(t) {
	const own = sourceOf(t);
	const shown = shownStrip(t.node, t.strip.scope);
	// (a Loop to Master track plays its whole output: its region repeats from its Start Offset to the Master duration)
	const regions = shown.timeline_mode === "full" || loopOn(t.node, t.strip.scope) ? [] : shown.regions.map((r) => ({ start: fromSource(own, r.start), end: fromSource(own, r.end) })).filter((r) => r.end > r.start);
	const legacy = t.strip.scope === "master" ? shown.play_region : null;
	return regions.length || !legacy ? regions : [legacy];
}

// The master's own regions on its bus: a track's region gate (regionGate) with the bus as its source (nodes/mixer.py: apply_regions on the
// bus) -- silent outside them in FULL and TRIM; no region: open.
function scheduleMask(t) {
	scheduleMasterEnvelope(t);
	const span = t.node._ntmx.span;
	if (!t.mask || !span) return;
	regionGate(t, t.mask.gain, shownStrip(t.node, "master").regions, span.rate, span.length, t.timeline.segments, t.alignTotal / context.sampleRate); // (what reaches the bus: that late)
	scheduleMasterActive(t);
}

// Where the master's FX add their noise (fxActive; nodes/mixer.py mix): its own regions on its bus, else where its heard tracks play
// (their active intervals) -- as late as its FX input (the inputs' alignment, its Pitch).
function scheduleMasterActive(t) {
	const span = t.node._ntmx.span;
	if (!t.fx || !span) return;
	const own = shownStrip(t.node, "master").regions;
	const on = own.length ? gateOn(own, span.rate, span.length, t.timeline.segments) : union([...t.inputs.values()].filter((i) => i.gate.gain.value > 0).flatMap((i) => i.on ?? []));
	fxActive(t, t.fx, on, (t.alignTotal + (t.mtp ? t.masterDelay : 0)) / context.sampleRate, timelineEnd(t));
}

// A chain's added noise (scheduleActive) on intervals `on` of the strip's time, the chain's input `offset` seconds late, its owner's
// timeline ending at `end`; before where this playback started nothing plays.
function fxActive(t, chain, on, offset, end) {
	const base = Math.max(context.currentTime, t.t0 ?? 0);
	const played = on.map(([a, b]) => [Math.max(a, t.from), b]).filter(([a, b]) => b > a);
	scheduleActive(chain, played, t.t0 === null ? t.from : t.from + (base - t.t0) * t.ms, base + offset, t.t0 === null ? 0 : t.ms, (t.t0 ?? 0) > context.currentTime ? base + offset : null, end);
}

// What a track's Loop repeats when the Mixer strip has no region of its own: a FULL Load Audio's regions, first start to last end (a Load
// Video's audible part, the same on its frames), on the
// track's time (its source keeps its whole timeline, silent around them; TRIM / MERGE already cut theirs: their whole output). The source as
// known now -- the same after a run of it. The master loops its whole mix (its own region, if any).
function sourceLoopSpan(t) {
	const source = t.strip.scope === "master" || loopOn(t.node, t.strip.scope) ? null : t.strip.source;
	// (a Load Video's: what its outside_audio Mute leaves audible, on its run's frames -- audibleSpan)
	const span = source?.url ? audibleSpan(originOf(t.node.graph, inputOf(t.node, `track_${t.strip.scope + 1}`)?.link)?.node) : source?.regions?.length && source.mode === "full" ? { start: Math.min(...source.regions.map((r) => r.start)), end: Math.max(...source.regions.map((r) => r.end)) } : null;
	if (!span) return null;
	const own = piecesOf(t, t.strip.scope);
	return { start: fromSource(own, span.start), end: fromSource(own, span.end) };
}

// What a strip plays now: [{ scope, view, gain, regions, audible }] -- its own track for a track strip (audible: Enabled), every track shown
// for the master (audible: heard -- Enabled, Mute, Solo).
function liveInputs(node, strip) {
	const master = strip.scope === "master";
	const tracks = master ? shownTracks(node) : [strip];
	const heard = master ? heardOf(node, tracks) : null;
	const ms = masterSpeed(node, strip);
	return tracks.flatMap((t, i) => {
		if (!t.view) return [];
		const s = shownStrip(node, t.scope);
		const fx = stripFx(node, t.scope);
		const pace = paceOf(s);
		const play = node._ntmx.dragPace?.scope === t.scope ? node._ntmx.dragPace.speed : pace.speed;
		return [{ scope: t.scope, view: t.view, gain: levelGain(s.level_db), regions: s.regions, audible: master ? heard[i] : s.enabled, enabled: s.enabled, pan: s.pan, eq: s.effects.eq, fx: fxAtSpeed(fx.chain, ms), fxOwn: fx.own, instances: loaderFxOf(node, t.scope)?.effects ?? [], rate: mixerRate(), speed: pace.speed, play, pitch: pace.pitch_semitones, envelope: s.effects.envelope ?? null }];
	});
}

// The Master Speed a strip plays at: the master's own (its tracks' sources go that much faster), 1 for a track (its output has none).
const masterSpeed = (node, strip) => (strip.scope === "master" ? paceOf(shownStrip(node, "master")).speed : 1);
// Does a strip play through the paced graph: any Speed / Pitch away from neutral in it (a dragged track Speed too)?
function pacedGraph(node, strip) {
	const drag = node._ntmx.dragPace;
	const scopes = strip.scope === "master" ? ["master", ...shownTracks(node).map((s) => s.scope)] : [strip.scope];
	return scopes.some((scope) => isPaced(shownStrip(node, scope)) || (drag?.scope === scope && drag.speed !== 1));
}
// A track's FX chain run on its audio sped up by the Master Speed (it then makes the master's Speed sound as if it came after them): every
// time in ms / that Speed. (An effect's parameter range still bounds it: a 10 ms minimum stays 10 ms.)
const fxAtSpeed = (chain, ms) => (!chain || ms === 1 ? chain : { ...chain, effects: chain.effects.map((fx) => ({ ...fx, params: Object.fromEntries(Object.entries(fx.params).map(([k, v]) => [k, k.endsWith("_ms") ? v / ms : v])) })) });

// The intervals a region gate opens, on the strip's time: the active samples of `regions` (activeSamples, the backend's samples) of a
// `length`-sample source at `rate`, placed through `segments` (its pieces).
// (A loop segment repeats its one region, active as a whole: all of its time.)
function gateOn(regions, rate, length, segments) {
	const active = activeSamples(regions, rate, length).map(([a, b]) => [a / rate, b / rate]);
	return union(segments.flatMap((seg) => (seg.loop ? [[seg.start, seg.end]] : active.map(([a, b]) => [Math.max(a, seg.sourceStart), Math.min(b, seg.sourceEnd)]).filter(([a, b]) => b > a).map(([a, b]) => [seg.start + a - seg.sourceStart, seg.start + b - seg.sourceStart]))));
}

// The region gate (a track's, the master's on its bus): gain `g` at 1 on gateOn's intervals, 0 elsewhere, from now on -> those intervals.
// `offset` (seconds): how late the audio reaches the gate (a paced graph's time-pitch processing before it); what is still on its way keeps the
// values scheduled for it.
function regionGate(t, g, regions, rate, length, segments, offset = 0) {
	const on = gateOn(regions, rate, length, segments);
	const base = Math.max(context.currentTime, t.t0 ?? 0); // (a loop scheduled ahead: from its start)
	const pos = t.t0 === null ? t.from : t.from + (base - t.t0) * t.ms;
	const at = base + offset;
	g.cancelScheduledValues(replacedFrom(t, at, offset));
	g.setValueAtTime(on.some(([a, b]) => pos >= a && pos < b) ? 1 : 0, at);
	if (t.t0 === null) return on;
	for (const [a, b] of on) {
		if (a > pos) g.setValueAtTime(1, t.t0 + (a - t.from) / t.ms + offset);
		if (b > pos) g.setValueAtTime(0, t.t0 + (b - t.from) / t.ms + offset);
	}
	return on;
}

// An input's regions (regionGate on its source), and its EQ's output stopping where its audio stops: nodes/mixer.py's track_N ends there,
// its filters' tail with it.
function scheduleRegion(t, input) {
	const offset = input.delay / context.sampleRate; // its time-pitch processing, before its mask
	input.on = regionGate(t, input.mask.gain, input.regions, input.buffer.sampleRate, pacedLength(input.buffer.length, input.speed), piecesOf(t, input.scope), offset);
	fxActive(t, input.fx, input.on, offset, piecesOf(t, input.scope).at(-1)?.end ?? 0); // its FX add their noise there (its chain's input: after its mask)
	scheduleMasterActive(t);
	const base = Math.max(context.currentTime, t.t0 ?? 0);
	const pos = t.t0 === null ? t.from : t.from + (base - t.t0) * t.ms;
	const end = piecesOf(t, input.scope).at(-1)?.end ?? 0;
	const post = input.post.gain;
	const at = base + offset;
	post.cancelScheduledValues(replacedFrom(t, at, offset));
	post.setValueAtTime(pos < end ? 1 : 0, at);
	if (t.t0 !== null && end > pos) post.setValueAtTime(0, t.t0 + (end - t.from) / t.ms + offset);
	scheduleTailEnd(t, input, end, offset);
	scheduleEnvelope(t, input);
}

// A track whose effects ring on past its timeline's end, without Extend (nodes/mixer.py: apply_fx_chain keeps the timeline) -- a Loop to
// Master track always (its FX run without Extend) --: its sound fades out over its last LOOP_END_FADE_SEC (apply_fx_chain's 10 ms), as late
// as its FX output, nothing of the tail after it. A track the Master Duration cuts (durationCut): the same fade, at the master's end. Any
// other track: its FX output open (with Extend the tail is the track's).
const LOOP_END_FADE_SEC = 0.01;
function scheduleTailEnd(t, input, end, offset) {
	const g = input.fxOut.gain;
	const now = context.currentTime;
	const from = Math.max(now, (t.t0 ?? 0) + offset); // (a loop scheduled ahead: the pass playing keeps its own)
	g.cancelScheduledValues(replacedFrom(t, from, offset));
	g.setValueAtTime(1, from);
	const rate = context.sampleRate;
	const cut = durationCut(t, input.scope);
	if (t.t0 === null || (cut === null && (!chainRings(input.fx, rate) || (chainTail(input.fx, rate) && !piecesOf(t, input.scope).some((s) => s.loop))))) return;
	const stop = t.t0 + ((cut ?? end) - t.from) / t.ms + offset + (input.fx.latency ?? 0) / context.sampleRate;
	// (from where this schedule starts: a fade that would begin before it -- a pass starting at its end -- would overlap the one already there)
	if (stop <= from) return void g.setValueAtTime(0, from);
	if (stop - LOOP_END_FADE_SEC <= from) return void g.linearRampToValueAtTime(0, stop); // (already inside it: down from where it is)
	g.setValueCurveAtTime(LOOP_END_FADE, stop - LOOP_END_FADE_SEC, LOOP_END_FADE_SEC);
}
// Where the master's playback cuts a track at the Master Duration (nodes/mixer.py mix: fade_end): its end, when its timeline reaches the bus's
// end (a Master region ending before it cuts it there, as it always did); a track's own playback: never.
function durationCut(t, scope) {
	const span = t.node._ntmx.span;
	const last = t.timeline.segments.at(-1);
	return t.strip.scope === "master" && span?.cuts.includes(scope) && last && Math.abs(last.sourceEnd * span.rate - span.length) < 0.5 ? last.end : null;
}
// its law: a raised cosine, 1 -> 0 (apply_fx_chain's)
const LOOP_END_FADE = Float32Array.from({ length: 64 }, (_, k) => 0.5 + 0.5 * Math.cos((Math.PI * k) / 63));

// --- the Volume Envelope (nexustools_envelope.js; nodes/mixer.py the same) ---------------------------------------------------------------------
// A gain on the audio clock, from now to the end of the strip's timeline (and held there), ENVELOPE_STEP_SEC apart (the AudioParam ramps
// between them): at clock time tau the node holds what the strip played at position pos(tau - offset) -- `offset`: how late its audio
// reaches it --, whose envelope time is its source second (`segments`: the strip's time -> that source, x `scale`). Made again only when
// something it depends on changes (a seek, a loop, a Speed, a latency, the envelope); none: 1.
// The node's own gain stays 0: a ConstantSourceNode through a GainNode holding that schedule drives it, a new pair each time, started where
// the one before stops -- Firefox has no cancelAndHoldAtTime and takes no event at all on an AudioParam while a curve of it plays
// (cancelScheduledValues included): rescheduling the node's own gain froze the playback there at the next loop or seek.
const ENVELOPE_STEP_SEC = 1 / 256;
function automate(t, node, env, segments, scale, offset, keys, which) {
	const key = env ? JSON.stringify([env.points, t.t0, t.from, t.ms, offset, segments, scale]) : "";
	if (keys[which]?.key === key) return;
	// (a playback that starts later -- a loop scheduled ahead --: its curve from then, the playing pass's kept up to there)
	const now = Math.max(context.currentTime, t.t0 !== null && t.t0 > context.currentTime ? t.t0 + offset : 0);
	const drive = context.createConstantSource();
	const held = context.createGain();
	drive.connect(held).connect(node.gain);
	drive.onended = () => held.disconnect();
	const param = held.gain;
	node.gain.value = 0;
	drive.start(now);
	keys[which]?.drive.stop(now);
	keys[which] = { key, drive };
	if (!env) return void param.setValueAtTime(1, now);
	const line = envelopeLine(env);
	const pos = (tau) => (t.t0 === null ? t.from : t.from + Math.max(0, tau - offset - t.t0) * t.ms);
	// (a Loop to Master track's: its repetitions' gains, blended where two of them are: loopedGain)
	const gainOf = (x) => {
		const seg = segments.find((s) => s.loop && x >= s.start && x < s.end);
		return seg ? loopedGain(seg, x, (s) => envelopeGainAt(line, s * scale)) : envelopeGainAt(line, toSource(segments, x) * scale);
	};
	if (t.t0 === null) return void param.setValueAtTime(gainOf(t.from), now);
	const span = Math.max(0, ((segments.at(-1)?.end ?? 0) - pos(now)) / t.ms) + offset + 0.05;
	const count = Math.min(1 << 20, Math.max(2, Math.ceil(span / ENVELOPE_STEP_SEC) + 1));
	const step = span / (count - 1);
	const curve = new Float32Array(count);
	for (let k = 0; k < count; k++) curve[k] = gainOf(pos(now + k * step));
	param.setValueCurveAtTime(curve, now, span);
}

// An envelope's owner leaving the graph: its drivers stopped (a ConstantSourceNode plays until stopped), its nodes out of the graph.
function releaseEnvelope(owner) {
	for (const { drive } of Object.values(owner.envKeys)) drive.stop();
	owner.envPre?.disconnect();
	owner.envPost?.disconnect();
}

// The envelope nodes are in a graph only while an envelope is active there (a neutral or bypassed one: the path as it was, node for node).
// A track's input: Pre-FX level -> envPre -> mask (its source as it plays, after its time-pitch processing: before its regions, EQ and
// FX), Post-FX fxOut -> envPost -> its Pan / gate (a mono track's meter after it). The master: Pre-FX bus -> envPre -> its regions gate,
// Post-FX out (its Level) -> envPost -> the speakers and its meter (a gain after its Level is its Level after it).
function wireEnvelope(input) {
	const want = envelopeActive(input.envelope) ? input.envelope.position : null;
	if (want === input.envWired) return;
	const after = input.pan ?? input.gate;
	const tap = input.stereo ? null : input.meter.tap; // (a stereo track's meter reads its panner)
	if (input.envWired === "pre") (input.level.disconnect(), input.envPre.disconnect(), input.level.connect(input.mask));
	if (input.envWired === "post") (input.fxOut.disconnect(), input.envPost.disconnect(), input.fxOut.connect(after), tap && input.fxOut.connect(tap));
	if (want === "pre") (input.level.disconnect(), input.level.connect(input.envPre).connect(input.mask));
	if (want === "post") (input.fxOut.disconnect(), input.fxOut.connect(input.envPost).connect(after), tap && input.envPost.connect(tap));
	input.envWired = want;
}
function wireMasterEnvelope(t, want) {
	if (want === t.envWired) return;
	if (t.envWired === "pre") (t.bus.disconnect(), t.envPre.disconnect(), t.bus.connect(t.mask));
	if (t.envWired === "post") (t.out.disconnect(), t.envPost.disconnect(), t.out.connect(context.destination), t.out.connect(t.tap));
	if (want === "pre") (t.bus.disconnect(), t.bus.connect(t.envPre).connect(t.mask));
	if (want === "post") (t.out.disconnect(), t.out.connect(t.envPost).connect(context.destination), t.envPost.connect(t.tap));
	t.envWired = want;
}

// A track's envelope on its input: on its source seconds (its pieces on the strip's time, x its Speed); its audio reaches envPre after the
// time-pitch processor (its delay), envPost after its FX too (their latency followed).
function scheduleEnvelope(t, input) {
	const env = envelopeActive(input.envelope) ? input.envelope : null;
	wireEnvelope(input);
	const rate = context.sampleRate;
	const pieces = piecesOf(t, input.scope);
	const looping = pieces.some((s) => s.loop); // (its Pre-FX envelope is in its loop's buffer: loopBufferOf)
	automate(t, input.envPre, env?.position === "pre" && !looping ? env : null, pieces, input.speed, input.delay / rate, input.envKeys, "pre");
	automate(t, input.envPost, env?.position === "post" ? env : null, pieces, input.speed, (input.delay + (input.fx.latency ?? 0)) / rate, input.envKeys, "post");
}

// The master's envelope, on its bus seconds (its segments): Pre-FX on the bus (the inputs' alignment followed), Post-FX after its FX chain
// and Level (its Pitch and its FX latency too).
function scheduleMasterEnvelope(t) {
	if (!t.envPre) return;
	const raw = shownStrip(t.node, "master").effects.envelope;
	const env = envelopeActive(raw) ? raw : null;
	wireMasterEnvelope(t, env?.position ?? null);
	const rate = context.sampleRate;
	const align = t.alignTotal / rate;
	automate(t, t.envPre, env?.position === "pre" ? env : null, t.timeline.segments, 1, align, t.envKeys, "pre");
	automate(t, t.envPost, env?.position === "post" ? env : null, t.timeline.segments, 1, align + ((t.mtp ? t.masterDelay : 0) + (t.fx?.latency ?? 0)) / rate, t.envKeys, "post");
}

// An input's sources from position `pos`: one per piece still ahead, started on the audio clock where the piece begins; the last one plays
// on to the buffer's end (the tick stops or loops at the timeline's end, the mask silences what is not active; a timeline that grows keeps it
// going); `snippet`: only that long from now (the triangle's preview). Paced: the pieces are on its paced source (x its Speed: the buffer's
// seconds), played at its Speed x the Master Speed (playbackRate) into its time-pitch processor. `ahead`: the pieces still to start only,
// the playing ones kept (a Master Speed moved while playing).
function startSource(t, input, pos, snippet, ahead = false) {
	warmLoops(t, input);
	const now = Math.max(context.currentTime, t.t0 ?? 0); // (a loop or a start scheduled ahead: from its start)
	if (!ahead) {
		for (const source of input.sources) source.stop(now);
		input.sources = [];
	}
	const pieces = piecesOf(t, input.scope);
	const speed = input.speed;
	for (const seg of pieces) {
		if (seg.end <= pos || (ahead && seg.start <= pos)) continue;
		const lead = Math.max(0, seg.start - pos);
		if (snippet && lead >= snippet) break;
		if (seg.loop) {
			startLoop(t, input, seg, pos, lead, now, snippet ? (snippet - lead) / t.ms : seg === pieces.at(-1) ? null : (seg.end - Math.max(pos, seg.start)) / t.ms);
			continue;
		}
		const offset = (seg.sourceStart + Math.max(0, pos - seg.start)) * speed;
		if (offset >= input.buffer.duration) continue;
		const length = Math.min(seg === pieces.at(-1) ? Infinity : seg.sourceEnd * speed - offset, snippet ? (snippet - lead) * speed : Infinity);
		const source = context.createBufferSource();
		source.buffer = input.buffer;
		if (input.tp) source.playbackRate.value = input.play * t.ms;
		source.connect(input.head);
		source.at = now + lead / t.ms;
		Object.assign(source, { seg, end: offset + length, pos: offset, mark: source.at, rate: input.tp ? input.play * t.ms : 1 });
		if (length === Infinity) source.start(source.at, offset);
		else source.start(source.at, offset, length);
		input.sources.push(source);
	}
}

// A Loop to Master segment: ONE looping source (the buffer's own loop: no source per repetition, no gap) from where the loop is at `pos`,
// `lead` seconds of the strip's time ahead, for `seconds` of clock time (null: until stopped -- its gates end it at the target). Its buffer is
// already at the track's Speed: a paced graph plays it at the Master Speed (and a dragged Speed's ratio).
function startLoop(t, input, seg, pos, lead, now, seconds) {
	const loop = loopBufferOf(input, seg);
	const n = seg.loop.at + Math.max(0, pos - seg.start); // seconds into its repetitions (Phase Offset included)
	const period = loop.period;
	const source = context.createBufferSource();
	Object.assign(source, { buffer: loop.buffer, loop: true, loopStart: period, loopEnd: 2 * period });
	const scale = 1 / input.speed;
	const rate = input.tp ? input.play * t.ms * scale : 1;
	source.playbackRate.value = rate;
	source.connect(input.head);
	const offset = n < period ? n : period + ((n - period) % period);
	Object.assign(source, { seg, at: now + lead / t.ms, end: Infinity, pos: offset, rate, scale });
	source.mark = source.at;
	source.start(source.at, offset);
	if (seconds !== null) source.stop(source.at + seconds);
	input.sources.push(source);
}

// Its loops' buffers made now, before a playback reads the clock to schedule them.
const warmLoops = (t, input) => piecesOf(t, input.scope).forEach((seg) => seg.loop && loopBufferOf(input, seg));

// A looping input's buffer (one per region, Speed, Crossfade and Pre-FX envelope): its region on its paced source -- read `speed` times as
// fast, linear (pacedChannels' rule), its Pre-FX envelope on it (on its source seconds) --, its first `period` samples, then that period as it
// repeats (loopPeriod: the crossfade baked in). Played from its first half (the first repetition, from the Phase Offset), looped over its second.
const loopKey = (input, seg) => JSON.stringify([seg.sourceStart, seg.sourceEnd, seg.loop.fade, input.speed, envelopeActive(input.envelope) && input.envelope.position === "pre" ? input.envelope.points : null, input.buffer.length]);
function loopBufferOf(input, seg) {
	const key = loopKey(input, seg);
	if (input.loopBuffer?.key === key) return input.loopBuffer;
	const rate = input.buffer.sampleRate;
	const first = Math.round(seg.sourceStart * rate);
	const period = Math.max(1, Math.round((seg.sourceEnd - seg.sourceStart) * rate));
	const fade = Math.round(seg.loop.fade * rate);
	const pre = envelopeActive(input.envelope) && input.envelope.position === "pre" ? envelopeLine(input.envelope) : null;
	const buffer = new AudioBuffer({ length: 2 * period, numberOfChannels: input.buffer.numberOfChannels, sampleRate: rate });
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		const src = input.buffer.getChannelData(c);
		const x = new Float32Array(period + fade);
		for (let k = 0; k < x.length; k++) {
			const p = (first + k) * input.speed;
			const i = Math.floor(p);
			const a = src[i] ?? 0;
			x[k] = (a + (p - i) * ((src[i + 1] ?? a) - a)) * (pre ? envelopeGainAt(pre, p / rate) : 1);
		}
		buffer.copyToChannel(x.subarray(0, period), c, 0);
		buffer.copyToChannel(loopPeriod(x, { period, fade }), c, period);
	}
	input.loopBuffer = { key, buffer, period: period / rate };
	return input.loopBuffer;
}

// A paced graph's input at its Speed / Pitch now: its sources at playbackRate = its Speed (its slider's while dragged) x the Master Speed, its
// time-pitch processor at ratio = 2^(Pitch / 12) / that rate (the tempo kept, the pitch put back then moved by its Pitch), its delay
// (timePitchDelay: alignInputs and its gates follow it). A source faster than 1 x folds what it holds above Nyquist / rate back down, and
// the processor's resampler leaves images: a 4th-order lowpass after it keeps what can be right -- up to Nyquist x min(1, ratio); otherwise
// its filters are peaking at 0 dB, the very same samples.
const BUTTERWORTH_Q = [0.5412, 1.3066];
function paceInput(t, input) {
	if (!input.tp) return;
	const rate = context.sampleRate;
	const now = context.currentTime;
	const play = input.play * t.ms;
	const ratio = 2 ** (input.pitch / 12) / play;
	input.tp.parameters.get("ratio").setValueAtTime(ratio, now);
	for (const source of input.sources) {
		if (now > source.at) Object.assign(source, { pos: bufferAt(source, now), mark: now });
		source.rate = play * (source.scale ?? 1); // (a loop's buffer is already at its Speed)
		source.playbackRate.setValueAtTime(source.rate, now);
	}
	const cut = play > 1 ? 0.95 * Math.min(1, ratio) * (rate / 2) : null;
	input.lp.forEach((f, k) => {
		f.type = cut ? "lowpass" : "peaking";
		f.Q.value = BUTTERWORTH_Q[k];
		f.gain.value = 0;
		f.frequency.value = cut ?? 1000;
	});
	input.delay = timePitchDelay(ratio, rate);
}

// A jump in a paced graph (a loop, a seek, a released Speed): what played fades out in CROSSFADE_SEC while the new sources fade in, through
// their own generation gains -- the time-pitch processor between them would otherwise carry the cut through as a click.
const CROSSFADE_SEC = 0.02;
function crossfade(input, now = context.currentTime) {
	const old = input.head;
	old.gain.cancelScheduledValues(now);
	old.gain.setValueAtTime(old.gain.value, now);
	old.gain.linearRampToValueAtTime(0, now + CROSSFADE_SEC);
	for (const source of input.sources) source.stop(now + CROSSFADE_SEC);
	input.sources = [];
	setTimeout(() => old.disconnect(), (CROSSFADE_SEC + 0.2) * 1000);
	input.head = context.createGain();
	input.head.gain.setValueAtTime(0, now);
	input.head.gain.linearRampToValueAtTime(1, now + CROSSFADE_SEC);
	input.head.connect(input.tp);
}

// A paced graph loops on the audio clock: the tick schedules the jump LOOP_AHEAD_SEC before the end, exactly where the timeline reaches it
// (crossfaded there), instead of when the tick comes -- no gap at the loop point however late the timer is.
const LOOP_AHEAD_SEC = 0.1;
// The plain graph the same way, without a crossfade: the playing sources stop at `when`, the new ones start there, the alignment delays run
// on -- one continuous stream. A chain forgets what it heard (seekTransport's reset, on the clock) when the new pass reaches it; one with a
// latency still plays the last pass's end then: it plays on, nothing of either pass dropped.
function loopAt(t, pos, when) {
	t.before = { from: t.from, t0: t.t0 }; // (the pass playing until `when`: positionOf)
	t.from = pos;
	t.t0 = when;
	t.held = null;
	t.ahead = when;
	for (const input of t.inputs.values()) {
		warmLoops(t, input);
		if (input.tp) crossfade(input, when);
		else {
			for (const source of input.sources) source.stop(when);
			input.sources = [];
		}
		startSource(t, input, pos, 0);
		scheduleRegion(t, input);
		if (!input.tp && !input.fx.latency) resetFx(input.fx, when, pos);
	}
	scheduleMask(t);
	if (t.fx && !t.paced && !t.fx.latency) resetFx(t.fx, when + t.alignTotal / context.sampleRate, pos); // (the inputs reach it that late)
}

// where a playing source is in its buffer at clock time `now`
const bufferAt = (source, now) => source.pos + Math.max(0, now - source.mark) * source.rate;

// A track's Speed being dragged (decision 1b: heard at once, its timeline at the release): its playing piece runs at the new rate, so the
// pieces after it start where it now ends, at that rate -- back to back, as its timeline has them, never a gap or an overlap meanwhile.
function chainAhead(t, input) {
	const now = context.currentTime;
	input.sources = input.sources.filter((source) => source.at <= now || (source.stop(), false));
	const playing = input.sources.at(-1);
	if (!playing || playing.end === Infinity) return; // (a loop's source too: it plays on at the new rate)
	const pieces = piecesOf(t, input.scope);
	const perSec = input.speed / (input.play * t.ms); // clock seconds per second of its timeline, now
	let at = now + (playing.end - bufferAt(playing, now)) / playing.rate;
	let prev = playing.seg;
	for (const seg of pieces.slice(pieces.indexOf(playing.seg) + 1)) {
		at += (seg.start - prev.end) * perSec;
		const offset = seg.sourceStart * input.speed;
		if (offset >= input.buffer.duration) break;
		const length = seg === pieces.at(-1) ? Infinity : (seg.sourceEnd - seg.sourceStart) * input.speed;
		const source = context.createBufferSource();
		source.buffer = input.buffer;
		source.playbackRate.value = input.play * t.ms;
		source.connect(input.head);
		Object.assign(source, { at, seg, end: offset + length, pos: offset, mark: at, rate: input.play * t.ms });
		if (length === Infinity) source.start(at, offset);
		else source.start(at, offset, length);
		input.sources.push(source);
		at += (seg.end - seg.start) * perSec;
		prev = seg;
	}
}

// The Master Speed moved while the master plays (the only change it makes): the clock goes on at the new rate from the position it has, the
// playing sources glide to their new rate in place, what is still to start is scheduled again, the gates follow -- nothing restarts.
function respeed(t, ms) {
	const now = context.currentTime;
	if (t.t0 !== null) (t.from = positionOf(t)), (t.t0 = now);
	t.ms = ms;
	for (const input of t.inputs.values()) {
		input.sources = input.sources.filter((source) => source.at <= now || (source.stop(), false));
		paceInput(t, input);
		if (t.t0 !== null && !t.scrub) startSource(t, input, t.from, 0, true);
		scheduleRegion(t, input);
	}
	scheduleMask(t);
}

// Every source from `pos`, START_AHEAD_SEC from now (a seek); `snippet`: only that long (the triangle's audible preview). A jump in a
// playback (not its first start: its nodes are new) resets every stateful effect and empties the alignment delays: nothing heard before the
// jump comes out after it. Ahead, on the audio clock: every source and every effect's reset land on the same sample -- scheduled for a time
// already past, each would play at the render quantum the audio thread first sees it (an effect's seeded noise, one track against another,
// then 128 samples off now and then).
const START_AHEAD_SEC = 0.03;
function seekTransport(t, pos, snippet = 0) {
	const jump = t.t0 !== null;
	for (const input of t.inputs.values()) warmLoops(t, input); // (before the clock is read: a loop's buffer made late would start it late)
	t.held = null;
	t.from = pos;
	t.t0 = context.currentTime + START_AHEAD_SEC;
	for (const input of t.inputs.values()) {
		// a paced input crossfades instead: what is still on its way plays out through its effects and delay, no cut, no reset
		const faded = jump && !!input.tp;
		if (faded) crossfade(input, t.t0);
		startSource(t, input, pos, snippet);
		scheduleRegion(t, input);
		if (faded) continue;
		resetFx(input.fx, t.t0, pos); // (a first start too: an effect that follows the timeline starts from `pos`)
		if (jump && input.alignSamples) renewAlign(t, input);
	}
	scheduleMask(t);
	// (its input reaches it that late; a paced graph resets it only at its first start: a jump there plays on through it, crossfaded)
	if (t.fx && (!t.paced || !jump)) resetFx(t.fx, t.t0, pos / t.ms - (t.paced ? t.heard : t.alignTotal / context.sampleRate));
}

// --- live latency alignment (alignDelays) ------------------------------------------------------------------------------------------------------
// After its Mute / Solo gate, each input reaches the bus through a DelayNode of total - its chain's latency, made the first time one is needed
// and kept for the playback (no latency anywhere: none, the gate straight into the bus). Every input of the playback counts, heard or not:
// Mute / Solo never move the timing. A delay that changes while playing glides (no click); a new input starts at its delay.
const ALIGN_MAX_SEC = 0.25;
const ALIGN_GLIDE_SEC = 0.03;
// a longer delay only for an input that needs it (Reverse Reverb's swell, Radio Events' lookahead): every other one keeps ALIGN_MAX_SEC
const alignMax = (seconds) => (seconds <= ALIGN_MAX_SEC ? ALIGN_MAX_SEC : Math.ceil(seconds * 2) / 2 + 0.25);

function alignInputs(t, added = null) {
	const rate = context.sampleRate;
	const inputs = [...t.inputs.values()];
	const { total, delays } = alignDelays(inputs.map((input) => ({ reserved: chainLatency(input.instances, rate) + input.delay, running: input.fx.latency + input.delay })));
	const moved = total !== t.alignTotal;
	t.alignTotal = total;
	if (t.paced) t.heard = (total + (t.mtp ? t.masterDelay : 0)) / rate; // how late what plays is heard
	if (moved) scheduleMask(t);
	inputs.forEach((input, k) => {
		if (delays[k] === (input.alignSamples ?? 0)) return;
		input.alignSamples = delays[k];
		const seconds = delays[k] / rate;
		if (!input.align || seconds > input.alignMax) {
			const longer = !!input.align; // a longer delay than this one holds: a new one (what it held is dropped)
			input.align?.disconnect();
			input.alignMax = alignMax(seconds);
			input.align = context.createDelay(input.alignMax);
			input.gate.disconnect();
			input.gate.connect(input.align).connect(t.bus);
			if (longer) return void (input.align.delayTime.value = seconds);
		}
		const time = input.align.delayTime;
		if (input === added || t.t0 === null) return void (time.value = seconds);
		const now = context.currentTime;
		time.cancelScheduledValues(now);
		time.setValueAtTime(time.value, now);
		time.linearRampToValueAtTime(seconds, now + ALIGN_GLIDE_SEC);
	});
}

// a fresh DelayNode at the same delay: the old one's buffered audio is dropped
function renewAlign(t, input) {
	input.align.disconnect();
	input.gate.disconnect();
	input.align = context.createDelay(input.alignMax);
	input.align.delayTime.value = input.alignSamples / context.sampleRate;
	input.gate.connect(input.align).connect(t.bus);
}

// One warning per effect whose live processor could not be loaded (fxModulesReady), the first time a playback would use it: it is left out.
const unavailableWarned = new Set();
function warnUnavailable(node, ctx) {
	for (const id of liveUnavailable(ctx)) {
		if (unavailableWarned.has(id) || !STRIPS.some((scope) => fxOf(node, scope)?.effects.some((fx) => fx.id === id))) continue;
		unavailableWarned.add(id);
		toast("warn", `${FX_EFFECTS[id].label}: its live processor could not be loaded, so the Mixer plays without it. Runs are not affected.`);
	}
}

// A changed timeline under a playback (a mode, a region in TRIM / MERGE, a switch, a source): the position goes where carryPosition says.
// One piece per track before and after, each at an unchanged source time: the sources play on, only the clock's origin moves (FULL <-> TRIM,
// a TRIM range moved); otherwise the sources restart there, at the same instant.
function retime(t, next) {
	const was = positionOf(t);
	const pos = carryPosition(was, t.timeline, next);
	// (a loop whose own timeline changed -- its start, phase, period, target -- starts again: its source was scheduled on the old one)
	const relooped = (k) => [next.inputs[k], t.timeline.inputs[k]].some((own) => own[0]?.loop) && JSON.stringify(next.inputs[k]) !== JSON.stringify(t.timeline.inputs[k]);
	const keeps = (k) => !relooped(k) && next.inputs[k].length === 1 && t.timeline.inputs[k].length === 1 && Math.abs(toSource(next.inputs[k], pos) - toSource(t.timeline.inputs[k], was)) < 1e-9;
	const continuous = Object.keys(next.inputs).filter((k) => k in t.timeline.inputs).every(keeps);
	t.timeline = next;
	if (continuous || t.t0 === null || t.scrub) t.from += pos - was;
	else seekTransport(t, pos);
	t.strip.playhead = shownOf(t, pos);
}

// The playing strip's graph made like its strips now: its timeline, the output gain, each track's Level and regions, its source (a new view:
// its new buffer from the same position, once decoded), tracks added or gone. Called on every change of the Mixer's state or sources.
function syncTransport() {
	const t = transport;
	if (!t) return;
	const { node, strip } = t;
	// a Speed / Pitch away from neutral under a plain graph: the paced one takes over (once: a paced graph stays paced)
	if (!t.paced && t.t0 !== null && !t.scrub && pacedGraph(node, strip)) return void handover(t);
	const wanted = liveInputs(node, strip);
	let respeeded = false; // a track's Speed set (released or typed): its source maps to its timeline anew
	for (const w of wanted) {
		const input = t.inputs.get(w.scope);
		if (input?.view !== w.view) continue;
		respeeded ||= input.speed !== w.speed;
		input.dragged = input.play !== w.play && input.speed === w.speed; // a Speed being dragged (chainAhead below)
		Object.assign(input, { speed: w.speed, play: w.play, pitch: w.pitch }); // before a retime: its pieces are on its Speed
	}
	const ms = masterSpeed(node, strip);
	if (ms !== t.ms) respeed(t, ms);
	if (t.mtp) {
		const ratio = 2 ** (paceOf(shownStrip(node, "master")).pitch_semitones / 12);
		t.mtp.parameters.get("ratio").setValueAtTime(ratio, context.currentTime);
		t.masterDelay = timePitchDelay(ratio, context.sampleRate);
	}
	const next = timelineFor(node, strip);
	if (JSON.stringify(next) !== JSON.stringify(t.timeline)) retime(t, next);
	if (respeeded && t.t0 !== null && !t.scrub) seekTransport(t, positionOf(t)); // its sources where the run has this position (once: decision 1b)
	t.out.gain.value = strip.scope === "master" ? levelGain(shownStrip(node, "master").level_db) : 1;
	scheduleMask(t);
	if (t.eqChain) syncChain(t.eqChain, shownStrip(node, "master").effects.eq, mixerRate());
	if (t.fx) {
		const fx = stripFx(node, "master");
		syncFx(t.fx, fx.chain, fx.own);
		scheduleMasterActive(t);
	}
	for (const [scope, input] of t.inputs) {
		if (wanted.some((w) => w.scope === scope && w.view === input.view)) continue;
		for (const source of input.sources) source.stop();
		if (input.tp) input.head.disconnect();
		input.tp?.disconnect();
		for (const f of input.lp) f.disconnect();
		input.level.disconnect();
		releaseEnvelope(input);
		releaseChain(input.eq);
		releaseFx(input.fx);
		input.fxOut.disconnect();
		input.pan?.disconnect();
		input.align?.disconnect();
		t.inputs.delete(scope);
	}
	let rebuilt = false; // a looping input whose buffer changed: started again below
	for (const w of wanted) {
		const input = t.inputs.get(w.scope);
		if (input) {
			input.level.gain.value = w.gain;
			if (input.pan) input.pan.pan.value = w.pan;
			input.gate.gain.value = w.audible ? 1 : 0;
			input.meter.tap.gain.value = w.enabled ? 1 : 0;
			syncChain(input.eq, w.eq, w.rate);
			syncFx(input.fx, w.fx, w.fxOwn);
			input.instances = w.instances;
			input.regions = w.regions;
			input.envelope = w.envelope;
			const loopSeg = piecesOf(t, w.scope).find((s) => s.loop);
			rebuilt ||= !!(loopSeg && input.loopBuffer && loopKey(input, loopSeg) !== input.loopBuffer.key); // (its Pre-FX envelope is in its buffer)
			paceInput(t, input);
			if (input.dragged && t.t0 !== null && !t.scrub && !respeeded) chainAhead(t, input);
			scheduleRegion(t, input);
			continue;
		}
		bufferOf(w.view).then((buffer) => {
			const now = liveInputs(node, strip).find((x) => x.scope === w.scope && x.view === w.view); // as it is once decoded
			if (transport !== t || t.inputs.has(w.scope) || !now) return;
			// Pan (nodes/mixer.py pan_gains, StereoPannerNode's own law): a stereo track's is in its output; a mono track keeps its one channel
			// and its Pan places it at the master's entry (the panner's law for a mono input; center: equal power) -- its own playback has none
			const stereo = buffer.numberOfChannels === 2;
			const pan = stereo || strip.scope === "master" ? context.createStereoPanner() : null;
			// (paced: time-pitch -> its lowpass ->) level -> regions (mask) -> its EQ -> post -> its FX chain (POC) -> fxOut -> Pan -> Mute / Solo
			// (gate) -> (its alignment delay) -> the bus (nodes/mixer.py: Speed, Pitch, Level, regions, timeline, EQ, FX, Pan)
			const tp = t.paced ? new AudioWorkletNode(context, TIME_PITCH_PROCESSOR, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [buffer.numberOfChannels] }) : null;
			const added = { scope: w.scope, view: w.view, buffer, regions: now.regions, instances: now.instances, speed: now.speed, play: now.play, pitch: now.pitch, tp, lp: tp ? [context.createBiquadFilter(), context.createBiquadFilter()] : [], delay: 0, level: context.createGain(), mask: context.createGain(), post: context.createGain(), fxOut: context.createGain(), pan, gate: context.createGain(), align: null, sources: [], envelope: now.envelope, envPre: context.createGain(), envPost: context.createGain(), envKeys: {}, envWired: null, stereo: buffer.numberOfChannels === 2 }; // (its envelope's nodes: wireEnvelope)
			added.head = tp ? context.createGain() : added.level; // a paced input's sources: through their generation's gain (crossfade)
			if (tp) added.head.connect(tp).connect(added.lp[0]).connect(added.lp[1]).connect(added.level);
			paceInput(t, added);
			added.level.gain.value = now.gain;
			if (pan) pan.pan.value = now.pan;
			added.gate.gain.value = now.audible ? 1 : 0;
			added.level.connect(added.mask);
			added.eq = eqChain(added.mask, added.post);
			syncChain(added.eq, now.eq, now.rate);
			added.fx = fxChain(added.post, added.fxOut);
			added.fx.channels = buffer.numberOfChannels === 1 ? 1 : 2; // a mono track's effects stay mono
			syncFx(added.fx, now.fx, now.fxOwn);
			(pan ? added.fxOut.connect(pan) : added.fxOut).connect(added.gate).connect(t.bus);
			added.meter = meterOf(node._ntmx.strips.find((s) => s.scope === w.scope));
			added.meter.tap.gain.value = now.enabled ? 1 : 0;
			(stereo ? pan : added.fxOut).connect(added.meter.tap); // the track as its output has it (after its FX)
			t.inputs.set(w.scope, added);
			alignInputs(t, added);
			warmLoops(t, added); // (before its position is read)
			if (t.t0 !== null && !t.scrub) startSource(t, added, positionOf(t));
			scheduleRegion(t, added);
		}, (e) => console.warn("[NexusTools] Mixer: cannot play a track:", e));
	}
	alignInputs(t);
	if (rebuilt && t.t0 !== null && !t.scrub) seekTransport(t, positionOf(t));
}

// A plain graph handing over to the paced one (a first Speed / Pitch away from neutral while it plays): it plays on, detached, until the
// paced graph -- started that far ahead -- is heard (its processing delay), then fades out in 20 ms: no gap, no restart heard.
const draining = new Set();
function handover(t) {
	transport = null;
	clearTimeout(t.timer);
	cancelAnimationFrame(t.raf);
	draining.add(t);
	startTransport(t.node, t.strip, { withRegion: t.withRegion, handover: t });
}

// A Stop (or another Play) also ends a plain graph still handing over -- but the one a Play takes over from (`keep`).
export function stopTransport(keep = null) {
	startSeq++;
	for (const old of draining) if (old !== keep) (draining.delete(old), releaseGraph(old));
	const t = transport;
	if (!t) return;
	transport = null;
	clearTimeout(t.timer);
	cancelAnimationFrame(t.raf);
	releaseGraph(t);
	for (const strip of t.node._ntmx.strips) showMeter(t.node, strip, null);
	t.strip.playing = false;
	draw(t.node, t.strip);
}

function releaseGraph(t) {
	for (const input of t.inputs.values()) {
		for (const source of input.sources) source.stop();
		if (input.tp) input.head.disconnect();
		input.tp?.disconnect();
		for (const f of input.lp) f.disconnect();
		releaseEnvelope(input);
		releaseChain(input.eq);
		releaseFx(input.fx);
		input.fxOut.disconnect();
		input.pan?.disconnect();
		input.align?.disconnect();
	}
	t.bus.disconnect();
	releaseEnvelope(t);
	t.mask?.disconnect();
	t.mtp?.disconnect();
	if (t.eqChain) releaseChain(t.eqChain);
	if (t.fx) releaseFx(t.fx);
	t.out.disconnect();
}

// A strip's EQ between `head` and `tail` (nodes/mixer.py apply_eq): `head` -> its Preamp -> its running bands, low to high -> `tail`; off or
// neutral: `head` straight into `tail` (`head` feeds nothing else). Its nodes are made the first time they run and kept for the playback: a
// gain moves in place, a change of what runs rewires the chain, nothing restarts. A band the strip's sample rate cannot take (the run refuses
// it) is left out. Every playing input has one (its track's EQ), the master's bus one (the Master EQ).
function eqChain(head, tail) {
	head.connect(tail);
	return { head, tail, pre: null, filters: [], key: "" };
}

function syncChain(chain, eq, rate) {
	const { preamp, active } = eqBands(eq, rate);
	if (preamp) (chain.pre ??= context.createGain()).gain.value = levelGain(preamp);
	const filters = active.map((band) => {
		let filter = chain.filters[band.index];
		if (!filter) {
			filter = chain.filters[band.index] = context.createBiquadFilter();
			filter.type = "peaking";
			filter.frequency.value = band.frequency;
			filter.Q.value = EQ_Q;
		}
		filter.gain.value = band.gain;
		return filter;
	});
	const key = `${preamp ? "preamp," : ""}${active.map((band) => band.index).join()}`;
	if (key === chain.key) return;
	chain.key = key;
	releaseChain(chain);
	[chain.head, ...(preamp ? [chain.pre] : []), ...filters, chain.tail].reduce((from, to) => from.connect(to));
}

// every link of the chain cut (its tail's own links are its owner's)
function releaseChain(chain) {
	chain.head.disconnect();
	chain.pre?.disconnect();
	for (const filter of chain.filters) filter?.disconnect();
}

// Play (playPlan, on the strip's time): with regions, the first one's start to the last one's end -- once, or over and over with Loop --
// whatever the playhead; without one, from the playhead to the end (Loop: the whole timeline over and over). A track plays its OUTPUT (its
// FULL / TRIM / MERGE). `from` (the waveform's time: a track's source): from there instead; `withRegion: false` (a click on the waveform)
// ignores the strip's regions: to the end (Loop: the whole timeline). `scrub`: for the triangle, silent until it moves. The plan is read
// again on every tick: Loop, the regions or the timeline may change while it plays.
async function startTransport(node, strip, { from = null, withRegion = true, scrub = null, handover = null } = {}) {
	if (!strip.wave) return;
	if (masterRefused(node, strip)) return void toast("warn", `The Master cannot play: ${node._ntmx.spanReason}.`);
	stopTransport(handover);
	if (context && context.sampleRate !== mixerRate()) restartLiveAudio(); // the setting changed before its change event came (ComfyUI 1.43.17 sends it late)
	const seq = startSeq;
	let ctx;
	try {
		ctx = audioContext();
	} catch (e) {
		return void toast("error", `The Mixer cannot play: ${e.message}. Choose another Mixer Sample Rate (NexusTools settings).`);
	}
	ctx.resume().catch(() => {});
	const ready = fxModulesReady(ctx); // the effects' AudioWorklet modules, before any node is made
	if (ready !== true) {
		await ready;
		if (seq !== startSeq) return; // stopped or restarted meanwhile
	}
	// the paced graph when any Speed / Pitch it plays is away from neutral (else the Mixer's own graph, as it always was)
	const paced = pacedGraph(node, strip) ? await timePitchReady(ctx, "Mixer") : false;
	if (seq !== startSeq) return;
	warnUnavailable(node, ctx);
	const stereo = () => {
		const gain = ctx.createGain();
		gain.channelCount = 2; // a mono track on both sides
		gain.channelCountMode = "explicit";
		gain.channelInterpretation = "speakers";
		return gain;
	};
	const out = stereo();
	out.connect(ctx.destination);
	if (strip.scope === "master") out.connect(meterOf(strip).tap);
	// the master: its inputs into a bus, then its TRIM's mask (scheduleMask), the Master EQ (syncChain), its FX chain (POC, syncFx), its Level
	// (out) -- a track (through its own EQ and FX): straight into out
	const bus = strip.scope === "master" ? stereo() : out;
	const fxIn = bus === out ? null : stereo();
	const mask = fxIn && stereo();
	if (mask) bus.connect(mask);
	// its Volume Envelope's nodes (wireMasterEnvelope: in the graph only while one is active)
	const envPre = mask && stereo();
	const envPost = mask && stereo();
	// the Master Pitch: on the mixed bus, after its regions gate, before its EQ (nodes/mixer.py mix: its timeline, then pace, then its EQ)
	const mtp = paced && mask ? new AudioWorkletNode(ctx, TIME_PITCH_PROCESSOR, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] }) : null;
	if (mtp) mask.connect(mtp);
	const t = (transport = { node, strip, withRegion, from: 0, t0: null, ms: masterSpeed(node, strip), paced: !!paced, mtp, masterDelay: 0, alignTotal: 0, heard: 0, timeline: timelineFor(node, strip), inputs: new Map(), bus, mask, envPre, envPost, envKeys: {}, envWired: null, tap: strip.scope === "master" ? meterOf(strip).tap : null, eqChain: fxIn && eqChain(mtp ?? mask, fxIn), fx: fxIn && fxChain(fxIn, out), out, timer: 0, raf: 0, scrub });
	const plan = (time) => playPlan({ regions: withRegion ? planRegions(t) : [], loop: shownStrip(node, strip.scope).loop, playhead: time, duration: timelineEnd(t), loopSpan: sourceLoopSpan(t) });
	t.from = from !== null && withRegion ? timeOf(t, from) : plan(timeOf(t, from ?? strip.playhead)).from;
	strip.playing = !scrub;
	if (!scrub) strip.playhead = shownOf(t, t.from); // the triangle stays where it is dragged (in a gap a TRIM / MERGE removes, what is heard is the next region)
	syncTransport();
	draw(node, strip);
	readMeters(t);
	await Promise.all(liveInputs(node, strip).map((w) => bufferOf(w.view).catch(() => null)));
	if (transport !== t) return;
	if (scrub) return void (t.scrub.pos !== undefined && seekTransport(t, timeOf(t, t.scrub.pos), SCRUB_SNIPPET_SEC));
	if (handover && draining.has(handover)) {
		// from where the plain graph will be once this one is heard; it fades out there
		const at = context.currentTime + t.heard;
		t.from = timeOf(t, shownOf(handover, positionOf(handover) + t.heard * handover.ms));
		const g = handover.out.gain;
		g.cancelScheduledValues(at);
		g.setValueAtTime(g.value, at);
		g.linearRampToValueAtTime(0, at + 0.02);
		for (const input of handover.inputs.values()) for (const source of input.sources) source.stop(at + 0.03);
		setTimeout(() => draining.delete(handover) && releaseGraph(handover), (t.heard + 0.2) * 1000);
	}
	seekTransport(t, t.from);
	const tick = () => {
		if (transport !== t) return;
		if (!t.scrub) {
			let pos = positionOf(t);
			const { to, loopFrom } = t.held ?? plan(pos); // (a pass heard to its end before the next: its end and loop start, kept meanwhile)
			// what is heard now played `wait` ago: the inputs' FX latency (Radio Events reads 0.35 s ahead) or a paced graph's processing, then the
			// master's FX chain -- the playhead shows what is heard, the end waits until what played is heard
			const wait = ((t.paced ? t.heard : t.alignTotal / context.sampleRate) + (t.fx?.latency ?? 0) / context.sampleRate) * t.ms;
			// Extend on (nodes/mixer.py: a track's tail, then the master's): it plays on that long -- on the master, through its bus kept open
			// in FULL without a master region (mix: the longest track), as the run renders it
			const tracksTail = Math.max(0, ...[...t.inputs.values()].map((input) => chainTail(input.fx, context.sampleRate)));
			const tail = (tracksTail + chainTail(t.fx, context.sampleRate)) * t.ms;
			if (tracksTail && t.mask && t.tailOpen !== t.t0 && (loopFrom === null || !t.paced) && pos >= to - 0.25 && shownStrip(node, "master").timeline_mode === "full" && !shownStrip(node, "master").regions.length) {
				t.tailOpen = t.t0;
				t.mask.gain.setValueAtTime(1, t.t0 + (to - t.from) / t.ms + t.alignTotal / context.sampleRate);
			}
			// the next pass scheduled on the audio clock, where this one ends -- its end (a paced graph: crossfaded there), or after its Extend
			// tail (the plain graph: as long as the run renders it) --, never when a timer happens to come; the FX latency delays both passes alike
			const restart = t.paced ? to : to + tail;
			const pending = loopPending(t); // (the next pass already scheduled: this one plays out)
			if (!pending && loopFrom !== null && pos < restart - 1e-3 && pos >= restart - LOOP_AHEAD_SEC * t.ms) loopAt(t, loopFrom, t.t0 + (restart - t.from) / t.ms);
			if (!pending && !loopPending(t) && pos >= to - 1e-3) {
				if (loopFrom !== null) {
					// a pass is heard whole -- its FX latency and Extend tail, as a run renders it -- before the next starts (a paced graph loops
					// seamlessly ahead: loopAt); a jump earlier would reset the effects and drop what they still hold (a Roger Beep, the last words)
					t.held ??= { to, loopFrom };
					if (t.paced || pos >= to + wait + tail - 1e-3) {
						t.held = null;
						seekTransport(t, loopFrom);
						pos = loopFrom;
					}
				} else if (pos >= to + wait + tail - 1e-3) {
					strip.playhead = shownOf(t, to);
					return stopTransport();
				}
			}
			const late = wait + (context.outputLatency || 0) * t.ms; // (what the speakers play now: the device's output latency too)
			// (a pass looped to is heard `late` after it starts: until then, the end of the one before)
			const looped = t.ahead === t.t0 && pos - late < t.from;
			const heard = !late ? pos : looped ? Math.min(t.before.from + (context.currentTime - t.before.t0) * t.ms - late, to) : Math.min(Math.max(t.from, pos - late), to);
			strip.playhead = shownOf(t, heard);
			draw(node, strip);
			if (strip.scope === "master") followTracks(node, heard);
		}
		t.timer = setTimeout(tick, 16);
	};
	tick();
}

// The tracks' playheads follow the master's: each at the source time the master plays of it (its own FULL / TRIM / MERGE under the master's:
// they jump from one piece to the next), held at its last piece.
function followTracks(node, pos) {
	const inputs = node._ntmx.span?.timeline.inputs;
	if (!inputs) return;
	for (const s of shownTracks(node)) {
		if (!s.wave || s.playing || !inputs[s.scope]?.length) continue;
		s.playhead = Math.min(toSource(inputs[s.scope], pos), durationOf(node, s));
		draw(node, s);
	}
}

// The triangle (`pos`: the waveform's time): each position heard briefly; the release plays on from there if the strip was playing, else stops.
function scrubTo(node, strip, pos) {
	if (transport?.strip !== strip) {
		startTransport(node, strip, { from: pos, scrub: { resume: false, pos } });
		return;
	}
	const t = transport;
	t.scrub ??= { resume: strip.playing };
	t.scrub.pos = pos;
	if (t.t0 !== null || t.inputs.size) seekTransport(t, timeOf(t, pos), SCRUB_SNIPPET_SEC);
}

function endScrub(strip, pos) {
	const t = transport;
	if (t?.strip !== strip || !t.scrub) return;
	const { resume } = t.scrub;
	if (!resume) return stopTransport();
	t.scrub = null;
	seekTransport(t, timeOf(t, pos));
}

// --- live meters: what each strip plays, read off the playing graph ----------------------------------------------------------------------------
//
// A meter only observes, it never feeds what is heard: a tap gain (stereo, a mono track up-mixed L = R) -> a channel splitter -> one
// AnalyserNode per channel -> a shared silent sink (an analyser with no output reads nothing in some browsers). A track's tap takes the
// track as its output has it -- after its Level, regions (the mask), EQ and, stereo, its Pan (a mono track's Pan is the bus's) --, before
// Mute / Solo (the gate): it moves while the master leaves it out; its gain is 0 while the track is disabled. The master's tap takes its
// output, after its Level. One meter per strip, made at its first playback with a decoded source and kept: Play / Stop only connects and
// disconnects it; deleting the Mixer releases it (releaseMeter).
const METER_WINDOW = 2048; // samples per reading (~43 ms at 48 kHz)
let meterSink = null;

function meterOf(strip) {
	const ctx = audioContext();
	if (strip.meterNodes?.tap.context === ctx) return strip.meterNodes; // (one of an older context: made again)
	const tap = ctx.createGain();
	tap.channelCount = 2;
	tap.channelCountMode = "explicit";
	tap.channelInterpretation = "speakers";
	const split = ctx.createChannelSplitter(2);
	tap.connect(split);
	if (meterSink?.context !== ctx) {
		meterSink = ctx.createGain();
		meterSink.gain.value = 0;
		meterSink.connect(ctx.destination);
	}
	const analysers = [0, 1].map((c) => {
		const a = ctx.createAnalyser();
		a.fftSize = METER_WINDOW;
		split.connect(a, c);
		a.connect(meterSink);
		return a;
	});
	return (strip.meterNodes = { tap, analysers, data: analysers.map(() => new Float32Array(METER_WINDOW)) });
}

// off the sink and its tap: nothing holds the branch any more (the shared sink stays, one node for the page)
function releaseMeter(strip) {
	if (!strip.meterNodes) return;
	strip.meterNodes.tap.disconnect();
	for (const a of strip.meterNodes.analysers) a.disconnect();
	strip.meterNodes = null;
}

// One loop per playback (there is one at a time), on animation frames: a hidden tab pauses it, nobody sees the meters there anyway.
function readMeters(t) {
	if (transport !== t) return;
	for (const strip of t.node._ntmx.strips) {
		const m = strip.meterNodes;
		if (!m) continue;
		m.analysers.forEach((a, c) => a.getFloatTimeDomainData(m.data[c]));
		showMeter(t.node, strip, meterLevels(m.data), m.data);
	}
	t.raf = requestAnimationFrame(() => readMeters(t));
}

// --- VU outputs (track_N_vu / master_vu): meter sources for meter nodes ------------------------------------------------------------------
// The backend passes a strip's name ({ schema_version, strip }: nodes/mixer.py meter_source) -- never audio. Live, a meter node finds its
// strip from its own link (vuSourceOf: the Mixer and the output it comes from, by name, never a saved node id) and subscribes to that strip's
// meter: the levels readMeters reads for the strip's own meter, handed on as they are painted (no other tap, no other analyser, no other
// math). One output can feed any number of meter nodes. A listener gets { peak, rms, channels: [{ peak, rms } x 2] } (linear, 1.0 = 0
// dBFS: the strip meter's own levels, then each of its two channels -- the same samples, read once) while it plays, null at rest. vuInfo:
// what a meter node shows of its source, also at rest -- `onInfo` is called when it changes (another source, its channel count learned).
export function vuSourceOf(graph, linkId) {
	const link = graph?.links?.get?.(linkId) ?? graph?.links?.[linkId];
	const node = link ? graph.getNodeById?.(link.origin_id) : null;
	const scope = node?.type === NODE_CLASS ? vuScope(node.outputs?.[link.origin_slot]?.name) : null;
	return scope === null ? null : { node, scope };
}

export function vuInfo(node, scope) {
	const strip = node._ntmx.strips.find((s) => s.scope === scope);
	return { label: LABELS[stripName(scope)], channels: scope === "master" ? 2 : (strip?.view?.meta?.channels ?? null) };
}

export function subscribeVu(node, scope, listener, onInfo = null) {
	const add = (map, fn) => {
		if (!map.has(scope)) map.set(scope, new Set());
		map.get(scope).add(fn);
	};
	const listeners = (node._ntmx.vu ??= new Map());
	const infos = (node._ntmx.vuInfo ??= new Map());
	add(listeners, listener);
	if (onInfo) add(infos, onInfo);
	return () => {
		listeners.get(scope).delete(listener);
		infos.get(scope)?.delete(onInfo);
	};
}

function vuInfoChanged(node, scope) {
	for (const onInfo of node._ntmx?.vuInfo?.get(scope) ?? []) onInfo();
}

// The VU outputs keep their own names (an output's name is its identity in the frontend): "VU" is their label on their strip.
function labelVu(node) {
	for (const slot of node.outputs ?? []) if (vuScope(slot.name) !== null) slot.label = "VU";
}

// The FX inputs likewise: a workflow saved without their label (localized_name = the socket's name) would show "track_1_fx" under the Play
// button on a frontend that keeps its saved localized_name (1.43.17), not the node's "FX": their gutter holds that.
function labelFx(node) {
	for (const slot of node.inputs ?? []) if (/^(track_\d+|master)_fx$/.test(slot.name)) slot.label = "FX";
}

// a strip's meter painted, and handed to the meter nodes that show it (`data`: its channels' samples, measured only for them)
function showMeter(node, strip, levels, data = null) {
	paintSectionMeter(strip, levels);
	const listeners = node._ntmx.vu?.get(strip.scope);
	if (!listeners?.size) return;
	const shown = levels && { ...levels, channels: (data ?? []).map((d) => meterLevels([d])) };
	for (const listener of listeners) listener(shown);
}

function togglePlay(node, strip) {
	if (strip.playing) return stopTransport();
	return startTransport(node, strip);
}

function toggleLoop(node, strip) {
	if (isControlled(node, strip.scope)) return;
	writeState(node, withStrip(baseState(node), strip.scope, { loop: !shownStrip(node, strip.scope).loop }));
	tracker()?.checkState?.();
}

// Clear: a strip's regions, all of them (the master's older playback range too) -- nothing else (playhead, playback, Loop, mode, Level, switch stay).
function clearRegions(node, strip) {
	if (isControlled(node, strip.scope)) return;
	if (strip.ctl) strip.ctl.selected = null;
	writeState(node, withStrip(baseState(node), strip.scope, strip.scope === "master" ? { regions: [], play_region: null } : { regions: [] }));
	tracker()?.checkState?.();
}

// EQ / FX: an area under the strip's waveform, open or closed per strip (workflow UI state, never in a preset).
function togglePanel(node, strip, which) {
	const settings = readSettings(node);
	settings.open[strip.name][which] = !settings.open[strip.name][which];
	writeSettings(node, settings);
	applyLayout(node, true);
	tracker()?.checkState?.();
}

// Collapse / Expand (the Voice Changer's): its band rows only -- display only, nothing it plays, runs or saves in its state changes.
// `which`: { strip name: collapsed } -- its button, Collapse All / Expand All.
function setCollapsed(node, which) {
	const settings = readSettings(node);
	Object.assign(settings.collapsed, which);
	writeSettings(node, settings);
	applyLayout(node, true);
	tracker()?.checkState?.();
}
// the Master and every track with audio (a track without is its band anyway)
const collapsibleNow = (node) => ["master", ...tracksOf(node).filter((s) => node._ntmx.shown?.[s.name] && linked(node, s.name)).map((s) => s.name)];
const allCollapsed = (node) => collapsibleNow(node).every((name) => readSettings(node).collapsed[name]);

// A track that lost its AUDIO source is a new, unused track slot -- unless its route is given back at once (a Reroute put in its way, the
// link made again): its own strip back to the factory one (regions, Loop, Level, Pan, Enabled, Mute, Solo, timeline, effects: what the run
// reads), its areas closed, its meter off the graph (its waveform and its playback went with its source: followSources). A connected track
// preset stays connected and decides it as before.
function resetTrack(node, scope) {
	if (!node._ntmx || !node.graph) return; // (a Mixer being deleted loses its links too)
	const strip = node._ntmx.strips.find((s) => s.scope === scope);
	const settings = readSettings(node);
	settings.open[strip.name] = { eq: false, fx: false, env: false, loop: false, loop_seen: false };
	settings.collapsed[strip.name] = false;
	writeSettings(node, settings);
	releaseMeter(strip);
	showMeter(node, strip, null);
	strip.playhead = 0;
	const applied = { ...presetApplied(node) };
	delete applied[strip.name]; // a strip as new: a preset still connected initializes it again
	setPresetApplied(node, applied);
	const state = withStrip(baseState(node), scope, factoryStrip(scope));
	// (the Master Duration on it: back to Auto (Longest))
	writeState(node, stripOf(state, "master")[DURATION_FIELD] === scope + 1 ? withStrip(state, "master", { [DURATION_FIELD]: null }) : state);
	applyLayout(node, true);
}

// Reset All (the Voice Changer's rule, nexustools_voice_changer.js resetAllSections): every track and the master back to its baseline in one
// change, after a confirmation -- the settings a run would take if they had never been edited (nodes/mixer.py effective_state):
//   a strip its connected preset reaches and known here: that preset's settings over the factory ones (presetStrip), recorded as
//     initialized (preset_applied), its FX into its FX Loader;
//   a connected preset known only by a run: factory settings, not initialized -- read-only until that run sets it;
//   no preset: the factory strip (defaultStrip); its FX Loader keeps its effects (which, their order, on / off), their parameters back to the
//     factory values an effect is added with (FX_EFFECTS defaults; an effect this NexusTools lacks keeps its own).
// Never the gate -- a Pass run's kept copy is not turned into a Continue by it --, the display settings (colors, height, open areas), the
// links, the presets upstream or a run's results. Not while a Continue is on its way.
function factoryParams(node, scope) {
	const source = fxSourceOf(node, scope);
	const chain = knownFxChain(source);
	if (!chain) return;
	const params = chain.effects.map((e) => FX_EFFECTS[e.id]?.defaults() ?? e.params);
	if (!sameValue(chain.effects.map((e) => e.params), params)) editFxChain(source, (list) => list.forEach((e, i) => (e.params = params[i])), null, false);
}
const confirmed = (title, message) => (typeof app.extensionManager?.dialog?.confirm === "function" ? app.extensionManager.dialog.confirm({ title, message, type: "default" }) : Promise.resolve(window.confirm(message)));

async function resetAll(node) {
	if (continuingOf(node)) return;
	const ok = await confirmed("Reset All", "Reset every track and the Master to their factory settings, or to their connected preset's? Pause | Pass and the connections stay.");
	if (!ok || !node._ntmx || continuingOf(node)) return;
	tracker()?.beforeChange?.();
	node._ntmx.resetting = true;
	try {
		const applied = { ...presetApplied(node) };
		for (const scope of STRIPS) {
			const preset = incomingPreset(node, scope);
			if (preset) applied[stripName(scope)] = presetStrip(scope, preset);
			else delete applied[stripName(scope)];
		}
		setPresetApplied(node, applied); // (first: the Loaders' edits below are followed at once)
		writeState(node, STRIPS.reduce((state, scope) => {
			const preset = incomingPreset(node, scope);
			if (preset) return withWorkingStrip(node, state, scope, presetStrip(scope, preset));
			if (preset === null) factoryParams(node, scope);
			return withStrip(state, scope, factoryStrip(scope));
		}, baseState(node)));
	} finally {
		node._ntmx.resetting = false;
	}
	const entry = entryOf(node);
	if (entry && !entry.active) entry.sent = editKey(node); // a Pass run's copy: still Pass, Continue at the next edit
	tracker()?.afterChange?.();
	renderFxAreas(node);
	syncTransport();
	// a playback on the paced graph with nothing paced any more: back on the plain one (crossfaded), no time-pitch left
	const t = transport;
	if (t?.node === node && t.paced && t.t0 !== null && !t.scrub && !pacedGraph(node, t.strip)) handover(t);
	paintContinue(node);
	tracker()?.checkState?.();
}

// --- Level ---------------------------------------------------------------------------------------------------------------------------------

// --- the info row under each waveform: Start / End of the selected region | the audio | what its mode makes of it ------------------------
// Start / End follow the Speaker's numeric region editor (speaker_diarization_waveform.js applyNumericEdit / commitEditorField): seconds
// typed as "12.5", ".5" or "1,5"; Enter applies (and keeps the field), Escape restores, leaving the field applies; a value past a
// neighbour or the audio's end is clamped there (amber border, said in its tooltip), Start at or past End (and End before Start) is
// refused (red border): the regions never change for an invalid edit. The edit is the waveform's own resize (resizeRegion), stored as a
// drag is. No region selected (or the strip set by its preset): both fields empty and disabled.
const SECONDS_RE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;
const parseSeconds = (text) => (SECONDS_RE.test(String(text).trim()) ? Number(String(text).trim().replace(",", ".")) : null);
const formatSec = (sec) => `${sec.toFixed(2)} s`;
const EDIT_BORDER = { idle: "#3d4148", refused: "#ff6b6b", clamped: "#ffc857" }; // the Speaker's editor colors
// "00:12.34" (after the field's ▼): the playhead (the waveform's triangle) at minutes (two digits at least), seconds, hundredths
function formatPosition(sec) {
	const cs = Math.round(Math.max(0, sec) * 100);
	return `${String(Math.floor(cs / 6000)).padStart(2, "0")}:${String(Math.floor(cs / 100) % 60).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`;
}

// The audio's channels -- one circle mono, two linked circles stereo, else "N ch" -- and rate, as a node to put in a row.
const CHANNEL_SVG = {
	1: '<svg width="11" height="10" viewBox="0 0 11 10" aria-hidden="true"><circle cx="5.5" cy="5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
	2: '<svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><circle cx="5.3" cy="5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="10.7" cy="5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
};
function audioMark({ channels, rate }) {
	const mark = el("span", "display:inline-flex;align-items:center;gap:3px;vertical-align:-1px;");
	const icon = el("span", "display:inline-flex;", CHANNEL_SVG[channels] ? "" : channels ? `${channels} ch` : "");
	icon.innerHTML ||= CHANNEL_SVG[channels] ?? "";
	mark.title = channels ? channelsLabel(channels) : "";
	mark.append(icon, rate ? formatRate(rate) : "");
	return mark;
}

function infoRow(node, strip) {
	const row = el("div", `display:grid;grid-template-columns:minmax(max-content,1fr) auto minmax(max-content,1fr);align-items:center;column-gap:6px;flex:none;height:${INFO_ROW_H - 3}px;margin-top:3px;padding:0 4px;pointer-events:auto;white-space:nowrap;font-variant-numeric:tabular-nums;color:${COLORS.dim};`);
	const left = el("span", "justify-self:start;display:flex;align-items:center;gap:4px;min-width:0;");
	const field = (which) => {
		const input = document.createElement("input");
		input.type = "text";
		input.inputMode = "decimal";
		input.spellcheck = false;
		input.autocomplete = "off";
		input.dataset.nexustoolsMixerRegion = which;
		input.style.cssText = `box-sizing:border-box;width:52px;height:16px;padding:0 3px;border:1px solid ${EDIT_BORDER.idle};border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};font-variant-numeric:tabular-nums;text-align:right;outline:none;`;
		for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) input.addEventListener(type, (ev) => ev.stopPropagation()); // never a node drag
		input.addEventListener("focus", () => input.select());
		input.addEventListener("keydown", (ev) => {
			ev.stopPropagation(); // its keys are never the graph's (nor the waveform's Delete)
			if (ev.key === "Enter") {
				ev.preventDefault();
				commitRegionField(node, strip, which);
				input.select();
			} else if (ev.key === "Escape") {
				ev.preventDefault();
				dropRegionPreview(node, strip);
				input.value = input.dataset.shown ?? "";
				input.blur();
			}
		});
		for (const type of ["keyup", "keypress"]) input.addEventListener(type, (ev) => ev.stopPropagation());
		input.addEventListener("blur", () => commitRegionField(node, strip, which));
		liveTimeField(input, (text) => previewRegionField(node, strip, which, text));
		return input;
	};
	const start = field("start");
	const end = field("end");
	left.append(el("span", `color:${COLORS.text};`, "Start"), start, el("span", `color:${COLORS.text};margin-left:2px;`, "End"), end);
	const center = el("span", `justify-self:center;color:${COLORS.text};`);
	const result = el("span", `justify-self:end;color:${COLORS.text};`);
	row.append(left, center, result);
	return { row, start, end, center, result };
}

// `info` = { audio: { channels, rate }, duration (the source shown: 0 when none), result (its mode's output length; null: not known yet),
// mode, why (the reason it is not known), editable, scale (the master's Speed: its region times are shown / it) }.
function paintInfo(node, strip, info) {
	const ui = strip.info;
	const { channels, rate } = info.audio;
	ui.center.textContent = `${channels ? channelsLabel(channels) : "—"} · ${rate ? formatRate(rate) : "—"} · Src: ${info.duration ? formatSec(info.duration) : "—"}`;
	ui.center.title = "Src: the source's length, before its regions";
	ui.result.textContent = `${info.mode.toUpperCase()}: ${info.result === null ? "—" : formatSec(info.result)}`;
	ui.result.title = info.why ?? `What ${info.mode.toUpperCase()} makes of the source`;
	const region = info.editable ? regionsOf(node, strip)[strip.ctl?.selected ?? -1] : null;
	for (const which of ["start", "end"]) {
		const input = ui[which];
		input.disabled = !region;
		input.style.opacity = region ? "" : "0.5";
		const text = region ? (region[which] / info.scale).toFixed(2) : "";
		if (document.activeElement !== input && input.value !== text) input.value = text;
		input.dataset.shown = text;
		if (!input.dataset.flash) input.title = region ? `Region ${which} in seconds (Enter: apply, Escape: cancel)` : info.editable ? "Select a region on the waveform" : CONTROLLED;
	}
}

// One numeric edit of the selected region -> { regions } (to store; the same ones: nothing to do), or { note } refused. `clamped` names a
// value moved onto a neighbour or the audio's end.
export function editedRegions(regions, index, which, text, duration) {
	const r = regions[index];
	if (!r) return { note: "No region selected" };
	const typed = parseSeconds(text);
	if (typed === null || !Number.isFinite(typed)) return { note: "Enter a number of seconds" };
	const t = Math.round(typed * 1e6) / 1e6;
	if (which === "start" ? t > r.end - MIN_REGION_SEC : t < r.start + MIN_REGION_SEC) return { note: which === "start" ? "Start must be before End" : "End must be after Start" };
	const next = resizeRegion(regions, index, which, t, duration);
	const clamped = next[index][which] !== t ? (which === "start" ? (next[index].start === 0 ? "Start clamped to 0" : "Start clamped: the region before is in the way") : next[index].end === duration ? "End clamped to the audio's end" : "End clamped: the region after is in the way") : null;
	return { regions: next, clamped };
}

// A typed time on the strip's own scale: the master's x its Speed (its regions stay on the bus), a track's as it is.
function typedTime(node, strip, text) {
	const scale = scaleOf(node, strip);
	const t = parseSeconds(text);
	return scale === 1 || t === null ? text : String(t * scale);
}

// The typed region shown before its commit, as a drag shows it (liveTimeField) -> the edited edge's seconds, or null (refused: unchanged)
function previewRegionField(node, strip, which, text) {
	const shown = strip.ctl.preview;
	strip.ctl.preview = null; // the edit is made on the stored regions
	const edit = editedRegions(regionsOf(node, strip), strip.ctl.selected ?? -1, which, typedTime(node, strip, text), durationOf(node, strip));
	strip.ctl.preview = edit.regions ?? shown;
	draw(node, strip);
	return edit.regions ? edit.regions[strip.ctl.selected][which] / scaleOf(node, strip) : null;
}
function dropRegionPreview(node, strip) {
	if (!strip.ctl?.preview) return;
	strip.ctl.preview = null;
	draw(node, strip);
}

function commitRegionField(node, strip, which) {
	const input = strip.info[which];
	const text = input.value; // a blurred field is repainted by the drop
	dropRegionPreview(node, strip);
	if (input.disabled || text === input.dataset.shown) return;
	const regions = regionsOf(node, strip);
	const edit = editedRegions(regions, strip.ctl?.selected ?? -1, which, typedTime(node, strip, text), durationOf(node, strip));
	const flash = (color, note) => {
		input.style.borderColor = color;
		input.title = note;
		input.dataset.flash = "1";
		clearTimeout(input._flash);
		input._flash = setTimeout(() => ((input.style.borderColor = EDIT_BORDER.idle), (input.dataset.flash = ""), draw(node, strip)), 1500);
	};
	if (!edit.regions) {
		input.value = input.dataset.shown ?? ""; // the region as it is
		return flash(EDIT_BORDER.refused, edit.note);
	}
	if (edit.clamped) flash(EDIT_BORDER.clamped, edit.clamped);
	const rounded = sourceRegions(node, strip.scope, edit.regions.map((r) => ({ start: Math.round(r.start * 1e6) / 1e6, end: Math.round(r.end * 1e6) / 1e6 })));
	writeState(node, withStrip(baseState(node), strip.scope, strip.scope === "master" ? { regions: rounded, play_region: null } : { regions: rounded }));
	input.value = input.dataset.shown; // the stored region (the redraw leaves a focused field alone)
	tracker()?.checkState?.();
}

function setLevel(node, strip, value, commit) {
	if (isControlled(node, strip.scope)) return;
	const level = validateLevel(value, null);
	if (level === null) return draw(node, strip); // not a number: the field shows the level again
	// a drag is only heard: redrawing the strips (a page layout each) and mixing the master again (a whole long track) on every move made it jerk
	if (commit || level !== shownStrip(node, strip.scope).level_db) writeState(node, withStrip(baseState(node), strip.scope, { level_db: level }), !commit);
	if (commit) tracker()?.checkState?.();
}

// A track's Pan, like its Level: heard at once while dragged (the panner's value, nothing restarts), one change when released.
function setPan(node, strip, value, commit) {
	if (isControlled(node, strip.scope)) return;
	const pan = Math.round(Number(value) * 100) / 100 + 0;
	if (pan !== shownStrip(node, strip.scope).pan) writeState(node, withStrip(baseState(node), strip.scope, { pan }));
	if (commit) tracker()?.checkState?.();
}

// A strip's Speed / Pitch (PACE): the Voice Changer's row -- a slider and its field each, double click: neutral --, heard at once while
// playing (the transport's paced graph), one change when released or typed. A track's Speed being dragged is heard only (the playing
// sources glide to it); its waveform, regions and timeline follow at the release, which takes the playback there once (decision 1b). A typed
// value outside its range is refused (its field says so), never clamped.
function setPace(node, strip, c, value, commit) {
	if (isControlled(node, strip.scope)) return draw(node, strip);
	const ui = strip.pace[c === PACE.speed ? "speed" : "pitch"];
	const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof n !== "number" || !Number.isFinite(n) || n < c.range[0] || n > c.range[1]) {
		ui.field.style.borderColor = EDIT_BORDER.refused;
		ui.field.title = `${c.label} must be a number from ${c.range[0]} to ${c.range[1]} ${c.unit}: not applied`;
		clearTimeout(ui.field._flash);
		ui.field._flash = setTimeout(() => ((ui.field.style.borderColor = EDIT_BORDER.idle), draw(node, strip)), 1500);
		ui.field.value = paceOf(shownStrip(node, strip.scope))[c.key].toFixed(c.digits);
		return;
	}
	const v = +(Math.round(n / c.step) * c.step).toFixed(c.digits) + 0;
	if (!commit && c === PACE.speed && strip.scope !== "master") {
		node._ntmx.dragPace = { scope: strip.scope, speed: v };
		ui.field.value = v.toFixed(c.digits);
		return syncTransport();
	}
	if (node._ntmx.dragPace?.scope === strip.scope) node._ntmx.dragPace = null;
	if (v !== paceOf(shownStrip(node, strip.scope))[c.key]) writeState(node, withStrip(baseState(node), strip.scope, { [c.key]: v }));
	else {
		draw(node, strip);
		syncTransport(); // a dragged Speed back where it was: its sources back at it
	}
	if (commit) tracker()?.checkState?.();
}

function paceRow(node, strip) {
	const row = el("div", `display:flex;align-items:center;gap:4px;flex:none;height:18px;margin:3px 0 7px;padding:0 4px;pointer-events:auto;white-space:nowrap;overflow:hidden;color:${COLORS.dim};`);
	row.dataset.nexustoolsMixerPace = strip.name;
	const ui = { row };
	for (const [name, c] of Object.entries(PACE)) {
		const range = document.createElement("input");
		range.type = "range";
		range.min = String(c.range[0]);
		range.max = String(c.range[1]);
		range.step = String(c.step);
		range.style.cssText = "flex:1 1 0;min-width:40px;max-width:110px;height:12px;margin:0;cursor:ew-resize;";
		const field = document.createElement("input");
		field.type = "number";
		field.min = range.min;
		field.max = range.max;
		field.step = range.step;
		field.style.cssText = `flex:none;box-sizing:border-box;width:46px;height:16px;padding:0 2px;border:1px solid ${EDIT_BORDER.idle};border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};text-align:right;`;
		for (const e of [range, field]) {
			e.addEventListener("pointerdown", (ev) => ev.stopPropagation()); // never a node drag
			e.addEventListener("keydown", (ev) => ev.stopPropagation()); // its keys are never the graph's
		}
		range.addEventListener("input", () => ((range.dataset.editing = "1"), setPace(node, strip, c, range.value, false)));
		range.addEventListener("change", () => ((range.dataset.editing = ""), setPace(node, strip, c, range.value, true)));
		range.addEventListener("dblclick", (ev) => (ev.stopPropagation(), setPace(node, strip, c, c.neutral, true)));
		field.addEventListener("change", () => setPace(node, strip, c, field.value, true));
		field.addEventListener("keydown", (ev) => ev.key === "Enter" && field.blur());
		row.append(el("span", `flex:none;font-weight:600;color:${COLORS.text};${name === "pitch" ? "margin-left:8px;" : ""}`, c.label), range, field, el("span", "flex:none;", c.unit));
		ui[name] = { range, field };
	}
	if (strip.scope === "master") {
		// its Master Duration, after its Pitch (the sliders give it their room: the row never grows)
		const select = document.createElement("select");
		select.dataset.nexustoolsMixerDuration = "1";
		select.style.cssText = `flex:none;box-sizing:border-box;width:98px;height:16px;margin:0;padding:0 2px;border:1px solid ${EDIT_BORDER.idle};border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};cursor:pointer;`;
		for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu", "wheel", "keydown", "keyup", "keypress"]) select.addEventListener(type, (ev) => ev.stopPropagation());
		select.addEventListener("change", () => setDurationRef(node, select.value ? Number(select.value) : null));
		row.append(el("span", `flex:none;font-weight:600;color:${COLORS.text};margin-left:8px;`, "Duration"), select);
		ui.duration = select;
	}
	return ui;
}

// --- Master Duration (nodes/mixer.py DURATION_FIELD) ------------------------------------------------------------------------------------------
// Auto (Longest) or the track whose effective duration is the Master's: one change. A track that loops to the Master cannot be it (its loop
// fills that very duration): refused, said.
function setDurationRef(node, n) {
	const master = node._ntmx.strips.find((s) => s.scope === "master");
	if (isControlled(node, "master")) return void draw(node, master);
	const base = baseState(node);
	if (n && loopOf(stripOf(base, n - 1)).enabled) {
		toast("warn", `Track ${n} uses Loop to Master: it cannot be the Master Duration. Switch its Loop to Master off first.`);
		return void draw(node, master);
	}
	if ((stripOf(base, "master")[DURATION_FIELD] ?? null) === n) return;
	writeState(node, withStrip(base, "master", { [DURATION_FIELD]: n }));
	tracker()?.checkState?.();
}

// The menu as the state has it: Auto (Longest), then only the tracks that can set it (audio connected, no Loop to Master; muted or not
// soloed ones too), under their own numbers. A choice no longer listed shows Auto, which is what applies (durationRef).
function paintDuration(node, select, editable) {
	const n = shownStrip(node, "master")[DURATION_FIELD] ?? null;
	const tracks = TRACK_SCOPES.filter((i) => linked(node, `track_${i + 1}`) && !loopOf(shownStrip(node, i)).enabled);
	if (select.dataset.tracks !== tracks.join()) {
		select.dataset.tracks = tracks.join();
		select.replaceChildren(new Option("Auto (Longest)", ""), ...tracks.map((i) => Object.assign(new Option(`Track ${i + 1}`, String(i + 1)), { title: `The Master as long as Track ${i + 1}` })));
	}
	const value = n && tracks.includes(n - 1) ? String(n) : "";
	if (select.value !== value) select.value = value;
	select.disabled = !editable;
	const title = !editable
		? CONTROLLED
		: n === null
			? "Master Duration: Auto (Longest). The longest enabled track sets the Master's length (Mute / Solo never change it)."
			: `Master Duration: Track ${n}. The Master is exactly as long as Track ${n} (its timeline, Speed and FX Extend tail); longer tracks are cut there, a Loop to Master fills it. Mute / Solo never change it.${durationRef(node) === null ? ` Track ${n} has no audio connected: Auto (Longest) applies.` : ""}`;
	if (select.title !== title) select.title = title;
}

function paintPace(node, strip, editable, color) {
	const ui = strip.pace;
	const master = strip.scope === "master";
	const values = paceOf(shownStrip(node, strip.scope));
	const ms = paceOf(shownStrip(node, "master")).speed;
	for (const [name, c] of Object.entries(PACE)) {
		const { range, field } = ui[name];
		const v = values[c.key];
		range.style.accentColor = color;
		range.disabled = field.disabled = !editable;
		if (range.dataset.editing !== "1") range.value = String(v);
		if (document.activeElement !== field) field.value = v.toFixed(c.digits);
		const use = master
			? name === "speed"
				? "the whole mix faster or slower, the pitch kept; its waveform and regions stay the bus's, its times are shown / Speed"
				: "the whole mix higher or lower, the duration kept (the formants move with it)"
			: name === "speed"
				? `its duration / Speed, the pitch kept: its waveform and regions follow. On the Master it plays ${(v * ms).toFixed(2)} × (with the Master Speed: 0.25 .. 4 × in all)`
				: "the pitch moved, the duration kept (the formants move with it)";
		const where = master ? "On the mixed bus, after its FULL / TRIM / MERGE, before its EQ" : "On the whole source, before its regions";
		range.title = field.title = `${c.label}: ${v.toFixed(c.digits)} ${c.unit} (${c.range[0]} .. ${c.range[1]}; neutral ${c.neutral}): ${use}. ${where}; heard at once while playing and applied by the run. ${editable ? `Double click the slider: ${c.neutral}` : CONTROLLED}`;
	}
	if (ui.duration) paintDuration(node, ui.duration, editable);
}

// --- Loop to Master (a track's only: nodes/mixer.py loop_plan ...) ---------------------------------------------------------------------------
// Its button, right of the Playback Loop (which only repeats what plays), shows or hides its panel under the track's controls -- the Volume
// Envelope editor's conventions: a separator, a header (its title, Power, Reset, Close), then Start Offset, Phase Offset and Crossfade, a
// slider and a field each. Showing the panel and switching the loop on are separate (Power); the button says the loop is on with the
// envelope button's dot, panel open or not. The values live in the strip (kept while it is off); which panels are open, in the node's
// display settings (with whether it was ever opened: the first opening switches on a track that never looped, when it can).
const LOOP_TO_MASTER_SVG = '<svg width="14" height="12" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3v18M26 3v18"/><path d="M17 3l3 3-3 3"/><path d="M8 12v-2a4 4 0 0 1 4-4h8"/><path d="M11 21l-3-3 3-3"/><path d="M20 12v2a4 4 0 0 1-4 4H8"/></svg>';
const CLOSE_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const NO_LOOP_SOURCE = "Loop to Master requires an audio source on this track.";
const LOOP_PARAMS = Object.freeze({
	start_offset: { label: "Start Offset", unit: "s", step: 0.001, digits: 3, max: LOOP_MAX_OFFSET },
	phase_offset: { label: "Phase Offset", unit: "s", step: 0.001, digits: 3, max: LOOP_MAX_OFFSET },
	crossfade_ms: { label: "Crossfade", unit: "ms", step: 0.1, digits: 1, max: CROSSFADE_RANGE_MS[1] },
});

// Why a track of `state` cannot loop to the Master now (null: it can): its source, its one TRIM region, a reference track -- another
// connected, enabled track that does not loop (the Master reference duration is the longest of them).
function loopProblem(node, state, scope) {
	const s = stripOf(state, scope);
	if (!linked(node, `track_${scope + 1}`)) return NO_LOOP_SOURCE;
	if (s.timeline_mode !== "trim" || s.regions.length !== 1) return LOOP_REGION_ERROR;
	const chosen = stripOf(state, "master")[DURATION_FIELD];
	if (chosen === scope + 1) return `This track is the Master Duration: it cannot use Loop to Master. Set Master Duration to another track or Auto (Longest) first.`;
	const reference = (chosen && linked(node, `track_${chosen}`)) || TRACK_SCOPES.some((i) => i !== scope && linked(node, `track_${i + 1}`) && stripOf(state, i).enabled && !loopOf(stripOf(state, i)).enabled);
	return reference ? null : LOOP_REFERENCE_ERROR;
}

// `state` with every Loop to Master that the change made impossible switched off (its values kept, the user's regions untouched), said once.
function checkedLoops(node, state) {
	const problems = new Set();
	for (const scope of TRACK_SCOPES) {
		const loop = loopOf(stripOf(state, scope));
		if (!loop.enabled) continue;
		const problem = loopProblem(node, state, scope);
		if (!problem) continue;
		problems.add(`${LABELS[stripName(scope)]}: ${problem} It was switched off.`);
		state = withStrip(state, scope, { [LOOP_FIELD]: { ...loop, enabled: false } });
	}
	if (problems.size) toast("warn", [...problems].join(" "));
	return state;
}

// Power: on (when it can: else the reason, nothing changes) or off (always allowed), its values kept.
function toggleLoopToMaster(node, strip) {
	if (isControlled(node, strip.scope)) return;
	const base = baseState(node);
	const loop = loopOf(stripOf(base, strip.scope));
	const problem = loop.enabled ? null : loopProblem(node, base, strip.scope);
	if (problem) return void toast("warn", problem);
	writeState(node, withStrip(base, strip.scope, { [LOOP_FIELD]: { ...loop, enabled: !loop.enabled } }));
	tracker()?.checkState?.();
}

// The button / Close: the panel shown or hidden -- one change. Its very first opening on a track that never looped switches it on (the
// reason said when it cannot); later openings and closings never change it.
function toggleLoopPanel(node, strip) {
	const settings = readSettings(node);
	const o = settings.open[strip.name];
	const first = !o.loop && !o.loop_seen;
	o.loop = !o.loop;
	o.loop_seen = true;
	writeSettings(node, settings);
	const base = baseState(node);
	if (first && !isControlled(node, strip.scope) && !(LOOP_FIELD in stripOf(base, strip.scope))) {
		const problem = loopProblem(node, base, strip.scope);
		if (problem) toast("warn", problem);
		else writeState(node, withStrip(base, strip.scope, { [LOOP_FIELD]: { ...DEFAULT_LOOP, enabled: true } }));
	}
	applyLayout(node, true);
	tracker()?.checkState?.();
}

// Reset: Start Offset 0 s, Phase Offset 0 s, Crossfade 10 ms -- on / off, the region, the mode and the rest of the track as they are.
function resetLoop(node, strip) {
	if (isControlled(node, strip.scope)) return;
	const base = baseState(node);
	writeState(node, withStrip(base, strip.scope, { [LOOP_FIELD]: { ...DEFAULT_LOOP, enabled: loopOf(stripOf(base, strip.scope)).enabled } }));
	tracker()?.checkState?.();
}

// What the loop does, or would do switched on, now (masterSpan with it on): { plan, rate } -- the sliders' ranges and the values in effect --,
// or null while that cannot be told (no region in TRIM, a track still decoding).
function loopPreview(node, scope) {
	const span = spanOf(node, "full", scope);
	const i = shownTracks(node).findIndex((s) => s.scope === scope);
	return span?.ok && i >= 0 && span.loops[i] ? { plan: span.loops[i], rate: span.rate } : null;
}

// A value typed (text) or let go on its slider (a number): not a number or below 0 is refused (red, its value back); Start Offset past the
// Master reference duration and Crossfade past 100 ms are clamped there (amber). Phase Offset is kept as typed past the loop's length: it
// wraps there (its note says where it plays from). One change.
function setLoopParam(node, strip, key, value) {
	const { field } = strip.loopUi[key];
	const c = LOOP_PARAMS[key];
	const loop = loopOf(stripOf(baseState(node), strip.scope));
	const n = typeof value === "number" ? value : parseSeconds(value);
	const flash = (color, title) => {
		field.style.borderColor = color;
		field.title = title;
		field.dataset.flash = "1";
		clearTimeout(field._flash);
		field._flash = setTimeout(() => ((field.style.borderColor = EDIT_BORDER.idle), (field.dataset.flash = ""), draw(node, strip)), 1500);
	};
	if (isControlled(node, strip.scope)) return void draw(node, strip);
	if (n === null || !(n >= 0)) {
		field.value = loop[key].toFixed(c.digits);
		return void flash(EDIT_BORDER.refused, `${c.label} must be a number from 0 ${c.unit}: not applied`);
	}
	const preview = loopPreview(node, strip.scope);
	const max = key === "start_offset" && preview ? preview.plan.end / preview.rate : c.max;
	const v = Math.min(n, max, c.max);
	if (v !== n) flash(EDIT_BORDER.clamped, `${c.label} clamped to ${v.toFixed(c.digits)} ${c.unit}`);
	const stepped = +(Math.floor(v / c.step + 0.5) * c.step).toFixed(c.digits); // (0.7, never 0.7000000000000001)
	if (stepped === loop[key]) return void draw(node, strip);
	writeState(node, withStrip(baseState(node), strip.scope, { [LOOP_FIELD]: { ...loop, [key]: stepped } }));
	tracker()?.checkState?.();
}

function loopPanel(node, strip) {
	const root = el("div", `box-sizing:border-box;height:${GEOMETRY.loop}px;border-top:1px solid rgba(255,255,255,0.16);padding:4px 0;display:none;flex-direction:column;gap:3px;flex:none;background:#161616;border-radius:0 0 3px 3px;pointer-events:auto;color:${COLORS.dim};`);
	root.dataset.nexustoolsMixerLoop = strip.name;
	const title = el("span", "flex:none;font-weight:600;", "Loop to Master");
	const [power, reset, close] = [ENVELOPE_POWER_SVG, ERASER_ICON_SVG, CLOSE_SVG].map((svg) => envelopeToolButton(svg));
	reset.title = "Reset: Start Offset 0 s, Phase Offset 0 s, Crossfade 10 ms (on / off, the region and the rest of the track stay)";
	close.title = "Close: hide this panel (Loop to Master stays on or off as it is)";
	const head = el("div", "display:flex;align-items:center;gap:4px;height:20px;flex:none;padding:0 4px;");
	head.append(title, el("span", "flex:1 1 0;"), power, reset, close);
	root.append(head);
	const ui = { el: root, title, power, reset, close };
	for (const [key, c] of Object.entries(LOOP_PARAMS)) {
		const range = document.createElement("input");
		range.type = "range";
		range.min = "0";
		range.step = String(c.step);
		range.style.cssText = "flex:1 1 0;min-width:40px;height:12px;margin:0;cursor:ew-resize;";
		const field = document.createElement("input");
		Object.assign(field, { type: "text", inputMode: "decimal", spellcheck: false, autocomplete: "off" });
		field.style.cssText = `flex:none;box-sizing:border-box;width:56px;height:16px;padding:0 3px;border:1px solid ${EDIT_BORDER.idle};border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};text-align:right;font-variant-numeric:tabular-nums;`;
		const note = el("span", "flex:none;width:56px;overflow:hidden;white-space:nowrap;font-size:9px;font-variant-numeric:tabular-nums;");
		// a drag is shown (its field follows) and applied once, at its release: one Undo step
		range.addEventListener("input", () => ((range.dataset.editing = "1"), (field.value = Number(range.value).toFixed(c.digits))));
		range.addEventListener("change", () => ((range.dataset.editing = ""), setLoopParam(node, strip, key, Number(range.value))));
		field.addEventListener("focus", () => field.select());
		field.addEventListener("keydown", (ev) => {
			if (ev.key === "Enter") field.blur();
			else if (ev.key === "Escape") ((field.value = loopOf(shownStrip(node, strip.scope))[key].toFixed(c.digits)), field.blur());
			else if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
				// the next value (Shift: ten steps), applied at once
				ev.preventDefault();
				const v = loopOf(shownStrip(node, strip.scope))[key] + (ev.key === "ArrowUp" ? 1 : -1) * c.step * (ev.shiftKey ? 10 : 1);
				setLoopParam(node, strip, key, Math.max(0, +v.toFixed(c.digits)));
				field.value = loopOf(shownStrip(node, strip.scope))[key].toFixed(c.digits);
				field.select();
			}
		});
		field.addEventListener("change", () => setLoopParam(node, strip, key, field.value));
		const row = el("div", "display:flex;align-items:center;gap:6px;height:18px;flex:none;padding:0 4px;");
		row.append(el("span", `flex:none;width:72px;font-weight:600;color:${COLORS.text};`, c.label), range, field, el("span", "flex:none;width:16px;", c.unit), note);
		root.append(row);
		ui[key] = { range, field, note };
	}
	// never a node drag, a canvas zoom or a ComfyUI key from here (Ctrl / Cmd combinations such as Undo still reach it)
	for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu", "wheel"]) root.addEventListener(type, (ev) => ev.stopPropagation());
	for (const type of ["keydown", "keyup", "keypress"]) root.addEventListener(type, (ev) => ev.ctrlKey || ev.metaKey || ev.stopPropagation());
	power.addEventListener("click", () => toggleLoopToMaster(node, strip));
	reset.addEventListener("click", () => resetLoop(node, strip));
	close.addEventListener("click", () => toggleLoopPanel(node, strip));
	return ui;
}

// The button (open: filled; on: the dot), and while it is shown the panel: Power, the sliders' ranges and positions (the values in effect),
// the fields (the values typed), a note where they differ (a Phase Offset past the loop's length, a Crossfade past half the region).
function paintLoop(node, strip, editable, color) {
	const ui = strip.loopUi;
	const loop = loopOf(shownStrip(node, strip.scope));
	const open = strip.loopMasterBtn.dataset.on === "1";
	paintEnvelopeButton(strip.loopMasterBtn, {
		open,
		active: loop.enabled,
		color,
		title: `Loop to Master: show / hide its panel. ${loop.enabled ? "On: this track's one TRIM region repeats until the Master reference duration (the longest enabled track that does not loop), in playback and in the run" : "Off"}. Not the Playback Loop on its left (that one only repeats what plays).${editable ? "" : ` ${CONTROLLED}: shown as the last run used it`}`,
	});
	strip.loopMasterBtn.setAttribute("aria-pressed", loop.enabled ? "true" : "false");
	if (ui.el.style.display === "none") return;
	ui.title.style.color = color;
	ui.power.style.background = loop.enabled ? color : "#222";
	ui.power.style.color = loop.enabled ? "#111" : COLORS.dim;
	ui.power.style.borderColor = loop.enabled ? color : "#4a4a4a";
	ui.power.title = loop.enabled ? "Loop to Master on. Click: off (its values are kept)" : "Loop to Master off. Click: on (TRIM with exactly one region, and another track that does not loop, are needed)";
	for (const b of [ui.power, ui.reset]) ((b.disabled = !editable), (b.style.opacity = editable ? "" : "0.45"));
	const preview = loopPreview(node, strip.scope);
	const rate = preview?.rate;
	const plan = preview?.plan;
	const target = plan ? plan.end / rate : null;
	const effective = {
		start_offset: plan ? plan.start / rate : loop.start_offset,
		phase_offset: plan ? plan.phase / rate : loop.phase_offset,
		crossfade_ms: plan ? (plan.fade / rate) * 1000 : loop.crossfade_ms,
	};
	const max = {
		start_offset: target ?? Math.max(1, loop.start_offset),
		phase_offset: plan ? plan.period / rate : Math.max(1, loop.phase_offset),
		crossfade_ms: plan ? Math.min(CROSSFADE_RANGE_MS[1], (Math.floor(plan.length / 2) / rate) * 1000) : CROSSFADE_RANGE_MS[1],
	};
	const uses = {
		start_offset: `where the repetitions start on the Master's time, silent before${target !== null ? `: 0 .. ${target.toFixed(3)} s (the Master reference duration)` : ""}`,
		phase_offset: `where the first repetition starts in the region (as it sounds at the track's Speed), no silence added${plan ? `; one repetition is ${(plan.period / rate).toFixed(3)} s: a longer value wraps (it plays from ${effective.phase_offset.toFixed(3)} s)` : ""}`,
		crossfade_ms: `each repetition's end blended into the next one's start (equal power), 0: none; ${CROSSFADE_RANGE_MS[0]} .. ${CROSSFADE_RANGE_MS[1]} ms, at most half the region${plan ? ` (${max.crossfade_ms.toFixed(1)} ms here)` : ""}`,
	};
	for (const [key, c] of Object.entries(LOOP_PARAMS)) {
		const { range, field, note } = ui[key];
		range.max = String(Math.max(c.step, +max[key].toFixed(c.digits)));
		range.style.accentColor = color;
		range.disabled = field.disabled = !editable;
		if (range.dataset.editing !== "1") range.value = String(Math.min(effective[key], max[key]));
		if (document.activeElement !== field && range.dataset.editing !== "1") field.value = loop[key].toFixed(c.digits);
		const differs = Math.abs(effective[key] - loop[key]) > c.step / 2;
		note.textContent = differs ? `→ ${effective[key].toFixed(c.digits)} ${c.unit}` : "";
		note.title = differs ? `In effect: ${effective[key].toFixed(c.digits)} ${c.unit} (${key === "phase_offset" ? "the value typed, wrapped in one repetition" : key === "crossfade_ms" ? "at most half the region" : "at most the Master reference duration"}; the value typed is kept)` : "";
		if (field.dataset.flash !== "1") range.title = field.title = `${c.label}: ${uses[key]}. ${editable ? "Type a value (Enter applies, Escape restores, Up / Down: the next one) or drag the slider" : CONTROLLED}`;
	}
}

const formatPan = (pan) => (pan === 0 ? "C" : `${pan < 0 ? "L" : "R"}${Math.abs(pan).toFixed(2)}`);

function attachPan(node, strip) {
	const { panInput } = strip;
	panInput.addEventListener("pointerdown", (ev) => ev.stopPropagation());
	panInput.addEventListener("keydown", (ev) => ev.stopPropagation());
	panInput.addEventListener("input", () => {
		panInput.dataset.editing = "1";
		setPan(node, strip, panInput.value, false);
	});
	panInput.addEventListener("change", () => {
		panInput.dataset.editing = "";
		setPan(node, strip, panInput.value, true);
	});
	panInput.addEventListener("dblclick", (ev) => {
		ev.stopPropagation();
		setPan(node, strip, 0, true);
	});
}

// --- pointer: the NexusTools waveform core (nexustools_waveform_core.js) -----------------------------------------------------------------------
// Every strip, the master as a track, has any number of regions (never overlapping): drawn, moved, resized; Delete (the selected region)
// and the strip's Clear button (every region) remove them; a double click does nothing more than its clicks' cancellation. A click when stopped plays from where clickPlayStart says (the playhead in
// its region, else the clicked region's -- or the first region's -- start) to the end of the audio (Loop: the whole waveform); playing, it
// stops. The triangle moves the playhead, heard (scrubTo).
function attachPointer(node, strip) {
	const move = (t) => {
		strip.playhead = t;
		scrubTo(node, strip, t);
		draw(node, strip);
		if (strip.scope === "master") followTracks(node, fromSource(node._ntmx.span?.timeline.segments ?? [], t)); // the bus time -> the master's
	};
	const end = (t) => {
		endScrub(strip, t);
		draw(node, strip);
	};
	// the playhead's field moves it as the triangle does (one scrub from its first change to Enter / leaving it)
	strip.showTime = playheadField(strip.time, "▼", {
		format: formatPosition,
		now: () => strip.playhead / scaleOf(node, strip),
		seek: (t) => (strip.wave ? (move(Math.min(t * scaleOf(node, strip), durationOf(node, strip))), strip.playhead / scaleOf(node, strip)) : null),
		end: () => end(strip.playhead),
	});
	strip.ctl = attachSectionPointer(strip.canvas, {
		duration: () => (strip.wave ? durationOf(node, strip) : 0),
		playhead: () => strip.playhead,
		regions: () => regionsOf(node, strip),
		editable: () => !isControlled(node, strip.scope),
		click: (time) => (strip.playing ? stopTransport() : startTransport(node, strip, { from: clickPlayStart(regionsOf(node, strip), strip.playhead, time), withRegion: false })),
		scrubStart: () => {},
		scrubMove: move,
		scrubEnd: end,
		snapTime: () => (strip.playing ? null : strip.playhead), // a dragged Start / End snaps to the stopped playhead (waveform core)
		commit: (regions) => {
			const round = (t) => Math.round(t * 1e6) / 1e6;
			const rounded = sourceRegions(node, strip.scope, regions.map((r) => ({ start: round(r.start), end: round(r.end) })));
			writeState(node, withStrip(baseState(node), strip.scope, strip.scope === "master" ? { regions: rounded, play_region: null } : { regions: rounded }));
			tracker()?.checkState?.(); // the pointer handling suppresses the mouseup ComfyUI's change tracker listens to
		},
		redraw: () => draw(node, strip),
	});
}

// --- DOM ----------------------------------------------------------------------------------------------------------------------------------

const eqOf = (node, scope) => shownStrip(node, scope).effects.eq ?? defaultEq();

function setEq(node, scope, fields, commit) {
	if (isControlled(node, scope)) return;
	const { fx_chain, ...rest } = stripOf(baseState(node), scope).effects; // (its envelope stays)
	writeState(node, withStrip(baseState(node), scope, { effects: { ...rest, eq: { ...eqOf(node, scope), ...fields } } }));
	if (commit) tracker()?.checkState?.();
}

function drawEq(node, strip, editable, color) {
	const eq = eqOf(node, strip.scope);
	paintEqArea(strip.eqUi, eq, eqBands(eq, mixerRate()).refused, editable, color, CONTROLLED);
}

// --- a strip's FX area: the effects of its FX Loader, one tab each, the selected one's controls under them ---------------------------------
// The FX Loader connected to the strip owns the chain -- its effects, their order, Enabled and parameters --: this area keeps no copy of it.
// It shows the chain the strip runs (stripFx) and writes the Loader's (editFxChain): an edit here is the Loader's at once, an edit there shows
// here at once. While a compatible preset's FX play instead (or the node waits in Pause on its paused run's), it shows THOSE, read-only (the
// Loader keeps its own, they come back with the Loader's). Which tab is selected is display state (node.properties, never in a chain or a
// preset); it follows its effect through moves, a new effect gets the tab, a removed one gives it to its neighbor. The tabs show the effects'
// names while they fit, else their icons (fxTabMode); one height whatever the effect (GEOMETRY.panel).
const FX_TAB_PROPERTY = "nexustoolsMixerFxTab";

// What the area shows: { loader (null: none connected), chain (the one shown, null: none), keys (its entries' identities), editable, why }.
function fxView(node, scope) {
	const source = fxSourceOf(node, scope);
	const loader = knownFxChain(source) ? source : null;
	const fx = stripFx(node, scope);
	if (fx.own) return { loader, chain: fx.chain, keys: fxEntryKeys(loader), editable: true, why: null, chainPreset: chainPresetOf(loader) };
	const chain = fx.chain ?? knownFxChain(source);
	return { loader, chain, keys: (chain?.effects ?? []).map((_, i) => `shown:${i}`), editable: false, why: fx.chain ? "preset" : null };
}

// The selected tab: its effect's identity while it is there; else a new effect's (just added here or on the Loader); else the neighbor of the
// one removed; at first the one saved with the workflow.
function fxSelection(node, strip, keys) {
	const f = strip.fx;
	const added = f.keys?.some((k) => keys.includes(k)) ? keys.filter((k) => !f.keys.includes(k)) : []; // new entries of the same chain
	let sel = added.length ? keys.indexOf(added.at(-1)) : keys.indexOf(f.sel);
	if (sel < 0 && f.keys?.includes(f.sel)) sel = Math.min(f.keys.indexOf(f.sel), keys.length - 1);
	if (sel < 0) sel = Math.min(node.properties?.[FX_TAB_PROPERTY]?.[strip.name] ?? 0, keys.length - 1);
	f.keys = keys;
	f.sel = keys[sel] ?? null;
	if (sel >= 0 && node.properties?.[FX_TAB_PROPERTY]?.[strip.name] !== sel) {
		node.properties ??= {};
		node.properties[FX_TAB_PROPERTY] = { ...node.properties[FX_TAB_PROPERTY], [strip.name]: sel };
	}
	return sel;
}

const fxKeyOf = (view, sel) => JSON.stringify([view.loader?.id ?? null, view.chain, view.keys, view.editable, view.why, view.chainPreset ?? null, sel]);

function renderFx(node, strip) {
	const f = strip.fx;
	if (f.writing) return;
	const view = fxView(node, strip.scope);
	const sel = fxSelection(node, strip, view.keys ?? []);
	const key = fxKeyOf(view, sel);
	if (key === f.key) return;
	f.key = key;
	paintFxArea(f, view, sel, colorOf(node, strip.scope), {
		anchor: () => nodeClientRect(node),
		select: (i) => {
			f.sel = view.keys[i];
			renderFx(node, strip);
		},
		// a Profile or a loaded FX preset: on this instance (none on FX shown read-only)
		// a drag and drop of its tabs: FX Loader's chain reordered (the selected tab follows its effect)
		move: view.editable ? (order) => reorderFxChain(view.loader, order) : null,
		apply: view.editable ? (params, origin) => editFxChain(view.loader, (list) => (origin ? (list[sel].profile = origin) : delete list[sel].profile, (list[sel].params = params)), null, true) : null,
		set: (params, commit) => {
			// a drag (unfinished): heard at once on the playing chain, nothing else -- the release writes the chain (Undo, the run, the views)
			if (!commit) return void (transport?.node === node && setLiveParams(strip.scope === "master" ? transport.fx : transport.inputs.get(strip.scope)?.fx, sel, params));
			f.writing = true; // its controls already show it: nothing rebuilt under the pointer (the Loader tells its consumers at once)
			try {
				editFxChain(view.loader, (list) => (list[sel].params = params), null, commit);
				paintFxStatus(f, fxView(node, strip.scope)); // its presets' looks follow the values (Modified), the controls untouched
			} finally {
				f.writing = false;
			}
			f.key = fxKeyOf(fxView(node, strip.scope), sel);
		},
	});
}

function renderFxAreas(node) {
	for (const strip of node._ntmx.strips) if (strip.fxPanel.style.display !== "none") renderFx(node, strip);
	if (JSON.stringify(fxPanels(node)) !== JSON.stringify(node._ntmx.panels)) applyLayout(node, true); // a chain's tallest controls changed
}

// --- a strip's Volume Envelope (nexustools_envelope_editor.js): in its effects.envelope -- a track's on its source seconds, the master's on
// its bus seconds (the waveform above it, whose length is its axis). One change per edit (a drag: at its release).
const envelopeScale = (node, strip) => (strip.scope === "master" ? scaleOf(node, strip) : paceOf(shownStrip(node, strip.scope)).speed);
function setEnvelope(node, scope, env) {
	if (isControlled(node, scope)) return;
	let checked = null;
	try {
		checked = env && parseEnvelope(env);
	} catch (e) {
		return void toast("error", `The envelope was not changed: ${e.message}.`);
	}
	const { envelope, ...rest } = stripOf(baseState(node), scope).effects;
	writeState(node, withStrip(baseState(node), scope, { effects: checked && !defaultEnvelope(checked) ? { ...rest, envelope: checked } : rest }));
	tracker()?.checkState?.();
}

function envelopeEditor(node, strip) {
	const scope = strip.scope;
	return createEnvelopeEditor({
		title: "Envelope",
		current: () => shownStrip(node, scope).effects.envelope ?? null,
		duration: () => strip.wave?.duration ?? 0, // a track's source seconds, the master's bus
		shown: (t) => t / envelopeScale(node, strip),
		playhead: () => (scope === "master" ? strip.playhead : strip.playhead * envelopeScale(node, strip)),
		editable: () => (isControlled(node, scope) ? CONTROLLED : true),
		color: () => colorOf(node, scope),
		commit: (env) => setEnvelope(node, scope, env),
	});
}

function createStrip(node, scope) {
	const name = stripName(scope);
	const master = scope === "master";
	// a track's Mute / Solo: the master's only (the track_N output stays as it is)
	const muteBtn = master ? null : button("M", "Mute: out of the master (track_N is unchanged)", "min-width:0;padding:0 5px;");
	const soloBtn = master ? null : button("S", "Solo: while an enabled track is soloed, the master hears only the soloed tracks (track_N is unchanged)", "min-width:0;padding:0 5px;");
	// each strip's own timeline (FULL | TRIM | MERGE; a track's narrower), a track's enabled switch (green / red, no text)
	const MODE_TITLES = master
		? ["FULL: the whole mix, from 0 to the end of the longest enabled track -- silent outside the master's regions, as a track's", "TRIM: from the master's first region to its last (the gaps between silent), from 0 -- without a region, from the first to the last active sound of the tracks it hears", "MERGE: the master's regions end to end (the gaps between removed) -- without a region, where a track it hears is active"]
		: ["FULL: this track on its source timeline (silent outside its regions)", "TRIM: this track from its first region's start to its last region's end (the gaps between kept), from 0", "MERGE: this track's regions end to end (the gaps between removed), from 0"];
	// a track's Pan under its Level (where the master shows "dB"): -1 left .. 0 center (the mark) .. +1 right, its value in the tooltip
	const panInput = master ? null : document.createElement("input");
	if (panInput) {
		panInput.type = "range";
		panInput.min = "-1";
		panInput.max = "1";
		panInput.step = "0.01";
		panInput.style.cssText = "position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;";
	}
	const under = master ? el("span", `flex:none;color:${COLORS.dim};font-size:9px;line-height:9px;`, "dB") : el("div", "flex:none;position:relative;width:40px;height:12px;");
	under.append(...(master ? [] : [panInput, el("span", "position:absolute;left:50%;top:0;bottom:0;width:1px;background:#9a9a9a;pointer-events:none;")]));
	let strip = null; // the callbacks run once it is made
	const section = createSection({
		name,
		title: LABELS[name],
		kind: master ? "master" : "track",
		dataset: { nexustoolsMixerStrip: name, nexustoolsMixerSection: master ? "master" : "track" },
		clearTitle: master ? "Clear playback region" : "Clear all regions",
		extraButtons: master ? [] : [muteBtn, soloBtn],
		eqTitle: master ? "Show / hide the Master EQ" : "Show / hide this track's EQ",
		fxTitle: "Show / hide this strip's effects",
		modeTitles: MODE_TITLES,
		modeCss: master ? "min-width:34px;" : "min-width:0;padding:0 4px;",
		under,
		taper: LEVEL_TAPER, // the fader's position <-> dB only: the dB stored, the field and the gain are as before
		// its own EQ: a track's in its output and its share of the master, the master's in the master only
		eq: {
			title: `EQ · ${LABELS[name]}`,
			owner: master ? "the master only (track_1 .. track_10 never change)" : `${LABELS[name]}: its output and its share of the master`,
			current: () => eqOf(node, scope),
			set: (fields, commit) => setEq(node, scope, fields, commit),
		},
		on: {
			play: () => togglePlay(node, strip),
			loop: () => toggleLoop(node, strip),
			clear: () => clearRegions(node, strip),
			mode: (mode) => setTimelineMode(node, scope, mode),
			panel: (which) => togglePanel(node, strip, which),
			level: (value, commit) => setLevel(node, strip, value, commit),
		},
	});
	const knob = master ? null : el("span", "position:absolute;top:2px;width:10px;height:10px;border-radius:50%;background:#ffffff;transition:none;");
	const enabledSw = master ? null : button("", "Enabled", `position:absolute;right:${8 + VU_GUTTER + 34}px;top:3px;min-width:0;width:26px;height:14px;padding:0;border-radius:7px;border:0;`); // at the row's far right, before the VU gutter
	enabledSw?.append(knob);
	const { controlRow } = section;
	// the FX gutter: the strip's FX input sits there -- its "FX" label clear of the buttons (classic: socketPosition; Vue Nodes: anchored on it)
	controlRow.style.position = "relative";
	controlRow.style.paddingLeft = `${FX_GUTTER}px`;
	controlRow.append(el("span", `position:absolute;left:0;top:0;width:${FX_GUTTER}px;height:100%;anchor-name:${FX_ANCHOR}${name};`));
	// the VU gutter: the strip's VU output on the right, its label clear of the buttons and the switch
	controlRow.append(el("span", `position:absolute;right:0;top:0;width:${VU_GUTTER}px;height:100%;anchor-name:${VU_ANCHOR}${name};`));
	controlRow.style.paddingRight = `${VU_GUTTER + (enabledSw ? 68 : 34)}px`; // (the switch's and the Collapse button's room: nothing goes under them)
	if (enabledSw) controlRow.append(enabledSw);
	section.time.style.cssText += "flex:none;width:68px;text-align:right;font-variant-numeric:tabular-nums;"; // the position only, fixed: the centered buttons row never moves
	strip = { ...section, scope, muteBtn, soloBtn, enabledSw, knob, panInput, view: null, source: null, sourceKey: undefined, wave: null, error: null, playhead: 0, playing: false, timer: 0, ctl: null };
	enabledSw?.addEventListener("click", () => toggleFlag(node, strip, "enabled"));
	strip.collapseBtn = collapseButton(8 + VU_GUTTER, () => setCollapsed(node, { [name]: !readSettings(node).collapsed[name] })); // the Voice Changer's place: the row's far right
	controlRow.append(strip.collapseBtn);
	strip.info = infoRow(node, strip);
	strip.el.insertBefore(strip.info.row, strip.eqPanel); // right under the waveform, before the EQ / FX areas
	strip.pace = paceRow(node, strip);
	strip.el.insertBefore(strip.pace.row, strip.eqPanel);
	if (!master) {
		// Loop to Master: right of the Playback Loop; its row under Speed / Pitch (shown while it is on)
		strip.loopMasterBtn = button("", "Loop to Master", "min-width:24px;padding:0 5px;");
		strip.loopMasterBtn.innerHTML = LOOP_TO_MASTER_SVG;
		strip.loopBtn.parentNode.insertBefore(strip.loopMasterBtn, strip.clearBtn); // (right after the Playback Loop)
		strip.loopMasterBtn.addEventListener("click", () => toggleLoopPanel(node, strip));
		strip.loopUi = loopPanel(node, strip);
		strip.el.insertBefore(strip.loopUi.el, strip.eqPanel);
	}
	// its Volume Envelope: E (after FX) opens its editor right under the waveform, before the info row
	strip.envBtn = button("E", "Volume Envelope", "min-width:0;padding:0 5px;");
	strip.controlRow.insertBefore(strip.envBtn, strip.fullBtn.parentNode); // (before FULL | TRIM | MERGE)
	strip.envBtn.addEventListener("click", () => togglePanel(node, strip, "env"));
	strip.env = envelopeEditor(node, strip);
	strip.el.insertBefore(strip.env.el, strip.info.row);
	muteBtn?.addEventListener("click", () => toggleFlag(node, strip, "mute"));
	soloBtn?.addEventListener("click", () => toggleFlag(node, strip, "solo"));
	attachPointer(node, strip);
	if (panInput) attachPan(node, strip);
	return strip;
}

function createBlock(node) {
	const wrapper = document.createElement("div");
	// transparent (or nearly) where LiteGraph draws the preset socket labels (the title rows); the waveform rows and areas have their own background
	wrapper.style.cssText = `display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;padding:${GEOMETRY.pad}px 0;background:transparent;overflow:hidden;font:11px ${FONT};color:${COLORS.text};pointer-events:none;`;
	wrapper.dataset.nexustoolsMixer = "1";
	const strips = STRIPS.map((scope) => createStrip(node, scope));
	const footer = document.createElement("div");
	footer.style.cssText = `display:flex;align-items:center;gap:4px;height:${GEOMETRY.footer}px;margin-bottom:${FOOTER_GAP}px;flex:none;white-space:nowrap;overflow:hidden;`;
	const status = el("span", `flex:1 1 auto;min-width:0;color:${COLORS.dim};overflow:hidden;text-overflow:ellipsis;`);
	const color = DEFAULT_SPEAKER_SETTINGS.appearance.button_colors.continue;
	const continueBtn = button("Continue", "Pass the audio on, with the Mixer's settings as they are now.", `display:none;height:20px;border-color:${color};background:${buttonGradientCss(color)};color:#ffffff;font-weight:600;font-size:11px;`);
	continueBtn.addEventListener("click", () => continueMixer(node));
	const resetBtn = button("", "Reset All: every track and the Master back to their factory settings -- or their connected preset's (Level, Pan, Speed, Pitch, regions, timeline, Loop, Enabled, Mute / Solo, EQ, Volume Envelope; a connected preset's FX into its FX Loader). An FX Loader without a preset keeps its effects, their settings back to factory. Pause | Pass, the colors, the connections and the layout stay.", `height:20px;gap:5px;padding:0 6px;${RESET_CSS}`);
	resetBtn.classList.add(RESET_CLASS);
	const resetIcon = el("span", "display:inline-flex;");
	resetIcon.innerHTML = RESET_ALL_SVG;
	resetBtn.append(resetIcon, el("span", "white-space:nowrap;", "Reset All"));
	resetBtn.addEventListener("click", () => resetAll(node));
	const collapseAll = collapseAllButton("height:20px;", () => {
		const collapse = !allCollapsed(node);
		setCollapsed(node, collapse ? Object.fromEntries(collapsibleNow(node).map((name) => [name, true])) : Object.fromEntries(STRIPS.map((s) => [stripName(s), false])));
	});
	footer.append(collapseAll, resetBtn, status, continueBtn);
	wrapper.append(footer, ...strips.map((s) => s.el)); // Collapse All, Reset All and Continue right under Pause | Pass, whatever the number of tracks
	return { wrapper, strips, status, continueBtn, resetBtn, collapseAll };
}

// --- presets: JSON files (browser-mediated: a download, and a file the user picks) -------------------------------------------------------

const FILE_NAMES = { mixer: "mixer", master: "mixer_master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [i, `mixer_track_${i + 1}`])) };
const presetFileName = (scope) => `nexustools_${FILE_NAMES[scope]}_preset.json`;

// The state a preset is saved from: the state shown, each strip with the FX it should sound with (capturedChain: its preset's own, else
// its Loader's chain; nodes/mixer.py _outputs does the same for the preset outputs). Never node ids, links or UI state.
function capturedState(node) {
	const state = structuredClone(shownState(node));
	for (const scope of STRIPS) {
		const strip = stripOf(state, scope);
		const chain = capturedChain(strip.effects.fx_chain ?? null, stripFx(node, scope).chain);
		delete strip.effects.fx_chain;
		if (chain) strip.effects.fx_chain = chain;
	}
	return state;
}

// The preset text of `scope` as Save JSON writes it: the settings shown, with the FX they sound with.
export const presetTextOf = (node, scope) => presetJSON(presetOf(capturedState(node), scope));

export function savePresetFile(node, scope) {
	const text = presetTextOf(node, scope);
	const url = URL.createObjectURL(new Blob([text], { type: "application/json;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = presetFileName(scope);
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}

// The text of a preset file read, validated against the scope's kind and put into the node's own state: one change for Undo.
export function loadPresetText(node, scope, text, fileName = "the file") {
	let preset;
	try {
		preset = presetFromJSON(text, kindOf(scope));
	} catch (e) {
		toast("error", `${fileName} is not a valid ${SCOPE_LABEL[scope]} preset: ${e.message}.`);
		return false;
	}
	tracker()?.beforeChange?.();
	// its settings into the node's state, its FX into the strips' FX Loaders (none: they are emptied): the working settings from now on
	const state = withPreset(baseState(node), scope, preset);
	writeState(node, (scope === "mixer" ? STRIPS : [scope]).reduce((s, x) => withWorkingStrip(node, s, x, stripOf(s, x)), state));
	tracker()?.afterChange?.();
	const waiting = scope === "mixer" ? STRIPS.some((s) => isControlled(node, s)) : isControlled(node, scope);
	if (waiting) toast("warn", `${SCOPE_LABEL[scope]} preset loaded. A connected preset not known yet sets ${scope === "mixer" ? "some strips" : "this strip"} at the next run.`);
	return true;
}

function pickPresetFile(node, scope) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".json,application/json";
	input.onchange = async () => {
		const file = input.files?.[0];
		if (file) loadPresetText(node, scope, await file.text(), file.name);
	};
	input.click();
}

// --- the ⚙ panel: Workflow, Waveforms, Presets, Notifications -----------------------------------------------------------------------------
// The NexusTools panel shell. Behavior, the waveform height and the colors are a DRAFT (height and colors previewed on the node): Reset = the
// saved defaults, Factory reset = Pass, 120 px and the factory colors, Save = this node (one change), Save as default = also what every NEW
// Mixer starts with. Notifications are the node's own property (never in the defaults). The preset files are actions: Load JSON changes the
// node at once (one change for Undo), Save JSON downloads the settings the node shows. No EQ / FX / Level control here: they are the strips'.
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Mixer Settings", width: 340, marker: "nexustoolsMixerSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const { message, section, close } = shell;
	const CONTROL_CSS = `box-sizing:border-box;height:24px;margin:0;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;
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
		const s = el("select", CONTROL_CSS + "padding:0 4px;cursor:pointer;");
		for (const v of values) s.add(new Option(labels[v], String(v)));
		s.value = String(value);
		s.addEventListener("change", () => onChange(s.value));
		return s;
	};

	const before = { size: [...node.size] };
	const settings = readSettings(node);
	const draft = { gate: currentGate(node), colors: { ...settings.colors }, waveform_height: settings.waveform_height };
	const notifications = readNodeNotifications(node.properties);
	const workflow = section("Workflow");
	const behavior = choice(["pause", "pass"], { pause: "Pause", pass: "Pass" }, draft.gate, (v) => (draft.gate = v));
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Pause: the workflow waits here until Continue. Pass: the audio goes straight on."));

	const waveforms = section("Waveforms");
	// the Speaker's lane-height control: a slider for the usual range, the number field for any height (its real value)
	const heightSlider = el("input", `width:92px;margin:0;accent-color:${ACCENT};cursor:pointer;`);
	heightSlider.type = "range";
	heightSlider.min = String(WAVEFORM_HEIGHT_RANGE[0]);
	heightSlider.max = String(WAVEFORM_HEIGHT_SLIDER_MAX);
	heightSlider.step = "1";
	const heightNumber = el("input", CONTROL_CSS + "width:52px;padding:0 5px;text-align:right;font-variant-numeric:tabular-nums;");
	heightNumber.type = "number";
	heightNumber.min = String(WAVEFORM_HEIGHT_RANGE[0]);
	heightNumber.max = String(WAVEFORM_HEIGHT_RANGE[1]);
	heightNumber.step = "1";
	heightSlider.dataset.nexustoolsMixerHeight = "slider";
	heightNumber.dataset.nexustoolsMixerHeight = "number";
	const heightBox = el("span", "display:flex;align-items:center;gap:6px;");
	heightBox.append(heightSlider, heightNumber, el("span", "color:#8b919a;", "px"));
	field(waveforms, "Waveform height", heightBox);
	const swatches = COLOR_ORDER.map((key) => {
		const input = colorSwatch({ title: `${LABELS[key]} color`, defaultColor: FACTORY_COLORS[key] });
		input.addEventListener("input", () => {
			draft.colors[key] = validateColor(input.value, draft.colors[key]);
			preview();
		});
		field(waveforms, `${LABELS[key]} color`, input);
		return [key, input];
	});
	const preview = () => {
		for (const [key, input] of swatches) input.value = draft.colors[key].toLowerCase();
		heightNumber.value = String(draft.waveform_height);
		heightNumber.style.borderColor = "";
		heightSlider.value = String(Math.max(WAVEFORM_HEIGHT_RANGE[0], Math.min(draft.waveform_height, WAVEFORM_HEIGHT_SLIDER_MAX)));
		node._ntmx.previewColors = { ...draft.colors };
		node._ntmx.previewHeight = draft.waveform_height;
		applyLayout(node, true);
	};
	heightSlider.addEventListener("input", () => {
		draft.waveform_height = Number(heightSlider.value);
		preview();
	});
	heightNumber.addEventListener("input", () => {
		const value = typedWaveformHeight(heightNumber.value);
		heightNumber.style.borderColor = value === null ? "#b85450" : "";
		if (value === null) return;
		draft.waveform_height = value;
		heightSlider.value = String(Math.min(value, WAVEFORM_HEIGHT_SLIDER_MAX));
		node._ntmx.previewHeight = value;
		applyLayout(node, true);
	});
	preview();

	const presets = section("Presets");
	for (const scope of ["mixer", ...STRIPS]) {
		const loadJson = el("button", SECONDARY_CSS + "flex:none;height:24px;padding:0 8px;", "Load JSON");
		const saveJson = el("button", SECONDARY_CSS + "flex:none;height:24px;padding:0 8px;", "Save JSON");
		loadJson.type = saveJson.type = "button";
		loadJson.title = `Replace ${scope === "mixer" ? "every strip's settings" : `${SCOPE_LABEL[scope]}'s settings`} with a preset file`;
		saveJson.title = `Download ${scope === "mixer" ? "the whole Mixer's" : `${SCOPE_LABEL[scope]}'s`} settings as shown`;
		loadJson.dataset.nexustoolsPreset = `load:${scope}`;
		saveJson.dataset.nexustoolsPreset = `save:${scope}`;
		loadJson.addEventListener("click", () => pickPresetFile(node, scope));
		saveJson.addEventListener("click", () => savePresetFile(node, scope));
		const box = el("span", "display:flex;gap:6px;");
		box.append(loadJson, saveJson);
		field(presets, SCOPE_LABEL[scope], box);
	}
	presets.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Presets hold settings only (regions, Loop, Level), never audio. Load JSON applies at once."));
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field, select: choice, ...NOTIFICATION_PANEL_OPTIONS });

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make its Behavior, waveform height and colors the ones every new Mixer starts with.";
	const reset = (gate, colors, height) => {
		behavior.value = draft.gate = gate;
		draft.colors = colors;
		draft.waveform_height = height;
		preview();
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
	};
	resetBtn.addEventListener("click", () => reset(defaultGate(), defaultColors(), defaultHeight()));
	factoryBtn.addEventListener("click", () => reset("pass", { ...FACTORY_COLORS }, WAVEFORM_HEIGHT_DEFAULT));
	let saved = false;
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
		writeSettings(node, { ...readSettings(node), colors: { ...draft.colors }, waveform_height: draft.waveform_height });
		chooseGate(node, draft.gate);
		tracker()?.afterChange?.();
		saved = true;
		return true;
	};
	saveBtn.addEventListener("click", async () => {
		if (await save()) close();
	});
	defaultBtn.addEventListener("click", async () => {
		if (!(await save())) return;
		saveBtn.disabled = defaultBtn.disabled = true;
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { gate: draft.gate, colors: { ...draft.colors }, waveform_height: draft.waveform_height });
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});
	shell.show(nodeClientRect(node), () => {
		node._ntmx.previewColors = null;
		node._ntmx.previewHeight = null;
		applyLayout(node, true);
		if (!saved && !vueNodesEnabled(app)) node.setSize([...before.size]); // Cancel: the node exactly as it was
		redrawAll(node);
	});
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ---------------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.Mixer",
	setup() {
		ensureSocketStyle();
		// a switch between Vue Nodes and the classic canvas keeps the nodes and their size: each Mixer takes the new renderer's height for its layout
		app.ui?.settings?.addEventListener?.("Comfy.VueNodes.Enabled.change", () => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) fitHeight(node);
		});
		// a track's known source can change at any time (another file, another selection, a link): followed after every canvas frame, and after
		// every graph change (a widget edit under Vue Nodes draws no canvas frame: the stale view a reload used to fix)
		api.addEventListener("graphChanged", () => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) followSources(node);
		});
		// an FX Loader edit (a slider drag: no canvas frame under Vue Nodes, no graph change until it ends) is heard at once
		// Simple / Advanced chosen for an effect: every FX area showing it repaints, at its new height
		globalThis.addEventListener?.(FX_EDITOR_MODE_EVENT, () => {
			for (const node of app.graph?._nodes ?? []) {
				if (node.type !== NODE_CLASS || !node._ntmx) continue;
				for (const strip of node._ntmx.strips) strip.fx.key = null;
				renderFxAreas(node);
			}
		});
		onFxChainChange((loader) => {
			for (const node of loader.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) followSources(node); // its own graph (a subgraph's too)
		});
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) followSources(node);
			return r;
		};
	},
	afterConfigureGraph() {
		setTimeout(() => {
			for (const node of app.graph?._nodes ?? []) {
				if (node.type !== NODE_CLASS || !node._ntmx) continue;
				followSources(node);
				if (!node._ntmx.result) recallResult(node);
			}
		}, 0);
		// a link on an internal widget (made before its slot was removed) is kept, still deciding as it did, and pointed out once
		const linked = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Mixer #${node.id}`).join(", ")}: an internal input (${INTERNAL_WIDGETS.join(" / ")}) is linked (an older workflow). The link replaces what the node shows and sets: remove it.`);
	},
	// A workflow tab switch rebuilds its nodes, then hands them the tab's last outputs (still loading: its waits come at the first look after)
	onNodeOutputsUpdated(outputs) {
		for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntmx) showTabResult(node, outputs?.[nodeLocatorOf(node)]?.[UI_KEY]?.[0]);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntmx = { ...createBlock(this), result: null, runKeys: null, effective: null, preview: null, previewBusy: false, span: null, failure: null, previewColors: null, previewHeight: null, tracks: 0, shown: null, layout: null };
			dropInternalSlots(this, INTERNAL_WIDGETS);
			for (const name of INTERNAL_WIDGETS) {
				const w = widgetOf(this, name);
				if (!w) continue;
				w.hidden = true; // gate: shown as the Pause | Pass row; state: edited on the strips; preset_applied: by the presets. All keep their value
				w.options.hidden = true;
			}
			// the run's Mixer Sample Rate: the global setting as it is when the run is queued -- never the workflow's own value
			const rateWidget = widgetOf(this, "sample_rate");
			if (rateWidget) rateWidget.serializeValue = () => mixerRate();
			widgetOf(this, "workflow_id").serializeValue = () => workflowIdOf(this); // its results generation's workflow (nexustools_pause.js)
			widgetOf(this, "gate").value = defaultGate();
			labelVu(this);
			labelFx(this);
			writeSettings(this, { colors: defaultColors(), waveform_height: defaultHeight(), open: readSettings(this).open });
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
			const widget = this.addDOMWidget("nexustools_mixer", "div", this._ntmx.wrapper, { serialize: false, margin: MARGIN });
			widget.serialize = false;
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), (this._ntmx.layout?.height ?? 0) + MARGIN * 2];
			applyLayout(this, false);
			renderFooter(this);
			if (this.size) this.size = this.computeSize();
			this._ntmxObserver = new ResizeObserver(() => (redrawAll(this), renderFxAreas(this))); // (a new width: the FX areas' columns, so their heights)
			for (const strip of this._ntmx.strips) this._ntmxObserver.observe(strip.canvas);
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back
			if (this._ntmx) {
				labelVu(this);
				labelFx(this);
				applyLayout(this, false); // its saved links and settings; its saved size is kept (a restore is not a modification)
				redrawGate(this);
			}
			return r;
		};

		// A duplicate source is refused before its link exists...
		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot, type, output, originNode, originSlot) {
			if (onConnectInput?.apply(this, arguments) === false || replacesInternalLink(this, slot, INTERNAL_WIDGETS)) return false;
			const i = TRACK_INPUTS.indexOf(this.inputs?.[slot]?.name);
			const taken = i < 0 ? -1 : trackTaking(this, i, newRoute(originNode, originSlot));
			if (taken < 0) return true;
			refuseDuplicate(taken);
			return false;
		};

		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function (type, slot, connected) {
			const r = onConnectionsChange?.apply(this, arguments);
			// an older workflow's internal link removed: its slot goes too, once LiteGraph has finished the disconnection
			if (this.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link == null)) dropInternalSlotsLater(this, INTERNAL_WIDGETS);
			// ...or removed once it exists, when its origin could not be told before (a native reroute, a subgraph input)
			const i = TRACK_INPUTS.indexOf(this.inputs?.[slot]?.name);
			const taken = type !== window.LiteGraph.OUTPUT && connected && i >= 0 && !app.configuringGraph ? trackTaking(this, i, trackRoute(this, i)) : -1;
			if (taken >= 0) {
				refuseDuplicate(taken);
				queueMicrotask(() => this.disconnectInput(slot));
			}
			if (this._ntmx) {
				// a track's AUDIO source disconnected (not by loading a workflow): its route before, to tell a new source from its own route given back
				const gone = type === window.LiteGraph.INPUT && !connected && i >= 0 && !app.configuringGraph ? (this._ntmx.strips.find((s) => s.scope === i)?.route ?? null) : undefined;
				applyLayout(this, !app.configuringGraph);
				const input = type === window.LiteGraph.INPUT && connected && !app.configuringGraph ? this.inputs?.[slot]?.name : null;
				if (input === "preset" || input === "master_preset" || /^track_\d+_preset$/.test(input ?? "")) forgetUnknownPresets(this, input);
				if (input === "preset" && voiceChangerPresetIn(this)) toast("warn", VC_PRESET_NOTE);
				followSources(this);
				if (gone !== undefined) queueMicrotask(() => (gone === null || trackRoute(this, i) !== gone) && resetTrack(this, i));
			}
			return r;
		};

		// (a non-widget input's LiteGraph row is its index: the widget inputs gate / state come after every socket, and are mostly gone)
		const getInputPos = nodeType.prototype.getInputPos;
		nodeType.prototype.getInputPos = function (slot) {
			return socketPosition(this, this.inputs?.[slot], true, (row) => getInputPos.call(this, row)) ?? getInputPos.apply(this, arguments);
		};
		// LiteGraph's own place of an input SLOT (not its index): where a cable dropped on the node's body snaps (findInputByType). Without
		// it the snap marker of the first free FX input showed at its native row, away from the socket (its index: a different height per node).
		const getInputSlotPos = nodeType.prototype.getInputSlotPos;
		nodeType.prototype.getInputSlotPos = function (slot) {
			return socketPosition(this, slot, true, (row) => getInputPos.call(this, row)) ?? getInputSlotPos.apply(this, arguments);
		};
		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			return socketPosition(this, this.outputs?.[slot], false, (row) => getOutputPos.call(this, row)) ?? getOutputPos.apply(this, arguments);
		};

		// What Load Preset - NexusTools reads in Save mode (web/nexustools_load_preset.js), without importing this module: the preset text of
		// a strip (`scope`: a track index or "master") as Save JSON writes it, and that file's name. Read only.
		nodeType.prototype.nexustoolsPresetText = function (scope) {
			return this._ntmx ? presetTextOf(this, scope) : null;
		};
		nodeType.prototype.nexustoolsPresetFileName = presetFileName;

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const result = message?.[UI_KEY]?.[0];
			// ComfyUI hands a Run's result to the node with that id on screen, even when the Run is another tab's: not this node's audio then
			const run = pausedRun(executingPrompt);
			if (this._ntmx && result && !(run && run.workflow !== activeWorkflow())) {
				adoptRun(this, result);
				showResult(this, result);
				rememberResult(this, { ...result, runKeys: this._ntmx.runKeys });
			}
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
			const zoom = Math.max(1, app.canvas?.ds?.scale || 1);
			if (this._ntmx && zoom !== this._ntmx.zoom) {
				this._ntmx.zoom = zoom;
				redrawAll(this);
			}
			return onDrawForeground?.apply(this, arguments);
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			this._ntmxObserver?.disconnect();
			closeSettingsPanel(this);
			if (transport?.node === this) stopTransport();
			// its decoded audio goes with it, whoever still holds the node object (LiteGraph's canvas keeps the last node it handled)
			if (this._ntmx) this._ntmx.preview = null;
			for (const strip of this._ntmx?.strips ?? []) {
				clearTimeout(strip.ctl?.clickTimer);
				releaseMeter(strip);
				strip.view?.request?.abort();
				forgetView(strip.view);
				strip.view = strip.wave = strip.files = null;
			}
			if (nodeDeleted() && this.graph?.isRootGraph !== false) { // deleted, not a tab switch, a load or an Undo
				waiting.get(activeWorkflow())?.delete(keyOf(this));
				lastRun.forget(activeWorkflow(), keyOf(this));
				forgetRemembered(LAST_RESULTS, lastKey(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
