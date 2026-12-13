// NexusTools waveform core: the mouse on a NexusTools waveform (a <canvas>) and its regions, shared by Mixer, Load Audio and Preview Audio
// (Speaker Diarization keeps its own editor for now; it shares DRAG_THRESHOLD_PX through nexustools_manual_edit.js). Pure but for
// attachWaveform, which only wires DOM events to the node's callbacks: playback, drawing and storage stay the node's.
//
// THE POINTER CONTRACT
//   * a click (under DRAG_THRESHOLD_PX across): the node's click(time), CLICK_DELAY_MS later so that the first click of a double click does
//     nothing. What it plays is the node's (clickPlayStart: from the region clicked); the core never moves the playhead itself.
//   * the playhead's triangle (its top PLAYHEAD_HIT_H px, PLAYHEAD_HIT_HALF_W px around it): the only way to move the playhead by hand:
//     scrubStart(t), scrubMove(t) (the node lets it be heard), scrubEnd(t).
//   * a press on a region selects it (no playhead move); past the threshold its edge resizes it, its body moves it. A press on empty space
//     drops the selection; past the threshold it draws a new region from where it started, either way.
//   * Delete / Backspace (the waveform has the keyboard after a press): removes the selected region only; on a waveform whose regions can be
//     deleted the key never reaches ComfyUI, even with nothing selected (a second Delete must not delete the node).
//   * a double click: neither click acts; the node's dblclick?(time) is called -- it never removes a region (that takes Delete or the
//     node's own Reset).
//   * every press stops there: never a node / graph drag from the waveform.
//
// REGIONS: [{ start, end }] in seconds, 0 <= start < end <= duration, at least MIN_REGION_SEC long, in time order, NEVER overlapping: a
// region drawn, moved or resized stops at its neighbours (it is clamped; one drawn where there is no room is not made). Nothing is merged.
//
// CAPABILITIES (per waveform): maxRegions (0: none, 1: a new one replaces the old one, more: added up to that many), allowRegionCreate,
// allowRegionMove, allowRegionResize, allowRegionDelete, hoverRegionPreview (hover(index | null)
// is called as the pointer goes over the regions: the node may play the region under it).

export const DRAG_THRESHOLD_PX = 5;
export const CLICK_DELAY_MS = 200;
export const MIN_REGION_SEC = 0.01;
export const HANDLE_HIT_PX = 8;
export const PLAYHEAD_HIT_HALF_W = 10;
export const PLAYHEAD_HIT_H = 16;

export const CAPABILITIES = Object.freeze({
	maxRegions: 1,
	allowRegionCreate: true,
	allowRegionMove: true,
	allowRegionResize: true,
	allowRegionDelete: true,
	hoverRegionPreview: false,
});

// --- regions (pure) ---------------------------------------------------------------------------------------------------------------------------

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const byStart = (a, b) => a.start - b.start;
const inside = (t, r) => t >= r.start && t < r.end;

// Valid regions only, inside [0, duration], in time order; a later region overlapping an earlier one is dropped.
export function normalizeRegions(regions, duration) {
	const out = [];
	for (const r of [...(regions ?? [])].filter((r) => Number.isFinite(r?.start) && Number.isFinite(r?.end)).sort(byStart)) {
		const start = clamp(r.start, 0, duration);
		const end = clamp(r.end, 0, duration);
		if (end - start >= Math.min(MIN_REGION_SEC, duration) && end > start && start >= (out.at(-1)?.end ?? 0)) out.push({ start, end });
	}
	return out;
}

// The room between region `i`'s neighbours: [lo, hi].
const room = (regions, i, duration) => [regions[i - 1]?.end ?? 0, regions[i + 1]?.start ?? duration];

// What the pointer is over at time t: { index, part: "start" | "end" | "body" } or null. An edge within HANDLE_HIT_PX wins (the nearest).
export function hitRegion(regions, t, pxPerSec) {
	let best = null;
	regions.forEach((r, index) => {
		for (const part of ["start", "end"]) {
			const px = Math.abs(t - r[part]) * pxPerSec;
			if (px <= HANDLE_HIT_PX && (best === null || px < best.px)) best = { index, part, px };
		}
	});
	if (best) return { index: best.index, part: best.part };
	const index = regions.findIndex((r) => inside(t, r));
	return index < 0 ? null : { index, part: "body" };
}

// A new region from t0 to t1 (either way), clamped to the free space around t0. -> { regions, index } or null (no region allowed, t0 inside
// a region, no room for MIN_REGION_SEC, or maxRegions reached). maxRegions 1: it replaces the region there was.
export function createRegion(regions, t0, t1, duration, maxRegions = Infinity) {
	if (maxRegions <= 0) return null;
	const base = maxRegions === 1 ? [] : regions;
	if (base.length >= maxRegions || base.some((r) => inside(t0, r))) return null;
	const lo = Math.max(0, ...base.filter((r) => r.end <= t0).map((r) => r.end));
	const hi = Math.min(duration, ...base.filter((r) => r.start > t0).map((r) => r.start));
	const min = Math.min(MIN_REGION_SEC, duration);
	if (hi - lo < min) return null;
	let a = clamp(Math.min(t0, t1), lo, hi);
	let b = clamp(Math.max(t0, t1), lo, hi);
	if (b - a < min) {
		b = Math.min(a + min, hi);
		a = b - min;
	}
	const region = { start: a, end: b };
	const next = [...base, region].sort(byStart);
	return { regions: next, index: next.indexOf(region) };
}

