import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { linkSource } from "./nexustools_load_audio.js";
import { EQ_BANDS, EQ_RANGE_DB, LEVEL_RANGE_DB, MASTER_KIND, MIXER_KIND, PAN_RANGE, SCHEMA_VERSION, TIMELINE_MODES, TRACK_KIND, defaultEq, defaultState, defaultStrip, parsePreset, presetJSON, presetOf } from "./nexustools_mixer_state.js";
import { FX_EFFECTS } from "./nexustools_fx_chain.js";
import { onFxChainChange } from "./nexustools_fx_loader.js";
import { ACCENT, el } from "./nexustools_settings_panel.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, toastAs } from "./nexustools_ui_utils.js";

// Load & Save Preset - NexusTools (nodes/load_preset.py; node id NexusTools_LoadPreset): a JSON editor whose text becomes a Mixer Track preset (output `preset`), a Mixer Master
// preset (output `master_preset`) or a general preset (output `mixer_preset`, for a Mixer's or a Voice Changer's `preset`: a Mixer preset
// -- every track and the master -- or a Voice Changer preset -- its three sections with Speed and Pitch, Auto / Manual, Stereo Position),
// as its preset_kind says. The output that does not match the JSON is shown red while connected: the run stops
// there. The outputs are used one at a time: a link from one while another has any is refused at connection (onConnectOutput, LiteGraph's
// own veto: nothing is ever disconnected); `preset` may feed several tracks. A workflow that already has several is shown red
// (BOTH_OUTPUTS) and left as it is.
//
// SOCKETS. Shown as master_preset_in, track_preset_in, preset_json, preset_in (inputs) and master_preset_out, track_preset_out, preset_out
// (outputs): display names over the historical ids (master_source, track_source, text, mixer_source; preset, master_preset, mixer_preset)
// that saved workflows link to. The frontend restores inputs by id, so their order is the schema's; outputs by INDEX (0 = track, 1 =
// master, 2 = general, added last), so they keep it and are only DRAWN Master first (OUTPUT_ROW: getOutputPos under the classic canvas, a
// CSS order under Vue Nodes) -- a saved link never changes kind.
//
// SAVE MODE. `track_source` / `master_source` / `mixer_source` linked to a Mixer's (or Voice Changer's) track_N_preset / master_preset /
// preset output (a Voice Changer's `preset`: its Voice Changer preset): the editor shows, read only, those settings as the Mixer's own Save JSON writes them (the Mixer node's nexustoolsPresetText: its capturedState, presetOf, presetJSON),
// followed live -- the Mixer announces every change it redraws (its PRESET_SOURCES event), FX Loaders theirs (onFxChainChange) -- and computed
// again only then, never per frame. Load becomes Save: Save As (the browser asks before replacing a file) or, without that dialog, a
// download. The node's own JSON is never written: it is shown again when the source goes. A source that cannot be read (not a Mixer,
// a subgraph boundary) is an error and Save is unavailable -- never an older text. These inputs are read by this file only, never by the
// backend: the documented exception to the "a node reads its inputs" rule (nodes/load_preset.py). One source at a time (text or a capture
// input), and sources and outputs exclude each other (onConnectInput / onConnectOutput): no cycle through a Mixer is possible.
//
// SOURCE. One JSON text at a time: the connected `text` STRING when it is linked, else the node's own editor (the hidden `editor` widget,
// saved with the workflow). While linked the editor is read-only and shows the connected text -- read from the upstream node when it is a
// plain text value (STRING_SOURCES), else the text the last run received -- and the editing buttons are unavailable; the own text waits
// unchanged until the link goes. Nothing here ever breaks a link.
//
// VALIDATION. checkPreset reads the text with the Mixer's own parser (nexustools_mixer_state.js parsePreset, the same rules as nodes/mixer.py;
// a Voice Changer preset: parseVoiceChangerPreset, nodes/voice_changer.py's rules): empty, invalid JSON, a valid JSON that is not a Mixer
// Track, Master or general preset or a Voice Changer preset (red), or a valid one (older schemas are read as the current one; the
// text itself is never rewritten). Every way the text changes -- typing, Replace, Load, Clear, Template, Var -- goes through the same check.
// The backend checks again at run time; a run that fails here is shown too.
//
// KNOWN PRESET. knownTrackPreset(node) is what the node's `preset` output will be, when it is known before a run: the normalized preset of a
// valid text; while the text is invalid (being typed, say), the last valid one it had on the same source -- never a partial one; null when
// none was ever valid there, or while a connected text is only known at run time. A link added or removed starts it over. Consumers (Mixer -
// NexusTools' track_N_preset; knownMasterPreset, knownVoiceChangerPreset, knownGeneralKind likewise) read it on their own: when it changes the node only asks for a canvas frame, which they follow. The run itself
// reads the text again in Python, always.
//
// VAR. A small Mixer Track preset builder (Track presets only, as Template) under the buttons: its fields are read from the JSON when it opens (or when the JSON changes
// elsewhere), and each committed change writes the whole JSON again, pretty-printed, in the current schema. Values are never repaired: an overlap or
// an out-of-range Level is written as it is and shown red.

const NODE_CLASS = "NexusTools_LoadPreset";
const UI_KEY = "nexustools_load_preset";
const MIN_W = 345; // also a new node's width
const PAD = 6;
const GAP = 4;
const EDITOR_H = 130; // a new node's editor; the editor then takes whatever height the node has
const EDITOR_MIN_H = 110;
const ROW_H = 22;
const VAR_ROW = ROW_H + 3;
const STATUS_H = 30;
const FONT = "'Segoe UI', system-ui, sans-serif";
const MONO = "Consolas, 'Cascadia Mono', 'Courier New', monospace";
const COLORS = { bg: "#1b1b1b", border: "#3d4148", text: "#e6e6e6", dim: "#8a8a8a", valid: "#3fb950", invalid: "#d1242f", invalidBg: "#2b1517", panel: "#161616" };
const INVALID = new Set(["syntax", "schema", "failed"]);
const MODE_LABELS = { full: "FULL", trim: "TRIM", merge: "MERGE" };

// Upstream nodes whose STRING is known before a run: the text they hold.
const STRING_SOURCES = {
	PrimitiveStringMultiline: (origin) => widgetOf(origin, "value")?.value,
	PrimitiveString: (origin) => widgetOf(origin, "value")?.value,
	PrimitiveNode: (origin) => origin.widgets?.[0]?.value,
};

