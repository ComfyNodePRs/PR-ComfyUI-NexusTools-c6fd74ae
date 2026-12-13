import { app } from "../../scripts/app.js";

// Displays the "fps" widget on Save Video - NexusTools with the minimal
// number of decimals actually needed (up to 3), matching how
// VideoHelperSuite's frame_rate widget looks: 24 -> "24", 23.976 -> "23.976".
// Only the *display* precision is touched; the widget stays a normal FLOAT
// widget and its stored/serialized value is never rounded or altered.

const TARGET_NODE = "NexusTools_SaveVideo";
const TARGET_WIDGET = "fps";
const MAX_DECIMALS = 3;

function minimalPrecision(value) {
	if (typeof value !== "number" || !isFinite(value)) return 0;
	for (let p = 0; p <= MAX_DECIMALS; p++) {
		if (Math.abs(value - Number(value.toFixed(p))) < 1e-9) return p;
	}
	return MAX_DECIMALS;
}

// The widget's own `value` accessor (BaseWidget: the reactive `_state.value`
// that Nodes 2.0 shows and the prompt reads) stays the single source of
// truth; this only adds the precision update on writes.
function useVariablePrecisionDisplay(widget) {
	let proto = Object.getPrototypeOf(widget);
	let base;
	while (proto && !(base = Object.getOwnPropertyDescriptor(proto, "value"))) proto = Object.getPrototypeOf(proto);

	Object.defineProperty(widget, "value", {
		configurable: true,
		enumerable: true,
		get() {
			return base.get.call(this);
		},
		set(v) {
			base.set.call(this, v);
			widget.options.precision = minimalPrecision(v);
		},
	});

	// Initialize precision for the widget's starting value.
	widget.options.precision = minimalPrecision(widget.value);
}

app.registerExtension({
	name: "NexusTools.SaveVideoFpsDisplay",
	async beforeRegisterNodeDef(nodeType, nodeData) {
		if (nodeData.name !== TARGET_NODE) return;

		const onNodeCreated = nodeType.prototype.onNodeCreated;
		nodeType.prototype.onNodeCreated = function () {
			const result = onNodeCreated?.apply(this, arguments);
			const widget = this.widgets?.find((w) => w.name === TARGET_WIDGET);
			if (widget) useVariablePrecisionDisplay(widget);
			return result;
		};
	},
});
