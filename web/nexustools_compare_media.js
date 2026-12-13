// Video Compare - NexusTools: ONE transport for two <video> elements (pure: runs under node --test with stand-in elements).
//
// CompareMedia has the HTMLMediaElement subset the shared NexusTools waveform touches (createWaveform / playbackStep / createScrub in
// nexustools_audio_timeline.js and nexustools_save_video_scrub.js): currentTime (get / set), duration, paused, ended, seeking, muted, volume,
// play(), pause(), and the play / pause / ended / seeked events. So the shared waveform drives two videos without a change.
//
// TIMELINE. T is the time on Video A's clock: A plays at T, B at T - offset (offset > 0: B starts later). Each side lasts its `duration`
// (the longest of its container, video and audio streams); its picture exists up to `videoDuration` only (past it: black, its sound goes
// on), its last frame held over stream padding shorter than a frame and at the timeline's end (a natural stop shows the last frame). The
// timeline is [min(0, offset), max(dA, offset + dB)]: where a side does not exist, its picture is black (its box painted black: hidden, A
// showed through B's half of a wipe) and it is silent. The waveform's 0 is the span's start: currentTime = T - origin.
//
// CLOCK. The master is the HEARD element while it is inside its range and settled (corrections never touch what is heard), else the other
// element in range, else a wall clock (a stretch where neither video exists: black and silence). While the master is not running -- seeking
// (a loop, a click), starting, buffering -- the clock WAITS for it, and the follower is left alone: a clock running on without its picture
// snapped back once the seek ended (the playhead jumped backwards at each loop) and dragged the follower into needless seeks. An element
// past its own end (ended) is outside. The follower is corrected with discrete
// rates and hysteresis: past DRIFT_ON it plays RATE_STEP faster / slower until it is within DRIFT_OFF (a rate written on every tick never
// converges in Chromium: Phase 1 R&D). Past HARD_SEEK (B: an offset change past DRIFT_ON) it CHASES: paused, it seeks ahead by its last
// measured seek time and start lag (the time a paused video loses after play() before it moves), waits for the clock and plays that lag
// early; landed late, it chases once more with what that seek took -- the master is never touched (a plain seek on a slow decoder landed
// HARD_SEEK behind again: seeked for ever; a chaser started on time lagged ~70 ms, a 5 % rate took seconds). A follower seeking or waiting
// for data is left alone. An element that has just entered (or been seeked) is not settled until its
// drift is under DRIFT_OFF: it cannot become the master before then (a master handover to a late starter would drag the other one with it).
// All rates are multiplied by `speed`; a speed change is a rate change, no seek.
//
// START. play() and a seek while playing (a click, each loop pass) are ONE coordinated start: both videos pause, seek to the same T, and
// start together once both have their picture; the clock holds T meanwhile. A newer seek replaces the start in progress; "seeked" is sent
// once, for the latest seek.
//
// PAUSED. Each element is parked on the CENTRE of the frame it shows -- (floor(t * fps) + 0.5) / fps: Chromium may show the previous frame
// for a seek exactly on a frame start. An element about to enter is parked on its first frame. The natural end parks nothing: each element
// already shows its last frame there (no seek back).

const DRIFT_ON = 0.03; // s
const DRIFT_OFF = 0.005; // s
const HARD_SEEK = 0.25; // s
const RATE_STEP = 0.05;
const PREROLL = 0.4; // s
const READY = 3; // HAVE_FUTURE_DATA: it can play from here
const TICK_MS = 16; // a timer: rAF stops in a hidden tab, a playing media does not
const SIDES = ["a", "b"];

