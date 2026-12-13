// NexusTools CONTINUE CHECKPOINT LIMIT POLICY (Phase 6D-F1.1): the value set of the global "Continue checkpoint limit" setting.
// A PURE module: no imports, no ComfyUI / DOM / globals.
//
// The setting is a ComfyUI user-profile setting (Settings > NexusTools > Speaker Diarization > Continue checkpoint limit). It only decides
// whether the Continue OUTPUT checkpoint of a paused Speaker result is created: audio up to the limit is captured, longer audio is not
// (the Speaker run itself is never affected, and neither is the Regenerate boundary checkpoint). It is never part of a workflow, a prompt,
// a node property, a Speaker cache key or a provenance; the internal capture node receives the validated value as its `limit_minutes` input
// (the one place that has to know it) and decides exactly, in integer samples.
//
// No "Unlimited" value in V1: the largest checkpoint a paused result may create is bounded.

export const CONTINUE_LIMIT_VALUES = Object.freeze([1, 3, 5, 10, 20]);
export const DEFAULT_CONTINUE_LIMIT_MINUTES = 3;
export const CONTINUE_LIMIT_LABELS = Object.freeze({
	1: "1 minute",
	3: "3 minutes",
	5: "5 minutes",
	10: "10 minutes",
	20: "20 minutes",
});

// Strict membership in the five known numbers; anything else (a numeric string, 2.5, 0, 60, null, a value from a future version ...) is the
// default. It is never rounded, parsed or clamped into a valid value.
export function validateContinueLimitMinutes(value) {
	return typeof value === "number" && CONTINUE_LIMIT_VALUES.includes(value) ? value : DEFAULT_CONTINUE_LIMIT_MINUTES;
}
