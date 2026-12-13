# Diarization Models Loader - NexusTools

Choose which diarization model [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) uses to tell the speakers apart (diarization: finding who speaks when), and see at a glance which models are installed. Connect its `diarization_models` output to the Speaker's `diarization_models` input.

It never downloads or installs anything, and it never fails because a model is missing: it shows the status of each model, and the Speaker decides when it runs. A workflow that only uses **Manual Selection** on the Speaker does not need this node.

![Diarization Models Loader with its four model switches, SortFormer v2.1 on, each one Ready, and Refresh](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## The supported models

| Slot | Model | Required files |
| --- | --- | --- |
| **A** (on by default) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` and `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | the two files of B |

The loader looks for these exact relative paths in every model folder registered for `diarization`:
`ComfyUI/models/diarization/`, or any `diarization:` entry of `extra_model_paths.yaml`. No other file is
ever used. [Model Downloads & Installation](#doc/models/downloads) lists every download link.

## Switches

The node shows one switch and one status line per model, then a **Refresh** button. **At most one model is on**:
switching a model on switches the others off (one change, undone with one Undo). All of them may be off. A new loader
starts with A on.

The model used depends only on the switches, never on which models happen to be installed, and there is **no automatic
fallback**:

- The model that is on is the one that runs. If it is not available (see [Status](#status) below), the run stops with an
  error; no other model is used instead.
- All off: an error, raised where the models are needed.
- A workflow that still has several models on (saved before the switches became exclusive) also stops with an error
  that names them: switch all but one off.

## Status

Under each model the loader shows one of these:

- **✓ Ready** - the files are found and the Python packages are available.
- **Missing model** - none of the model's files were found.
- **Incomplete installation** - some, but not all, of the model's files were found.
- **Runtime dependency missing** - the files are there, but a Python package the model needs is not installed.

**Ready** means the files and the package are there, not that the model uses the GPU: for SortFormer (A), the Speaker's
`segments_info` notes say whether it ran on CUDA or on the CPU, and why ([SortFormer v2.1](#doc/models/sortformer_v2_1)).

While the check runs, the line reads **Checking…** and the button **Refreshing…**. **Status unavailable** means the
check itself failed: press **Refresh** to try again. A model that is not ready also shows **Installation
instructions**, a link to that model's page in this Help.

The status is read from disk, so a file you have just installed shows up without restarting ComfyUI. It is
checked again when the node is created, when a workflow is loaded, when you press **Refresh**, when you return
to the ComfyUI tab and after every Run, successful or not. **Refresh** never changes your A / B / C / D switches and never
modifies your workflow.

## Installation instructions

Click **Installation instructions** next to a status to open this Help on that model's page: the
exact files, folders, download sources and Python packages.

- Model A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Model B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Model C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Model D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
