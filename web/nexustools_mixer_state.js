// Mixer - NexusTools: its settings data and its strip geometry, pure (runs under node --test). The preset schema is nodes/mixer.py's, checked
// the same way (the two validators read the same cases: the dev test suite's support/mixer_preset_cases.json).
//
// A track strip is { regions, loop, level_db, enabled, mute, solo, timeline_mode, effects }, the master's { regions, play_region, loop, level_db,
// timeline_mode, effects } (each strip's timeline_mode its own: "full" | "trim" | "merge"): regions [{ start, end }, ...] in time order, never
// overlapping (touching is fine) -- a track's in its source seconds, where it is active (none: all of it); the master's in the bus seconds,
// what its TRIM / MERGE keep (none: the tracks decide) --; the master's play_region null or one { start, end }: an older workflow's single
// master region (playback only, on the master's timeline of its mode), never in the output; level_db in LEVEL_RANGE_DB at 0.1 dB, enabled / mute / solo true | false (Mute / Solo: the
// master's only, masterHeard), effects {} or { eq: { enabled, preamp_db, bands_db }, fx_chain } -- the strip's graphic EQ (EQ_BANDS) and the
// FX it should sound with (an FX chain, web/nexustools_fx_chain.js: its structure only, an effect this machine lacks kept; absent: none,
// an empty one normalized away), applied over the strip's FX Loader only where that Loader holds them (resolveFx); schema 11 may add its
// Volume Envelope (nexustools_envelope.js: absent when it is the factory one).
//     track preset   { schema_version: 11, preset_kind: "nexustools_mixer_track", ...track strip }
//     master preset  { schema_version: 11, preset_kind: "nexustools_mixer_master", ...master strip }
//     Mixer preset   { schema_version: 11, preset_kind: "nexustools_mixer", tracks: [track strip x TRACKS], master: master strip, global: {} }
// A missing strip field takes its default; an unknown field, another kind or an unknown schema version is refused; regions out of time order
// are put in order, overlapping ones are refused (never merged). Schema 1 (no level_db), schema 2 (no enabled, no timeline_mode), schema 3
// (one track region), schema 4 (no track timeline_mode) and schema 5 (4 tracks) are migrated (level_db 0, enabled true, timeline_mode
// "full", region null -> regions [], a region -> [it]; schemas 1 to 5 hold exactly 4 tracks: tracks 5 to TRACKS get their defaults; schemas
// 1 to 6 have no mute / solo: false; schemas 1 to 7 no pan: 0; a track had no effects before schema 9: its EQ off; the master's schema-8 EQ
// becomes the closest graphic EQ, OLD_EQ; no strip had FX before schema 10: none; the master's one region before schema 11: its play_region,
// no regions -- the same sound).
// Presets never hold audio. The node's own state (its hidden `state` widget) is a Mixer preset.

import { isDefault as defaultEnvelope, parseEnvelope } from "./nexustools_envelope.js";
import { parseChainStructure } from "./nexustools_fx_chain.js";

export const TRACKS = 10; // the one track count (nodes/mixer.py TRACKS): sockets, strips, presets and the mix follow it
export const SCHEMA_VERSION = 11;
const OLD_TRACKS = 4; // how many tracks a Mixer preset of schemas 1 to 5 holds
export const MIXER_KIND = "nexustools_mixer";
export const TRACK_KIND = "nexustools_mixer_track";
export const MASTER_KIND = "nexustools_mixer_master";
export const TRACK_FIELDS = ["regions", "loop", "level_db", "pan", "enabled", "mute", "solo", "timeline_mode", "effects"];
// A strip's Speed / Pitch (nodes/mixer.py NEUTRAL_PACE / PACE_FIELDS: the Voice Changer's ranges and algorithms; live, the time-pitch
// processor): optional in a schema-11 track or master strip, unknown before it, and there only when not neutral -- a strip without them is
// the very strip it was.
export const NEUTRAL_PACE = Object.freeze({ speed: 1, pitch_semitones: 0 });
export const PACE_FIELDS = Object.keys(NEUTRAL_PACE);
export const SPEED_RANGE = Object.freeze([0.5, 2]);
export const PITCH_RANGE_ST = Object.freeze([-12, 12]);
export const paceOf = (strip) => ({ speed: strip.speed ?? 1, pitch_semitones: strip.pitch_semitones ?? 0 });
export const isPaced = (strip) => (strip.speed ?? 1) !== 1 || (strip.pitch_semitones ?? 0) !== 0;
// The samples a track's timeline is made of: its source's, at its Speed's length (apply_speed: round(n / Speed), Python's half-even rounding)
export const pacedLength = (n, speed) => {
	if (speed === 1) return n;
	const x = n / speed;
	const r = Math.round(x);
	return r - x === 0.5 && r % 2 ? r - 1 : r;
};
// A track's regions (source seconds) on its paced source: each time / its Speed -- nodes/mixer.py paced_regions, the very same division.
// (The master's stay on the bus, before its Speed: only their numbers are shown / its Speed.)
// A track's Loop to Master (nodes/mixer.py LOOP_FIELD ...): its one TRIM region, after its Speed / Pitch, repeated over the Master reference
// duration. Optional in a schema-11 track strip, there only when not the factory one.
export const LOOP_FIELD = "loop_to_master";
export const DEFAULT_LOOP = Object.freeze({ enabled: false, start_offset: 0, phase_offset: 0, crossfade_ms: 10 });
export const CROSSFADE_RANGE_MS = Object.freeze([0, 100]);
export const LOOP_MAX_OFFSET = 86400;
export const LOOP_REGION_ERROR = "Loop to Master requires TRIM mode with exactly one region.";
export const LOOP_REFERENCE_ERROR = "Loop to Master requires at least one non-looping track to define the Master duration.";
export const loopOf = (strip) => ({ ...DEFAULT_LOOP, ...strip[LOOP_FIELD] });
export const pacedRegions = (strip) => ((strip.speed ?? 1) === 1 ? strip.regions : strip.regions.map((r) => ({ start: r.start / strip.speed, end: r.end / strip.speed })));
export const MASTER_FIELDS = ["regions", "play_region", "loop", "level_db", "timeline_mode", "effects"];
// The Master Duration (nodes/mixer.py DURATION_FIELD): the track (1 .. TRACKS) whose effective duration (its timeline + its FX Extend tail) is
// the base Master timeline. Optional in a schema-11 master strip, absent (or null) for Auto (Longest).
export const DURATION_FIELD = "duration_track";
export const DURATION_LOOP_ERROR = "the Master Duration track cannot use Loop to Master. Set Master Duration to another track or Auto (Longest).";
const OLD_MASTER_FIELDS = ["region", "loop", "level_db", "timeline_mode", "effects"]; // schemas 3 to 10: one playback region
export const TIMELINE_MODES = ["full", "trim", "merge"];
const OLD_FIELDS = { 1: ["region", "loop", "effects"], 2: ["region", "loop", "level_db", "effects"] }; // what schemas 1 and 2 knew
const OLD_TRACK_FIELDS = {
	3: ["region", "loop", "level_db", "enabled", "effects"], // one region per track
	4: ["regions", "loop", "level_db", "enabled", "effects"], // no track timeline
	5: ["regions", "loop", "level_db", "enabled", "timeline_mode", "effects"], // schemas 5 and 6: no mute / solo
	6: ["regions", "loop", "level_db", "enabled", "timeline_mode", "effects"],
	7: ["regions", "loop", "level_db", "enabled", "mute", "solo", "timeline_mode", "effects"], // no pan
};
export const LEVEL_RANGE_DB = Object.freeze([-60, 12]);
export const PAN_RANGE = Object.freeze([-1, 1]);
// The graphic EQ (nodes/mixer.py EQ_BANDS ...): every strip's effects.eq -- a Preamp, then ten fixed octave bands, each a Web Audio "peaking"
// BiquadFilterNode of Q sqrt(2), 0.1 dB steps; a non-zero band must stay under EQ_MAX_FRACTION of the sample rate (the run refuses it, the
// live playback leaves it out).
export const EQ_BANDS = Object.freeze(
	[["31", 31.25], ["62", 62.5], ["125", 125], ["250", 250], ["500", 500], ["1k", 1000], ["2k", 2000], ["4k", 4000], ["8k", 8000], ["16k", 16000]].map(([label, frequency], index) => Object.freeze({ index, label, frequency })),
);
export const EQ_Q = Math.SQRT2;
export const EQ_RANGE_DB = Object.freeze([-12, 12]);
export const EQ_MAX_FRACTION = 0.45;
export const defaultEq = () => ({ enabled: false, preamp_db: 0, bands_db: EQ_BANDS.map(() => 0) });
// The schema-8 Master EQ as the graphic EQ (nodes/mixer.py _OLD_EQ): each band one old gain times its weight, at 0.1 dB, kept in range;
// never the 16k band (High: 4k and 8k), so a migrated workflow runs at every rate it ran at.
const OLD_EQ_FIELDS = ["enabled", "low_gain_db", "mid_gain_db", "high_gain_db"];
const OLD_EQ = [["low_gain_db", 1.0535], ["low_gain_db", 0.7576], ["low_gain_db", 0.3432], ["low_gain_db", -0.0668], ["mid_gain_db", 0.1402], ["mid_gain_db", 1.0272], ["mid_gain_db", 0.1399], ["high_gain_db", -0.1287], ["high_gain_db", 0.8126], ["high_gain_db", 0]];

