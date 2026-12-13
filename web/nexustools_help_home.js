// NexusTools Help - the Home screen: what is on the canvas, Start here, Pinned, Browse everything (the public nodes as cards, with category
// filters, ★ pins and a card dragged onto the canvas to place its node).
// Portions adapted from ComfyUI-Pixaroma (js/help_browser/index.js renderHome / makeDraggable, content.mjs buildCard, actions.mjs),
// Copyright (c) 2026 pixaroma. Used under the MIT License; see THIRD_PARTY_NOTICES.md.
//
// Every text is built with textContent: titles and summaries come from the registry and the overview page, never as HTML.

import { app } from "../../scripts/app.js";
import { fill } from "./nexustools_help_strings.js";
import { el } from "./nexustools_help_window.js";

const DRAG_THRESHOLD = 6; // px a card moves before it is a drag, not a click

// The node types of the public pages that are in the graph shown now (a subgraph's own nodes when one is open).
export function nodesOnCanvas() {
	const graph = app.canvas?.graph ?? app.graph;
	return new Set((graph?._nodes ?? graph?.nodes ?? []).map((node) => node.type));
}

// --- toast -------------------------------------------------------------------------------------------------------------------------------
let toastTimer = null;
export function toast(win, text) {
	let t = win.querySelector(".nxh-toast");
	if (!t) {
		t = el("div", "nxh-toast");
		t.setAttribute("role", "status");
		win.querySelector(".nxh-body").appendChild(t); // in the body: never over the footer
	}
	t.textContent = text;
	// shown at once (a reflow restarts its transition): a requestAnimationFrame can run after the hide timer below in a tab that is not
	// drawn, and the toast then never goes
	void t.offsetWidth;
	t.classList.add("nxh-on");
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => t.classList.remove("nxh-on"), 2800);
}

// A button saying what it just did ("Added", "Copied") in green for a moment, then its own label again; a second click meanwhile does not
// capture the flashed word as the label.
export function flash(button, word) {
	if (button.dataset.flashing) return;
	button.dataset.flashing = "1";
	const label = button.textContent;
	button.textContent = word;
	button.classList.add("nxh-flash");
	setTimeout(() => {
		button.textContent = label;
		button.classList.remove("nxh-flash");
		delete button.dataset.flashing;
	}, 850);
}

// --- placing a node ----------------------------------------------------------------------------------------------------------------------
// The graph point at the middle of the canvas shown (a node placed there lands in view), or null without a canvas.
export function centreOfView() {
	const canvas = app.canvas;
	const box = canvas?.canvas?.getBoundingClientRect();
	if (!box) return null;
	const point = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
	canvas.adjustMouseEvent(point);
	return [point.canvasX - 90, point.canvasY - 40];
}

// The graph point under (clientX, clientY) when the graph itself is there -- the canvas, or a node Nodes 2.0 draws over it -- else null:
// a drop on the Help window, a ComfyUI panel or a menu places nothing.
function graphPointAt(event) {
	const canvas = app.canvas;
	const hit = document.elementFromPoint(event.clientX, event.clientY);
	if (!canvas?.canvas || !canvas.graph || !hit) return null;
	if (hit !== canvas.canvas && !hit.closest(".lg-node, [data-node-id]")) return null;
	canvas.adjustMouseEvent(event); // canvasX / canvasY: the graph coordinates under the pointer, whatever the zoom and pan
	return [event.canvasX, event.canvasY];
}

