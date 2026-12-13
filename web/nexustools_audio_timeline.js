import { app } from "../../scripts/app.js";
import { drawRegionPeaks } from "./nexustools_peaks_draw.js";
import { createScrub } from "./nexustools_save_video_scrub.js";
import { LOAD_AUDIO_WAVEFORM_COLOR_EVENT, SETTING_IDS, getNexusToolsSetting, nexusToolsSettingFactory, restoreFactoryWaveformColor } from "./nexustools_settings.js";
import { ACCENT } from "./nexustools_settings_panel.js";
import { formatTime, vueNodesEnabled } from "./nexustools_ui_utils.js";
import { MIN_REGION_SEC, attachWaveform, clickPlayStart, resizeRegion } from "./nexustools_waveform_core.js";

// The waveform of the AUDIO nodes -- Load Audio, Preview Audio, Save Audio - NexusTools: one canvas, one drawing, one pointer, one playback
// rule. A node keeps what is its own (where its audio comes from, its widgets, Pause | Pass and Continue, its saving) and hands this module
// its state object `st` (playhead, loop, the waveform controller `ctl`, scrub, zoom) plus callbacks; nothing here knows a node class.
//
//   * the canvas: at least WAVE_MIN_H tall, it takes the height its node gives it (flex-basis 0: the backing store's own height never
//     counts as content -- Vue measures a node's min content height); painted by paintWaveform: the peaks scaled to their loudest, the
//     regions in the waveform color (the selected one stronger), their grips, the playhead and its triangle (nexustools_peaks_draw.js).
//   * the color: the node's own, else the global Waveform Color (SETTING_IDS.loadAudioWaveformColor, its id unchanged), followed live
//     (onWaveformColor).
//   * the pointer: the NexusTools waveform core (nexustools_waveform_core.js) with REGION_CAPS (regions) or PLAYER_CAPS (none: a click
//     plays / pauses, the triangle moves the playhead, heard: createScrub).
//   * playback: an <audio> the node owns, driven by playbackStep on a timer (rAF stops in a hidden tab, a playing audio does not): Play
//     covers what the output holds -- in FULL the whole source, in TRIM / MERGE the regions' span (all of the audio without a region);
//     outside the regions what the output holds is heard -- silence in FULL / TRIM (muted, unless the node keeps that audio), nothing in
//     MERGE (the gap skipped). A click in a region plays from it (clickPlayStart), or goes there while playing. Loop starts that again at
//     its end -- in FULL the selected region alone when one is; in TRIM / MERGE one region alone only after a double click on it
//     (st.regionLoop), a click giving back the whole result.
//   * the controls a node shows: Play, Loop, FULL | TRIM | MERGE and Reset (the eraser), painted by paintControls.
//   * the regions a node keeps in its hidden `regions` widget (JSON seconds, on the timeline of the audio it shows): an edit writes back only
//     what it changed (savedRegions, editedRegions, regionsInfo). When a DIFFERENT audio arrives, Keep Regions decides (regionsForAudio): off
//     (the default) they go; on, they stay at their saved seconds -- shown cut at the new end, those wholly past it kept but holding no sample
//     (the backend does the same).

export const WAVE_MIN_H = 90;
export const ROW_H = 22;
export const PAD = 6;
export const COLORS = Object.freeze({ bg: "#1b1b1b", wave: "#5a5a5a", playhead: "#ffffff", text: "#e6e6e6", dim: "#8a8a8a", error: "#ff6b6b", warn: "#e0a040" });
export const FONT = "'Segoe UI', system-ui, sans-serif";
export const TIMELINE_MODES = ["full", "trim", "merge"];
export const MODE_TITLES = {
	full: "FULL: the source timeline, silent outside the regions",
	trim: "TRIM: from the first region's start to the last region's end (the gaps between kept, silent)",
	merge: "MERGE: the regions end to end (the gaps between removed)",
};
// A region end at the waveform's end means the end of the source, whatever its exact length (the browser decodes at a lower rate): clamped
// to the source by the backend (nodes/audio_regions.py selection_samples) and on the waveform.
export const END_OF_SOURCE = 1e7;
export const ERASER_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21l-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21"/><path d="M22 21H7"/><path d="M5 11l9 9"/></svg>';
export const LOOP_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>';
// any number of regions / no region at all (a player)
export const REGION_CAPS = Object.freeze({ maxRegions: Infinity });
export const PLAYER_CAPS = Object.freeze({ maxRegions: 0, allowRegionCreate: false, allowRegionMove: false, allowRegionResize: false, allowRegionDelete: false });

// from the first region's start to the last region's end; no region: the whole source
export const spanOf = (regions, d) => (regions.length ? [regions[0].start, regions.at(-1).end] : [0, d]);
// what the output will last, in seconds (nodes/audio_regions.py: FULL the source, TRIM the span, MERGE the regions end to end)
export function emittedSeconds(regions, mode, d) {
	if (!regions.length || mode === "full") return d;
	if (mode === "trim") return regions.at(-1).end - regions[0].start;
	return regions.reduce((sum, r) => sum + r.end - r.start, 0);
}

// --- the `regions` widget ------------------------------------------------------------------------------------------------------------------

// The saved regions (the widget's value) against an audio of `d` seconds: { shown: [{ start, end, saved }] cut at its end, beyond: the
// saved ones wholly past it } -- or null when the value holds no valid list (the run refuses it; Reset clears it). Nothing is written.
export function savedRegions(value, d) {
	let raw;
	try {
		raw = JSON.parse(value ?? "[]");
	} catch {
		return null;
	}
	if (!Array.isArray(raw) || !raw.every((r) => Number.isFinite(r?.start) && Number.isFinite(r?.end) && r.start >= 0 && r.end > r.start)) return null;
	const sorted = [...raw].sort((a, b) => a.start - b.start);
	if (sorted.some((r, i) => i > 0 && r.start < sorted[i - 1].end)) return null; // overlapping: refused by the run too
	return { shown: sorted.filter((r) => r.start < d).map((r) => ({ start: r.start, end: Math.min(r.end, d), saved: r })), beyond: sorted.filter((r) => r.start >= d) };
}
export const shownRegions = (value, d) => (savedRegions(value, d)?.shown ?? []).map(({ start, end }) => ({ start, end }));

// The widget's new value for the regions as edited on the waveform, to the microsecond (an end at the waveform's end: END_OF_SOURCE, as
// Load Audio writes it). What the edit did not change stays exactly as saved, and the regions past the end stay.
export function editedRegions(value, edited, d) {
	const { shown, beyond } = savedRegions(value, d) ?? { shown: [], beyond: [] };
	const round = (t) => Math.round(t * 1e6) / 1e6;
	const same = (a, b) => Math.abs(a.start - b.start) < 1e-9 && Math.abs(a.end - b.end) < 1e-9;
	const kept = edited.map((r) => shown.find((s) => same(s, r))?.saved ?? { start: r.start <= 0 ? 0 : round(r.start), end: r.end >= d ? END_OF_SOURCE : round(r.end) });
	return JSON.stringify([...kept, ...beyond].map(({ start, end }) => ({ start, end })));
}

