// NexusTools Help - the document index (Phase 6A).
//
// The ONE list of Help documents. nexustools_help.js builds the navigation, the search and every
// document URL from it, and nothing else keeps a document list. To add a page: create
// web/docs/<id>/en_US.md and add one entry to HELP_DOCUMENTS below.
//
// A document id is its folder under web/docs/ (and the URL path of its files):
//     nodes/<node_id>       one page per node (node_id = the Python schema node_id)
//     models/<model id>     a model's installation page (the id the Python catalogue reports)
//     guides/<name>         general guides
//
// Only the Help TEXT is ever localised. Node, input, output and widget names, backend ids, file names
// and paths stay in English in every language.

export const DEFAULT_LOCALE = "en_US";

// The Help languages (<language>_<REGION>), in the order the Help window and the Default Help Language setting list them. A page exists in a
// language when web/docs/<id>/<locale>.md does (the server lists them: nodes/help_api.py); any other page shows its en_US text, marked as
// not translated.
export const SUPPORTED_LOCALES = ["en_US", "fr_FR", "es_ES", "de_DE", "it_IT", "zh_CN", "ja_JP", "ko_KR"];

// Each language named in itself.
export const LOCALE_NAMES = {
	en_US: "English",
	fr_FR: "Français",
	es_ES: "Español",
	de_DE: "Deutsch",
	it_IT: "Italiano",
	zh_CN: "中文",
	ja_JP: "日本語",
	ko_KR: "한국어",
};

// The sidebar groups, in their order (Pixaroma's collapsible sections): a node page is in the group of its schema category
// (NexusTools/Audio ...; NexusTools/Utils shows as Tools), the overview in Start here, the model pages in Models, the effect guides in FX -- a
// group with a `parent` is shown inside that group (Audio > FX). The emoji is drawn by the platform's font: no image file.
export const HELP_GROUPS = [
	{ id: "start", title: "Start here", icon: "🚀" },
	{ id: "audio", title: "Audio", icon: "🔊" },
	{ id: "video", title: "Video", icon: "🎬" },
	{ id: "utils", title: "Tools", icon: "🔧" },
	{ id: "diarization", title: "Diarization", icon: "👥" },
	{ id: "models", title: "Models", icon: "📦" },
	{ id: "effects", title: "FX", icon: "🎛️", parent: "audio" },
];

