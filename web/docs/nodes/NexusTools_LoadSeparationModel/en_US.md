# Load Separation Model - NexusTools

Load the model that separates voices from music and other sounds, for [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization).

Connect its `separation_model` output to the Speaker's `separation_model` input. The Speaker always uses it first, to split its audio into `vocals` (the voices only) and `non_vocals` (everything else), in Manual Selection too. The speaker tracks are then cut from `vocals`, so a cleaner separation gives cleaner speaker tracks.

| Input / output | What it is |
| --- | --- |
| `model_name` | The checkpoint file, chosen from the `audio_separation` model folder. |
| `separation_model` | The loaded model, for Speaker Diarization only. |

![Load Separation Model with MelBandRoformer_fp16.safetensors chosen and its separation_model output](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## Expected model

A **Mel-Band RoFormer** vocals checkpoint with the architecture of the published *MelBandRoFormer fp16* model: one stem (vocals),
stereo, 44.1 kHz. Use the `.safetensors` file given under [Source / download](#source-download). Any other checkpoint, even another
RoFormer, is refused when it loads, with the number of weights that do not match.

The model is loaded by NexusTools itself; the ComfyUI-MelBandRoFormer custom node is neither needed nor used.

## Python packages

Mel-Band RoFormer needs two Python packages that ComfyUI does not provide: `librosa` and `rotary-embedding-torch`. They are listed
in NexusTools' `requirements.txt`, so installing the NexusTools requirements provides them; NexusTools never installs them silently.
To install them by hand:

```
python -m pip install librosa rotary-embedding-torch
```

(use the Python that runs ComfyUI). Only this model needs them: the other NexusTools nodes and the diarization models do not.
If one is missing, NexusTools still loads; only this node fails when it runs, with an error that names the missing package.

## Where to put it

NexusTools never downloads a model: download the checkpoint yourself and put it in

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

or in any folder registered as `audio_separation` in `extra_model_paths.yaml`. Every file in these folders is listed in `model_name`.
After adding a file, press **R** (or reload the page) so that ComfyUI reads the folder again.

## Source / download

- **Model homepage** (the original model, MIT licence): <https://huggingface.co/KimberleyJSN/melbandroformer>
- **Download:** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456,479,072 bytes; no sign-in needed)

The download is a `.safetensors` version of the original model, published by Kijai: it is the file NexusTools was tested
with. The original repository holds a `MelBandRoformer.ckpt` file instead. See also
[Model Downloads & Installation](#doc/models/downloads).

## Errors

- **no model selected**: the folder is empty or no file is chosen. Put a checkpoint in the folder, then choose it.
- **checkpoint does not match the expected Mel-Band RoFormer architecture**: the file is not the expected model.
- **Mel-Band RoFormer needs the Python package '...'**: `librosa` or `rotary-embedding-torch` is not installed in the Python that
  runs ComfyUI. See [Python packages](#python-packages).

## Memory

The model follows ComfyUI's usual memory management: it moves to the GPU (or ComfyUI's compute device) when the Speaker runs, and is
unloaded from it like any other model when memory is needed.
