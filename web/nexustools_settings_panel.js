// The NexusTools ⚙ settings panel shell, shared by the node panels (Speaker, Save Video, Load Audio, Start / Duration Seconds): a column
// beside the node -- a header with its title and ×, a scrolling body of sections, a footer with an error line over Reset | Factory reset and
// Save | Save as default -- closed by ×, Escape (which ComfyUI still receives), a press or a wheel outside it, a window resize, its ⚙
// again, another panel of the same host, or its node going away. Only the shell is here: what a panel edits, its buttons' titles and
// actions, and what its close does (a Cancel, a restore, the change tracking) stay with each node file.
import { colorPickerOpen, colorSwatch } from "./nexustools_color_picker.js";
import { placeBesideNode } from "./nexustools_placement.js";

export const FONT = "'Segoe UI', system-ui, sans-serif";
// the global NexusTools Default Color (nexustools_settings.js keeps it in the page's --nexustools-accent from the moment it loads)
export const ACCENT = "var(--nexustools-accent)";
// a panel's own secondary buttons
export const SECONDARY_CSS = `flex:1 1 0;height:26px;padding:0 10px;border:1px solid #454951;border-radius:5px;background:transparent;color:#b9bec6;font:12px ${FONT};cursor:pointer;`;

// The one reset-action color: Reset | Factory reset of every panel (footer below), Reset All of the Mixer and the Voice Changer (a button
// takes RESET_CSS and RESET_CLASS, whose hover, focus and disabled looks nexustools_settings.js puts on the page).
const RESET_COLOR = "#C94730";
export const RESET_CLASS = "nexustools-reset";
export const RESET_CSS = `border:1px solid ${RESET_COLOR};background:${RESET_COLOR};color:#ffffff;`;

// The footer's four actions, raised like Pause | Pass (a light top, their color, 22 % darker at the bottom), an icon before the text:
// Save in the accent, Reset | Factory reset in the reset color, Save as default a dark neutral; Video Frame Extractor's Extract (the accent)
// and Cancel (the reset color), and its Video | Regions tabs too. One style sheet, put on the page by the first action built; each button only says its color (--nt-action).
const ACTION_CLASS = "nexustools-action";
const ACTION_STYLE_ID = "nexustools-action-style";
const ACTION_STYLE =
	`.${ACTION_CLASS}{flex:1 1 0;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:28px;padding:0 10px;` +
	`border:1px solid color-mix(in srgb,var(--nt-action) 70%,#000);border-radius:5px;color:#ffffff;font:600 12px ${FONT};` +
	`text-shadow:0 1px 1px rgba(0,0,0,0.35);cursor:pointer;` +
	`background:linear-gradient(rgba(255,255,255,0.18),rgba(255,255,255,0) 50%),linear-gradient(var(--nt-action),color-mix(in srgb,var(--nt-action) 78%,#000));` +
	`box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 1px 2px rgba(0,0,0,0.45);}` +
	`.${ACTION_CLASS}:not(:disabled):hover{filter:brightness(1.12);}` +
	`.${ACTION_CLASS}:not(:disabled):active{filter:brightness(0.95);box-shadow:inset 0 1px 3px rgba(0,0,0,0.45);transform:translateY(1px);}` +
	`.${ACTION_CLASS}:focus-visible{outline:2px solid #ffffff;outline-offset:1px;}` +
	`.${ACTION_CLASS}:disabled{opacity:0.45;cursor:default;}` +
	`.${ACTION_CLASS}>[aria-hidden]{flex:none;font-size:13px;}`;
// [text, ComfyUI's Lucide icon (1.52.7 and 1.43.17), color, text color]
const ACTIONS = {
	reset: ["Reset", "rotate-ccw", RESET_COLOR, "#ffffff"],
	factory: ["Factory reset", "rotate-ccw", RESET_COLOR, "#ffffff"],
	save: ["Save", "save", ACCENT, "#ffffff"],
	saveAsDefault: ["Save as default", "star", "#3a3d43", "#e6e6e6"],
	extract: ["Extract", "images", ACCENT, "#ffffff"],
	cancel: ["Cancel", "x", RESET_COLOR, "#ffffff"],
	clearResults: ["CLEAR ALL RESULTS", "trash-2", RESET_COLOR, "#ffffff"], // Clear Results - NexusTools
	// Video Frame Extractor's Video | Regions tabs: the current one in its color (Regions: the Speaker's Manual orange), the other one quiet
	videoTab: ["Video", "film", ACCENT, "#ffffff"],
	regionsTab: ["Regions", "frame", "#FFA850", "#ffffff"],
};