// Region `index` of `origin` moved by `delta` seconds, its length kept, stopped by its neighbours and the ends.
export function moveRegion(origin, index, delta, duration) {
	const r = origin[index];
	const [lo, hi] = room(origin, index, duration);
	const start = clamp(r.start + delta, lo, hi - (r.end - r.start));
	return origin.map((x, i) => (i === index ? { start, end: start + (r.end - r.start) } : x));
}

// Region `index` of `origin` with its `edge` ("start" | "end") at time t, at least MIN_REGION_SEC long, stopped by its neighbours.
export function resizeRegion(origin, index, edge, t, duration) {
	const r = origin[index];
	const [lo, hi] = room(origin, index, duration);
	const min = Math.min(MIN_REGION_SEC, r.end - r.start);
	const next = edge === "start" ? { start: clamp(t, lo, r.end - min), end: r.end } : { start: r.start, end: clamp(t, r.start + min, hi) };
	return origin.map((x, i) => (i === index ? next : x));
}

export const deleteRegion = (regions, index) => regions.filter((_, i) => i !== index);

// Snap to the playhead: a region's Start or End handle dragged within SNAP_IN_PX screen pixels of the playhead snaps to the time the node
// gives for it (o.snapTime()) and stays there until the pointer is SNAP_OUT_PX away -- the gap between the two: no flicker at the edge.
export const SNAP_IN_PX = 5;
export const SNAP_OUT_PX = 8;
export const snapHeld = (distancePx, held) => distancePx <= (held ? SNAP_OUT_PX : SNAP_IN_PX);
// A video's playhead stands for the start of the frame the player shows: frame k at k / fps, so the run (video_regions.region_frames:
// floor(t * fps + 0.5)) cuts exactly there. The media clock keeps whole microseconds: a frame start reads up to 1 µs early (31/30 s ->
// 1.033333), so a frame's last 2 µs count as the next frame.
export const frameStart = (t, fps) => Math.floor((t + 2e-6) * fps) / fps;
// The regions with `index`'s `edge` at `t`, or null when the region rules (a neighbour, the minimum length, the other edge) would not put it
// exactly there.
export function snappedRegions(origin, index, edge, t, duration) {
	const regions = resizeRegion(origin, index, edge, t, duration);
	return regions[index][edge] === t ? regions : null;
}

// Where a click plays from when stopped (source-time region playback): with no region, the playhead. A click in a region: the playhead
// if it is already in that region, else the region's start. A click elsewhere: the playhead if it is in any region, else the first
// region's start.
export function clickPlayStart(regions, playhead, clickTime) {
	if (!regions.length) return playhead;
	const clicked = regions.find((r) => inside(clickTime, r));
	if (clicked) return inside(playhead, clicked) ? playhead : clicked.start;
	return regions.some((r) => inside(playhead, r)) ? playhead : regions[0].start;
}

