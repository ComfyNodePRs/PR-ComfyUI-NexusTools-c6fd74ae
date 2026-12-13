// NexusTools notifications: tell the user that a node has finished its work and is now waiting for them -- a short sound, or something to
// see (an outline around the node, or a message box), one or the other (Settings > NexusTools > Notifications, all
// OFF by default).
//
// A node calls notifyUserAttention(node, eventKey) (nexustools_node_header.js, which supplies the ComfyUI side) at the exact moment it
// becomes ready and waits, with a key naming THAT waiting cycle: one key notifies at most once, a new cycle has a new key. This file is the
// pure part -- the cues, the once-per-cycle rule, a node's own notification settings, the controls that edit them (the same in Settings and
// in a node panel) and how long an outline lasts -- and knows no node type: everything it does goes through the effects it is given, and a
// failing effect never reaches the caller.
//
// The global settings are the defaults. A node that has a Pause may follow them ("global", what every node does until its settings panel
// says otherwise) or have its own ("custom"), kept in ONE node property (NOTIFICATION_PROPERTY) that only exists in Custom mode. Global is
// the property's absence -- never the global values, which are read when a notification happens.

import { dropOldestOver } from "./nexustools_pause_primitives.js";

// The global custom sound: one file, in ComfyUI's user data (user/<user>/NexusTools/sounds/), replaced when another one is chosen.
export const CUSTOM_SOUND_PATH = "NexusTools/sounds/custom_notification";

// The built-in cues, synthesized (no audio file): [frequency Hz, start s, length s] per note, all under half a second and quiet.
export const NOTIFICATION_SOUNDS = Object.freeze({
	soft: { label: "Soft", wave: "sine", notes: [[660, 0, 0.4]] },
	chime: { label: "Chime", wave: "triangle", notes: [[880, 0, 0.3], [1320, 0.12, 0.35]] },
	double: { label: "Double", wave: "square", notes: [[990, 0, 0.09], [990, 0.16, 0.09]] },
});
// What the Beep Sound setting offers: the built-in cues, then the user's own file.
export const NOTIFICATION_SOUND_IDS = Object.freeze([...Object.keys(NOTIFICATION_SOUNDS), "custom"]);
const PEAK_GAIN = 0.12;
// The longest a custom sound may play.
export const CUSTOM_SOUND_MAX_SECONDS = 5;

// Every sound plays through its own output, so it can be cut: -> [the node to connect to, stop()].
function output(ctx) {
	const out = ctx.createGain();
	out.connect(ctx.destination);
	return [out, () => out.disconnect()];
}

// Schedules a built-in cue on `ctx` (an AudioContext): each note a fast attack and an exponential release. -> stop()
export function playBuiltInSound(ctx, id) {
	const sound = NOTIFICATION_SOUNDS[id] || NOTIFICATION_SOUNDS.soft;
	const [out, stop] = output(ctx);
	for (const [frequency, start, length] of sound.notes) {
		const at = ctx.currentTime + start;
		const oscillator = ctx.createOscillator();
		const gain = ctx.createGain();
		oscillator.type = sound.wave;
		oscillator.frequency.value = frequency;
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, at + 0.01);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
		oscillator.connect(gain).connect(out);
		oscillator.start(at);
		oscillator.stop(at + length);
	}
	return stop;
}

// Plays a decoded custom sound, cut after CUSTOM_SOUND_MAX_SECONDS. -> stop()
export function playBuffer(ctx, buffer) {
	const [out, stop] = output(ctx);
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	source.connect(out);
	source.start();
	source.stop(ctx.currentTime + CUSTOM_SOUND_MAX_SECONDS);
	return stop;
}

// --- what a notification may do -----------------------------------------------------------------------------------------------------------
// ONE channel at a time: a sound (Beep) or something to see (Beep Visual), never both. A configuration that has both on (older settings or
// workflows) is read as Beep alone.
export function oneChannel({ beep, visual, ...rest }) {
	return { ...rest, beep: !!beep, visual: !!visual && !beep };
}