// Where a node added from Help goes: on the canvas in view, beside the Help window (`helpRect`, never under it; null: the whole view),
// where no node is. The free strips left, right, above and below Help are tried, the widest first; in a strip, positions every
// SPOT_STEP px row by row from its corner nearest Help, until the node's on-screen box (its size at the zoom shown, title included) meets
// no other node and is canvas all over -- the page's own hit test along its edge every SPOT_PROBE px and at its centre, so nothing drawn
// over the canvas (ComfyUI's bars, minimap and panels, any window) covers it. -> its graph position (adjustMouseEvent: zoom and pan), or
// null when no visible place fits it.
const SPOT_MARGIN = 16;
const SPOT_STEP = 24;
const SPOT_PROBE = 16;
export function spotBesideHelp(node, helpRect) {
	const canvas = app.canvas;
	const box = canvas?.canvas?.getBoundingClientRect();
	if (!box || !canvas.graph) return null;
	const { scale, offset } = canvas.ds;
	const titleH = window.LiteGraph.NODE_TITLE_HEIGHT;
	const w = node.size[0] * scale;
	const h = (node.size[1] + titleH) * scale;
	const probes = [[w / 2, h / 2]];
	for (let d = 0; d <= w; d += SPOT_PROBE) probes.push([Math.min(d, w - 1), 1], [Math.min(d, w - 1), h - 1]);
	for (let d = 0; d <= h; d += SPOT_PROBE) probes.push([1, Math.min(d, h - 1)], [w - 1, Math.min(d, h - 1)]);
	const seen = (x, y) => probes.every(([px, py]) => document.elementFromPoint(x + px, y + py) === canvas.canvas);
	const top = box.top + SPOT_MARGIN;
	const left = box.left + SPOT_MARGIN;
	const right = box.right - SPOT_MARGIN;
	const bottom = box.bottom - SPOT_MARGIN;
	const m = SPOT_MARGIN;
	const strips = (helpRect ? [
		{ l: left, t: top, r: helpRect.left - m, b: bottom, fromRight: true },
		{ l: helpRect.right + m, t: top, r: right, b: bottom },
		{ l: left, t: top, r: right, b: helpRect.top - m },
		{ l: left, t: helpRect.bottom + m, r: right, b: bottom },
	] : [{ l: left, t: top, r: right, b: bottom }]).filter((s) => s.r - s.l >= w && s.b - s.t >= h).sort((a, b) => (b.r - b.l) * (b.b - b.t) - (a.r - a.l) * (a.b - a.t));
	const taken = (canvas.graph._nodes ?? canvas.graph.nodes ?? []).map((n) => {
		const x = box.left + (n.pos[0] + offset[0]) * scale;
		const y = box.top + (n.pos[1] - titleH + offset[1]) * scale;
		return { l: x - m, t: y - m, r: x + n.size[0] * scale + m, b: y + (n.size[1] + titleH) * scale + m };
	});
	for (const s of strips) {
		for (let y = s.t; y + h <= s.b; y += SPOT_STEP) {
			for (let i = 0; s.l + i * SPOT_STEP + w <= s.r; i++) {
				const x = s.fromRight ? s.r - w - i * SPOT_STEP : s.l + i * SPOT_STEP;
				if (taken.some((t) => x < t.r && x + w > t.l && y < t.b && y + h > t.t) || !seen(x, y)) continue;
				const point = { clientX: x, clientY: y + titleH * scale }; // a node's pos is the top of its body, under the title
				canvas.adjustMouseEvent(point);
				return [point.canvasX, point.canvasY];
			}
		}
	}
	return null;
}

// A node of `type` added to the graph shown at `pos` -- or at `pos(node)` when it depends on the node made (its size): null adds nothing --,
// selected, recorded as one change (one Undo step). -> the node, or null.
export function createNodeAt(type, pos) {
	const graph = app.canvas?.graph;
	const node = graph && window.LiteGraph?.createNode(type);
	if (!node) return null;
	node.pos = typeof pos === "function" ? pos(node) : pos;
	if (!node.pos) return null;
	graph.add(node);
	app.canvas.selectNode?.(node);
	graph.change();
	const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
	// frontend 1.43.17 only has checkState(), which 1.52.7 deprecates for captureCanvasState()
	(tracker?.captureCanvasState ?? tracker?.checkState)?.call(tracker);
	return node;
}