// --- the Voice Changer preset (nodes/voice_changer.py parse_voice_changer_preset, the same rules) ------------------------------------------
// Its three sections -- each a Mixer strip at mixer_schema_version (New / Original voice without their fixed Enabled, Mute, Solo) with its
// Speed and Pitch --, Auto / Manual and Stereo Position; a missing field: its default. Never audio, a model, a result or display settings.
export const VC_KIND = "nexustools_voice_changer";
const VC_SCHEMA_VERSION = 1;
const VC_SECTIONS = [["new_voice", 0, "source"], ["original_voice", 1, "target"], ["master", "master", "master"]]; // [field, scope, sections role]
const VC_FIXED = ["enabled", "mute", "solo"];
const VC_RANGES = { speed: [0.5, 2], pitch_semitones: [-12, 12] }; // nodes/voice_changer_sections.py SPEED_RANGE, PITCH_RANGE_ST
const VC_MODES = { volume: ["Auto", "Manual"], stereo: ["Center", "Preserve Original"] };
const VC_PACE = { speed: 1, pitch_semitones: 0 };
// What a Voice Changer preset sets besides its strips ({ sections: { source, target, master: { speed, pitch_semitones } }, volume, stereo }:
// the node's `sections` / `volume` widgets), the defaults first.
export const VC_DEFAULTS = Object.freeze({ sections: Object.fromEntries(VC_SECTIONS.map(([, , role]) => [role, { ...VC_PACE }])), volume: "Auto", stereo: "Preserve Original" });

export function parseVoiceChangerPreset(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`expected a JSON object, got ${Array.isArray(raw) ? "list" : raw === null ? "null" : typeof raw}`);
	if (raw.schema_version !== VC_SCHEMA_VERSION) throw new Error(`schema_version ${JSON.stringify(raw.schema_version)} is not supported (this NexusTools reads version ${VC_SCHEMA_VERSION})`);
	if (raw.preset_kind !== VC_KIND) throw new Error(`preset_kind is ${JSON.stringify(raw.preset_kind)}, expected "${VC_KIND}"`);
	const unknown = Object.keys(raw).filter((k) => !["schema_version", "preset_kind", "mixer_schema_version", "volume", "stereo", ...VC_SECTIONS.map(([name]) => name)].includes(k)).sort();
	if (unknown.length) throw new Error(`unknown field(s) ${unknown.join(", ")}`);
	const mixerVersion = raw.mixer_schema_version ?? SCHEMA_VERSION;
	if (!Number.isInteger(mixerVersion) || mixerVersion < 1 || mixerVersion > SCHEMA_VERSION) throw new Error(`mixer_schema_version ${JSON.stringify(mixerVersion)} is not supported (this NexusTools reads versions 1 to ${SCHEMA_VERSION})`);
	const out = { schema_version: VC_SCHEMA_VERSION, preset_kind: VC_KIND, mixer_schema_version: SCHEMA_VERSION };
	for (const [name, scope] of VC_SECTIONS) {
		const section = raw[name] ?? {};
		if (!section || typeof section !== "object" || Array.isArray(section)) throw new Error(`${name} must be an object`);
		const fields = Object.fromEntries(Object.entries(section).filter(([k]) => !(k in VC_PACE)));
		const fixed = scope === "master" ? [] : Object.keys(fields).filter((k) => VC_FIXED.includes(k)).sort();
		if (fixed.length) throw new Error(`${name} has unknown field(s) ${fixed.join(", ")} (always on in the Voice Changer)`);
		const kind = scope === "master" ? MASTER_KIND : TRACK_KIND;
		let strip;
		try {
			strip = parsePreset({ ...fields, schema_version: mixerVersion, preset_kind: kind }, kind);
		} catch (e) {
			throw new Error(e.message.replace("preset", name));
		}
		for (const k of ["schema_version", "preset_kind", ...VC_FIXED]) delete strip[k];
		for (const [key, [low, high]] of Object.entries(VC_RANGES)) {
			const v = section[key] ?? VC_PACE[key];
			if (typeof v !== "number" || !Number.isFinite(v) || v < low || v > high) throw new Error(`${name}.${key} must be a number from ${low} to ${high}, got ${JSON.stringify(v)}`);
			strip[key] = key === "speed" ? v : Math.round(v * 10) / 10 + 0;
		}
		out[name] = strip;
	}
	for (const [key, modes] of Object.entries(VC_MODES)) {
		out[key] = raw[key] ?? VC_DEFAULTS[key];
		if (!modes.includes(out[key])) throw new Error(`${key} must be ${modes.join(" or ")}, got ${JSON.stringify(out[key])}`);
	}
	return out;
}

// The Voice Changer preset of `state` (a Mixer state: its first two tracks and master) and `fields` (VC_DEFAULTS' shape).
export function voiceChangerPreset(state, fields) {
	const out = { schema_version: VC_SCHEMA_VERSION, preset_kind: VC_KIND, mixer_schema_version: SCHEMA_VERSION };
	for (const [name, scope, role] of VC_SECTIONS) {
		const { schema_version, preset_kind, ...strip } = presetOf(state, scope);
		for (const k of VC_FIXED) delete strip[k];
		out[name] = { ...strip, speed: fields.sections[role].speed, pitch_semitones: fields.sections[role].pitch_semitones };
	}
	return { ...out, volume: fields.volume, stereo: fields.stereo };
}

export const voiceChangerFields = (preset) => ({
	sections: Object.fromEntries(VC_SECTIONS.map(([name, , role]) => [role, { speed: preset[name].speed, pitch_semitones: preset[name].pitch_semitones }])),
	volume: preset.volume,
	stereo: preset.stereo,
});

// A Voice Changer preset's section (`scope`: 0, 1 or "master") as the Track / Master preset that initializes that strip.
export function voiceChangerStrip(preset, scope) {
	const [name] = VC_SECTIONS.find(([, s]) => s === scope);
	const { speed, pitch_semitones, ...strip } = preset[name];
	return scope === "master" ? { schema_version: SCHEMA_VERSION, preset_kind: MASTER_KIND, ...strip } : { schema_version: SCHEMA_VERSION, preset_kind: TRACK_KIND, ...strip, enabled: true, mute: false, solo: false };
}

