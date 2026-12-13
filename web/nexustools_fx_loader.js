import { app } from "../../scripts/app.js";
import { FX_EFFECTS, FX_KINDS, FX_MENU, FX_SCHEMA_VERSION, chainSignature, chainUnits, dropOrder, entryOrder, fxDragSource, fxDropTarget, fxSearchText, menuEffects, parseChain, unitKind, unitOrder } from "./nexustools_fx_chain.js";
import { FX_CATALOGUE } from "./nexustools_fx_catalogue.js";
import { askName, onFxPresetsChange, saveChainPreset, userChains } from "./nexustools_fx_presets.js";
import { openNexusToolsHelp } from "./nexustools_help.js";
import { documentForEffect } from "./nexustools_help_registry.js";
import { nodeClientRect } from "./nexustools_node_header.js";
import { ACCENT, el } from "./nexustools_settings_panel.js";
import { dropInternalSlots, dropInternalSlotsLater, replacesInternalLink, toastAs, vueNodesEnabled } from "./nexustools_ui_utils.js";

// FX Loader - NexusTools: the effects and presets manager of an FX chain -- configuration only, never audio -- run by the node its `fx` output
// is connected to (a Mixer or Voice Changer strip), in its backend (nodes/fx_chain.py) and live (web/nexustools_fx_chain.js). The chain is
// the hidden `chain` widget (JSON, serialized with the workflow), its ONLY copy:
//   { schema_version: 1, effects: [{ id, enabled, params, group?, profile? }] }   (flat, in processing order)
// `group` marks the modules a factory preset added (its name; consecutive entries with one key): display only, the DSP chain stays flat.
// The node chooses what the chain holds: a library (FX, Presets, My Presets: your saved chains) searched from its top, a click adds an item
// at the end (an effect or a preset as often as wanted; an effect's ? opens its Help page, a preset's tooltip says what it is for); the chain under it, always shown, in processing order: a preset as one group
// (bypass, move, remove it whole; its modules unfolded, each its own too), reordered by drag and drop or ↑ ↓. Save Chain keeps the whole
// chain as a chain preset of yours (My Presets); each effect's parameters are edited in the strip it controls (Profiles there), which writes
// the same widget (editFxChain).

const NODE_CLASS = "NexusTools_FxLoader";
const FONT = "'Segoe UI', system-ui, sans-serif";
const MIN_W = 280;
const ROW_H = 22; // a chain row
const ENTRY_GAP = 2;
const HEAD_H = 22 + 3 + 22 + 3; // the library's tabs, its search field
const LIB_H = 176; // the library (it scrolls)
const CHAIN_HEAD_H = 24;
const BOTTOM = 6;
const TAB_PROPERTY = "nexustoolsFxLoaderTab";
const CHAIN_PRESET_PROPERTY = "nexustoolsFxChainPreset"; // the chain preset of yours this chain came from (its name)
const TABS = [["fx", "FX"], ["presets", "Presets"], ["mine", "My Presets"]];

const widgetOf = (node, name) => node.widgets?.find((w) => w.name === name);

// What a Loader's `fx` output carries now (its own chain), or null.
export const knownFxChain = (node) => (node?.type === NODE_CLASS && node.mode === 0 ? parseChain(widgetOf(node, "chain")?.value) : null);

// Consumers (the Mixer) follow every edit at once: a slider drag draws no canvas frame under Vue Nodes.
const listeners = new Set();
export const onFxChainChange = (listener) => listeners.add(listener);

// --- its one destination ------------------------------------------------------------------------------------------------------------------
// One FX Loader controls ONE strip: a Mixer track's FX input, or its master's. A second link from its output is refused at connection
// (onConnectOutput, LiteGraph's own veto: the existing link stays). A workflow made before that rule with a shared Loader loads as it was,
// flagged here and once in a toast; its Mixer refuses to run it (nodes/mixer.py shared_fx_inputs). The Mixer a Loader controls tells it
// which strip it is (setFxLoaderStatus): display only, never saved. Its chain is that strip's working FX chain: a preset connected to the
// strip writes its FX here once, then they are edited freely.
export const ONE_DESTINATION = "FX Loader can only control one Mixer Track or Master. Duplicate the Loader and connect one copy to each destination.";
const toast = (detail, severity = "warn") => toastAs(app, "FX Loader - NexusTools", severity, detail);
const linkOf = (graph, id) => graph?.links?.get?.(id) ?? graph?.links?.[id] ?? null;
const destinations = (node) => (node.outputs?.[0]?.links ?? []).map((id) => linkOf(node.graph, id)).filter(Boolean);