// What the next Run / Continue will do with the regions, beside Start / End: ["2 regions → 1.300 s", warning?]; nothing while no region is
// inside the audio (the run says what is wrong).
export function regionsInfo(value, mode, d) {
	const saved = savedRegions(value, d);
	if (!saved) return ["Regions unreadable: the run will refuse them. Reset them.", true];
	const { shown, beyond } = saved;
	if (!shown.length) return ["", false];
	const past = beyond.length ? ` · ${beyond.length} past the end` : "";
	return [`${shown.length} region${shown.length > 1 ? "s" : ""} → ${emittedSeconds(shown, mode, d).toFixed(3)} s${past}`, false];
}

// --- Keep Regions (Load / Preview / Save Audio) ------------------------------------------------------------------------------------------
// Per node, saved with the workflow: node.properties[KEEP_REGIONS_PROPERTY] (true: on; absent or false: off) and the identity of the audio its
// regions were made on (REGIONS_AUDIO_PROPERTY). A workflow saved before Keep Regions has neither: its regions stay until a different audio comes.
export const KEEP_REGIONS_PROPERTY = "nexustoolsKeepRegions";
export const REGIONS_AUDIO_PROPERTY = "nexustoolsRegionsAudio";
export const keepRegions = (node) => node.properties?.[KEEP_REGIONS_PROPERTY] === true;

// An audio's identity: its duration and the peaks its waveform is drawn from (already decoded or sent for drawing: no extra pass over the
// samples). The same audio again -- a Run that recomputed it, a cached result sent again -- gives the same peaks; another one practically never.
export function audioIdentity(peaks, duration) {
	let h = 2166136261;
	for (const byte of new Uint8Array(Float32Array.from(peaks).buffer)) h = Math.imul(h ^ byte, 16777619);
	return `${Math.round(duration * 1e4)}:${peaks.length}:${(h >>> 0).toString(16)}`;
}

// A different audio replaces the one the regions were made on: Keep Regions off -> clear() (the node's own Reset: the regions widget emptied,
// one change) and no selection; on -> nothing changes (the regions stay at their saved seconds, the selection stays). -> true when cleared
export function dropRegions(node, st, clear) {
	if (keepRegions(node)) return false;
	if (st.ctl) st.ctl.selected = null;
	clear();
	return true;
}

// The node's source itself changed (another file chosen, a link to another node): dropRegions, and the identity is forgotten -- the next
// run's audio is that source's, adopted as it comes (a known file previewed before the run is decoded by the browser, the run's copy by
// ComfyUI: their peaks differ a little, so they are never compared). -> true when cleared
export function newSource(node, st, clear) {
	if (node.properties) delete node.properties[REGIONS_AUDIO_PROPERTY];
	return dropRegions(node, st, clear);
}

// What a RUN gave the node (Preview / Save Audio, Load Audio's linked AUDIO): call it once `identity` (audioIdentity) is known. The same
// audio, or the first one a node knows (new, saved before Keep Regions, or just after newSource): nothing changes; another one: dropRegions.
// -> true when cleared
export function regionsForAudio(node, st, identity, clear) {
	const properties = (node.properties ??= {});
	const before = properties[REGIONS_AUDIO_PROPERTY];
	if (before === identity) return false;
	properties[REGIONS_AUDIO_PROPERTY] = identity;
	return before !== undefined && dropRegions(node, st, clear);
}

export const waveformColor = (own) => own ?? getNexusToolsSetting(SETTING_IDS.loadAudioWaveformColor);
// A Load Audio or Save Audio ⚙ panel's Factory reset: the shared Waveform Color back to the factory one at once (saved; the panel's Save is
// not needed). The panel then gives its node back to it, saved too.
export async function factoryResetSharedColor() {
	if (waveformColor(null) !== nexusToolsSettingFactory(SETTING_IDS.loadAudioWaveformColor)) await restoreFactoryWaveformColor();
}
export const onWaveformColor = (repaint) => window.addEventListener(LOAD_AUDIO_WAVEFORM_COLOR_EVENT, repaint);
// under the waveform color of Load Audio's, Preview Audio's and Save Audio's ⚙ panels (colorChoice)
export const WAVEFORM_HINT = "Global: Settings › NexusTools › Load Audio › Waveform Color, followed live. Pick a color in the swatch to give this node its own.";
export function peaksGain(peaks) {
	let max = 0;
	for (const v of peaks) if (v > max) max = v;
	return max > 1e-4 ? 1 / max : 1;
}

export function waveCanvas() {
	const canvas = document.createElement("canvas");
	canvas.style.cssText = `display:block;width:100%;flex:1 1 0;min-height:${WAVE_MIN_H}px;border-radius:3px;touch-action:none;cursor:crosshair;`;
	return canvas;
}

// The block around a canvas and its rows: the same background, padding and gaps on every node; `rows` of ROW_H each.
export function blockStyle(rows) {
	return `display:flex;flex-direction:column;gap:${PAD}px;width:100%;height:100%;min-height:${blockHeight(rows)}px;box-sizing:border-box;padding:${PAD}px;background:#111;border-radius:4px;overflow:hidden;font:11px ${FONT};color:${COLORS.text};`;
}
export const blockHeight = (rows) => WAVE_MIN_H + ROW_H * rows + PAD * (rows + 2);
export const rowStyle = (gap = 4) => `display:flex;align-items:center;gap:${gap}px;height:${ROW_H}px;flex:none;white-space:nowrap;overflow:hidden;`;

// o: { peaks | null, gain, duration, regions ([] none, null unknown), selected, locked, color, playhead | null, message, error }
// The backing store follows the canvas size and the graph zoom; without peaks (null), the message alone. Peaks known to be none ([], a
// video without audio): a flat line, the regions and the playhead, the message over them.
export function paintWaveform(canvas, o) {
	const w = canvas.clientWidth;
	const h = canvas.clientHeight;
	if (!w || !h) return; // not laid out (collapsed, hidden tab): the ResizeObserver paints it once it is
	const s = (window.devicePixelRatio || 1) * Math.max(1, app.canvas?.ds?.scale || 1);
	const pw = Math.round(w * s);
	const ph = Math.round(h * s);
	if (canvas.width !== pw) canvas.width = pw;
	if (canvas.height !== ph) canvas.height = ph;
	const ctx = canvas.getContext("2d");
	ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
	ctx.fillStyle = COLORS.bg;
	ctx.fillRect(0, 0, w, h);
	if (o.peaks && o.duration) {
		drawRegionPeaks(ctx, w, h, { peaks: o.peaks, gain: o.gain ?? 1, duration: o.duration, regions: o.regions, selected: o.selected, locked: !!o.locked,
			color: o.color, wave: COLORS.wave, playheadColor: COLORS.playhead, playhead: o.playhead });
		if (o.peaks.length) return;
	}
	if (!o.message) return;
	ctx.fillStyle = o.error ? COLORS.error : COLORS.dim;
	ctx.font = `11px ${FONT}`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(o.message, w / 2, h / 2, w - 12);
}

