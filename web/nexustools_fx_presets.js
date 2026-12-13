// NexusTools FX presets (V1): the settings of ONE effect instance, for any effect of the FX registry (web/nexustools_fx_chain.js FX_EFFECTS).
//   { schema_version: 1, kind: "nexustools_fx_preset", effect: <registry id>, name, params }
// Saved to the effect's preset list -- ComfyUI's user data (one file each: nexustools/fx_presets/<effect id>/<name>.json, never
// overwritten) -- or exported as a JSON file the browser downloads (FX_<name>_<NNN>.json; NNN: the last number used + 1, kept in user data:
// the browser cannot see the downloads folder); a file loaded is read as data only and never added to the list. The Profile shown is derived
// from the values: the effect's factory profile (FX_EFFECTS[id].profiles) or user preset they equal, else Custom -- never stored.
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { FX_EFFECTS, parseChain, withAdded } from "./nexustools_fx_chain.js";
import { toastAs } from "./nexustools_ui_utils.js";

export const FX_PRESET_KIND = "nexustools_fx_preset";
export const FX_PRESET_SCHEMA = 1;
const DIR = "nexustools/fx_presets";
const COUNTER = `${DIR}/export_counter.json`;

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
	write: (path, text, overwrite) => api.storeUserData(path, text, { overwrite, stringify: false, throwOnError: false }),
};
export const setFxPresetIO = (next) => ((io = next), lists.clear());

// The params of `raw` the effect takes -- its registry's own check (valid) and its own keys (defaults) -- or an Error saying why not.
export function presetParams(id, raw) {
	const fx = FX_EFFECTS[id];
	raw = withAdded(id, raw);
	if (!fx.valid(raw)) throw new Error(`its settings are not valid for ${fx.label}`);
	return Object.fromEntries(Object.keys(fx.defaults()).map((k) => [k, raw[k]]));
}

// The preset a JSON text holds for effect `id`, or an Error with a message for the user. Data only: nothing in it is run or followed.
export function parseFxPreset(text, id) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (e) {
		throw new Error(`not valid JSON (${e.message})`);
	}
	if (raw === null || typeof raw !== "object" || Array.isArray(raw) || raw.kind !== FX_PRESET_KIND) throw new Error("not a NexusTools FX preset");
	if (raw.schema_version !== FX_PRESET_SCHEMA) throw new Error(`schema_version ${JSON.stringify(raw.schema_version)} is not supported (this NexusTools reads version ${FX_PRESET_SCHEMA})`);
	if (typeof raw.effect !== "string" || !raw.effect) throw new Error("it names no effect");
	const label = FX_EFFECTS[id].label;
	if (raw.effect !== id) throw new Error(`this preset is for ${FX_EFFECTS[raw.effect]?.label ?? raw.effect}, not ${label}`);
	if (raw.params === null || typeof raw.params !== "object" || Array.isArray(raw.params)) throw new Error("it holds no settings");
	return { name: typeof raw.name === "string" ? raw.name : "", params: presetParams(id, raw.params) };
}

export const fxPresetJSON = (id, name, params) => `${JSON.stringify({ schema_version: FX_PRESET_SCHEMA, kind: FX_PRESET_KIND, effect: id, name, params }, null, 2)}\n`;

