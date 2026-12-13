import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { COLORS, FONT } from "./nexustools_audio_timeline.js";
import { buttonGradientCss } from "./nexustools_gate_control.js";
import { closeNexusToolsHelp } from "./nexustools_help.js";
import { LOAD_VIDEO_STATE_EVENT, REGION_IDS } from "./nexustools_load_video.js";
import { FRAME_FACTORY_COLORS, activeNodeDefaultsProfile, comfyNodeDefaultsIO, frameColorsOf, frameMigrationColors, frameNodeColors, saveNodeDefaults } from "./nexustools_node_defaults.js";
import { nodeClientRect, setNodeSettings } from "./nexustools_node_header.js";
import { FRAME_EXTRACTOR_DIRECTORY_EVENT, SETTING_IDS, getNexusToolsSetting, nexusToolsSettingFactory } from "./nexustools_settings.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, actionButton, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { linkSource } from "./nexustools_ui_utils.js";
import { frameStart } from "./nexustools_waveform_core.js";

// Video Frame Extractor - NexusTools (nodes/video_frame_extractor.py): what will be exported from the ORIGINAL source of the Load Video
// connected to it, shown live, and its export (Extract).
//
// THE LOAD VIDEO. The first of the inputs video, video_frames, region_plan that comes from a Load Video - NexusTools (legacy Reroutes
// walked: linkSource). Followed without a run, a refresh or a poll: Load Video says after every repaint of its preview (LOAD_VIDEO_STATE_EVENT:
// a file, a region, a seek, a load, an Undo) and gives its file, its <video> and its drawn regions (nexustoolsLiveSource); a link made or gone
// here (onConnectionsChange) or anywhere (graphChanged) looks again. Nothing is written to the Load Video or the workflow by any of it.
//
// SOURCE FRAMES. The source endpoint (nodes/video_frame_extractor_api.py) gives the file's frame count, rate and the regions on its frames
// (video_frame_extractor.source_regions): the Load Video's own `region` seconds put on the SOURCE's frames, never region_plan's frames (those are
// on Load Video's output: MERGE renumbers them, Force FPS moves them), whatever Keep / Replace, FULL / TRIM / MERGE or Video Black say. One
// answer per file and regions (sourceCache); an answer a newer question overtook is dropped (sourceToken).
//
// PLAYHEAD. The source frame on the Load Video's <video>: while it plays, the frame it presents (requestVideoFrameCallback's mediaTime: the
// frame's own timestamp; its time while no frame is drawn: off screen, a hidden tab); at rest, its time (Load Video's resting playhead: frameStart at the source's rate); a VFR source takes the last frame
// whose timestamp is at or before it. Its thumbnail is that <video> drawn on a canvas -- the source's picture: the flips are CSS, Replace's
// black an overlay. Nothing is decoded for it; nothing happens while the video is neither playing nor sought.
//
// THUMBNAILS. Every other one is one source frame decoded by the frame endpoint (a seek to its keyframe), as a JPEG as tall as it is shown on
// the screen -- THUMB_H at the canvas zoom and screen density, by powers of two (a zoom within one step asks nothing), never above the
// source's height -- asked THUMB_DELAY_MS after the last change of its slot (a held arrow asks once) and shown by its <img>, whose new src
// cancels the old one; the file's version is in the URL (a replaced file is never shown from the cache). A new frame dims the old one until
// it is there; a sharper copy of the same frame replaces it without dimming.
//
// TABS. Video: the whole source, one set of First Frame / Last Frame / All Frames / Range / Playhead and one Extract. Regions: the regions
// drawn on that Load Video, numbered in time order, available while region_plan comes from it; EACH its own set of choices, its own Range,
// thumbnails, Extract and exports. A region's choices are kept under Load Video's id of that region (nexustoolsRegionIds: regionList), so
// they stay with it when another region is drawn, moved or deleted; a region drawn gets nothing checked. All of it is in
// node.properties.nexustoolsFrameExtractor (saved with the workflow, one Undo step per change). Range: Start / End frame numbers from 1, End
// included -- on the Video tab on the source, on a region inside it (frame 1 = the region's first; a region shorter than Start shows none).
// The fields step with ↑ / ↓ (Shift: 10) and the wheel while focused, within 1 and the frame count (of the source, of the region); a source
// shorter than a saved value shows the value cut, the value is kept.
//
// EXPORT. Extract exports its own choices as PNG files (nodes/video_frame_extractor_api.py), never through a run: the request is the
// snapshot of that click -- the file and its version, the ONE region of that Extract (its seconds and number), the playhead's source
// frame, the choices, the destination -- so what the Load Video or the node does afterwards never changes that export. Extract is refused
// (disabled, the reason beside it) without a usable source, without a frame to export, and while the inputs do not all come from that one
// Load Video (sourceConflict: never the regions or the name of another one). Destination: Output (ComfyUI's output folder), a folder inside
// it (Output/Frames, Frames) or a full path (D:\Frames: the server takes it only from the computer ComfyUI runs on), the node's own
// (node.properties, one Undo step; Browse… opens Windows' Explorer folder dialog there) or else the Default Output Directory setting; each export
// makes its own folder there, named by the server (RG_00005_VIDEO_0001, RG_00005_REGION_01_0057-0092_0001). Its progress comes back as the
// server's EXPORT_EVENT; each Extract shows its last MAX_JOBS exports (page state only, kept per node and region across Undo and tab
// switches), a running one with its bar and Cancel. Several may run at once; the previews stay live meanwhile.

