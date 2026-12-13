// The NexusTools color picker: the one picker behind every NexusTools color control (node ⚙ panels and Settings › NexusTools).
//
// colorSwatch({ title, defaultColor }) -> a small swatch button that stands in for <input type="color">: its `value` is "#rrggbb" (lowercase,
// as the native input gives it; an invalid value is ignored), it fires "input" while the color changes (at most once a frame while dragging)
// and "change" once a gesture is over (a drag released, a factory / saved color clicked, a complete HEX typed, Reset). A click opens the
// picker beside it (again: closes it). `defaultColor` ("#RRGGBB", or a function giving it) is what Reset puts back; none: no Reset.
//
// The picker: saturation / brightness area, hue bar, HEX field (+ Copy), Reset, the factory colors and "My colors" -- the user's saved colors,
// one list for every node and workflow, kept in ComfyUI's user settings (COLOR_PRESETS_SETTING, registered hidden in nexustools_settings.js).
// One open at a time. ×, Enter, a press or a wheel outside it, a window resize keep the color; Escape puts back the color it opened with.
// It closes by itself when its swatch leaves the page (its panel closed, its node removed).
import { app } from "../../scripts/app.js";

export const COLOR_PRESETS_SETTING = "NexusTools.ColorPicker.Presets";
const MAX_PRESETS = 24;

// 4 rows of 12: grays, pastels, saturated, dark -- the hues in the same columns
export const FACTORY_COLORS = Object.freeze([
	"#FFFFFF", "#E6E6E6", "#CCCCCC", "#B3B3B3", "#999999", "#808080", "#666666", "#4D4D4D", "#3A3A3A", "#2A2A2A", "#1A1A1A", "#000000",
	"#FFB3BA", "#FFCFA8", "#FFE8A3", "#F3F7A8", "#C9F2B0", "#B5EAD7", "#A8E6E2", "#A8D8FF", "#B8C4FF", "#D1B8FF", "#F0B8F0", "#FFB8D9",
	"#E53935", "#FB8C00", "#FDD835", "#C0CA33", "#43A047", "#00A86B", "#00ACC1", "#0098FD", "#3949AB", "#8E24AA", "#D81B60", "#8D6E63",
	"#7F1D1D", "#7C3A00", "#6B5900", "#4D5A12", "#1B5E20", "#00513A", "#005662", "#0B3D6B", "#1A237E", "#4A148C", "#880E4F", "#3E2723",
]);

// "#RRGGBB" from "#rrggbb" / "rrggbb" (spaces around ignored), else null
export function parseHex(text) {
	const m = /^#?([0-9a-f]{6})$/i.exec(String(text ?? "").trim());
	return m ? `#${m[1].toUpperCase()}` : null;
}

// [hue 0-360, saturation 0-1, value 0-1]
export function hexToHsv(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const max = Math.max(r, g, b);
	const d = max - Math.min(r, g, b);
	let h = 0;
	if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return [h * 60, max ? d / max : 0, max];
}

