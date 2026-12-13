// The NexusTools segmented controls drawn on a node's canvas: Speaker Diarization's Pause | Pass, Regenerate | Continue and Manual Selection |
// Clear Regions rows, and the Pause | Pass of Save Video, Preview Audio and the Mixer -- one look for every node (moved as they were from
// speaker_diarization_waveform.js). Pause and Pass take the global NexusTools Pause / Pass colors (Settings > NexusTools > Appearance).
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";

export const CP_RADIUS = 5; // moderately rounded outer corners: a toolbar, not pills
export const CP_FONT = "11px 'Segoe UI', sans-serif";
export const CP_FONT_ACTIVE = "600 11px 'Segoe UI', sans-serif";

// The global color of Pause or Pass ("#RRGGBB").
export const gateColor = (key) => getNexusToolsSetting(key === "pause" ? SETTING_IDS.pauseColor : SETTING_IDS.passColor);

// The approved button gradients, top -> bottom: a button whose color is one of these tops gets exactly that bottom; any other (user) color a
// shade of itself.
const FACTORY_GRADIENTS = { "#E56C7B": "#B94A5A", "#6A8A00": "#4F6B00", "#49C78A": "#2E9E67", "#6EA8FF": "#4E7FD6", "#FFA850": "#DB731C", "#5A6474": "#3F4858" };
const gradientBottom = (top) => FACTORY_GRADIENTS[top.toUpperCase()] ?? mixColor(top, "#000000", 0.22);

// A raised button in `top` ("#RRGGBB"): its vertical gradient, on a canvas or as a CSS background.
export const buttonGradient = (ctx, rect, top) => _cpVertical(ctx, rect, top, gradientBottom(top));
export const buttonGradientCss = (top) => `linear-gradient(${top}, ${gradientBottom(top)})`;

// A press on a row drawn `width` wide (a widget's onPointerDown: canvas.graph_mouse, graph units) in the space the row was drawn in: a Classic
// node draws in node-local graph units (width = the node's), a Vue node on the widget's own canvas in screen pixels (width = the node's x the
// zoom). Without it a Vue node away from 100 % misses its buttons (half of Pause | Pass ignored, or the wrong half).
export const paintedPoint = (node, width, gm) => {
	const k = width / node.size[0];
	return [(gm[0] - node.pos[0]) * k, (gm[1] - node.pos[1]) * k];
};

// A Pause | Pass segment, `active` or not, in its color: the current half filled in it, the other a dark hint of it.
export const GATE_BORDER = "#5a5f66";
export function gateSegment(ctx, rect, key, active, color = gateColor(key)) {
	return {
		rect,
		fill: active ? buttonGradient(ctx, rect, color) : mixColor(color, "#26282b", 0.86),
		text: active ? "#ffffff" : "#9aa0a8",
		label: key === "pause" ? "Pause" : "Pass",
		font: active ? CP_FONT_ACTIVE : CP_FONT,
		icon: key,
	};
}

export function _cpRoundRectPath(ctx, r, radius) {
	ctx.beginPath();
	if (ctx.roundRect) ctx.roundRect(r.x, r.y, r.w, r.h, radius);
	else ctx.rect(r.x, r.y, r.w, r.h);
}

