// Voice Changer - NexusTools (nodes/voice_changer.py): the Voice Changer in development -- its Master is the CosyVoice3
// conversion (MODEL_INPUT). A copy of web/nexustools_mixer.js (unchanged since V148), reduced to its Master and its first two tracks -- shown as MASTER, SOURCE
// and TARGET --, with its own ids, names, storage keys, CSS anchors, events and per-node state (node._ntvc) so that a Mixer and any number of
// clones live side by side. Its state and presets are Mixer presets (all the Mixer's tracks; the tracks after the second are never shown or
// connected). The computing helpers are the Mixer's own (nexustools_mixer_state.js, nexustools_section_ui.js, the FX Loader, Load Audio):
// imported, never copied. Its departures from the Mixer are the Voice Changer policy block below NODE_CLASS (dev/voice_changer/clone/
// make_js_clone.py regenerates the base copy only). The Mixer's original notes follow, unchanged.
//
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { CONTINUE_ICON_SVG, liveTimeField, playheadField } from "./nexustools_audio_timeline.js";
import { CP_FONT, CP_FONT_ACTIVE, GATE_BORDER, _cpDrawRow, buttonGradientCss, gateColor, gateSegment, mixColor, paintedPoint } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { SPEECH, levelAnalysis } from "./nexustools_level_match.js";
import { audioFile, decodedAt, filePeaks, knownSlice, knownSourceFile, selectionKey, viewURL as inputViewURL } from "./nexustools_load_audio.js";
import { audibleSpan, audioKey as videoAudioKey, knownAudio as knownVideoAudio } from "./nexustools_load_video.js";
import { VC_KIND, knownGeneralKind, knownMasterPreset, knownTrackPreset, knownVoiceChangerPreset, parseVoiceChangerPreset, voiceChangerFields, voiceChangerPreset, voiceChangerStrip } from "./nexustools_load_preset.js";
import { FX_EDITOR_MODE_EVENT, FX_EFFECTS, capturedChain, chainLatency, chainRings, chainTail, fxChain, fxModulesReady, fxPanelHeight, fxProblemMessage, liveUnavailable, releaseFx, resetFx, resolveFx, scheduleActive, setLiveParams, syncFx } from "./nexustools_fx_chain.js";
import { chainPresetOf, editFxChain, fxEntryKeys, knownFxChain, onFxChainChange, reorderFxChain, setFxLoaderStatus } from "./nexustools_fx_loader.js";
import {
	EQ_Q,
	GEOMETRY,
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
	masterSpan,
	meterLevels,
	peaksOf,
	playPlan,
	presetFromJSON,
	presetJSON,
	presetOf,
	previewMix,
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
	upstreamChange,
	upstreamSignature,
	validateLevel,
	validateWaveformHeight,
	withPreset,
	withStrip,
	vuScope,
} from "./nexustools_mixer_state.js";
import { NOTIFICATION_PANEL_OPTIONS, nodeClientRect, notifyUserAttention, setNodeSettings } from "./nexustools_node_header.js";
import { activeNodeDefaultsProfile, comfyNodeDefaultsIO, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { MIN_REGION_SEC, clickPlayStart, resizeRegion } from "./nexustools_waveform_core.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { SPEAKER_CLASS, VOICE_CHANGER_CLASS, addPauseQueueParticipant, addQueueRefusal, addResultsClearer, computePauseTargets, forgetRemembered, forgetResults, gatesHolding, installPauseQueue, isPausedGate, nodeDeleted, ownerOf, pausedRun, resultsCleared, upstreamOf, workflowIdOf } from "./nexustools_pause.js";
import { isOutputNodeClass, keepNewest, queueFailure } from "./nexustools_pause_primitives.js";
import { outputTypeIn } from "./nexustools_scoped_regenerate.js";
import { MIXER_SAMPLE_RATE_EVENT, SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, RESET_CLASS, RESET_CSS, SECONDARY_CSS, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { SECTION_COLORS as COLORS, SECTION_FONT as FONT, attachSectionPointer, collapseAllButton, collapseButton, createSection, drawSectionWave, fxBodyWidth, toggleStyle, paintEqArea, paintCollapse, paintCollapseAll, paintFxArea, paintSectionControls, paintSectionMeter, sectionButton as button, paintFxStatus, sizeFxArea } from "./nexustools_section_ui.js";
import { RESUME_PREFIX, buildResumed, composeTarget } from "./nexustools_speaker_output.js";
import { chainOf, noteContinue, uncheckedReason, uncheckedText } from "./nexustools_resume_context.js";
import { isActive as envelopeActive, isDefault as defaultEnvelope, parseEnvelope, polyline as envelopeLine, gainAt as envelopeGainAt, scheduledGains } from "./nexustools_envelope.js";
import { createEnvelopeEditor, paintEnvelopeButton } from "./nexustools_envelope_editor.js";
import { TIME_PITCH_PROCESSOR, timePitchDelay, timePitchReady } from "./nexustools_vc_time_pitch.js";
import { DEFAULT_SPEAKER_SETTINGS, validateColor } from "./nexustools_speaker_settings.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, formatTime, shortNodeList, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";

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

const NODE_CLASS = VOICE_CHANGER_CLASS;
// the clone's sections: the master and the Mixer's first two tracks (track_1 = Source, track_2 = Target), always shown
const TRACKS = 2;
const TRACK_SCOPES = Object.freeze([0, 1]);
const STRIPS = Object.freeze(["master", ...TRACK_SCOPES]);
// The sections' names: track_1 (internally, as in the backend, presets and workflows) is New voice -- the replacement voice, once called
// Source --, track_2 is Original voice -- the recording to convert, once called Target.
const TRACK_LABELS = ["New voice", "Original voice"];
// Voice Changer policy (the clone's only departures from the Mixer's behavior, applied in baseState / shownState, createStrip, applyLayout and
// labelSections): New voice and Original voice always take part -- their Mute, Solo and Enabled switch are hidden and these fields fixed, so
// a Mixer Track preset or an older workflow never turns one off (nodes/voice_changer.py does the same for a run); their sockets show the
// section's name (internal names unchanged: track_N, track_N_preset); New voice can be collapsed to its two band rows (display only).
const FIXED_TRACK_FIELDS = Object.freeze({ enabled: true, mute: false, solo: false });
const SECTION_SOCKET_LABELS = Object.freeze({ track_1: "new_voice", track_2: "original_voice", track_1_preset: "new_voice_preset", track_2_preset: "original_voice_preset" });
const SECTION_HEADERS = Object.freeze({ master: "Master · Converted voice" }); // else the section's name (LABELS)
// The CONVERSION (nodes/voice_changer.py): the CosyVoice3 model socket comes after every older socket (an older workflow's links keep
// their slots) but is SHOWN second, under the preset and above the voices (socketPosition, ensureSocketStyle). The Master is the conversion,
// never the voices mixed: it shows and plays the last run's `master_in` (the conversion before the Master section, at the Mixer Sample Rate)
// through the Master's live regions, timeline, EQ, FX and Level -- kept until another run replaces it, its title marked "last Generate" while
// it was made from other voices than now's (conversionFresh). Generate runs the workflow up to this node.
const MODEL_INPUT = "voice_changer_model";
const CONVERTED = Object.freeze({ scope: "converted", name: "converted", label: "Converted voice" }); // the Master's one input
const CONVERTED_STRIP = Object.freeze({ level_db: 0, pan: 0, regions: [], enabled: true, timeline_mode: "full", effects: {} });
// every section can be collapsed to its band rows (title and buttons row, its sockets): a Collapse / Expand button where the Mixer has its
// Enabled switch. node.properties.nexustoolsVoiceChanger.collapsed is the ONE state: the buttons, Collapse All and the Section Visibility
// settings all read and write it (saved with the workflow; an older workflow has New voice's only).
const COLLAPSIBLE = Object.freeze(["master", "track_1", "track_2"]);
// wider than the Mixer's 440: the longer headers stay clear of the preset socket labels the classic canvas draws on both sides of them
const SECTION_MIN_W = 520;
// Speed and Pitch of each section, in the hidden `sections` widget with the preserved Voice Changer backend's names (nodes/
// voice_changer.py parse_speed_pitch): heard live while the section plays (livePace), applied by a run the same way (WSOLA +
// resampling; Auto applies them too, read-only). Pitch moves the formants with the pitch. One row under each waveform (blockLayout counts it as
// waveform height), hidden with it (a collapsed New voice).
const SECTION_ROLE = Object.freeze({ track_1: "source", track_2: "target", master: "master" });
const SPEED_PITCH = Object.freeze({
	speed: { key: "speed", label: "Speed", unit: "×", range: [0.5, 2], step: 0.01, neutral: 1, digits: 2 },
	pitch: { key: "pitch_semitones", label: "Pitch", unit: "st", range: [-12, 12], step: 0.1, neutral: 0, digits: 1 },
});
const SPEED_PITCH_GAP = 8; // under the row, before the EQ / FX areas
const SPEED_PITCH_ROW_H = 21 + SPEED_PITCH_GAP; // 3 px breath + its 18 px row + the gap
const INFO_ROW_H = 3 + 20; // its breath + the row (one line: Start / End fields), between the waveform and Speed / Pitch: infoRow
// Auto / Manual, then Generate: two rows right under Pause | Pass (before the Continue row), in the hidden `volume` widget with the
// preserved Voice Changer backend's names (voice_changer.py: volume "Auto" | "Manual"; an older workflow's manual_gain_db is kept as it is,
// nothing shows or edits it): Auto levels the conversion (auto_volume) and locks the editing of every section's Level, Pan, EQ, FX, Volume
// Envelope, Speed and Pitch -- applied as set, in Auto as in Manual (superseding the 2026-10-17 Auto bypass). Generate (generateState)
// runs the workflow up to this node.
const VOLUME_MODES = Object.freeze(["Auto", "Manual"]);
// Stereo Position: the same widget's "stereo" (nodes/voice_changer.py STEREO_MODES; absent: Preserve Original), set in the Settings panel's
// Master section and applied in Auto as in Manual. Preserve Original places the conversion where Original voice is, left / right, over time
// (its position only: not its reverb or stereo effects); Center keeps the legacy dual mono. It never converts again (deliveryKey).
const STEREO_MODES = Object.freeze(["Preserve Original", "Center"]);
const STEREO_DEFAULT = "Preserve Original";
// the Master toolbar's toggle (after MERGE): Lucide arrow-left-right (Preserve Original) / circle-dot (Center), inline as VOLUME_ICONS
const STEREO_ICONS = Object.freeze({
	"Preserve Original": '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>',
	Center: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/></svg>',
});
const STEREO_TITLES = Object.freeze({
	"Preserve Original": "Stereo Position: Preserve Original -- the converted voice follows Original voice's left / right position (its position only, not its reverb or stereo effects; a mono or dual-mono voice stays centred). Click: Center. Update output then renders the Master again, with no new conversion.",
	Center: "Stereo Position: Center -- the converted voice on 2 identical channels (dual mono). Click: Preserve Original. Update output then renders the Master again, with no new conversion.",
});
const AUTO_LOCKED = "Auto: applied as set, editable in Manual";
// Lucide icons (ISC), inline: no icon dependency
const VOLUME_ICONS = Object.freeze({
	Auto: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></svg>',
	Manual: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/></svg>',
});
// the button colors (node settings, beside the sections'): Speaker's Regenerate green, Manual Selection orange, Continue blue
const RESET_ALL_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'; // Lucide rotate-ccw
const BUTTON_COLORS = Object.freeze({ auto: "#49C78A", manual: "#FFA850", generate: "#6EA8FF" });
const BUTTON_LABELS = Object.freeze({ auto: "Auto", manual: "Manual", generate: "Generate" });
const CONTROL_ROW_H = 22; // Pause | Pass's height (GATE_ROW_H)
const GENERATE_W = 120;
const GENERATE_H = 30; // Generate: taller than the other buttons (CONTROL_ROW_H)
const SIDE_BUTTON_W = 86; // Collapse All / Expand All and Reset All, side by side left of Generate at the node's minimum width
const GENERATING_COLOR = "#E89A2C"; // Generate while it runs: amber
const GENERATED_COLOR = "#45494F"; // Generate once its Master is the settings of now: anthracite
const ACTION_GAP = 10; // under the action row, before LEVEL MATCH
const STATUS_LINE_H = 13; // the two centered status lines under Auto / Manual: the conversion's (Generate), the outputs' (Update output)
// Auto / Manual centered, the two status lines centered under it (their two 4 px gaps, 4 px above and below), above the buttons row
// (Collapse All | Generate | Continue)
const VOLUME_ROWS_H = CONTROL_ROW_H + 2 * STATUS_LINE_H + 4 * 4;
// The Level fader's taper (the Voice Changer only; the Mixer keeps its linear fader): straight lines between TAPER_POINTS ([dB, share of
// the travel], bottom to top: adjust them here) -- 0 dB at 60 % of the travel, the 40 % above it for 0 .. +12 dB, -30 .. 0 dB on 45 %, the
// bottom 15 % for -60 .. -30 dB. FADER_STEPS positions: every 0.1 dB is reachable. Values stay dB at 0.1, saved as before; the field keeps
// exact entry.
const FADER_STEPS = 2000;
const TAPER_POINTS = [[-60, 0], [-30, 0.15], [0, 0.6], [12, 1]];
const taperMap = (value, from, to) => {
	const k = Math.max(1, TAPER_POINTS.findIndex((p) => p[from] >= value));
	const [a, b] = [TAPER_POINTS[k - 1], TAPER_POINTS[k]];
	return a[to] + ((value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
};
export const LEVEL_TAPER = Object.freeze({
	toPosition: (db) => Math.round(FADER_STEPS * taperMap(Math.min(12, Math.max(-60, db)), 0, 1)),
	toDb: (position) => Math.round(taperMap(Math.min(1, Math.max(0, Number(position) / FADER_STEPS)), 1, 0) * 10) / 10 + 0,
});
// LEVEL MATCH: a panel between the Continue / Generate row and Master, open or closed (properties.nexustoolsVoiceChanger.level_match, saved with
// the workflow; Collapse All / Expand All set it with the three sections). Display only: the speech RMS of Master, New voice and Original voice and their level
// envelopes once the conversion measures them -- until then "—" and an empty timeline, never a made-up value. Open by default (no saved
// state); Auto / Manual never changes it.
const LEVEL_DB_RANGE = [-60, 0]; // the meters' and the timeline's dBFS scale
const LEVEL_DB_TICKS = [-60, -48, -36, -24, -12, 0];
const LEVEL_METER_H = 14;
const LEVEL_CHART_H = 72;
const LEVEL_HEAD_H = 20;
const LEVEL_BODY_H = 4 + 3 * LEVEL_METER_H + 2 * 3 + 3 + 12 + 3 + 16 + 3 + LEVEL_CHART_H + 4; // padding, meters, their scale, the comparison line, the timeline (3 px gaps)
const LEVEL_SECTIONS = Object.freeze([["master", "Master"], ["track_1", "New voice"], ["track_2", "Original voice"]]);
const levelMatchH = (open) => 2 + LEVEL_HEAD_H + (open ? LEVEL_BODY_H : 0) + 6; // its border, then 6 px before Master
function fixedTracks(state) {
	for (const i of TRACK_SCOPES) Object.assign(state.tracks[i], FIXED_TRACK_FIELDS); // `state` is always a fresh object here
	return state;
}
const LOAD_PRESET_CLASS = "NexusTools_LoadPreset";
const UI_KEY = "nexustools_voice_changer";
const MIN_W = SECTION_MIN_W;
const FX_GUTTER = 22; // a strip's FX input label room, at the left of its buttons row
const FX_ANCHOR = "--nexustools-voice-changer-fx-"; // + strip name: the CSS anchor of its FX input under Vue Nodes
const VU_GUTTER = 22; // a strip's VU output label room, at the right of its buttons row
const VU_ANCHOR = "--nexustools-voice-changer-vu-"; // + strip name: the CSS anchor of its VU output under Vue Nodes
const MARGIN = 14; // the block widget's margin: the socket dots (x 10 / width - 10) stay outside its box
const LABELS = { master: "Master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [stripName(i), TRACK_LABELS[i]])) };
const SCOPE_LABEL = { voice_changer: "Complete Voice Changer", mixer: "Mixer preset", master: "Master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [i, TRACK_LABELS[i]])) };
const TRACK_COLORS = ["#4FC3F7", "#FFB74D", "#81C784", "#F06292", "#FFD54F", "#4DD0E1", "#FF8A65", "#A1887F", "#90A4AE", "#DCE775"]; // one per track (TRACKS)
const FACTORY_COLORS = Object.freeze({ master: "#B39DDB", ...Object.fromEntries(TRACK_SCOPES.map((i) => [stripName(i), TRACK_COLORS[i]])), ...BUTTON_COLORS });
const COLOR_ORDER = [...TRACK_SCOPES.map(stripName), "master"]; // the settings panel's order
const NO_POSITION = -1e7;
const ENABLED_COLORS = { on: "#2ea043", off: "#d1242f" }; // a track's enabled switch: green / red, whatever the strip's color
const MODE_LABELS = { trim: " · Trim", merge: " · Merge" }; // a strip's title in TRIM / MERGE
const formatSeconds = (sec) => `${sec.toFixed(3)} s`;
const SETTINGS_PROPERTY = "nexustoolsVoiceChanger";
const CONTROLLED = "Set by the connected preset at the next run";
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const toast = (severity, detail) => toastAs(app, "Voice Changer - NexusTools", severity, detail);
const viewURL = ({ filename, subfolder, type }) =>
	api.apiURL(`/view?filename=${encodeURIComponent(filename)}&type=${encodeURIComponent(type)}&subfolder=${encodeURIComponent(subfolder ?? "")}`);
const nodeDefaults = () => activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS] ?? {};
const defaultGate = () => (nodeDefaults().gate === "pause" ? "pause" : "pass");
// a new node's Stereo Position (Save as default); a workflow's own value always wins (configure writes it after onNodeCreated)
const defaultStereo = () => (STEREO_MODES.includes(nodeDefaults().stereo) ? nodeDefaults().stereo : STEREO_DEFAULT);
const nodeLocatorOf = (node) => (node.graph && !node.graph.isRootGraph ? `${node.graph.id}:${node.id}` : String(node.id));
const inputOf = (node, name) => node.inputs?.find((s) => s.name === name);
const outputOf = (node, name) => node.outputs?.find((s) => s.name === name);
const linked = (node, name) => inputOf(node, name)?.link != null;
const slotLinked = (slot) => slot?.link != null || slot?.links?.length > 0;

// --- the node's display settings (node.properties.nexustoolsVoiceChanger) --------------------------------------------------------------------------
//   { colors: { master, track_1..TRACKS }, waveform_height, open: { <strip>: { eq, fx, env } } } (env: its Volume Envelope editor)

const colorsFrom = (raw) => Object.fromEntries(Object.entries(FACTORY_COLORS).map(([k, c]) => [k, validateColor(raw?.[k], c)]));
const defaultColors = () => colorsFrom(nodeDefaults().colors);
const defaultHeight = () => validateWaveformHeight(nodeDefaults().waveform_height, WAVEFORM_HEIGHT_DEFAULT);

export function readSettings(node) {
	const raw = node.properties?.[SETTINGS_PROPERTY] ?? {};
	const open = Object.fromEntries(STRIPS.map((s) => [stripName(s), { eq: raw.open?.[stripName(s)]?.eq === true, fx: raw.open?.[stripName(s)]?.fx === true, env: raw.open?.[stripName(s)]?.env === true }]));
	return { colors: colorsFrom(raw.colors), waveform_height: validateWaveformHeight(raw.waveform_height, WAVEFORM_HEIGHT_DEFAULT), open, collapsed: Object.fromEntries(COLLAPSIBLE.map((name) => [name, raw.collapsed?.[name] === true])), level_match: raw.level_match !== false }; // LEVEL MATCH: open unless saved closed
}
const writeSettings = (node, settings) => (node.properties[SETTINGS_PROPERTY] = JSON.parse(JSON.stringify(settings)));
const colorOf = (node, scope) => (node._ntvc.previewColors ?? readSettings(node).colors)[stripName(scope)];
const waveHeightOf = (node) => node._ntvc.previewHeight ?? readSettings(node).waveform_height;

// --- the Mixer state (the `state` widget) ---------------------------------------------------------------------------------------------------

const baseState = (node) => fixedTracks(stateFromWidget(widgetOf(node, "state").value));

function writeState(node, state) {
	const w = widgetOf(node, "state");
	w.value = JSON.stringify(state);
	w.callback?.(w.value);
	redrawAll(node);
	refreshMaster(node); // a Level or a region: heard at once, the master's waveform mixed again
	watchContinue(node);
}

// The connected preset inputs.
export function controlled(node) {
	return controlledStrips({ preset: linked(node, "preset"), tracks: TRACK_SCOPES.map((i) => linked(node, `track_${i + 1}_preset`)), master: linked(node, "master_preset") });
}

// THE `preset` INPUT takes a Voice Changer preset or a Mixer preset (one socket type; nodes/voice_changer.py reads its preset_kind). A Voice
// Changer preset's sections initialize the three strips as track / master presets do (a strip's own track_N_preset / master_preset first),
// its own fields (voiceChangerFields: Speed / Pitch, Auto / Manual, Stereo Position) the `sections` / `volume` widgets -- once, recorded in
// preset_applied's VC_APPLIED entry: the same preset keeps the edits made since. Known here from a Load & Save Preset
// (knownVoiceChangerPreset): set at once, no run; else by the next run (adoptRun). A Mixer preset sets the sections only (MIXER_PRESET_NOTE).
const VC_APPLIED = "voice_changer";
const MIXER_PRESET_NOTE = "preset is a Mixer preset: it sets the three sections only. Speed, Pitch, Auto / Manual and Stereo Position stay as set here (a Voice Changer preset holds them).";
function presetOrigin(node) {
	const link = inputOf(node, "preset")?.link;
	const origin = link == null ? null : originOf(node.graph, link)?.node;
	return origin?.mode === 0 ? origin : null;
}
// The kind `preset` receives, when it is known before a run: VC_KIND (another Voice Changer's, a Load & Save Preset's Voice Changer JSON),
// "nexustools_mixer" (a Mixer's, a Load & Save Preset's Mixer JSON) or null.
function presetKind(node) {
	const origin = presetOrigin(node);
	return origin?.type === LOAD_PRESET_CLASS ? knownGeneralKind(origin) : origin?.type === NODE_CLASS ? VC_KIND : origin?.type === "NexusTools_Mixer" ? kindOf("mixer") : null;
}
// What a Voice Changer preset on `preset` brings: null (none: nothing connected, a Mixer preset, a kind only a run tells), undefined (a
// Voice Changer preset known only by a run: another Voice Changer's), or the preset (known here).
function incomingVoiceChangerPreset(node) {
	const origin = presetOrigin(node);
	if (origin?.type === LOAD_PRESET_CLASS) return knownVoiceChangerPreset(origin);
	return presetKind(node) === VC_KIND ? undefined : null;
}
function incomingFields(node) {
	const preset = incomingVoiceChangerPreset(node);
	return preset ? voiceChangerFields(preset) : preset;
}
// Speed / Pitch, Auto / Manual and Stereo Position read-only until a run brings the connected preset's (isControlled's rule).
const fieldsControlled = (node) => incomingFields(node) === undefined && !(VC_APPLIED in presetApplied(node));
const nodeFields = (node) => ({ sections: speedPitchOf(node), volume: volumeOf(node).volume, stereo: stereoOf(node) });
function writeFields(node, fields) {
	const sections = widgetOf(node, "sections");
	if (sections) sections.value = JSON.stringify(fields.sections);
	const volume = widgetOf(node, "volume");
	if (volume) volume.value = JSON.stringify({ ...volumeOf(node), volume: fields.volume, stereo: fields.stereo });
}

// The preset a track_N_preset / master_preset input receives when its source knows it before a run -- a Load Preset - NexusTools (through
// legacy Reroutes): its knownTrackPreset / knownMasterPreset --, else null (only known at run time).
export function upstreamTrackPreset(node, scope) {
	const master = scope === "master";
	const link = inputOf(node, master ? "master_preset" : `track_${scope + 1}_preset`)?.link;
	const origin = link == null ? null : originOf(node.graph, link)?.node;
	return origin?.mode === 0 && origin.type === LOAD_PRESET_CLASS ? (master ? knownMasterPreset : knownTrackPreset)(origin) : null;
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
	const vc = incomingVoiceChangerPreset(node);
	if (vc) return voiceChangerStrip(vc, scope);
	return linked(node, "preset") ? undefined : null;
}
// Read-only until a run brings its preset: a strip whose connected preset is not known yet and never initialized it (an edit made now
// would be replaced by that run).
const isControlled = (node, scope) => incomingPreset(node, scope) === undefined && !(stripName(scope) in presetApplied(node));

// Strips set by their preset: [[scope, strip]] -- their settings into the node's own state, their FX into their FX Loaders
// (withWorkingStrip) --, `applied` the new preset_applied (written first: the Loaders' edits are followed at once), `fields` a Voice Changer
// preset's own fields (or null) -- one change for Undo.
function adoptPresets(node, strips, applied, fields = null) {
	tracker()?.beforeChange?.();
	setPresetApplied(node, applied);
	if (fields) writeFields(node, fields);
	writeState(node, strips.reduce((state, [scope, strip]) => withWorkingStrip(node, state, scope, strip), baseState(node)));
	if (fields) syncTransport(), renderFxAreas(node); // heard at once; Auto / Manual locks the FX areas or not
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
// `state` with a strip set from `strip`: its settings, its FX into its Loader (setWorkingFx), else kept in the strip.
const withWorkingStrip = (node, state, scope, strip) => withStrip(state, scope, setWorkingFx(node, scope, strip.effects.fx_chain ?? null) ? settingsOf(strip) : strip);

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
	const fields = incomingFields(node) === undefined && VC_APPLIED in applied;
	if (fields) delete applied[VC_APPLIED];
	if (!gone.length && !fields) return;
	setPresetApplied(node, applied);
	redrawAll(node);
	refreshMaster(node); // what it plays now: the last run's settings
}

// The presets known here that a strip was not initialized with set it now -- in Pause too: Update output delivers only a Master generated
// from the settings of now (a preset change asks for Generate again), never the paused run's presets.
function adoptKnownPresets(node) {
	if (app.configuringGraph || !widgetOf(node, "preset_applied")) return;
	const applied = presetApplied(node);
	const strips = [];
	for (const scope of STRIPS) {
		const preset = incomingPreset(node, scope);
		if (preset && !sameValue(applied[stripName(scope)], presetStrip(scope, preset))) strips.push([scope, presetStrip(scope, preset)]);
	}
	const incoming = incomingFields(node);
	const fields = incoming && !sameValue(applied[VC_APPLIED], incoming) ? incoming : null;
	if (strips.length || fields) adoptPresets(node, strips, { ...applied, ...Object.fromEntries(strips.map(([scope, strip]) => [stripName(scope), strip])), ...(fields ? { [VC_APPLIED]: fields } : {}) }, fields);
}

// A run's result ({ applied, fresh, effective }): the strips its presets replaced (`fresh`: a preset they were not initialized with, known
// only then) take the settings it ran with -- editable from now on, kept by the next runs.
function adoptRun(node, result) {
	if (!result.applied || !result.effective || !widgetOf(node, "preset_applied")) return;
	const effective = stateFromWidget(JSON.stringify(result.effective));
	const fresh = (result.fresh ?? []).map(scopeOfName);
	const vc = result.voice_changer_preset; // a connected Voice Changer preset: its own fields, `fresh` when they replaced the node's
	const fields = vc?.fresh ? vc.applied : null;
	const applied = { ...presetApplied(node), ...result.applied, ...(vc ? { [VC_APPLIED]: vc.applied } : {}) };
	if (!fresh.length && !fields && sameValue(applied, presetApplied(node))) return;
	adoptPresets(node, fresh.map((scope) => [scope, stripOf(effective, scope)]), applied, fields); // (their FX as that run played them)
	const set = [...fresh.map((scope) => SCOPE_LABEL[scope]), ...(fields ? ["Speed, Pitch, Auto / Manual and Stereo Position"] : [])];
	if (set.length) toast("info", `${set.join(", ")}: set by the connected preset. Edit it freely: the same preset keeps your changes.`);
	// a Mixer preset on `preset` (the run brought no Voice Changer preset) set some sections: what it leaves as it was
	if (!vc && linked(node, "preset") && fresh.some((scope) => !linked(node, scope === "master" ? "master_preset" : `track_${scope + 1}_preset`))) toast("warn", MIXER_PRESET_NOTE);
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
	const st = node._ntvc;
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
	const effective = node._ntvc?.effective ?? defaultState();
	for (const scope of STRIPS) {
		if (isControlled(node, scope)) {
			state = withPreset(state, scope, presetOf(effective, scope));
			continue;
		}
	}
	return fixedTracks(state);
}
const shownStrip = (node, scope) => stripOf(shownState(node), scope);

// --- progressive tracks and the layout -----------------------------------------------------------------------------------------------------

export function trackCount(node) {
	return TRACKS;
}

// Each strip's FX area height: the tallest controls of the chain it shows, at the area's width (fxPanelHeight) -- the same whichever tab.
function fxPanels(node) {
	const st = node._ntvc;
	const width = st.strips.map((s) => fxBodyWidth(s.canvas)).find((w) => w > 0) ?? node.size[0] - 2 * MARGIN - 14; // (an area not shown: the block less its margins, the area's padding and border)
	return Object.fromEntries(st.strips.map((s) => [s.name, fxPanelHeight(fxView(node, s.scope).chain?.effects, width)]));
}

// How each strip shows: the master always in full; a visible track in full once its audio is connected, else its band only.
function stripsShown(node, n) {
	const collapsed = readSettings(node).collapsed;
	const shown = { master: collapsed.master ? "band" : "full" };
	for (let i = 0; i < n; i++) shown[`track_${i + 1}`] = linked(node, `track_${i + 1}`) && !collapsed[`track_${i + 1}`] ? "full" : "band"; // collapsed: its band only
	return shown;
}

export function layoutOf(node) {
	node._ntvc.panels = fxPanels(node);
	const layout = blockLayout({ shown: node._ntvc.shown, open: readSettings(node).open, waveHeight: waveHeightOf(node) + INFO_ROW_H + SPEED_PITCH_ROW_H, panels: node._ntvc.panels });
	// the volume and Generate rows come first, LEVEL MATCH right above Master: every strip row below them
	const top = VOLUME_ROWS_H + GENERATE_H + ACTION_GAP - GEOMETRY.footer + levelMatchH(readSettings(node).level_match); // (blockLayout counts a footer row)
	return { rows: Object.fromEntries(Object.entries(layout.rows).map(([name, ys]) => [name, ys.map((y) => y + top)])), height: layout.height + top };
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
	if (document.getElementById("nexustools-voice-changer-sockets")) return;
	const style = document.createElement("style");
	style.id = "nexustools-voice-changer-sockets";
	const block = '[data-node-id]:has([data-nexustools-voice-changer="1"])';
	const inputs = ".lg-slot--input:not(.lg-node-widget .lg-slot--input)";
	const last = 2 + 2 * TRACKS; // the last strip preset input; the FX inputs follow
	const lastOut = 3 + 2 * TRACKS; // the last strip preset output; the VU outputs follow
	const outputs = ".lg-slot--output";
	const rules = [`${block} ${inputs}:nth-child(even):nth-child(-n+${last}),${block} ${outputs}:nth-child(2n+3):nth-child(-n+${lastOut}){order:1;}`];
	// the preset first, then the model (after the FX inputs in the DOM), then the voices: preset, voice_changer_model, new_voice, original_voice
	rules.push(`${block} ${inputs}:nth-child(1){order:-2;}`, `${block} ${inputs}:nth-child(${last + TRACKS + 2}){order:-1;}`);
	const fx = STRIPS.slice(1).concat("master").map(stripName); // the FX inputs' order: track_1_fx .. track_N_fx, master_fx (the VU outputs' too)
	const placed = fx.map((name, k) => `${block} ${inputs}:nth-child(${last + 1 + k}){position:absolute;left:0;top:anchor(center);translate:0 -50%;position-anchor:${FX_ANCHOR}${name};z-index:1;}`);
	placed.push(...fx.map((name, k) => `${block} ${outputs}:nth-child(${lastOut + 1 + k}){position:absolute;right:0;top:anchor(center);translate:0 -50%;position-anchor:${VU_ANCHOR}${name};z-index:1;}`));
	rules.push(`@supports (anchor-name: --a) and (anchor-scope: all){${block}{anchor-scope:all;}${placed.join("")}}`);
	const hidden = [];
	for (let n = 1; n < TRACKS; n++) {
		const scope = `[data-node-id]:has([data-nexustools-voice-changer-tracks="${n}"])`;
		hidden.push(`${scope} ${inputs}:nth-child(n+${3 + 2 * n}):nth-child(-n+${last})`, `${scope} ${outputs}:nth-child(n+${4 + 2 * n}):nth-child(-n+${lastOut})`);
		hidden.push(`${scope} ${inputs}:nth-child(n+${last + 1 + n}):nth-child(-n+${last + TRACKS})`, `${scope} ${outputs}:nth-child(n+${lastOut + 1 + n}):nth-child(-n+${lastOut + TRACKS})`);
	}
	rules.push(`${hidden.join(",")}{display:none !important;}`);
	style.textContent = rules.join("\n");
	document.head.appendChild(style);
}

// Shows the strips the links and settings call for. `resize`: a real change (not a restore): the node takes its natural height.
function applyLayout(node, resize) {
	const st = node._ntvc;
	if (!st) return;
	const n = trackCount(node);
	const shown = stripsShown(node, n);
	const settings = readSettings(node);
	const before = st.layoutKey;
	st.tracks = n;
	st.shown = shown;
	st.layout = layoutOf(node);
	st.layoutKey = `${JSON.stringify(shown)}|${JSON.stringify(settings.open)}|${waveHeightOf(node)}|${settings.level_match}|${JSON.stringify(st.panels)}`;
	st.wrapper.dataset.nexustoolsVoiceChangerTracks = String(n);
	for (const strip of st.strips) {
		const how = shown[strip.name];
		const open = settings.open[strip.name];
		strip.el.style.display = how ? "" : "none";
		strip.waveRow.style.display = how === "full" ? "flex" : "none";
		strip.waveRow.style.height = `${waveHeightOf(node)}px`;
		strip.speedPitch.row.style.display = how === "full" ? "flex" : "none";
		strip.info.row.style.display = how === "full" ? "grid" : "none";
		if (strip.eqPanel) strip.eqPanel.style.display = how === "full" && open.eq ? "" : "none";
		strip.fxPanel.style.display = how === "full" && open.fx ? "" : "none";
		strip.env.el.style.display = how === "full" && open.env ? "flex" : "none";
		strip.envBtn.dataset.on = open.env ? "1" : "";
		sizeFxArea(strip.fx, st.panels[strip.name]);
		if (strip.eqBtn) strip.eqBtn.dataset.on = open.eq ? "1" : "";
		strip.fxBtn.dataset.on = open.fx ? "1" : "";
		if (how !== "full" && strip.playing) stopTransport();
		if (strip.collapseBtn) paintCollapse(strip, settings.collapsed[strip.name], LABELS[strip.name], [strip.play, strip.loopBtn, strip.clearBtn, strip.eqBtn, strip.fxBtn, strip.fullBtn.parentElement, strip.time, strip.stereoBtn]);
	}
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
	const st = node._ntvc;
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
	const st = node._ntvc;
	const place = !st?.layout || slot?.widget ? null : isInput && slot?.name === MODEL_INPUT ? { top: 1 } : shownPlace(slot?.name, isInput, st.tracks);
	if (!place || node.flags?.collapsed || vueNodesEnabled(app)) return null;
	if (place.hidden) return [NO_POSITION, NO_POSITION];
	if (place.top !== undefined) return rowAt(place.top);
	const block = widgetOf(node, "nexustools_voice_changer");
	if (block?.y == null) return null;
	return [rowAt(0)[0], node.pos[1] + block.y + MARGIN + st.layout.rows[place.strip][place.row ?? 0]];
}

// The Mixer's places, the voices one row lower on the input side: preset, voice_changer_model, new_voice, original_voice (socketPosition).
function shownPlace(name, isInput, n) {
	const place = slotPlace(name, isInput, n);
	return isInput && place?.top >= 1 ? { top: place.top + 1 } : place;
}

// --- Pause | Pass -------------------------------------------------------------------------------------------------------------------------
// Preview Audio's row (Save Video's geometry, pinned to the Speaker's), the global Pause / Pass colors, its painted-geometry hit test.
const GATE_WIDGET = "nexustools_voice_changer_gate";
// set by the node only (the Pause | Pass row, the strips, FX presets, the global Mixer Sample Rate): never a link (dropInternalSlots). They
// are the last inputs (after every socket), so removing them moves no socket's row (getInputPos / socketPosition).
const INTERNAL_WIDGETS = ["gate", "state", "sample_rate", "preset_applied", "sections", "volume", "workflow_id"];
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
	redrawGate(node);
	paintVolume(node); // Generate shown in Pause only
	paintContinue(node);
	tracker()?.checkState?.();
}

// --- Pause -> Continue, again and again (Preview Audio's bookkeeping) -----------------------------------------------------------------------
// The results a Continue can start from, per workflow TAB (the ComfyWorkflow a Run was queued from) and main-graph node id: { promptId,
// result (the run's: its master preview names the copy nodes/voice_changer.py kept), active (a Pause run), kept (the run kept its copy),
// snap (the run's own keys: snapOf), shown / shownOutput (the last Continue's result and the outputKey it was sent with), upstreamChanged / failed /
// gone (the voices' source changed since the run: sourceChange / why the last Update output failed / the copy is gone) }. The Continues in flight by their replay id (unique per Continue: two tabs may hold the same node
// id; a new one each time, so nothing downstream comes from the cache). Runtime only.
const CONTINUE_CLASS = "NexusTools_InternalVoiceChangerContinue";
const CONTINUE_PREFIX = "nexustools_voice_changer_continue_";
const CONTINUE_REFUSED = {
	prompt_mismatch: "The Voice Changer is not part of what this workflow would run (muted or bypassed?). Run the workflow again.",
	targets_unavailable: "Could not work out what to run after the Voice Changer. Run the workflow again.",
	outside_data_dependency: "A node after the Voice Changer needs data from before it that Update output cannot bring (it has no kept result). Run the workflow again.",
	source_changed: "A source file before this node changed since the run (its video or audio would not match). Run the workflow again.",
	source_unknown: "Could not check that the source files before this node are unchanged. Run the workflow again.",
	chain_changed: "A node before the Voice Changer changed since this run, or its kept result is no longer available. Continue it again, or run the workflow again.",
};
const SUBGRAPH_REFUSED = "Pause is not supported inside a subgraph. Use Pass, or move the Voice Changer to the root workflow.";
const GENERATE_CHECKPOINT_GONE = "Generate was not queued: a result kept before the Voice Changer (a Speaker's or a node continued earlier) is no longer available. Run the workflow again.";
const generateUnchecked = (reason) => `Generate was not queued: could not check a result kept before the Voice Changer (${reason === "timeout" ? "the check timed out" : "the check failed"}). Try again.`;
const generateChainChanged = (gate) => `Generate was not queued: ${gate ? `${gate.title || gate.type} (#${gate.id})` : "a node before the Voice Changer"} changed since the result this Voice Changer was made from. Continue it again, or run the workflow again.`;
const generateSpeakerPaused = (speaker) => `Generate was not queued: ${speaker.title || speaker.type} (#${speaker.id}) is paused before this Voice Changer. Continue it first: the Voice Changer then converts, and Generate works from there.`;
const waiting = new WeakMap(); // workflow -> Map(node key -> entry)
const continuations = new Map(); // replay node id -> { workflow, key, promptId, edit }
const runSnaps = new Map(); // "<prompt id>|<node id>" -> the keys a Mixer was queued with (snapOf)
let continueSeq = 0;
const endedPrompts = new Map();
const succeededPrompts = new Map(); // (a success can come before its queue request answered: noteDeliveries then runs again)
const activeWorkflow = () => app.extensionManager?.workflow?.activeWorkflow ?? null;
const keyOf = (node) => String(node.id);
const isOutputClass = (classType) => isOutputNodeClass(window.LiteGraph?.registered_node_types, classType);

function waitingIn(workflow) {
	let map = waiting.get(workflow);
	if (!map) waiting.set(workflow, (map = new Map()));
	return map;
}
const entryOf = (node) => (node.graph?.isRootGraph === false ? null : (waiting.get(activeWorkflow())?.get(keyOf(node)) ?? null));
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
	return JSON.stringify([state?.tracks?.map(audio), audio(state?.master), widgetOf(node, "preset_applied")?.value ?? "{}", volumeOf(node).volume, stereoOf(node), fxKey(node), tracksOf(node).map((s) => s.sourceKey ?? null), speedPitchOf(node)]);
}
// The inputs of a prompt node whose value ComfyUI moves after queueing (control_after_generate): what ran was the value before.
const movedInputs = (graph) => (id) =>
	new Set((graph?.getNodeById?.(id)?.widgets ?? []).filter((w) => w.linkedWidgets?.some((l) => l.name === "control_after_generate")).map((w) => w.name));
const snapOf = (node, prompt) => ({ sources: JSON.stringify(tracksOf(node).map((s) => s.sourceKey ?? null)), presets: upstreamKey(node), upstream: upstreamSignature(prompt, keyOf(node), movedInputs(node.graph)), conversion: conversionKey(node), output: outputKey(node), measured: measuredNow(node) });

// --- the downstream outputs' freshness --------------------------------------------------------------------------------------------------------
// What the node's outputs carry, as one key: its audio settings and sources (editKey), the model and what the voices give it (inferenceKey),
// the Mixer rate. Never a cosmetic change (Collapse, LEVEL MATCH, colors, Loop, a playhead).
const outputKey = (node) => JSON.stringify([editKey(node), inferenceKey(node), mixerRate()]);
// workflow -> Map(node key -> the outputKey its downstream outputs last received | null: runs of it reached none yet), this page only. Set
// when an execution that ran them SUCCEEDED (a Pass Run, a Continue / Update outputs); a Generate (this node only), a Pause Run, a failed or
// interrupted one never set it. Unknown (a reload): nothing is claimed.
const deliveries = new WeakMap();
function deliveriesIn(workflow) {
	let map = deliveries.get(workflow);
	if (!map) deliveries.set(workflow, (map = new Map()));
	return map;
}

// An output node fed by this node, through any chain of nodes (a Continue / Update outputs runs those).
function feedsOutput(node) {
	const graph = node.graph;
	const seen = new Set([node.id]);
	const walk = [node];
	while (walk.length) {
		for (const out of walk.pop().outputs ?? []) {
			for (const id of out.links ?? []) {
				const link = graph?.links?.get?.(id) ?? graph?.links?.[id];
				const target = link && graph.getNodeById(link.target_id);
				if (!target || seen.has(target.id)) continue;
				if (isOutputClass(target.type)) return true;
				seen.add(target.id);
				walk.push(target);
			}
		}
	}
	return false;
}

// Do the downstream outputs hold something else than the node gives now? (false when unknown, or nothing downstream)
function outputsStale(node) {
	if (node.graph?.isRootGraph === false || !feedsOutput(node)) return false;
	const delivered = deliveries.get(activeWorkflow())?.get(keyOf(node)); // (no workflow yet, as while a graph is built: unknown)
	return delivered !== undefined && delivered !== outputKey(node);
}

// --- Generate (Pause only: a preview) / Update output (Pause and Pass) -------------------------------------------------------------------------
// Generate makes the Master of the settings of now (this node's run: the conversion reused when the voices did not change) and keeps it;
// Update output sends the settings of now downstream from the kept copy of a run (Continue's machinery: the internal Continue renders them,
// the copy's conversion reused, CosyVoice3 only when the voices changed) -- offered after any run that kept its copy, in Pause or Pass,
// while the outputs do not hold the settings of now. A result is the settings it was QUEUED with (the run's snap, a Continue's outputKey):
// an edit made while it ran leaves it out of date.
const madeWith = (entry) => (entry?.shown ? entry.shownOutput : entry?.snap?.output) ?? null;
function generated(node) {
	const made = madeWith(entryOf(node));
	return made !== null && made === outputKey(node);
}
const delivered = (node) => deliveries.get(activeWorkflow())?.get(keyOf(node)) === outputKey(node);
// The run whose kept copy Update output would deliver now, or null; deliverable: unless what follows needs a Pause Run (checkReach)
function offered(node) {
	const entry = entryOf(node);
	const st = node._ntvc;
	return !st.running && !st.generating && (entry?.active || entry?.kept) && !delivered(node) && feedsOutput(node) ? entry : null;
}
const deliverable = (node) => {
	const entry = offered(node);
	return entry && !entry.blocked ? entry : null;
};
const UPDATE_LABEL = "Update output";
const UPDATE_TITLE = "Update output: the node's settings of now go to the outputs after this node (converted again only if the voices changed)";

// Why the run's copy no longer stands for the graph (null: it does) -- what the browser can tell without building a prompt, beyond the
// settings `generated` compares (its sources and the Mixer rate are in outputKey).
function staleReason(node, entry) {
	if (entry.gone) return entry.gone;
	if (entry.upstreamChanged) return entry.upstreamChanged;
	const was = entry.snap?.presets;
	return was !== undefined && upstreamKey(node) !== was ? "A preset upstream changed since the run: run the workflow again." : null;
}

// The voices' sources since the held run (Update output renders the run's recorded voices: a source of now it cannot bring) -- what
// upstreamSignature() keys for every input but the FX Loaders (their chains of now are sent) and the model (brought fresh) -- as the reason
// Update output is unavailable, naming the input, the node and its changed inputs, and what to do instead; null: unchanged.
const FIELD_LABELS = { nexustools_edited_regions: "Manual regions" };
function sourceChange(node, entry, output) {
	const id = keyOf(node);
	if (!entry.snap?.upstream || !output[id]) return null;
	const brought = output[id].inputs?.[MODEL_INPUT] ? [MODEL_INPUT] : [];
	const change = upstreamChange(entry.snap.upstream, upstreamSignature(output, id, movedInputs(node.graph)), brought);
	if (!change) return null;
	const source = change.nodeId ? node.graph?.getNodeById(change.nodeId) : null;
	const name = source ? `${String(source.title || source.type).replace(/ - NexusTools$/, "")} #${source.id}` : change.classType ? `${change.classType} #${change.nodeId}` : "its link";
	const what = change.fields.length ? `${change.fields.map((f) => FIELD_LABELS[f] ?? f).join(", ")} changed` : "changed";
	const more = change.more ? ` (+${change.more} more node${change.more > 1 ? "s" : ""})` : "";
	const fix = currentGate(node) === "pause" ? "Generate, then Update output." : "Run the workflow again.";
	return `Update output unavailable — ${LABELS[change.input] ?? change.input} (${name}): ${what}${more} since the run. ${fix}`;
}

// The held results' source verdicts, after a graph change or a new result (never per frame): one graphToPrompt for every Voice Changer of the
// graph, a short while after the last change. The click checks again (continueMixer): this only decides what the button offers.
let sourceTimer = null;
function checkSourcesSoon() {
	clearTimeout(sourceTimer);
	sourceTimer = setTimeout(checkSources, 250);
}
async function checkSources() {
	const nodes = (app.graph?._nodes ?? []).filter((n) => n.type === NODE_CLASS && n._ntvc && entryOf(n)?.snap?.upstream);
	if (!nodes.length) return;
	let output;
	try {
		({ output } = await app.graphToPrompt());
	} catch {
		return; // unknown: the click decides
	}
	for (const node of nodes) {
		const entry = entryOf(node);
		if (!entry) continue;
		entry.upstreamChanged = sourceChange(node, entry, output);
		paintContinue(node);
		paintVolume(node); // Generate's line and button follow the verdict
	}
}

function nodeOnScreen(workflow, key) {
	if (workflow !== activeWorkflow() || !app.graph) return null;
	const node = app.graph.getNodeById(key);
	return node?._ntvc ? node : null;
}

// The Update output button (deliverable; "Updating…" and disabled while its delivery is on its way, disabled while the copy no longer stands
// for the graph) and the outputs' status line -- Generate's line speaks of the conversion. The button's content is rebuilt only when it
// changes: this runs after every canvas frame, and a frame between a press and its release (a pointer move is enough) replaced the span
// under the pointer -- the browser then sends no click at all (Update output needed four or five clicks).
function paintContinue(node) {
	const st = node._ntvc;
	const target = deliverable(node);
	const busy = [...continuations.values()].some((c) => c.workflow === activeWorkflow() && c.key === keyOf(node));
	const stale = target && staleReason(node, target);
	st.continueBtn.style.display = busy || target ? "" : "none";
	st.continueBtn.disabled = busy || !!stale;
	st.continueBtn.style.opacity = stale && !busy ? "0.45" : ""; // unavailable looks it (busy keeps its "Updating…" look)
	st.continueBtn.style.cursor = stale && !busy ? "not-allowed" : "pointer";
	paintReset(node); // (a delivery on its way: no Reset All)
	const label = busy ? "Updating…" : UPDATE_LABEL;
	if (st.continueBtn.dataset.label !== label) {
		st.continueBtn.dataset.label = label;
		const arrow = el("span", "display:inline-flex;margin-left:5px;"); // "Update output ▶": a visible gap before the arrow
		arrow.innerHTML = CONTINUE_ICON_SVG;
		st.continueBtn.replaceChildren(el("span", "", label), ...(busy ? [] : [arrow]));
	}
	st.continueBtn.title = stale || UPDATE_TITLE; // a disabled button says why
	let text = stale || (busy ? "Updating output…" : "");
	if (!text && !target && offered(node)?.blocked === NEEDS_RUN) text = NEEDS_RUN;
	if (!text && target?.failed) text = `Update output failed: ${target.failed} -- try again`;
	if (!text && target) text = (!generated(node) ? (reconverts(node) ? "Update output converts and applies the changes" : "Update output applies the changes") : target.active ? "Paused: Update output sends the generated Master on" : "Generated: Update output sends it on");
	const held = entryOf(node)?.held; // its last delivery, held back after it until those gates are continued too
	if (!text && held && !held.chain?.stale && held.gates.some((g) => !held.chain?.released.has(g))) text = held.text;
	const why = entryOf(node)?.result?.continue?.reason; // a run that kept no copy: Update output cannot work from it
	if (!text && outputsStale(node)) text = why ? `Outputs not up to date: run the workflow (${why})` : "Outputs not up to date: run the workflow";
	if (!text && st.failure) text = `Last run failed: ${st.failure}`;
	st.status.textContent = text;
	st.status.style.color = stale || (!busy && (target?.failed || (!target && st.failure))) ? COLORS.error : COLORS.dim;
	st.status.title = text;
}

function renderFooter(node) {
	paintContinue(node);
	refreshViews(node); // a waiting result is shown before a known source
	renderFxAreas(node);
}

// After each change (followSources, every write of the state): the button and the footer follow (an edit makes the generated Master out of
// date: `generated`). The gate stays as the user set it.
function watchContinue(node) {
	if (node._ntvc) paintContinue(node);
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

// Update output diagnostics (Issue A): the awaited step a failure came from, how long it had taken, and what the page saw meanwhile -- the
// server's websocket messages (a blocked server sends none), the same-origin requests that completed (paths only), the media elements still
// loading -- for the console. Passive: it sends nothing and says nothing when the Update output goes through.
function traceUpdate() {
	const t0 = performance.now();
	const socket = api.socket;
	const seen = { messages: 0, last: null, done: [] };
	const onMessage = () => { seen.messages++; seen.last = performance.now(); };
	socket?.addEventListener("message", onMessage);
	let observer = null;
	try {
		observer = new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.name.startsWith(location.origin)) seen.done.push(e); });
		observer.observe({ type: "resource" });
	} catch {
		observer = null; // (no PerformanceObserver: the rest still says enough)
	}
	const sec = (ms) => Math.round(ms / 100) / 10;
	return {
		step: "reading the graph",
		seconds: () => sec(performance.now() - t0),
		end() {
			socket?.removeEventListener("message", onMessage);
			observer?.disconnect();
		},
		report(e) {
			const now = performance.now();
			return {
				step: this.step,
				seconds: sec(now - t0),
				error: e ? `${e.name}: ${e.message}` : null,
				websocket: { state: socket?.readyState ?? null, messages: seen.messages, lastSecondsAgo: seen.last === null ? null : sec(now - seen.last) },
				completed: seen.done.map((r) => `${new URL(r.name).pathname} ${Math.round(r.duration)} ms`),
				mediaLoading: [...document.querySelectorAll("audio"), ...document.querySelectorAll("video")].filter((m) => m.networkState === 2).length, // NETWORK_LOADING
			};
		},
	};
}

async function continueMixer(node) {
	const pending = deliverable(node);
	if (!pending || continuingOf(node) || staleReason(node, pending)) return paintContinue(node); // a button painted for another tab (loadGraphData opens a new one) goes
	const id = String(node.id);
	// this node's settings now (the generated ones: deliverable), read before anything is awaited
	const inputs = { master_filename: pending.result.master.filename, state: widgetOf(node, "state").value, preset_applied: widgetOf(node, "preset_applied")?.value ?? "{}", fx: loadersNow(node), volume: widgetOf(node, "volume")?.value ?? "", sections: widgetOf(node, "sections")?.value ?? "" };
	const replayId = `${CONTINUE_PREFIX}${id}_${++continueSeq}`;
	const entry = { workflow: activeWorkflow(), key: keyOf(node), promptId: null, conversion: conversionKey(node), output: outputKey(node), measured: measuredNow(node) };
	const chain = chainOf(pending.promptId, entry.workflow); // the resume chain of the run it holds (nexustools_resume_context.js), or null
	pending.failed = null;
	const graph = node.graph;
	continuations.set(replayId, entry);
	paintContinue(node);
	const trace = traceUpdate();
	try {
		const { output, workflow } = await app.graphToPrompt();
		// checked again on the graph of now, whatever the button showed: a source Update output cannot bring refuses it
		pending.upstreamChanged = sourceChange(node, pending, output);
		if (pending.upstreamChanged) {
			toast("warn", pending.upstreamChanged);
			return finishContinue(replayId);
		}
		// the model is brought to every Continue (its loader is cached): the backend needs it to check the kept conversion's key
		const brought = output[id]?.inputs?.[MODEL_INPUT] ? [MODEL_INPUT] : [];
		trace.step = "checking the kept results and source files";
		const built = await buildResumed({
			chain,
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			replayNode: { id: replayId, class_type: CONTINUE_CLASS, inputs },
		});
		if (!built.ok) {
			if (built.violations) console.warn("[NexusTools] Voice Changer Continue refused: outside data after it:", built.violations);
			if (trace.seconds() >= 5) console.warn("[NexusTools] Update output refused after a slow check (a timed-out check reads as a refusal):", trace.report());
			const gate = built.code === "chain_changed" && built.gateId != null ? graph.getNodeById(built.gateId) : null; // the node continued earlier it refused
			toast("warn", uncheckedText(built, graph) ?? (gate ? `${gate.title || gate.type} (#${gate.id}) changed since its Continue, or its kept result is no longer available. Continue it again, or run the workflow again.` : (CONTINUE_REFUSED[built.code] ?? CONTINUE_REFUSED.targets_unavailable)));
			return finishContinue(replayId);
		}
		// the model: its loader (and what it reads) as the graph has it now, into the internal Continue
		for (const name of brought) {
			const link = output[id]?.inputs?.[name];
			const stack = [String(link[0])];
			while (stack.length) {
				const n = stack.pop();
				if (built.prompt[n] || !output[n]) continue;
				built.prompt[n] = structuredClone(output[n]);
				for (const v of Object.values(output[n].inputs ?? {})) if (Array.isArray(v) && v.length === 2) stack.push(String(v[0]));
			}
			inputs[name] = link;
		}
		// in its chain this node stands for the revision delivered now until it delivers another: an edit or a Generate after it is a draft and
		// leaves it as it is (nodes/voice_changer.py keeps that copy); only the copy gone (ComfyUI restarted) makes it unusable
		const delivered = `/view?${new URLSearchParams({ filename: inputs.master_filename, subfolder: "", type: "temp" })}`;
		noteContinue(built.prompt, {
			chain,
			gateId: id,
			entry: built.prompt[replayId],
			basePrompt: output,
			check: () => true,
			verify: async () => {
				const res = await api.fetchApi(delivered, { method: "HEAD", cache: "no-store" }); // (a timeout or a network failure throws: could not tell)
				if (res.ok || res.status === 404) return res.ok;
				throw new Error(`HTTP ${res.status}`);
			},
		});
		trace.step = "queueing (POST /prompt)";
		const answer = await api.queuePrompt(0, { output: built.prompt, workflow }, { partialExecutionTargets: built.targets });
		entry.promptId = answer?.prompt_id ?? null;
		if (succeededPrompts.has(entry.promptId)) deliveriesIn(entry.workflow).set(entry.key, entry.output); // it ran before the answer came
		// the first gate in Pause after this node that the delivery does not reach (a Mixer): the gates its chain has not continued hold it back
		const waiter = entry.promptId && Object.keys(output).find((n) => !built.prompt[n] && isPausedGate(output, workflow, n) && upstreamOf(output, n).has(id));
		const gates = waiter ? gatesHolding(output, workflow, new Set([id, ...(chain ? chain.released.keys() : [])]), waiter).map((g) => graph.getNodeById(g)).filter(Boolean) : [];
		const [held, action] = [shortNodeList([graph.getNodeById(waiter) ?? { type: waiter, id: waiter }]), gates.every((g) => g.type === NODE_CLASS) ? "Update output" : "Continue"];
		pending.held = gates.length ? { chain, gates: gates.map((g) => String(g.id)), text: `Delivered · ${held} waits for ${shortNodeList(gates)}` } : null;
		if (pending.held) toast("info", `Delivered. ${held} still waits for ${shortNodeList(gates)}: ${action} there brings the new audio to it.`);
		if (!entry.promptId || endedPrompts.has(entry.promptId)) finishContinue(replayId);
	} catch (e) {
		console.warn("[NexusTools] Update output failed:", trace.report(e));
		pending.failed = queueFailure(e, `the request (${trace.step}, ${trace.seconds()} s)`); // the status line reads "Update output failed: <this> -- try again"
		toast("error", `Update output failed: ${pending.failed}`);
		finishContinue(replayId);
	} finally {
		trace.end();
	}
}

// A Mixer track connected to this node since that Mixer's run (`promptId`) may take this node's audio from its kept copy of the same run, as
// Update output renders it, while its outputs hold it: the settings of now delivered, nothing before it changed (`output`: the prompt of now,
// checked as Update output checks it; without it, the last check's verdict). -> { entry (the internal Continue, prompt-ready with `output`),
// verify (async -> the copy is still there) } | null. Never a draft (an edit, a Generate), a held Pause run, another run's copy or one gone.
export function runDelivery(node, promptId, output = null) {
	const entry = entryOf(node);
	const st = node._ntvc;
	if (!st || st.running || st.generating || !entry?.kept || entry.promptId !== promptId || !delivered(node) || madeWith(entry) !== outputKey(node)) return null;
	if (staleReason(node, entry) || (output && sourceChange(node, entry, output))) return null;
	const id = keyOf(node);
	const model = output?.[id]?.inputs?.[MODEL_INPUT];
	const inputs = { master_filename: entry.result.master.filename, state: widgetOf(node, "state").value, preset_applied: widgetOf(node, "preset_applied")?.value ?? "{}", fx: loadersNow(node), volume: widgetOf(node, "volume")?.value ?? "", sections: widgetOf(node, "sections")?.value ?? "" };
	if (model) inputs[MODEL_INPUT] = model;
	const kept = `/view?${new URLSearchParams({ filename: inputs.master_filename, subfolder: "", type: "temp" })}`;
	return {
		entry: { class_type: CONTINUE_CLASS, inputs },
		verify: async () => {
			const res = await api.fetchApi(kept, { method: "HEAD", cache: "no-store" });
			if (res.ok || res.status === 404) return res.ok;
			throw new Error(`HTTP ${res.status}`);
		},
	};
}
// Does this node hold a run whose kept copy Update output can deliver (a Mixer track waiting for it says so)?
export const updateOffered = (node) => !!node._ntvc && !!offered(node);

// A result outside every resume chain (a Generate queued outside one): what follows this node may also need data from before it that only a
// Run keeps (a Speaker's, a video's). Asked once per result with continueMixer's own build (its click asks again): entry.blocked then says
// what to do instead of offering Update output. In a chain the click decides (its Speaker checkpoint joins the chain after this result).
const NEEDS_RUN = "Run the workflow: it stops at this Voice Changer, then Update output sends the Master on (what follows needs data from before it)";
async function checkReach(node, entry) {
	if (chainOf(entry.promptId, activeWorkflow())) return;
	const id = String(node.id);
	try {
		const { output, workflow } = await app.graphToPrompt();
		const built = await buildResumed({
			chain: null,
			fetchApi: (...a) => api.fetchApi(...a),
			prompt: output,
			speakerId: id,
			isOutput: isOutputClass,
			outputTypeOf: (origin, slot) => outputTypeIn(node.graph, origin, slot),
			planTargets: (p, passed = []) => computePauseTargets(p, workflow, new Set([id, ...passed]))?.targets ?? null,
			replayNode: { id: `${CONTINUE_PREFIX}check`, class_type: CONTINUE_CLASS, inputs: {} },
		});
		entry.blocked = built.ok || built.code !== "outside_data_dependency" ? null : NEEDS_RUN;
	} catch {
		entry.blocked = null; // unknown: the click decides
	}
	paintContinue(node);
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
api.addEventListener("executed", ({ detail }) => onMixerExecuted(detail));
installPauseQueue(app, api);
addPauseQueueParticipant({
	// what each root clone of an ordinary Run is queued with (a Continue's replay prompt holds none), in its own field of the run every
	// participant shares (the Mixer's fills run.mixers: one name for both made the later one erase the other's)
	prepare(args, run) {
		const prompt = args[1]?.output ?? {};
		run.voiceChangers = Object.keys(prompt).filter((id) => prompt[id]?.class_type === NODE_CLASS && !id.includes(":")).flatMap((id) => {
			const node = app.graph?.getNodeById?.(id);
			// upstream as the graph has it (run.basePrompt): a Continue's replay prompt holds replay nodes where the graph has the gates
			return node?._ntvc ? [[id, { ...snapOf(node, run.basePrompt ?? prompt), reaches: (!run.explicit || run.rerun) && prompt[id].inputs?.gate !== "pause" }]] : []; // (Generate: this node only; a Pass Regenerate reaches on)
		});
		// a Generate's own prompt (the first one queued after its click)
		run.generating = (run.explicit ? run.voiceChangers : []).map(([id]) => app.graph.getNodeById(id)).filter((node) => node._ntvc.generating && node._ntvc.generatePrompt === null);
		return args;
	},
	accepted(args, result, run) {
		for (const [id, snap] of run.voiceChangers ?? []) runSnaps.set(`${result?.prompt_id}|${id}`, snap);
		for (const node of run.generating ?? []) node._ntvc.generatePrompt = endedPrompts.has(result?.prompt_id) ? null : (result?.prompt_id ?? null); // (ended first: generate() ends it)
		if (succeededPrompts.has(result?.prompt_id)) noteDeliveries(result.prompt_id); // it ran before the answer came
		keepNewest(runSnaps, 64);
		const details = early.get(result?.prompt_id);
		early.delete(result?.prompt_id);
		for (const detail of details ?? []) onMixerExecuted(detail);
	},
});

function onMixerExecuted(detail) {
	const id = detail?.node == null ? null : String(detail.node);
	const result = detail?.output?.[UI_KEY]?.[0];
	if (!id || !result || id.startsWith(RESUME_PREFIX)) return; // a node continued earlier, replayed again for a later Continue: nothing new
	if (id.startsWith(CONTINUE_PREFIX)) {
		const entry = continuations.get(id);
		if (!entry) return;
		const wait = waitingIn(entry.workflow).get(entry.key);
		if (wait) Object.assign(wait, { shown: result, shownOutput: entry.output });
		const node = nodeOnScreen(entry.workflow, entry.key);
		noteConversion(result, entry.conversion, entry.measured);
		if (node) {
			adoptRun(node, result);
			showResult(node, result);
			rememberResult(node, { ...result, runKeys: node._ntvc.runKeys, conversionKey: entry.conversion, measured: entry.measured }); // a reload shows what Continue passed on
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
	if (gate) {
		waits.set(key, { promptId: detail.prompt_id, result, active: true, kept: true, snap });
		deliveriesIn(run.workflow).set(key, null); // this run held what follows again: nothing delivered for it yet, whatever an earlier run delivered
	} else if (!id.includes(":")) waits.set(key, { promptId: detail.prompt_id, result, active: false, kept: !!result.continue?.retained, snap });
	else waits.delete(key);
	const wait = waits.get(key);
	if (node && (wait?.active || wait?.kept)) checkReach(node, wait);
	if (wait?.snap?.upstream) checkSourcesSoon(); // the graph may have changed while it ran
	if (node) renderFooter(node);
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
		if (wait) wait.gone = String(detail.exception_message).trim().split("\n")[0].replace(/^Voice Changer - NexusTools: /, "");
	}
	const run = pausedRun(detail?.prompt_id);
	const node = detail?.node_id == null || (run && run.workflow !== activeWorkflow()) ? null : app.graph?.getNodeById(String(detail.node_id));
	if (node?.type !== NODE_CLASS || !node._ntvc) return;
	node._ntvc.failure = String(detail.exception_message ?? "error").trim().split("\n")[0].replace(/^Voice Changer - NexusTools: /, "");
	node._ntvc.failureKey = conversionKey(node); // Generate's status says it while the voices are those it failed with
	renderFooter(node);
});
// A prompt that succeeded: the downstream outputs of each node it ran them for hold what that node gave (a Run's snapshot, a Continue / Update
// outputs' settings); a node it ran alone (Generate, a Pause Run) only becomes known as not delivered yet.
function noteDeliveries(pid) {
	for (const c of continuations.values()) if (c.promptId === pid && c.workflow) deliveriesIn(c.workflow).set(c.key, c.output);
	const run = pausedRun(pid);
	if (!run?.workflow) return; // (queued with no workflow tab: nothing known)
	const map = deliveriesIn(run.workflow);
	for (const [k, snap] of runSnaps) {
		if (!k.startsWith(`${pid}|`)) continue;
		const key = k.slice(pid.length + 1);
		if (snap.reaches) map.set(key, snap.output);
		else if (!map.has(key)) map.set(key, null);
	}
	for (const node of app.graph?._nodes ?? []) {
		if (node.type !== NODE_CLASS || !node._ntvc) continue;
		paintContinue(node);
		paintVolume(node);
	}
}
for (const type of ["execution_success", "execution_error", "execution_interrupted"]) {
	api.addEventListener(type, ({ detail }) => {
		const pid = detail?.prompt_id;
		if (!pid) return;
		endedPrompts.set(pid, true);
		keepNewest(endedPrompts, 64);
		if (type === "execution_success") {
			succeededPrompts.set(pid, true);
			keepNewest(succeededPrompts, 64);
			noteDeliveries(pid);
		}
		for (const node of app.graph?._nodes ?? []) {
			const st = node.type === NODE_CLASS ? node._ntvc : null;
			if (!st || !(st.running || st.generatePrompt === pid)) continue;
			st.running = false;
			if (st.generatePrompt === pid) Object.assign(st, { generating: false, generatePrompt: null });
			paintVolume(node);
			paintContinue(node);
		}
		for (const [replayId, entry] of continuations) {
			if (entry.promptId !== pid) continue;
			// an Update output that did not deliver: said, and offered again
			const wait = type === "execution_success" ? null : waitingIn(entry.workflow).get(entry.key);
			if (wait) wait.failed = type === "execution_interrupted" ? "interrupted" : String(detail.exception_message ?? "error").trim().split("\n")[0];
			finishContinue(replayId);
		}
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
	title: "Voice Changer - NexusTools",
	graph: (root) => (subgraphPausedMixer(root) ? SUBGRAPH_REFUSED : null),
	prompt: (output) => (Object.entries(output).some(([id, n]) => id.includes(":") && n.class_type === NODE_CLASS && n.inputs?.gate === "pause") ? SUBGRAPH_REFUSED : null),
});

// --- the last result, across a page reload (Preview Audio's rule: per workflow path and node, in this browser only) ----------------------
const LAST_RESULTS = "NexusTools.VoiceChanger.lastResults";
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
	let result = null;
	try {
		result = JSON.parse(localStorage.getItem(LAST_RESULTS) || "{}")[lastKey(node)] ?? null;
	} catch (e) {
		return;
	}
	if (!result?.master?.filename) return;
	const clears = resultsCleared();
	const res = await api.fetchApi(`/view?filename=${encodeURIComponent(result.master.filename)}&type=temp&subfolder=`, { method: "HEAD" }).catch(() => null);
	if (!res?.ok || node._ntvc.result || clears !== resultsCleared()) return;
	if (result.conversionKey) noteConversion(result, result.conversionKey, result.measured);
	showResult(node, result, result.runKeys ?? undefined);
}

// Clear Results: what the Voice Changer shows of runs goes (its conversion, a Generate's draft, its wait and what its outputs were last given,
// its rendered Master, the remembered result); its settings and sources stay.
addResultsClearer(NODE_CLASS, (node, workflow) => {
	const st = node._ntvc;
	if (!st) return;
	if (transport?.node === node) stopTransport();
	if (node.graph?.isRootGraph !== false) for (const map of [waiting, deliveries]) map.get(workflow)?.delete(keyOf(node));
	forgetRemembered(LAST_RESULTS, lastKey(node));
	st.result = st.runKeys = st.effective = st.failure = st.liveChannels = st.rendered = null;
	vuInfoChanged(node, "master");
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
	key: `result:${file.type}/${file.subfolder ?? ""}/${file.filename}`,
	name: file.filename,
	url: viewURL(file),
	start: 0,
	end: null,
	meta: { channels: file.channels, rate: file.sample_rate },
});
const tracksOf = (node) => node._ntvc.strips.filter((s) => s.scope !== "master");

// Does the last run's audio still stand for each track's current source? (It was made from the sources the tracks had then.)
const runStillValid = (st, strip) => !!st.runKeys && st.runKeys[strip.scope] === strip.sourceKey;

// A Load Video's audio (knownAudio) at the Mixer rate: its samples as they come (no decoding), its waveform drawn from them.
const videoAudio = (url) => ({ url: `${url}&sample_rate=${mixerRate()}`, peaksAt: mixerRate() });

// A known source as one key: its file (a Load Video's: its audio's URL, every value it is cut by), slice and, cut by a Load Audio's regions, those
// regions and their timeline mode.
const sourceTag = (s) => `${s.url ?? s.name}|${s.start}|${s.end}${s.regions ? `|${JSON.stringify(s.regions)}|${s.mode}` : ""}`;

// The view a track shows now: { key, name, url, start, end, meta? } or null -- the track as it comes in (its Level and region are
// applied live: what it plays, the master): the paused run's audio > the last run's while its source is unchanged > its known source.
function wantedView(node, strip) {
	const st = node._ntvc;
	const pending = pendingOf(node);
	// the paused run's track while its source is the run's (one changed since is shown as it is now: Generate makes it again)
	if (pending && (!pending.snap || JSON.parse(pending.snap.sources)[strip.scope] === strip.sourceKey)) {
		const file = resultFile(pending.result, strip);
		return file ? resultView(file) : null;
	}
	const file = runStillValid(st, strip) ? resultFile(st.result, strip) : null;
	if (file) return resultView(file);
	const source = strip.source;
	return source ? { key: `source:${sourceTag(source)}${source.url ? `@${mixerRate()}` : ""}`, name: source.name, ...(source.url ? videoAudio(source.url) : { url: inputViewURL(source.name) }), start: source.start, end: source.end, regions: source.regions, mode: source.mode, source: true } : null;
}

function refreshViews(node) {
	const st = node._ntvc;
	if (!st) return;
	for (const strip of tracksOf(node)) {
		const view = wantedView(node, strip);
		if ((view?.key ?? null) !== (strip.view?.key ?? null)) showView(node, strip, view);
	}
	refreshMaster(node);
}

// The master's timeline now (masterSpan over the tracks shown, as soon as each is decoded): { ok, rate, segments } or null while a track is
// still decoding. `mode`: the master's timeline mode, or another one (what a switch would give).
function spanOf(node, mode = shownStrip(node, "master").timeline_mode) {
	const shown = masterSources(node);
	if (!shown.length || shown.some((s) => s.view?.samples?.rate !== mixerRate())) return null; // (decoded at an older Mixer rate: being decoded again)
	return masterSpan(shown.map((s) => ({ label: s.label, ...s.view.samples, regions: [], enabled: true, heard: true, mode: "full" })), mode, shownStrip(node, "master").regions);
}


// A track's own timeline (its FULL / TRIM / MERGE: its time -> its file's), once its samples are known (until then its waveform as it is).
function trackTimeline(node, strip) {
	const samples = strip.view?.samples;
	if (!samples) return timelineOf(1, [[0, durationOf(strip)]]);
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
	const st = node._ntvc;
	const master = st.strips.find((s) => s.scope === "master");
	const mode = shownStrip(node, "master").timeline_mode;
	const span = spanOf(node);
	st.spanReason = span && !span.ok ? span.reason : null;
	if (span?.ok) {
		const segments = timelineOf(span.rate, span.segments);
		const own = masterSources(node).map((s, i) => [s.scope, timelineOf(span.rate, span.tracks[i])]);
		const timeline = { segments, inputs: Object.fromEntries(own.map(([k, v]) => [k, compose(segments, v)])), tracks: Object.fromEntries(own.map(([k, v]) => [k, ownKey(v)])) };
		st.span = { mode, timeline, duration: segments.at(-1).end, rate: span.rate, length: span.length };
	}
	updatePreview(node);
	const view = st.preview?.view ?? null;
	if (view !== master.view) {
		master.view = view;
		master.wave = view?.wave ?? null;
		if (!view && master.playing) stopTransport();
		if (view && !master.playing) master.playhead = Math.min(master.playhead, view.wave.duration);
	}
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
// audio and the live source a Load Audio edit brings back): a region or mode edit upstream decodes nothing again.
function showView(node, strip, view) {
	if (strip.playing) stopTransport();
	strip.view?.request?.abort(); // an answer not received yet is of no use any more (a Load Video's: the server skips it)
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
		filePeaks(view.name, view.url, view.file, view.peaksAt)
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

// A view's samples at the Mixer Sample Rate: { rate, channels: [Float32Array ...] }, decoded once per view and rate (the rate changed: decoded
// again, never an older rate's samples taken for the new one's).
function decodedOf(view) {
	const rate = mixerRate();
	if (view.decodedRate !== rate) Object.assign(view, { decodedRate: rate, decoded: null, buffer: null, samples: null });
	if (view.decoded) return view.decoded;
	const pending = (view.decoded = (async () => {
		const buffer = await decodedAt(await (view.file ??= audioFile(view.url)), rate); // (the file decoded once per rate: shared, read only)
		const all = [...Array(buffer.numberOfChannels).keys()].map((c) => buffer.getChannelData(c));
		const [first, last] = selectionSamples(view.start, view.end ?? 0, rate, buffer.length);
		let channels = all.map((data) => data.subarray(first, last));
		if (view.regions) channels = effectiveTrack({ rate, channels, regions: view.regions, mode: view.mode }); // Load Audio's regions, as its run cuts them
		if (view.decodedRate === rate) view.samples = { rate, length: channels[0].length, channels: channels.length }; // what the master's timeline is made of (spanOf)
		return { rate, channels };
	})());
	// a failure is not kept: the next master build or playback of this view decodes again (decodedAt)
	pending.catch(() => view.decoded === pending && Object.assign(view, { decoded: null, buffer: null }));
	return pending;
}

// What a track strip plays and the master monitors: the same decoded samples as an AudioBuffer, once per view and rate.
function bufferOf(view) {
	if (view.buffer && view.decodedRate === mixerRate()) return view.buffer;
	view.buffer = decodedOf(view).then(({ rate, channels }) => {
		const buffer = new AudioBuffer({ length: Math.max(1, channels[0].length), numberOfChannels: channels.length, sampleRate: rate });
		channels.forEach((data, c) => buffer.copyToChannel(data, c));
		return buffer;
	});
	return view.buffer;
}

// Keeps st.preview = { key, view | null, reason | null, building, inputs } in step with what the tracks show, their Levels, regions, enabled
// switches and what the master hears of them (Mute / Solo): the whole bus (its FULL), what the master's regions are drawn on.
function updatePreview(node) {
	const st = node._ntvc;
	const shown = masterSources(node);
	const missing = shown.length ? null : conversionMissing(node); // (the last conversion stays shown when out of date)
	const key = missing ? `missing:${missing}` : `${mixerRate()}|${shown[0].view.key}`;
	if (st.preview?.key === key) return;
	if (missing) return void (st.preview = { key, view: null, reason: missing, building: false });
	const inputs = shown.map((s) => ({ label: s.label, view: s.view, levelDb: 0, pan: 0, regions: [], enabled: true, heard: true, mode: "full" }));
	st.preview = { key, view: st.preview?.view ?? null, reason: null, building: true, inputs };
	if (!st.previewBusy) buildPreview(node);
}

async function buildPreview(node) {
	const st = node._ntvc;
	const preview = st.preview;
	st.previewBusy = true;
	try {
		const decoded = await Promise.all(preview.inputs.map(({ view }) => decodedOf(view)));
		if (st.preview !== preview) return;
		const mix = previewMix(decoded.map((d, i) => ({ ...preview.inputs[i], ...d })));
		if (!mix.ok) {
			preview.view = null;
			preview.reason = mix.reason;
			preview.failed = true;
			return;
		}
		const wave = { peaks: peaksOf(mix.channels, mix.rate), duration: mix.channels[0].length / mix.rate, gain: 1 }; // drawn to scale
		preview.view = { key: `mix:${preview.key}`, name: "Master", mix: true, wave, meta: { channels: 2, rate: mix.rate } };
	} catch (e) {
		if (st.preview !== preview) return;
		preview.view = null;
		preview.reason = `Cannot show the conversion: ${e.message || String(e)}`;
		preview.failed = true;
	} finally {
		st.previewBusy = false;
		if (st.preview !== preview) {
			if (st.preview?.building) buildPreview(node); // a newer key came meanwhile: build it now
		} else {
			preview.building = false;
			// a track whose waveform failed while its audio is now decoded (the master mixed it): shown again
			if (preview.view) for (const s of tracksOf(node)) if (s.error && preview.inputs.some((input) => input.view === s.view)) showView(node, s, s.view);
			refreshMaster(node); // (a decode also completed the timeline: spanOf)
			redrawAll(node); // ... and the tracks' own: their info rows' TRIM / MERGE length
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
	if (fx !== node._ntvc.fxKey) {
		node._ntvc.fxKey = fx;
		syncTransport();
		paintLevelMatch(node); // an FX switched on / off: LEVEL MATCH says whether it can measure
	}
	warnFx(node);
	renderFxAreas(node);
	if (presets !== node._ntvc.presetsKey) {
		node._ntvc.presetsKey = presets;
		redrawAll(node);
		refreshMaster(node);
	}
	let changed = node._ntvc.viewRate !== mixerRate(); // (a Load Video's audio is asked at the Mixer rate: again at a new one -- also where the setting's
	// change event comes before its new value can be read: restartLiveAudio saw the older one)
	node._ntvc.viewRate = mixerRate();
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
	const conversion = conversionKey(node); // the model, a voice's section or Auto / Manual changed: the Master's conversion stands or not
	if (conversion !== node._ntvc.conversionSeen) {
		node._ntvc.conversionSeen = conversion;
		refreshMaster(node);
	}
	const output = outputKey(node); // anything a run gives changed (an FX Loader's edit too): Generate's state and LEVEL MATCH follow
	if (output !== node._ntvc.outputSeen) {
		node._ntvc.outputSeen = output;
		paintVolume(node);
	}
	watchContinue(node);
}

// A run's result: { tracks: [file | null x TRACKS], master: file, effective } -- with the track sources it was made from (runKeys; the ones of
// now for a result whose sources are not known).
function showResult(node, result, runKeys = tracksOf(node).map((s) => s.sourceKey)) {
	const st = node._ntvc;
	st.result = result;
	st.runKeys = runKeys;
	st.effective = result.effective ? stateFromWidget(JSON.stringify(result.effective)) : null; // a result remembered from an older schema migrates
	st.failure = null;
	st.liveChannels = null; // the result's own, compared sample by sample
	vuInfoChanged(node, "master");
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

const durationOf = (strip) => strip.wave?.duration || 0;

// A strip's regions in its state (a track's on its source, the master's on the bus).
const stateRegions = (node, scope) => shownStrip(node, scope).regions;

// An older workflow's master region (play_region, on the master's timeline) on the bus its waveform shows, or null.
function playRegionShown(node) {
	const r = shownStrip(node, "master").play_region;
	const segments = node._ntvc.span?.timeline.segments;
	return r && segments ? { start: toSource(segments, r.start), end: toSource(segments, r.end, true) } : null;
}

// The regions the mouse works on: the ones being dragged, else the state's that start within the audio (an edit stores these).
function regionsOf(node, strip) {
	return strip.ctl?.preview ?? stateRegions(node, strip.scope).filter((r) => r.start < durationOf(strip));
}

// Every redraw follows a change of what the strips show (a setting, a preset, a run): the nodes reading this Mixer's settings live (Load
// Preset - NexusTools in Save mode) are told, with the Mixer node as the event's detail.
export const MIXER_CHANGE_EVENT = "nexustools:voice-changer-change";
function redrawAll(node) {
	if (!node._ntvc) return;
	for (const strip of node._ntvc.strips) draw(node, strip);
	window.dispatchEvent(new CustomEvent(MIXER_CHANGE_EVENT, { detail: node }));
}

function draw(node, strip) {
	paintSpeedPitch(node, strip);
	if (strip.scope === "master") paintVolume(node); // (the gate colors may have changed)
	if (strip.stereoBtn) paintStereo(node, strip);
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
	const locked = autoLocked(node);
	if (locked) {
		strip.fader.disabled = strip.levelField.disabled = true;
		strip.fader.title = strip.levelField.title = `Level ${settings.level_db.toFixed(1)} dB -- ${AUTO_LOCKED}`;
	}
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
		if (locked) {
			strip.panInput.disabled = true;
			strip.panInput.title = `Pan ${formatPan(settings.pan)} -- ${AUTO_LOCKED}`;
		}
		strip.panInput.parentElement.style.opacity = strip.panInput.disabled ? "0.45" : "";
	}
	drawEq(node, strip, editable && !locked, color, locked ? AUTO_LOCKED : CONTROLLED);
	const envelope = settings.effects.envelope;
	const envOn = envelopeActive(envelope);
	paintEnvelopeButton(strip.envBtn, {
		open: strip.envBtn.dataset.on === "1",
		active: envOn,
		color,
		title: `Volume Envelope: show / hide its editor. ${envOn ? `Active (${envelope.position === "pre" ? "Pre-FX" : "Post-FX"}): it shapes this section's ${master ? "Master" : "output"} volume over time` : envelope ? (envelope.enabled ? "Flat at 0 dB: no effect" : "Bypassed: kept, not applied") : "Flat at 0 dB: no effect"}${locked ? ` -- ${AUTO_LOCKED}` : ""}`,
	});
	if (strip.env.el.style.display !== "none") strip.env.paint();
	const d = durationOf(strip);
	const regions = regionsOf(node, strip);
	// "Track 1 · Mono · 48 kHz · 31.000 s": the master bus is always stereo; an unknown part is left out
	const meta = strip.view?.meta ?? {};
	// the master's title says its timeline mode; a strip in TRIM / MERGE says its output's length after its time (its waveform and title stay
	// its source's -- the master's: the whole bus --, short enough for the preset socket labels beside it on the classic canvas; the whole of
	// it in the tooltip)
	const span = master ? node._ntvc.span : null;
	const out = !strip.wave || settings.timeline_mode === "full" ? null : master ? (span?.mode === settings.timeline_mode ? span.duration : null) : (trackTimeline(node, strip).at(-1)?.end ?? 0);
	// the title: its name, then the audio's channels symbol and rate (durations and mode: the info row)
	// the master: its channels as delivered (masterChannels) -- dual mono (2 identical channels) is one
	const audio = { channels: master ? masterChannels(node) : meta.channels, rate: meta.rate };
	const header = SECTION_HEADERS[strip.name] ?? LABELS[strip.name];
	const history = master && masterSources(node).length > 0 && !conversionFresh(node); // the last conversion, made from other voices than now's
	strip.label.replaceChildren(header, ...(audio.rate || audio.channels ? [" · ", audioMark(audio)] : []), ...(history ? [el("span", `color:${COLORS.warn};font-weight:400;`, " · last Generate")] : []));
	strip.label.title = (history ? "The last Generate's conversion, made from other settings than now's: Generate to convert again. " : "") + stripMeta(header, { ...audio, duration: d }) + (master ? ` (${stereoText(node)})` : "") +
		(out === null ? "" : `${MODE_LABELS[settings.timeline_mode]}: its output is ${formatSeconds(out)}`);
	const why = master && settings.timeline_mode !== "full" ? node._ntvc.spanReason : null; // e.g. Master regions past the end of the mix
	strip.showTime(strip.wave ? formatPosition(strip.playhead) : ""); // the position only: a fixed width (createStrip), nothing moves
	paintInfo(node, strip, { audio, duration: strip.wave ? d : 0, result: !strip.wave ? null : settings.timeline_mode === "full" ? d : out, mode: settings.timeline_mode, why, editable });
	const legacy = master ? playRegionShown(node) : null;
	const regionText = regions.map((r) => `Region ${formatTime(r.start)} – ${formatTime(r.end)}\n`).join("") +
		(legacy ? `Playback range of an older workflow ${formatTime(legacy.start)} – ${formatTime(legacy.end)}: Play plays it, the output keeps everything. Draw a region or Clear to replace it\n` : "");
	const sourceText = strip.view?.source
		? `The connected source, shown before a run (${strip.view.name})\n`
		: strip.view?.mix
			? "The converted voice (Original voice spoken with New voice's timbre), before the Master section, drawn to scale at the master Level\n"
			: "";
	cv.title = !strip.wave ? "" : sourceText + regionText + (editable ? "Click: play / stop. Drag the triangle: move the playhead (heard). Drag: draw, move or resize a region. Delete: the selected region" : `Click: play / stop. Drag the triangle: move the playhead. ${CONTROLLED}: the region is read-only here`);
	const preview = node._ntvc.preview;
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
							? "Loading the conversion…"
							: (preview?.reason ?? "Not converted yet: Generate"),
		error: !!strip.error || (master && !!preview?.failed && !strip.view),
	});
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
	for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvc) refreshViews(node); // (a Load Video's audio asked again at the new rate; another graph's: when shown)
	app.canvas?.setDirty(true, true);
}
window.addEventListener(MIXER_SAMPLE_RATE_EVENT, restartLiveAudio);
// a strip's time runs `t.speed` times as fast as the audio clock (its live Speed: livePace)
// (a loop scheduled ahead: the pass playing until it starts)
const positionOf = (t) => (t.t0 === null ? t.from : loopPending(t) ? t.before.from + (context.currentTime - t.before.t0) * t.speed : t.from + Math.max(0, context.currentTime - t.t0) * t.speed);
const loopPending = (t) => t.ahead === t.t0 && t.t0 !== null && context.currentTime < t.t0;
// the clock time a schedule starts at (a loop scheduled ahead: its start), and the strip's time there
const scheduleBase = (t) => Math.max(context.currentTime, t.t0 ?? 0);
const positionAt = (t, base) => (t.t0 === null ? t.from : t.from + (base - t.t0) * t.speed);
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
	if (node._ntvc.span) return node._ntvc.span.timeline;
	const d = durationOf(strip);
	const one = [{ start: 0, end: d, sourceStart: 0, sourceEnd: d }];
	return { segments: one, inputs: Object.fromEntries(masterSources(node).map((s) => [s.scope, one])), tracks: {} };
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
	const regions = shown.timeline_mode === "full" ? [] : shown.regions.map((r) => ({ start: fromSource(own, r.start), end: fromSource(own, r.end) })).filter((r) => r.end > r.start);
	const legacy = t.strip.scope === "master" ? shown.play_region : null;
	return regions.length || !legacy ? regions : [legacy];
}

// The Master's settings as this playback applies them: a rendered Master (masterRender) already holds its regions, EQ, FX and envelope --
// only its Level is left, a plain gain.
const masterOf = (t) => (t.rendered ? { ...shownStrip(t.node, "master"), regions: [], effects: {} } : shownStrip(t.node, "master"));

// The master's own regions on its bus: a track's region gate (regionGate) with the bus as its source (nodes/mixer.py: apply_regions on the
// bus) -- silent outside them in FULL and TRIM; no region: open.
function scheduleMask(t) {
	scheduleMasterEnvelope(t);
	const span = t.node._ntvc.span;
	if (!t.mask || !span) return;
	if (t.rendered) return void (t.mask.gain.cancelScheduledValues(0), (t.mask.gain.value = 1)); // (its render holds its regions and tails)
	regionGate(t, t.mask.gain, masterOf(t).regions, span.rate, span.length, t.timeline.segments);
	scheduleMasterActive(t);
}

// Where the master's FX add their noise (fxActive; nodes/mixer.py mix): its own regions on its bus, else where its inputs play (their
// active intervals) -- as its mask.
function scheduleMasterActive(t) {
	const span = t.node._ntvc.span;
	if (!t.fx || !span) return;
	const own = masterOf(t).regions;
	const on = own.length ? gateOn(own, span.rate, span.length, t.timeline.segments) : union([...t.inputs.values()].filter((i) => i.gate.gain.value > 0).flatMap((i) => i.on ?? []));
	fxActive(t, t.fx, on, 0, timelineEnd(t));
}

// A chain's added noise (scheduleActive) on intervals `on` of the strip's time; before where this playback started nothing plays. `offset`:
// how late its input hears the strip's time (a voice's time-pitch processor); `end`: where its owner's timeline ends.
function fxActive(t, chain, on, offset, end) {
	const played = on.map(([a, b]) => [Math.max(a, t.from), b]).filter(([a, b]) => b > a);
	const base = scheduleBase(t);
	scheduleActive(chain, played, positionAt(t, base), base + offset, t.t0 === null ? 0 : t.speed, (t.t0 ?? 0) > context.currentTime ? base + offset : null, end);
}

// What a track's Loop repeats when the Mixer strip has no region of its own: a FULL Load Audio's regions, first start to last end (a Load
// Video's audible part, the same on its frames), on the
// track's time (its source keeps its whole timeline, silent around them; TRIM / MERGE already cut theirs: their whole output). The source as
// known now -- the same after a run of it. The master loops its whole mix (its own region, if any).
function sourceLoopSpan(t) {
	const source = t.strip.scope === "master" ? null : t.strip.source;
	// (a Load Video's: what its outside_audio Mute leaves audible, on its run's frames -- audibleSpan)
	const span = source?.url ? audibleSpan(originOf(t.node.graph, inputOf(t.node, `track_${t.strip.scope + 1}`)?.link)?.node) : source?.regions?.length && source.mode === "full" ? { start: Math.min(...source.regions.map((r) => r.start)), end: Math.max(...source.regions.map((r) => r.end)) } : null;
	if (!span) return null;
	const own = piecesOf(t, t.strip.scope);
	return { start: fromSource(own, span.start), end: fromSource(own, span.end) };
}

// What a strip plays now: [{ scope, view, gain, regions, audible }] -- its own track for a track strip (audible: Enabled), every track shown
// for the master (audible: heard -- Enabled, Mute, Solo).
function liveInputs(node, strip) {
	if (strip.scope === "master" && transport?.strip === strip && transport.rendered) return [{ scope: RENDERED, view: masterRender(node, strip), gain: 1, regions: [], audible: true, enabled: true, pan: 0, eq: null, fx: null, fxOwn: false, instances: [], rate: mixerRate() }];
	if (strip.scope === "master") return masterSources(node).map((c) => ({ scope: c.scope, view: c.view, gain: 1, regions: [], audible: true, enabled: true, pan: 0, eq: null, fx: null, fxOwn: false, instances: [], rate: mixerRate() }));
	if (!strip.view) return [];
	const s = shownStrip(node, strip.scope);
	const fx = stripFx(node, strip.scope);
	return [{ scope: strip.scope, view: strip.view, gain: levelGain(s.level_db), regions: s.regions, audible: s.enabled, enabled: s.enabled, pan: s.pan, eq: s.effects.eq, fx: fx.chain, fxOwn: fx.own, instances: loaderFxOf(node, strip.scope)?.effects ?? [], rate: mixerRate(), envelope: s.effects.envelope ?? null }];
}

// The intervals a region gate opens, on the strip's time: the active samples of `regions` (activeSamples, the backend's samples) of a
// `length`-sample source at `rate`, placed through `segments` (its pieces).
function gateOn(regions, rate, length, segments) {
	const active = activeSamples(regions, rate, length).map(([a, b]) => [a / rate, b / rate]);
	return union(segments.flatMap((seg) => active.map(([a, b]) => [Math.max(a, seg.sourceStart), Math.min(b, seg.sourceEnd)]).filter(([a, b]) => b > a).map(([a, b]) => [seg.start + a - seg.sourceStart, seg.start + b - seg.sourceStart])));
}

// The region gate (a track's, the master's on its bus): gain `g` at 1 on gateOn's intervals, 0 elsewhere, from now on -> those intervals.
// `offset`: how late the audio reaches it (a voice's time-pitch processor before its mask): what is already on its way keeps its values.
function regionGate(t, g, regions, rate, length, segments, offset = 0) {
	const on = gateOn(regions, rate, length, segments);
	const base = scheduleBase(t);
	const pos = positionAt(t, base);
	const at = base + offset;
	g.cancelScheduledValues(replacedFrom(t, at, offset));
	g.setValueAtTime(on.some(([a, b]) => pos >= a && pos < b) ? 1 : 0, at);
	if (t.t0 === null) return on;
	for (const [a, b] of on) {
		if (a > pos) g.setValueAtTime(1, t.t0 + (a - t.from) / t.speed + offset);
		if (b > pos) g.setValueAtTime(0, t.t0 + (b - t.from) / t.speed + offset);
	}
	return on;
}

// An input's regions (regionGate on its source), and its EQ's output stopping where its audio stops: nodes/mixer.py's track_N ends there,
// its filters' tail with it.
function scheduleRegion(t, input) {
	const offset = fxLate(t, input); // its time-pitch processing, before its mask
	// (a rendered Master holds its regions and its tails: open all along)
	input.on = input.scope === RENDERED ? (input.mask.gain.value = 1, [[0, Infinity]]) : regionGate(t, input.mask.gain, input.regions, input.buffer.sampleRate, input.buffer.length, piecesOf(t, input.scope), offset);
	fxActive(t, input.fx, input.on, offset, piecesOf(t, input.scope).at(-1)?.end ?? Infinity); // its FX add their noise there (its chain's input: after its mask)
	scheduleMasterActive(t);
	const base = scheduleBase(t);
	const pos = positionAt(t, base);
	const end = input.scope === RENDERED ? Infinity : (piecesOf(t, input.scope).at(-1)?.end ?? 0);
	const post = input.post.gain;
	const at = base + offset;
	post.cancelScheduledValues(replacedFrom(t, at, offset));
	post.setValueAtTime(pos < end ? 1 : 0, at);
	if (t.t0 !== null && end > pos && end < Infinity) post.setValueAtTime(0, t.t0 + (end - t.from) / t.speed + offset);
	scheduleTailEnd(t, input, end, offset);
	scheduleEnvelope(t, input);
}

// A section whose effects ring on past its timeline's end, without Extend (its track_N output: mixer.py's track, apply_fx_chain keeps the
// timeline): its sound fades out over its last LOOP_END_FADE_SEC (apply_fx_chain's 10 ms), as late as its FX output, nothing of the tail
// after it. With Extend: its FX output open (the tail is the section's).
const LOOP_END_FADE_SEC = 0.01;
function scheduleTailEnd(t, input, end, offset) {
	const g = input.fxOut.gain;
	const now = context.currentTime;
	const from = Math.max(now, (t.t0 ?? 0) + offset);
	g.cancelScheduledValues(replacedFrom(t, from, offset));
	g.setValueAtTime(1, from);
	if (t.t0 === null || end === Infinity || !chainRings(input.fx, context.sampleRate) || chainTail(input.fx, context.sampleRate)) return;
	const stop = t.t0 + (end - t.from) / t.speed + offset + (input.fx.latency ?? 0) / context.sampleRate;
	// (from where this schedule starts: a fade that would begin before it -- a pass starting at its end -- would overlap the one already there)
	if (stop <= from) return void g.setValueAtTime(0, from);
	if (stop - LOOP_END_FADE_SEC <= from) return void g.linearRampToValueAtTime(0, stop); // (already inside it: down from where it is)
	g.setValueCurveAtTime(LOOP_END_FADE, stop - LOOP_END_FADE_SEC, LOOP_END_FADE_SEC);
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
	const key = env ? JSON.stringify([env.points, t.t0, t.from, t.speed, offset, segments, scale]) : "";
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
	const pos = (tau) => (t.t0 === null ? t.from : t.from + Math.max(0, tau - offset - t.t0) * t.speed);
	const sourceOf = (x) => toSource(segments, x) * scale;
	if (t.t0 === null) return void param.setValueAtTime(envelopeGainAt(line, sourceOf(t.from)), now);
	const span = Math.max(0, ((segments.at(-1)?.end ?? 0) - pos(now)) / t.speed) + offset + 0.05;
	const count = Math.min(1 << 20, Math.max(2, Math.ceil(span / ENVELOPE_STEP_SEC) + 1));
	param.setValueCurveAtTime(scheduledGains(line, { count, start: now, step: span / (count - 1), pos, sourceOf }), now, span);
}

// An envelope's owner leaving the graph: its drivers stopped (a ConstantSourceNode plays until stopped), its nodes out of the graph.
function releaseEnvelope(owner) {
	for (const { drive } of Object.values(owner.envKeys)) drive.stop();
	owner.envPre?.disconnect();
	owner.envPost?.disconnect();
}

// The envelope nodes are in a graph only while an envelope is active there (a neutral or bypassed one: the path as it was, node for node).
// A section's input: Pre-FX level -> envPre -> mask (its source as it plays: before its regions, EQ and FX), Post-FX fxOut -> envPost ->
// its Pan / gate (a mono track's meter after it). The master: Pre-FX bus -> envPre -> its regions gate, Post-FX out (its Level) -> envPost
// -> its Speed / Pitch (the time-pitch processor) or the speakers, and its meter (a gain after its Level is its Level after it).
function wireEnvelope(input) {
	const want = envelopeActive(input.envelope) ? input.envelope.position : null;
	if (want === input.envWired) return;
	const after = input.pan ?? input.gate;
	const tap = input.stereo ? null : input.meter?.tap; // (a stereo track's meter reads its panner)
	if (input.envWired === "pre") (input.level.disconnect(), input.envPre.disconnect(), input.level.connect(input.mask));
	if (input.envWired === "post") (input.fxOut.disconnect(), input.envPost.disconnect(), input.fxOut.connect(after), tap && input.fxOut.connect(tap));
	if (want === "pre") (input.level.disconnect(), input.level.connect(input.envPre).connect(input.mask));
	if (want === "post") (input.fxOut.disconnect(), input.fxOut.connect(input.envPost).connect(after), tap && input.envPost.connect(tap));
	input.envWired = want;
}
function wireMasterEnvelope(t, want) {
	if (want === t.envWired) return;
	const after = t.timePitch ?? context.destination;
	if (t.envWired === "pre") (t.bus.disconnect(), t.envPre.disconnect(), t.bus.connect(t.mask));
	if (t.envWired === "post") (t.out.disconnect(), t.envPost.disconnect(), t.out.connect(after), t.out.connect(t.tap));
	if (want === "pre") (t.bus.disconnect(), t.bus.connect(t.envPre).connect(t.mask));
	if (want === "post") (t.out.disconnect(), t.out.connect(t.envPost).connect(after), t.envPost.connect(t.tap));
	t.envWired = want;
}

// A section's envelope on its input: on its source seconds (its pieces on the strip's time; its Speed is the strip's clock); its audio
// reaches envPre after its time-pitch processor (a voice's), envPost after its FX too (their latency followed).
function scheduleEnvelope(t, input) {
	const env = envelopeActive(input.envelope) ? input.envelope : null;
	wireEnvelope(input);
	const rate = context.sampleRate;
	const pieces = piecesOf(t, input.scope);
	const delay = input.head ? t.pitchDelay : 0;
	automate(t, input.envPre, env?.position === "pre" ? env : null, pieces, 1, delay / rate, input.envKeys, "pre");
	automate(t, input.envPost, env?.position === "post" ? env : null, pieces, 1, (delay + (input.fx.latency ?? 0)) / rate, input.envKeys, "post");
}

// The master's envelope, on its bus seconds -- the conversion's (its segments): Pre-FX on the bus (the inputs' alignment followed), Post-FX
// after its FX chain and Level (its FX latency too; its Speed / Pitch after it).
function scheduleMasterEnvelope(t) {
	if (!t.envPre) return;
	const raw = masterOf(t).effects.envelope;
	const env = envelopeActive(raw) ? raw : null;
	wireMasterEnvelope(t, env?.position ?? null);
	const rate = context.sampleRate;
	const align = t.alignTotal / rate;
	automate(t, t.envPre, env?.position === "pre" ? env : null, t.timeline.segments, 1, align, t.envKeys, "pre");
	automate(t, t.envPost, env?.position === "post" ? env : null, t.timeline.segments, 1, align + (t.fx?.latency ?? 0) / rate, t.envKeys, "post");
}

// An input's sources from position `pos`: one per piece still ahead, started on the audio clock where the piece begins; the last one plays
// on to the buffer's end (the tick stops or loops at the timeline's end, the mask silences what is not active; a timeline that grows keeps it
// going); `snippet`: only that long from now (the triangle's preview). Played at the strip's Speed (playbackRate; the strip's time -> the audio
// clock: / t.speed). `ahead`: the pieces still to start only, the playing ones kept (respeed).
function startSource(t, input, pos, snippet, ahead = false) {
	const now = scheduleBase(t); // (a loop or a start scheduled ahead: from its start)
	if (!ahead) {
		for (const source of input.sources) (source.stop(now), (source.onended = () => source.disconnect()));
		input.sources = [];
	}
	const pieces = piecesOf(t, input.scope);
	for (const seg of pieces) {
		if (seg.end <= pos || (ahead && seg.start <= pos)) continue;
		const lead = Math.max(0, seg.start - pos);
		if (snippet && lead >= snippet) break;
		const offset = seg.sourceStart + Math.max(0, pos - seg.start);
		if (offset >= input.buffer.duration) continue;
		const length = Math.min(seg === pieces.at(-1) ? Infinity : seg.sourceEnd - offset, snippet ? snippet - lead : Infinity);
		const source = context.createBufferSource();
		source.buffer = input.buffer;
		source.playbackRate.value = t.speed;
		source.connect(input.head ?? input.level);
		source.at = now + lead / t.speed; // (its length is in buffer seconds: the Speed does not change it)
		if (length === Infinity) source.start(source.at, offset);
		else source.start(source.at, offset, length);
		input.sources.push(source);
	}
}

// Every source from `pos`, now (a seek); `snippet`: only that long (the triangle's audible preview). A jump in a playback (not its first
// start: its nodes are new) resets every stateful effect and empties the alignment delays: nothing heard before the jump comes out after it.
// The next pass of a Playback Loop, scheduled on the audio clock at `when` (where the pass playing ends, after its Extend tail): the playing
// sources stop there, the new ones start there, the alignment delays run on -- one continuous stream, no timer in between. A chain forgets
// what it heard (its reset) when the new pass reaches it; one with a latency still plays the last pass's end then: it plays on, nothing of
// either pass dropped (the Mixer's rule).
function loopAt(t, pos, when) {
	t.before = { from: t.from, t0: t.t0 }; // (the pass playing until `when`: positionOf)
	t.from = pos;
	t.t0 = when;
	t.held = null;
	t.ahead = when;
	for (const input of t.inputs.values()) {
		for (const source of input.sources) source.stop(when);
		input.sources = [];
		startSource(t, input, pos, 0);
		scheduleRegion(t, input);
		if (!input.fx.latency) resetFx(input.fx, when + fxLate(t, input), pos);
	}
	scheduleMask(t);
	if (t.fx && !t.fx.latency) resetFx(t.fx, when, pos - t.alignTotal / context.sampleRate); // (the inputs reach it that late)
}

// how late a section's audio reaches its mask and FX after its source: its time-pitch processor
const fxLate = (t, input) => (input.head ? t.pitchDelay : 0) / context.sampleRate;

// (START_AHEAD_SEC: the Mixer's -- every source and every effect's reset on the same sample)
const START_AHEAD_SEC = 0.03;
function seekTransport(t, pos, snippet = 0) {
	const jump = t.t0 !== null;
	t.held = null;
	t.from = pos;
	t.t0 = context.currentTime + START_AHEAD_SEC;
	for (const input of t.inputs.values()) {
		startSource(t, input, pos, snippet);
		scheduleRegion(t, input);
		resetFx(input.fx, t.t0 + fxLate(t, input), pos); // (a first start too: an effect that follows the timeline starts from `pos`)
		if (jump && input.alignSamples) renewAlign(t, input);
	}
	scheduleMask(t);
	if (t.fx) resetFx(t.fx, t.t0, pos - t.alignTotal / context.sampleRate);
}

// --- live Speed / Pitch (the `sections` widget, see SPEED_PITCH) ----------------------------------------------------------------------------------
// The playing strip's Speed and Pitch (its section's own, nexustools_vc_time_pitch.js): its sources at playbackRate = speed (the tempo -- and
// the pitch with it), then the time-pitch processor at the end of the playback, ratio = pitch / speed (WSOLA + resampling: the pitch put back,
// then moved by Pitch). Neutral: the processor gives its input back, `latency` late.
function livePace(node, strip) {
	const { speed, pitch_semitones: semitones } = speedPitchOf(node)[SECTION_ROLE[strip.name]];
	return { speed, ratio: 2 ** (semitones / 12) / speed };
}

// A Speed moved while playing: the playing sources glide to it in place, what is still to start is scheduled again on the new clock, the
// region gates follow -- nothing restarts, the position stays.
function respeed(t, speed) {
	if (t.speed === speed) return;
	const now = context.currentTime;
	if (t.t0 !== null) (t.from = positionOf(t)), (t.t0 = now);
	t.speed = speed;
	for (const input of t.inputs.values()) {
		input.sources = input.sources.filter((source) => source.at <= now || (source.stop(), source.disconnect(), false));
		for (const source of input.sources) source.playbackRate.setValueAtTime(speed, now);
		if (t.t0 !== null && !t.scrub) startSource(t, input, t.from, 0, true);
		scheduleRegion(t, input);
	}
	scheduleMask(t);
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
	const { total, delays } = alignDelays(inputs.map((input) => ({ reserved: chainLatency(input.instances, rate), running: input.fx.latency })));
	t.alignTotal = total;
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
	const keeps = (k) => next.inputs[k].length === 1 && t.timeline.inputs[k].length === 1 && Math.abs(toSource(next.inputs[k], pos) - toSource(t.timeline.inputs[k], was)) < 1e-9;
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
	if (strip.scope === "master" && t.rendered !== rendersMaster(node)) return void startTransport(node, strip, { from: shownOf(t, positionOf(t)), withRegion: t.withRegion }); // (paced <-> not: another graph, from here)
	const pace = livePace(node, strip);
	respeed(t, pace.speed);
	t.timePitch?.parameters.get("ratio").setValueAtTime(pace.ratio, context.currentTime);
	if (t.timePitch) t.pitchDelay = timePitchDelay(pace.ratio, context.sampleRate);
	const next = renderedTimeline(t.rendered, timelineFor(node, strip));
	if (JSON.stringify(next) !== JSON.stringify(t.timeline)) retime(t, next);
	t.out.gain.value = strip.scope === "master" ? levelGain(masterOf(t).level_db) : 1;
	scheduleMask(t);
	if (t.eqChain) syncChain(t.eqChain, masterOf(t).effects.eq, mixerRate());
	if (t.fx) {
		const fx = t.rendered ? { chain: null, own: false } : stripFx(node, "master");
		syncFx(t.fx, fx.chain, fx.own);
		scheduleMasterActive(t);
	}
	const wanted = liveInputs(node, strip);
	for (const [scope, input] of t.inputs) {
		if (wanted.some((w) => w.scope === scope && (w.view === input.view || scope === RENDERED))) continue; // (a render plays on until the next one is ready)
		dropInput(t, scope);
	}
	for (const w of wanted) {
		const input = t.inputs.get(w.scope);
		if (input?.view === w.view) {
			input.level.gain.value = w.gain;
			if (input.pan) input.pan.pan.value = w.pan;
			input.gate.gain.value = w.audible ? 1 : 0;
			if (input.meter) input.meter.tap.gain.value = w.enabled ? 1 : 0;
			syncChain(input.eq, w.eq, w.rate);
			syncFx(input.fx, w.fx, w.fxOwn);
			input.instances = w.instances;
			input.regions = w.regions;
			input.envelope = w.envelope;
			scheduleRegion(t, input);
			continue;
		}
		bufferOf(w.view).then((buffer) => {
			const now = liveInputs(node, strip).find((x) => x.scope === w.scope && x.view === w.view); // as it is once decoded
			if (transport !== t || t.inputs.get(w.scope)?.view === w.view || !now) return;
			if (t.inputs.has(w.scope)) dropInput(t, w.scope); // (the render it replaces, at this very position)
			// Pan (nodes/mixer.py pan_gains, StereoPannerNode's own law): a stereo track's is in its output; a mono track keeps its one channel
			// and its Pan places it at the master's entry (the panner's law for a mono input; center: equal power) -- its own playback has none
			const stereo = buffer.numberOfChannels === 2;
			const pan = stereo || strip.scope === "master" ? context.createStereoPanner() : null;
			// level -> regions (mask) -> its EQ -> post -> its FX chain (POC) -> fxOut -> Pan -> Mute / Solo (gate) -> (its alignment delay) -> the bus
			// (nodes/mixer.py: Level, regions, timeline, EQ, FX, Pan)
			const added = { scope: w.scope, view: w.view, buffer, regions: now.regions, instances: now.instances, level: context.createGain(), mask: context.createGain(), post: context.createGain(), fxOut: context.createGain(), pan, gate: context.createGain(), align: null, sources: [], envelope: now.envelope, envPre: context.createGain(), envPost: context.createGain(), envKeys: {}, envWired: null, stereo, head: t.head }; // (its envelope's nodes: wireEnvelope; head: a voice's time-pitch processor)
			added.level.gain.value = now.gain;
			added.head?.connect(added.level);
			if (pan) pan.pan.value = now.pan;
			added.gate.gain.value = now.audible ? 1 : 0;
			added.level.connect(added.mask);
			added.eq = eqChain(added.mask, added.post);
			syncChain(added.eq, now.eq, now.rate);
			added.fx = fxChain(added.post, added.fxOut);
			added.fx.channels = buffer.numberOfChannels === 1 ? 1 : 2; // a mono track's effects stay mono
			syncFx(added.fx, now.fx, now.fxOwn);
			(pan ? added.fxOut.connect(pan) : added.fxOut).connect(added.gate).connect(t.bus);
			const own = node._ntvc.strips.find((s) => s.scope === w.scope); // (none for the Master's conversion: the Master's meter reads its output)
			added.meter = own ? meterOf(own) : null;
			if (own) {
				added.meter.tap.gain.value = now.enabled ? 1 : 0;
				(stereo ? pan : added.fxOut).connect(added.meter.tap); // the track as its output has it (after its FX)
			}
			t.inputs.set(w.scope, added);
			alignInputs(t, added);
			if (t.t0 !== null && !t.scrub) startSource(t, added, positionOf(t));
			scheduleRegion(t, added);
		}, (e) => console.warn("[NexusTools] Voice Changer: cannot play a track:", e));
	}
	alignInputs(t);
}

// An input out of the playback: its sources stopped, its nodes out of the graph.
function dropInput(t, scope) {
	const input = t.inputs.get(scope);
	for (const source of input.sources) (source.stop(), source.disconnect());
	input.head?.disconnect(input.level);
	input.level.disconnect();
	releaseEnvelope(input);
	releaseChain(input.eq);
	releaseFx(input.fx);
	input.fxOut.disconnect();
	input.pan?.disconnect();
	input.align?.disconnect();
	t.inputs.delete(scope);
}

export function stopTransport() {
	startSeq++;
	const t = transport;
	if (!t) return;
	transport = null;
	clearTimeout(t.timer);
	cancelAnimationFrame(t.raf);
	for (const input of t.inputs.values()) {
		for (const source of input.sources) (source.stop(), source.disconnect());
		releaseEnvelope(input);
		releaseChain(input.eq);
		releaseFx(input.fx);
		input.fxOut.disconnect();
		input.pan?.disconnect();
		input.align?.disconnect();
	}
	t.bus.disconnect();
	t.mask?.disconnect();
	releaseEnvelope(t);
	if (t.eqChain) releaseChain(t.eqChain);
	if (t.fx) releaseFx(t.fx);
	t.out.disconnect();
	t.timePitch?.disconnect();
	for (const strip of t.node._ntvc.strips) showMeter(t.node, strip, null);
	t.strip.playing = false;
	draw(t.node, t.strip);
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

// --- the Master at its Speed / Pitch (nodes/voice_changer.py _master: the Mixer's master on the conversion -- envelope Pre-FX, regions and
// timeline, EQ, FX, envelope Post-FX, Level -- THEN apply_speed / apply_pitch) ----------------------------------------------------------------
// Live, Speed is the sources' rate: what follows them hears the voice faster and higher until the time-pitch processor. So a paced Master
// plays a render of its chain at its own pace (this playback's own graph functions, on an OfflineAudioContext: the same regions, noise,
// envelope and FX, their tails and latency), through the time-pitch processor only: its EQ and FX (a Roger Beep, an echo, a reverb) hear
// what the run's do, and its Speed / Pitch change all of it, as the run's. Its Level stays live (a plain gain). Neutral: the live chain.
const RENDERED = "rendered";
const rendersMaster = (node) => {
	const pace = speedPitchOf(node).master;
	return (pace.speed !== 1 || pace.pitch_semitones !== 0) && masterSources(node).length > 0 && !!node._ntvc.span;
};
// a rendered Master's timeline: the master's (its playhead), its one input the render on the strip's time
function renderedTimeline(rendered, timeline) {
	if (!rendered) return timeline;
	const end = timeline.segments.at(-1)?.end ?? 0;
	return { ...timeline, inputs: { [RENDERED]: [{ start: 0, end, sourceStart: 0, sourceEnd: end }] } };
}
// The render as a view (bufferOf), made once per what it holds -- the conversion, the Mixer rate, the Master's timeline, regions, EQ, FX and
// envelope as they run; a change while playing renders again (syncTransport swaps it in).
function masterRender(node, strip) {
	const st = node._ntvc;
	const { level_db, loop, play_region, ...m } = shownStrip(node, "master");
	const key = JSON.stringify([masterSources(node)[0]?.view.key, mixerRate(), timelineFor(node, strip), m, stripFx(node, "master").chain]);
	if (st.rendered?.key !== key) st.rendered = { key, view: { key: `${RENDERED}:${key}`, decodedRate: mixerRate(), buffer: renderMaster(node, strip) } };
	return st.rendered.view;
}
async function renderMaster(node, strip) {
	const [conversion] = masterSources(node);
	const input = await bufferOf(conversion.view);
	const rate = input.sampleRate;
	const fx = stripFx(node, "master");
	const timeline = timelineFor(node, strip);
	const end = timeline.segments.at(-1)?.end ?? 0;
	const room = Math.ceil((end + chainTail(fx.chain, rate)) * rate) + chainLatency(fx.chain?.effects, rate); // (every latency: at most)
	const off = new OfflineAudioContext(2, Math.max(1, room), rate);
	if ((fx.chain?.effects ?? []).some((e) => FX_EFFECTS[e.id]?.live.module)) await fxModulesReady(off);
	const live = context;
	let chain;
	context = off; // (the playback's graph functions build on `context`: here, the render's)
	try {
		const stereo = () => Object.assign(off.createGain(), { channelCount: 2, channelCountMode: "explicit", channelInterpretation: "speakers" });
		const [bus, mask, fxIn, out] = [stereo(), stereo(), stereo(), stereo()];
		bus.connect(mask);
		out.connect(off.destination);
		const pieces = timeline.inputs[conversion.scope] ?? [];
		const t = { node, strip, from: 0, t0: 0, speed: 1, alignTotal: 0, timeline, inputs: new Map([[conversion.scope, { gate: { gain: { value: 1 } }, on: gateOn([], rate, input.length, pieces) }]]),
			bus, mask, envPre: stereo(), envPost: stereo(), envKeys: {}, envWired: null, tap: off.createGain(), eqChain: eqChain(mask, fxIn), fx: fxChain(fxIn, out), out, timePitch: null };
		syncChain(t.eqChain, shownStrip(node, "master").effects.eq, rate);
		syncFx(t.fx, fx.chain, fx.own);
		for (const seg of pieces) {
			const source = off.createBufferSource();
			source.buffer = input;
			source.connect(bus);
			if (seg === pieces.at(-1)) source.start(seg.start, seg.sourceStart);
			else source.start(seg.start, seg.sourceStart, seg.sourceEnd - seg.sourceStart);
		}
		scheduleMask(t); // its envelope, regions and the noise of its FX, as live
		chain = t.fx;
	} finally {
		context = live;
	}
	const rendered = await off.startRendering();
	const n = Math.max(1, rendered.length - chain.latency);
	const buffer = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate });
	for (let c = 0; c < 2; c++) buffer.copyToChannel(rendered.getChannelData(c).subarray(chain.latency, chain.latency + n), c); // (its latency removed)
	return buffer;
}

// Play (playPlan, on the strip's time): with regions, the first one's start to the last one's end -- once, or over and over with Loop --
// whatever the playhead; without one, from the playhead to the end (Loop: the whole timeline over and over). A track plays its OUTPUT (its
// FULL / TRIM / MERGE). `from` (the waveform's time: a track's source): from there instead; `withRegion: false` (a click on the waveform)
// ignores the strip's regions: to the end (Loop: the whole timeline). `scrub`: for the triangle, silent until it moves. The plan is read
// again on every tick: Loop, the regions or the timeline may change while it plays.
async function startTransport(node, strip, { from = null, withRegion = true, scrub = null } = {}) {
	if (!strip.wave) return;
	stopTransport();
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
	const withPitch = await timePitchReady(ctx, "Voice Changer"); // (false: Speed plays as plain varispeed)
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
	const pace = livePace(node, strip);
	const timePitch = withPitch ? new AudioWorkletNode(ctx, TIME_PITCH_PROCESSOR, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] }) : null;
	timePitch?.parameters.get("ratio").setValueAtTime(pace.ratio, ctx.currentTime);
	// a voice's Speed / Pitch on its input, before its Level, regions, EQ and FX (nodes/mixer.py _effective: its track_N); the Master's after
	// its Level (nodes/voice_changer.py _master)
	const head = strip.scope === "master" ? null : timePitch;
	(timePitch && !head ? out.connect(timePitch) : out).connect(ctx.destination);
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
	const rendered = strip.scope === "master" && rendersMaster(node);
	const t = (transport = { node, strip, withRegion, from: 0, t0: null, speed: pace.speed, alignTotal: 0, timePitch, head, rendered, pitchDelay: timePitch ? timePitchDelay(pace.ratio, ctx.sampleRate) : 0, timeline: renderedTimeline(rendered, timelineFor(node, strip)), inputs: new Map(), bus, mask, envPre, envPost, envKeys: {}, envWired: null, tap: strip.scope === "master" ? meterOf(strip).tap : null, eqChain: fxIn && eqChain(mask, fxIn), fx: fxIn && fxChain(fxIn, out), out, timer: 0, raf: 0, scrub });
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
	seekTransport(t, t.from);
	const tick = () => {
		if (transport !== t) return;
		if (!t.scrub) {
			let pos = positionOf(t);
			const { to, loopFrom } = t.held ?? plan(pos); // (a pass heard to its end before the next: its end and loop start, kept meanwhile)
			// what is heard now played `late` ago: the inputs' FX latency and the master's FX chain (Radio Events reads 0.35 s ahead) -- the
			// playhead shows what is heard; the end waits until what played is heard, then the Extend tails: a section's (its track_N output:
			// mixer._effective) or the master's (_master: the Mixer's master)
			const late = ((t.alignTotal + (t.fx?.latency ?? 0) + t.pitchDelay) / context.sampleRate) * t.speed; // (+ the time-pitch processor's delay)
			const tracksTail = Math.max(0, ...[...t.inputs.values()].map((input) => chainTail(input.fx, context.sampleRate)));
			const rendered = t.rendered ? chainTail(stripFx(node, "master").chain, context.sampleRate) : 0; // (a rendered Master's tail: in its own seconds)
			const tail = (tracksTail + chainTail(t.fx, context.sampleRate)) * t.speed + rendered;
			// the next pass scheduled on the audio clock where this one ends, after its Extend tail -- never when a timer happens to come; the
			// latency delays both passes alike, so the loop waits for none of it
			const restart = to + tail;
			const pending = loopPending(t);
			if (!pending && loopFrom !== null && pos < restart - 1e-3 && pos >= restart - LOOP_AHEAD_SEC * t.speed) loopAt(t, loopFrom, t.t0 + (restart - t.from) / t.speed);
			if (!pending && !loopPending(t) && pos >= to - 1e-3) {
				if (loopFrom === null && pos >= to + late + tail - 1e-3) {
					strip.playhead = shownOf(t, to);
					return stopTransport();
				}
				if (loopFrom !== null) {
					// a pass is played whole, its tail too, before the next: a jump earlier would reset the effects and drop what they still hold
					t.held ??= { to, loopFrom };
					if (pos >= restart - 1e-3) {
						t.held = null;
						seekTransport(t, loopFrom);
						pos = loopFrom;
					}
				}
			}
			const heardLate = late + (context.outputLatency || 0) * t.speed; // (what the speakers play now: the device's output latency too)
			// (a pass looped to is heard `heardLate` after it starts: until then, the end of the one before)
			const looped = t.ahead === t.t0 && pos - heardLate < t.from;
			const heard = looped ? Math.min(t.before.from + (context.currentTime - t.before.t0) * t.speed - heardLate, to) : Math.min(Math.max(t.from, pos - heardLate), to);
			strip.playhead = shownOf(t, heard);
			draw(node, strip);
		}
		t.timer = setTimeout(tick, 16);
	};
	tick();
}