// The visual effects. The three outlines (with the ComfyUI toast when their workflow is on screen; its tab alone otherwise) last until the user works in the node's workflow again (a press on
// its canvas or one of its nodes) -- or, for Blink 10 Seconds, 10 seconds at most. Center Alert is a message box in the middle of ComfyUI.
export const NOTIFICATION_EFFECTS = Object.freeze({
	blink_click: "Blink Until Click",
	blink_10s: "Blink 10 Seconds",
	fixed_click: "Fixed Until Click",
	center: "Center Alert",
});
// The effects of earlier versions, read as their closest new one (and written as it at the next save).
const OLD_EFFECTS = Object.freeze({ blink: "blink_click", contour_blink: "blink_click", fixed: "fixed_click", fixed_color: "fixed_click", alert: "center", windows_alert: "center" });
export const DEFAULT_EFFECT = "blink_click";
export function normalizeEffect(value) {
	return Object.hasOwn(NOTIFICATION_EFFECTS, value) ? value : OLD_EFFECTS[value] || DEFAULT_EFFECT;
}
export const BLINK_10S_MS = 10000;
export const BLINK_PHASE_MS = 500; // on, then off: a readable blink, not a flicker

// A small fixed palette, stored by key. No red (an error) and no green (a node at work); a stored key that is not here reads as teal.
export const NOTIFICATION_COLORS = Object.freeze({
	teal: { label: "Teal", hex: "#14B8A6" },
	cyan: { label: "Cyan", hex: "#22D3EE" },
	blue: { label: "Blue", hex: "#3B82F6" },
	amber: { label: "Amber", hex: "#F59E0B" },
	purple: { label: "Purple", hex: "#A855F7" },
});
export const DEFAULT_ALERT_MESSAGE = "{node} is waiting for your input.";

// An Alert Message with {node} replaced by the node's title (the one placeholder there is).
export function alertMessageFor(template, node) {
	return (typeof template === "string" && template.trim() ? template : DEFAULT_ALERT_MESSAGE).replaceAll("{node}", node.title || node.type);
}

// --- a node's own notification settings -----------------------------------------------------------------------------------------------------
export const NOTIFICATION_PROPERTY = "nexustoolsNotifications";
// A node's own custom sound: a file of its own in ComfyUI's user data, stored once under a new name and never overwritten -- a copy of the
// node keeps playing it, and another file chosen later is another name. The node keeps only { ref, name } (the stored name and the file's).
export const NODE_SOUNDS_DIR = "NexusTools/sounds/nodes";
const SOUND_REF = /^[a-z0-9]{8,40}$/;
const readCustomSound = (value) => (value && typeof value.ref === "string" && SOUND_REF.test(value.ref) && typeof value.name === "string" ? { ref: value.ref, name: value.name } : null);

// what Custom starts from, and what a Custom node saved before a field existed reads it as
const CUSTOM_START = Object.freeze({ beep: false, sound: "soft", customSound: null, visual: false, visualEffect: DEFAULT_EFFECT, visualColor: "teal", alertMessage: DEFAULT_ALERT_MESSAGE });
const pick = (value, allowed, fallback) => (Object.hasOwn(allowed, value) ? value : fallback);

// The node's settings as an editable draft: { mode, beep, sound, customSound, visual, visualEffect, visualColor, alertMessage } (in Global
// mode the others are only what Custom would start from).
export function readNodeNotifications(properties) {
	const own = properties && properties[NOTIFICATION_PROPERTY];
	if (!own || own.mode !== "custom") return { mode: "global", ...CUSTOM_START };
	return {
		mode: "custom",
		...oneChannel({ beep: own.beep === true, visual: own.visual === true }),
		sound: NOTIFICATION_SOUND_IDS.includes(own.sound) ? own.sound : CUSTOM_START.sound,
		customSound: readCustomSound(own.customSound),
		visualEffect: normalizeEffect(own.visualEffect),
		visualColor: pick(own.visualColor, NOTIFICATION_COLORS, CUSTOM_START.visualColor),
		alertMessage: typeof own.alertMessage === "string" && own.alertMessage.trim() ? own.alertMessage : CUSTOM_START.alertMessage,
	};
}

// Stores the draft's choice, nothing more: Custom as the property (validated), Global as no property at all.
export function writeNodeNotifications(properties, draft) {
	if (draft.mode !== "custom") return void delete properties[NOTIFICATION_PROPERTY];
	properties[NOTIFICATION_PROPERTY] = readNodeNotifications({ [NOTIFICATION_PROPERTY]: { ...draft, mode: "custom" } });
}

// At a panel's Save, before writeNodeNotifications: a file chosen in the panel (customSound: { name, file }, a draft in memory) that the node
// will play is stored now, once, by store(file) -> { ref, name }. One chosen but not used is never stored (readCustomSound drops it).
export async function storeChosenSound(draft, store) {
	if (draft.customSound?.file && draft.mode === "custom" && draft.beep && draft.sound === "custom") draft.customSound = await store(draft.customSound.file);
}