// A node's onResize: on the classic canvas the block keeps its height (a taller node would only add empty space below it) and the node its
// minimum width; Vue Nodes lay the node out themselves and give the waveform the height left.
export function pinClassicSize(node, size) {
	if (app.configuringGraph || !size || vueNodesEnabled(app)) return;
	const normal = node.computeSize();
	if (size[0] < normal[0]) size[0] = normal[0];
	size[1] = normal[1];
}

// A graph zoom changes the backing-store sharpness but fires no ResizeObserver: true when the node should repaint.
export function zoomChanged(st) {
	const zoom = Math.max(1, app.canvas?.ds?.scale || 1);
	if (zoom === st.zoom) return false;
	st.zoom = zoom;
	return true;
}

// --- controls -----------------------------------------------------------------------------------------------------------------------------

const BUTTON = `flex:none;height:20px;padding:0 4px;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};cursor:pointer;font:10px ${FONT};display:inline-flex;align-items:center;justify-content:center;`;

// a button that never starts a node drag
export function button(content, title, css = "") {
	const b = document.createElement("button");
	b.type = "button";
	b.title = title;
	b.textContent = content;
	b.style.cssText = BUTTON + css;
	b.addEventListener("pointerdown", (e) => e.stopPropagation());
	return b;
}
export const playButton = (title) => button("▶", title, "width:28px;padding:0;");
// Standard / Advanced (Load Audio, Load Video, Save Video): one toggle two rows tall, STD over ADV, the current half lit
// (paintModeToggle); a click anywhere on it switches. The node gives its click and tooltip; besideToggle places it.
export function modeToggle() {
	const b = button("", "", `flex-direction:column;width:36px;height:${ROW_H * 2}px;padding:0;overflow:hidden;font-weight:600;`);
	for (const text of ["STD", "ADV"]) {
		const half = document.createElement("span");
		half.textContent = text;
		half.style.cssText = "flex:1 1 0;align-self:stretch;display:flex;align-items:center;justify-content:center;";
		b.append(half);
	}
	return b;
}
export function paintModeToggle(b, advanced, color) {
	[...b.children].forEach((half, i) => {
		const on = (i === 1) === advanced;
		half.style.background = on ? color : "transparent";
		half.style.color = on ? "#111" : COLORS.dim;
	});
}
// Standard / Advanced of the video nodes: Standard over Advanced, one width, no gap, the current mode lit in the color given
// (paintModeSelector: the NexusTools Default Color); a click on the other one calls pick(mode), on the lit one nothing. besideToggle centres it beside the Start / End and
// Outside regions rows. -> { el, buttons: { standard, advanced } }
export function modeSelector(pick) {
	const el = document.createElement("span");
	el.style.cssText = "display:inline-flex;flex-direction:column;min-width:72px;";
	const buttons = {};
	for (const [mode, text, css] of [["standard", "Standard", "border-radius:4px 4px 0 0;"], ["advanced", "Advanced", "border-radius:0 0 4px 4px;border-top:0;"]]) {
		const b = button(text, "", `${css}padding:0 10px;font-size:11px;font-weight:600;`);
		b.addEventListener("click", () => b.dataset.on !== "1" && pick(mode));
		buttons[mode] = b;
		el.append(b);
	}
	return { el, buttons };
}
export function paintModeSelector({ buttons }, mode, color) {
	for (const [m, b] of Object.entries(buttons)) {
		const on = m === mode;
		b.dataset.on = on ? "1" : "";
		Object.assign(b.style, { background: on ? color : "#2a2a2a", borderColor: on ? color : "#3a3a3a", color: on ? "#111" : COLORS.dim, cursor: on ? "default" : "pointer" });
	}
}
// A video node's playhead on its buttons' row, centred between Reset and the buttons at the right (`before`: the first of them), while the
// row holds it; else first on its centred information `line`. The node asks again when the row's width, the playhead's length or a button
// shown changes.
export function placePlayhead(bar, line, time, before) {
	const others = [...bar.children].filter((e) => e !== time);
	const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
	const width = (e) => e.getBoundingClientRect().width / (bar.getBoundingClientRect().width / bar.offsetWidth || 1); // unzoomed, to the sub-pixel
	const fits = others.reduce((w, e) => w + width(e) + gap, width(time)) <= bar.clientWidth;
	if (fits && time.parentElement !== bar) bar.insertBefore(time, before);
	else if (!fits && time.parentElement !== line) line.prepend(time);
	time.style.margin = fits ? "0 auto" : "";
	before.style.marginLeft = fits ? "" : "auto";
}
// Two rows with the toggle at their right, centred across both
export function besideToggle(top, bottom, toggle) {
	const el = document.createElement("div");
	el.style.cssText = `display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:6px;row-gap:${PAD}px;align-items:center;flex:none;`;
	top.style.gridArea = "1 / 1";
	bottom.style.gridArea = "2 / 1";
	toggle.style.gridArea = "1 / 2 / 3 / 3";
	el.append(top, bottom, toggle);
	return el;
}
// "Stereo · 44.1 kHz": the info line of Load / Preview / Save Audio (what is not known is left out)
export const audioLabel = (channels, rate) =>
	[channels === 1 ? "Mono" : channels === 2 ? "Stereo" : channels ? `${channels} ch` : "", rate ? `${Number((rate / 1000).toFixed(2))} kHz` : ""].filter(Boolean).join(" · ");
export function iconButton(svg, title) {
	const b = button("", title, "width:22px;padding:0;");
	b.innerHTML = svg;
	return b;
}