// The outputs by index, and each preset_kind's name and the output that carries it (a Mixer and a Voice Changer preset: preset_out, the
// `preset` sockets' one type).
const OUTPUTS = ["track_preset_out", "master_preset_out", "preset_out"];
const KINDS = [
	{ kind: TRACK_KIND, name: "Mixer Track preset", slot: 0 },
	{ kind: MASTER_KIND, name: "Mixer Master preset", slot: 1 },
	{ kind: MIXER_KIND, name: "general Mixer preset", slot: 2 },
	{ kind: VC_KIND, name: "Voice Changer preset", slot: 2 },
];
const kindIndex = (kind) => KINDS.findIndex((k) => k.kind === kind);
const linkedOutputs = (node) => OUTPUTS.map((_, i) => i).filter((i) => node.outputs?.[i]?.links?.length);

// What Template writes: a current-schema Mixer Track preset, its fields in the Mixer's order; with master_preset_out alone connected, the
// Master preset a default Mixer Master saves; with preset_out alone, the general preset of a default Mixer (the Mixer's own presetOf:
// every field, its default) -- a default Voice Changer's preset when preset_out feeds a Voice Changer.
export const TEMPLATE = presetJSON({ schema_version: SCHEMA_VERSION, preset_kind: TRACK_KIND, ...defaultStrip(), regions: [{ start: 0, end: 10 }] });
export const MASTER_TEMPLATE = presetJSON(presetOf(defaultState(), "master"));
export const MIXER_TEMPLATE = presetJSON(presetOf(defaultState(), "mixer"));
export const VOICE_CHANGER_TEMPLATE = presetJSON(voiceChangerPreset(defaultState(), VC_DEFAULTS));
const TEMPLATE_BOTH = "Template: several outputs are connected, so the kind to write is ambiguous. Disconnect the ones you do not need, then press Template again.";

// Template's JSON for the outputs connected now: Master for master_preset_out alone, general for preset_out alone (a Voice Changer's
// when it feeds one), else Track (none connected: Track, as always); null with several connected (ambiguous: nothing written).
export function templateFor(node) {
	const linked = linkedOutputs(node);
	if (linked.length > 1) return null;
	if (linked[0] === 2 && node.outputs[2].links.some((id) => node.graph?.getNodeById(linkOf(node.graph, id)?.target_id)?.type === VOICE_CHANGER_CLASS)) return VOICE_CHANGER_TEMPLATE;
	return [TEMPLATE, MASTER_TEMPLATE, MIXER_TEMPLATE][linked[0] ?? 0];
}
const VOICE_CHANGER_CLASS = "NexusTools_VoiceChanger";
const linkOf = (graph, id) => (id == null ? null : (graph?.links?.get?.(id) ?? graph?.links?.[id]));

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);
const editorWidget = (node) => widgetOf(node, "editor");
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const TITLE = "Load & Save Preset - NexusTools";
const OLD_TITLE = "Load Preset - NexusTools"; // the default title of a node saved before the rename (a title of one's own is kept)
const toast = (severity, detail) => toastAs(app, TITLE, severity, detail);
export const ONE_KIND = "Load & Save Preset gives one kind of preset at a time (track_preset_out, master_preset_out or preset_out): disconnect the other output first.";
const BOTH_OUTPUTS = "Several of track_preset_out, master_preset_out and preset_out are connected: keep only the one matching the JSON.";
const bothLinked = (node) => linkedOutputs(node).length > 1;
const textLinked = (node) => node.inputs?.find((i) => i.name === "text")?.link != null;
const OUTPUT_ROW = [1, 0, 2]; // output index -> the row it is drawn on: master_preset_out (1) above track_preset_out (0), then preset_out
// The nodes Save mode reads -- the Mixer and the Voice Changer, the same strips and presets (their nexustoolsPresetText) --, each
// with its name and its tracks' section names, and the change event each announces (web/nexustools_mixer.js / nexustools_voice_changer.js: not
// imported, they import this module).
const PRESET_SOURCES = {
	NexusTools_Mixer: { name: "Mixer", track: (i) => `Track ${i + 1}`, event: "nexustools:mixer-change" },
	[VOICE_CHANGER_CLASS]: { name: "Voice Changer", track: (i) => ["New voice", "Original voice"][i], event: "nexustools:voice-changer-change" },
};
export const CAPTURE_INPUTS = Object.freeze(["track_source", "master_source", "mixer_source"]);
const captureInput = (node) => node.inputs?.find((i) => CAPTURE_INPUTS.includes(i.name) && i.link != null) ?? null;
const outputsLinked = (node) => linkedOutputs(node).length > 0;
export const SOURCES_OR_OUTPUTS = "Load & Save Preset either reads a Mixer or Voice Changer (master_preset_in / track_preset_in / preset_in) or gives a preset (master_preset_out / track_preset_out / preset_out), not both: disconnect the other side first.";
export const ONE_SOURCE = "Load & Save Preset reads one source: master_preset_in, track_preset_in, preset_in or preset_json. Disconnect the other one first.";
export const MIXER_ONLY = "master_preset_in, track_preset_in and preset_in read a Mixer - NexusTools or Voice Changer - NexusTools: connect its master_preset, track_N_preset or preset output.";
const UNRESOLVED = "Save mode: the source is not a Mixer's (or Voice Changer's) track_N_preset / master_preset / preset output that can be read here (a subgraph boundary, another node). Connect it directly.";
const SCOPE_INPUT = { master: "master_source", mixer: "mixer_source", voice_changer: "mixer_source" }; // a track index: track_source
const SCOPE_NAMES = { master: "Master", mixer: "general preset", voice_changer: "Voice Changer preset" };

// What a linked capture input reads, through legacy Reroutes: { mixer, scope (a track index, "master", "mixer": a Mixer's general preset, or
// "voice_changer": a Voice Changer's `preset`, its Voice Changer preset), label } or { error }.
export function captureSource(node) {
	const input = captureInput(node);
	const graph = node.graph;
	let link = linkOf(graph, input?.link);
	let origin = link && graph.getNodeById(link.origin_id);
	while (origin?.type === "Reroute") {
		link = linkOf(graph, origin.inputs?.[0]?.link);
		origin = link && graph.getNodeById(link.origin_id);
	}
	const kind = PRESET_SOURCES[origin?.type];
	const name = kind && typeof origin.nexustoolsPresetText === "function" ? origin.outputs?.[link.origin_slot]?.name : null;
	const track = /^track_(\d+)_preset$/.exec(name ?? "");
	const scope = { master_preset: "master", preset: origin?.type === VOICE_CHANGER_CLASS ? "voice_changer" : "mixer" }[name] ?? (track ? Number(track[1]) - 1 : null);
	if (scope === null || (SCOPE_INPUT[scope] ?? "track_source") !== input.name) return { error: UNRESOLVED };
	return { mixer: origin, scope, label: `${kind.name} #${origin.id} ${SCOPE_NAMES[scope] ?? kind.track(scope)}` };
}