// What a notification of this node uses: its own settings in Custom mode, else `global` as it is now (one channel either way). A Custom node
// on Custom sound without a file of its own (saved before nodes had one) plays the global custom sound, as it did then.
export function effectiveNotificationSettings(properties, global) {
	const { mode, ...own } = readNodeNotifications(properties);
	return oneChannel(mode === "custom" ? own : { ...global, customSound: null });
}

// --- choosing an audio file -------------------------------------------------------------------------------------------------------------
export const SOUND_FILE_TYPES = ".wav,.mp3,.flac,.ogg,audio/wav,audio/x-wav,audio/mpeg,audio/flac,audio/ogg";

// The browser's file picker for one sound -> the File, or null when it was cancelled.
export function pickSoundFile() {
	return new Promise((resolve) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = SOUND_FILE_TYPES;
		input.addEventListener("cancel", () => resolve(null));
		input.addEventListener("change", () => resolve((input.files && input.files[0]) || null));
		input.click();
	});
}

// Whether the browser can play the file (decoded, not judged by its extension).
export async function isPlayableSound(file) {
	try {
		await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await file.arrayBuffer());
		return true;
	} catch (e) {
		return false;
	}
}

// --- the controls, the same in Settings > NexusTools and in a node settings panel ---------------------------------------------------------
//     Notifications  [Global | Custom]       (node panels only)
//     Beep           [x]                      Beep and Beep Visual: one or the other
//     Beep Sound     [menu] [▶]               (when Beep is on)
//                    📁 file name              (Custom sound: click it to choose another file)
//     Beep Visual    [x]
//     Visual Effect  [menu]                   (when Beep Visual is on)
//     Visual Color   ■ ■ ■ ■ ■                | Alert Message [text] (Center Alert)
// `draft`: { beep, sound, customSound, visual, visualEffect, visualColor, alertMessage } (+ mode in a node panel). host:
//   field(parent, label, control)                   one labelled row, laid out by the host
//   select(values, labels, value, onChange)         a menu in the host's style
//   preview(draft)                                  plays the draft's Beep Sound
//   chooseCustomSound(file) -> { name, ... }        a playable file, as the draft keeps it (throws when it cannot)
//   customSoundName(draft) -> "" | name             the custom file the draft would play
//   reportError(message)
//   onChange(draft)                                 after every change (Settings stores at once; a panel saves later)
//   withMode                                        show the Global | Custom choice (node panels)
// -> render(), which shows the draft again (after the panel replaced it).
export function notificationControls(parent, draft, host) {
	const { field, select, preview, chooseCustomSound, customSoundName, reportError, onChange = () => {}, withMode = false } = host;
	const changed = () => {
		render();
		onChange(draft);
	};
	const labels = (table) => Object.fromEntries(Object.entries(table).map(([key, value]) => [key, typeof value === "string" ? value : value.label]));
	const row = (container, label, control) => {
		const box = document.createElement("div");
		container.appendChild(box);
		field(box, label, control);
		return box;
	};
	const show = (element, visible) => (element.style.display = visible ? "" : "none");
	const checkbox = (key, other) => {
		const input = document.createElement("input");
		input.type = "checkbox";
		input.style.cssText = "margin:0;cursor:pointer;";
		input.addEventListener("change", () => {
			draft[key] = input.checked;
			if (input.checked) draft[other] = false; // one channel at a time
			changed();
		});
		return input;
	};

	let mode = null;
	const summary = document.createElement("div");
	const body = document.createElement("div");
	if (withMode) {
		mode = select(["global", "custom"], { global: "Global", custom: "Custom" }, draft.mode, (value) => {
			draft.mode = value;
			changed();
		});
		mode.style.width = "140px";
		field(parent, "Notifications", mode);
		summary.style.cssText = "margin:0;color:#8b919a;font-size:11px;line-height:1.35;";
		summary.textContent = "Uses the global NexusTools notification settings (Settings › NexusTools › Notifications).";
		parent.appendChild(summary);
	}
	parent.appendChild(body);

	const beep = checkbox("beep", "visual");
	const beepRow = row(body, "Beep", beep);
	// Beep Sound: choosing Custom sound asks for a file at once; Cancel or an unplayable file leaves the choice as it was
	const choose = async () => {
		const file = await pickSoundFile();
		if (!file) return render();
		if (!(await isPlayableSound(file))) {
			reportError(`${file.name} is not an audio file this browser can play. The previous sound is kept.`);
			return render();
		}
		try {
			draft.customSound = await chooseCustomSound(file);
		} catch (e) {
			reportError(`${file.name} could not be saved: ${e.message || e}. The previous sound is kept.`);
			return render();
		}
		draft.sound = "custom";
		changed();
	};
	const sound = select(NOTIFICATION_SOUND_IDS, { ...labels(NOTIFICATION_SOUNDS), custom: "Custom sound" }, draft.sound, (value) => {
		if (value !== "custom") {
			draft.sound = value;
			return changed();
		}
		choose();
	});
	sound.style.width = "140px";
	const play = document.createElement("button");
	play.type = "button";
	play.textContent = "▶";
	play.title = "Preview this sound";
	play.style.cssText = "width:26px;height:26px;padding:0;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;cursor:pointer;";
	play.addEventListener("click", () => preview(draft));
	const soundLine = document.createElement("span");
	soundLine.style.cssText = "display:flex;align-items:center;gap:5px;";
	soundLine.append(sound, play);
	const soundRow = row(body, "Beep Sound", soundLine);
	const file = document.createElement("button");
	file.type = "button";
	file.title = "Choose another WAV, MP3, FLAC or OGG file";
	file.style.cssText = "display:flex;align-items:center;gap:5px;width:fit-content;max-width:240px;margin:-2px 0 6px auto;padding:0;border:0;background:transparent;color:#8b919a;font-size:11px;cursor:pointer;";
	const fileIcon = document.createElement("span");
	fileIcon.className = "icon-[lucide--folder]";
	const fileText = document.createElement("span");
	fileText.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-decoration:underline dotted;";
	file.append(fileIcon, fileText);
	file.addEventListener("click", choose);
	body.appendChild(file);

	const visual = checkbox("visual", "beep");
	const visualRow = row(body, "Beep Visual", visual);
	const effect = select(Object.keys(NOTIFICATION_EFFECTS), NOTIFICATION_EFFECTS, draft.visualEffect, (value) => {
		draft.visualEffect = value;
		changed();
	});
	effect.style.width = "160px";
	const effectRow = row(body, "Visual Effect", effect);
	// the colors as swatches: one square each, the chosen one outlined; the name is only the tooltip. Spans, not buttons: a host row may be a
	// <label>, which would hand a click on its text to the first button inside it.
	const swatches = document.createElement("span");
	swatches.setAttribute("role", "radiogroup");
	swatches.setAttribute("aria-label", "Visual Color");
	swatches.style.cssText = "display:flex;gap:6px;";
	const squares = Object.entries(NOTIFICATION_COLORS).map(([key, { label, hex }]) => {
		const square = document.createElement("span");
		square.dataset.color = key;
		square.title = label;
		square.tabIndex = 0;
		square.setAttribute("role", "radio");
		square.setAttribute("aria-label", label);
		square.style.cssText = `display:inline-block;width:18px;height:18px;border-radius:4px;background:${hex};cursor:pointer;`;
		const choose = (e) => {
			e.preventDefault();
			draft.visualColor = key;
			changed();
		};
		square.addEventListener("click", choose);
		square.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && choose(e));
		swatches.appendChild(square);
		return square;
	});
	const colorRow = row(body, "Visual Color", swatches);
	const message = document.createElement("input");
	message.type = "text";
	message.title = "{node} is replaced by the node's name";
	message.style.cssText = "box-sizing:border-box;width:220px;height:26px;padding:0 6px;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font-size:12px;";
	message.addEventListener("change", () => {
		draft.alertMessage = message.value.trim() ? message.value : DEFAULT_ALERT_MESSAGE;
		changed();
	});
	const messageRow = row(body, "Alert Message", message);

	function render() {
		const custom = !withMode || draft.mode === "custom";
		if (mode) mode.value = draft.mode;
		show(summary, withMode && !custom);
		show(body, custom);
		beep.checked = draft.beep;
		visual.checked = draft.visual;
		sound.value = draft.sound;
		show(soundRow, draft.beep);
		fileText.textContent = customSoundName(draft) || "No custom sound configured — choose file";
		show(file, draft.beep && draft.sound === "custom");
		effect.value = draft.visualEffect;
		show(effectRow, draft.visual);
		show(colorRow, draft.visual && draft.visualEffect !== "center");
		show(messageRow, draft.visual && draft.visualEffect === "center");
		for (const square of squares) {
			const chosen = square.dataset.color === draft.visualColor;
			square.setAttribute("aria-checked", String(chosen));
			square.style.outline = chosen ? "2px solid #e6e6e6" : "none";
			square.style.outlineOffset = "2px";
		}
		message.value = draft.alertMessage;
	}
	render();
	return render;
}