// What the Mixer it controls says: { destination: "Track 1" | "Master" } (null: none says anything).
export function setFxLoaderStatus(node, status) {
	const st = node._ntfx;
	if (!st || JSON.stringify(status) === JSON.stringify(st.status)) return;
	st.status = status;
	renderStatus(node);
}

// On its title line, after the title: "→ Track 1" -- or, shared, ONE DESTINATION ONLY in red. The classic canvas draws it (drawDestination);
// Vue Nodes show it in the title element of the node's header (its own span, shortened with an ellipsis when the line is short).
function renderStatus(node) {
	const st = node._ntfx;
	const shared = destinations(node).length > 1;
	const { destination = null } = (!shared && st.status) || {};
	st.dest = shared ? "ONE DESTINATION ONLY" : destination ? `→ ${destination}` : "";
	st.shared = shared;
	if (shared && !st.sharedSaid) toast(ONE_DESTINATION);
	st.sharedSaid = shared;
	showVueDestination(node);
	node.setDirtyCanvas?.(true, false);
}

function showVueDestination(node) {
	const title = node._ntfx.wrapper.closest("[data-node-id]")?.querySelector('[data-testid="node-title"]');
	if (!title) return;
	let span = title.querySelector("[data-nexustools-fx-destination]");
	if (!span) {
		span = el("span", `flex:none;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:11px ${FONT};`);
		span.dataset.nexustoolsFxDestination = "1";
		title.append(span);
	}
	span.textContent = node._ntfx.dest;
	span.title = node._ntfx.shared ? ONE_DESTINATION : "The strip this FX Loader controls";
	span.style.color = node._ntfx.shared ? "#ff6b6b" : ""; // else the title's own color
}

// the classic canvas: after the title, in what is left of the title bar (shortened with an ellipsis, left out when nothing fits)
function drawDestination(node, ctx) {
	const st = node._ntfx;
	if (!st?.dest || node.flags?.collapsed || vueNodesEnabled(app)) return;
	const LG = window.LiteGraph;
	const h = LG.NODE_TITLE_HEIGHT;
	ctx.save();
	ctx.font = app.canvas?.title_text_font ?? `${LG.NODE_TEXT_SIZE}px ${FONT}`;
	const x = h + ctx.measureText(node.getTitle?.() ?? node.title ?? "").width + 8;
	const room = node.size[0] - x - 10;
	ctx.font = `12px ${FONT}`;
	let text = st.dest;
	while (text.length > 2 && ctx.measureText(text).width > room) text = `${text.slice(0, -2)}…`;
	if (room > 24) {
		ctx.fillStyle = st.shared ? "#ff6b6b" : st.titleColor ?? app.canvas.node_title_color;
		ctx.textBaseline = "middle";
		ctx.fillText(text, x, -h / 2);
	}
	ctx.restore();
}

// --- the chain -------------------------------------------------------------------------------------------------------------------------------

const chainOf = (node) => parseChain(widgetOf(node, "chain")?.value) ?? { schema_version: FX_SCHEMA_VERSION, effects: [] };

// The chain preset of yours this chain came from: { name, modified (no longer as saved, or that preset gone) }, or null.
export function chainPresetOf(node) {
	const name = node?.properties?.[CHAIN_PRESET_PROPERTY];
	if (!name) return null;
	const saved = userChains().presets.find((p) => p.name === name);
	return { name, modified: !saved || chainSignature(saved.chain.effects) !== chainSignature(chainOf(node).effects) };
}
const setChainPreset = (node, name) => ((node.properties ??= {}), (node.properties[CHAIN_PRESET_PROPERTY] = name));

