// NexusTools EQ presets (V1): reusable curves of the graphic EQ (nexustools_mixer_state.js EQ_BANDS) -- its Preamp and its ten bands, never
// its Enabled switch -- shared by every Mixer strip and every Voice Changer section of the page. A curve is applied by VALUE: the section's
// own effects.eq keeps the 11 gains (workflows and Mixer presets unchanged); which preset it is, or "Custom", is derived from the values,
// never stored.
//   factory presets: FACTORY_EQ_PRESETS, read-only.
//   my presets: ComfyUI's user data, one file each, never overwritten (user/<user>/nexustools/eq_presets/<name>.json):
//     { schema_version: 1, kind: "nexustools_eq_preset", name, preamp_db, bands_db: [10 gains, 31 Hz .. 16 kHz] }
//   export / import: one file the browser downloads / the user picks (data only, nothing in it followed):
//     { schema_version: 1, kind: "nexustools_eq_presets", presets: [{ name, preamp_db, bands_db }] }
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { nameProblem } from "./nexustools_fx_presets.js";
import { ACCENT, FONT, SECONDARY_CSS, el } from "./nexustools_settings_panel.js";
import { EQ_BANDS, EQ_RANGE_DB } from "./nexustools_mixer_state.js";
import { toastAs } from "./nexustools_ui_utils.js";

export const EQ_PRESET_SCHEMA = 1;
export const EQ_PRESET_KIND = "nexustools_eq_preset";
export const EQ_PRESETS_KIND = "nexustools_eq_presets";
const DIR = "nexustools/eq_presets";
const EXPORT_NAME = "NexusTools_EQ_presets.json";