// The triangle (`pos`: the waveform's time): each position heard briefly; the release plays on from there if the strip was playing, else stops.
const LOOP_AHEAD_SEC = 0.1; // how early the next pass of a loop is scheduled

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
	for (const strip of t.node._ntvc.strips) {
		const m = strip.meterNodes;
		if (!m) continue;
		m.analysers.forEach((a, c) => a.getFloatTimeDomainData(m.data[c]));
		if (strip.scope === "master") followMasterChannels(t.node, m.data);
		showMeter(t.node, strip, meterLevels(m.data), m.data);
	}
	t.raf = requestAnimationFrame(() => readMeters(t));
}

// The Master's channels: the last result's (nodes/voice_changer.py _master_channels: its two channels compared sample by sample), raised to
// stereo while it plays as soon as one sample differs between its channels -- edits are heard before a run, and a stereo FX (a reverb) makes
// a centred conversion stereo; one silent channel beside an active one differs too. A playback never lowers it: identical or silent
// passages say nothing, the next result decides again.
const masterChannels = (node) => node._ntvc.liveChannels ?? node._ntvc.result?.master_channels ?? null;
function followMasterChannels(node, [l, r]) {
	if (masterChannels(node) === 2 || l.every((v, i) => v === r[i])) return;
	node._ntvc.liveChannels = 2;
	vuInfoChanged(node, "master");
	draw(node, node._ntvc.strips.find((s) => s.scope === "master"));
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
	const strip = node._ntvc.strips.find((s) => s.scope === scope);
	return { label: LABELS[stripName(scope)], channels: scope === "master" ? masterChannels(node) : (strip?.view?.meta?.channels ?? null) };
}