export function actionButton(kind) {
	if (!document.getElementById(ACTION_STYLE_ID)) {
		const style = el("style", "", ACTION_STYLE);
		style.id = ACTION_STYLE_ID;
		document.head.appendChild(style);
	}
	const [text, icon, color, textColor] = ACTIONS[kind];
	const b = el("button", `--nt-action:${color};color:${textColor};`, text);
	b.type = "button";
	b.className = ACTION_CLASS;
	const glyph = el("span");
	glyph.className = `icon-[lucide--${icon}]`;
	glyph.setAttribute("aria-hidden", "true");
	b.prepend(glyph);
	return b;
}

export function el(tag, css, text) {
	const e = document.createElement(tag);
	if (css) e.style.cssText = css;
	if (text !== undefined) e.textContent = text;
	return e;
}

// [Global | Custom ...... Use global color ■]: a node's own color or the inherited one (the waveform of Load Audio, Preview Audio and Save
// Audio). The swatch shows the color the node draws with and opens the picker at once: picking another color makes it the node's own
// (Custom); a picker closed without a new color changes nothing (a Global node it only showed the inherited color again stays Global).
// "Use global color" (Custom only) gives the node the inherited color back. `pick("#RRGGBB" | null)` edits the caller's draft; show(own)
// puts the draft on the row. -> { row, show }
export function colorChoice(title, inherited, pick) {
	const status = el("span", "flex:1 1 auto;color:#b9bec6;");
	const back = el("button", `flex:none;padding:0;border:0;background:transparent;color:#9aa0a8;font:11px ${FONT};text-decoration:underline;cursor:pointer;`, "Use global color");
	back.type = "button";
	back.title = "Clear this node's own color: it follows Settings › NexusTools › Load Audio › Waveform Color again";
	const swatch = colorSwatch({ title, defaultColor: inherited });
	const row = el("div", "display:flex;align-items:center;gap:10px;min-height:26px;");
	row.append(status, back, swatch);
	let own = null; // the draft's own color, as last shown
	let global = true; // the node inherited when its picker opened
	for (const opens of ["focus", "click"]) swatch.addEventListener(opens, () => (global = own === null));
	swatch.addEventListener("input", () => {
		const color = swatch.value.toUpperCase();
		pick(global && color === inherited().toUpperCase() ? null : color);
	});
	back.addEventListener("click", () => pick(null));
	return {
		row,
		show(color) {
			own = color;
			status.textContent = color ? "Custom" : "Global";
			back.style.display = color ? "" : "none";
			swatch.value = (color ?? inherited()).toLowerCase();
		},
	};
}