const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const field = (raw, key, missing) => (key in raw ? raw[key] : missing); // an explicit null is a value, as in Python
const round1 = (v) => Math.round(v * 10) / 10 + 0; // 0.1 dB steps; never -0
const round2 = (v) => Math.round(v * 100) / 100 + 0; // 0.01 pan steps; never -0

export const defaultStrip = (role = "track") =>
	role === "master" ? { regions: [], play_region: null, loop: false, level_db: 0, timeline_mode: "full", effects: {} } : { regions: [], loop: false, level_db: 0, pan: 0, enabled: true, mute: false, solo: false, timeline_mode: "full", effects: {} };
export const defaultState = () => ({ schema_version: SCHEMA_VERSION, preset_kind: MIXER_KIND, tracks: Array.from({ length: TRACKS }, () => defaultStrip()), master: defaultStrip("master"), global: {} });

const finite = (where, v, unit) => {
	if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${where} must be a finite number of ${unit}, got ${JSON.stringify(v)}`);
	return v;
};

function parseRegion(where, region) {
	const keys = isObject(region) ? Object.keys(region).sort().join(",") : "";
	if (keys !== "end,start") throw new Error(`${where} must be {"start", "end"}`);
	const start = finite(`${where}.start`, region.start, "seconds");
	const end = finite(`${where}.end`, region.end, "seconds");
	if (start < 0 || end <= start) throw new Error(`${where} needs 0 <= start < end, got ${start} - ${end}`);
	return { start, end };
}

// A track's regions: put in time order; overlapping ones are refused (touching ones are fine), never merged.
function parseRegions(where, raw) {
	if (!Array.isArray(raw)) throw new Error(`${where} must be a list of {"start", "end"}`);
	const regions = raw.map((r, i) => parseRegion(`${where}[${i}]`, r)).sort((a, b) => a.start - b.start);
	for (let i = 1; i < regions.length; i++) {
		const [a, b] = [regions[i - 1], regions[i]];
		if (b.start < a.end) throw new Error(`${where} overlap: ${a.start} - ${a.end} and ${b.start} - ${b.end}`);
	}
	return regions;
}

function parseStrip(where, raw, version, role, extra = []) {
	if (!isObject(raw)) throw new Error(`${where} must be an object`);
	const known = OLD_FIELDS[version] ?? (role === "master" ? (version >= 11 ? [...MASTER_FIELDS, ...PACE_FIELDS, DURATION_FIELD] : OLD_MASTER_FIELDS) : (OLD_TRACK_FIELDS[version] ?? (version >= 11 ? [...TRACK_FIELDS, ...PACE_FIELDS, LOOP_FIELD] : TRACK_FIELDS)));
	const unknown = Object.keys(raw).filter((k) => !known.includes(k) && !extra.includes(k)).sort();
	if (unknown.length) throw new Error(`${where} has unknown field(s) ${unknown.join(", ")}`);
	const strip = defaultStrip(role);
	const one = version >= 11 ? "play_region" : "region"; // the master's playback region (before schema 11: its only one)
	const region = field(raw, one, null);
	if (role === "master") {
		strip.regions = version >= 11 ? parseRegions(`${where}.regions`, field(raw, "regions", [])) : [];
		strip.play_region = region === null ? null : parseRegion(`${where}.${one}`, region);
	} else if (version >= 4) strip.regions = parseRegions(`${where}.regions`, field(raw, "regions", []));
	else strip.regions = region === null ? [] : [parseRegion(`${where}.region`, region)];
	const loop = field(raw, "loop", false);
	if (typeof loop !== "boolean") throw new Error(`${where}.loop must be true or false`);
	strip.loop = loop;
	const level = finite(`${where}.level_db`, field(raw, "level_db", 0), "dB");
	if (level < LEVEL_RANGE_DB[0] || level > LEVEL_RANGE_DB[1]) throw new Error(`${where}.level_db must be between ${LEVEL_RANGE_DB[0]} and ${LEVEL_RANGE_DB[1]} dB, got ${level}`);
	strip.level_db = round1(level);
	if (role === "track") {
		const pan = finite(`${where}.pan`, field(raw, "pan", 0), "pan (-1 left .. 1 right)");
		if (pan < PAN_RANGE[0] || pan > PAN_RANGE[1]) throw new Error(`${where}.pan must be between ${PAN_RANGE[0].toFixed(1)} and ${PAN_RANGE[1].toFixed(1)}, got ${pan}`);
		strip.pan = round2(pan);
		// a field its schema did not have was refused above as unknown: its default stays
		for (const key of ["enabled", "mute", "solo"]) {
			const value = field(raw, key, strip[key]);
			if (typeof value !== "boolean") throw new Error(`${where}.${key} must be true or false`);
			strip[key] = value;
		}
	}
	for (const [key, [low, high]] of [["speed", SPEED_RANGE], ["pitch_semitones", PITCH_RANGE_ST]]) {
		const value = finite(`${where}.${key}`, field(raw, key, NEUTRAL_PACE[key]), key === "speed" ? "x" : "semitones");
		if (value < low || value > high) throw new Error(`${where}.${key} must be between ${low} and ${high}, got ${value}`);
		const v = key === "speed" ? value : round1(value); // the Voice Changer's rule: Pitch at 0.1 semitone
		if (v !== NEUTRAL_PACE[key]) strip[key] = v;
	}
	const reference = role === "master" ? field(raw, DURATION_FIELD, null) : null;
	if (reference !== null) {
		if (!Number.isInteger(reference) || reference < 1 || reference > TRACKS) throw new Error(`${where}.${DURATION_FIELD} must be a track number from 1 to ${TRACKS} or null (Auto), got ${JSON.stringify(reference)}`);
		strip[DURATION_FIELD] = reference;
	}
	if (LOOP_FIELD in raw) {
		const loop = parseLoop(`${where}.${LOOP_FIELD}`, raw[LOOP_FIELD]);
		if (!sameLoop(loop, DEFAULT_LOOP)) strip[LOOP_FIELD] = loop;
	}
	const mode = field(raw, "timeline_mode", "full"); // a strip whose schema had none: "full" (refused above as an unknown field if it is there)
	const modes = version >= 4 ? TIMELINE_MODES : TIMELINE_MODES.slice(0, 2); // no MERGE before schema 4
	if (!modes.includes(mode)) throw new Error(`${where}.timeline_mode must be ${modes.map((m) => JSON.stringify(m)).join(" or ")}, got ${JSON.stringify(mode)}`);
	strip.timeline_mode = mode;
	const effects = field(raw, "effects", {});
	const hasEq = version >= 9 || role === "master"; // a track had no effects before schema 9; the master's EQ came with schema 8
	const kinds = version >= 11 ? ["eq", "fx_chain", "envelope"] : version >= 10 ? ["eq", "fx_chain"] : ["eq"]; // no FX before schema 10
	if (hasEq && isObject(effects) && Object.keys(effects).every((k) => kinds.includes(k))) {
		strip.effects = "eq" in effects ? { eq: parseEq(`${where}.effects.eq`, effects.eq, version) } : {};
		const chain = "fx_chain" in effects ? parseChainStructure(effects.fx_chain, `${where}.effects.fx_chain`) : null;
		if (chain?.effects.length) strip.effects.fx_chain = chain; // an empty chain is no FX: the very preset an older one is
		const envelope = "envelope" in effects ? parseEnvelope(effects.envelope, `${where}.effects.envelope`) : null;
		if (envelope && !defaultEnvelope(envelope)) strip.effects.envelope = envelope; // the factory envelope is no envelope (nodes/mixer.py)
	} else if (!isObject(effects) || Object.keys(effects).length) throw new Error(hasEq ? `${where}.effects must be {} or {"eq": {...}, "fx_chain": {...}, "envelope": {...}}` : `${where}.effects must be an empty object (a schema-${version} track has no effects)`);
	return strip;
}

// A track's Loop to Master (nodes/mixer.py _loop): { enabled, start_offset (s), phase_offset (s), crossfade_ms }, a missing field its default;
// offsets at 1 ms, the crossfade at 0.1 ms, kept as typed (what the Master duration and the loop allow is applied when it plays).
const floorRound = (v, k) => Math.floor(v * k + 0.5) / k + 0;
const sameLoop = (a, b) => Object.keys(DEFAULT_LOOP).every((k) => a[k] === b[k]);
function parseLoop(where, raw) {
	if (!isObject(raw)) throw new Error(`${where} must be an object`);
	const unknown = Object.keys(raw).filter((k) => !(k in DEFAULT_LOOP)).sort();
	if (unknown.length) throw new Error(`${where} has unknown field(s) ${unknown.join(", ")}`);
	const enabled = field(raw, "enabled", false);
	if (typeof enabled !== "boolean") throw new Error(`${where}.enabled must be true or false`);
	const loop = { enabled };
	for (const key of ["start_offset", "phase_offset"]) {
		const v = finite(`${where}.${key}`, field(raw, key, 0), "seconds");
		if (v < 0 || v > LOOP_MAX_OFFSET) throw new Error(`${where}.${key} must be between 0 and ${LOOP_MAX_OFFSET} seconds, got ${v}`);
		loop[key] = floorRound(v, 1000);
	}
	const fade = finite(`${where}.crossfade_ms`, field(raw, "crossfade_ms", DEFAULT_LOOP.crossfade_ms), "milliseconds");
	if (fade < CROSSFADE_RANGE_MS[0] || fade > CROSSFADE_RANGE_MS[1]) throw new Error(`${where}.crossfade_ms must be between ${CROSSFADE_RANGE_MS[0]} and ${CROSSFADE_RANGE_MS[1]} ms, got ${fade}`);
	loop.crossfade_ms = floorRound(fade, 10);
	return loop;
}

const eqGain = (where, value) => {
	const gain = finite(where, value, "dB");
	if (gain < EQ_RANGE_DB[0] || gain > EQ_RANGE_DB[1]) throw new Error(`${where} must be between ${EQ_RANGE_DB[0].toFixed(1)} and ${EQ_RANGE_DB[1].toFixed(1)} dB, got ${gain}`);
	return round1(gain);
};

// A strip's graphic EQ (nodes/mixer.py _eq): { enabled, preamp_db, bands_db: [one gain per EQ_BANDS band, low to high] }; a missing field
// takes its default (off, 0.0 dB). The schema-8 Master EQ { enabled, low_gain_db, mid_gain_db, high_gain_db } becomes the closest one (OLD_EQ).
function parseEq(where, raw, version) {
	if (!isObject(raw)) throw new Error(`${where} must be an object`);
	const fields = version < 9 ? OLD_EQ_FIELDS : Object.keys(defaultEq());
	const unknown = Object.keys(raw).filter((k) => !fields.includes(k)).sort();
	if (unknown.length) throw new Error(`${where} has unknown field(s) ${unknown.join(", ")}`);
	const eq = defaultEq();
	eq.enabled = field(raw, "enabled", false);
	if (typeof eq.enabled !== "boolean") throw new Error(`${where}.enabled must be true or false`);
	if (version < 9) {
		const old = Object.fromEntries(OLD_EQ_FIELDS.slice(1).map((k) => [k, eqGain(`${where}.${k}`, field(raw, k, 0))]));
		eq.bands_db = OLD_EQ.map(([key, weight]) => Math.min(EQ_RANGE_DB[1], Math.max(EQ_RANGE_DB[0], round1(weight * old[key]))));
		return eq;
	}
	eq.preamp_db = eqGain(`${where}.preamp_db`, field(raw, "preamp_db", 0));
	const bands = field(raw, "bands_db", eq.bands_db);
	if (!Array.isArray(bands) || bands.length !== EQ_BANDS.length) throw new Error(`${where}.bands_db must be a list of ${EQ_BANDS.length} gains in dB (${EQ_BANDS.map((b) => b.label).join(", ")} Hz)`);
	eq.bands_db = EQ_BANDS.map((b) => eqGain(`${where}.bands_db[${b.index}] (${b.label} Hz)`, bands[b.index]));
	return eq;
}

// What an EQ runs at `rate` (nodes/mixer.py apply_eq): its Preamp (0: none) and its non-zero bands -- a band too close to Nyquist is left out
// (the run refuses it) and listed apart: { preamp, active: [band & { gain }], refused: [band] }. Off or absent: nothing.
export function eqBands(eq, rate) {
	const on = eq?.enabled ? EQ_BANDS.filter((b) => eq.bands_db[b.index] !== 0) : [];
	const refused = rate ? on.filter((b) => b.frequency >= EQ_MAX_FRACTION * rate) : [];
	return { preamp: eq?.enabled ? eq.preamp_db : 0, active: on.filter((b) => !refused.includes(b)).map((b) => ({ ...b, gain: eq.bands_db[b.index] })), refused };
}

// The normalized schema-11 preset of `kind` that `raw` holds (a fresh object; schemas 1 to 10 are migrated); throws an Error saying why it is not one.
export function parsePreset(raw, kind) {
	if (!isObject(raw)) throw new Error(`expected a JSON object, got ${Array.isArray(raw) ? "list" : raw === null ? "null" : typeof raw}`);
	const version = raw.schema_version;
	if (!Number.isInteger(version) || version < 1 || version > SCHEMA_VERSION) throw new Error(`schema_version ${JSON.stringify(version)} is not supported (this NexusTools reads versions 1 to ${SCHEMA_VERSION})`);
	if (raw.preset_kind !== kind) throw new Error(`preset_kind is ${JSON.stringify(raw.preset_kind)}, expected "${kind}"`);
	if (kind !== MIXER_KIND) return { schema_version: SCHEMA_VERSION, preset_kind: kind, ...parseStrip("preset", raw, version, kind === MASTER_KIND ? "master" : "track", ["schema_version", "preset_kind"]) };
	const unknown = Object.keys(raw).filter((k) => !["schema_version", "preset_kind", "tracks", "master", "global"].includes(k)).sort();
	if (unknown.length) throw new Error(`unknown field(s) ${unknown.join(", ")}`);
	const count = version >= 6 ? TRACKS : OLD_TRACKS;
	const tracks = field(raw, "tracks", Array.from({ length: count }, () => ({}))); // a missing strip: its defaults, whatever the schema
	if (!Array.isArray(tracks) || tracks.length !== count) throw new Error(`tracks must be a list of ${count} strips (schema ${version})`);
	const global = field(raw, "global", {});
	if (!isObject(global) || Object.keys(global).length) throw new Error("global must be an empty object in this version of the Mixer");
	return {
		schema_version: SCHEMA_VERSION,
		preset_kind: MIXER_KIND,
		tracks: [...tracks.map((t, i) => parseStrip(`tracks[${i}]`, t, version, "track")), ...Array.from({ length: TRACKS - count }, () => defaultStrip())],
		master: parseStrip("master", field(raw, "master", {}), version, "master"),
		global: {},
	};
}

// The preset a JSON file's text holds, or an Error with a message for the user.
export function presetFromJSON(text, kind) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (e) {
		throw new Error(`not valid JSON (${e.message})`);
	}
	return parsePreset(raw, kind);
}

// The node's state from its widget value: a valid Mixer preset, else the defaults (the run itself refuses a corrupt one with its reason).
export function stateFromWidget(text) {
	try {
		return presetFromJSON(text, MIXER_KIND);
	} catch (e) {
		return defaultState();
	}
}

// A scope: "mixer", "master" or 0..3 (a track).
export const kindOf = (scope) => (scope === "mixer" ? MIXER_KIND : scope === "master" ? MASTER_KIND : TRACK_KIND);
export const stripOf = (state, scope) => (scope === "master" ? state.master : state.tracks[scope]);

// The preset of a scope of `state`, as a fresh object with its fields always in the same order.
export function presetOf(state, scope) {
	if (scope === "mixer") return parsePreset(state, MIXER_KIND);
	return { schema_version: SCHEMA_VERSION, preset_kind: kindOf(scope), ...stripFields(stripOf(state, scope), scope) };
}

// The pretty-printed UTF-8 JSON document of a preset (what Save JSON writes).
export const presetJSON = (preset) => `${JSON.stringify(preset, null, 2)}\n`;

// `state` with `preset` (already validated, of the scope's kind) put in that scope: a new state.
export function withPreset(state, scope, preset) {
	if (scope === "mixer") return parsePreset(preset, MIXER_KIND);
	// the preset's whole strip (nodes/mixer.py effective_state): a field it leaves out -- Speed / Pitch when neutral, Loop to Master when
	// off at its factory values -- is that neutral value, never the strip's own one kept
	return withStrip(state, scope, { ...NEUTRAL_PACE, ...(scope === "master" ? { [DURATION_FIELD]: null } : { [LOOP_FIELD]: { ...DEFAULT_LOOP } }), ...stripFields(preset, scope) });
}

// A strip's fields in their fixed order, copied: a track's or the master's.
function stripFields(s, scope) {
	const out = {};
	const copy = (r) => ({ start: r.start, end: r.end });
	for (const k of [...(scope === "master" ? MASTER_FIELDS : TRACK_FIELDS), ...PACE_FIELDS.filter((k) => k in s), ...[LOOP_FIELD, DURATION_FIELD].filter((k) => k in s)]) out[k] = k === "regions" ? s.regions.map(copy) : k === "play_region" ? (s.play_region ? copy(s.play_region) : null) : k === "effects" || k === LOOP_FIELD ? structuredClone(s[k]) : s[k];
	return out;
}

// `state` with some strip fields changed: a new state.
export function withStrip(state, scope, fields) {
	const next = parsePreset(state, MIXER_KIND);
	const strip = { ...stripOf(next, scope), ...fields };
	for (const k of PACE_FIELDS) if (k in strip && strip[k] === NEUTRAL_PACE[k]) delete strip[k];
	if (LOOP_FIELD in strip && sameLoop(loopOf(strip), DEFAULT_LOOP)) delete strip[LOOP_FIELD];
	if (strip[DURATION_FIELD] == null) delete strip[DURATION_FIELD]; // null: Auto (Longest)
	if (scope === "master") next.master = strip;
	else next.tracks[scope] = strip;
	return next;
}

// Precedence (nodes/mixer.py effective_state): the base, replaced by a connected Mixer preset, then each strip by its own connected preset.
//   connected = { preset: object | null, tracks: [object | null x TRACKS], master: object | null }
export function effectiveState(base, connected) {
	let out = parsePreset(connected.preset ?? base, MIXER_KIND);
	connected.tracks.forEach((t, i) => t && (out = withPreset(out, i, t)));
	if (connected.master) out = withPreset(out, "master", connected.master);
	return out;
}

// Which strips a connected preset decides (their own state is then not what the run uses): { tracks: [bool x TRACKS], master: bool }.
export const controlledStrips = ({ preset, tracks, master }) => ({ tracks: tracks.map((t) => preset || t), master: preset || master });

// --- Level ---------------------------------------------------------------------------------------------------------------------------------

// A level the user typed or dragged: a number (or numeric text) clamped to LEVEL_RANGE_DB at 0.1 dB; anything else -> fallback.
export function validateLevel(value, fallback) {
	const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof number !== "number" || !Number.isFinite(number)) return fallback;
	return round1(Math.min(LEVEL_RANGE_DB[1], Math.max(LEVEL_RANGE_DB[0], number)));
}

export const formatLevel = (db) => db.toFixed(1);

// --- live meters (time-domain samples of what a strip plays; 0 dBFS = 1.0) ------------------------------------------------------------------

export const METER_FLOOR_DB = -60;

// Peak = the largest |sample| over every channel; RMS = sqrt(mean of sample²) over every sample of every channel (a mono track is played on
// both sides, L = R: its RMS is the mono one).
export function meterLevels(channels) {
	let peak = 0;
	let sum = 0;
	let n = 0;
	for (const data of channels) {
		for (const x of data) {
			const a = Math.abs(x);
			if (a > peak) peak = a;
			sum += x * x;
		}
		n += data.length;
	}
	return { peak, rms: n ? Math.sqrt(sum / n) : 0 };
}

export const dbfs = (v) => (v > 0 ? Math.max(METER_FLOOR_DB, 20 * Math.log10(v)) : METER_FLOOR_DB);

// Where a level sits on a meter: 0 at the floor, 1 at 0 dBFS and above (the bar stops at the top; the audio itself is never limited).
export const meterPosition = (db) => 1 - Math.min(0, Math.max(METER_FLOOR_DB, db)) / METER_FLOOR_DB;

// The meters' colors, fixed by level -- the bar rises through them: blue / cyan low, green the working range, yellow from -12 dBFS, orange
// from -6, orange to red over the last 3 dB, red at 0 dBFS and above. [dBFS, color] bottom to top, each change a short 1 - 4 dB blend.
export const METER_STOPS = Object.freeze([[-60, "#2563eb"], [-40, "#06b6d4"], [-36, "#22c55e"], [-14, "#22c55e"], [-12, "#eab308"], [-7, "#eab308"], [-6, "#f97316"], [-3, "#f97316"], [0, "#ef4444"]]);
export const METER_GRADIENT = `linear-gradient(to top, ${METER_STOPS.map(([db, color]) => `${color} ${+(meterPosition(db) * 100).toFixed(3)}%`).join(", ")})`;

// The color the meter shows at a level (METER_STOPS, linear between two stops): what the gradient paints there.
export function meterColor(db) {
	const at = Math.min(0, Math.max(METER_FLOOR_DB, db));
	const i = METER_STOPS.findIndex(([stop]) => stop >= at);
	if (i <= 0) return METER_STOPS[0][1];
	const [[d0, c0], [d1, c1]] = [METER_STOPS[i - 1], METER_STOPS[i]];
	const t = (at - d0) / (d1 - d0);
	const rgb = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
	const [a, b] = [rgb(c0), rgb(c1)];
	return `#${a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

// --- waveform height (the Speaker's lane-height UX: a whole number of px, a slider for the usual range, a field for any stored value) -------

export const WAVEFORM_HEIGHT_DEFAULT = 100;
export const WAVEFORM_HEIGHT_RANGE = Object.freeze([40, 999]);
export const WAVEFORM_HEIGHT_SLIDER_MAX = 200; // the Speaker's LANE_SLIDER_MAX

export function validateWaveformHeight(value, fallback) {
	const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof number !== "number" || !Number.isFinite(number)) return fallback;
	return Math.max(WAVEFORM_HEIGHT_RANGE[0], Math.min(WAVEFORM_HEIGHT_RANGE[1], Math.round(number)));
}

