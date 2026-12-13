// Speaker Diarization local settings panel (Speaker local settings, Phases 4 and 7): the ⚙ panel of ONE Speaker, opened beside it.
//
// Opening snapshots the node (its size, its minimum height) and holds the workflow's change tracking (effects.beginEdit) for as long as the
// panel is open. Every control changes a DRAFT and PREVIEWS it on this Speaker only -- its colors, its lane heights, and its size, which
// follows the lane heights -- without writing node.properties. Nothing of the preview can mark the workflow modified or become an undo step.
// Minimum Region Duration has no preview: it changes the diarization RESULT, which only the next Speaker execution can produce, so editing
// it changes the draft and nothing on the node (the regions on screen are never trimmed to fake one).
//
//   Save             writes the draft to THIS node (writeSpeakerSettings) and the settings that reach the prompt into their widgets
//                    (effects.applyExecutionSettings: the Minimum Region Duration becomes the min_duration_on_ms input), keeps the previewed
//                    look and size (grown if it is still below the minimum), then releases the change tracking (effects.endEdit): the
//                    workflow sees ONE change, and the next Run / Regenerate executes the Speaker with the new value.
//                    After a Factory reset it also sets this Speaker's Pause | Pass to Pause (explicitly stored, for its next execution;
//                    the result already on screen and its checkpoints are untouched).
//   Save as default  the same Save, then replaces node_defaults of the defaults profile (never its legacy_migration_defaults): Speakers that
//                    exist keep their own settings, new ones start from the new defaults.
//   Cancel           any other way the panel closes (×, Escape, a press or a wheel outside it, ?, the node going away): the node's saved
//                    look and its exact original size come back, node.properties is untouched, and releasing the tracking records nothing.
//
// createSpeakerSettingsSession is DOM-free (node --test); openSpeakerSettingsPanel builds the panel with plain DOM.

import { CONTINUE_LIMIT_LABELS, CONTINUE_LIMIT_VALUES } from "./nexustools_continue_policy.js";
import { REGENERATE_SCOPE_LABELS, REGENERATE_SCOPE_VALUES } from "./nexustools_regenerate_policy.js";
import { notificationControls, readNodeNotifications, writeNodeNotifications } from "./nexustools_notifications.js";
import { colorSwatch } from "./nexustools_color_picker.js";
import { ACCENT, createSettingsPanelHost, el } from "./nexustools_settings_panel.js";
import { BUTTON_COLOR_KEYS, DEFAULT_SPEAKER_SETTINGS, LANE_GAP_RANGE, LANE_HEIGHT_EDIT_MIN, LANE_HEIGHT_RANGES, MINIMUM_REGION_DURATION_RANGE, STEM_COLOR_KEYS, normalizeSpeakerSettings, readSpeakerSettings, speakerSettingsSupported, typedLaneHeight, validateMinimumRegionDuration, writeSpeakerSettings } from "./nexustools_speaker_settings.js";

export const FUTURE_VERSION_MESSAGE = "These settings were saved by a newer version of NexusTools and cannot be changed here.";

// What each Regenerate Scope does, in one line (nexustools_regenerate_policy.js: regeneratePath; the Help has the details).
export const REGENERATE_SCOPE_HINTS = Object.freeze({
	automatic: "In a group: reruns only that group from its captured audio. Otherwise: the whole workflow.",
	workflow: "Always reruns the whole workflow.",
	group: "Reruns only this Speaker's group from its captured audio, or stops with a message. Never the whole workflow.",
});

export const MINIMUM_REGION_HINT = "Removes detected speaker regions shorter than this duration. 0 disables filtering. Applied at the next run.";
// What the Continue limit is: an audio LENGTH (the longest paused result kept for Continue), not a time the result is kept for.
export const CONTINUE_LIMIT_HINT = "Maximum paused audio length stored for Continue. Longer audio still runs normally, but Continue is unavailable.";

// The Minimum Region Duration slider covers the usual values in 10 ms steps; any other valid value (up to MINIMUM_REGION_DURATION_RANGE) is
// typed in the number field beside it, and the slider then rests at its nearest end.
export const MINIMUM_REGION_SLIDER_MAX = 500;
export const minimumRegionSliderPosition = (value) => Math.min(value, MINIMUM_REGION_SLIDER_MAX);