// A node card dragged out of Help onto the graph places its node where it is let go. A drag ends in a drop only on a real release: a
// lost release (no button held any more, pointercancel, the capture taken away) is a cancel and places nothing; a release over the Help
// window or anything that is not the graph places nothing either. The click that follows a drag never opens the card's page.
function makeDraggable(card, doc, type, win, text) {
	card.addEventListener("pointerdown", (e) => {
		if (e.button !== 0 || e.target.closest(".nxh-star")) return;
		const { clientX: sx, clientY: sy, pointerId } = e;
		let ghost = null;
		let done = false;
		const end = (ev, cancelled) => {
			if (done) return;
			done = true;
			card.removeEventListener("pointermove", move);
			card.removeEventListener("pointerup", onUp);
			card.removeEventListener("pointercancel", onCancel);
			card.removeEventListener("lostpointercapture", onCancel);
			try {
				card.releasePointerCapture(pointerId);
			} catch {
				// already released
			}
			card.style.opacity = "";
			if (!ghost) return;
			ghost.remove();
			card.dataset.dragged = "1"; // the click this release fires does not open the page
			setTimeout(() => delete card.dataset.dragged, 80);
			if (cancelled) return;
			const pos = graphPointAt(ev);
			if (!pos) return toast(win, text.dropOnCanvas);
			const node = createNodeAt(type, [pos[0] - 90, pos[1] - 20]);
			toast(win, fill(node ? text.placed : text.notPlaced, { title: doc.title }));
		};
		const move = (ev) => {
			if (!(ev.buttons & 1)) return end(ev, true); // the release went missing: a cancel, never a drop
			if (!ghost && (Math.abs(ev.clientX - sx) > DRAG_THRESHOLD || Math.abs(ev.clientY - sy) > DRAG_THRESHOLD)) {
				ghost = el("div", "nxh-dragghost", doc.title);
				document.body.appendChild(ghost);
				card.style.opacity = ".4";
			}
			if (ghost) Object.assign(ghost.style, { left: `${ev.clientX + 12}px`, top: `${ev.clientY + 12}px` });
		};
		const onUp = (ev) => end(ev, false);
		const onCancel = (ev) => end(ev, true);
		try {
			card.setPointerCapture(pointerId);
		} catch {
			// the buttons-up guard still ends it
		}
		card.addEventListener("pointermove", move);
		card.addEventListener("pointerup", onUp);
		card.addEventListener("pointercancel", onCancel);
		card.addEventListener("lostpointercapture", onCancel);
	});
}

// The NexusTools logo at the right of `parts` (Home's Start here block, its frame and cards unchanged); below them in a narrow window.
function brandRow(...parts) {
	const text = el("div", "nxh-brand-text");
	text.append(...parts);
	const logo = el("img", "nxh-brand-logo");
	logo.alt = "NexusTools";
	logo.src = new URL("asset/help/branding/logo_nexustools-250.webp", import.meta.url).href;
	const row = el("div", "nxh-brand");
	row.append(text, logo);
	return row;
}