// A height typed by the user, taken only once it is a whole number in range (a half-typed "1" on the way to "120" is never clamped), else null.
export function typedWaveformHeight(text) {
	const value = validateWaveformHeight(text, null);
	return value !== null && Number(text) === value ? value : null;
}

// --- progressive tracks and the strip geometry ----------------------------------------------------------------------------------------------

// How many tracks the node shows (1..TRACKS): track 1 always, the next one once a track's audio is connected, and any track one of whose sockets
// is linked (so a link never hides). linked = { audio: [bool x TRACKS] (inputs), sockets: [bool x TRACKS] (any other socket of that track) }.
export function visibleTracks({ audio, sockets }) {
	let n = 1;
	for (let i = 0; i < TRACKS; i++) {
		if (audio[i]) n = Math.max(n, i + 2);
		if (audio[i] || sockets[i]) n = Math.max(n, i + 1);
	}
	return Math.min(n, TRACKS);
}

// The strips top to bottom: the master, then the tracks.
export const TRACK_SCOPES = Object.freeze(Array.from({ length: TRACKS }, (_, i) => i)); // 0 .. TRACKS - 1
export const STRIPS = Object.freeze(["master", ...TRACK_SCOPES]);
export const stripName = (scope) => (scope === "master" ? "master" : `track_${scope + 1}`);