const NODE_CLASS = "NexusTools_VideoFrameExtractor";
const LOAD_VIDEO = "NexusTools_LoadVideo";
const PROPERTY = "nexustoolsFrameExtractor";
export const SOURCE_PATH = "/nexustools/video_frame_extractor/source";
export const FRAME_PATH = "/nexustools/video_frame_extractor/frame";
const INPUTS = ["video", "video_frames", "region_plan"];
const TABS = { video: "Video", regions: "Regions" };
const VIDEO = "video"; // the Video tab's Extract (a region's is its key: never "video")
const OPTIONS = { first: "First Frame", last: "Last Frame", all: "All Frames", range: "Range", playhead: "Playhead" };
// Each option's color (the node's own, set in its ⚙ panel): its checkbox label and the captions of its thumbnails, never the pictures. Range:
// its label and Start in the Range Start color, End in the Range End color. A new node copies the colors of its node defaults (Save as
// default); a node saved before it had colors of its own keeps the ones it was shown with, the former global settings
// (nexustools_node_defaults.js frameMigrationColors). The open panel's draft shows on its node (previewColors).
const defaultColors = () => frameNodeColors(activeNodeDefaultsProfile());
const colorsOf = (node) => node._ntfe?.previewColors ?? readState(node).colors ?? frameMigrationColors(activeNodeDefaultsProfile());
export const frameColors = (node) => {
	const c = colorsOf(node);
	return { first: c.first, last: c.last, all: COLORS.text, range: c.range_start, rangeEnd: c.range_end, playhead: c.playhead };
};
const nodeDefaultsIO = comfyNodeDefaultsIO(api, app);
const QUIET_TAB = ["#26282b", "#9aa0a8"]; // a tab not shown: the Speaker's idle button
// The Regions tab shown: as the Speaker paints its Manual Selection on (its factory color, never its settings): the plain gradient, its row's border, no gloss.
const REGIONS_ON = { background: buttonGradientCss("#FFA850"), borderColor: "#5a5f66", boxShadow: "none", textShadow: "none" };
const TAB_LOOK = { background: "", borderColor: "", boxShadow: "", textShadow: "" }; // the style sheet's
const THUMB_W = 160; // 16:9; another shape is letterboxed inside it
const THUMB_H = 90;
const THUMB_DELAY_MS = 120;
const SOURCE_CACHE = 16;
const MIN_W = 400;
// A new node: four thumbnails and their gaps on one row inside a region's frame (664 + 12), the block's padding (16) and the node's margins (20; Nodes 2.0: up to 26).
// A saved node keeps its own width; a narrower one wraps its thumbnails.
const DEFAULT_W = 720;
const MEDIA_EVENTS = ["seeked", "timeupdate", "pause", "loadeddata", "emptied"];
const FRAME_SILENCE_MS = 250;
export const EXPORT_PATH = "/nexustools/video_frame_extractor/export";
export const CANCEL_PATH = "/nexustools/video_frame_extractor/cancel";
export const PICK_PATH = "/nexustools/video_frame_extractor/pick_folder";
const EXPORT_EVENT = "nexustools.video_frame_extractor.export";
const MAX_JOBS = 3;
const NO_LOAD_VIDEO = "Connect video (or another output) of a Load Video - NexusTools";
const DONE_COLOR = "#7bd389";

const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
const optionsOf = (o) => ({ first: !!o?.first, last: !!o?.last, all: !!o?.all, range: !!o?.range, playhead: !!o?.playhead,
	start: Number.isInteger(o?.start) && o.start > 0 ? o.start : 1, end: Number.isInteger(o?.end) && o.end > 0 ? o.end : null });

// The node's saved choices, completed: { tab, video, regions: { region key: choices }, destination ("": the Default Output Directory), colors
// (null: none of its own yet) }.
// A region without its own choices has none checked (regionOptions).
export function readState(node) {
	const s = node.properties?.[PROPERTY];
	const regions = {};
	for (const [key, o] of Object.entries(s?.regions ?? {})) if (o && typeof o === "object") regions[key] = optionsOf(o); // never the one shared set of before
	return { tab: s?.tab in TABS ? s.tab : "video", video: optionsOf(s?.video), regions, destination: typeof s?.destination === "string" ? s.destination : "",
		colors: s?.colors && typeof s.colors === "object" ? frameColorsOf(s.colors) : null };
}

export const regionOptions = (state, key) => state.regions[key] ?? optionsOf(null);

// The regions shown, in time order, from the source's answer for the Load Video regions `regions` (seconds) and their ids `ids`
// (nexustoolsRegionIds, in the same order): { key, number, a, b ([a, b) source frames), seconds (the Load Video regions making it) }. key:
// the id of its first region (touching regions are one), else -- ids not in step with the regions -- "#<number>".
export function regionList(source, regions, ids) {
	const keyed = Array.isArray(ids) && ids.length === regions.length;
	return source.regions.map(([a, b], i) => {
		const first = source.parts.indexOf(i);
		return { key: keyed && first >= 0 ? ids[first] : `#${i + 1}`, number: i + 1, a, b, seconds: regions.filter((_, k) => source.parts[k] === i) };
	});
}

// Where an export goes: the node's Destination, else the Default Output Directory.
const destinationOf = (state) => state.destination.trim() || getNexusToolsSetting(SETTING_IDS.frameExtractorDirectory);

// A destination as the user reads it: a full path as it is, else the folder inside ComfyUI's output folder ("", "." and "Output" are that
// folder, "Output/Frames" its Frames: the server's rule).
export function whereOf(destination) {
	if (/^([A-Za-z]:[\\/]|[\\/])/.test(destination)) return destination; // the server refuses "\x" (no drive) itself
	const parts = destination.split(/[\\/]+/).filter((p) => p && p !== ".");
	if (parts[0]?.toLowerCase() === "output") parts.shift();
	return `output/${parts.map((p) => `${p}/`).join("")}`;
}

// The source frame (0-based) at `t` seconds of the <video>, or at its presented frame's timestamp `mediaTime`; null without a source.
export function playheadIndex(source, t, mediaTime = null) {
	if (!source?.frames) return null;
	let i;
	if (source.times) {
		const at = (mediaTime ?? t) + 1e-6;
		i = source.times.findLastIndex((x) => x <= at);
	} else {
		i = mediaTime != null ? Math.round(mediaTime * source.fps) : Math.round(frameStart(t, source.fps) * source.fps);
	}
	return Math.min(Math.max(i, 0), source.frames - 1);
}

// Range's [start, end] (1-based, End included) shown for saved `o` within `max` frames: both inside [1, max], start <= end.
export function shownRange(o, max) {
	const end = Math.min(o.end ?? max, max);
	return [Math.min(o.start, end), end];
}

// The region (index) holding source frame `index`, -1 for none.
export const regionAt = (regions, index) => regions.findIndex(([a, b]) => index >= a && index < b);

function loadVideoOf(node) {
	for (const name of INPUTS) {
		const link = node.inputs?.find((i) => i.name === name)?.link;
		const origin = link == null ? null : linkSource(node.graph, link);
		if (origin?.type === LOAD_VIDEO) return origin;
	}
	return null;
}

// The inputs linked to anything but the Load Video `lv` (another Load Video, any other node), as a message; null when there is none: an
// export never takes its frames, regions or name from two sources.
export function sourceConflict(node, lv) {
	const others = INPUTS.filter((name) => {
		const link = node.inputs?.find((i) => i.name === name)?.link;
		return link != null && linkSource(node.graph, link) !== lv;
	});
	if (!lv || !others.length) return null;
	return `${others.join(", ")} ${others.length > 1 ? "do" : "does"} not come from the Load Video #${lv.id} the frames come from: connect every input to the same Load Video`;
}

// Why the Video tab's Extract (`region` null) or a region's (an entry of regionList) cannot export now, or null.
export function exportProblem(st, state, region = null) {
	if (!st.lv) return NO_LOAD_VIDEO;
	if (st.conflict) return st.conflict;
	if (!st.file || !st.source || st.source.error) return "The source is not read yet";
	const o = region ? regionOptions(state, region.key) : state.video;
	if (!Object.keys(OPTIONS).some((name) => o[name])) return "Check what to export";
	if (!region) return o.first || o.last || o.all || o.range || st.playIndex != null ? null : "The playhead is not known yet";
	const length = region.b - region.a;
	if (o.first || o.last || o.all || (o.range && o.start <= length) || (o.playhead && inside(st, region))) return null;
	return o.range ? `Range starts after the region's ${length} frames` : "The playhead is outside this region";
}