// the rows the chain list shows: a unit's row (a group's header), then, unfolded, its modules (an empty chain: its one line)
const rowCount = (node, effects) => Math.max(1, chainUnits(effects).reduce((n, u) => n + 1 + (u.group && node._ntfx.open.has(u.group.key) ? u.end - u.start : 0), 0));
const blockHeight = (node) => HEAD_H + LIB_H + CHAIN_HEAD_H + rowCount(node, chainOf(node).effects) * (ROW_H + ENTRY_GAP) + BOTTOM;
const tracker = () => app.extensionManager?.workflow?.activeWorkflow?.changeTracker;

// Writes the chain: heard at once by its consumers; `commit` (a finished edit): one change for Undo / the workflow's modified state.
function writeChain(node, chain, commit) {
	widgetOf(node, "chain").value = JSON.stringify(chain);
	for (const listener of listeners) listener(node);
	if (commit) tracker()?.checkState?.();
}

// Each entry's runtime identity (never saved), carried through every move and removal: what an editor elsewhere follows (the Mixer's selected
// FX tab). A chain replaced from outside (a load, Undo) with another length gets new ones.
let lastKey = 0;
function keysOf(node) {
	const st = node._ntfx;
	const n = chainOf(node).effects.length;
	if (st.keys?.length !== n) st.keys = Array.from({ length: n }, () => ++lastKey);
	return st.keys;
}
export const fxEntryKeys = (node) => (node?._ntfx ? [...keysOf(node)] : null);

// THE edit of a Loader's chain, here and from the Mixer: `mutate(effects)` on a copy, written at once (heard, shown here); `move(list)` applies
// the same reordering to a list in the entries' order (their identities follow); `commit`: a finished edit (Undo, modified state).
export function editFxChain(node, mutate, move = null, commit = true) {
	const keys = keysOf(node);
	const next = structuredClone(chainOf(node));
	mutate(next.effects);
	node._ntfx.keys = move ? move([...keys]) : keys;
	writeChain(node, next, commit);
	render(node);
}

// The entries in a new order (`order`: their old indexes), their identities with them: FX Loader's and the FX areas' drag and drop, ↑ ↓.
export function reorderFxChain(node, order) {
	const apply = (list) => list.splice(0, list.length, ...order.map((i) => list[i]));
	editFxChain(node, apply, (keys) => (apply(keys), keys));
}
const add = (node, effects) => effects.length && editFxChain(node, (list) => list.push(...effects), (keys) => [...keys, ...effects.map(() => ++lastKey)]);

function fit(node) {
	const height = blockHeight(node);
	if (node._ntfx.wrapper.style.height === `${height}px`) return;
	node._ntfx.wrapper.style.height = `${height}px`;
	node.setDirtyCanvas(true, true);
	if (app.configuringGraph) return;
	if (!vueNodesEnabled(app)) return node.setSize([node.size[0], node.computeSize()[1]]);
	node.widgets.push(node.widgets.pop()); // Vue Nodes size the node to its rows again
}

const BUTTON_CSS = `flex:none;height:18px;min-width:18px;padding:0 4px;margin:0;border:1px solid #3d4148;border-radius:3px;background:#26282c;color:#d6d9de;font:11px ${FONT};line-height:1;cursor:pointer;`;
const button = (text, title, onClick, disabled = false, css = "") => {
	const b = el("button", BUTTON_CSS + css + (disabled ? "opacity:0.3;cursor:default;" : ""), text);
	b.type = "button";
	b.title = title;
	b.disabled = disabled;
	b.addEventListener("click", (e) => (e.stopPropagation(), onClick(e)));
	return b;
};
const onButton = (on, title, onClick) => {
	const b = button(on ? "ON" : "OFF", on ? `Enabled: click to bypass ${title}` : `Bypassed: click to enable ${title}`, onClick, false,
		`min-width:30px;font-weight:600;${on ? "background:#2f6f4f;border-color:#3c8a62;color:#ffffff;" : ""}`);
	b.dataset.nexustoolsFx = "enabled";
	return b;
};
const kindMark = (kind, title = FX_KINDS[kind].label) => Object.assign(el("span", `flex:none;width:12px;text-align:center;color:${FX_KINDS[kind].color};font:600 11px ${FONT};`, FX_KINDS[kind].icon), { title });