// The block's fixed geometry (px). A strip: its band (two rows: its title -- with its preset sockets on the classic canvas -- then its
// buttons), its waveform row (waveform + Level fader) and, when open, its EQ and FX areas. The master is set apart from the tracks by a
// wider gap (masterGap).
export const GEOMETRY = Object.freeze({ pad: 6, gap: 8, masterGap: 10, row: 20, breath: 3, panel: 214, eq: 115, env: 136, footer: 22, loop: 92 }); // loop: a track's Loop to Master panel (when shown), under its Speed / Pitch: its separator, header and three rows // breath: between a strip's buttons and its waveform; eq: a strip's graphic EQ area (its head row, 3 px, the sliders, their labels); panel: its FX area (the tab row, then the selected effect's controls: one height for every effect -- 8 rows of controls, an effect's 20 parameters at the narrowest node)

// The y (from the block's top) of every strip's band rows and the block's height, for how each strip is shown (`shown`: strip name ->
// "full" -- its band, its waveform and its open areas (env: its Volume Envelope editor, under the waveform) -- | "band" -- a track whose sockets show but whose audio is not connected: its band
// only -- | absent), the open areas (`open`: strip name -> { eq, fx }) and the waveform height:
//   { rows: { master: [row1, row2], track_1: [...], ... }, height }   a row's y is its CENTER
// The Continue row (`footer`) comes first, right under Pause | Pass: the strips start below it.
export function blockLayout({ shown, open, waveHeight, panels = {} }) {
	const { pad, gap, masterGap, row, breath, panel, eq, env, footer, loop } = GEOMETRY;
	const rows = {};
	let y = pad + footer;
	for (const scope of STRIPS) {
		const name = stripName(scope);
		if (!shown[name]) continue;
		rows[name] = [y + row / 2, y + row * 1.5];
		y += row * 2;
		if (shown[name] === "full") {
			const o = open[name] ?? {};
			y += breath + waveHeight + (o.loop ? loop : 0) + (o.env ? env : 0) + (o.eq ? eq : 0) + (o.fx ? panels[name] ?? panel : 0); // panels: a strip's FX area height (fxPanelHeight)
		}
		y += scope === "master" ? masterGap : gap;
	}
	return { rows, height: y + pad };
}