// A preset name the user data can hold as a file name on every system ("" when fine, else why not). Letters of any language and spaces are fine.
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
export function nameProblem(name) {
	if (!name.trim()) return "The name is empty.";
	if (name.length > 80) return "The name is longer than 80 characters.";
	if (/[<>:"/\\|?*%\u0000-\u001f]/.test(name)) return 'The name cannot hold < > : " / \\ | ? * % or control characters.';
	if (name !== name.trim() || name.endsWith(".")) return "The name cannot start or end with a space, or end with a dot.";
	if (RESERVED.test(name)) return `"${name}" is a name the system keeps for itself.`;
	return "";
}

// --- the effect's preset list (user data), loaded once per page and kept in step with what is saved ------------------------------------------
const lists = new Map(); // effect id -> { presets: [{ name, params }] sorted by name, ready: Promise }
const listeners = new Set();
export const onFxPresetsChange = (fn) => listeners.add(fn);
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

export function userPresets(id) {
	let entry = lists.get(id);
	if (!entry) {
		entry = { presets: [], ready: null };
		lists.set(id, entry);
		entry.ready = (async () => {
			const found = [];
			for (const file of await io.list(`${DIR}/${id}`).catch(() => [])) {
				if (typeof file !== "string" || !file.endsWith(".json")) continue;
				try {
					found.push(parseFxPreset(await io.read(`${DIR}/${id}/${file}`), id));
				} catch (e) {
					console.warn(`[NexusTools] FX preset ${file} skipped: ${e.message}`);
				}
			}
			entry.presets = found.filter((p) => p.name).sort(byName);
			for (const fn of listeners) fn(id);
		})();
	}
	return entry;
}

// Saved to the effect's list as a new file: refused (Error) when that name is taken -- never overwritten.
export async function saveFxPreset(id, name, params) {
	const problem = nameProblem(name);
	if (problem) throw new Error(problem);
	const entry = userPresets(id);
	await entry.ready;
	const lower = name.toLowerCase();
	if (entry.presets.some((p) => p.name.toLowerCase() === lower) || Object.keys(FX_EFFECTS[id].profiles ?? {}).some((n) => n.toLowerCase() === lower))
		throw new Error(`A ${FX_EFFECTS[id].label} preset named "${name}" already exists. Choose another name.`);
	const res = await io.write(`${DIR}/${id}/${name}.json`, fxPresetJSON(id, name, presetParams(id, params)), false);
	if (res.status === 409) throw new Error(`A ${FX_EFFECTS[id].label} preset named "${name}" already exists. Choose another name.`);
	if (!res.ok) throw new Error(`Saving failed (${res.status} ${res.statusText}).`);
	entry.presets = [...entry.presets, { name, params: presetParams(id, params) }].sort(byName);
	for (const fn of listeners) fn(id);
}

// --- chain presets: a whole FX Loader chain (its effects, presets, parameters, order, Enabled), in the same user data -----------------------
// One file each, nexustools/fx_presets/chains/<name>.json; FX Loader's My Presets lists them. A Profile (above) is one effect's parameters.
export const FX_CHAIN_PRESET_KIND = "nexustools_fx_chain_preset";
const CHAINS = `${DIR}/chains`;
export const chainPresetJSON = (name, chain) => `${JSON.stringify({ schema_version: FX_PRESET_SCHEMA, kind: FX_CHAIN_PRESET_KIND, name, chain }, null, 2)}\n`;

// The chain preset a JSON text holds, or an Error: its chain's structure, every effect one this NexusTools has, with valid parameters.
export function parseChainPreset(text) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch (e) {
		throw new Error(`not valid JSON (${e.message})`);
	}
	if (raw === null || typeof raw !== "object" || Array.isArray(raw) || raw.kind !== FX_CHAIN_PRESET_KIND) throw new Error("not a NexusTools FX chain preset");
	if (raw.schema_version !== FX_PRESET_SCHEMA) throw new Error(`schema_version ${JSON.stringify(raw.schema_version)} is not supported (this NexusTools reads version ${FX_PRESET_SCHEMA})`);
	const chain = parseChain(raw.chain);
	if (!chain) throw new Error("its chain holds an effect or settings this NexusTools does not have");
	return { name: typeof raw.name === "string" ? raw.name : "", chain };
}

export function userChains() {
	let entry = lists.get(CHAINS);
	if (!entry) {
		entry = { presets: [], ready: null };
		lists.set(CHAINS, entry);
		entry.ready = (async () => {
			const found = [];
			for (const file of await io.list(CHAINS).catch(() => [])) {
				if (typeof file !== "string" || !file.endsWith(".json")) continue;
				try {
					found.push(parseChainPreset(await io.read(`${CHAINS}/${file}`)));
				} catch (e) {
					console.warn(`[NexusTools] FX chain preset ${file} skipped: ${e.message}`);
				}
			}
			entry.presets = found.filter((p) => p.name).sort(byName);
			for (const fn of listeners) fn(CHAINS);
		})();
	}
	return entry;
}

// Saved as a new chain preset (`update` false: refused when the name is taken), or replacing the one of that name (`update` true, asked for
// explicitly: refused when there is none). Never an overwrite by surprise.
export async function saveChainPreset(name, chain, update = false) {
	const problem = nameProblem(name);
	if (problem) throw new Error(problem);
	const entry = userChains();
	await entry.ready;
	const lower = name.toLowerCase();
	const exists = entry.presets.some((p) => p.name.toLowerCase() === lower);
	if (exists && !update) throw new Error(`A chain preset named "${name}" already exists. Choose another name, or update it.`);
	if (!exists && update) throw new Error(`There is no chain preset named "${name}" to update.`);
	const res = await io.write(`${CHAINS}/${name}.json`, chainPresetJSON(name, chain), update);
	if (res.status === 409) throw new Error(`A chain preset named "${name}" already exists. Choose another name, or update it.`);
	if (!res.ok) throw new Error(`Saving failed (${res.status} ${res.statusText}).`);
	entry.presets = [...entry.presets.filter((p) => p.name.toLowerCase() !== lower), { name, chain: structuredClone(chain) }].sort(byName);
	for (const fn of listeners) fn(CHAINS);
}

// --- export: FX_<name>_<NNN>.json ------------------------------------------------------------------------------------------------------------
// A portable file name: the characters no system takes become "_", letters of any language and spaces stay.
export const fileNameOf = (name, n) => `FX_${name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").trim() || "preset"}_${String(n).padStart(3, "0")}.json`;

// The next export number: the last one used + 1 (never a free number below it), kept in user data. A missing counter starts at 1.
export async function nextExportNumber() {
	let last = 0;
	try {
		last = Number(JSON.parse((await io.read(COUNTER)) ?? "{}").last) || 0;
	} catch {
		last = 0;
	}
	const n = Math.max(0, Math.floor(last)) + 1;
	const res = await io.write(COUNTER, JSON.stringify({ last: n }), true);
	if (!res.ok) throw new Error(`the export counter could not be saved (${res.status} ${res.statusText})`);
	return n;
}

export async function exportFxPreset(id, name, params) {
	const n = await nextExportNumber();
	const fileName = fileNameOf(name, n);
	const url = URL.createObjectURL(new Blob([fxPresetJSON(id, name, presetParams(id, params))], { type: "application/json;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
	return fileName;
}

// --- Profile: derived from the values ----------------------------------------------------------------------------------------------------------
const same = (id, a, b) => Object.keys(FX_EFFECTS[id].defaults()).every((k) => a[k] === b[k]);
// "<factory name>" | "user:<name>" | "Custom": the first factory profile the values equal, else the first user preset (by name), else Custom
export function profileOf(id, params, user = userPresets(id).presets) {
	const factory = Object.entries(FX_EFFECTS[id].profiles ?? {}).find(([, p]) => same(id, p, params));
	if (factory) return factory[0];
	const mine = user.find((p) => same(id, p.params, params));
	return mine ? `user:${mine.name}` : "Custom";
}

// --- the controls an effect's editor places (Mixer FX area): Profile, Save, Load ------------------------------------------------------------
// For the SELECTED effect instance: `params` its values as heard; `apply(params, origin)` puts a profile / a loaded file on that instance (null:
// not now -- a paused run; `origin`: the profile's name, "user:<name>" for one of yours); `origin`: the profile its values came from -- once
// they equal no profile, the Profile shows "<origin> · Modified" (none: Custom). Save never changes anything.
// -> { profile: <select>, save: <button>, load: <button>, update(params) }
const SEPARATOR = "──────────";
const toast = (severity, detail) => toastAs(app, "FX presets - NexusTools", severity, detail);

export async function askName(title, value) {
	const prompt = app.extensionManager?.dialog?.prompt;
	return typeof prompt === "function" ? prompt({ title, message: "Preset name:", defaultValue: value }) : window.prompt(`${title}
Preset name:`, value);
}

export function presetTools({ id, params: initial, apply, makeButton, origin }) {
	let params = initial;
	const fx = FX_EFFECTS[id];
	const factory = fx.profiles ?? {};
	const profile = document.createElement("select");
	profile.style.cssText = "flex:1;min-width:0;height:18px;margin:0;padding:0 2px;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:#e6e6e6;font:11px 'Segoe UI', system-ui, sans-serif;cursor:pointer;text-overflow:ellipsis;";
	profile.disabled = !apply;
	const option = (value, text, disabled = false) => {
		const o = document.createElement("option");
		o.value = value;
		o.textContent = text;
		o.disabled = disabled;
		return o;
	};
	const fill = () => {
		const user = userPresets(id).presets;
		profile.replaceChildren(
			...Object.keys(factory).map((n) => option(n, n)),
			...(user.length ? [option("", SEPARATOR, true), ...user.map((p) => option(`user:${p.name}`, p.name)), option("", SEPARATOR, true)] : []),
			option("Custom", "Custom", true), // shown when the values are no profile's; never chosen
		);
		profile.value = profileOf(id, params, user);
		if (profile.value === "Custom" && origin) profile.options[profile.options.length - 1].textContent = `${origin.startsWith("user:") ? origin.slice(5) : origin} · Modified`;
		profile.title = [...profile.options].find((o) => o.value === profile.value)?.textContent ?? "";
	};
	fill();
	const refill = (changed) => (profile.isConnected || !profile.parentNode ? changed === id && fill() : listeners.delete(refill));
	listeners.add(refill);
	profile.addEventListener("change", () => {
		const v = profile.value;
		const picked = v.startsWith("user:") ? userPresets(id).presets.find((p) => `user:${p.name}` === v)?.params : factory[v];
		if (picked && apply) apply({ ...picked }, v);
	});

	const save = makeButton("Save Profile", `Save these ${fx.label} settings as a profile (this effect's parameters only)`);
	save.addEventListener("click", (e) => {
		new window.LiteGraph.ContextMenu(
			[
				{ content: `Save to ${fx.label} profile list…`, callback: () => void saveToList() },
				{ content: "Save as file…", callback: () => void saveAsFile() },
			],
			{ event: e },
		);
	});
	const current = () => (profile.value.startsWith("user:") ? profile.value.slice(5) : "");
	async function saveToList() {
		const name = await askName(`Save to ${fx.label} profile list`, current());
		if (name == null) return;
		try {
			await saveFxPreset(id, name, params);
			toast("success", `${fx.label} preset "${name}" saved.`);
		} catch (e) {
			toast("warn", e.message);
		}
	}
	async function saveAsFile() {
		const name = await askName(`Save ${fx.label} preset as file`, current() || fx.label);
		if (name == null) return;
		try {
			toast("success", `Saved as ${await exportFxPreset(id, name, params)}.`);
		} catch (e) {
			toast("error", `The ${fx.label} preset could not be exported: ${e.message}.`);
		}
	}

	const load = makeButton("Load Profile", `Load a ${fx.label} profile file (.json)`);
	load.disabled = !apply;
	load.addEventListener("click", () => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = ".json,application/json";
		input.addEventListener("change", async () => {
			const file = input.files?.[0];
			if (!file) return;
			try {
				apply?.(parseFxPreset(await file.text(), id).params);
			} catch (e) {
				toast("error", `${file.name}: ${e.message.replace(/^./, (c) => c.toUpperCase())}.`);
			}
		});
		input.click();
	});
	// the editor's controls moved: the values Save takes and the Profile shown follow (its list rebuilt only when that changes: a drag
	// moves it on every step)
	const update = (next) => {
		params = next;
		if (profileOf(id, params, userPresets(id).presets) !== profile.value) fill();
	};
	return { profile, save, load, update };
}
