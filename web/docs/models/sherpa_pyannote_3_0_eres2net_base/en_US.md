# Sherpa - Pyannote 3.0 + ERes2Net Base (model B)

**Label:** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **Stable id:** `sherpa_pyannote_3_0_eres2net_base` · **Slot:** B

NexusTools never downloads or installs anything. You put the files in place yourself; the
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) then detects them automatically.

## What it does

Model B combines two models, run by the sherpa-onnx package. The pyannote segmentation model finds where speech is and
where the speaker changes. The ERes2Net Base model turns each piece of speech into a voice fingerprint (an embedding), and
pieces with similar fingerprints are grouped into one speaker.

- With `num_speakers` 0 on the Speaker, it decides the number of speakers itself. With 1-4, it always makes exactly that
  many groups, even if that means splitting one real speaker in two: give the number only when you are sure of it.
- When it finds more than four speakers, the four who speak the longest are kept.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (model D) uses the same two files in another way.

## Required files

Exactly two files, with exactly these relative paths:

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Only the full-precision `model.onnx` is used. `model.int8.onnx`, the ERes2NetV2 model, the
Community-1 models and any other file are **not** supported and are ignored.

## Where to put them

Default location:

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Any folder registered for the `diarization` model type in `extra_model_paths.yaml` works too:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools looks each exact relative path up in every registered `diarization` folder. The two
files may even live in different registered folders, as long as each keeps its relative path.

## Source / download

Both files are published in the sherpa-onnx project's GitHub releases: the **project release source**.
The sherpa-onnx project converted and packaged the models for its own runtime. These are not the release
channels of the original model authors, and neither file comes from a mirror.

### 1. Segmentation model

**Project release source** (sherpa-onnx). Download and extract this archive so that the folder
`sherpa-onnx-pyannote-segmentation-3-0/` (containing `model.onnx`) ends up inside your
`diarization` folder:

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (a `.tar.bz2` archive of 6,958,444 bytes)

These are the pyannote `segmentation-3.0` weights converted to ONNX (a portable model format). The archive's own
`LICENSE` file is the MIT licence (Copyright (c) 2022 CNRS).

**Model homepage** (the original weights): <https://huggingface.co/pyannote/segmentation-3.0>. That Hugging Face page is
gated: it asks you to sign in and accept its conditions. The sherpa-onnx archive above needs neither, and it holds the file
NexusTools uses; the original repository does not.

### 2. Speaker embedding model

**Project release source** (sherpa-onnx). Download this single file into your `diarization` folder
(the release tag really is spelled `speaker-recongition-models`):

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39,593,761 bytes)

**Model homepage** (the model's authors): the 3D-Speaker project
(<https://github.com/modelscope/3D-Speaker>, Apache-2.0 for the code); check that project's model
terms for the weights.

### Licences

The sherpa-onnx project itself is Apache-2.0 licensed (<https://github.com/k2-fsa/sherpa-onnx>).
Read the licence terms at the source you download from before use.

## Python runtime

The `sherpa-onnx` Python package, version **1.13.8**. It is listed in NexusTools' `requirements.txt`, so
installing the NexusTools requirements provides it; NexusTools never installs it silently. To install it by hand:

```
python -m pip install sherpa-onnx==1.13.8
```

(use the Python that runs ComfyUI).

## Status shown in the loader

| Status | Meaning |
| --- | --- |
| ✓ Ready | Both files are found and the `sherpa-onnx` package is available. |
| Missing model | Neither file is in any registered `diarization` folder. |
| Incomplete installation | One of the two files is missing. |
| Runtime dependency missing | Both files are there, but the `sherpa-onnx` package is not installed. |

## Troubleshooting

- **"Incomplete installation":** the segmentation model must be inside its own folder
  `sherpa-onnx-pyannote-segmentation-3-0/` (extracting the archive creates it), while the ERes2Net
  file sits directly in the `diarization` folder.
- **Still "Missing model" after copying:** check the exact names (case matters on Linux/macOS), then press
  **Refresh** on the Loader (or return to the ComfyUI tab) to check again. After editing
  `extra_model_paths.yaml`, restart ComfyUI.
- **"Runtime dependency missing" although you installed the package:** it was installed into a different Python
  than the one running ComfyUI. Install it with ComfyUI's own Python.