// The video players (Load Video, Save Video): one width, one minimum picture height (object-fit: contain -- never cropped or stretched), one
// set of icons. VIDEO_MIN_W holds Save Video's whole row of buttons (Play, Loop, Mute, FULL | TRIM | MERGE, Reset, Open, Download,
// Fullscreen; Save Video adds its Save word) with its playhead ("▼ 0:00.000": 53 px), and Load Video's Start / End row beside its Standard / Advanced button, with
// the block's padding and the node's margins (Nodes 2.0's, 4 px wider than Classic's). A longer playhead goes to the information line.
export const VIDEO_MIN_W = 414;
// Load / Preview / Save Audio's one width: the buttons' row with Save Audio's Save (306 px), and Start / End, "2 regions → 1.300 s" and
// Load Audio's ADV on one row, with the block's padding and the node's margins
export const AUDIO_MIN_W = 350;
export const VIDEO_PREVIEW_H = 142;
export const DOWNLOAD_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
// the Speaker's Continue triangle: Preview Audio's Continue, the Voice Changer's Update output
export const CONTINUE_ICON_SVG = '<svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><path d="M1 0.6 8.2 5 1 9.4Z" fill="currentColor"/></svg>';
export const FULLSCREEN_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V3h6"/><path d="M21 9V3h-6"/><path d="M3 15v6h6"/><path d="M21 15v6h-6"/></svg>';
const SOUND_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const MUTED_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
// The preview's sound on / off: the button's own state (b.soundOn), applied as the volume (1 / 0) -- never `muted`, which Play and the
// regions' gaps drive --, never an output or a file. `audible()` false: the node silences the preview there itself (Load Video's Replace +
// Audio Mute regions): volume 0, the button unchanged; b.apply() sets the volume again when that changes.
export function muteButton(media, audible = () => true) {
	const b = iconButton(SOUND_ICON_SVG, "Sound on / off (the preview only: the outputs and the saved file keep their audio)");
	b.soundOn = true;
	b.apply = () => (media.volume = b.soundOn && audible() ? 1 : 0);
	b.addEventListener("click", () => {
		b.soundOn = !b.soundOn;
		b.innerHTML = b.soundOn ? SOUND_ICON_SVG : MUTED_ICON_SVG;
		b.apply();
	});
	return b;
}
// FULL | TRIM | MERGE as one segmented control: { el, buttons }
export function modeControl(pick) {
	const el = document.createElement("span");
	el.style.cssText = "flex:none;display:inline-flex;";
	const buttons = {};
	TIMELINE_MODES.forEach((mode, i) => {
		const b = button(mode.toUpperCase(), MODE_TITLES[mode], i === 0 ? "border-radius:4px 0 0 4px;" : i === 2 ? "border-radius:0 4px 4px 0;border-left:0;" : "border-radius:0;border-left:0;");
		b.dataset.mode = mode;
		b.addEventListener("click", () => pick(mode));
		buttons[mode] = b;
		el.appendChild(b);
	});
	return { el, buttons };
}
// --- Start / End of the selected region (Load / Save Audio, Load / Save Video) ---------------------------------------------------------------
// The Mixer's and the Voice Changer's numeric editor (nexustools_mixer.js infoRow / commitRegionField), shown as the time line is (formatTime:
// "0:03.719", up to "59:59.999" in its width) and typed that way or in seconds ("12.5", ".5", "1,5"); Enter applies (and keeps the field),
// Escape restores, leaving the field applies; a value past a neighbour or the media's end is clamped there (amber border, said in its
// tooltip), Start at or past End (and End before Start) is refused (red border): the regions never change for an invalid edit. The edit is
// the waveform's own resize (resizeRegion), committed as a drag is: the other edge and the other regions stay as stored (a field whose text
// did not change writes nothing). No region selected (or not editable): both fields empty and disabled.
const SECONDS_RE = /^(\d+([.,]\d*)?|[.,]\d+)$/;
// "75.5", "1:15.5" or "1:01:15.5" -> seconds; else null
export const parseTime = (text) => {
	const parts = String(text).trim().split(":");
	if (parts.length > 3 || !parts.every((p, i) => (i === parts.length - 1 ? SECONDS_RE.test(p) : /^\d+$/.test(p)))) return null;
	return parts.reduce((t, p) => t * 60 + Number(p.replace(",", ".")), 0);
};
// `ms` written the way `like` is (a time text: "0:08.754", "1:00:08.754" or seconds "8.75"): its separator and its number of decimals (at
// most 3); a clock is m:ss under an hour and h:mm:ss from one hour, as formatTime
const timeLike = (like, ms) => {
	const [, sep = ".", digits = ""] = /([.,])(\d*)$/.exec(like) ?? [];
	const decimals = Math.min(digits.length, 3);
	const s = Math.floor(ms / 1000);
	const pad = (n) => String(n).padStart(2, "0");
	const clock = !like.includes(":") ? `${s}` : s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
	return decimals ? `${clock}${sep}${String(ms % 1000).padStart(3, "0").slice(0, decimals)}` : clock;
};
// One ArrowUp (dir 1) / ArrowDown (-1) of a time field: the digit right after the caret is the step (".|754" 100 ms, ".7|54" 10 ms, ".75|4"
// 1 ms, the end: the last decimal's), anywhere before the decimals or a selection (the focus selects all) 1 s; never below 0.
// -> { ms, text } in the field's own shape, or null (not a time)
export function stepTimeText(text, start, end, dir) {
	const t = parseTime(text);
	if (t === null) return null;
	const dot = text.search(/[.,]/);
	const digit = start === end && dot >= 0 && start > dot ? Math.min(start - dot, text.length - dot - 1, 3) : 0;
	const ms = Math.max(0, Math.round(t * 1000) + dir * (digit ? 10 ** (3 - digit) : 1000));
	return { ms, text: timeLike(text, ms) };
}
// A Start / End field, live: ArrowUp / ArrowDown, and the wheel while the field has the focus, step it (stepTimeText) with the caret kept on
// its digit; every valid text is shown on the region at once, as a drag shows it: preview(text) -> the seconds the region's edge took there
// (clamped at a neighbour or the end), or null (refused: nothing moves). The field's Enter / blur still commits, its Escape still cancels.
// `format(seconds)`: the field's own writing of a step (default: the shape of its text).
export function liveTimeField(input, preview, format) {
	const nudge = (dir) => {
		const { value: old, selectionStart: start, selectionEnd: end } = input;
		const next = !input.disabled && !input.readOnly && stepTimeText(old, start, end, dir);
		if (!next) return;
		const write = format ?? ((sec) => timeLike(old, Math.round(sec * 1000)));
		const took = preview(write(next.ms / 1000));
		if (took === null) return;
		input.value = write(took);
		const at = (p) => (p === 0 ? 0 : Math.max(0, input.value.length - (old.length - p))); // the same digit, counted from the end
		input.setSelectionRange(at(start), at(end));
	};
	input.dataset.captureWheel = "true"; // the frontend leaves the wheel to a focused field (else it zooms the canvas)
	input.addEventListener("input", () => preview(input.value));
	input.addEventListener("keydown", (e) => {
		if ((e.key !== "ArrowUp" && e.key !== "ArrowDown") || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
		e.preventDefault();
		nudge(e.key === "ArrowUp" ? 1 : -1);
	});
	input.addEventListener("wheel", (e) => {
		if (document.activeElement !== input || !e.deltaY) return;
		e.preventDefault();
		e.stopPropagation(); // the field's, never the canvas's zoom
		nudge(e.deltaY < 0 ? 1 : -1);
	}, { passive: false });
}
// The playhead's time as a field after its glyph ("▼ "), in the node's `el` (Load / Preview / Save Audio, Load / Save Video, the Mixer's
// and the Voice Changer's strips), looking like the text it was: typed or stepped (liveTimeField), it moves the playhead as its triangle
// does, heard -- o.seek(t) -> the seconds it went to (where the triangle can go) --, written by o.format(seconds); Enter and leaving the
// field end the move (o.end()), Escape takes it back to o.now() at the focus. Never a region, never the workflow. -> show(text): the playhead as the node writes it (""
// hides it); a focused field is left alone.
export function playheadField(el, glyph, o) {
	const input = document.createElement("input");
	input.type = "text";
	input.inputMode = "decimal";
	input.spellcheck = false;
	input.autocomplete = "off";
	input.title = "Playhead: type a time or step it with ↑ / ↓ or the wheel (the digit after the cursor: 1 s, 100 / 10 / 1 ms). Escape: back";
	// pointer-events: the Mixer's and the Voice Changer's control rows let the pointer through to the canvas, each control takes it back
	input.style.cssText = "pointer-events:auto;field-sizing:content;box-sizing:content-box;min-width:4ch;height:14px;margin:0;padding:0 2px;border:1px solid transparent;border-radius:3px;background:transparent;color:inherit;font:inherit;font-variant-numeric:tabular-nums;text-align:inherit;outline:none;";
	const mark = document.createElement("span");
	mark.textContent = glyph;
	let from = 0; // where Escape goes back to: the playhead at the focus or the last Enter
	let moved = false;
	for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) input.addEventListener(type, (e) => e.stopPropagation()); // never a node drag
	input.addEventListener("focus", () => {
		from = o.now();
		moved = false;
		input.style.borderColor = EDIT_BORDER.idle;
		input.select();
	});
	input.addEventListener("keydown", (e) => {
		e.stopPropagation(); // its keys are never the graph's
		if (e.key === "Enter") {
			e.preventDefault();
			o.end();
			from = o.now();
			moved = false;
			input.select();
		} else if (e.key === "Escape") {
			e.preventDefault();
			if (moved) o.seek(from);
			input.blur();
		}
	});
	for (const type of ["keyup", "keypress"]) input.addEventListener(type, (e) => e.stopPropagation());
	input.addEventListener("blur", () => {
		input.style.borderColor = "transparent";
		o.end();
	});
	liveTimeField(input, (text) => {
		const t = parseTime(text);
		if (t === null) return null;
		moved = true;
		return o.seek(t);
	}, o.format);
	Object.assign(el.style, { display: "inline-flex", alignItems: "center", justifyContent: "flex-end" });
	el.replaceChildren(mark, input);
	return (text) => {
		mark.hidden = input.hidden = !text;
		if (document.activeElement !== input && input.value !== text) input.value = text;
	};
}
const EDIT_BORDER = { idle: "#3d4148", refused: "#ff6b6b", clamped: "#ffc857" }; // the Speaker's editor colors
const FIELD_W = 52; // "59:59.999" in 10 px tabular figures, its padding and border

