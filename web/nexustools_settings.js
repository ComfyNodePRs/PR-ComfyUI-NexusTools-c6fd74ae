// NexusTools global settings (Phase 6B): the ONE place that knows the setting ids, their defaults and
// their validation.
//
// These are ComfyUI user-profile settings (Settings > NexusTools): stored in the user's settings file,
// never in a workflow, a prompt, a node property or a cache key, so changing one can never mark a
// workflow modified. Registration uses ComfyUI's public extension `settings` property; values are read
// through app.extensionManager.setting.
//
// Consumers never touch a literal id or a raw value:
//     import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
//     const language = getNexusToolsSetting(SETTING_IDS.helpLanguage);          // always valid
// getNexusToolsSetting() always gives a VALIDATED value: a language from the known list, a strict boolean or a
// "#RRGGBB" color; anything invalid falls back to the default.
//
// The Help language drives nexustools_help.js. The NexusTools Default Color (NexusTools > Appearance; its id still says
// AccentColor, so a saved color is kept) colors the generic NexusTools UI (panel Save buttons and sliders, the toolbox ⚙ ?...): it is kept in the
// page's --nexustools-accent CSS variable, set
// here at startup and at every change, so what uses it follows at once without a reload and without touching a node or a
// workflow. The NexusTools Node Header Color and Node Body Color are the title-bar and body colors of the NexusTools nodes
// (nexustools_node_header.js). The
// Notifications settings (all OFF by default) choose how a node waiting for the user says so (nexustools_notifications.js). They are kept
// here as values without a row of their own: the dialog shows them as ONE block (nexustools_node_header.js), the same controls a node panel
// uses, so the rows that depend on Beep and Beep Visual show and hide inside it. The Pause and Pass colors (NexusTools > Appearance) are the
// colors of EVERY NexusTools Pause | Pass control (nexustools_gate_control.js reads them): a change repaints every node shown. The Speaker's
// Regenerate / Continue colors are NOT global: they are that node's own settings. The Speaker Diarization settings are no longer global: each Speaker owns them
// (nexustools_speaker_settings.js) and a new one copies them from the node defaults profile (nexustools_node_defaults.js).
// That profile has three ACTIONS here (NexusTools > Node Defaults): Export, Import and Reset node defaults. They are
// custom rows, not values: nothing is stored in the settings file, and none touches a workflow or an existing node.
// The last row, Reset ALL NexusTools Settings, puts every value above AND the profile's node_defaults back to factory.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { COLOR_PRESETS_SETTING, colorSwatch } from "./nexustools_color_picker.js";
import { DEFAULT_LOCALE, LOCALE_NAMES, SUPPORTED_LOCALES } from "./nexustools_help_registry.js";
import { comfyNodeDefaultsIO, exportNodeDefaultsProfile, importNodeDefaultsProfile, initNodeDefaultsProfile, resetNodeDefaultsProfile } from "./nexustools_node_defaults.js";
import { DEFAULT_ALERT_MESSAGE, DEFAULT_EFFECT, NOTIFICATION_COLORS, NOTIFICATION_SOUND_IDS, normalizeEffect } from "./nexustools_notifications.js";
import { RESET_CLASS } from "./nexustools_settings_panel.js";
import { validateColor } from "./nexustools_speaker_settings.js";

export const SETTING_IDS = Object.freeze({
	helpLanguage: "NexusTools.Help.Language",
	accentColor: "NexusTools.Appearance.AccentColor",
	nodeHeaderColor: "NexusTools.Appearance.NodeHeaderColor",
	nodeBodyColor: "NexusTools.Appearance.NodeBodyColor",
	pauseColor: "NexusTools.Appearance.PauseColor",
	passColor: "NexusTools.Appearance.PassColor",
	loadAudioWaveformColor: "NexusTools.LoadAudio.WaveformColor",
	loadAudioOutputMode: "NexusTools.LoadAudio.DefaultOutputMode",
	notifyBeep: "NexusTools.Notifications.Beep",
	notifySound: "NexusTools.Notifications.Sound",
	notifyCustomSound: "NexusTools.Notifications.CustomSound",
	notifyVisual: "NexusTools.Notifications.Visual",
	notifyVisualEffect: "NexusTools.Notifications.VisualEffect",
	notifyVisualColor: "NexusTools.Notifications.VisualColor",
	notifyAlertMessage: "NexusTools.Notifications.AlertMessage",
	mixerSampleRate: "NexusTools.Audio.MixerSampleRate",
	imageDrop: "NexusTools.DragDrop.Image",
	videoDrop: "NexusTools.DragDrop.Video",
	audioDrop: "NexusTools.DragDrop.Audio",
	selectionPin: "NexusTools.Canvas.SelectionPin",
	frameExtractorDirectory: "NexusTools.VideoFrameExtractor.DefaultOutputDirectory",
	regionsCacheRetention: "NexusTools.RegionsAssembler.CacheRetention",
	regionsCacheCustomHours: "NexusTools.RegionsAssembler.CacheCustomHours",
});
// Regions Assembler's Keep Cache (nodes/regions_assembler.py CACHE_HOURS): how long a kept H3 clip stays after its last use. [hours, label];
// 0 = Custom, its hours from REGIONS_CACHE_HOURS_RANGE. What a new Regions Assembler starts with: regionsCacheHours().
export const REGIONS_CACHE_CHOICES = Object.freeze([[24, "24 hours"], [48, "48 hours"], [168, "1 week"], [720, "1 month"], [0, "Custom…"]]);
export const REGIONS_CACHE_HOURS_RANGE = Object.freeze([1, 8760]);
export const validCacheHours = (v) => Number.isInteger(v) && v >= REGIONS_CACHE_HOURS_RANGE[0] && v <= REGIONS_CACHE_HOURS_RANGE[1];
// A change of the Video Frame Extractor's Default Output Directory: the nodes show it at once. (Its preview colors are each node's own, in
// its ⚙ panel: nexustools_node_defaults.js FRAME_FACTORY_COLORS.)
export const FRAME_EXTRACTOR_DIRECTORY_EVENT = "nexustools:frame-extractor-directory";

