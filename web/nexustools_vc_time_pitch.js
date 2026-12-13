// Voice Changer live Speed / Pitch (web/nexustools_voice_changer.js): playback only, never the backend's audio. The playing sources run at
// playbackRate = Speed (tempo, and pitch with it); this processor, on the transport's output, moves the pitch by ratio = Pitch / Speed
// with WSOLA + resampling (the method chosen by listening in Phase 3C, dev/voice_changer/clone/PHASE3C_LIVE_SPEED_PITCH_PROTOTYPE.md): the
// stream is time-stretched by `ratio` (Hann frames of FRAME_MS, 50 % overlap, each new frame where its overlap best matches the natural
// continuation within ±SEARCH_MS), then read `ratio` times as fast (Catmull-Rom). Every channel takes the same frame decisions (found on
// their mean): no channel drifts. The output is late by a constant `latency` (samples): at ratio 1 it is exactly the input, that late.
// Imported inside the AudioWorkletGlobalScope it registers its processor; anywhere else (ComfyUI loads every web/*.js, the tests) only the
// DSP class is used.
export const TIME_PITCH_PROCESSOR = "nexustools-vc-time-pitch";
const FRAME_MS = 30;
const SEARCH_MS = 10;
const RING = 1 << 17; // input history, samples (power of two)
const FIFO = 1 << 15; // the stretched stream, samples (power of two)

// The processor's effective delay at `ratio`, in samples at `rate`: `latency` at 1; away from 1 the frame search and the resampling move it
// (more for a lower pitch, less for a higher one). Fitted on speech (envelope alignment, ratios 0.125 to 8): within about 0.15 frame hop.
// The Mixer aligns its tracks with it.
export function timePitchDelay(ratio, rate) {
	const H = Math.round((FRAME_MS / 2000) * rate);
	const latency = 2 * H + 2 * Math.round((SEARCH_MS / 2000) * rate) + 4;
	return ratio === 1 ? latency : Math.round(latency + H * (0.75 * (1 / ratio - 1) + 0.45 * Math.sign(1 - ratio)));
}

// The processor's module, once per AudioContext: true once loaded, false when it failed (`owner`, e.g. "Voice Changer", names it in the warning).
const modules = new WeakMap();
export function timePitchReady(ctx, owner) {
	let ready = modules.get(ctx);
	if (!ready) {
		ready = ctx.audioWorklet.addModule(import.meta.url).then(
			() => true,
			(e) => (console.warn(`[NexusTools] ${owner}: the live Speed / Pitch processor could not be loaded:`, e), false),
		);
		modules.set(ctx, ready);
	}
	return ready;
}

// How many channels a block is processed with: its input's (at most the output's) -- an input with none (its source ended: the browser feeds
// nothing any more) is silence of the channels it had, never a new count: reset() would drop the frames still on their way (its last
// `latency` of audio, about 50 ms at 48 kHz).
export const processedChannels = (inputs, outputs, current) => (inputs ? Math.max(1, Math.min(outputs, inputs)) : current || 1);