// One numeric edit of region `index` -> { regions, clamped (the note when the value was moved onto a neighbour or the end) } or { note } refused
export function regionFieldEdit(regions, index, which, text, duration) {
	const r = regions[index];
	if (!r) return { note: "No region selected" };
	const typed = parseTime(text);
	if (typed === null || !Number.isFinite(typed)) return { note: "Enter a time: 1:05.250 or 65.25 (seconds)" };
	const t = Math.round(typed * 1e6) / 1e6;
	if (which === "start" ? t > r.end - MIN_REGION_SEC : t < r.start + MIN_REGION_SEC) return { note: which === "start" ? "Start must be before End" : "End must be after Start" };
	const next = resizeRegion(regions, index, which, t, duration);
	const clamped = next[index][which] !== t ? (which === "start" ? (next[index].start === 0 ? "Start clamped to 0" : "Start clamped: the region before is in the way") : next[index].end === duration ? "End clamped to the end of the media" : "End clamped: the region after is in the way") : null;
	return { regions: next, clamped };
}

// The row: Start, End, then whatever the node appends (its regions' line). -> { row, paint() }
function regionFields(st, o, ready) {
	const row = document.createElement("div");
	row.style.cssText = rowStyle(4) + "font-variant-numeric:tabular-nums;";
	const inputs = {};
	const flash = (input, color, note) => {
		input.style.borderColor = color;
		input.title = note;
		input.dataset.flash = "1";
		clearTimeout(input._flash);
		input._flash = setTimeout(() => ((input.style.borderColor = EDIT_BORDER.idle), (input.dataset.flash = ""), o.redraw()), 1500);
	};
	// the typed region shown before its commit, as a drag shows it (liveTimeField); dropped: the stored regions shown again
	const drop = () => {
		if (!st.ctl?.preview) return;
		st.ctl.preview = null;
		o.redraw();
	};
	const preview = (which, text) => {
		const edit = regionFieldEdit(o.regions(), st.ctl?.selected ?? -1, which, text, o.duration());
		if (!edit.regions) return null;
		st.ctl.preview = edit.regions;
		o.redraw();
		return edit.regions[st.ctl.selected][which];
	};
	const commit = (which) => {
		const input = inputs[which];
		const text = input.value; // a blurred field is repainted by drop()
		drop();
		if (input.disabled || text === input.dataset.shown) return;
		const edit = regionFieldEdit(o.regions(), st.ctl?.selected ?? -1, which, text, o.duration());
		if (!edit.regions) {
			input.value = input.dataset.shown ?? ""; // the region as it is
			return flash(input, EDIT_BORDER.refused, edit.note);
		}
		if (edit.clamped) flash(input, EDIT_BORDER.clamped, edit.clamped);
		o.commit(edit.regions);
		input.value = input.dataset.shown; // the stored region (the redraw leaves a focused field alone)
	};
	for (const which of ["start", "end"]) {
		const input = document.createElement("input");
		input.type = "text";
		input.inputMode = "decimal";
		input.spellcheck = false;
		input.autocomplete = "off";
		input.dataset.nexustoolsRegion = which;
		input.style.cssText = `flex:none;box-sizing:border-box;width:${FIELD_W}px;height:18px;padding:0 3px;border:1px solid ${EDIT_BORDER.idle};border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};font-variant-numeric:tabular-nums;text-align:right;outline:none;`;
		for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) input.addEventListener(type, (e) => e.stopPropagation()); // never a node drag
		input.addEventListener("focus", () => input.select());
		input.addEventListener("keydown", (e) => {
			e.stopPropagation(); // its keys are never the graph's (nor the waveform's Delete)
			if (e.key === "Enter") {
				e.preventDefault();
				commit(which);
				input.select();
			} else if (e.key === "Escape") {
				e.preventDefault();
				drop();
				input.value = input.dataset.shown ?? "";
				input.blur();
			}
		});
		for (const type of ["keyup", "keypress"]) input.addEventListener(type, (e) => e.stopPropagation());
		input.addEventListener("blur", () => commit(which));
		liveTimeField(input, (text) => preview(which, text));
		const label = document.createElement("span");
		label.textContent = which === "start" ? "Start" : "End";
		label.style.cssText = "flex:none;";
		row.append(label, input);
		inputs[which] = input;
	}
	const paint = () => {
		const editable = ready() && o.editable();
		const region = editable ? (st.ctl?.preview ?? o.regions())[st.ctl?.selected ?? -1] : null;
		for (const [which, input] of Object.entries(inputs)) {
			input.disabled = !region;
			input.style.opacity = region ? "" : "0.5";
			const text = region ? formatTime(region[which]) : "";
			if (document.activeElement !== input && input.value !== text) input.value = text;
			input.dataset.shown = text;
			if (!input.dataset.flash) input.title = region ? `Region ${which}: ${region[which]} s. Type 1:05.250 or 65.25 (Enter: apply, Escape: cancel)` : editable ? "Select a region on the waveform" : "";
		}
	};
	return { row, paint };
}

