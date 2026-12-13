// Limiter, live: nodes/limiter.py's twin (same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json). Sample-peak lookahead
// limiter, linked: the output is the input LOOKAHEAD_MS late, times a gain that falls at once to the smallest c / max(peak, c) of the
// lookahead and recovers with Release -- no sample above the ceiling, no clamp. Not true-peak. Bypassed (enabled false) the output is the
// input, as late: switching never moves the track in time. As an AudioWorklet module it registers "nexustools-limiter".
import { registerFxProcessor } from "./nexustools_fx_worklet.js";

const LOOKAHEAD_MS = 5;
export const limiterLatency = (rate) => Math.floor((rate * LOOKAHEAD_MS) / 1000 + 0.5); // whole samples, half up (nodes/de_plosive.py round_half_up)

export class LimiterDsp {
	constructor(rate) {
		this.rate = rate;
		this.latency = limiterLatency(rate);
		this.reset();
	}

	// forget everything heard: the delay line silent, the gain at unity
	reset() {
		const size = this.latency + 1;
		Object.assign(this, { g: 1, lines: null, pos: 0, n: 0, qv: new Float64Array(size), qi: new Float64Array(size), head: 0, count: 0 });
	}

	// p = { ceiling_db, release_ms }
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		const la = this.latency;
		const size = la + 1;
		if (this.lines?.length !== nch) this.lines = Array.from({ length: nch }, () => new Float64Array(la));
		const c = 10 ** (p.ceiling_db / 20);
		const rel = Math.exp(-1 / ((p.release_ms / 1000) * this.rate));
		const { qv, qi } = this;
		let g = this.g;
		for (let s = 0; s < frames; s++) {
			let peak = 0;
			for (let ch = 0; ch < nch; ch++) peak = Math.max(peak, Math.abs(input[ch][s]));
			const req = c / Math.max(peak, c);
			// the smallest required gain of the last la + 1 inputs: a queue of increasing values (ring of `size`)
			while (this.count && qv[(this.head + this.count - 1) % size] >= req) this.count--;
			const back = (this.head + this.count) % size;
			qv[back] = req;
			qi[back] = this.n;
			this.count++;
			if (qi[this.head] < this.n - la) {
				this.head = (this.head + 1) % size;
				this.count--;
			}
			const t = qv[this.head];
			g = t < g ? t : t + (g - t) * rel;
			for (let ch = 0; ch < nch; ch++) {
				const line = this.lines[ch];
				const d = line[this.pos];
				line[this.pos] = input[ch][s];
				output[ch][s] = enabled ? d * g : d;
			}
			this.pos = this.pos + 1 === la ? 0 : this.pos + 1;
			this.n++;
		}
		this.g = g;
	}
}

registerFxProcessor(
	"nexustools-limiter",
	[
		{ name: "ceiling_db", defaultValue: -1, minValue: -12, maxValue: 0 },
		{ name: "release_ms", defaultValue: 100, minValue: 10, maxValue: 1000 },
	],
	LimiterDsp,
);