// --- the library: FX (searched by name, controls, the presets using it, usual words), Presets (the catalogue, by family), My Presets -------

// The tab's items, by section: [{ section, items: [{ kind, label, search, match (an entry / unit of it in the chain), add() }] }]
function libraryOf(node, tab) {
	if (tab === "fx") return [{ section: null, items: FX_MENU[0].items.map(({ value, label }) => ({ kind: "fx", label, search: fxSearchText(value), help: documentForEffect(value)?.id, match: (fx) => !fx.group && fx.id === value, add: () => add(node, menuEffects(value)) })) }];
	if (tab === "presets") {
		return FX_MENU.slice(1).map(({ group, items }) => ({
			section: group,
			items: items.map(({ value, label }) => ({ kind: "factory", label, tip: presetTip(FX_CATALOGUE[Number(value.slice(7))]), search: `${label} ${group}`.toLowerCase(), match: (fx) => fx.group?.kind === "factory" && fx.group.name === label, add: () => add(node, menuEffects(value)) })),
		}));
	}
	const mine = userChains().presets;
	return [{
		section: mine.length ? "Chain presets" : null,
		items: mine.map((p) => ({ kind: "user", label: p.name, search: p.name.toLowerCase(), chain: p, add: () => useChainPreset(node, p) })),
	}];
}

// a factory preset's tooltip: what it is for, then its modules in their order
const presetTip = (entry) => `${entry.note}\nModules: ${entry.effects.map((fx) => FX_EFFECTS[fx.id].label).join(" → ")}\nClick to add it at the end of the chain`;

// A chain preset of yours: the whole chain, in place of this one (asked first when this one holds effects).
async function useChainPreset(node, preset) {
	const n = chainOf(node).effects.length;
	if (n) {
		const message = `Replace this chain (${n} effect${n > 1 ? "s" : ""}) with your chain preset "${preset.name}"?`;
		const confirm = app.extensionManager?.dialog?.confirm;
		if (!(await (typeof confirm === "function" ? confirm({ title: "FX Loader - NexusTools", message }) : window.confirm(message)))) return;
	}
	const effects = structuredClone(preset.chain.effects);
	editFxChain(node, (list) => list.splice(0, list.length, ...effects), () => effects.map(() => ++lastKey));
	setChainPreset(node, preset.name);
	node._ntfx.key = null;
	render(node);
}

// Save Chain: as a new chain preset, or -- asked for explicitly -- over the chain preset it came from. Never an overwrite by surprise.
function saveChainMenu(node, event) {
	const origin = chainPresetOf(node);
	const save = async (update) => {
		const name = update ? origin.name : await askName("Save chain preset", origin?.name ?? "");
		if (name == null) return;
		try {
			await saveChainPreset(name, chainOf(node), update);
			setChainPreset(node, name);
			node._ntfx.key = null;
			render(node);
			toast(`Chain preset "${name}" ${update ? "updated" : "saved"}.`, "success");
		} catch (e) {
			toast(e.message);
		}
	};
	const items = [{ content: "Save as new chain preset…", callback: () => void save(false) }];
	if (origin && userChains().presets.some((p) => p.name === origin.name)) items.push({ content: `Update "${origin.name}"`, callback: () => void save(true) });
	new window.LiteGraph.ContextMenu(items, { event });
}

