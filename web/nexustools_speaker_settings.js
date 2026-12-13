// NexusTools Speaker Diarization LOCAL settings: the model of the settings each Speaker node owns.
// A PURE module: no ComfyUI / DOM / globals (only the two pure policy modules).
//
// They live in ONE node property, node.properties.nexustoolsSettings -- a plain JSON object, so LiteGraph serializes it with the node and
// deep-copies it on clone / copy-paste, and a workflow file shows it as it is:
//
//     {
//       "version": 1,
//       "regenerate": { "scope": "automatic" },                         // "automatic" | "workflow" | "group"
//       "continue": { "checkpoint_limit_minutes": 3 },                  // 1 | 3 | 5 | 10 | 20
//       "waveform": {
//         "speaker_colors": ["#FF5C5C", "#4DD9FF", "#FFD84D", "#B084FF"], // "#RRGGBB"
//         "stem_colors": { "vocals": "#A4A4A4", "non_vocals": "#7D7D7D" }, // the waveform of the vocals / non_vocals lanes
//         "lane_heights": { "speaker": 46, "vocals": 30, "non_vocals": 30 }, // integers, see LANE_HEIGHT_RANGES
//         "lane_gap": 3                                                  // px between two lanes, see LANE_GAP_RANGE
//       },
//       "appearance": {
//         "button_colors": { "regenerate": "#49C78A", "continue": "#6EA8FF", "manual": "#FFA850", "clear": "#5A6474" } // "#RRGGBB"; Pause / Pass
//                                                                   are the global NexusTools colors
//       },
//       "diarization": { "minimum_region_duration_ms": 0 },               // whole ms, 0..5000; 0 = keep every region
//       "new_node": { "gate": "pause" }                                  // "pause" | "pass": the Pause | Pass a NEW Speaker starts with
//     }
//
// new_node.gate only matters where new nodes come from -- the defaults profile (Save as default): a Speaker that exists keeps its own Pause | Pass
// (node.properties.nexustoolsGate, the Speaker's frontend), whatever this says.
//
// diarization.minimum_region_duration_ms is the one setting that changes a RESULT, not a look: it reaches the backend as the Speaker's
// (hidden) min_duration_on_ms input, which the Speaker writes from these settings when they are saved -- see the Speaker's frontend.
//
// Reading always gives a complete, valid object: every field is validated on its own and falls back to the built-in default alone, unknown keys
// are dropped. So settings saved before a section or a field existed (e.g. no "appearance", no "lane_gap") read with its built-in value, and
// are only ever rewritten when the user saves this node. `version` guards the future: a property written by a NEWER NexusTools (a version this code does not know) is still read for the
// fields understood here, but is never overwritten -- writing it back as version 1 would silently drop what that version added.

import { DEFAULT_CONTINUE_LIMIT_MINUTES, validateContinueLimitMinutes } from "./nexustools_continue_policy.js";
import { DEFAULT_REGENERATE_SCOPE, validateRegenerateScope } from "./nexustools_regenerate_policy.js";

export const SPEAKER_SETTINGS_PROPERTY = "nexustoolsSettings";
export const SPEAKER_SETTINGS_VERSION = 1;

// [min, max] in pixels of a STORED height: what a node, a defaults profile or an imported file may hold (a value outside is clamped, not
// rejected). Speaker lanes of 30..44 px are older settings, still read and kept exactly as they are.
export const LANE_HEIGHT_RANGES = Object.freeze({
	speaker: Object.freeze([30, 999]),
	vocals: Object.freeze([20, 999]),
	non_vocals: Object.freeze([20, 999]),
});

// The smallest height the user can ENTER now (Settings panel); a stored height below it stays as it is until the user changes it.
export const LANE_HEIGHT_EDIT_MIN = Object.freeze({ speaker: 45, vocals: 20, non_vocals: 20 });

// A height typed by the user, taken only when it already is a height the user may enter for `lane` (a whole number from
// LANE_HEIGHT_EDIT_MIN to the stored maximum): the value, else null -- so a half-typed "1" on the way to "120" is never clamped into a height.
export function typedLaneHeight(lane, text) {
	const value = validateLaneHeight(lane, text, null);
	return value !== null && Number(text) === value && value >= LANE_HEIGHT_EDIT_MIN[lane] ? value : null;
}

const deepFreeze = (value) => {
	if (value && typeof value === "object") {
		for (const v of Object.values(value)) deepFreeze(v);
		Object.freeze(value);
	}
	return value;
};

// [min, max] in pixels of the gap between two waveform lanes (a value outside is clamped, like a lane height).
export const LANE_GAP_RANGE = Object.freeze([0, 16]);

