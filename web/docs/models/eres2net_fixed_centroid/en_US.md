# ERes2Net Fixed Centroids (model D)

**Label:** `ERes2Net Fixed Centroids` · **Stable id:** `eres2net_fixed_centroid` · **Slot:** D

NexusTools never downloads or installs anything. Model D uses **the same two files as model B**: if
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) is installed, the files of
model D are installed too. The [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) detects
them automatically. It also needs the `onnxruntime` package (see [Python runtime](#python-runtime)).

Model D is **off** by default: switch it on in the loader to use it (the loader then switches the other models off). It
**requires an explicit speaker count** (`num_speakers` 1-4 on the Speaker).

## What it does

It finds the speech, builds one voice reference per speaker from the longer passages where only one person speaks, then
gives every moment of speech to the closest reference. It is a different method from model B, on the same files. Use it
when you know how many people speak.

- **num_speakers must be set (1-4).** Automatic speaker counting (`num_speakers` 0) is not supported: the node stops
  with an error that says so. 2 and 3 speakers are the validated cases; 4 is allowed but not validated yet.
- Each speaker needs at least one passage of about 1.25 s or longer where only that person speaks. When the recording
  has fewer such passages than `num_speakers`, the node stops with an error: use a smaller `num_speakers`.
- **No overlapping speech:** every moment of speech goes to exactly one speaker, never to two tracks at once.

## Required files

Exactly two files, with exactly these relative paths (the files of model B):

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Where to put them, and where to download them: see
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base). Any folder registered for the
`diarization` model type works.

## Python runtime

Two packages, both needed:

- `sherpa-onnx` version **1.13.8** (listed in NexusTools' `requirements.txt`);
- `onnxruntime` (any build), the package model A also uses. It is not in `requirements.txt`: install the build that
  fits your machine.

```
python -m pip install sherpa-onnx==1.13.8
```

(use the Python that runs ComfyUI). NexusTools never installs a package for you.

## Status shown in the loader

| Status | Meaning |
| --- | --- |
| ✓ Ready | Both files are found and both Python packages are available. |
| Missing model | Neither file is in any registered `diarization` folder. |
| Incomplete installation | One of the two files is missing. |
| Runtime dependency missing | Both files are there, but `sherpa-onnx` or `onnxruntime` is not installed (the error names it). |