function renderLibrary(node) {
	const st = node._ntfx;
	const effects = chainOf(node).effects;
	const units = chainUnits(effects);
	const query = st.search.value.trim().toLowerCase();
	st.search.placeholder = { fx: "Search effects, their controls, presets…", presets: "Search factory presets…", mine: "Search my chain presets…" }[st.tab];
	for (const [id, b] of Object.entries(st.tabButtons)) {
		const on = id === st.tab;
		b.style.background = on ? ACCENT : "#26282c";
		b.style.borderColor = on ? ACCENT : "#3d4148";
		b.style.color = on ? "#ffffff" : "#d6d9de";
	}
	st.lib.replaceChildren();
	const origin = chainPresetOf(node);
	for (const { section, items } of libraryOf(node, st.tab)) {
		const shown = items.filter((it) => !query || query.split(/\s+/).every((word) => it.search.includes(word)));
		if (!shown.length) continue;
		if (section) st.lib.append(el("div", `height:18px;line-height:18px;padding:2px 6px 0;color:#8b919a;font:600 9px ${FONT};letter-spacing:0.5px;text-transform:uppercase;`, section));
		for (const it of shown) {
			// the item in the chain now: ON (one at least plays), OFF (all bypassed), x N (several instances); your chain preset: in use
			const present = it.chain
				? origin?.name === it.label ? [{ enabled: true }] : []
				: it.kind === "fx" ? effects.filter(it.match) : units.filter((u) => u.group && it.match(effects[u.start])).map((u) => ({ enabled: effects.slice(u.start, u.end).some((fx) => fx.enabled) }));
			const row = el("div", `box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;height:22px;padding:0 6px;border-radius:3px;cursor:pointer;color:#e6e6e6;font:11px ${FONT};`);
			row.title = it.tip ?? (it.chain ? `Use your chain preset ${it.label} (the whole chain)` : `Add ${it.label} at the end of the chain`);
			row.dataset.nexustoolsFxItem = it.label;
			row.addEventListener("pointerenter", () => (row.style.background = "#2c2f35"));
			row.addEventListener("pointerleave", () => (row.style.background = ""));
			row.addEventListener("click", () => it.add());
			row.append(kindMark(it.kind), el("span", "flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", it.label));
			if (it.help) row.append(button("?", `Help: ${it.label}`, () => openNexusToolsHelp({ document: it.help, anchor: nodeClientRect(node) }), false, `min-width:16px;padding:0 3px;color:${ACCENT};font-weight:600;`));
			if (present.length) {
				const on = present.some((p) => p.enabled);
				row.append(el("span", `flex:none;padding:0 5px;border-radius:3px;font:600 9px ${FONT};line-height:14px;${on ? "background:#2f6f4f;color:#ffffff;" : "background:#3a3d43;color:#b9bec6;"}`, it.chain ? "IN USE" : `${on ? "ON" : "OFF"}${present.length > 1 ? ` ×${present.length}` : ""}`));
			}
			st.lib.append(row);
		}
	}
	if (!st.lib.children.length) {
		const empty = st.tab === "mine" && !query ? "No chain presets yet: build a chain below, then Save Chain." : "Nothing matches.";
		st.lib.append(el("div", `padding:8px 6px;color:#8b919a;white-space:normal;`, empty));
	}
}

// --- the chain list: drag and drop (a unit before / after another; a module inside its preset), ↑ ↓ too ------------------------------------

