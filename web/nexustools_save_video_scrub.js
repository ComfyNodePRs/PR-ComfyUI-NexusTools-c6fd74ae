// Save Video - NexusTools: dragging the playhead over a <video> (pure: runs under node --test with a stand-in media element).
//
// A drag gives far more positions than a <video> can show: a frame appears only once a seek has finished, and every new currentTime cancels
// the seek in flight -- writing each pointer position starves the picture until the pointer stops. So the positions are COALESCED: one seek
// at a time, always to the latest position (a newer one waits for "seeked"), and the release seeks to its exact position last.
// With sound on, the video plays between seeks, so each position is heard briefly; it pauses while the pointer rests (holdMs). At the release
// the video takes back the play state it had before the drag.

export function createScrub(media, { audible = () => false, holdMs = 120, timer = { set: (f, ms) => setTimeout(f, ms), clear: (id) => clearTimeout(id) } } = {}) {
	let active = false;
	let wasPlaying = false;
	let target = null; // the latest position not asked for yet
	let hold = null;
	let playing = null; // the play() promise in flight: never two at once

	const seekNext = () => {
		if (target === null || media.seeking) return;
		media.currentTime = target;
		target = null;
	};
	const onSeeked = () => {
		if (active) seekNext();
	};
	const play = () => {
		if (playing || !media.paused) return;
		playing = Promise.resolve(media.play())
			.catch(() => {})
			.finally(() => (playing = null));
	};
	const rest = () => {
		hold = null;
		if (active && !media.paused) media.pause();
	};

	return {
		get active() {
			return active;
		},
		start() {
			if (active) return;
			active = true;
			wasPlaying = !media.paused;
			media.addEventListener("seeked", onSeeked);
			if (wasPlaying && !audible()) media.pause();
		},
		move(t) {
			if (!active) return;
			target = t;
			seekNext();
			if (!audible()) return rest();
			play();
			if (hold !== null) timer.clear(hold);
			hold = timer.set(rest, holdMs);
		},
		// -> resolves once the video is at `t` with its original play state asked for
		async end(t) {
			if (!active) return;
			active = false;
			if (hold !== null) timer.clear(hold);
			hold = null;
			target = null;
			media.removeEventListener("seeked", onSeeked);
			if (playing) await playing;
			media.currentTime = t; // the exact release position, even over a seek in flight
			if (wasPlaying) {
				if (media.paused) await Promise.resolve(media.play()).catch(() => {});
			} else if (!media.paused) media.pause();
		},
	};
}
