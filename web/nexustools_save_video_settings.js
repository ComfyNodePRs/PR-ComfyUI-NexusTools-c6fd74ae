// Save Video - NexusTools: the node's settings, its Standard / Advanced rule and the migration of workflows saved before V2 (pure: runs
// under node --test). The UI is nexustools_save_video.js; the container / codec table and the factory values come from the node
// definition (nodes/save_video.py), so nothing here repeats them.
//
// node.properties.nexustoolsSaveVideo = { output_mode: "standard" | "advanced" }. Everything else the panel edits is a widget value.
// The node defaults profile entry (nexustools_node_defaults.js) of NexusTools_SaveVideo holds DEFAULT_KEYS: what a NEW node starts with.

export const SAVE_VIDEO_PROPERTY = "nexustoolsSaveVideo";
export const OUTPUT_MODES = Object.freeze(["standard", "advanced"]);

// The widgets in the order nodes/save_video.py defines them: a saved workflow's widgets_values is this array (digits, the regions, then
// Embed Workflow -- optional inputs -- come after every required one, each added last).
const PRE_DIGITS_ORDER = Object.freeze(["fps", "prefix", "filename", "container", "video_codec", "save_mode", "audio_enabled", "audio_codec", "audio_quality", "trim_to_audio", "audio_fade_ms"]);
// the regions drawn on the waveform and what they make of the video (FULL | TRIM | MERGE, FULL's Outside regions): set by the node only
export const REGION_WIDGETS = Object.freeze(["regions", "timeline_mode", "outside_video", "outside_audio"]);
// Embed Workflow: whether a saved file holds the workflow (nodes/file_publish.py), set in the settings panel only
export const EMBED_WIDGET = "embed_workflow";
export const WIDGET_ORDER = Object.freeze([...PRE_DIGITS_ORDER, "digits", ...REGION_WIDGETS, EMBED_WIDGET]);
// The counter's width before `digits` existed (nodes/save_video.py _COUNTER_DIGITS): an older workflow keeps it.
export const LEGACY_DIGITS = 5;
// The order of the Save Video V2 workflows (before Pause | Pass moved under the codecs).
const V2_WIDGET_ORDER = Object.freeze(["fps", "prefix", "filename", "save_mode", "audio_enabled", "container", "video_codec", "audio_codec", "audio_quality", "trim_to_audio", "audio_fade_ms"]);
// What Save as default stores and Reset / a new node take: the naming, encoding and Pause | Pass choices and the view, not this
// workflow's fps. A profile saved before Behavior (save_mode) was a default gets the factory Pass.
export const DEFAULT_KEYS = Object.freeze(["prefix", "filename", "digits", "container", "video_codec", "save_mode", "audio_enabled", "audio_codec", "audio_quality", "embed_workflow", "output_mode"]);

// THE contract.
//   Standard: fps, prefix, filename, Pause | Pass -- outputs video, audio, video_frames, filename (0-3: the sockets' order on both sides)
//   Advanced: + container, video_codec, Audio, audio_codec, audio_quality, digits and the filename builder -- + outputs filename_ext, duration,
//             fps, width, height, frame_count, source_video (4-10)
// Output indexes never move with the mode: only their visibility changes. trim_to_audio / audio_fade_ms are kept for the workflows that use them: shown
// (in Advanced) only while set (LEGACY_WIDGETS), linked, or never.
export const ADVANCED_WIDGETS = Object.freeze(["container", "video_codec", "audio_enabled", "audio_codec", "audio_quality", "digits"]);
export const LEGACY_WIDGETS = Object.freeze(["trim_to_audio", "audio_fade_ms"]);
export const ADVANCED_OUTPUTS = Object.freeze([4, 5, 6, 7, 8, 9, 10]);
const AUDIO_WIDGETS = ["audio_codec", "audio_quality"];
// The widgets whose visibility the node manages (save_mode is shown as the Pause | Pass control instead of its own row; fps, the rate of
// video_frames, goes while a VIDEO is the source: a VIDEO keeps its own rate).
export const MANAGED_WIDGETS = Object.freeze(["fps", "filename", "save_mode", ...ADVANCED_WIDGETS, ...LEGACY_WIDGETS]);

// A legacy widget is "set" when it changes the file: trim on, or a fade.
export const legacyWidgetSet = (name, value) => (name === "trim_to_audio" ? value === true : Number(value) > 0);

