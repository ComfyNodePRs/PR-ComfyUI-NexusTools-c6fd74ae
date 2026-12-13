# SortFormer v2.1 (model A)

**Label:** `SortFormer v2.1` · **Stable id:** `sortformer_v2_1` · **Slot:** A

NexusTools never downloads or installs anything. You put the file in place yourself; the
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) then detects it automatically.

## What it does

Model A is NVIDIA's streaming SortFormer, a model trained to tell up to four speakers apart. It is the model a new loader
starts with.

- It notices when two people talk at once: that overlapping speech is kept in both speakers' tracks.
- With `num_speakers` 0 on the Speaker, it finds the number of speakers itself. With 1-4, it keeps only that many, the ones
  who speak the most; it never invents a speaker it did not hear to reach the number.
- It runs on the GPU with a working `onnxruntime-gpu` build, otherwise on the CPU: see [Where it runs](#where-it-runs).

## Required file

Exactly one file, with exactly this name:

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

Other SortFormer files (for example `sortformer.onnx`, or the `v2` / `v1` exports) are **not**
supported and are ignored.

## Where to put it

Default location:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

Any folder registered for the `diarization` model type in `extra_model_paths.yaml` works too:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

With that entry the file goes in `/path/to/your/models/diarization/`. NexusTools looks the exact
file name up in every registered `diarization` folder; it never scans folders or opens other files.

## Source / download

- **Model homepage:** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **Download:** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (the community ONNX conversion below; no sign-in needed)

NexusTools needs an ONNX file (a portable model format) named exactly `diar_streaming_sortformer_4spk-v2.1.onnx` of
**492,242,946 bytes**, the export it was tested with. That file is a **community conversion** of
NVIDIA's streaming SortFormer model, not an NVIDIA release. The sources below say what each one is:

| Type | Source | Notes |
| --- | --- | --- |
| **Official source** (the original model and its licence) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | NVIDIA's `diar_streaming_sortformer_4spk-v2.1`, released under the **NVIDIA Open Model License** (<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>). It is where the model and its licence come from. Its files are the original `.nemo` checkpoint (`diar_streaming_sortformer_4spk-v2.1.nemo`), not the ONNX file NexusTools needs: download that file from one of the sources below. |
| **Community ONNX conversion** (the file NexusTools was tested with) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | Not published by NVIDIA. Serves a file named exactly `diar_streaming_sortformer_4spk-v2.1.onnx` of 492,242,946 bytes. |
| **Mirror** (third party) | <https://huggingface.co/altunenes/modelsfolder> | Not published by NVIDIA. Also serves a file of the same name and size. |

Download the `.onnx` file from the repository's Files tab. A matching size does not prove it is the right file:
the first time the model is used, NexusTools checks that its inputs and outputs are the expected ones, and reports a
clear error for an incompatible export. Read the licence terms at the source you download from before use.

## Python runtime

The `onnxruntime` Python package, in **one** build. ComfyUI itself does not include it, and it is not in NexusTools'
`requirements.txt`, so NexusTools does not install it for you.

- **NVIDIA GPU:** `onnxruntime-gpu`, built for the same CUDA major version as your PyTorch (`1.32.0` for CUDA 13; `1.26.0`
  for CUDA 12, not tested yet). On Windows, `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) checks and repairs this for you, with a backup:
  see [ONNX Runtime check](#doc/models/downloads).
- **Other machines:** `onnxruntime` (CPU), or the build that fits your hardware.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(use the Python that runs ComfyUI, with ComfyUI closed). Never install a second build next to the first: they share one
folder and overwrite each other's files.

## Where it runs

On an NVIDIA GPU NexusTools uses the GPU automatically, and the CPU otherwise; there is no setting. The first of the
Speaker's `segments_info` `notes` says where it ran: `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` or `... on CPU`.
When an NVIDIA GPU is available but SortFormer ran on the CPU, a warning follows with the cause, and the same warning is
written to the ComfyUI console when the model loads. Another warning appears when several ONNX Runtime builds are installed.

Each SortFormer run also writes one line to the console, even when the loaded model is reused:

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA` (or `CPU`) is the main device of the model's ONNX Runtime session. It does not mean that every operation runs there:
ONNX Runtime keeps some small shape and indexing operations on the CPU by design, and runs the rest, the heavy computation
included, on the GPU.

## Status shown in the loader

| Status | Meaning |
| --- | --- |
| ✓ Ready | The file is found and `onnxruntime` is available. |
| Missing model | The file is not in any registered `diarization` folder. |
| Runtime dependency missing | The file is there, but the `onnxruntime` package is not installed. |

## Troubleshooting

- **Still "Missing model" after copying the file:** check the exact name (case matters on Linux/macOS)
  and that the file sits directly in the `diarization` folder, not in a sub-folder. Press **Refresh** on the
  Loader (or return to the ComfyUI tab) to check again.
- **Ready, but the run reports an error about the model's inputs or outputs:** the file is not the streaming
  SortFormer v2.1 export. Use the file from the source above.
- **`ran on CPU` with an NVIDIA GPU:** the warning in `notes` says why. *No CUDA support*: a CPU, OpenVINO or DirectML
  build is installed. *CUDA provider could not start*: the `onnxruntime-gpu` build is for another CUDA version than PyTorch.
  On Windows, run `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) to check and repair it.
- **It worked on the GPU, then on the CPU after installing a custom node:** that node installed another ONNX Runtime build
  over yours. Repair it as above; ComfyUI-Manager's blacklist can prevent it next time (see
  [Model Downloads & Installation](#doc/models/downloads)).
- **Nothing happens for the `diarization` entry in `extra_model_paths.yaml`:** restart ComfyUI after
  editing that file.
