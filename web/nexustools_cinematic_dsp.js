// Cinematic effects, live: nodes/cinematic_fx.py's twin (same equations, same arithmetic order; the dev test suite's
// support/cinematic_fx_cases.json). Pure: no Web Audio here -- the AudioWorklet processors are web/nexustools_cinematic_processor.js, Space
// and Reverse Reverb play through a native ConvolverNode with impulseResponse() (web/nexustools_fx_chain.js).
// A DSP: new Dsp(rate); reset() (forget what it heard); latency (whole samples its output is late); at (the absolute index of the next input
// sample: set by the processor, the playback position after a seek); process(input, output, frames, p, enabled) on arrays of channels.
import { CompressorDsp } from "./nexustools_compressor_processor.js";
import { SaturationDsp } from "./nexustools_saturation_processor.js";
import { TimePitchDsp, timePitchDelay } from "./nexustools_vc_time_pitch.js";

export const C_SOUND = 343;
export const RADIO_LOOKAHEAD_S = 0.35;
export const SWELL_MAX_S = 3;
const IR_MAX_S = 12;
const IR_MAX_IMAGES = 200000;
export const db = (v) => 10 ** (v / 20);

// each cinematic effect's numeric parameters: [low, high] (nodes/cinematic_fx.py RANGES); Radio Events also has custom_start / custom_end
// (file names of the ComfyUI input folder, "" for none)
// parameters added later: what a chain saved before them gets (nodes/cinematic_fx.py ADDED)
export const CINEMATIC_ADDED = { radio_events: { roger_db: 0, roger_semitones: 0, roger_stretch: 1 } };
export const CINEMATIC_RANGES = {
	tone: { low_cut_hz: [0, 1000], warmth_db: [-12, 12], mud_db: [-12, 12], presence_db: [-12, 12], air_db: [-12, 12], output_db: [-24, 24] },
	device: { mono: [0, 1], low_cut_hz: [0, 2000], high_cut_hz: [0, 20000], order: [2, 4], res_hz: [0, 8000], res_db: [-12, 18], res2_hz: [0, 8000], res2_db: [-12, 18], res_q: [0.3, 10], squash: [0, 1], drive_db: [0, 24], clip_db: [-40, 0], rate_hz: [0, 48000], bits: [0, 16], mulaw: [0, 1], output_db: [-24, 24] },
	noise: { kind: [0, 7], level_db: [-90, 0], seed: [0, 9999], color_hz: [500, 16000], freq_hz: [20, 20000], density: [0.1, 100], follow: [0, 1], threshold_db: [-80, 0], decay_s: [0, 60] },
	signal: { kind: [0, 5], seed: [0, 9999], rate: [0.05, 10], length_ms: [5, 1000], depth_db: [0, 90], loss: [0, 0.5], at_s: [0, 600], level_db: [-60, 0] },
	radio_events: { trigger: [0, 1], silence_db: [-120, -40], min_gap_ms: [50, 300], threshold_db: [-80, 0], hold_ms: [50, 2000], start_ptt: [0, 1], start_squelch: [0, 1], start_beep: [0, 1], end_roger: [0, 21], end_ptt: [0, 1], end_squelch: [0, 1], end_courtesy: [0, 1], level_db: [-60, 0], beep_hz: [300, 3000], roger_db: [-24, 6], roger_semitones: [-12, 12], roger_stretch: [0.25, 4], carrier_db: [-90, -20], seed: [0, 9999], extend: [0, 1] },
	space: { length_m: [0.3, 500], width_m: [0.3, 500], height_m: [0.3, 300], refl_x: [0, 0.99], refl_y: [0, 0.99], refl_floor: [0, 0.99], refl_ceiling: [0, 0.99], rt60: [0.05, 12], hf_ratio: [0.1, 1.5], lf_ratio: [0.5, 2], predelay_ms: [0, 200], er_ms: [10, 2000], er_db: [-24, 12], late_db: [-40, 12], width: [0, 1], seed: [0, 9999], wet_db: [-60, 12], dry_db: [-60, 12], lowcut_hz: [0, 1000], extend: [0, 1] },
	reverse_reverb: { length_m: [0.3, 500], width_m: [0.3, 500], height_m: [0.3, 300], refl_x: [0, 0.99], refl_y: [0, 0.99], refl_floor: [0, 0.99], refl_ceiling: [0, 0.99], rt60: [0.05, 12], hf_ratio: [0.1, 1.5], lf_ratio: [0.5, 2], predelay_ms: [0, 200], er_ms: [10, 2000], er_db: [-24, 12], late_db: [-40, 12], width: [0, 1], seed: [0, 9999], swell_s: [0.1, 3], wet_db: [-60, 12], dry_db: [-60, 12], lowcut_hz: [0, 1000] },
	echo: { time_ms: [1, 2000], feedback: [0, 0.95], damp_hz: [500, 20000], pingpong: [0, 1], wet_db: [-60, 12], dry_db: [-60, 12], extend: [0, 1] },
	modulation: { kind: [0, 5], rate_hz: [0.05, 20], depth_ms: [0, 20], depth: [0, 1], base_ms: [0.1, 50], voices: [1, 4], mix: [0, 1], ring_hz: [1, 2000] },
	pitch_shift: { semitones: [-12, 12], cents: [-100, 100], mix: [0, 1] },
	perspective: { distance_m: [0.05, 500], ref_m: [0.1, 10], level_follow: [0, 1], air: [0, 1], proximity_db: [-12, 12], occl_lp_hz: [0, 20000], occl_order: [2, 4], occl_loss_db: [0, 60], occl_res_hz: [0, 8000], occl_res_db: [-12, 18], occl_res_q: [0.3, 10], ear: [0, 2], motion: [0, 3], from_m: [0.5, 500], to_m: [0.5, 500], start_s: [0, 600], dur_s: [0.1, 600], doppler: [0, 1] },
};

// --- counter-based noise (cinematic_fx.uniform) ---------------------------------------------------------------------------------------------
export function hash32(x) {
	x >>>= 0;
	x = (x ^ (x >>> 16)) >>> 0;
	x = Math.imul(x, 0x7feb352d) >>> 0;
	x = (x ^ (x >>> 15)) >>> 0;
	x = Math.imul(x, 0x846ca68b) >>> 0;
	return (x ^ (x >>> 16)) >>> 0;
}
export const noiseKey = (seed, stream) => hash32((Math.imul(seed >>> 0, 0x9e3779b1) + stream) >>> 0);
export const uniformAt = (key, i) => hash32((i + key) >>> 0) / 2147483648 - 1;

// numpy's round (half to even)
export function roundEven(v) {
	const r = Math.round(v);
	return Math.abs(v - Math.trunc(v)) === 0.5 ? 2 * Math.round(v / 2) : r;
}

// --- filters: biquads in direct form II transposed, scipy lfilter's arithmetic order --------------------------------------------------------
export function biquad(kind, f, gain, q, rate) {
	const w0 = (2 * Math.PI * f) / rate;
	const cw = Math.cos(w0), sw = Math.sin(w0);
	let b, a;
	if (kind === "lowpass" || kind === "highpass") {
		const al = sw / (2 * q);
		b = kind === "lowpass" ? [(1 - cw) / 2, 1 - cw, (1 - cw) / 2] : [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2];
		a = [1 + al, -2 * cw, 1 - al];
	} else if (kind === "peak") {
		const A = 10 ** (gain / 40);
		const al = sw / (2 * q);
		b = [1 + al * A, -2 * cw, 1 - al * A];
		a = [1 + al / A, -2 * cw, 1 - al / A];
	} else {
		const A = 10 ** (gain / 40);
		const s = 2 * Math.sqrt(A) * ((sw / 2) * Math.sqrt(2));
		if (kind === "lowshelf") {
			b = [A * (A + 1 - (A - 1) * cw + s), 2 * A * (A - 1 - (A + 1) * cw), A * (A + 1 - (A - 1) * cw - s)];
			a = [A + 1 + (A - 1) * cw + s, -2 * (A - 1 + (A + 1) * cw), A + 1 + (A - 1) * cw - s];
		} else {
			b = [A * (A + 1 + (A - 1) * cw + s), -2 * A * (A - 1 + (A + 1) * cw), A * (A + 1 + (A - 1) * cw - s)];
			a = [A + 1 - (A - 1) * cw + s, 2 * (A - 1 - (A + 1) * cw), A + 1 - (A - 1) * cw - s];
		}
	}
	return [b[0] / a[0], b[1] / a[0], b[2] / a[0], a[1] / a[0], a[2] / a[0]];
}
const BUTTER_Q = { 2: [Math.sqrt(0.5)], 4: [0.5411961001461969, 1.3065629648763766] };
// a Butterworth low / high-pass as biquads ([]: off -- f 0, or a low-pass at or above 0.45 x the rate)
export function sections(kind, f, rate, order = 2) {
	if (!f || (kind === "lowpass" && f >= 0.45 * rate)) return [];
	return BUTTER_Q[order >= 3 ? 4 : 2].map((q) => biquad(kind, Math.min(f, 0.45 * rate), 0, q, rate));
}
export const eqSection = (kind, f, gain, q, rate) => (!f || !gain ? [] : [biquad(kind, Math.min(f, 0.45 * rate), gain, q, rate)]);