// --- video regions (Load Video, Save Video): FULL's Outside regions choices and the picture outside the regions ---------------------------

// [value, label, title] of FULL's choices for what lies outside the regions (nodes/video_regions.py)
export const OUTSIDE_CHOICES = Object.freeze({
	outside_video: [["black", "Black", "Video outside the regions: black frames"], ["keep", "Keep", "Video outside the regions: the source's frames"]],
	outside_audio: [["mute", "Mute", "Audio outside the regions: silence"], ["keep", "Keep", "Audio outside the regions: the source's sound"]],
});
export const outsideValue = (name, value) => (value === "keep" ? "keep" : OUTSIDE_CHOICES[name][0][0]);

// The Outside regions row (FULL with a region): Video Black | Keep, Audio Mute | Keep -- pick(name, value) on a click.
// -> { row, buttons: { outside_video: { black, keep }, outside_audio: { mute, keep } } }
export function outsideRow(pick) {
	const row = document.createElement("div");
	row.style.cssText = rowStyle(4); // fits a 320 px node
	row.title = "FULL keeps the video's length. Outside the regions: Video Black or Keep, Audio Mute or Keep (Keep + Keep = the source, to compare)";
	const label = (text) => {
		const span = document.createElement("span");
		span.textContent = text;
		span.style.cssText = `flex:none;color:${COLORS.dim};`;
		return span;
	};
	const buttons = {};
	row.append(label("Outside regions"));
	for (const [name, text] of [["outside_video", "Video"], ["outside_audio", "Audio"]]) {
		const el = document.createElement("span");
		el.style.cssText = "flex:none;display:inline-flex;";
		buttons[name] = {};
		OUTSIDE_CHOICES[name].forEach(([value, caption, title], i) => {
			const b = button(caption, title, i === 0 ? "border-radius:4px 0 0 4px;" : "border-radius:0 4px 4px 0;border-left:0;");
			b.addEventListener("click", () => pick(name, value));
			buttons[name][value] = b;
			el.appendChild(b);
		});
		row.append(label(text), el);
	}
	return { row, buttons };
}

// Shown (its place kept while hidden: what is under it never moves), and the values it holds lit in the color given.
export function paintOutsideRow({ row, buttons }, shown, values, color) {
	row.style.visibility = shown ? "" : "hidden";
	for (const [name, b] of Object.entries(buttons)) paintControls({ color, modeButtons: b, mode: values[name] });
}

// The output's picture at `t` is black: outside the regions, except in FULL with Video Keep (MERGE: not in the output). The media's clock
// rounds a start a hair early, and a stop at an end overshoots it by a few ms.
export const pictureBlack = (regions, t, mode, outsideVideo) =>
	regions.length > 0 && !(mode === "full" && outsideVideo === "keep") && !regions.some((r) => t >= r.start - 1e-3 && t < r.end + 0.05);

// The black put over a video player where the output has no picture
export function blackout() {
	const el = document.createElement("div");
	el.style.cssText = `position:absolute;inset:0;display:none;align-items:flex-end;justify-content:center;padding-bottom:6px;background:#000;color:${COLORS.dim};pointer-events:none;`;
	el.textContent = "Outside the regions";
	return el;
}

// the active mode, an active Loop and Keep Regions on in `color` (createWaveform: the NexusTools Default Color); Reset dimmed while there is nothing to clear
export function paintControls({ color, modeButtons, mode, loopBtn, loop, keepBtn, keep, resetBtn, resetDisabled }) {
	const paint = (b, on) => {
		b.style.background = on ? color : "#222";
		b.style.color = on ? "#111" : COLORS.text;
		b.style.borderColor = on ? color : "#4a4a4a";
	};
	for (const [m, b] of Object.entries(modeButtons ?? {})) paint(b, m === mode);
	if (loopBtn) paint(loopBtn, loop);
	if (keepBtn) paint(keepBtn, keep);
	if (resetBtn) {
		resetBtn.disabled = resetDisabled;
		resetBtn.style.opacity = resetDisabled ? "0.4" : "";
	}
}

// --- playback -----------------------------------------------------------------------------------------------------------------------------

// the region Loop repeats alone (as it is being dragged), else undefined: in FULL (`whole`) the selected one; in TRIM / MERGE only the one a
// double click chose (st.regionLoop) -- a selection alone loops the whole result
export const loopRegion = (st, regions, whole = false) => (st.loop ? (st.ctl?.preview ?? regions)[(whole ? st.ctl?.selected : st.regionLoop) ?? -1] : undefined);
// [start, end] of what Play plays: the region Loop repeats alone, else the regions' span (`whole`: the whole source, FULL)
export function playRange(st, regions, duration, whole = false) {
	const r = loopRegion(st, regions, whole);
	return r ? [r.start, r.end] : whole ? [0, duration] : spanOf(regions, duration);
}
// where Play starts: the playhead inside that range, else its start
export const playFrom = (playhead, [a, b]) => (playhead < a || playhead >= b - 1e-3 ? a : playhead);
// The regions edited (Load / Save Video) in TRIM / MERGE: the playhead -- and `video`, whose currentTime is the picture shown -- goes to the
// start of the region a gesture made, moved or resized (`edited`: the waveform core's selected one at its commit), never during the drag
// and never playing it; else, left outside every region (one deleted, the regions put on frames), to the start of the next one, the last
// one when it is after them all. No region, or FULL (the whole timeline plays): it stays. -> true when it moved
export function playheadToRegions(st, video, regions, mode, edited = null) {
	if (mode === "full") return false;
	const inside = regions.some((r) => st.playhead >= r.start - 1e-3 && st.playhead <= r.end);
	const r = edited ?? (inside ? null : (regions.find((x) => x.end > st.playhead) ?? regions.at(-1)));
	if (!r) return false;
	st.playhead = video.currentTime = r.start;
	return true;
}

// One step of playback, on the node's <audio>: Loop back to the start (also when the file itself ended, or when a moved region left the
// audio outside), else the end; the gaps muted (FULL / TRIM; heard when `muteGaps` is false) or skipped (MERGE). -> { t, stop, wait (ms to
// the next step) }. A seek reads back a hair early (the media clock keeps whole microseconds: 31/30 s -> 1.033333), so a start is
// reached EARLY before it: without it a frame-exact region start is never entered and the seek repeats forever.
const EARLY = 1e-3;
export function playbackStep(audio, st, regions, mode, duration, muteGaps = true, whole = false) {
	const r = loopRegion(st, regions, whole);
	const [a, end] = playRange(st, regions, duration, whole);
	let t = audio.currentTime;
	if (st.loop && (audio.ended || (!audio.paused && (t < a - EARLY || t >= end)))) {
		audio.currentTime = t = a;
		if (audio.paused) audio.play().catch(() => {}); // a Stop meanwhile wins
	} else if (audio.paused || t >= end) return { t: Math.min(Math.max(t, a), end), stop: true, wait: 0 };
	const gap = !r && regions.length > 0 && !regions.some((x) => t >= x.start - EARLY && t < x.end);
	const merge = mode === "merge";
	if (gap && merge) audio.currentTime = t = regions.find((x) => x.start > t)?.start ?? end;
	audio.muted = gap && !merge && muteGaps;
	return { t, stop: false, wait: Math.max(1, Math.min(16, (end - t) * 1000)) };
}