export class TimePitchDsp {
	constructor(sampleRate) {
		this.H = Math.round((FRAME_MS / 2000) * sampleRate);
		this.N = 2 * this.H;
		this.delta = 2 * Math.round((SEARCH_MS / 2000) * sampleRate); // even: the search steps by 2 and includes 0
		this.latency = this.N + this.delta + 4;
		this.win = new Float32Array(this.N);
		for (let j = 0; j < this.N; j++) this.win[j] = 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / this.N);
		this.channels = 0;
	}
	// a fresh history for `channels` channels: the output starts as the input, `latency` late
	reset(channels) {
		this.channels = channels;
		this.x = Array.from({ length: channels }, () => new Float32Array(RING));
		this.mono = new Float32Array(RING);
		this.ola = Array.from({ length: channels }, () => new Float32Array(this.N));
		this.fifo = Array.from({ length: channels }, () => new Float32Array(FIFO));
		this.w = 0; // input samples written (absolute)
		this.pos = -this.latency - 1; // the next frame's analysis position (absolute input index)
		this.prev = null; // the previous frame's chosen start
		this.fw = 0; // stretched samples written (absolute)
		this.rpos = 1; // the resampler's read position in the stretched stream (absolute)
	}
	frame(ratio) {
		const { N, H, x, mono } = this;
		const m = RING - 1;
		// never read input not written yet, nor input overwritten (a ratio that changed while frames were waiting can drift the pointer)
		this.pos = Math.min(this.pos, this.w - N - this.delta - 2);
		this.pos = Math.max(this.pos, this.w - RING + N + this.delta);
		let start = Math.round(this.pos);
		if (this.prev !== null) {
			const natural = this.prev + H;
			const score = (k) => {
				let c = 0;
				let e = 0;
				for (let j = 0; j < H; j += 4) {
					const a = mono[(start + k + j) & m];
					c += a * mono[(natural + j) & m];
					e += a * a;
				}
				// no floor added to e: with one, a louder shifted frame could beat the natural continuation on near-silence (Cauchy-Schwarz
				// no longer holds) and ratio 1 then kept that shift for good
				return e > 0 ? c / Math.sqrt(e) : 0;
			};
			let best = score(0); // the natural continuation first: at ratio 1 it is the frame itself (no shift)
			let shift = 0;
			for (let k = -this.delta; k <= this.delta; k += 2) {
				if (k === 0) continue;
				const s = score(k);
				if (s > best + 1e-9 * Math.abs(best)) (best = s), (shift = k);
			}
			start += shift;
		}
		const f = FIFO - 1;
		for (let c = 0; c < this.channels; c++) {
			const ola = this.ola[c];
			const xc = x[c];
			for (let j = 0; j < N; j++) ola[j] += this.win[j] * xc[(start + j) & m];
			const out = this.fifo[c];
			for (let j = 0; j < H; j++) out[(this.fw + j) & f] = ola[j];
			ola.copyWithin(0, H);
			ola.fill(0, N - H);
		}
		this.fw += H;
		this.prev = start;
		this.pos += H / ratio;
	}
	// input / output: arrays of channels (Float32Array), `frames` samples; ratio: the pitch factor
	process(input, output, frames, ratio) {
		const m = RING - 1;
		const f = FIFO - 1;
		const n = this.channels;
		if (ratio === 1 && this.rpos !== Math.round(this.rpos)) this.rpos = Math.round(this.rpos); // back at 1: whole samples again (exact)
		for (let i = 0; i < frames; i++) {
			let sum = 0;
			for (let c = 0; c < n; c++) {
				const v = input[c]?.[i] ?? 0;
				this.x[c][this.w & m] = v;
				sum += v;
			}
			this.mono[this.w & m] = sum / n;
			this.w++;
			while (this.fw <= Math.floor(this.rpos) + 2) this.frame(ratio);
			const k = Math.floor(this.rpos);
			const t = this.rpos - k;
			for (let c = 0; c < n; c++) {
				const s = this.fifo[c];
				const y0 = s[(k - 1) & f], y1 = s[k & f], y2 = s[(k + 1) & f], y3 = s[(k + 2) & f];
				output[c][i] = t === 0 ? y1 : y1 + 0.5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0)));
			}
			this.rpos += ratio;
		}
	}
}

if (typeof AudioWorkletProcessor === "function") {
	class TimePitchProcessor extends AudioWorkletProcessor {
		static get parameterDescriptors() {
			return [{ name: "ratio", defaultValue: 1, minValue: 0.125, maxValue: 8, automationRate: "k-rate" }];
		}
		constructor() {
			super();
			this.dsp = new TimePitchDsp(sampleRate);
		}
		process(inputs, outputs, parameters) {
			const input = inputs[0];
			const output = outputs[0];
			const channels = processedChannels(input.length, output.length, this.dsp.channels);
			if (this.dsp.channels !== channels) this.dsp.reset(channels);
			const frames = output[0].length;
			this.dsp.process(input, output.slice(0, channels), frames, parameters.ratio[0]);
			for (let c = channels; c < output.length; c++) output[c].set(output[0]); // a mono input on every output channel
			return true;
		}
	}
	registerProcessor(TIME_PITCH_PROCESSOR, TimePitchProcessor);
}