const inside = (st, region) => st.playIndex != null && st.playIndex >= region.a && st.playIndex < region.b;

// A workflow saved when the node had a `filename` input brings it back (configure() re-adds saved inputs the definition does not list): the
// entry goes, with its link; if that was the only link to the Load Video, its `video` takes its place, so the node keeps following it. Only from
// afterConfigureGraph: until then the frontend has not yet put the links back on the inputs they were saved on, and the link's origin may not be configured.
function dropFilenameInput(node) {
	const i = node.inputs?.findIndex((input) => input.name === "filename") ?? -1;
	if (i < 0) return;
	const origin = node.inputs[i].link == null ? null : linkSource(node.graph, node.inputs[i].link);
	if (origin?.type === LOAD_VIDEO && !loadVideoOf(node)) origin.connect(origin.outputs.findIndex((o) => o.name === "video"), node, node.inputs.findIndex((input) => input.name === "video"));
	node.removeInput(node.inputs.findIndex((input) => input.name === "filename"));
}

function planSource(node) {
	const link = node.inputs?.find((i) => i.name === "region_plan")?.link;
	return link == null ? undefined : linkSource(node.graph, link);
}

// --- source -------------------------------------------------------------------------------------------------------------------------------

const sourceCache = new Map(); // "file|regions" -> the promise of its answer (null: failed, asked again next time)

function sourceOf(file, regions) {
	const key = `${file}|${JSON.stringify(regions)}`;
	let answer = sourceCache.get(key);
	if (!answer) {
		const params = new URLSearchParams({ filename: file, region: JSON.stringify(regions) });
		answer = api.fetchApi(`${SOURCE_PATH}?${params}`).then((res) => res.json().then((body) => (res.ok ? body : { error: body.error || res.statusText })), () => null);
		answer.then((body) => (!body || body.error) && sourceCache.delete(key));
		sourceCache.set(key, answer);
		if (sourceCache.size > SOURCE_CACHE) sourceCache.delete(sourceCache.keys().next().value);
	}
	return answer;
}

function sync(node) {
	const st = node._ntfe;
	if (!st) return;
	const lv = loadVideoOf(node);
	const live = lv?.nexustoolsLiveSource?.() ?? null;
	const plan = planSource(node);
	const planState = plan === undefined ? "none" : plan === lv && lv ? "ok" : "other";
	const conflict = sourceConflict(node, lv);
	follow(node, live?.media ?? null);
	const ids = lv?.properties?.[REGION_IDS] ?? null; // read with the regions: a region's choices never go to another one in between
	const key = live ? `${live.file}|${JSON.stringify(live.regions)}|${JSON.stringify(ids)}` : "";
	const changed = key !== st.key || lv !== st.lv || planState !== st.planState || conflict !== st.conflict;
	Object.assign(st, { lv, planState, conflict });
	if (key !== st.key) {
		st.key = key;
		const token = ++st.sourceToken;
		if (live?.file !== st.file) Object.assign(st, { file: live?.file ?? null, source: null, regions: [] }); // another file: nothing of the old one shown
		if (live) {
			sourceOf(live.file, live.regions).then((body) => {
				if (token !== st.sourceToken) return; // a newer question
				st.source = body ?? { error: "The server did not answer" };
				st.regions = st.source.error ? [] : regionList(st.source, live.regions, ids);
				render(node);
				tick(node, null); // the playhead on this source's frames
			});
		}
	}
	if (changed) render(node);
}

// --- playhead -----------------------------------------------------------------------------------------------------------------------------

function follow(node, media) {
	const st = node._ntfe;
	if (st.media === media) return;
	st.unfollow?.();
	st.unfollow = null;
	st.media = media;
	st.playIndex = null;
	if (!media) return;
	// playing, the frame callbacks say which frame is shown; the time only when they stop (a <video> off screen or in a hidden tab draws none)
	const onTime = () => (media.paused || performance.now() - st.frameAt > FRAME_SILENCE_MS) && tick(node, null);
	for (const type of MEDIA_EVENTS) media.addEventListener(type, onTime);
	const onFrame = (_now, meta) => {
		st.rvfc = media.requestVideoFrameCallback(onFrame);
		st.frameAt = performance.now();
		tick(node, meta.mediaTime);
	};
	st.rvfc = media.requestVideoFrameCallback?.(onFrame) ?? 0;
	st.unfollow = () => {
		for (const type of MEDIA_EVENTS) media.removeEventListener(type, onTime);
		if (st.rvfc) media.cancelVideoFrameCallback(st.rvfc);
		st.rvfc = 0;
	};
	tick(node, null);
}

function tick(node, mediaTime) {
	const st = node._ntfe;
	const media = st.media;
	const index = media && media.readyState >= 1 ? playheadIndex(st.source, media.currentTime || 0, mediaTime) : null;
	const region = index == null || !st.source?.regions ? -1 : regionAt(st.source.regions, index);
	const moved = index !== st.playIndex;
	const regionChanged = region !== st.playRegion;
	Object.assign(st, { playIndex: index, playRegion: region });
	if (regionChanged && st.tab === "regions") return render(node); // the playhead goes to another region's row
	if (moved) {
		paintPlayhead(node);
		paintExtract(node);
	}
	drawPlayhead(st);
}

function drawPlayhead(st) {
	const { media, canvas } = st;
	if (!canvas.isConnected || !media || media.readyState < 2 || !media.videoWidth) return;
	const h = thumbHeight(media.videoHeight);
	const w = Math.round((h * media.videoWidth) / media.videoHeight);
	if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
	const g = canvas.getContext("2d");
	g.imageSmoothingQuality = "high";
	g.drawImage(media, 0, 0, w, h);
}

function paintPlayhead(node) {
	const st = node._ntfe;
	st.playCaption.textContent = st.playIndex == null ? "Playhead" : `Playhead · ${st.playIndex + 1}`;
	for (const note of st.outsideNotes) note.textContent = st.playIndex == null ? "The playhead is not known yet" : `Playhead (frame ${st.playIndex + 1}) is outside this region`;
}

// --- thumbnails ---------------------------------------------------------------------------------------------------------------------------

// Screen pixels per THUMB_H, by powers of two: the canvas zoom (wrapped ds.onChanged: zoomChanged) times the screen density.
let zoomStep = 1;
const zoomStepOf = (scale) => 2 ** Math.max(0, Math.ceil(Math.log2((scale || 1) * (window.devicePixelRatio || 1)) - 1e-9));
// A thumbnail's height in pixels: as tall as it is shown, never taller than the source.
export const thumbHeight = (sourceHeight) => Math.min(THUMB_H * zoomStep, sourceHeight || Infinity);

function zoomChanged(scale) {
	const step = zoomStepOf(scale);
	if (step === zoomStep) return;
	zoomStep = step;
	for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntfe) render(node);
}