// --- the pointer --------------------------------------------------------------------------------------------------------------------------

// The waveform core on `canvas`, its controller in st.ctl; the triangle moves st.playhead within o.span(), heard (createScrub on o.audio(),
// the node's <audio>). o: { caps, duration(), regions?(), editable?(), audio(), span(), click(time), dblclick?(time), commit?(regions),
// scrubEnd?(), redraw(), signal? } -> the triangle's scrub { start(), move(t), end() } (the playhead's field moves it the same way)
export function attachTimeline(canvas, st, o) {
	const scrub = {
		start: () => {
			const audio = o.audio();
			audio.muted = false; // a gap may have muted playback
			st.drag = true;
			st.scrub = createScrub(audio, { audible: () => !audio.muted && audio.volume > 0 });
			st.scrub.start();
		},
		move: (t) => {
			const [a, b] = o.span();
			st.playhead = Math.min(Math.max(t, a), b);
			st.scrub.move(st.playhead);
			o.redraw();
		},
		end: async () => {
			await st.scrub.end(st.playhead);
			st.drag = null;
			o.scrubEnd?.();
			o.redraw();
		},
	};
	st.ctl = attachWaveform(canvas, {
		caps: o.caps,
		duration: o.duration,
		playhead: () => st.playhead,
		regions: o.regions ?? (() => []),
		editable: o.editable ?? (() => false),
		click: o.click,
		dblclick: o.dblclick,
		scrubStart: scrub.start,
		scrubMove: scrub.move,
		scrubEnd: scrub.end,
		commit: o.commit ?? (() => {}),
		redraw: o.redraw,
		snapTime: o.snapTime,
		signal: o.signal,
	});
	return scrub;
}

// --- one node's waveform ------------------------------------------------------------------------------------------------------------------

