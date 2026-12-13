// Gate / Expander, live: nodes/gate_expander.py's twin (same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json).
// Linked downward expander: below the Threshold the level is pushed down Ratio times (at most Range); the gain opens with Attack, waits Hold,
// then closes with Release (smoothed in dB). Zero latency. As an AudioWorklet module it registers "nexustools-gate-expander".
import { registerFxProcessor } from "./nexustools_fx_worklet.js";

const FLOOR = 1e-6; // -120 dBFS
const coefficient = (ms, rate) => Math.exp(-1 / ((ms / 1000) * rate));

export class GateExpanderDsp {
	latency = 0;

	constructor(rate) {
		this.rate = rate;
		this.reset();
	}

	// open, its Hold running (set by the next block: -1)
	reset() {
		this.g = 0;
		this.hold = -1;
	}

	// p = { threshold_db, ratio, range_db, attack_ms, hold_ms, release_ms }
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		if (!enabled) {
			for (let c = 0; c < nch; c++) output[c].set(input[c]);
			return;
		}
		const att = coefficient(p.attack_ms, this.rate);
		const rel = coefficient(p.release_ms, this.rate);
		const holdN = Math.floor((p.hold_ms / 1000) * this.rate + 0.5);
		const { threshold_db: threshold, ratio, range_db: range } = p;
		let { g, hold } = this;
		if (hold < 0) hold = holdN;
		for (let s = 0; s < frames; s++) {
			let peak = 0;
			for (let c = 0; c < nch; c++) peak = Math.max(peak, Math.abs(input[c][s]));
			const t = Math.max(Math.min(20 * Math.log10(Math.max(peak, FLOOR)) - threshold, 0) * (ratio - 1), -range);
			if (t >= g) {
				if (t > g) g = t + (g - t) * att;
				hold = holdN;
			} else if (hold > 0) hold -= 1;
			else g = t + (g - t) * rel;
			const gain = 10 ** (g / 20);
			for (let c = 0; c < nch; c++) output[c][s] = input[c][s] * gain;
		}
		Object.assign(this, { g, hold });
	}
}

registerFxProcessor(
	"nexustools-gate-expander",
	[
		{ name: "threshold_db", defaultValue: -40, minValue: -80, maxValue: 0 },
		{ name: "ratio", defaultValue: 6, minValue: 1, maxValue: 20 },
		{ name: "range_db", defaultValue: 40, minValue: 0, maxValue: 80 },
		{ name: "attack_ms", defaultValue: 5, minValue: 0.1, maxValue: 100 },
		{ name: "hold_ms", defaultValue: 50, minValue: 0, maxValue: 500 },
		{ name: "release_ms", defaultValue: 150, minValue: 10, maxValue: 2000 },
	],
	GateExpanderDsp,
);
