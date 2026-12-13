import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import * as mixer from "./nexustools_mixer.js";
import * as voiceChanger from "./nexustools_voice_changer.js";

// VU Meter - NexusTools (nodes/vu_meter.py): an analog VU meter of the Mixer or Voice Changer strip its `source` (a VU output) comes from -- display
// only, live. It subscribes to that strip's own meter (subscribeVu: the levels the Mixer already reads, no other analyser, no other tap)
// and moves a needle over a vintage dial: one dial for a mono track, two (L / R) for a stereo track and for the master. At rest (nothing
// connected, the Mixer stopped) the needle lies on the left stop. Nothing of it is saved but the node's size.
//
// SCALE. A VU needle deflects in proportion to the signal's amplitude, +3 VU at full scale: deflection = 10^((VU - 3) / 20) (0 VU at 70.8 %).
// The source gives RMS in dBFS; 0 VU = a sine of -18 dBFS (the EBU R68 alignment), the sine's RMS counted as its peak (AES17): VU = RMS dB
// + 3.01 + 18, so the deflection is simply proportional to the RMS amplitude (vuPosition). Silence rests at 0, the left stop; past +3 VU
// the needle stops a little beyond the scale (VU_MAX).
// BALLISTICS. The needle follows its target with one time constant, up and down alike (a VU meter is symmetric): 99 % of a step in 300 ms
// (VU_TAU = 0.3 / ln 100), on the display clock (vuStep) -- only the display is smoothed, the source's levels are used as they are.

const NODE_CLASS = "NexusTools_VUMeter";
const MIN_W = 240;
const PAD = 8;
const GAP = 8;
const CAPTION_H = 16;
const DIAL = { w: 200, h: 130, cx: 100, cy: 118, r: 82, sweep: 47 }; // the dial's viewBox, the needle's pivot, the scale's radius and half sweep (degrees)
const LABELS = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3]; // VU
export const VU_TAU = 0.3 / Math.log(100);
export const VU_MAX = 1.04;
const IDLE = "No VU source connected";

export const deflection = (vu) => 10 ** ((vu - 3) / 20);
export const vuPosition = (rms) => Math.min(VU_MAX, Math.max(0, rms * Math.SQRT2 * 10 ** (15 / 20)));
export const needleAngle = (p) => -DIAL.sweep + 2 * DIAL.sweep * p;
export function vuStep(pos, target, dt) {
	const next = target + (pos - target) * Math.exp(-dt / VU_TAU);
	return Math.abs(next - target) < 1e-4 ? target : next;
}
export const dialCount = (channels) => (channels === 2 ? 2 : 1);
// the node's content height for its width: two dials' room whatever the source (a mono dial is one of them, centered), and its caption
export const meterHeight = (width) => Math.round(((Math.max(width, MIN_W) - 2 * PAD - GAP) / 2) * (DIAL.h / DIAL.w)) + CAPTION_H + 2 * PAD + 4;

