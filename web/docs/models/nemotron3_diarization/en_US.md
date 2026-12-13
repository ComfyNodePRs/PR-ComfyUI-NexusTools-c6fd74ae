# Nemotron-3 Diarization (model C)

**Label:** `Nemotron-3 Diarization` · **Stable id:** `nemotron3_diarization` · **Slot:** C

NexusTools never downloads or installs anything. You put the file in place yourself; the
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) then detects it automatically.

Model C is **off** by default: switch it on in the loader to use it (the loader then switches the other models off).

## What it does

Model C is NVIDIA's Nemotron-3 Diarization, a newer model of the same family as SortFormer (model A), run by NexusTools
itself on `torch`.

- It notices when two people talk at once: that overlapping speech is kept in both speakers' tracks.
- With `num_speakers` 0 on the Speaker, it finds the number of speakers itself and keeps at most four, the ones who speak the
  most. With 1-4, it keeps only that many; it never invents a speaker it did not hear.
- It runs on the GPU through ComfyUI's usual memory management, and is unloaded like any other model when memory is needed.

## Required file

Exactly one file, with exactly this name:

```
Nemotron-3-Diarization.nemo
```

Other files (for example a `.gguf` conversion) are **not** supported and are ignored.

## Where to put it

Default location:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

Any folder registered for the `diarization` model type in `extra_model_paths.yaml` works too. NexusTools
looks the exact file name up in every registered `diarization` folder; it never scans folders or opens
other files.

## Source / download

- **Model homepage:** <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **Download:** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198,676,480 bytes; no sign-in needed)

The repository is NVIDIA's own release, under the **OpenMDW 1.1** licence named on its model card. It also holds a
`model.safetensors` file for Hugging Face Transformers: NexusTools does not read it, so download the `.nemo` file. A
`Nemotron-3-Diarization-preview` repository exists too: it is a gated early-access release, not the file NexusTools
supports. Read the licence terms at the source before use.

## Python runtime

Nothing to install: the model runs on `torch` and `torchaudio`, which ComfyUI already includes. It does not
use NeMo or Transformers.

## Status shown in the loader

| Status | Meaning |
| --- | --- |
| ✓ Ready | The file is found and `torchaudio` is available. |
| Missing model | The file is not in any registered `diarization` folder. |
| Runtime dependency missing | The file is there, but the `torchaudio` package is not available. |

## Troubleshooting

- **Still "Missing model" after copying the file:** check the exact name (case matters on Linux/macOS)
  and that the file sits directly in the `diarization` folder, not in a sub-folder. Press **Refresh** on the
  Loader (or return to the ComfyUI tab) to check again.
- **Ready, but the run reports a checkpoint error:** the file is not the Nemotron-3 diarization checkpoint
  NexusTools supports. The first time the model is used, NexusTools checks every weight in the file.