// Save mode's text, computed again only after a change was announced (st.captureStale): { text (null: no source), error, fileName, label }.
function capture(node) {
	const st = node._ntlp;
	if (st.captureStale || !st.capture) {
		st.captureStale = false;
		const source = captureSource(node);
		st.capture = source.error
			? { text: null, error: source.error }
			: { text: source.mixer.nexustoolsPresetText(source.scope), error: null, fileName: source.mixer.nexustoolsPresetFileName(source.scope), label: source.label };
	}
	return st.capture;
}

const markCaptures = (nodes) => {
	for (const node of nodes) {
		if (node.type !== NODE_CLASS || !node._ntlp || !captureInput(node)) continue;
		node._ntlp.captureStale = true;
		render(node);
	}
};

const fxName = (id) => FX_EFFECTS[id]?.label ?? id;

// The JSON text's state: { status: "empty" | "valid" | "syntax" | "schema", message, preset (valid only), raw (parsed JSON) }.
export function checkPreset(text) {
	if (!text.trim()) return { status: "empty", message: "Empty: write, paste or Load a Mixer Track, Master or general preset or a Voice Changer preset, or use Template." };
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (e) {
		return { status: "syntax", message: `Invalid JSON: ${e.message}` };
	}
	const { kind, name } = KINDS[Math.max(0, kindIndex(raw?.preset_kind))]; // any other kind: read (and refused) as a Track preset
	try {
		const vc = kind === VC_KIND;
		const preset = vc ? parseVoiceChangerPreset(raw) : parsePreset(raw, kind);
		const old = vc ? raw.mixer_schema_version ?? SCHEMA_VERSION : raw.schema_version;
		const migrated = old !== SCHEMA_VERSION ? ` (${vc ? "Mixer schema" : "schema"} ${old}, read as schema ${SCHEMA_VERSION})` : "";
		// a strip's FX, read only (an FX Loader edits FX): their names in order, a disabled one in parentheses, an effect this NexusTools lacks by its id
		const fx = preset.effects?.fx_chain?.effects.map((e) => (e.enabled ? fxName(e.id) : `(${fxName(e.id)})`)).join(" → ");
		return { status: "valid", message: `Valid ${name}${migrated}${fx ? ` · FX: ${fx}` : ""}`, preset, raw };
	} catch (e) {
		return { status: "schema", message: `Invalid ${name}: ${e.message}`, raw };
	}
}

// The JSON the node reads: { linked, text, capture? } -- text null while linked to a value only known at run time (not run yet), or to a
// capture source that cannot be read (capture.error).
export function sourceOf(node) {
	if (captureInput(node)) {
		const c = capture(node);
		return { linked: true, text: c.text, capture: c };
	}
	if (!textLinked(node)) return { linked: false, text: editorWidget(node).value ?? "" };
	const origin = linkSource(node.graph, node.inputs.find((i) => i.name === "text").link);
	const known = origin?.mode === 0 ? STRING_SOURCES[origin.type]?.(origin) : undefined;
	return { linked: true, text: typeof known === "string" ? known : node._ntlp.received };
}

// The source's text and its check, cached on the node: { linked, text, check (null: text unknown) }.
function current(node) {
	const st = node._ntlp;
	const { linked, text, capture } = sourceOf(node);
	if (text !== st.checked) {
		st.checked = text;
		st.check = text === null ? null : checkPreset(text);
	}
	return { linked, text, check: st.check, capture };
}

// What the `preset` output will be, known before a run (see KNOWN PRESET), or null.
export function knownTrackPreset(node) {
	const st = node._ntlp;
	if (!st) return null;
	if (captureInput(node)) return (st.known = null); // Save mode gives no preset
	const { text, check } = current(node);
	if (check?.status === "valid") st.known = check.preset.preset_kind === TRACK_KIND ? check.preset : null; // a Master preset: `preset` gives none
	else if (text === null) st.known = null;
	return st.known;
}

// What the `master_preset` output will be, known before a run (knownTrackPreset's rule), or null.
export function knownMasterPreset(node) {
	const st = node._ntlp;
	if (!st) return null;
	if (captureInput(node)) return (st.knownMaster = null);
	const { text, check } = current(node);
	if (check?.status === "valid") st.knownMaster = check.preset.preset_kind === MASTER_KIND ? check.preset : null;
	else if (text === null) st.knownMaster = null;
	return st.knownMaster ?? null;
}

// The Voice Changer preset the `mixer_preset` output (preset_out) will be, known before a run (knownTrackPreset's rule), or null.
export function knownVoiceChangerPreset(node) {
	const st = node._ntlp;
	if (!st) return null;
	if (captureInput(node)) return (st.knownVoiceChanger = null);
	const { text, check } = current(node);
	if (check?.status === "valid") st.knownVoiceChanger = check.preset.preset_kind === VC_KIND ? check.preset : null;
	else if (text === null) st.knownVoiceChanger = null;
	return st.knownVoiceChanger ?? null;
}

// The kind of preset the `mixer_preset` output (preset_out) will carry, known before a run (a valid JSON's: MIXER_KIND or VC_KIND), or null.
export function knownGeneralKind(node) {
	if (!node._ntlp || captureInput(node)) return null;
	const kind = current(node).check?.status === "valid" ? current(node).check.preset.preset_kind : null;
	return kind === MIXER_KIND || kind === VC_KIND ? kind : null;
}

// The builder's fields from a JSON text: its preset's, the defaults for an empty text, or null (not a valid preset).
function draftFrom(text) {
	const check = checkPreset(text);
	if (check.status === "empty") return defaultStrip();
	if (check.status !== "valid" || check.preset.preset_kind !== TRACK_KIND) return null;
	const { schema_version, preset_kind, ...strip } = check.preset;
	return strip;
}

const byStart = (a, b) => (a.start ?? Infinity) - (b.start ?? Infinity);
const draftText = (d) =>
	presetJSON({ schema_version: SCHEMA_VERSION, preset_kind: TRACK_KIND, regions: [...d.regions].sort(byStart), loop: d.loop, level_db: d.level_db, pan: d.pan, enabled: d.enabled, mute: d.mute, solo: d.solo, timeline_mode: d.timeline_mode, effects: d.effects });

// --- the text --------------------------------------------------------------------------------------------------------------------------

// The node's own JSON replaced (one change for Undo), then checked like any other text.
function setText(node, text) {
	const w = editorWidget(node);
	if (w.value !== text) {
		tracker()?.beforeChange?.();
		w.value = text;
		w.callback?.(text);
		tracker()?.afterChange?.();
	}
	render(node);
}