export function hsvToHex(h, s, v) {
	const f = (n) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return `#${[f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

// the saved colors as stored -> a clean list (valid, unique, at most MAX_PRESETS, the newest last)
export function normalizePresets(raw) {
	return [...new Set((Array.isArray(raw) ? raw : []).map(parseHex).filter(Boolean))].slice(-MAX_PRESETS);
}
export const readPresets = () => normalizePresets(app.extensionManager.setting.get(COLOR_PRESETS_SETTING));
function writePresets(list) {
	app.extensionManager.setting.set(COLOR_PRESETS_SETTING, list).catch((e) => app.extensionManager.toast.add({ severity: "error", summary: "NexusTools colors", detail: `My colors were not saved: ${e.message || e}`, life: 6000 }));
}

const FONT = "'Segoe UI', system-ui, sans-serif";
const STYLE_ID = "nexustools-color-picker-style";
const STYLE =
	`.nt-cp{position:fixed;z-index:10001;width:247px;box-sizing:border-box;padding-bottom:10px;border:1px solid #34373d;border-radius:8px;background:#1c1d20;color:#d6d8dc;` +
	`box-shadow:0 10px 28px rgba(0,0,0,.5);font:12px/1.3 ${FONT};user-select:none;outline:none}` +
	`.nt-cp-head{display:flex;align-items:center;gap:8px;margin-bottom:10px;padding:5px 6px 5px 10px;border-bottom:1px solid #2e3035;border-radius:8px 8px 0 0;background:#232428}` +
	`.nt-cp-head>span{flex:1;overflow:hidden;font-weight:600;color:#eceef1;text-overflow:ellipsis;white-space:nowrap}` +
	`.nt-cp-x{width:22px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:#9aa0a8;font-size:16px;line-height:1;cursor:pointer}` +
	`.nt-cp-x:hover,.nt-cp-icon:hover{background:#2e3035;color:#fff}` +
	`.nt-cp-body{padding:0 10px}` +
	`.nt-cp-pick{display:flex;gap:8px;height:140px}` +
	`.nt-cp-sv{position:relative;flex:1;border-radius:4px;outline:none;cursor:crosshair;touch-action:none;` +
	`background-image:linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,rgba(255,255,255,0))}` +
	`.nt-cp-hue{position:relative;flex:none;width:14px;border-radius:4px;outline:none;cursor:ns-resize;touch-action:none;` +
	`background:linear-gradient(#f00,#ff0 16.67%,#0f0 33.33%,#0ff 50%,#00f 66.67%,#f0f 83.33%,#f00)}` +
	`.nt-cp-sv:focus-visible,.nt-cp-hue:focus-visible{box-shadow:0 0 0 2px var(--nexustools-accent)}` +
	`.nt-cp-dot{position:absolute;width:10px;height:10px;margin:-7px 0 0 -7px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:none}` +
	`.nt-cp-bar{position:absolute;left:-3px;right:-3px;height:4px;margin-top:-3px;border:1px solid #fff;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:none}` +
	`.nt-cp-row{display:flex;align-items:center;gap:6px;margin-top:10px}` +
	`.nt-cp-now{flex:none;width:26px;height:24px;box-sizing:border-box;border:1px solid #3d4148;border-radius:4px}` +
	`.nt-cp-hex{flex:1;min-width:0;height:24px;box-sizing:border-box;margin:0;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;` +
	`font:12px ui-monospace,Consolas,monospace;outline:none;user-select:text}` +
	`.nt-cp-hex:focus{border-color:var(--nexustools-accent)}.nt-cp-hex.nt-cp-bad{border-color:#b85450}` +
	`.nt-cp-icon{position:relative;flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:1px solid #454951;` +
	`border-radius:4px;background:transparent;color:#b9bec6;font-size:13px;cursor:pointer}` +
	`.nt-cp-x:focus-visible,.nt-cp-icon:focus-visible,.nt-cp-cell:focus-visible{outline:2px solid #fff;outline-offset:1px}` +
	`.nt-cp-copied{position:absolute;bottom:calc(100% + 4px);right:0;padding:2px 6px;border-radius:4px;background:#2e3035;color:#e6e6e6;font:11px ${FONT};` +
	`white-space:nowrap;opacity:0;transition:opacity .15s;pointer-events:none}.nt-cp-copied.nt-cp-on{opacity:1}` +
	`.nt-cp-label{display:flex;align-items:center;justify-content:space-between;height:18px;margin:10px 0 6px;font-size:10.5px;font-weight:700;letter-spacing:.08em;color:#a3aab4;text-transform:uppercase}` +
	`.nt-cp-label .nt-cp-icon{width:20px;height:18px;font-size:12px}` +
	`.nt-cp-grid{display:grid;grid-template-columns:repeat(12,16px);gap:3px}` +
	`.nt-cp-cell{position:relative;width:16px;height:16px;box-sizing:border-box;padding:0;border:1px solid rgba(255,255,255,.14);border-radius:3px;cursor:pointer}` +
	`.nt-cp-cell:hover{z-index:1;transform:scale(1.15)}.nt-cp-cell.nt-cp-on{box-shadow:0 0 0 2px #fff}` +
	`.nt-cp-del{position:absolute;top:-6px;right:-6px;display:none;width:12px;height:12px;border-radius:50%;background:#5a5f68;color:#fff;font:bold 9px/12px ${FONT};text-align:center}` +
	`.nt-cp-cell:hover .nt-cp-del{display:block}` +
	`.nt-cp-empty{grid-column:1/-1;color:#8b919a;font-size:11px;line-height:16px}`;

function el(tag, className, text) {
	const e = document.createElement(tag);
	if (className) e.className = className;
	if (text !== undefined) e.textContent = text;
	return e;
}
function iconButton(icon, title) {
	const b = el("button", "nt-cp-icon");
	b.type = "button";
	b.title = title;
	const glyph = el("span", `icon-[lucide--${icon}]`);
	glyph.setAttribute("aria-hidden", "true");
	b.appendChild(glyph);
	return b;
}
const fire = (target, type) => target.dispatchEvent(new CustomEvent(type, { bubbles: true }));

let open = null; // { anchor, show(hex), close() }

// Is a picker open? (a panel's own Escape leaves it to the picker)
export const colorPickerOpen = () => open !== null;

export function colorSwatch({ title = "", defaultColor = null } = {}) {
	const swatch = document.createElement("button");
	swatch.type = "button";
	swatch.title = title;
	swatch.dataset.nexustoolsColorSwatch = "";
	swatch.style.cssText = "box-sizing:border-box;width:28px;height:24px;padding:2px;margin:0;border:1px solid #3d4148;border-radius:4px;cursor:pointer;";
	let value = "#000000";
	Object.defineProperty(swatch, "value", {
		get: () => value,
		set(v) {
			const hex = parseHex(v);
			if (!hex) return;
			value = hex.toLowerCase();
			swatch.style.background = `${value} content-box`;
			if (open?.anchor === swatch) open.show(hex);
		},
	});
	swatch.value = value;
	swatch.addEventListener("click", () => (open?.anchor === swatch ? open.close() : openPicker(swatch, typeof defaultColor === "function" ? defaultColor : () => defaultColor)));
	return swatch;
}

function openPicker(anchor, defaultColor) {
	open?.close();
	if (!document.getElementById(STYLE_ID)) {
		const style = el("style", "", STYLE);
		style.id = STYLE_ID;
		document.head.appendChild(style);
	}
	const start = anchor.value.toUpperCase();
	let [h, s, v] = hexToHsv(start);
	let committed = start; // the color of the last "change"
	let frame = 0;
	let editing = false; // the HEX field is being typed in: it is not rewritten under the caret

	const root = el("div", "nt-cp");
	root.dataset.nexustoolsColorPicker = "";
	root.setAttribute("role", "dialog");
	root.setAttribute("aria-label", anchor.title || "Color");
	root.tabIndex = -1;
	const head = el("div", "nt-cp-head");
	const closeBtn = el("button", "nt-cp-x", "×");
	closeBtn.type = "button";
	closeBtn.title = "Close (Escape: back to the color it opened with)";
	head.append(el("span", "", anchor.title || "Color"), closeBtn);
	const body = el("div", "nt-cp-body");
	const sv = el("div", "nt-cp-sv");
	const dot = el("div", "nt-cp-dot");
	sv.appendChild(dot);
	const hue = el("div", "nt-cp-hue");
	const bar = el("div", "nt-cp-bar");
	hue.appendChild(bar);
	sv.tabIndex = hue.tabIndex = 0;
	sv.title = "Saturation and brightness (arrow keys; Shift: faster)";
	hue.title = "Hue (arrow keys; Shift: faster)";
	const pick = el("div", "nt-cp-pick");
	pick.append(sv, hue);

	const now = el("span", "nt-cp-now");
	const field = el("input", "nt-cp-hex");
	Object.assign(field, { type: "text", spellcheck: false, autocomplete: "off", title: "HEX color #RRGGBB: type or paste it" });
	const copyBtn = iconButton("copy", "Copy the HEX color");
	const copied = el("span", "nt-cp-copied", "Copied");
	copyBtn.appendChild(copied);
	const row = el("div", "nt-cp-row");
	row.append(now, field, copyBtn);
	const resetHex = parseHex(defaultColor());
	if (resetHex) {
		const resetBtn = iconButton("rotate-ccw", `Reset to the default color (${resetHex})`);
		resetBtn.addEventListener("click", () => setHex(resetHex));
		row.appendChild(resetBtn);
	}

	const factoryLabel = el("div", "nt-cp-label");
	factoryLabel.appendChild(el("span", "", "Factory colors"));
	const factory = el("div", "nt-cp-grid");
	const cell = (hex) => {
		const c = el("button", "nt-cp-cell");
		c.type = "button";
		c.title = hex;
		c.dataset.color = hex;
		c.style.background = hex;
		c.addEventListener("click", () => setHex(hex));
		return c;
	};
	factory.append(...FACTORY_COLORS.map(cell));
	const presetLabel = el("div", "nt-cp-label");
	const addBtn = iconButton("plus", "Save the current color in My colors (every node, every workflow)");
	presetLabel.append(el("span", "", "My colors"), addBtn);
	const presets = el("div", "nt-cp-grid");
	addBtn.addEventListener("click", () => {
		const hex = hsvToHex(h, s, v);
		const list = readPresets();
		if (list.includes(hex)) return;
		writePresets(normalizePresets([...list, hex]));
		paintPresets();
	});
	function paintPresets() {
		const list = readPresets();
		presets.replaceChildren(
			...list.map((hex) => {
				const c = cell(hex);
				c.title = `${hex} (× to remove it)`;
				const del = el("span", "nt-cp-del", "×");
				del.title = "Remove this saved color";
				del.addEventListener("click", (e) => {
					e.stopPropagation();
					writePresets(readPresets().filter((x) => x !== hex));
					paintPresets();
				});
				c.appendChild(del);
				return c;
			})
		);
		if (!list.length) presets.appendChild(el("div", "nt-cp-empty", "Save colors here with +"));
		paint();
	}
	body.append(pick, row, factoryLabel, factory, presetLabel, presets);
	root.append(head, body);

	function paint() {
		const hex = hsvToHex(h, s, v);
		sv.style.backgroundColor = hsvToHex(h, 1, 1);
		dot.style.left = `${s * 100}%`;
		dot.style.top = `${(1 - v) * 100}%`;
		bar.style.top = `${(h / 360) * 100}%`;
		now.style.background = hex;
		if (!editing) {
			field.value = hex;
			field.classList.remove("nt-cp-bad");
		}
		for (const c of root.querySelectorAll(".nt-cp-cell")) c.classList.toggle("nt-cp-on", c.dataset.color === hex);
	}
	// the color to the swatch: "input" when it changed, and "change" too when the gesture is over (`final`)
	function emit(final) {
		cancelAnimationFrame(frame);
		frame = 0;
		const hex = hsvToHex(h, s, v);
		if (hex.toLowerCase() !== anchor.value) {
			anchor.value = hex;
			fire(anchor, "input");
		}
		if (final && hex !== committed) {
			committed = hex;
			fire(anchor, "change");
		}
	}
	const live = () => {
		paint();
		frame ||= requestAnimationFrame(() => emit(false));
	};
	function setHex(hex) {
		const [nh, ns, nv] = hexToHsv(hex);
		if (ns && nv) h = nh; // a gray keeps the hue it was on
		[s, v] = [ns, nv];
		paint();
		emit(true);
	}

	// dragging in the area or the bar: live, one "change" on release
	const drag = (target, move) => {
		target.addEventListener("pointerdown", (e) => {
			if (e.button !== 0) return;
			e.preventDefault();
			target.focus({ preventScroll: true });
			target.setPointerCapture(e.pointerId);
			move(e);
			live();
			const onMove = (ev) => {
				move(ev);
				live();
			};
			const onUp = () => {
				target.removeEventListener("pointermove", onMove);
				target.removeEventListener("pointerup", onUp);
				target.removeEventListener("pointercancel", onUp);
				emit(true);
			};
			target.addEventListener("pointermove", onMove);
			target.addEventListener("pointerup", onUp);
			target.addEventListener("pointercancel", onUp);
		});
	};
	const clamp01 = (x) => Math.min(1, Math.max(0, x));
	drag(sv, (e) => {
		const r = sv.getBoundingClientRect();
		s = clamp01((e.clientX - r.left) / r.width);
		v = 1 - clamp01((e.clientY - r.top) / r.height);
	});
	drag(hue, (e) => {
		const r = hue.getBoundingClientRect();
		h = clamp01((e.clientY - r.top) / r.height) * 360;
	});
	// arrow keys: live while held, one "change" when released
	const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
	sv.addEventListener("keydown", (e) => {
		const d = ARROWS[e.key];
		if (!d) return;
		e.preventDefault();
		const step = e.shiftKey ? 0.1 : 0.01;
		s = clamp01(s + d[0] * step);
		v = clamp01(v + d[1] * step);
		live();
	});
	hue.addEventListener("keydown", (e) => {
		const d = ARROWS[e.key];
		if (!d) return;
		e.preventDefault();
		h = Math.min(360, Math.max(0, h - (d[1] || -d[0]) * (e.shiftKey ? 10 : 1)));
		live();
	});
	for (const t of [sv, hue]) t.addEventListener("keyup", (e) => ARROWS[e.key] && emit(true));

	// HEX: a complete #RRGGBB applies at once; anything else only marks the field until it is one (or left: the color back)
	field.addEventListener("input", () => {
		const hex = parseHex(field.value);
		editing = true;
		field.classList.toggle("nt-cp-bad", !hex);
		if (hex) setHex(hex);
	});
	field.addEventListener("blur", () => {
		editing = false;
		paint();
	});
	field.addEventListener("keydown", (e) => {
		if (e.key === "Enter") close();
	});
	let copiedTimer = 0;
	copyBtn.addEventListener("click", async () => {
		const hex = hsvToHex(h, s, v);
		try {
			await navigator.clipboard.writeText(hex);
		} catch {
			// no Clipboard API (a page not served from localhost or https): the browser's own copy of the selected field
			field.value = hex;
			field.select();
			document.execCommand("copy");
		}
		copied.classList.add("nt-cp-on");
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => copied.classList.remove("nt-cp-on"), 1200);
	});

	// nothing in the picker reaches the graph: no key shortcut, no paste of nodes, no canvas zoom
	for (const type of ["keydown", "keyup", "keypress", "copy", "cut", "paste", "wheel", "pointerdown", "mousedown", "contextmenu"]) root.addEventListener(type, (e) => e.stopPropagation());
	closeBtn.addEventListener("click", () => close());
	const onOutside = (e) => {
		if (!root.contains(e.target) && !anchor.contains(e.target)) close();
	};
	const onEscape = (e) => {
		if (e.key !== "Escape") return;
		e.preventDefault();
		e.stopImmediatePropagation(); // only the picker closes: not the panel or dialog under it
		setHex(start);
		close();
	};
	const watch = new MutationObserver(() => anchor.isConnected || close());

	// a swatch no longer on the page (its panel closed, its node removed) is told nothing more
	function close() {
		if (open?.close !== close) return;
		open = null;
		cancelAnimationFrame(frame);
		if (anchor.isConnected) emit(true);
		clearTimeout(copiedTimer);
		watch.disconnect();
		window.removeEventListener("pointerdown", onOutside, true);
		window.removeEventListener("wheel", onOutside, true);
		window.removeEventListener("resize", close);
		window.removeEventListener("keydown", onEscape, true);
		root.remove();
	}

	paintPresets();
	// a swatch in a modal dialog (Settings): the picker goes in it, or the dialog keeps the clicks and the focus from it
	(anchor.closest('[role="dialog"]') ?? document.body).appendChild(root);
	// below the swatch, its right edges aligned; above it when there is no room below; always inside the window. `origin`: where (0, 0)
	// puts it -- not the window's corner inside a transformed dialog
	root.style.left = root.style.top = "0px";
	const a = anchor.getBoundingClientRect();
	const r = root.getBoundingClientRect();
	let top = a.bottom + 6;
	if (top + r.height > window.innerHeight - 8) top = a.top - 6 - r.height;
	root.style.top = `${Math.max(8, Math.min(top, window.innerHeight - 8 - r.height)) - r.top}px`;
	root.style.left = `${Math.max(8, Math.min(a.right - r.width, window.innerWidth - 8 - r.width)) - r.left}px`;
	window.addEventListener("pointerdown", onOutside, true);
	window.addEventListener("wheel", onOutside, true);
	window.addEventListener("resize", close);
	window.addEventListener("keydown", onEscape, true);
	watch.observe(document.body, { childList: true, subtree: true });
	// the swatch's value set by its owner (a panel's Reset): shown, and the color the next "change" is measured from
	const show = (hex) => {
		if (hex === hsvToHex(h, s, v)) return; // (the picker's own color, given to the swatch)
		committed = hex;
		[h, s, v] = hexToHsv(hex);
		editing = false;
		paint();
	};
	open = { anchor, close, show };
	field.focus({ preventScroll: true });
	field.select();
}
