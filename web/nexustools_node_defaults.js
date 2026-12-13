// NexusTools node defaults profile: the settings NexusTools nodes start with, one entry per node class, in one ComfyUI userdata file
// (user/<user>/nexustools/node_defaults.json):
//
//     {
//       "schema_version": 1,
//       "node_defaults": { "NexusTools_SpeakerDiarization": { <Speaker local settings, see nexustools_speaker_settings.js> } },
//       "legacy_migration_defaults": { "NexusTools_SpeakerDiarization": { <same shape> } }
//     }
//
// node_defaults: what a NEW node copies (Save as default and Import change it). legacy_migration_defaults: what a node saved before it had
// local settings copies when it is loaded -- the global Speaker settings of NexusTools <= Phase 6D it was drawn and sized with, i.e. the
// history of THIS installation. It is written once, when the file is created, and never changed afterwards (not even by an Import), so an old
// workflow migrates to the same settings however the defaults change later.
//
// The profile is read once at startup (initNodeDefaultsProfile, from the NexusTools.Settings extension's init -- no node file owns it) into the
// page's ACTIVE profile (activeNodeDefaultsProfile), which Save as default and Import replace
// once the file is written: a node copies its entry from it when it is created and is independent from then on. A PURE module apart from that
// one value: the userdata calls and the legacy settings are passed in, so it runs under node --test.
//
// The file is written when it does not exist yet -- both entries are then seeded from the legacy global settings (still in the user's
// comfy.settings.json even though they are no longer registered) -- and by Save as default and Import, which replace node_defaults only. A
// malformed file or one of a newer schema is never overwritten; nodes then get the built-in defaults.

import { normalizeSpeakerSettings, validateColor, withCurrentFactoryButtonColors } from "./nexustools_speaker_settings.js";

export const NODE_DEFAULTS_PATH = "nexustools/node_defaults.json";
export const NODE_DEFAULTS_SCHEMA_VERSION = 1;
export const SPEAKER_NODE_CLASS = "NexusTools_SpeakerDiarization";
export const FRAME_EXTRACTOR_NODE_CLASS = "NexusTools_VideoFrameExtractor";

// The Video Frame Extractor's five preview colors -- each node's own ({ colors } of its properties), a new node's from its node_defaults entry
// { colors }. They were global settings (Settings > NexusTools > Video Frame Extractor) until they became the node's: those stored values,
// still in comfy.settings.json, are read once (withLegacyFrameColors) into legacy_migration_defaults -- the colors a node saved before it
// had its own keeps -- and, when they were not the factory ones, into node_defaults too.
export const FRAME_FACTORY_COLORS = Object.freeze({ first: "#3FCFAE", last: "#F2A541", playhead: "#62C9F2", range_start: "#B9A3F5", range_end: "#B9A3F5" });
export const LEGACY_FRAME_COLOR_IDS = Object.freeze({
	first: "NexusTools.VideoFrameExtractor.FirstFrameColor",
	last: "NexusTools.VideoFrameExtractor.LastFrameColor",
	playhead: "NexusTools.VideoFrameExtractor.PlayheadColor",
	range_start: "NexusTools.VideoFrameExtractor.RangeStartColor",
	range_end: "NexusTools.VideoFrameExtractor.RangeEndColor",
});
// The five colors of `raw` ({ first, last, playhead, range_start, range_end }), each valid ("#RRGGBB"), else its factory one.
export const frameColorsOf = (raw) => Object.fromEntries(Object.entries(FRAME_FACTORY_COLORS).map(([key, factory]) => [key, validateColor(raw?.[key], factory)]));