// Where a slot sits on the classic canvas: { top: row } -- one of the node's own slot rows at the top (the AUDIO sockets and the complete
// Mixer preset, LiteGraph's usual place) -- or { strip } -- the title row of that strip (its own preset socket) -- or { strip, row: 1 } -- its
// buttons row (its FX chain input on the left, its VU meter-source output on the right) -- or { hidden } (a track not shown) -- or null (a
// widget input). `n`: the tracks shown.
export function slotPlace(name, isInput, n) {
	const top = isInput ? ["preset"] : ["preset", "master"];
	if (top.includes(name)) return { top: top.indexOf(name) };
	const track = (k) => k >= 1 && k <= TRACKS;
	let m = /^track_(\d+)$/.exec(name ?? "");
	if (m && track(Number(m[1]))) return Number(m[1]) > n ? { hidden: true } : { top: top.length + Number(m[1]) - 1 };
	m = /^(master|track_(\d+))_preset$/.exec(name ?? "");
	if (m && (!m[2] || track(Number(m[2])))) return m[2] && Number(m[2]) > n ? { hidden: true } : { strip: m[1] };
	m = (isInput ? /^(master|track_(\d+))_fx$/ : /^(master|track_(\d+))_vu$/).exec(name ?? ""); // a strip's FX chain input / VU output, on its buttons row
	if (m && (!m[2] || track(Number(m[2])))) return m[2] && Number(m[2]) > n ? { hidden: true } : { strip: m[1], row: 1 };
	return null;
}

// The strip a VU output carries the meter of (nodes/mixer.py meter_source): "master" or a track scope (0 .. TRACKS - 1), else null.
export function vuScope(outputName) {
	const m = /^(master|track_(\d+))_vu$/.exec(outputName ?? "");
	if (!m) return null;
	if (!m[2]) return "master";
	const k = Number(m[2]);
	return k >= 1 && k <= TRACKS ? k - 1 : null;
}

// A strip's FX tabs: their names while they all fit side by side in `available` px (`widths`: each named tab's own width, `gap` between
// them), else their icons -- never wrapped, never overlapping, the node never widened for them.
export const fxTabMode = (widths, available, gap) => (widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, widths.length - 1) <= available ? "text" : "icon");

// The top slot rows the classic canvas shows with n tracks: the global preset, the master (an output), then each shown track.
export const topRowCount = (n, isInput) => (isInput ? 1 : 2) + n;

// --- Continue -------------------------------------------------------------------------------------------------------------------------------

// What everything upstream of prompt node `id` (a Mixer) runs with, per input of it but its FX ones (a Continue sends the FX Loaders' chains
// of now): { input name: key } -- each ancestor reached through that input, its class and inputs, links as they are -- but the inputs
// `skip(ancestor id)` names (a seed ComfyUI moves after queueing, control_after_generate: what ran was the value before). A Continue whose
// keys differ runs on a stale copy -- but for a track it brings afresh.
export function upstreamSignature(prompt, id, skip = () => new Set()) {
	const isLink = (v) => Array.isArray(v) && v.length === 2 && (typeof v[0] === "string" || typeof v[0] === "number");
	const entry = (a) => {
		const off = skip(a);
		return [a, prompt[a]?.class_type ?? null, Object.entries(prompt[a]?.inputs ?? {}).filter(([k]) => !off.has(k)).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0))];
	};
	const out = {};
	for (const [name, v] of Object.entries(prompt[String(id)]?.inputs ?? {})) {
		if (/_fx$/.test(name) || !isLink(v)) continue;
		const seen = new Set([String(v[0])]);
		const stack = [String(v[0])];
		while (stack.length) {
			for (const u of Object.values(prompt[stack.pop()]?.inputs ?? {})) {
				if (isLink(u) && !seen.has(String(u[0]))) {
					seen.add(String(u[0]));
					stack.push(String(u[0]));
				}
			}
		}
		out[name] = JSON.stringify([v, ...[...seen].sort().map(entry)]);
	}
	return out;
}

// What differs between two upstreamSignature() results, but the inputs in `skip` (null: nothing): the first changed input (in name order),
// the first ancestor through it whose entry differs (in id order: `nodeId`, its `classType`), the inputs of that ancestor that differ
// (`fields`; ["connection"] when it joined or left that input's ancestry, or when the input itself was linked or unlinked) and how many other
// ancestors changed with it (`more`).
export function upstreamChange(was, now, skip = []) {
	const parse = (s) => {
		try {
			return JSON.parse(s);
		} catch {
			return null;
		}
	};
	for (const input of [...new Set([...Object.keys(was), ...Object.keys(now)])].sort()) {
		if (skip.includes(input) || was[input] === now[input]) continue;
		const [a, b] = [parse(was[input]), parse(now[input])];
		if (!Array.isArray(a) || !Array.isArray(b)) return { input, nodeId: null, classType: null, fields: ["connection"], more: 0 };
		const entries = (list) => new Map(list.slice(1).map((e) => [String(e[0]), e]));
		const [before, after] = [entries(a), entries(b)];
		const changed = [...new Set([...before.keys(), ...after.keys()])].sort().filter((id) => JSON.stringify(before.get(id)) !== JSON.stringify(after.get(id)));
		if (!changed.length) return { input, nodeId: String(b[0]?.[0] ?? a[0]?.[0] ?? ""), classType: null, fields: ["connection"], more: 0 }; // the input moved to another output
		const id = changed[0];
		const [x, y] = [before.get(id), after.get(id)];
		let fields = ["connection"];
		if (x && y) {
			const [fx, fy] = [Object.fromEntries(x[2]), Object.fromEntries(y[2])];
			fields = [...new Set([...Object.keys(fx), ...Object.keys(fy)])].filter((k) => JSON.stringify(fx[k]) !== JSON.stringify(fy[k]));
		}
		return { input, nodeId: id, classType: (y ?? x)[1] ?? null, fields, more: changed.length - 1 };
	}
	return null;
}

// --- playback -------------------------------------------------------------------------------------------------------------------------------