// one channel's cascade: coefficients + their states
export class Cascade {
	constructor(coefs = []) {
		this.set(coefs);
	}
	set(coefs) {
		this.c = coefs;
		this.z = coefs.map(() => [0, 0]);
	}
	step(x) {
		for (let k = 0; k < this.c.length; k++) {
			const [b0, b1, b2, a1, a2] = this.c[k];
			const z = this.z[k];
			const y = z[0] + b0 * x;
			z[0] = z[1] + x * b1 - y * a1;
			z[1] = x * b2 - y * a2;
			x = y;
		}
		return x;
	}
}
// y = (1 - a) x + a y[-1] (cinematic_fx.smooth)
export class Smooth {
	constructor(rate, ms) {
		this.a = Math.exp(-1 / ((ms / 1000) * rate));
		this.b = 1 - this.a;
		this.z = 0;
	}
	step(x) {
		const y = this.z + this.b * x;
		this.z = x * 0 - y * -this.a;
		return y;
	}
}
// first-order bilinear low-pass (cinematic_fx.onepole_lp)
export class OnePole {
	constructor(rate, f) {
		const k = Math.tan((Math.PI * Math.min(f, 0.45 * rate)) / rate);
		this.b = k / (1 + k);
		this.a = (k - 1) / (k + 1);
		this.z = 0;
	}
	step(x) {
		const y = this.z + this.b * x;
		this.z = x * this.b - y * this.a;
		return y;
	}
}
// a delay line read at fractional delays (cinematic_fx.read_delayed: before the reset, silence)
const DOPPLER_MAX_S = 20; // the longest Doppler delay heard live (about 6.9 km of travel): 8 MB of history per channel at 48 kHz
class History {
	constructor(size) {
		this.size = 1 << Math.ceil(Math.log2(Math.max(4, size + 4)));
		this.buf = new Float64Array(this.size);
		this.n = 0;
	}
	push(x) {
		this.buf[this.n & (this.size - 1)] = x;
		this.n++;
	}
	// room for at least `size` samples, what it holds kept
	grow(size) {
		if (size <= this.size) return;
		const next = new History(size);
		for (let k = Math.max(0, this.n - this.size); k < this.n; k++) next.buf[k & (next.size - 1)] = this.buf[k & (this.size - 1)];
		next.n = this.n;
		Object.assign(this, next);
	}
	// the value at local index k (written already, or 0)
	get(k) {
		return k < 0 || k >= this.n || k < this.n - this.size ? 0 : this.buf[k & (this.size - 1)];
	}
	// x[n - d] for the sample just pushed (n = this.n - 1)
	read(d) {
		const pos = this.n - 1 - d;
		const k = Math.floor(pos);
		const t = pos - k;
		return this.get(k) * (1 - t) + this.get(k + 1) * t;
	}
}
const perChannel = (n, make) => Array.from({ length: n }, make);
const same = (a, b) => a !== null && Object.keys(b).every((k) => a[k] === b[k]);

// --- Tone ------------------------------------------------------------------------------------------------------------------------------
export class ToneDsp {
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.key = null;
		this.ch = [];
	}
	process(input, output, frames, p, enabled) {
		const n = input.length;
		if (!enabled) return void input.forEach((x, c) => output[c].set(x));
		if (!same(this.key, p) || this.ch.length !== n) {
			const r = this.rate;
			const coefs = [...sections("highpass", p.low_cut_hz, r, 2), ...eqSection("lowshelf", 150, p.warmth_db, 0.707, r), ...eqSection("peak", 350, p.mud_db, 1.0, r),
				...eqSection("peak", 4000, p.presence_db, 0.9, r), ...eqSection("highshelf", 11000, p.air_db, 0.707, r)];
			if (this.ch.length === n) this.ch.forEach((f, c) => (f.c = coefs, f.z.length !== coefs.length && f.set(coefs)));
			else this.ch = perChannel(n, () => new Cascade(coefs));
			this.key = { ...p };
		}
		const g = db(p.output_db);
		for (let c = 0; c < n; c++) for (let s = 0; s < frames; s++) output[c][s] = this.ch[c].step(input[c][s]) * g;
	}
}

// --- Device ----------------------------------------------------------------------------------------------------------------------------
export class DeviceDsp {
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.comp = new CompressorDsp(rate);
		this.sat = new SaturationDsp(rate);
		this.reset();
	}
	reset() {
		this.key = null;
		this.n = 0;
		this.comp.reset();
		this.hold = null;
		this.held = [];
	}
	setup(p, n) {
		const r = this.rate;
		const order = p.order >= 3 ? 4 : 2;
		const band = [...sections("highpass", p.low_cut_hz, r, order), ...sections("lowpass", p.high_cut_hz, r, order),
			...eqSection("peak", p.res_hz, p.res_db, p.res_q, r), ...eqSection("peak", p.res2_hz, p.res2_db, p.res_q, r)];
		const after = p.rate_hz > 0 ? sections("lowpass", 0.45 * p.rate_hz, r, 4) : [];
		if (this.n === n && this.band) {
			this.band.forEach((f) => f.z.length === band.length ? (f.c = band) : f.set(band));
			this.after.forEach((f) => f.z.length === after.length ? (f.c = after) : f.set(after));
		} else {
			this.band = perChannel(n, () => new Cascade(band));
			this.after = perChannel(n, () => new Cascade(after));
			this.n = n;
		}
		this.key = { ...p };
	}
	process(input, output, frames, p, enabled) {
		const n = input.length;
		if (!enabled) return void input.forEach((x, c) => output[c].set(x));
		if (!same(this.key, p) || this.n !== n) this.setup(p, n);
		const buf = perChannel(n, () => new Float64Array(frames));
		for (let s = 0; s < frames; s++) {
			let m = 0;
			if (p.mono >= 0.5) {
				for (let c = 0; c < n; c++) m += input[c][s];
				m /= n;
			}
			for (let c = 0; c < n; c++) buf[c][s] = this.band[c].step(p.mono >= 0.5 ? m : input[c][s]);
		}
		if (p.squash > 0) {
			const s = p.squash;
			this.comp.process(buf, buf, frames, { threshold_db: -20 - 14 * s, ratio: 1 + 7 * s, attack_ms: 3, release_ms: 80, knee_db: 6, makeup_db: 0 }, true);
		}
		if (p.drive_db > 0) this.sat.process(buf, buf, frames, { drive_db: p.drive_db, mix: 1, output_db: 0 }, true);
		const clip = p.clip_db < 0 ? db(p.clip_db) : 0;
		const mu = 255, lmu = Math.log1p(mu);
		const q = p.bits >= 1 ? 2 ** (Math.round(p.bits) - 1) : 0;
		const g = db(p.output_db);
		for (let s = 0; s < frames; s++) {
			const i = this.at + s;
			let fresh = false;
			if (p.rate_hz > 0) {
				const h = Math.floor(i * (p.rate_hz / this.rate));
				fresh = h !== this.hold;
				this.hold = h;
			}
			for (let c = 0; c < n; c++) {
				let y = buf[c][s];
				if (clip) y = Math.min(Math.max(y, -clip), clip);
				if (p.rate_hz > 0) {
					if (fresh || this.held.length !== n) this.held[c] = y;
					y = this.after[c].step(this.held[c]);
				}
				if (p.mulaw >= 0.5) {
					let e = (Math.sign(y) * Math.log1p(mu * Math.min(Math.abs(y), 1))) / lmu;
					e = roundEven(e * 127) / 127;
					y = (Math.sign(e) * Math.expm1(Math.abs(e) * lmu)) / mu;
				}
				if (q) y = roundEven(y * q) / q;
				output[c][s] = y * g;
			}
		}
	}
}

// --- Noise -----------------------------------------------------------------------------------------------------------------------------
export const NOISE_KINDS = ["static", "hiss", "crackle", "hum", "interference", "feedback", "tone", "rumble"];
const HUM = [1, 0.5, 0.35, 0.2, 0.15, 0.1];