// Where output `slot` is drawn: its rank among the shown ones, or -1 when hidden.
export function outputRow(slot, standard) {
	if (!standard) return slot;
	if (ADVANCED_OUTPUTS.includes(slot)) return -1;
	return slot - ADVANCED_OUTPUTS.filter((hidden) => hidden < slot).length;
}

// Pause | Pass, the NexusTools gate, over the saved save_mode values (unchanged, so every workflow and API prompt keeps working):
// Pass = "save" (the final file at once), Pause = "preview" (a file to review, the run waits for Continue).
export const GATE_OF_SAVE_MODE = Object.freeze({ save: "pass", preview: "pause" });
export const SAVE_MODE_OF_GATE = Object.freeze({ pass: "save", pause: "preview" });
export const LOSSLESS_AUDIO = Object.freeze(["FLAC", "PCM 16-bit"]);

// The audio codecs `container` takes, from the table the node definition carries.
export const audioCodecsFor = (compatibility, container) => compatibility?.[container]?.audio ?? [];

// The widgets not shown: filename (the node's Filename editor shows it), save_mode (the Pause | Pass control shows it), the regions (the
// waveform shows them: REGION_WIDGETS), Embed Workflow (the settings panel shows it), the advanced ones in Standard, the audio codec and quality with
// Audio Off (their values stay), the quality of a lossless codec, a legacy widget not set (`legacySet`: their names), fps while the
// `video` input is the source (`videoSource`). A widget whose socket is linked is always shown (`linked`: their names).
export function hiddenWidgets({ mode, audioEnabled, audioCodec, linked = new Set(), legacySet = new Set(), videoSource = false }) {
	const hidden = new Set(["filename", "save_mode", ...REGION_WIDGETS, EMBED_WIDGET]);
	if (videoSource) hidden.add("fps");
	if (mode !== "advanced") [...ADVANCED_WIDGETS, ...LEGACY_WIDGETS].forEach((name) => hidden.add(name));
	LEGACY_WIDGETS.forEach((name) => legacySet.has(name) || hidden.add(name));
	if (!audioEnabled) AUDIO_WIDGETS.forEach((name) => hidden.add(name));
	if (LOSSLESS_AUDIO.includes(audioCodec)) hidden.add("audio_quality");
	for (const name of linked) hidden.delete(name);
	return hidden;
}

// The filename the builder shows will be saved: the filename's folders (its parts before its last / or \), then prefix (its last path part)
// and the filename's own name with the tokens known before a run filled in (`values`), the others kept as tokens; the counter where
// {counter} stands, else appended.
export function willSaveAs(prefix, filename, ext, values) {
	const folders = filename.split(/[\\/]/);
	const name = folders.pop().replace(/\{(\w+)\}/g, (token, key) => (key in values ? values[key] : token));
	const head = [prefix.split(/[\\/]/).pop().trim(), name.includes("{counter}") ? name : name.trim()].filter(Boolean).join("_");
	return `${folders.map((f) => `${sanitizedFolder(f)}/`).join("")}${head.includes("{counter}") ? head : `${head}_{counter}`}${ext}`;
}