// --- the pointer --------------------------------------------------------------------------------------------------------------------------
// o = { caps, duration(), playhead(), regions(), editable(), click(time), dblclick?(time), scrubStart(t), scrubMove(t), scrubEnd(t), commit(regions),
//       redraw(), hover?(index | null), snapTime?() (the time a dragged Start / End snaps to near the playhead, null: none -- see
//       snapHeld; without it, no snap), signal? (aborting it removes the listeners and a waiting click) }. While a region is dragged,
// controller.preview holds the regions to draw (else null); the selected region is controller.selected (an index into regions(), or null).
// Returns the controller.
export function attachWaveform(canvas, o) {
	const caps = { ...CAPABILITIES, ...o.caps };
	const ctl = { preview: null, selected: null, drag: null, clickTimer: 0, hovered: null };
	canvas.tabIndex = 0; // the keyboard for Delete after a press
	const geometry = (e) => {
		const r = canvas.getBoundingClientRect();
		const d = o.duration();
		return { t: clamp((e.clientX - r.left) / r.width, 0, 1) * d, pxPerSec: r.width / d, r };
	};
	const onTriangle = (e) => {
		const { r } = geometry(e);
		const scale = r.width / (canvas.clientWidth || r.width);
		return Math.abs(e.clientX - r.left - (o.playhead() / o.duration()) * r.width) <= PLAYHEAD_HIT_HALF_W * scale && e.clientY - r.top <= PLAYHEAD_HIT_H * scale;
	};
	// what a press there would do: "playhead" | "start" | "end" | "move" | "new" | "click", and the region it is on
	const pressOf = (e) => {
		if (onTriangle(e)) return { mode: "playhead" };
		const { t, pxPerSec } = geometry(e);
		const hit = hitRegion(o.regions(), t, pxPerSec);
		if (!o.editable()) return { mode: "click", hit };
		if (hit) {
			if (hit.part !== "body" && caps.allowRegionResize) return { mode: hit.part, hit };
			return { mode: caps.allowRegionMove ? "move" : "click", hit };
		}
		return { mode: caps.allowRegionCreate && caps.maxRegions !== 0 ? "new" : "click", hit };
	};
	const CURSORS = { start: "ew-resize", end: "ew-resize", move: "grab", new: "crosshair", playhead: "ew-resize", click: "pointer" };

	const on = { signal: o.signal };
	canvas.addEventListener("pointerdown", (e) => {
		if (!o.duration() || e.button !== 0) return;
		e.stopPropagation(); // never a node / graph drag from the waveform
		e.preventDefault();
		canvas.focus?.({ preventScroll: true });
		canvas.setPointerCapture(e.pointerId);
		const press = pressOf(e);
		if (press.mode !== "playhead") ctl.selected = press.hit && o.editable() ? press.hit.index : null;
		ctl.drag = { ...press, x0: e.clientX, t0: geometry(e).t, origin: o.regions(), moved: false };
		o.redraw();
	}, on);
	canvas.addEventListener("pointermove", (e) => {
		const drag = ctl.drag;
		if (!drag) {
			if (!o.duration()) return;
			canvas.style.cursor = CURSORS[pressOf(e).mode];
			if (caps.hoverRegionPreview) {
				const hit = hitRegion(o.regions(), geometry(e).t, geometry(e).pxPerSec);
				if ((hit?.index ?? null) !== ctl.hovered) o.hover?.((ctl.hovered = hit?.index ?? null));
			}
			return;
		}
		if (!drag.moved && Math.abs(e.clientX - drag.x0) < DRAG_THRESHOLD_PX) return;
		const t = geometry(e).t;
		const d = o.duration();
		if (drag.mode === "playhead") {
			if (!drag.moved) o.scrubStart(t);
			drag.moved = true;
			return o.scrubMove(t);
		}
		drag.moved = true;
		if (drag.mode === "click") return;
		if (drag.mode === "new") {
			const made = createRegion(drag.origin, drag.t0, t, d, caps.maxRegions);
			ctl.preview = made?.regions ?? null;
			ctl.selected = made?.index ?? null;
		} else if (drag.mode === "move") ctl.preview = moveRegion(drag.origin, drag.hit.index, t - drag.t0, d);
		else {
			ctl.preview = resizeRegion(drag.origin, drag.hit.index, drag.mode, t, d);
			const at = o.snapTime?.(); // null: no snap now (playing, the frame rate not known yet)
			if (at != null) {
				const { r } = geometry(e);
				drag.snapped = snapHeld(Math.abs(e.clientX - r.left - (o.playhead() / d) * r.width), drag.snapped);
				const snapped = drag.snapped && snappedRegions(drag.origin, drag.hit.index, drag.mode, at, d);
				if (snapped) ctl.preview = snapped;
				else drag.snapped = false;
			}
		}
		o.redraw();
	}, on);
	const end = (e) => {
		const drag = ctl.drag;
		if (!drag) return;
		ctl.drag = null;
		if (drag.mode === "playhead" && drag.moved) return o.scrubEnd(o.playhead());
		if (!drag.moved) {
			if (e.type === "pointerup") {
				clearTimeout(ctl.clickTimer);
				ctl.clickTimer = setTimeout(() => o.click(drag.t0), CLICK_DELAY_MS);
			}
			return o.redraw();
		}
		const regions = ctl.preview;
		ctl.preview = null;
		if (regions) o.commit(regions);
		o.redraw();
	};
	canvas.addEventListener("pointerup", end, on);
	canvas.addEventListener("pointercancel", end, on);
	canvas.addEventListener("dblclick", (e) => {
		e.stopPropagation();
		clearTimeout(ctl.clickTimer); // its clicks neither play nor stop
		if (o.duration()) o.dblclick?.(geometry(e).t);
	}, on);
	canvas.addEventListener("keydown", (e) => {
		if (e.key !== "Delete" && e.key !== "Backspace") return;
		if (!caps.allowRegionDelete || !o.editable()) return;
		e.preventDefault();
		e.stopPropagation(); // the selected region, never the node
		if (ctl.selected === null || !o.regions()[ctl.selected]) return;
		const regions = deleteRegion(o.regions(), ctl.selected);
		ctl.selected = null;
		o.commit(regions);
		o.redraw();
	}, on);
	canvas.addEventListener("pointerleave", () => {
		if (caps.hoverRegionPreview && !ctl.drag && ctl.hovered !== null) o.hover?.((ctl.hovered = null));
	}, on);
	o.signal?.addEventListener("abort", () => clearTimeout(ctl.clickTimer)); // a click still waiting never reaches a removed node
	return ctl;
}