// id (its folder under web/docs/: nodes/, models/ or guides/), title (English UI name), group (its sidebar group), keywords (extra search terms; the page text is searched too).
export const HELP_DOCUMENTS = [
	{
		id: "nodes/NexusTools_SpeakerDiarization",
		title: "Speaker Diarization",
		group: "diarization",
		keywords: ["speaker", "diarization", "vocals", "separation", "manual selection", "minimum region duration", "min_duration_on_ms", "pause", "pass", "continue", "continue checkpoint limit", "checkpoint limit", "downstream", "regenerate", "regenerate scope", "scoped regenerate", "group", "checkpoint", "maximum audio duration", "speaker settings", "save as default", "notifications", "waveform", "segments_info"],
	},
	{
		id: "nodes/NexusTools_DiarizationModelsLoader",
		title: "Diarization Models Loader",
		group: "diarization",
		keywords: ["diarization_models", "bundle", "model A", "model B", "model C", "model D", "enable", "switch", "exclusive", "status", "refresh", "installation instructions"],
	},
	{
		id: "nodes/NexusTools_LoadSeparationModel",
		title: "Load Separation Model",
		group: "diarization",
		keywords: ["separation", "separation_model", "vocals", "mel-band roformer", "roformer", "melbandroformer", "audio_separation", "model_name", "checkpoint", "safetensors", "install", "extra_model_paths"],
	},
	{
		id: "nodes/NexusTools_VoiceChanger",
		title: "Voice Changer",
		group: "audio",
		keywords: ["voice changer", "voice conversion", "cosyvoice", "cosyvoice3", "new voice", "new_voice", "original voice", "original_voice", "timbre", "master", "converted voice", "generate", "update output", "auto", "manual", "level match", "stereo position", "preserve original", "center", "dual mono", "stereo", "pan", "position", "reverb", "speed", "pitch", "regions", "trim", "merge", "pause", "pass", "30 seconds"],
	},
	{
		id: "nodes/NexusTools_VoiceChangerModelLoader",
		title: "Voice Changer Model Loader",
		group: "audio",
		keywords: ["voice changer", "voice conversion", "voice_changer_model", "cosyvoice", "cosyvoice3", "fun-cosyvoice3", "model_name", "onnxruntime", "install", "extra_model_paths"],
	},
	{
		id: "nodes/NexusTools_LoadVideo",
		title: "Load Video",
		group: "video",
		keywords: ["video", "load video", "upload", "mp4", "mov", "mkv", "webm", "lazy", "start_seconds", "duration_seconds", "start seconds", "duration seconds", "video_frames", "generate_video_frames", "image", "frames", "force_fps", "max_frames", "skip_first_frames", "custom_width", "custom_height", "flip", "resize", "crop", "vfr", "variable frame rate", "audio", "standard", "advanced"],
	},
	{
		id: "nodes/NexusTools_SaveVideo",
		title: "Save Video",
		group: "video",
		keywords: ["video", "video_frames", "mp4", "mkv", "h.264", "h.265", "hevc", "aac", "mp3", "flac", "pcm", "opus", "codec", "container", "copy", "re-encode", "embedded audio", "fps", "prefix", "filename", "counter", "digits", "player", "open", "download", "save as", "standard", "advanced", "preview", "pause", "continue"],
	},
	{
		id: "nodes/NexusTools_RegionsGenerator",
		title: "Regions Generator",
		group: "video",
		keywords: ["regions", "region_plan", "minimax", "h3", "fl2va", "replace", "extend", "target duration", "last frame anchor", "continue", "seed", "new seed", "first frame", "last frame", "references", "region_context", "regions assembler", "h3 region conditioning", "kept clip", "euler", "simple", "resolution", "standard", "advanced"],
	},
	{
		id: "nodes/NexusTools_H3RegionReferences",
		title: "H3 Region Conditioning",
		group: "video",
		keywords: ["h3", "minimax", "conditioning", "region_context", "ref2va", "fl2va", "task", "ref_image_size", "references", "first frame", "guide", "end anchor", "add guide", "vae", "audio_vae", "positive", "latent"],
	},
	{
		id: "nodes/NexusTools_RegionsAssembler",
		title: "Regions Assembler",
		group: "video",
		keywords: ["regions", "assembler", "assemble", "rebuild", "h3", "minimax", "generated_frames", "generated_audio", "kept clip", "kept clips", "kept result", "crossfade", "regenerate", "region_plan", "save video"],
	},
	{
		id: "nodes/NexusTools_VideoFrameExtractor",
		title: "Video Frame Extractor",
		group: "video",
		keywords: ["video frame extractor", "extract", "extract frames", "export frames", "frames", "png", "first frame", "last frame", "all frames", "range", "start frame", "end frame", "playhead", "regions", "region_plan", "destination", "default output directory", "browse", "output folder", "cancel", "incomplete", "preview colors"],
	},
	{
		id: "nodes/NexusTools_VideoCompare",
		title: "Video Compare",
		group: "video",
		keywords: ["video compare", "compare", "a/b", "wipe", "side by side", "stacked", "overlay", "difference", "toggle", "offset", "sync", "sync points", "overlap", "waveform", "regions", "mini", "pause", "pass", "send video a", "send video b", "volume match", "api", "queue"],
	},
	{
		id: "nodes/NexusTools_PreviewAudio",
		title: "Preview Audio",
		group: "audio",
		keywords: ["audio", "preview", "player", "waveform", "playhead", "pause", "pass", "continue", "notifications"],
	},
	{
		id: "nodes/NexusTools_LoadAudio",
		title: "Load Audio",
		group: "audio",
		keywords: ["audio", "load audio", "upload", "file", "waveform", "region", "regions", "full", "trim", "merge", "timeline", "start_seconds", "duration_seconds", "left", "right", "source_seconds", "external source", "standard", "advanced", "disconnect advanced", "playhead"],
	},
	{
		id: "nodes/NexusTools_SaveAudio",
		title: "Save Audio",
		group: "audio",
		keywords: ["audio", "save audio", "wav", "flac", "mp3", "opus", "format", "sample rate", "resample", "audio quality", "bitrate", "prefix", "delimiter", "digits", "filename", "counter", "player", "pause", "pass", "save", "notifications"],
	},
	{
		id: "nodes/NexusTools_Mixer",
		title: "Mixer",
		group: "audio",
		keywords: ["mixer", "mix", "master", "tracks", "track_1", "waveform", "playhead", "scrub", "region", "loop", "loop to master", "start offset", "phase offset", "crossfade", "play", "level", "pan", "mute", "solo", "eq", "equalizer", "fx", "track_N_fx", "master_fx", "vu", "track_N_vu", "master_vu", "meter", "sample rate", "preset", "json", "import", "export", "pause", "pass", "continue"],
	},
	{
		id: "nodes/NexusTools_LoadPreset",
		title: "Load & Save Preset",
		group: "audio",
		keywords: ["preset", "json", "mixer", "track", "track_N_preset", "master", "master preset", "master_preset", "save", "save mode", "save as", "track_source", "master_source", "capture", "editor", "copy", "replace", "load", "clear", "template", "var", "builder", "schema", "migration", "text", "string", "pan", "eq"],
	},
	{
		id: "nodes/NexusTools_FxLoader",
		title: "FX Loader",
		group: "audio",
		keywords: ["fx", "fx loader", "effect", "effects", "chain", "fx chain", "add fx", "track_N_fx", "master_fx", "one destination", "preset active", "preset modified", "gain"],
	},
	{
		id: "nodes/NexusTools_VUMeter",
		title: "VU Meter",
		group: "audio",
		keywords: ["vu", "vu meter", "meter", "needle", "analog", "level", "mono", "stereo", "left", "right", "track_N_vu", "master_vu", "mixer"],
	},
	{
		id: "nodes/NexusTools_StartSeconds",
		title: "Start Seconds",
		group: "utils",
		keywords: ["start", "seconds", "start_seconds", "float", "time", "offset", "preset buttons", "slider", "load audio"],
	},
	{
		id: "nodes/NexusTools_DurationSeconds",
		title: "Duration Seconds",
		group: "utils",
		keywords: ["duration", "seconds", "duration_seconds", "length", "float", "preset buttons", "slider", "load audio"],
	},
	{
		id: "nodes/NexusTools_IsGroupActive",
		title: "Is Group Active",
		group: "utils",
		keywords: ["group", "groups", "active", "muted", "never", "bypass", "boolean", "sensor", "read-only", "all", "pick", "selection", "free", "only one at a time", "always keep one on", "inverse", "empty group", "color mode", "group colors", "custom color"],
	},
	{
		id: "nodes/NexusTools_IsActiveGroupSwitch",
		title: "Is Active Group Switch",
		group: "utils",
		keywords: ["switch", "group switch", "if", "else", "branch", "input_A", "input_B", "lazy", "group", "active", "muted", "bypass", "inverse"],
	},
	{
		id: "nodes/NexusTools_ClearResults",
		title: "Clear Results",
		group: "utils",
		keywords: ["clear", "clear results", "reset", "results", "cache", "rerun", "run again", "checkpoint", "continue", "regenerate", "last run", "fresh"],
	},
	{
		id: "guides/pin",
		title: "Pin",
		group: "utils",
		keywords: ["pin", "pinned", "lock", "selection toolbox", "toolbox", "move", "resize", "layout", "canvas"],
	},
	{
		id: "guides/unpin",
		title: "Unpin",
		group: "utils",
		keywords: ["unpin", "pin", "pinned", "unlock", "selection toolbox", "toolbox", "move", "resize", "layout", "canvas"],
	},
	{
		id: "models/sortformer_v2_1",
		title: "SortFormer v2.1 (model A)",
		group: "models",
		keywords: ["sortformer", "nvidia", "onnx", "onnxruntime", "install", "download", "huggingface", "extra_model_paths"],
	},
	{
		id: "models/sherpa_pyannote_3_0_eres2net_base",
		title: "Sherpa - Pyannote 3.0 + ERes2Net Base (model B)",
		group: "models",
		keywords: ["sherpa", "sherpa-onnx", "pyannote", "eres2net", "3d-speaker", "install", "download", "extra_model_paths"],
	},
	{
		id: "models/nemotron3_diarization",
		title: "Nemotron-3 Diarization (model C)",
		group: "models",
		keywords: ["nemotron", "nvidia", "nemo", ".nemo", "torchaudio", "install", "extra_model_paths"],
	},
	{
		id: "models/eres2net_fixed_centroid",
		title: "ERes2Net Fixed Centroids (model D)",
		group: "models",
		keywords: ["eres2net", "fixed centroids", "centroid", "pyannote", "sherpa-onnx", "onnxruntime", "num_speakers", "overlap", "install"],
	},
	{
		id: "guides/de_plosive",
		title: "De-Plosive",
		group: "effects",
		keywords: ["de-plosive", "deplosive", "plosive", "pop", "popping", "fx", "effect", "fx loader", "profile", "mild", "balanced", "strong", "custom", "sensitivity", "strength", "frequency limit", "speech", "dialogue"],
	},
	{
		id: "guides/compressor",
		title: "Compressor",
		group: "effects",
		keywords: ["compressor", "compression", "dynamics", "fx", "effect", "fx loader", "profile", "gentle", "balanced", "strong", "custom", "threshold", "ratio", "knee", "attack", "release", "makeup"],
	},
	{
		id: "guides/limiter",
		title: "Limiter",
		group: "effects",
		keywords: ["limiter", "limit", "ceiling", "peak", "sample peak", "true peak", "lookahead", "clipping", "dynamics", "fx", "effect", "fx loader", "profile", "transparent", "balanced", "fast", "custom", "release"],
	},
	{
		id: "guides/gate_expander",
		title: "Gate / Expander",
		group: "effects",
		keywords: ["gate", "noise gate", "expander", "expansion", "noise", "background", "dynamics", "fx", "effect", "fx loader", "profile", "voice gate", "hard gate", "custom", "threshold", "ratio", "range", "attack", "hold", "release"],
	},
	{
		id: "guides/stereo_width",
		title: "Stereo Width",
		group: "effects",
		keywords: ["stereo width", "width", "stereo", "mid side", "m/s", "mono", "wide", "widen", "narrow", "fx", "effect", "fx loader", "profile", "natural", "custom"],
	},
	{
		id: "guides/gain",
		title: "Gain",
		group: "effects",
		keywords: ["gain", "volume", "level", "boost", "cut", "db", "decibel", "test gain", "test_gain", "gain_db", "fx", "effect", "fx loader"],
	},
	{
		id: "guides/fx_catalogue",
		title: "Cinematic FX catalogue",
		group: "effects",
		keywords: ["catalogue", "catalog", "preset", "presets", "family", "families", "combination", "radio", "telephone", "reverb", "extend duration", "keep timeline", "tail", "synchronization", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/tone",
		title: "Tone",
		group: "effects",
		keywords: ["tone", "low cut", "warmth", "mud", "presence", "air", "dialogue", "processing", "podcast", "voice over", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/device",
		title: "Device",
		group: "effects",
		keywords: ["device", "speaker", "loudspeaker", "radio", "walkie-talkie", "telephone", "phone", "megaphone", "futz", "band", "squash", "drive", "clip", "bitcrush", "mu-law", "sample rate", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/noise",
		title: "Noise",
		group: "effects",
		keywords: ["noise", "static", "hiss", "crackle", "hum", "interference", "feedback", "howl", "tone", "tinnitus", "rumble", "seed", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/signal",
		title: "Signal",
		group: "effects",
		keywords: ["signal", "dropout", "fading", "packet loss", "glitch", "signal lost", "radio tuning", "transmission", "seed", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/radio_events",
		title: "Radio Events",
		group: "effects",
		keywords: ["radio events", "ptt", "push to talk", "squelch", "roger beep", "cb radio", "midland", "president", "lafayette", "sommerkamp", "super star", "courtesy tone", "repeater", "carrier", "sample boundaries", "speech detection", "custom sound", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/space",
		title: "Space",
		group: "effects",
		keywords: ["space", "reverb", "room", "hall", "convolution", "impulse response", "cathedral", "church", "studio", "car", "outdoor", "decay", "rt60", "pre-delay", "wet", "dry", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/reverse_reverb",
		title: "Reverse Reverb",
		group: "effects",
		keywords: ["reverse reverb", "swell", "ghost", "dream", "reverse", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/echo",
		title: "Echo",
		group: "effects",
		keywords: ["echo", "delay", "feedback", "ping-pong", "slap", "repeat", "damping", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/modulation",
		title: "Modulation",
		group: "effects",
		keywords: ["modulation", "chorus", "flanger", "vibrato", "tremolo", "ring modulation", "robot", "wow", "flutter", "tape", "vinyl", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/pitch_shift",
		title: "Pitch Shift",
		group: "effects",
		keywords: ["pitch shift", "pitch", "semitones", "cents", "demon", "monster", "alien", "anonymous", "disguise", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/perspective",
		title: "Perspective",
		group: "effects",
		keywords: ["perspective", "distance", "occlusion", "behind door", "behind wall", "muffled", "mask", "helmet", "ear", "approaching", "moving away", "doppler", "pass-by", "fx", "effect", "fx loader", "cinematic"],
	},
	{
		id: "guides/saturation",
		title: "Saturation / Distortion",
		group: "effects",
		keywords: ["saturation", "distortion", "drive", "overdrive", "tanh", "harmonics", "warmth", "fx", "effect", "fx loader", "profile", "light", "balanced", "heavy", "custom", "mix", "output"],
	},
	{
		id: "models/downloads",
		title: "Model Downloads & Installation",
		group: "models",
		keywords: ["download", "downloads", "install", "installation", "models", "model folder", "extra_model_paths", "audio_separation", "diarization", "huggingface", "melband", "roformer", "sortformer", "sherpa", "nemotron", "eres2net"],
	},
	{
		id: "guides/overview",
		title: "NexusTools overview",
		group: "start",
		keywords: ["help", "shortcut", "nodes", "models", "language", "settings", "node settings", "save as default", "node defaults", "factory reset", "notifications", "drag & drop", "start"],
	},
	{
		id: "guides/settings",
		title: "NexusTools Settings",
		group: "start",
		keywords: ["settings", "preferences", "global settings", "help language", "colors", "notifications", "beep", "waveform color", "output mode", "mixer sample rate", "drag & drop", "pin", "unpin", "node defaults", "export", "import", "factory reset", "reset all"],
	},
	{
		id: "guides/glossary",
		title: "Glossary",
		group: "start",
		keywords: ["glossary", "terms", "definitions", "vocabulary", "node", "workflow", "socket", "waveform", "sample rate", "dbfs", "clipping", "track", "channel", "strip", "region", "timeline", "playhead", "codec", "container", "frame rate", "fps", "vfr", "diarization", "source separation", "embedding", "onnx", "checkpoint"],
	},
	{
		id: "guides/credits",
		title: "Credits & Acknowledgements",
		group: "start",
		keywords: ["credits", "acknowledgements", "acknowledgments", "thanks", "authors", "license", "licence", "third-party", "open source", "inspiration", "pixaroma", "claude code", "anthropic", "chatgpt", "openai", "codex", "nemo", "roformer", "videohelpersuite"],
	},
	// `file`: the page is that file of the pack's root, shown as it is (English) through nodes/help_api.py -- no web/docs copy
	{
		id: "guides/readme",
		title: "README — Project Documentation",
		group: "start",
		file: "README.md",
		sidebar: false, // not listed in the sidebar: found by the search and by links
		keywords: ["readme", "project", "documentation", "installation", "requirements", "structure", "github"],
	},
	{
		id: "guides/third_party_notices",
		title: "Third-Party Notices",
		group: "start",
		file: "THIRD_PARTY_NOTICES.md",
		keywords: ["third-party", "third party", "notices", "license", "licence", "licenses", "copyright", "mit", "apache", "legal"],
	},
];

// What the Help opens on when no document is asked for.
export const HOME_DOCUMENT = "guides/overview";

// A Help image: a file under web/asset/help/, written in a page as a Markdown image, e.g. ![alt](asset/help/nodes/x.webp) -- or
// ![alt](<asset/help/nodes/a b.webp>) when its name has a space. Its path is checked once decoded (so %2e%2e is ".." and is refused):
// relative to web/, under asset/help/, no empty, "." or ".." part, no "\", ":", "%", "?", "#" or control character, a .webp, .png or .jpg
// file. -> the decoded path, or null.
export const HELP_IMAGE_FOLDER = "asset/help/";

export function helpImagePath(src) {
	let path;
	try {
		path = decodeURIComponent(String(src ?? "").trim());
	} catch {
		return null;
	}
	if (!path.startsWith(HELP_IMAGE_FOLDER) || !/\.(webp|png|jpe?g)$/i.test(path) || /[\\:%?#\u0000-\u001f\u007f]/.test(path)) return null;
	return path.split("/").every((part) => part && part !== "." && part !== "..") ? path : null;
}

export function findDocument(id) {
	return typeof id === "string" ? HELP_DOCUMENTS.find((d) => d.id === id) || null : null;
}

// The page of a node, by its schema node_id (the node header's Help button).
export function documentForNode(nodeId) {
	return findDocument(`nodes/${nodeId}`);
}

// The page of an FX chain effect, by its id (FX Loader's library and the Mixer / Voice Changer FX areas' ?).
export function documentForEffect(fxId) {
	return findDocument(`guides/${fxId === "test_gain" ? "gain" : fxId}`);
}