// A number or a numeric string, rounded and clamped to LANE_GAP_RANGE; anything else -> fallback.
export function validateLaneGap(value, fallback) {
	const [min, max] = LANE_GAP_RANGE;
	const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof number !== "number" || !Number.isFinite(number)) return fallback;
	return Math.max(min, Math.min(max, Math.round(number)));
}

// Minimum Region Duration: [min, max] of a stored value, in whole milliseconds (the backend's own range, MAX_MINIMUM_REGION_DURATION_MS).
export const MINIMUM_REGION_DURATION_RANGE = Object.freeze([0, 5000]);

// A whole number of milliseconds inside MINIMUM_REGION_DURATION_RANGE (a number or a numeric string); anything else -> fallback. Never
// clamped: a value outside the range is not a minimum this node ever had.
export function validateMinimumRegionDuration(value, fallback) {
	const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	const [min, max] = MINIMUM_REGION_DURATION_RANGE;
	return Number.isInteger(number) && number >= min && number <= max ? number : fallback;
}

// The node's STORED Minimum Region Duration, or null when its settings do not hold one (settings from before the field existed, or none):
// such a Speaker keeps using its min_duration_on_ms widget as it is, and nothing is rewritten because of the missing field.
export function storedMinimumRegionDuration(properties) {
	const raw = properties ? properties[SPEAKER_SETTINGS_PROPERTY] : undefined;
	return validateMinimumRegionDuration(section(raw, "diarization").minimum_region_duration_ms, null);
}

// The Speaker's action buttons whose colors each node owns (appearance.button_colors), in panel order. Pause / Pass take the global NexusTools
// Pause / Pass colors (nexustools_gate_control.js): a "pause" / "pass" color stored by an earlier version is dropped when it is read.
export const BUTTON_COLOR_KEYS = Object.freeze(["regenerate", "continue", "manual", "clear"]);
// The two lanes that are not a speaker (waveform.stem_colors).
export const STEM_COLOR_KEYS = Object.freeze(["vocals", "non_vocals"]);

export const DEFAULT_SPEAKER_SETTINGS = deepFreeze({
	version: SPEAKER_SETTINGS_VERSION,
	regenerate: { scope: DEFAULT_REGENERATE_SCOPE },
	continue: { checkpoint_limit_minutes: DEFAULT_CONTINUE_LIMIT_MINUTES },
	waveform: {
		speaker_colors: ["#FF5C5C", "#4DD9FF", "#FFD84D", "#B084FF"],
		stem_colors: { vocals: "#A4A4A4", non_vocals: "#7D7D7D" },
		lane_heights: { speaker: 46, vocals: 30, non_vocals: 30 },
		lane_gap: 3,
	},
	appearance: {
		button_colors: { regenerate: "#49C78A", continue: "#6EA8FF", manual: "#FFA850", clear: "#5A6474" },
	},
	diarization: { minimum_region_duration_ms: 0 },
	new_node: { gate: "pause" },
});

// "#rrggbb", "rrggbb" or "rrggbbaa" (ComfyUI's color control once its opacity is used: the alpha is dropped) -> "#RRGGBB"; anything else -> fallback.
const COLOR = /^#?([0-9a-fA-F]{6})(?:[0-9a-fA-F]{2})?$/;
export function validateColor(value, fallback) {
	const match = typeof value === "string" ? COLOR.exec(value.trim()) : null;
	return match ? `#${match[1].toUpperCase()}` : fallback;
}

// A number or a numeric string, rounded and clamped to the lane's range; anything else -> fallback.
export function validateLaneHeight(lane, value, fallback) {
	const [min, max] = LANE_HEIGHT_RANGES[lane];
	const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof number !== "number" || !Number.isFinite(number)) return fallback;
	return Math.max(min, Math.min(max, Math.round(number)));
}

const isObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const section = (raw, key) => (isObject(raw) && isObject(raw[key]) ? raw[key] : {});

