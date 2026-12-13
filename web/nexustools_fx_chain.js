// NexusTools FX chain (pure: no ComfyUI import) -- nodes/fx_chain.py's twin. An ordered list of effects as configuration only, never audio:
//   { schema_version: 1, effects: [{ id, enabled, params }] }   (in processing order)
// An FX Loader edits one (web/nexustools_fx_loader.js); a Mixer strip runs one, live (fxChain / syncFx) and in its backend; a Mixer preset
// keeps one (effects.fx_chain), applied over the strip's Loader only where that Loader holds its effects (resolveFx).
// De-Plosive reduces microphone pops (its DSP: web/nexustools_deplosive_processor.js). The standard effects (standardFx) each play through
// their own AudioWorklet processor (web/nexustools_<effect>_processor.js) and run offline in nodes/<effect>.py. Gain (id test_gain, its
// first effect: the id is kept for saved chains and presets) is a plain gain played by a native GainNode.

import { lookaheadSamples } from "./nexustools_deplosive_processor.js";
import { limiterLatency } from "./nexustools_limiter_processor.js";
import { CINEMATIC_DEFAULTS, FX_CATALOGUE, FX_FAMILIES } from "./nexustools_fx_catalogue.js";
import { CINEMATIC_ADDED, CINEMATIC_RANGES, MOD_KINDS, NOISE_KINDS, RADIO_LOOKAHEAD_S, ROGER_NAMES, SIGNAL_KINDS, impulseResponse, irLength, pitchLatency, tailSeconds } from "./nexustools_cinematic_dsp.js";

export const FX_SCHEMA_VERSION = 1;

// De-Plosive's factory profiles: starting points (the user's own presets are web/nexustools_fx_presets.js'). The Profile shown is derived
// from the values (profileOf), never stored.
export const DE_PLOSIVE_PROFILES = Object.freeze({
	Mild: Object.freeze({ sensitivity: 0.4, strength: 0.35, frequency_limit: 180 }),
	Balanced: Object.freeze({ sensitivity: 0.5, strength: 0.5, frequency_limit: 250 }),
	Strong: Object.freeze({ sensitivity: 0.65, strength: 0.7, frequency_limit: 350 }),
});

// The sliders of the standard effects move along a ladder of exact values: steps(scale, [from, to, step], ...) -- integers, divided by scale
// (so 0.1 is the same number as the literal 0.1) -- from..to inclusive, each segment its own step. A value off the ladder (a loaded preset)
// is kept as it is; its slider shows the nearest step.
export function steps(scale, ...segments) {
	const out = [];
	for (const [from, to, step] of segments) for (let v = from; v <= to; v += step) if (out.at(-1) !== v / scale) out.push(v / scale);
	return out;
}
// times in ms: 0.1 ms steps to 1 ms, 0.5 to 20, 1 to 100, 5 to 500, 10 beyond
const msLadder = (from, to) => steps(10, [1, 10, 1], [10, 200, 5], [200, 1000, 10], [1000, 5000, 50], [5000, 20000, 100]).filter((v) => v >= from && v <= to);
const decimal = (v) => String(Math.round(v * 10) / 10);
const DB = (v) => `${decimal(v)} dB`;
const MS = (v) => `${decimal(v)} ms`;

// Compressor's factory profiles: starting points (V1)
export const COMPRESSOR_PROFILES = Object.freeze({
	Gentle: Object.freeze({ threshold_db: -18, ratio: 2, attack_ms: 20, release_ms: 180, knee_db: 12, makeup_db: 0 }),
	Balanced: Object.freeze({ threshold_db: -18, ratio: 4, attack_ms: 10, release_ms: 120, knee_db: 6, makeup_db: 0 }),
	Strong: Object.freeze({ threshold_db: -24, ratio: 6, attack_ms: 5, release_ms: 100, knee_db: 6, makeup_db: 0 }),
});

// Limiter's factory profiles (V1)
export const LIMITER_PROFILES = Object.freeze({
	Transparent: Object.freeze({ ceiling_db: -1, release_ms: 200 }),
	Balanced: Object.freeze({ ceiling_db: -1, release_ms: 100 }),
	Fast: Object.freeze({ ceiling_db: -0.5, release_ms: 50 }),
});

// Gate / Expander's factory profiles (V1); Voice Gate is the default
export const GATE_EXPANDER_PROFILES = Object.freeze({
	Expander: Object.freeze({ threshold_db: -45, ratio: 2, range_db: 18, attack_ms: 8, hold_ms: 40, release_ms: 200 }),
	"Voice Gate": Object.freeze({ threshold_db: -40, ratio: 6, range_db: 40, attack_ms: 5, hold_ms: 50, release_ms: 150 }),
	"Hard Gate": Object.freeze({ threshold_db: -35, ratio: 20, range_db: 80, attack_ms: 2, hold_ms: 40, release_ms: 100 }),
});

// Stereo Width's factory profiles (V1); width 1 = 100 %
export const STEREO_WIDTH_PROFILES = Object.freeze({
	Mono: Object.freeze({ width: 0 }),
	Natural: Object.freeze({ width: 1 }),
	Wide: Object.freeze({ width: 1.4 }),
});

// Saturation / Distortion's factory profiles (V1); Heavy's -3 dB Output is a setting of the profile, never added by itself
export const SATURATION_PROFILES = Object.freeze({
	Light: Object.freeze({ drive_db: 4, mix: 1, output_db: 0 }),
	Balanced: Object.freeze({ drive_db: 6, mix: 1, output_db: 0 }),
	Heavy: Object.freeze({ drive_db: 16, mix: 1, output_db: -3 }),
});

const RATIO_LADDER = steps(10, [10, 50, 1], [50, 200, 5]);
const ratioText = (v) => `${decimal(v)}:1`;

// An effect's controls: Profile (two columns wide; then Simple / Advanced for an effect with a Simple set), Save and Load on the first row,
// its controls under it -- a slider with its value field ({ ladder, text }), a choice ({ choices: [[value, name], ...] }) or an input-folder
// audio file ({ file: true }). `when(params)`: the control counts only then (another control turns it off: an effect's Type, a frequency at
// 0) -- otherwise it stays in its place, greyed and locked, its value kept. As many columns as the area's width holds (editorGeometry).
// A slider's subtle color by what it sets -- a level, a frequency, a time, a space -- the same in every effect's controls.
const SLIDER_TINTS = { level: "#4f9fff", frequency: "#4fcf6f", time: "#ffae3d", space: "#b07cff", other: "#a3abb6" };
const sliderTint = (key) => SLIDER_TINTS[
	/_hz$|_q$/.test(key) ? "frequency"
		: /_db$|^level|^mix$|^gain|^squash$|^depth$|^loss$|^air$|^level_follow$/.test(key) ? "level"
			: /_ms$|_s$|^rate$|^rt60$|^feedback$|^roger_stretch$/.test(key) ? "time"
				: /_m$|^refl_|_ratio$|^width$/.test(key) ? "space" : "other"];

const el = (tag, css, text) => {
	const e = document.createElement(tag);
	e.style.cssText = css;
	if (text !== undefined) e.textContent = text;
	return e;
};
const INPUT_CSS = "box-sizing:border-box;height:18px;margin:0;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:#e6e6e6;font:11px 'Segoe UI', system-ui, sans-serif;";
const BORDER = "#3d4148", REFUSED = "#ff6b6b";

// Widths by characters (11 px Segoe UI; tabular figures, a digit is about 6.1 px): a value field is as wide as its control's longest value, the
// labels as the effect's longest name -- never what is shown now, so nothing moves while a value changes; the node's width alone changes the
// columns. A choice whose longest option does not fit a cell takes two.
const CHAR_PX = 6.3;
const charsPx = (n) => Math.ceil(n * CHAR_PX);
const longest = (texts) => Math.max(0, ...texts.map((t) => String(t).length));
const SLIDER_MIN = 44, ARROWS = 12, GAP = 5, COLUMN_GAP = 10, ROW = 20, ROW_GAP = 3;
function editorGeometry(controls) {
	const label = charsPx(longest(["Profile", ...controls.map((c) => c.name)]));
	const field = charsPx(longest(controls.flatMap((c) => (c.ladder ? c.ladder.map(c.text) : [])))) + 8;
	const column = label + GAP + SLIDER_MIN + GAP + field + ARROWS;
	const span = (c) => (c.choices && label + GAP + charsPx(longest(c.choices.map(([, n]) => n))) + 24 > column ? 2 : 1);
	return { label, field, column, span };
}
// the rows `spans` take in `columns` (CSS grid placement: an item that does not fit the rest of a row starts the next)
function gridRows(spans, columns) {
	let at = 0;
	for (const n of spans) {
		const s = Math.min(n, columns);
		if ((at % columns) + s > columns) at += columns - (at % columns);
		at += s;
	}
	return Math.ceil(at / columns);
}

// A value as typed: a number, its unit optional ("-12", "-12 dB", "1.2k", "1.2 kHz", "50%", "4:1", "Off"); a percentage is stored as a
// fraction, kHz as Hz. Rounded to the ladder's own precision; NaN when it is no number or outside the ladder's ends.
export function parseValue(typed, ladder, text) {
	const s = String(typed).trim().replace(",", ".").replace("−", "-");
	if (/^off$/i.test(s)) return ladder.find((v) => text(v) === "Off") ?? NaN;
	const m = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*(k?)/i.exec(s);
	if (!m) return NaN;
	let v = Number(m[1]) * (m[2] ? 1000 : 1);
	if (text(ladder.at(-1)).endsWith("%")) v /= 100;
	v = Number(v.toFixed(longest(ladder.map((x) => String(x).split(".")[1] ?? ""))));
	return v >= ladder[0] && v <= ladder.at(-1) ? v : NaN;
}
// the ladder's index nearest `v` (a value off the ladder -- a loaded preset, a typed one -- keeps its own; its slider shows the nearest step)
function nearest(ladder, v) {
	const at = ladder.findIndex((x) => x >= v);
	if (at < 0) return ladder.length - 1;
	return at > 0 && v - ladder[at - 1] < ladder[at] - v ? at - 1 : at;
}