const THUMB_CSS = `display:flex;flex-direction:column;align-items:center;gap:2px;flex:none;`;
const PICTURE_CSS = `width:${THUMB_W}px;height:${THUMB_H}px;object-fit:contain;background:#000;border-radius:3px;`;
const CAPTION_CSS = `font:10px ${FONT};color:${COLORS.dim};white-space:nowrap;font-variant-numeric:tabular-nums;`;

function thumb(st, key, index, caption, color) {
	let t = st.thumbs.get(key);
	if (!t) {
		t = { box: el("div", THUMB_CSS), img: el("img", PICTURE_CSS), caption: el("div", CAPTION_CSS), want: null, frame: null, timer: 0 };
		t.img.alt = "";
		t.img.draggable = false;
		t.img.onload = () => (t.img.style.opacity = "");
		t.box.append(t.img, t.caption);
		st.thumbs.set(key, t);
	}
	t.caption.textContent = caption;
	t.caption.style.color = color;
	const frame = `${st.file}|${st.source.version}|${index}`;
	const params = new URLSearchParams({ filename: st.file, index, height: thumbHeight(st.source.height), v: st.source.version });
	const url = api.apiURL(`${FRAME_PATH}?${params}`);
	if (url !== t.want) {
		const dim = frame !== t.frame ? "0.3" : ""; // another frame: the one before dimmed until it is there (onload); the same one sharper: not
		Object.assign(t, { want: url, frame });
		clearTimeout(t.timer);
		t.img.style.opacity = dim;
		t.timer = setTimeout(() => {
			if (t.want !== url) return;
			t.img.style.opacity = dim;
			t.img.src = url;
		}, THUMB_DELAY_MS);
	}
	return t.box;
}

// --- fields -------------------------------------------------------------------------------------------------------------------------------

const FIELD_CSS = `width:6ch;height:20px;box-sizing:border-box;padding:0 4px;border:1px solid #454951;border-radius:4px;background:#1b1b1b;color:${COLORS.text};font:12px ${FONT};font-variant-numeric:tabular-nums;text-align:right;outline:none;`;

// A frame number field: ↑ / ↓ (Shift: 10) and the wheel while focused step it within [1, max()], a typed number counts on Enter / blur;
// set(value) commits. The whole time it has the focus is one Undo step.
function frameField(value, max, set) {
	const input = el("input", FIELD_CSS);
	Object.assign(input, { type: "text", inputMode: "numeric", spellcheck: false, autocomplete: "off", value: String(value) });
	input.title = "Frame number (1 = the first). ↑ / ↓ or the wheel: one frame, Shift: 10";
	input.dataset.captureWheel = "true"; // the frontend leaves the wheel to a focused field (else it zooms the canvas)
	const put = (n) => {
		const v = Math.min(Math.max(Math.round(n), 1), Math.max(max(), 1));
		input.value = String(v);
		set(v);
	};
	for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) input.addEventListener(type, (e) => e.stopPropagation()); // never a node drag
	for (const type of ["keyup", "keypress"]) input.addEventListener(type, (e) => e.stopPropagation());
	let open = false;
	input.addEventListener("focus", () => {
		open = true;
		tracker()?.beforeChange?.();
		input.select();
	});
	input.addEventListener("blur", () => {
		const n = Number(input.value);
		if (Number.isFinite(n) && input.value.trim() !== "") put(n);
		if (open) tracker()?.afterChange?.();
		open = false;
	});
	input.addEventListener("keydown", (e) => {
		e.stopPropagation(); // its keys are never the graph's
		if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			e.preventDefault();
			put((Number(input.value) || 1) + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1));
		} else if (e.key === "Enter") {
			e.preventDefault();
			input.blur();
		}
	});
	input.addEventListener("wheel", (e) => {
		if (document.activeElement !== input || !e.deltaY) return;
		e.preventDefault();
		e.stopPropagation(); // the field's, never the canvas's zoom
		put((Number(input.value) || 1) + (e.deltaY < 0 ? 1 : -1));
	}, { passive: false });
	return input;
}

// --- the block ----------------------------------------------------------------------------------------------------------------------------
// The header (destination, source, tabs) and the Extract row stay; the panel between them is rebuilt only when its layout changes (a tab, an
// option, the source, the regions, the playhead's region): a frame number stepped or the playhead moved updates its thumbnails in place, so a
// focused field keeps its focus.

const ROW_CSS = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
const TEXT_CSS = `font:12px ${FONT};color:${COLORS.text};`;
const DIM_CSS = `font:11px ${FONT};color:${COLORS.dim};`;
const BUTTON_CSS = `height:24px;padding:0 12px;border:1px solid #454951;border-radius:5px;background:transparent;color:#b9bec6;font:12px ${FONT};cursor:pointer;`;

function createBlock(node) {
	const wrapper = el("div", `display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;overflow:hidden;`);
	const content = el("div", `display:flex;flex-direction:column;gap:6px;padding:6px 8px;box-sizing:border-box;`);
	const destination = el("div", `${ROW_CSS}flex-wrap:nowrap;`);
	const destinationField = el("input", `${FIELD_CSS}flex:1;min-width:60px;width:auto;text-align:left;`);
	Object.assign(destinationField, { type: "text", spellcheck: false, autocomplete: "off" });
	destinationField.title = "Output (ComfyUI's output folder itself), a folder inside it (Output/Frames, or just Frames) or a full path (D:\\Frames, accepted from the computer ComfyUI runs on). Each export makes its own folder there: <video>_VIDEO_0001, or <video>_REGION_01_<first>-<last>_0001 for a region. Empty: the Default Output Directory (Settings > NexusTools > Video Frame Extractor)";
	for (const type of ["keyup", "keypress"]) destinationField.addEventListener(type, (e) => e.stopPropagation());
	destinationField.addEventListener("keydown", (e) => {
		e.stopPropagation(); // its keys are never the graph's
		if (e.key === "Enter") destinationField.blur();
	});
	destinationField.addEventListener("change", () => write(node, (s) => (s.destination = destinationField.value.trim())));
	const browse = el("button", `${BUTTON_CSS}height:20px;padding:0 8px;flex:none;`, "Browse…");
	browse.title = "Choose the folder in Windows' Explorer folder dialog, opened on the computer ComfyUI runs on";
	browse.addEventListener("click", () => pickFolder(node));
	destination.append(el("span", DIM_CSS, "Destination"), destinationField, browse);
	const sourceLine = el("div", `${TEXT_CSS}overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`);
	const tabs = el("div", "display:flex;");
	const tabButtons = {};
	for (const tab of Object.keys(TABS)) {
		const b = (tabButtons[tab] = actionButton(`${tab}Tab`));
		b.dataset.color = b.style.getPropertyValue("--nt-action");
		b.addEventListener("click", () => readState(node).tab !== tab && write(node, (s) => (s.tab = tab)));
		tabs.append(b);
	}
	tabButtons.video.style.borderRadius = "5px 0 0 5px";
	tabButtons.regions.style.borderRadius = "0 5px 5px 0";
	const panel = el("div", "display:flex;flex-direction:column;gap:8px;");
	const video = extractRow(node, null); // the Video tab's: under its panel; each region's is in its section
	content.append(destination, sourceLine, tabs, panel, video.row, video.jobs);
	wrapper.append(content);
	const canvas = el("canvas", PICTURE_CSS);
	const playCaption = el("div", CAPTION_CSS, "Playhead");
	const playBox = el("div", THUMB_CSS);
	playBox.append(canvas, playCaption);
	for (const type of ["pointerdown", "mousedown"]) wrapper.addEventListener(type, (e) => e.target.closest?.("input,button,label") && e.stopPropagation());
	wrapper.addEventListener("keydown", (e) => e.target.closest?.("button") && (e.key === "Enter" || e.key === " ") && e.stopPropagation()); // a button's, never the graph's
	return { wrapper, content, sourceLine, destinationField, browse, tabButtons, panel, video, extracts: new Map([[VIDEO, video]]), canvas, playCaption, playBox,
		thumbs: new Map(), fields: new Map(), layoutKey: null, key: null, lv: null, planState: "none", conflict: null, file: null, source: null, regions: [], sourceToken: 0, media: null, rvfc: 0, frameAt: -Infinity, playIndex: null, playRegion: -1, tab: "video",
		outsideNotes: [] };
}