export const LEGACY_SPEAKER_SETTING_IDS = Object.freeze({
	regenerateScope: "NexusTools.Regenerate.Scope",
	continueCheckpointLimit: "NexusTools.Continue.CheckpointLimitMinutes",
	speakerColors: Object.freeze(["NexusTools.Waveform.Speaker1Color", "NexusTools.Waveform.Speaker2Color", "NexusTools.Waveform.Speaker3Color", "NexusTools.Waveform.Speaker4Color"]),
	speakerLaneHeight: "NexusTools.Waveform.SpeakerLaneHeight",
	vocalsLaneHeight: "NexusTools.Waveform.VocalsLaneHeight",
	nonVocalsLaneHeight: "NexusTools.Waveform.NonVocalsLaneHeight",
});

const isObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);

// The userdata calls and the legacy settings every function below takes, from ComfyUI's `api` and `app`.
export const comfyNodeDefaultsIO = (api, app) => ({
	getUserData: (path) => api.getUserData(path),
	storeUserData: (path, data, options) => api.storeUserData(path, data, options),
	getLegacySetting: (id) => app.extensionManager.setting.get(id),
});

let activeProfile = null;

// The profile new nodes copy from in this page (null: none usable -- the built-in defaults).
export function activeNodeDefaultsProfile() {
	return activeProfile;
}

// The Speaker defaults the legacy global settings describe (getSetting(id) -> the raw stored value, undefined when never set).
export function legacySpeakerDefaults(getSetting) {
	const ids = LEGACY_SPEAKER_SETTING_IDS;
	return normalizeSpeakerSettings({
		regenerate: { scope: getSetting(ids.regenerateScope) },
		continue: { checkpoint_limit_minutes: getSetting(ids.continueCheckpointLimit) },
		waveform: {
			speaker_colors: ids.speakerColors.map(getSetting),
			lane_heights: { speaker: getSetting(ids.speakerLaneHeight), vocals: getSetting(ids.vocalsLaneHeight), non_vocals: getSetting(ids.nonVocalsLaneHeight) },
		},
	});
}

// The profile a file's text holds, or null when it is not a schema-1 profile (not JSON, wrong shape, or a newer schema).
export function parseNodeDefaultsProfile(text) {
	let profile;
	try {
		profile = JSON.parse(text);
	} catch (e) {
		return null;
	}
	if (!isObject(profile) || profile.schema_version !== NODE_DEFAULTS_SCHEMA_VERSION) return null;
	if (!isObject(profile.node_defaults) || !isObject(profile.legacy_migration_defaults)) return null;
	return profile;
}

// `profile` with its Speaker node_defaults moved off the previous factory button colors (withCurrentFactoryButtonColors), or `profile` itself
// when there is nothing to move. legacy_migration_defaults are this installation's frozen history and stay as they are (a Speaker migrated
// from them is moved when it is loaded).
function withCurrentFactoryColors(profile) {
	const speaker = profile.node_defaults[SPEAKER_NODE_CLASS];
	const migrated = withCurrentFactoryButtonColors(speaker);
	return migrated === speaker ? profile : { ...profile, node_defaults: { ...profile.node_defaults, [SPEAKER_NODE_CLASS]: migrated } };
}

// `profile` with the Video Frame Extractor's former global colors read into it, or `profile` itself when there is nothing to read: they were
// never changed (a node without colors of its own then shows the factory ones), or they already are -- their legacy_migration_defaults entry
// is written once, then never again, so a Reset or an Import never brings them back. The color control stored them as "rrggbb".
function withLegacyFrameColors(profile, getLegacySetting) {
	if (FRAME_EXTRACTOR_NODE_CLASS in profile.legacy_migration_defaults) return profile;
	const colors = frameColorsOf(Object.fromEntries(Object.entries(LEGACY_FRAME_COLOR_IDS).map(([key, id]) => {
		const stored = getLegacySetting(id);
		return [key, typeof stored === "string" && !stored.startsWith("#") ? `#${stored}` : stored];
	})));
	if (Object.entries(colors).every(([key, color]) => color === FRAME_FACTORY_COLORS[key])) return profile;
	return {
		...profile,
		node_defaults: FRAME_EXTRACTOR_NODE_CLASS in profile.node_defaults ? profile.node_defaults : { ...profile.node_defaults, [FRAME_EXTRACTOR_NODE_CLASS]: { colors } },
		legacy_migration_defaults: { ...profile.legacy_migration_defaults, [FRAME_EXTRACTOR_NODE_CLASS]: { colors } },
	};
}