// Small vector icons (no font, no image, no dependency), drawn straight on the canvas so they render the same everywhere: Pause, Pass,
// Continue, a reload arrow, or `kind` an inline Lucide SVG (24 x 24, stroked: its paths drawn about 10 px wide).
export function _cpIcon(ctx, kind, cx, cy, color) {
	ctx.save();
	ctx.fillStyle = color;
	ctx.strokeStyle = color;
	ctx.lineWidth = 1.5;
	ctx.lineCap = "round";
	if (kind.startsWith("<svg")) {
		const scale = 10 / 24;
		ctx.translate(cx - 12 * scale, cy - 12 * scale);
		ctx.scale(scale, scale);
		ctx.lineWidth = 2.4;
		ctx.lineJoin = "round";
		for (const [, d] of kind.matchAll(/ d="([^"]+)"/g)) ctx.stroke(new Path2D(d));
	} else if (kind === "pause") {
		ctx.fillRect(cx - 3.5, cy - 4.5, 2.6, 9);
		ctx.fillRect(cx + 0.9, cy - 4.5, 2.6, 9);
	} else if (kind === "pass") {
		// skip / next: a play triangle against a bar
		ctx.beginPath();
		ctx.moveTo(cx - 4, cy - 4.5);
		ctx.lineTo(cx - 4, cy + 4.5);
		ctx.lineTo(cx + 2.2, cy);
		ctx.closePath();
		ctx.fill();
		ctx.fillRect(cx + 2.4, cy - 4.5, 1.9, 9);
	} else if (kind === "continue") {
		ctx.beginPath();
		ctx.moveTo(cx - 3, cy - 4.5);
		ctx.lineTo(cx - 3, cy + 4.5);
		ctx.lineTo(cx + 4.5, cy);
		ctx.closePath();
		ctx.fill();
	} else {
		const r = 4;
		const a1 = 1.3 * Math.PI; // the arc runs clockwise from -36 deg to 234 deg, leaving a gap at the top
		ctx.beginPath();
		ctx.arc(cx, cy, r, -0.2 * Math.PI, a1, false);
		ctx.stroke();
		const px = cx + r * Math.cos(a1);
		const py = cy + r * Math.sin(a1);
		const tx = -Math.sin(a1); // clockwise tangent at the end of the arc
		const ty = Math.cos(a1);
		ctx.beginPath();
		ctx.moveTo(px + tx * 3.4, py + ty * 3.4);
		ctx.lineTo(px - ty * 2.7, py + tx * 2.7);
		ctx.lineTo(px + ty * 2.7, py - tx * 2.7);
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
}

// One row = ONE rounded track cut into two equal halves that share their boundary (a
// segmented control), so Pause | Pass and Regenerate | Continue each read as a single
// control instead of two independent buttons. `segs` = [left, right], each
// { rect, fill, text, label, font, icon }.
export function _cpDrawRow(ctx, row, segs, border, lowQ) {
	ctx.save();
	_cpRoundRectPath(ctx, row, CP_RADIUS);
	ctx.clip();
	for (const seg of segs) {
		ctx.fillStyle = seg.fill;
		ctx.fillRect(seg.rect.x, seg.rect.y, seg.rect.w, seg.rect.h);
	}
	ctx.fillStyle = "rgba(0, 0, 0, 0.5)"; // the shared boundary
	ctx.fillRect(segs[1].rect.x - 0.5, row.y, 1, row.h);
	ctx.restore();
	ctx.lineWidth = 1;
	ctx.strokeStyle = border;
	_cpRoundRectPath(ctx, row, CP_RADIUS);
	ctx.stroke();
	if (lowQ) return;
	ctx.textBaseline = "middle";
	for (const seg of segs) {
		const cy = seg.rect.y + seg.rect.h / 2;
		ctx.font = seg.font;
		ctx.fillStyle = seg.text;
		if (seg.icon) {
			const iconW = 9;
			const gap = 5;
			const textW = ctx.measureText(seg.label).width;
			const x0 = seg.rect.x + (seg.rect.w - (iconW + gap + textW)) / 2;
			_cpIcon(ctx, seg.icon, x0 + iconW / 2, cy, seg.text);
			ctx.textAlign = "left";
			ctx.fillText(seg.label, x0 + iconW + gap, cy + 0.5);
		} else {
			ctx.textAlign = "center";
			ctx.fillText(seg.label, seg.rect.x + seg.rect.w / 2, cy + 0.5);
		}
	}
}

// "#RRGGBB" `a` moved towards `b` by `t` (0..1), as "rgb(r, g, b)": the tints and shades of a button color.
export function mixColor(a, b, t) {
	const x = parseInt(a.slice(1), 16);
	const y = parseInt(b.slice(1), 16);
	const channel = (shift) => Math.round(((x >> shift) & 255) * (1 - t) + ((y >> shift) & 255) * t);
	return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

export function _cpVertical(ctx, rect, top, bottom) {
	const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
	g.addColorStop(0, top);
	g.addColorStop(1, bottom);
	return g;
}