export class CompareMedia extends EventTarget {
	// elements: { a, b } <video>; info: { a: { duration, videoDuration, fps }, b: ... } (from the backend)
	constructor(elements, { now = () => performance.now(), timer = { set: (f, ms) => setTimeout(f, ms), clear: (id) => clearTimeout(id) } } = {}) {
		super();
		this.el = elements;
		this.info = { a: null, b: null };
		this.offset = 0;
		this.audio = "a"; // the heard side
		this.speed = 1;
		this.gain = { a: 1, b: 1 }; // each side's listening volume (its own control x Volume Match), times `volume`
		this._now = now;
		this._timer = timer;
		this._muted = false;
		this._volume = 1;
		this._paused = true;
		this._ended = false;
		this._T = 0;
		this._wall = null;
		this._tick = 0;
		this._settled = new Set();
		this._starting = false; // a coordinated start: the clock holds _T until every element inside has its picture
		this._chase = new Map(); // a follower seeking ahead alone -> when its seek was written (ms)
		this._lead = { a: 0, b: 0 }; // each element's last seek time, on its own clock (s)
		this._lag = { a: 0, b: 0 }; // how late each element's time starts moving after play(), on the clock (s): a chaser plays that early
		this._started = new Map(); // a chaser just played -> { t: its time, d0: its drift } then, until its time moves
		this._began = 0; // when the last coordinated start was written (ms)
		this._gen = 0; // the latest seek: an older one's "seeked" is dropped
		this.stats = { hardSeeks: 0, nudges: 0 };
		for (const v of Object.values(elements)) {
			v.muted = true;
			v.preload = "auto";
			v.playsInline = true;
		}
	}

	// --- timeline -------------------------------------------------------------------------------------------------------------------------
	ready(k) {
		return !!this.info[k] && this.info[k].duration > 0;
	}
	local(k, T = this._T) {
		return k === "a" ? T : T - this.offset;
	}
	within(k, T = this._T) {
		const t = this.local(k, T);
		return this.ready(k) && t >= 0 && t < this.info[k].duration;
	}
	inside(k, T = this._T) {
		return this.within(k, T) && !this.el[k].ended;
	}
	pictured(k, T = this._T) {
		const t = this.local(k, T);
		if (!this.ready(k) || t < 0) return false;
		const { duration, videoDuration, fps } = this.info[k];
		const frames = videoDuration || duration;
		const last = duration - frames < 1 / (fps || 30) ? duration : frames; // stream padding past the last frame: still that frame
		return t < last || (t <= last + 1e-6 && T >= this.span()[1] - 1e-6);
	}
	// [start, end] on T of a side, null when it has no media
	extent(k) {
		return this.ready(k) ? [k === "a" ? 0 : this.offset, (k === "a" ? 0 : this.offset) + this.info[k].duration] : null;
	}
	span() {
		const ext = SIDES.map((k) => this.extent(k)).filter(Boolean);
		if (!ext.length) return [0, 0];
		return [Math.min(...ext.map((e) => e[0])), Math.max(...ext.map((e) => e[1]))];
	}
	get origin() {
		return this.span()[0];
	}
	get duration() {
		const [s, e] = this.span();
		return Math.max(0, e - s);
	}
	get time() {
		return this._paused ? this._T : this._clock();
	}
	master(T = this._T) {
		const h = this.audio;
		const o = h === "a" ? "b" : "a";
		const live = (k) => this.inside(k, T) && !this._chase.has(k);
		const usable = (k) => live(k) && (this._settled.has(k) || !live(k === "a" ? "b" : "a"));
		return usable(h) ? h : usable(o) ? o : live(h) ? h : live(o) ? o : null;
	}

