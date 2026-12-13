// Saturation / Distortion, live: nodes/saturation.py's twin (same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json).
// tanh(k x) / tanh(k) with k = 10 ** (Drive / 20) - 1 (Drive 0: x itself), a dry/wet Mix, then the Output gain. Stateless, zero latency,
// no oversampling. As an AudioWorklet module it registers "nexustools-saturation".
import { registerFxProcessor } from "./nexustools_fx_worklet.js";

export class SaturationDsp {
	latency = 0;

	reset() {}

	// p = { drive_db, mix (0..1), output_db }
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		if (!enabled) {
			for (let c = 0; c < nch; c++) output[c].set(input[c]);
			return;
		}
		const k = 10 ** (p.drive_db / 20) - 1;
		const tk = Math.tanh(k);
		const { mix } = p;
		const gain = 10 ** (p.output_db / 20);
		for (let c = 0; c < nch; c++) {
			const x = input[c];
			const y = output[c];
			for (let i = 0; i < frames; i++) {
				const shaped = k === 0 ? x[i] : Math.tanh(k * x[i]) / tk;
				y[i] = (x[i] * (1 - mix) + shaped * mix) * gain;
			}
		}
	}
}

registerFxProcessor(
	"nexustools-saturation",
	[
		{ name: "drive_db", defaultValue: 6, minValue: 0, maxValue: 24 },
		{ name: "mix", defaultValue: 1, minValue: 0, maxValue: 1 },
		{ name: "output_db", defaultValue: 0, minValue: -24, maxValue: 12 },
	],
	SaturationDsp,
);
