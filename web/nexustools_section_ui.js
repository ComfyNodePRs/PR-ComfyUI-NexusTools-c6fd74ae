import { app } from "../../scripts/app.js";
import { FX_EFFECTS, FX_KINDS, chainUnits, dropOrder, fxDragSource, fxDropTarget, fxInitials, unitKind } from "./nexustools_fx_chain.js";
import { eqPresetControls } from "./nexustools_eq_presets.js";
import { presetTools } from "./nexustools_fx_presets.js";
import { openNexusToolsHelp } from "./nexustools_help.js";
import { documentForEffect } from "./nexustools_help_registry.js";
import { EQ_BANDS, EQ_MAX_FRACTION, EQ_RANGE_DB, GEOMETRY, LEVEL_RANGE_DB, METER_FLOOR_DB, METER_GRADIENT, dbfs, formatLevel, fxTabMode, meterPosition, validateLevel } from "./nexustools_mixer_state.js";
import { SELECTED_GRIP } from "./nexustools_peaks_draw.js";
import { ACCENT, el } from "./nexustools_settings_panel.js";
import { attachWaveform } from "./nexustools_waveform_core.js";

// One audio section's UI -- a Mixer strip, a Voice Changer section: its title and button rows, its waveform (regions, playhead) with a Level
// fader, a live meter and a field, and its EQ and FX areas under it. Presentation and wiring only: what a section MEANS (its state, its
// audio, its transport, presets, Pause / Continue) is its owner's, reached through the callbacks it is built with. Extracted from
// nexustools_mixer.js (Batch 3a), which builds its strips with it; Mixer-only controls (a track's Mute / Solo, Enabled switch and Pan,
// the socket gutters) are the Mixer's, added around what this builds.

export const SECTION_COLORS = { bg: "#1b1b1b", wave: "#5a5a5a", playhead: "#ffffff", text: "#e6e6e6", dim: "#8a8a8a", error: "#ff6b6b", panel: "#161616" };
export const SECTION_FONT = "'Segoe UI', system-ui, sans-serif";
const COLORS = SECTION_COLORS;
const FONT = SECTION_FONT;
const PLAYHEAD_HALF_W = 5;
const PLAYHEAD_H = 7;
const BAR_PITCH = 2;
const FADER_W = 46;
// icon-only buttons (their color is the button's: currentColor)
const LOOP_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>';
const ERASER_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21l-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21"/><path d="M22 21H7"/><path d="M5 11l9 9"/></svg>';
export const METER_REST = "Peak / RMS (dBFS) while it plays";

export function sectionButton(content, title, css = "") {
	const b = document.createElement("button");
	b.type = "button";
	b.title = title;
	b.textContent = content;
	b.style.cssText = `flex:none;height:18px;min-width:30px;padding:0 6px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};cursor:pointer;font:10px ${FONT};pointer-events:auto;${css}`;
	b.addEventListener("pointerdown", (e) => e.stopPropagation());
	return b;
}
const button = sectionButton;

// A centered row of the transparent socket band: the canvas shows the socket labels on both sides.
export function bandRow(...children) {
	const row = document.createElement("div");
	row.style.cssText = `display:flex;align-items:center;justify-content:center;gap:4px;height:${GEOMETRY.row}px;white-space:nowrap;overflow:hidden;pointer-events:none;`;
	row.append(...children);
	return row;
}

export function toggleStyle(button, on, color) {
	button.style.background = on ? color : "#222";
	button.style.color = on ? "#111" : COLORS.text;
	button.style.borderColor = on ? color : "#4a4a4a";
}

// --- Collapse / Expand: a section down to its band rows (title, buttons row, sockets) -- display only, never its audio. The Mixer's and the
// Voice Changer's: the owner keeps the state (its node.properties) and its layout; these are the controls and how they look.

// Collapse All / Expand All (Lucide chevrons-down-up / chevrons-up-down, inline)
const COLLAPSE_ALL_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/></svg>';
const EXPAND_ALL_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>';

// a section's Collapse / Expand pill, at the far right of its buttons row (`right` px from its edge)
export function collapseButton(right, onClick) {
	const b = button("", "", `position:absolute;right:${right}px;top:3px;min-width:0;width:26px;height:14px;padding:0;border-radius:7px;font-size:10px;line-height:14px;`);
	b.addEventListener("click", onClick);
	return b;
}

// `controls`: the buttons row's controls hidden while collapsed (their room kept)
export function paintCollapse(section, collapsed, label, controls) {
	for (const control of controls) if (control) control.style.visibility = collapsed ? "hidden" : "";
	section.collapseBtn.textContent = collapsed ? "▸" : "▾";
	section.collapseBtn.title = `${collapsed ? "Expand" : "Collapse"} ${label} (display only)`;
	section.collapseBtn.setAttribute("aria-expanded", String(!collapsed));
}