// What Play does: { from, to, loopFrom } in the strip's seconds (loopFrom null: it stops at `to`).
//   regions:     from the first one's start to the last one's end (the gaps between them stay silent) -- once, or over and over with Loop --
//                wherever the playhead is
//   no region:   from the playhead (from 0 when it rests at the end) to the end -- once, or with Loop over the whole waveform; with Loop and
//                a `loopSpan` (the span its FULL source's own regions keep audible: Load Audio's, first start to last end), over that span --
//                from the playhead when it is inside, else from its start
export function playPlan({ regions, loop, playhead, duration, loopSpan = null }) {
	const heard = regions.filter((r) => r.start < duration);
	if (heard.length) {
		const [from, end] = [heard[0].start, Math.min(heard.at(-1).end, duration)];
		return { from, to: end, loopFrom: loop ? from : null };
	}
	if (loop && loopSpan && loopSpan.start < duration) {
		const [start, end] = [loopSpan.start, Math.min(loopSpan.end, duration)];
		return { from: playhead >= start && playhead < end - 1e-3 ? playhead : start, to: end, loopFrom: start };
	}
	const from = playhead >= duration - 1e-3 || playhead < 0 ? 0 : playhead;
	return { from, to: duration, loopFrom: loop ? 0 : null };
}

// --- the frontend live mix (monitoring data only: never the backend's AUDIO) ----------------------------------------------------------------

// Load Audio - NexusTools' selection rule (nodes/load_audio.py selection_samples): sample = floor(t * rate + 0.5), clamped; end 0 = the end.
export function selectionSamples(start, end, rate, total) {
	const first = Math.min(Math.max(Math.floor(start * rate + 0.5), 0), total);
	const last = !(end > 0) ? total : Math.min(Math.max(Math.floor(end * rate + 0.5), 0), total);
	return [first, Math.max(first, last)];
}

// A track's active samples as [first, last) intervals of its own timeline, in time order (nodes/mixer.py active_samples): each region's with
// Load Audio's rule (one with no sample left out); no region: all of it.
export function activeSamples(regions, rate, total) {
	const spans = regions.length ? regions.map((r) => selectionSamples(r.start, r.end, rate, total)) : [[0, total]];
	return spans.filter(([a, b]) => b > a);
}

// A track's own timeline (nodes/mixer.py track_pieces): the source samples it keeps, end to end -- "full" all of it; "trim" its first to
// last active sample (internal gaps kept); "merge" its active intervals in source order (the gaps removed); without a region, all of it in
// every mode. [] when its regions hold no sample (TRIM / MERGE have nothing to keep).
export function trackPieces(regions, rate, length, mode) {
	if (mode === "full" || !regions.length) return [[0, length]];
	const spans = activeSamples(regions, rate, length);
	if (!spans.length) return [];
	return mode === "trim" ? [[spans[0][0], spans.at(-1)[1]]] : spans;
}

// A track's active samples on its own timeline (nodes/mixer.py track_active): activeSamples carried through `pieces`.
export function trackActive(regions, rate, length, pieces) {
	const spans = activeSamples(regions, rate, length);
	const out = [];
	let at = 0;
	for (const [a, b] of pieces) {
		for (const [x, y] of spans) if (Math.min(y, b) > Math.max(x, a)) out.push([at + Math.max(x, a) - a, at + Math.min(y, b) - a]);
		at += b - a;
	}
	return out;
}

// The effective track (nodes/mixer.py, the same order, float32 at every step): Track Level, then silence outside all its regions, then its
// timeline (trackPieces: FULL as it is, TRIM cropped, MERGE its regions end to end), then a stereo track's Pan (panStereo), then its enabled
// gate (disabled: silence of that shape).
// t = { rate, channels: [Float32Array ...], levelDb, regions, enabled, mode, pan } -> [Float32Array ...] (new arrays).
export function effectiveTrack(t) {
	const f = Math.fround;
	const g = f(levelGain(t.levelDb ?? 0));
	const length = t.channels[0].length;
	const regions = t.regions ?? [];
	const pieces = trackPieces(regions, t.rate, length, t.mode ?? "full");
	const spans = t.enabled === false ? [] : activeSamples(regions, t.rate, length);
	const out = t.channels.map((data) => {
		const out = new Float32Array(pieces.reduce((n, [a, b]) => n + b - a, 0)); // silence, its regions' samples written in place
		let at = 0;
		for (const [a, b] of pieces) {
			for (const [first, last] of spans) for (let i = Math.max(first, a); i < Math.min(last, b); i++) out[at + i - a] = g === 1 ? data[i] : f(data[i] * g);
			at += b - a;
		}
		return out;
	});
	return out.length === 2 ? panStereo(out, t.pan ?? 0) : out;
}

// Live latency alignment (samples; live only: the backend's effects return aligned AUDIO). Each playing input's FX chain delays it by
// `running`; its FX Loader's instances reserve `reserved`, enabled or not, whatever a preset runs instead. Every input reaches the bus at the
// same total -- the largest max(reserved, running) -- through its own delay, total - running: one input's timing never moves with a bypass or
// a preset, and correlated tracks stay in phase.
export function alignDelays(inputs) {
	const total = Math.max(0, ...inputs.map((i) => Math.max(i.reserved, i.running)));
	return { total, delays: inputs.map((i) => total - i.running) };
}

// Pan (nodes/mixer.py pan_gains / apply_pan): Web Audio's StereoPannerNode law. A stereo track is panned in its own output (0: the very
// same samples); a mono one keeps its one channel and is placed at its entry into the stereo bus (previewMix; 0: EQUAL_POWER).
export function panGains(pan, mono) {
	if (mono && pan === 0) return [EQUAL_POWER, EQUAL_POWER];
	const x = mono ? (pan + 1) / 2 : pan <= 0 ? pan + 1 : pan;
	return [Math.cos((x * Math.PI) / 2), Math.sin((x * Math.PI) / 2)];
}

// (in place: effectiveTrack's own new arrays)
function panStereo([left, right], pan) {
	if (pan === 0) return [left, right];
	const f = Math.fround;
	const [gl, gr] = panGains(pan, false).map(f);
	for (let i = 0; i < left.length; i++) {
		const l = left[i];
		const r = right[i];
		if (pan <= 0) {
			left[i] = f(l + f(r * gl));
			right[i] = f(r * gr);
		} else {
			left[i] = f(l * gl);
			right[i] = f(r + f(l * gr));
		}
	}
	return [left, right];
}

// Intervals in time order, the overlapping or touching ones joined (nodes/mixer.py union): [[0, 5], [3, 8], [8, 9], [10, 12]] -> [[0, 9], [10, 12]].
// (Touching within 1e-9: seconds from sample counts, 0.9 - 0.2 > 0.7, still meet.)
export function union(intervals) {
	const out = [];
	for (const [a, b] of [...intervals].sort((x, y) => x[0] - y[0] || x[1] - y[1])) {
		if (out.length && a <= out.at(-1)[1] + 1e-9) out.at(-1)[1] = Math.max(out.at(-1)[1], b);
		else out.push([a, b]);
	}
	return out;
}

// Which tracks the master hears (nodes/mixer.py master_heard): enabled and not muted -- and soloed while any enabled track is (muted or not:
// a muted Solo keeps the others out). A Solo on a disabled track filters nothing. strips = [{ enabled, mute, solo }] of the CONNECTED tracks.
export function masterHeard(strips) {
	const solo = strips.some((s) => s.enabled && s.solo);
	return strips.map((s) => s.enabled && !s.mute && (s.solo || !solo));
}

