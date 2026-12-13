// NexusTools REGENERATE SCOPE POLICY (Phase 6D-E3): the value set of the global "Regenerate Scope" setting and the ONE decision that
// turns (setting, is the Speaker inside a group?) into the path a Regenerate takes. A PURE module: no imports, no ComfyUI / DOM / globals.
//
// The setting is a ComfyUI user-profile setting (Settings > NexusTools > Speaker Diarization > Regenerate Scope). It selects an execution
// POLICY only: it is never part of a workflow, a prompt, a node property, a cache key or a checkpoint baseline.
//
//   automatic  (default)  the Speaker is inside a group -> scoped AUDIO replay (or a refusal), outside every group -> Full Workflow
//   workflow              always the Full Workflow Regenerate (the explicit escape hatch: no group, no checkpoint is consulted)
//   group                 the current group only: scoped AUDIO replay, or a refusal. Never the Full Workflow.
//
// SAFETY RULE (unchanged since E2): a Speaker inside a group NEVER starts a Full Workflow unless the user chose "workflow". Only
// "workflow", or "automatic" with the Speaker outside every group, may resolve to the full path.

export const REGENERATE_SCOPE_VALUES = Object.freeze(["automatic", "workflow", "group"]);
export const DEFAULT_REGENERATE_SCOPE = "automatic";
export const REGENERATE_SCOPE_LABELS = Object.freeze({
	automatic: "Automatic (Group / Workflow)",
	workflow: "Full Workflow",
	group: "Current Group",
});

// Strict membership in the three known values; anything else (a wrong case, a padded string, a number, null, a value from a future
// version ...) is the default. It is never guessed or trimmed into a valid value.
export function validateRegenerateScope(value) {
	return typeof value === "string" && REGENERATE_SCOPE_VALUES.includes(value) ? value : DEFAULT_REGENERATE_SCOPE;
}

// The path a Regenerate takes -> "full" | "scoped" | "no_group".
//   full       the existing Full Workflow Regenerate (old queue path, old Pause wrapper semantics, whole-upstream dirty rules)
//   scoped     the scoped AUDIO replay rules: a valid replay, or an explicit refusal - never a silent full run
//   no_group   "group" mode and the Speaker is outside every group: refused with a toast, nothing queued
// `inGroup` is true when the Speaker sits inside a group (usable or not: a group whose scope cannot be used is still a group, and is
// refused as such rather than skipped).
export function regeneratePath(mode, inGroup) {
	const scope = validateRegenerateScope(mode);
	if (scope === "workflow") return "full";
	if (inGroup) return "scoped";
	return scope === "group" ? "no_group" : "full";
}