function renderChain(node) {
	const st = node._ntfx;
	const effects = chainOf(node).effects;
	const units = chainUnits(effects);
	const origin = chainPresetOf(node);
	st.count.textContent = effects.length ? `${effects.length} effect${effects.length > 1 ? "s" : ""}` : "";
	st.preset.replaceChildren();
	if (origin) {
		const kind = origin.modified ? "modified" : "user";
		st.preset.append(kindMark(kind, origin.modified ? `Your chain preset "${origin.name}", changed since saved` : `Your chain preset "${origin.name}"`), el("span", `color:${FX_KINDS[kind].color};`, `${origin.name}${origin.modified ? " · Modified" : ""}`));
	}
	st.list.replaceChildren();
	if (!effects.length) st.list.append(el("div", `height:${ROW_H}px;line-height:${ROW_H}px;padding:0 6px;color:#8b919a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`, "Empty: click an effect or a preset above to add it."));
	const drop = (d, t, after) => reorderFxChain(node, dropOrder(effects, d, t, after));
	const rowEl = (indent, color) => el("div", `box-sizing:border-box;display:flex;align-items:center;gap:3px;height:${ROW_H}px;margin:0 0 ${ENTRY_GAP}px ${indent}px;padding:0 4px;border:1px solid #3a3d43;border-left:3px solid ${color};border-radius:4px;background:#1f2023;cursor:grab;`);
	const nameEl = (text, on, title) => Object.assign(el("span", `flex:1;min-width:0;color:${on ? "#e6e6e6" : "#8b919a"};font:600 11px ${FONT};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`, text), { title });
	units.forEach((u, k) => {
		const up = () => reorderFxChain(node, unitOrder(effects, k, k - 1));
		const down = () => reorderFxChain(node, unitOrder(effects, k, k + 2));
		if (!u.group) {
			const fx = effects[u.start];
			const i = u.start;
			const row = rowEl(0, FX_KINDS.fx.color);
			row.append(
				kindMark("fx"),
				nameEl(`${i + 1}  ${FX_EFFECTS[fx.id].label}`, fx.enabled, "Drag to reorder. Its controls are in the Mixer / Voice Changer strip it is connected to (FX)"),
				onButton(fx.enabled, "this effect", () => editFxChain(node, (list) => (list[i].enabled = !list[i].enabled))),
				button("↑", "Move up", up, k === 0),
				button("↓", "Move down", down, k === units.length - 1),
				button("✕", "Remove", () => editFxChain(node, (list) => list.splice(i, 1), (list) => (list.splice(i, 1), list))),
			);
			fxDragSource(row, { unit: k });
			fxDropTarget(row, { unit: k }, "y", drop);
			st.list.append(row);
			return;
		}
		const kind = unitKind(effects, u);
		const members = effects.slice(u.start, u.end);
		const on = members.some((fx) => fx.enabled);
		const open = st.open.has(u.group.key);
		const head = rowEl(0, FX_KINDS[kind].color);
		const fold = button(open ? "▾" : "▸", open ? "Fold its modules" : "Show its modules", () => {
			if (open) st.open.delete(u.group.key);
			else st.open.add(u.group.key);
			st.key = null;
			render(node);
		}, false, "min-width:16px;padding:0 2px;border-color:transparent;background:transparent;");
		head.append(
			fold,
			kindMark(kind, `${FX_KINDS[kind].label}: ${members.map((fx) => FX_EFFECTS[fx.id].label).join(" → ")}`),
			nameEl(`${u.start + 1}  ${u.group.name}${kind === "modified" ? " · Modified" : ""}`, on, `${FX_KINDS[kind].label} "${u.group.name}": ${members.length} module${members.length > 1 ? "s" : ""}, run in this order. Drag to move it whole.`),
			el("span", `flex:none;color:#8b919a;font:10px ${FONT};`, `${members.length}`),
			onButton(on, "the whole preset", () => editFxChain(node, (list) => list.slice(u.start, u.end).forEach((fx) => (fx.enabled = !on)))),
			button("↑", "Move the preset up", up, k === 0),
			button("↓", "Move the preset down", down, k === units.length - 1),
			button("✕", "Remove the preset", () => editFxChain(node, (list) => list.splice(u.start, u.end - u.start), (list) => (list.splice(u.start, u.end - u.start), list))),
		);
		fxDragSource(head, { unit: k });
		fxDropTarget(head, { unit: k }, "y", drop);
		st.list.append(head);
		if (!open) return;
		members.forEach((fx, m) => {
			const i = u.start + m;
			const row = rowEl(14, FX_KINDS[kind].color);
			row.append(
				nameEl(`${i + 1}  ${FX_EFFECTS[fx.id].label}`, fx.enabled, `A module of "${u.group.name}": drag to reorder it inside the preset. Its controls are in the strip it is connected to (FX)`),
				onButton(fx.enabled, "this module", () => editFxChain(node, (list) => (list[i].enabled = !list[i].enabled))),
				button("↑", "Move up in the preset", () => reorderFxChain(node, entryOrder(effects, i, i - 1)), m === 0),
				button("↓", "Move down in the preset", () => reorderFxChain(node, entryOrder(effects, i, i + 2)), m === members.length - 1),
				button("✕", "Remove this module", () => editFxChain(node, (list) => list.splice(i, 1), (list) => (list.splice(i, 1), list))),
			);
			fxDragSource(row, { entry: i, group: u.group.key });
			fxDropTarget(row, { entry: i, group: u.group.key }, "y", drop);
			st.list.append(row);
		});
	});
}