// --- the screen --------------------------------------------------------------------------------------------------------------------------
// ctx: { win, nodes: [{ doc, type, group }], groups, onCanvas: Set, pins: Set, filter, summaries: Map(doc id -> text), intro,
//        startCards: [{ icon, title, tagline, open }], open(doc id), togglePin(doc id), setFilter(group id | null),
//        text: the window's texts (nexustools_help_strings.js helpUi), groupTitle(group) }
export function renderHome(ctx) {
	const pad = el("div", "nxh-homepad");

	const here = ctx.nodes.filter((n) => ctx.onCanvas.has(n.type));
	if (here.length) {
		pad.appendChild(el("p", "nxh-h", ctx.text.onCanvasNow));
		const strip = el("div", "nxh-strip");
		for (const n of here) {
			const mini = el("button", "nxh-mini");
			mini.type = "button";
			mini.append(el("span", "", n.group.icon), el("span", "", n.doc.title));
			mini.addEventListener("click", () => ctx.open(n.doc.id));
			strip.appendChild(mini);
		}
		pad.appendChild(strip);
	}

	const hero = el("div", "nxh-hero");
	hero.append(el("h3", "", ctx.text.startHere), el("p", "", ctx.intro));
	const startGrid = el("div", "nxh-startgrid");
	for (const s of ctx.startCards) {
		const card = el("button", "nxh-startcard");
		card.type = "button";
		const text = el("span");
		text.append(el("span", "nxh-sc-n", s.title), document.createElement("br"), el("span", "nxh-sc-d", s.tagline));
		card.append(el("span", "nxh-sc-ic", s.icon), text);
		card.addEventListener("click", s.open);
		startGrid.appendChild(card);
	}
	hero.appendChild(startGrid);
	pad.appendChild(brandRow(hero));

	const card = (n) => buildCard(n, ctx);
	const pinned = ctx.nodes.filter((n) => ctx.pins.has(n.doc.id));
	if (pinned.length) {
		pad.appendChild(rowHead(ctx.text.pinned, ctx.text.pinnedHint));
		const grid = el("div", "nxh-grid");
		for (const n of pinned) grid.appendChild(card(n));
		pad.appendChild(grid);
	}

	pad.appendChild(rowHead(ctx.text.browse, ctx.text.browseHint));
	const chips = el("div", "nxh-chips");
	const chip = (id, label, title) => {
		const c = el("button", `nxh-chip${ctx.filter === id ? " nxh-on" : ""}`, label);
		c.type = "button";
		c.title = title;
		c.setAttribute("aria-pressed", String(ctx.filter === id));
		c.addEventListener("click", () => ctx.setFilter(id));
		return c;
	};
	chips.appendChild(chip(null, fill(ctx.text.all, { n: ctx.nodes.length }), ctx.text.everyNode));
	for (const g of ctx.groups) {
		const count = ctx.nodes.filter((n) => n.group === g).length;
		if (count) chips.appendChild(chip(g.id, `${g.icon} ${count}`, ctx.groupTitle(g)));
	}
	pad.appendChild(chips);
	const grid = el("div", "nxh-grid");
	for (const n of ctx.nodes.filter((n) => !ctx.filter || n.group.id === ctx.filter)) grid.appendChild(card(n));
	pad.appendChild(grid);
	return pad;
}

function rowHead(title, hint) {
	const head = el("div", "nxh-rowhead");
	head.append(el("p", "nxh-h", title), el("span", "nxh-hint", hint));
	return head;
}

function buildCard(n, ctx) {
	const card = el("button", "nxh-card");
	card.type = "button";
	card.dataset.doc = n.doc.id;
	const top = el("div", "nxh-card-top");
	top.append(el("span", "nxh-card-ic", n.group.icon), el("div", "nxh-card-n", n.doc.title));
	card.appendChild(top);
	const summary = ctx.summaries.get(n.doc.id);
	if (summary) card.appendChild(el("div", "nxh-card-d", summary));
	const cat = el("div", "nxh-card-cat");
	cat.appendChild(el("span", "", ctx.groupTitle(n.group)));
	if (ctx.onCanvas.has(n.type)) cat.appendChild(el("span", "nxh-badge", ctx.text.onCanvas));
	card.appendChild(cat);
	const pinned = ctx.pins.has(n.doc.id);
	const star = el("span", `nxh-star${pinned ? " nxh-on" : ""}`, pinned ? "★" : "☆");
	star.setAttribute("role", "button");
	star.tabIndex = 0;
	star.title = pinned ? ctx.text.unstar : ctx.text.star;
	star.setAttribute("aria-label", `${star.title}: ${n.doc.title}`);
	const togglePin = (e) => {
		e.stopPropagation();
		e.preventDefault();
		ctx.togglePin(n.doc.id);
	};
	star.addEventListener("click", togglePin);
	star.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && togglePin(e));
	card.appendChild(star);
	card.addEventListener("click", () => {
		if (!card.dataset.dragged) ctx.open(n.doc.id);
	});
	makeDraggable(card, n.doc, n.type, ctx.win, ctx.text);
	return card;
}
