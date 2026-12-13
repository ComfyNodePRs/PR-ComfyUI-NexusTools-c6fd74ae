// NexusTools Help - the floating window frame: title bar, toolbar row, sidebar | divider | page, footer, resize grip.
// Portions adapted from ComfyUI-Pixaroma (js/help_browser/window.mjs, css.mjs, js/shared/floating_window.mjs), Copyright (c) 2026 pixaroma.
// Used under the MIT License; see THIRD_PARTY_NOTICES.md.
//
// A panel appended to document.body: not a node, not a DOM widget, so it is the same under the classic canvas and Nodes 2.0. It is
// modeless -- the graph stays usable around it -- and writes nothing a workflow serializes. Its rectangle (x, y, w, h, and the sidebar
// width sw) is kept in ONE unregistered ComfyUI setting (HELP_RECT_SETTING: no row in the Settings dialog), saved when a drag ends.
// The global Help reopens there; Help opened from a node's ? is placed beside that node instead (placeBesideNode), keeping the saved
// sidebar width. Dragging or resizing either one is what the next global opening reuses.

import { app } from "../../scripts/app.js";
import { besidePanelSize, placeBesideNode } from "./nexustools_placement.js";

export const ROOT_ID = "nexustools-help";
const STYLE_ID = "nexustools-help-style";
// The NexusTools cat, a fixed file of the pack shown as an image (an SVG in an <img> runs nothing and loads nothing else).
const LOGO_URL = new URL("asset/help/branding/nexustools_cat-128x128.svg", import.meta.url).href;
export const HELP_RECT_SETTING = "NexusTools.Help.Rect";
const ACC = "var(--nxh-acc, #0098FD)"; // the NexusTools blue, fixed: Help does not follow the NexusTools Default Color
const LINE = "var(--nxh-line, #03FAFC)"; // the cyan of the NexusTools cat: the line of the page shown and of the search box in use

const MIN_W = 420;
const MIN_H = 280;
const PREF_W = 980;
const PREF_H = 756;
const EDGE = 24; // room kept between a fresh window and the browser's edge
const HOME_X = 60;
const HOME_Y = 70;
const SIDE_DEF = 204;
const SIDE_MIN = 130;
const SIDE_MAX_FRAC = 0.55;
const BESIDE_GAP = 10;
const BESIDE_MARGIN = 8;
const TOOLBAR_GAP = 10;
const TOOLBAR_MAX_TOP = 220; // ComfyUI's action bar lower than this is not "the top bar"

