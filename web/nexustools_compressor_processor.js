// Compressor, live: nodes/compressor.py's twin (same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json). Linked
// feed-forward compressor: the largest |sample| of the channels -> dBFS -> soft-knee target gain reduction -> smoothed in dB (Attack towards
// more reduction, Release towards less) -> gain with Makeup. Zero latency. As an AudioWorklet module it registers "nexustools-compressor".
import { registerFxProcessor } from "./nexustools_fx_worklet.js";

const FLOOR = 1e-6; // -120 dBFS
export const coefficient = (ms, rate) => Math.exp(-1 / ((ms / 1000) * rate));

export class CompressorDsp {
	latency = 0;

	constructor(rate) {
		this.rate = rate;
		this.reset();
	}

	reset() {
		this.g = 0;
	}

	// p = { threshold_db, ratio, attack_ms, release_ms, knee_db, makeup_db }
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		if (!enabled) {
			for (let c = 0; c < nch; c++) output[c].set(input[c]);
			return;
		}
		const att = coefficient(p.attack_ms, this.rate);
		const rel = coefficient(p.release_ms, this.rate);
		const slope = 1 / p.ratio - 1;
		const { threshold_db: threshold, knee_db: knee, makeup_db: makeup } = p;
		let g = this.g;
		for (let s = 0; s < frames; s++) {
			let peak = 0;
			for (let c = 0; c < nch; c++) peak = Math.max(peak, Math.abs(input[c][s]));
			const over = 20 * Math.log10(Math.max(peak, FLOOR)) - threshold;
			let t = 0;
			if (2 * over > knee) t = slope * over;
			else if (knee > 0 && 2 * over > -knee) {
				const d = over + knee / 2;
				t = (slope * d * d) / (2 * knee);
			}
			g = t + (g - t) * (t < g ? att : rel);
			const gain = 10 ** ((g + makeup) / 20);
			for (let c = 0; c < nch; c++) output[c][s] = input[c][s] * gain;
		}
		this.g = g;
	}
}

registerFxProcessor(
	"nexustools-compressor",
	[
		{ name: "threshold_db", defaultValue: -18, minValue: -60, maxValue: 0 },
		{ name: "ratio", defaultValue: 4, minValue: 1, maxValue: 20 },
		{ name: "attack_ms", defaultValue: 10, minValue: 0.1, maxValue: 200 },
		{ name: "release_ms", defaultValue: 120, minValue: 10, maxValue: 2000 },
		{ name: "knee_db", defaultValue: 6, minValue: 0, maxValue: 24 },
		{ name: "makeup_db", defaultValue: 0, minValue: -12, maxValue: 24 },
	],
	CompressorDsp,
);
