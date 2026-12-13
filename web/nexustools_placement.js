// Where a NexusTools floating panel opens next to a node (the Speaker's settings panel, a node's Help). A PURE module (node --test).
// All rectangles are client pixels ({ left, top, right, bottom } / { width, height }).

// To the RIGHT of the node when it fits in the viewport, else to its LEFT; when neither side fits, the side with more room, kept inside the
// viewport (it may then cover part of the node). Vertically it starts at the node's top, kept inside the viewport.
export function placeBesideNode(nodeRect, panelSize, viewport, gap = 10, margin = 8) {
	const top = Math.max(margin, Math.min(nodeRect.top, viewport.height - margin - panelSize.height));
	if (nodeRect.right + gap + panelSize.width <= viewport.width - margin) return { left: nodeRect.right + gap, top, side: "right" };
	if (nodeRect.left - gap - panelSize.width >= margin) return { left: nodeRect.left - gap - panelSize.width, top, side: "left" };
	const left = viewport.width - nodeRect.right >= nodeRect.left ? viewport.width - margin - panelSize.width : margin;
	return { left: Math.max(margin, left), top, side: "inside" };
}

// A side panel's size: its preferred size, narrowed to the wider free side of the node and shrunk to the viewport (a margin on every side),
// never below a readable minimum (placeBesideNode then falls back to "inside").
export function besidePanelSize(preferred, nodeRect, viewport, gap = 10, margin = 8, minimum = { width: 280, height: 240 }) {
	const room = Math.max(viewport.width - margin - gap - nodeRect.right, nodeRect.left - gap - margin);
	return {
		width: Math.max(Math.min(minimum.width, viewport.width), Math.min(preferred.width, viewport.width - 2 * margin, room)),
		height: Math.max(Math.min(minimum.height, viewport.height), Math.min(preferred.height, viewport.height - 2 * margin)),
	};
}