// The Waveform Gap typed in its number field: a whole number of pixels inside LANE_GAP_RANGE, else null (nothing changes until it is one).
export function typedLaneGap(text) {
	const value = typeof text === "string" && text.trim() !== "" ? Number(text) : NaN;
	return Number.isInteger(value) && value >= LANE_GAP_RANGE[0] && value <= LANE_GAP_RANGE[1] ? value : null;
}

// A lane-height slider covers the usual heights; any larger valid height is typed in the number field beside it.
export const LANE_SLIDER_MAX = 200;

// Where `lane`'s height slider rests for `value`: the value itself, or the slider's nearest end for a height outside it -- above
// LANE_SLIDER_MAX, or an older stored height below the edit minimum. The setting keeps the real value either way.
export function sliderPosition(lane, value) {
	return Math.max(LANE_HEIGHT_EDIT_MIN[lane], Math.min(value, LANE_SLIDER_MAX));
}

function setNodeSize(node, size) {
	if (typeof node.setSize === "function") node.setSize(size);
	else node.size = size;
}

// A node shorter than its (new) true minimum grows to it; a taller one is never shrunk. The minimum is a constant of the settings, so
// repeating a Save cannot feed itself.
export function growNodeToMinimum(node) {
	if (!node.size || typeof node.computeSize !== "function") return;
	const min = node.computeSize();
	if (!min || !(node.size[1] < min[1])) return;
	setNodeSize(node, [node.size[0], min[1]]);
}

// The height a node previewing lane heights with minimum `min` shows: its original height moved by exactly as much as the minimum moved, so
// the lanes grow or shrink by what was changed and any room the user added by hand stays; never below the new minimum. Unchanged lane
// heights keep the original height.
export function previewHeight(original, min) {
	return min === original.min ? original.height : Math.max(min, original.height + min - original.min);
}

// One panel session for `node`. effects: applyAppearance(node, settings?) restyles it (for `settings`, default: its saved ones);
// previewGate(node, gate) shows its Pause | Pass as `gate` without storing it (null: its own again); saveGate(node, gate) stores it;
// applyExecutionSettings(node) writes its SAVED settings that reach the prompt into their widgets (Save only); beginEdit() -> edit /
// endEdit(edit) hold and release the workflow's change tracking; nodeDefaults() -> a fresh copy of the Speaker defaults of the active
// defaults profile (the built-in ones when there is none); saveDefaults(settings) -> { ok, error? } stores them.
// The node's notification settings (nexustools_notifications.js, their own node property) are edited in the same session: `notifications` is
// their draft, saved with the rest; Reset and Factory reset give it back to the global settings, as a new Speaker has.
export function createSpeakerSettingsSession(node, { applyAppearance, previewGate, saveGate, applyExecutionSettings, beginEdit, endEdit, nodeDefaults, saveDefaults }) {
	const supported = speakerSettingsSupported(node.properties);
	const draft = readSpeakerSettings(node.properties);
	const notifications = readNodeNotifications(node.properties);
	const original = { size: [node.size[0], node.size[1]], height: node.size[1], min: node.computeSize()[1] };
	// what previews start from: the node as it was opened, or -- after a Factory reset -- its normal size (Cancel always uses `original`)
	let base = { width: original.size[0], height: original.height, min: original.min };
	let gate = null; // the Pause | Pass Save gives this node: "pause" after a Factory reset, else null (its own is kept)
	let finished = false;
	const edit = beginEdit();

	function finish() {
		finished = true;
		endEdit(edit);
	}

	// Shows the draft on the node (normalized: a half-typed height shows its nearest valid value), without saving anything.
	function preview() {
		if (finished || !supported) return;
		applyAppearance(node, normalizeSpeakerSettings(draft));
		previewGate(node, gate);
		const height = previewHeight(base, node.computeSize()[1]);
		if (node.size[0] !== base.width || node.size[1] !== height) setNodeSize(node, [base.width, height]);
	}

	// Reset: the draft becomes the CURRENT saved defaults (those a new Speaker would get) and is previewed. Nothing is saved.
	function reset() {
		if (finished || !supported) return;
		Object.assign(draft, nodeDefaults());
		Object.assign(notifications, readNodeNotifications(undefined));
		gate = null;
		preview();
	}

	// Factory reset: the draft becomes the built-in factory settings and is previewed on the node at its normal size (its computeSize).
	// Its Pause | Pass previews Pause, the factory gate. Nothing is saved: Save keeps it all, Cancel brings the original size and gate back.
	function factoryReset() {
		if (finished || !supported) return;
		Object.assign(draft, normalizeSpeakerSettings(undefined));
		Object.assign(notifications, readNodeNotifications(undefined));
		gate = "pause";
		applyAppearance(node, normalizeSpeakerSettings(draft)); // the factory lane heights first: the normal size is measured with them
		const [width, height] = node.computeSize();
		base = { width, height, min: height };
		preview();
	}

	function cancel() {
		if (finished) return;
		applyAppearance(node);
		previewGate(node, null);
		if (node.size[0] !== original.size[0] || node.size[1] !== original.size[1]) setNodeSize(node, [...original.size]);
		finish();
	}

	function save() {
		if (finished) return { ok: false, error: "This panel is closed." };
		if (!writeSpeakerSettings(node.properties, draft)) return { ok: false, error: FUTURE_VERSION_MESSAGE };
		writeNodeNotifications(node.properties, notifications);
		if (gate) saveGate(node, gate);
		applyExecutionSettings(node);
		applyAppearance(node);
		growNodeToMinimum(node);
		finish();
		return { ok: true };
	}

	async function saveAsDefault() {
		const local = save();
		if (!local.ok) return local;
		let result;
		try {
			result = await saveDefaults(readSpeakerSettings(node.properties));
		} catch (e) {
			result = { ok: false, error: String((e && e.message) || e) };
		}
		return result.ok ? { ok: true } : { ok: true, defaultsError: result.error };
	}

	return { supported, draft, notifications, original, preview, reset, factoryReset, cancel, save, saveAsDefault, isFinished: () => finished };
}