// A slider's value field: the value as text, typed -- Enter applies, Escape or leaving the field cancels, a value it cannot take (no number,
// outside the range) is refused in red -- or stepped along the slider's ladder with ▲ ▼ or the Up / Down keys. No wheel: a wheel over the
// node stays ComfyUI's. put(value): applied (a finished edit).
function valueField({ ladder, text, get, put, width }) {
	const box = el("span", "flex:none;display:flex;align-items:center;height:18px;");
	const field = el("input", `${INPUT_CSS}width:${width}px;padding:0 3px;border-radius:3px 0 0 3px;font-variant-numeric:tabular-nums;text-align:right;`);
	Object.assign(field, { type: "text", inputMode: "decimal", spellcheck: false, autocomplete: "off" });
	field.title = `Type a value from ${text(ladder[0])} to ${text(ladder.at(-1))}: Enter applies it, Escape cancels. ▲ ▼ or the Up / Down keys: the next value`;
	field.dataset.nexustoolsFxValue = "1";
	const show = () => {
		if (document.activeElement !== field) field.value = text(get());
		field.style.borderColor = BORDER;
	};
	const step = (dir) => {
		const v = get();
		const next = dir > 0 ? ladder.find((x) => x > v) : ladder.findLast((x) => x < v);
		if (next !== undefined) put(next);
	};
	const arrows = el("span", "flex:none;display:flex;flex-direction:column;");
	for (const [dir, glyph, corner] of [[1, "▲", "border-top-right-radius:3px;"], [-1, "▼", "border-bottom-right-radius:3px;border-top:0;"]]) {
		const b = el("button", `display:block;box-sizing:border-box;width:${ARROWS}px;height:9px;margin:0;padding:0;border:1px solid ${BORDER};border-left:0;${corner}background:#26282c;color:#b9bec6;font:6px/7px sans-serif;cursor:pointer;`, glyph);
		b.type = "button";
		b.tabIndex = -1;
		b.title = dir > 0 ? "Next value" : "Previous value";
		b.dataset.nexustoolsFxStep = String(dir);
		b.addEventListener("pointerdown", (e) => e.stopPropagation());
		b.addEventListener("click", (e) => (e.stopPropagation(), step(dir)));
		arrows.append(b);
	}
	field.addEventListener("focus", () => field.select());
	field.addEventListener("blur", show);
	field.addEventListener("keydown", (e) => {
		e.stopPropagation(); // typing is never a ComfyUI shortcut
		if (e.key === "Enter") {
			const v = parseValue(field.value, ladder, text);
			if (Number.isNaN(v)) return void (field.style.borderColor = REFUSED);
			put(v);
			field.blur();
		} else if (e.key === "Escape") field.blur();
		else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			e.preventDefault();
			step(e.key === "ArrowUp" ? 1 : -1);
			field.value = text(get());
			field.select();
		}
	});
	box.append(field, arrows);
	return { box, field, show, lock: (off) => [field, ...arrows.children].forEach((c) => (c.disabled = off)) };
}

// Simple / Advanced: an effect with many controls shows its essential ones (its editor's `simple` keys) or all of them. A choice of the editor
// only, kept per effect in this browser -- never a parameter: the hidden controls keep their values and stay in effect.
const MODE_KEY = "nexustools.fxEditorMode";
const editorModes = (() => {
	try {
		return JSON.parse(globalThis.localStorage?.getItem(MODE_KEY) ?? "{}") ?? {};
	} catch {
		return {}; // an unreadable stored choice: the defaults
	}
})();
export const FX_EDITOR_MODE_EVENT = "nexustools-fx-editor-mode";
export const fxEditorMode = (id) => (FX_EFFECTS[id]?.editor?.simple ? editorModes[id] ?? "simple" : "advanced");
export function setFxEditorMode(id, mode) {
	editorModes[id] = mode;
	try {
		globalThis.localStorage?.setItem(MODE_KEY, JSON.stringify(editorModes));
	} catch {
		// storage refused (private browsing): the choice holds for this session
	}
	globalThis.dispatchEvent?.(new CustomEvent(FX_EDITOR_MODE_EVENT, { detail: { id, mode } }));
}
// the controls an effect's editor shows now
export function editorControls(id) {
	const editor = FX_EFFECTS[id]?.editor;
	const simple = fxEditorMode(id) === "simple" ? editor.simple : null;
	return (editor?.controls ?? []).filter((c) => !simple || simple.includes(c.key));
}

// `id`: the effect (its Simple / Advanced mode); `simple`: its Simple controls' keys (none: one mode)
function sliderEditor(controls, id = null, simple = null) {
	const geo = editorGeometry(controls);
	const editor = ({ params, editable, set, tools }) => {
		let p = { ...params };
		// the area's body, whole: rows beyond it scroll inside
		const frame = el("div", "position:relative;flex:1;min-width:0;height:100%;");
		const grid = el("div", `position:absolute;inset:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill, minmax(${geo.column}px, 1fr));grid-auto-rows:${ROW}px;column-gap:${COLUMN_GAP}px;row-gap:${ROW_GAP}px;align-items:center;align-content:start;`);
		frame.append(grid);
		const cell = (name, title, ...children) => {
			const c = el("div", `display:flex;align-items:center;gap:${GAP}px;min-width:0;height:${ROW}px;white-space:nowrap;`);
			const label = el("span", `flex:none;box-sizing:border-box;width:${geo.label}px;overflow:hidden;text-overflow:ellipsis;color:#b9bec6;`, name);
			label.title = title;
			c.append(label, ...children);
			return c;
		};
		const views = []; // { c, cell, show(), lock(off), on }
		// another control's value turns `when` controls on or off: greyed and locked in their place, their values kept
		const activity = () => {
			for (const v of views) {
				const on = editable && (!v.c.when || v.c.when(p));
				if (on === v.on) continue;
				v.on = on;
				v.lock(!on);
				const inactive = editable && !on;
				v.cell.style.opacity = inactive ? "0.4" : "1";
				v.cell.title = inactive ? `Inactive with the other settings (its value is kept): ${v.c.title}` : "";
				v.cell.dataset.nexustoolsFxInactive = inactive ? "1" : "";
			}
		};
		const write = (next, commit) => {
			p = next;
			activity();
			if (commit) for (const v of views) v.show();
			tools.update({ ...p });
			set({ ...p }, commit);
		};
		const profile = cell("Profile", "Factory profiles, your saved presets; Custom: values set by hand", tools.profile, ...(simple ? [modeSwitch(id, controls, simple, p)] : []));
		profile.style.gridColumn = "span 2";
		const buttons = el("div", "display:flex;justify-content:flex-end;align-items:center;gap:4px;min-width:0;");
		buttons.append(tools.save, tools.load);
		grid.append(profile, buttons);
		for (const c of simple ? editorControls(id) : controls) {
			const { key, name, title, ladder, text, choices, file, then } = c;
			let view;
			if (choices || file) {
				const sel = el("select", `${INPUT_CSS}flex:1;min-width:0;padding:0 2px;`);
				const label = () => (sel.title = sel.selectedOptions[0]?.textContent ?? "");
				const fill = (list) => {
					sel.replaceChildren(...list.map(([v, n]) => Object.assign(el("option", "", n), { value: String(v) })));
					if (![...sel.options].some((o) => o.value === String(p[key]))) sel.append(Object.assign(el("option", "", String(p[key])), { value: String(p[key]) }));
					sel.value = String(p[key]);
					label();
				};
				fill(choices ?? [["", "None"]]);
				if (file) inputAudioFiles().then((names) => fill([["", "None"], ...names.map((f) => [f, f])]));
				sel.addEventListener("change", () => {
					const next = { ...p, [key]: file ? sel.value : Number(sel.value) };
					label();
					write(then ? then(next, p) : next, true);
				});
				view = { cell: cell(name, title, sel), show: () => ((sel.value = String(p[key])), label()), lock: (off) => (sel.disabled = off) };
			} else {
				const s = el("input", `flex:1;min-width:${SLIDER_MIN}px;margin:0;cursor:pointer;accent-color:${sliderTint(key)};`);
				Object.assign(s, { type: "range", min: "0", max: String(ladder.length - 1), step: "1" });
				const value = valueField({ ladder, text, width: geo.field, get: () => p[key], put: (v) => ((s.value = String(nearest(ladder, v))), write({ ...p, [key]: v }, true)) });
				const read = () => ({ ...p, [key]: ladder[Number(s.value)] });
				// a drag: its own value field and the controls it turns on or off follow at once, the audio too (set, unfinished); the release
				// writes it (set, finished)
				s.addEventListener("input", () => {
					const next = read();
					p = next;
					value.show();
					write(next, false);
				});
				s.addEventListener("change", () => write(read(), true));
				view = { cell: cell(name, title, s, value.box), show: () => ((s.value = String(nearest(ladder, p[key]))), value.show()), lock: (off) => ((s.disabled = off), value.lock(off)) };
			}
			view.c = c;
			view.on = null;
			view.cell.dataset.nexustoolsFxControl = key;
			if (geo.span(c) > 1) view.cell.style.gridColumn = "span 2";
			view.show();
			views.push(view);
			grid.append(view.cell);
		}
		if (!editable) for (const v of views) v.lock(true);
		activity();
		return frame;
	};
	return Object.assign(editor, { controls, geometry: geo, simple });
}

// Simple | Advanced (two small toggles): the other mode at once, in every Mixer / Voice Changer showing this effect. A dot on Advanced: a
// hidden control's value is not the effect's Default (it is still in effect).
function modeSwitch(id, controls, simple, p) {
	const wrap = el("span", "flex:none;display:inline-flex;");
	const mode = fxEditorMode(id);
	const defaults = FX_EFFECTS[id].defaults();
	const hidden = mode === "simple" ? controls.filter((c) => !simple.includes(c.key) && defaults[c.key] !== p[c.key]) : [];
	for (const [m, text] of [["simple", "Simple"], ["advanced", "Advanced"]]) {
		const on = m === mode;
		const b = el("button", `height:18px;margin:0;padding:0 5px;border:1px solid ${BORDER};${m === "simple" ? "border-radius:3px 0 0 3px;" : "border-radius:0 3px 3px 0;border-left:0;"}background:${on ? "#2f5f8a" : "#26282c"};color:${on ? "#ffffff" : "#b9bec6"};font:11px 'Segoe UI', system-ui, sans-serif;cursor:pointer;white-space:nowrap;`, text);
		b.type = "button";
		b.dataset.nexustoolsFxMode = m;
		b.setAttribute("aria-pressed", String(on));
		if (m === "advanced") b.append(el("span", `display:inline-block;width:6px;margin-left:2px;color:#ffae3d;visibility:${hidden.length ? "visible" : "hidden"};`, "•"));
		b.title = m === "simple"
			? "Simple: the essential controls (the others keep their values and stay in effect)"
			: `Advanced: every control${hidden.length ? ` -- hidden now and not at Default: ${hidden.map((c) => c.name).join(", ")}` : ""}`;
		b.addEventListener("pointerdown", (e) => e.stopPropagation());
		b.addEventListener("click", (e) => (e.stopPropagation(), on || setFxEditorMode(id, m)));
		wrap.append(b);
	}
	return wrap;
}

