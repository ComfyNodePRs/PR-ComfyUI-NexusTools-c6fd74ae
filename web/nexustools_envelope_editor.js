// NexusTools Volume Envelope editor: the inline area under a section's waveform (a Mixer strip, a Voice Changer section). Presentation and
// edits only: the envelope itself (nexustools_envelope.js) is its owner's state, read and written through the callbacks it is built with.
//   graph: the curve on a fader scale (+12 dB at the top, 0 dB marked, silence at the bottom), a subtle grid, the points (a circle: smooth,
//     a square: corner), the selected point's Bezier handles and the playhead; its time axis is the waveform's above it (the same width:
//     the right-hand column, under the Level fader, holds the dB labels).
//   mouse: click the curve -> a point there (the curve unchanged); drag a point -> time and level (the first and last keep their time);
//     drag a handle -> the curve's shape; double click a point -> Corner / Smooth; right click an interior point -> removed; right click
//     elsewhere -> Copy / Paste / Mirror Horizontal / Fit End to Audio; click elsewhere -> no selection. A point hovered or dragged shows its
//     time and gain. No wheel. A drag is drawn at once and stored once, at its release (one Undo).
//   keys (the graph focused): Delete / Backspace remove the selected point, Escape deselects; no key reaches ComfyUI from it.
//   toolbar: Preset (factory, mine, Custom / "<preset> · Modified"), Pre-FX / Post-FX (its icon the order: curve -> FX / FX -> curve), Power (Bypass keeps the curve), Reset (a flat
//     0 dB curve; the presets stay), Save (as a new preset of mine, or Update the one it came from), Delete (that preset of mine).
// My presets: ComfyUI's user data, one file each (user/<user>/nexustools/envelope_presets/<name>.json), never overwritten but by Update:
//   { schema_version: 1, kind: "nexustools_envelope_preset", name, curve: [points, times as shares of the duration] }
// They hold the curve only -- never a section's Bypass or Pre / Post -- so they fit any section of any length.
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { ERASER_ICON_SVG } from "./nexustools_audio_timeline.js";
import {
	FACTORY_ENVELOPES,
	MIN_GAP,
	UNITY,
	curveOf,
	dbToLevel,
	defaultEnvelope,
	deletePoint,
	envelopeEnd,
	envelopeOfCurve,
	fitEnd,
	formatDb,
	insertPoint,
	levelAt,
	mirrorEnvelope,
	moveHandle,
	movePoint,
	parseCurve,
	polyline,
	presetKeyOf,
	toggleSmooth,
} from "./nexustools_envelope.js";
import { askName, nameProblem } from "./nexustools_fx_presets.js";
import { el } from "./nexustools_settings_panel.js";
import { toastAs } from "./nexustools_ui_utils.js";
import { DRAG_THRESHOLD_PX } from "./nexustools_waveform_core.js";

