// NexusTools Volume Envelope: the curve, its scale and its edits -- pure (no DOM, no audio), shared by the editor
// (nexustools_envelope_editor.js), the Mixer's live playback and its tests; nodes/envelope.py is its twin for the runs.
//
// An envelope = { enabled, position: "pre" | "post", points: [point, ...], preset: "factory:<name>" | "user:<name>" | null }:
//   point = { time (seconds), level (0..1, the fader position: LEVEL_TAPER), smooth, in: [dt <= 0, dlevel], out: [dt >= 0, dlevel] }
//   The first point is at time 0, the last one at the envelope's end; times strictly increase (MIN_GAP apart). A corner point has no
//   handles (in / out [0, 0]); a segment whose two handles are [0, 0] is a straight line, else a cubic Bezier from a point, its `out`
//   handle, the next point's `in` handle, to the next point. Every handle stays inside its segment's time span (the curve never goes back
//   in time: one level per time) and inside 0..1 (the curve never leaves the scale). Level 0 is digital silence (gain 0, a finite number:
//   nothing infinite is ever stored). `preset`: the preset the curve came from (display only: "Fade In · Modified").
// A track's envelope is in its SOURCE seconds, the master's in its bus seconds. Before its first point / after its last one: their levels.
// The DSP (here and nodes/envelope.py) reads the very curve drawn: each Bezier segment as SUBDIVISIONS straight pieces (polyline), the level
// between their vertices linear, then the gain of that level (levelGain).

export const MAX_DB = 12;
export const MIN_GAP = 0.001; // seconds between two points
export const SUBDIVISIONS = 64; // straight pieces per Bezier segment (the DSP's and the drawing's)
// The fader scale: straight lines in dB between [dB, level] points, bottom to top -- 0 dB at 70 % of the height, +12 dB at the top -- and
// below the lowest one the gain falls linearly to 0 (silence) at level 0.
export const LEVEL_TAPER = Object.freeze([[-60, 0.06], [-30, 0.2], [-12, 0.42], [0, 0.7], [12, 1]]);
export const UNITY = 0.7;
const [FLOOR_DB, FLOOR] = LEVEL_TAPER[0];
const FLOOR_GAIN = 10 ** (FLOOR_DB / 20);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round6 = (v) => Math.round(v * 1e6) / 1e6 + 0;

// level -> dB (display: -Infinity at silence)
export function levelToDb(level) {
	if (level <= 0) return -Infinity;
	if (level < FLOOR) return 20 * Math.log10((FLOOR_GAIN * level) / FLOOR);
	const k = Math.max(1, LEVEL_TAPER.findIndex(([, l]) => l >= level));
	const [[da, la], [db, lb]] = [LEVEL_TAPER[k - 1], LEVEL_TAPER[k]];
	return da + ((Math.min(level, 1) - la) / (lb - la)) * (db - da);
}

// dB -> level (-Infinity or below the scale: silence)
export function dbToLevel(db) {
	if (!(db > -Infinity)) return 0;
	if (db < FLOOR_DB) return (FLOOR * 10 ** (db / 20)) / FLOOR_GAIN;
	const k = Math.max(1, LEVEL_TAPER.findIndex(([d]) => d >= db));
	if (k >= LEVEL_TAPER.length) return 1;
	const [[da, la], [dbb, lb]] = [LEVEL_TAPER[k - 1], LEVEL_TAPER[k]];
	return la + ((db - da) / (dbb - da)) * (lb - la);
}

export function levelGain(level) {
	if (level <= 0) return 0;
	if (level < FLOOR) return (FLOOR_GAIN * level) / FLOOR;
	return 10 ** (levelToDb(level) / 20);
}

export const formatDb = (level) => (level <= 0 ? "-∞ dB" : `${levelToDb(level) > 0 ? "+" : ""}${levelToDb(level).toFixed(1)} dB`);

// --- the envelope -----------------------------------------------------------------------------------------------------------------------------

const ZERO = Object.freeze([0, 0]);
const point = (time, level, smooth = false, inH = ZERO, outH = ZERO) => ({ time, level, smooth, in: [...inH], out: [...outH] });
export const envelopeEnd = (env) => env.points.at(-1).time;
export const defaultEnvelope = (duration) => ({ enabled: true, position: "post", points: [point(0, UNITY), point(duration, UNITY)], preset: null });