// --- how long a visual notification lasts ----------------------------------------------------------------------------------------------
// The alerts in progress, by workflow (any object naming one) and node. One alert is shown where its workflow is: an outline on its node
// while that workflow is on screen (lit), on its workflow tab while another one is (litTabs) -- the same alert, same start, same phase.
// It lasts until the user works in that workflow again (dismissWorkflow) -- Blink 10 Seconds at most BLINK_10S_MS from the Pause -- or
// the workflow is closed (forget). Both Blinks blink and Fixed does not, whatever the system's reduced-motion preference: the effect is the
// user's explicit choice in the menu, and it says what happens.
export function createAttentionRegistry() {
	const entries = new Set(); // { workflow, node, color, blink, started, until } (one per workflow and node: a new cycle replaces the old one)
	const remove = (keep) => {
		let any = false;
		for (const entry of entries) if (!keep(entry) && entries.delete(entry)) any = true;
		return any;
	};
	const on = (e, now) => now < e.until && (!e.blink || Math.floor((now - e.started) / BLINK_PHASE_MS) % 2 === 0);
	return {
		start(workflow, node, { effect, color }, now) {
			remove((e) => e.workflow !== workflow || e.node !== String(node));
			entries.add({
				workflow,
				node: String(node),
				color,
				blink: effect !== "fixed_click",
				started: now,
				until: effect === "blink_10s" ? now + BLINK_10S_MS : Infinity,
			});
		},
		// The user worked in `workflow`: its alerts end. -> whether any did.
		dismissWorkflow: (workflow) => remove((e) => e.workflow !== workflow),
		// Ends the alerts whose time is up. -> whether any did.
		expire: (now) => remove((e) => now < e.until),
		// Ends the alerts of the workflows that are not open any more. -> whether any did.
		forget: (isOpen) => remove((e) => isOpen(e.workflow)),
		// The outlines of `workflow` drawn at `now`: [{ node, color }] (a blinking one is on for BLINK_PHASE_MS from its start, then off as long).
		lit(workflow, now) {
			return [...entries].filter((e) => e.workflow === workflow && on(e, now)).map(({ node, color }) => ({ node, color }));
		},
		// The workflow tabs lit at `now` while `active` is on screen: [{ workflow, color }], one per other workflow with an alert lit.
		litTabs(active, now) {
			const tabs = new Map();
			for (const e of entries) if (e.workflow !== active && !tabs.has(e.workflow) && on(e, now)) tabs.set(e.workflow, e.color);
			return [...tabs].map(([workflow, color]) => ({ workflow, color }));
		},
		get size() {
			return entries.size;
		},
	};
}