// The effects this NexusTools has -- effect id -> { label, icon, range, defaults(), valid(params), profiles?, editor, live: { create(context) ->
// AudioNode, update(node, params, enabled) } } (nodes/fx_chain.py EFFECTS). defaults() also names its parameters (an FX preset keeps those);
// profiles: its factory profiles { name: params } (web/nexustools_fx_presets.js). icon: an SVG (currentColor) for its compact Mixer tab (none: its initials,
// fxInitials). editor({ params, editable, set(params, commit), tools }) -> the element of its detailed controls in the Mixer's FX area (one shown at a
// time); `set` writes the chain of its FX Loader, the chain's only owner. Optional live fields, for effects that need them:
//   create(context, channels): its node -- an AudioNode, or { input, output } (a native graph); `channels`: 1 for a mono track, else 2;
//   latencySamples(sampleRate, params) -> the whole samples its node delays what it plays (default 0). Such a node stays in the chain while its
//     effect is bypassed -- update(node, params, false) makes it neutral --, so turning it off never moves the track in time;
//   module: the URL of the AudioWorklet module its node needs (loadFxModules loads it before a playback; create() stays synchronous);
//   reset(node, when, position): forget what it heard -- the playback jumped (a seek, a loop) at `when` on the audio clock, to `position`
//     (seconds of the timeline: an effect that follows it -- seeded noise, LFOs, motion -- starts from there);
//   dispose(node): its node is released for good (taken out of a chain, the playback stopped).
export const FX_EFFECTS = {
	de_plosive: {
		label: "De-Plosive",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="2" width="5" height="8" rx="2.5"/><path d="M5.5 10 V14 M3.5 14 H7.5"/><path d="M10.5 4.5 L14 3 M10.5 7 H14 M10.5 9.5 L14 11"/></svg>',
		defaults: () => ({ ...DE_PLOSIVE_PROFILES.Balanced }),
		valid: (p) => within(p?.sensitivity, 0, 1) && within(p?.strength, 0, 1) && within(p?.frequency_limit, 80, 350),
		profiles: DE_PLOSIVE_PROFILES,
		editor: Object.assign(dePlosiveEditor, { height: 43 }),
		live: {
			module: new URL("./nexustools_deplosive_processor.js", import.meta.url).href,
			latencySamples: lookaheadSamples,
			create: (context, channels = 2) => new AudioWorkletNode(context, "nexustools-de-plosive", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [channels] }),
			update(node, p, enabled) {
				for (const key of ["sensitivity", "strength", "frequency_limit"]) node.parameters.get(key).value = p[key];
				node.parameters.get("enabled").value = enabled ? 1 : 0;
			},
			reset(node, when) {
				node._ntEpoch = (node._ntEpoch ?? 0) + 1;
				node.parameters.get("epoch").setValueAtTime(node._ntEpoch, when);
			},
			dispose: (node) => node.port.postMessage("dispose"),
		},
	},
	compressor: standardFx({
		label: "Compressor",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 14 L8.5 7.5 Q10 6.2 14 5"/><path d="M2 2 V14 H14" stroke-width="1" opacity="0.6"/></svg>',
		profiles: COMPRESSOR_PROFILES,
		processor: "nexustools-compressor",
		module: "./nexustools_compressor_processor.js",
		controls: [
			{ key: "threshold_db", name: "Thresh.", title: "Threshold: the level where compression starts", ladder: steps(2, [-120, 0, 1]), text: DB },
			{ key: "ratio", name: "Ratio", title: "How strongly the level above the Threshold is reduced (4:1 -- 4 dB above it become 1 dB)", ladder: RATIO_LADDER, text: ratioText },
			{ key: "knee_db", name: "Knee", title: "How gradually compression starts around the Threshold (0: at once)", ladder: steps(2, [0, 48, 1]), text: DB },
			{ key: "attack_ms", name: "Attack", title: "How fast the reduction comes in", ladder: msLadder(0.1, 200), text: MS },
			{ key: "release_ms", name: "Release", title: "How fast the reduction goes away", ladder: msLadder(10, 2000), text: MS },
			{ key: "makeup_db", name: "Makeup", title: "Gain added after the compression", ladder: steps(2, [-24, 48, 1]), text: DB },
		],
	}),
	limiter: standardFx({
		label: "Limiter",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 3.5 H14.5"/><path d="M2 11 L4 6 L6 9 L8 4.5 L10 9.5 L12 5 L14 10" stroke-width="1.2"/></svg>',
		profiles: LIMITER_PROFILES,
		processor: "nexustools-limiter",
		module: "./nexustools_limiter_processor.js",
		latencySamples: limiterLatency,
		controls: [
			{ key: "ceiling_db", name: "Ceiling", title: "The highest sample level let through (dBFS)", ladder: steps(10, [-120, 0, 1]), text: DB },
			{ key: "release_ms", name: "Release", title: "How fast the reduction goes away after a peak", ladder: msLadder(10, 1000), text: MS },
		],
	}),
	gate_expander: standardFx({
		label: "Gate / Expander",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12.5 H4.5 V4 H11.5 V12.5 H14.5"/></svg>',
		profiles: GATE_EXPANDER_PROFILES,
		defaultProfile: "Voice Gate",
		processor: "nexustools-gate-expander",
		module: "./nexustools_gate_expander_processor.js",
		controls: [
			{ key: "threshold_db", name: "Thresh.", title: "Threshold: below this level the sound is turned down", ladder: steps(2, [-160, 0, 1]), text: DB },
			{ key: "ratio", name: "Ratio", title: "How fast the level falls below the Threshold (2:1 -- 1 dB under it becomes 2 dB under)", ladder: RATIO_LADDER, text: ratioText },
			{ key: "range_db", name: "Range", title: "The most it turns the sound down", ladder: steps(2, [0, 160, 1]), text: DB },
			{ key: "attack_ms", name: "Attack", title: "How fast it opens when the sound comes back", ladder: msLadder(0.1, 100), text: MS },
			{ key: "hold_ms", name: "Hold", title: "How long it stays open after the sound falls below the Threshold", ladder: steps(1, [0, 100, 1], [100, 500, 5]), text: MS },
			{ key: "release_ms", name: "Release", title: "How fast it closes after the Hold", ladder: msLadder(10, 2000), text: MS },
		],
	}),
	stereo_width: standardFx({
		label: "Stereo Width",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8 H14.5 M4 5.5 L1.5 8 L4 10.5 M12 5.5 L14.5 8 L12 10.5"/><path d="M8 3.5 V12.5" stroke-width="1" opacity="0.6"/></svg>',
		profiles: STEREO_WIDTH_PROFILES,
		defaultProfile: "Natural",
		processor: "nexustools-stereo-width",
		module: "./nexustools_stereo_width_processor.js",
		controls: [{ key: "width", name: "Width", title: "0 %: mono, 100 %: unchanged, above: wider (the side component raised)", ladder: steps(100, [0, 200, 1]), text: (v) => `${Math.round(v * 100)}%` }],
	}),
	saturation: standardFx({
		label: "Saturation / Distortion",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 13 C5 13 5.5 12 8 8 C10.5 4 11 3 14.5 3"/><path d="M1.5 14.5 L14.5 1.5" stroke-width="1" opacity="0.45"/></svg>',
		profiles: SATURATION_PROFILES,
		processor: "nexustools-saturation",
		module: "./nexustools_saturation_processor.js",
		controls: [
			{ key: "drive_db", name: "Drive", title: "How hard the sound is pushed into the saturation (0: none)", ladder: steps(2, [0, 48, 1]), text: DB },
			{ key: "mix", name: "Mix", title: "How much of the saturated sound is heard (0 %: the dry sound)", ladder: steps(100, [0, 100, 1]), text: (v) => `${Math.round(v * 100)}%` },
			{ key: "output_db", name: "Output", title: "Gain after the saturation and the Mix", ladder: steps(2, [-48, 24, 1]), text: DB },
		],
	}),
	test_gain: {
		label: "Gain",
		icon: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M2 12.5 L14 3.5 V12.5 Z"/><path d="M8 12.5 V8" stroke-linecap="round"/></svg>',
		range: [-24, 24],
		defaults: () => ({ gain_db: 0 }),
		valid: (p) => typeof p?.gain_db === "number" && Number.isFinite(p.gain_db) && p.gain_db >= -24 && p.gain_db <= 24,
		editor: Object.assign(testGainEditor, { height: 24 }),
		live: {
			create: (context) => context.createGain(),
			update: (node, p) => (node.gain.value = 10 ** (p.gain_db / 20)),
		},
	},
};

const within = (v, low, high) => typeof v === "number" && Number.isFinite(v) && v >= low && v <= high;

// A standard effect's registry entry: its defaults = its `defaultProfile`, its parameters = its controls' (each within its ladder's ends),
// its editor (sliderEditor), played live by its AudioWorklet `processor` from `module` (web/nexustools_fx_worklet.js: its parameters, plus
// enabled and epoch); `latencySamples` for an effect that delays what it plays.
function standardFx({ label, icon, profiles, defaultProfile = "Balanced", processor, module, controls, latencySamples }) {
	return {
		label,
		icon,
		profiles,
		defaults: () => ({ ...profiles[defaultProfile] }),
		valid: (p) => controls.every((c) => within(p?.[c.key], c.ladder[0], c.ladder.at(-1))),
		editor: sliderEditor(controls),
		live: {
			module: new URL(module, import.meta.url).href,
			...(latencySamples && { latencySamples }),
			create: (context, channels = 2) => new AudioWorkletNode(context, processor, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [channels] }),
			update(node, p, enabled) {
				for (const { key } of controls) node.parameters.get(key).value = p[key];
				node.parameters.get("enabled").value = enabled ? 1 : 0;
			},
			reset: epochReset,
			dispose: (node) => node.port.postMessage("dispose"),
		},
	};
}

// a worklet node's reset at `when` (the skeleton's epoch), the timeline `position` (seconds) given for that epoch
function epochReset(node, when, position) {
	node._ntEpoch = (node._ntEpoch ?? 0) + 1;
	if (position !== undefined && position !== null) node.port.postMessage({ epoch: node._ntEpoch, origin: Math.round(position * node.context.sampleRate) });
	node.parameters.get("epoch").setValueAtTime(node._ntEpoch, when);
}

// a tab's fallback for an effect without an icon: the initials of its label ("Stereo Width" -> "SW")
export const fxInitials = (label) => label.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join("").slice(0, 3) || "FX";

// Gain's controls: Gain, a slider and its dB value field (0.1 dB steps; a value out of range is refused, shown red, never clamped).
const GAIN_LADDER = steps(10, [-240, 240, 1]);
const GAIN_TEXT = (v) => `${v.toFixed(1)} dB`;
function testGainEditor({ params, editable, set }) {
	let gain = params.gain_db;
	const row = el("div", "display:flex;align-items:center;gap:6px;height:24px;");
	const slider = Object.assign(el("input", "flex:1;min-width:0;margin:0;cursor:pointer;"), { type: "range", min: "-24", max: "24", step: "0.1", value: String(gain), disabled: !editable });
	const value = valueField({ ladder: GAIN_LADDER, text: GAIN_TEXT, width: charsPx(longest(GAIN_LADDER.map(GAIN_TEXT))) + 8, get: () => gain, put: (v) => setGain(v, true) });
	value.lock(!editable);
	value.show();
	const setGain = (v, commit) => {
		gain = Math.round(Number(v) * 10) / 10;
		slider.value = String(gain);
		value.show();
		set({ ...params, gain_db: gain }, commit);
	};
	slider.addEventListener("input", () => setGain(slider.value, false));
	slider.addEventListener("change", () => setGain(slider.value, true));
	row.append(el("span", "flex:none;color:#b9bec6;", "Gain"), slider, value.box);
	return row;
}