export function subscribeVu(node, scope, listener, onInfo = null) {
	const add = (map, fn) => {
		if (!map.has(scope)) map.set(scope, new Set());
		map.get(scope).add(fn);
	};
	const listeners = (node._ntvc.vu ??= new Map());
	const infos = (node._ntvc.vuInfo ??= new Map());
	add(listeners, listener);
	if (onInfo) add(infos, onInfo);
	return () => {
		listeners.get(scope).delete(listener);
		infos.get(scope)?.delete(onInfo);
	};
}

function vuInfoChanged(node, scope) {
	for (const onInfo of node._ntvc?.vuInfo?.get(scope) ?? []) onInfo();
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

// The sections' preset sockets, in and out, show their section's name (SECTION_SOCKET_LABELS): labels only, as labelVu's.
function labelSections(node) {
	for (const slot of [...(node.inputs ?? []), ...(node.outputs ?? [])]) if (SECTION_SOCKET_LABELS[slot.name]) slot.label = SECTION_SOCKET_LABELS[slot.name];
}

// a strip's meter painted, and handed to the meter nodes that show it (`data`: its channels' samples, measured only for them)
function showMeter(node, strip, levels, data = null) {
	const channels = (data ?? []).map((d) => meterLevels([d]));
	paintSectionMeter(strip, levels, strip.scope === "master" && masterChannels(node) === 2 ? channels : null); // a stereo Master: L and R
	const listeners = node._ntvc.vu?.get(strip.scope);
	if (!listeners?.size) return;
	const shown = levels && { ...levels, channels };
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
// New voice's Collapse / Expand: its band rows only (title, the collapse button, its socket gutters) -- display only, nothing it plays,
// runs or saves in its state changes; its regions, playhead and open areas come back as they were.
function toggleCollapse(node, strip) {
	setCollapsed(node, { [strip.name]: !readSettings(node).collapsed[strip.name] });
}

// `which`: { section name: collapsed } -- a button, Collapse All / Expand All, the Section Visibility settings
function setCollapsed(node, which) {
	const settings = readSettings(node);
	Object.assign(settings.collapsed, which);
	writeSettings(node, settings);
	applyLayout(node, true);
	tracker()?.checkState?.();
}
const allCollapsed = (node) => COLLAPSIBLE.every((name) => readSettings(node).collapsed[name]) && !readSettings(node).level_match; // LEVEL MATCH too

function togglePanel(node, strip, which) {
	const settings = readSettings(node);
	settings.open[strip.name][which] = !settings.open[strip.name][which];
	writeSettings(node, settings);
	applyLayout(node, true);
	tracker()?.checkState?.();
}

// A track that lost its AUDIO source is a new, unused track slot -- unless its route is given back at once (a Reroute put in its way, the
// link made again): its own strip back to the factory one (regions, Loop, Level, Pan, Enabled, Mute, Solo, timeline, effects: what the run
// reads), its areas closed, its meter off the graph (its waveform and its playback went with its source: followSources). A connected track
// preset stays connected and decides it as before.
function resetTrack(node, scope) {
	if (!node._ntvc || !node.graph) return; // (a Mixer being deleted loses its links too)
	const strip = node._ntvc.strips.find((s) => s.scope === scope);
	const settings = readSettings(node);
	settings.open[strip.name] = { eq: false, fx: false, env: false };
	writeSettings(node, settings);
	releaseMeter(strip);
	showMeter(node, strip, null);
	strip.playhead = 0;
	const applied = { ...presetApplied(node) };
	delete applied[strip.name]; // a strip as new: a preset still connected initializes it again
	setPresetApplied(node, applied);
	writeState(node, withStrip(baseState(node), scope, defaultStrip()));
	applyLayout(node, true);
}

// --- Level ---------------------------------------------------------------------------------------------------------------------------------

// --- Speed / Pitch (the `sections` widget: settings only, see SPEED_PITCH) ---------------------------------------------------------------------
function speedPitchOf(node) {
	let raw = {};
	try {
		raw = JSON.parse(widgetOf(node, "sections")?.value || "{}") ?? {};
	} catch {
		// unreadable: neutral everywhere (the run says why)
	}
	return Object.fromEntries(Object.values(SECTION_ROLE).map((role) => [role, Object.fromEntries(Object.values(SPEED_PITCH).map((c) => [c.key, typeof raw[role]?.[c.key] === "number" ? raw[role][c.key] : c.neutral]))]));
}

// A typed or dragged value: clamped to its range at its step; anything else: null.
function speedPitchValue(c, value) {
	const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof n !== "number" || !Number.isFinite(n)) return null;
	return Math.round(Math.min(c.range[1], Math.max(c.range[0], n)) / c.step) * c.step;
}

function setSpeedPitch(node, strip, c, value, commit) {
	if (autoLocked(node) || fieldsControlled(node)) return (strip.speedPitch[c === SPEED_PITCH.speed ? "speed" : "pitch"].range.dataset.editing = ""), paintSpeedPitch(node, strip);
	const v = speedPitchValue(c, value);
	const all = speedPitchOf(node);
	if (v !== null) all[SECTION_ROLE[strip.name]][c.key] = +v.toFixed(c.digits);
	const w = widgetOf(node, "sections");
	if (w && v !== null) w.value = JSON.stringify(all);
	redrawAll(node); // the row, Generate's status and LEVEL MATCH (a Speed changes what a run gives)
	watchContinue(node);
	syncTransport(); // heard at once if this section plays
	if (commit) tracker()?.checkState?.();
}

function speedPitchRow(node, strip) {
	const row = el("div", `display:flex;align-items:center;gap:4px;flex:none;height:18px;margin:3px 0 ${SPEED_PITCH_GAP}px;padding:0 4px;pointer-events:auto;white-space:nowrap;overflow:hidden;color:${COLORS.dim};`);
	row.title = "Speed and Pitch of this section: heard live while it plays and applied by Generate and the outputs (Speed keeps the pitch, Pitch keeps the duration and moves the voice's formants with it).";
	const ui = { row };
	for (const [name, c] of Object.entries(SPEED_PITCH)) {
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
		field.style.cssText = `flex:none;box-sizing:border-box;width:46px;height:16px;padding:0 2px;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};text-align:right;`;
		for (const e of [range, field]) {
			e.addEventListener("pointerdown", (ev) => ev.stopPropagation()); // never a node drag
			e.addEventListener("keydown", (ev) => ev.stopPropagation()); // its keys are never the graph's
		}
		range.addEventListener("input", () => ((range.dataset.editing = "1"), setSpeedPitch(node, strip, c, range.value, false)));
		range.addEventListener("change", () => ((range.dataset.editing = ""), setSpeedPitch(node, strip, c, range.value, true)));
		range.addEventListener("dblclick", (ev) => (ev.stopPropagation(), setSpeedPitch(node, strip, c, c.neutral, true)));
		field.addEventListener("change", () => setSpeedPitch(node, strip, c, field.value, true));
		field.addEventListener("keydown", (ev) => ev.key === "Enter" && field.blur());
		row.append(el("span", `flex:none;font-weight:600;color:${COLORS.text};${name === "pitch" ? "margin-left:8px;" : ""}`, c.label), range, field, el("span", "flex:none;", c.unit));
		ui[name] = { range, field };
	}
	return ui;
}

function paintSpeedPitch(node, strip) {
	const values = speedPitchOf(node)[SECTION_ROLE[strip.name]];
	const color = colorOf(node, strip.scope);
	const set = fieldsControlled(node);
	const locked = autoLocked(node) || set;
	for (const [name, c] of Object.entries(SPEED_PITCH)) {
		const { range, field } = strip.speedPitch[name];
		const v = values[c.key];
		range.style.accentColor = color;
		range.disabled = field.disabled = locked;
		if (range.dataset.editing !== "1") range.value = String(v);
		if (document.activeElement !== field) field.value = v.toFixed(c.digits);
		const use = name === "speed" ? "Heard live while this section plays, applied by Generate and the outputs" : "Heard live while this section plays, applied by Generate and the outputs (it moves the formants too: the voice's character changes)";
		range.title = field.title = `${c.label}: ${v.toFixed(c.digits)} ${c.unit} (${c.range[0]} .. ${c.range[1]}; neutral ${c.neutral}). ${set ? CONTROLLED : locked ? AUTO_LOCKED : `Double click the slider: ${c.neutral}`}. ${use}`;
	}
}

// --- the info row under each waveform: Start / End of the selected region | the audio | what its mode makes of it ------------------------
// Start / End follow the Speaker's numeric region editor (speaker_diarization_waveform.js applyNumericEdit / commitEditorField): seconds
// typed as "12.5", ".5" or "1,5"; Enter applies (and keeps the field), Escape restores, leaving the field applies; a value past a
// neighbour or the audio's end is clamped there (amber border, said in its tooltip), Start at or past End (and End before Start) is
// refused (red border): the regions never change for an invalid edit. The edit is the waveform's own resize (resizeRegion), stored as a
// drag is. No region selected (or the strip set by its preset): both fields empty and disabled. Auto keeps them: regions are not
// "manual editing".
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
		input.dataset.nexustoolsVoiceChangerRegion = which;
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
// mode, why (the reason it is not known), editable }.
function paintInfo(node, strip, info) {
	const ui = strip.info;
	const { channels, rate } = info.audio;
	ui.center.textContent = `${channels ? channelsLabel(channels) : "—"} · ${rate ? formatRate(rate) : "—"} · Src: ${info.duration ? formatSec(info.duration) : "—"}`;
	ui.center.title = "Src: the source's length, before its regions";
	ui.result.textContent = `${info.mode.toUpperCase()}: ${info.result === null ? "—" : formatSec(info.result)}`;
	ui.result.title = info.why ?? `What ${info.mode.toUpperCase()} makes of the source (Speed / Pitch: not applied yet)`;
	const region = info.editable ? regionsOf(node, strip)[strip.ctl?.selected ?? -1] : null;
	for (const which of ["start", "end"]) {
		const input = ui[which];
		input.disabled = !region;
		input.style.opacity = region ? "" : "0.5";
		const text = region ? region[which].toFixed(2) : "";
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

// The typed region shown before its commit, as a drag shows it (liveTimeField) -> the edited edge's seconds, or null (refused: unchanged)
function previewRegionField(node, strip, which, text) {
	const shown = strip.ctl.preview;
	strip.ctl.preview = null; // the edit is made on the stored regions
	const edit = editedRegions(regionsOf(node, strip), strip.ctl.selected ?? -1, which, text, durationOf(strip));
	strip.ctl.preview = edit.regions ?? shown;
	draw(node, strip);
	return edit.regions ? edit.regions[strip.ctl.selected][which] : null;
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
	const edit = editedRegions(regions, strip.ctl?.selected ?? -1, which, text, durationOf(strip));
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
	const rounded = edit.regions.map((r) => ({ start: Math.round(r.start * 1e6) / 1e6, end: Math.round(r.end * 1e6) / 1e6 }));
	writeState(node, withStrip(baseState(node), strip.scope, strip.scope === "master" ? { regions: rounded, play_region: null } : { regions: rounded }));
	input.value = input.dataset.shown; // the stored region (the redraw leaves a focused field alone)
	tracker()?.checkState?.();
}

// --- Auto / Manual and Generate (the `volume` widget, see VOLUME_MODES) -----------------------------------------------------------------------
function volumeOf(node) {
	let raw = {};
	try {
		raw = JSON.parse(widgetOf(node, "volume")?.value || "{}") ?? {};
	} catch {
		// unreadable: the defaults (the run says why)
	}
	// an older workflow's manual_gain_db: kept as it is, never shown; "stereo" kept when it is one of STEREO_MODES (setVolume rewrites the widget)
	return { volume: VOLUME_MODES.includes(raw.volume) ? raw.volume : "Auto", ...(typeof raw.manual_gain_db === "number" ? { manual_gain_db: raw.manual_gain_db } : {}),
		...(STEREO_MODES.includes(raw.stereo) ? { stereo: raw.stereo } : {}) };
}
const stereoOf = (node) => volumeOf(node).stereo ?? STEREO_DEFAULT;

// What the shown Master's Stereo Position did (the last result's conversion.stereo.result: "placed", "center", "mono", "dual mono", "no
// speech"); before any result: "center" for Center, null for Preserve Original (Original voice's channels are known by the run)
function stereoResult(node) {
	const r = node._ntvc.result?.conversion?.stereo?.result;
	return r ?? (stereoOf(node) === "Center" ? "center" : null);
}
const STEREO_TEXT = Object.freeze({
	placed: "Stereo Position: Preserve Original -- placed where Original voice is, left / right, over time (its position, not its reverb or stereo effects)",
	center: "Stereo Position: Center -- output as dual mono (2 identical channels)",
	mono: "Stereo Position: Preserve Original -- Original voice is mono: output as dual mono (2 identical channels)",
	"dual mono": "Stereo Position: Preserve Original -- Original voice is dual mono: output as dual mono (2 identical channels)",
	"no speech": "Stereo Position: Preserve Original -- no speech in Original voice to place: output as dual mono (2 identical channels)",
});
const stereoText = (node) => STEREO_TEXT[stereoResult(node)] ?? "Stereo Position: Preserve Original -- follows Original voice's left / right position once converted (a mono or dual-mono voice stays centred)";

// Auto: this section's EQ, FX, Speed, Pitch and Level read-only (shown, kept)
const autoLocked = (node) => volumeOf(node).volume === "Auto";

// A strip's fields Auto locks (read-only, applied as set): Reset All leaves them as they are in Auto. Regions, timelines, Loop stay editable.
const AUTO_LOCKED_FIELDS = ["level_db", "pan", "effects"];
const autoFields = (strip) => Object.fromEntries(AUTO_LOCKED_FIELDS.filter((k) => k in strip).map((k) => [k, strip[k]]));

// --- the conversion (see MODEL_INPUT) -------------------------------------------------------------------------------------------------------
// What CosyVoice3 receives, as one key: the model (its loader and choice) and each voice -- its source and what its section does to it
// before the model (nodes/voice_changer.py _sections: voice_changer_sections.render reads Level, regions, FULL / TRIM / MERGE, an EQ
// that is on and not neutral, an FX chain with an effect on, its Speed and Pitch). Never Pan, Loop, Auto /
// Manual as such or the Mixer rate: they do not change the model's input (the backend's own key is the exact samples). `levels` false: without
// the voices' Levels (measuredNow).
function inferenceKey(node, levels = true) {
	const loader = originOf(node.graph, inputOf(node, MODEL_INPUT)?.link)?.node;
	const links = [MODEL_INPUT, ...TRACK_SCOPES.map(stripName)].map((name) => inputOf(node, name)?.link ?? null);
	const voices = TRACK_SCOPES.map((i) => {
		const s = shownStrip(node, i);
		const eq = s.effects.eq;
		const fx = stripFx(node, i).chain;
		return [node._ntvc.strips.find((t) => t.scope === i)?.sourceKey ?? null, s.regions, s.timeline_mode, levels ? s.level_db : null,
			eq?.enabled && (eq.preamp_db || eq.bands_db.some((g) => g)) ? eq : null, fx?.effects.some((e) => e.enabled) ? fx : null, speedPitchOf(node)[SECTION_ROLE[stripName(i)]]];
	});
	return JSON.stringify([links, loader ? [loader.id, loader.widgets?.map((w) => w.value)] : null, voices]);
}
// What turns the conversion into the Master's input (master_in): Auto levels it (auto_volume), at the Mixer rate, at its Stereo Position.
const deliveryKey = (node) => JSON.stringify([volumeOf(node).volume, mixerRate(), stereoOf(node)]);
const conversionKey = (node) => JSON.stringify([inferenceKey(node), deliveryKey(node)]);

// a result's master_in file name -> the conversionKey it was queued with (a reload: the remembered result's); measuredWith: -> what its
// delivered Master was measured with (measuredNow)
const conversionKeys = new Map();
const measuredWith = new Map();
function noteConversion(result, key, measured) {
	if (!result?.master_in) return;
	conversionKeys.set(result.master_in.filename, key);
	keepNewest(conversionKeys, 64);
	if (!measured) return;
	measuredWith.set(result.master_in.filename, measured);
	keepNewest(measuredWith, 64);
}

// What the delivered Master is measured from (nodes/voice_changer.py _level_match), as one key -- the model's input without the voices'
// Levels, the delivery, the Master section as it runs (regions, timeline, EQ; its FX chain; its Speed / Pitch) -- and apart
// the three Levels as they run, each with its chain's final Gain (trailingGain): scalars LEVEL MATCH follows live (levelMatchNow).
function measuredNow(node) {
	const m = shownStrip(node, "master");
	const gain = trailingGain(stripFx(node, "master").chain);
	const levels = Object.fromEntries(TRACK_SCOPES.map((i) => [stripName(i), shownStrip(node, i).level_db + trailingGain(stripFx(node, i).chain).db]));
	return { master: JSON.stringify([inferenceKey(node, false), deliveryKey(node), { ...m, level_db: undefined, loop: undefined, play_region: undefined }, gain.rest, speedPitchOf(node).master]), level: m.level_db + gain.db, levels };
}

// A chain's enabled Gain effects after its last other enabled effect -- a plain gain at its end, exact on any level, added like a Level (a
// Gain before a compressor, a limiter... changes what they do: part of `rest`, measured by a run) -- and the enabled effects before them.
function trailingGain(chain) {
	const on = fxOn(chain);
	let i = on.length;
	while (i && on[i - 1].id === "test_gain") i--;
	return { db: on.slice(i).reduce((sum, e) => sum + e.params.gain_db, 0), rest: on.slice(0, i) };
}


// The Master's input: [CONVERTED with its view] -- the last result's conversion, kept until another run replaces it (made from other voices
// than now's: conversionFresh false, said on the Master's title and Generate's status) --, else [].
function masterSources(node) {
	const st = node._ntvc;
	const file = st.result?.master_in;
	if (!file) return [];
	if (st.converted?.file !== file) st.converted = { ...CONVERTED, file, view: resultView(file) };
	return [st.converted];
}

// Does the last result's conversion stand for the voices of now?
function conversionFresh(node) {
	const file = node._ntvc.result?.master_in;
	return !!file && conversionKeys.get(file.filename) === conversionKey(node);
}

// Why the Master is empty (null: it has its conversion)
function conversionMissing(node) {
	if (!linked(node, MODEL_INPUT)) return "Connect a Voice Changer Model Loader";
	if (!TRACK_SCOPES.every((i) => linked(node, stripName(i)))) return "Connect New voice and Original voice";
	return conversionFresh(node) ? null : outOfDate(node);
}

// Does CosyVoice3 run again for the Master of now? Not when the model input is the kept conversion's (only the Master, Auto / Manual or the
// Mixer rate changed): it is rendered again from it.
function reconverts(node) {
	const file = node._ntvc.result?.master_in;
	try {
		return JSON.parse(conversionKeys.get(file?.filename) ?? "null")?.[0] !== inferenceKey(node);
	} catch {
		return true; // an unreadable key
	}
}

// What makes the Master of now: Update output when it can (it converts again itself), else Generate (Pause) or a Run -- a source changed,
// no copy kept, or what follows needs a Run.
function outOfDate(node) {
	const target = deliverable(node);
	if (target && !staleReason(node, target)) return reconverts(node) ? "Edited (new conversion needed)" : "Edited (no new conversion)";
	const action = currentGate(node) === "pause" ? "Generate" : "run the workflow";
	if (!node._ntvc.result?.master_in) return `Not converted yet: ${action}`;
	if (target?.upstreamChanged) return `Source changed: ${action}`;
	return reconverts(node) ? `Out of date: ${action}` : `Out of date: ${action} (no new conversion)`;
}

// The Master toolbar's Stereo Position toggle: Preserve Original lit in the Master's color, Center neutral (toggleStyle); the open Settings
// panel's unsaved choice is shown (previewStereo) until its Save or Cancel.
function paintStereo(node, strip) {
	const b = strip.stereoBtn;
	const mode = node._ntvc.previewStereo ?? stereoOf(node);
	if (b.dataset.mode !== mode) {
		b.dataset.mode = mode;
		b.innerHTML = STEREO_ICONS[mode];
	}
	toggleStyle(b, mode === "Preserve Original", colorOf(node, "master"));
	b.setAttribute("aria-pressed", String(mode === "Preserve Original"));
	b.title = STEREO_TITLES[mode];
}

// One click: the other Stereo Position, written at once (an open Settings panel follows: its select and draft).
function toggleStereo(node) {
	const next = (node._ntvc.previewStereo ?? stereoOf(node)) === "Center" ? "Preserve Original" : "Center";
	node._ntvc.previewStereo = null;
	const panel = node._ntvc.stereoPanel;
	if (panel) panel.select.value = panel.draft.stereo = next;
	setVolume(node, { stereo: next });
}

function setVolume(node, fields) {
	if (fieldsControlled(node)) return toast("warn", `Auto / Manual and Stereo Position: ${CONTROLLED.toLowerCase()}.`);
	const w = widgetOf(node, "volume");
	if (w) w.value = JSON.stringify({ ...volumeOf(node), ...fields });
	redrawAll(node); // every section's controls locked / unlocked (paintVolume with the master's)
	refreshMaster(node); // the master waveform (Auto levels the conversion)
	syncTransport(); // ... and what plays, at once
	renderFxAreas(node);
	tracker()?.checkState?.();
}

const hoverable = (b) => {
	b.addEventListener("pointerenter", () => !b.disabled && (b.style.filter = "brightness(1.15)"));
	b.addEventListener("pointerleave", () => (b.style.filter = ""));
};

function volumeRows(node, outputsStatus) {
	const box = el("div", "display:flex;flex-direction:column;gap:4px;flex:none;padding:4px 0;pointer-events:auto;");
	const modeRow = el("div", `display:flex;justify-content:center;height:${CONTROL_ROW_H}px;`);
	const segmented = el("div", `flex:none;display:flex;width:50%;height:${CONTROL_ROW_H}px;box-sizing:border-box;border:1px solid ${GATE_BORDER};border-radius:5px;overflow:hidden;`);
	const modes = VOLUME_MODES.map((mode, i) => {
		const b = button("", "", `flex:1 1 0;height:100%;min-width:0;gap:5px;border:0;border-radius:0;${i ? `border-left:1px solid ${GATE_BORDER};` : ""}`);
		const icon = el("span", "display:inline-flex;");
		icon.innerHTML = VOLUME_ICONS[mode];
		b.append(icon, el("span", "white-space:nowrap;", mode));
		b.addEventListener("click", () => setVolume(node, { volume: mode }));
		hoverable(b);
		segmented.append(b);
		return b;
	});
	modeRow.append(segmented);
	const line = `flex:none;height:${STATUS_LINE_H}px;line-height:${STATUS_LINE_H}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;color:${COLORS.dim};`;
	const generateStatus = el("div", line); // the conversion's
	outputsStatus.style.cssText = line; // the outputs' (paintContinue)
	const collapseAll = collapseAllButton(`height:${CONTROL_ROW_H}px;`, () => {
		const collapse = !allCollapsed(node);
		const settings = readSettings(node);
		settings.level_match = !collapse; // LEVEL MATCH with the three sections
		writeSettings(node, settings);
		setCollapsed(node, Object.fromEntries(COLLAPSIBLE.map((name) => [name, collapse])));
	});
	hoverable(collapseAll);
	const resetAll = button("", "Reset All: New voice, Original voice and Master back to their factory settings -- or their connected preset's (Level, Pan, regions, timeline, EQ, Speed, Pitch; a connected preset's FX into its FX Loader). An FX Loader without a preset keeps its effects, their settings back to factory. In Auto, what Auto locks keeps its values. Pause | Pass, Auto / Manual, the connections and the layout stay.", `height:${CONTROL_ROW_H}px;width:${SIDE_BUTTON_W}px;gap:5px;padding:0 6px;${RESET_CSS}`);
	resetAll.classList.add(RESET_CLASS);
	const resetIcon = el("span", "display:inline-flex;");
	resetIcon.innerHTML = RESET_ALL_SVG;
	resetAll.append(resetIcon, el("span", "white-space:nowrap;", "Reset All"));
	resetAll.addEventListener("click", () => resetAllSections(node));
	hoverable(resetAll);
	const generateBtn = button("", "Generate: runs the workflow up to this node -- Original voice spoken with New voice's timbre (CosyVoice3). A conversion already made from the same voices is reused. The outputs after this node are not updated (Update output).", `height:${GENERATE_H}px;width:${GENERATE_W}px;padding:0 12px;`);
	generateBtn.append(el("span", "", "Generate"));
	generateBtn.addEventListener("click", () => generate(node));
	hoverable(generateBtn);
	box.append(modeRow, generateStatus, outputsStatus);
	return { el: box, modes, generateBtn, generateStatus, collapseAll, resetAll };
}

// Reset All: the three sections back to their baseline, in one write, after a confirmation -- the settings a run would take if they had
// never been edited (nodes/mixer.py effective_state):
//   a strip its connected preset reaches (its track_N_preset / master_preset, else the connected Mixer preset's strip) and known here: that
//     preset's settings over the factory ones (presetStrip, as adoptKnownPresets sets them), recorded as initialized (preset_applied);
//   a connected preset known only by a run: factory settings, not initialized -- read-only, the last run's preset shown, until the next run
//     sets it (the rule of a preset input just linked: forgetUnknownPresets);
//   no preset: the factory strip (defaultStrip).
// Its FX the same way: a connected preset's chain into its dedicated FX Loader (withWorkingStrip); with no preset the Loader keeps its effects,
// their order and on / off states, their parameters back to factory (factoryParams); a strip whose preset is known only by a run keeps its
// Loader until that run initializes it. Speed / Pitch neutral (no preset holds them). Never the gate, Auto /
// Manual, the links, the presets upstream, the layout or a run's results (the generated Master and LEVEL MATCH stay, out of date if the
// settings changed). In Auto only what Auto lets you edit (regions, timelines, Loop): what it locks -- Level, Pan, EQ / FX, the FX Loaders,
// Speed / Pitch -- keeps its values for Manual. Refused while a conversion or a delivery runs.
// Reset All with no preset, in Manual: the strip's FX Loader keeps its effects -- which, their order, on or off -- each one's parameters back to
// the factory values an effect is added with (FX_EFFECTS defaults); an effect this NexusTools lacks keeps its own. One edit of that Loader.
function factoryParams(node, scope) {
	const source = fxSourceOf(node, scope);
	const chain = knownFxChain(source);
	if (!chain) return;
	const params = chain.effects.map((e) => FX_EFFECTS[e.id]?.defaults() ?? e.params);
	if (!sameValue(chain.effects.map((e) => e.params), params)) editFxChain(source, (list) => list.forEach((e, i) => (e.params = params[i])), null, false);
}
const resetBlocked = (node) => !!(node._ntvc.running || node._ntvc.generating || continuingOf(node));
function paintReset(node) {
	const b = node._ntvc.volume?.resetAll;
	if (!b) return;
	b.disabled = resetBlocked(node);
	b.style.opacity = b.disabled ? "0.45" : ""; // the Auto locks' look
}

async function resetAllSections(node) {
	if (resetBlocked(node)) return;
	const ok = await confirmed("Reset All", "Reset New voice, Original voice and Master to their factory settings, or to their connected preset's? Pause | Pass, Auto / Manual and the connections stay.");
	if (!ok || resetBlocked(node)) return;
	// in Auto only what Auto lets you edit: the fields it locks (AUTO_LOCKED_FIELDS), the FX Loaders and Speed / Pitch keep their values for Manual
	const locked = autoLocked(node);
	const sections = widgetOf(node, "sections");
	const fields = incomingFields(node); // a Voice Changer preset's Speed / Pitch are the baseline (its Auto / Manual and Stereo Position stay, as always)
	if (sections && !locked) sections.value = JSON.stringify(fields?.sections ?? Object.fromEntries(Object.values(SECTION_ROLE).map((role) => [role, Object.fromEntries(Object.values(SPEED_PITCH).map((c) => [c.key, c.neutral]))])));
	tracker()?.beforeChange?.();
	const applied = { ...presetApplied(node) };
	if (fields) applied[VC_APPLIED] = fields;
	else delete applied[VC_APPLIED];
	for (const scope of STRIPS) {
		const preset = incomingPreset(node, scope);
		if (preset) applied[stripName(scope)] = presetStrip(scope, preset);
		else delete applied[stripName(scope)];
	}
	setPresetApplied(node, applied); // (first: the Loaders' edits below are followed at once)
	writeState(node, STRIPS.reduce((state, scope) => {
		const preset = incomingPreset(node, scope);
		const factory = defaultStrip(scope === "master" ? "master" : "track");
		const baseline = preset ? presetStrip(scope, preset) : factory;
		if (locked) return withStrip(state, scope, { ...settingsOf(preset === undefined ? factory : baseline), ...autoFields(stripOf(state, scope)) });
		if (preset) return withWorkingStrip(node, state, scope, baseline);
		if (preset === null) factoryParams(node, scope); // no preset: the FX Loader keeps its effects, their parameters back to factory
		return withStrip(state, scope, factory);
	}, baseState(node)));
	tracker()?.afterChange?.();
	renderFxAreas(node);
	syncTransport();
	tracker()?.checkState?.();
}
const confirmed = (title, message) => (typeof app.extensionManager?.dialog?.confirm === "function" ? app.extensionManager.dialog.confirm({ title, message, type: "default" }) : Promise.resolve(window.confirm(message)));

// Generate: { phase ("blue": to generate, "amber": generating, "gray": generated -- the settings of now), ready (it can run now), text (the
// status line), error }. A run of this node on its way (a Generate from its click to its prompt's end, a Run while it executes) is amber;
// a failed one is blue again, its error said.
function generateState(node) {
	const st = node._ntvc;
	const missing = !linked(node, MODEL_INPUT) || !TRACK_SCOPES.every((i) => linked(node, stripName(i))) ? conversionMissing(node) : null;
	if (missing) return { phase: "blue", ready: false, text: missing };
	if (node.graph?.isRootGraph === false) return { phase: "blue", ready: false, text: "Inside a subgraph: run the workflow" };
	if (st.running) return { phase: "amber", ready: false, text: "Converting…" };
	if (st.generating) return { phase: "amber", ready: false, text: "Generating…" };
	if (generated(node) && !entryOf(node)?.upstreamChanged) { // a source changed since: Generate brings it
		const w = st.result?.conversion?.new_voice_window; // its Speed made New voice too long for the model: the part of it used
		const used = w ? ` · New voice: ${w.used_s.toFixed(2)} s of ${w.of_s.toFixed(2)} s used (Speed ${w.speed.toFixed(2)})` : "";
		return { phase: "gray", ready: false, text: `${st.result?.conversion?.reused ? "Converted (reused)" : "Converted"}${used}`, title: w ? `At Speed ${w.speed.toFixed(2)}, New voice's ${w.of_s.toFixed(2)} s would last ${(w.of_s / w.speed).toFixed(2)} s: the model takes 30 s at most, so its ${w.used_s.toFixed(2)} s with the most speech, from ${w.start_s.toFixed(2)} s, were used. Raise its Speed or choose its part with regions to decide yourself.` : null };
	}
	if (st.failure && st.failureKey === conversionKey(node)) return { phase: "blue", ready: true, text: `Failed: ${st.failure}`, error: true };
	return { phase: "blue", ready: true, text: outOfDate(node) };
}

// Runs the workflow up to this node (its upstream only): the backend converts, or reuses the conversion it keeps for the same voices.
// Amber from the click to the end of its prompt (generatePrompt: noted when the queue accepts it): never two at once.
async function generate(node) {
	const st = node._ntvc;
	if (!generateState(node).ready || currentGate(node) !== "pause") return;
	st.generating = true;
	st.generatePrompt = null;
	paintVolume(node);
	try {
		const chain = chainOf(entryOf(node)?.promptId, activeWorkflow()); // the resume chain of the result it holds (nexustools_resume_context.js)
		if (!chain) {
			// outside every chain the request evaluates what is upstream: a paused Speaker would run again, its baseline would move and its
			// Continue checkpoint would be lost (the result shown here is of an older Run): its Continue comes first
			const { output, workflow } = await app.graphToPrompt();
			const speaker = [...upstreamOf(output, String(node.id))]
				.filter((id) => output[id].class_type === SPEAKER_CLASS && isPausedGate(output, workflow, id))
				.map((id) => node.graph.getNodeById(id))
				.find((n) => n?._nexustoolsBaseline?.outputCheckpoint?.status === "complete");
			if (speaker) return toast("warn", generateSpeakerPaused(speaker));
			await app.queuePrompt(0, 1, [String(node.id)]); // (ComfyUI 1.43.17 answers false even when queued)
		} else {
			// inside the chain: the gates released before it are replayed, not evaluated again, and the run belongs to the chain
			const { output, workflow } = await app.graphToPrompt();
			const composed = composeTarget(chain, output, String(node.id));
			if (!composed.ok) return toast("warn", generateChainChanged(composed.gateId != null ? node.graph.getNodeById(composed.gateId) : null)); // (nothing queued)
			for (const check of composed.checks) {
				let present;
				try {
					present = await check();
				} catch (e) {
					return toast("warn", generateUnchecked(uncheckedReason(e))); // (nothing queued)
				}
				if (!present) return toast("warn", GENERATE_CHECKPOINT_GONE); // (nothing queued)
			}
			noteContinue(composed.prompt, { chain, basePrompt: output });
			await api.queuePrompt(0, { output: composed.prompt, workflow }, { partialExecutionTargets: [String(node.id)] });
		}
	} catch (e) {
		toast("error", queueFailure(e, "Generate"));
	} finally {
		if (!st.generatePrompt) st.generating = false; // refused, or it ended before the queue answered
		paintVolume(node);
		paintContinue(node);
	}
}

// "Converting…" while this node runs (a Run's or Generate's prompt; detail: its id, or { node } on newer frontends; null: the prompt ended)
api.addEventListener("executing", ({ detail }) => {
	const id = detail && typeof detail === "object" ? detail.node : detail;
	for (const node of app.graph?._nodes ?? []) {
		const running = id != null && String(id) === String(node.id);
		if (node.type !== NODE_CLASS || !node._ntvc || !!node._ntvc.running === running) continue;
		node._ntvc.running = running;
		paintVolume(node);
		paintContinue(node);
	}
});

function paintVolume(node) {
	const ui = node._ntvc?.volume;
	if (!ui) return;
	paintLevelMatch(node);
	paintReset(node);
	const all = allCollapsed(node);
	paintCollapseAll(ui.collapseAll, all, { expand: "Expand LEVEL MATCH, Master, New voice and Original voice (display only)", collapse: "Collapse LEVEL MATCH, Master, New voice and Original voice to their title rows (display only: what they play and save stays)" });
	const { volume } = volumeOf(node);
	const colors = node._ntvc.previewColors ?? readSettings(node).colors;
	ui.modes.forEach((b, i) => {
		const mode = VOLUME_MODES[i];
		const color = colors[mode.toLowerCase()];
		const active = mode === volume;
		b.style.background = active ? buttonGradientCss(color) : mixColor(color, "#26282b", 0.86);
		b.style.color = active ? "#ffffff" : "#9aa0a8";
		b.style.font = active ? CP_FONT_ACTIVE : CP_FONT;
		b.setAttribute("aria-pressed", String(active));
		b.title = (fieldsControlled(node) ? `${CONTROLLED}. ` : "") + (mode === "Auto"
			? "Auto: the converted voice is matched automatically; every section's Level, EQ, FX, Volume Envelope, Pan, Speed and Pitch are applied as set and locked (edit them in Manual)"
			: "Manual: EQ, FX, Speed, Pitch and Level editable in every section");
	});
	const status = generateState(node);
	ui.generateStatus.textContent = status.text;
	ui.generateStatus.title = status.title ?? status.text;
	ui.generateStatus.style.color = status.error ? COLORS.error : COLORS.dim;
	// Pass: a Run converts and delivers -- no Generate (its place kept: the row never moves)
	const b = ui.generateBtn;
	b.style.visibility = currentGate(node) === "pause" ? "" : "hidden";
	b.disabled = !status.ready;
	// blue: raised in its color (a dark hint of it while it cannot run yet); amber: generating; gray: generated -- an anthracite gradient,
	// its label fully readable (disabled all the same)
	const g = { blue: colors.generate, amber: GENERATING_COLOR, gray: GENERATED_COLOR }[status.phase];
	const raised = status.phase !== "blue" || status.ready;
	b.style.background = raised ? buttonGradientCss(g) : mixColor(g, "#222325", 0.84);
	b.style.color = status.phase === "gray" ? "#e6e8eb" : raised ? "#ffffff" : mixColor(g, "#666a70", 0.72);
	b.style.borderColor = status.phase === "gray" ? GATE_BORDER : raised ? g : "#38393c";
	b.style.cursor = b.disabled ? "default" : "pointer";
	b.dataset.phase = status.phase;
	b.style.font = CP_FONT_ACTIVE;
	b.style.fontSize = "13px";
}

// --- LEVEL MATCH (see LEVEL_DB_RANGE): its DOM, empty until the conversion measures something ------------------------------------------------
function setLevelMatchOpen(node, open) {
	const settings = readSettings(node);
	settings.level_match = open;
	writeSettings(node, settings);
	applyLayout(node, true);
	tracker()?.checkState?.();
}

const dbPercent = (db) => ((db - LEVEL_DB_RANGE[0]) / (LEVEL_DB_RANGE[1] - LEVEL_DB_RANGE[0])) * 100;
const LEVEL_GRID = "grid-template-columns:86px 1fr 62px;gap:6px;"; // name | bar | value: the meters and their scale

function levelMatchPanel(node) {
	const box = el("div", `display:flex;flex-direction:column;flex:none;box-sizing:border-box;margin:0 0 6px;border:1px solid #34373c;border-radius:5px;background:#1d1f22;overflow:hidden;pointer-events:auto;`);
	const head = button("", "", `flex:none;justify-content:flex-start;gap:6px;height:${LEVEL_HEAD_H}px;padding:0 8px;border:0;border-radius:0;background:transparent;color:${COLORS.text};`);
	const chevron = el("span", "flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:14px;box-sizing:border-box;border:1px solid #4a4a4a;border-radius:7px;background:#222;font-size:10px;line-height:14px;"); // the sections' Collapse / Expand pill
	const status = el("span", `flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:${COLORS.dim};font-weight:400;`, "Awaiting voice conversion");
	head.append(chevron, el("span", "flex:none;font-weight:600;letter-spacing:0.06em;", "LEVEL MATCH"), el("span", `flex:none;color:${COLORS.dim};font-weight:400;`, "speech RMS"), status);
	head.addEventListener("click", () => setLevelMatchOpen(node, !readSettings(node).level_match));
	const body = el("div", `display:flex;flex-direction:column;gap:3px;flex:none;height:${LEVEL_BODY_H}px;box-sizing:border-box;padding:4px 8px;`);
	const meters = Object.fromEntries(LEVEL_SECTIONS.map(([key, label]) => {
		const row = el("div", `display:grid;${LEVEL_GRID}align-items:center;height:${LEVEL_METER_H}px;`);
		const name = el("span", "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", label);
		const bar = el("div", "position:relative;height:8px;border-radius:2px;background:#2a2d31;overflow:hidden;");
		const fill = el("div", "position:absolute;left:0;top:0;bottom:0;width:0;"); // the measured RMS: none yet
		bar.append(fill);
		const value = el("span", `text-align:right;font-variant-numeric:tabular-nums;color:${COLORS.dim};white-space:nowrap;`, "— dBFS");
		row.append(name, bar, value);
		body.append(row);
		return [key, { name, fill, value }];
	}));
	// the dBFS scale under the bars
	const scale = el("div", `display:grid;${LEVEL_GRID}height:12px;font-size:9px;color:${COLORS.dim};`);
	const ticks = el("div", "position:relative;");
	for (const db of LEVEL_DB_TICKS) ticks.append(el("span", `position:absolute;left:${dbPercent(db)}%;translate:${db === LEVEL_DB_RANGE[0] ? "0" : db === LEVEL_DB_RANGE[1] ? "-100%" : "-50%"} 0;font-variant-numeric:tabular-nums;`, String(db)));
	scale.append(el("span", ""), ticks, el("span", "text-align:right;", "dBFS"));
	const compareRow = el("div", "display:flex;align-items:center;gap:10px;height:16px;white-space:nowrap;overflow:hidden;");
	const compare = el("span", "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;", "Master vs Original voice: — dB");
	const legends = [["track_2", "Original voice"], ["master", "Master"]].map(([key, label]) => {
		const dot = el("span", "display:inline-block;width:10px;height:3px;margin-right:4px;vertical-align:middle;");
		const item = el("span", `flex:none;color:${COLORS.dim};`);
		item.append(dot, document.createTextNode(label));
		return { item, dot, key };
	});
	compareRow.append(compare, ...legends.map((l) => l.item));
	// the timeline: a dBFS axis on the left, time underneath; its curves come from the conversion's measurements (none yet)
	// (an empty frame at any width: dBFS labels | the plot with its grid lines, then the time row)
	const plotH = LEVEL_CHART_H - 12;
	const chart = el("div", `display:grid;grid-template-columns:26px 1fr;grid-template-rows:${plotH}px 12px;flex:none;font-size:9px;color:${COLORS.dim};font-variant-numeric:tabular-nums;`);
	const yAxis = el("div", "position:relative;");
	const top = (db) => 100 - dbPercent(db);
	for (const db of [0, -30, -60]) yAxis.append(el("span", `position:absolute;right:4px;top:${top(db)}%;translate:0 ${db === 0 ? "0" : db === -60 ? "-100%" : "-50%"};`, String(db)));
	const plot = el("div", "position:relative;box-sizing:border-box;border:1px solid #34373c;background:#191b1e;display:flex;align-items:center;justify-content:center;overflow:hidden;");
	for (const db of [-12, -24, -36, -48]) plot.append(el("div", `position:absolute;left:0;right:0;top:${top(db)}%;border-top:1px solid #2a2d31;`));
	const curves = el("div", "position:absolute;inset:0;"); // the envelopes (paintLevelMatch: an SVG on a fixed viewBox, no layout measuring)
	const note = el("span", "position:relative;font-size:11px;text-align:center;padding:0 8px;", "Awaiting voice conversion");
	plot.append(curves, note);
	const timeRow = el("div", "display:flex;justify-content:space-between;align-items:flex-end;white-space:nowrap;");
	const timeEnd = el("span", "", "— s");
	const timeLabel = el("span", "", TIME_LABEL);
	timeRow.append(el("span", "", "0 s"), timeLabel, timeEnd);
	chart.append(yAxis, plot, el("span", ""), timeRow);
	body.append(scale, compareRow, chart);
	box.append(head, body);
	return { el: box, head, chevron, status, body, meters, compare, legends, curves, note, timeEnd, timeLabel };
}

// What LEVEL MATCH shows (nodes/voice_changer.py _level_match, ui.level_match of the last result): the last run's numbers, always, with
// the Level changes since that run followed live (measuredNow) -- the Master's exactly (a gain after the conversion), New voice's as the
// conversion follows it (about 1:1 dB), Original voice's on its own curve. `current`: nothing but those Levels changed; else the numbers are
// that run's for what it converted (stale). New voice and Original voice's meters: the run's while the model's input is (`voices`), else
// estimated live. Master vs Original and the timeline only while the Master shares Original's timeline.
function levelMatchNow(node) {
	const result = node._ntvc.result;
	const lm = result?.level_match ?? null;
	if (!lm) return { lm: null, voices: false, current: false, master: 0, track_1: 0, track_2: 0 };
	let kept = null;
	try {
		kept = JSON.parse(conversionKeys.get(result.master_in?.filename) ?? "null");
	} catch {
		// unreadable: not fresh
	}
	const measured = measuredWith.get(result.master_in?.filename);
	const now = measuredNow(node);
	const gain = (k) => (measured?.levels?.[k] === undefined ? 0 : now.levels[k] - measured.levels[k]);
	return { lm, voices: kept?.[0] === inferenceKey(node), current: !!measured && measured.master === now.master, master: measured ? now.level - measured.level : 0, track_1: gain("track_1"), track_2: gain("track_2") };
}

const LEVEL_KEYS = { track_1: "new_voice", track_2: "original_voice" };
const TIME_LABEL = "Original voice as submitted · time (s) · level (dBFS)";
const TRIMMED_LABEL = "Original voice through the Master's TRIM / MERGE · time (s) · level (dBFS)";
// The last Generate's result, once the node changed: still shown (its values dimmed, "(last Generate)") until another run replaces it
const STALE = "Last Generate -- the node changed since (Generate or Update output measures it again)";
const formatDb = (db) => `${db > 0 ? "+" : db < 0 ? "−" : "±"}${Math.abs(db).toFixed(1)}`;

// The two envelopes as an SVG (a fixed viewBox stretched to the plot: no measuring), broken at digital silence, each shifted by its own
// Level change since the run.
function envelopeSvg(lm, master, original, colors) {
	const duration = Math.max(lm.compared_s ?? lm.original_voice.duration_s, lm.master.duration_s); // (Original voice on the Master's timeline)
	const line = (db, shift, color) => {
		const runs = [[]];
		db.forEach((v, i) => {
			if (v === null) return runs.at(-1).length && runs.push([]);
			const x = Math.min(1000, (((i + 0.5) * lm.hop_s) / duration) * 1000);
			const y = Math.min(100, Math.max(0, (-(v + shift) / -LEVEL_DB_RANGE[0]) * 100));
			runs.at(-1).push(`${x.toFixed(1)},${y.toFixed(1)}`);
		});
		return runs.filter((r) => r.length).map((r) => `<polyline points="${r.join(" ")}" fill="none" stroke="${color}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join("");
	};
	return `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" width="100%" height="100%" style="display:block">${line(lm.original_voice.envelope, original, colors.track_2)}${line(lm.master.envelope, master, colors.master)}</svg>`;
}

function paintLevelMatch(node) {
	const ui = node._ntvc?.levelMatch;
	if (!ui) return;
	const open = readSettings(node).level_match;
	ui.body.style.display = open ? "flex" : "none";
	ui.status.style.display = open ? "none" : "";
	ui.chevron.textContent = open ? "▾" : "▸";
	ui.head.title = `${open ? "Collapse" : "Expand"} LEVEL MATCH (display only: no audio or setting changes)`;
	ui.head.setAttribute("aria-expanded", String(open));
	const colors = node._ntvc.previewColors ?? readSettings(node).colors;
	for (const [key] of LEVEL_SECTIONS) ui.meters[key].name.style.color = colors[key];
	for (const l of ui.legends) l.dot.style.background = colors[l.key];
	const fresh = levelMatchNow(node);
	const { lm } = fresh;
	const meter = (key, db, title, approx = false, stale = false) => {
		const m = ui.meters[key];
		m.value.textContent = db === null ? "— dBFS" : `${approx ? "≈" : ""}${db.toFixed(1)} dBFS`;
		m.value.style.color = db === null || stale ? COLORS.dim : COLORS.text;
		m.fill.style.width = db === null ? "0" : `${Math.min(100, Math.max(0, dbPercent(db)))}%`;
		m.fill.style.background = colors[key];
		m.value.title = title;
	};
	// The last Generate's numbers always stay, each section's own Level change since followed live (levelMatchNow) -- a Level moves only its
	// own section: the Master's the Master, Original voice's its curve; New voice's Level is never put on the Master (only a run tells what
	// the conversion makes of it). Current (nothing else changed), stale (dimmed values, "(last Generate)", the curves solid: what it converted
	// then -- its Original voice as submitted then), or none yet.
	const stale = !!lm && !fresh.current;
	const dMaster = lm ? fresh.master : 0;
	const dOriginal = lm ? fresh.track_2 : 0;
	const estimated = !!lm && !!fresh.track_2; // Original's speech is found on its audio as submitted: a Level change can count other frames
	const changes = [["Master", fresh.master], ["Original voice", fresh.track_2]].filter(([, d]) => d).map(([n, d]) => `${n} ${formatDb(d)} dB`).join(", ");
	// the delivered Master
	const masterDb = lm && lm.master.rms_db !== null ? lm.master.rms_db + dMaster : null;
	meter("master", masterDb, !lm ? "Not converted yet: Generate to measure the Master"
		: masterDb === null ? `No speech above ${SPEECH.thresholdDb} dBFS in the Master's ${lm.master.duration_s.toFixed(2)} s`
		: `${stale ? `${STALE}. ` : ""}${dMaster
			? `About: the speech RMS of the delivered Master measured at the last run, the Level and final FX Gain changes since added (${changes}; its speech is found above ${SPEECH.thresholdDb} dBFS, so a Level change can count slightly different frames)`
			: `Speech RMS (all channels) of the delivered Master AUDIO over ${lm.master.speech_s.toFixed(2)} s of speech (measured at the last run)`}`, !!dMaster, stale);
	// Master vs Original voice, over Original's speech inside the Master's regions, on the Master's timeline (Original voice through the same
	// regions and FULL / TRIM / MERGE); its Speed moves it off that timeline (the backend says: not `aligned`)
	const vs = lm?.aligned && lm.master_vs_original_db !== null ? lm.master_vs_original_db + dMaster - dOriginal : null;
	ui.compare.textContent = `Master vs Original voice: ${vs === null ? "—" : `${estimated ? "≈" : ""}${formatDb(vs)}`} dB${stale ? " (last Generate)" : ""}`;
	ui.compare.style.color = stale ? COLORS.dim : "";
	const gains = lm?.auto_gains_db?.length ? ` Auto volume per speech region: ${lm.auto_gains_db.map(formatDb).join(", ")} dB (it matches the Master to Original voice by design, within ±12 dB and peaks ≤ −1 dBFS).` : "";
	const offTimeline = "The Master is not on Original voice's timeline (its Speed): not compared";
	ui.compare.title = !lm ? "Not converted yet" : !lm.aligned ? offTimeline
		: vs === null ? "No speech to compare" : `${stale ? `${STALE}. ` : ""}The Master's level minus Original voice's, over Original voice's speech (the same words)${changes ? `; the Level and final FX Gain changes since the run followed live (${changes}): the Master's exactly, Original voice's on its curve` : ""}.${gains}`;
	ui.status.textContent = !lm ? "Awaiting voice conversion" : vs !== null ? ui.compare.textContent : stale ? "Last Generate · changed since" : "Measured";
	// the timeline
	const drawn = !!lm?.aligned;
	ui.curves.innerHTML = drawn ? envelopeSvg(lm, dMaster, dOriginal, colors) : "";
	ui.note.style.display = drawn ? "none" : "";
	ui.note.textContent = !lm ? "Awaiting voice conversion" : offTimeline;
	ui.timeLabel.textContent = drawn && stale ? "Last Generate (changed since) · time (s) · level (dBFS)" : drawn && lm.trimmed ? TRIMMED_LABEL : TIME_LABEL;
	ui.timeEnd.textContent = drawn ? `${(lm.compared_s ?? lm.original_voice.duration_s).toFixed(2)} s` : "— s";
	ui.curves.title = drawn ? `${stale ? `${STALE}: ` : ""}Original voice (as submitted${lm.trimmed ? ", through the Master's regions and TRIM / MERGE" : ""}) and the delivered Master, every ${(lm.hop_s * 1000).toFixed(0)} ms (precision about ±40 ms)` : "";
	if (!open) return;
	measureLevels(node);
	for (const strip of tracksOf(node)) {
		const run = fresh.voices ? lm[LEVEL_KEYS[strip.name]] : null;
		if (run) {
			meter(strip.name, run.rms_db, run.rms_db === null ? `No speech above ${SPEECH.thresholdDb} dBFS` : `Speech RMS (all channels) as CosyVoice3 received it (measured at the last run): over ${run.speech_s.toFixed(2)} s of speech of ${run.duration_s.toFixed(2)} s, its regions, FULL / TRIM / MERGE, Level, EQ and FX`);
			continue;
		}
		const r = strip.level?.result;
		const db = r?.ok && r.speechRmsDb !== null ? r.speechRmsDb + shownStrip(node, strip.scope).level_db - strip.level.levelIn : null;
		const treatments = ["its Level", eqShapes(shownStrip(node, strip.scope).effects.eq) && "EQ", fxOn(stripFx(node, strip.scope).chain).length && "FX"].filter(Boolean).join(", ");
		// no measurement of now (still measuring, an effect that cannot be rendered here, unreadable): the last run's, its own Level change added
		const last = lm?.[LEVEL_KEYS[strip.name]]?.rms_db ?? null;
		if (!r?.ok && last !== null && strip.view) {
			const d = fresh[strip.name];
			meter(strip.name, last + d, `${STALE}: its speech RMS as CosyVoice3 received it then${d ? `, its Level / final FX Gain change ${formatDb(d)} dB added` : ""} (${!r ? "measuring now" : `not measured now: ${r.reason}`})`, !!d, true);
			continue;
		}
		meter(strip.name, db, !strip.view
			? `${LABELS[strip.name]}: no audio connected`
			: !r
				? "Measuring..."
				: !r.ok
					? `Not measured: ${r.reason}`
					: db === null
						? `No speech above ${SPEECH.thresholdDb} dBFS in ${r.duration.toFixed(2)} s`
						: `Estimated live (until the next run): speech RMS over ${r.speechSeconds.toFixed(2)} s of speech of ${r.duration.toFixed(2)} s, its regions and FULL / TRIM / MERGE, ${treatments} (the playback's DSP)`);
	}
}

// An EQ that changes the sound, an FX chain with an effect on. The browser renders both offline with the playback's own DSP (withTreatment):
// the EQ graph syncChain plays, each effect's live node (fxChain / syncFx: Gain's GainNode, the others' AudioWorklets).
const eqShapes = (eq) => !!(eq?.enabled && (eq.preamp_db || eq.bands_db.some(Boolean)));
const fxOn = (chain) => (chain?.effects ?? []).filter((e) => e.enabled);
const canRender = () => typeof OfflineAudioContext === "function";

// `channels` as a section's strip runs them before the model (voice_changer_sections.render): its Level, then its EQ (Preamp and running
// bands: eqBands, EQ_Q), then its FX chain's enabled effects in order -- offline, the very nodes the playback runs. An effect whose module
// cannot load here throws (never measured without it); the chain's latency is cut off the start.
async function withTreatment(channels, rate, levelDb, eq, chain) {
	const { preamp, active } = eqBands(eq, rate);
	const effects = fxOn(chain);
	if (!channels[0]?.length || (!levelDb && !preamp && !active.length && !effects.length)) return channels;
	const latency = chainLatency(effects, rate);
	const ctx = new OfflineAudioContext(channels.length, channels[0].length + latency, rate);
	if (effects.some((e) => FX_EFFECTS[e.id]?.live.module)) await fxModulesReady(ctx); // (Gain alone: a native GainNode)
	const missing = effects.filter((e) => liveUnavailable(ctx).has(e.id));
	if (missing.length) throw new Error(`${missing.map((e) => FX_EFFECTS[e.id]?.label ?? e.id).join(", ")} cannot be rendered here`);
	const buffer = ctx.createBuffer(channels.length, channels[0].length, rate);
	channels.forEach((data, c) => buffer.copyToChannel(data, c));
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	let tail = source;
	if (levelDb + preamp) {
		const gain = ctx.createGain();
		gain.gain.value = levelGain(levelDb + preamp);
		tail = tail.connect(gain);
	}
	for (const band of active) {
		const filter = ctx.createBiquadFilter();
		filter.type = "peaking";
		filter.frequency.value = band.frequency;
		filter.Q.value = EQ_Q;
		filter.gain.value = band.gain;
		tail = tail.connect(filter);
	}
	if (effects.length) syncFx(fxChain(tail, ctx.destination), { effects }, false);
	else tail.connect(ctx.destination);
	source.start();
	const out = await ctx.startRendering();
	return channels.map((_, c) => out.getChannelData(c).subarray(latency));
}

// New voice and Original voice measured as their audio is prepared -- the decoded samples (decodedOf, at the Mixer Sample Rate) through
// their regions and FULL / TRIM / MERGE (effectiveTrack) -- then:
//   no FX on: their Level added (a scalar gain: exact, the speech found on the audio as recorded), through
//     their EQ when one shapes it;
//   an FX on: rendered with Level, EQ and FX in the run's order (withTreatment) -- an effect may depend on the
//     level it receives (a compressor), so the Level goes in first and is not added again (`levelIn`).
// Not Pan (the model takes mono), Speed / Pitch (their length only) -- once per audio, rate, regions, mode and treatment: a change clears the
// value at once, a late result for an older key is dropped. The Master is never measured here (no converted voice yet).
function measureLevels(node) {
	for (const strip of tracksOf(node)) {
		const { regions, timeline_mode: mode } = shownStrip(node, strip.scope);
		const s = shownStrip(node, strip.scope);
		const chain = fxOn(stripFx(node, strip.scope).chain).length ? stripFx(node, strip.scope).chain : null;
		const shaped = eqShapes(s.effects.eq) ? s.effects.eq : null;
		const levelIn = chain ? s.level_db : 0;
		const view = strip.view;
		const key = view ? JSON.stringify([view.key, mixerRate(), regions, mode, shaped, chain && fxOn(chain), levelIn, canRender()]) : null;
		if (key === (strip.level?.key ?? null)) continue;
		strip.level = { key, levelIn, result: null };
		if (!view) continue;
		if ((shaped || chain) && !canRender()) {
			strip.level.result = { ok: false, reason: "this browser cannot render EQ / FX offline" };
			continue;
		}
		decodedOf(view)
			.then(async ({ rate, channels }) => {
				const track = effectiveTrack({ rate, channels, regions, mode });
				return levelAnalysis(shaped || chain ? await withTreatment(track, rate, levelIn, shaped, chain) : track, rate); // all channels: what the run measures (power_mono)
			})
			.catch((e) => ({ ok: false, reason: e.message || String(e) }))
			.then((result) => {
				if (strip.level.key !== key) return;
				strip.level.result = result;
				paintLevelMatch(node);
			});
	}
}

function setLevel(node, strip, value, commit) {
	if (isControlled(node, strip.scope) || autoLocked(node)) return (strip.fader.dataset.editing = ""), draw(node, strip);
	const level = validateLevel(value, null);
	if (level === null) return draw(node, strip); // not a number: the field shows the level again
	if (level !== shownStrip(node, strip.scope).level_db) writeState(node, withStrip(baseState(node), strip.scope, { level_db: level }));
	else draw(node, strip);
	if (commit) tracker()?.checkState?.();
}

// A track's Pan, like its Level: heard at once while dragged (the panner's value, nothing restarts), one change when released.
function setPan(node, strip, value, commit) {
	if (isControlled(node, strip.scope) || autoLocked(node)) return (strip.panInput.dataset.editing = ""), draw(node, strip); // a forced event: shown back as it is
	const pan = Math.round(Number(value) * 100) / 100 + 0;
	if (pan !== shownStrip(node, strip.scope).pan) writeState(node, withStrip(baseState(node), strip.scope, { pan }));
	if (commit) tracker()?.checkState?.();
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
	};
	const end = (t) => {
		endScrub(strip, t);
		draw(node, strip);
	};
	// the playhead's field moves it as the triangle does (one scrub from its first change to Enter / leaving it)
	strip.showTime = playheadField(strip.time, "▼", {
		format: formatPosition,
		now: () => strip.playhead,
		seek: (t) => (strip.wave ? (move(Math.min(t, durationOf(strip))), strip.playhead) : null),
		end: () => end(strip.playhead),
	});
	strip.time.style.justifyContent = "center"; // centered in its room (createStrip), not at its right as playheadField puts it
	strip.ctl = attachSectionPointer(strip.canvas, {
		duration: () => (strip.wave ? durationOf(strip) : 0),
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
			const rounded = regions.map((r) => ({ start: round(r.start), end: round(r.end) }));
			writeState(node, withStrip(baseState(node), strip.scope, strip.scope === "master" ? { regions: rounded, play_region: null } : { regions: rounded }));
			tracker()?.checkState?.(); // the pointer handling suppresses the mouseup ComfyUI's change tracker listens to
		},
		redraw: () => draw(node, strip),
	});
}

// --- DOM ----------------------------------------------------------------------------------------------------------------------------------

const eqOf = (node, scope) => shownStrip(node, scope).effects.eq ?? defaultEq();

function setEq(node, scope, fields, commit) {
	if (isControlled(node, scope) || autoLocked(node)) return;
	const { fx_chain, ...rest } = stripOf(baseState(node), scope).effects; // (its envelope stays)
	writeState(node, withStrip(baseState(node), scope, { effects: { ...rest, eq: { ...eqOf(node, scope), ...fields } } }));
	if (commit) tracker()?.checkState?.();
}

function drawEq(node, strip, editable, color, why) {
	const eq = eqOf(node, strip.scope);
	paintEqArea(strip.eqUi, eq, eqBands(eq, mixerRate()).refused, editable, color, why);
}

// --- a strip's FX area: the effects of its FX Loader, one tab each, the selected one's controls under them ---------------------------------
// The FX Loader connected to the strip owns the chain -- its effects, their order, Enabled and parameters --: this area keeps no copy of it.
// It shows the chain the strip runs (stripFx) and writes the Loader's (editFxChain): an edit here is the Loader's at once, an edit there shows
// here at once. While a compatible preset's FX play instead (or the node waits in Pause on its paused run's), it shows THOSE, read-only (the
// Loader keeps its own, they come back with the Loader's). Which tab is selected is display state (node.properties, never in a chain or a
// preset); it follows its effect through moves, a new effect gets the tab, a removed one gives it to its neighbor. The tabs show the effects'
// names while they fit, else their icons (fxTabMode); one height whatever the effect (GEOMETRY.panel).
const FX_TAB_PROPERTY = "nexustoolsVoiceChangerFxTab";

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
	const locked = autoLocked(node);
	if (locked) view.editable = false;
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
			if (locked) return;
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
	for (const strip of node._ntvc.strips) if (strip.fxPanel.style.display !== "none") renderFx(node, strip);
	if (JSON.stringify(fxPanels(node)) !== JSON.stringify(node._ntvc.panels)) applyLayout(node, true); // a chain's tallest controls changed
}

// --- a section's Volume Envelope (nexustools_envelope_editor.js, the Mixer's): in its effects.envelope -- New voice's and Original voice's on
// their source seconds, the Master's on its bus seconds (the conversion's: the waveform above it, whose length is its axis). One change per
// edit (a drag: at its release). Auto: applied as set, read-only.
function setEnvelope(node, scope, env) {
	if (isControlled(node, scope) || autoLocked(node)) return;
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
		duration: () => strip.wave?.duration ?? 0, // a section's source seconds, the master's bus
		shown: (t) => t,
		playhead: () => strip.playhead,
		editable: () => (isControlled(node, scope) ? CONTROLLED : autoLocked(node) ? AUTO_LOCKED : true),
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
		title: SECTION_HEADERS[name] ?? LABELS[name],
		kind: master ? "master" : "track",
		dataset: { nexustoolsVoiceChangerStrip: name, nexustoolsVoiceChangerSection: master ? "master" : "track" },
		clearTitle: master ? "Clear playback region" : "Clear all regions",
		extraButtons: master ? [] : [muteBtn, soloBtn],
		eqTitle: master ? "Show / hide the Master EQ" : "Show / hide this track's EQ",
		fxTitle: "Show / hide this strip's effects",
		modeTitles: MODE_TITLES,
		modeCss: master ? "min-width:34px;" : "min-width:0;padding:0 4px;",
		under,
		taper: LEVEL_TAPER,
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
	const enabledSw = master ? null : button("", "Enabled", `position:absolute;right:${8 + VU_GUTTER}px;top:3px;min-width:0;width:26px;height:14px;padding:0;border-radius:7px;border:0;`); // at the row's far right, before the VU gutter
	enabledSw?.append(knob);
	const { controlRow } = section;
	// the FX gutter: the strip's FX input sits there -- its "FX" label clear of the buttons (classic: socketPosition; Vue Nodes: anchored on it)
	controlRow.style.position = "relative";
	controlRow.style.paddingLeft = `${FX_GUTTER}px`;
	controlRow.append(el("span", `position:absolute;left:0;top:0;width:${FX_GUTTER}px;height:100%;anchor-name:${FX_ANCHOR}${name};`));
	// the VU gutter: the strip's VU output on the right, its label clear of the buttons and the switch
	controlRow.append(el("span", `position:absolute;right:0;top:0;width:${VU_GUTTER}px;height:100%;anchor-name:${VU_ANCHOR}${name};`));
	controlRow.style.paddingRight = `${VU_GUTTER + (enabledSw ? 34 : 0)}px`; // (the switch's room: nothing goes under it)
	controlRow.style.paddingLeft = `${VU_GUTTER + 34}px`; // as much as the right's (every section has its 34 px button): the buttons and the playhead centered under the title
	if (enabledSw) controlRow.append(enabledSw);
	// the Master's Stereo Position toggle, right after FULL | TRIM | MERGE (before the time), the Loop button's size
	const stereoBtn = master ? button("", "", "min-width:24px;padding:0 5px;") : null;
	if (stereoBtn) {
		stereoBtn.dataset.nexustoolsVoiceChangerStereo = "";
		stereoBtn.addEventListener("click", () => toggleStereo(node));
		controlRow.insertBefore(stereoBtn, section.time);
	}
	strip = { ...section, scope, muteBtn, soloBtn, enabledSw, knob, panInput, stereoBtn, view: null, source: null, sourceKey: undefined, wave: null, error: null, playhead: 0, playing: false, timer: 0, ctl: null };
	enabledSw?.addEventListener("click", () => toggleFlag(node, strip, "enabled"));
	muteBtn?.addEventListener("click", () => toggleFlag(node, strip, "mute"));
	soloBtn?.addEventListener("click", () => toggleFlag(node, strip, "solo"));
	for (const control of [muteBtn, soloBtn, enabledSw]) if (control) control.style.display = "none"; // FIXED_TRACK_FIELDS: kept, never shown
	if (COLLAPSIBLE.includes(name)) {
		if (master) controlRow.style.paddingRight = `${VU_GUTTER + 34}px`; // (the button's room, as a track keeps its switch's)
		// in the Enabled switch's place, its size
		strip.collapseBtn = collapseButton(8 + VU_GUTTER, () => toggleCollapse(node, strip));
		controlRow.append(strip.collapseBtn);
	}
	strip.speedPitch = speedPitchRow(node, strip);
	strip.el.insertBefore(strip.speedPitch.row, strip.eqPanel); // under the waveform, before the EQ / FX areas
	strip.info = infoRow(node, strip);
	strip.el.insertBefore(strip.info.row, strip.speedPitch.row); // right under the waveform
	// its Volume Envelope: E (after FX) opens its editor right under the waveform, before the info row
	strip.envBtn = button("E", "Volume Envelope", "min-width:0;padding:0 5px;");
	strip.controlRow.insertBefore(strip.envBtn, strip.fullBtn.parentNode); // (before FULL | TRIM | MERGE)
	strip.envBtn.addEventListener("click", () => togglePanel(node, strip, "env"));
	strip.env = envelopeEditor(node, strip);
	strip.el.insertBefore(strip.env.el, strip.info.row);
	// the buttons where they were (centered with a 68 px playhead after them: the spacer before them grows as much as the playhead), the
	// playhead centered from the last button's edge (its gap undone) to the Collapse button (the row's right padding)
	controlRow.prepend(el("span", "flex:1 1 0;"));
	Object.assign(strip.time.style, { flex: "1 1 76px", minWidth: "72px", marginLeft: "-4px", fontVariantNumeric: "tabular-nums" });
	attachPointer(node, strip);
	if (panInput) attachPan(node, strip);
	return strip;
}

function createBlock(node) {
	const wrapper = document.createElement("div");
	// transparent (or nearly) where LiteGraph draws the preset socket labels (the title rows); the waveform rows and areas have their own background
	wrapper.style.cssText = `display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;padding:${GEOMETRY.pad}px 0;background:transparent;overflow:hidden;font:11px ${FONT};color:${COLORS.text};pointer-events:none;`;
	wrapper.dataset.nexustoolsVoiceChanger = "1";
	const strips = STRIPS.map((scope) => createStrip(node, scope));
	const status = el("div", ""); // the outputs' status line (under Generate's)
	const volume = volumeRows(node, status);
	// the action row: Collapse All on the left, Generate centered on the node (two equal side columns, whatever is in them), Update output
	// (when offered) on the right; ACTION_GAP under it
	const footer = document.createElement("div");
	footer.style.cssText = `display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:4px;height:${GENERATE_H}px;margin-bottom:${ACTION_GAP}px;flex:none;white-space:nowrap;overflow:hidden;`;
	const color = DEFAULT_SPEAKER_SETTINGS.appearance.button_colors.continue;
	const continueBtn = button("", "", `display:none;justify-self:end;gap:5px;height:${CONTROL_ROW_H}px;border-color:${color};background:${buttonGradientCss(color)};color:#ffffff;font-weight:600;font-size:11px;`);
	continueBtn.addEventListener("click", () => continueMixer(node));
	const left = el("div", "justify-self:start;display:flex;gap:4px;min-width:0;"); // Collapse All, then Reset All
	left.append(volume.collapseAll, volume.resetAll);
	footer.append(left, volume.generateBtn, continueBtn);
	const levelMatch = levelMatchPanel(node);
	wrapper.append(volume.el, footer, levelMatch.el, ...strips.map((s) => s.el)); // Auto / Manual and the statuses, the buttons row, right under Pause | Pass, then LEVEL MATCH
	return { wrapper, strips, status, continueBtn, volume, levelMatch };
}

// --- presets: JSON files (browser-mediated: a download, and a file the user picks) -------------------------------------------------------

const FILE_NAMES = { voice_changer: "voice_changer", master: "voice_changer_master", ...Object.fromEntries(TRACK_SCOPES.map((i) => [i, `voice_changer_${SECTION_SOCKET_LABELS[stripName(i)]}`])) };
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

// The preset text of `scope` as Save JSON writes it: the settings shown, with the FX they sound with ("voice_changer": the Voice Changer
// preset, also its Speed / Pitch, Auto / Manual and Stereo Position).
export const presetTextOf = (node, scope) => presetJSON(scope === "voice_changer" ? voiceChangerPreset(capturedState(node), nodeFields(node)) : presetOf(capturedState(node), scope));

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
	if (scope === "voice_changer") return loadVoiceChangerText(node, text, fileName);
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

// A complete Voice Changer preset file: its sections into the strips (their FX into their Loaders), its own fields into the widgets -- one
// change for Undo. A general Mixer preset file (an older Save JSON) is read as before.
function loadVoiceChangerText(node, text, fileName) {
	let preset;
	try {
		const raw = JSON.parse(text);
		if (raw?.preset_kind === kindOf("mixer")) return loadPresetText(node, "mixer", text, fileName);
		preset = parseVoiceChangerPreset(raw);
	} catch (e) {
		toast("error", `${fileName} is not a valid ${SCOPE_LABEL.voice_changer} preset: ${e.message}.`);
		return false;
	}
	tracker()?.beforeChange?.();
	writeFields(node, voiceChangerFields(preset));
	const state = STRIPS.reduce((s, x) => withPreset(s, x, voiceChangerStrip(preset, x)), baseState(node));
	writeState(node, STRIPS.reduce((s, x) => withWorkingStrip(node, s, x, stripOf(s, x)), state));
	syncTransport();
	renderFxAreas(node);
	tracker()?.afterChange?.();
	if (STRIPS.some((s) => isControlled(node, s)) || fieldsControlled(node)) toast("warn", `${SCOPE_LABEL.voice_changer} preset loaded. A connected preset not known yet sets some settings at the next run.`);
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
	const shell = openSettingsShell({ node, anchor, title: "Voice Changer Settings", width: 340, marker: "nexustoolsVoiceChangerSettings" });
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
	const draft = { gate: currentGate(node), stereo: stereoOf(node), colors: { ...settings.colors }, waveform_height: settings.waveform_height, collapsed: { ...settings.collapsed } };
	const notifications = readNodeNotifications(node.properties);
	const workflow = section("Workflow");
	const behavior = choice(["pause", "pass"], { pause: "Pause", pass: "Pass" }, draft.gate, (v) => (draft.gate = v));
	field(workflow, "Behavior", behavior);
	workflow.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Pause: the workflow waits here until Continue. Pass: the audio goes straight on."));

	const masterSection = section("Master");
	const stereo = choice(STEREO_MODES, Object.fromEntries(STEREO_MODES.map((m) => [m, m])), draft.stereo, (v) => previewStereo((draft.stereo = v)));
	// the toolbar toggle shows the choice at once (Cancel: back as saved); a toggle click while open sets this select (toggleStereo)
	const previewStereo = (v) => {
		node._ntvc.previewStereo = v === stereoOf(node) ? null : v;
		redrawAll(node);
	};
	node._ntvc.stereoPanel = { select: stereo, draft };
	stereo.dataset.nexustoolsVoiceChangerStereo = "";
	field(masterSection, "Stereo Position", stereo);
	masterSection.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Preserve Original: the converted voice keeps Original voice's left / right position as it moves -- its position only, not its reverb or stereo effects; a mono or dual-mono voice stays centred. Center: 2 identical channels. The same choice as the Master toolbar's toggle; changing it never converts again."));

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
	heightSlider.dataset.nexustoolsVoiceChangerHeight = "slider";
	heightNumber.dataset.nexustoolsVoiceChangerHeight = "number";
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
	const buttons = section("Buttons");
	for (const key of Object.keys(BUTTON_COLORS)) {
		const input = colorSwatch({ title: `${BUTTON_LABELS[key]} color`, defaultColor: BUTTON_COLORS[key] });
		input.dataset.nexustoolsVoiceChangerButtonColor = key;
		input.addEventListener("input", () => {
			draft.colors[key] = validateColor(input.value, draft.colors[key]);
			preview();
		});
		const restore = el("button", SECONDARY_CSS + "flex:none;width:24px;height:24px;padding:0;", "↺");
		restore.type = "button";
		restore.title = `${BUTTON_LABELS[key]} color: back to the default (${BUTTON_COLORS[key]})`;
		restore.addEventListener("click", (ev) => {
			ev.preventDefault(); // (inside the row's label: never a click on the swatch)
			draft.colors[key] = BUTTON_COLORS[key];
			preview();
		});
		const box = el("span", "display:flex;align-items:center;gap:6px;");
		box.append(input, restore);
		field(buttons, `${BUTTON_LABELS[key]} Color`, box);
		swatches.push([key, input]);
	}
	buttons.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Generate shows its color once it is enabled."));
	const preview = () => {
		for (const [key, input] of swatches) input.value = draft.colors[key].toLowerCase();
		heightNumber.value = String(draft.waveform_height);
		heightNumber.style.borderColor = "";
		heightSlider.value = String(Math.max(WAVEFORM_HEIGHT_RANGE[0], Math.min(draft.waveform_height, WAVEFORM_HEIGHT_SLIDER_MAX)));
		node._ntvc.previewColors = { ...draft.colors };
		node._ntvc.previewHeight = draft.waveform_height;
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
		node._ntvc.previewHeight = value;
		applyLayout(node, true);
	});
	preview();

	const visibility = section("Section Visibility");
	const visibilityChoices = COLLAPSIBLE.map((name) => {
		const s = choice(["off", "on"], { off: "OFF", on: "ON" }, draft.collapsed[name] ? "on" : "off", (v) => (draft.collapsed[name] = v === "on"));
		s.dataset.nexustoolsVoiceChangerCollapsed = name;
		field(visibility, `${{ master: "Master", track_1: "New voice", track_2: "Original voice" }[name]} — Start collapsed`, s);
		return [name, s];
	});
	visibility.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "The sections' Collapse / Expand buttons and Collapse All set these too; saved with the workflow, for this node only."));

	const presets = section("Presets");
	for (const scope of ["voice_changer", ...STRIPS]) {
		const loadJson = el("button", SECONDARY_CSS + "flex:none;height:24px;padding:0 8px;", "Load JSON");
		const saveJson = el("button", SECONDARY_CSS + "flex:none;height:24px;padding:0 8px;", "Save JSON");
		loadJson.type = saveJson.type = "button";
		const all = scope === "voice_changer";
		loadJson.title = `Replace ${all ? "every section's settings, Speed, Pitch, Auto / Manual and Stereo Position" : `${SCOPE_LABEL[scope]}'s settings`} with a preset file`;
		saveJson.title = `Download ${all ? "the whole Voice Changer's settings (Speed, Pitch, Auto / Manual and Stereo Position included)" : `${SCOPE_LABEL[scope]}'s settings`} as shown`;
		loadJson.dataset.nexustoolsPreset = `load:${scope}`;
		saveJson.dataset.nexustoolsPreset = `save:${scope}`;
		loadJson.addEventListener("click", () => pickPresetFile(node, scope));
		saveJson.addEventListener("click", () => savePresetFile(node, scope));
		const box = el("span", "display:flex;gap:6px;");
		box.append(loadJson, saveJson);
		field(presets, SCOPE_LABEL[scope], box);
	}
	presets.appendChild(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Presets hold settings only (regions, Loop, Level, EQ, FX; Complete Voice Changer also Speed, Pitch, Auto / Manual and Stereo Position), never audio. Load JSON applies at once."));
	const renderNotifications = notificationControls(section("Notifications"), notifications, { field, select: choice, ...NOTIFICATION_PANEL_OPTIONS });

	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings. Nothing is saved until you press Save.";
	saveBtn.title = "Apply these settings to this node.";
	defaultBtn.title = "Apply them to this node, then make its Behavior, Stereo Position, waveform height and colors the ones every new Voice Changer starts with.";
	const reset = (gate, colors, height, stereoMode) => {
		behavior.value = draft.gate = gate;
		stereo.value = draft.stereo = stereoMode;
		previewStereo(stereoMode);
		for (const [name, s] of visibilityChoices) {
			draft.collapsed[name] = false; // every section shown
			s.value = "off";
		}
		draft.colors = colors;
		draft.waveform_height = height;
		preview();
		Object.assign(notifications, readNodeNotifications(undefined));
		renderNotifications();
	};
	resetBtn.addEventListener("click", () => reset(defaultGate(), defaultColors(), defaultHeight(), defaultStereo()));
	factoryBtn.addEventListener("click", () => reset("pass", { ...FACTORY_COLORS }, WAVEFORM_HEIGHT_DEFAULT, STEREO_DEFAULT));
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
		setCollapsed(node, draft.collapsed);
		chooseGate(node, draft.gate);
		node._ntvc.previewStereo = null;
		if (draft.stereo !== stereoOf(node)) setVolume(node, { stereo: draft.stereo });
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
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { gate: draft.gate, stereo: draft.stereo, colors: { ...draft.colors }, waveform_height: draft.waveform_height });
			if (!result.ok) toast("error", `Saved on this node. Save as default failed: ${result.error}.`);
		} catch (e) {
			toast("error", `Saved on this node. Save as default failed: ${e.message || e}`);
		}
		close();
	});
	shell.show(nodeClientRect(node), () => {
		node._ntvc.stereoPanel = null;
		node._ntvc.previewStereo = null; // Cancel: the toggle as saved
		node._ntvc.previewColors = null;
		node._ntvc.previewHeight = null;
		applyLayout(node, true);
		if (!saved && !vueNodesEnabled(app)) node.setSize([...before.size]); // Cancel: the node exactly as it was
		redrawAll(node);
	});
}

setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// --- node ---------------------------------------------------------------------------------------------------------------------------------

app.registerExtension({
	name: "NexusTools.VoiceChanger",
	setup() {
		ensureSocketStyle();
		// a switch between Vue Nodes and the classic canvas keeps the nodes and their size: each Mixer takes the new renderer's height for its layout
		app.ui?.settings?.addEventListener?.("Comfy.VueNodes.Enabled.change", () => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvc) fitHeight(node);
		});
		// a track's known source can change at any time (another file, another selection, a link): followed after every canvas frame, and after
		// every graph change (a widget edit under Vue Nodes draws no canvas frame: the stale view a reload used to fix)
		api.addEventListener("graphChanged", () => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvc) followSources(node);
			checkSourcesSoon(); // what a held result's Update output can still deliver
		});
		// an FX Loader edit (a slider drag: no canvas frame under Vue Nodes, no graph change until it ends) is heard at once
		// Simple / Advanced chosen for an effect: every FX area showing it repaints, at its new height
		globalThis.addEventListener?.(FX_EDITOR_MODE_EVENT, () => {
			for (const node of app.graph?._nodes ?? []) {
				if (node.type !== NODE_CLASS || !node._ntvc) continue;
				for (const strip of node._ntvc.strips) strip.fx.key = null;
				renderFxAreas(node);
			}
		});
		onFxChainChange((loader) => {
			for (const node of loader.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvc) followSources(node); // its own graph (a subgraph's too)
		});
		const previous = app.canvas.onDrawForeground;
		app.canvas.onDrawForeground = function () {
			const r = previous?.apply(this, arguments);
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvc) followSources(node);
			return r;
		};
	},
	afterConfigureGraph() {
		setTimeout(() => {
			for (const node of app.graph?._nodes ?? []) {
				if (node.type !== NODE_CLASS || !node._ntvc) continue;
				followSources(node);
				if (!node._ntvc.result) recallResult(node);
			}
		}, 0);
		// a link on an internal widget (made before its slot was removed) is kept, still deciding as it did, and pointed out once
		const linked = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node.inputs?.some((i) => INTERNAL_WIDGETS.includes(i.name) && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `Mixer #${node.id}`).join(", ")}: an internal input (${INTERNAL_WIDGETS.join(" / ")}) is linked (an older workflow). The link replaces what the node shows and sets: remove it.`);
	},
	// A workflow tab switch rebuilds its nodes, then hands them the tab's last outputs: a waiting result first, with its Continue.
	onNodeOutputsUpdated(outputs) {
		for (const node of app.graph?._nodes ?? []) {
			if (node.type !== NODE_CLASS || !node._ntvc) continue;
			const result = pendingOf(node)?.shown ?? pendingOf(node)?.result ?? outputs?.[nodeLocatorOf(node)]?.[UI_KEY]?.[0];
			if (result && result.master?.filename !== node._ntvc.result?.master?.filename) showResult(node, result);
			renderFooter(node);
			paintVolume(node);
		}
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntvc = { ...createBlock(this), result: null, runKeys: null, effective: null, preview: null, previewBusy: false, span: null, failure: null, previewColors: null, previewHeight: null, tracks: 0, shown: null, layout: null };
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
			const volumeWidget = widgetOf(this, "volume");
			if (volumeWidget && defaultStereo() !== STEREO_DEFAULT) volumeWidget.value = JSON.stringify({ ...volumeOf(this), stereo: defaultStereo() });
			labelVu(this);
			labelFx(this);
			labelSections(this);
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
			const widget = this.addDOMWidget("nexustools_voice_changer", "div", this._ntvc.wrapper, { serialize: false, margin: MARGIN });
			widget.serialize = false;
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), (this._ntvc.layout?.height ?? 0) + MARGIN * 2];
			applyLayout(this, false);
			renderFooter(this);
			if (this.size) this.size = this.computeSize();
			this._ntvcObserver = new ResizeObserver(() => (redrawAll(this), renderFxAreas(this))); // (a new width: the FX areas' columns, so their heights)
			for (const strip of this._ntvc.strips) this._ntvcObserver.observe(strip.canvas);
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, INTERNAL_WIDGETS); // a load, a paste or an Undo puts saved ones back
			if (this._ntvc) {
				labelVu(this);
				labelFx(this);
				labelSections(this);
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
			if (this._ntvc) {
				// a track's AUDIO source disconnected (not by loading a workflow): its route before, to tell a new source from its own route given back
				const gone = type === window.LiteGraph.INPUT && !connected && i >= 0 && !app.configuringGraph ? (this._ntvc.strips.find((s) => s.scope === i)?.route ?? null) : undefined;
				applyLayout(this, !app.configuringGraph);
				const input = type === window.LiteGraph.INPUT && connected && !app.configuringGraph ? this.inputs?.[slot]?.name : null;
				if (input === "preset" || input === "master_preset" || /^track_\d+_preset$/.test(input ?? "")) forgetUnknownPresets(this, input);
				if (input === "preset" && presetKind(this) === kindOf("mixer")) toast("warn", MIXER_PRESET_NOTE);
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
			return this._ntvc ? presetTextOf(this, scope) : null;
		};
		nodeType.prototype.nexustoolsPresetFileName = presetFileName;

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const result = message?.[UI_KEY]?.[0];
			// ComfyUI hands a Run's result to the node with that id on screen, even when the Run is another tab's: not this node's audio then
			const run = pausedRun(executingPrompt);
			if (this._ntvc && result && !(run && run.workflow !== activeWorkflow())) {
				// what the run converted, as queued (a result that came before its queue request answered: the voices of now)
				const snap = runSnaps.get(`${executingPrompt}|${this.id}`);
				const conversion = snap?.conversion ?? conversionKey(this);
				const measured = snap?.measured ?? measuredNow(this);
				noteConversion(result, conversion, measured);
				adoptRun(this, result);
				showResult(this, result);
				rememberResult(this, { ...result, runKeys: this._ntvc.runKeys, conversionKey: conversion, measured });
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
			if (this._ntvc && zoom !== this._ntvc.zoom) {
				this._ntvc.zoom = zoom;
				redrawAll(this);
			}
			return onDrawForeground?.apply(this, arguments);
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			this._ntvcObserver?.disconnect();
			closeSettingsPanel(this);
			if (transport?.node === this) stopTransport();
			if (this._ntvc) this._ntvc.rendered = null; // its Master render (a pending one too) goes with it
			// its decoded audio goes with it, whoever still holds the node object (LiteGraph's canvas keeps the last node it handled)
			if (this._ntvc) this._ntvc.preview = null;
			for (const strip of this._ntvc?.strips ?? []) {
				clearTimeout(strip.ctl?.clickTimer);
				releaseMeter(strip);
				strip.view?.request?.abort();
				strip.view = strip.wave = strip.files = null;
			}
			if (nodeDeleted() && this.graph?.isRootGraph !== false) { // deleted, not a tab switch, a load or an Undo
				for (const map of [waiting, deliveries]) map.get(activeWorkflow())?.delete(keyOf(this));
				forgetRemembered(LAST_RESULTS, lastKey(this));
				forgetResults(app, api, activeWorkflow(), [ownerOf(this)]);
			}
			return onRemoved?.apply(this, arguments);
		};
	},
});
