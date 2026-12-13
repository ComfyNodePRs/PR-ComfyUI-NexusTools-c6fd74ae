// NexusTools: the diarization `normalize` widget was removed from Speaker / Compare / Dual Diarization.
// A PURE module: no imports, no ComfyUI / DOM / globals.
//
// ComfyUI restores `widgets_values` by position, so a workflow saved with the old schema
// [num_speakers, normalize, min_duration_on_ms, ...] would shift every later value one control to the left.
// Its value sits at index 1, where the current schema has min_duration_on_ms (always a number), so a boolean
// there can only be the old normalize: drop it before the node reads the array. Anything else is returned as is.

export const NORMALIZE_REMOVED_NODES = Object.freeze(["NexusTools_SpeakerDiarization", "NexusTools_CompareDiarization", "NexusTools_DualDiarization"]);

export function withoutRemovedNormalize(info) {
	const values = info && info.widgets_values;
	if (!Array.isArray(values) || typeof values[1] !== "boolean") return info;
	return { ...info, widgets_values: [values[0], ...values.slice(2)] };
}
