// NexusTools waveform drawing, pure, on a 2D context in CSS pixels (the caller sets the canvas size and transform): drawRegionPeaks, the
// waveform of Load / Preview / Save Audio and Load / Save Video (nexustools_audio_timeline.js paintWaveform): the regions tinted, the bars
// inside them in the waveform color, the edges with their white grips (none when locked: a selection set by inputs), the playhead. The
// Mixer still draws this look with its own copy (nexustools_mixer.js draw): a candidate for drawRegionPeaks later.

export const BAR_PITCH = 2;
export const PLAYHEAD_HALF_W = 5;
export const PLAYHEAD_H = 7;
export const SELECTED_GRIP = "#C53646"; // the selected region's two grips (the others stay white)

// "#rrggbb" at `alpha`
export function tint(hex, alpha) {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// o: { peaks (levels, any length), gain (peaks x gain = 0..1), duration (s), regions: [{ start, end }] | [] (no region: every bar lit) |
// null (not known yet: none lit), selected (index | null), locked, color ("#rrggbb"), wave, playheadColor, playhead (s) | null (none) }
export function drawRegionPeaks(ctx, w, h, o) {
	const d = o.duration;
	const regions = o.regions;
	const xs = (regions ?? []).map((r) => [(r.start / d) * w, (r.end / d) * w]);
	xs.forEach(([xa, xb], i) => {
		ctx.fillStyle = tint(o.color, i === o.selected && !o.locked ? 0.26 : 0.14); // the selected region (Delete removes it) a little stronger
		ctx.fillRect(xa, 0, xb - xa, h);
	});

	const cols = Math.max(1, Math.floor(w / BAR_PITCH));
	const n = o.peaks.length;
	const maxH = h - 8;
	for (let c = 0; c < cols; c++) {
		const from = Math.floor((c * n) / cols);
		const to = Math.max(from + 1, Math.floor(((c + 1) * n) / cols));
		let m = 0;
		for (let i = from; i < to && i < n; i++) if (o.peaks[i] > m) m = o.peaks[i];
		const bh = Math.max(1, m * o.gain * maxH);
		const x = c * BAR_PITCH;
		// active: inside a region, or anywhere without one
		const active = regions && (!regions.length || xs.some(([xa, xb]) => x + BAR_PITCH > xa && x < xb));
		ctx.fillStyle = active ? o.color : o.wave;
		ctx.fillRect(x, (h - bh) / 2, BAR_PITCH * 0.7, bh);
	}

	// each region's boundaries in the waveform color; the white grip (the NexusTools draggable-handle look, as in Speaker Diarization) only
	// where the regions can be dragged -- the selected region's two in SELECTED_GRIP, drawn last (over a touching neighbour's)
	const gripH = Math.max(10, h * 0.3);
	const edges = xs.flatMap(([xa, xb], i) => [[xa, i], [xb, i]]);
	edges.sort((a, b) => (a[1] === o.selected) - (b[1] === o.selected));
	for (const [x, i] of edges) {
		const hx = Math.min(Math.max(x, 2.5), w - 2.5);
		ctx.fillStyle = o.color;
		ctx.fillRect(hx - 1, 0, 2, h);
		if (o.locked) continue;
		ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
		ctx.fillRect(hx - 3.5, (h - gripH) / 2 - 1, 7, gripH + 2);
		ctx.fillStyle = i === o.selected ? SELECTED_GRIP : "#ffffff";
		ctx.fillRect(hx - 2.5, (h - gripH) / 2, 5, gripH);
	}
	if (o.playhead == null) return;
	const x = Math.min(Math.max((o.playhead / d) * w, 1), w - 1);
	ctx.fillStyle = o.playheadColor;
	ctx.fillRect(x - 0.5, 0, 1, h);
	ctx.beginPath();
	ctx.moveTo(x - PLAYHEAD_HALF_W, 0);
	ctx.lineTo(x + PLAYHEAD_HALF_W, 0);
	ctx.lineTo(x, PLAYHEAD_H);
	ctx.closePath();
	ctx.fill();
}