// An Extract button, its hint and its exports' lines, for the Video tab (`region` null) or a region of regionList; its key in st.extracts
// and in jobs: VIDEO or the region's key.
function extractRow(node, region) {
	const row = el("div", `${ROW_CSS}flex-wrap:nowrap;gap:12px;`);
	const button = actionButton("extract"); // Enter / Space press it: a button's own keys
	button.style.flex = "none";
	button.addEventListener("click", () => startExport(node, region));
	const hint = el("span", `${DIM_CSS}flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`);
	row.append(hint, button); // the button on the right, its destination before it
	return { row, button, hint, jobs: el("div", "display:flex;flex-direction:column;gap:3px;"), region };
}

function write(node, change) {
	const s = readState(node);
	change(s);
	tracker()?.beforeChange?.();
	node.properties[PROPERTY] = s;
	tracker()?.afterChange?.();
	render(node);
}

function sourceLine(st) {
	if (!st.lv) return [NO_LOAD_VIDEO, COLORS.warn];
	if (!st.file) return ["The Load Video shows no file", COLORS.warn];
	if (!st.source) return [`${st.file} · reading…`, COLORS.dim];
	if (st.source.error) return [`${st.file}: ${st.source.error}`, COLORS.error];
	const { frames, fps, duration } = st.source;
	return [`${st.file} · ${frames} frames · ${+fps.toFixed(3)} fps · ${duration.toFixed(3)} s`, COLORS.text];
}

// What the panel shows, as data: rows of { options } | { range, unit } | { thumbs: [{ key, index, caption } | { playhead }] } | { note, color }
// -- the Video tab's, and each region's inside its { region, rows } section (its options row names what is checked).
export function panelRows(st, state) {
	const src = st.source;
	if (state.tab === "regions" && st.planState !== "ok") {
		return [{ note: st.planState === "other" ? "region_plan comes from another Load Video than the one shown" : "Regions tab unavailable: connect region_plan from the Load Video", color: COLORS.warn }];
	}
	if (state.tab === "video") {
		const o = state.video;
		const rows = [{ options: true }];
		if (!src || src.error) return rows;
		if (o.range) rows.push({ range: src.frames, unit: "frames" });
		const thumbs = [];
		if (o.first) thumbs.push({ key: "v:first", kind: "first", index: 0, caption: "First · 1" });
		if (o.last) thumbs.push({ key: "v:last", kind: "last", index: src.frames - 1, caption: `Last · ${src.frames}` });
		if (o.range) {
			const [a, b] = shownRange(o, src.frames);
			thumbs.push({ key: "v:start", kind: "range", index: a - 1, caption: `Start · ${a}` }, { key: "v:end", kind: "rangeEnd", index: b - 1, caption: `End · ${b}` });
		}
		if (o.playhead) thumbs.push({ playhead: true });
		if (thumbs.length) rows.push({ thumbs });
		if (o.all) rows.push({ note: `All Frames: ${src.frames} frames`, color: COLORS.dim });
		return rows;
	}
	if (!src || src.error) return [];
	if (!st.regions.length) return [{ note: "No region is drawn on the Load Video", color: COLORS.dim }];
	return st.regions.map((r) => {
		const o = regionOptions(state, r.key);
		const length = r.b - r.a;
		const rows = [{ options: Object.keys(OPTIONS).filter((name) => o[name]) }];
		if (o.range) rows.push({ range: length, unit: "frames of the region" });
		const thumbs = [];
		if (o.first) thumbs.push({ key: `${r.key}:first`, kind: "first", index: r.a, caption: `First · ${r.a + 1}` });
		if (o.last) thumbs.push({ key: `${r.key}:last`, kind: "last", index: r.b - 1, caption: `Last · ${r.b}` });
		const [s, e] = shownRange(o, length);
		if (o.range && o.start <= length) thumbs.push({ key: `${r.key}:start`, kind: "range", index: r.a + s - 1, caption: `Start · ${r.a + s}` }, { key: `${r.key}:end`, kind: "rangeEnd", index: r.a + e - 1, caption: `End · ${r.a + e}` });
		if (o.playhead && inside(st, r)) thumbs.push({ playhead: true });
		if (thumbs.length) rows.push({ thumbs });
		if (o.playhead && !inside(st, r)) rows.push({ outside: true });
		if (o.all) rows.push({ note: `All Frames: ${length} frames`, color: COLORS.dim });
		return { region: r, rows };
	});
}

// A layout's identity: its rows without the frame numbers and captions a range step changes.
const layoutKey = (tab, rows) => tab + JSON.stringify(rows, (k, v) => (k === "index" || k === "caption" ? undefined : v));

// The choices of the Video tab (`key` VIDEO) or of a region (its key), for a change.
const choicesOf = (s, key) => (key === VIDEO ? s.video : (s.regions[key] ??= optionsOf(null)));

function optionsRow(node, key, o) {
	const row = el("div", ROW_CSS);
	for (const [name, label] of Object.entries(OPTIONS)) {
		const box = el("label", `${TEXT_CSS}display:flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap;`);
		const input = el("input", `margin:0;accent-color:${ACCENT};`);
		input.type = "checkbox";
		input.checked = o[name];
		input.addEventListener("change", () => write(node, (s) => (choicesOf(s, key)[name] = input.checked)));
		box.append(input, el("span", `color:${frameColors(node)[name]};`, label));
		row.append(box);
	}
	return row;
}

