# Model Downloads & Installation

Every model file NexusTools can use, with its download link and where it goes. Download each file yourself, then put it exactly
where its tree shows, inside your ComfyUI folder: the nodes never download or install anything. On Windows, the optional
[NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows) can do it for you.

You only need the models of the nodes you use: Mel-Band RoFormer and one diarization model for
[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization), Fun-CosyVoice3 for the
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Mel-Band RoFormer

**Download:** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**Installation:**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1

**Download:** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**Installation:**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base

**Download:**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**Installation:** extract the `.tar.bz2` archive inside `diarization/`: it creates the
`sherpa-onnx-pyannote-segmentation-3-0/` folder with its `model.onnx`. Put the other `.onnx` file next to that folder.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization

**Download:** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**Installation:**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids

**Download:** nothing more. It uses the two files of
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base), installed as shown there: installed once, they
serve both models.

## Fun-CosyVoice3-0.5B-2512

**Download:** the five files (Hugging Face revision `29e01c4`, about 2.4 GB; the model's other files are not used): [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**Installation:**

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

Keep the five file names; `Fun-CosyVoice3-0.5B-2512` is the recommended folder name. The steps, the errors and the `onnxruntime` package it needs: [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader).

The folder may also sit in a `cosyvoice` folder of `extra_model_paths.yaml` instead of `ComfyUI/models/`. Its name is yours: `Fun-CosyVoice3-0.5B` or `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` hold the same model when these five files are in them, and a complete copy of the repository (about 9.7 GB) works too; only these five files are read.

## NexusTools Setup & Model Manager (Windows)

An optional Windows window that installs, checks and removes these models, checks and repairs ONNX Runtime for NVIDIA GPUs, and
restores its backups. It changes nothing without your confirmation. Everything it does can also be done by hand, as shown above.

**Before you start:** NexusTools and its Python dependencies (`requirements.txt`) must already be installed. The Setup does not
install them, nor `torch` or `torchaudio`.

**Start it:** close ComfyUI, then double-click `NexusTools-Setup.bat` in the `NexusTools-Setup` folder of NexusTools
(`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`), where it is: there is nothing to copy or install. It works on the
ComfyUI installation that contains it, whatever the current folder, and never looks for another one: the Windows portable build
(`python_embeded` next to the `ComfyUI` folder) or a standard installation (`ComfyUI\venv` or `ComfyUI\.venv`). When none or
several of these Python environments exist, it explains why and does not guess. It needs no administrator rights and changes no
system setting. ComfyUI Desktop is not supported: install the files by hand, which always stays possible.

| Section | What it shows and does |
| --- | --- |
| **Overview** | The state of the installation, checked when the window opens (read-only): ComfyUI and Python, GPU and driver, PyTorch / CUDA, ONNX Runtime, the models, the model folders and the backups. **Run the diagnostics again** checks once more. |
| **Models** | The model groups: Mel-Band RoFormer, SortFormer v2.1 (A), Sherpa / ERes2Net Fixed Centroids (B / D, one group: they share their files), Nemotron-3 Diarization (C) and Fun-CosyVoice3. Each is *Installed*, *Missing* or *Incomplete*, with its location and size. Select groups, then **Install selected** or **Remove selected**. |
| **ONNX Runtime** | The [check and optional repair](#onnx-runtime-check-windows) of ONNX Runtime, and the ComfyUI-Manager protection. |
| **Paths** | The model folders ComfyUI uses for `audio_separation`, `diarization` and `cosyvoice`, in the order it searches them, and `extra_model_paths.yaml`. |
| **Backups** | The ONNX Runtime backups, and **Restore…** for a valid one (see [Backup and rollback](#backup-and-rollback)). |

**Show log** keeps the full record of every check and change, with every file path; **Copy all** copies it.

### Installing models

- Each file is compared with the supported one by exact size and SHA-256. The segmentation `model.onnx` of B and D has no
  published checksum: it is only reported as present.
- Each file is downloaded from the links above, pinned to a fixed revision or release, as `<name>.part`, checked, then renamed.
  **Cancel** keeps the `.part`: the next installation resumes it.
- A valid file is never downloaded again. An invalid file is never replaced: move or delete it yourself first. Existing models
  are never moved.
- Fun-CosyVoice3 is checked with the Voice Changer Model Loader's own rules, so another folder name (such as
  `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`, or a `snapshots/<revision>/` layout) counts too. Downloads go to
  `Fun-CosyVoice3-0.5B-2512`.

### External model folders

Models may sit outside `ComfyUI\models\`, for example on another drive. ComfyUI finds them through
`ComfyUI\extra_model_paths.yaml`, and the NexusTools loaders use the `audio_separation`, `diarization` and `cosyvoice` folders
registered there, in ComfyUI's order: sections with `is_default: true` first, then the others in file order, then
`ComfyUI\models\`. The first folder that has a file is the one used. The Setup checks all of them before it offers a download.

**Installing:**

- **No `extra_model_paths.yaml`:** the models go straight into `ComfyUI\models\…`, with no question. No file is created.
- **With `extra_model_paths.yaml`:** one dialog shows two choices, each with its exact folders: **Install in the external models
  directory** (the `base_path` of your file, or the folders it already registers) and **Install in the default ComfyUI models
  directory**. With several external folders, each one is offered. A choice that cannot be used is shown greyed, with the reason.
  A file that cannot be read stops the installation with its error: the models never silently go elsewhere.
- **Choosing the external folder** also registers what ComfyUI does not know yet, with no second question: only the model types
  the selected models need. The **Details** show the exact lines first, for example:

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- Existing mappings are reused and nothing is added twice. The lines go into a `nexustools` section (a new one at the end of the
  file, or the one the Setup made before); your own sections are never edited. Only the folders of the needed model types are
  created. Choosing the default folder leaves the file unchanged.
- The file is first saved to `backup\NexusTools\configuration\<date-time>\`. The rest of it is kept byte for byte (comments,
  formatting, encoding, line endings), the new file is checked before it replaces the old one in one step, and nothing is written
  if the file changed in the meantime.
- Restart ComfyUI afterwards: it reads `extra_model_paths.yaml` only when it starts (pressing R is not enough).

**Removing:** the confirmation lists every file with its size, then what happens to each external folder:

- **Left empty:** the folder is removed, and its line in the `nexustools` section too (the section itself once it is empty).
- **Other files remain**, or **other NexusTools models**: only the selected files are deleted; the folder and its line are kept.
- The base folder itself, links and junctions, and folders listed in your own sections are never removed. Folders are removed
  only once they are empty, never with what they contain.

Removal is permanent (no Recycle Bin). Folders given on the ComfyUI command line (`--extra-model-paths-config`,
`--base-directory`) are not seen; for the portable build, the Setup warns when a start script uses them.

### ONNX Runtime check (Windows)

The **ONNX Runtime** section uses the Python of your ComfyUI and tests, with a tiny built-in model, whether ONNX Runtime really
runs on your NVIDIA GPU. It does not only read the list of providers: that list shows CUDA even when its files cannot load.

- Everything works, or there is no NVIDIA GPU: it says so. ONNX Runtime is left as it is.
- A problem is found (ONNX Runtime not installed, a CPU-only, OpenVINO or DirectML build, several builds overwriting each other,
  or a build for another CUDA version): the Setup explains it, lists the custom nodes that ask for another build, and offers
  **Repair ONNX Runtime** (or **Install ONNX Runtime**).
- PyTorch cannot load, or no tested build exists for your CUDA version: the check explains why and offers no repair.

The repair, only after you confirm:

1. Asks you to close ComfyUI: it waits while a program still uses this Python environment, and checks again just before it
   removes or installs anything. A ComfyUI started by another Windows user or as administrator cannot be seen: close it yourself.
2. Copies every ONNX Runtime file and its package records to `backup\NexusTools\onnxruntime\<date-time>\`, checks each copy
   against the original (SHA-256), and writes `ROLLBACK.bat` and `manifest.json` next to them. If the backup fails, nothing is
   changed.
3. Removes every ONNX Runtime build, then installs the `onnxruntime-gpu` build for your PyTorch's CUDA version (table below) with
   `--no-deps`: no other package is installed, upgraded or removed.
4. Runs the GPU test again. If the installation or the test fails, it restores the previous state by itself and checks it.

While it changes the Python environment, the repair cannot be cancelled and the window cannot be closed.

| PyTorch | Build installed | Status |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | tested |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | not tested yet on a CUDA 12 machine; the GPU test and automatic restore still apply |
| other | none: the repair is not offered | |

The repair downloads about 160-230 MB from PyPI. The wheel is not hash-pinned: pip trusts its package index.

### Backup and rollback

Each repair has its own backup folder in `backup\NexusTools\onnxruntime\`, in the installation folder: next to
`python_embeded` for the portable build, in the `ComfyUI` folder for a standard installation. To return to the state before a
repair, close ComfyUI and use **Restore…** in the **Backups** section: it removes the current ONNX Runtime, puts the saved files
back and checks every one of them against `manifest.json`. Double-clicking `ROLLBACK.bat` in that folder does the same.

A restore is refused, and changes nothing, when ONNX Runtime was changed after the repair (for example by another installer or a
custom node), or when the backup folder was copied or moved to another place or installation: it would then undo more than the
repair, or act on the wrong installation. Without a usable backup folder, a manual repair is: close ComfyUI, run
`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`, then
`python -m pip install --no-deps onnxruntime-gpu==<version from the table>`, with the Python that runs ComfyUI.

Backups made by the earlier console downloader stay in `ComfyUI\models\_nexustools_onnxruntime_backup\`: the **Backups**
section shows them, and they are neither moved nor changed. Nothing deletes backups: delete the folders you no longer need.

### Protection in ComfyUI-Manager (optional)

After a successful repair, the Setup can add `onnxruntime`, `onnxruntime-openvino` and `onnxruntime-directml` to
ComfyUI-Manager's `pip_blacklist.list`, in each Manager folder it finds, so that Manager does not install them again with another
custom node. It shows the lines first; existing lines are kept, only missing ones are added. Its limits:

- Only installs made by ComfyUI-Manager (its window and `cm-cli`) read this file. Manual `pip` or `uv` commands, a custom
  node's `install.py` and other installers ignore it.
- The copy inside the Python packages folder (`comfyui_manager`) is deleted when ComfyUI-Manager is updated or reinstalled:
  open the Setup again to check.
- A node that needs OpenVINO or DirectML acceleration then runs on the CPU.
- To undo it, delete those lines.

### Limits

- Windows 10 (1803 or later) and 11, portable build or standard installation. ComfyUI Desktop, Linux and macOS: install the
  files by hand.
- A Group Policy that enforces the PowerShell execution policy prevents the window from opening.

---

A `diarization`, `audio_separation` or `cosyvoice` folder declared in `extra_model_paths.yaml` works too; restart ComfyUI after
editing that file. Licences, Python packages and troubleshooting: [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