	// --- the HTMLMediaElement subset --------------------------------------------------------------------------------------------------------
	get currentTime() {
		return this.time - this.origin;
	}
	set currentTime(t) {
		this.seek(t + this.origin);
	}
	get paused() {
		return this._paused;
	}
	get ended() {
		return this._ended;
	}
	get seeking() {
		return SIDES.some((k) => this.el[k].seeking);
	}
	get muted() {
		return this._muted;
	}
	set muted(m) {
		this._muted = !!m;
		this._route();
	}
	get volume() {
		return this._volume;
	}
	set volume(v) {
		this._volume = Math.min(1, Math.max(0, v));
		this._route();
	}
	async play() {
		if (!this._paused) return;
		const [s, e] = this.span();
		if (this._T >= e - 1e-3) this._T = s;
		this._paused = false;
		this._ended = false;
		this._begin();
		this.dispatchEvent(new Event("play"));
		this._loop();
	}
	pause() {
		if (this._paused) return;
		// both elements ended: the wall clock ran on past the span; the waveform's own end check stops it there before _loop clamps T
		// (both pictures then black at a natural end)
		this._T = Math.min(this._clock(), this.span()[1]);
		this._paused = true;
		this._starting = false;
		this._chase.clear();
		this._started.clear();
		this._timer.clear(this._tick);
		for (const k of SIDES) this.el[k].pause();
		this._park();
		this.dispatchEvent(new Event("pause"));
	}
	// T on A's clock (currentTime is on the waveform's); "seeked" once both elements show their frame
	seek(T) {
		const [s, e] = this.span();
		this._T = Math.min(Math.max(T, s), e);
		this._wall = null;
		this._ended = false;
		this._settled.clear();
		if (this._paused) this._park();
		else this._begin();
		const gen = ++this._gen;
		const done = () => gen === this._gen && this.dispatchEvent(new Event("seeked"));
		const seeking = SIDES.map((k) => this.el[k]).filter((v) => v.seeking);
		if (!seeking.length) return void queueMicrotask(done);
		let left = seeking.length;
		for (const v of seeking) v.addEventListener("seeked", () => --left === 0 && done(), { once: true });
	}
	// the rates only: the clock is read at the old speed first, the wall clock restarts there
	setSpeed(speed) {
		if (!this._paused) this._T = this._clock();
		this.speed = speed;
		this._wall = null;
		for (const k of SIDES) this.el[k].playbackRate = speed;
	}
	// B's offset: the same T kept (absolute positions), inside the new span. Playing, A's time does not move: A keeps (or takes) the clock
	// and plays on undisturbed, even with B heard -- B as the clock made T jump by the change and A was seeked. B, moved past DRIFT_ON,
	// chases its new place at once (a rate took seconds); an offset drag moves B only, many times a second
	setOffset(offset) {
		const T = this.time; // on the clock as it was
		this.offset = offset;
		const [s, e] = this.span();
		if (this._paused || T < s || T > e) return this.seek(T);
		this._T = T;
		if (this._starting) return this._sync(); // B is not seeked again on each move: it chases from the start
		const b = this.el.b;
		if (this.inside("a") && !this._chase.has("a")) this._settled.add("a");
		this._settled.delete("b");
		if (this.inside("b") && !b.paused && Math.abs(b.currentTime - this.local("b")) > DRIFT_ON) this._chaseTo("b", this.local("b"));
		this._sync();
	}

