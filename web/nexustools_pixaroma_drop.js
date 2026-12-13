// Drag & Drop into the Pixaroma audio / video loaders (Pixaroma 1.4.157), used by nexustools_image_drop.js. These loaders have no
// pasteFiles / onDragDrop: a dropped file goes through the same upload and the same node update as their own Upload button, without
// calling their private JS.
//   PixaromaLoadAudio         ComfyUI's /upload/image (what Pixaroma's uploadAudio posts); the name goes into node.properties.loadAudioState,
//                             its saved state, as its selectFile writes it; then onConfigure, the hook Pixaroma redraws its face from.
//   PixaromaLoadVideo / Frame Pixaroma's /pixaroma/api/load_video/upload (its naming, formats and size limit); the name goes into the
//                             `video` combo, then its callback, which Pixaroma wraps to refresh the preview (and Frame's fps / frames).
// The result is applied only while the node is still in the workflow it was dropped in, shown on screen; a failed upload is reported with
// the file's name and leaves the node empty.

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const VIDEO = { route: "/pixaroma/api/load_video/upload", field: "file", apply: applyVideo };
const UPLOADS = {
	PixaromaLoadAudio: { route: "/upload/image", field: "image", apply: applyAudio },
	PixaromaLoadVideo: VIDEO,
	PixaromaLoadVideoFrame: VIDEO,
};

export const isPixaromaLoader = (type) => Object.hasOwn(UPLOADS, type);

function applyAudio(node, name) {
	node.properties.loadAudioState = { ...node.properties.loadAudioState, file: name, start: 0, length: 5, whenUnwired: "whole" };
	node.onConfigure?.(node.serialize());
}

function applyVideo(node, name) {
	const widget = node.widgets.find((w) => w.name === "video");
	if (!widget.options.values.includes(name)) widget.options.values = [...widget.options.values, name].sort();
	widget.value = name;
	widget.callback?.(name);
}

async function upload({ route, field }, file) {
	const body = new FormData();
	body.append(field, file, file.name);
	if (field === "image") body.append("type", "input");
	const res = await api.fetchApi(route, { method: "POST", body });
	const data = await res.json().catch(() => ({}));
	if (res.status !== 200) throw new Error(data.error || `${res.status} ${res.statusText}`);
	return data.subfolder ? `${data.subfolder}/${data.name}` : data.name;
}

const toast = (severity, detail) => app.extensionManager.toast.add({ severity, summary: "NexusTools", detail, life: 5000 });

// Uploads `file` for `node`, created in `workflow`, and applies it to the node.
export async function uploadToPixaroma(node, file, workflow) {
	const how = UPLOADS[node.type];
	let name;
	try {
		name = await upload(how, file);
	} catch (error) {
		toast("error", `${file.name} was not loaded into ${node.title}: ${error.message}`);
		return;
	}
	if (app.extensionManager.workflow.activeWorkflow !== workflow) {
		toast("warn", `${file.name} was uploaded, but the workflow shown changed before it reached its node. Drop it again.`);
		return;
	}
	if (!node.graph) return; // the node was deleted meanwhile
	how.apply(node, name);
	node.setDirtyCanvas(true, true);
}