// Rebuilt from the chain (an edit, a load, Undo), the library's tab and search, the folds, your chain presets.
function render(node) {
	const st = node._ntfx;
	const key = JSON.stringify([widgetOf(node, "chain")?.value, st.tab, st.search.value, [...st.open], st.mine, node.properties?.[CHAIN_PRESET_PROPERTY] ?? null]);
	if (key === st.key) return;
	st.key = key;
	renderLibrary(node);
	renderChain(node);
	fit(node);
}

app.registerExtension({
	name: "NexusTools.FxLoader",
	// a loaded workflow, Undo: the chain widget is restored after onNodeCreated
	// A link on `chain` (made before its slot was removed) is kept -- it still replaces the edited chain, as it did -- and pointed out once.
	afterConfigureGraph() {
		const nodes = (app.graph?._nodes ?? []).filter((node) => node.type === NODE_CLASS && node._ntfx);
		for (const node of nodes) (node._ntfx.key = null), render(node), renderStatus(node), fit(node);
		requestAnimationFrame(() => nodes.forEach((node) => node._ntfx && showVueDestination(node)));
		const linked = nodes.filter((node) => node.inputs?.some((i) => i.name === "chain" && i.link != null));
		if (linked.length) toast(`${linked.map((node) => `FX Loader #${node.id}`).join(", ")}: its internal "chain" input is linked (an older workflow). The link replaces the effects edited on the node: remove it.`);
	},
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== NODE_CLASS) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const r = onNodeCreated?.apply(this, arguments);
			const w = widgetOf(this, "chain");
			w.hidden = true; // edited in the block; keeps its value (configure() restores it)
			w.options.hidden = true;
			dropInternalSlots(this, ["chain"]); // edited in the block only: never a link
			const wrapper = el("div", `display:flex;flex-direction:column;box-sizing:border-box;width:100%;padding:0 2px;font:11px ${FONT};`);
			const tabs = el("div", "display:flex;gap:3px;height:22px;flex:none;");
			const tabButtons = {};
			for (const [id, label] of TABS) {
				const b = button(label, { fx: "The effects, one by one", presets: "The factory presets, by family", mine: "Your saved chain presets (Save Chain)" }[id], () => {
					this._ntfx.tab = id;
					this.properties ??= {};
					this.properties[TAB_PROPERTY] = id;
					render(this);
				}, false, "flex:1;height:22px;font-weight:600;");
				tabButtons[id] = b;
				tabs.append(b);
			}
			const search = el("input", `box-sizing:border-box;flex:none;width:100%;height:22px;margin:3px 0;padding:0 6px;border:1px solid #3d4148;border-radius:3px;background:#1b1c1f;color:#e6e6e6;font:11px ${FONT};`);
			search.type = "search";
			search.addEventListener("input", () => render(this));
			search.addEventListener("keydown", (e) => e.stopPropagation()); // typed here, never a canvas shortcut
			const lib = el("div", `flex:none;height:${LIB_H}px;overflow-y:auto;border:1px solid #2c2c2c;border-radius:4px;background:#17181a;`);
			lib.addEventListener("wheel", (e) => lib.scrollHeight > lib.clientHeight && e.stopPropagation(), { passive: true }); // scrolls the list, not the canvas
			const chainHead = el("div", `display:flex;align-items:center;gap:6px;height:${CHAIN_HEAD_H - 4}px;margin:4px 0 0;flex:none;color:#b9bec6;font:600 10px ${FONT};letter-spacing:0.4px;white-space:nowrap;`);
			const preset = el("span", "display:flex;align-items:center;gap:3px;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:600;letter-spacing:0;");
			const count = el("span", "flex:1;text-align:right;color:#8b919a;font-weight:400;");
			const saveChain = button("Save Chain", "Save the whole chain (its effects, presets, parameters, order and Enabled) as a chain preset of yours: My Presets", (e) => saveChainMenu(this, e), false, "font-weight:600;letter-spacing:0;");
			chainHead.append(el("span", "flex:none;", "CHAIN"), preset, count, saveChain);
			const list = el("div", "flex:1;min-height:0;");
			wrapper.append(tabs, search, lib, chainHead, list);
			const tab = this.properties?.[TAB_PROPERTY];
			this._ntfx = { wrapper, tabButtons, search, lib, preset, count, list, dest: "", shared: false, tab: TABS.some(([id]) => id === tab) ? tab : "fx", open: new Set(), mine: 0, key: null, keys: null, status: null, sharedSaid: false };
			// My Presets and the chain's preset status follow your saved chain presets (loaded once, then each save)
			const refresh = () => this._ntfx && ((this._ntfx.mine += 1), render(this));
			userChains().ready.then(refresh, refresh);
			onFxPresetsChange(refresh);
			const widget = this.addDOMWidget("nexustools_fx_loader", "div", wrapper, { serialize: false });
			widget.serialize = false;
			widget.computeSize = (width) => [Math.max(width || 0, MIN_W), blockHeight(this)];
			render(this);
			renderStatus(this);
			wrapper.style.height = `${blockHeight(this)}px`;
			if (this.size) this.size = this.computeSize();
			requestAnimationFrame(() => this._ntfx && showVueDestination(this)); // Vue Nodes: its header is made after the node
			return r;
		};

		// the ink the title was drawn with (selected, palette, or picked by another extension): the destination takes the same
		nodeType.prototype.drawTitleText = function (ctx, opts) {
			const r = Object.getPrototypeOf(nodeType.prototype).drawTitleText.apply(this, arguments);
			if (this._ntfx && !opts?.low_quality) this._ntfx.titleColor = ctx.fillStyle;
			return r;
		};

		const onDrawForeground = nodeType.prototype.onDrawForeground;
		nodeType.prototype.onDrawForeground = function (ctx) {
			onDrawForeground?.apply(this, arguments);
			drawDestination(this, ctx);
		};

		const onConfigure = nodeType.prototype.onConfigure;
		nodeType.prototype.onConfigure = function () {
			const r = onConfigure?.apply(this, arguments);
			dropInternalSlotsLater(this, ["chain"]);
			if (this._ntfx) {
				const tab = this.properties?.[TAB_PROPERTY];
				if (TABS.some(([id]) => id === tab)) this._ntfx.tab = tab;
				this._ntfx.key = null;
				render(this);
				this._ntfx.wrapper.style.height = `${blockHeight(this)}px`;
			}
			return r;
		};

		// one destination: a link to another input refused (the one it has kept; the same input again is a reconnection)
		const onConnectOutput = nodeType.prototype.onConnectOutput;
		nodeType.prototype.onConnectOutput = function (slot, type, input, target, targetSlot) {
			if (onConnectOutput?.apply(this, arguments) === false) return false;
			if (!destinations(this).some((l) => String(l.target_id) !== String(target?.id) || l.target_slot !== targetSlot)) return true;
			toast(ONE_DESTINATION);
			return false;
		};

		const onConnectInput = nodeType.prototype.onConnectInput;
		nodeType.prototype.onConnectInput = function (slot) {
			if (replacesInternalLink(this, slot, ["chain"])) return false;
			return onConnectInput ? onConnectInput.apply(this, arguments) : true;
		};

		// a link made or gone (a load included): what its Mixer said no longer holds -- it says again on its next look
		// (an older workflow's link on `chain` removed: its slot goes too, once LiteGraph has finished the disconnection)
		const onConnectionsChange = nodeType.prototype.onConnectionsChange;
		nodeType.prototype.onConnectionsChange = function () {
			if (this.inputs?.some((i) => i.name === "chain" && i.link == null)) dropInternalSlotsLater(this, ["chain"]);
			const r = onConnectionsChange?.apply(this, arguments);
			if (this._ntfx) {
				this._ntfx.status = null;
				renderStatus(this);
			}
			return r;
		};

		const computeSize = nodeType.prototype.computeSize;
		nodeType.prototype.computeSize = function () {
			const size = computeSize.apply(this, arguments);
			size[0] = Math.max(size[0], MIN_W);
			return size;
		};
	},
});