// De-Plosive's controls, two rows: Profile, Sensitivity, Save; Strength, Frequency Limit, Load (sliders in whole percents / 5 Hz steps).
// `tools` (web/nexustools_fx_presets.js presetTools): the generic Profile / Save / Load of the selected instance.
function dePlosiveEditor({ params, editable, set, tools }) {
	let p = { ...params };
	const make = (tag, css, text) => {
		const e = document.createElement(tag);
		e.style.cssText = css;
		if (text !== undefined) e.textContent = text;
		return e;
	};
	const grid = make("div", "flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr auto;column-gap:10px;row-gap:3px;align-items:center;");
	const cell = (name, title, control, value) => {
		const c = make("div", "display:flex;align-items:center;gap:5px;min-width:0;height:20px;");
		const label = make("span", `flex:none;width:${charsPx(11)}px;color:#b9bec6;white-space:nowrap;`, name); // the longest, "Sensitivity": aligned
		label.title = title;
		c.append(label, control);
		if (value) c.append(value);
		return c;
	};
	const sliders = {};
	const write = (next, commit) => {
		p = next;
		for (const show of Object.values(sliders)) show();
		tools.update({ ...p });
		set({ ...p }, commit);
	};
	const slider = (key, min, max, step, scale, text) => {
		const ladder = steps(scale, [min, max, step]);
		const s = make("input", "flex:1;min-width:0;margin:0;cursor:pointer;");
		Object.assign(s, { type: "range", min: String(min), max: String(max), step: String(step), disabled: !editable });
		const value = valueField({ ladder, text, width: charsPx(longest(ladder.map(text))) + 8, get: () => p[key], put: (v) => write({ ...p, [key]: v }, true) });
		value.lock(!editable);
		sliders[key] = () => ((s.value = String(Math.round(p[key] * scale))), value.show());
		sliders[key]();
		const read = () => ({ ...p, [key]: Math.round(Number(s.value)) / scale });
		s.addEventListener("input", () => write(read(), false));
		s.addEventListener("change", () => write(read(), true));
		return [s, value.box];
	};
	const percent = (v) => `${Math.round(v * 100)}%`;
	grid.append(
		cell("Profile", "Factory profiles, your saved presets; Custom: values set by hand", tools.profile),
		cell("Sensitivity", "How easily a pop is detected", ...slider("sensitivity", 0, 100, 1, 100, percent)),
		tools.save,
		cell("Strength", "How much each detected pop is reduced", ...slider("strength", 0, 100, 1, 100, percent)),
		cell("Freq. Limit", "Frequency Limit: how high the reduction reaches", ...slider("frequency_limit", 80, 350, 5, 1, (v) => `${Math.round(v)} Hz`)),
		tools.load,
	);
	return grid;
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const sameKeys = (o, keys) => Object.keys(o).length === keys.length && keys.every((k) => k in o);

// An entry's keys: its effect, Enabled, parameters -- what runs --, and display metadata only (nodes/fx_chain.py chain_structure): `group`, the
// preset it was added with ({ key: that addition's identity, name, kind: "factory" | "user" }; its modules are consecutive entries with the
// same key), and `profile`, the profile / preset its values came from (its Profile shows "<name> · Modified" once they differ).
const ENTRY_KEYS = {
	id: () => true,
	enabled: () => true,
	params: () => true,
	group: (g) => isObject(g) && sameKeys(g, ["key", "name", "kind"]) && typeof g.key === "string" && typeof g.name === "string" && (g.kind === "factory" || g.kind === "user"),
	profile: (v) => typeof v === "string",
};

// The chain `raw` holds, checked for its STRUCTURE only (whatever effects this NexusTools has: a Mixer preset keeps one it cannot run);
// throws with why it is not one (nodes/fx_chain.py chain_structure).
export function parseChainStructure(raw, where = "FX chain") {
	if (!isObject(raw) || !sameKeys(raw, ["schema_version", "effects"]) || raw.schema_version !== FX_SCHEMA_VERSION || !Array.isArray(raw.effects)) {
		throw new Error(`${where} must be {"schema_version": ${FX_SCHEMA_VERSION}, "effects": [...]}`);
	}
	raw.effects.forEach((fx, i) => {
		if (!isObject(fx) || !["id", "enabled", "params"].every((k) => k in fx) || Object.keys(fx).some((k) => !ENTRY_KEYS[k]?.(fx[k])) || typeof fx.id !== "string" || !fx.id || typeof fx.enabled !== "boolean" || !isObject(fx.params)) {
			throw new Error(`${where}.effects[${i}] must be {"id": a name, "enabled": true | false, "params": {...}} (+ "group", "profile")`);
		}
	});
	// a chain saved before an effect's newer parameters gets their defaults (nodes/cinematic_fx.py ADDED)
	return structuredClone({ schema_version: FX_SCHEMA_VERSION, effects: raw.effects.map((fx) => ({ ...fx, params: withAdded(fx.id, fx.params) })) });
}
export const withAdded = (id, params) => ({ ...CINEMATIC_ADDED[id], ...params });

// The chain an FX Loader gives (JSON text or an object), or null when it is not one: its structure, and every effect one this NexusTools
// has, with valid parameters (nodes/fx_chain.py parse_fx_chain).
export function parseChain(raw) {
	try {
		const chain = parseChainStructure(typeof raw === "string" ? JSON.parse(raw) : raw);
		return chain.effects.every((fx) => FX_EFFECTS[fx.id]?.valid(fx.params)) ? chain : null;
	} catch {
		return null;
	}
}

// The chain a Mixer strip runs and why its preset's FX are not applied: { chain, problem } (nodes/fx_chain.py resolve_fx, the same rules,
// read on the dev test suite's support/fx_overlay_cases.json by both). `preset`: the strip preset's chain (null or empty: no preset FX); `loader`: its FX
// Loader's (null: none). The preset's ENABLED effects are required, all or none, in its order; met: the PRESET's chain runs (the Loader's
// other effects not at all), else the Loader's own. Never writes either. problem: { kind, ids } -- kind "unavailable" | "invalid" |
// "no_loader" | "missing" (ids [[id, how many more]]) | "order".
export function resolveFx(preset, loader) {
	if (!preset?.effects.length) return { chain: loader, problem: null };
	const ids = preset.effects.filter((fx) => fx.enabled).map((fx) => fx.id);
	const unique = (list) => [...new Set(list)];
	const unavailable = unique(ids.filter((id) => !FX_EFFECTS[id]));
	if (unavailable.length) return { chain: loader, problem: { kind: "unavailable", ids: unavailable } };
	const invalid = unique(preset.effects.filter((fx) => fx.enabled && !FX_EFFECTS[fx.id].valid(fx.params)).map((fx) => fx.id));
	if (invalid.length) return { chain: loader, problem: { kind: "invalid", ids: invalid } };
	if (!ids.length) return { chain: preset, problem: null };
	if (!loader) return { chain: null, problem: { kind: "no_loader", ids } };
	const have = loader.effects.map((fx) => fx.id);
	const count = (list, id) => list.filter((x) => x === id).length;
	const missing = unique(ids).filter((id) => count(ids, id) > count(have, id)).map((id) => [id, count(ids, id) - count(have, id)]);
	if (missing.length) return { chain: loader, problem: { kind: "missing", ids: missing } };
	let at = 0;
	const inOrder = ids.every((id) => (at = have.indexOf(id, at) + 1) > 0); // the required ids, in order, among the Loader's
	return inOrder ? { chain: preset, problem: null } : { chain: loader, problem: { kind: "order", ids } };
}

// The FX chain a preset saved from a strip holds: the strip preset's own when it has one (applied or not: an effect this machine lacks is
// never dropped), else what the strip runs (its Loader's); null: no FX (nodes/fx_chain.py captured_chain).
export function capturedChain(preset, running) {
	const chain = preset?.effects.length ? preset : running;
	return chain?.effects.length ? { schema_version: FX_SCHEMA_VERSION, effects: structuredClone(chain.effects) } : null;
}

// What a user reads about a problem (resolveFx): effects by their names, an effect this NexusTools has not by its id.
export function fxProblemMessage({ kind, ids }) {
	const name = (id) => FX_EFFECTS[id]?.label ?? id;
	const chain = (list) => list.map(name).join(" → ");
	switch (kind) {
		case "no_loader":
			return `FX preset not applied — connect an FX Loader containing: ${chain(ids)}.`;
		case "missing": {
			const list = ids.map(([id, n]) => (n > 1 ? `${name(id)} ×${n}` : name(id))).join(", ");
			const one = ids.length === 1 && ids[0][1] === 1;
			return `FX preset not applied — ${list} ${one ? "is" : "are"} missing from the connected FX Loader. Add ${one ? "it" : "them"} or the FX preset will be ignored.`;
		}
		case "unavailable":
			return ids.length === 1
				? `FX preset not applied — FX plugin "${ids[0]}" is unavailable. Install or enable it to use this FX preset.`
				: `FX preset not applied — FX plugins ${ids.map((id) => `"${id}"`).join(", ")} are unavailable. Install or enable them to use this FX preset.`;
		case "invalid":
			return `FX preset not applied — saved settings for ${ids.map((id) => `"${name(id)}"`).join(", ")} are incompatible with the installed FX plugin.`;
		case "order":
			return `FX preset not applied — FX order does not match the preset. Expected: ${chain(ids)}.`;
	}
	return "FX preset not applied.";
}

// --- live latency: whole samples at the playback's sample rate -------------------------------------------------------------------------------
export const fxLatency = (id, sampleRate, params) => FX_EFFECTS[id]?.live.latencySamples?.(sampleRate, params ?? FX_EFFECTS[id].defaults?.()) ?? 0;
// what the effects delay together, enabled or not: a chain's latency is the sum of its effects'
export const chainLatency = (effects, sampleRate) => (effects ?? []).reduce((sum, fx) => sum + fxLatency(fx.id, sampleRate, fx.params), 0);

// --- live AudioWorklet modules: loaded once per AudioContext, before a playback creates any node -----------------------------------------------
const modulesOf = new WeakMap(); // context -> { pending: Promise | null, failed: Set(effect id), loaded: Set(url) }

// Every module the effects need, loaded into `context` (each URL once): true when nothing is left to load, else a promise of it. An effect
// whose module failed is left out of the live chains (liveUnavailable) -- never replaced by another processing.
export function fxModulesReady(context) {
	const st = modulesOf.get(context) ?? { pending: null, failed: new Set(), loaded: new Set() };
	modulesOf.set(context, st);
	const wanted = new Map(); // url -> its effects
	for (const [id, fx] of Object.entries(FX_EFFECTS)) if (fx.live.module && !st.loaded.has(fx.live.module)) wanted.set(fx.live.module, [...(wanted.get(fx.live.module) ?? []), id]);
	if (!wanted.size) return st.pending ?? true;
	st.pending = Promise.all([...wanted].map(([url, ids]) => {
		st.loaded.add(url);
		return context.audioWorklet.addModule(url).then(
			() => ids.forEach((id) => st.failed.delete(id)),
			(e) => (ids.forEach((id) => st.failed.add(id)), console.warn("[NexusTools] FX module failed to load:", url, e)),
		);
	})).then(() => void (st.pending = null));
	return st.pending;
}
// the effects that cannot play live in `context`: their module failed, or is not loaded yet
export function liveUnavailable(context) {
	const st = modulesOf.get(context);
	return new Set(Object.keys(FX_EFFECTS).filter((id) => FX_EFFECTS[id].live.module && (!st?.loaded.has(FX_EFFECTS[id].live.module) || st.pending || st.failed.has(id))));
}

// --- live: a chain between `head` and `tail` -------------------------------------------------------------------------------------------------
// head -> one AudioNode per effect that plays, in order -> tail; none: head straight into tail (`head` feeds nothing else). An effect plays
// when enabled; a bypassed effect with a latency too while `physical` (the chain is its FX Loader's own: the instance is there, its timing
// stays -- a preset's bypassed effects are not instances). An effect's node is kept while the same effect sits at that place: a parameter
// moves in place, a change of what runs rewires the chain, nothing restarts. chain.latency: what its nodes delay together (samples).
// chain.channels (set by its owner: 1 for a mono track) is what its effects' native graphs are made for.
export function fxChain(head, tail) {
	head.connect(tail);
	return { head, tail, nodes: [], keyDelays: [], key: "", latency: 0, channels: 2 };
}
const inOf = (node) => node.input ?? node;
const outOf = (node) => node.output ?? node;

export function syncFx(chain, fx, physical = true) {
	const { context } = chain.head;
	const off = liveUnavailable(context);
	const all = fx?.effects ?? [];
	const at = all.flatMap((e, i) => (!off.has(e.id) && (e.enabled || (physical && fxLatency(e.id, context.sampleRate, e.params) > 0)) ? [i] : []));
	const on = at.map((i) => all[i]);
	const nodes = on.map((e, i) => {
		let slot = chain.nodes[i];
		if (slot?.id !== e.id || slot.channels !== chain.channels) {
			if (slot) dispose(slot);
			slot = chain.nodes[i] = { id: e.id, channels: chain.channels, node: FX_EFFECTS[e.id].live.create(context, chain.channels) };
			chain.key = null; // a new node: wired below
		}
		FX_EFFECTS[e.id].live.update(slot.node, e.params, e.enabled);
		Object.assign(slot, { index: at[i], enabled: e.enabled });
		return slot.node;
	});
	for (const extra of chain.nodes.splice(on.length)) dispose(extra);
	chain.latency = chainLatency(on, context.sampleRate);
	chain.effects = on;
	// Radio Events finds the transmissions on the chain's input, as late as its own input: the effects before it delay that (another Radio
	// Events' lookahead, a swell), so the input reaches it through as long a delay -- else its sounds come early by that much
	const keyDelays = nodes.map((node, i) => (on[i].id === "radio_events" ? chainLatency(on.slice(0, i), context.sampleRate) / context.sampleRate : null));
	const key = on.map((e) => e.id).join();
	if (key !== chain.key || keyDelays.some((d, i) => d !== null && d > (chain.keyDelays[i]?.maxDelay ?? 0))) {
		chain.key = key;
		unwire(chain);
		[chain.head, ...nodes, chain.tail].reduce((from, to) => (outOf(from).connect(inOf(to)), to));
		chain.keyDelays = keyDelays.map((d, i) => {
			if (d === null) return null;
			const delay = context.createDelay(Math.ceil(d * 2) / 2 + 0.5);
			delay.maxDelay = Math.ceil(d * 2) / 2 + 0.5;
			chain.head.connect(delay).connect(nodes[i], 0, 1);
			return delay;
		});
	}
	keyDelays.forEach((d, i) => d !== null && (chain.keyDelays[i].delayTime.value = d));
}

// A control being dragged: entry `index` of the chain a playing `chain` was synced with plays `params` at once -- heard without rewriting the
// chain (the release writes it; syncFx then finds them there). No playing chain, or that entry not playing: nothing.
export function setLiveParams(chain, index, params) {
	const slot = chain?.nodes.find((s) => s.index === index);
	if (slot) FX_EFFECTS[slot.id].live.update(slot.node, params, slot.enabled);
}

// Noise and Radio Tuning add a noise of their own: it plays where the chain's owner is active -- its regions on its timeline, up to its
// audio's end -- never from the audio's amplitude (nodes/fx_chain.py active_gain). `on`: the active intervals on the owner's time (seconds),
// `pos` that time where the chain's input is at audio-clock time `start`, `speed` the owner's seconds per clock second (0: not playing --
// the value at `pos` only). Each such effect's `active` parameter follows from now on, as late as the effects before it delay its input (what
// reaches it now is that much earlier in the owner's time); an interval fades in and out over ACTIVE_RAMP_S inside it (not at time 0, nor at
// `end`, the owner's timeline end, when no effect of the chain rings on after it).
export const ACTIVE_RAMP_S = 0.005;
const ADDED_NOISE = new Set(["noise", "signal"]);
// `keep`: a playback starting later (a loop scheduled ahead, at that clock time): what is scheduled before it stays.
export function scheduleActive(chain, on, pos, start, speed, keep = null, end = Infinity) {
	const { sampleRate: rate } = chain.head.context;
	const now = keep ?? chain.head.context.currentTime;
	const rings = chainRings(chain, rate);
	chain.nodes.forEach((slot, i) => {
		const param = ADDED_NOISE.has(slot.id) && slot.node.parameters?.get("active");
		if (!param) return;
		const at = start + chainLatency(chain.effects.slice(0, i), rate) / rate;
		const from = speed ? pos - (at - now) * speed : pos; // the owner's time reaching it now
		param.cancelScheduledValues(now);
		param.setValueAtTime(on.some(([a, b]) => from >= a && from < b) ? 1 : 0, now);
		if (!speed) return;
		for (const [a, b] of on) {
			if (b <= from) continue;
			const ta = at + (a - pos) / speed, tb = at + (b - pos) / speed;
			const r = Math.min(ACTIVE_RAMP_S, (tb - ta) / 2);
			if (a > from) {
				param.setValueAtTime(a > 0 ? 0 : 1, ta);
				param.linearRampToValueAtTime(1, ta + r);
			}
			if (b >= end && !rings) param.setValueAtTime(0, tb);
			else {
				if (tb - r > now) param.setValueAtTime(1, tb - r);
				param.linearRampToValueAtTime(0, tb);
			}
		}
	});
}

// Whether one of a live chain's playing effects rings on after its input ends (nodes/fx_chain.py apply_fx_chain: a tail)
export const chainRings = (chain, sampleRate) => (chain?.effects ?? []).some((e) => e.enabled && tailSeconds(e.id, e.params, sampleRate) > 0);

// How long a live chain rings on after its input ends when one of its playing effects has Extend on (nodes/fx_chain.py apply_fx_chain: the
// sum of their tails, seconds) -- the playback goes on that long; else 0 (Keep Timeline).
export function chainTail(chain, sampleRate) {
	const on = (chain?.effects ?? []).filter((e) => e.enabled);
	return on.some((e) => e.params.extend >= 0.5) ? on.reduce((sum, e) => sum + tailSeconds(e.id, e.params, sampleRate), 0) : 0;
}

// the playback jumped at `when` (audio clock) to `position` (seconds of the timeline; omitted: unknown): every stateful node forgets what
// it heard, an effect that follows the timeline starts from there -- an effect after others with a latency hears `position` that much later
// (else its seeded noise or LFO plays the Run's from that much further on)
export function resetFx(chain, when, position) {
	const rate = chain.head.context.sampleRate;
	chain.nodes.forEach((slot, i) => FX_EFFECTS[slot.id]?.live.reset?.(slot.node, when, position == null ? position : position - chainLatency(chain.effects?.slice(0, i), rate) / rate));
}

function dispose(slot) {
	outOf(slot.node).disconnect();
	FX_EFFECTS[slot.id]?.live.dispose?.(slot.node);
}

// every link of the chain cut (its tail's own links are its owner's; a native graph keeps its inner links)
function unwire(chain) {
	chain.head.disconnect();
	for (const delay of chain.keyDelays.splice(0)) delay?.disconnect();
	for (const slot of chain.nodes) outOf(slot.node).disconnect();
}

// the chain released for good: unwired, each node disposed once
export function releaseFx(chain) {
	unwire(chain);
	for (const slot of chain.nodes.splice(0)) FX_EFFECTS[slot.id]?.live.dispose?.(slot.node);
	chain.latency = 0;
	chain.effects = [];
}

// --- the cinematic effects (nodes/cinematic_fx.py; live: web/nexustools_cinematic_dsp.js) -----------------------------------------------------
const CINEMATIC_MODULE = new URL("./nexustools_cinematic_processor.js", import.meta.url).href;
const HZ = (v) => (v >= 1000 ? `${decimal(v / 1000)} kHz` : `${Math.round(v)} Hz`);
const OFF0 = (text) => (v) => (v === 0 ? "Off" : text(v));
const PCT = (v) => `${Math.round(v * 100)}%`;
const SEC = (v) => `${Math.round(v * 100) / 100} s`;
const M = (v) => `${v < 10 ? Math.round(v * 100) / 100 : decimal(v)} m`;
const NUM = (v) => String(Math.round(v * 100) / 100);
const hzLadder = (to, from = 0) => steps(1, [0, 0, 1], [1, 20, 1], [20, 100, 5], [100, 1000, 10], [1000, 5000, 50], [5000, 20000, 100]).filter((v) => v <= to && (v === 0 ? from === 0 : v >= Math.max(from, 1)));
const dbLadder = (from, to) => steps(2, [from * 2, to * 2, 1]);
const unitLadder = () => steps(100, [0, 100, 1]);
const secLadder = (from, to) => steps(100, [5, 100, 5], [100, 1000, 10], [1000, 6000, 50], [6000, 60000, 500]).filter((v) => v >= from && v <= to);
const meters = (from, to) => steps(100, [5, 100, 5], [100, 1000, 10], [1000, 5000, 50], [5000, 50000, 500]).filter((v) => v >= from && v <= to);
const OFF_ON = [[0, "Off"], [1, "On"]];
const SLOPE = [[2, "12 dB/oct"], [4, "24 dB/oct"]];
const named = (list) => list.map((name, i) => [i, name]);
const slider = (key, name, title, ladder, text, when) => ({ key, name, title, ladder, text, when });
const choice = (key, name, title, choices, when, then) => ({ key, name, title, choices, when, then });
// an end sound turned on or another one chosen (a Roger Beep's set): Extend with it, so the sample's last one is heard after it -- whatever the
// chain held before (one saved with Extend off); Extend can be turned off again afterwards
const withExtend = (key) => (next, prev) => (next[key] && next[key] !== prev[key] ? { ...next, extend: 1 } : next);
const roger = (p) => p.end_roger >= 0.5;
const db = (v) => 10 ** (v / 20);

let audioFiles = null;
// the audio files of the ComfyUI input folder (Load Audio's list), for Radio Events' custom sounds
function inputAudioFiles() {
	audioFiles ??= fetch("./api/object_info/LoadAudio").then((r) => r.json()).then((info) => info.LoadAudio?.input?.required?.audio?.[0] ?? []).catch(() => []);
	return audioFiles;
}

const sameValue = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);
// each cinematic effect's factory profiles: Default, then the settings it has in the catalogue's presets (named after them)
function profilesOf(effect) {
	const out = { Default: Object.freeze({ ...CINEMATIC_DEFAULTS[effect] }) };
	for (const entry of FX_CATALOGUE)
		for (const fx of entry.effects) {
			if (fx.id !== effect || Object.values(out).some((p) => sameValue(p, fx.params))) continue;
			let name = entry.name;
			for (let k = 2; name in out; k++) name = `${entry.name} ${k}`;
			out[name] = Object.freeze({ ...fx.params });
		}
	return Object.freeze(out);
}