// one generator: kind, its channel count; next(i) -> the raw values of every channel at absolute index i
class NoiseGen {
	constructor(kind, channels, rate, seed, color, freq, density) {
		Object.assign(this, { kind, channels, rate, freq, density });
		const two = (k, f, o) => sections(k, f, rate, o);
		const chain = (...s) => perChannel(channels, () => new Cascade(s.flat()));
		this.keys = perChannel(channels, (_, c) => [1, 2, 3, 4, 6].map((s) => noiseKey(seed, s + 7 * c)));
		if (kind === "static") this.f = chain(two("highpass", 300, 2), two("lowpass", color, 2));
		else if (kind === "hiss") this.f = chain(two("highpass", 2500, 2), two("lowpass", 12000, 2));
		else if (kind === "crackle") (this.f = chain(two("highpass", 800, 2))), (this.sm = perChannel(channels, () => new Smooth(rate, 0.25)));
		else if (kind === "interference") (this.f = [new Cascade([...two("highpass", 200, 2), ...two("lowpass", 4000, 2)])]), (this.on = new Smooth(rate, 4)), (this.k5 = noiseKey(seed, 5));
		else if (kind === "rumble") this.f = chain(two("lowpass", 90, 4), two("highpass", 20, 2));
		this.out = new Float64Array(channels);
	}
	next(i) {
		const { kind, rate, out } = this;
		const t = i / rate;
		if (kind === "hum" || kind === "tone") {
			let h = 0;
			if (kind === "hum") for (let k = 0; k < HUM.length; k++) h += HUM[k] * Math.sin(2 * Math.PI * (k + 1) * this.freq * t);
			else h = Math.sin(2 * Math.PI * this.freq * t);
			out.fill(h);
			return out;
		}
		if (kind === "interference") {
			const gate = (t * 217.0) % 1.0 < 0.125 ? 1 : 0;
			const on = this.on.step(uniformAt(this.k5, Math.floor(t / 0.7)) > -0.2 ? 1 : 0);
			out.fill(this.f[0].step(gate * on));
			return out;
		}
		for (let c = 0; c < this.channels; c++) {
			const k = this.keys[c];
			if (kind === "static") out[c] = this.f[c].step(uniformAt(k[0], i));
			else if (kind === "hiss") out[c] = this.f[c].step(uniformAt(k[1], i));
			else if (kind === "crackle") out[c] = this.f[c].step(this.sm[c].step((uniformAt(k[2], i) + 1) / 2 < this.density / rate ? uniformAt(k[3], i) : 0));
			else out[c] = this.f[c].step(uniformAt(k[4], i)) * (1 + 0.3 * Math.sin(2 * Math.PI * 0.23 * t));
		}
		return out;
	}
}
const scales = new Map();
// cinematic_fx.noise_scale: 1 / the generator's level over its first second (crackle: its peak, others: RMS)
export function noiseScale(kind, rate, seed, color, freq, density) {
	const key = [kind, rate, seed, color, freq, density].join();
	if (!scales.has(key)) {
		const g = new NoiseGen(kind, 1, rate, seed, color, freq, density);
		let peak = 0, sum = 0;
		for (let i = 0; i < rate; i++) {
			const v = g.next(i)[0];
			peak = Math.max(peak, Math.abs(v));
			sum += v * v;
		}
		scales.set(key, 1 / Math.max(kind === "crackle" ? peak : Math.sqrt(sum / rate), 1e-12));
	}
	return scales.get(key);
}

export class NoiseDsp {
	static active = true; // its processor's `active` parameter (web/nexustools_fx_worklet.js)
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.key = null;
		this.gen = null;
	}
	// `active` (the processor's a-rate parameter, 1 or `frames` values): where its owner's audio is active, 0..1 (cinematic_fx.noise's)
	process(input, output, frames, p, enabled, key, active) {
		const n = input.length;
		if (!enabled) return void input.forEach((x, c) => output[c].set(x));
		const kind = NOISE_KINDS[Math.round(p.kind)];
		const r = this.rate;
		if (!same(this.key, p) || this.n !== n) {
			const seed = Math.round(p.seed);
			if (kind === "feedback") (this.env = new Smooth(r, 300)), (this.drive = new Smooth(r, 400));
			else {
				this.gen = new NoiseGen(kind, n, r, seed, p.color_hz, p.freq_hz, p.density);
				this.scale = noiseScale(kind, r, seed, p.color_hz, p.freq_hz, p.density);
				this.fenv = new Smooth(r, 50);
				this.fon = new Smooth(r, 60);
			}
			this.key = { ...p };
			this.n = n;
		}
		const lvl = db(p.level_db);
		for (let s = 0; s < frames; s++) {
			const i = this.at + s;
			let pw = 0;
			for (let c = 0; c < n; c++) pw += input[c][s] * input[c][s];
			pw /= n;
			if (kind === "feedback") {
				const e = 10 * Math.log10(this.env.step(pw) + 1e-20);
				const d = this.drive.step(Math.min(Math.max((e - p.threshold_db) / 12, 0), 1)) ** 2;
				const t = i / r;
				const howl = Math.sin(2 * Math.PI * p.freq_hz * t + 0.4 * Math.sin(2 * Math.PI * 5.1 * t));
				for (let c = 0; c < n; c++) output[c][s] = input[c][s] + lvl * d * howl;
				continue;
			}
			if (i < 0) {
				// before the timeline (an effect before it delays its input): no noise yet, its filters start at 0 as offline
				for (let c = 0; c < n; c++) output[c][s] = input[c][s];
				continue;
			}
			const raw = this.gen.next(i);
			const on = p.follow > 0 ? this.fon.step(10 * Math.log10(this.fenv.step(pw) + 1e-20) > p.threshold_db ? 1 : 0) : 0;
			for (let c = 0; c < n; c++) {
				let g = raw[c] * this.scale;
				if (kind === "tone" && p.decay_s > 0) g = g * Math.exp(-(i / r) / p.decay_s);
				if (p.follow > 0) g = g * (1 - p.follow + p.follow * on);
				output[c][s] = input[c][s] + g * lvl * (active ? active[active.length > 1 ? s : 0] : 1);
			}
		}
	}
}

// --- Signal ----------------------------------------------------------------------------------------------------------------------------
export const SIGNAL_KINDS = ["dropout", "fading", "packet_loss", "glitch", "signal_lost", "tuning"];

export class SignalDsp {
	static active = true;
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.key = null;
		this.local = 0;
		this.hist = null;
		this.phase = 0;
	}
	setup(p, n) {
		const r = this.rate;
		this.kind = SIGNAL_KINDS[Math.round(p.kind)];
		this.L = Math.max(1, Math.trunc((p.length_ms / 1000) * r));
		const seed = Math.round(p.seed);
		this.k = [11, 12, 13, 14, 15, 16].map((s) => noiseKey(seed, s));
		this.ramp = Math.max(1, Math.trunc(0.003 * r));
		this.win = null;
		if (this.n !== n || !this.hist || this.hist[0].size < this.L + 4) this.hist = perChannel(n, () => new History(this.L + 1));
		this.bp = perChannel(n, () => new Cascade([...sections("highpass", 700, r, 2), ...sections("lowpass", 2200, r, 2)]));
		this.stat = perChannel(n, (_, c) => ({ f: new Cascade(sections("lowpass", 5000, r, 2)), key: noiseKey(seed, 17 + 7 * c) }));
		this.key = { ...p };
		this.n = n;
	}
	// the 0..1 mask before its 3 ms smoothing (dropout, signal lost)
	mask(i, p) {
		const r = this.rate;
		if (this.kind === "dropout") return (uniformAt(this.k[0], Math.floor(i / this.L)) + 1) / 2 < (p.rate * this.L) / r ? db(-p.depth_db) : 1.0;
		const cut = p.at_s * r, slot = Math.max(1, Math.trunc(0.03 * r));
		const ramp = Math.min(Math.max((i - (cut - 0.8 * r)) / (0.8 * r), 0), 1);
		return i >= cut || (uniformAt(this.k[5], Math.floor(i / slot)) + 1) / 2 < ramp ? 0.0 : 1.0;
	}
	// cinematic_fx._ramped: the mean of the mask over [i + h - (r - 1), i + h], h = (r - 1) // 2
	smoothed(i, p) {
		const R = this.ramp, h = (R - 1) >> 1;
		if (this.win === null || this.winAt !== i - 1) {
			this.win = 0;
			for (let q = 0; q < R; q++) this.win += this.mask(i + h - q, p);
		} else this.win += this.mask(i + h, p) - this.mask(i + h - R, p);
		this.winAt = i;
		return this.win * (1 / R);
	}
	lost(f, p) {
		const u = (k) => (uniformAt(this.k[2], k) + 1) / 2 < p.loss;
		return u(f) || (u(f - 1) && (uniformAt(this.k[3], f) + 1) / 2 < 0.5);
	}
	// `active`: Radio Tuning's whistle and static where its owner's audio is active (NoiseDsp's)
	process(input, output, frames, p, enabled, key, active) {
		const n = input.length;
		if (!same(this.key, p) || this.n !== n) this.setup(p, n);
		const r = this.rate, L = this.L, kind = this.kind;
		for (let s = 0; s < frames; s++) {
			const i = this.at + s;
			for (let c = 0; c < n; c++) this.hist[c].push(input[c][s]);
			const local = this.local++;
			if (!enabled) {
				for (let c = 0; c < n; c++) output[c][s] = input[c][s];
				continue;
			}
			if (kind === "dropout" || kind === "signal_lost") {
				const g = this.smoothed(i, p);
				for (let c = 0; c < n; c++) output[c][s] = input[c][s] * g;
			} else if (kind === "fading") {
				const knot = r / p.rate;
				const k = Math.floor(i / knot);
				const w = 0.5 - 0.5 * Math.cos(Math.PI * (i / knot - k));
				const a = (-p.depth_db * (uniformAt(this.k[1], k) + 1)) / 2, b = (-p.depth_db * (uniformAt(this.k[1], k + 1) + 1)) / 2;
				const g = db(a * (1 - w) + b * w);
				for (let c = 0; c < n; c++) output[c][s] = input[c][s] * g;
			} else if (kind === "packet_loss") {
				const fr = Math.floor(i / L);
				const now = this.lost(fr, p), before = this.lost(fr - 1, p);
				for (let c = 0; c < n; c++) output[c][s] = now ? this.hist[c].get(local - L) * 0.5 * (before ? 0.0 : 1.0) : input[c][s];
			} else if (kind === "glitch") {
				const slot = Math.floor(i / L);
				const hit = (uniformAt(this.k[4], slot) + 1) / 2 < (p.rate * L) / r;
				const grain = Math.max(1, Math.floor(L / 4));
				const within = i - slot * L;
				const src = local - within + (within % grain);
				for (let c = 0; c < n; c++) output[c][s] = hit ? roundEven((src >= 0 ? this.hist[c].get(src) : 0) * 64) / 64 : input[c][s];
			} else {
				const t = i / r;
				let cc = Math.min(Math.max(t / Math.max(p.at_s, 1e-3), 0), 1);
				cc = cc * cc * (3 - 2 * cc);
				this.phase += 40 + 2600 * (1 - cc) ** 2;
				const whistle = Math.sin((2 * Math.PI * this.phase) / r);
				const lvl = db(p.level_db) * (active ? active[active.length > 1 ? s : 0] : 1);
				for (let c = 0; c < n; c++) {
					const bp = this.bp[c].step(input[c][s]);
					const st = this.stat[c].f.step(uniformAt(this.stat[c].key, i));
					output[c][s] = cc * input[c][s] + (1 - cc) * (0.6 * bp + lvl * (0.5 * whistle + 1.5 * st));
				}
			}
		}
	}
}