// --- the panel -----------------------------------------------------------------------------------------------------------------------------
const panels = createSettingsPanelHost();

// Closes `node`'s panel, if it is open, as a Cancel (the node is going away, or Help is being opened).
export function closeSpeakerSettingsPanel(node) {
	panels.closeSettingsPanel(node);
}

const FONT = "'Segoe UI', system-ui, sans-serif";
const CONTROL_CSS = `box-sizing:border-box;height:24px;margin:0;border:1px solid #3d4148;border-radius:4px;background:#26282c;color:#e6e6e6;font:12px ${FONT};outline:none;`;

function select(values, labels, value, onChange) {
	const s = el("select", CONTROL_CSS + "width:100%;padding:0 4px;cursor:pointer;");
	for (const v of values) {
		const o = el("option", "", labels[v]);
		o.value = String(v);
		s.appendChild(o);
	}
	s.value = String(value);
	s.addEventListener("change", () => onChange(s.value));
	return s;
}

// Opens the panel of `node` beside it. `anchor` is its ⚙: a second click on it closes the panel. Opening another Speaker's panel cancels this one.
// effects: those of createSpeakerSettingsSession, plus nodeRect(node) -> the node's client rectangle and notifications, the options of its
// Notifications controls (optional; nexustools_notifications.js notificationControls).
export function openSpeakerSettingsPanel(node, anchor, effects) {
	const shell = panels.openSettingsPanel({ node, anchor, title: "Speaker Settings", width: 390, marker: "nexustoolsSettingsPanel" });
	if (!shell) return;

	const session = createSpeakerSettingsSession(node, effects);
	const { draft } = session;
	const { panel, body, message, section, close } = shell;
	body.style.overscrollBehavior = "contain"; // a scroll that reaches the end of the settings never scrolls the page
	const controls = [];
	const field = (parent, label, control, suffix) => {
		const r = el("label", "display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;min-height:24px;margin:0 0 4px;");
		r.appendChild(el("span", "color:#b9bec6;white-space:nowrap;", label));
		const right = el("span", "display:flex;align-items:center;gap:5px;");
		right.appendChild(control);
		if (suffix) right.appendChild(el("span", "color:#7f8690;font-size:11px;", suffix));
		r.appendChild(right);
		parent.appendChild(r);
		controls.push(control);
	};
	const changed = () => session.preview();

	// Minimum Region Duration: a slider over the usual values and a number field for any valid value, kept in step like the lane heights. It
	// changes the draft only -- no preview (see the header): the value is used from the next Speaker execution after Save.
	const diarization = section("Diarization");
	const minSlider = el("input", `width:92px;margin:0;accent-color:${ACCENT};cursor:pointer;`);
	minSlider.type = "range";
	minSlider.min = String(MINIMUM_REGION_DURATION_RANGE[0]);
	minSlider.max = String(MINIMUM_REGION_SLIDER_MAX);
	minSlider.step = "10";
	const minNumber = el("input", CONTROL_CSS + "width:52px;padding:0 5px;text-align:right;font-variant-numeric:tabular-nums;");
	minNumber.type = "number";
	minNumber.min = String(MINIMUM_REGION_DURATION_RANGE[0]);
	minNumber.max = String(MINIMUM_REGION_DURATION_RANGE[1]);
	minNumber.step = "1";
	const showMinimum = (value) => {
		minNumber.value = String(value);
		minNumber.style.borderColor = "";
		minSlider.value = String(minimumRegionSliderPosition(value));
	};
	minSlider.addEventListener("input", () => {
		draft.diarization.minimum_region_duration_ms = Number(minSlider.value);
		showMinimum(draft.diarization.minimum_region_duration_ms);
	});
	minNumber.addEventListener("input", () => {
		// a half-typed or invalid number changes nothing until it is a whole number of milliseconds in range
		const value = validateMinimumRegionDuration(minNumber.value, null);
		minNumber.style.borderColor = value === null ? "#b85450" : "";
		if (value === null) return;
		draft.diarization.minimum_region_duration_ms = value;
		minSlider.value = String(minimumRegionSliderPosition(value));
	});
	minNumber.addEventListener("change", () => showMinimum(draft.diarization.minimum_region_duration_ms));
	const minBoth = el("span", "display:flex;align-items:center;gap:6px;");
	minBoth.appendChild(minSlider);
	minBoth.appendChild(minNumber);
	field(diarization, "Minimum Region Duration", minBoth, "ms");
	controls.push(minSlider, minNumber);
	diarization.appendChild(el("div", "margin:0 0 2px;color:#8b919a;font-size:11px;line-height:1.35;", MINIMUM_REGION_HINT));

	const regenerate = section("Regenerate");
	const hint = el("div", "margin:4px 0 0;color:#8b919a;font-size:11px;line-height:1.35;");
	const scope = select(REGENERATE_SCOPE_VALUES, REGENERATE_SCOPE_LABELS, draft.regenerate.scope, (v) => {
		draft.regenerate.scope = v;
		hint.textContent = REGENERATE_SCOPE_HINTS[v];
	});
	controls.push(scope);
	regenerate.appendChild(scope);
	regenerate.appendChild(hint);

	const cont = section("Continue");
	const limit = select(CONTINUE_LIMIT_VALUES, CONTINUE_LIMIT_LABELS, draft.continue.checkpoint_limit_minutes, (v) => (draft.continue.checkpoint_limit_minutes = Number(v)));
	limit.style.width = "120px";
	field(cont, "Maximum audio duration", limit);
	cont.appendChild(el("div", "margin:0;color:#8b919a;font-size:11px;line-height:1.35;", CONTINUE_LIMIT_HINT));

	const gates = section("Pause | Pass");
	const newNode = select(["pause", "pass"], { pause: "Pause", pass: "Pass" }, draft.new_node.gate, (v) => (draft.new_node.gate = v));
	newNode.style.width = "120px";
	field(gates, "New node behavior", newNode);

	// when this Speaker stops at its Pause: the global notification settings, or its own
	const renderNotifications = notificationControls(section("Notifications"), session.notifications, { field, select, ...effects.notifications });

	// one compact color swatch for every color of the panel (speaker lanes and buttons alike)
	const swatch = (title, defaultColor, set) => {
		const input = colorSwatch({ title, defaultColor });
		input.addEventListener("input", () => {
			set(input.value);
			changed();
		});
		return input;
	};

	// one row per lane color, like the button colors: the four speakers, then the vocals / non_vocals waveforms
	const waveform = section("Waveform");
	const colors = draft.waveform.speaker_colors.map((color, i) => {
		const input = swatch(`Speaker ${i + 1}`, DEFAULT_SPEAKER_SETTINGS.waveform.speaker_colors[i], (value) => (draft.waveform.speaker_colors[i] = value));
		field(waveform, `Speaker ${i + 1}`, input);
		return input;
	});
	const STEM_LABELS = { vocals: "Vocals", non_vocals: "Non-vocals" };
	const stemColors = STEM_COLOR_KEYS.map((key) => {
		const input = swatch(`${STEM_LABELS[key]} waveform`, DEFAULT_SPEAKER_SETTINGS.waveform.stem_colors[key], (value) => (draft.waveform.stem_colors[key] = value));
		field(waveform, STEM_LABELS[key], input);
		return { key, input };
	});

	// Each lane height: a slider over the usual range and a number field for any height the user may enter (LANE_HEIGHT_EDIT_MIN up to the
	// stored maximum), kept in step. The number field is the real value: outside the slider's range (a height above LANE_SLIDER_MAX, or an
	// older stored height below the edit minimum, kept until the user changes it) the slider only rests at its end. A half-typed number
	// changes nothing until it is a height the user may enter; leaving the field shows the height in effect again.
	// the colors above, the sizes below: a little room and a faint rule between the two groups
	waveform.appendChild(el("div", "height:1px;margin:9px 0 10px;background:#26292e;"));
	const lanes = [["speaker", "Speaker lanes"], ["vocals", "Vocals lane"], ["non_vocals", "Non-vocals lane"]].map(([lane, label]) => {
		const slider = el("input", `width:92px;margin:0;accent-color:${ACCENT};cursor:pointer;`);
		slider.type = "range";
		slider.min = String(LANE_HEIGHT_EDIT_MIN[lane]);
		slider.max = String(LANE_SLIDER_MAX);
		slider.step = "1";
		const number = el("input", CONTROL_CSS + "width:52px;padding:0 5px;text-align:right;font-variant-numeric:tabular-nums;");
		number.type = "number";
		number.min = String(LANE_HEIGHT_EDIT_MIN[lane]);
		number.max = String(LANE_HEIGHT_RANGES[lane][1]);
		number.step = "1";
		const show = (value) => {
			number.value = String(value);
			number.style.borderColor = "";
			slider.value = String(sliderPosition(lane, value));
		};
		const set = (value) => {
			draft.waveform.lane_heights[lane] = value;
			changed();
		};
		slider.addEventListener("input", () => {
			show(Number(slider.value));
			set(Number(slider.value));
		});
		number.addEventListener("input", () => {
			const value = typedLaneHeight(lane, number.value);
			number.style.borderColor = value === null ? "#b85450" : "";
			if (value === null) return;
			slider.value = String(sliderPosition(lane, value));
			set(value);
		});
		number.addEventListener("change", () => show(draft.waveform.lane_heights[lane]));
		const both = el("span", "display:flex;align-items:center;gap:6px;");
		both.appendChild(slider);
		both.appendChild(number);
		field(waveform, label, both, "px");
		controls.push(slider, number);
		return { lane, show };
	});

	// Waveform Gap: the space between two lanes, previewed like the lane heights (the node grows or shrinks with it while previewing)
	const gapSlider = el("input", `width:92px;margin:0;accent-color:${ACCENT};cursor:pointer;`);
	gapSlider.type = "range";
	gapSlider.min = String(LANE_GAP_RANGE[0]);
	gapSlider.max = String(LANE_GAP_RANGE[1]);
	gapSlider.step = "1";
	const gapNumber = el("input", CONTROL_CSS + "width:52px;padding:0 5px;text-align:right;font-variant-numeric:tabular-nums;");
	gapNumber.type = "number";
	gapNumber.min = String(LANE_GAP_RANGE[0]);
	gapNumber.max = String(LANE_GAP_RANGE[1]);
	gapNumber.step = "1";
	const showGap = (value) => {
		gapNumber.value = String(value);
		gapNumber.style.borderColor = "";
		gapSlider.value = String(value);
	};
	gapSlider.addEventListener("input", () => {
		draft.waveform.lane_gap = Number(gapSlider.value);
		showGap(draft.waveform.lane_gap);
		changed();
	});
	gapNumber.addEventListener("input", () => {
		const value = typedLaneGap(gapNumber.value);
		gapNumber.style.borderColor = value === null ? "#b85450" : "";
		if (value === null) return;
		draft.waveform.lane_gap = value;
		gapSlider.value = String(value);
		changed();
	});
	gapNumber.addEventListener("change", () => showGap(draft.waveform.lane_gap));
	const gapBoth = el("span", "display:flex;align-items:center;gap:6px;");
	gapBoth.appendChild(gapSlider);
	gapBoth.appendChild(gapNumber);
	field(waveform, "Waveform Gap", gapBoth, "px");
	controls.push(gapSlider, gapNumber);

	// the colors of this Speaker's Regenerate / Continue / Manual Selection / Clear Regions
	const buttonsSection = section("Buttons");
	const BUTTON_LABELS = { regenerate: "Regenerate", continue: "Continue", manual: "Manual Selection", clear: "Clear Regions" };
	const buttonColors = BUTTON_COLOR_KEYS.map((key) => {
		const input = swatch(`${BUTTON_LABELS[key]} button`, DEFAULT_SPEAKER_SETTINGS.appearance.button_colors[key], (value) => (draft.appearance.button_colors[key] = value));
		field(buttonsSection, BUTTON_LABELS[key], input);
		return { key, input };
	});

	// every control from the draft (on opening, and after Reset / Factory reset replaced the draft)
	function render() {
		showMinimum(draft.diarization.minimum_region_duration_ms);
		scope.value = draft.regenerate.scope;
		hint.textContent = REGENERATE_SCOPE_HINTS[draft.regenerate.scope];
		limit.value = String(draft.continue.checkpoint_limit_minutes);
		newNode.value = draft.new_node.gate;
		colors.forEach((input, i) => (input.value = draft.waveform.speaker_colors[i].toLowerCase()));
		for (const { key, input } of stemColors) input.value = draft.waveform.stem_colors[key].toLowerCase();
		for (const { lane, show } of lanes) show(draft.waveform.lane_heights[lane]);
		showGap(draft.waveform.lane_gap);
		for (const { key, input } of buttonColors) input.value = draft.appearance.button_colors[key].toLowerCase();
		renderNotifications();
	}
	render();

	// in the footer, next to the buttons it is about: never scrolled out of view
	const showMessage = (text) => {
		message.textContent = text;
		message.style.display = "block";
	};

	// Reset | Factory reset in the same two columns as Save | Save as default below them
	const { resetBtn, factoryBtn, saveBtn, defaultBtn } = shell.footer();
	resetBtn.title = "Show your saved defaults on this Speaker. Nothing is saved until you press Save.";
	factoryBtn.title = "Show the built-in factory settings on this Speaker. Nothing is saved until you press Save.";
	controls.push(resetBtn, factoryBtn);

	if (!session.supported) {
		showMessage(FUTURE_VERSION_MESSAGE);
		for (const c of [...controls, saveBtn, defaultBtn]) c.disabled = true;
	}

	resetBtn.addEventListener("click", () => {
		session.reset();
		render();
	});
	factoryBtn.addEventListener("click", () => {
		session.factoryReset();
		render();
	});
	// a notification sound chosen in this panel is stored only now (Cancel stores nothing); when it cannot be, nothing is saved
	const storeChosenSound = async () => {
		try {
			await effects.notifications?.saveCustomSound?.(session.notifications);
			return true;
		} catch (e) {
			showMessage(`The notification sound could not be saved: ${(e && e.message) || e}`);
			return false;
		}
	};
	saveBtn.addEventListener("click", async () => {
		saveBtn.disabled = defaultBtn.disabled = true;
		if (await storeChosenSound()) {
			const result = session.save();
			if (result.ok) return close();
			showMessage(result.error);
		}
		saveBtn.disabled = defaultBtn.disabled = false;
	});
	defaultBtn.addEventListener("click", async () => {
		saveBtn.disabled = defaultBtn.disabled = true;
		if (!(await storeChosenSound())) return void (saveBtn.disabled = defaultBtn.disabled = false);
		const result = await session.saveAsDefault();
		if (result.ok && !result.defaultsError) return close();
		if (result.ok) for (const c of controls) c.disabled = true; // saved on the node: this panel has nothing left to edit
		else saveBtn.disabled = defaultBtn.disabled = false;
		showMessage(result.ok ? `Saved on this Speaker. Save as default failed: ${result.defaultsError}` : result.error);
	});

	// any other close (×, Escape, a press or a wheel outside it, a window resize) is a Cancel; after Save there is nothing left to undo
	const place = shell.show(effects.nodeRect(node), () => session.cancel());
	panel.dataset.side = place.side;
}