// createWaveform(st, o): the waveform of Load / Preview / Save Audio and Load / Save Video - NexusTools -- its canvas, drawing, pointer and
// scrub, playback through the regions, Loop and the controls the node asks for -- on the node's state object `st`, where playhead,
// playing, loop, ctl, scrub, drag, zoom and timer live (transient: never saved). What is the node's stays the node's: where its media and
// peaks come from, where its regions are kept, its texts, its other buttons and rows. o:
//   media()       the <audio> / <video> played, null while there is none: a new element is followed from the first time it is asked for
//                 (on creation, Play, the triangle): a node may create its media only then
//   view()        what is drawn: { peaks, gain, regions ([] none, null not known yet: also what plays), locked, message, error, playhead
//                 (false: none drawn) }
//   duration()    the timeline's length, seconds
//   ready()       something to point at (default: duration() > 0); playable(): something to play (default: ready())
//   mode()        "full" | "trim" | "merge": the gaps between regions while playing (default "full")
//   muteGaps()    false: the gaps of FULL / TRIM are heard (default true: muted)
//   color()       the waveform color (the buttons are lit in the NexusTools Default Color)
//   caps          REGION_CAPS, PLAYER_CAPS or the node's own; regions() / editable() / commit(regions) for the pointer
//   redraw()      the node's draw: its texts, then wf.paint()
//   grow          false: a WAVE_MIN_H waveform that never grows (a video node's picture takes the height)
//   loop / modes(pick) / reset(click) / resetDisabled()   the controls built besides Play (wf.loopBtn, wf.modes + wf.modeButtons, wf.resetBtn)
//   keepRegions   the node: its Keep Regions toggle (wf.keepBtn), one change for Undo
//   onPlay()      Play's click and the waveform's (default wf.toggle); onPlayError(e)
//   regionFields  the Start / End row of the selected region (wf.regionRow: the node appends its regions' line to it)
//   snapTime()    the time a dragged Start / End snaps to near the playhead, null: no snap (default: the playhead's own time while stopped)
// Returns wf: { canvas, play, loopBtn, keepBtn, modes, modeButtons, resetBtn, regionRow, seek (for playheadField), paint(), toggle(), stop(),
// dispose() }.
export function createWaveform(st, o) {
	const canvas = waveCanvas();
	if (o.grow === false) Object.assign(canvas.style, { flex: "none", height: `${WAVE_MIN_H}px` });
	Object.assign(st, { canvas, playhead: 0, playing: false, loop: false, regionLoop: null, timer: 0, drag: null, scrub: null, zoom: 1 });
	const life = new AbortController();
	const signal = o.signal ? AbortSignal.any([o.signal, life.signal]) : life.signal;
	const ready = () => (o.ready ? o.ready() : o.duration() > 0);
	const playable = () => (o.playable ? o.playable() : ready());
	const played = () => o.view().regions ?? [];
	const whole = () => (o.mode?.() ?? "full") === "full"; // FULL plays the whole source, TRIM / MERGE the regions' span
	const span = () => (whole() ? [0, o.duration()] : spanOf(played(), o.duration()));
	const startOf = () => playFrom(st.playhead, playRange(st, played(), o.duration(), whole()));
	let media = null;
	let listening = null;
	const wf = { canvas, play: playButton("Play / pause") };
	const fields = o.regionFields ? regionFields(st, o, ready) : null;
	wf.regionRow = fields?.row;

	wf.paint = () => {
		const v = o.view();
		paintWaveform(canvas, { peaks: v.peaks, gain: v.gain, duration: o.duration(), regions: st.ctl?.preview ?? v.regions, selected: st.ctl?.selected,
			locked: !!v.locked, color: o.color(), playhead: v.playhead === false ? null : st.playhead, message: v.message, error: v.error });
		paintControls({ color: ACCENT, modeButtons: wf.modeButtons, mode: o.mode?.() ?? "full", loopBtn: wf.loopBtn, loop: st.loop,
			keepBtn: wf.keepBtn, keep: !!o.keepRegions && keepRegions(o.keepRegions), resetBtn: wf.resetBtn, resetDisabled: o.resetDisabled?.() ?? false });
		fields?.paint();
	};

	// timer-driven, one playbackStep each time: rAF stops in a hidden tab, a playing media does not; regions and mode read on every step
	const follow = () => {
		clearTimeout(st.timer);
		if (!st.playing || !media) return;
		let wait = 16;
		if (!st.scrub?.active) {
			const step = playbackStep(media, st, played(), o.mode?.() ?? "full", o.duration(), o.muteGaps?.() ?? true, whole());
			st.playhead = step.t;
			if (step.stop) return wf.stop();
			o.redraw();
			wait = step.wait;
		}
		st.timer = setTimeout(follow, wait);
	};
	const started = () => {
		st.playing = true;
		wf.play.textContent = "❚❚";
		follow();
	};
	const stopped = () => {
		st.playing = false;
		wf.play.textContent = "▶";
		clearTimeout(st.timer);
		if (!media) return o.redraw();
		media.muted = false; // a gap may have muted it
		if (!st.drag && !media.ended && playable()) st.playhead = Math.min(media.currentTime, span()[1]);
		o.redraw();
	};

	wf.toggle = async () => {
		if (st.playing) return wf.stop();
		if (!playable() || !current()) return;
		media.currentTime = st.playhead = startOf();
		try {
			await media.play();
		} catch (e) {
			if (e.name !== "AbortError") o.onPlayError?.(e); // AbortError: another source replaced it while it was starting
			return;
		}
		if (!st.playing) started(); // the "play" event says it too
	};
	wf.stop = () => {
		media?.pause();
		if (st.playing) stopped(); // the "pause" event says it too
	};
	// the node's media now, listened to from the first time it is this one
	const current = () => {
		const element = o.media();
		if (element === media) return media;
		listening?.abort();
		media = element;
		if (!media) return null;
		listening = new AbortController();
		const on = { signal: AbortSignal.any([signal, listening.signal]) };
		// while the playhead's triangle has it, the media plays / pauses for the drag only (createScrub): the transport keeps the user's state
		media.addEventListener("play", () => !st.drag && !st.playing && started(), on); // st.drag: until the scrub's end has settled (a grain's late "play")
		media.addEventListener("pause", () => !st.drag && st.playing && stopped(), on);
		media.addEventListener("ended", () => {
			st.playhead = o.duration();
			if (st.loop && playable()) {
				media.currentTime = st.playhead = startOf(); // the media's own end: Loop goes on from the start of what it repeats
				return void media.play().catch(() => {});
			}
			o.redraw();
		}, on);
		return media;
	};

	const onPlay = () => (o.onPlay ? o.onPlay() : wf.toggle());
	wf.play.addEventListener("click", onPlay, { signal });
	const regionAt = (t) => played().findIndex((r) => t >= r.start && t < r.end);
	const goTo = (t) => {
		const m = current();
		if (m) m.currentTime = t;
		st.playhead = t;
	};
	// where the playhead was at the press: in FULL with Loop the press's selection may already have taken playback into the region pressed
	let pressedAt = 0;
	canvas.addEventListener("pointerdown", () => (pressedAt = st.playhead), { signal }); // before the waveform core's own listener
	// a click on the waveform: in a region, play from it (clickPlayStart) -- while playing elsewhere, go there and play on --; anywhere else,
	// or in the region playing, Play / pause. In TRIM / MERGE it also gives back the whole result to Loop (st.regionLoop): the region
	// looped alone then plays on.
	const click = (t) => {
		const alone = !whole() && st.regionLoop !== null;
		if (!whole()) st.regionLoop = null;
		const regions = played();
		const r = regions[regionAt(t)];
		if (!r || !playable() || !current()) return onPlay();
		if (st.playing) {
			if (pressedAt >= r.start && pressedAt < r.end) return alone ? o.redraw() : onPlay();
			goTo(r.start);
			return o.redraw();
		}
		goTo(clickPlayStart(regions, pressedAt, t));
		onPlay();
	};
	// a double click in a region with Loop on: Loop repeats that region alone, from its start -- played at once
	const dblclick = (t) => {
		const i = regionAt(t);
		if (!st.loop || i < 0 || !playable() || !current()) return;
		st.regionLoop = i;
		goTo(played()[i].start);
		if (st.playing) return o.redraw();
		onPlay();
	};
	if (o.loop) {
		wf.loopBtn = iconButton(LOOP_ICON_SVG, "Loop playback. FULL: the selected region, else the whole source. TRIM / MERGE: the whole result; a double click on a region loops it alone, a click gives back the whole result. Not saved; the output never changes");
		wf.loopBtn.addEventListener("click", () => {
			st.loop = !st.loop;
			st.regionLoop = null;
			wf.paint();
		}, { signal });
	}
	if (o.keepRegions) {
		wf.keepBtn = button("Keep Regions", "Keep Regions: when a different audio arrives, keep the regions at their seconds (off: they are cleared). Saved with the workflow");
		wf.keepBtn.addEventListener("click", () => {
			const properties = (o.keepRegions.properties ??= {});
			properties[KEEP_REGIONS_PROPERTY] = !keepRegions(o.keepRegions);
			app.extensionManager?.workflow?.activeWorkflow?.changeTracker?.checkState?.();
			wf.paint();
		}, { signal });
	}
	if (o.modes) ({ el: wf.modes, buttons: wf.modeButtons } = modeControl(o.modes));
	if (o.reset) {
		wf.resetBtn = iconButton(ERASER_ICON_SVG, o.resetTitle ?? "Reset: clear all regions. The mode stays");
		wf.resetBtn.addEventListener("click", (e) => {
			// the eraser also lets the regions go when another audio comes; set before the reset, so its one change for Undo holds both
			if (o.keepRegions && keepRegions(o.keepRegions)) o.keepRegions.properties[KEEP_REGIONS_PROPERTY] = false;
			st.regionLoop = null;
			o.reset(e);
			wf.paint();
		}, { signal });
	}

	const scrub = attachTimeline(canvas, st, {
		caps: o.caps,
		duration: () => (ready() ? o.duration() : 0),
		regions: o.regions,
		editable: o.editable,
		audio: () => current(),
		span,
		click,
		dblclick,
		scrubEnd: () => {
			st.playing = !media.paused;
			wf.play.textContent = st.playing ? "❚❚" : "▶";
			follow();
		},
		commit: (regions) => {
			st.regionLoop = null; // an edit (a region drawn, moved, resized or deleted): the indexes may no longer be the double-clicked one's
			o.commit?.(regions);
		},
		redraw: o.redraw,
		// a dragged Start / End snaps to the playhead while stopped: its own time on an audio (the backend's sample_index puts both on the
		// same sample), the start of the shown frame on a video (the node's o.snapTime)
		snapTime: o.snapTime ?? (() => (st.playing ? null : st.playhead)),
		signal,
	});
	// the playhead's field (playheadField): the triangle's scrub, one move from the first change to Enter / leaving the field
	wf.seek = {
		format: formatTime,
		now: () => st.playhead,
		seek: (t) => {
			if (!playable() || !current()) return null;
			if (!st.scrub?.active) scrub.start();
			scrub.move(t);
			return st.playhead;
		},
		end: () => st.scrub?.active && scrub.end(),
	};
	current();
	const observer = new ResizeObserver(() => o.redraw());
	observer.observe(canvas);
	wf.dispose = () => {
		wf.stop();
		clearTimeout(st.timer);
		clearTimeout(st.ctl?.clickTimer);
		observer.disconnect();
		life.abort();
	};
	return wf;
}