const validCinematic = (effect) => (p) => isObject(p) && Object.entries(CINEMATIC_RANGES[effect]).every(([k, [lo, hi]]) => within(p[k], lo, hi))
	&& (effect !== "radio_events" || (typeof p.custom_start === "string" && typeof p.custom_end === "string"));

function cinematicEntry(effect, label, controls, live) {
	return { label, profiles: profilesOf(effect), defaultProfile: "Default", defaults: () => ({ ...CINEMATIC_DEFAULTS[effect] }), valid: validCinematic(effect), editor: sliderEditor(controls, effect, FX_SIMPLE[effect] ?? null), live };
}

// a cinematic effect played by its AudioWorklet processor
function cinematicFx(effect, label, controls, latencySamples) {
	const keys = Object.keys(CINEMATIC_RANGES[effect]);
	return cinematicEntry(effect, label, controls, {
		module: CINEMATIC_MODULE,
		...(latencySamples && { latencySamples }),
		// Radio Events' second input: the chain's own (syncFx), where it finds the transmissions. Its output's channels are the chain's, also
		// once its source has ended (no input channel: it plays its tail on silence, web/nexustools_fx_worklet.js) -- else one channel
		create: (context, channels = 2) => new AudioWorkletNode(context, `nexustools-${effect.replaceAll("_", "-")}`, { numberOfInputs: effect === "radio_events" ? 2 : 1, numberOfOutputs: 1, outputChannelCount: [channels] }),
		update(node, p, enabled) {
			for (const key of keys) node.parameters.get(key).value = p[key];
			node.parameters.get("enabled").value = enabled ? 1 : 0;
			if (effect === "radio_events") for (const which of ["start", "end"]) customSound(node, which, p[`custom_${which}`]);
		},
		reset: epochReset,
		dispose: (node) => node.port.postMessage("dispose"),
	});
}

