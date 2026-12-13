// NexusTools Drag & Drop > Image / Video / Audio: which loader the image, video or audio files dropped on an empty spot of the canvas create,
// one node per file (Settings > NexusTools > Drag & Drop, one setting per media).
//
// ComfyUI's own drop is one document listener that skips an event already defaultPrevented (scripts/app.ts addDropHandler). This module
// listens on the graph canvas element, which the drop reaches first, and prevents the default only for a drop it takes WHOLE: files all of
// one media (ComfyUI ignores image/bmp, so does this), that media's setting on a loader, no node under the cursor. Everything else -- mixed
// media, other types, a URL, a drop on a node (Classic: a node is drawn in the canvas; Nodes 2.0: a node is a DOM element beside it, so its
// drops never reach this listener) -- goes on to ComfyUI unchanged.
//
// A taken drop creates the loaders where the files were dropped, in a row left to right (several images make no Batch Images), in the graph
// shown then (a subgraph included), and hands each its file through the loader's own upload: node.pasteFiles(), the API ComfyUI gives every
// node with an upload widget (LoadImage, both Pixaroma image loaders, LoadVideo, LoadAudio), else node.onDragDrop() with a real drop event
// (the VHS loaders, NexusTools Load Audio), else the Pixaroma audio / video loaders' own upload (nexustools_pixaroma_drop.js).
// Either reports its own upload failure and leaves the node empty. A loader that is not installed,
// or a VHS loader given a type it does not read, is replaced by ComfyUI's loader of that media, file by file.
// A normal drop never reads the files' metadata and never opens a workflow. Ctrl + drop of ONE file opens its workflow through ComfyUI's own
// app.handleFile() when the file holds one (workflow, prompt or A1111 parameters, as ComfyUI looks for them); otherwise it creates the loader.
// Ctrl + several files creates their loaders (there is no one workflow to open).
// A WAV file holds its workflow where ComfyUI does not look: the NXWF chunk Save Audio writes (nodes/file_publish.py). app.handleFile -- what
// ComfyUI's drop of one file and its Open file picker call -- is wrapped to open it (wavWorkflow); anything else goes on to ComfyUI as it was.

import { app } from "../../scripts/app.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";
import { isPixaromaLoader, uploadToPixaroma } from "./nexustools_pixaroma_drop.js";

// ComfyUI's metadata parser is INTERNAL to the frontend (its scripts/metadata/parser.js shim warns it may change): looked up at each
// use. Without it, Ctrl + drop is left to ComfyUI (app.handleFile), which opens a workflow or creates its own loader.
const metadataParser = () => window.comfyAPI?.parser?.getWorkflowDataFromFile;

const hasWorkflow = (data) => !!(data?.workflow || data?.prompt || data?.parameters);

// The workflow of a WAV file's NXWF chunk (written before its audio), or null: not a WAV, no chunk, a malformed file. Reads the chunk headers
// only, never the audio.
const WAV_TYPES = ["audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave"];
const fourCC = (view, at) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(at + i)));
export async function wavWorkflow(file) {
	if (!file || !(WAV_TYPES.includes(file.type) || /\.wav$/i.test(file.name ?? ""))) return null;
	try {
		const head = new DataView(await file.slice(0, 12).arrayBuffer());
		if (head.byteLength < 12 || fourCC(head, 0) !== "RIFF" || fourCC(head, 8) !== "WAVE") return null;
		for (let at = 12; at + 8 <= file.size; ) {
			const chunk = new DataView(await file.slice(at, at + 8).arrayBuffer());
			const name = fourCC(chunk, 0);
			const size = chunk.getUint32(4, true);
			if (name === "NXWF") {
				const workflow = JSON.parse(new TextDecoder().decode(await file.slice(at + 8, at + 8 + size).arrayBuffer()));
				return workflow && typeof workflow === "object" && !Array.isArray(workflow) ? workflow : null;
			}
			if (name === "data") return null; // (written before the audio)
			at += 8 + size + (size & 1);
		}
	} catch (error) {
		console.warn(`[NexusTools] ${file.name}: its workflow could not be read`, error);
	}
	return null;
}

// Per media: its setting, the files it takes, and ComfyUI's loader of it (the fallback).
const MEDIA = [
	{ setting: SETTING_IDS.imageDrop, takes: (type) => type.startsWith("image/") && type !== "image/bmp", native: "LoadImage" },
	{ setting: SETTING_IDS.videoDrop, takes: (type) => type.startsWith("video/"), native: "LoadVideo" },
	{ setting: SETTING_IDS.audioDrop, takes: (type) => type.startsWith("audio/"), native: "LoadAudio" },
];

// What the VHS upload loaders read (videohelpersuite web/js/VHS.core.js addUploadWidget); their drop handler refuses anything else.
const VHS_VIDEO_TYPES = ["video/webm", "video/mp4", "video/x-matroska"];
const ACCEPTED_TYPES = {
	VHS_LoadVideo: VHS_VIDEO_TYPES,
	VHS_LoadVideoFFmpeg: VHS_VIDEO_TYPES,
	VHS_LoadAudioUpload: ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg"],
};

// The loaders of one drop stand side by side: their heights grow when their preview loads, their widths do not.
const ROW_GAP = 30;

// The files a drop carries when they are all of one media, and that media; else null (the drop is not one this module takes).
export function droppedFiles(dataTransfer) {
	const files = Array.from(dataTransfer?.files ?? []);
	const media = files.length ? MEDIA.find((m) => m.takes(files[0].type)) : null;
	return media && files.every((file) => media.takes(file.type)) ? { files, media } : null;
}