function rangeRow(node, st, key, o, max, unit) {
	const row = el("div", ROW_CSS);
	const [start, end] = shownRange(o, max);
	const startField = frameField(start, () => max, (v) => write(node, (s) => {
		const c = choicesOf(s, key);
		c.start = v;
		if ((c.end ?? max) < v) c.end = v; // never an empty range
	}));
	const endField = frameField(end, () => max, (v) => write(node, (s) => {
		const c = choicesOf(s, key);
		c.end = v;
		if (c.start > v) c.start = v;
	}));
	st.fields.set(key, [startField, endField]);
	row.append(el("span", TEXT_CSS, "Start Frame"), startField, el("span", TEXT_CSS, "End Frame"), endField, el("span", DIM_CSS, `of ${max} ${unit}`));
	return row;
}

const thumbsOf = (st, items, colors) => {
	return items.map((t) => (t.playhead ? st.playBox : thumb(st, t.key, t.index, t.caption, colors[t.kind])));
};

function buildRows(node, st, key, o, rows) {
	return rows.map((row) => {
		if (row.options) return optionsRow(node, key, o);
		if (row.range) return rangeRow(node, st, key, o, row.range, row.unit);
		if (row.note) return el("div", `${TEXT_CSS}color:${row.color};`, row.note);
		if (row.outside) {
			const note = el("div", `${TEXT_CSS}color:${COLORS.warn};`);
			st.outsideNotes.push(note);
			return note;
		}
		const line = el("div", `${ROW_CSS}align-items:flex-start;`);
		line.append(...thumbsOf(st, row.thumbs, frameColors(node)));
		return line;
	});
}

// A region's section: its number and source frames, its own choices, Range, thumbnails, Extract and exports.
function regionSection(node, st, state, { region: r, rows }) {
	const box = el("div", "display:flex;flex-direction:column;gap:6px;padding:7px 5px 8px;border:1px solid #2f3540;border-radius:6px;background:rgba(0,0,0,0.18);");
	const head = el("div", `${ROW_CSS}flex-wrap:nowrap;padding-bottom:5px;border-bottom:1px solid #2f3540;`);
	head.append(el("span", `${TEXT_CSS}font-size:13px;font-weight:600;flex:none;`, `Region ${r.number}`), el("span", DIM_CSS, `${r.a + 1}–${r.b} · ${r.b - r.a} frames`));
	const extract = extractRow(node, r);
	st.extracts.set(r.key, extract);
	box.append(head, ...buildRows(node, st, r.key, regionOptions(state, r.key), rows), extract.row, extract.jobs);
	return box;
}

function buildPanel(node, st, state, rows) {
	st.outsideNotes = [];
	st.fields = new Map();
	st.extracts = new Map([[VIDEO, st.video]]);
	if (state.tab === "video") return buildRows(node, st, VIDEO, state.video, rows);
	return rows.map((row) => (row.region ? regionSection(node, st, state, row) : buildRows(node, st, null, null, [row])[0]));
}

function render(node) {
	const st = node._ntfe;
	if (!st) return;
	const state = readState(node);
	st.tab = state.tab;
	const [text, color] = sourceLine(st);
	st.sourceLine.textContent = st.sourceLine.title = text;
	st.sourceLine.style.color = color;
	for (const [tab, b] of Object.entries(st.tabButtons)) {
		const on = tab === state.tab;
		b.style.setProperty("--nt-action", on ? b.dataset.color : QUIET_TAB[0]);
		b.style.color = on ? "#ffffff" : QUIET_TAB[1];
		b.setAttribute("aria-pressed", String(on));
		Object.assign(b.style, on && tab === "regions" ? REGIONS_ON : TAB_LOOK);
	}
	const rows = panelRows(st, state);
	const key = layoutKey(state.tab, rows);
	if (key !== st.layoutKey) {
		st.layoutKey = key;
		st.panel.replaceChildren(...buildPanel(node, st, state, rows));
	} else {
		const sections = state.tab === "video" ? [[VIDEO, state.video, rows]] : rows.filter((row) => row.region).map((row) => [row.region.key, regionOptions(state, row.region.key), row.rows]);
		for (const [key, o, own] of sections) {
			for (const row of own) if (row.thumbs) thumbsOf(st, row.thumbs, frameColors(node));
			const range = own.find((r) => r.range);
			if (range) shownRange(o, range.range).forEach((v, i) => st.fields.get(key)[i] !== document.activeElement && (st.fields.get(key)[i].value = String(v)));
		}
	}
	for (const el of [st.video.row, st.video.jobs]) el.style.display = state.tab === "video" ? "flex" : "none"; // both flex boxes: never "" (that would drop their flex)
	if (st.destinationField !== document.activeElement) st.destinationField.value = state.destination;
	st.destinationField.placeholder = getNexusToolsSetting(SETTING_IDS.frameExtractorDirectory) || "Output";
	st.playCaption.style.color = frameColors(node).playhead;
	paintPlayhead(node);
	paintExtract(node, state);
	paintJobs(node);
	drawPlayhead(st);
	fit(node);
}

function paintExtract(node, state = readState(node)) {
	const st = node._ntfe;
	const where = whereOf(destinationOf(state));
	for (const { button, hint, region } of st.extracts.values()) {
		const problem = exportProblem(st, state, region);
		button.disabled = !!problem;
		hint.textContent = hint.title = problem ?? (region ? `Region ${region.number}, into ${where}` : `Video tab, into ${where}`);
		hint.style.color = st.conflict ? COLORS.error : COLORS.dim;
	}
}

// --- export -------------------------------------------------------------------------------------------------------------------------------

const jobs = new Map(); // "graph id:node id:VIDEO | region key" -> that Extract's last MAX_JOBS exports [{ id, state, done, total, folder, error }]
const jobKey = (node, key) => `${node.graph?.id ?? ""}:${node.id}:${key}`;
const extractors = () => (app.canvas?.graph?._nodes ?? []).filter((n) => n.type === NODE_CLASS && n._ntfe);