	// --- engine -------------------------------------------------------------------------------------------------------------------------
	_running(k) {
		const v = k && this.el[k];
		return !!v && !v.paused && !v.seeking && v.readyState >= READY;
	}
	_clock() {
		if (this._starting) return this._T;
		const m = this.master(this._T);
		if (m) {
			this._wall = null;
			if (!this._running(m)) return this._T; // it waits for its picture
			const v = this.el[m];
			return m === "a" ? v.currentTime : v.currentTime + this.offset;
		}
		const now = this._now();
		if (!this._wall) this._wall = { T0: this._T, t0: now };
		return this._wall.T0 + ((now - this._wall.t0) / 1000) * this.speed;
	}
	_route() {
		for (const k of SIDES) {
			const v = this.el[k];
			v.muted = this._muted || k !== this.audio || !this.inside(k);
			v.volume = Math.min(1, this._volume * this.gain[k]);
		}
	}
	// a side with no picture at T: its box black over whatever is under it
	_paint(k) {
		const black = !this.pictured(k);
		Object.assign(this.el[k].style, { filter: black ? "brightness(0)" : "", background: black ? "#000" : "transparent" });
	}
	_frameCentre(k, t) {
		const fps = this.info[k]?.fps;
		const end = (this.info[k]?.videoDuration || this.info[k]?.duration || 0) - 1e-3;
		return fps > 0 ? Math.max(0, Math.min((Math.floor(t * fps + 2e-6) + 0.5) / fps, end)) : t;
	}
	_park() {
		for (const k of SIDES) {
			const v = this.el[k];
			if (!this.ready(k)) continue;
			const t = this.local(k);
			this._paint(k);
			const want = t < 0 ? 0 : this._frameCentre(k, t);
			if (Math.abs(v.currentTime - want) > 1e-4) v.currentTime = want;
		}
		this._route();
	}
	// a coordinated start at _T: every element paused on its exact time (an element about to enter on its first frame); _sync starts them
	_begin() {
		this._starting = true;
		this._began = this._now();
		this._wall = null;
		this._settled.clear();
		this._chase.clear();
		this._started.clear();
		for (const k of SIDES) {
			const v = this.el[k];
			if (!this.ready(k)) continue;
			if (!v.paused) v.pause();
			const t = this.local(k);
			this._paint(k);
			const want = this.within(k) ? t : t < 0 && t > -PREROLL * this.speed ? 0 : null;
			if (want !== null && Math.abs(v.currentTime - want) > 1e-3) {
				v.currentTime = want; // exact: playbackStep compares to the region start
				v.addEventListener("seeked", () => {
					this._lead[k] = ((this._now() - this._began) / 1000) * this.speed; // its seek time: how far ahead a chase seeks
					if (this._starting) this._sync(); // no tick's wait to start
				}, { once: true });
			}
			v.playbackRate = this.speed;
		}
		this._route();
	}
	// a follower too far off: paused, it seeks ahead by its last seek time and start lag; _sync plays it that lag before the clock reaches it
	_chaseTo(k, t) {
		const v = this.el[k];
		v.pause();
		v.currentTime = Math.min(t + this._lead[k] + this._lag[k], this.info[k].duration - 1e-3); // ahead by its seek and its start
		this._chase.set(k, this._now());
		this._settled.delete(k);
	}
	_sync() {
		if (this._starting) {
			const inside = SIDES.filter((k) => this.inside(k)).map((k) => this.el[k]);
			if (inside.some((v) => v.seeking || v.readyState < READY)) return this._route();
			this._starting = false;
			for (const k of SIDES.filter((k) => this.inside(k))) {
				if (Math.abs(this.el[k].currentTime - this.local(k)) > DRIFT_ON) this._chaseTo(k, this.local(k)); // B moved meanwhile
				else Promise.resolve(this.el[k].play()).catch(() => {});
			}
			return this._route();
		}
		const m = this.master();
		const running = this._running(m);
		for (const k of SIDES) {
			const v = this.el[k];
			if (!this.ready(k)) continue;
			const t = this.local(k);
			this._paint(k);
			if (!this.inside(k)) {
				this._settled.delete(k);
				this._chase.delete(k);
				this._started.delete(k);
				if (!v.paused) v.pause();
				if (t < 0 && t > -PREROLL * this.speed && v.currentTime !== 0) v.currentTime = 0;
				continue;
			}
			const drift = v.currentTime - t;
			if (this._chase.has(k)) {
				if (v.seeking || v.readyState < READY || drift > this._lag[k] + DRIFT_OFF) continue; // its seek, its data, or the clock to come
				if (drift < -DRIFT_OFF) this._lead[k] = ((this._now() - this._chase.get(k)) / 1000) * this.speed; // landed behind: what it took
				if (-drift > DRIFT_ON) {
					this._chaseTo(k, t); // ahead by what this one took
					continue;
				}
				this._chase.delete(k);
				this._started.set(k, { t: v.currentTime, d0: drift });
				v.playbackRate = this.speed;
				Promise.resolve(v.play()).catch(() => {});
				continue;
			}
			if (k === m && !v.paused) {
				this._settled.add(k); // the clock itself
				if (v.playbackRate !== this.speed) v.playbackRate = this.speed;
				continue;
			}
			if (v.paused) {
				// entering
				if (Math.abs(drift) > 1e-3) v.currentTime = t;
				this._settled.delete(k);
				v.playbackRate = this.speed;
				Promise.resolve(v.play()).catch(() => {});
				continue;
			}
			if (!running || v.seeking || v.readyState < READY) continue; // nothing to measure it against, or it waits for its data
			const started = this._started.get(k);
			if (started) {
				if (v.currentTime === started.t) continue; // not moving yet: no rate on a drift that is only its start
				this._lag[k] = Math.min(HARD_SEEK, Math.max(0, started.d0 - drift)); // what it lost before its time moved
				this._started.delete(k);
			}
			if (Math.abs(drift) > HARD_SEEK) {
				this.stats.hardSeeks++;
				this._chaseTo(k, t);
				continue;
			}
			const now = v.playbackRate / this.speed;
			const want = Math.abs(drift) > DRIFT_ON ? (drift < 0 ? 1 + RATE_STEP : 1 - RATE_STEP) : Math.abs(drift) < DRIFT_OFF ? 1 : now;
			if (Math.abs(drift) < DRIFT_OFF) this._settled.add(k);
			if (Math.abs(want - now) > 1e-6) {
				v.playbackRate = this.speed * want;
				if (want !== 1) this.stats.nudges++;
			}
		}
		this._route();
	}
	_loop() {
		this._timer.clear(this._tick);
		if (this._paused) return;
		this._T = this._clock();
		const [, e] = this.span();
		if (this._T >= e) {
			this._T = e;
			this._paused = true;
			this._ended = true;
			for (const k of SIDES) {
				this.el[k].pause();
				this._paint(k);
			}
			this._route();
			this.dispatchEvent(new Event("pause"));
			this.dispatchEvent(new Event("ended"));
			return;
		}
		this._sync();
		this._tick = this._timer.set(() => this._loop(), TICK_MS);
	}
	dispose() {
		this._timer.clear(this._tick);
		this._paused = true;
		this._starting = false;
		this._chase.clear();
		this._started.clear();
		for (const k of SIDES) this.el[k].pause();
	}
}

