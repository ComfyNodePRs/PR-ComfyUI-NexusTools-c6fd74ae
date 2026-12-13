// NexusTools Loader status: the ONE runtime instance (Phase 7A).
//
// nexustools_loader_status.js is pure and takes its side effects as arguments; this file wires them to the real frontend once:
//   * the status request is the existing read-only route (GET /nexustools/diarization/models, never cached),
//   * every change of a Loader's runtime status goes out as { type: "status", loader } on the Loader event line, so the Loader's own
//     widgets can repaint.
// diarization_models_loader.js (the Loader's UI) imports THIS instance, so there is exactly one status record per Loader node.

import { api } from "../../scripts/api.js";
import { CATALOGUE_URL, createLoaderStatusStore, emitLoaderEvent } from "./nexustools_loader_status.js";

export const loaderStatusStore = createLoaderStatusStore({
	fetchCatalogue: async () => {
		const res = await api.fetchApi(CATALOGUE_URL, { cache: "no-store" });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return res.json();
	},
	onChange: (loader, record) => emitLoaderEvent({ type: "status", loader, record }),
});