// The profile of a first start: both entries from the legacy global settings.
function seededProfile(getLegacySetting) {
	return withLegacyFrameColors({
		schema_version: NODE_DEFAULTS_SCHEMA_VERSION,
		node_defaults: { [SPEAKER_NODE_CLASS]: legacySpeakerDefaults(getLegacySetting) },
		legacy_migration_defaults: { [SPEAKER_NODE_CLASS]: legacySpeakerDefaults(getLegacySetting) },
	}, getLegacySetting);
}

// Reads the profile, seeding it from the legacy settings when the file does not exist, and makes it the active one. Returns the profile, or
// null when there is none usable. getUserData / storeUserData are ComfyUI's api.getUserData / api.storeUserData.
export async function loadNodeDefaultsProfile({ getUserData, storeUserData, getLegacySetting }) {
	const response = await getUserData(NODE_DEFAULTS_PATH);
	if (response.status === 404) {
		const profile = seededProfile(getLegacySetting);
		// overwrite: false -- another tab that seeded meanwhile wrote the same values; keep its file. storeUserData's options replace its
		// defaults as a whole, so stringify must be given too.
		await storeUserData(NODE_DEFAULTS_PATH, profile, { overwrite: false, stringify: true, throwOnError: false });
		return (activeProfile = profile);
	}
	const stored = response.ok ? parseNodeDefaultsProfile(await response.text()) : null;
	if (!stored) console.warn(`[NexusTools] ${NODE_DEFAULTS_PATH} is not a valid node defaults profile; nodes use the built-in defaults`);
	const profile = stored && withLegacyFrameColors(withCurrentFactoryColors(stored), getLegacySetting);
	// the one-time moves (off the previous factory button colors, the Video Frame Extractor's global colors in) reach the file too (then there
	// is nothing left to move); a failed write changes nothing for this session -- every read of the file applies the same moves
	if (profile !== stored) await storeUserData(NODE_DEFAULTS_PATH, profile, { overwrite: true, stringify: true, throwOnError: false });
	return (activeProfile = profile);
}

// The page's one load of the profile (loadNodeDefaultsProfile), started by the first call: every later call gets the same promise -- one read,
// at most one write -- however many callers ask.
let loading = null;
export function initNodeDefaultsProfile(io) {
	return (loading ??= loadNodeDefaultsProfile(io));
}

// The profile on disk NOW (another tab may have changed it since startup): { profile } or { error }. A file deleted since startup is
// { profile: <first-start profile> } when `seedIfMissing`, else an error.
async function readProfileFile({ getUserData, getLegacySetting }, seedIfMissing) {
	const response = await getUserData(NODE_DEFAULTS_PATH);
	if (response.status === 404) return seedIfMissing ? { profile: seededProfile(getLegacySetting) } : { error: `${NODE_DEFAULTS_PATH} does not exist` };
	if (!response.ok) return { error: `could not read ${NODE_DEFAULTS_PATH} (${response.status})` };
	const profile = parseNodeDefaultsProfile(await response.text());
	return profile ? { profile: withLegacyFrameColors(withCurrentFactoryColors(profile), getLegacySetting) } : { error: `${NODE_DEFAULTS_PATH} is not a valid node defaults profile` };
}