// One node file's panels: one open at a time (its ⚙ again closes it; another of its nodes' panels replaces it).
export function createSettingsPanelHost() {
	let open = null; // { node, close }

	// Closes the open panel -- only `node`'s when a node is given.
	function closeSettingsPanel(node) {
		if (open && (!node || open.node === node)) open.close();
	}

	// The shell of `node`'s panel, built but not shown yet -- or null when this press only closed it (its ⚙ again).
	//   { panel, body, message, section(title), footer() -> { resetBtn, factoryBtn, saveBtn, defaultBtn }, show(nodeRect, onClose) -> place, close }
	function openSettingsPanel({ node, anchor, title, width, marker }) {
		const reopen = open?.node === node;
		closeSettingsPanel();
		if (reopen) return null;

		const panel = el("div", `position:fixed;z-index:10000;width:${width}px;max-height:calc(100vh - 16px);display:flex;flex-direction:column;box-sizing:border-box;border:1px solid #34373d;border-radius:8px;overflow:hidden;background:#1c1d20;color:#d6d8dc;box-shadow:0 10px 28px rgba(0,0,0,0.5);font:12px/1.3 ${FONT};`);
		panel.dataset[marker] = "1";
		const head = el("div", "flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 12px;background:#232428;border-bottom:1px solid #2e3035;");
		head.appendChild(el("span", "flex:1 1 auto;font-weight:600;font-size:13px;color:#eceef1;", title));
		const closeBtn = el("button", "width:22px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:#9aa0a8;font-size:16px;line-height:1;cursor:pointer;", "×");
		closeBtn.type = "button";
		closeBtn.title = "Close without saving";
		head.appendChild(closeBtn);
		// only the settings scroll: the header and the footer always stay on screen
		const body = el("div", "flex:1 1 auto;min-height:0;overflow-y:auto;padding:2px 14px 12px;");
		panel.append(head, body);
		const message = el("div", "display:none;padding:6px 8px;border-radius:4px;background:#3b2323;color:#ffb4b4;font-size:11px;");

		// each section after the first opens with a hairline divider and more space, so the groups read as separate blocks
		const section = (sectionTitle) => {
			const s = el("div", body.childElementCount ? "margin-top:11px;padding:11px 0 0;border-top:1px solid #2d3036;" : "padding:9px 0 0;");
			s.appendChild(el("div", "margin-bottom:8px;font-size:10.5px;font-weight:700;letter-spacing:0.08em;color:#a3aab4;text-transform:uppercase;", sectionTitle));
			body.appendChild(s);
			return s;
		};

		// the error line next to the buttons it is about, Reset | Factory reset in the same two columns as Save | Save as default
		const footer = () => {
			const box = el("div", "flex:none;display:flex;flex-direction:column;gap:8px;padding:10px 14px 12px;border-top:1px solid #2e3035;background:#202125;");
			const resets = el("div", "display:flex;gap:8px;");
			const buttons = el("div", "display:flex;gap:8px;");
			const [resetBtn, factoryBtn, saveBtn, defaultBtn] = ["reset", "factory", "save", "saveAsDefault"].map(actionButton);
			resets.append(resetBtn, factoryBtn);
			buttons.append(saveBtn, defaultBtn);
			box.append(message, resets, buttons);
			panel.appendChild(box);
			return { resetBtn, factoryBtn, saveBtn, defaultBtn };
		};

		let onClose = null;
		const onOutside = (e) => {
			if (e.target.closest?.('[role="dialog"], [role="alertdialog"], .p-dialog-mask')) return; // a dialog it opened (a confirmation) keeps it open
			if (!panel.contains(e.target) && !anchor.contains(e.target)) close();
		};
		const onEscape = (e) => {
			if (e.key === "Escape" && !colorPickerOpen()) close(); // an open color picker takes the Escape
		};
		function close() {
			if (open?.close !== close) return;
			open = null;
			window.removeEventListener("pointerdown", onOutside, true);
			window.removeEventListener("wheel", onOutside, true);
			window.removeEventListener("resize", close);
			window.removeEventListener("keydown", onEscape, true);
			panel.remove();
			onClose?.();
		}
		closeBtn.addEventListener("click", close);
		panel.addEventListener("keydown", (e) => e.stopPropagation()); // the panel's keys are never the graph's: Delete in a field never removes the node

		// Puts the built panel beside the node (`nodeRect`: its client rectangle) and makes it the open one; `onClose` runs once it is closed.
		function show(nodeRect, whenClosed = null) {
			onClose = whenClosed;
			document.body.appendChild(panel);
			const p = panel.getBoundingClientRect();
			const place = placeBesideNode(nodeRect, { width: p.width, height: p.height }, { width: window.innerWidth, height: window.innerHeight });
			panel.style.left = `${place.left}px`;
			panel.style.top = `${place.top}px`;
			window.addEventListener("pointerdown", onOutside, true);
			window.addEventListener("wheel", onOutside, true);
			window.addEventListener("resize", close);
			window.addEventListener("keydown", onEscape, true);
			open = { node, close };
			return place;
		}

		return { panel, body, message, section, footer, show, close };
	}

	return { openSettingsPanel, closeSettingsPanel };
}