// The export of the Video tab (`region` null) or of that one region alone.
async function startExport(node, region) {
	const st = node._ntfe;
	const state = readState(node);
	const live = st.lv?.nexustoolsLiveSource?.();
	if (!live || exportProblem(st, state, region)) return;
	const job = { id: crypto.randomUUID(), state: "starting", done: 0, total: 0, folder: "", error: "" };
	const key = jobKey(node, region?.key ?? VIDEO);
	const list = [...(jobs.get(key) ?? []), job];
	list.slice(0, -MAX_JOBS).forEach((old) => jobViews.delete(old.id));
	jobs.set(key, list.slice(-MAX_JOBS));
	paintJobs(node);
	const body = { id: job.id, filename: live.file, version: st.source.version, tab: region ? "regions" : "video",
		options: region ? regionOptions(state, region.key) : state.video, region: region?.seconds ?? [], number: region?.number ?? null,
		playhead: st.playIndex, destination: destinationOf(state) };
	try {
		const res = await api.fetchApi(EXPORT_PATH, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
		const answer = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(answer.error || res.statusText);
		if (job.state === "starting") job.state = "running"; // its first events may have come first
		Object.assign(job, { total: answer.total, folder: job.folder || answer.folder });
	} catch (e) {
		Object.assign(job, { state: "failed", error: e.message });
	}
	extractors().forEach(paintJobs);
}

function onExportEvent({ detail }) {
	const job = [...jobs.values()].flat().find((j) => j.id === detail?.id);
	if (!job || (detail.state === "running" && !["starting", "running"].includes(job.state))) return; // not ours, or a progress after its end
	Object.assign(job, detail);
	extractors().forEach(paintJobs);
}

function paintJobs(node) {
	const st = node._ntfe;
	if (!st) return;
	for (const [key, extract] of st.extracts) paintJobLines(extract.jobs, jobs.get(jobKey(node, key)) ?? []);
}

// Windows' folder dialog, on the computer ComfyUI runs on, at the current destination: the folder chosen becomes the node's Destination.
// Browse… while it is open brings it to the front: the earlier request answers no path at once, this latest one gets the folder.
async function pickFolder(node) {
	const path = await askFolder(destinationOf(readState(node)));
	if (path && node._ntfe) write(node, (s) => (s.destination = path));
}

// The folder chosen in that dialog, opened at `destination`; null when it was closed or refused (the reason in a toast).
async function askFolder(destination) {
	try {
		const res = await api.fetchApi(PICK_PATH, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ destination }) });
		const answer = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(answer.error || res.statusText);
		return answer.path;
	} catch (e) {
		app.extensionManager?.toast?.add({ severity: "warn", summary: "Video Frame Extractor", detail: e.message, life: 6000 });
		return null;
	}
}

// --- the ⚙ panel: the node's Destination and preview colors as a draft, nothing reaches the node, its defaults or the setting before Save. The
// same Destination as the node's field; the colors show on the node while the panel is open (previewColors), and closing without Save puts its
// own back.
//   Reset            the Destination empty (the node follows the Default Output Directory, shown in the field), the colors new nodes start with
//   Factory reset    the Destination Output, the factory colors; nothing saved is touched
//   Save             writes the draft to this node, as one change, and closes
//   Save as default  the same Save, then the colors become the ones every new node starts with (node defaults, which Export / Import carry) and
//                    the Destination the Default Output Directory (Settings > NexusTools > Video Frame Extractor), which every node with an empty
//                    Destination follows at once; an empty draft leaves that setting as it is, and nothing set on another node changes
const COLOR_FIELDS = { first: "First Frame", last: "Last Frame", playhead: "Playhead", range_start: "Range Start", range_end: "Range End" };
const { openSettingsPanel: openSettingsShell, closeSettingsPanel } = createSettingsPanelHost();

function openSettingsPanel(node, anchor) {
	const shell = openSettingsShell({ node, anchor, title: "Video Frame Extractor Settings", width: 320, marker: "nexustoolsFrameExtractorSettings" });
	if (!shell) return;
	closeNexusToolsHelp();
	const id = SETTING_IDS.frameExtractorDirectory;
	const field = el("input", `${FIELD_CSS}flex:1;min-width:0;width:auto;height:24px;text-align:left;`);
	Object.assign(field, { type: "text", spellcheck: false, autocomplete: "off", value: readState(node).destination, placeholder: getNexusToolsSetting(id) || nexusToolsSettingFactory(id) });
	field.title = "Output (ComfyUI's output folder itself), a folder inside it (Output/Frames, or just Frames) or a full path (D:\Frames, accepted from the computer ComfyUI runs on). Empty: the Default Output Directory, shown in the field";
	const browse = el("button", `${BUTTON_CSS}height:24px;padding:0 8px;flex:none;`, "Browse…");
	browse.type = "button";
	browse.title = "Choose the folder in Windows' Explorer folder dialog, opened on the computer ComfyUI runs on. Nothing is saved until you press Save.";
	browse.addEventListener("click", async () => {
		const path = await askFolder(destinationOf({ destination: field.value }));
		if (path && field.isConnected) field.value = path;
	});
	const row = el("div", `${ROW_CSS}flex-wrap:nowrap;gap:6px;`);
	row.append(field, browse);
	shell.section("Destination").append(row, el("div", "margin:6px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "Empty: this node follows the Default Output Directory, shown in the field. Save as default changes it for every node with an empty Destination; a Destination set on a node stays as it is."));

	const draft = { colors: { ...colorsOf(node) } };
	const colors = shell.section("Preview Colors");
	const swatches = Object.entries(COLOR_FIELDS).map(([key, label]) => {
		const input = colorSwatch({ title: `${label} color`, defaultColor: FRAME_FACTORY_COLORS[key] });
		input.dataset.nexustoolsFrameColor = key;
		input.addEventListener("input", () => {
			draft.colors[key] = frameColorsOf({ [key]: input.value })[key];
			preview();
		});
		const line = el("div", "display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;");
		line.append(el("span", "color:#c9ccd1;", label), input);
		colors.append(line);
		return [key, input];
	});
	colors.append(el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;", "The option labels and thumbnail captions; the pictures are never tinted. Save as default: every new Video Frame Extractor starts with them."));
	const preview = () => {
		for (const [key, input] of swatches) input.value = draft.colors[key].toLowerCase();
		node._ntfe.previewColors = { ...draft.colors };
		repaintColors(node);
	};
	preview();
	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Empty the Destination (this node follows your Default Output Directory) and show the colors new nodes start with. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in directory (Output) and colors. Nothing is saved until you press Save.";
	saveBtn.title = "Apply this Destination and these colors to this node.";
	defaultBtn.title = "Apply them to this node, then make the colors the ones every new node starts with and the directory the Default Output Directory of every node with an empty Destination.";
	resetBtn.addEventListener("click", () => {
		field.value = "";
		draft.colors = defaultColors();
		preview();
	});
	factoryBtn.addEventListener("click", () => {
		field.value = nexusToolsSettingFactory(id);
		draft.colors = { ...FRAME_FACTORY_COLORS };
		preview();
	});
	const save = () => {
		node._ntfe.previewColors = null;
		write(node, (s) => {
			s.destination = field.value.trim();
			s.colors = { ...draft.colors };
		});
	};
	saveBtn.addEventListener("click", () => {
		save();
		shell.close();
	});
	defaultBtn.addEventListener("click", async () => {
		save();
		const directory = field.value.trim();
		saveBtn.disabled = defaultBtn.disabled = true;
		const failed = [];
		try {
			const result = await saveNodeDefaults(nodeDefaultsIO, NODE_CLASS, { ...activeNodeDefaultsProfile()?.node_defaults?.[NODE_CLASS], colors: { ...draft.colors } });
			if (!result.ok) failed.push(`the colors (${result.error})`);
		} catch (e) {
			failed.push(`the colors (${e.message || e})`);
		}
		try {
			if (directory) await app.extensionManager.setting.set(id, directory);
		} catch (e) {
			failed.push(`the directory (${e.message || e})`);
		}
		if (failed.length) app.extensionManager?.toast?.add({ severity: "error", summary: "Video Frame Extractor", detail: `Saved on this node. Save as default failed for ${failed.join(" and ")}.`, life: 6000 });
		shell.close();
	});
	shell.show(nodeClientRect(node), () => {
		if (!node._ntfe?.previewColors) return; // saved: already shown as saved
		node._ntfe.previewColors = null;
		repaintColors(node);
	});
}

// The labels are built with their colors: a new color rebuilds them, and the captions take it.
function repaintColors(node) {
	if (!node._ntfe) return;
	node._ntfe.layoutKey = null;
	render(node);
}


setNodeSettings(NODE_CLASS, { open: openSettingsPanel, close: () => closeSettingsPanel() });

// Each listed export's line, made once: a progress event updates it in place, so its Cancel is never replaced under the pointer.
const jobViews = new Map(); // job id -> { line, label, text, bar, fill, cancel }

function jobView(job) {
	let v = jobViews.get(job.id);
	if (v) return v;
	v = { line: el("div", `${ROW_CSS}flex-wrap:nowrap;`), label: el("div", "display:flex;flex-direction:column;gap:3px;flex:1;min-width:0;"),
		text: el("div", `${TEXT_CSS}overflow-wrap:anywhere;`), bar: el("div", "height:3px;border-radius:2px;background:#2c2f34;overflow:hidden;"),
		fill: el("div", `height:100%;width:0;background:${ACCENT};`), cancel: actionButton("cancel") };
	v.cancel.style.cssText += "flex:none;height:22px;padding:0 8px;font-size:11px;";
	v.cancel.title = "Stop this export: the PNG already written stay, in a folder named …_incomplete";
	v.cancel.addEventListener("click", () => api.fetchApi(CANCEL_PATH, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id }) }));
	v.bar.append(v.fill);
	v.label.append(v.text);
	v.line.append(v.label);
	jobViews.set(job.id, v);
	return v;
}