// --- the dial (static SVG) and its needle ---------------------------------------------------------------------------------------------------
let dialIds = 0;
const at = (deg, r) => [DIAL.cx + r * Math.sin((deg * Math.PI) / 180), DIAL.cy - r * Math.cos((deg * Math.PI) / 180)];
const angleOf = (vu) => needleAngle(deflection(vu));
const arc = (from, to, r) => {
	const [x1, y1] = at(from, r);
	const [x2, y2] = at(to, r);
	return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

function dialMarkup(channel) {
	const id = ++dialIds;
	const { w, h, cx, cy, r, sweep } = DIAL;
	const zero = angleOf(0);
	const ticks = LABELS.map((vu) => {
		const [x1, y1] = at(angleOf(vu), r);
		const [x2, y2] = at(angleOf(vu), r + 6);
		return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${vu > 0 ? "#b5151b" : "#1d1d1d"}" stroke-width="1.1"/>`;
	});
	const minor = [-15, -8.5, -6, -4, 0.5, 1.5, 2.5].map((vu) => {
		const [x1, y1] = at(angleOf(vu), r);
		const [x2, y2] = at(angleOf(vu), r + 3);
		return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${vu > 0 ? "#b5151b" : "#1d1d1d"}" stroke-width="0.8"/>`;
	});
	const labels = LABELS.map((vu) => {
		const [x, y] = at(angleOf(vu), r + 12);
		return `<text x="${x.toFixed(2)}" y="${(y + 2.5).toFixed(2)}" text-anchor="middle" font-size="7" font-family="'Segoe UI', Arial, sans-serif" fill="${vu > 0 ? "#b5151b" : "#1d1d1d"}">${vu > 0 ? `+${vu}` : vu}</text>`;
	});
	const caption = channel ? `<text x="15" y="123" font-size="9" font-weight="600" font-family="'Segoe UI', Arial, sans-serif" fill="#cfc3a2">${channel}</text>` : "";
	return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" width="100%" height="100%" style="display:block;overflow:visible;">
<defs><linearGradient id="nt-vu-face-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efd8"/><stop offset="1" stop-color="#e8d9b2"/></linearGradient>
<clipPath id="nt-vu-clip-${id}"><rect x="9" y="9" width="182" height="95" rx="3"/></clipPath></defs>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="9" fill="#141414" stroke="#3b3b3b"/>
<rect x="9" y="9" width="182" height="95" rx="3" fill="url(#nt-vu-face-${id})"/>
<path d="${arc(-sweep, zero, r)}" fill="none" stroke="#1d1d1d" stroke-width="1.1"/>
<path d="${arc(zero, sweep, r + 1.5)}" fill="none" stroke="#c4161c" stroke-width="4"/>
${minor.join("")}${ticks.join("")}${labels.join("")}
<text x="${cx}" y="88" text-anchor="middle" font-size="15" font-weight="700" font-family="Georgia, 'Times New Roman', serif" fill="#2b2620">VU</text>
<g clip-path="url(#nt-vu-clip-${id})"><g data-nexustools-vu-needle="1" transform="rotate(${-sweep} ${cx} ${cy})">
<line x1="${cx + 1.6}" y1="${cy + 1.6}" x2="${cx + 1.6}" y2="${cy - r - 3}" stroke="rgba(0,0,0,0.16)" stroke-width="1.8"/>
<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r - 4}" stroke="#141414" stroke-width="1.3" stroke-linecap="round"/></g></g>
${caption}</svg>`;
}

// --- the node -------------------------------------------------------------------------------------------------------------------------------

function createBlock() {
	const wrapper = document.createElement("div");
	wrapper.style.cssText = `display:flex;flex-direction:column;gap:4px;box-sizing:border-box;width:100%;padding:${PAD}px;overflow:hidden;`;
	const row = document.createElement("div");
	row.style.cssText = `flex:1 1 0;min-height:0;display:flex;justify-content:center;gap:${GAP}px;`;
	const caption = document.createElement("div");
	caption.style.cssText = `flex:none;height:${CAPTION_H}px;line-height:${CAPTION_H}px;text-align:center;color:#8a8a8a;font:11px 'Segoe UI', system-ui, sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
	wrapper.append(row, caption);
	return { wrapper, row, caption, dials: [], key: undefined, off: null, raf: 0, last: 0, channels: null };
}

// one dial (mono) or two (L / R): each the room of one of two, the needle at rest
function setDials(node, n) {
	const st = node._ntvu;
	if (st.dials.length === n) return;
	st.row.replaceChildren();
	st.dials = Array.from({ length: n }, (_, i) => {
		const box = document.createElement("div");
		box.style.cssText = `flex:0 1 calc((100% - ${GAP}px) / 2);min-width:0;height:100%;`;
		box.dataset.nexustoolsVuDial = n === 2 ? ["L", "R"][i] : "mono";
		box.innerHTML = dialMarkup(n === 2 ? ["L", "R"][i] : "");
		st.row.append(box);
		return { box, needle: box.querySelector?.("[data-nexustools-vu-needle]") ?? null, pos: 0, target: 0, angle: needleAngle(0) };
	});
}

function paintNeedle(dial) {
	dial.angle = needleAngle(dial.pos);
	dial.needle?.setAttribute("transform", `rotate(${dial.angle.toFixed(2)} ${DIAL.cx} ${DIAL.cy})`);
}

// The needles move on the display clock while they are not where their source puts them; the loop stops at rest.
function tick(node) {
	const st = node._ntvu;
	const now = performance.now();
	const dt = Math.min(0.1, (now - st.last) / 1000);
	st.last = now;
	let moving = false;
	for (const dial of st.dials) {
		dial.pos = vuStep(dial.pos, dial.target, dt);
		paintNeedle(dial);
		moving ||= dial.pos !== dial.target;
	}
	st.raf = moving ? requestAnimationFrame(() => tick(node)) : 0;
}