// Radio Events' custom sound: the input-folder file decoded at the context's rate, mono, sent to its processor ("": none)
function customSound(node, which, name) {
	node._ntCustom ??= {};
	if (node._ntCustom[which] === name) return;
	node._ntCustom[which] = name;
	if (!name) return void node.port.postMessage({ custom: which, samples: null });
	fetch(`./api/view?filename=${encodeURIComponent(name)}&type=input`)
		.then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
		.then((data) => node.context.decodeAudioData(data))
		.then((buf) => {
			if (node._ntCustom[which] !== name) return;
			const mono = new Float32Array(buf.length);
			for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).forEach((v, i) => (mono[i] += v / buf.numberOfChannels));
			node.port.postMessage({ custom: which, samples: mono });
		})
		.catch((e) => console.warn(`[NexusTools] Radio Events: the custom sound "${name}" could not be loaded:`, e));
}

// Space / Reverse Reverb: a native graph -- input -> Dry (Reverse Reverb: delayed by its Swell) -> output, input -> ConvolverNode (the
// impulse response; disableNormalization: its one normalization is impulseResponse's) -> Low Cut -> Wet -> output. A new node gets its
// impulse response at once, a change of the room's shape 150 ms after the last one (a slider being dragged).
const IR_KEYS = ["length_m", "width_m", "height_m", "refl_x", "refl_y", "refl_floor", "refl_ceiling", "rt60", "hf_ratio", "lf_ratio", "predelay_ms", "er_ms", "er_db", "late_db", "width", "seed"];
const SWELL_MAX_DELAY_S = 3.05;
// the swell's length: Swell, or the whole impulse response when it is shorter (cinematic_fx.reverse_reverb) -- the dry sound waits that long
const swellSamples = (rate, p) => Math.max(1, Math.min(Math.trunc(p.swell_s * rate), irLength(p, rate)));
function convolverFx(effect, label, controls) {
	const reverse = effect === "reverse_reverb";
	const makeIr = (node, p) => {
		const ctx = node.output.context;
		let h = impulseResponse(p, ctx.sampleRate, node.channels);
		if (reverse) h = h.map((ch) => ch.slice(0, swellSamples(ctx.sampleRate, p)).reverse());
		const buf = ctx.createBuffer(h.length, h[0].length, ctx.sampleRate);
		h.forEach((ch, c) => buf.copyToChannel(ch, c));
		node.conv.buffer = node.ir = buf;
	};
	return cinematicEntry(effect, label, controls, {
		...(reverse && { latencySamples: (rate, p) => swellSamples(rate, p) - 1 }),
		create(context, channels = 2) {
			const node = { input: context.createGain(), output: context.createGain(), dry: context.createGain(), wet: context.createGain(), hp: context.createBiquadFilter(),
				conv: new ConvolverNode(context, { disableNormalization: true }), delay: reverse ? context.createDelay(SWELL_MAX_DELAY_S) : null, channels, irKey: null, ir: null, timer: 0 };
			node.hp.type = "highpass";
			node.hp.Q.value = 20 * Math.log10(Math.SQRT1_2); // Butterworth (a high-pass's Q is in dB)
			(node.delay ? node.input.connect(node.delay) : node.input).connect(node.dry).connect(node.output);
			node.input.connect(node.conv).connect(node.hp).connect(node.wet).connect(node.output);
			return node;
		},
		update(node, p, enabled) {
			const rate = node.output.context.sampleRate;
			node.dry.gain.value = enabled ? db(p.dry_db) : 1;
			node.wet.gain.value = enabled ? db(p.wet_db) : 0;
			node.hp.frequency.value = p.lowcut_hz > 0 ? Math.min(p.lowcut_hz, 0.45 * rate) : 1;
			if (node.delay) node.delay.delayTime.value = (swellSamples(rate, p) - 1) / rate;
			const key = JSON.stringify([...IR_KEYS.map((k) => p[k]), reverse ? p.swell_s : 0, node.channels]);
			if (key === node.irKey || !enabled) return;
			node.irKey = key;
			clearTimeout(node.timer);
			if (!node.ir) makeIr(node, p);
			else node.timer = setTimeout(() => node.irKey === key && makeIr(node, p), 150);
		},
		// a ConvolverNode forgets what it heard when its buffer is set again
		reset(node) {
			if (!node.ir) return;
			node.conv.buffer = null;
			node.conv.buffer = node.ir;
		},
		dispose(node) {
			clearTimeout(node.timer);
			for (const n of [node.input, node.dry, node.wet, node.hp, node.conv, node.delay]) n?.disconnect();
		},
	});
}

// The Simple controls of the effects with many (Simple / Advanced): what is heard most and used most; the others stay in effect
const FX_SIMPLE = {
	device: ["low_cut_hz", "high_cut_hz", "res_hz", "res_db", "squash", "drive_db", "output_db"],
	radio_events: ["trigger", "threshold_db", "start_ptt", "start_squelch", "end_roger", "end_ptt", "end_squelch", "level_db", "carrier_db", "extend"],
	space: ["wet_db", "dry_db", "rt60", "hf_ratio", "length_m", "width_m", "height_m", "extend"],
	reverse_reverb: ["swell_s", "wet_db", "dry_db", "rt60", "length_m", "width_m", "height_m"],
	perspective: ["motion", "distance_m", "from_m", "to_m", "start_s", "dur_s", "air", "occl_lp_hz", "occl_loss_db"],
};

const seedSlider = (when) => slider("seed", "Seed", "Another variation of the same random pattern", steps(1, [0, 9999, 1]), NUM, when);
const ROOM = [
	slider("length_m", "Length", "The room's length", meters(0.3, 500), M),
	slider("width_m", "Width", "The room's width", meters(0.3, 500), M),
	slider("height_m", "Height", "The room's height", meters(0.3, 300), M),
	slider("rt60", "Decay", "Reverberation time: how long the late reverb takes to fall 60 dB (mid frequencies)", secLadder(0.05, 12), SEC),
	slider("hf_ratio", "HF Decay", "The high frequencies' decay, relative to Decay (below 100 %: a damped, darker room)", steps(100, [10, 150, 1]), PCT),
	slider("lf_ratio", "LF Decay", "The low frequencies' decay, relative to Decay", steps(100, [50, 200, 1]), PCT),
	slider("predelay_ms", "Pre-delay", "Silence before the reflections", steps(1, [0, 200, 1]), MS),
	slider("er_ms", "Early Time", "How long the early reflections (the walls) last", steps(1, [10, 100, 1], [100, 500, 5], [500, 2000, 10]), MS),
	slider("er_db", "Early", "The early reflections' level", dbLadder(-24, 12), DB),
	slider("late_db", "Late", "The late reverb's level", dbLadder(-40, 12), DB),
	slider("refl_x", "Walls (L)", "How much the walls at each end of the length reflect (0 %: open air)", steps(100, [0, 99, 1]), PCT),
	slider("refl_y", "Walls (W)", "How much the side walls reflect (0 %: open air)", steps(100, [0, 99, 1]), PCT),
	slider("refl_floor", "Floor", "How much the floor or the ground reflects", steps(100, [0, 99, 1]), PCT),
	slider("refl_ceiling", "Ceiling", "How much the ceiling reflects (0 %: outdoors)", steps(100, [0, 99, 1]), PCT),
	slider("width", "Stereo", "How different the reverb is in the two channels (stereo tracks)", unitLadder(), PCT),
	seedSlider(),
];
const WET_DRY = [
	slider("wet_db", "Wet", "The reverb's level", dbLadder(-60, 12), DB),
	slider("dry_db", "Dry", "The original sound's level", dbLadder(-60, 12), DB),
	slider("lowcut_hz", "Low Cut", "Low frequencies removed from the reverb (0: none)", hzLadder(1000), OFF0(HZ)),
];
const EXTEND = choice("extend", "Extend", "Extend Duration: keep this effect's tail after the end of the audio (a Mixer track or Master: its timeline grows). Off: the timeline is kept, a cut tail faded out", OFF_ON);
const kindIs = (kinds) => (...names) => (p) => names.includes(kinds[Math.round(p.kind)]);
const noiseIs = kindIs(NOISE_KINDS), signalIs = kindIs(SIGNAL_KINDS), modIs = kindIs(MOD_KINDS);
const speech = (p) => p.trigger >= 0.5;
const moving = (p) => p.motion >= 0.5;
const fromZero = (ladder) => [0, ...ladder];