// Neutral: every point at 0 dB and every handle flat -- the gain is 1 everywhere (with Bypass or not, it changes nothing).
export const isNeutral = (env) => env.points.every((p) => p.level === UNITY && p.in[1] === 0 && p.out[1] === 0);
// Active: it changes the sound (on and not neutral) -- the E button's lit state.
export const isActive = (env) => !!env && env.enabled && !isNeutral(env);
// The factory envelope (nothing to store): on, Post-FX, two corner points at 0 dB.
export const isDefault = (env) => env.enabled && env.position === "post" && env.points.length === 2 && isNeutral(env) && env.points.every((p) => !p.smooth);

// --- validation (a state, a preset, a paste: data only) -------------------------------------------------------------------------------------
const TOLERANCE = 2e-6; // rounding to 1e-6 may move a handle that far past its bound
function finite(where, v) {
	if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${where} must be a finite number`);
	return v;
}
function handle(where, raw) {
	if (!Array.isArray(raw) || raw.length !== 2) throw new Error(`${where} must be [dt, dlevel]`);
	return [finite(`${where}[0]`, raw[0]), finite(`${where}[1]`, raw[1])];
}

// The normalized envelope `raw` holds (times and levels at 1e-6), or an Error saying why it is not one. nodes/envelope.py parse_envelope.
export function parseEnvelope(raw, where = "envelope") {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`${where} must be an object`);
	const unknown = Object.keys(raw).filter((k) => !["enabled", "position", "points", "preset"].includes(k));
	if (unknown.length) throw new Error(`${where} has unknown field(s) ${unknown.sort().join(", ")}`);
	const enabled = raw.enabled ?? true;
	if (typeof enabled !== "boolean") throw new Error(`${where}.enabled must be true or false`);
	const position = raw.position ?? "post";
	if (position !== "pre" && position !== "post") throw new Error(`${where}.position must be "pre" or "post"`);
	const preset = raw.preset ?? null;
	if (preset !== null && (typeof preset !== "string" || preset.length > 200)) throw new Error(`${where}.preset must be a name or null`);
	if (!Array.isArray(raw.points) || raw.points.length < 2) throw new Error(`${where}.points must be a list of 2 points or more`);
	const points = raw.points.map((p, i) => {
		const at = `${where}.points[${i}]`;
		if (!p || typeof p !== "object" || Array.isArray(p)) throw new Error(`${at} must be an object`);
		const extra = Object.keys(p).filter((k) => !["time", "level", "smooth", "in", "out"].includes(k));
		if (extra.length) throw new Error(`${at} has unknown field(s) ${extra.sort().join(", ")}`);
		const smooth = p.smooth ?? false;
		if (typeof smooth !== "boolean") throw new Error(`${at}.smooth must be true or false`);
		const out = point(round6(finite(`${at}.time`, p.time)), round6(finite(`${at}.level`, p.level)), smooth, p.in === undefined ? ZERO : handle(`${at}.in`, p.in), p.out === undefined ? ZERO : handle(`${at}.out`, p.out));
		out.in = out.in.map(round6);
		out.out = out.out.map(round6);
		if (!smooth && (out.in.some((v) => v) || out.out.some((v) => v))) throw new Error(`${at}: a corner point has no handles`);
		return out;
	});
	if (points[0].time !== 0) throw new Error(`${where}: the first point must be at 0 s`);
	points.forEach((p, i) => {
		const at = `${where}.points[${i}]`;
		if (p.level < 0 || p.level > 1) throw new Error(`${at}.level must be from 0 (silence) to 1 (+${MAX_DB} dB)`);
		const prev = points[i - 1];
		const next = points[i + 1];
		if (prev && p.time - prev.time < MIN_GAP - 1e-9) throw new Error(`${at}: the points must be in time order, ${MIN_GAP} s apart at least`);
		if (p.in[0] > 0 || p.in[0] < (prev ? prev.time - p.time : 0) - TOLERANCE) throw new Error(`${at}.in must go back in time, no further than the point before`);
		if (p.out[0] < 0 || p.out[0] > (next ? next.time - p.time : 0) + TOLERANCE) throw new Error(`${at}.out must go forward in time, no further than the point after`);
		for (const h of [p.in, p.out]) if (p.level + h[1] < -TOLERANCE || p.level + h[1] > 1 + TOLERANCE) throw new Error(`${at}: a handle leaves the scale (0 .. 1)`);
	});
	return { enabled, position, points, preset };
}

// --- the curve -----------------------------------------------------------------------------------------------------------------------------

const bez = (a, b, c, d, u) => {
	const v = 1 - u;
	return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d;
};
const straight = (p, q) => p.out[0] === 0 && p.out[1] === 0 && q.in[0] === 0 && q.in[1] === 0;
const controls = (p, q) => [[p.time, p.level], [p.time + p.out[0], p.level + p.out[1]], [q.time + q.in[0], q.level + q.in[1]], [q.time, q.level]];

// The curve as straight pieces: { times, levels } (time non-decreasing). The DSP's and the drawing's.
export function polyline(env) {
	const times = [];
	const levels = [];
	const pts = env.points;
	for (let i = 0; i < pts.length - 1; i++) {
		const [p, q] = [pts[i], pts[i + 1]];
		if (straight(p, q)) {
			times.push(p.time);
			levels.push(p.level);
			continue;
		}
		const [a, b, c, d] = controls(p, q);
		for (let k = 0; k < SUBDIVISIONS; k++) {
			const u = k / SUBDIVISIONS;
			times.push(bez(a[0], b[0], c[0], d[0], u));
			levels.push(bez(a[1], b[1], c[1], d[1], u));
		}
	}
	times.push(pts.at(-1).time);
	levels.push(pts.at(-1).level);
	return { times, levels };
}

// The level at `time` on a polyline (binary search, linear between its vertices; held before the first and after the last).
export function levelAt(line, time) {
	const { times, levels } = line;
	if (time <= times[0]) return levels[0];
	const n = times.length - 1;
	if (time >= times[n]) return levels[n];
	let lo = 0;
	let hi = n;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (times[mid] <= time) lo = mid;
		else hi = mid;
	}
	const span = times[hi] - times[lo];
	return span > 0 ? levels[lo] + ((time - times[lo]) / span) * (levels[hi] - levels[lo]) : levels[hi];
}

export const gainAt = (line, time) => levelGain(levelAt(line, time));

// --- edits (each returns a new envelope; nothing is changed in place) -------------------------------------------------------------------------

const copyEnv = (env) => ({ ...env, points: env.points.map((p) => point(p.time, p.level, p.smooth, p.in, p.out)) });

// A handle kept in its segment's time span and in 0..1, scaled along its own direction (a smooth point's two stay on one line).
function fitHandle(h, level, span) {
	let k = 1;
	if (Math.abs(h[0]) > span) k = Math.min(k, span / Math.abs(h[0]));
	if (level + h[1] > 1) k = Math.min(k, (1 - level) / h[1]);
	if (level + h[1] < 0) k = Math.min(k, -level / h[1]);
	return [h[0] * k, h[1] * k];
}
function fitHandles(env) {
	const pts = env.points;
	pts.forEach((p, i) => {
		p.in = i === 0 || !p.smooth ? [0, 0] : fitHandle([Math.min(0, p.in[0]), p.in[1]], p.level, p.time - pts[i - 1].time);
		p.out = i === pts.length - 1 || !p.smooth ? [0, 0] : fitHandle([Math.max(0, p.out[0]), p.out[1]], p.level, pts[i + 1].time - p.time);
	});
	return env;
}

// Point `i` to `time` / `level`: the first and the last keep their time; the others stay MIN_GAP from their neighbours; levels in 0..1.
export function movePoint(env, i, time, level) {
	const out = copyEnv(env);
	const pts = out.points;
	const p = pts[i];
	if (i > 0 && i < pts.length - 1) p.time = clamp(time, pts[i - 1].time + MIN_GAP, pts[i + 1].time - MIN_GAP);
	p.level = clamp(level, 0, 1);
	return fitHandles(out);
}

// A handle of point `i` dragged to [dt, dlevel] (`which`: "in" | "out"); a smooth point's other handle turns to stay on one line, its
// length kept (in units of the envelope's duration and of the scale).
export function moveHandle(env, i, which, h) {
	const out = copyEnv(env);
	const pts = out.points;
	const p = pts[i];
	const other = which === "in" ? "out" : "in";
	const d = envelopeEnd(out) || 1;
	const sign = which === "in" ? -1 : 1;
	p[which] = [sign * Math.max(0, sign * h[0]), h[1]];
	const len = Math.hypot(p[other][0] / d, p[other][1]);
	const dir = Math.hypot(p[which][0] / d, p[which][1]);
	if (dir > 0 && len > 0) p[other] = [(-p[which][0] / dir) * len, (-p[which][1] / dir) * len];
	return fitHandles(out);
}

// A point on the curve at `time` that leaves the curve as it is (de Casteljau: a Bezier split in two); null when too close to a point.
export function insertPoint(env, time) {
	const pts = env.points;
	const i = pts.findIndex((p, k) => k < pts.length - 1 && time > p.time && time < pts[k + 1].time);
	if (i < 0 || time - pts[i].time < MIN_GAP || pts[i + 1].time - time < MIN_GAP) return null;
	const out = copyEnv(env);
	const [p, q] = [out.points[i], out.points[i + 1]];
	if (straight(p, q)) {
		const level = p.level + ((time - p.time) / (q.time - p.time)) * (q.level - p.level);
		out.points.splice(i + 1, 0, point(time, level));
		return { env: out, index: i + 1 };
	}
	const [a, b, c, d] = controls(p, q);
	let lo = 0;
	let hi = 1;
	for (let k = 0; k < 60; k++) {
		const mid = (lo + hi) / 2;
		if (bez(a[0], b[0], c[0], d[0], mid) < time) lo = mid;
		else hi = mid;
	}
	const u = (lo + hi) / 2;
	const lerp = (x, y) => [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u];
	const [ab, bc, cd] = [lerp(a, b), lerp(b, c), lerp(c, d)];
	const [abc, bcd] = [lerp(ab, bc), lerp(bc, cd)];
	const m = lerp(abc, bcd);
	p.out = [ab[0] - a[0], ab[1] - a[1]];
	q.in = [cd[0] - d[0], cd[1] - d[1]];
	p.smooth ||= p.out[0] !== 0 || p.out[1] !== 0;
	q.smooth ||= q.in[0] !== 0 || q.in[1] !== 0;
	out.points.splice(i + 1, 0, point(m[0], m[1], true, [abc[0] - m[0], abc[1] - m[1]], [bcd[0] - m[0], bcd[1] - m[1]]));
	return { env: fitHandles(out), index: i + 1 };
}

// An interior point removed (the first and the last stay).
export function deletePoint(env, i) {
	if (i <= 0 || i >= env.points.length - 1) return env;
	const out = copyEnv(env);
	out.points.splice(i, 1);
	return fitHandles(out);
}

// Corner <-> Smooth: a corner loses its handles; a smooth point gets handles along the line between its neighbours (flat at the ends),
// a third of each segment long.
export function toggleSmooth(env, i) {
	const out = copyEnv(env);
	const pts = out.points;
	const p = pts[i];
	p.smooth = !p.smooth;
	if (!p.smooth) return fitHandles(out);
	const prev = pts[i - 1];
	const next = pts[i + 1];
	const slope = prev && next ? (next.level - prev.level) / (next.time - prev.time) : 0;
	p.in = prev ? [-(p.time - prev.time) / 3, (-slope * (p.time - prev.time)) / 3] : [0, 0];
	p.out = next ? [(next.time - p.time) / 3, (slope * (next.time - p.time)) / 3] : [0, 0];
	return fitHandles(out);
}

// Reversed in time: each point at end - time, its handles swapped and turned.
export function mirrorEnvelope(env) {
	const d = envelopeEnd(env);
	const points = [...env.points].reverse().map((p) => point(round6(d - p.time), p.level, p.smooth, [-p.out[0], p.out[1]], [-p.in[0], p.in[1]]));
	points[0].time = 0;
	return fitHandles({ ...env, points, preset: null });
}

// The end moved to `duration` (the audio's length now), every point kept where it is in time: those past it dropped, the last one at it at
// the level the curve has there. An explicit command: a new audio never moves an edited envelope by itself.
export function fitEnd(env, duration) {
	const line = polyline(env);
	const kept = env.points.filter((p) => p.time > 0 && p.time < duration - MIN_GAP);
	const last = env.points.at(-1);
	const end = duration >= last.time && Math.abs(duration - last.time) < 1e-9 ? last : point(duration, levelAt(line, duration));
	return fitHandles({ ...copyEnv(env), points: [point(0, env.points[0].level, env.points[0].smooth, ZERO, env.points[0].out), ...kept.map((p) => point(p.time, p.level, p.smooth, p.in, p.out)), point(duration, end.level, end.smooth, end.in, ZERO)] });
}

// --- proportional form (presets, copy / paste): times and handle times as shares of the duration ----------------------------------------------

export const curveOf = (env) => {
	const d = envelopeEnd(env) || 1;
	return env.points.map((p) => ({ time: round6(p.time / d), level: p.level, smooth: p.smooth, in: [round6(p.in[0] / d), p.in[1]], out: [round6(p.out[0] / d), p.out[1]] }));
};

// A curve (shares) at `duration`: a new envelope (on, `position`), every point and handle time x duration.
export function envelopeOfCurve(curve, duration, position = "post", preset = null) {
	const points = curve.map((p) => point(round6(p.time * duration), p.level, !!p.smooth, [round6((p.in?.[0] ?? 0) * duration), p.in?.[1] ?? 0], [round6((p.out?.[0] ?? 0) * duration), p.out?.[1] ?? 0]));
	points[0].time = 0;
	points[points.length - 1].time = round6(duration);
	return fitHandles({ enabled: true, position, points, preset });
}

// A curve checked (shares from 0 to 1): through parseEnvelope at a duration of 1.
export const parseCurve = (raw) => curveOf(parseEnvelope({ points: raw }, "curve"));

const sameCurve = (a, b) => a.length === b.length && a.every((p, i) => {
	const q = b[i];
	const near = (x, y) => Math.abs(x - y) < 1e-4;
	return p.smooth === q.smooth && near(p.time, q.time) && near(p.level, q.level) && [0, 1].every((k) => near(p.in[k], q.in[k]) && near(p.out[k], q.out[k]));
});

// --- factory presets (shares of the duration) --------------------------------------------------------------------------------------------------
const L = dbToLevel;
const c = (time, level) => ({ time, level, smooth: false, in: [0, 0], out: [0, 0] });
const s = (time, level, inH = [0, 0], outH = [0, 0]) => ({ time, level, smooth: true, in: inH, out: outH });
export const FACTORY_ENVELOPES = Object.freeze(
	[
		["Flat", [c(0, UNITY), c(1, UNITY)]],
		["Fade In", [s(0, 0, [0, 0], [0.04, 0.45]), s(0.15, UNITY, [-0.06, 0], [0.05, 0]), c(1, UNITY)]],
		["Fade Out", [c(0, UNITY), s(0.85, UNITY, [-0.05, 0], [0.06, 0]), s(1, 0, [-0.04, 0.45])]],
		["Fade In / Out", [s(0, 0, [0, 0], [0.04, 0.45]), s(0.15, UNITY, [-0.06, 0], [0.05, 0]), s(0.85, UNITY, [-0.05, 0], [0.06, 0]), s(1, 0, [-0.04, 0.45])]],
		["Duck", [c(0, UNITY), s(0.25, UNITY, [-0.05, 0], [0.04, 0]), s(0.35, L(-12), [-0.04, 0], [0.05, 0]), s(0.65, L(-12), [-0.05, 0], [0.04, 0]), s(0.75, UNITY, [-0.04, 0], [0.05, 0]), c(1, UNITY)]],
		["Swell", [s(0, L(-24), [0, 0], [0.45, 0]), s(1, UNITY, [-0.4, 0], [0, 0])]],
		["Linear Fade In", [c(0, 0), c(0.15, UNITY), c(1, UNITY)]],
		["Linear Fade Out", [c(0, UNITY), c(0.85, UNITY), c(1, 0)]],
		["Pulse", Array.from({ length: 9 }, (_, k) => s(k / 8, k % 2 ? L(-18) : UNITY, k ? [-1 / 24, 0] : [0, 0], k < 8 ? [1 / 24, 0] : [0, 0]))],
	].map(([name, curve]) => Object.freeze({ name, curve: parseCurve(curve) })),
);

// "factory:<name>" | "user:<name>" | null: the first factory preset whose curve is this envelope's, else the first of `mine` (by name).
export function presetKeyOf(env, mine = []) {
	const curve = curveOf(env);
	const factory = FACTORY_ENVELOPES.find((p) => sameCurve(p.curve, curve));
	if (factory) return `factory:${factory.name}`;
	const user = mine.find((p) => sameCurve(p.curve, curve));
	return user ? `user:${user.name}` : null;
}

// The gain of each of `n` samples at `rate` from time 0 (a source's own samples: the master's waveform mixes the tracks through theirs).
export function sampleGains(env, n, rate) {
	const { times, levels } = polyline(env);
	const out = new Float32Array(n);
	let k = 0;
	for (let i = 0; i < n; i++) {
		const t = i / rate;
		while (k < times.length - 1 && times[k + 1] <= t) k++;
		const span = k < times.length - 1 ? times[k + 1] - times[k] : 0;
		out[i] = levelGain(t <= times[0] ? levels[0] : span > 0 ? levels[k] + ((t - times[k]) / span) * (levels[k + 1] - levels[k]) : levels[k]);
	}
	return out;
}

// --- a track's envelope on the live timeline -----------------------------------------------------------------------------------------------
// The gains to schedule from clock time `start` (an AudioParam's setValueCurveAtTime), `step` seconds apart, `count` of them: at clock time
// tau the strip plays position pos(tau) of its timeline, whose source time is `sourceOf(pos)` (seconds of the envelope).
export function scheduledGains(line, { count, start, step, pos, sourceOf }) {
	const out = new Float32Array(count);
	for (let k = 0; k < count; k++) out[k] = gainAt(line, sourceOf(pos(start + k * step)));
	return out;
}