// --- Radio Events ----------------------------------------------------------------------------------------------------------------------
function burst(rate, parts, rampMs = 3) {
	const out = [];
	for (const [f, ms] of parts) {
		const m = Math.trunc((ms / 1000) * rate);
		for (let j = 0; j < m; j++) {
			const t = j / rate, back = (m - 1 - j) / rate;
			out.push(Math.sin(2 * Math.PI * f * t) * Math.min(1, Math.min(t, back) / (rampMs / 1000)));
		}
	}
	return Float64Array.from(out);
}
function normalized(a) {
	let m = 0;
	for (const v of a) m = Math.max(m, Math.abs(v));
	return a.map((v) => v / m);
}
function click(rate, seed, f, tauMs, stream) {
	const m = Math.trunc(0.012 * rate), key = noiseKey(seed, stream);
	const c = new Float64Array(m);
	for (let j = 0; j < m; j++) {
		const t = j / rate;
		c[j] = Math.exp(-t / (tauMs / 1000)) * (0.6 * Math.sin(2 * Math.PI * f * t) + 0.4 * uniformAt(key, j)) + 0.5 * Math.exp(-t / 0.004) * Math.sin(2 * Math.PI * 150 * t);
	}
	return normalized(c);
}
function squelch(rate, seed, ms, stream, attackMs = 2, releaseMs = 40) {
	const m = Math.trunc((ms / 1000) * rate), key = noiseKey(seed, stream);
	const f = new Cascade([...sections("highpass", 600, rate, 2), ...sections("lowpass", 6000, rate, 2)]);
	const s = new Float64Array(m);
	for (let j = 0; j < m; j++) s[j] = f.step(uniformAt(key, j)) * (Math.min(1, j / rate / (attackMs / 1000)) * Math.min(1, (m - 1 - j) / rate / (releaseMs / 1000)));
	return normalized(s);
}
const scaled = (g, a) => a.map((v) => g * v);