// The Mixer Sample Rate: the one rate every Mixer runs at (nodes/mixer.py MIXER_SAMPLE_RATES), live and in its runs. Fired on window when it
// changes: the Mixer restarts its live audio at the new rate (web/nexustools_mixer.js).
export const MIXER_SAMPLE_RATES = Object.freeze([44100, 48000, 96000]);
export const MIXER_SAMPLE_RATE_EVENT = "nexustools:mixer-sample-rate";

// Load Audio output modes (web/nexustools_load_audio.js): Standard shows audio + filename, Advanced every output.
export const LOAD_AUDIO_OUTPUT_MODES = Object.freeze(["standard", "advanced"]);
// Fired on window when the global Load Audio waveform color changes: the nodes that inherit it repaint.
export const LOAD_AUDIO_WAVEFORM_COLOR_EVENT = "nexustools:load-audio-waveform-color";

// Drag & Drop > Image / Video / Audio (web/nexustools_image_drop.js): "original" leaves a drop of that media to ComfyUI, any other value is the node
// type it creates.
export const IMAGE_DROP_CHOICES = Object.freeze([
	{ text: "Original behavior", value: "original" },
	{ text: "ComfyUI — Load Image", value: "LoadImage" },
	{ text: "Pixaroma — Load Image", value: "PixaromaLoadImage" },
	{ text: "Pixaroma — Load Image Mini", value: "PixaromaLoadImageMini" },
	{ text: "Mpi — Load Image", value: "MpiLoadImage" },
	{ text: "iTools — Load Image", value: "iToolsLoadImagePlus" },
	{ text: "KJNodes — Load & Resize Image", value: "LoadAndResizeImage" },
	{ text: "RMBG — Load Image", value: "AILab_LoadImage" },
	{ text: "RMBG — Load Image Basic", value: "AILab_LoadImageSimple" },
	{ text: "RMBG — Load Image Advanced", value: "AILab_LoadImageAdvanced" },
]);
export const VIDEO_DROP_CHOICES = Object.freeze([
	{ text: "Original behavior", value: "original" },
	{ text: "ComfyUI — Load Video", value: "LoadVideo" },
	{ text: "NexusTools — Load Video", value: "NexusTools_LoadVideo" },
	{ text: "VHS — Load Video", value: "VHS_LoadVideo" },
	{ text: "VHS — Load Video FFmpeg", value: "VHS_LoadVideoFFmpeg" },
	{ text: "Mpi — Load Video Upload", value: "MpiLoadVideoUpload" },
	{ text: "Pixaroma — Load Video", value: "PixaromaLoadVideo" },
	{ text: "Pixaroma — Load Video Frame", value: "PixaromaLoadVideoFrame" },
]);
// Canvas > Pin / Unpin (web/nexustools_selection_pin.js): "disabled" takes the NexusTools Pin / Unpin buttons out of the selection toolbox.
export const SELECTION_PIN_MODES = Object.freeze(["enabled", "disabled"]);

export const AUDIO_DROP_CHOICES = Object.freeze([
	{ text: "Original behavior", value: "original" },
	{ text: "ComfyUI — Load Audio", value: "LoadAudio" },
	{ text: "NexusTools — Load Audio", value: "NexusTools_LoadAudio" },
	{ text: "VHS — Load Audio Upload", value: "VHS_LoadAudioUpload" },
	{ text: "Mpi — Load Audio Upload", value: "MpiLoadAudioUpload" },
	{ text: "Pixaroma — Load Audio", value: "PixaromaLoadAudio" },
]);

// The Drag & Drop loader menus (PrimeVue Selects, their list appended to <body>) keep a visible scrollbar: Chrome's overlay scrollbars
// hide it until hovered, and a ::-webkit-scrollbar style makes Chrome draw a classic one. Firefox ignores these rules and keeps its own.
const DROP_MENU_CLASS = "nexustools-drop-menu";
const dropMenuStyle = document.createElement("style");
dropMenuStyle.textContent =
	`.${DROP_MENU_CLASS} .p-select-list-container::-webkit-scrollbar{width:8px}` +
	`.${DROP_MENU_CLASS} .p-select-list-container::-webkit-scrollbar-track{background:transparent}` +
	`.${DROP_MENU_CLASS} .p-select-list-container::-webkit-scrollbar-thumb{background:var(--interface-menu-stroke);border-radius:4px}` +
	`.${DROP_MENU_CLASS} .p-select-list-container::-webkit-scrollbar-thumb:hover{background:var(--text-secondary)}`;