// [name, [Pre, 31, 62, 125, 250, 500, 1k, 2k, 4k, 8k, 16k]] in dB, in menu order
export const FACTORY_EQ_PRESETS = Object.freeze(
	[
		["Flat", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
		["Clear Voice", [-3, -12, -8, -2, -2, -1, 0, 2, 3, 2, 1]],
		["Podcast/Broadcast", [-3, -10, -3, 2, 0, -2, 0, 2, 3, 1, 0]],
		["De-Mud", [-2, -12, -6, -3, -5, -3, 0, 1, 2, 1, 0]],
		["De-Box (Room)", [-2, -12, -6, -2, -3, -5, -2, 1, 2, 2, 0]],
		["Soft De-Ess", [0, -6, -2, 0, 0, 0, 0, 0, -2, -4, -2]],
		["Deep Narrator", [-4, -6, 1, 4, 2, -2, -1, 1, 2, 0, -1]],
		["TTS Warmth", [-2, -12, -4, 2, 1, 0, -1, -2, -3, -2, -4]],
		["Trailer Voice-Over", [-5, -4, 2, 4, 0, -3, -1, 2, 4, 3, 2]],
		["Telephone/Radio", [-5, -12, -12, -10, -4, 2, 5, 4, 0, -10, -12]],
		["Through the Wall", [-4, -2, 2, 4, 3, 0, -4, -8, -12, -12, -12]],
	].map(([name, [preamp_db, ...bands_db]]) => Object.freeze({ name, preamp_db, bands_db: Object.freeze(bands_db) })),
);

// ComfyUI's user data calls (tests pass their own).
let io = {
	list: async (dir) => {
		const res = await api.fetchApi(`/userdata?dir=${encodeURIComponent(dir)}`);
		if (res.status === 404) return [];
		if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
		return res.json();
	},
	read: async (path) => {
		const res = await api.getUserData(path);
		return res.status === 404 ? null : res.ok ? res.text() : Promise.reject(new Error(`${res.status} ${res.statusText}`));
	},
	write: (path, text) => api.storeUserData(path, text, { overwrite: false, stringify: false, throwOnError: false }),
	move: (from, to) => api.moveUserData(from, to, { overwrite: false }),
	remove: (path) => api.deleteUserData(path),
};
export function setEqPresetIO(next) {
	io = next;
	library = null;
}

// A curve -- { preamp_db, bands_db } -- as the EQ takes it (finite, EQ_RANGE_DB, 0.1 dB like parseEq), or an Error saying why not.
const round1 = (v) => Math.round(v * 10) / 10 + 0;
export function curveOf(raw) {
	const gain = (what, v) => {
		if (typeof v !== "number" || !Number.isFinite(v) || v < EQ_RANGE_DB[0] || v > EQ_RANGE_DB[1]) throw new Error(`${what} must be a number of dB from ${EQ_RANGE_DB[0]} to +${EQ_RANGE_DB[1]}`);
		return round1(v);
	};
	if (raw === null || typeof raw !== "object" || !Array.isArray(raw.bands_db) || raw.bands_db.length !== EQ_BANDS.length) throw new Error(`it needs preamp_db and ${EQ_BANDS.length} bands_db`);
	return { preamp_db: gain("Pre", raw.preamp_db), bands_db: EQ_BANDS.map((b) => gain(`${b.label} Hz`, raw.bands_db[b.index])) };
}

const presetJSON = (name, curve) => `${JSON.stringify({ schema_version: EQ_PRESET_SCHEMA, kind: EQ_PRESET_KIND, name, ...curveOf(curve) }, null, 2)}\n`;
const pathOf = (name) => `${DIR}/${name}.json`;
const same = (a, b) => round1(a.preamp_db) === round1(b.preamp_db) && a.bands_db.every((v, i) => round1(v) === round1(b.bands_db[i]));
const byName = (a, b) => a.name.localeCompare(b.name);
const taken = (name, except = null) => {
	const lower = name.toLowerCase();
	return FACTORY_EQ_PRESETS.some((p) => p.name.toLowerCase() === lower) || library.presets.some((p) => p.name !== except && p.name.toLowerCase() === lower);
};
const takenMessage = (name) => `An EQ preset named "${name}" already exists. Choose another name.`;
// Why `name` cannot be a new preset of mine ("" when it can): the storage's rules, then the names in use (factory, mine; `except` a preset
// being renamed). Call once my presets are loaded (myEqPresets().ready).
export const eqNameProblem = (name, except = null) => nameProblem(name) || (taken(name, except) ? takenMessage(name) : "");

// --- my presets: loaded once per page, kept in step with what this page saves ----------------------------------------------------------------
let library = null; // { presets: [{ name, preamp_db, bands_db }] by name, ready }
const listeners = new Set();
const changed = () => listeners.forEach((fn) => fn());
export const onEqPresetsChange = (fn) => listeners.add(fn);

export function myEqPresets() {
	if (library) return library;
	library = { presets: [], ready: null };
	const mine = library;
	mine.ready = (async () => {
		const found = [];
		for (const file of await io.list(DIR).catch(() => [])) {
			if (typeof file !== "string" || !file.endsWith(".json")) continue;
			try {
				const raw = JSON.parse(await io.read(`${DIR}/${file}`));
				if (raw?.kind !== EQ_PRESET_KIND || raw.schema_version !== EQ_PRESET_SCHEMA || typeof raw.name !== "string" || `${raw.name}.json` !== file) throw new Error("not a NexusTools EQ preset of this version");
				found.push({ name: raw.name, ...curveOf(raw) });
			} catch (e) {
				console.warn(`[NexusTools] EQ preset ${file} skipped: ${e.message}`);
			}
		}
		mine.presets = found.sort(byName);
		changed();
	})();
	return library;
}

export async function saveEqPreset(name, curve) {
	const problem = nameProblem(name);
	if (problem) throw new Error(problem);
	await myEqPresets().ready;
	if (taken(name)) throw new Error(takenMessage(name));
	const res = await io.write(pathOf(name), presetJSON(name, curve));
	if (res.status === 409) throw new Error(takenMessage(name));
	if (!res.ok) throw new Error(`Saving failed (${res.status} ${res.statusText}).`);
	library.presets = [...library.presets, { name, ...curveOf(curve) }].sort(byName);
	changed();
}

// The file moves to its new name (never over another one); its curve, and every EQ set from it, stay as they are.
export async function renameEqPreset(from, to) {
	const problem = nameProblem(to);
	if (problem) throw new Error(problem);
	await myEqPresets().ready;
	const preset = library.presets.find((p) => p.name === from);
	if (!preset) throw new Error(`"${from}" is not one of my presets.`);
	if (to === from) return;
	if (taken(to, from)) throw new Error(takenMessage(to));
	// the file's text holds the name too: a new file, then the old one goes (a name that differs only in case goes through a free name)
	const write = await io.write(pathOf(to), presetJSON(to, preset));
	if (write.status === 409 && to.toLowerCase() === from.toLowerCase()) {
		const temporary = `${from}.renaming-${Date.now()}`;
		const moved = await io.move(pathOf(from), pathOf(temporary));
		if (!moved.ok) throw new Error(`Renaming failed (${moved.status} ${moved.statusText}).`);
		const again = await io.write(pathOf(to), presetJSON(to, preset));
		if (!again.ok) {
			await io.move(pathOf(temporary), pathOf(from));
			throw new Error(`Renaming failed (${again.status} ${again.statusText}).`);
		}
		await io.remove(pathOf(temporary));
	} else {
		if (write.status === 409) throw new Error(takenMessage(to));
		if (!write.ok) throw new Error(`Renaming failed (${write.status} ${write.statusText}).`);
		const removed = await io.remove(pathOf(from));
		if (!removed.ok && removed.status !== 404) throw new Error(`"${to}" was saved, but "${from}" could not be removed (${removed.status} ${removed.statusText}).`);
	}
	library.presets = library.presets.map((p) => (p.name === from ? { ...p, name: to } : p)).sort(byName);
	changed();
}

export async function deleteEqPreset(name) {
	await myEqPresets().ready;
	const res = await io.remove(pathOf(name));
	if (!res.ok && res.status !== 404) throw new Error(`Deleting failed (${res.status} ${res.statusText}).`);
	library.presets = library.presets.filter((p) => p.name !== name);
	changed();
}

// Every preset of mine, one file at a time (never a folder); those that could not be deleted stay listed and are named in the Error.
// -> the number deleted
export async function deleteAllEqPresets() {
	await myEqPresets().ready;
	const failed = [];
	for (const p of library.presets) {
		const res = await io.remove(pathOf(p.name));
		if (!res.ok && res.status !== 404) failed.push(p);
	}
	const deleted = library.presets.length - failed.length;
	library.presets = failed;
	changed();
	if (failed.length) throw new Error(`${deleted} EQ preset(s) deleted; ${failed.length} could not be: ${failed.map((p) => `"${p.name}"`).join(", ")}.`);
	return deleted;
}

export const exportJSON = (presets) => `${JSON.stringify({ schema_version: EQ_PRESET_SCHEMA, kind: EQ_PRESETS_KIND, presets: presets.map((p) => ({ name: p.name, ...curveOf(p) })) }, null, 2)}\n`;

// An export file's presets (or one preset file): { presets: [{ name, preamp_db, bands_db }], problems: [why an entry was left out] }, or an
// Error when the file is not one at all.
export function parseEqPresetsFile(text) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (e) {
		throw new Error(`not valid JSON (${e.message})`);
	}
	const entries = raw?.kind === EQ_PRESETS_KIND && Array.isArray(raw.presets) ? raw.presets : raw?.kind === EQ_PRESET_KIND ? [raw] : null;
	if (!entries) throw new Error("not a NexusTools EQ presets file");
	if (raw.schema_version !== EQ_PRESET_SCHEMA) throw new Error(`schema_version ${JSON.stringify(raw.schema_version)} is not supported (this NexusTools reads version ${EQ_PRESET_SCHEMA})`);
	const presets = [];
	const problems = [];
	entries.forEach((entry, i) => {
		const name = typeof entry?.name === "string" ? entry.name : "";
		try {
			const problem = nameProblem(name);
			if (problem) throw new Error(problem);
			presets.push({ name, ...curveOf(entry) });
		} catch (e) {
			problems.push(`${name ? `"${name}"` : `entry ${i + 1}`}: ${e.message}`);
		}
	});
	return { presets, problems };
}