// Replaces node_defaults of the file's profile with `nodeDefaults`; everything else -- legacy_migration_defaults first of all -- is written
// back as it is. The new profile becomes the active one only once it is on disk. Returns { ok: true, profile } or { ok: false, error }.
async function writeNodeDefaults(io, current, nodeDefaults) {
	const profile = { ...current, node_defaults: nodeDefaults };
	const stored = await io.storeUserData(NODE_DEFAULTS_PATH, profile, { overwrite: true, stringify: true, throwOnError: false });
	if (stored.status !== 200) return { ok: false, error: `could not write ${NODE_DEFAULTS_PATH} (${stored.status})` };
	activeProfile = profile;
	return { ok: true, profile };
}

// Save as default: replaces the Speaker's entry of node_defaults (the other node classes' entries are kept). A file deleted since startup is
// created as on a first start; a file that is not a valid schema-1 profile is never written.
export function saveSpeakerNodeDefaults(io, settings) {
	return saveNodeDefaults(io, SPEAKER_NODE_CLASS, normalizeSpeakerSettings(settings));
}

// Save as default of any node class: replaces that class's entry of node_defaults, with the same rules as the Speaker's. `entry` is
// written as given: the caller normalizes it.
export async function saveNodeDefaults(io, nodeClass, entry) {
	const { profile: current, error } = await readProfileFile(io, true);
	if (!current) return { ok: false, error };
	return writeNodeDefaults(io, current, { ...current.node_defaults, [nodeClass]: entry });
}

// Reset: empties node_defaults, so every node class created from now on starts from its built-in defaults. legacy_migration_defaults (this
// installation's history) and the global settings are kept; existing nodes and workflows are not touched. Same file rules as Save as default.
export async function resetNodeDefaultsProfile(io) {
	const { profile: current, error } = await readProfileFile(io, true);
	if (!current) return { ok: false, error };
	return writeNodeDefaults(io, current, {});
}

// Export: the PORTABLE part of the profile on disk -- { schema_version, node_defaults } with every node class's entry -- as JSON text.
// legacy_migration_defaults and anything else in the file belong to this installation and are not exported. The Speaker entry is exported
// complete -- exactly the settings a new Speaker gets from it -- so a setting added after the profile was last saved (e.g. Minimum Region
// Duration) is in the file too; other node classes' entries go out as they are. Reads only: the profile on disk is not rewritten.
// Returns { ok: true, text } or { ok: false, error }.
export async function exportNodeDefaultsProfile(io) {
	const { profile, error } = await readProfileFile(io, false);
	if (!profile) return { ok: false, error };
	const nodeDefaults = { ...profile.node_defaults, [SPEAKER_NODE_CLASS]: speakerNodeDefaults(profile) };
	return { ok: true, text: `${JSON.stringify({ schema_version: profile.schema_version, node_defaults: nodeDefaults }, null, 2)}\n` };
}

// The path of the first value of `actual` that differs from `expected` ("" = the whole value), or null when they are the same JSON value.
function firstDifference(expected, actual, path) {
	if (Array.isArray(expected)) {
		if (!Array.isArray(actual) || actual.length !== expected.length) return path;
		for (let i = 0; i < expected.length; i++) {
			const d = firstDifference(expected[i], actual[i], `${path}[${i}]`);
			if (d !== null) return d;
		}
		return null;
	}
	if (isObject(expected)) {
		if (!isObject(actual)) return path;
		for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
			const d = firstDifference(expected[key], actual[key], path ? `${path}.${key}` : key);
			if (d !== null) return d;
		}
		return null;
	}
	return expected === actual ? null : path;
}

// The Speaker settings added after the first exported files: a file may be older than any of them. (A section may be missing as a whole;
// when it is there, a field added to it later -- "waveform.stem_colors" -- may still be missing.)
const SPEAKER_SETTINGS_ADDED_LATER = ["appearance", "diarization", "waveform.stem_colors", "waveform.lane_gap", "new_node", "appearance.button_colors.manual", "appearance.button_colors.clear"];