// A filename folder as nodes/save_video.py _filename_parts makes it (empty: refused).
const sanitizedFolder = (value) => value.replace(/[<>:"|?*\x00-\x1f]/g, "_").trim().replace(/[ .]+$/, "");

// The filename tokens nodes/save_video.py fills (its FILENAME_TOKENS), and what it refuses: an unknown token, a second {counter}.
export const FILENAME_TOKENS = Object.freeze(["date", "time", "counter", "width", "height", "fps", "duration", "frames"]);
// A token typed at the caret of the Filename editor: it replaces the selection [start, end). -> { value, caret } (the caret after it).
export function insertToken(value, start, end, token) {
	return { value: value.slice(0, start) + token + value.slice(end), caret: start + token.length };
}

export function filenameProblem(filename) {
	const folders = filename.split(/[\\/]/).slice(0, -1);
	if (folders.some((f) => !sanitizedFolder(f) || /\{\w+\}/.test(f)) || /^[A-Za-z]:/.test(folders[0] ?? ""))
		return "The filename must stay inside the output folder: subfolders like Tina/Video, without a drive, a leading / or \\, an empty, . or .. folder, or a {token} in a folder.";
	const unknown = [...new Set([...filename.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((t) => !FILENAME_TOKENS.includes(t)))];
	if (unknown.length) return `Unknown token ${unknown.map((t) => `{${t}}`).join(", ")}: the run will refuse it.`;
	if (filename.split("{counter}").length > 2) return "{counter} may appear only once.";
	return null;
}

// `spec`: { key: { default, options?, min?, max? } } for every widget of DEFAULT_KEYS, from the node definition. -> the factory settings.
export function factorySettings(spec) {
	const settings = { output_mode: "standard" };
	for (const key of DEFAULT_KEYS) if (key !== "output_mode") settings[key] = spec[key].default;
	return settings;
}

// A new, valid copy of `raw` (a profile entry, a panel draft): each missing or invalid field takes its factory value.
export function normalizeSettings(raw, spec) {
	const factory = factorySettings(spec);
	const r = raw && typeof raw === "object" ? raw : {};
	const settings = {};
	for (const key of DEFAULT_KEYS) {
		const value = r[key];
		const valid =
			key === "output_mode"
				? OUTPUT_MODES.includes(value)
				: spec[key].options
					? spec[key].options.includes(value)
					: spec[key].min !== undefined
						? digitsProblem(value, spec[key]) === null
						: typeof value === typeof factory[key];
		settings[key] = valid ? value : factory[key];
	}
	return settings;
}

// Why a counter width cannot be used, or null: a whole number in the input's range (`range`: { min, max }).
export function digitsProblem(value, range) {
	return Number.isInteger(value) && value >= range.min && value <= range.max ? null : `Digits must be a whole number from ${range.min} to ${range.max}.`;
}

// Why `settings` cannot be saved, or null: a counter width out of range, an audio codec the chosen container does not take (with Audio On).
export function settingsError(settings, compatibility, digitsRange) {
	const digits = digitsProblem(settings.digits, digitsRange);
	if (digits) return digits;
	if (settings.audio_enabled && !audioCodecsFor(compatibility, settings.container).includes(settings.audio_codec)) {
		return `${settings.audio_codec} audio is not available in ${settings.container}. Choose another audio codec.`;
	}
	return null;
}

// The audio quality of the files a Save Video made before V2 (FFmpeg's default AAC bitrate, measured on those files).
export const LEGACY_AUDIO_QUALITY = "128 kbps";

// A workflow saved before V2: the input `filename_prefix` and five widget values [fps, filename_prefix, save_mode, trim_to_audio,
// audio_fade_ms]. Rewrites the saved node data (`info`, before configure) so that it loads as today and makes the SAME file it made then:
// filename_prefix becomes `prefix` (its link, if any, stays on it), filename is empty, MP4 / H.264 / AAC at the old bitrate, and Audio is
// On exactly when the audio input was connected (the old node muxed whatever was connected).
// A V2 workflow (save_mode 4th) has its values put in today's order (the frontends that restore widget values by position need it).
// Returns true when it migrated something.
export function migrateLegacyNode(info) {
	const migrated = migrateV2Order(info) || migratePreV2(info);
	const digits = migrateDigits(info);
	return migrateFilenameInput(info) || migrated || digits;
}

// The outputs of nodes/save_video.py, in order. Up to V174 they were Filename, Filename + Ext, video, audio, duration, fps, width, height,
// frame_count, video_frames, source_video (the last two added later, absent from older workflows). ComfyUI lays a saved node's outputs out
// from the definition but keeps each link's saved slot index -- a V174 link would read another output, of another type. A node saved in
// another order is put in this one by name (`info.outputs`, before configure); returns [[link id, its new slot]] for the graph's links,
// [] when nothing moves.
export const OUTPUT_ORDER = Object.freeze(["video", "audio", "video_frames", "filename", "filename_ext", "duration", "fps", "width", "height", "frame_count", "source_video"]);
const OUTPUT_TYPES = Object.freeze(["VIDEO", "AUDIO", "IMAGE", "STRING", "STRING", "FLOAT", "FLOAT", "INT", "INT", "INT", "VIDEO"]);
const RENAMED_OUTPUTS = Object.freeze({ Filename: "filename", "Filename + Ext": "filename_ext" });
export function migrateOutputOrder(info) {
	const saved = Array.isArray(info?.outputs) ? info.outputs : null;
	if (!saved) return [];
	const nameOf = (o) => RENAMED_OUTPUTS[o?.name] ?? o?.name;
	if (saved.length === OUTPUT_ORDER.length && saved.every((o, k) => nameOf(o) === OUTPUT_ORDER[k] && o.name === OUTPUT_ORDER[k])) return [];
	const byName = new Map(saved.map((o) => [nameOf(o), o]));
	const moves = [];
	info.outputs = OUTPUT_ORDER.map((name, k) => {
		const old = byName.get(name);
		for (const id of old?.links ?? []) moves.push([id, k]);
		const out = { ...(old ?? {}), name, localized_name: name, type: OUTPUT_TYPES[k], links: old?.links ?? null };
		if (old?.label in RENAMED_OUTPUTS) delete out.label;
		return out;
	});
	return moves;
}

// The VIDEO source input of nodes/save_video.py. A workflow saved before it needs no migration: ComfyUI matches a saved node's inputs to
// the node definition by name, so `video` simply appears and the saved links stay on their inputs.
export const VIDEO_INPUT = "video";

// A workflow saved before `digits`: eleven values (and perhaps the player row's own "" after them, which is no longer saved). Its counter
// keeps the width it always had, LEGACY_DIGITS -- never the defaults a new node takes. The twelve values are kept, and the regions and
// Embed Workflow only as a workflow saved with them has them (sixteen values; seventeen, WIDGET_ORDER): one value more than the widgets
// would match ComfyUI's legacy migrateWidgetsValues count (the inputs, force_input included), which then drops the value at
// filename_input's place. Without saved regions the node keeps its own: none (the video saved whole); without Embed Workflow, its default.
function migrateDigits(info) {
	const values = info?.widgets_values;
	const n = PRE_DIGITS_ORDER.length;
	if (!Array.isArray(values) || values.length < n) return false;
	const digits = typeof values[n] === "number" ? values[n] : LEGACY_DIGITS;
	if ([n + 1, n + 1 + REGION_WIDGETS.length, WIDGET_ORDER.length].includes(values.length) && values[n] === digits) return false;
	info.widgets_values = [...values.slice(0, n), digits];
	return true;
}

// The filename socket: `filename` is typed in the node only (socketless), and the input `filename_input` (shown as "filename") overrides it
// when connected. A workflow saved before has the socket of the filename widget instead: it becomes that input IN PLACE, with its link if
// any (no other slot moves); one without it gets the input added at the end. The typed value (widgets_values) is not touched.
export const FILENAME_INPUT = "filename_input";
export function migrateFilenameInput(info) {
	if (!Array.isArray(info?.inputs) || info.inputs.some((i) => i.name === FILENAME_INPUT)) return false;
	const old = info.inputs.find((i) => i.name === "filename");
	if (old) {
		old.name = FILENAME_INPUT;
		old.localized_name = "filename";
		old.type = "STRING";
		delete old.widget;
	} else {
		info.inputs.push({ name: FILENAME_INPUT, localized_name: "filename", type: "STRING", link: null });
	}
	return true;
}

function migratePreV2(info) {
	const inputs = Array.isArray(info?.inputs) ? info.inputs : [];
	const legacyInput = inputs.find((i) => i.name === "filename_prefix");
	const values = info?.widgets_values;
	const legacyValues = Array.isArray(values) && values.length === 5;
	if (!legacyInput && !legacyValues) return false;
	if (legacyInput) {
		legacyInput.name = "prefix";
		if (legacyInput.widget) legacyInput.widget.name = "prefix";
		if (legacyInput.label === "filename_prefix") delete legacyInput.label;
	}
	if (legacyValues) {
		const [fps, prefix, saveMode, trim, fade] = values;
		const audioLinked = inputs.find((i) => i.name === "audio")?.link != null;
		info.widgets_values = [fps, prefix, "", "MP4", "H.264", saveMode, audioLinked, "AAC", LEGACY_AUDIO_QUALITY, trim, fade];
	}
	return true;
}

function migrateV2Order(info) {
	const values = info?.widgets_values;
	if (!Array.isArray(values) || values.length < V2_WIDGET_ORDER.length || !(values[3] in GATE_OF_SAVE_MODE)) return false;
	const byName = Object.fromEntries(V2_WIDGET_ORDER.map((name, i) => [name, values[i]]));
	// what follows the eleven values (the player row's own "", as the frontend saves it) stays where it is
	info.widgets_values = [...PRE_DIGITS_ORDER.map((name) => byName[name]), ...values.slice(V2_WIDGET_ORDER.length)];
	return true;
}

// Seconds as the player shows them (shared: nexustools_ui_utils.js).
export { formatTime } from "./nexustools_ui_utils.js";