// Every valid entry whose name is free is saved; a taken name (a factory preset, one of mine, twice in the file) is left out and reported --
// never replaced. -> { saved: [names], skipped: [why] }
export async function importEqPresets(text) {
	const { presets, problems } = parseEqPresetsFile(text);
	const saved = [];
	const skipped = [...problems];
	for (const p of presets) {
		try {
			await saveEqPreset(p.name, p);
			saved.push(p.name);
		} catch (e) {
			skipped.push(`"${p.name}": ${e.message}`);
		}
	}
	return { saved, skipped };
}

// "factory:<name>" | "user:<name>" | "custom": the first factory preset the curve equals, else the first of mine (by name), else Custom
export function presetKeyOf(curve, mine = myEqPresets().presets) {
	const factory = FACTORY_EQ_PRESETS.find((p) => same(p, curve));
	if (factory) return `factory:${factory.name}`;
	const user = mine.find((p) => same(p, curve));
	return user ? `user:${user.name}` : "custom";
}

// --- the controls in an EQ area's head: [Preset] [+ Add] [...] -------------------------------------------------------------------------------
// `eq` = { current() -> the EQ shown, set(fields, commit) } (createEqArea's). Choosing a preset sets the Preamp and the bands only (one change;
// Enabled stays as it is); + Add stores the curve shown; "..." renames / deletes the preset shown when it is one of mine, deletes all of mine, imports, exports.
// paint(eq, editable): read-only (a strip set by its preset, a Voice Changer in Auto) disables them all.
const toast = (severity, detail) => toastAs(app, "EQ presets - NexusTools", severity, detail);
const dialog = () => app.extensionManager?.dialog;
// The name dialog of + Add and Rename: NexusTools' own small modal (ComfyUI's prompt dialog can show no error -- 1.43.17 puts its message in
// the input's floating label, over the field). An invalid name (empty, taken, reserved, a character the storage refuses) keeps it open:
// the reason in red between the title and the field, the name as typed, the field focused again. Cancel, Escape or a click outside:
// null, nothing saved.
const ERROR_COLOR = "#ff6b6b"; // NexusTools' error red (SECTION_COLORS.error)
export function validEqName(title, value, except = null) {
	return new Promise((resolve) => {
		const veil = el("div", "position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.45);");
		veil.dataset.nexustoolsEqNameDialog = "1";
		const box = el("div", `width:360px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:16px;display:flex;flex-direction:column;gap:10px;border:1px solid #34373d;border-radius:8px;background:#1c1d20;color:#d6d8dc;box-shadow:0 10px 28px rgba(0,0,0,0.5);font:12px/1.35 ${FONT};`);
		box.setAttribute("role", "dialog");
		box.setAttribute("aria-label", title);
		const error = el("div", `display:none;color:${ERROR_COLOR};`);
		error.setAttribute("role", "alert");
		const input = el("input", `box-sizing:border-box;width:100%;height:30px;margin:0;padding:0 8px;border:1px solid #454951;border-radius:5px;background:#26282c;color:#e6e6e6;font:13px ${FONT};outline:none;`);
		input.type = "text";
		input.value = value;
		input.setAttribute("aria-label", "Preset name");
		const cancel = el("button", SECONDARY_CSS, "Cancel");
		const confirm = el("button", `${SECONDARY_CSS}border-color:${ACCENT};background:${ACCENT};color:#ffffff;font-weight:600;`, "Confirm");
		cancel.type = confirm.type = "button";
		const buttons = el("div", "display:flex;gap:8px;");
		buttons.append(cancel, confirm);
		box.append(el("div", "font:600 14px/1.3 inherit;color:#ffffff;", title), error, el("div", "color:#b9bec6;", "Preset name:"), input, buttons);
		veil.append(box);
		const close = (result) => {
			veil.remove();
			resolve(result);
		};
		const submit = async () => {
			await myEqPresets().ready;
			const name = input.value;
			const problem = except !== null && name === except ? "" : eqNameProblem(name, except);
			if (!problem) return close(name);
			error.textContent = `⚠ ${problem}`;
			error.style.display = "";
			input.style.borderColor = ERROR_COLOR;
			input.focus();
			input.select();
		};
		input.addEventListener("input", () => (input.style.borderColor = "#454951"));
		box.addEventListener("keydown", (ev) => {
			ev.stopPropagation(); // the dialog's keys are never the graph's
			if (ev.key === "Enter") submit();
			else if (ev.key === "Escape") close(null);
		});
		for (const type of ["keyup", "keypress", "pointerdown", "mousedown"]) box.addEventListener(type, (ev) => ev.stopPropagation());
		veil.addEventListener("pointerdown", (ev) => ev.target === veil && close(null));
		cancel.addEventListener("click", () => close(null));
		confirm.addEventListener("click", submit);
		document.body.append(veil);
		input.focus();
		input.select();
	});
}
const confirmed = (title, message) => (typeof dialog()?.confirm === "function" ? dialog().confirm({ title, message }) : window.confirm(message));
// Every control repaints when my presets change -- held weakly (by its element): a removed node's control (and with it the node, its audio)
// is never kept alive by this module
const mounted = new Set(); // WeakRef(control element)
const controls = new WeakMap(); // control element -> control
onEqPresetsChange(() => {
	for (const ref of mounted) {
		const c = controls.get(ref.deref());
		if (!c) mounted.delete(ref);
		else if (c.eq) c.paint(c.eq, c.editable);
	}
});

