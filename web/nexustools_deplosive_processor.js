// De-Plosive, live: nodes/de_plosive.py's twin (same constants, same arithmetic order, same decisions; the dev test suite's support/de_plosive_cases.json).
// Loaded twice: as an AudioWorklet module (the Mixer's FX host, web/nexustools_fx_chain.js) it registers its processor; imported anywhere
// else (ComfyUI loads every web/*.js, the tests) it only exports DePlosiveDsp and its constants.
// The output is the treated input LOOKAHEAD_MS late (the Mixer aligns the other tracks on it). Bypassed (enabled false) the detector still
// listens and the output is the input, as late: switching never moves the track in time.

export const DP = Object.freeze({
	detHz: [20, 60],
	fastMs: 5,
	slowMs: 300,
	hopMs: 1,
	lookaheadMs: 10,
	attackMs: 0.5,
	holdMs: 15,
	releaseMs: 30,
	maxTriggerMs: 120,
	floorDb: -70,
	riseDb: [16, 8], // Sensitivity 0 -> 1
	share: [0.2, 0], // Sensitivity 0 -> 1
	depthDb: 36, // Strength 1
	hpQ: [0.5411961001461969, 1.3065629648763766], // 4th-order Butterworth high-pass as two biquads
});
export const roundHalfUp = (v) => Math.floor(v + 0.5);
export const lookaheadSamples = (rate) => roundHalfUp((rate * DP.lookaheadMs) / 1000);
export const wetOf = (strength) => 1 - 10 ** ((-strength * DP.depthDb) / 20);

function rbj(kind, f, rate, q) {
	const w0 = (2 * Math.PI * f) / rate;
	const cs = Math.cos(w0);
	const al = Math.sin(w0) / (2 * q);
	const b = kind === "lp" ? [(1 - cs) / 2, 1 - cs, (1 - cs) / 2] : [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2];
	const a0 = 1 + al;
	return { b: b.map((v) => v / a0), a: [1, (-2 * cs) / a0, (1 - al) / a0] };
}

export class DePlosiveDsp {
	constructor(rate) {
		this.rate = rate;
		this.hop = Math.max(1, roundHalfUp((rate * DP.hopMs) / 1000));
		this.la = lookaheadSamples(rate);
		const hopS = this.hop / rate;
		const one = (ms) => 1 - Math.exp(-1 / ((ms / 1000) * rate));
		this.det = [rbj("hp", DP.detHz[0], rate, Math.SQRT1_2), rbj("lp", DP.detHz[1], rate, Math.SQRT1_2)];
		this.aFast = one(DP.fastMs);
		this.aSlow = one(DP.slowMs);
		this.att = Math.exp(-hopS / (DP.attackMs / 1000));
		this.rel = Math.exp(-hopS / (DP.releaseMs / 1000));
		this.holdN = roundHalfUp(DP.holdMs / 1000 / hopS);
		this.maxRun = roundHalfUp(DP.maxTriggerMs / 1000 / hopS);
		this.floor = 10 ** (DP.floorDb / 10);
		this.fc = null;
		this.channels = -1;
	}

	// forget everything heard (a seek, a loop, another channel count): the state of a fresh start
	reset(channels) {
		const z = () => new Float64Array(channels);
		Object.assign(this, { channels, d1: z(), d2: z(), l1: z(), l2: z(), lf: z(), ls: z(), bf: z(), h: [z(), z(), z(), z()] });
		this.line = Array.from({ length: channels }, () => new Float64Array(Math.max(1, this.la)));
		this.pos = 0;
		this.n = 0; // samples since the reset (the slow reference's warm-up)
		this.i = 0; // place in the hop
		this.A = 0; // envelope at the start / end of this hop's ramp
		this.B = 0;
		this.r = 0;
		this.hold = 0;
		this.run = 0;
	}

	cutoff(fc) {
		if (fc === this.fc) return;
		this.fc = fc;
		this.hp = DP.hpQ.map((q) => rbj("hp", fc, this.rate, q));
	}

	// the envelope after a hop: linked (any channel), its 0..1 reduction smoothed (attack / hold / release)
	decide(sensitivity) {
		const riseThr = 10 ** ((DP.riseDb[0] + (DP.riseDb[1] - DP.riseDb[0]) * sensitivity) / 10);
		const shareThr = DP.share[0] + (DP.share[1] - DP.share[0]) * sensitivity;
		const fl = this.floor;
		let any = false;
		for (let c = 0; c < this.channels; c++) {
			const lf = this.lf[c];
			if (lf >= fl && lf >= Math.max(this.ls[c], fl) * riseThr && lf >= Math.max(this.bf[c], fl) * shareThr) any = true;
		}
		let t = 0;
		if (any) {
			this.run += 1;
			if (this.run <= this.maxRun) t = 1;
		} else this.run = 0;
		if (t > this.r) {
			this.r = t + (this.r - t) * this.att;
			this.hold = this.holdN;
		} else if (this.hold > 0) this.hold -= 1;
		else {
			this.r = t + (this.r - t) * this.rel;
			if (this.r < 1e-3) this.r = 0;
		}
		return this.r;
	}