function wake(node) {
	const st = node._ntvu;
	if (st.raf || st.removed) return;
	st.last = performance.now();
	st.raf = requestAnimationFrame(() => tick(node));
}

// the source's levels: a mono dial the strip's own, L / R each channel's; null (stopped): back to rest
function onLevels(node, levels) {
	const st = node._ntvu;
	if (levels && st.dials.length === 1 && st.channels === null) syncSource(node); // (its channel count known once it plays)
	st.dials.forEach((dial, i) => (dial.target = levels ? vuPosition(st.dials.length === 2 ? (levels.channels?.[i]?.rms ?? levels.rms) : levels.rms) : 0));
	wake(node);
}

// The source the input's link comes from (a Mixer's or a Voice Changer's VU output: each node's vuSourceOf), subscribed once through the node
// it belongs to; what it is, under the dials.
const OWNERS = [mixer, voiceChanger];
const sourceOf = (graph, link) => {
	for (const owner of OWNERS) {
		const source = owner.vuSourceOf(graph, link);
		if (source) return { ...source, owner };
	}
	return null;
};
function syncSource(node) {
	const st = node._ntvu;
	if (!st || st.removed) return;
	const link = node.inputs?.[0]?.link;
	const source = link == null || !node.graph ? null : sourceOf(node.graph, link);
	const key = source ? `${source.node.id}:${source.scope}` : null;
	if (key !== st.key) {
		st.off?.();
		st.off = source ? source.owner.subscribeVu(source.node, source.scope, (levels) => onLevels(node, levels), () => syncSource(node)) : null;
		st.key = key;
		for (const dial of st.dials) dial.target = 0;
		wake(node);
	}
	const info = source ? source.owner.vuInfo(source.node, source.scope) : null;
	st.channels = info?.channels ?? null;
	setDials(node, dialCount(st.channels));
	const caption = info ? info.label : IDLE;
	if (st.caption.textContent === caption) return;
	st.caption.textContent = caption;
	st.caption.title = info ? `${info.label}'s meter (its VU output)` : "Connect a Mixer or Voice Changer VU output";
}

// its content's height follows its width only (never its own height): no growth between Classic and Vue Nodes
function fit(node) {
	const st = node._ntvu;
	const h = meterHeight(node.size?.[0] ?? MIN_W);
	st.wrapper.style.height = `${h}px`;
	if (st.fitting || !node.size || app.configuringGraph) return;
	const want = node.computeSize()[1];
	if (Math.abs(node.size[1] - want) < 1) return;
	st.fitting = true;
	try {
		node.setSize([node.size[0], want]);
	} finally {
		st.fitting = false;
	}
}

app.registerExtension({
	name: "NexusTools.VUMeter",
	setup() {
		// a link made or gone anywhere, a Mixer deleted: each meter follows its source (its channel count: the Mixer says, subscribeVu onInfo)
		api.addEventListener("graphChanged", () => {
			for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvu) syncSource(node);
		});
	},
	afterConfigureGraph() {
		for (const node of app.graph?._nodes ?? []) if (node.type === NODE_CLASS && node._ntvu) syncSource(node);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			this._ntvu = createBlock();
			setDials(this, 1);
			this._ntvu.caption.textContent = IDLE;
			const widget = this.addDOMWidget("nexustools_vu_meter", "div", this._ntvu.wrapper, { serialize: false });
			widget.serialize = false;
			// (LiteGraph asks with the node's minimum width: the height is the one of its width now)
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), meterHeight(this.size?.[0] ?? MIN_W)];
			if (this.size) this.setSize([Math.max(this.size[0], 340), this.size[1]]);
			fit(this);
			syncSource(this);
			return r;
		};

		const onResize = nodeType.prototype.onResize;
		nodeType.prototype.onResize = function () {
			const r = onResize?.apply(this, arguments);
			if (this._ntvu) fit(this);
			return r;
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			if (this._ntvu) {
				fit(this);
				syncSource(this);
			}
			return r;
		};

		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			const r = onConnectionsChange?.apply(this, arguments);
			syncSource(this);
			return r;
		};

		const onRemoved = nodeType.prototype.onRemoved;
		nodeType.prototype.onRemoved = function () {
			const st = this._ntvu;
			if (st) {
				st.removed = true;
				st.off?.();
				st.off = null;
				cancelAnimationFrame(st.raf);
				st.raf = 0;
			}
			return onRemoved?.apply(this, arguments);
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};
	},
});