// effects: settings(node) -> { beep, sound, customSound, visual, visualEffect, visualColor, alertMessage } for that node; playSound(sound,
// customSound) (may return a promise); startAttention(node, { effect, color, message }, workflow). -> notify(node, eventKey, workflow) -> true
// when this call notified. Never throws. `node` is what the event says of the node -- { type, title, properties } is enough -- not
// necessarily one on screen; `workflow` is the tab it belongs to (default: the one on screen).
export function createNotifier({ settings, playSound, startAttention }) {
	const seen = new Set(); // the waiting cycles already notified (or seen while notifications were off)
	const attempt = (effect) => {
		try {
			Promise.resolve(effect()).catch(() => {});
		} catch (e) {
			// an effect that fails (a blocked sound, a toast service that is not up) is just skipped
		}
	};
	return function notify(node, eventKey, workflow) {
		try {
			if (!node || eventKey == null || seen.has(eventKey)) return false;
			seen.add(eventKey);
			dropOldestOver(seen, 64);
			const { beep, sound, customSound, visual, visualEffect, visualColor, alertMessage } = oneChannel(settings(node));
			if (beep) attempt(() => playSound(sound, customSound));
			if (visual) {
				const effect = normalizeEffect(visualEffect);
				const message = effect === "center" ? alertMessageFor(alertMessage, node) : `${node.title || node.type} is waiting for your input.`;
				attempt(() => startAttention(node, { effect, color: pick(visualColor, NOTIFICATION_COLORS, "teal"), message }, workflow));
			}
			return !!(beep || visual);
		} catch (e) {
			return false;
		}
	};
}