function paintJobLines(box, list) {
	const lines = list.map((job) => {
		const where = job.folder; // as the server shows it: output/... or the full path
		const kept = job.done && job.folder ? ` (${job.done} / ${job.total} PNG kept in ${where})` : "";
		const [text, color] = {
			starting: ["Starting the export…", COLORS.dim],
			running: [`Exporting ${job.done} / ${job.total} PNG → ${where}`, COLORS.text],
			done: [`${job.done} PNG written to ${where}`, DONE_COLOR],
			cancelled: [`Export cancelled${kept || ": nothing was written"}`, COLORS.warn],
			failed: [`Export failed${kept}: ${job.error}`, COLORS.error],
		}[job.state];
		const v = jobView(job);
		v.text.textContent = text;
		v.text.style.color = color;
		v.fill.style.width = `${job.total ? (100 * job.done) / job.total : 0}%`;
		if (job.state !== "running") {
			v.bar.remove();
			v.cancel.remove();
		} else if (v.cancel.parentNode !== v.line) {
			v.label.append(v.bar);
			v.line.append(v.cancel);
		}
		return v.line;
	});
	if (lines.length !== box.childNodes.length || lines.some((line, i) => box.childNodes[i] !== line)) box.replaceChildren(...lines);
}

// The node as tall as its content (it grows and shrinks with the thumbnails), never narrower than MIN_W. Not before the content is laid out
// (a node just loaded is shown at the next frame): its ResizeObserver fits it then.
function fit(node) {
	if (!node._ntfe.content.offsetHeight) return;
	const size = node.computeSize();
	if (node.size[1] !== size[1] || node.size[0] < MIN_W) node.setSize([Math.max(node.size[0], MIN_W), size[1]]);
	node.setDirtyCanvas?.(true, true);
}

app.registerExtension({
	name: "NexusTools.VideoFrameExtractor",
	setup() {
		const all = () => (app.canvas?.graph?._nodes ?? []).filter((n) => n.type === NODE_CLASS && n._ntfe);
		window.addEventListener(LOAD_VIDEO_STATE_EVENT, (e) => {
			for (const node of all()) if (node._ntfe.lv === e.detail.node) sync(node);
		});
		api.addEventListener("graphChanged", () => all().forEach(sync));
		api.addEventListener(EXPORT_EVENT, onExportEvent);
		// a setting's onChange runs before the setting service holds the new value (frontend 1.43.17): read it a moment later
		window.addEventListener(FRAME_EXTRACTOR_DIRECTORY_EVENT, () => setTimeout(() => all().forEach(render)));
		const ds = app.canvas?.ds; // the canvas's zoom and pan (Classic and Nodes 2.0): its one onChanged, kept
		if (ds) {
			const changed = ds.onChanged;
			ds.onChanged = function (scale) {
				changed?.apply(this, arguments);
				zoomChanged(scale);
			};
			zoomChanged(ds.scale);
		}
	},
	afterConfigureGraph() {
		for (const graph of [app.graph, ...(app.graph?.subgraphs?.values?.() ?? [])]) for (const node of graph?._nodes ?? []) if (node.type === NODE_CLASS) dropFilenameInput(node);
		for (const node of app.canvas?.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntfe) sync(node);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this.properties[PROPERTY] = { ...this.properties[PROPERTY], colors: defaultColors() }; // a new node's; a loaded one's are its own (onConfigure)
			this._ntfe = createBlock(this);
			const st = this._ntfe;
			const widget = this.addDOMWidget("nexustools_video_frame_extractor", "div", st.wrapper, { serialize: false, hideOnZoom: false });
			widget.serialize = false;
			// classic: the element gets the widget's height less its margin above and below
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), (st.content.offsetHeight || 120) + 2 * (widget.margin ?? 10)];
			widget.computeLayoutSize = () => ({ minHeight: st.content.offsetHeight || 120, minWidth: MIN_W });
			this.size = [Math.max(this.size?.[0] ?? 0, DEFAULT_W), this.size?.[1] ?? 200]; // a saved node then takes its own (configure)
			render(this);
			st.observer = new ResizeObserver(() => this._ntfe && fit(this)); // laid out, a thumbnail loaded, a row wrapped
			st.observer.observe(st.content);
			sync(this);
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function (info) {
			const r = onConfigure?.apply(this, arguments);
			// configure only puts back the properties it was saved with: a node saved before it had colors of its own keeps the ones it was shown with
			if (!info?.properties?.[PROPERTY]?.colors) delete this.properties[PROPERTY]?.colors;
			if (this._ntfe) {
				render(this);
				sync(this);
			}
			return r;
		};

		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			sync(this);
			return r;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			const st = this._ntfe;
			if (st) {
				closeSettingsPanel(this);
				st.unfollow?.();
				st.observer.disconnect();
				st.sourceToken++;
				for (const t of st.thumbs.values()) clearTimeout(t.timer);
				this._ntfe = null;
			}
			return onRemoved?.apply(this, arguments);
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};
	},
});