async function copyText(node) {
	try {
		await navigator.clipboard.writeText(node._ntlp.editor.value);
		toast("info", "JSON copied to the clipboard.");
	} catch (e) {
		toast("error", `Could not copy to the clipboard (${e?.message ?? e}). Select the text and press Ctrl+C instead.`);
	}
}

async function replaceText(node) {
	let text;
	try {
		text = await navigator.clipboard.readText();
	} catch (e) {
		toast("error", `Could not read the clipboard (${e?.message ?? e}). The JSON is unchanged: paste with Ctrl+V in the editor instead.`);
		return;
	}
	setText(node, text);
}

// A local .json file read as text, nothing uploaded.
function loadFile(node) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".json,application/json";
	input.onchange = async () => {
		const file = input.files?.[0];
		if (file) setText(node, await file.text());
	};
	input.click();
}

// Save mode: the JSON shown, to a local file. Save As where the browser has a save dialog (Chromium on localhost or https: the user picks the
// place and name, and the browser asks before replacing a file -- Save Video's rule), else a download (the browser's own folder and naming,
// never replacing a file).
async function saveFile(node) {
	const { text, check, capture } = current(node);
	if (!capture || check?.status !== "valid") return;
	const blob = new Blob([text], { type: "application/json;charset=utf-8" });
	if (window.showSaveFilePicker) {
		let handle;
		try {
			handle = await window.showSaveFilePicker({ suggestedName: capture.fileName, types: [{ description: "Mixer preset (JSON)", accept: { "application/json": [".json"] } }] });
		} catch (e) {
			if (e.name === "AbortError") return; // the user cancelled
		}
		if (handle) {
			try {
				const writable = await handle.createWritable();
				await writable.write(blob);
				await writable.close();
				toast("success", `${capture.label} saved as ${handle.name}.`);
			} catch (e) {
				toast("error", `Saving ${handle.name} failed: ${e.message}`);
			}
			return;
		}
	}
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = capture.fileName;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}

// --- the block -------------------------------------------------------------------------------------------------------------------------

function button(label, title, run) {
	const b = el("button", `flex:1 1 0;min-width:0;height:${ROW_H}px;padding:0 4px;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};font:11px ${FONT};cursor:pointer;`, label);
	b.type = "button";
	b.title = title;
	b.addEventListener("click", run);
	return b;
}

function createBlock(node) {
	const wrapper = el("div", `display:flex;flex-direction:column;gap:${GAP}px;width:100%;height:100%;box-sizing:border-box;padding:${PAD}px 0;overflow:hidden;font:11px ${FONT};color:${COLORS.text};`);
	wrapper.dataset.nexustoolsLoadPreset = "1";
	// the editor's keys, clipboard and presses are its own, never the graph's (Delete, Ctrl+C / Ctrl+V on nodes...)
	for (const type of ["keydown", "keyup", "keypress", "paste", "copy", "cut", "pointerdown"]) wrapper.addEventListener(type, (e) => e.stopPropagation());
	const editor = el("textarea", `scrollbar-gutter:stable;flex:1 1 0;min-height:${EDITOR_MIN_H}px;box-sizing:border-box;margin:0;padding:6px;resize:none;border:1px solid ${COLORS.border};border-radius:4px;background:${COLORS.bg};color:${COLORS.text};font:11px/1.35 ${MONO};white-space:pre;overflow:auto;outline:none;tab-size:2;`);
	editor.spellcheck = false;
	editor.className = "nexustools-lp-editor"; // its scrollbar and its wheel: ensureStyle, scrollWheel
	editor.placeholder = "Mixer Track, Master, general or Voice Changer preset JSON";
	editor.addEventListener("input", () => {
		if (editor.readOnly) return;
		editorWidget(node).value = editor.value;
		render(node);
	});
	editor.addEventListener("change", () => tracker()?.checkState?.());
	const buttons = {
		copy: button("Copy", "Copy the whole JSON to the clipboard.", () => copyText(node)),
		replace: button("Replace", "Replace the JSON with the clipboard's text.", () => replaceText(node)),
		load: button("Load", "Replace the JSON with a local .json file (read only, nothing is uploaded).", () => (captureInput(node) ? saveFile(node) : loadFile(node))),
		clear: button("Clear", "Empty the JSON.", () => setText(node, "")),
		template: button("Template", "Replace the JSON with a current preset example: Master when master_preset_out is connected, general when preset_out is (a Voice Changer's when it feeds one), else Track.", () => {
			const text = templateFor(node);
			if (text === null) return toast("warn", TEMPLATE_BOTH);
			setText(node, text);
		}),
		var: button("Var", "Show or hide the Mixer Track preset builder.", () => toggleVar(node)),
	};
	const row = el("div", `display:flex;gap:4px;flex:none;`);
	row.append(...Object.values(buttons));
	const status = el("div", `flex:none;height:${STATUS_H}px;overflow:hidden;line-height:15px;word-break:break-word;`);
	const varPanel = el("div", `display:none;flex-direction:column;gap:3px;flex:none;padding:4px 6px;box-sizing:border-box;border-radius:4px;background:${COLORS.panel};`);
	wrapper.append(editor, row, status, varPanel);
	return { wrapper, editor, buttons, status, varPanel, received: null, failure: null, known: null, notified: null, varOpen: false, draft: null, draftText: null, checked: null, check: null, rows: 0, varShown: 0, capture: null, captureStale: true };
}

// The block's height with the editor at its smallest: the node's minimum. The editor takes every pixel the node has above it (the node's
// own size, which the user sets and the workflow keeps: Load Video's rule, computeLayoutSize); the buttons, the status line and the Var
// builder stay under it. The text, typed or followed live in Save mode, never resizes the node.
const varRows = (st) => (st.draft ? 1 + Math.max(1, st.draft.regions.length) + 7 : 1);
const varHeight = (st) => (st.varOpen ? GAP + varRows(st) * VAR_ROW + 8 : 0);
const minBlockHeight = (node) => PAD * 2 + EDITOR_MIN_H + GAP + ROW_H + GAP + STATUS_H + varHeight(node._ntlp);

