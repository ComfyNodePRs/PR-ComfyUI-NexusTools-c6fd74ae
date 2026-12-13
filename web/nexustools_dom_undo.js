import { app } from "../../scripts/app.js";

// Nodes 2.0 Undo / Redo: ComfyUI's ChangeTracker restores a state with app.loadGraphData(state, clean = false), which recreates every node
// under its same id; the frontend's WidgetDOM component, kept for that id, mounts a DOM widget's element only when it is first mounted
// (ComfyUI frontend 1.43.17 to 1.52.7 at least). The screen then keeps the REMOVED node's element -- its listeners write to that dead node --
// and the new node's element is never attached. Around every graph load, a NexusTools DOM widget whose element is not on the page while the
// element its predecessor showed still is (same graph, node id, node type and widget name, a node no longer in the graph) takes that place:
// replaceWith, what WidgetDOM itself does when it mounts. A load the frontend mounted itself, Classic (the canvas overlay holds the elements,
// never a Vue node) and other packs' widgets are left as they are. Nothing outlives one load but weak references.

const isNexusTools = (node) => typeof node?.type === "string" && node.type.startsWith("NexusTools_");
const domWidgets = (node) => (node.widgets ?? []).filter((w) => w.element instanceof HTMLElement);
const keyOf = (graph, node, widget) => `${graph.id}|${node.id}|${node.type}|${widget.name}`;
const hostOf = (node) => document.querySelector(`[data-node-id="${CSS.escape(String(node.id))}"]`);
const owners = new WeakMap(); // element -> the node it was created for (weak: a removed node and its element can go)
let shown = null; // key -> { node, element } on the page when a load starts; dropped when it ends

// The element a node's widget shows on the page: its own, else (an earlier load left a predecessor's there) the one in its Vue node made
// for that widget name and node type.
function shownElement(node, widget) {
	if (widget.element.isConnected) return widget.element;
	for (const el of hostOf(node)?.querySelectorAll("*") ?? []) {
		const owner = owners.get(el);
		if (owner && owner !== node && owner.type === node.type && domWidgets(owner).some((w) => w.element === el && w.name === widget.name)) return el;
	}
	return null;
}

app.registerExtension({
	name: "NexusTools.DomWidgetUndo",
	beforeConfigureGraph() {
		const graph = app.canvas?.graph ?? app.graph;
		shown = new Map();
		for (const node of graph?._nodes ?? []) {
			if (!isNexusTools(node)) continue;
			for (const widget of domWidgets(node)) {
				owners.set(widget.element, node);
				const element = shownElement(node, widget);
				if (element) shown.set(keyOf(graph, node, widget), { node, element });
			}
		}
	},
	afterConfigureGraph() {
		const before = shown;
		shown = null;
		const graph = app.canvas?.graph ?? app.graph;
		if (!before?.size || !graph) return;
		const live = new Set(graph._nodes);
		for (const node of graph._nodes ?? []) {
			if (!isNexusTools(node)) continue;
			for (const widget of domWidgets(node)) {
				owners.set(widget.element, node);
				const prev = before.get(keyOf(graph, node, widget));
				if (!prev || widget.element.isConnected || prev.node === node || live.has(prev.node)) continue;
				if (prev.element.isConnected && hostOf(node)?.contains(prev.element)) prev.element.replaceWith(widget.element);
			}
		}
	},
});