// The node type a dropped file creates: the chosen loader when it is installed and reads the file, else ComfyUI's loader of the media.
export function loaderType(choice, media, file) {
	if (!LiteGraph.registered_node_types[choice]) return media.native;
	return ACCEPTED_TYPES[choice]?.includes(file.type) === false ? media.native : choice;
}

function createLoader(type, graph, pos, file, native) {
	const node = LiteGraph.createNode(type);
	node.pos = pos;
	graph.add(node);
	if (isPixaromaLoader(type)) {
		graph.change();
		return node; // its file is uploaded by createLoaders (nexustools_pixaroma_drop.js)
	}
	if (node.pasteFiles) {
		node.pasteFiles([file]);
	} else {
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(file);
		// VHS's handler is async: its upload ends later and reports its own failure, so only a synchronous false is a refusal (NexusTools Load
		// Audio's claims every file at once and reports a refused one itself)
		if (node.onDragDrop(new DragEvent("drop", { dataTransfer })) === false) {
			graph.remove(node);
			return createLoader(native, graph, pos, file, native);
		}
	}
	graph.change();
	return node;
}

// One loader per file, left to right from the drop point. A file whose loader fails at once is reported; the next files go on. The Pixaroma
// audio / video loaders get their files once uploaded; the workflow's state is captured once they all have (one Undo step for the drop).
// No change transaction is held meanwhile: a workflow tab left during the uploads must still save the new nodes.
function createLoaders(choice, media, graph, [x, y], files) {
	const workflow = app.extensionManager.workflow.activeWorkflow;
	const uploads = [];
	for (const file of files) {
		try {
			const node = createLoader(loaderType(choice, media, file), graph, [x, y], file, media.native);
			if (isPixaromaLoader(node.type)) uploads.push(uploadToPixaroma(node, file, workflow));
			x += node.size[0] + ROW_GAP;
		} catch (error) {
			app.extensionManager.toast.add({ severity: "error", summary: "NexusTools", detail: `${file.name} was not loaded: ${error}`, life: 5000 });
		}
	}
	if (!uploads.length) return;
	Promise.allSettled(uploads).then(() => {
		if (app.extensionManager.workflow.activeWorkflow !== workflow) return;
		const tracker = workflow.changeTracker;
		// frontend 1.43.17 only has checkState(), which 1.52.7 deprecates for captureCanvasState()
		(tracker.captureCanvasState ?? tracker.checkState).call(tracker);
	});
}

async function onCanvasDrop(event) {
	if (event.defaultPrevented) return;
	const dropped = droppedFiles(event.dataTransfer);
	if (!dropped) return;
	const { files, media } = dropped;
	const choice = getNexusToolsSetting(media.setting);
	if (choice === "original") return;
	const canvas = app.canvas;
	const graph = canvas.graph;
	canvas.adjustMouseEvent(event);
	if (!graph || graph.getNodeOnPos(event.canvasX, event.canvasY)) return;
	event.preventDefault();
	const pos = [event.canvasX, event.canvasY];
	if (!event.ctrlKey || files.length > 1) return createLoaders(choice, media, graph, pos, files);

	const [file] = files;
	const parse = metadataParser();
	if (!parse) return app.handleFile(file, "file_drop");
	const workflow = app.extensionManager.workflow.activeWorkflow;
	let data;
	try {
		data = await parse(file);
		if (!hasWorkflow(data) && (await wavWorkflow(file))) data = { workflow: true }; // (opened by the app.handleFile wrapper)
	} catch (error) {
		// as ComfyUI's own drop does when its parser throws (frontend 1.43.17's Ogg reader on some Opus files): say so, create nothing
		app.extensionManager.toast.add({ severity: "error", summary: "NexusTools", detail: `${file.name} could not be read: ${error}`, life: 5000 });
		return;
	}
	if (app.extensionManager.workflow.activeWorkflow !== workflow || app.canvas.graph !== graph) {
		app.extensionManager.toast.add({ severity: "warn", summary: "NexusTools", detail: `${file.name} was not loaded: the workflow shown changed while it was read. Drop it again.`, life: 5000 });
		return;
	}
	if (hasWorkflow(data)) return app.handleFile(file, "file_drop");
	return createLoaders(choice, media, graph, pos, files);
}

app.registerExtension({
	name: "NexusTools.ImageDrop",
	setup() {
		app.canvas.canvas.addEventListener("drop", onCanvasDrop); // the same function: adding it again is a no-op
		// a WAV with a workflow opens it as ComfyUI opens a FLAC's (loadGraphData: loaded, never run); every other file goes on unchanged
		const handleFile = app.handleFile;
		if (handleFile && !handleFile._nexustoolsWav) {
			app.handleFile = async function (file, source, options) {
				const workflow = await wavWorkflow(file);
				if (!workflow) return handleFile.apply(this, arguments);
				await app.loadGraphData(workflow, true, true, file.name.replace(/\.\w+$/, ""), { openSource: source, deferWarnings: options?.deferWarnings });
			};
			app.handleFile._nexustoolsWav = true;
		}
		const picker = document.getElementById("comfy-file-input"); // ComfyUI's Open: WAV files too
		if (picker && !picker.accept.includes(".wav")) picker.accept += ",.wav,audio/wav,audio/x-wav";
	},
});