document.head.appendChild(dropMenuStyle);

// the reset-action buttons (nexustools_settings_panel.js RESET_CSS): brighter on hover, a white focus ring, dimmed when disabled
const resetStyle = document.createElement("style");
resetStyle.textContent =
	`.${RESET_CLASS}:not(:disabled):hover{filter:brightness(1.15)}` +
	`.${RESET_CLASS}:focus-visible{outline:2px solid #ffffff;outline-offset:1px}` +
	`.${RESET_CLASS}:disabled{opacity:0.45;cursor:default !important}`; // over the button's own inline cursor
document.head.appendChild(resetStyle);

const DEFAULTS = Object.freeze({
	[SETTING_IDS.helpLanguage]: DEFAULT_LOCALE,
	[SETTING_IDS.accentColor]: "#0098FD", // the NexusTools blue (before V179 #008080: a value stored by an earlier Reset stays until changed)
	[SETTING_IDS.nodeHeaderColor]: "#0098FD",
	[SETTING_IDS.nodeBodyColor]: "#1C324D",
	[SETTING_IDS.pauseColor]: "#E56C7B",
	[SETTING_IDS.passColor]: "#6A8A00",
	[SETTING_IDS.loadAudioWaveformColor]: "#6FB3FF",
	[SETTING_IDS.loadAudioOutputMode]: "standard",
	[SETTING_IDS.notifyBeep]: false,
	[SETTING_IDS.notifySound]: "soft",
	[SETTING_IDS.notifyCustomSound]: "", // the chosen file's name, shown in the dialog; "" = none
	[SETTING_IDS.notifyVisual]: false,
	[SETTING_IDS.notifyVisualEffect]: DEFAULT_EFFECT,
	[SETTING_IDS.notifyVisualColor]: "teal",
	[SETTING_IDS.notifyAlertMessage]: DEFAULT_ALERT_MESSAGE,
	[SETTING_IDS.mixerSampleRate]: 48000,
	[SETTING_IDS.imageDrop]: "original",
	[SETTING_IDS.videoDrop]: "original",
	[SETTING_IDS.audioDrop]: "original",
	[SETTING_IDS.selectionPin]: "enabled",
	[SETTING_IDS.frameExtractorDirectory]: "Output", // ComfyUI's output folder itself; the server checks it at each export
	[SETTING_IDS.regionsCacheRetention]: 48,
	[SETTING_IDS.regionsCacheCustomHours]: 48,
});

// The validated form of any raw value for a setting id (pure; exported for tests and for consumers that
// hold a raw value).
export function validateNexusToolsSetting(id, value) {
	if (!(id in DEFAULTS)) throw new Error(`Unknown NexusTools setting: ${id}`);
	const fallback = DEFAULTS[id];
	if (id === SETTING_IDS.helpLanguage) return SUPPORTED_LOCALES.includes(value) ? value : fallback;
	if ([SETTING_IDS.accentColor, SETTING_IDS.nodeHeaderColor, SETTING_IDS.nodeBodyColor, SETTING_IDS.pauseColor, SETTING_IDS.passColor, SETTING_IDS.loadAudioWaveformColor].includes(id)) return validateColor(value, fallback); // ComfyUI's color control stores "rrggbb" (or "rrggbbaa")
	if (id === SETTING_IDS.loadAudioOutputMode) return LOAD_AUDIO_OUTPUT_MODES.includes(value) ? value : fallback;
	if (id === SETTING_IDS.notifySound) return NOTIFICATION_SOUND_IDS.includes(value) ? value : fallback;
	if (id === SETTING_IDS.notifyCustomSound) return typeof value === "string" ? value : fallback;
	if (id === SETTING_IDS.notifyVisualEffect) return normalizeEffect(value); // an effect of an earlier version reads as its new one
	if (id === SETTING_IDS.notifyVisualColor) return Object.hasOwn(NOTIFICATION_COLORS, value) ? value : fallback;
	if (id === SETTING_IDS.notifyAlertMessage) return typeof value === "string" && value.trim() ? value : fallback;
	if (id === SETTING_IDS.mixerSampleRate) return MIXER_SAMPLE_RATES.includes(Number(value)) ? Number(value) : fallback;
	if (id === SETTING_IDS.imageDrop) return IMAGE_DROP_CHOICES.some((choice) => choice.value === value) ? value : fallback;
	if (id === SETTING_IDS.videoDrop) return VIDEO_DROP_CHOICES.some((choice) => choice.value === value) ? value : fallback;
	if (id === SETTING_IDS.audioDrop) return AUDIO_DROP_CHOICES.some((choice) => choice.value === value) ? value : fallback;
	if (id === SETTING_IDS.selectionPin) return SELECTION_PIN_MODES.includes(value) ? value : fallback;
	if (id === SETTING_IDS.frameExtractorDirectory) return typeof value === "string" ? value.trim() : fallback;
	if (id === SETTING_IDS.regionsCacheRetention) return REGIONS_CACHE_CHOICES.some(([hours]) => hours === Number(value)) ? Number(value) : fallback;
	if (id === SETTING_IDS.regionsCacheCustomHours) return validCacheHours(Number(value)) ? Number(value) : fallback;
	return value === true || value === false ? value : fallback;
}