// The Var builder opened, closed or given a row: the node grows or shrinks by exactly that much, so the editor keeps its height. Never
// smaller than its minimum, never while a workflow loads (its saved size is kept).
function fit(node) {
	const st = node._ntlp;
	const extra = varHeight(st);
	const delta = extra - st.varShown;
	st.varShown = extra;
	st.wrapper.style.minHeight = `${minBlockHeight(node)}px`;
	node.setDirtyCanvas(true, true);
	if (app.configuringGraph || !delta) return;
	node.setSize([node.size[0], Math.max(node.size[1] + delta, node.computeSize()[1])]);
}

// Shows the source, its state and the controls it allows. Cheap when nothing changed (called on every canvas frame).
export function render(node) {
	const st = node._ntlp;
	if (!st) return;
	const { linked, text, capture } = current(node);
	const known = [knownTrackPreset(node), knownVoiceChangerPreset(node), knownGeneralKind(node)].find(Boolean) ?? null;
	if (known !== st.notified) {
		st.notified = known;
		node.graph?.setDirtyCanvas?.(true, true); // a frame: the nodes reading it follow
	}
	const shown = text ?? "";
	if (st.editor.value !== shown) {
		// a live update keeps where the user is: the scroll position and, while focused, the selection
		const { scrollTop, selectionStart, selectionEnd } = st.editor;
		const focused = document.activeElement === st.editor;
		st.editor.value = shown;
		st.editor.scrollTop = scrollTop;
		if (focused) st.editor.setSelectionRange(Math.min(selectionStart, shown.length), Math.min(selectionEnd, shown.length));
	}
	st.editor.readOnly = linked;
	st.editor.placeholder = capture ? "" : linked ? "The connected text is read when the workflow runs." : "Mixer Track, Master, general or Voice Changer preset JSON";
	// a run's failure stands while the text it read is not known here
	let state = capture?.error ? { status: "failed", message: capture.error }
		: text === null ? (st.failure ? { status: "failed", message: st.failure } : { status: "pending", message: "Connected: the text is read when the workflow runs." }) : st.check;
	const both = bothLinked(node); // an older workflow: shown, never changed
	if (both) state = { status: "schema", message: BOTH_OUTPUTS };
	// the output that does not match the JSON's kind, while connected: the run stops there (an ExecutionBlocker)
	const right = state.status === "valid" ? KINDS[kindIndex(state.preset.preset_kind)].slot : -1;
	const wrong = right < 0 ? undefined : linkedOutputs(node).find((i) => i !== right);
	if (!both && wrong !== undefined) state = { status: "schema", message: `${state.message} · connect ${OUTPUTS[right]}, not ${OUTPUTS[wrong]}` };
	st.state = state.status;
	const bad = INVALID.has(state.status);
	st.wrapper.dataset.state = state.status;
	st.editor.style.borderColor = bad ? COLORS.invalid : COLORS.border;
	st.editor.style.background = bad ? COLORS.invalidBg : COLORS.bg;
	st.editor.style.color = linked ? COLORS.dim : COLORS.text;
	const message = capture && text !== null ? `Save mode · ${capture.label} · ${state.message}` : linked && text !== null ? `Connected · ${state.message}` : state.message;
	st.status.textContent = message;
	st.status.title = message;
	st.status.style.color = bad ? COLORS.invalid : state.status === "valid" ? COLORS.valid : COLORS.dim;
	st.buttons.load.textContent = capture ? "Save" : "Load";
	st.buttons.load.title = capture ? "Save this JSON to a local file (Save As: the browser asks before replacing a file)." : "Replace the JSON with a local .json file (read only, nothing is uploaded).";
	for (const name of ["replace", "load", "clear", "template", "var"]) {
		const off = name === "load" && capture ? state.status !== "valid" : linked;
		st.buttons[name].disabled = off;
		st.buttons[name].style.opacity = off ? "0.45" : "1";
		st.buttons[name].style.cursor = off ? "default" : "pointer";
	}
	if (linked && st.varOpen) return toggleVar(node);
	if (st.varOpen && shown !== st.draftText) {
		st.draft = draftFrom(shown);
		st.draftText = shown;
		renderVar(node);
	}
	st.buttons.var.style.borderColor = st.varOpen ? ACCENT : "#4a4a4a";
}

// --- Var: the Mixer Track preset builder ------------------------------------------------------------------------------------------------

function toggleVar(node) {
	const st = node._ntlp;
	st.varOpen = !st.varOpen;
	st.draftText = null; // read from the JSON on opening
	st.varPanel.style.display = st.varOpen ? "flex" : "none";
	render(node);
	if (!st.varOpen) fit(node);
}

// A builder change: the whole JSON written again from the fields (its regions in time order; the rows stay where they are while edited).
function commit(node) {
	const st = node._ntlp;
	st.draftText = draftText(st.draft);
	setText(node, st.draftText);
	renderVar(node);
}

const label = (text, css = "") => el("span", `flex:none;color:${COLORS.dim};${css}`, text);
const FIELD_CSS = `box-sizing:border-box;height:${ROW_H - 2}px;margin:0;padding:0 4px;border:1px solid ${COLORS.border};border-radius:3px;background:${COLORS.bg};color:${COLORS.text};font:11px ${FONT};`;

function numberField(value, onCommit, css = "width:84px;") {
	const input = el("input", FIELD_CSS + css);
	input.type = "number";
	input.step = "any";
	input.value = value == null ? "" : String(value);
	// "" (an emptied field) is written as null: the JSON then says what is missing instead of a 0 made up here
	input.addEventListener("change", () => onCommit(input.value === "" ? null : Number(input.value)));
	return input;
}

function varRow(...children) {
	const row = el("div", `display:flex;align-items:center;gap:6px;height:${ROW_H}px;flex:none;`);
	row.append(...children);
	return row;
}