function download(text) {
	const url = URL.createObjectURL(new Blob([text], { type: "application/json;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = EXPORT_NAME;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}

function pickFile() {
	return new Promise((resolve) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = ".json,application/json";
		input.addEventListener("change", () => resolve(input.files?.[0] ?? null));
		input.click();
	});
}

export function eqPresetControls(eq, { makeButton, font }) {
	const box = document.createElement("div");
	box.dataset.nexustoolsEqPresets = "1";
	box.style.cssText = "justify-self:center;display:flex;align-items:center;gap:4px;";
	const CONTROL = `box-sizing:border-box;height:18px;margin:0;border:1px solid #4a4a4a;border-radius:4px;background:#222;color:#e6e6e6;font:10px ${font};cursor:pointer;pointer-events:auto;`;
	const select = document.createElement("select");
	select.style.cssText = `${CONTROL}width:112px;padding:0 2px;`;
	const save = makeButton("+ Add", "Add this curve (Pre and the 10 bands) to my EQ presets, under a new name");
	const menu = document.createElement("select"); // a native menu: its first option is the "..." face
	menu.style.cssText = `${CONTROL}width:26px;padding:0;text-align:center;text-align-last:center;appearance:none;-webkit-appearance:none;`;
	menu.title = "My EQ presets: rename, delete, import, export";
	for (const e of [select, menu]) {
		e.addEventListener("pointerdown", (ev) => ev.stopPropagation());
		e.addEventListener("keydown", (ev) => ev.stopPropagation());
	}
	box.append(select, save, menu);
	// chosen: the preset last chosen or saved here, shown while the curve is still its own (a curve two presets share shows the one chosen;
	// display state only, never saved)
	const control = { el: box, select, save, menu, eq: null, editable: false, chosen: null, paint };
	mounted.add(new WeakRef(box));
	controls.set(box, control);
	const presetOf = (key) => (key?.startsWith("factory:") ? FACTORY_EQ_PRESETS.find((p) => `factory:${p.name}` === key) : myEqPresets().presets.find((p) => `user:${p.name}` === key));
	const shownKey = (shown) => (control.chosen && presetOf(control.chosen) && same(presetOf(control.chosen), shown) ? control.chosen : presetKeyOf(shown));

	function paint(shown, editable) {
		control.eq = shown;
		control.editable = editable;
		const mine = myEqPresets().presets;
		const key = shownKey(shown);
		const options = [`custom|${key === "custom"}`, ...FACTORY_EQ_PRESETS.map((p) => p.name), "|", ...mine.map((p) => p.name)].join("\n");
		if (select.dataset.options !== options) {
			select.dataset.options = options;
			select.replaceChildren();
			const custom = new Option("Custom", "custom");
			custom.disabled = true;
			custom.hidden = key !== "custom";
			const factory = document.createElement("optgroup");
			factory.label = "DEFAULT PRESETS";
			factory.append(...FACTORY_EQ_PRESETS.map((p) => new Option(p.name, `factory:${p.name}`)));
			const user = document.createElement("optgroup");
			user.label = "MY PRESETS";
			if (mine.length) user.append(...mine.map((p) => new Option(p.name, `user:${p.name}`)));
			else user.append(Object.assign(new Option("(none saved yet)", ""), { disabled: true }));
			select.append(custom, factory, user);
		}
		select.value = key;
		const label = key === "custom" ? "Custom" : key.slice(key.indexOf(":") + 1);
		select.title = `EQ preset: ${label}${key === "custom" ? " (the curve matches no preset)" : ""}. Choosing one sets Pre and the 10 bands; Enabled stays as it is`;
		const isMine = key.startsWith("user:");
		menu.replaceChildren(
			new Option("…", ""),
			Object.assign(new Option(isMine ? `Rename "${label}"…` : "Rename… (choose one of my presets)", "rename"), { disabled: !isMine }),
			Object.assign(new Option(isMine ? `Delete "${label}"…` : "Delete… (choose one of my presets)", "delete"), { disabled: !isMine }),
			new Option("Import JSON…", "import"),
			Object.assign(new Option("Export my presets (JSON)", "export"), { disabled: !mine.length }),
			Object.assign(new Option(mine.length ? `Delete All My Presets (${mine.length})…` : "Delete All My Presets… (none saved)", "delete-all"), { disabled: !mine.length }),
		);
		menu.value = "";
		select.disabled = save.disabled = menu.disabled = !editable;
		for (const e of [select, save, menu]) e.style.opacity = editable ? "" : "0.5";
	}

	select.addEventListener("change", () => {
		const preset = presetOf(select.value);
		if (control.editable && preset) {
			control.chosen = select.value;
			eq.set({ preamp_db: preset.preamp_db, bands_db: [...preset.bands_db] }, true);
		}
		if (control.eq) paint(control.eq, control.editable);
	});

	save.addEventListener("click", async () => {
		const curve = eq.current();
		const name = await validEqName("Add an EQ preset", "");
		if (name == null) return;
		try {
			await saveEqPreset(String(name), curve);
			control.chosen = `user:${name}`;
			if (control.eq) paint(control.eq, control.editable);
			toast("success", `EQ preset "${name}" saved.`);
		} catch (e) {
			toast("error", e.message);
		}
	});

	menu.addEventListener("change", async () => {
		const action = menu.value;
		menu.value = "";
		const key = control.eq ? shownKey(control.eq) : "custom";
		const current = key.startsWith("user:") ? key.slice(5) : null;
		try {
			if (action === "rename" && current) {
				const to = await validEqName(`Rename EQ preset "${current}"`, current, current);
				if (to == null || to === current) return;
				await renameEqPreset(current, String(to));
				control.chosen = `user:${to}`;
				toast("success", `EQ preset "${current}" renamed "${to}".`);
			} else if (action === "delete" && current) {
				if (!(await confirmed("Delete EQ preset", `Delete my EQ preset "${current}"? EQs already set from it keep their values.`))) return;
				await deleteEqPreset(current);
				toast("success", `EQ preset "${current}" deleted.`);
			} else if (action === "delete-all") {
				const count = myEqPresets().presets.length;
				if (!count) return toast("info", "There is no preset of mine to delete.");
				if (!(await confirmed("Delete all my EQ presets", `Delete all ${count} of my EQ presets? The ${FACTORY_EQ_PRESETS.length} default presets stay, and every EQ keeps its values.`))) return;
				const deleted = await deleteAllEqPresets();
				toast("success", `${deleted} EQ preset(s) deleted.`);
			} else if (action === "import") {
				const file = await pickFile();
				if (!file) return;
				const { saved, skipped } = await importEqPresets(await file.text());
				const detail = `${saved.length} EQ preset(s) imported${saved.length ? `: ${saved.join(", ")}` : ""}.${skipped.length ? ` Not imported (nothing replaced): ${skipped.join("; ")}` : ""}`;
				toast(skipped.length ? "warn" : "success", detail);
			} else if (action === "export") {
				const mine = myEqPresets().presets;
				if (!mine.length) return toast("warn", "There is no preset of mine to export.");
				download(exportJSON(mine));
				toast("success", `${mine.length} EQ preset(s) exported to ${EXPORT_NAME}.`);
			}
		} catch (e) {
			toast("error", e.message);
		} finally {
			if (control.eq) paint(control.eq, control.editable);
		}
	});
	return control;
}