	// one block: input / output = arrays of channels (output the same count); p = { sensitivity, strength, frequency_limit }
	process(input, output, frames, p, enabled) {
		const nch = input.length;
		if (nch !== this.channels) this.reset(nch);
		this.cutoff(p.frequency_limit);
		const wet = enabled ? wetOf(p.strength) : 0;
		const [hp, lp] = this.det;
		const [s1, s2] = this.hp;
		const { aFast, aSlow, hop, la } = this;
		for (let s = 0; s < frames; s++) {
			const k = wet * (this.A + ((this.B - this.A) * (this.i + 1)) / hop);
			const warm = 1 / (this.n + 1) > aSlow;
			for (let c = 0; c < nch; c++) {
				const x = input[c][s];
				// detector: what arrives now (the lookahead)
				const br = this.d1[c] + hp.b[0] * x;
				this.d1[c] = this.d2[c] + hp.b[1] * x - hp.a[1] * br;
				this.d2[c] = hp.b[2] * x - hp.a[2] * br;
				const lo = this.l1[c] + lp.b[0] * br;
				this.l1[c] = this.l2[c] + lp.b[1] * br - lp.a[1] * lo;
				this.l2[c] = lp.b[2] * br - lp.a[2] * lo;
				const pl = lo * lo;
				this.lf[c] = aFast * pl + (1 - aFast) * this.lf[c];
				this.bf[c] = aFast * (br * br) + (1 - aFast) * this.bf[c];
				this.ls[c] = warm ? this.ls[c] + (pl - this.ls[c]) * (1 / (this.n + 1)) : aSlow * pl + (1 - aSlow) * this.ls[c];
				// treatment: the sample heard `la` samples ago, crossfaded with its high-passed self
				let d = x;
				if (la > 0) {
					d = this.line[c][this.pos];
					this.line[c][this.pos] = x;
				}
				const z = this.h;
				const h1 = z[0][c] + s1.b[0] * d;
				z[0][c] = z[1][c] + s1.b[1] * d - s1.a[1] * h1;
				z[1][c] = s1.b[2] * d - s1.a[2] * h1;
				const h2 = z[2][c] + s2.b[0] * h1;
				z[2][c] = z[3][c] + s2.b[1] * h1 - s2.a[1] * h2;
				z[3][c] = s2.b[2] * h1 - s2.a[2] * h2;
				output[c][s] = d + k * (h2 - d);
			}
			if (la > 0) this.pos = this.pos + 1 === la ? 0 : this.pos + 1;
			this.n += 1;
			if (++this.i === hop) {
				this.i = 0;
				this.A = this.B;
				this.B = this.decide(p.sensitivity);
			}
		}
	}
}

// The processor. Parameters (k-rate): sensitivity, strength (0..1), frequency_limit (Hz), enabled (0 / 1); epoch, a-rate (a new value resets
// the state at that very sample: a reset scheduled on the audio clock, as fx_worklet.js). The port's "dispose" ends it.
if (typeof AudioWorkletProcessor === "function") {
	class DePlosiveProcessor extends AudioWorkletProcessor {
		static get parameterDescriptors() {
			return [
				{ name: "sensitivity", defaultValue: 0.5, minValue: 0, maxValue: 1, automationRate: "k-rate" },
				{ name: "strength", defaultValue: 0.5, minValue: 0, maxValue: 1, automationRate: "k-rate" },
				{ name: "frequency_limit", defaultValue: 250, minValue: 80, maxValue: 350, automationRate: "k-rate" },
				{ name: "enabled", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "k-rate" },
				{ name: "epoch", defaultValue: 0, automationRate: "a-rate" },
			];
		}

		constructor() {
			super();
			this.dsp = new DePlosiveDsp(sampleRate);
			this.epoch = 0;
			this.alive = true;
			this.port.onmessage = (e) => e.data === "dispose" && (this.alive = false);
		}

		process(inputs, outputs, parameters) {
			let input = inputs[0];
			let output = outputs[0];
			const frames = output[0].length;
			const ep = parameters.epoch;
			const k = ep.length > 1 ? ep.findIndex((v) => v !== this.epoch) : ep[0] !== this.epoch ? 0 : -1; // where a new epoch begins (-1: none)
			if (k === 0) {
				this.epoch = ep[0];
				this.dsp.channels = -1; // reset here
			}
			if (!input.length) {
				// nothing plays into it (a source ended): silence goes in, so the last lookahead of audio still comes out
				if (this.dsp.channels <= 0) {
					for (const o of output) o.fill(0);
					return this.alive;
				}
				if (this.silence?.length !== this.dsp.channels || this.silence[0].length !== frames) this.silence = Array.from({ length: this.dsp.channels }, () => new Float32Array(frames));
				input = this.silence;
				if (output.length < input.length) output = [...output, ...this.silence.slice(output.length).map((s) => new Float32Array(s.length))];
			}
			const p = { sensitivity: parameters.sensitivity[0], strength: parameters.strength[0], frequency_limit: parameters.frequency_limit[0] };
			const enabled = parameters.enabled[0] >= 0.5;
			if (k > 0) {
				// the quantum's part before it, then the reset at its very sample
				const part = (chs, a, b) => chs.map((ch) => ch.subarray(a, b));
				this.dsp.process(part(input, 0, k), part(output, 0, k), k, p, enabled);
				this.epoch = ep[k];
				this.dsp.channels = -1;
				this.dsp.process(part(input, k, frames), part(output, k, frames), frames - k, p, enabled);
			} else this.dsp.process(input, output, frames, p, enabled);
			return this.alive;
		}
	}
	registerProcessor("nexustools-de-plosive", DePlosiveProcessor);
}