// The accent as the page's --nexustools-accent (what the generic NexusTools UI is drawn with): the factory color from the moment this file
// loads, so no node drawn before setup lacks it; setup and every change put the user's color in.
function applyAccentColor(value) {
	document.documentElement.style.setProperty("--nexustools-accent", validateNexusToolsSetting(SETTING_IDS.accentColor, value));
}
applyAccentColor(DEFAULTS[SETTING_IDS.accentColor]);

// A setting's factory value, for a panel's Factory reset.
export const nexusToolsSettingFactory = (id) => DEFAULTS[id];

// The global Keep Cache in hours: the choice, or its custom hours.
export function regionsCacheHours() {
	const choice = getNexusToolsSetting(SETTING_IDS.regionsCacheRetention);
	return choice || getNexusToolsSetting(SETTING_IDS.regionsCacheCustomHours);
}

// The current, validated value. Safe to call before ComfyUI's setting service is up (gives the default).
export function getNexusToolsSetting(id) {
	if (!(id in DEFAULTS)) throw new Error(`Unknown NexusTools setting: ${id}`);
	let raw;
	try {
		raw = app.extensionManager.setting.get(id);
	} catch (e) {
		raw = undefined;
	}
	return validateNexusToolsSetting(id, raw);
}

// --- the definitions (ComfyUI settings dialog: NexusTools > General > <name>) --------------------------------
function definition(id, name, type, extra) {
	return {
		id,
		name,
		type,
		category: ["🛠️ NexusTools", "General", name],
		defaultValue: DEFAULTS[id],
		...extra,
	};
}

// A NexusTools color in the dialog: the NexusTools picker's swatch (a custom row), stored as ComfyUI's color control stored it ("rrggbb").
// ComfyUI renders the row again after every change, with the new value: the same swatch comes back each time, so its open picker stays open.
const colorRows = new Map(); // id -> { swatch, setter }
function colorRow(id) {
	return (name, setter, value) => {
		let row = colorRows.get(id);
		if (!row) {
			const swatch = colorSwatch({ title: name, defaultColor: DEFAULTS[id] });
			row = { swatch, setter };
			swatch.addEventListener("change", () => row.setter(swatch.value.slice(1)));
			colorRows.set(id, row);
		}
		row.setter = setter;
		row.swatch.value = validateNexusToolsSetting(id, value);
		return row.swatch;
	};
}

// The settings dialog of ComfyUI 1.52.7 has no per-setting reset: this one button sets every NexusTools > Appearance color back to its
// factory value, stored as the color control stores it ("rrggbb").
const APPEARANCE_COLOR_IDS = [SETTING_IDS.accentColor, SETTING_IDS.nodeHeaderColor, SETTING_IDS.nodeBodyColor, SETTING_IDS.pauseColor, SETTING_IDS.passColor];

function resetColorsRow() {
	return actionButton("Reset…", async () => {
		if (!(await confirmReset("Reset NexusTools colors", "Set the NexusTools Default, Node Header, Node Body, Pause and Pass colors back to their factory values?"))) return;
		await Promise.all(APPEARANCE_COLOR_IDS.map((id) => app.extensionManager.setting.set(id, DEFAULTS[id].slice(1).toLowerCase())));
		app.extensionManager.toast.add({ severity: "success", summary: "NexusTools colors", detail: "Factory colors restored.", life: 4000 });
	});
}

// The same for the Load Audio > Waveform Color (shared by Load Audio, Preview Audio and Save Audio): its own row, under it.
// Also, without asking, a Load Audio or Save Audio ⚙ panel's Factory reset (nexustools_audio_timeline.js factoryResetSharedColor).
export async function restoreFactoryWaveformColor() {
	await app.extensionManager.setting.set(SETTING_IDS.loadAudioWaveformColor, DEFAULTS[SETTING_IDS.loadAudioWaveformColor].slice(1).toLowerCase());
	app.extensionManager.toast.add({ severity: "success", summary: "NexusTools Waveform Color", detail: "Factory color restored and saved (#6FB3FF).", life: 4000 });
}

function resetWaveformColorRow() {
	return actionButton("Reset…", async () => {
		if (await confirmReset("Reset Waveform Color", "Set the Waveform Color back to its factory value? A node given its own color keeps it.")) await restoreFactoryWaveformColor();
	});
}

const confirmReset = (title, message) => app.extensionManager.dialog.confirm({ title, message, type: "default" });

