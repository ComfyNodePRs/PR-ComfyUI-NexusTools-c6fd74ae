// The AudioWorklet processor of a standard NexusTools effect, around its DSP class (web/nexustools_*_processor.js). Imported by those
// modules inside the AudioWorkletGlobalScope (it registers there); imported anywhere else (ComfyUI loads every web/*.js, the tests) it
// registers nothing.
//
// The DSP class: new Dsp(sampleRate); reset() (forget what it heard); latency (whole samples its output is late); process(input, output,
// frames, params, enabled) on arrays of channels (output: as many as input; a quantum's part when an epoch begins inside it). Parameters
// are k-rate, plus `enabled` (0 / 1) and `epoch`, a-rate (a new value resets the DSP at that very sample: a reset scheduled on the audio
// clock), and for a DSP class with `static active` (one
// adding a noise of its own) `active`, a-rate: where the owner's audio is active (fx_chain.js scheduleActive). The port's "dispose" ends the processor;
// { epoch, origin } gives the playback position (samples) where that epoch starts -- dsp.at, the absolute index of the next input sample,
// for an effect that follows the timeline (seeded noise, LFOs, motion); any other message goes to dsp.message().
export function registerFxProcessor(name, descriptors, Dsp) {
	if (typeof AudioWorkletProcessor !== "function") return;
	const keys = descriptors.map((d) => d.name);
	class FxProcessor extends AudioWorkletProcessor {
		static get parameterDescriptors() {
			return [
				...descriptors.map((d) => ({ ...d, automationRate: "k-rate" })),
				{ name: "enabled", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "k-rate" },
				{ name: "epoch", defaultValue: 0, automationRate: "a-rate" },
				...(Dsp.active ? [{ name: "active", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "a-rate" }] : []),
			];
		}

		constructor() {
			super();
			this.dsp = new Dsp(sampleRate);
			this.epoch = 0;
			this.channels = 0;
			this.alive = true;
			this.at = 0;
			this.since = 0; // samples since the current epoch began
			this.origins = new Map();
			this.port.onmessage = (e) => {
				const d = e.data;
				if (d === "dispose") this.alive = false;
				else if (d?.origin !== undefined) {
					if (d.epoch === this.epoch) this.at = d.origin + this.since; // it came after its epoch began
					else this.origins.set(d.epoch, d.origin);
				} else this.dsp.message?.(d);
			};
		}

		// a new epoch from here: what it starts from, nothing heard before
		begin(epoch) {
			this.epoch = epoch;
			this.at = this.origins.get(epoch) ?? this.at;
			this.origins.delete(epoch);
			this.since = 0;
			this.dsp.reset();
		}

		// frames [a, b) of the render quantum through the DSP
		run(input, output, key, p, enabled, active, a, b, frames) {
			const part = (chs) => (a === 0 && b === frames ? chs : chs?.map((ch) => ch.subarray(a, b)));
			this.dsp.at = this.at;
			this.dsp.process(part(input), part(output), b - a, p, enabled, part(key), active && active.length > 1 ? active.subarray(a, b) : active);
			this.at += b - a;
			this.since += b - a;
		}

		process(inputs, outputs, parameters) {
			let input = inputs[0];
			let output = outputs[0];
			const frames = output[0].length;
			// where a new epoch begins in this quantum (-1: none): at its very sample (a-rate), as a source started at that time -- a reset
			// on the quantum's first sample instead would come up to 127 samples late (its noise from another index, its state cut there)
			const ep = parameters.epoch;
			const k = ep.length > 1 ? ep.findIndex((v) => v !== this.epoch) : ep[0] !== this.epoch ? 0 : -1;
			if (k === 0) this.begin(ep[0]);
			else if (input.length && input.length !== this.channels) {
				// an effect before this one whose source ended gives one channel of silence: nothing plays into it (what it holds still comes
				// out); another channel count with sound is another input
				if (this.channels && input.every((ch) => ch.every((v) => v === 0))) input = [];
				else this.dsp.reset();
			}
			if (input.length) this.channels = input.length;
			else {
				// nothing plays into it (its source ended): it goes on with silence -- what it holds (a lookahead, a delay line, a filter's
				// ring, a modulation's delayed voices) still comes out, as offline (fx_chain.apply_fx_chain pads the input with the tails)
				if (!this.channels) {
					for (const o of output) o.fill(0);
					return this.alive;
				}
				if (this.silence?.length !== this.channels || this.silence[0].length !== frames) this.silence = Array.from({ length: this.channels }, () => new Float32Array(frames));
				input = this.silence;
			}
			if (output.length < input.length) output = [...output, ...input.slice(output.length).map((s) => new Float32Array(s.length))];
			const p = {};
			for (const key of keys) p[key] = parameters[key][0];
			const enabled = parameters.enabled[0] >= 0.5;
			if (k > 0) {
				this.run(input, output, inputs[1], p, enabled, parameters.active, 0, k, frames);
				this.begin(ep[k]);
			}
			this.run(input, output, inputs[1], p, enabled, parameters.active, Math.max(k, 0), frames, frames);
			for (let c = input.length; c < outputs[0].length; c++) outputs[0][c].set(outputs[0][input.length - 1]); // a mono input to a stereo node: both sides
			return this.alive;
		}
	}
	registerProcessor(name, FxProcessor);
}