// The master's timeline (nodes/mixer.py mix / timeline), on the EFFECTIVE tracks' time (each after its own FULL / TRIM / MERGE): the samples
// of the summed bus it keeps, end to end, at the enabled tracks' rate:
//   "full":  [[0, end of the longest ENABLED effective track]], heard or not (track regions, Mute and Solo never shorten it)
//   with the master's own `regions` (bus seconds): a track's engine on that bus (trackPieces; silent outside them, as a track's, in playback)
//   without one: "trim": [[first, last]] active sample of any HEARD effective track, internal silence kept; "merge": the union of the heard
//   effective tracks' active intervals, the gaps between them removed; no heard track: "full" (the master is silent), whatever the mode
// tracks = [{ label, rate, length (source samples), channels: number, regions, enabled, heard, mode }] (the tracks shown; heard: masterHeard,
// absent = heard) ->
// { ok: true, rate, length (the bus samples), segments: [[a, b], ...], tracks: [pieces ...] } | { ok: false, reason } (no enabled track, rates or channel counts the
// bus refuses, nothing to keep). `tracks`: every track's own pieces (trackPieces), in the order given.
// A track with `loop` (its Loop to Master settings, on) repeats its one TRIM region over the Master reference duration -- the longest ENABLED
// track that does not loop (nodes/mixer.py _effective; Mute / Solo never move it) --: its bus length is that duration, it is active from its
// Start Offset to the end; `loops`: each track's loopPlan (null: it does not loop).
// The track with `ref` (the Master Duration; none: Auto (Longest)) sets the bus length -- its own timeline + its `tail` -- whatever the others:
// a longer one is cut there, the heard tracks' active intervals clipped to it; a Loop to Master fills it. It cannot loop itself.
export function masterSpan(tracks, mode = "full", regions = []) {
	const bus = tracks.filter((t) => t.enabled !== false);
	if (!bus.length) return { ok: false, reason: tracks.length ? "every track is disabled" : "no track preview" };
	const [ref] = bus;
	for (const t of bus) {
		if (t.channels !== 1 && t.channels !== 2) return { ok: false, reason: `${t.label} has ${t.channels} channels (mono or stereo only)` };
		if (t.rate !== ref.rate) return { ok: false, reason: `${t.label} is ${t.rate} Hz but ${ref.label} is ${ref.rate} Hz` };
	}
	const looped = (t) => !!t.loop?.enabled;
	const badLoop = tracks.find((t) => looped(t) && (t.mode !== "trim" || (t.regions ?? []).length !== 1));
	if (badLoop) return { ok: false, reason: `${badLoop.label}: ${LOOP_REGION_ERROR}` };
	const chosen = tracks.findIndex((t) => t.ref);
	if (chosen >= 0 && looped(tracks[chosen])) return { ok: false, reason: `${tracks[chosen].label}: ${DURATION_LOOP_ERROR}` };
	const pieces = tracks.map((t) => trackPieces(t.regions ?? [], t.rate, t.length, t.mode ?? "full"));
	const empty = tracks.findIndex((t, i) => !pieces[i].length);
	if (empty >= 0) return { ok: false, reason: `${tracks[empty].label} has nothing to keep in ${tracks[empty].mode.toUpperCase()}: its regions hold no sample` };
	const on = tracks.map((t, i) => [t, pieces[i], i]).filter(([t]) => t.enabled !== false);
	const references = on.filter(([t]) => !looped(t));
	const own = ([, p]) => p.reduce((n, [a, b]) => n + b - a, 0);
	const fixed = chosen >= 0 ? own([, pieces[chosen]]) + (tracks[chosen].tail ?? 0) : null;
	if (tracks.some(looped) && !references.length && fixed === null) return { ok: false, reason: LOOP_REFERENCE_ERROR };
	// a loop fills the reference duration: the Master Duration track's, else the longest reference with its FX Extend tail (`tail`, samples);
	// the bus is that long then
	const target = fixed ?? Math.max(...references.map((r) => own(r) + (r[0].tail ?? 0)));
	const length = fixed ?? (tracks.some(looped) ? target : Math.max(...references.map(own)));
	const loops = tracks.map((t, i) => (looped(t) ? loopPlan(pieces[i][0][0], pieces[i][0][1], t.rate, target, t.loop) : null));
	const active = ([t, p, i]) => (loops[i] ? (loops[i].start < length ? [[loops[i].start, length]] : []) : trackActive(t.regions ?? [], t.rate, t.length, p));
	const heard = on.filter(([t]) => t.heard !== false);
	if (regions.length) {
		const own = trackPieces(regions, ref.rate, length, mode); // a track's region engine, on the bus
		if (!own.length) return { ok: false, reason: `the Master has nothing to keep in ${mode.toUpperCase()}: its regions hold no sample` };
		return { ok: true, rate: ref.rate, length, segments: own, tracks: pieces, loops };
	}
	if (mode === "full" || !heard.length) return { ok: true, rate: ref.rate, length, segments: [[0, length]], tracks: pieces, loops };
	const spans = union(heard.flatMap(active)).map(([a, b]) => [a, Math.min(b, length)]).filter(([a, b]) => b > a);
	if (!spans.length) return { ok: false, reason: `${mode.toUpperCase()} has nothing to keep: every enabled track's regions are empty` };
	return { ok: true, rate: ref.rate, length, segments: mode === "trim" ? [[spans[0][0], spans.at(-1)[1]]] : spans, tracks: pieces, loops };
}

// --- Loop to Master (nodes/mixer.py loop_plan, loop_fades, loop_audio, loop_gains: the same integers and law) -------------------------------

// Where a looping track's region [first, last) (samples of its paced source) repeats on a `target`-sample timeline: { first, length, fade,
// period, start, phase, end } -- a repetition every `period` = length - fade samples (its last `fade` blend into the next one's first: the
// Crossfade, at most half the region), silence up to `start` (Start Offset, at most the end), the first repetition from `phase` (Phase Offset
// modulo the period), `end` = the target.
const toSamples = (seconds, rate) => Math.floor(seconds * rate + 0.5);
export function loopPlan(first, last, rate, target, loop) {
	const length = last - first;
	const fade = Math.min(toSamples(loop.crossfade_ms / 1000, rate), Math.floor(length / 2));
	const period = length - fade;
	return { first, length, fade, period, start: Math.min(toSamples(loop.start_offset, rate), target), phase: toSamples(loop.phase_offset, rate) % period, end: target };
}

// The crossfade: equal power, [fade in, fade out] = [sin, cos] of (k + 0.5) / fade x pi / 2.
export function loopFades(fade) {
	const fin = new Float64Array(fade);
	const fout = new Float64Array(fade);
	for (let k = 0; k < fade; k++) {
		const x = ((k + 0.5) / fade) * (Math.PI / 2);
		fin[k] = Math.sin(x);
		fout[k] = Math.cos(x);
	}
	return [fin, fout];
}

// One period of the loop as it repeats: the region's first `period` samples, its first `fade` faded in over its last `fade` faded out.
export function loopPeriod(x, plan) {
	const { period, fade } = plan;
	const one = Float32Array.from(x.subarray(0, period));
	const [fin, fout] = loopFades(fade);
	for (let k = 0; k < fade; k++) one[k] = Math.fround(Math.fround(x[k] * Math.fround(fin[k])) + Math.fround(x[period + k] * Math.fround(fout[k])));
	return one;
}

// The region `x` (one channel) repeated over [0, end): silence to `start`, the region from `phase` to `period`, then whole periods, the last
// cut at `end`.
export function loopSamples(x, plan) {
	const { period, phase, start, end } = plan;
	const out = new Float32Array(end);
	const head = Math.max(0, Math.min(period - phase, end - start));
	out.set(x.subarray(phase, phase + head), start);
	const one = loopPeriod(x, plan);
	for (let at = start + head; at < end; at += period) out.set(end - at >= period ? one : one.subarray(0, end - at), at);
	return out;
}

// A loop as a timeline segment (seconds, timelineOf's shape): its time from `start` to `end` plays its region's first `period` (source:
// sourceStart .. sourceEnd) over and over -- loop.at: how far into its repetitions it is at `start` (the Phase Offset), loop.fade: its
// Crossfade. Nothing when it starts at or past its end.
export function loopTimeline(plan, rate) {
	if (plan.start >= plan.end) return [];
	return [{ start: plan.start / rate, end: plan.end / rate, sourceStart: plan.first / rate, sourceEnd: (plan.first + plan.period) / rate, loop: { at: plan.phase / rate, fade: plan.fade / rate } }];
}

// A loop segment's repetitions at time t: { n (seconds into them), j (which), p (seconds into its period) }.
function loopAt(seg, t) {
	const period = seg.sourceEnd - seg.sourceStart;
	const n = seg.loop.at + Math.min(Math.max(t - seg.start, 0), seg.end - seg.start);
	const j = Math.floor(n / period + 1e-9);
	return { n, j, p: Math.max(0, n - j * period) };
}