// cinematic_fx.ROGER_BEEPS: [Hz every ROGER_FRAME_S, level % every ROGER_FRAME_S, harmonics 2-5 [amplitude, phase]]
const ROGER_FRAME_S = 0.005;
const ROGER_BEEPS = {
	"Globephone GS-480DX": [[754, 754, 759, 766, 767, 758, 748, 740, 742, 750, 757, 759, 757, 753, 752, 752, 753, 754, 754, 754, 754, 753, 753, 753, 754, 754, 753, 752, 752, 752, 753, 754, 754, 751, 750, 752, 754, 754, 753, 753, 753, 754, 753, 752, 753, 753, 753, 752, 751, 751, 752, 754, 755, 754, 752, 748, 746, 751, 771, 783, 757, 748, 739, 737, 751, 760, 760, 758, 758, 759, 758, 753, 749, 748, 750, 753, 756, 756, 756, 756], [0, 33, 52, 58, 63, 73, 77, 76, 83, 95, 97, 93, 90, 91, 94, 98, 100, 100, 100, 100, 100, 100, 95, 87, 80, 76, 75, 76, 77, 76, 74, 74, 75, 77, 81, 85, 87, 86, 86, 87, 88, 87, 85, 87, 91, 96, 98, 96, 94, 94, 96, 99, 100, 98, 94, 92, 93, 88, 63, 60, 100, 100, 94, 73, 70, 68, 67, 66, 63, 64, 69, 74, 75, 73, 68, 59, 45, 31, 21, 0], [[0.069, -2.86], [0.052, 0.66], [0.002, -1.13], [0.001, 1.63]]],
	"HAM International Concorde II": [[1691, 1691, 1692, 1692, 1690, 1692, 1691, 1691, 1692, 1692, 1692, 1692, 1691, 1691, 1691, 1693, 1691, 1692, 1691, 1691, 1691, 1691, 1691, 1692, 1691, 1691, 1691, 1691, 1691, 1691, 1691, 1691, 1691], [0, 100, 100, 100, 100, 98, 96, 95, 96, 95, 92, 90, 88, 89, 88, 88, 88, 89, 90, 89, 90, 90, 90, 90, 90, 90, 89, 90, 89, 89, 89, 0, 0], [[0.015, -1.56], [0.0, 1.01], [0.0, -1.77], [0.0, -1.33]]],
	"HAM International Multimode II": [[1594, 1594, 1596, 1596, 1594, 1596, 1595, 1594, 1594, 1594, 1595, 1595, 1595, 1594, 1594, 1595, 1595, 1594, 1594, 1594, 1595, 1594, 1595, 1595, 1595, 1595, 1595, 1594, 1596, 1595, 1592, 1575, 1575, 1575], [0, 98, 100, 100, 99, 99, 97, 95, 98, 97, 97, 98, 97, 99, 100, 98, 98, 96, 98, 97, 97, 97, 97, 98, 98, 97, 97, 97, 98, 97, 97, 87, 0, 0], [[0.013, 2.63], [0.001, 1.71], [0.0, -1.18], [0.0, -2.36]]],
	"Lafayette AFS-805 MKII": [[2410, 2410, 2404, 2397, 2398, 2393, 2397, 2401, 2402, 2402, 2402, 2399, 2400, 2401, 2401, 2400, 2400, 2402, 2399, 2400, 2403, 2400, 2402, 2402, 2401, 2402, 2402, 2403, 2404, 2404, 2409, 2414, 2602, 2739, 2739, 2739], [0, 100, 100, 92, 86, 82, 82, 90, 93, 94, 87, 87, 91, 92, 93, 93, 95, 96, 94, 97, 100, 97, 95, 95, 96, 98, 97, 96, 95, 95, 94, 96, 82, 36, 17, 0], [[0.042, 2.61], [0.002, 1.92], [0.0, 0.72], [0.0, -1.88]]],
	"Lafayette AFS-805B": [[1225, 1225, 1224, 1223, 1225, 1224, 1224, 1223, 1223, 1223, 1224, 1223, 1224, 1224, 1224, 1223, 1224, 1224, 1223, 1224, 1223, 1224, 1224, 1224, 1224, 1224, 1225, 1224, 1226, 1227, 1244, 1244, 1244], [0, 99, 100, 100, 98, 97, 96, 93, 91, 92, 92, 92, 94, 95, 93, 93, 93, 93, 93, 93, 92, 92, 94, 94, 93, 93, 94, 94, 94, 94, 86, 18, 0], [[0.044, 3.13], [0.003, -1.44], [0.001, -2.7], [0.0, -2.14]]],
	"Major M688": [[1700, 1700, 1705, 1710, 1716, 1719, 1723, 1727, 1735, 1744, 1746, 1750, 1760, 1758, 1766, 1774, 1778, 1778, 1786, 1796, 1797, 1808, 1810, 1815, 1814, 1822, 1822, 1837, 1833, 1834, 1829, 1829, 1829], [0, 99, 100, 100, 99, 100, 100, 97, 89, 77, 78, 78, 73, 79, 76, 69, 74, 78, 74, 65, 64, 58, 60, 63, 67, 65, 61, 51, 55, 56, 54, 18, 0], [[0.026, -1.33], [0.001, 1.68], [0.0, 1.69], [0.0, -2.88]]],
	"Midland 7001": [[2414, 2414, 2414, 2414, 2413, 2413, 2412, 2411, 2409, 2412, 2414, 2409, 2415, 2412, 2413, 2413, 2413, 2415, 2415, 2414, 2413, 2415, 2415, 2416, 2415, 2415, 2417, 2416, 2418, 2418, 2418, 2419, 2419, 2419, 2420, 2421, 2421, 2422, 2422, 2423, 2426, 2426, 2428, 2432, 2434, 2443, 2457, 2667, 2764, 2764, 2764], [0, 82, 82, 82, 83, 85, 80, 78, 70, 69, 72, 72, 73, 71, 73, 75, 75, 77, 74, 73, 76, 79, 79, 82, 82, 83, 84, 85, 87, 87, 88, 87, 90, 93, 94, 94, 94, 95, 96, 100, 100, 100, 100, 100, 100, 98, 90, 66, 31, 15, 0], [[0.05, 1.63], [0.002, 2.03], [0.001, 0.58], [0.0, -0.67]]],
	"Midland ALAN 8001": [[2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2106, 2108, 2111, 2107, 2106, 2108, 2108, 2109, 2107, 2108, 2107, 2109, 2107, 2109, 2109, 2107, 2108, 2108, 2108, 2109, 2107, 2107, 2108, 2108, 2108, 2107, 2109, 2107, 2107, 2108, 2108, 2108, 2108, 2107, 2108, 2108, 2107, 2113, 2113, 2113, 2113, 2113], [0, 55, 44, 73, 73, 73, 73, 60, 69, 73, 83, 92, 93, 97, 94, 94, 92, 95, 100, 97, 97, 97, 95, 94, 97, 99, 97, 96, 95, 95, 97, 96, 97, 98, 98, 99, 98, 100, 100, 100, 98, 99, 99, 94, 96, 97, 97, 97, 91, 38, 18, 0], [[0.058, -1.71], [0.002, -1.19], [0.0, -0.24], [0.001, -1.97]]],
	"Midland ALAN 87": [[2108, 2108, 2110, 2111, 2111, 2108, 2109, 2108, 2109, 2110, 2108, 2111, 2110, 2108, 2107, 2110, 2109, 2109, 2108, 2108, 2109, 2109, 2109, 2109, 2109, 2109, 2108, 2108, 2109, 2109, 2109, 2109, 2109, 2108, 2109, 2109, 2109, 2108, 2109, 2113, 2113, 2113, 2113, 2113, 2113], [0, 97, 98, 99, 100, 98, 94, 96, 100, 99, 94, 91, 96, 95, 96, 94, 93, 91, 93, 94, 94, 92, 90, 90, 89, 91, 90, 90, 91, 91, 88, 86, 85, 87, 91, 87, 88, 89, 90, 88, 73, 43, 30, 21, 0], [[0.07, -2.2], [0.002, -2.5], [0.003, -0.11], [0.002, 2.04]]],
	"Petrusse Pacific 2002 RE": [[2398, 2398, 2398, 2398, 2399, 2395, 2396, 2401, 2405, 2403, 2402, 2402, 2400, 2399, 2399, 2401, 2401, 2402, 2400, 2399, 2402, 2402, 2401, 2401, 2402, 2403, 2402, 2403, 2404, 2405, 2409, 2418, 2641, 2745, 2745, 2745], [0, 90, 90, 90, 88, 89, 85, 98, 100, 98, 94, 93, 94, 95, 94, 93, 95, 95, 94, 95, 98, 99, 98, 98, 95, 93, 92, 92, 93, 93, 90, 89, 79, 34, 16, 0], [[0.042, 2.93], [0.003, 2.32], [0.0, 0.67], [0.0, -0.52]]],
	"President Grant DX": [[2126, 2126, 2125, 2125, 2128, 2124, 2126, 2126, 2125, 2125, 2123, 2124, 2123, 2123, 2124, 2125, 2124, 2124, 2126, 2124, 2124, 2125, 2123, 2125, 2125, 2124, 2125, 2126, 2124, 2124, 2124, 2124, 2127, 2123, 2125, 2123, 2126, 2125, 2124, 2125, 2124, 2125, 2125, 2125, 2124, 2123, 2123, 2123, 2123, 2123, 2123, 2123], [0, 100, 100, 100, 100, 98, 100, 100, 98, 96, 96, 90, 87, 88, 87, 92, 94, 94, 95, 94, 97, 96, 98, 97, 96, 96, 99, 97, 98, 100, 96, 94, 95, 96, 96, 95, 95, 97, 98, 96, 97, 98, 95, 94, 98, 97, 83, 60, 45, 27, 24, 0], [[0.056, -2.94], [0.001, -2.77], [0.001, -1.77], [0.001, 0.27]]],
	"President Jackson MK1": [[2486, 2486, 2486, 2484, 2484, 2485, 2483, 2485, 2485, 2485, 2485, 2484, 2484, 2487, 2485, 2484, 2483, 2486, 2484, 2485, 2486, 2485, 2485, 2485, 2486, 2485, 2485, 2485, 2485], [0, 99, 99, 99, 99, 100, 100, 100, 99, 96, 97, 94, 93, 95, 97, 96, 96, 96, 97, 95, 97, 94, 95, 94, 96, 96, 89, 0, 0], [[0.014, 1.71], [0.002, 1.82], [0.0, 2.13], [0.0, -0.95]]],
	"President Lincoln": [[2450, 2450, 2450, 2448, 2447, 2445, 2447, 2445, 2447, 2444, 2445, 2444, 2446, 2444, 2446, 2445, 2445, 2446, 2445, 2445, 2443, 2446, 2445, 2445, 2445, 2445, 2445], [0, 94, 100, 99, 99, 98, 100, 97, 97, 96, 97, 98, 97, 96, 95, 97, 96, 97, 98, 98, 98, 100, 98, 81, 49, 19, 0], [[0.004, 2.25], [0.003, 1.35], [0.0, -3.06], [0.0, 1.64]]],
	"Sommerkamp TS-2000DX": [[1991, 1991, 1991, 1991, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1986, 1988, 1986, 1986, 1986, 1988, 1986, 1987, 1986, 1988, 1987, 1988, 1986, 1987, 1986, 1986, 1987, 1987, 1987, 1987, 1986, 1987, 1987, 1987, 1986, 1986, 1991, 1991, 1991, 1991], [0, 94, 94, 94, 59, 13, 12, 7, 5, 27, 49, 71, 93, 93, 95, 96, 95, 96, 92, 94, 95, 99, 100, 99, 98, 98, 98, 96, 97, 95, 95, 95, 96, 95, 96, 98, 97, 98, 96, 96, 96, 72, 15, 0], [[0.103, -0.58], [0.0, 1.4], [0.0, 0.96], [0.0, -3.02]]],
	"Sommerkamp TS-790 DX": [[2070, 2070, 2072, 2072, 2070, 2070, 2051, 2084, 2074, 2069, 2068, 2072, 2072, 2071, 2071, 2070, 2072, 2071, 2072, 2072, 2071, 2074, 2070, 2071, 2071, 2072, 2070, 2072, 2071, 2071, 2072, 2072, 2071, 2070, 2072, 2071, 2072, 2075, 2075, 2075], [0, 82, 88, 95, 89, 79, 36, 30, 85, 100, 94, 95, 95, 93, 95, 95, 100, 100, 100, 100, 98, 96, 95, 96, 97, 94, 95, 97, 94, 97, 99, 97, 94, 94, 96, 94, 94, 95, 0, 0], [[0.189, -0.94], [0.002, 2.04], [0.001, 0.92], [0.0, -2.99]]],
	"Super Galaxy": [[2070, 2070, 2072, 2071, 2069, 2063, 2081, 2074, 2068, 2068, 2073, 2073, 2072, 2069, 2070, 2071, 2072, 2071, 2071, 2071, 2073, 2072, 2070, 2069, 2073, 2071, 2070, 2072, 2071, 2071, 2072, 2071, 2071, 2072, 2070, 2071, 2070, 2070, 2073, 2072, 2071, 2070, 2070, 2070, 2070], [0, 91, 98, 90, 83, 42, 39, 91, 100, 98, 96, 99, 94, 97, 100, 100, 100, 99, 98, 97, 93, 93, 98, 96, 95, 94, 98, 99, 96, 99, 95, 94, 98, 98, 96, 95, 96, 96, 94, 95, 99, 96, 96, 0, 0], [[0.169, -0.83], [0.002, 2.01], [0.0, 0.96], [0.0, -0.06]]],
	"Super Star 360FM": [[2095, 2095, 2099, 2095, 2096, 2096, 2095, 2094, 2096, 2095, 2097, 2093, 2094, 2096, 2096, 2095, 2095, 2095, 2095, 2095, 2094, 2096, 2095, 2094, 2095, 2096, 2095, 2096, 2095, 2095, 2097, 2094, 2095, 2095, 2095, 2095, 2095, 2096, 2095, 2095, 2095, 2094, 2097, 2095, 2094, 2096, 2096, 2094, 2095, 2096, 2096, 2096, 2096], [0, 91, 99, 99, 99, 94, 100, 98, 100, 100, 99, 100, 100, 97, 97, 93, 91, 96, 98, 99, 98, 96, 96, 95, 97, 95, 95, 94, 95, 94, 96, 93, 96, 95, 93, 94, 95, 93, 95, 98, 96, 99, 97, 96, 94, 97, 97, 98, 95, 94, 94, 0, 0], [[0.206, -1.99], [0.001, -0.29], [0.001, -0.4], [0.0, 1.01]]],
	"Super Star 3900 MK1": [[2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2107, 2108, 2108, 2107, 2107, 2108, 2107, 2108, 2110, 2108, 2108, 2107, 2107, 2109, 2108, 2107, 2108, 2108, 2108, 2107, 2107, 2109, 2107, 2107, 2107, 2108, 2110, 2106, 2109, 2107, 2108, 2108, 2107, 2111, 2111, 2112, 2112, 2112, 2112, 2112, 2113, 2113, 2113], [0, 34, 23, 42, 73, 85, 85, 85, 54, 69, 77, 78, 85, 92, 100, 93, 93, 89, 91, 94, 98, 98, 99, 95, 94, 95, 100, 96, 94, 97, 99, 98, 97, 95, 96, 97, 94, 95, 99, 98, 95, 98, 100, 99, 100, 100, 95, 99, 99, 83, 45, 20, 12, 18, 22, 25, 20, 0], [[0.054, -1.75], [0.002, -0.65], [0.001, -0.14], [0.001, -0.72]]],
	"Swiss Wipe 2000": [[2634, 2634, 2634, 2634, 2634, 2634, 2634, 2634, 2634, 2635, 2644, 2648, 2650, 2656, 2663, 2667, 2673, 2676, 2678, 2688, 2690, 2691, 2691, 2692, 2690, 2694, 2688, 2683, 2673, 2654, 2615, 2543, 2523, 2527, 2530, 2539, 2540, 2546, 2547, 2552, 2554, 2559, 2566, 2567, 2570, 2573, 2578, 2586, 2586, 2589, 2595, 2603, 2607, 2610, 2620, 2620, 2620], [0, 87, 81, 74, 75, 84, 91, 91, 91, 96, 88, 91, 94, 89, 82, 77, 71, 67, 61, 50, 47, 46, 46, 45, 43, 41, 48, 58, 74, 89, 98, 97, 92, 82, 73, 78, 79, 84, 86, 94, 94, 94, 92, 97, 100, 100, 100, 98, 94, 93, 86, 75, 70, 68, 46, 16, 0], [[0.001, 0.13], [0.002, 1.01], [0.0, -1.99], [0.0, -0.17]]],
	"Westland 707": [[2476, 2476, 2473, 2468, 2462, 2456, 2455, 2453, 2456, 2454, 2454, 2453, 2452, 2453, 2451, 2452, 2452, 2450, 2451, 2449, 2449, 2449, 2448, 2449, 2448, 2447, 2448, 2446, 2446, 2444, 2444, 2444, 2442, 2441, 2441, 2441, 2601, 2751, 2751, 2751], [0, 74, 85, 92, 91, 90, 88, 86, 94, 96, 97, 97, 98, 100, 99, 100, 100, 98, 99, 100, 97, 97, 100, 100, 99, 97, 100, 98, 97, 94, 91, 91, 86, 81, 79, 78, 67, 26, 18, 0], [[0.019, 1.54], [0.003, 1.29], [0.0, -2.09], [0.0, 3.01]]],
};
export const ROGER_NAMES = Object.keys(ROGER_BEEPS);
function roger(rate, name, semitones, stretch) {
	const [hz, level, harmonics] = ROGER_BEEPS[name];
	const step = ROGER_FRAME_S * stretch, ratio = 2 ** (semitones / 12);
	const n = Math.trunc((hz.length - 1) * step * rate);
	const y = new Float64Array(n);
	const at = (v, pos) => {
		const i = Math.min(Math.trunc(pos), v.length - 2);
		return (v[i + 1] - v[i]) * (pos - i) + v[i];
	};
	let sum = 0;
	for (let j = 0; j < n; j++) {
		const pos = j / rate / step;
		const f = at(hz, pos) * ratio;
		const ph = (2 * Math.PI * sum) / rate;
		sum += f;
		let v = Math.cos(ph);
		harmonics.forEach(([a, p], i) => {
			if ((i + 2) * f < rate / 2) v += a * Math.cos((i + 2) * ph + p);
		});
		y[j] = v * (at(level, pos) / 100);
	}
	return normalized(y);
}

