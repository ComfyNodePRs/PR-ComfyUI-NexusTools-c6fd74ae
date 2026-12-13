// Stereo Width, live: nodes/stereo_width.py's twin (same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json). Mid/side
// width of the first two channels (M = (L + R) / 2, S = (L - R) / 2 x width); mono and any further channels pass unchanged. Stateless, zero
// latency, never normalized or clamped. As an AudioWorklet module it registers "nexustools-stereo-width".
import { registerFxProcessor } from "./nexustools_fx_worklet.js";

export class StereoWidthDsp {
	latency = 0;

	reset() {}

	// p = { width } (0 mono, 1 unchanged, 2 the side doubled)
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		const width = p.width;
		if (!enabled || width === 1 || nch < 2) {
			for (let c = 0; c < nch; c++) output[c].set(input[c]);
			return;
		}
		const [l, r] = input;
		const [ol, or] = output;
		for (let i = 0; i < frames; i++) {
			const m = (l[i] + r[i]) * 0.5;
			const s = (l[i] - r[i]) * 0.5 * width;
			ol[i] = m + s;
			or[i] = m - s;
		}
		for (let c = 2; c < nch; c++) output[c].set(input[c]);
	}
}

registerFxProcessor("nexustools-stereo-width", [{ name: "width", defaultValue: 1, minValue: 0, maxValue: 2 }], StereoWidthDsp);