Object.assign(FX_EFFECTS, {
	tone: cinematicFx("tone", "Tone", [
		slider("low_cut_hz", "Low Cut", "A 12 dB/octave high-pass (0: none)", hzLadder(1000), OFF0(HZ)),
		slider("warmth_db", "Warmth", "Low shelf at 150 Hz", dbLadder(-12, 12), DB),
		slider("mud_db", "Mud", "Peak at 350 Hz (negative: clearer)", dbLadder(-12, 12), DB),
		slider("presence_db", "Presence", "Peak at 4 kHz", dbLadder(-12, 12), DB),
		slider("air_db", "Air", "High shelf at 11 kHz", dbLadder(-12, 12), DB),
		slider("output_db", "Output", "Gain after the tone shaping", dbLadder(-24, 24), DB),
	]),
	device: cinematicFx("device", "Device", [
		choice("mono", "Mono", "Both channels summed: a single loudspeaker", OFF_ON),
		slider("low_cut_hz", "Low Cut", "The device's lowest frequency (0: none)", hzLadder(2000), OFF0(HZ)),
		slider("high_cut_hz", "High Cut", "The device's highest frequency (0: none)", hzLadder(20000), OFF0(HZ)),
		choice("order", "Slope", "How steeply the band ends", SLOPE, (p) => p.low_cut_hz > 0 || p.high_cut_hz > 0),
		slider("res_hz", "Res. Freq", "A resonance of the loudspeaker or casing (0: none)", hzLadder(8000), OFF0(HZ)),
		slider("res_db", "Res. Gain", "That resonance's gain", dbLadder(-12, 18), DB, (p) => p.res_hz > 0),
		slider("res2_hz", "Res. 2 Freq", "A second resonance (0: none)", hzLadder(8000), OFF0(HZ)),
		slider("res2_db", "Res. 2 Gain", "The second resonance's gain", dbLadder(-12, 18), DB, (p) => p.res2_hz > 0),
		slider("res_q", "Res. Q", "How narrow the resonances are", steps(10, [3, 100, 1]), NUM, (p) => p.res_hz > 0 || p.res2_hz > 0),
		slider("squash", "Squash", "The device's compression (a radio's automatic gain, a phone's processing)", unitLadder(), PCT),
		slider("drive_db", "Drive", "Distortion of the amplifier or loudspeaker", dbLadder(0, 24), DB),
		slider("clip_db", "Clip", "Hard clipping above this level (0: none)", dbLadder(-40, 0), OFF0(DB)),
		slider("rate_hz", "Rate", "Sample-rate reduction: the digital device's rate (0: none)", steps(1, [0, 0, 1], [2000, 48000, 1000]), OFF0(HZ)),
		slider("bits", "Bits", "Bit-depth reduction (0: none)", steps(1, [0, 16, 1]), OFF0((v) => `${v} bits`)),
		choice("mulaw", "µ-law", "8-bit µ-law coding (telephone, G.711)", OFF_ON),
		slider("output_db", "Output", "Gain after the device", dbLadder(-24, 24), DB),
	]),
	noise: cinematicFx("noise", "Noise", [
		choice("kind", "Type", "What is added", named(["Static", "Hiss", "Crackle", "Hum", "Interference", "Feedback", "Tone", "Rumble"])),
		slider("level_db", "Level", "Its level (dBFS: RMS; Crackle and Feedback: peak)", dbLadder(-90, 0), DB),
		slider("color_hz", "Color", "Static's highest frequency", hzLadder(16000, 500), HZ, noiseIs("static")),
		slider("freq_hz", "Freq", "Hum: the mains frequency (50 / 60 Hz); Tone and Feedback: their pitch", hzLadder(20000, 20), HZ, noiseIs("hum", "tone", "feedback")),
		slider("density", "Density", "Crackles per second", steps(10, [1, 1000, 1]), (v) => `${decimal(v)}/s`, noiseIs("crackle")),
		slider("follow", "Follow", "How much it plays only while the sound is above Threshold (0 %: all the time)", unitLadder(), PCT, (p) => !noiseIs("feedback")(p)),
		slider("threshold_db", "Threshold", "Feedback: the input level where the howl starts; Follow: the level counted as sound", dbLadder(-80, 0), DB, (p) => noiseIs("feedback")(p) || p.follow > 0),
		slider("decay_s", "Fade", "Tone: how fast it fades from the start of the timeline (0: steady)", fromZero(secLadder(0.05, 60)), OFF0(SEC), noiseIs("tone")),
		seedSlider(noiseIs("static", "hiss", "crackle", "interference", "rumble")),
	]),
	signal: cinematicFx("signal", "Signal", [
		choice("kind", "Type", "What happens to the transmission", named(["Dropout", "Fading", "Packet Loss", "Glitch", "Signal Lost", "Radio Tuning"])),
		slider("rate", "Rate", "Dropouts / glitches per second; Fading: changes per second", steps(100, [5, 100, 5], [100, 1000, 10]), (v) => `${decimal(v)}/s`, signalIs("dropout", "fading", "glitch")),
		slider("length_ms", "Length", "A dropout's, a packet's or a glitch's length", steps(1, [5, 100, 1], [100, 1000, 10]), MS, signalIs("dropout", "packet_loss", "glitch")),
		slider("depth_db", "Depth", "How far the level falls", dbLadder(0, 90), DB, signalIs("dropout", "fading")),
		slider("loss", "Loss", "The share of packets lost", steps(100, [0, 50, 1]), PCT, signalIs("packet_loss")),
		slider("at_s", "At", "Signal Lost: when the signal is gone; Radio Tuning: when it is tuned (seconds of the timeline)", fromZero(secLadder(0.05, 600)), SEC, signalIs("signal_lost", "tuning")),
		slider("level_db", "Noise", "Radio Tuning: the whistle and static's level", dbLadder(-60, 0), DB, signalIs("tuning")),
		seedSlider(),
	]),
	radio_events: cinematicFx("radio_events", "Radio Events", [
		choice("trigger", "Trigger", "Sample Boundaries: a transmission is each part between digital silences (regions); natural pauses never end it. Speech Detection: each phrase above Threshold", [[0, "Sample Boundaries"], [1, "Speech Detection"]]),
		slider("silence_db", "Silence", "Sample Boundaries: what counts as digital silence", dbLadder(-120, -40), DB, (p) => !speech(p)),
		slider("min_gap_ms", "Min Gap", "Sample Boundaries: the shortest silence between two transmissions", steps(1, [50, 300, 5]), MS, (p) => !speech(p)),
		slider("threshold_db", "Threshold", "Speech Detection: the level of speech", dbLadder(-80, 0), DB, speech),
		slider("hold_ms", "Hold", "Speech Detection: how long a pause ends a transmission", msLadder(50, 2000), MS, speech),
		choice("start_ptt", "PTT Press", "A push-to-talk click before the transmission", OFF_ON),
		choice("start_squelch", "Squelch In", "A short squelch burst as the receiver opens", OFF_ON),
		choice("start_beep", "Intro Beep", "A tone before the transmission", OFF_ON),
		choice("end_roger", "Roger Beep", "A beep at the end: the generic two tones, or a CB set's own (resynthesized from its recording)", [[0, "Off"], [1, "Generic Two-Tone"], ...ROGER_NAMES.map((name, i) => [i + 2, name])], undefined, withExtend("end_roger")),
		choice("end_ptt", "PTT Release", "The release click at the end", OFF_ON, undefined, withExtend("end_ptt")),
		choice("end_squelch", "Squelch Tail", "The receiver's noise burst when the carrier drops", OFF_ON, undefined, withExtend("end_squelch")),
		choice("end_courtesy", "Courtesy", "A repeater's courtesy tone after the end", OFF_ON, undefined, withExtend("end_courtesy")),
		{ key: "custom_start", name: "Start File", title: "Your own start sound (an audio file of the ComfyUI input folder)", file: true },
		{ key: "custom_end", name: "End File", title: "Your own end sound (an audio file of the ComfyUI input folder)", file: true, then: withExtend("custom_end") },
		slider("level_db", "Level", "How loud the start and end sounds are (dB): the PTT Press peaks at this level, the others are a little quieter", dbLadder(-60, 0), DB),
		slider("beep_hz", "Beep Freq", "The Intro Beep's and the generic Roger Beep's pitch", hzLadder(3000, 300), HZ, (p) => p.start_beep >= 0.5 || (p.end_roger >= 0.5 && p.end_roger < 1.5)),
		slider("roger_db", "Roger Level", "The Roger Beep's level (0 dB: at the events' Level)", dbLadder(-24, 6), DB, roger),
		slider("roger_semitones", "Roger Pitch", "The Roger Beep's pitch (0: as recorded / Beep Freq)", steps(1, [-12, 12, 1]), (v) => `${v > 0 ? "+" : ""}${v} st`, roger),
		slider("roger_stretch", "Roger Length", "The Roger Beep's length (100 %: as recorded), its pitch kept", steps(100, [25, 400, 5]), PCT, roger),
		slider("carrier_db", "Carrier", "A hiss during each transmission (-90 dB: none)", dbLadder(-90, -20), (v) => (v <= -90 ? "Off" : DB(v))),
		seedSlider(),
		EXTEND,
	], (rate) => Math.round(RADIO_LOOKAHEAD_S * rate)),
	space: convolverFx("space", "Space", [...WET_DRY, ...ROOM, EXTEND]),
	reverse_reverb: convolverFx("reverse_reverb", "Reverse Reverb", [slider("swell_s", "Swell", "How long the reverb swells in before each sound (live, the playback is that late)", steps(100, [10, 300, 5]), SEC), ...WET_DRY, ...ROOM]),
	echo: cinematicFx("echo", "Echo", [
		slider("time_ms", "Time", "The delay between repeats", msLadder(1, 2000), MS),
		slider("feedback", "Feedback", "How much of each repeat comes back", steps(100, [0, 95, 1]), PCT),
		slider("damp_hz", "Damping", "Each repeat darker above this frequency", hzLadder(20000, 500), HZ),
		choice("pingpong", "Ping-Pong", "Repeats alternate left and right (stereo tracks)", OFF_ON),
		slider("wet_db", "Wet", "The repeats' level", dbLadder(-60, 12), DB),
		slider("dry_db", "Dry", "The original sound's level", dbLadder(-60, 12), DB),
		EXTEND,
	]),
	modulation: cinematicFx("modulation", "Modulation", [
		choice("kind", "Type", "The modulation", named(["Chorus", "Flanger", "Vibrato", "Tremolo", "Ring", "Wow / Flutter"])),
		slider("rate_hz", "Rate", "The modulation's speed", steps(100, [5, 100, 1], [100, 2000, 10]), (v) => `${decimal(v)} Hz`, (p) => !modIs("ring", "wow")(p)),
		slider("depth_ms", "Depth", "How far the delay moves", steps(10, [0, 200, 1]), MS, modIs("chorus", "flanger", "vibrato", "wow")),
		slider("depth", "Depth", "How deep the level moves", unitLadder(), PCT, modIs("tremolo")),
		slider("base_ms", "Delay", "The voices' base delay", steps(10, [1, 500, 1]), MS, modIs("chorus", "flanger")),
		slider("voices", "Voices", "How many copies", steps(1, [1, 4, 1]), NUM, modIs("chorus")),
		slider("ring_hz", "Freq", "The ring modulator's frequency", hzLadder(2000, 1), HZ, modIs("ring")),
		slider("mix", "Mix", "How much of the modulated sound is heard", unitLadder(), PCT, modIs("chorus", "flanger", "ring")),
	]),
	pitch_shift: cinematicFx("pitch_shift", "Pitch Shift", [
		slider("semitones", "Semitones", "The pitch, duration kept (the formants move with it)", steps(1, [-12, 12, 1]), (v) => `${v > 0 ? "+" : ""}${v} st`),
		slider("cents", "Cents", "Fine pitch", steps(1, [-100, 100, 1]), (v) => `${v > 0 ? "+" : ""}${v} ct`),
		slider("mix", "Mix", "How much of the shifted voice is heard (blended with the original)", unitLadder(), PCT, (p) => p.semitones !== 0 || p.cents !== 0),
	], pitchLatency),
	perspective: cinematicFx("perspective", "Perspective", [
		choice("motion", "Motion", "Static, or moving during the timeline", named(["Static", "Approaching", "Moving Away", "Pass-By"])),
		slider("distance_m", "Distance", "How far the source is", meters(0.05, 500), M, (p) => !moving(p)),
		slider("from_m", "From", "Approaching / Moving Away: the far distance; Pass-By: the distance at both ends", meters(0.5, 500), M, moving),
		slider("to_m", "To", "Approaching / Moving Away: the near distance; Pass-By: the closest", meters(0.5, 500), M, moving),
		slider("start_s", "Start", "When the motion starts (seconds of the timeline)", fromZero(secLadder(0.05, 600)), SEC, moving),
		slider("dur_s", "Duration", "How long the motion lasts", secLadder(0.1, 600), SEC, moving),
		slider("doppler", "Doppler", "The pitch change of a moving source (0 %: none)", unitLadder(), PCT, moving),
		slider("ref_m", "Ref.", "The distance heard at its own level", meters(0.1, 10), M),
		slider("level_follow", "Level", "How much the level follows the distance (0 %: kept)", unitLadder(), PCT),
		choice("air", "Air", "High frequencies absorbed by the distance", OFF_ON),
		slider("proximity_db", "Proximity", "The bass of a close microphone (low shelf 120 Hz)", dbLadder(-12, 12), DB),
		slider("occl_lp_hz", "Occl. LP", "Occlusion: what still passes through a door, a wall, a mask (0: none)", hzLadder(20000), OFF0(HZ)),
		choice("occl_order", "Occl. Slope", "How steeply the occlusion cuts", SLOPE, (p) => p.occl_lp_hz > 0),
		slider("occl_loss_db", "Occl. Loss", "The level lost through the obstacle", dbLadder(0, 60), DB),
		slider("occl_res_hz", "Res. Freq", "The obstacle's resonance (0: none)", hzLadder(8000), OFF0(HZ)),
		slider("occl_res_db", "Res. Gain", "The resonance's gain", dbLadder(-12, 18), DB, (p) => p.occl_res_hz > 0),
		slider("occl_res_q", "Res. Q", "How narrow the resonance is", steps(10, [3, 100, 1]), NUM, (p) => p.occl_res_hz > 0),
		choice("ear", "Ear", "Heard by one ear (stereo tracks; a mono track: use its Pan)", [[0, "Both"], [1, "Left"], [2, "Right"]]),
	]),
});