// Every NexusTools setting back to its factory value (a color as its control stores it), then the node defaults profile's node_defaults.
// Written, never removed: ComfyUI has no removal (set(id, undefined) is a server error). Kept: the profile's legacy_migration_defaults
// (how old workflows' Speakers are read -- removing it would change existing nodes), sound and FX preset files, workflows and nodes.
function resetAllRow() {
	return actionButton("Factory Reset", async () => {
		if (!(await confirmReset("Reset ALL NexusTools settings", "Set EVERY NexusTools setting back to its factory value -- colors, notifications, Help language, Drag & Drop, Load Audio, Mixer sample rate, Pin / Unpin, Video Frame Extractor, Regions Assembler -- and forget every saved node default (Save as default, Import)? Workflows, existing nodes, sounds and FX presets are not changed."))) return;
		const factory = (id) => (typeof DEFAULTS[id] === "string" && DEFAULTS[id].startsWith("#") ? DEFAULTS[id].slice(1).toLowerCase() : DEFAULTS[id]);
		await Promise.all(Object.keys(DEFAULTS).map((id) => app.extensionManager.setting.set(id, factory(id))));
		const result = await resetNodeDefaultsProfile(nodeDefaultsIO).catch((e) => ({ ok: false, error: e.message || e }));
		if (result.ok) app.extensionManager.toast.add({ severity: "success", summary: "NexusTools", detail: "Every NexusTools setting is back to factory. Existing nodes keep their own settings.", life: 5000 });
		else app.extensionManager.toast.add({ severity: "error", summary: "NexusTools", detail: `The settings were reset, but not the node defaults: ${result.error}.`, life: 8000 });
	});
}

// Every Pause | Pass on screen takes the new color now: the classic canvas on its next frame, a Vue Nodes canvas widget when asked to redraw.
function repaintGates() {
	for (const node of app.graph?._nodes ?? []) for (const widget of node.widgets ?? []) widget.triggerDraw?.();
	app.canvas?.setDirty(true, true);
}

// --- Node Defaults: Export / Import of the node defaults profile ------------------------------------------------------------
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
const EXPORT_FILENAME = "nexustools_node_defaults.json";

function toast(severity, detail) {
	app.extensionManager.toast.add({ severity, summary: "NexusTools node defaults", detail, life: severity === "error" ? 8000 : 4000 });
}

// The global settings that are node defaults too -- what Load Audio's, Video Frame Extractor's and Regions Assembler's Save as default write --
// go in the exported file beside node_defaults, as { id: value }, and stay global settings: an Import sets those the file holds, and nothing
// else. A file without them (an older export) imports as before; an older NexusTools reads node_defaults only.
// Each one's value as the file holds it -> as the setting stores it, or null when it is not valid.
const IMPORTED_SETTING = {
	[SETTING_IDS.loadAudioWaveformColor]: (v) => validateColor(v, null)?.slice(1).toLowerCase() ?? null, // as ComfyUI's color control stores it
	[SETTING_IDS.loadAudioOutputMode]: (v) => (LOAD_AUDIO_OUTPUT_MODES.includes(v) ? v : null),
	[SETTING_IDS.frameExtractorDirectory]: (v) => (typeof v === "string" ? v.trim() : null),
	[SETTING_IDS.regionsCacheRetention]: (v) => (REGIONS_CACHE_CHOICES.some(([hours]) => hours === v) ? v : null),
	[SETTING_IDS.regionsCacheCustomHours]: (v) => (validCacheHours(v) ? v : null),
};
export const EXPORTED_SETTING_IDS = Object.freeze(Object.keys(IMPORTED_SETTING));

export const exportedGlobalSettings = () => Object.fromEntries(EXPORTED_SETTING_IDS.map((id) => [id, getNexusToolsSetting(id)]));

// The global_settings of an exported file's text, checked as a whole: { settings: { id: value as the setting stores it } } (none: {}), or
// { error } when one of them is not valid. An id this NexusTools does not export is left out.
export function importedGlobalSettings(text) {
	let file;
	try {
		file = JSON.parse(text);
	} catch (e) {
		return { error: "the file is not valid JSON" };
	}
	const raw = file?.global_settings;
	if (raw === undefined) return { settings: {} };
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { error: "global_settings is not an object" };
	const settings = {};
	for (const id of EXPORTED_SETTING_IDS) {
		if (!(id in raw)) continue;
		const value = IMPORTED_SETTING[id](raw[id]);
		if (value === null) return { error: `global_settings.${id} is not valid` };
		settings[id] = value;
	}
	return { settings };
}

async function exportNodeDefaults() {
	const result = await exportNodeDefaultsProfile(nodeDefaultsIO);
	if (!result.ok) return toast("error", `Export failed: ${result.error}.`);
	const text = `${JSON.stringify({ ...JSON.parse(result.text), global_settings: exportedGlobalSettings() }, null, 2)}\n`;
	const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = EXPORT_FILENAME;
	link.click();
	URL.revokeObjectURL(url);
}

