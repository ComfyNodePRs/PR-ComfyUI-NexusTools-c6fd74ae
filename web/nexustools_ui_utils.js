// Small UI primitives the node files share: how a time is shown, a node's toast, whether ComfyUI shows Vue Nodes, where a link comes from,
// the input slots of internal widgets. Pure, with no
// imports: what they read of ComfyUI (its `app`) is passed in.

// Seconds as the players show them: m:ss.mmm (h:mm:ss.mmm from an hour), rounded to the millisecond.
export function formatTime(sec) {
	const ms = Math.round(Math.max(0, sec) * 1000);
	const s = Math.floor(ms / 1000);
	const pad = (n, w = 2) => String(n).padStart(w, "0");
	const clock = s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}` : `${Math.floor(s / 60)}`;
	return `${clock}:${pad(s % 60)}.${pad(ms % 1000, 3)}`;
}

// A message under the title `summary` (the node's name) through ComfyUI's toast service for 6 s; the console when there is no service.
export function toastAs(app, summary, severity, detail) {
	const t = app.extensionManager?.toast;
	if (t?.add) t.add({ severity, summary, detail, life: 6000 });
	else console.warn("[NexusTools]", detail);
}

// `text` cut into lines that fit `width` with ctx's font: at spaces, and inside a word (a long folder path) only when it fits no line alone.
export function wrapText(ctx, text, width) {
	const lines = [];
	let line = "";
	for (const word of String(text).split(/\s+/).filter(Boolean)) {
		const next = line ? `${line} ${word}` : word;
		if (ctx.measureText(next).width <= width) {
			line = next;
			continue;
		}
		if (line) lines.push(line);
		line = word;
		while (line.length > 1 && ctx.measureText(line).width > width) {
			let cut = line.length - 1;
			while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > width) cut--;
			lines.push(line.slice(0, cut));
			line = line.slice(cut);
		}
	}
	if (line) lines.push(line);
	return lines;
}

// Nodes named short enough for a one-line status: "Voice Changer #113, #114", "Speaker Diarization #63, Voice Changer #114".
export function shortNodeList(nodes) {
	const name = (n) => String(n.title || n.type).replace(/ - NexusTools$/, "");
	const names = new Set(nodes.map(name));
	return names.size === 1 ? `${[...names][0]} ${nodes.map((n) => `#${n.id}`).join(", ")}` : nodes.map((n) => `${name(n)} #${n.id}`).join(", ");
}

// Does ComfyUI show Vue Nodes (Nodes 2.0) rather than the classic canvas? A settings service that throws is not caught here.
export const vueNodesEnabled = (app) => !!app.extensionManager?.setting?.get("Comfy.VueNodes.Enabled");

// The node a link really comes from: legacy Reroutes are walked upstream (null: not connected to a node). Nothing else is: a Preview Audio -
// NexusTools is an AUDIO buffer whose output exists only once a run has executed (or Continued) it, whatever its Pause | Pass.
export function linkSource(graph, linkId) {
	const linkOf = (id) => (id == null ? null : (graph?.links?.get?.(id) ?? graph?.links?.[id]));
	let link = linkOf(linkId);
	let origin = link && graph.getNodeById(link.origin_id);
	while (origin?.type === "Reroute") {
		link = linkOf(origin.inputs?.[0]?.link);
		origin = link && graph.getNodeById(link.origin_id);
	}
	return origin ?? null;
}

// ComfyUI gives every widget an input slot, the Python `socketless` flag notwithstanding: the slots of the internal widgets `names` are
// removed while unlinked -- on creation, and again after a load, a paste or an Undo, which put saved ones back. A linked one (an older
// workflow) is kept, never disconnected: the names still linked are returned for the node to point out.
export function dropInternalSlots(node, names) {
	for (let i = (node.inputs?.length ?? 0) - 1; i >= 0; i--) if (names.includes(node.inputs[i].name) && node.inputs[i].link == null) node.removeInput(i);
	return (node.inputs ?? []).filter((i) => names.includes(i.name)).map((i) => i.name);
}

// The same, once the current configure() or disconnection is over: a copy is a clone() configured with every link cleared (the slots
// must reach the clipboard), and a paste links its nodes only after configuring them. A node off the graph by then (that clone, a
// removed node) is left alone.
export function dropInternalSlotsLater(node, names) {
	setTimeout(() => node.graph && dropInternalSlots(node, names));
}

// An older workflow's internal link is never replaced: a drop on the node's title or body (ComfyUI gives it to the first input of its
// type, linked or not) is refused there. A paste links its copies' slots while they are still free.
export const replacesInternalLink = (node, slot, names) => names.includes(node.inputs?.[slot]?.name) && node.inputs[slot].link != null;