// The node_defaults an imported file holds, checked as a whole before anything is written: { nodeDefaults } or { error }. The Speaker entry
// must be present and exactly a valid version-1 settings object (nothing is guessed or clamped into shape); another NexusTools node class's
// entry -- written by a later NexusTools -- must be an object and is kept as it is. Nothing else of the file is imported.
export function importedNodeDefaults(text) {
	let file;
	try {
		file = JSON.parse(text);
	} catch (e) {
		return { error: "the file is not valid JSON" };
	}
	if (!isObject(file)) return { error: "the file is not a NexusTools node defaults profile" };
	if (file.schema_version === undefined) return { error: "the file has no schema_version" };
	if (file.schema_version !== NODE_DEFAULTS_SCHEMA_VERSION) return { error: `schema_version ${JSON.stringify(file.schema_version)} is not supported` };
	if (!isObject(file.node_defaults)) return { error: "the file has no valid node_defaults" };
	for (const [nodeClass, entry] of Object.entries(file.node_defaults)) {
		if (!nodeClass.startsWith("NexusTools_") || !isObject(entry)) return { error: `node_defaults.${nodeClass} is not a NexusTools node entry` };
	}
	const speaker = file.node_defaults[SPEAKER_NODE_CLASS];
	if (!speaker) return { error: `the file has no ${SPEAKER_NODE_CLASS} defaults` };
	if (typeof speaker.version === "number" && speaker.version > 1) return { error: `the ${SPEAKER_NODE_CLASS} defaults were saved by a newer NexusTools` };
	// a file from before a later setting existed may leave it out (new Speakers get its built-in value); everything else must be there, and
	// every value the file holds must already be valid
	const expected = normalizeSpeakerSettings(speaker);
	for (const path of SPEAKER_SETTINGS_ADDED_LATER) {
		const keys = path.split(".");
		const last = keys.pop();
		const inFile = keys.reduce((o, k) => (isObject(o) ? o[k] : undefined), speaker);
		if (!isObject(inFile) || !(last in inFile)) delete keys.reduce((o, k) => o?.[k], expected)?.[last]; // (its section may be gone already)
	}
	const wrong = firstDifference(expected, speaker, "");
	if (wrong !== null) return { error: `${SPEAKER_NODE_CLASS}.${wrong} is missing or not valid` };
	return { nodeDefaults: JSON.parse(JSON.stringify(file.node_defaults)) };
}

// Import: replaces node_defaults of the local profile with the file's, for nodes created from now on. The local legacy_migration_defaults are
// kept whatever the file says (they are this installation's history, not a preference); a local file that does not exist yet is first seeded
// as on a first start; an unreadable local file is never overwritten. Nothing is written unless the whole file is valid.
export async function importNodeDefaultsProfile(io, text) {
	const imported = importedNodeDefaults(text);
	if (!imported.nodeDefaults) return { ok: false, error: imported.error };
	const { profile: current, error } = await readProfileFile(io, true);
	if (!current) return { ok: false, error };
	return writeNodeDefaults(io, current, imported.nodeDefaults);
}

// A new, independent copy of the settings a NEW Speaker starts with (the built-in ones when the profile is null or has no Speaker entry).
export function speakerNodeDefaults(profile) {
	return normalizeSpeakerSettings(profile ? profile.node_defaults[SPEAKER_NODE_CLASS] : undefined);
}

// The preview colors a NEW Video Frame Extractor starts with, and those of one saved before it had colors of its own (the factory ones when
// the profile is null or has no such entry).
export const frameNodeColors = (profile) => frameColorsOf(profile?.node_defaults?.[FRAME_EXTRACTOR_NODE_CLASS]?.colors);
export const frameMigrationColors = (profile) => frameColorsOf(profile?.legacy_migration_defaults?.[FRAME_EXTRACTOR_NODE_CLASS]?.colors);

// A new, independent copy of the settings a legacy Speaker (saved without local settings) takes when it is loaded.
export function speakerMigrationDefaults(profile) {
	return normalizeSpeakerSettings(profile ? profile.legacy_migration_defaults[SPEAKER_NODE_CLASS] : undefined);
}
