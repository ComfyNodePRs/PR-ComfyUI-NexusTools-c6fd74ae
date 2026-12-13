# NexusTools overview

NexusTools is a set of ComfyUI nodes for audio and video: load, play, mix and save sound and pictures, change a voice, regenerate
parts of a video, and split a recording into one track per speaker. This Help window documents the nodes, the models they need and
the audio effects.

Technical terms are explained in the [Glossary](#doc/guides/glossary).

## Opening Help

- Select a NexusTools node and click **?** in ComfyUI's selection toolbox (the small bar above the selected node): Help opens
  beside the node, on that node's page. The toolbox shows **?** only while that one node is selected, and not at all when
  ComfyUI's *Show selection toolbox* setting is off.
- Press **Alt + Shift + H**, or run the **NexusTools Help** command from ComfyUI's command palette. You can change the shortcut in
  ComfyUI's Keybinding settings (the command is called *NexusTools Help*).
- On a Diarization Models Loader, **Installation instructions** opens the page of the model concerned.
- Opening or closing Help never changes your workflow and never starts a Run.

## Nodes

### Audio

| Node | What it does |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | Loads an audio file, or the AUDIO of another node, with a waveform, regions and FULL / TRIM / MERGE. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | Plays the audio it receives and passes it on, without saving a file, with Pause / Continue. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | Saves one clip as WAV, FLAC, MP3 or Opus with a numbered file name, with Pause / Save. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | Mixes up to ten tracks into one stereo result: regions, Level, Pan, Mute / Solo, EQ, effects, presets, meters and Pause / Continue. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | Loads a Mixer or Voice Changer preset from JSON text, or shows the current settings of one live and saves them to a file. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Builds the chain of effects of one Mixer track or master, or of one Voice Changer section. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | Shows the level of one track or master on an analog VU meter while it plays. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Makes Original voice speak with the timbre of New voice (CosyVoice3): sections, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Loads the voice conversion model (Fun-CosyVoice3-0.5B-2512) for the Voice Changer. |

### Video

| Node | What it does |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | Loads a video file as a VIDEO and its AUDIO, with a player and regions; frames are decoded only when needed. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | Saves frames or a VIDEO, with its audio, as MP4 or MKV, with a player and Pause / Save. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Plans one MiniMax H3 generation per Load Video region: prompt, Replace / Extend, seed, Continue. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Builds what MiniMax H3 needs to generate each region, from the Regions Generator's region_context (ref2va or fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | Puts the regions' H3 clips back into the Load Video selection and outputs the rebuilt video and soundtrack; keeps every clip for later Runs. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | Exports chosen frames of a video's original source as PNG files with its own Extract button: first, last, all, a range, the playhead, per region. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | Compares two videos in one synchronized player -- wipe, side by side, stacked, overlay, difference, A/B -- with their sound, two waveforms and a time offset, then sends the one you choose on, unchanged. |

### Tools

| Node | What it does |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | A start time in seconds, for Load Audio's or Load Video's `start_seconds`. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | A length in seconds, for Load Audio's or Load Video's `duration_seconds`. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | Tells whether the groups you chose are active (a BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | Outputs one of two inputs depending on whether the groups you chose are active. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | Clears every NexusTools result of the workflow on screen, so that the next Run computes them again. |

### Diarization

| Node | What it does |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Loads the model that separates the voices from the rest of the sound, for Speaker Diarization. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | Shows which of the four supported diarization models are installed, lets you switch one on and passes it to Speaker Diarization. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | Separates the voices and cuts up to four tracks, one per speaker, with a waveform editor, Manual Selection and Pause / Regenerate / Continue. |

## Diarization models

NexusTools never downloads or installs a model. Four diarization models are supported (diarization: finding who speaks when); the
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) switches one on. Each one has a page with what it does,
its exact file names, folders, download sources and Python packages:

- Model A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Model B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Model C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Model D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (the files of B; you must give the number of speakers)

Speaker Diarization also needs a separation model: see [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Every
model, its download link and its folder are listed on one page: [Model Downloads & Installation](#doc/models/downloads).

## Audio effects

The [FX Loader](#doc/nodes/NexusTools_FxLoader) adds effects to a Mixer track or master, or to a Voice Changer section. You set
them in the **FX** area of that strip and hear them live.

- Mixing effects: [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation) and [Gain](#doc/guides/gain).
- Sound-design effects: [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift) and [Perspective](#doc/guides/perspective).
- Ready-made combinations of them: the [Cinematic FX catalogue](#doc/guides/fx_catalogue) of factory presets.

## Language

Choose the language Help opens in with *Settings > NexusTools > General > Default Help Language*. Help is available in
English (`en_US`), French (`fr_FR`), Spanish (`es_ES`), German (`de_DE`), Italian (`it_IT`), Chinese (`zh_CN`), Japanese (`ja_JP`)
and Korean (`ko_KR`); a page that is not translated yet is shown in English. Node, input, output and widget names, backend ids,
file names and paths are never translated.

## Settings

NexusTools has two kinds of settings.

**Global settings**, in *Settings > NexusTools*, belong to your ComfyUI user profile: they are never stored in a workflow, and changing
one never modifies a workflow. Each one is described on [NexusTools Settings](#doc/guides/settings).

| Group | Settings |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color, and Reset Colors to Factory Defaults. A color given to a node itself is kept. |
| **Load Audio** | Waveform Color (shared with Preview Audio and Save Audio) and its reset, and the Default Output Mode (Standard or Advanced) of new Load Audio nodes. |
| **Audio** | Mixer Sample Rate: 44.1, 48 (default) or 96 kHz, the rate every Mixer works at. |
| **Video Frame Extractor** | Default Output Directory: where a node with an empty Destination exports. |
| **Regions Assembler** | Default Cache Retention (how long a new Regions Assembler keeps a generated H3 clip after its last use: 48 hours by default) and its Custom hours. |
| **Drag & Drop** | The node created when an image, a video or an audio file is dropped on an empty spot of the canvas. |
| **Canvas** | Pin / Unpin: shows (Enabled, default) or hides (Disabled) the [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) button of the selection toolbox. |
| **Notifications** | How a node waiting at its Pause tells you: Beep (with its sound) or Beep Visual (with its effect and color), or neither. Nodes set to **Global** follow it. |
| **Node Defaults** | Export, Import and Reset the defaults new nodes start with (what **Save as default** writes). |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults: every global setting and every saved node default. Workflows and existing nodes are not changed. |

**Node settings** belong to one node and are saved with it in the workflow. Select the node and click ⚙ in ComfyUI's selection toolbox. In
its panel, **Save** applies them to that node, and **Save as default** also makes them what every new node of that type starts with;
existing nodes keep their own. Each node page describes its panel. For example, Speaker Diarization's panel holds its
**Regenerate Scope** (*Automatic (Group / Workflow)*, *Full Workflow* or *Current Group*, see
[Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)) and its Continue limit (see
[Continue checkpoint limit](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)).