const COLORS = { bg: "#1b1b1b", grid: "rgba(255,255,255,0.06)", unity: "rgba(255,255,255,0.42)", text: "#e6e6e6", dim: "#8a8a8a", panel: "#161616", off: "#6b6b6b" };
const FONT = "'Segoe UI', system-ui, sans-serif";
export const ENVELOPE_SCALE_W = 50; // the right-hand column: the waveform row's Level fader (46 px) and its 4 px gap
export const ENVELOPE_GRAPH_H = 104;
export const ENVELOPE_AREA_H = 1 + 4 + ENVELOPE_GRAPH_H + 3 + 20 + 4; // the separator from the waveform, its breath, the graph, a gap, the toolbar, its bottom
const PAD_Y = 6; // the graph's top and bottom margins: +12 dB and silence never touch its edges
const HIT = 6;
const GRID_DB = [12, 6, -6, -12, -24, -48];
const LABEL_DB = [12, 6, 0, -6, -12, -24];
const toast = (severity, detail) => toastAs(app, "Envelope - NexusTools", severity, detail);
const svg = (body) => `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const POWER_SVG = svg('<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>');
const SAVE_SVG = svg('<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>');
const TRASH_SVG = svg('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>');
// the processing order, read left to right: Pre-FX "curve -> FX", Post-FX "FX -> curve" (one width for both)
const ORDER_CURVE = (x) => `<path d="M${x} 12 C${x + 3} 12 ${x + 3} 4 ${x + 6} 4 S${x + 9} 9 ${x + 12} 9"/>`;
const ORDER_ARROW = '<path d="M16 8h7"/><path d="M20.5 5.5 23 8l-2.5 2.5"/>';
const ORDER_FX = (x) => `<text x="${x}" y="11.6" text-anchor="middle" font-size="9.5" font-weight="700" font-family="${FONT.replaceAll("'", "")}" fill="currentColor" stroke="none">FX</text>`;
const orderSvg = (body) => `<svg width="38" height="16" viewBox="0 0 38 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const PRE_SVG = orderSvg(ORDER_CURVE(2) + ORDER_ARROW + ORDER_FX(31));
const POST_SVG = orderSvg(ORDER_FX(7.5) + ORDER_ARROW + ORDER_CURVE(25));

// --- my presets (user data) ------------------------------------------------------------------------------------------------------------------
export const ENVELOPE_PRESET_KIND = "nexustools_envelope_preset";
export const ENVELOPE_PRESET_SCHEMA = 1;
const DIR = "nexustools/envelope_presets";
let io = {
	list: async (dir) => {
		const res = await api.fetchApi(`/userdata?dir=${encodeURIComponent(dir)}`);
		if (res.status === 404) return [];
		if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
		return res.json();
	},
	read: async (path) => {
		const res = await api.getUserData(path);
		return res.status === 404 ? null : res.ok ? res.text() : Promise.reject(new Error(`${res.status} ${res.statusText}`));
	},
	write: (path, text, overwrite) => api.storeUserData(path, text, { overwrite, stringify: false, throwOnError: false }),
	remove: (path) => api.deleteUserData(path),
};
export function setEnvelopePresetIO(next) {
	io = next;
	library = null;
}
let library = null; // { presets: [{ name, curve }] by name, ready }
// Every editor's toolbar repaints when my presets change -- held weakly: a removed node's editor (and with it the node, its audio) is never kept
// alive by this module
const editors = new Set(); // WeakRef(editor root)
const repaints = new WeakMap(); // editor root -> its toolbar's paint
function presetsChanged() {
	for (const ref of editors) {
		const root = ref.deref();
		if (!root) editors.delete(ref);
		else if (root.isConnected) repaints.get(root)();
	}
}
const pathOf = (name) => `${DIR}/${name}.json`;
const byName = (a, b) => a.name.localeCompare(b.name);
const presetJSON = (name, curve) => `${JSON.stringify({ schema_version: ENVELOPE_PRESET_SCHEMA, kind: ENVELOPE_PRESET_KIND, name, curve }, null, 2)}\n`;

export function myEnvelopePresets() {
	if (library) return library;
	const mine = (library = { presets: [], ready: null });
	mine.ready = (async () => {
		const found = [];
		for (const file of await io.list(DIR).catch(() => [])) {
			if (typeof file !== "string" || !file.endsWith(".json")) continue;
			try {
				const raw = JSON.parse(await io.read(`${DIR}/${file}`));
				if (raw?.kind !== ENVELOPE_PRESET_KIND || raw.schema_version !== ENVELOPE_PRESET_SCHEMA || typeof raw.name !== "string" || `${raw.name}.json` !== file) throw new Error("not a NexusTools envelope preset of this version");
				found.push({ name: raw.name, curve: parseCurve(raw.curve) });
			} catch (e) {
				console.warn(`[NexusTools] Envelope preset ${file} skipped: ${e.message}`);
			}
		}
		mine.presets = found.sort(byName);
		presetsChanged();
	})();
	return library;
}

const taken = (name) => FACTORY_ENVELOPES.some((p) => p.name.toLowerCase() === name.toLowerCase()) || myEnvelopePresets().presets.some((p) => p.name.toLowerCase() === name.toLowerCase());

// A new preset of mine (`update`: over my preset `name`, asked for explicitly) -- never over another one.
export async function saveEnvelopePreset(name, curve, update = false) {
	const problem = nameProblem(name);
	if (problem) throw new Error(problem);
	await myEnvelopePresets().ready;
	const mine = myEnvelopePresets().presets.some((p) => p.name === name);
	if (update ? !mine : taken(name)) throw new Error(update ? `"${name}" is not one of my envelope presets.` : `An envelope preset named "${name}" already exists. Choose another name.`);
	const res = await io.write(pathOf(name), presetJSON(name, curve), update);
	if (res.status === 409) throw new Error(`An envelope preset named "${name}" already exists. Choose another name.`);
	if (!res.ok) throw new Error(`Saving failed (${res.status} ${res.statusText}).`);
	library.presets = [...library.presets.filter((p) => p.name !== name), { name, curve }].sort(byName);
	presetsChanged();
}

export async function deleteEnvelopePreset(name) {
	await myEnvelopePresets().ready;
	const res = await io.remove(pathOf(name));
	if (!res.ok && res.status !== 404) throw new Error(`Deleting failed (${res.status} ${res.statusText}).`);
	library.presets = library.presets.filter((p) => p.name !== name);
	presetsChanged();
}

// Copy / Paste: one curve for the page (any section, any length: pasted at the destination's duration).
let clipboard = null;

const confirmed = (title, message) => (typeof app.extensionManager?.dialog?.confirm === "function" ? app.extensionManager.dialog.confirm({ title, message, type: "default" }) : Promise.resolve(window.confirm(message)));

export function toolButton(icon, css = "") {
	const b = document.createElement("button");
	b.type = "button";
	b.innerHTML = icon;
	b.style.cssText = `flex:none;box-sizing:border-box;width:24px;height:18px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};cursor:pointer;pointer-events:auto;${css}`;
	return b;
}

// The editor. `o` = { title, current() -> the envelope (null: the factory one), duration() -> the axis in envelope seconds (the waveform's
// length; 0: no audio), shown(t) -> seconds as the waveform shows them, playhead() -> envelope seconds, editable() -> true | the read-only
// reason, color() -> the section's color, commit(envelope | null) -> one change (null: the factory envelope) }.
// -> { el, paint() } (paint: from the state, the drag in progress kept).
export function createEnvelopeEditor(o) {
	const root = el("div", `box-sizing:border-box;height:${ENVELOPE_AREA_H}px;border-top:1px solid rgba(255,255,255,0.16);padding:4px 0 4px;display:flex;flex-direction:column;gap:3px;flex:none;background:${COLORS.panel};border-radius:0 0 3px 3px;pointer-events:auto;`);
	root.dataset.nexustoolsEnvelope = "1";
	const canvas = document.createElement("canvas");
	canvas.tabIndex = 0;
	canvas.style.cssText = `display:block;width:100%;height:${ENVELOPE_GRAPH_H}px;flex:none;outline:none;cursor:crosshair;touch-action:none;`;
	const bar = el("div", "display:flex;align-items:center;gap:4px;height:20px;flex:none;padding:0 4px;");
	const select = document.createElement("select");
	select.style.cssText = `flex:1 1 0;min-width:60px;max-width:220px;box-sizing:border-box;height:18px;margin:0;padding:0 2px;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:${COLORS.text};font:10px ${FONT};cursor:pointer;text-overflow:ellipsis;`;
	const position = toolButton(POST_SVG, "width:46px;");
	const power = toolButton(POWER_SVG);
	const reset = toolButton(ERASER_ICON_SVG);
	const save = toolButton(SAVE_SVG);
	const remove = toolButton(TRASH_SVG);
	reset.title = "Reset: a flat 0 dB curve (Pre / Post and Bypass stay; no preset is deleted)";
	save.title = "Save the curve as a preset of mine (or update the one it came from)";
	bar.append(el("span", `flex:none;font-weight:600;color:${COLORS.text};`, o.title), select, el("span", "flex:1 1 0;"), position, power, reset, save, remove);
	root.append(canvas, bar);
	for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu", "wheel"]) bar.addEventListener(type, (ev) => ev.stopPropagation());
	// a plain key never reaches ComfyUI from here (Delete would delete the node); Ctrl / Cmd combinations (Undo, Save) still do
	for (const type of ["keydown", "keyup", "keypress"]) root.addEventListener(type, (ev) => ev.ctrlKey || ev.metaKey || ev.stopPropagation());

	const st = { draft: null, drag: null, selected: null, hover: null, pointer: null, chosen: null };
	const stored = () => o.current() ?? defaultEnvelope(o.duration());
	const shown = () => st.draft ?? stored();
	const can = () => o.editable() === true && o.duration() > 0;
	const commit = (env) => o.commit(env);

	// --- geometry -----------------------------------------------------------------------------------------------------------------------------
	// the duration and the graph's size, read once per drawing (every point of the curve maps through them)
	let frame = null;
	let box = null; // the canvas's CSS size as its ResizeObserver last saw it: a paint (every playback tick) never lays the page out
	const cssSize = () => box ?? [canvas.clientWidth, canvas.clientHeight];
	const size = () => frame ?? { w: Math.max(1, cssSize()[0] - ENVELOPE_SCALE_W), h: cssSize()[1], d: o.duration() };
	const xOf = (t) => (t / (size().d || 1)) * size().w;
	const tOf = (x) => (x / size().w) * (size().d || 1);
	const yOf = (level) => PAD_Y + (1 - level) * (size().h - 2 * PAD_Y);
	const levelOf = (y) => 1 - (y - PAD_Y) / (size().h - 2 * PAD_Y);
	const local = (ev) => {
		const r = canvas.getBoundingClientRect();
		const k = r.width / (canvas.clientWidth || 1); // the graph's zoom on screen
		return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k };
	};
	const handlePos = (p, which) => ({ x: xOf(p.time + p[which][0]), y: yOf(p.level + p[which][1]) });
	function hit(pos) {
		const env = shown();
		const sel = env.points[st.selected];
		if (sel?.smooth) for (const which of ["in", "out"]) {
			if (!sel[which][0] && !sel[which][1]) continue;
			const h = handlePos(sel, which);
			if (Math.hypot(h.x - pos.x, h.y - pos.y) <= HIT) return { handle: which, index: st.selected };
		}
		let best = null;
		env.points.forEach((p, i) => {
			const d = Math.hypot(xOf(p.time) - pos.x, yOf(p.level) - pos.y);
			if (d <= HIT && (!best || d < best.d)) best = { index: i, d };
		});
		if (best) return { point: best.index };
		if (pos.x >= 0 && pos.x <= size().w && Math.abs(yOf(levelAt(polyline(env), tOf(pos.x))) - pos.y) <= HIT) return { curve: tOf(pos.x) };
		return null;
	}

	// --- drawing ------------------------------------------------------------------------------------------------------------------------------
	function draw() {
		frame = size();
		try {
			drawFrame();
		} finally {
			frame = null;
		}
	}
	function drawFrame() {
		const [w, h] = cssSize();
		if (!w || !h) return;
		const s = (window.devicePixelRatio || 1) * Math.max(1, app.canvas?.ds?.scale || 1);
		const [pw, ph] = [Math.round(w * s), Math.round(h * s)];
		if (canvas.width !== pw) canvas.width = pw;
		if (canvas.height !== ph) canvas.height = ph;
		const ctx = canvas.getContext("2d");
		ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
		const gw = size().w;
		const d = size().d;
		const color = o.color();
		ctx.fillStyle = COLORS.panel;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = COLORS.bg;
		ctx.fillRect(0, 0, gw, h);
		// the scale: a faint line per mark, 0 dB clear, silence at the bottom; the labels in the right-hand column
		ctx.font = `9px ${FONT}`;
		ctx.textBaseline = "middle";
		ctx.textAlign = "left";
		ctx.fillStyle = COLORS.grid;
		for (const db of GRID_DB) ctx.fillRect(0, Math.round(yOf(dbToLevel(db))), gw, 1);
		ctx.fillRect(0, Math.round(yOf(0)), gw, 1);
		ctx.fillStyle = COLORS.unity;
		ctx.fillRect(0, Math.round(yOf(UNITY)), gw, 1);
		ctx.fillStyle = COLORS.dim;
		for (const db of LABEL_DB) ctx.fillText(`${db > 0 ? "+" : ""}${db}`, gw + 6, yOf(dbToLevel(db)));
		ctx.fillText("-∞", gw + 6, yOf(0) - 1);
		if (!d) {
			ctx.textAlign = "center";
			ctx.fillText("No audio yet: the envelope follows the waveform above", gw / 2, h / 2, gw - 12);
			return;
		}
		// time: a faint line every "round" step, about 8 across
		const step = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((v) => d / v <= 10) ?? 1200;
		ctx.fillStyle = COLORS.grid;
		for (let t = step; t < d; t += step) ctx.fillRect(Math.round(xOf(t)), 0, 1, h);
		const env = shown();
		const on = env.enabled;
		const line = polyline(env);
		const end = envelopeEnd(env);
		// the curve (the DSP's polyline), filled faintly under it; past its end (the audio longer): its last level, dashed
		ctx.beginPath();
		ctx.moveTo(0, yOf(line.levels[0]));
		line.times.forEach((t, i) => ctx.lineTo(xOf(Math.min(t, d)), yOf(line.levels[i])));
		ctx.lineTo(xOf(Math.min(end, d)), h);
		ctx.lineTo(0, h);
		ctx.closePath();
		ctx.fillStyle = tintOf(on ? color : COLORS.off, 0.13);
		ctx.fill();
		ctx.beginPath();
		line.times.forEach((t, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, xOf(t), yOf(line.levels[i])));
		ctx.strokeStyle = on ? color : COLORS.off;
		ctx.lineWidth = 1.6;
		ctx.setLineDash(on ? [] : [4, 3]);
		ctx.save();
		ctx.beginPath();
		ctx.rect(0, 0, gw, h);
		ctx.clip();
		ctx.beginPath();
		line.times.forEach((t, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, xOf(t), yOf(line.levels[i])));
		ctx.stroke();
		if (end < d) {
			ctx.setLineDash([3, 3]);
			ctx.beginPath();
			ctx.moveTo(xOf(end), yOf(line.levels.at(-1)));
			ctx.lineTo(gw, yOf(line.levels.at(-1)));
			ctx.stroke();
		}
		ctx.setLineDash([]);
		// the selected point's handles
		const sel = env.points[st.selected];
		if (sel?.smooth && can()) {
			for (const which of ["in", "out"]) {
				if (!sel[which][0] && !sel[which][1]) continue;
				const hp = handlePos(sel, which);
				ctx.strokeStyle = "rgba(255,255,255,0.55)";
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.moveTo(xOf(sel.time), yOf(sel.level));
				ctx.lineTo(hp.x, hp.y);
				ctx.stroke();
				ctx.fillStyle = "#ffffff";
				ctx.beginPath();
				ctx.arc(hp.x, hp.y, 2.6, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		// the points: a circle smooth, a square corner; the selected one filled
		env.points.forEach((p, i) => {
			if (p.time > d + 1e-9) return;
			const [x, y] = [xOf(p.time), yOf(p.level)];
			const r = i === st.selected ? 4 : i === st.hover ? 3.6 : 3;
			ctx.fillStyle = i === st.selected ? (on ? color : "#ffffff") : COLORS.bg;
			ctx.strokeStyle = on ? color : "#bdbdbd";
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			if (p.smooth) ctx.arc(x, y, r, 0, Math.PI * 2);
			else ctx.rect(x - r, y - r, 2 * r, 2 * r);
			ctx.fill();
			ctx.stroke();
		});
		ctx.restore();
		// the playhead (the waveform's)
		const px = Math.min(Math.max(xOf(o.playhead()), 0.5), gw - 0.5);
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(px - 0.5, 0, 1, h);
		// the point hovered or dragged: its time and gain
		const tell = st.drag?.index ?? st.hover;
		const p = env.points[tell];
		if (p && p.time <= d + 1e-9) {
			const text = `${o.shown(p.time).toFixed(2)} s · ${formatDb(p.level)}${p.smooth ? "" : " · corner"}`;
			ctx.font = `10px ${FONT}`;
			const tw = ctx.measureText(text).width + 8;
			const x = Math.min(Math.max(xOf(p.time) - tw / 2, 1), gw - tw - 1);
			const y = yOf(p.level) > h / 2 ? Math.max(1, yOf(p.level) - 22) : Math.min(h - 17, yOf(p.level) + 7);
			ctx.fillStyle = "rgba(0,0,0,0.78)";
			ctx.fillRect(x, y, tw, 16);
			ctx.fillStyle = COLORS.text;
			ctx.textAlign = "left";
			ctx.fillText(text, x + 4, y + 8);
		}
		if (end > d + 1e-9) {
			ctx.font = `9px ${FONT}`;
			ctx.textAlign = "right";
			ctx.fillStyle = COLORS.dim;
			ctx.fillText(`envelope to ${o.shown(end).toFixed(2)} s (right click: Fit End to Audio)`, gw - 4, 9);
		}
	}

	// --- toolbar ------------------------------------------------------------------------------------------------------------------------------
	const mine = () => myEnvelopePresets().presets;
	const presetCurve = (key) => (key?.startsWith("factory:") ? FACTORY_ENVELOPES.find((p) => `factory:${p.name}` === key) : mine().find((p) => `user:${p.name}` === key))?.curve;
	function paintBar() {
		const env = shown();
		const editable = can();
		const exact = presetKeyOf(env, mine());
		const origin = env.preset && presetCurve(env.preset) ? env.preset : null;
		const key = exact ?? "custom";
		const label = exact ? exact.slice(exact.indexOf(":") + 1) : origin ? `${origin.slice(origin.indexOf(":") + 1)} · Modified` : "Custom";
		const options = JSON.stringify([key, label, mine().map((p) => p.name)]);
		if (select.dataset.options !== options) {
			select.dataset.options = options;
			select.replaceChildren();
			const custom = new Option(label, "custom");
			custom.disabled = true;
			custom.hidden = key !== "custom";
			const factory = document.createElement("optgroup");
			factory.label = "DEFAULT PRESETS";
			factory.append(...FACTORY_ENVELOPES.map((p) => new Option(p.name, `factory:${p.name}`)));
			const user = document.createElement("optgroup");
			user.label = "MY PRESETS";
			if (mine().length) user.append(...mine().map((p) => new Option(p.name, `user:${p.name}`)));
			else user.append(Object.assign(new Option("(none saved yet)", ""), { disabled: true }));
			select.append(custom, factory, user);
		}
		select.value = key;
		select.title = `Envelope preset: ${label}${key === "custom" && !origin ? " (the curve matches no preset)" : ""}. Choosing one draws its curve over this audio's length (Pre / Post and Bypass stay)`;
		const pre = env.position === "pre";
		position.innerHTML = pre ? PRE_SVG : POST_SVG;
		position.dataset.position = env.position;
		position.title = pre
			? "Processing order: Pre-FX (Curve → FX). The envelope shapes the sound before this strip's FX: they react to the shaped sound and their tails (echo, reverb) ring on. Click: Post-FX"
			: "Processing order: Post-FX (FX → Curve). The envelope shapes what this strip's FX give out, their tails included (their latency followed). Click: Pre-FX";
		power.style.background = env.enabled ? o.color() : "#222";
		power.style.color = env.enabled ? "#111" : COLORS.dim;
		power.style.borderColor = env.enabled ? o.color() : "#4a4a4a";
		power.title = env.enabled ? "Envelope on. Click: Bypass (the curve is kept)" : "Bypassed: the curve is kept but not applied. Click: on";
		const own = exact?.startsWith("user:") ? exact.slice(5) : origin?.startsWith("user:") ? origin.slice(5) : null;
		remove.title = own ? `Delete my envelope preset "${own}" (asked first)` : "Delete: choose one of my presets first (a default preset cannot be deleted)";
		remove.dataset.name = own ?? "";
		for (const b of [select, position, power, reset, save]) b.disabled = !editable;
		remove.disabled = !editable || !own;
		for (const b of [select, position, power, reset, save, remove]) b.style.opacity = b.disabled ? "0.45" : "";
		if (o.editable() !== true) for (const b of [select, position, power, reset, save]) b.title = `${o.editable()}: shown as the last run used it`;
	}
	const tintOf = (hex, a) => {
		const n = parseInt(String(hex).slice(1), 16);
		return Number.isNaN(n) ? `rgba(128,128,128,${a})` : `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
	};

	select.addEventListener("pointerdown", (ev) => ev.stopPropagation());
	select.addEventListener("change", () => {
		const curve = presetCurve(select.value);
		if (curve && can()) {
			const env = stored();
			commit({ ...envelopeOfCurve(curve, o.duration(), env.position, select.value), enabled: env.enabled }); // (its Pre / Post and Bypass stay)
			st.selected = null;
		}
		paint();
	});
	position.addEventListener("click", () => can() && commit({ ...stored(), position: stored().position === "pre" ? "post" : "pre" }));
	power.addEventListener("click", () => can() && commit({ ...stored(), enabled: !stored().enabled }));
	reset.addEventListener("click", () => {
		if (!can()) return;
		st.selected = null;
		const env = stored();
		commit({ ...defaultEnvelope(o.duration()), enabled: env.enabled, position: env.position });
	});
	save.addEventListener("click", (event) => {
		if (!can()) return;
		const env = stored();
		const origin = env.preset?.startsWith("user:") && mine().some((p) => `user:${p.name}` === env.preset) ? env.preset.slice(5) : null;
		const run = async (update) => {
			const name = update ? origin : await askName("Save envelope preset", "");
			if (name == null) return;
			try {
				if (update && !(await confirmed("Update envelope preset", `Replace my envelope preset "${name}" with this curve?`))) return;
				await saveEnvelopePreset(String(name), curveOf(env), update);
				commit({ ...env, preset: `user:${name}` });
				toast("success", `Envelope preset "${name}" ${update ? "updated" : "saved"}.`);
			} catch (e) {
				toast("warn", e.message);
			}
		};
		const items = [{ content: "Save as new envelope preset…", callback: () => void run(false) }];
		if (origin && presetKeyOf(env, mine()) !== `user:${origin}`) items.push({ content: `Update "${origin}"`, callback: () => void run(true) });
		if (items.length === 1) return void run(false);
		new window.LiteGraph.ContextMenu(items, { event });
	});
	remove.addEventListener("click", async () => {
		const name = remove.dataset.name;
		if (!name || !can()) return;
		if (!(await confirmed("Delete envelope preset", `Delete my envelope preset "${name}"? Envelopes drawn from it keep their curves.`))) return;
		try {
			await deleteEnvelopePreset(name);
			toast("success", `Envelope preset "${name}" deleted.`);
		} catch (e) {
			toast("error", e.message);
		}
	});

	// --- the mouse ------------------------------------------------------------------------------------------------------------------------------
	canvas.addEventListener("pointerdown", (ev) => {
		ev.stopPropagation(); // never a node / graph drag from the graph
		if (ev.button !== 0) return;
		ev.preventDefault();
		canvas.focus({ preventScroll: true });
		if (!can()) return;
		const pos = local(ev);
		const found = hit(pos);
		let env = stored();
		if (found?.curve !== undefined) {
			const made = insertPoint(env, found.curve);
			if (!made) return;
			env = made.env;
			st.selected = made.index;
			st.draft = env;
			st.drag = { index: made.index, start: pos, env, moved: true, inserted: true };
		} else if (found?.handle) st.drag = { index: found.index, handle: found.handle, start: pos, env, moved: false };
		else if (found?.point !== undefined) {
			st.selected = found.point;
			st.drag = { index: found.point, start: pos, env, moved: false };
		} else {
			st.selected = null;
			st.drag = null;
		}
		if (st.drag) canvas.setPointerCapture(ev.pointerId);
		paint();
	});
	canvas.addEventListener("pointermove", (ev) => {
		const pos = local(ev);
		const drag = st.drag;
		if (!drag) {
			const found = can() ? hit(pos) : null;
			const hover = found?.point ?? null;
			canvas.style.cursor = found?.point !== undefined || found?.handle ? "grab" : found?.curve !== undefined ? "copy" : "crosshair";
			if (hover !== st.hover) {
				st.hover = hover;
				draw();
			}
			return;
		}
		if (!drag.moved && Math.hypot(pos.x - drag.start.x, pos.y - drag.start.y) < DRAG_THRESHOLD_PX) return;
		drag.moved = true;
		const p = drag.env.points[drag.index];
		if (drag.handle) {
			const h = [tOf(pos.x) - p.time, levelOf(pos.y) - p.level];
			st.draft = moveHandle(drag.env, drag.index, drag.handle, h);
		} else {
			const dt = tOf(pos.x - drag.start.x);
			const dl = levelOf(pos.y) - levelOf(drag.start.y);
			st.draft = movePoint(drag.env, drag.index, p.time + dt, p.level + dl);
		}
		draw();
	});
	const finish = () => {
		const drag = st.drag;
		st.drag = null;
		const env = st.draft;
		st.draft = null;
		if (drag?.moved && env) commit({ ...env, preset: env.preset });
		else paint();
	};
	canvas.addEventListener("pointerup", finish);
	canvas.addEventListener("pointercancel", finish);
	canvas.addEventListener("pointerleave", () => {
		if (st.hover === null || st.drag) return;
		st.hover = null;
		draw();
	});
	for (const type of ["mousedown", "click", "wheel"]) canvas.addEventListener(type, (ev) => ev.stopPropagation());
	canvas.addEventListener("dblclick", (ev) => {
		ev.stopPropagation();
		ev.preventDefault();
		if (!can()) return;
		const found = hit(local(ev));
		if (found?.point === undefined) return;
		st.selected = found.point;
		commit(toggleSmooth(stored(), found.point));
	});
	canvas.addEventListener("contextmenu", (ev) => {
		ev.stopPropagation();
		ev.preventDefault();
		if (!can()) return;
		const found = hit(local(ev));
		const env = stored();
		if (found?.point !== undefined && found.point > 0 && found.point < env.points.length - 1) {
			st.selected = null;
			st.hover = null;
			return commit(deletePoint(env, found.point));
		}
		const d = o.duration();
		const items = [
			{ content: "Copy Envelope", callback: () => ((clipboard = curveOf(env)), toast("info", "Envelope copied: paste it on any Mixer track or Master, or any Voice Changer section.")) },
			{ content: "Paste Envelope", disabled: !clipboard, callback: () => clipboard && commit({ ...envelopeOfCurve(clipboard, d, env.position, null), enabled: env.enabled }) },
			{ content: "Mirror Horizontal", callback: () => commit({ ...mirrorEnvelope(env), enabled: env.enabled }) },
		];
		if (Math.abs(envelopeEnd(env) - d) > MIN_GAP / 2) items.push({ content: `Fit End to Audio (${o.shown(d).toFixed(2)} s)`, callback: () => commit(fitEnd(env, d)) });
		new window.LiteGraph.ContextMenu(items, { event: ev });
	});
	canvas.addEventListener("keydown", (ev) => {
		if (!can() || ev.ctrlKey || ev.metaKey) return;
		const env = stored();
		if ((ev.key === "Delete" || ev.key === "Backspace") && st.selected > 0 && st.selected < env.points.length - 1) {
			ev.preventDefault();
			const i = st.selected;
			st.selected = null;
			commit(deletePoint(env, i));
		} else if (ev.key === "Escape") {
			st.selected = null;
			draw();
		}
	});
	new ResizeObserver(([e]) => ((box = [e.contentRect.width, e.contentRect.height]), draw())).observe(canvas);
	editors.add(new WeakRef(root));
	repaints.set(root, paintBar);
	myEnvelopePresets();

	// paint runs on every playback tick (the playhead): the toolbar is rebuilt only when what it shows changed, never during a drag (its
	// release commits and paints) -- a button's icon replaced under a press would lose the click
	let barKey = null;
	function paint() {
		if (st.selected !== null && st.selected >= shown().points.length) st.selected = null;
		const key = JSON.stringify([shown(), o.editable(), o.duration() > 0, o.color()]);
		if (!st.drag && key !== barKey) {
			barKey = key;
			paintBar();
		}
		draw();
	}
	return { el: root, paint, draw };
}

// The E button's look: `open` (its editor shown: filled, as EQ / FX), `active` (an envelope that changes the sound: a dot, open or not).
export function paintEnvelopeButton(button, { open, active, color, title }) {
	button.style.background = open ? color : "#222";
	button.style.color = open ? "#111" : active ? color : COLORS.text;
	button.style.borderColor = open || active ? color : "#4a4a4a";
	button.style.fontWeight = active ? "700" : "";
	button.dataset.active = active ? "1" : "";
	let dot = button.querySelector("[data-nexustools-envelope-dot]");
	if (!dot) {
		dot = el("span", "position:absolute;top:1px;right:1px;width:4px;height:4px;border-radius:50%;pointer-events:none;");
		dot.dataset.nexustoolsEnvelopeDot = "1";
		button.style.position = "relative";
		button.append(dot);
	}
	dot.style.display = active ? "" : "none";
	dot.style.background = open ? "#111" : color;
	button.title = title;
}