// A Post-FX envelope gain on a loop segment at time t (nodes/mixer.py loop_gains): the gain of the source second it repeats (gainAt(source
// seconds)); where two repetitions blend, the two positions' gains weighted fade in^2 / fade out^2.
export function loopedGain(seg, t, gainAt) {
	const { j, p } = loopAt(seg, t);
	const g = gainAt(seg.sourceStart + p);
	const fade = seg.loop.fade;
	if (!(p < fade && j > 0)) return g;
	const w = (p / fade) * (Math.PI / 2);
	return Math.sin(w) ** 2 * g + Math.cos(w) ** 2 * gainAt(seg.sourceEnd + p);
}

// --- timelines in seconds: a strip's time <-> its source time -------------------------------------------------------------------------------
// segments = [{ start, end, sourceStart, sourceEnd }]: a timeline plays them end to end. A track's own timeline (its pieces: source = the
// track's file), the master's (its segments: source = the effective tracks' common time, the bus), and the two composed (compose: master
// time -> a track's file). FULL is one segment; TRIM one segment shifted by its start; MERGE one per piece.
export function timelineOf(rate, pieces) {
	let at = 0;
	return pieces.map(([a, b]) => {
		const s = { start: at / rate, end: (at + b - a) / rate, sourceStart: a / rate, sourceEnd: b / rate };
		at += b - a;
		return s;
	});
}

// The source time at time t (clamped to the timeline). `atEnd`: a time on a boundary belongs to the segment it ends (a region's end).
// A loop segment (loopTimeline) maps its time onto its period over and over.
export function toSource(segments, t, atEnd = false) {
	if (!segments.length) return t;
	const seg = segments.find((s) => (atEnd ? t > s.start && t <= s.end : t >= s.start && t < s.end)) ?? (t <= 0 ? segments[0] : segments.at(-1));
	if (seg.loop) return seg.sourceStart + loopAt(seg, t).p;
	return seg.sourceStart + Math.min(Math.max(t - seg.start, 0), seg.sourceEnd - seg.sourceStart);
}

// The time of source time s: its place in its segment (a loop: its first repetition from the segment's start); in a removed gap (MERGE) or
// before the first segment, the next segment's start; past the last one, the end of the timeline.
export function fromSource(segments, s) {
	const seg = segments.find((x) => s < x.sourceEnd);
	if (!seg) return segments.at(-1)?.end ?? s;
	if (seg.loop && s >= seg.sourceStart) {
		const period = seg.sourceEnd - seg.sourceStart;
		const ahead = (((s - seg.sourceStart - loopAt(seg, seg.start).p) % period) + period) % period;
		return Math.min(seg.start + ahead, seg.end);
	}
	return seg.start + Math.max(0, s - seg.sourceStart);
}

// `outer` (time -> middle) then `inner` (middle -> source): time -> source, in time order; middle time no inner segment covers is dropped. (A
// loop segment's part keeps its period, how far into its repetitions it starts carried.)
export function compose(outer, inner) {
	const out = [];
	for (const o of outer) {
		for (const i of inner) {
			const [a, b] = [Math.max(o.sourceStart, i.start), Math.min(o.sourceEnd, i.end)];
			if (!(b > a)) continue;
			const time = { start: o.start + a - o.sourceStart, end: o.start + b - o.sourceStart };
			out.push(i.loop ? { ...time, sourceStart: i.sourceStart, sourceEnd: i.sourceEnd, loop: { ...i.loop, at: i.loop.at + a - i.start } } : { ...time, sourceStart: i.sourceStart + a - i.start, sourceEnd: i.sourceStart + b - i.start });
		}
	}
	return out.sort((x, y) => x.start - y.start);
}

// Where a playback at `pos` goes when a strip's timeline changes. A timeline = { segments (time -> the bus; a track strip: its own time),
// inputs: { scope: segments (time -> that track's file) }, tracks: { scope: that track's own timeline, as a key } }. When exactly one track's
// own timeline changed (its mode, or its regions in TRIM / MERGE) and it is playing at `pos`, that track keeps its source time (a removed
// gap: its next piece; none left: its end); otherwise the bus time is kept (FULL tracks keep their source time).
export function carryPosition(pos, from, to) {
	const k = changedTrack(from, to);
	if (k !== null && from.inputs[k]?.some((s) => pos >= s.start && pos < s.end)) return fromSource(to.inputs[k], toSource(from.inputs[k], pos));
	return fromSource(to.segments, toSource(from.segments, pos));
}

// The one track whose own timeline changed between two timelines, or null (none, or several).
function changedTrack(from, to) {
	const changed = Object.keys(to.tracks).filter((k) => k in from.tracks && from.tracks[k] !== to.tracks[k]);
	return changed.length === 1 ? changed[0] : null;
}

// The master bus (nodes/mixer.py mix, the same constants and order): every HEARD effective track into the STEREO bus -- a mono track at its
// Pan (panGains; center: left = right = mono * EQUAL_POWER), a stereo one as it is (already panned) -- from t = 0, shorter ones padded with silence, summed sample for
// sample, then the timeline (masterSpan: its segments end to end). No normalization, no limit. The master Level is not applied here: it is
// the master's live gain (a fader never rebuilds the mix). tracks = [{ label, rate, channels: [Float32Array ...], levelDb, regions, enabled,
// heard, mode, pan }] (the tracks' source samples: each is made effective here).
// -> { ok: true, rate, segments, channels: [left, right] } | { ok: false, reason } (masterSpan's; nothing is resampled or converted).
export const EQUAL_POWER = 1 / Math.sqrt(2);
export const levelGain = (db) => 10 ** (db / 20);

export function previewMix(tracks, mode = "full") {
	const span = masterSpan(tracks.map((t) => ({ ...t, length: t.channels[0].length, channels: t.channels.length })), mode);
	if (!span.ok) return span;
	const f = Math.fround;
	const length = span.segments.reduce((n, [a, b]) => n + b - a, 0);
	const out = [new Float32Array(length), new Float32Array(length)];
	for (const [i, t] of tracks.entries()) {
		if (t.enabled === false || t.heard === false) continue;
		const channels = span.loops[i] ? effectiveTrack(t).map((x) => loopSamples(x, span.loops[i])) : effectiveTrack(t);
		const mono = channels.length === 1;
		const k = mono ? panGains(t.pan ?? 0, true).map(f) : null;
		(mono ? [channels[0], channels[0]] : channels).forEach((data, c) => {
			const o = out[c];
			let at = 0;
			for (const [a, b] of span.segments) {
				for (let i = a; i < Math.min(data.length, b); i++) o[at + i - a] = f(o[at + i - a] + (mono ? f(data[i] * k[c]) : data[i]));
				at += b - a;
			}
		});
	}
	return { ok: true, rate: span.rate, segments: span.segments, channels: out };
}

// The waveform of samples: the largest |value| of every 10 ms, over all channels.
export function peaksOf(channels, rate) {
	const bucket = Math.max(1, Math.round(rate / 100));
	const peaks = new Float32Array(Math.ceil(channels[0].length / bucket));
	for (const data of channels) {
		for (let i = 0; i < data.length; i++) {
			const v = Math.abs(data[i]);
			const k = (i / bucket) | 0;
			if (v > peaks[k]) peaks[k] = v;
		}
	}
	return peaks;
}

// --- duplicate sources ------------------------------------------------------------------------------------------------------------------------

// The track already fed by `route` ("<origin node>:<origin slot>"), other than track `i`, or -1. Only the graph routing counts: another output
// of the same node, or another node loading the same file, is another route. routes = [route | null x TRACKS].
export const routeTakenBy = (routes, i, route) => (route == null ? -1 : routes.findIndex((r, j) => j !== i && r === route));

// --- strip metadata -------------------------------------------------------------------------------------------------------------------------

// 44100 -> "44.1 kHz", 48000 -> "48 kHz", 22050 -> "22.05 kHz"
export const formatRate = (rate) => `${Number((rate / 1000).toFixed(3))} kHz`;
export const channelsLabel = (channels) => (channels === 1 ? "Mono" : channels === 2 ? "Stereo" : `${channels} channels`);

// "Track 1 · Mono · 48 kHz · 31.000 s": what is known of a strip's audio -- an unknown part is left out, never made up.
export function stripMeta(label, { channels, rate, duration } = {}) {
	const parts = [label];
	if (channels) parts.push(channelsLabel(channels));
	if (rate) parts.push(formatRate(rate));
	if (duration > 0) parts.push(`${duration.toFixed(3)} s`);
	return parts.join(" · ");
}