// --- regions: kept on T (A's clock), shown on the waveform (0 = origin, length d) ---------------------------------------------------------
// A region keeps its absolute position whatever the offset or the range: one outside the span is kept, not shown; one cut by the span is
// shown cut and keeps its saved ends while it is not edited. -> { shown: [{ start, end }] on the waveform, from: index into `regions` }
export function shownRegions(regions, origin, d) {
	const shown = [];
	const from = [];
	(regions ?? []).forEach((r, i) => {
		const start = Math.max(0, r.start - origin);
		const end = Math.min(d, r.end - origin);
		if (end - start > 1e-6) {
			shown.push({ start, end });
			from.push(i);
		}
	});
	return { shown, from };
}

// The waveform's edit (`edited`: the whole shown list after it) written back: a shown region left exactly as it was shown keeps its saved
// (uncut) ends; a new or changed one is stored at its new place; one no longer there is removed; the hidden ones stay. Sorted on T.
export function editedRegions(regions, origin, d, edited) {
	const { shown, from } = shownRegions(regions, origin, d);
	const same = (x, y) => Math.abs(x.start - y.start) < 1e-9 && Math.abs(x.end - y.end) < 1e-9;
	const hidden = (regions ?? []).filter((_, i) => !from.includes(i));
	const kept = edited.map((r) => {
		const i = shown.findIndex((s) => same(s, r));
		return i >= 0 ? regions[from[i]] : { start: r.start + origin, end: r.end + origin };
	});
	return [...hidden, ...kept].sort((x, y) => x.start - y.start).map(({ start, end }) => ({ start, end }));
}

// A side's peaks (over [0, sideDuration) of its own clock) placed on the waveform: `bins` slots over [origin, origin + d) of T, the side
// starting at `at` on T. Empty slots (outside the side) are 0: a flat line. null without audio.
export function placedPeaks(peaks, sideDuration, at, origin, d, bins = 3000) {
	if (!peaks || !peaks.length || !(sideDuration > 0) || !(d > 0)) return peaks && peaks.length === 0 ? [] : null;
	const out = new Array(bins).fill(0);
	const per = sideDuration / peaks.length;
	for (let i = 0; i < peaks.length; i++) {
		const t0 = at + i * per - origin;
		const a = Math.floor((t0 / d) * bins + 1e-9);
		const b = Math.max(a + 1, Math.ceil(((t0 + per) / d) * bins - 1e-9));
		for (let j = Math.max(0, a); j < Math.min(bins, b); j++) if (peaks[i] > out[j]) out[j] = peaks[i];
	}
	return out;
}