// Any raw value (absent, partial, garbage, another version) -> a NEW, complete, valid version-1 settings object. Shares nothing with the defaults
// or with `raw`, so it can be stored on one node without ever being changed through another.
export function normalizeSpeakerSettings(raw) {
	const d = DEFAULT_SPEAKER_SETTINGS;
	const waveform = section(raw, "waveform");
	const colors = Array.isArray(waveform.speaker_colors) ? waveform.speaker_colors : [];
	const heights = isObject(waveform.lane_heights) ? waveform.lane_heights : {};
	const stems = section(waveform, "stem_colors");
	const buttons = section(section(raw, "appearance"), "button_colors");
	return {
		version: SPEAKER_SETTINGS_VERSION,
		regenerate: { scope: validateRegenerateScope(section(raw, "regenerate").scope) },
		continue: { checkpoint_limit_minutes: validateContinueLimitMinutes(section(raw, "continue").checkpoint_limit_minutes) },
		waveform: {
			speaker_colors: d.waveform.speaker_colors.map((fallback, i) => validateColor(colors[i], fallback)),
			stem_colors: Object.fromEntries(STEM_COLOR_KEYS.map((key) => [key, validateColor(stems[key], d.waveform.stem_colors[key])])),
			lane_heights: {
				speaker: validateLaneHeight("speaker", heights.speaker, d.waveform.lane_heights.speaker),
				vocals: validateLaneHeight("vocals", heights.vocals, d.waveform.lane_heights.vocals),
				non_vocals: validateLaneHeight("non_vocals", heights.non_vocals, d.waveform.lane_heights.non_vocals),
			},
			lane_gap: validateLaneGap(waveform.lane_gap, d.waveform.lane_gap),
		},
		appearance: {
			button_colors: Object.fromEntries(BUTTON_COLOR_KEYS.map((key) => [key, validateColor(buttons[key], d.appearance.button_colors[key])])),
		},
		diarization: {
			minimum_region_duration_ms: validateMinimumRegionDuration(section(raw, "diarization").minimum_region_duration_ms, d.diarization.minimum_region_duration_ms),
		},
		new_node: { gate: section(raw, "new_node").gate === "pass" ? "pass" : d.new_node.gate },
	};
}

// The factory button colors before the Speaker UI polish, and those of the polish before the gradient buttons. Settings holding EXACTLY one of
// these sets never chose their button colors, so they move to today's factory set (withCurrentFactoryButtonColors); a set that differs in
// any one color is the user's and stays as it is.
export const PREVIOUS_FACTORY_BUTTON_COLORS = Object.freeze({ pause: "#C85C5C", pass: "#C6923D", regenerate: "#4E9F70", continue: "#4F7FC9" });
export const POLISH_FACTORY_BUTTON_COLORS = Object.freeze({ regenerate: "#38B875", continue: "#4D8CF5" });

// Raw settings whose appearance.button_colors are exactly a previous factory set -> a copy with today's factory button colors and nothing
// else changed; anything else -> `raw` itself (so a caller can tell whether there was anything to migrate).
export function withCurrentFactoryButtonColors(raw) {
	const buttons = section(section(raw, "appearance"), "button_colors");
	const keys = Object.keys(buttons);
	const isSet = (factory) => keys.length === Object.keys(factory).length && Object.keys(factory).every((key) => typeof buttons[key] === "string" && buttons[key].toUpperCase() === factory[key]);
	if (!isSet(PREVIOUS_FACTORY_BUTTON_COLORS) && !isSet(POLISH_FACTORY_BUTTON_COLORS)) return raw;
	return { ...raw, appearance: { ...raw.appearance, button_colors: { ...DEFAULT_SPEAKER_SETTINGS.appearance.button_colors } } };
}

// The migration of ONE node's stored settings (see withCurrentFactoryButtonColors): true when they were changed. A property of an unknown
// future version is never touched.
export function migrateFactoryButtonColors(properties) {
	if (!properties || !speakerSettingsSupported(properties)) return false;
	const raw = properties[SPEAKER_SETTINGS_PROPERTY];
	const migrated = withCurrentFactoryButtonColors(raw);
	if (migrated === raw) return false;
	properties[SPEAKER_SETTINGS_PROPERTY] = migrated;
	return true;
}

// true unless the node holds settings of a version this code does not know (absent / not an object / no version / version 1 are all fine).
export function speakerSettingsSupported(properties) {
	const raw = properties ? properties[SPEAKER_SETTINGS_PROPERTY] : undefined;
	return !isObject(raw) || raw.version === undefined || raw.version === SPEAKER_SETTINGS_VERSION;
}

// The node's settings, complete and valid. For an unsupported future version: the fields understood here (see speakerSettingsSupported).
export function readSpeakerSettings(properties) {
	return normalizeSpeakerSettings(properties ? properties[SPEAKER_SETTINGS_PROPERTY] : undefined);
}

// Stores a normalized, fresh copy of `settings` on `properties` (a node's properties object). Returns false -- and leaves the stored value exactly
// as it is -- when the node holds settings of an unsupported future version: they are never downgraded to version 1.
export function writeSpeakerSettings(properties, settings) {
	if (!properties || !speakerSettingsSupported(properties)) return false;
	properties[SPEAKER_SETTINGS_PROPERTY] = normalizeSpeakerSettings(settings);
	return true;
}