function renderVar(node) {
	const st = node._ntlp;
	const panel = st.varPanel;
	panel.replaceChildren();
	const d = st.draft;
	if (!d) {
		panel.appendChild(varRow(el("span", `color:${COLORS.invalid};`, st.check?.status === "valid" ? "Var builds Mixer Track presets only." : "Fix JSON or use Template first.")));
	} else {
		const add = button("+ Region", "Add a region after the last one.", () => {
			const last = d.regions.at(-1)?.end;
			const start = Number.isFinite(last) ? last : 0;
			d.regions.push({ start, end: start + 1 });
			commit(node);
		});
		add.style.flex = "none";
		panel.appendChild(varRow(el("span", "flex:1 1 auto;font-weight:600;", "Regions (source seconds)"), add));
		if (!d.regions.length) panel.appendChild(varRow(label("No region: the whole track is active.")));
		d.regions.forEach((r, i) => {
			const remove = button("×", "Remove this region.", () => {
				d.regions.splice(i, 1);
				commit(node);
			});
			remove.style.flex = "none";
			remove.style.width = `${ROW_H}px`;
			const field = (key) => numberField(r[key], (v) => ((r[key] = v), commit(node)));
			panel.appendChild(varRow(label("Start"), field("start"), label("End"), field("end"), remove));
		});
		const toggle = (key, text) => {
			const box = el("input", "margin:0;cursor:pointer;");
			box.type = "checkbox";
			box.checked = d[key];
			box.addEventListener("change", () => ((d[key] = box.checked), commit(node)));
			const wrap = el("label", "display:flex;align-items:center;gap:4px;cursor:pointer;");
			wrap.append(box, el("span", "", text));
			return wrap;
		};
		panel.appendChild(varRow(toggle("loop", "Loop"), toggle("enabled", "Enabled"), toggle("mute", "Mute"), toggle("solo", "Solo")));
		const level = numberField(d.level_db, (v) => ((d.level_db = v), commit(node)), "width:70px;");
		level.step = "0.1";
		level.min = String(LEVEL_RANGE_DB[0]);
		level.max = String(LEVEL_RANGE_DB[1]);
		panel.appendChild(varRow(label("Level"), level, label(`dB (${LEVEL_RANGE_DB[0]} to +${LEVEL_RANGE_DB[1]})`)));
		const pan = numberField(d.pan, (v) => ((d.pan = v), commit(node)), "width:70px;");
		pan.step = "0.01";
		pan.min = String(PAN_RANGE[0]);
		pan.max = String(PAN_RANGE[1]);
		panel.appendChild(varRow(label("Pan"), pan, label(`(${PAN_RANGE[0]} left, 0 center, +${PAN_RANGE[1]} right)`)));
		const modes = TIMELINE_MODES.map((mode) => {
			const b = button(MODE_LABELS[mode], `Timeline ${MODE_LABELS[mode]}`, () => ((d.timeline_mode = mode), commit(node)));
			b.style.flex = "none";
			b.style.minWidth = "52px";
			b.dataset.mode = mode;
			if (d.timeline_mode === mode) Object.assign(b.style, { background: ACCENT, borderColor: ACCENT, fontWeight: "600" });
			return b;
		});
		panel.appendChild(varRow(label("Timeline"), ...modes));
		// the track's graphic EQ: Enabled, Preamp, then its ten bands (dB); a change writes the whole EQ, values as typed (never repaired)
		const eq = d.effects.eq ?? defaultEq();
		const setEq = (fields) => {
			d.effects = { ...d.effects, eq: { ...eq, bands_db: [...eq.bands_db], ...fields } }; // its FX chain kept as it is
			commit(node);
		};
		const eqBox = el("input", "margin:0;cursor:pointer;");
		eqBox.type = "checkbox";
		eqBox.checked = eq.enabled;
		eqBox.addEventListener("change", () => setEq({ enabled: eqBox.checked }));
		const eqToggle = el("label", "display:flex;align-items:center;gap:4px;cursor:pointer;");
		eqToggle.append(eqBox, el("span", "", "EQ"));
		const gainField = (value, onCommit) => {
			const input = numberField(value, onCommit, "width:36px;");
			input.step = "0.1";
			input.min = String(EQ_RANGE_DB[0]);
			input.max = String(EQ_RANGE_DB[1]);
			return input;
		};
		panel.appendChild(varRow(eqToggle, label("Preamp"), gainField(eq.preamp_db, (v) => setEq({ preamp_db: v })), label(`dB (bands below: ${EQ_RANGE_DB[0]} to +${EQ_RANGE_DB[1]})`)));
		for (const half of [EQ_BANDS.slice(0, 5), EQ_BANDS.slice(5)]) {
			panel.appendChild(varRow(...half.flatMap((band) => [label(band.label), gainField(eq.bands_db[band.index], (v) => setEq({ bands_db: eq.bands_db.map((g, i) => (i === band.index ? v : g)) }))])));
		}
	}
	if (varRows(st) !== st.rows || varHeight(st) !== st.varShown) {
		st.rows = varRows(st);
		fit(node);
	}
}

// --- runs --------------------------------------------------------------------------------------------------------------------------------

// A run that failed in this node: its reason, while the text it read is not known here.
api.addEventListener("execution_error", ({ detail }) => {
	const node = detail?.node_id == null ? null : app.graph?.getNodeById(String(detail.node_id));
	if (node?.type !== NODE_CLASS || !node._ntlp) return;
	node._ntlp.failure = String(detail.exception_message ?? "error").trim().split("\n")[0].replace(/^Load & Save Preset - NexusTools: /, "");
	node._ntlp.received = null;
	render(node);
});

const renderAll = () => {
	const graph = app.canvas?.graph ?? app.graph;
	markCaptures(graph?._nodes ?? []);
	for (const node of graph?._nodes ?? []) if (node.type === NODE_CLASS) render(node);
};

// The editor's scrollbar in the NexusTools Help's colors (WebKit / Chromium; Firefox: scrollbar-color), and Vue Nodes' outputs drawn Master
// first (OUTPUT_ROW: the DOM keeps the index order, the flex column shows them the other way).
function ensureStyle() {
	if (document.getElementById("nexustools-load-preset-style")) return;
	const style = document.createElement("style");
	style.id = "nexustools-load-preset-style";
	style.textContent = `
.nexustools-lp-editor::-webkit-scrollbar { width: 10px; height: 10px; }
.nexustools-lp-editor::-webkit-scrollbar-track { background: ${COLORS.bg}; border-radius: 4px; }
.nexustools-lp-editor::-webkit-scrollbar-thumb { background-color: #5c5653; border-radius: 5px; border: 2px solid ${COLORS.bg}; }
.nexustools-lp-editor::-webkit-scrollbar-thumb:hover { background-color: #7d7673; }
.nexustools-lp-editor::-webkit-scrollbar-corner { background: ${COLORS.bg}; }
@supports not selector(::-webkit-scrollbar) { .nexustools-lp-editor { scrollbar-width: thin; scrollbar-color: #5c5653 ${COLORS.bg}; } }
.lg-node:has([data-nexustools-load-preset]) .lg-slot--output:nth-child(1) { order: ${OUTPUT_ROW[0]}; }
.lg-node:has([data-nexustools-load-preset]) .lg-slot--output:nth-child(2) { order: ${OUTPUT_ROW[1]}; }
.lg-node:has([data-nexustools-load-preset]) .lg-slot--output:nth-child(3) { order: ${OUTPUT_ROW[2]}; }`;
	document.head.appendChild(style);
}

