// LEVEL MATCH measurements (Voice Changer): speech RMS and a level envelope of decoded PCM. Pure functions, no audio is changed.
//
// Speech selection: nodes/voice_changer.py speech_regions, the detector its Auto volume uses -- 10 ms frames (floor(0.01 x rate) samples;
// a last partial frame is never speech), a frame is speech when its RMS is above -50 dBFS, silences shorter than 150 ms between speech are
// bridged (counted as speech), speech shorter than 50 ms is dropped. One difference: a frame's power is the mean over ALL channels (the
// backend's detector sees its mono mix), so a mono file and the same file as dual mono measure the same.
// Speech RMS = sqrt(energy of every speech sample, all channels / their count), in dBFS (a full-scale sine is -3.01 dBFS). Not a peak and not
// a perceptual loudness (no K-weighting, no LUFS).

export const SPEECH = Object.freeze({ frame: 0.01, thresholdDb: -50, bridgeFrames: 15, minFrames: 5 });
export const ENVELOPE_POINTS = 480; // at most: the LEVEL MATCH timeline is ~480 px wide at the node's 520 px

const dbOf = (meanSquare) => 10 * Math.log10(meanSquare);

// `channels`: [Float32Array ...] of one length, at `rate` Hz ->
//   { ok: true, duration, speechRmsDb (null: no speech), speechSeconds, speech: [[start, end] s ...],
//     envelope: { hop (s), db: [window RMS dBFS | null (digital silence)] } }   window k covers [k x hop, (k + 1) x hop), the last one to the end
//   or { ok: false, reason }
export function levelAnalysis(channels, rate) {
	const length = channels?.[0]?.length ?? 0;
	const frame = Math.floor(SPEECH.frame * rate);
	if (!length || !(frame >= 1) || channels.some((c) => c.length !== length)) return { ok: false, reason: "no audio" };
	const frames = Math.ceil(length / frame);
	const energy = new Float64Array(frames); // per 10 ms frame, all channels
	for (const data of channels) {
		for (let k = 0; k < frames; k++) {
			let e = 0;
			for (let i = k * frame, end = Math.min(length, i + frame); i < end; i++) e += data[i] * data[i];
			energy[k] += e;
		}
	}
	const n = channels.length;
	if (!energy.every(Number.isFinite)) return { ok: false, reason: "invalid samples (not a number)" };
	const full = Math.floor(length / frame);
	const regions = [];
	for (let k = 0; k < full; k++) {
		if (!(20 * Math.log10(Math.sqrt(energy[k] / (frame * n)) + 1e-12) > SPEECH.thresholdDb)) continue;
		const last = regions.at(-1);
		if (last && k - last[1] < SPEECH.bridgeFrames) last[1] = k + 1;
		else regions.push([k, k + 1]);
	}
	const speech = regions.filter(([a, b]) => b - a >= SPEECH.minFrames);
	let speechEnergy = 0;
	let speechFrames = 0;
	for (const [a, b] of speech) {
		for (let k = a; k < b; k++) speechEnergy += energy[k];
		speechFrames += b - a;
	}
	const per = Math.ceil(frames / ENVELOPE_POINTS);
	const db = [];
	for (let k = 0; k < frames; k += per) {
		let e = 0;
		for (let j = k; j < Math.min(frames, k + per); j++) e += energy[j];
		const samples = Math.min(length, (k + per) * frame) - k * frame;
		db.push(e > 0 ? Math.round(dbOf(e / (samples * n)) * 10) / 10 : null);
	}
	return {
		ok: true,
		duration: length / rate,
		speechRmsDb: speechFrames ? dbOf(speechEnergy / (speechFrames * frame * n)) : null,
		speechSeconds: (speechFrames * frame) / rate,
		speech: speech.map(([a, b]) => [(a * frame) / rate, (b * frame) / rate]),
		envelope: { hop: (per * frame) / rate, db },
	};
}