// cinematic_fx.radio_sounds: { start: [[offset s from the onset, samples]], end: [[offset s after the end, samples]], length s }
export function radioSounds(rate, p, custom = {}) {
	const seed = Math.round(p.seed), beep = p.beep_hz;
	const start = [], end = [];
	let t = 0;
	if (p.start_ptt >= 0.5) start.push([-0.12, click(rate, seed, 2200, 1.5, 21)]);
	if (p.start_squelch >= 0.5) start.push([-0.09, scaled(0.5, squelch(rate, seed, 80, 22))]);
	if (p.start_beep >= 0.5) {
		const b = scaled(0.5, burst(rate, [[beep * 2.5, 250]]));
		start.push([-b.length / rate - 0.02, b]);
	}
	if (p.custom_start && custom.start) start.push([-custom.start.length / rate, custom.start]);
	if (p.end_roger >= 0.5) {
		const r = 2 ** (p.roger_semitones / 12), ms = 70 * p.roger_stretch, model = Math.round(p.end_roger) - 2;
		const b = scaled(db(p.roger_db) * 0.5, model >= 0 ? roger(rate, ROGER_NAMES[model], p.roger_semitones, p.roger_stretch) : burst(rate, [[beep * r, ms], [beep * 1.6 * r, ms]]));
		end.push([t, b]);
		t += b.length / rate;
	}
	if (p.end_ptt >= 0.5) {
		end.push([t + 0.01, scaled(0.6, click(rate, seed, 1700, 1.2, 23))]);
		t += 0.022;
	}
	if (p.end_squelch >= 0.5) {
		const s = scaled(0.55, squelch(rate, seed, 230, 24, 3, 70));
		end.push([t, s]);
		t += s.length / rate;
	}
	if (p.end_courtesy >= 0.5) {
		const f = new Cascade(sections("highpass", 300, rate, 2));
		const b = scaled(0.35, burst(rate, [[800, 100], [600, 100]]).map((v) => f.step(v)));
		end.push([t + 0.35, b]);
		t += 0.35 + b.length / rate;
	}
	if (p.custom_end && custom.end) {
		end.push([t, custom.end]);
		t += custom.end.length / rate;
	}
	return { start: start.map(([o, s]) => [Math.max(o, -RADIO_LOOKAHEAD_S), s]), end, length: t };
}

// Reads RADIO_LOOKAHEAD_S ahead (its latency): a transmission's start and end are known before its sounds must play, as offline.
export class RadioEventsDsp {
	constructor(rate) {
		this.rate = rate;
		this.latency = Math.round(RADIO_LOOKAHEAD_S * rate);
		this.custom = {};
		this.reset();
	}
	message(d) {
		if (d?.custom) (this.custom[d.custom] = d.samples ? Float64Array.from(d.samples) : null), (this.key = null);
	}
	reset() {
		this.k = 0; // input samples seen since the reset
		this.inSeg = false;
		this.lastLoud = -1;
		this.prevEnd = 0;
		this.events = []; // { at, s }
		this.carriers = []; // { on, off, f }
		this.delay = null;
		this.key = null;
		this.env = new Smooth(this.rate, 10);
	}
	setup(p, n) {
		this.sounds = radioSounds(this.rate, p, this.custom);
		if (!this.delay || this.delay.length !== n) this.delay = perChannel(n, () => new History(this.latency + 1));
		this.carrierKeys = perChannel(n, (_, c) => noiseKey(Math.round(p.seed), 31 + 7 * c));
		this.key = { ...p };
	}
	open(on, p) {
		const r = this.rate;
		const speech = p.trigger >= 0.5;
		for (const [o, s] of this.sounds.start) this.events.push({ at: speech ? on : Math.max(this.prevEnd, on + Math.trunc(o * r)), s });
		if (p.carrier_db > -90) this.carriers.push({ on, off: Infinity, f: null });
	}
	// `last`: where the end sounds start (Sample Boundaries: ringEnd)
	close(off, p, last = off) {
		const r = this.rate;
		for (const [o, s] of this.sounds.end) this.events.push({ at: last + Math.trunc(o * r), s });
		const c = this.carriers.at(-1);
		if (c && c.off === Infinity) c.off = off;
		this.prevEnd = off;
	}
	// cinematic_fx.ring_end: where the transmission's sound ends in this effect's input -- `off`, or later while an effect before it rings on:
	// the first 10 ms within Min Gap's first half that stay at or below Silence and the peak of its second half (its input is held that long)
	ringEnd(off, gap, silence) {
		const h = Math.trunc(gap / 2), run = Math.trunc(0.01 * this.rate);
		const at = (j) => this.delay.reduce((m, d) => Math.max(m, Math.abs(d.get(off + j))), 0);
		let floor = 0;
		for (let j = h; j < gap; j++) floor = Math.max(floor, at(j));
		const above = Math.max(silence, floor);
		for (let j = 0, quiet = 0; j < h + run; j++) if ((quiet = at(j) > above ? 0 : quiet + 1) === run) return off + j - run + 1;
		return off + h;
	}
	// `key`: what the transmissions are found on -- the FX chain's input (its second input), so that an effect before this one (a continuous
	// noise) never hides a boundary. Connected but empty (its source has ended: no channel) it is silence -- never `input`, whose noise would
	// keep the transmission open (no end sounds). Not given at all (no chain): `input` (cinematic_fx.radio_events)
	process(input, output, frames, p, enabled, key) {
		const n = input.length;
		if (!same(this.key, p) || this.delay?.length !== n) this.setup(p, n);
		const r = this.rate, L = this.latency;
		const src = key ?? input;
		const speech = p.trigger >= 0.5;
		const gap = Math.trunc(((speech ? p.hold_ms : p.min_gap_ms) / 1000) * r);
		const minLen = Math.trunc(0.05 * r);
		const silence = db(p.silence_db);
		const lvl = db(p.level_db), carrier = db(p.carrier_db) * 0.58;
		for (let s = 0; s < frames; s++) {
			const k = this.k++;
			let peak = 0, pw = 0;
			for (let c = 0; c < n; c++) this.delay[c].push(input[c][s]);
			for (const ch of src) {
				const v = ch[s];
				peak = Math.max(peak, Math.abs(v));
				pw += v * v;
			}
			const loud = speech ? 10 * Math.log10(this.env.step(src.length ? pw / src.length : 0) + 1e-20) > p.threshold_db : peak > silence;
			if (this.inSeg && k - this.lastLoud > gap) {
				this.inSeg = false;
				if (!speech) this.close(this.lastLoud + 1, p, this.ringEnd(this.lastLoud + 1, gap, silence));
				else if (this.kept) this.close(this.lastLoud + 1 + gap, p);
			}
			if (loud) {
				if (!this.inSeg) {
					this.inSeg = true;
					this.segStart = k;
					this.kept = false;
					if (!speech) this.open(k, p);
				}
				this.lastLoud = k;
				if (speech && !this.kept && k + 1 - this.segStart > minLen) {
					this.kept = true;
					this.open(this.segStart, p);
				}
			}
			// the output: the input `latency` late, plus the sounds and carrier at that index
			const m = k - L;
			for (let c = 0; c < n; c++) output[c][s] = this.delay[c].get(m);
			if (!enabled || m < 0) continue;
			for (const e of this.events) {
				const j = m - e.at;
				if (j >= 0 && j < e.s.length) for (let c = 0; c < n; c++) output[c][s] += lvl * e.s[j];
			}
			for (const cr of this.carriers) {
				if (m < cr.on || m >= cr.off) continue;
				cr.f ??= perChannel(n, () => new Cascade(sections("lowpass", 5000, r, 2)));
				for (let c = 0; c < n; c++) output[c][s] += carrier * cr.f[c].step(uniformAt(this.carrierKeys[c], this.at + s - k + m));
			}
		}
		this.events = this.events.filter((e) => e.at + e.s.length > this.k - L);
		this.carriers = this.carriers.filter((cr) => cr.off > this.k - L);
	}
}

