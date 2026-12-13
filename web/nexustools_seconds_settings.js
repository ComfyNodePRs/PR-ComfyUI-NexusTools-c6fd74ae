// Start Seconds / Duration Seconds - NexusTools: the node-local settings and value limits (pure: runs under node --test). The UI is
// nexustools_seconds.js.
//
// node.properties.nexustoolsSeconds = { mode, min, max, step, presets, button_color }:
//   mode          "buttons" | "slider" | "input"
//   min / max     the slider's configured range; min is also the lowest value the field / arrows / slider set. max is used only
//                 while no context is known (a generic FLOAT source)
//   step          the slider's and the Arrow Up / Down step
//   presets       the preset buttons' values, in the user's order (never sorted)
//   button_color  the selected preset button's color, "#RRGGBB", or null = inherit the NexusTools Accent Color (live)
// A new node copies its class's entry of the node defaults profile (nexustools_node_defaults.js), else the factory settings below.
//
// The CONTEXT limit: when the node feeds Load Audio - NexusTools nodes whose source duration the browser knows, the shortest of those
// durations (null = none) IS the slider's maximum and caps what the node shows and outputs, without touching the settings or the
// stored value.

import { validateColor } from "./nexustools_speaker_settings.js";

export const SECONDS_SETTINGS_PROPERTY = "nexustoolsSeconds";
export const SECONDS_MODES = Object.freeze(["buttons", "slider", "input"]);

export const SECONDS_FACTORY = Object.freeze({
	NexusTools_StartSeconds: Object.freeze({ mode: "buttons", min: 0, max: 20, step: 0.1, presets: Object.freeze([0, 1, 2, 5, 10, 20]), button_color: null }),
	NexusTools_DurationSeconds: Object.freeze({ mode: "buttons", min: 0.1, max: 20, step: 0.1, presets: Object.freeze([1, 2, 3, 5, 10, 20]), button_color: null }),
});

const isNumber = (v) => typeof v === "number" && Number.isFinite(v);
const validPreset = (v) => isNumber(v) && v >= 0;

// Why `settings` cannot be saved, or null. Every number is >= 0, the range is not empty, the step is > 0.
export function secondsSettingsError(settings) {
	const { min, max, step, presets } = settings;
	if (!isNumber(min) || min < 0) return "Min must be a number ≥ 0.";
	if (!isNumber(max) || max <= min) return "Max must be greater than Min.";
	if (!isNumber(step) || step <= 0) return "Step must be greater than 0.";
	if (!presets.every(validPreset)) return "Every preset must be a number ≥ 0.";
	return null;
}

// A new, valid copy of `raw` for `nodeClass`: each field that is missing or invalid takes the factory value (a range that does not hold
// as a whole takes the factory range). Preset order and duplicates are kept as they are.
export function normalizeSecondsSettings(nodeClass, raw) {
	const factory = SECONDS_FACTORY[nodeClass];
	const r = raw && typeof raw === "object" ? raw : {};
	const settings = {
		mode: SECONDS_MODES.includes(r.mode) ? r.mode : factory.mode,
		min: r.min,
		max: r.max,
		step: isNumber(r.step) && r.step > 0 ? r.step : factory.step,
		presets: Array.isArray(r.presets) ? r.presets.filter(validPreset) : [...factory.presets],
		button_color: validateColor(r.button_color, null),
	};
	if (!isNumber(settings.min) || settings.min < 0 || !isNumber(settings.max) || settings.max <= settings.min) {
		settings.min = factory.min;
		settings.max = factory.max;
	}
	return settings;
}

// A seconds value as a short label: at most 3 decimals, no trailing zeros ("0", "2.5", "0.125").
export const formatPreset = (v) => String(Number(v.toFixed(3)));

// The value as the numeric field shows it.
export const formatValue = (v) => v.toFixed(3);

// What a typed / slid value is stored as: a number >= 0, rounded to the microsecond (null: not a number).
export function parseSeconds(text) {
	const v = typeof text === "number" ? text : Number(String(text).trim().replace(",", "."));
	if (String(text).trim() === "" || !Number.isFinite(v)) return null;
	return Math.round(Math.max(0, v) * 1e6) / 1e6;
}

// The value the node shows and outputs: the stored one, capped by the context (the stored value itself is kept).
export const effectiveValue = (value, context) => (context === null ? value : Math.min(value, context));

// The slider's maximum: the context (the connected source's duration, never below the configured min), else the configured one.
export const sliderMax = (settings, context) => (context === null ? settings.max : Math.max(settings.min, context));

// A value the user sets (field, arrows, slider, preset): within [min, context]; no upper bound without a context.
export const clampSet = (value, settings, context) => Math.round(Math.max(settings.min, context === null ? value : Math.min(value, context)) * 1e6) / 1e6;

// A preset is usable unless it is beyond the context.
export const presetEnabled = (preset, context) => context === null || preset <= context + 1e-9;