export function el(tag, className, text) {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

// A pointer drag on `handle`: pointer capture, plus the buttons-are-up guard -- a move with no button held means the release went missing
// (the pointer left the page, something took the capture), so the drag ends there instead of following the cursor forever. -> started?
export function startDrag(handle, e, onMove, onEnd) {
	if (e.button !== 0) return false;
	let done = false;
	const end = () => {
		if (done) return;
		done = true;
		handle.removeEventListener("pointermove", move);
		handle.removeEventListener("pointerup", end);
		handle.removeEventListener("pointercancel", end);
		handle.removeEventListener("lostpointercapture", end);
		try {
			handle.releasePointerCapture(e.pointerId);
		} catch {
			// already released
		}
		onEnd?.();
	};
	const move = (ev) => {
		if (!(ev.buttons & 1)) return end();
		onMove(ev);
	};
	try {
		handle.setPointerCapture(e.pointerId);
	} catch {
		// the buttons-are-up guard still ends the drag
	}
	handle.addEventListener("pointermove", move);
	handle.addEventListener("pointerup", end);
	handle.addEventListener("pointercancel", end);
	handle.addEventListener("lostpointercapture", end);
	e.preventDefault();
	return true;
}

// --- the rectangle -----------------------------------------------------------------------------------------------------------------------
// ComfyUI's action bar (Run...) near the top of the page: a window opened or dragged over it would hide the very controls around it.
function toolbarFloor() {
	const bar = document.querySelector(".actionbar-container");
	const b = bar?.getBoundingClientRect();
	return b && b.height && b.bottom <= TOOLBAR_MAX_TOP ? Math.round(b.bottom + TOOLBAR_GAP) : 0;
}

const sideMax = (w) => Math.max(SIDE_MIN, Math.round(w * SIDE_MAX_FRAC));

function defaultRect() {
	const vw = window.innerWidth;
	const vh = window.innerHeight;
	const top = Math.max(EDGE, toolbarFloor());
	const w = Math.max(MIN_W, Math.min(PREF_W, vw - EDGE * 2));
	const h = Math.max(MIN_H, Math.min(PREF_H, vh - top - EDGE));
	return { x: Math.max(EDGE, Math.min(HOME_X, vw - w - EDGE)), y: Math.max(top, Math.min(Math.max(HOME_Y, top), vh - h - EDGE)), w, h, sw: SIDE_DEF };
}

// A rectangle brought onto the current viewport: shrunk to fit (a window sized on a big monitor stays whole on a laptop), the sidebar
// narrowed with it, never above the action bar.
export function clampRect(r) {
	const d = defaultRect();
	const vw = window.innerWidth;
	const vh = window.innerHeight;
	const top = Math.max(0, toolbarFloor());
	const num = (v, fallback) => (Number.isFinite(v) ? v : fallback);
	const w = Math.round(Math.max(MIN_W, Math.min(num(r?.w, d.w), vw - EDGE)));
	const h = Math.round(Math.max(MIN_H, Math.min(num(r?.h, d.h), vh - top - EDGE)));
	return {
		x: Math.round(Math.max(0, Math.min(num(r?.x, d.x), vw - w))),
		y: Math.round(Math.max(top, Math.min(num(r?.y, d.y), Math.max(top, vh - h)))),
		w,
		h,
		sw: Math.round(Math.max(SIDE_MIN, Math.min(num(r?.sw, d.sw), sideMax(w)))),
	};
}

// The unregistered setting goes through app.ui.settings, as Pixaroma's does: it reads back undefined until written, and writing one
// adds no row to the Settings dialog.
function readRect() {
	try {
		const raw = app.ui?.settings?.getSettingValue?.(HELP_RECT_SETTING);
		if (raw && typeof raw === "object") return clampRect(raw);
	} catch {
		// unreadable: the default
	}
	return defaultRect();
}

let saveTimer = null;
function saveRect(rect) {
	clearTimeout(saveTimer);
	saveTimer = setTimeout(() => {
		app.ui?.settings?.setSettingValueAsync?.(HELP_RECT_SETTING, { ...rect })?.catch?.(() => {});
	}, 350);
}

// Beside a node: its preferred size narrowed to the wider free side of the node, then placed there, below the action bar like any
// position; the saved sidebar width is kept.
function besideRect(anchor, sw) {
	const floor = toolbarFloor();
	const viewport = { width: window.innerWidth, height: window.innerHeight - floor };
	const node = { ...anchor, top: anchor.top - floor, bottom: anchor.bottom - floor };
	const size = besidePanelSize({ width: PREF_W, height: PREF_H }, node, viewport, BESIDE_GAP, BESIDE_MARGIN, { width: MIN_W, height: MIN_H });
	const place = placeBesideNode(node, size, viewport, BESIDE_GAP, BESIDE_MARGIN);
	return { x: place.left, y: place.top + floor, w: size.width, h: size.height, sw: Math.max(SIDE_MIN, Math.min(sw, sideMax(size.width))) };
}

// --- the frame -----------------------------------------------------------------------------------------------------------------------------
// `anchor`: a node's client rect to open beside, or null for the saved rectangle. `onClose`: the window asks to close (✕, Escape).
// `onKey(event)`: every key typed in the window, after Escape (the shortcut that toggles Help is the controller's).
export function createHelpWindow({ anchor, onClose, onKey }) {
	ensureStyle();
	document.getElementById(ROOT_ID)?.remove(); // left by an earlier instance of this module: never two windows

	const win = el("div", "nxh-win");
	win.id = ROOT_ID;
	win.tabIndex = -1;
	win.setAttribute("role", "dialog");
	win.setAttribute("aria-modal", "false");
	win.setAttribute("aria-labelledby", `${ROOT_ID}-title`);

	const title = el("div", "nxh-title");
	const name = el("div", "nxh-name");
	const logo = el("img", "nxh-logo");
	logo.src = LOGO_URL;
	logo.alt = "";
	logo.draggable = false;
	const label = el("span", "", "NexusTools Help");
	label.id = `${ROOT_ID}-title`;
	name.append(logo, label);
	const closeBtn = el("button", "nxh-wbtn", "✕");
	closeBtn.type = "button";
	closeBtn.title = "Close (Esc)";
	closeBtn.setAttribute("aria-label", "Close Help");
	closeBtn.addEventListener("click", () => onClose());
	title.append(name, el("div", "nxh-sp"), closeBtn);

	const bar = el("div", "nxh-bar");
	const body = el("div", "nxh-body");
	const side = el("nav", "nxh-side");
	side.setAttribute("aria-label", "Help pages");
	const sideGrip = el("div", "nxh-sidegrip");
	sideGrip.title = "Drag to resize the list. Double-click to reset.";
	const main = el("main", "nxh-main");
	body.append(side, sideGrip, main);
	const foot = el("div", "nxh-foot");
	const grip = el("div", "nxh-grip");
	win.append(title, bar, body, foot, grip);

	let rect = readRect();
	if (anchor) rect = besideRect(anchor, rect.sw);
	const apply = () => {
		Object.assign(win.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
		rect.sw = Math.max(SIDE_MIN, Math.min(rect.sw, sideMax(rect.w)));
		side.style.width = `${rect.sw}px`;
	};
	apply();
	const dragEnd = () => {
		title.classList.remove("nxh-dragging");
		saveRect(rect);
	};

	title.addEventListener("pointerdown", (e) => {
		if (e.target.closest(".nxh-wbtn")) return;
		const ox = e.clientX - win.offsetLeft;
		const oy = e.clientY - win.offsetTop;
		const floor = toolbarFloor();
		const started = startDrag(title, e, (ev) => {
			rect.x = Math.max(0, Math.min(ev.clientX - ox, window.innerWidth - Math.min(rect.w, 160)));
			rect.y = Math.max(floor, Math.min(ev.clientY - oy, window.innerHeight - 40));
			apply();
		}, dragEnd);
		if (started) title.classList.add("nxh-dragging");
	});
	grip.addEventListener("pointerdown", (e) => {
		const left = win.offsetLeft;
		const top = win.offsetTop;
		const ox = e.clientX - (left + win.offsetWidth); // where in the grip it was taken: the corner does not jump to the cursor
		const oy = e.clientY - (top + win.offsetHeight);
		startDrag(grip, e, (ev) => {
			rect.w = Math.max(MIN_W, Math.min(ev.clientX - ox - left, window.innerWidth - left));
			rect.h = Math.max(MIN_H, Math.min(ev.clientY - oy - top, window.innerHeight - top));
			apply();
		}, dragEnd);
	});
	sideGrip.addEventListener("pointerdown", (e) => {
		const bodyLeft = body.getBoundingClientRect().left;
		if (!startDrag(sideGrip, e, (ev) => {
			rect.sw = Math.round(Math.max(SIDE_MIN, Math.min(ev.clientX - bodyLeft, sideMax(rect.w))));
			side.style.width = `${rect.sw}px`;
		}, () => {
			sideGrip.classList.remove("nxh-dragging");
			saveRect(rect);
		})) return;
		sideGrip.classList.add("nxh-dragging");
	});
	sideGrip.addEventListener("dblclick", () => {
		rect.sw = SIDE_DEF;
		apply();
		saveRect(rect);
	});

	// Inside the window only: Escape closes, and no key typed here reaches ComfyUI's shortcuts (w, r, Delete ... on the graph behind).
	win.addEventListener("keydown", (e) => {
		e.stopPropagation();
		if (e.key === "Escape") return onClose();
		onKey?.(e);
	});
	// A press inside never reaches the canvas (it would drop the graph's selection).
	win.addEventListener("pointerdown", (e) => e.stopPropagation());

	// Another floating window of the same layer (another pack's Help, say) stacks by page order. This one is a step above it while in use,
	// a step below once a press lands anywhere else, so the window pressed last is the one in front.
	const toFront = (front) => win.classList.toggle("nxh-back", !front);
	const onPress = (e) => toFront(win.contains(e.target));
	document.addEventListener("pointerdown", onPress, true);
	win.addEventListener("focusin", () => toFront(true));

	const onResize = () => {
		rect = clampRect(rect);
		apply();
	};
	window.addEventListener("resize", onResize);
	document.body.appendChild(win);

	return {
		el: win,
		bar,
		side,
		main,
		foot,
		// Help asked for again (a node's ?, the command): brought to the front, so another window over it never hides it.
		toFront: () => toFront(true),
		get inFront() {
			return !win.classList.contains("nxh-back");
		},
		// Help asked for again from a node's ?: placed beside that node.
		placeBeside(nodeRect) {
			rect = besideRect(nodeRect, rect.sw);
			apply();
		},
		remove() {
			window.removeEventListener("resize", onResize);
			document.removeEventListener("pointerdown", onPress, true);
			win.remove();
		},
	};
}

// --- styles -------------------------------------------------------------------------------------------------------------------------------
// Pixaroma's palette and metrics (dark, fixed), with the NexusTools blue wherever Pixaroma uses its accent. The page itself is ComfyUI's
// rendered Markdown: its headings, lists, tables and code take the look of Pixaroma's article sections.
const CSS = `
#${ROOT_ID} {
	position: fixed; z-index: 1401; --nxh-acc: #0098FD; --nxh-line: #03FAFC;
	background: #141312; border: 1px solid #3d3936; border-radius: 10px; box-shadow: 0 24px 70px rgba(0,0,0,.62);
	display: flex; flex-direction: column; overflow: hidden; outline: none;
	color: #cfcac7; font-family: inherit; font-size: 13px; line-height: 1.55; -webkit-font-smoothing: antialiased;
}
#${ROOT_ID}.nxh-back { z-index: 1399; }
#${ROOT_ID} * { box-sizing: border-box; }
#${ROOT_ID} .nxh-title {
	display: flex; align-items: center; gap: 8px; flex: none; padding: 8px 10px;
	background: #232120; border-bottom: 1px solid #302d2b; cursor: grab; user-select: none;
}
#${ROOT_ID} .nxh-title.nxh-dragging { cursor: grabbing; }
#${ROOT_ID} .nxh-name { font-weight: 600; color: #fff; font-size: 12.5px; display: flex; align-items: center; gap: 7px; }
#${ROOT_ID} .nxh-logo { display: block; flex: none; width: 16px; height: 16px; }
#${ROOT_ID} .nxh-sp { flex: 1; }
#${ROOT_ID} .nxh-wbtn {
	width: 22px; height: 22px; border-radius: 4px; border: none; flex: none; background: rgba(255,255,255,.05); color: #a49d99;
	cursor: pointer; font-size: 12px; display: grid; place-items: center; padding: 0;
}
#${ROOT_ID} .nxh-wbtn:hover { background: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-wbtn:focus-visible { outline: 2px solid ${ACC}; outline-offset: 1px; }
#${ROOT_ID} .nxh-bar { display: flex; align-items: center; gap: 7px; flex: none; padding: 8px 10px; background: #1d1c1b; border-bottom: 1px solid #302d2b; }
#${ROOT_ID} .nxh-nav {
	width: 24px; height: 24px; flex: none; border-radius: 5px; padding: 0; border: 1px solid #3d3936; background: rgba(255,255,255,.04);
	color: #8e8783; cursor: pointer; font-size: 12px; display: grid; place-items: center;
}
#${ROOT_ID} .nxh-nav:hover:not(:disabled) { border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-nav:disabled { opacity: .3; cursor: default; }
#${ROOT_ID} .nxh-search { position: relative; flex: 1; min-width: 0; }
#${ROOT_ID} .nxh-search input {
	width: 100%; background: #141312; border: 1px solid #3d3936; color: #cfcac7; border-radius: 5px; padding: 6px 10px 6px 28px;
	font-size: 12px; font-family: inherit; outline: none;
}
#${ROOT_ID} .nxh-search input::placeholder { color: #6e6764; }
#${ROOT_ID} .nxh-search input:focus { border-color: ${LINE}; }
#${ROOT_ID} .nxh-search::before {
	content: ""; position: absolute; left: 9px; top: 50%; width: 12px; height: 12px; transform: translateY(-50%); background: #7d7673;
	-webkit-mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/></svg>") center/contain no-repeat;
	mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/></svg>") center/contain no-repeat;
}
#${ROOT_ID} .nxh-btn2 {
	font-size: 11.5px; font-family: inherit; padding: 5px 10px; border-radius: 5px; cursor: pointer; border: 1px solid #3d3936;
	background: rgba(255,255,255,.04); color: #cfcac7; transition: background .12s, border-color .12s, color .12s; white-space: nowrap;
}
#${ROOT_ID} .nxh-btn2:hover { background: ${ACC}; border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-btn2:focus-visible { outline: 2px solid ${ACC}; outline-offset: 1px; }
#${ROOT_ID} .nxh-body { flex: 1; display: flex; min-height: 0; position: relative; }
#${ROOT_ID} .nxh-side { width: 200px; min-width: 130px; max-width: 34%; flex: none; background: #1d1c1b; overflow-y: auto; padding: 8px 5px; min-height: 0; overscroll-behavior: contain; }
#${ROOT_ID} .nxh-sidegrip { flex: none; width: 7px; margin: 0 -3px; cursor: ew-resize; position: relative; background: transparent; z-index: 2; }
#${ROOT_ID} .nxh-sidegrip::before { content: ""; position: absolute; top: 0; bottom: 0; left: 3px; width: 1px; background: #302d2b; transition: background .12s; }
#${ROOT_ID} .nxh-sidegrip:hover::before, #${ROOT_ID} .nxh-sidegrip.nxh-dragging::before { background: ${ACC}; left: 2px; width: 3px; }
#${ROOT_ID} .nxh-main { flex: 1; overflow-y: auto; min-height: 0; min-width: 0; overscroll-behavior: contain; }
/* the two scroll areas: a thin bar, visible on the dark panel without drawing the eye. Chromium reads the ::-webkit-scrollbar rules only
   while scrollbar-width / scrollbar-color are unset, so those two are for the other browsers (Firefox). */
@supports not selector(::-webkit-scrollbar) { #${ROOT_ID} .nxh-main, #${ROOT_ID} .nxh-side, #${ROOT_ID} .nxh-table { scrollbar-width: thin; scrollbar-color: #5c5653 transparent; } }
#${ROOT_ID} .nxh-main::-webkit-scrollbar, #${ROOT_ID} .nxh-side::-webkit-scrollbar { width: 10px; }
#${ROOT_ID} .nxh-table::-webkit-scrollbar { height: 10px; }
#${ROOT_ID} .nxh-table::-webkit-scrollbar-thumb { background: #4b4643; border: 2px solid transparent; background-clip: padding-box; border-radius: 6px; }
#${ROOT_ID} .nxh-main::-webkit-scrollbar-track, #${ROOT_ID} .nxh-side::-webkit-scrollbar-track { background: transparent; }
#${ROOT_ID} .nxh-main::-webkit-scrollbar-thumb, #${ROOT_ID} .nxh-side::-webkit-scrollbar-thumb { background: #4b4643; border: 2px solid transparent; background-clip: padding-box; border-radius: 6px; min-height: 32px; }
#${ROOT_ID} .nxh-main::-webkit-scrollbar-thumb:hover, #${ROOT_ID} .nxh-side::-webkit-scrollbar-thumb:hover { background-color: #7d7673; }
#${ROOT_ID} .nxh-pad { padding: 14px 18px 28px; }
#${ROOT_ID} .nxh-grip { position: absolute; right: 0; bottom: 0; width: 16px; height: 16px; cursor: nwse-resize; }
#${ROOT_ID} .nxh-grip::after { content: ""; position: absolute; right: 3px; bottom: 3px; width: 7px; height: 7px; border-right: 2px solid #5c5653; border-bottom: 2px solid #5c5653; }

#${ROOT_ID} .nxh-group { margin-bottom: 1px; }
#${ROOT_ID} .nxh-gbtn {
	width: 100%; text-align: left; background: none; border: none; cursor: pointer; color: #cfcac7; font-weight: 600; font-size: 11.5px;
	font-family: inherit; padding: 5px 7px; border-radius: 5px; display: flex; align-items: center; gap: 6px;
}
#${ROOT_ID} .nxh-gbtn:hover { background: rgba(255,255,255,.05); }
#${ROOT_ID} .nxh-cnt { margin-left: auto; font-size: 9.5px; color: #8e8783; font-variant-numeric: tabular-nums; }
#${ROOT_ID} .nxh-arw { font-size: 8px; color: #8e8783; transition: transform .15s; }
#${ROOT_ID} .nxh-group.nxh-open > .nxh-gbtn .nxh-arw { transform: rotate(90deg); }
#${ROOT_ID} .nxh-items { display: none; padding: 1px 0 5px 18px; }
#${ROOT_ID} .nxh-group.nxh-open > .nxh-items { display: block; }
#${ROOT_ID} .nxh-items .nxh-group { margin: 2px 0 0 -7px; }
#${ROOT_ID} .nxh-item {
	display: block; width: 100%; text-align: left; background: none; border: none; cursor: pointer; color: #8e8783; font-size: 11.5px;
	font-family: inherit; padding: 3px 7px; border-radius: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#${ROOT_ID} .nxh-item:hover { color: #cfcac7; background: rgba(255,255,255,.04); }
#${ROOT_ID} [aria-current="page"] { color: #fff; background: color-mix(in srgb, ${LINE} 13%, transparent); box-shadow: inset 2px 0 0 ${LINE}; }
#${ROOT_ID} .nxh-home { margin-bottom: 3px; }
#${ROOT_ID} .nxh-res {
	display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 9px; border-radius: 6px; cursor: pointer; border: 1px solid transparent;
	background: none; color: inherit; font-family: inherit; text-align: left;
}
#${ROOT_ID} .nxh-res:hover, #${ROOT_ID} .nxh-res:focus-visible { background: #232120; border-color: #3d3936; outline: none; }
#${ROOT_ID} .nxh-res:focus-visible { box-shadow: inset 2px 0 0 ${ACC}; }
#${ROOT_ID} .nxh-res-t { flex: 1; min-width: 0; }
#${ROOT_ID} .nxh-rn { color: #fff; font-size: 12px; font-weight: 600; }
#${ROOT_ID} .nxh-rd { color: #8e8783; font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#${ROOT_ID} .nxh-empty-hint { font-size: 11px; }
#${ROOT_ID} mark { background: color-mix(in srgb, ${ACC} 26%, transparent); color: #fff; border-radius: 2px; padding: 0 1px; }
#${ROOT_ID} .nxh-empty { text-align: center; color: #8e8783; padding: 28px 12px; font-size: 12px; }

/* the footer: the version (left), the text size (centre), the language (right); a right padding that clears the resize grip */
#${ROOT_ID} .nxh-foot {
	display: grid; grid-template-columns: 1fr auto 1fr; gap: 6px; align-items: center; flex: none; padding: 7px 20px 7px 10px;
	background: #1d1c1b; border-top: 1px solid #302d2b;
}
#${ROOT_ID} .nxh-ver {
	justify-self: start; font-family: monospace; font-size: 10px; color: #a49d99; white-space: nowrap; cursor: pointer;
	border: 1px dashed #3d3936; padding: 5px 9px; border-radius: 5px; background: none;
}
#${ROOT_ID} .nxh-ver:hover { border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-ver:focus-visible { outline: 2px solid ${ACC}; outline-offset: 1px; }
#${ROOT_ID} .nxh-vername { color: ${ACC}; font-weight: 600; }
#${ROOT_ID} .nxh-ver:hover .nxh-vername { color: #fff; }
#${ROOT_ID} .nxh-font { display: flex; align-items: center; gap: 2px; border: 1px solid #3d3936; border-radius: 5px; padding: 1px; }
#${ROOT_ID} .nxh-fbtn {
	width: 24px; height: 20px; padding: 0; border: none; border-radius: 4px; background: transparent; color: #a49d99; cursor: pointer;
	font-family: inherit; font-size: 11px; font-weight: 600;
}
#${ROOT_ID} .nxh-fbtn:hover:not(:disabled) { background: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-fbtn:disabled { opacity: .3; cursor: default; }
#${ROOT_ID} .nxh-fbtn:focus-visible { outline: 2px solid ${ACC}; outline-offset: 1px; }
#${ROOT_ID} .nxh-flabel { min-width: 36px; text-align: center; font-family: monospace; font-size: 10px; color: #cfcac7; }
#${ROOT_ID} .nxh-lang { justify-self: end; display: flex; align-items: center; gap: 5px; min-width: 0; color: #a49d99; font-size: 11.5px; }
#${ROOT_ID} .nxh-globe { font-size: 12px; }
#${ROOT_ID} .nxh-lang select {
	min-width: 0; max-width: 120px; background: #141312; color: #cfcac7; border: 1px solid #3d3936; border-radius: 5px; padding: 3px 6px;
	font-family: inherit; font-size: 11.5px; cursor: pointer; outline: none;
}
#${ROOT_ID} .nxh-lang select:hover, #${ROOT_ID} .nxh-lang select:focus { border-color: ${ACC}; }
/* the text size: the page area and the list are drawn at it (the toolbar, the footer and the canvas never are) */
#${ROOT_ID} .nxh-pad, #${ROOT_ID} .nxh-sidepad { zoom: var(--nxh-zoom, 1); }
#${ROOT_ID} .nxh-acts { display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 14px; }
#${ROOT_ID} .nxh-btn2.nxh-primary { background: ${ACC}; border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-btn2.nxh-primary:hover { filter: brightness(1.1); }
#${ROOT_ID} .nxh-btn2.nxh-flash { background: #3ec371; border-color: #3ec371; color: #fff; }
#${ROOT_ID} .nxh-fallback {
	display: inline-block; margin: 0 0 8px; padding: 2px 7px; border: 1px dashed #3d3936; border-radius: 4px; color: #a49d99;
	font-family: monospace; font-size: 10px; letter-spacing: .04em;
}
#${ROOT_ID} .nxh-fallback[hidden] { display: none; }

#${ROOT_ID} .nxh-crumb { font-family: monospace; font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: #8e8783; margin-bottom: 8px; }
#${ROOT_ID} .nxh-crumb b { color: ${ACC}; font-weight: 600; }
#${ROOT_ID} .nxh-content { overflow-wrap: break-word; }
#${ROOT_ID} .nxh-content td code, #${ROOT_ID} .nxh-content th code { white-space: nowrap; }
#${ROOT_ID} .nxh-content h1 { margin: 0 0 5px; font-size: 19px; color: #fff; font-weight: 600; letter-spacing: -.01em; line-height: 1.35; }
#${ROOT_ID} .nxh-content .nxh-arttag { margin: 0 0 13px; color: #e2ddda; font-size: 12.5px; }
#${ROOT_ID} .nxh-content h2 { margin: 22px 0 7px; font-family: monospace; font-size: 13.5px; font-weight: 700; color: #cfcac7; text-transform: uppercase; letter-spacing: .09em; }
#${ROOT_ID} .nxh-content h3, #${ROOT_ID} .nxh-content h4 { margin: 16px 0 6px; font-size: 13px; font-weight: 600; color: #fff; }
#${ROOT_ID} .nxh-content p { margin: 0 0 9px; color: #cfcac7; font-size: 12.5px; }
#${ROOT_ID} .nxh-content p, #${ROOT_ID} .nxh-content li, #${ROOT_ID} .nxh-content blockquote { max-width: 75ch; }
#${ROOT_ID} .nxh-content ul, #${ROOT_ID} .nxh-content ol { margin: 0 0 8px; padding-left: 16px; font-size: 12.5px; }
#${ROOT_ID} .nxh-content li { margin-bottom: 3px; }
#${ROOT_ID} .nxh-content strong { color: #fff; font-weight: 600; }
#${ROOT_ID} .nxh-content a { color: ${ACC}; }
#${ROOT_ID} .nxh-content a.nxh-inert { color: inherit; text-decoration: none; cursor: default; }
#${ROOT_ID} .nxh-content code { font-family: monospace; font-size: 11px; background: rgba(255,255,255,.08); border-radius: 3px; padding: 1px 5px; color: #cfe8ff; }
#${ROOT_ID} .nxh-content pre { margin: 6px 0 10px; padding: 9px 12px; overflow: auto; font-size: 11px; line-height: 1.4; border-radius: 5px; background: #1d1c1b; border: 1px solid #302d2b; }
#${ROOT_ID} .nxh-content pre code { padding: 0; background: none; color: #cfcac7; }
#${ROOT_ID} .nxh-content .nxh-table { overflow-x: auto; margin: 4px 0 12px; }
#${ROOT_ID} .nxh-content table { width: 100%; border-collapse: collapse; font-size: 12px; }
#${ROOT_ID} .nxh-content td a { overflow-wrap: anywhere; }
#${ROOT_ID} .nxh-content th { text-align: left; padding: 5px 8px; color: #9a9a9a; font-weight: 600; font-size: 10px; text-transform: uppercase; letter-spacing: .4px; border-bottom: 1px solid #3a3a3a; }
#${ROOT_ID} .nxh-content td { padding: 5px 8px; border-bottom: 1px solid #262626; vertical-align: top; color: #cfcac7; }
#${ROOT_ID} .nxh-content blockquote { margin: 4px 0 12px; padding: 8px 11px; border-radius: 3px; color: #ddd; background: color-mix(in srgb, ${ACC} 12%, transparent); border-left: 2px solid ${ACC}; }
#${ROOT_ID} .nxh-content blockquote p { margin: 0; color: #ddd; }
#${ROOT_ID} .nxh-crumb:empty { display: none; }
/* a page's screenshots: their own size, never wider than the page area, never stretched; centered in it (a paragraph holding one is not
   held to the text's 75ch) */
#${ROOT_ID} .nxh-content img.nxh-img { display: block; max-width: 100%; height: auto; margin: 6px auto 12px; border: 1px solid #302d2b; border-radius: 6px; }
#${ROOT_ID} .nxh-content p:has(> img.nxh-img) { max-width: none; }
/* Home's logo: at the right of the Start here block, outside it, at most its own size; below it when the window is too narrow */
#${ROOT_ID} .nxh-brand { display: flex; flex-wrap: wrap; align-items: center; gap: 0 16px; margin-bottom: 14px; }
#${ROOT_ID} .nxh-brand-text { flex: 1 1 380px; min-width: 0; }
#${ROOT_ID} .nxh-brand-text > .nxh-hero { margin-bottom: 0; }
#${ROOT_ID} .nxh-brand-logo { flex: 0 1 225px; min-width: 120px; max-width: 225px; height: auto; margin-left: auto; }
#${ROOT_ID} .nxh-content .nxh-noimg { display: inline-block; margin: 4px 0 10px; padding: 4px 8px; border: 1px dashed #3d3936; border-radius: 4px; color: #8e8783; font-size: 11px; }

#${ROOT_ID} p.nxh-h { font-size: 9.5px; font-weight: 700; color: ${ACC}; text-transform: uppercase; letter-spacing: .09em; margin: 0 0 6px; font-family: monospace; }
#${ROOT_ID} .nxh-strip { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 5px; margin-bottom: 13px; }
#${ROOT_ID} .nxh-mini {
	flex: none; display: flex; align-items: center; gap: 6px; background: #1d1c1b; border: 1px solid #302d2b; border-radius: 6px; padding: 5px 9px;
	cursor: pointer; color: #cfcac7; font-size: 11px; font-family: inherit; white-space: nowrap;
}
#${ROOT_ID} .nxh-mini:hover { border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-hero {
	border: 1px solid color-mix(in srgb, ${ACC} 36%, transparent); background: linear-gradient(180deg, color-mix(in srgb, ${ACC} 12%, transparent), transparent);
	border-radius: 8px; padding: 13px 14px; margin-bottom: 14px;
}
#${ROOT_ID} .nxh-hero h3 { margin: 0 0 3px; color: #fff; font-size: 14px; font-weight: 600; }
#${ROOT_ID} .nxh-hero p { margin: 0 0 10px; color: #cfcac7; font-size: 11.5px; }
#${ROOT_ID} .nxh-startgrid { display: grid; gap: 7px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
#${ROOT_ID} .nxh-startcard {
	background: #1d1c1b; border: 1px solid #302d2b; border-radius: 6px; padding: 9px 10px; cursor: pointer; text-align: left; color: inherit;
	font-family: inherit; display: flex; gap: 8px; align-items: flex-start;
}
#${ROOT_ID} .nxh-startcard:hover { border-color: ${ACC}; }
#${ROOT_ID} .nxh-sc-ic { font-size: 15px; }
#${ROOT_ID} .nxh-sc-n { color: #fff; font-size: 11.5px; font-weight: 600; }
#${ROOT_ID} .nxh-sc-d { color: #8e8783; font-size: 10.5px; line-height: 1.4; }
#${ROOT_ID} .nxh-rowhead { display: flex; align-items: baseline; gap: 9px; margin: 14px 0 6px; flex-wrap: wrap; }
#${ROOT_ID} .nxh-rowhead .nxh-h { margin: 0; }
#${ROOT_ID} .nxh-hint { font-size: 10.5px; color: #8e8783; }
#${ROOT_ID} .nxh-chips { display: flex; gap: 5px; flex-wrap: wrap; }
#${ROOT_ID} .nxh-chip {
	font-size: 11px; font-family: inherit; padding: 4px 9px; border-radius: 99px; cursor: pointer; white-space: nowrap; border: 1px solid #3d3936;
	background: transparent; color: #8e8783;
}
#${ROOT_ID} .nxh-chip:hover { border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-chip.nxh-on { background: ${ACC}; border-color: ${ACC}; color: #fff; }
#${ROOT_ID} .nxh-grid { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); margin-top: 7px; }
#${ROOT_ID} .nxh-card {
	background: #1d1c1b; border: 1px solid #302d2b; border-radius: 7px; padding: 10px; cursor: pointer; text-align: left; color: inherit; font-family: inherit;
	display: flex; flex-direction: column; gap: 5px; position: relative; transition: border-color .13s, transform .13s, background .13s; touch-action: none;
}
#${ROOT_ID} .nxh-card:hover { border-color: ${ACC}; transform: translateY(-2px); background: #232120; }
#${ROOT_ID} .nxh-card:focus-visible { outline: 2px solid ${ACC}; outline-offset: 2px; }
#${ROOT_ID} .nxh-card-top { display: flex; align-items: center; gap: 8px; padding-right: 14px; }
#${ROOT_ID} .nxh-card-ic { width: 24px; height: 24px; border-radius: 6px; display: grid; place-items: center; font-size: 12px; flex: none; background: color-mix(in srgb, ${ACC} 13%, transparent); }
#${ROOT_ID} .nxh-card-n { color: #fff; font-weight: 600; font-size: 12px; line-height: 1.25; }
#${ROOT_ID} .nxh-card-d { color: #8e8783; font-size: 10.5px; line-height: 1.45; }
#${ROOT_ID} .nxh-card-cat {
	font-family: monospace; font-size: 8.5px; letter-spacing: .06em; text-transform: uppercase; color: #8e8783; margin-top: auto; padding-top: 3px;
	display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
}
#${ROOT_ID} .nxh-badge { font-family: monospace; font-size: 8px; letter-spacing: .08em; text-transform: uppercase; padding: 2px 5px; border-radius: 3px; background: rgba(255,255,255,.09); color: #8e8783; font-weight: 700; }
#${ROOT_ID} .nxh-star { position: absolute; top: 6px; right: 6px; cursor: pointer; color: #4b4643; font-size: 12px; line-height: 1; padding: 2px; }
#${ROOT_ID} .nxh-star:hover, #${ROOT_ID} .nxh-star.nxh-on { color: ${ACC}; }
#${ROOT_ID} .nxh-star:focus-visible { outline: 2px solid ${ACC}; border-radius: 3px; }
#${ROOT_ID} .nxh-toast {
	position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%) translateY(8px); background: #111010; border: 1px solid ${ACC}; color: #fff;
	padding: 8px 14px; border-radius: 7px; font-size: 12px; opacity: 0; pointer-events: none; transition: opacity .16s, transform .16s; z-index: 60;
	max-width: 82%; box-shadow: 0 10px 30px rgba(0,0,0,.5);
}
#${ROOT_ID} .nxh-toast.nxh-on { opacity: 1; transform: translateX(-50%) translateY(0); }
.nxh-dragghost {
	position: fixed; z-index: 9999; pointer-events: none; background: #252423; border: 1px solid #0098FD; border-radius: 7px; padding: 7px 11px; color: #fff;
	font: 600 11.5px sans-serif; box-shadow: 0 10px 26px rgba(0,0,0,.45); opacity: .95;
}
#${ROOT_ID} .nxh-message { margin: 14px 0; color: #8e8783; }
#${ROOT_ID} .nxh-message.nxh-error { color: #e0a04a; }
@media (prefers-reduced-motion: reduce) { #${ROOT_ID} * { transition: none !important; } }`;

function ensureStyle() {
	let style = document.getElementById(STYLE_ID);
	if (!style) {
		style = document.createElement("style");
		style.id = STYLE_ID;
		document.head.appendChild(style);
	}
	if (style.textContent !== CSS) style.textContent = CSS;
}