// The wheel over an editor whose JSON is taller than it scrolls the JSON (the browser's own scrolling) instead of zooming the canvas;
// Ctrl / Cmd + wheel still zooms. Stopped at the window's capture phase, before the canvas sees it: Vue Nodes handle the wheel in their
// own capture phase, ahead of the editor. Nothing else is touched: any other wheel goes on as before.
function scrollWheel(e) {
	const editor = e.target instanceof Element ? e.target.closest(".nexustools-lp-editor") : null;
	if (editor && !e.ctrlKey && !e.metaKey && editor.scrollHeight > editor.clientHeight) e.stopPropagation();
}

app.registerExtension({
	name: "NexusTools.LoadPreset",
	setup() {
		ensureStyle();
		window.addEventListener("wheel", scrollWheel, { capture: true, passive: true });
		// Vue Nodes draw no canvas frame for an upstream text edited there
		api.addEventListener("graphChanged", renderAll);
		// Save mode follows its Mixer: every change the Mixer redraws, every FX Loader edit (a slider drag included)
		for (const { event } of Object.values(PRESET_SOURCES)) window.addEventListener(event, (e) => markCaptures(e.detail?.graph?._nodes ?? []));
		onFxChainChange((loader) => markCaptures(loader.graph?._nodes ?? []));
	},
	// a loaded workflow: the upstream nodes' values are restored after this node's own configure
	afterConfigureGraph() {
		renderAll();
		// a link on the editor (made before its slot was removed) is kept, still deciding as it did, and pointed out once
		const linked = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node.inputs?.some((i) => i.name === "editor" && i.link != null));
		if (linked.length) toast("warn", `${linked.map((node) => `${TITLE} #${node.id}`).join(", ")}: its internal editor input is linked (an older workflow). The link replaces the JSON edited on the node: remove it (preset_json is the input for a text).`);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;
		// each input's name as the definition shows it (display_name): a node saved before the rename gets it at load (frontend 1.43.17
		// keeps a saved input's old name; outputs it renames itself) -- a name the user gave a socket (its label) still wins
		const inputNames = Object.fromEntries(Object.entries({ ...nodeData.input?.required, ...nodeData.input?.optional }).map(([id, spec]) => [id, spec?.[1]?.display_name]).filter(([, shown]) => shown));

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const w = editorWidget(this);
			w.hidden = true; // edited in the block; keeps its value (configure() restores it)
			w.options.hidden = true;
			dropInternalSlots(this, ["editor"]); // edited in the block only: never a link (preset_json is the text input)
			this._ntlp = createBlock(this);
			const widget = this.addDOMWidget("nexustools_load_preset", "div", this._ntlp.wrapper, { serialize: false, getMinHeight: () => minBlockHeight(this) });
			widget.serialize = false;
			// no computeSize: the block takes the node's spare height, in both renderers (Load Video's player)
			widget.computeLayoutSize = () => ({ minHeight: minBlockHeight(this), minWidth: 1 });
			this._ntlp.wrapper.style.minHeight = `${minBlockHeight(this)}px`;
			render(this);
			if (this.size) this.size = [MIN_W, this.computeSize()[1] + EDITOR_H - EDITOR_MIN_H]; // a new node (a saved one gets its size back in configure)
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			if (this.title === OLD_TITLE) this.title = TITLE; // the old default title only: a title of one's own stays
			dropInternalSlotsLater(this, ["editor"]); // a load, a paste or an Undo puts a saved one back
			for (const slot of this.inputs ?? []) if (inputNames[slot.name]) slot.localized_name = inputNames[slot.name];
			render(this);
			if (bothLinked(this)) toast("warn", BOTH_OUTPUTS); // once, as it loads
			return r;
		};

		// one output at a time: a link from one while the other has any is refused (the existing links stay)
		const onConnectOutput = nodeType.prototype.onConnectOutput;
		nodeType.prototype.onConnectOutput = function (slot) {
			if (onConnectOutput?.apply(this, arguments) === false) return false;
			if (captureInput(this)) {
				toast("warn", SOURCES_OR_OUTPUTS);
				return false;
			}
			if (!linkedOutputs(this).some((i) => i !== slot)) return true;
			toast("warn", ONE_KIND);
			return false;
		};

		// Save mode's sources: one source at a time, never with an output, and only a Mixer (a link to a Reroute is checked once it resolves).
		const getOutputPos = nodeType.prototype.getOutputPos;
		nodeType.prototype.getOutputPos = function (slot) {
			return getOutputPos.call(this, OUTPUT_ROW[slot] ?? slot);
		};

		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot, type, output, originNode) {
			if (onConnectInput?.apply(this, arguments) === false || replacesInternalLink(this, slot, ["editor"])) return false;
			const name = this.inputs?.[slot]?.name;
			const source = originNode?.type === "Reroute" ? linkSource(this.graph, originNode.inputs?.[0]?.link) : originNode;
			const otherSource = this.inputs?.some((i) => i.link != null && i.name !== name && (i.name === "text" || CAPTURE_INPUTS.includes(i.name)));
			let refusal = null;
			if (CAPTURE_INPUTS.includes(name)) refusal = outputsLinked(this) ? SOURCES_OR_OUTPUTS : otherSource ? ONE_SOURCE : source && !(source.type in PRESET_SOURCES) ? MIXER_ONLY : null;
			else if (name === "text" && captureInput(this)) refusal = ONE_SOURCE;
			if (!refusal) return true;
			toast("warn", refusal);
			return false;
		};

		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			// an older workflow's link on the editor removed: its slot goes too, once LiteGraph has finished the disconnection
			if (this.inputs?.some((i) => i.name === "editor" && i.link == null)) dropInternalSlotsLater(this, ["editor"]);
			if (this._ntlp) {
				this._ntlp.received = null; // what a run received belongs to the link it came by
				this._ntlp.failure = null;
				this._ntlp.known = null; // so does the last valid preset
				this._ntlp.captureStale = true;
				render(this);
			}
			return r;
		};

		const onExecuted = nodeType.prototype.onExecuted;
		nodeType.prototype.onExecuted = function (message) {
			const r = onExecuted?.apply(this, arguments);
			const text = message?.[UI_KEY]?.[0]?.text;
			if (this._ntlp && typeof text === "string") {
				this._ntlp.received = text;
				this._ntlp.failure = null;
				render(this);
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
			render(this); // an upstream text edited on the canvas
			return onDrawForeground?.apply(this, arguments);
		};
	},
});