// --- Space: the impulse response (cinematic_fx.impulse_response) -----------------------------------------------------------------------
function images(dim, src, nearR, farR, nMax) {
	const out = [];
	for (let k = -nMax; k <= nMax; k++) {
		const pos = k * dim + (k % 2 === 0 ? src : dim - src);
		const far = k > 0 ? Math.ceil(k / 2) : Math.floor(-k / 2);
		const near = k > 0 ? Math.floor(k / 2) : Math.ceil(-k / 2);
		const a = farR ** far * nearR ** near;
		if (a > 1e-4) out.push([pos, a, k]);
	}
	return out;
}
export function imageOrders(dims, erS) {
	const n = dims.map((d) => Math.min(60, Math.ceil((erS * C_SOUND) / d) + 1));
	while ((2 * n[0] + 1) * (2 * n[1] + 1) * (2 * n[2] + 1) > IR_MAX_IMAGES) n[n.indexOf(Math.max(...n))] -= 1;
	return n;
}
export const irLength = (p, rate) => Math.trunc(Math.min(p.predelay_ms / 1000 + 1.3 * p.rt60 * Math.max(p.lf_ratio, 1) + 0.05, IR_MAX_S) * rate);

export function impulseResponse(p, rate, channels) {
	const L = p.length_m, W = p.width_m, H = p.height_m, rt = p.rt60;
	const length = irLength(p, rate);
	const erS = p.er_ms / 1000;
	const src = [0.35 * L, 0.42 * W, Math.min(1.6, 0.6 * H)];
	const lis = [0.62 * L, 0.55 * W, Math.min(1.6, 0.6 * H)];
	const d0 = Math.sqrt((src[0] - lis[0]) ** 2 + (src[1] - lis[1]) ** 2 + (src[2] - lis[2]) ** 2);
	const ears = channels === 1 ? [0] : [-0.085, 0.085];
	const seed = Math.round(p.seed);
	const [nx, ny, nz] = imageOrders([L, W, H], erS);
	const X = images(L, src[0], p.refl_x, p.refl_x, nx), Y = images(W, src[1], p.refl_y, p.refl_y, ny), Z = images(H, src[2], p.refl_floor, p.refl_ceiling, nz);
	const er = perChannel(channels, () => new Float64Array(length));
	let any = false;
	ears.forEach((e, c) => {
		for (const [px, ax, kx] of X)
			for (const [py, ay, ky] of Y)
				for (const [pz, az, kz] of Z) {
					const A = ax * ay * az;
					if ((kx === 0 && ky === 0 && kz === 0) || !(A > 1e-4)) continue;
					const D = Math.sqrt((px - lis[0]) ** 2 + (py - (lis[1] + e)) ** 2 + (pz - lis[2]) ** 2);
					const ts = (D - d0) / C_SOUND;
					if (!(ts < erS && ts > 0)) continue;
					const pos = ts * rate, amp = (A * d0) / D;
					const k = Math.floor(pos), f = pos - k;
					if (k + 1 >= length) continue;
					er[c][k] += amp * (1 - f);
					er[c][k + 1] += amp * f;
					any = true;
				}
	});
	for (const ch of er) {
		const lp = new OnePole(rate, 3000 + 9000 * p.hf_ratio);
		for (let i = 0; i < length; i++) ch[i] = lp.step(ch[i]);
	}
	const tMix = Math.min(0.08, Math.sqrt(L * W * H) / 1000 + 0.005);
	const w = channels > 1 ? p.width : 0;
	const shared = noiseKey(seed, 41);
	const late = perChannel(channels, () => new Float64Array(length));
	for (let c = 0; c < channels; c++) {
		const own = noiseKey(seed, 43 + c);
		const lo = new Cascade(sections("lowpass", 400, rate, 4));
		const mid = new Cascade([...sections("highpass", 400, rate, 4), ...sections("lowpass", 3000, rate, 4)]);
		const hi = new Cascade(sections("highpass", 3000, rate, 4));
		const a = Math.sqrt(1 - w * w);
		for (let i = 0; i < length; i++) {
			const t = i / rate;
			const v = a * uniformAt(shared, i) + w * uniformAt(own, i);
			late[c][i] = (lo.step(v) * Math.exp((-6.9078 * t) / (rt * p.lf_ratio)) + mid.step(v) * Math.exp((-6.9078 * t) / rt) + hi.step(v) * Math.exp((-6.9078 * t) / (rt * p.hf_ratio))) * Math.min(1, t / tMix) ** 2;
		}
	}
	const unit = (chs) => {
		let e = 0;
		for (const ch of chs) for (const v of ch) e += v * v;
		const g = Math.max(Math.sqrt(e / channels), 1e-12);
		return chs.map((ch) => ch.map((v) => v / g));
	};
	let h = unit(late).map((ch) => ch.map((v) => v * db(p.late_db)));
	if (any) {
		const u = unit(er);
		h = h.map((ch, c) => ch.map((v, i) => u[c][i] * db(p.er_db) + v));
	}
	const fade = Math.trunc(0.1 * length);
	for (const ch of h) for (let j = 0; j < fade; j++) ch[length - fade + j] *= 0.5 + 0.5 * Math.cos(fade > 1 ? j * (Math.PI / (fade - 1)) : 0);
	h = unit(h); // the ONE normalization (the ConvolverNode runs with disableNormalization)
	const pre = Math.trunc((p.predelay_ms / 1000) * rate);
	return h.map((ch) => {
		const out = new Float32Array(length);
		out.set(ch.subarray(0, Math.max(0, length - pre)), Math.min(pre, length));
		return out;
	});
}

// --- Echo, Modulation, Pitch Shift ------------------------------------------------------------------------------------------------------
export class EchoDsp {
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.key = null;
		this.n = 0;
		this.D = 0;
	}
	process(input, output, frames, p, enabled) {
		const n = input.length;
		const D = Math.max(1, Math.trunc((p.time_ms / 1000) * this.rate));
		if (D !== this.D || n !== this.n) {
			this.src = perChannel(n, () => new Float64Array(D));
			this.zr = perChannel(n, () => new Float64Array(D));
			this.z = new Float64Array(n);
			this.j = 0;
			this.D = D;
			this.n = n;
		}
		const a = Math.exp((-2 * Math.PI * Math.min(p.damp_hz, 0.45 * this.rate)) / this.rate);
		const ping = p.pingpong >= 0.5 && n === 2;
		const dry = db(p.dry_db), wet = db(p.wet_db), fb = p.feedback;
		const y = new Float64Array(n);
		for (let s = 0; s < frames; s++) {
			const j = this.j;
			for (let c = 0; c < n; c++) y[c] = this.src[c][j] + fb * this.zr[ping ? 1 - c : c][j];
			for (let c = 0; c < n; c++) {
				const z = this.z[c] + (1 - a) * y[c];
				this.z[c] = y[c] * 0 - z * -a;
				this.zr[c][j] = z;
				this.src[c][j] = ping ? (c === 0 ? (input[0][s] + input[1][s]) / 2 : 0) : input[c][s];
				output[c][s] = enabled ? input[c][s] * dry + y[c] * wet : input[c][s];
			}
			this.j = (j + 1) % D;
		}
	}
}