// Only the file's node_defaults are imported, and only when the whole file is valid; this installation's legacy migration defaults are kept.
async function importNodeDefaults(file) {
	const text = await file.text();
	const globals = importedGlobalSettings(text);
	if (!globals.settings) return toast("error", `Import failed, nothing was changed: ${globals.error}.`);
	const result = await importNodeDefaultsProfile(nodeDefaultsIO, text);
	if (!result.ok) return toast("error", `Import failed, nothing was changed: ${result.error}.`);
	await Promise.all(Object.entries(globals.settings).map(([id, value]) => app.extensionManager.setting.set(id, value)));
	toast("success", "Imported. New nodes start from these defaults; existing nodes keep their own settings.");
}

// A custom settings row (ComfyUI renders a setting whose `type` is a function with the element it returns). Its setter is never called.
function actionRow(id, name, tooltip, render, group = "Node Defaults") {
	return { id, name, type: render, category: ["🛠️ NexusTools", group, name], defaultValue: "", tooltip };
}

function actionButton(label, onClick) {
	const button = document.createElement("button");
	button.type = "button";
	button.className = "p-button p-component p-button-outlined p-button-sm";
	button.textContent = label;
	button.addEventListener("click", onClick);
	return button;
}

function exportRow() {
	return actionButton("Export…", () => exportNodeDefaults().catch((e) => toast("error", `Export failed: ${e.message || e}.`)));
}

// Only node_defaults are emptied: this installation's legacy migration defaults and every global setting are kept.
function resetNodeDefaultsRow() {
	return actionButton("Reset…", async () => {
		if (!(await confirmReset("Reset node defaults", "Reset all NexusTools nodes to factory settings? New nodes will start from the built-in defaults. Existing nodes, workflows and the other NexusTools settings are not changed."))) return;
		const result = await resetNodeDefaultsProfile(nodeDefaultsIO).catch((e) => ({ ok: false, error: e.message || e }));
		if (result.ok) toast("success", "Node defaults reset. New nodes start from the factory settings; existing nodes keep their own settings.");
		else toast("error", `Reset failed, nothing was changed: ${result.error}.`);
	});
}

function importRow() {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".json,application/json";
	input.style.display = "none";
	input.addEventListener("change", () => {
		const file = input.files && input.files[0];
		input.value = ""; // the same file can be chosen again
		if (file) importNodeDefaults(file).catch((e) => toast("error", `Import failed, nothing was changed: ${e.message || e}.`));
	});
	const row = document.createElement("span");
	row.appendChild(input);
	row.appendChild(actionButton("Import…", () => input.click()));
	return row;
}

// ComfyUI lists the settings of a group by DESCENDING sortOrder (equal orders come out in an arbitrary, in
// practice reversed, order), so the list below is numbered from the top: it is the order the dialog shows.
const inDisplayOrder = (settings) => settings.map((setting, index) => ({ ...setting, sortOrder: 100 - index }));

