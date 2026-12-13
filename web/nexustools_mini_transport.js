// Mini transport: one compact player row -- Play / pause, a seek bar, time / duration, volume, fullscreen -- over the state a waveform node
// already has from createWaveform(st, o) (nexustools_audio_timeline.js). It owns no playback state: Play is wf.toggle(), the seek bar is the
// playhead field's contract (wf.seek.seek(t) while dragging, wf.seek.end() at the release: heard like the triangle), the time is
// st.playhead, the volume is media().volume (never `muted`: playbackStep drives that). So a node switching between its full waveform and
// this row loses nothing: both read and drive the same objects. The node calls paint() from the redraw it gives createWaveform.
//
// createMiniTransport({ st, wf, media, duration, fullscreenTarget?, signal? }) -> { el, paint(), dispose() }
//   media()            the node's <audio> / <video> (or any element-shaped transport): its volume
//   duration()         the waveform's timeline length, seconds
//   fullscreenTarget() the element made fullscreen; none: no fullscreen button
import { FULLSCREEN_ICON_SVG, COLORS, iconButton, playButton, rowStyle } from "./nexustools_audio_timeline.js";
import { formatTime } from "./nexustools_ui_utils.js";

const RANGE_CSS = "height:14px;margin:0;cursor:pointer;accent-color:var(--nexustools-accent);";

export function createMiniTransport({ st, wf, media, duration, fullscreenTarget, signal }) {
	const life = new AbortController();
	const on = { signal: signal ? AbortSignal.any([signal, life.signal]) : life.signal };
	const range = (css, max, step, title) => {
		const r = document.createElement("input");
		r.type = "range";
		r.min = "0";
		r.max = String(max);
		r.step = String(step);
		r.title = title;
		r.style.cssText = RANGE_CSS + css;
		r.addEventListener("pointerdown", (e) => e.stopPropagation(), on); // never a node drag
		return r;
	};
	const el = document.createElement("div");
	el.style.cssText = rowStyle(6);
	const play = playButton("Play / pause");
	play.addEventListener("click", () => wf.toggle(), on);
	const bar = range("flex:1 1 auto;min-width:40px;", 1000, "any", "Move the playhead");
	let seeking = false;
	bar.addEventListener("input", () => {
		seeking = true;
		wf.seek.seek((Number(bar.value) / 1000) * duration());
	}, on);
	bar.addEventListener("change", () => {
		seeking = false;
		wf.seek.end();
	}, on);
	const time = document.createElement("span");
	time.style.cssText = `flex:none;color:${COLORS.dim};font-variant-numeric:tabular-nums;`;
	const volume = range("flex:none;width:56px;", 1, 0.01, "Volume (the preview only)");
	volume.addEventListener("input", () => {
		const m = media();
		if (m) m.volume = Number(volume.value);
	}, on);
	el.append(play, bar, time, volume);
	if (fullscreenTarget) {
		const full = iconButton(FULLSCREEN_ICON_SVG, "Fullscreen");
		full.addEventListener("click", () => Promise.resolve(fullscreenTarget()?.requestFullscreen?.()).catch(() => {}), on);
		el.append(full);
	}

	const paint = () => {
		const d = duration();
		play.textContent = st.playing ? "❚❚" : "▶";
		play.disabled = bar.disabled = !(d > 0);
		if (!seeking) bar.value = String(d > 0 ? (Math.min(st.playhead, d) / d) * 1000 : 0);
		time.textContent = `${formatTime(st.playhead)} / ${formatTime(d)}`;
		const m = media();
		if (m) volume.value = String(m.volume);
	};
	paint();
	return { el, paint, dispose: () => life.abort() };
}