export const MOD_KINDS = ["chorus", "flanger", "vibrato", "tremolo", "ring", "wow"];
export class ModulationDsp {
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.hist = null;
	}
	process(input, output, frames, p, enabled) {
		const n = input.length, r = this.rate;
		if (!this.hist || this.hist.length !== n) this.hist = perChannel(n, () => new History(Math.ceil(0.12 * r)));
		const kind = MOD_KINDS[Math.round(p.kind)];
		const { rate_hz: f, depth_ms: depth, mix } = p;
		const V = Math.max(1, Math.trunc(p.voices));
		for (let s = 0; s < frames; s++) {
			const t = (this.at + s) / r;
			for (let c = 0; c < n; c++) {
				const x = input[c][s];
				const h = this.hist[c];
				h.push(x);
				if (!enabled) {
					output[c][s] = x;
					continue;
				}
				const side = (c * Math.PI) / 2;
				let y;
				if (kind === "tremolo") y = x * (1 - p.depth * (0.5 + 0.5 * Math.sin(2 * Math.PI * f * t)));
				else if (kind === "ring") y = x * (1 - mix) + x * Math.sin(2 * Math.PI * p.ring_hz * t) * mix;
				else if (kind === "chorus") {
					let wet = 0;
					for (let v = 0; v < V; v++) wet += h.read(((p.base_ms + depth * (0.5 + 0.5 * Math.sin(2 * Math.PI * f * t + (2 * Math.PI * v) / V + side))) / 1000) * r);
					y = x * (1 - mix) + (wet / V) * mix;
				} else if (kind === "flanger") y = x * (1 - mix) + h.read(((p.base_ms + depth * (0.5 + 0.5 * Math.sin(2 * Math.PI * f * t + side))) / 1000) * r) * mix;
				else if (kind === "vibrato") y = h.read(((0.5 + depth * (0.5 + 0.5 * Math.sin(2 * Math.PI * f * t))) / 1000) * r);
				else y = h.read(((2 + depth + depth * Math.sin(2 * Math.PI * 0.55 * t) + 0.15 * depth * Math.sin(2 * Math.PI * 6.5 * t)) / 1000) * r);
				output[c][s] = y;
			}
		}
	}
}

// cinematic_fx.tail_seconds: how long an effect keeps sounding after its input ends (0: it ends with it); Radio Events: its own end sounds
// (a custom end file's length is not known here)
export function tailSeconds(effect, p, rate) {
	if (effect === "space") return irLength(p, rate) / rate;
	if (effect === "echo") return (p.time_ms / 1000) * (1 + (p.feedback > 0 ? Math.ceil(Math.log(1e-3) / Math.log(p.feedback)) : 0));
	if (effect === "radio_events") return radioSounds(rate, p).length + 0.05 + (p.trigger >= 0.5 ? p.hold_ms / 1000 - p.threshold_db / 434.3 : p.min_gap_ms / 2000); // (Speech Detection: its level's fall, then Hold; Sample Boundaries: ringEnd)
	if (effect === "modulation") return (p.base_ms + 2 * p.depth_ms + 3) / 1000;
	if (effect === "perspective" && p.motion >= 1 && p.doppler > 0) return (p.doppler * Math.max(p.from_m, p.to_m)) / C_SOUND;
	return 0;
}
export const pitchRatio = (p) => 2 ** ((p.semitones + p.cents / 100) / 12);
// latency: the time-pitch processor's delay at the ratio (timePitchDelay); the dry sound is delayed as much
export const pitchLatency = (rate, p) => (p.semitones + p.cents / 100 === 0 ? 0 : timePitchDelay(pitchRatio(p), rate));
export class PitchShiftDsp {
	constructor(rate) {
		this.rate = rate;
		this.tp = new TimePitchDsp(rate);
		this.latency = 0;
		this.reset();
	}
	reset() {
		this.dry = null;
		this.tp.channels = 0;
	}
	process(input, output, frames, p, enabled) {
		const n = input.length;
		const L = pitchLatency(this.rate, p);
		this.latency = L;
		if (!this.dry || this.dry.length !== n) this.dry = perChannel(n, () => new History(Math.ceil(0.2 * this.rate)));
		if (this.tp.channels !== n) this.tp.reset(n);
		const wet = perChannel(n, () => new Float32Array(frames));
		if (L) this.tp.process(input, wet, frames, pitchRatio(p));
		for (let c = 0; c < n; c++)
			for (let s = 0; s < frames; s++) {
				this.dry[c].push(input[c][s]);
				const d = this.dry[c].get(this.dry[c].n - 1 - L);
				output[c][s] = !L ? input[c][s] : enabled ? d * (1 - p.mix) + wet[c][s] * p.mix : d;
			}
	}
}

// --- Perspective ---------------------------------------------------------------------------------------------------------------------------
export class PerspectiveDsp {
	latency = 0;
	constructor(rate) {
		this.rate = rate;
		this.reset();
	}
	reset() {
		this.key = null;
		this.n = 0;
	}
	setup(p, n) {
		const r = this.rate;
		const ref = p.ref_m;
		const pre = [...(p.occl_lp_hz > 0 ? sections("lowpass", p.occl_lp_hz, r, p.occl_order) : []), ...eqSection("peak", p.occl_res_hz, p.occl_res_db, p.occl_res_q, r)];
		const post = eqSection("lowshelf", 120, p.proximity_db, 0.707, r);
		const air = !p.motion && p.air >= 0.5 ? eqSection("highshelf", 5000, Math.max(-24, -0.08 * Math.max(0, p.distance_m - ref)), 0.707, r) : [];
		this.pre = perChannel(n, () => new Cascade(pre));
		this.post = perChannel(n, () => new Cascade([...post, ...air]));
		this.far = perChannel(n, () => new Cascade(eqSection("highshelf", 5000, -24, 0.707, r)));
		this.shadow = new OnePole(r, 1400);
		const maxD = p.doppler * Math.max(p.from_m, p.to_m) / C_SOUND * r;
		this.hist = perChannel(n, () => new History(Math.ceil(maxD) + 4)); // grown as the source moves further (a pass-by goes on after it)
		this.ear = new History(Math.ceil(0.00065 * r) + 4);
		this.key = { ...p };
		this.n = n;
	}
	process(input, output, frames, p, enabled) {
		const n = input.length, r = this.rate;
		if (!same(this.key, p) || this.n !== n) this.setup(p, n);
		const ref = p.ref_m, lf = p.level_follow, motion = Math.round(p.motion), ear = Math.round(p.ear);
		const loss = db(-p.occl_loss_db);
		let a = p.from_m, b = p.to_m;
		const s0 = p.start_s, dur = p.dur_s;
		if (motion === 2) [a, b] = [b, a];
		const v = motion === 3 ? (2 * Math.sqrt(Math.max(p.from_m * p.from_m - p.to_m * p.to_m, 0))) / dur : 0;
		const y = new Float64Array(n);
		for (let s = 0; s < frames; s++) {
			const t = (this.at + s) / r;
			let d = p.distance_m, xpos = null;
			if (motion === 3) {
				xpos = v * (t - (s0 + dur / 2));
				d = Math.sqrt(p.to_m * p.to_m + xpos * xpos);
			} else if (motion) {
				let u = Math.min(Math.max((t - s0) / dur, 0), 1);
				u = u * u * (3 - 2 * u);
				d = a + (b - a) * u;
			}
			const w = motion && p.air >= 0.5 ? Math.min(Math.max((0.08 * Math.max(0, d - ref)) / 24, 0), 1) : 0;
			const gain = (ref / Math.max(d, 0.05)) ** lf;
			for (let c = 0; c < n; c++) {
				let x = this.post[c].step(this.pre[c].step(input[c][s]) * loss);
				if (motion) {
					const far = this.far[c].step(x);
					if (p.air >= 0.5) x = x * (1 - w) + far * w;
					if (p.doppler > 0) {
						const h = this.hist[c];
						const delay = (p.doppler * (d - Math.min(a, b))) / C_SOUND * r;
						// the run reads the whole clip; live the history grows to what the delay reaches (up to DOPPLER_MAX_S: beyond, silence)
						if (delay + 4 > h.size && h.size < DOPPLER_MAX_S * r) h.grow(Math.min(Math.ceil(Math.min(delay, h.n)) + 4, DOPPLER_MAX_S * r));
						h.push(x);
						x = h.read(delay);
					}
				}
				x = x * gain;
				if (n === 2 && xpos !== null) {
					const th = ((Math.min(Math.max(xpos / Math.max(p.to_m * 3, 1), -1), 1) + 1) * Math.PI) / 4;
					x = x * (c === 0 ? Math.cos(th) : Math.sin(th)) * Math.SQRT2;
				}
				y[c] = x;
			}
			if (ear && n === 2) {
				const far = ear === 1 ? 1 : 0;
				this.ear.push(0.35 * y[far] + 0.65 * this.shadow.step(y[far]));
				y[far] = this.ear.read(0.00065 * r) * db(-7);
			}
			for (let c = 0; c < n; c++) output[c][s] = enabled ? y[c] : input[c][s];
		}
	}
}