app.registerExtension({
	name: "NexusTools.Settings",
	// The NexusTools node defaults profile, read once for every node class: ComfyUI awaits every extension's init before it registers the
	// nodes and restores a workflow, so it is active before the first node is created.
	async init() {
		await initNodeDefaultsProfile(nodeDefaultsIO);
	},
	setup() {
		applyAccentColor(app.extensionManager.setting.get(SETTING_IDS.accentColor));
		// a color stored as EXACTLY one of its earlier factory values (by Restore / Reset) was never chosen: it moves to today's
		const previousFactory = [[SETTING_IDS.nodeHeaderColor, ["#353535"]], [SETTING_IDS.pauseColor, ["#E35D6A"]], [SETTING_IDS.passColor, ["#E5A93D", "#D7F21F", "#628000"]]];
		for (const [id, previous] of previousFactory) {
			if (previous.includes(validateNexusToolsSetting(id, app.extensionManager.setting.get(id)))) app.extensionManager.setting.set(id, DEFAULTS[id].slice(1).toLowerCase());
		}
	},
	settings: inDisplayOrder([
		definition(SETTING_IDS.helpLanguage, "Default Help Language", "combo", {
			options: SUPPORTED_LOCALES.map((locale) => ({ text: `${LOCALE_NAMES[locale]} (${locale})`, value: locale })),
			tooltip: "Language the NexusTools Help opens in. A page that is not translated into it yet is shown in English.",
		}),
		definition(SETTING_IDS.accentColor, "NexusTools Default Color", colorRow(SETTING_IDS.accentColor), {
			category: ["🛠️ NexusTools", "Appearance", "NexusTools Default Color"],
			tooltip: "Accent color of the common NexusTools UI: the Save buttons and sliders of the node settings panels, the ⚙ ? of the selection toolbox, the selected options of some nodes. A node's own colors and its action buttons keep theirs.",
			onChange: applyAccentColor,
		}),
		definition(SETTING_IDS.nodeHeaderColor, "NexusTools Node Header Color", colorRow(SETTING_IDS.nodeHeaderColor), {
			category: ["🛠️ NexusTools", "Appearance", "NexusTools Node Header Color"],
			tooltip: "Title bar color of the NexusTools nodes. A color given to a node itself is kept.",
			onChange: () => app.canvas?.setDirty(true, true), // the next canvas frame applies it (nexustools_node_header.js)
		}),
		definition(SETTING_IDS.nodeBodyColor, "NexusTools Node Body Color", colorRow(SETTING_IDS.nodeBodyColor), {
			category: ["🛠️ NexusTools", "Appearance", "NexusTools Node Body Color"],
			tooltip: "Body color of the NexusTools nodes. A color given to a node itself is kept.",
			onChange: () => app.canvas?.setDirty(true, true),
		}),
		definition(SETTING_IDS.pauseColor, "Pause Color", colorRow(SETTING_IDS.pauseColor), {
			category: ["🛠️ NexusTools", "Appearance", "Pause Color"],
			tooltip: "Color of Pause in every NexusTools Pause | Pass control.",
			onChange: repaintGates,
		}),
		definition(SETTING_IDS.passColor, "Pass Color", colorRow(SETTING_IDS.passColor), {
			category: ["🛠️ NexusTools", "Appearance", "Pass Color"],
			tooltip: "Color of Pass in every NexusTools Pause | Pass control.",
			onChange: repaintGates,
		}),
		actionRow("NexusTools.Appearance.ResetColors", "Reset Colors to Factory Defaults…", "Set the NexusTools colors above (Default, Node Header, Node Body, Pause, Pass) back to their factory values -- and nothing else. A color given to a node itself is kept.", resetColorsRow, "Appearance"),
		definition(SETTING_IDS.loadAudioWaveformColor, "Waveform Color", colorRow(SETTING_IDS.loadAudioWaveformColor), {
			category: ["🛠️ NexusTools", "Load Audio", "Waveform Color"],
			tooltip: "Waveform color of every Load Audio, Preview Audio and Save Audio node that has no color of its own (a Load Audio or Save Audio ⚙ panel can give it one).",
			onChange: () => window.dispatchEvent(new CustomEvent(LOAD_AUDIO_WAVEFORM_COLOR_EVENT)),
		}),
		actionRow("NexusTools.LoadAudio.ResetWaveformColor", "Reset Waveform Color to Factory Default…", "Set the Waveform Color above back to its factory value -- and nothing else. A node given its own color keeps it.", resetWaveformColorRow, "Load Audio"),
		definition(SETTING_IDS.loadAudioOutputMode, "Default Output Mode", "combo", {
			category: ["🛠️ NexusTools", "Load Audio", "Default Output Mode"],
			options: [{ text: "Standard", value: "standard" }, { text: "Advanced", value: "advanced" }],
			tooltip: "Outputs a NEW Load Audio node shows. Standard: audio and filename. Advanced: every output. Existing nodes keep their own mode.",
		}),
		definition(SETTING_IDS.mixerSampleRate, "Mixer Sample Rate", "combo", {
			category: ["🛠️ NexusTools", "Audio", "Mixer Sample Rate"],
			options: MIXER_SAMPLE_RATES.map((rate) => ({ text: `${rate / 1000} kHz`, value: rate })),
			tooltip: "The sample rate every Mixer works at, when it plays and when it runs: audio at another rate is converted automatically as it enters the Mixer, and the Mixer's outputs are at this rate. 96 kHz uses more CPU and memory. Changing it restarts the Mixer's live playback.",
			onChange: (value) => window.dispatchEvent(new CustomEvent(MIXER_SAMPLE_RATE_EVENT, { detail: validateNexusToolsSetting(SETTING_IDS.mixerSampleRate, value) })),
		}),
		definition(SETTING_IDS.imageDrop, "Image", "combo", {
			category: ["🛠️ NexusTools", "Drag & Drop", "Image"],
			options: IMAGE_DROP_CHOICES,
			attrs: { overlayClass: DROP_MENU_CLASS },
			tooltip: "Node created for each image file dropped on an empty spot of the canvas (several images: one node each, no Batch Images). Original behavior: ComfyUI's own drop (an image with a workflow opens it). A loader: that node, even if the image holds a workflow; hold Ctrl while dropping ONE image to open its workflow instead. A loader that is not installed is replaced by ComfyUI's Load Image.",
		}),
		definition(SETTING_IDS.videoDrop, "Video", "combo", {
			category: ["🛠️ NexusTools", "Drag & Drop", "Video"],
			options: VIDEO_DROP_CHOICES,
			attrs: { overlayClass: DROP_MENU_CLASS },
			tooltip: "Node created for each video file dropped on an empty spot of the canvas. Original behavior: ComfyUI's own drop (a video with a workflow opens it). A loader: that node, even if the video holds a workflow; hold Ctrl while dropping ONE video to open its workflow instead (MP4, MOV, M4V and WebM files saved by ComfyUI). A loader that is not installed, or a VHS loader given a file it does not read (VHS reads MP4, WebM and MKV), is replaced by ComfyUI's Load Video. Mpi Load Video Upload does not read again a file replaced on disk under the same name.",
		}),
		definition(SETTING_IDS.audioDrop, "Audio", "combo", {
			category: ["🛠️ NexusTools", "Drag & Drop", "Audio"],
			options: AUDIO_DROP_CHOICES,
			attrs: { overlayClass: DROP_MENU_CLASS },
			tooltip: "Node created for each audio file dropped on an empty spot of the canvas. Original behavior: ComfyUI's own drop (an audio file with a workflow opens it). A loader: that node, even if the file holds a workflow; hold Ctrl while dropping ONE file to open its workflow instead (FLAC, MP3 and Ogg/Opus files saved by ComfyUI). A loader that is not installed, or a VHS loader given a file it does not read (VHS reads MP3, WAV and Ogg), is replaced by ComfyUI's Load Audio. Mpi Load Audio Upload does not read again a file replaced on disk under the same name.",
		}),
		definition(SETTING_IDS.selectionPin, "Pin / Unpin", "combo", {
			category: ["🛠️ NexusTools", "Canvas", "Pin / Unpin"],
			options: [{ text: "Enabled", value: "enabled" }, { text: "Disabled", value: "disabled" }],
			tooltip: "The NexusTools Pin / Unpin button of the selection toolbox. Disabled: the button is not shown. Items already pinned stay pinned, and ComfyUI's own Pin / Unpin (right-click menu) is not changed.",
			onChange: () => app.canvas?.selectedItems?.size && app.canvas.selectItems([...app.canvas.selectedItems]), // the toolbox reads its buttons again, now (it does on a selection change)
		}),
		definition(SETTING_IDS.frameExtractorDirectory, "Default Output Directory", "text", {
			category: ["🛠️ NexusTools", "Video Frame Extractor", "Default Output Directory"],
			tooltip: "Where Video Frame Extractor exports when its own Destination is empty: Output (ComfyUI's output folder itself), a folder inside it (Output/Frames, or just Frames) or a full path (D:\\Frames), which ComfyUI accepts only from the computer it runs on. Each export makes a numbered folder of its own there.",
			onChange: () => window.dispatchEvent(new CustomEvent(FRAME_EXTRACTOR_DIRECTORY_EVENT)),
		}),
		definition(SETTING_IDS.regionsCacheRetention, "Regions Assembler — Default Cache Retention", "combo", {
			category: ["🛠️ NexusTools", "Regions Assembler", "Default Cache Retention"],
			options: REGIONS_CACHE_CHOICES.map(([value, text]) => ({ text, value })),
			tooltip: "How long a NEW Regions Assembler keeps a generated H3 clip after its last use (existing nodes keep their own Keep Cache, in their ⚙ panel). A kept clip is reused while its region is unchanged; past its time it is removed when ComfyUI starts. Custom: the hours below.",
		}),
		definition(SETTING_IDS.regionsCacheCustomHours, "Custom Cache Retention (hours)", "number", {
			category: ["🛠️ NexusTools", "Regions Assembler", "Custom Cache Retention (hours)"],
			attrs: { min: REGIONS_CACHE_HOURS_RANGE[0], max: REGIONS_CACHE_HOURS_RANGE[1], step: 1 },
			tooltip: `The hours of Default Cache Retention's Custom choice, ${REGIONS_CACHE_HOURS_RANGE[0]} to ${REGIONS_CACHE_HOURS_RANGE[1]} (a year).`,
		}),
		// the Notifications values; their one row is nexustools_node_header.js's (the name of the global custom file: its file is in ComfyUI's
		// user data, NexusTools/sounds)
		...["notifyBeep", "notifySound", "notifyCustomSound", "notifyVisual", "notifyVisualEffect", "notifyVisualColor", "notifyAlertMessage"].map((key) =>
			definition(SETTING_IDS[key], key, "hidden", { category: ["🛠️ NexusTools", "Notifications", key] })
		),
		// the color picker's My colors (nexustools_color_picker.js): the user's own colors, kept by Reset ALL like the FX presets
		{ id: COLOR_PRESETS_SETTING, name: "My colors", type: "hidden", defaultValue: [], category: ["🛠️ NexusTools", "Appearance", "My colors"] },
		actionRow("NexusTools.NodeDefaults.Export", "Export node defaults", "Save the defaults new NexusTools nodes start with to a JSON file that can be imported on another installation.", exportRow),
		actionRow(
			"NexusTools.NodeDefaults.Import",
			"Import node defaults",
			"Load node defaults from a JSON file exported by NexusTools. Only new nodes use them; existing nodes and workflows are not changed.",
			importRow
		),
		actionRow(
			"NexusTools.NodeDefaults.Reset",
			"Reset Node Defaults (Save as default) to Factory…",
			"Forget every saved node default (Save as default, Import): new NexusTools nodes start from the built-in settings. Existing nodes, workflows and the other NexusTools settings are not changed.",
			resetNodeDefaultsRow
		),
		actionRow(
			"NexusTools.FactoryReset.All",
			"Reset ALL NexusTools Settings to Factory Defaults…",
			"Every NexusTools setting (colors, notifications, Help language, Drag & Drop, Load Audio, Mixer sample rate, Pin / Unpin, Video Frame Extractor, Regions Assembler) and every saved node default back to factory. Workflows, existing nodes, sounds and FX presets are not changed.",
			resetAllRow,
			"Factory Reset"
		),
	]),
});
