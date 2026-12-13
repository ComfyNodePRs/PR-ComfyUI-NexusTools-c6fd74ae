// The Mixer master's waveform, mixed in a Web Worker so a click never waits for it: the tracks' decoded samples are handed over once per
// decode ({ source, rate, channels }, forgotten with { drop }), then each build ({ build, inputs }) is previewMix + peaksOf on them, answered
// with { build, ok, reason, peaks, duration, rate }. Loaded as a module worker by nexustools_mixer.js; on the page (every web/*.js is an
// extension) it only exports previewMessage.
import { isActive as envelopeActive, sampleGains } from "./nexustools_envelope.js";
import { pacedLength, peaksOf, previewMix } from "./nexustools_mixer_state.js";

const sources = new Map();

// A track's decoded samples through its Volume Envelope (on its source seconds: before its Speed) -- Pre- or Post-FX alike (the waveform has
// no FX).
function enveloped({ rate, channels }, envelope) {
	if (!envelopeActive(envelope)) return { rate, channels };
	const g = sampleGains(envelope, channels[0].length, rate);
	return { rate, channels: channels.map((x) => x.map((v, i) => v * g[i])) };
}

// A track's decoded samples at its Speed: read `speed` times as fast (linear), pacedLength samples -- the run's length (apply_speed keeps
// the pitch; a waveform does not show it).
function pacedChannels({ rate, channels }, speed) {
	if (speed === 1) return { rate, channels };
	const n = pacedLength(channels[0].length, speed);
	return {
		rate,
		channels: channels.map((x) => {
			const y = new Float32Array(n);
			for (let k = 0; k < n; k++) {
				const p = k * speed;
				const i = Math.floor(p);
				const a = x[i] ?? 0;
				y[k] = a + (p - i) * ((x[i + 1] ?? a) - a);
			}
			return y;
		}),
	};
}

export function previewMessage(msg) {
	if (msg.drop) return void sources.delete(msg.drop);
	if (msg.source) return void sources.set(msg.source, { rate: msg.rate, channels: msg.channels });
	try {
		const mix = previewMix(msg.inputs.map((x) => ({ ...x, ...pacedChannels(enveloped(sources.get(x.source), x.envelope), x.speed) })));
		if (!mix.ok) return { build: msg.build, ok: false, reason: mix.reason };
		return { build: msg.build, ok: true, peaks: peaksOf(mix.channels, mix.rate), duration: mix.channels[0].length / mix.rate, rate: mix.rate };
	} catch (e) {
		return { build: msg.build, ok: false, reason: e.message || String(e) };
	}
}

if (typeof WorkerGlobalScope !== "undefined") {
	self.onmessage = ({ data }) => {
		const out = previewMessage(data);
		if (out) self.postMessage(out, out.peaks ? [out.peaks.buffer] : []);
	};
}