// The FX Loader's "+ Add FX" menu: the single effects, then the catalogue by family ({ group, items: [{ value, label }] }); a value is
// an effect id or "preset:<catalogue index>" (FX_CATALOGUE).
export const FX_MENU = [
	{ group: "Effects", items: Object.entries(FX_EFFECTS).map(([id, fx]) => ({ value: id, label: fx.label })) },
	...FX_FAMILIES.map((family) => ({ group: family === "Combination" ? "Combinations" : family, items: FX_CATALOGUE.flatMap((e, i) => (e.family === family ? [{ value: `preset:${i}`, label: e.name }] : [])) })),
];
// the factory profile `params` equal (an effect's profiles, nexustools_fx_presets.js profileOf's first step), or undefined
const factoryProfile = (id, params) => Object.entries(FX_EFFECTS[id]?.profiles ?? {}).find(([, p]) => Object.keys(p).every((k) => p[k] === params[k]))?.[0];
let groupCount = 0;
export const newGroupKey = () => `g${Date.now().toString(36)}${(++groupCount).toString(36)}`;
// the effects a menu value adds, in order (each its own entry of the chain): an effect at its Default profile; a catalogue preset's modules,
// grouped under its name, which is their origin too (display only: the chain stays flat, run in its order)
export function menuEffects(value) {
	if (FX_EFFECTS[value]) {
		const params = FX_EFFECTS[value].defaults();
		const profile = factoryProfile(value, params);
		return [{ id: value, enabled: true, params, ...(profile && { profile }) }];
	}
	const entry = value.startsWith("preset:") ? FX_CATALOGUE[Number(value.slice(7))] : null;
	if (!entry) return [];
	const group = { key: newGroupKey(), name: entry.name, kind: "factory" };
	return entry.effects.map((fx) => ({ id: fx.id, enabled: true, params: { ...fx.params }, group: { ...group }, profile: entry.name })); // its origin: the preset
}

// The look shared by FX Loader and the Mixer / Voice Changer FX areas: a standalone effect (blue diamond), a factory preset as added (orange
// star), a saved chain of yours as saved (green star), either one changed since (red star: its name kept, Modified).
export const FX_KINDS = Object.freeze({
	fx: { color: "#3d9bff", icon: "◆", label: "Effect" },
	factory: { color: "#ff9a1f", icon: "★", label: "Factory preset" },
	user: { color: "#2fd07a", icon: "★", label: "My chain preset" },
	modified: { color: "#ff4a4a", icon: "★", label: "Modified preset" },
});
export const kindOf = (fx) => fx.group?.kind ?? "fx";

// --- a chain's units: an effect alone, or the consecutive modules of one preset addition (FX Loader's rows, the FX areas' tabs) --------------
// [{ start, end, group }] (group: the modules' metadata, or null)
export function chainUnits(effects) {
	const units = [];
	effects.forEach((fx, i) => {
		const last = units.at(-1);
		if (fx.group && last?.group && last.group.key === fx.group.key) last.end = i + 1;
		else units.push({ start: i, end: i + 1, group: fx.group ?? null });
	});
	return units;
}
// The entries' new order (their old indexes): unit `from` placed before unit `to` (units.length: at the end), whole -- the DSP order is this
// list's; or entry `from` placed before entry `to` (a module inside its preset).
export function unitOrder(effects, from, to) {
	const units = chainUnits(effects).map((u) => Array.from({ length: u.end - u.start }, (_, k) => u.start + k));
	const [moved] = units.splice(from, 1);
	units.splice(to > from ? to - 1 : to, 0, moved);
	return units.flat();
}
export function entryOrder(effects, from, to) {
	const order = effects.map((_, i) => i);
	order.splice(from, 1);
	order.splice(to > from ? to - 1 : to, 0, from);
	return order;
}
// What an entry list is, for comparing it with a saved one: effects, Enabled, parameters (whatever their keys' order), order, preset
// composition (not their identities)
export const chainSignature = (effects) => JSON.stringify(effects.map((fx) => [fx.id, fx.enabled, Object.entries(fx.params).sort(([a], [b]) => (a < b ? -1 : 1)), fx.group ? [fx.group.name, fx.group.kind] : null]));
// A factory preset's modules changed since added (parameters, order, Enabled, a module removed or added): no longer the catalogue's
export function presetModified(members) {
	const entry = FX_CATALOGUE.find((e) => e.name === members[0]?.group?.name);
	return !entry || chainSignature(members.map(({ group, ...fx }) => fx)) !== chainSignature(entry.effects.map((fx) => ({ id: fx.id, enabled: true, params: fx.params })));
}
// a preset unit's look: factory as added, or modified
export const unitKind = (effects, unit) => (unit.group.kind === "factory" && presetModified(effects.slice(unit.start, unit.end)) ? "modified" : unit.group.kind);

// --- the FX tab's search: an effect by its name, its controls (their names and choices), the presets that use it and a few usual words --------
const FX_ALIASES = {
	de_plosive: "plosive pop p-pop breath", compressor: "dynamics squash leveler", limiter: "ceiling peak brickwall", gate_expander: "noise gate expander",
	stereo_width: "stereo wide spread mono", saturation: "distortion overdrive drive warm tape", test_gain: "volume level trim",
	tone: "eq equalizer warmth presence air brightness", device: "phone telephone radio speaker filter lofi band", noise: "static hiss hum crackle interference",
	signal: "dropout fading glitch packet tuning lost", radio_events: "ptt push to talk squelch beep roger courtesy walkie cb transmission",
	space: "reverb room hall ambience acoustics", reverse_reverb: "reverse swell", echo: "delay repeat slapback",
	modulation: "chorus flanger vibrato tremolo ring wow flutter", pitch_shift: "pitch transpose semitone octave", perspective: "distance door wall muffled doppler occlusion",
};
export function fxSearchText(id) {
	const fx = FX_EFFECTS[id];
	const controls = fx.editor?.controls ?? [];
	return [fx.label, FX_ALIASES[id] ?? "", ...controls.flatMap((c) => [c.name, ...(c.choices ?? []).map(([, n]) => n)]),
		...FX_CATALOGUE.filter((e) => e.effects.some((f) => f.id === id)).map((e) => e.name)].join(" ").toLowerCase();
}

// --- drag and drop of chain items (FX Loader's rows, the FX areas' tabs) -----------------------------------------------------------------------
// `item` = { unit } (an effect alone or a whole preset: its unit index) or { entry, group } (a module: its entry index, its preset's key). A
// unit goes before / after another unit; a module before / after another module of its own preset. The half of the target under the pointer
// (left / right on `axis` "x", top / bottom on "y") says which; drop(item, target, after).
let dragged = null;
const accepts = (d, t) => (d.unit !== undefined ? t.unit !== undefined && t.unit !== d.unit : t.group === d.group && t.entry !== d.entry);
export function fxDragSource(el, item) {
	el.draggable = true;
	el.addEventListener("dragstart", (e) => {
		e.stopPropagation(); // a module's drag, not its preset's
		dragged = item;
		if (e.dataTransfer) (e.dataTransfer.effectAllowed = "move"), e.dataTransfer.setData("text/plain", "");
	});
	el.addEventListener("dragend", () => (dragged = null));
}
export function fxDropTarget(el, target, axis, drop) {
	const after = (e) => {
		const r = el.getBoundingClientRect();
		return axis === "x" ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
	};
	const mark = (e) => (el.style.boxShadow = e ? `${axis === "x" ? (after(e) ? "2px 0" : "-2px 0") : after(e) ? "0 2px" : "0 -2px"} 0 0 #e6e6e6` : "");
	el.addEventListener("dragover", (e) => {
		if (!dragged || !accepts(dragged, target)) return;
		e.preventDefault();
		e.stopPropagation();
		mark(e);
	});
	el.addEventListener("dragleave", () => mark(null));
	el.addEventListener("drop", (e) => {
		mark(null);
		if (!dragged || !accepts(dragged, target)) return;
		e.preventDefault();
		e.stopPropagation(); // never a file dropped on the graph
		const d = dragged;
		dragged = null;
		drop(d, target, after(e));
	});
}
// the entries' order a drop makes
export const dropOrder = (effects, d, t, after) => (d.unit !== undefined ? unitOrder(effects, d.unit, t.unit + (after ? 1 : 0)) : entryOrder(effects, d.entry, t.entry + (after ? 1 : 0)));

// The height an effect's controls take at `width` px (its editor's grid: as many columns as fit -- editorGeometry --, 20 px rows 3 px apart;
// its Profile spans 2 cells, Simple / Advanced, Save and Load one), every control it shows in its mode counted, greyed ones too -- the FX
// area's height for a chain is its tallest (fxPanelHeight), stable from one effect's tab to another's and while values change.
export function fxEditorHeight(id, width) {
	const editor = FX_EFFECTS[id]?.editor;
	if (!editor?.geometry) return editor?.height ?? 43;
	const { column, span } = editor.geometry;
	const columns = Math.max(2, Math.floor((width + COLUMN_GAP) / (column + COLUMN_GAP)));
	const rows = gridRows([2, 1, ...editorControls(id).map(span)], columns);
	return rows * ROW + (rows - 1) * ROW_GAP;
}
// the FX area's height: its tab row and paddings (33 px), then its chain's tallest controls (two rows at least)
export const fxPanelHeight = (effects, width) => 33 + Math.max(43, ...(effects ?? []).map((fx) => fxEditorHeight(fx.id, width)));