export function collapseAllButton(css, onClick) {
	const b = button("", "", `width:86px;gap:5px;padding:0 6px;${css}`);
	b.addEventListener("click", onClick);
	return b;
}

// rebuilt only when it changes: a frame between pointerdown and pointerup that replaced its content would lose the click
export function paintCollapseAll(b, all, titles) {
	if (b.dataset.all !== String(all)) {
		b.dataset.all = String(all);
		const icon = el("span", "display:inline-flex;");
		icon.innerHTML = all ? EXPAND_ALL_SVG : COLLAPSE_ALL_SVG;
		b.replaceChildren(icon, el("span", "white-space:nowrap;", all ? "Expand All" : "Collapse All"));
	}
	b.title = all ? titles.expand : titles.collapse;
}

export function tint(hex, alpha) {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// --- the section ----------------------------------------------------------------------------------------------------------------------------

// A section's DOM: `spec` = { name, title, kind ("master": set apart, a wider gap; "track"), dataset (on its root), clearTitle,
// extraButtons (after Clear: the owner's), eqTitle, fxTitle, modeTitles [FULL, TRIM, MERGE], modeCss, under (the element under the Level
// field), eq: { title, owner, current() -> its EQ, set(fields, commit) }, on: { play, loop, clear, mode(mode), panel("eq" | "fx"),
// level(value, commit) }, taper (optional: { toPosition(dB), toDb(position) } -- the fader's travel, in whole positions, mapped to its dB; without
// it the fader is linear in dB) }. The owner wires the waveform (attachSectionPointer) and paints it all (paintSectionControls, paintEqArea,
// drawSectionWave, paintSectionMeter, paintFxArea). Returns the elements: { name, el, dot, label, time, play, loopBtn, clearBtn, eqBtn,
// fxBtn, fullBtn, trimBtn, mergeBtn, controlRow, waveRow, canvas, fader, levelField, meter, meterCover, meterPeak, eqPanel, eqUi, fxPanel, fx }.
export function createSection(spec) {
	const master = spec.kind === "master";
	// set apart without weight: the master (the bus) a faint panel with a line under it, a wider gap below; each track a hairline above it.
	// Shadows and margins only, no borders: the strips' heights stay blockLayout's.
	const root = document.createElement("div");
	root.style.cssText = `display:flex;flex-direction:column;flex:none;border-radius:4px;margin-bottom:${master ? GEOMETRY.masterGap : GEOMETRY.gap}px;${
		master ? "background:rgba(255,255,255,0.035);box-shadow:0 1px 0 #454a52;" : "background:rgba(255,255,255,0.015);box-shadow:inset 0 1px 0 rgba(255,255,255,0.16),0 -1px 0 rgba(0,0,0,0.45);"
	}`;
	Object.assign(root.dataset, spec.dataset);
	const dot = document.createElement("span");
	dot.style.cssText = "flex:none;width:8px;height:8px;border-radius:50%;";
	const label = el("span", "min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:600;", spec.title);
	const time = el("span", `flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:${COLORS.dim};`); // shortened with … rather than under the switch
	const play = button("▶", "Play / pause: from the first region to the last one if there are regions, else from the playhead", "font-size:9px;");
	const loopBtn = button("", "Loop", "min-width:24px;padding:0 5px;");
	loopBtn.innerHTML = LOOP_ICON_SVG;
	const clearBtn = button("", spec.clearTitle, "min-width:24px;padding:0 5px;");
	clearBtn.innerHTML = ERASER_ICON_SVG;
	const eqBtn = button("EQ", spec.eqTitle);
	const fxBtn = button("FX", spec.fxTitle);
	// its own timeline: FULL | TRIM | MERGE
	const fullBtn = button("FULL", spec.modeTitles[0], `border-radius:4px 0 0 4px;${spec.modeCss}`);
	const trimBtn = button("TRIM", spec.modeTitles[1], `border-radius:0;border-left:0;${spec.modeCss}`);
	const mergeBtn = button("MERGE", spec.modeTitles[2], `border-radius:0 4px 4px 0;border-left:0;${spec.modeCss}`);
	const controls = [play, loopBtn, clearBtn, ...(spec.extraButtons ?? []), eqBtn, fxBtn, el("span", "flex:none;display:inline-flex;", "")];
	controls.at(-1).append(fullBtn, trimBtn, mergeBtn);
	const controlRow = bandRow(...controls, time);
	root.append(bandRow(dot, label), controlRow); // the title row keeps room for the preset socket labels
	const waveRow = document.createElement("div");
	waveRow.style.cssText = `display:flex;gap:4px;flex:none;margin-top:${GEOMETRY.breath}px;pointer-events:auto;`;
	const canvas = document.createElement("canvas");
	canvas.style.cssText = "display:block;flex:1 1 0;min-width:0;height:100%;border-radius:3px;touch-action:none;cursor:crosshair;";
	observeSize(canvas);
	const faderBox = document.createElement("div");
	faderBox.style.cssText = `flex:none;width:${FADER_W}px;display:flex;flex-direction:column;align-items:center;gap:2px;background:${COLORS.bg};border-radius:3px;padding:3px 0;box-sizing:border-box;`;
	const fader = document.createElement("input");
	fader.type = "range";
	fader.min = String(spec.taper ? spec.taper.toPosition(LEVEL_RANGE_DB[0]) : LEVEL_RANGE_DB[0]);
	fader.max = String(spec.taper ? spec.taper.toPosition(LEVEL_RANGE_DB[1]) : LEVEL_RANGE_DB[1]);
	fader.step = spec.taper ? "1" : "0.1";
	fader.style.cssText = "flex:none;width:18px;margin:0;writing-mode:vertical-lr;direction:rtl;cursor:ns-resize;";
	// the live meter beside it (paintSectionMeter): RMS as a bar, Peak as a line (red from 0 dBFS); nothing of it is saved
	const meter = el("div", `flex:none;width:5px;position:relative;overflow:hidden;background:${METER_GRADIENT};border-radius:2px;`);
	meter.title = METER_REST;
	const meterCover = el("div", "position:absolute;left:0;right:0;top:0;height:100%;background:#0d0d0d;");
	const meterPeak = el("div", "position:absolute;left:0;right:0;bottom:0;height:1px;display:none;");
	meter.append(meterCover, meterPeak);
	const levelField = document.createElement("input");
	levelField.type = "number";
	levelField.min = String(LEVEL_RANGE_DB[0]);
	levelField.max = String(LEVEL_RANGE_DB[1]);
	levelField.step = "0.1";
	levelField.style.cssText = `flex:none;box-sizing:border-box;width:42px;height:16px;padding:0 2px;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:${COLORS.text};font:10px ${FONT};text-align:right;`;
	const faderRow = el("div", "flex:1 1 0;min-height:0;display:flex;gap:3px;");
	faderRow.append(fader, meter);
	faderBox.append(faderRow, levelField, spec.under);
	waveRow.append(canvas, faderBox);
	const eqUi = createEqArea(spec.eq);
	const { area: fxPanel, fx } = createFxArea();
	root.append(waveRow, eqUi.area, fxPanel);
	play.addEventListener("click", () => spec.on.play());
	fullBtn.addEventListener("click", () => spec.on.mode("full"));
	trimBtn.addEventListener("click", () => spec.on.mode("trim"));
	mergeBtn.addEventListener("click", () => spec.on.mode("merge"));
	loopBtn.addEventListener("click", () => spec.on.loop());
	clearBtn.addEventListener("click", () => spec.on.clear());
	eqBtn.addEventListener("click", () => spec.on.panel("eq"));
	fxBtn.addEventListener("click", () => spec.on.panel("fx"));
	attachLevelControls(fader, levelField, spec.on.level, spec.taper);
	return { taper: spec.taper ?? null, name: spec.name, el: root, dot, label, time, play, loopBtn, clearBtn, eqBtn, fxBtn, fullBtn, trimBtn, mergeBtn, controlRow, waveRow, canvas, fader, levelField, meter, meterCover, meterPeak, eqPanel: eqUi.area, eqUi, fxPanel, fx };
}

// The section's buttons and Level as its state has them: `s` = { color, editable, loop, mode, levelDb, playing, hasWave, controlled (the
// read-only reason), levelTitle }.
export function paintSectionControls(section, s) {
	toggleStyle(section.loopBtn, s.loop, s.color);
	toggleStyle(section.eqBtn, section.eqBtn.dataset.on === "1", s.color);
	toggleStyle(section.fxBtn, section.fxBtn.dataset.on === "1", s.color);
	section.loopBtn.disabled = section.clearBtn.disabled = !s.editable;
	section.loopBtn.title = s.editable ? "Loop" : `${s.controlled}: shown as the last run used it`;
	section.clearBtn.title = s.editable ? "Clear all regions" : `${s.controlled}: shown as the last run used it`;
	for (const [b, mode] of [[section.fullBtn, "full"], [section.trimBtn, "trim"], [section.mergeBtn, "merge"]]) {
		toggleStyle(b, s.mode === mode, s.color);
		b.disabled = !s.editable;
	}
	section.play.textContent = s.playing ? "❚❚" : "▶";
	section.play.disabled = !s.hasWave;
	section.play.style.opacity = s.hasWave ? "" : "0.4";
	section.dot.style.background = s.color;
	section.fader.style.accentColor = s.color;
	section.fader.disabled = section.levelField.disabled = !s.editable;
	if (section.fader.dataset.editing !== "1") section.fader.value = String(section.taper ? section.taper.toPosition(s.levelDb) : s.levelDb);
	if (document.activeElement !== section.levelField) section.levelField.value = formatLevel(s.levelDb);
	section.fader.title = section.levelField.title = s.levelTitle;
}

// The waveform: `w` = { color, editable, duration, peaks, gain (the bars' scale), regions ([{ start, end }]), selected (index | null),
// playhead, band ({ start, end }: a faint playback-only range, or null), message (shown instead without a waveform), error (the message in
// the error color) }. Not laid out (hidden, collapsed): nothing is painted (a ResizeObserver paints it once it is).
// An element's laid-out size as its own ResizeObserver last saw it (laidOutSize): painting or measuring the strips one after another never
// lays the page out again for each of them. Observed before the node's own observer, so that one repaints with the new size.
const observeSize = (el) => new ResizeObserver(([e]) => (el._ntSize = [e.contentRect.width, e.contentRect.height])).observe(el);
// its CSS size: the observed one, or (not observed yet) a layout read
export const laidOutSize = (el) => el._ntSize ?? [el.clientWidth, el.clientHeight];
// A strip's FX controls row: its waveform row's width (the canvas, the 4 px gap, the fader box) less the FX area's padding and border
// (createFxArea: 2 x 6 + 2 x 1) -- known from the observed canvas, without a layout read; 0 when the strip is not laid out
export const fxBodyWidth = (canvas) => (laidOutSize(canvas)[0] ? laidOutSize(canvas)[0] + 4 + FADER_W - 14 : 0);

export function drawSectionWave(canvas, wv) {
	const cv = canvas;
	const [w, h] = laidOutSize(cv);
	if (!w || !h) return;
	const s = (window.devicePixelRatio || 1) * Math.max(1, app.canvas?.ds?.scale || 1);
	const pw = Math.round(w * s);
	const ph = Math.round(h * s);
	if (cv.width !== pw) cv.width = pw;
	if (cv.height !== ph) cv.height = ph;
	const ctx = cv.getContext("2d");
	ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
	ctx.fillStyle = COLORS.bg;
	ctx.fillRect(0, 0, w, h);
	if (!wv.peaks) {
		ctx.fillStyle = wv.error ? COLORS.error : COLORS.dim;
		ctx.font = `11px ${FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(wv.message, w / 2, h / 2, w - 12);
		return;
	}
	const { color, editable, regions } = wv;
	const d = wv.duration;
	const spans = regions.map((r, i) => ({ xa: (r.start / d) * w, xb: (Math.min(r.end, d) / d) * w, selected: i === wv.selected }));
	if (wv.band) {
		ctx.fillStyle = tint(color, 0.08); // a playback range only: faint, no grips, nothing it keeps or silences
		ctx.fillRect((wv.band.start / d) * w, 0, ((Math.min(wv.band.end, d) - wv.band.start) / d) * w, h);
	}
	for (const { xa, xb, selected } of spans) {
		ctx.fillStyle = tint(color, selected ? 0.24 : 0.14); // the selected region a little brighter
		ctx.fillRect(xa, 0, xb - xa, h);
	}
	const lit = (x) => !spans.length || spans.some(({ xa, xb }) => x + BAR_PITCH > xa && x < xb);
	const { peaks, gain } = wv;
	const cols = Math.max(1, Math.floor(w / BAR_PITCH));
	for (let c = 0; c < cols; c++) {
		const from = Math.floor((c * peaks.length) / cols);
		const to = Math.max(from + 1, Math.floor(((c + 1) * peaks.length) / cols));
		let m = 0;
		for (let i = from; i < to && i < peaks.length; i++) if (peaks[i] > m) m = peaks[i];
		const bh = Math.min(h, Math.max(1, m * gain * (h - 8)));
		const x = c * BAR_PITCH;
		ctx.fillStyle = lit(x) ? color : COLORS.wave;
		ctx.fillRect(x, (h - bh) / 2, BAR_PITCH * 0.7, bh);
	}
	// the grips (Load / Save Audio's and Video's, nexustools_peaks_draw.js): the selected region's two in SELECTED_GRIP, drawn last
	const gripH = Math.max(10, h * 0.3);
	for (const { xa, xb, selected } of [...spans].sort((a, b) => a.selected - b.selected)) {
		for (const x of [xa, xb]) {
			const hx = Math.min(Math.max(x, 2.5), w - 2.5);
			ctx.fillStyle = color;
			ctx.fillRect(hx - 1, 0, 2, h);
			if (!editable) continue;
			ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
			ctx.fillRect(hx - 3.5, (h - gripH) / 2 - 1, 7, gripH + 2);
			ctx.fillStyle = selected ? SELECTED_GRIP : "#ffffff";
			ctx.fillRect(hx - 2.5, (h - gripH) / 2, 5, gripH);
		}
	}
	const x = Math.min(Math.max((wv.playhead / d) * w, 1), w - 1);
	ctx.fillStyle = COLORS.playhead;
	ctx.fillRect(x - 0.5, 0, 1, h);
	ctx.beginPath();
	ctx.moveTo(x - PLAYHEAD_HALF_W, 0);
	ctx.lineTo(x + PLAYHEAD_HALF_W, 0);
	ctx.lineTo(x, PLAYHEAD_H);
	ctx.closePath();
	ctx.fill();
}

// --- pointer: the NexusTools waveform core (nexustools_waveform_core.js) -----------------------------------------------------------------
// Any number of regions (never overlapping): drawn, moved, resized; Delete (the selected region) removes one. `callbacks`: the core's own
// (duration, playhead, regions, editable, click, scrubStart, scrubMove, scrubEnd, commit, redraw).
export const SECTION_CAPS = Object.freeze({ maxRegions: Infinity, allowRegionCreate: true, allowRegionMove: true, allowRegionResize: true, allowRegionDelete: true, hoverRegionPreview: false });

export function attachSectionPointer(canvas, callbacks) {
	return attachWaveform(canvas, { caps: SECTION_CAPS, ...callbacks });
}

// --- Level: the fader and its field ---------------------------------------------------------------------------------------------------------
// `set(value, commit)`: heard at once while dragged, one change when released; a double click puts it back to 0.0 dB. `taper`: createSection's.
export function attachLevelControls(fader, levelField, set, taper = null) {
	const db = () => (taper ? taper.toDb(fader.value) : fader.value);
	for (const e of [fader, levelField]) {
		e.addEventListener("pointerdown", (ev) => ev.stopPropagation()); // never a node drag from the fader
		e.addEventListener("keydown", (ev) => ev.stopPropagation()); // its keys are never the graph's
	}
	fader.addEventListener("input", () => {
		fader.dataset.editing = "1";
		levelField.value = formatLevel(validateLevel(db(), 0));
		set(db(), false);
	});
	fader.addEventListener("change", () => {
		fader.dataset.editing = "";
		set(db(), true);
	});
	fader.addEventListener("dblclick", (ev) => {
		ev.stopPropagation();
		set(0, true);
	});
	levelField.addEventListener("change", () => set(levelField.value, true));
	levelField.addEventListener("keydown", (ev) => ev.key === "Enter" && levelField.blur());
}

// --- the live meter -----------------------------------------------------------------------------------------------------------------------
// `levels`: { peak, rms } (linear, 1.0 = 0 dBFS), or null at rest: the floor. The meter is painted once with the fixed METER_GRADIENT;
// meterCover hides it above the RMS level. `channels` ([L, R] levels: a stereo signal, the Voice Changer's Master): two bars, L and R.
export function paintSectionMeter(section, levels, channels = null) {
	const two = !!levels && channels?.length === 2;
	if (two !== !!section.meterRight) {
		section.meterRight?.forEach((e) => e.remove());
		section.meterRight = two ? [el("div", "position:absolute;left:3px;right:0;top:0;height:100%;background:#0d0d0d;"), el("div", "position:absolute;left:3px;right:0;bottom:0;height:1px;display:none;")] : null;
		if (two) section.meter.append(...section.meterRight);
		for (const e of [section.meterCover, section.meterPeak]) e.style.right = two ? "3px" : "0";
	}
	const bars = two ? [[section.meterCover, section.meterPeak, channels[0]], [...section.meterRight, channels[1]]] : [[section.meterCover, section.meterPeak, levels]];
	const titles = bars.map(([cover, line, lv]) => {
		const peak = dbfs(lv?.peak ?? 0);
		const rms = dbfs(lv?.rms ?? 0);
		cover.style.height = `${(1 - meterPosition(rms)) * 100}%`;
		line.style.bottom = `${meterPosition(peak) * 100}%`;
		line.style.display = peak > METER_FLOOR_DB ? "" : "none";
		line.style.background = lv && lv.peak >= 1 ? COLORS.error : COLORS.text;
		return `Peak ${peak.toFixed(1)} dBFS · RMS ${rms.toFixed(1)} dBFS`;
	});
	section.meter.title = !levels ? METER_REST : two ? `L: ${titles[0]}\nR: ${titles[1]}` : titles[0];
}

// --- the graphic EQ area ------------------------------------------------------------------------------------------------------------------
// Enabled and Reset, then a vertical slider for the Preamp and one per band, -12 .. +12 dB around a 0 dB line (the value in its tooltip). A
// drag is heard at once and is one change when released; a double click puts that slider back to 0.0 dB; Reset puts them all there (Enabled
// stays). `eq` = { title, owner (whose EQ, for the tooltips), current() -> the EQ shown, set(fields, commit) }.
export function createEqArea(eq) {
	const area = el("div", `box-sizing:border-box;height:${GEOMETRY.eq}px;padding:4px 8px 3px;display:flex;flex-direction:column;gap:2px;border:1px solid #3a3a3a;border-top:0;border-radius:0 0 4px 4px;background:${COLORS.panel};pointer-events:auto;`);
	const enabled = button("Enabled", `EQ on / off -- ${eq.owner}; heard at once and applied by the run`, "min-width:0;");
	const reset = button("Reset", "Preamp and every band back to 0.0 dB (Enabled stays as it is)", "min-width:0;");
	// three zones: the title on the left, the EQ presets in the very middle (whatever the sides' widths), Enabled and Reset on the right
	const head = el("div", "display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;column-gap:6px;height:20px;flex:none;margin-bottom:3px;");
	head.dataset.nexustoolsEqHead = "1";
	const presets = eqPresetControls(eq, { makeButton: (text, title) => button(text, title, "min-width:0;"), font: FONT });
	const right = el("span", "justify-self:end;display:flex;align-items:center;gap:6px;");
	right.append(enabled, reset);
	head.append(el("span", `justify-self:start;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:${COLORS.text};`, eq.title), presets.el, right);
	enabled.addEventListener("click", () => eq.set({ enabled: !eq.current().enabled }, true));
	reset.addEventListener("click", () => eq.set({ preamp_db: 0, bands_db: EQ_BANDS.map(() => 0) }, true));
	const sliderH = GEOMETRY.eq - 45; // the area less its padding, its head row and the 3 px under it, the gaps and the labels: every height explicit (a vertical range keeps its own length otherwise)
	const body = el("div", `flex:none;height:${sliderH + 13}px;overflow:hidden;display:flex;gap:2px;`);
	const scale = el("div", `flex:none;width:20px;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:13px;font-size:8px;line-height:8px;color:${COLORS.dim};text-align:right;`);
	scale.append(el("span", "", `+${EQ_RANGE_DB[1]}`), el("span", "", "0"), el("span", "", String(EQ_RANGE_DB[0])));
	body.append(scale);
	// one slider: `set` writes its value (commit: one change); the 0 dB line behind it
	const slider = (text, set) => {
		const column = el("div", "flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;");
		const track = el("div", `flex:none;height:${sliderH}px;position:relative;width:100%;display:flex;justify-content:center;`);
		const input = document.createElement("input");
		input.type = "range";
		input.min = String(EQ_RANGE_DB[0]);
		input.max = String(EQ_RANGE_DB[1]);
		input.step = "0.1";
		input.style.cssText = `position:relative;width:14px;height:${sliderH}px;margin:0;writing-mode:vertical-lr;direction:rtl;cursor:ns-resize;`;
		track.append(el("span", "position:absolute;left:2px;right:2px;top:50%;height:1px;background:#5a5f66;pointer-events:none;"), input);
		const label = el("span", "flex:none;height:12px;font-size:9px;line-height:12px;white-space:nowrap;", text);
		column.append(track, label);
		const value = () => Math.round(Number(input.value) * 10) / 10 + 0;
		input.addEventListener("pointerdown", (ev) => ev.stopPropagation());
		input.addEventListener("keydown", (ev) => ev.stopPropagation());
		input.addEventListener("input", () => {
			input.dataset.editing = "1";
			set(value(), false);
		});
		input.addEventListener("change", () => {
			input.dataset.editing = "";
			set(value(), true);
		});
		input.addEventListener("dblclick", (ev) => {
			ev.stopPropagation();
			set(0, true);
		});
		return { column, input, label };
	};
	const preamp = slider("Pre", (v, commit) => eq.set({ preamp_db: v }, commit));
	body.append(preamp.column, el("span", "flex:none;width:1px;margin:2px 3px 14px;background:#3a3a3a;"));
	const bands = EQ_BANDS.map((band) => {
		const ui = slider(band.label, (v, commit) => {
			const gains = [...eq.current().bands_db];
			gains[band.index] = v;
			eq.set({ bands_db: gains }, commit);
		});
		body.append(ui.column);
		return { band, ...ui };
	});
	area.append(head, body);
	return { area, enabled, reset, preamp, bands, presets };
}

const signed = (db) => `${db > 0 ? "+" : ""}${formatLevel(db)} dB`;

// The EQ area as `eq` is: `refused` the bands its sample rate cannot run (eqBands), `controlled` the read-only reason.
export function paintEqArea(ui, eq, refused, editable, color, controlled) {
	toggleStyle(ui.enabled, eq.enabled, color);
	ui.enabled.setAttribute("aria-pressed", String(eq.enabled));
	ui.enabled.disabled = ui.reset.disabled = !editable;
	ui.presets.paint(eq, editable);
	const paint = ({ input, label }, db, title) => {
		input.style.accentColor = color;
		input.disabled = !editable;
		if (input.dataset.editing !== "1") input.value = String(db);
		input.title = label.title = editable ? `${title}: ${signed(db)} (${EQ_RANGE_DB[0]} .. +${EQ_RANGE_DB[1]} dB). Double click: 0.0 dB` : `${title}: ${signed(db)} -- ${controlled}`;
	};
	paint(ui.preamp, eq.preamp_db, "Preamp (a gain before the bands)");
	for (const slider of ui.bands) {
		const { band } = slider;
		const tooHigh = refused.includes(band);
		paint(slider, eq.bands_db[band.index], `${band.label} Hz band (an octave around ${band.frequency} Hz)`);
		slider.label.style.color = tooHigh ? COLORS.error : COLORS.text;
		if (tooHigh) slider.input.title = slider.label.title = `${band.label} Hz (${band.frequency} Hz) needs a sample rate above ${Math.ceil(band.frequency / EQ_MAX_FRACTION)} Hz: not heard here, and the run refuses it while it is not 0.0 dB`;
	}
}

// --- the FX area: the effects of a chain, one tab each, the selected one's controls under them ---------------------------------------------
// Its height is its owner's (sizeFxArea: the chain's tallest controls, fxPanelHeight), the same for every tab; the tabs show the effects'
// names while they fit, else their icons (fxTabMode). A preset's modules are grouped in a frame of its look's color (FX Loader's: FX_KINDS,
// orange as added, red modified), an effect alone has the blue on its left edge; the chain preset it came from, at the right. Drag a tab
// (an effect alone), a frame (a whole preset) or a module tab inside its frame to reorder the chain, as on FX Loader. What the chain is,
// who owns it and what an edit writes are the owner's (paintFxArea's `view` and callbacks).
const FX_TAB_GAP = 3;

export function createFxArea() {
	const area = document.createElement("div");
	area.style.cssText = `box-sizing:border-box;height:${GEOMETRY.panel}px;display:flex;flex-direction:column;gap:4px;padding:4px 6px;border:1px solid #2c2c2c;border-top:0;border-radius:0 0 4px 4px;background:${COLORS.panel};pointer-events:auto;`;
	area.addEventListener("pointerdown", (e) => e.stopPropagation());
	const head = el("div", "display:flex;align-items:center;gap:6px;height:20px;flex:none;");
	const tabs = el("div", `flex:1 1 0;min-width:0;display:flex;align-items:center;gap:${FX_TAB_GAP}px;overflow:hidden;`);
	const badge = el("span", `display:none;flex:none;padding:1px 5px;border-radius:3px;background:#2f5f8a;color:#ffffff;font:600 9px ${FONT};letter-spacing:0.3px;`);
	const preset = el("span", `flex:none;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 10px ${FONT};`);
	preset.dataset.nexustoolsFxChainPreset = "1";
	const help = button("?", "", `min-width:18px;padding:0;color:${ACCENT};font-weight:600;`); // the selected effect's Help page: in the row while one is shown
	help.dataset.nexustoolsFxHelp = "1";
	head.append(tabs, preset, badge);
	const body = el("div", `flex:none;height:${GEOMETRY.panel - 33}px;margin-top:4px;display:flex;align-items:flex-start;`); // the area less its padding, border, tab row and the 4 px under it (the shown area is a block: no flex gap); the controls from its top
	area.append(head, body);
	const fx = { area, tabs, preset, badge, help, body, key: null, keys: null, sel: null, mode: "text" };
	if (typeof ResizeObserver === "function") new ResizeObserver(() => fitFxTabs(fx)).observe(tabs);
	return { area, fx };
}

// the area `height` px tall (its owner's layout)
export function sizeFxArea(f, height) {
	f.area.style.height = `${height}px`;
	f.body.style.height = `${height - 33}px`;
}

// The area showing `view` = { loader (null: none connected), chain (the one shown, null: none), editable, why ("preset" | null), chainPreset
// ({ name, modified } | null) } with tab `sel` selected: `on` = { select(i), apply(params, origin) (a Profile applied: null when it cannot be),
// set(params, commit), move(order) (a drag and drop: the entries' new order; null when read-only), anchor() (the owner node's client rect:
// the selected effect's Help opens beside it) }.
export function paintFxArea(f, view, sel, color, on) {
	const effects = view.chain?.effects ?? [];
	f.badge.textContent = view.why === "preset" ? "PRESET" : "";
	f.badge.style.display = f.badge.textContent ? "" : "none";
	f.badge.style.background = "#2f5f8a";
	f.badge.title = view.why === "preset"
		? "The connected preset's FX, as its last run played them: read-only until the next run writes them into this strip's FX Loader (or, with no FX Loader connected, they cannot play)."
		: "";
	f.frames = new Map(); // a preset addition's frame, by its group key
	f.help.remove();
	paintFxStatus(f, view);
	f.tabs.replaceChildren();
	f.body.replaceChildren();
	if (!view.chain) return void f.body.append(el("span", `color:${COLORS.dim};`, view.loader || view.why ? "No FX" : "No FX Loader connected"));
	if (!effects.length) return void f.body.append(el("span", `color:${COLORS.dim};`, "No FX"));
	const units = chainUnits(effects);
	const unitOf = (i) => units.findIndex((u) => i >= u.start && i < u.end);
	const drop = on.move ? (d, t, after) => on.move(dropOrder(effects, d, t, after)) : null;
	const frames = f.frames;
	effects.forEach((fx, i) => {
		const def = FX_EFFECTS[fx.id];
		const k = unitOf(i);
		const look = fx.group ? unitKind(effects, units[k]) : "fx";
		const kind = FX_KINDS[look];
		const tab = button("", `${def.label}${fx.group ? ` (${kind.label}: ${fx.group.name})` : ""}${fx.enabled ? "" : " (bypassed)"}`, "min-width:0;padding:0 6px;gap:4px;");
		const text = el("span", "white-space:nowrap;", def.label);
		const icon = el("span", "display:none;align-items:center;justify-content:center;min-width:12px;font-weight:600;");
		if (def.icon) icon.innerHTML = def.icon;
		else icon.textContent = fxInitials(def.label);
		tab.append(text, icon);
		tab.dataset.nexustoolsFxTab = String(i);
		toggleStyle(tab, i === sel, color);
		if (!fx.group) tab.style.borderLeft = `3px solid ${kind.color}`; // an effect alone: its kind's color (after the selected look)
		if (!fx.enabled) tab.style.opacity = "0.6";
		tab.addEventListener("click", () => on.select(i));
		if (!fx.group) {
			if (drop) fxDragSource(tab, { unit: k }), fxDropTarget(tab, { unit: k }, "x", drop);
			return void f.tabs.append(tab);
		}
		if (drop) fxDragSource(tab, { entry: i, group: fx.group.key }), fxDropTarget(tab, { entry: i, group: fx.group.key }, "x", drop);
		let frame = frames.get(fx.group.key);
		if (!frame || effects[i - 1]?.group?.key !== fx.group.key) {
			frame = el("span", `flex:none;display:inline-flex;align-items:center;gap:2px;height:20px;box-sizing:border-box;padding:0 2px;border:1px solid ${kind.color};border-radius:4px;cursor:grab;`);
			frame.title = `${kind.label}: ${fx.group.name}${look === "modified" ? " · Modified" : ""}${drop ? " (drag it to move the whole preset)" : ""}`;
			frame.append(el("span", `color:${kind.color};font-size:10px;padding:0 1px;`, kind.icon));
			frame.dataset.nexustoolsFxPreset = fx.group.name;
			if (drop) fxDragSource(frame, { unit: k }), fxDropTarget(frame, { unit: k }, "x", drop);
			frames.set(fx.group.key, frame);
			f.tabs.append(frame);
		}
		frame.append(tab);
	});
	const fx = effects[sel];
	const editor = FX_EFFECTS[fx.id].editor?.({
		tools: presetTools({ id: fx.id, params: structuredClone(fx.params), apply: on.apply, origin: fx.profile, makeButton: (text, title) => button(text, title, "min-width:38px;") }),
		params: structuredClone(fx.params),
		editable: view.editable,
		set: on.set,
	});
	f.body.append(editor ?? el("span", `color:${COLORS.dim};`, "No controls"));
	f.badge.parentNode.append(f.help);
	f.help.title = `Help: ${FX_EFFECTS[fx.id].label}`;
	f.help.onclick = () => openNexusToolsHelp({ document: documentForEffect(fx.id)?.id, anchor: on.anchor?.() });
	if (!view.editable) f.body.title = f.badge.title;
	else f.body.removeAttribute("title");
	fitFxTabs(f);
}

// The chain preset it came from and its presets' looks (orange as added, red modified), as `view`'s chain is now -- also while a control is
// dragged (its owner repaints nothing under the pointer: paintFxArea is not run again then).
export function paintFxStatus(f, view) {
	const cp = view.chainPreset;
	f.preset.textContent = cp ? `★ ${cp.name}${cp.modified ? " · Modified" : ""}` : "";
	f.preset.style.color = cp ? FX_KINDS[cp.modified ? "modified" : "user"].color : "";
	f.preset.title = cp ? `Your chain preset "${cp.name}"${cp.modified ? ", changed since saved" : ""} (FX Loader)` : "";
	const effects = view.chain?.effects ?? [];
	for (const u of chainUnits(effects)) {
		const frame = u.group && f.frames?.get(u.group.key);
		if (!frame) continue;
		const look = unitKind(effects, u);
		const kind = FX_KINDS[look];
		frame.style.borderColor = kind.color;
		frame.children[0].style.color = kind.color;
		frame.title = `${kind.label}: ${u.group.name}${look === "modified" ? " · Modified" : ""}${frame.draggable ? " (drag it to move the whole preset)" : ""}`;
	}
}

// names while every named tab fits in the row, else icons (measured on the names)
export function fitFxTabs(fx) {
	const { tabs } = fx;
	const all = [...tabs.querySelectorAll("[data-nexustools-fx-tab]")];
	if (!all.length || !tabs.clientWidth) return;
	const show = (mode) => all.forEach((t) => ((t.children[0].style.display = mode === "text" ? "" : "none"), (t.children[1].style.display = mode === "text" ? "none" : "inline-flex")));
	show("text");
	fx.mode = fxTabMode([...tabs.children].map((t) => t.offsetWidth), tabs.clientWidth, FX_TAB_GAP); // a preset's frame: one item
	show(fx.mode);
}
