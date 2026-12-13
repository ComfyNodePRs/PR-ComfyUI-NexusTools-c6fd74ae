<p align="center">
<img src="web/asset/help/flags/gb.svg" width="20" height="15" alt=""> <strong>English</strong> &nbsp;·&nbsp;
<a href="docs/README.de.md"><img src="web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="docs/README.es.md"><img src="web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="docs/README.fr.md"><img src="web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="docs/README.it.md"><img src="web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="docs/README.ja.md"><img src="web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="docs/README.ko.md"><img src="web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="docs/README.zh.md"><img src="web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="NexusTools logo">

# NexusTools

**Audio, video, voice and speaker tools for ComfyUI**

Load, play, mix and save audio and video, change a voice, regenerate parts of a video with MiniMax H3,<br>
and split a recording into one track per speaker. 23 nodes (V3 node API), with a built-in Help in eight languages.

<p>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="License: MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="Version 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub repository"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Comfy Registry publisher: nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube channel"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 Nodes</a> &nbsp;·&nbsp;
<a href="#installation">📥 Installation</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup and Models</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ Settings</a><br>
<a href="#models">📦 Models</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 Workflows</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 Help</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 Changelog</a>
</p>

</div>

---

## About NexusTools

NexusTools brings interactive audio and video editing tools directly into ComfyUI workflows.

Designed for AI-generated content, video production and audio post-production, it combines media processing, speaker diarization, voice changing, multitrack mixing, audio effects and selective video regeneration in a single custom node package.

Rather than treating nodes as simple processing blocks, NexusTools provides interactive waveforms, editable timelines, preview controls and dedicated settings, giving users greater control over their media without leaving ComfyUI.

Built on the ComfyUI V3 node API, NexusTools runs locally and includes integrated, searchable documentation in eight languages. Models are installed by the user, by hand or with the optional Windows Setup & Model Manager, keeping users in control of their environment.

---

## <a id="all-nodes-at-a-glance"></a>🧩 All nodes at a glance

Twenty-three nodes, in four categories of the node library. Click a screenshot to see it full size, and a name to open its Help
page. Every node's full documentation is also in the [NexusTools Help](#nexustools-help) inside ComfyUI.

### Audio

| Screenshot | Node | What it does |
| :---: | --- | --- |
| <a href="web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](web/docs/nodes/NexusTools_LoadAudio/en_US.md) | Load an audio file, or the AUDIO of another node, see its waveform and listen to it. Keep only the parts you need with regions (FULL, TRIM or MERGE); the sound itself is never resampled or changed. |
| <a href="web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](web/docs/nodes/NexusTools_PreviewAudio/en_US.md) | Listen to audio at any point of a workflow, with its waveform and duration, without saving a file. Trim it with regions, or pause the workflow until you are happy with it. |
| <a href="web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](web/docs/nodes/NexusTools_SaveAudio/en_US.md) | Save a mono or stereo clip as WAV, FLAC, MP3 or Opus, whole or only its regions. Each file gets a new number: an existing file is never overwritten. |
| <a href="web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](web/docs/nodes/NexusTools_Mixer/en_US.md) | Mix up to ten tracks into one stereo result, like a small mixing desk: level, pan, mute and solo, regions, graphic EQ, FX chains, presets, meters and Pause, with live listening before you run. |
| <a href="web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](web/docs/nodes/NexusTools_LoadPreset/en_US.md) | Load a preset from JSON text into a Mixer or a Voice Changer, or save their current settings as a preset file. |
| <a href="web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](web/docs/nodes/NexusTools_FxLoader/en_US.md) | Build a chain of audio effects (compressor, limiter, de-plosive and more) for a Mixer track, the Mixer's master, or a Voice Changer section. |
| <a href="web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](web/docs/nodes/NexusTools_VUMeter/en_US.md) | Watch the level of a Mixer track, a Voice Changer section or a master on a classic analog VU meter while it plays. |
| <a href="web/asset/help/nodes/voice_changer_01_main.webp"><img src="web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](web/docs/nodes/NexusTools_VoiceChanger/en_US.md) | Make one voice sound like another: the original voice is spoken again with the timbre of a new voice, aiming to keep the words, timing and pauses. Runs locally with Fun-CosyVoice3; results depend on the recordings. |
| <a href="web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](web/docs/nodes/NexusTools_VoiceChangerModelLoader/en_US.md) | Load the Fun-CosyVoice3-0.5B-2512 model for the Voice Changer. Its five files are checked by size and SHA-256 before use, and the node says why a model cannot load. |

### Video

| Screenshot | Node | What it does |
| :---: | --- | --- |
| <a href="web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](web/docs/nodes/NexusTools_LoadVideo/en_US.md) | Load a video, watch it in the node and send its picture (VIDEO) and sound (AUDIO) on. Change its frame rate, length and size, flip it, and mark regions to keep or to regenerate. |
| <a href="web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](web/docs/nodes/NexusTools_SaveVideo/en_US.md) | Save frames or a VIDEO (with its sound) as MP4 or MKV (H.264 / H.265) and watch it in the node. Save only some regions, or pause the workflow to check the video before it is saved. |
| <a href="web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](web/docs/nodes/NexusTools_VideoFrameExtractor/en_US.md) | Export frames of the original video as full-quality PNG files: first, last, at the playhead, a range or all, from the whole video or its regions. Its Extract button works at once, without a Run. |
| <a href="web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](web/docs/nodes/NexusTools_VideoCompare/en_US.md) | Compare two videos in one synchronized player, then send the one you choose on, whole: two renders, two settings, two takes. |
| <a href="web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](web/docs/nodes/NexusTools_RegionsGenerator/en_US.md) (Beta) | Have MiniMax H3 generate new picture and sound for selected parts of a video: remake a part at its own length, or replace it with a longer one, even past the video's end. |
| <a href="web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](web/docs/nodes/NexusTools_H3RegionReferences/en_US.md) | Turn each region planned by Regions Generator into what MiniMax H3 generates it from: its conditioning and its empty latent, without wiring guides or sizes by hand. |
| <a href="web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](web/docs/nodes/NexusTools_RegionsAssembler/en_US.md) | Put the generated clips back into the video, each exactly in place of its region, picture and sound. Clips already made are reused instead of being generated again. |

### Diarization

| Screenshot | Node | What it does |
| :---: | --- | --- |
| <a href="web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](web/docs/nodes/NexusTools_LoadSeparationModel/en_US.md) | Load the Mel-Band RoFormer model that separates voices from music and other sounds, which Speaker Diarization always uses first. |
| <a href="web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](web/docs/nodes/NexusTools_DiarizationModelsLoader/en_US.md) | See at a glance which of the four supported diarization models are installed, and switch one on (or none). It never fails because a model is missing: it shows each model's status. |
| <a href="web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](web/docs/nodes/NexusTools_SpeakerDiarization/en_US.md) | Split a recording into one track per speaker, up to four, plus `vocals` and `non_vocals`. Edit the result on an interactive waveform, or choose the parts by hand with Manual Selection (no diarization model needed); Pause, Continue and Regenerate are built in. |

### Tools

| Screenshot | Node | What it does |
| :---: | --- | --- |
| <a href="web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](web/docs/nodes/NexusTools_StartSeconds/en_US.md) | Set a start time in seconds with buttons, a slider or a number field, for Load Audio, Load Video or any FLOAT input. |
| <a href="web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](web/docs/nodes/NexusTools_DurationSeconds/en_US.md) | Set a length in seconds the same way, to choose how much Load Audio or Load Video keeps. |
| <a href="web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](web/docs/nodes/NexusTools_IsGroupActive/en_US.md) | Output TRUE or FALSE depending on whether the groups you pick are switched on, so that part of a workflow follows a group. |
| <a href="web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](web/docs/nodes/NexusTools_IsActiveGroupSwitch/en_US.md) | Pass `input_A` when the groups you pick are active and `input_B` when they are not: swap two images, models or texts by turning a group on or off. |

Also in Tools: [**Clear Results**](#clear-results), a one-button utility that never runs with the workflow (see below).

### Clear Results

**Clear Results - NexusTools** (in the node library under *NexusTools > Utils*) is a utility, not a processing node: it has no
input or output and is never part of a Run, so it is not counted among the 23 nodes. Put it anywhere in a workflow and click
**CLEAR ALL RESULTS** to clear every result the NexusTools nodes of the workflow on screen show (subgraphs included): a fresh
diarization, voice conversion or mix is then computed at the next Run. Use it to start over without changing any setting.

Links, widget values, sources, regions, edits, presets, node settings, loaded models and saved files are kept, and nothing is
queued: run the workflow yourself. It refuses while a workflow is running or queued, or while the same workflow is open in another
tab. Details: [Clear Results](web/docs/nodes/NexusTools_ClearResults/en_US.md).

---

## <a id="installation"></a>📥 Installation

The NexusTools nodes **never download or install models or packages by themselves**. Install NexusTools and its Python
dependencies first (below), then the models: by hand (see [Models](#models)), or on Windows with the optional
[NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows).

### ComfyUI Manager / Comfy Registry (recommended)

In **ComfyUI Manager**, search for **NexusTools** (Registry id `comfyui-nexustools`, publisher `nexusfred`), install it,
then restart ComfyUI. With the Comfy CLI: `comfy node install comfyui-nexustools`. Then check
[torchaudio](#torchaudio-required) and, for diarization models A and D or the Voice Changer, [ONNX Runtime](#onnx-runtime-optional):
neither is in `requirements.txt`.

### Manual installation

1. Clone the repository into `ComfyUI/custom_nodes/`:

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Install the Python dependencies (required).**

   > **Copying or cloning the NexusTools folder does not install its Python dependencies.** Run the command for your
   > ComfyUI install once, with the Python that runs ComfyUI, not with another Python on your system.

   **Standard ComfyUI installation.** From the ComfyUI root directory, with the ComfyUI Python environment active
   (activate its venv or conda environment first):

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Windows Portable installation.** From the directory that contains `python_embeded` and `ComfyUI`:

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt` installs `sherpa-onnx==1.13.8`, `librosa` and `rotary-embedding-torch`. It never installs or changes `torch`.

3. **Restart ComfyUI** after installing the requirements. The nodes are in the node library under **NexusTools**.

NexusTools uses ComfyUI's V3 node API (`comfy_api.latest`): it needs a current ComfyUI.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

An optional Windows window that installs, checks and removes the NexusTools models, checks and repairs ONNX Runtime for
NVIDIA GPUs, and restores its backups. It changes nothing without your confirmation, and everything it does can also be done by
hand, as described in this README.

<a href="web/asset/help/nexustools_setup_main.webp"><img src="web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager: the Overview section"></a>

<p align="center"><sub>Interface illustration with demonstration values. The Overview shows the state of your own installation.</sub></p>

**Before you start:** NexusTools and its Python dependencies must already be installed ([Manual installation](#manual-installation),
step 2, or ComfyUI Manager). The Setup does not install `requirements.txt`, `torch` or `torchaudio`.

**Start it:** close ComfyUI, then double-click

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

where it is: there is nothing to copy or install. It works on the ComfyUI installation that contains it, whatever the current
folder, and never looks for another one: the Windows portable build (`python_embeded` next to the `ComfyUI` folder) or a
standard installation (`ComfyUI\venv` or `ComfyUI\.venv`). It needs no administrator rights and changes no system setting.
When it finds no Python environment, or several, it explains why and does not guess.

Its five sections:

| Section | What it shows and does |
| --- | --- |
| **Overview** | The state of the installation, checked when the window opens (read-only): ComfyUI and Python, GPU and driver, PyTorch / CUDA, ONNX Runtime, the models, the model folders and the backups. |
| **Models** | The model groups (Mel-Band RoFormer, diarization models A, B / D, C, and Fun-CosyVoice3), each *Installed*, *Missing* or *Incomplete*, with its location and size. Select groups, then **Install selected** or **Remove selected**. |
| **ONNX Runtime** | Whether ONNX Runtime really runs on your NVIDIA GPU (a test with a tiny built-in model), which builds are installed, and a repair when needed. |
| **Paths** | The model folders ComfyUI uses for `audio_separation`, `diarization` and `cosyvoice`, in ComfyUI's search order, and `extra_model_paths.yaml`. |
| **Backups** | The ONNX Runtime backups made before each repair, and **Restore…** for a valid one. |

**Show log** keeps the full record of every check and change (**Copy all** copies it).

**Installing models.** Each file is downloaded from its source (the same links as in [Models](#models)), as `<name>.part`,
checked (exact size, and SHA-256 where the source publishes one), then renamed. **Cancel** keeps the `.part`: the next
installation resumes it. A valid file is never downloaded again, an invalid one is never replaced, and existing models are never
moved. B and D share their two files, so they are one group, downloaded once.

**External model folders (`extra_model_paths.yaml`).**

- Without `extra_model_paths.yaml`, models go straight into `ComfyUI\models\…`, with no question, and no file is created.
- With it, one dialog shows the exact folders of two choices: **Install in the external models directory** (the `base_path` of
  your file, or the folders it already registers) or **Install in the default ComfyUI models directory**. With several external
  folders, each one is offered. A choice that cannot be used is shown greyed, with the reason, and an unreadable file stops the
  installation with its error: the models never silently go elsewhere.
- Choosing the external folder also registers what is missing: only the model types needed (`audio_separation`, `diarization`,
  `cosyvoice`), in a `nexustools` section, with the lines shown before you confirm. Existing mappings are reused, nothing is added
  twice and your own sections are never edited. The file is backed up first, its comments, formatting and line endings are kept,
  and the new file is checked before it replaces the old one. Restart ComfyUI afterwards: it reads this file only when it starts.

**Removing models.** The confirmation lists every file, with its size, and for external folders what happens to them: a folder
left empty is removed, with its `extra_model_paths.yaml` line (and the `nexustools` section once it is empty); a folder that still
holds other files, or other NexusTools models, is kept with its line. The base folder itself, links and folders listed in your own
sections are never removed. Removal is permanent (no Recycle Bin).

**ONNX Runtime repair.** When a problem is found (no ONNX Runtime, a CPU-only, OpenVINO or DirectML build, several builds
overwriting each other, or a build for another CUDA version), **Repair ONNX Runtime** explains it and, with ComfyUI closed:
backs up every ONNX Runtime file (checked by SHA-256), removes every build, installs the `onnxruntime-gpu` build for your
PyTorch's CUDA version (see [the table](#onnx-runtime-on-nvidia-gpus)) with `--no-deps`, then runs the GPU test again. If the
installation or the test fails, it restores the previous state by itself. While it changes the Python environment it cannot be
cancelled and the window cannot be closed. It downloads about 160-230 MB from PyPI.

**Backups.** Each repair has its own folder in `backup\NexusTools\onnxruntime\` of the installation (next to `python_embeded`,
or in the `ComfyUI` folder of a standard installation), with a `ROLLBACK.bat` and a `manifest.json`. **Restore…** in **Backups**
puts the saved files back and checks each one. A backup is refused when ONNX Runtime was changed after the repair, or when the
folder was moved or copied. Backups of `extra_model_paths.yaml` are in `backup\NexusTools\configuration\`. Nothing deletes
backups: remove the ones you no longer need yourself.

**ComfyUI-Manager protection (optional).** After a successful repair, the Setup can add `onnxruntime`, `onnxruntime-openvino` and
`onnxruntime-directml` to ComfyUI-Manager's `pip_blacklist.list`, so that Manager does not install them again with another
custom node. Its limits:

- Only installs made by ComfyUI-Manager (its window and `cm-cli`) read this file. Manual `pip` or `uv` commands, a custom node's
  `install.py` and other installers ignore it.
- The copy inside the Python packages folder (`comfyui_manager`) is deleted when ComfyUI-Manager is updated or reinstalled: open
  the Setup again to check.
- A node that needs OpenVINO or DirectML acceleration then runs on the CPU.
- To undo it, delete those lines.

**Limits.**

- Windows 10 (1803 or later) and 11, portable build or standard installation. ComfyUI Desktop, Linux and macOS are not supported:
  install the models by hand.
- It does not see model folders given on the ComfyUI command line (`--extra-model-paths-config`, `--base-directory`).
- The segmentation `model.onnx` of B and D has no published checksum and is not verified. The `onnxruntime-gpu` wheel is not
  hash-pinned: pip trusts its package index.
- Its "ComfyUI is running" check cannot see a ComfyUI started by another Windows user or as administrator: close it yourself.
- A Group Policy that enforces the PowerShell execution policy prevents the window from opening.

Step-by-step details: [Model Downloads & Installation](web/docs/models/downloads/en_US.md).

### torchaudio (required)

NexusTools needs **`torchaudio`, built for the same `torch` version and the same accelerator (CUDA, ROCm, XPU, CPU) as your
`torch`**. The official ComfyUI installs (Windows portable, ComfyUI Desktop, the install commands of ComfyUI's README) already
include it. Recent ComfyUI versions no longer list it in their own `requirements.txt`, so a hand-made environment can lack it:
ComfyUI then reports `No module named 'torchaudio'` and no NexusTools node appears.

Check it with ComfyUI's Python:

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

If `torchaudio` is missing, install **only** `torchaudio`, at the version of your `torch`, from the PyTorch index your `torch` came
from, with `--no-deps` so that pip cannot touch `torch`. Example for `torch 2.11.0+cu130`:

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

Replace `2.11.0` with your `torch` version (without the `+...` part) and `cu130` with its accelerator tag (`cu128`, `rocm7.2`,
`xpu`, `cpu`, ...: see ComfyUI's README for your GPU). **Do not** run a plain `pip install torchaudio`: it can replace your GPU
`torch`. For that reason `torchaudio` is deliberately not in NexusTools' `requirements.txt`.

### ONNX Runtime (optional)

Diarization models **A** (SortFormer v2.1) and **D** (ERes2Net Fixed Centroids) and the **Voice Changer** need the `onnxruntime`
Python package, in **one** build that fits your machine (`onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, ...).
These builds are mutually exclusive and pip cannot tell that one is already installed, so it is deliberately **not** in
`requirements.txt`: install the build you need yourself, once. Without it, NexusTools still loads; the Diarization Models Loader
shows *Runtime dependency missing* and the Voice Changer Model Loader names the missing package.

| Feature | Python packages |
| --- | --- |
| Every node | `torch`, `torchaudio` (see above) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch` (in `requirements.txt`) |
| Diarization model A | `onnxruntime`; `onnxruntime-gpu` to use an NVIDIA GPU, see [below](#onnx-runtime-on-nvidia-gpus) |
| Diarization model B | `sherpa-onnx==1.13.8` (in `requirements.txt`) |
| Diarization model C | nothing more |
| Diarization model D | `sherpa-onnx==1.13.8` and `onnxruntime` |
| Voice Changer | `onnxruntime` (for two small parts of its model) |

When `librosa` or `rotary-embedding-torch` is missing, the extension still loads and Load Separation Model reports the missing
package when it runs.

### ONNX Runtime on NVIDIA GPUs

SortFormer (model A) runs on the GPU only with `onnxruntime-gpu` built for the same CUDA major version as your PyTorch, and
installed **alone**. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` and `onnxruntime-directml` share one folder:
installing a second build overwrites the first one's files, and the CPU-only build then usually wins. Some other custom nodes
list `onnxruntime` or `onnxruntime-openvino` in their `requirements.txt`, so installing or updating them can bring one back.

| PyTorch | onnxruntime-gpu | Status |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | tested |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, the last CUDA 12 build) | not tested yet on a CUDA 12 machine |
| AMD, Intel, Apple or CPU | leave your build as it is | SortFormer runs on the CPU |

To see where SortFormer ran, read the `notes` of the Speaker's `segments_info`: the first one says
`sortformer_v2_1 ran on CUDA` or `... on CPU`, followed by a warning with the cause when an NVIDIA GPU was available but not
used. The same warning is written to the ComfyUI console once, when the model loads, and every SortFormer run writes one line,
for example `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`. `CUDA` is the main device of the ONNX Runtime
session, not a proof that every operation runs there: ONNX Runtime keeps some small shape operations on the CPU by design.

On Windows, the **ONNX Runtime** section of the [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) checks all
of this and offers a repair, with a backup and a restore. It installs nothing but `onnxruntime-gpu`, and can add the other builds
to ComfyUI-Manager's `pip_blacklist.list` (only Manager installs read it).

### Known issue: "Windows fatal exception: access violation" when the first model loads (DynamicVRAM)

On some Windows launches, ComfyUI can crash with `Windows fatal exception: access violation` the first time any model is
loaded to the GPU. With NexusTools this usually shows up while Speaker Diarization loads Mel-Band RoFormer ("Requested to load
MelBandRoformer"), because that is often the first GPU load of the session.

This is not a NexusTools bug. It comes from comfy-aimdo, the library behind ComfyUI's DynamicVRAM: on some launches its Windows
CUDA hooks are installed in a broken state ([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75), fix proposed
in [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). It can affect any model, not only NexusTools, and it does not
happen on every launch. Until a comfy-aimdo release includes the fix:

- Restarting the computer can avoid it, because the problem depends on how memory is laid out when ComfyUI starts.
- If it keeps happening, start ComfyUI with `--disable-dynamic-vram`. NexusTools works the same with DynamicVRAM on or off.
- Update ComfyUI when a version with the comfy-aimdo fix is available.

---

## Pin / Unpin

NexusTools adds a **Pin** / **Unpin** button to ComfyUI's selection toolbox (the small bar shown above a selection), to lock or
free the selected nodes and groups in one click. It saves the most steps on groups, which otherwise need a right-click →
**Edit Group** → **Pin** (with Nodes 2.0, recent ComfyUI versions show no Pin in a group's right-click menu at all).

| Pin (nothing selected is pinned) | Unpin (everything selected is pinned) |
| :---: | :---: |
| <img src="web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="Selection toolbox with the Pin button, second from the right"> | <img src="web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="Selection toolbox with the Unpin button, second from the right"> |

- The button runs ComfyUI's own **Pin/Unpin Selected Items** command: the result is exactly ComfyUI's pin, saved in the workflow,
  for every node and group, NexusTools or not.
- A pinned group cannot be moved or resized. A pinned node cannot be moved, resized or collapsed and shows a pin mark; it keeps
  working as before and stays in place when its group moves.
- A selection that mixes pinned and unpinned items shows neither button. Reroutes and other items are not changed.
- *Settings > NexusTools > Canvas > Pin / Unpin* hides the button (**Disabled**); pinned items stay pinned.

Details: [Pin](web/docs/guides/pin/en_US.md) and [Unpin](web/docs/guides/unpin/en_US.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ ComfyUI Settings: NexusTools

<a href="web/asset/help/nexustools_settings_main.webp"><img src="web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="The NexusTools section of ComfyUI's Settings window"></a>

The global NexusTools settings are in ComfyUI's **Settings** (the gear at the bottom left), section **🛠️ NexusTools**. They belong
to your ComfyUI user profile: they apply to every workflow and are never saved in one. Every change is saved at once and, unless
said otherwise, applies at once. The settings of one node are in that node's **⚙** panel instead, saved with the workflow;
its *Save as default* makes them those of every new node.

**Drag & Drop: the default action for images, videos and audio files.** One setting per kind of file decides what is created when
a file is dropped on an empty spot of the canvas.
Each one's default is *Original behavior*, ComfyUI's own drop. The choices, in the order the setting lists them:

| Media | Node pack | Node |
| --- | --- | --- |
| Image | — | *Original behavior* (default) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| Video | — | *Original behavior* (default) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| Audio | — | *Original behavior* (default) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

With a loader chosen, each dropped file gets its own node, even a file that holds a workflow: hold <kbd>Ctrl</kbd> while dropping
**one** file to open its workflow instead. A loader that is not installed is replaced by ComfyUI's own loader.

**Node colors (Appearance).** **NexusTools Node Header Color** (default `0098fd`) and **NexusTools Node Body Color** (`1c324d`)
color every NexusTools node; a color given to a node itself is kept. **NexusTools Default Color** (`0098fd`) is the accent of the
common NexusTools interface (settings-panel buttons and sliders, the **⚙** and **?** of the selection toolbox), and **Pause Color** /
**Pass Color** color every Pause | Pass control. **Reset Colors to Factory Defaults…** sets these five back, and nothing else.
Each color opens the NexusTools color picker (hue and shade, HEX field, 48 factory colors and your own saved colors).

The other settings:

| Group | Settings |
| --- | --- |
| General | **Default Help Language** (eight languages) |
| Notifications | How a node waiting at its **Pause** gets your attention: **Beep** (with a choice of sounds, or your own) or **Beep Visual** (a blinking or fixed outline, or a centered alert) |
| Load Audio | **Waveform Color** of Load / Preview / Save Audio, and the **Default Output Mode** of a new Load Audio (Standard or Advanced) |
| Audio | **Mixer Sample Rate**: 44.1, 48 (default) or 96 kHz |
| Canvas | **Pin / Unpin** button: Enabled (default) or Disabled |
| Video Frame Extractor | **Default Output Directory** (default `Output`) |
| Regions Assembler | **Default Cache Retention** of a new node (24 h, 48 h, 1 week, 1 month or custom hours) |
| Node Defaults | **Export…**, **Import…** and **Reset…** of the defaults new nodes start with |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…** (workflows, existing nodes, sounds and FX presets are not changed) |

Every setting, its values and its default: [NexusTools Settings](web/docs/guides/settings/en_US.md).

<br clear="right">

---

## <a id="models"></a>📦 Models

You only need the models of the nodes you use. Download each file yourself and put it exactly where shown, or on Windows use
the optional [Setup & Model Manager](#nexustools-setup-and-model-manager-windows): the nodes themselves never download a model. Any folder registered under the same model type in `extra_model_paths.yaml` works too (restart ComfyUI after
editing that file). Step-by-step instructions: [Model Downloads & Installation](web/docs/models/downloads/en_US.md).

### Audio separation: Mel-Band RoFormer

Required by **Speaker Diarization**, through **Load Separation Model**.

| File | Size | Folder | Download | Documentation |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456.5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](web/docs/nodes/NexusTools_LoadSeparationModel/en_US.md) |

A `.safetensors` version of the original model ([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), MIT licence).

### Speaker diarization: four configurations

Used by **Speaker Diarization**, through the **Diarization Models Loader**: install one or more, switch one on in the loader.
A workflow that only uses **Manual Selection** needs none. The loader looks up these exact file names in `ComfyUI/models/diarization/`
and ignores every other file.

| Slot | Model | Files (in `ComfyUI/models/diarization/`) | Size | Runtime | Documentation and licence |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([download](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492.2 MB | `onnxruntime` | [Model A page](web/docs/models/sortformer_v2_1/en_US.md): a community ONNX conversion of [NVIDIA's model](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1) (NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, from the extracted [archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2) (7.0 MB)<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([download](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7.0 MB + 39.6 MB | `sherpa-onnx==1.13.8` | [Model B page](web/docs/models/sherpa_pyannote_3_0_eres2net_base/en_US.md): sherpa-onnx releases (Apache-2.0); segmentation weights MIT (CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([download](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198.7 MB | `torch` / `torchaudio` only | [Model C page](web/docs/models/nemotron3_diarization/en_US.md): [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | the two files of **B**, nothing more to download | — | `sherpa-onnx==1.13.8` and `onnxruntime` | [Model D page](web/docs/models/eres2net_fixed_centroid/en_US.md): explicit speaker count only, no overlapping speech |

The size given for B's segmentation model is the size of the `.tar.bz2` archive.

### Voice conversion: Fun-CosyVoice3-0.5B-2512

Required by the **Voice Changer**, through the **Voice Changer Model Loader**. Only five files of
[FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) are used (Hugging Face revision
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, about 2.4 GB in all), each checked by size and SHA-256 before it loads.
Put them in `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` (recommended folder name), or in a folder registered as `cosyvoice`
in `extra_model_paths.yaml`. The five files may also sit in one subfolder of it (`snapshots/<revision>/`).

| File | Size | Download |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6.9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1.33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83.2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969.5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28.3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

The folder name is not the model's identity: a workflow saves it, and a workflow from a machine with another folder name shows a
warning on the Loader until you pick your folder. Steps, errors and the `onnxruntime` package it needs:
[Voice Changer Model Loader](web/docs/nodes/NexusTools_VoiceChangerModelLoader/en_US.md). Read the model's licence on its model card
before use.

Exact byte sizes and checksums are in each model's Help page. No model weights are distributed with NexusTools.

On Windows, the [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) installs, checks and removes all of these
models, from the same sources, each pinned to a fixed revision or release.

---

## <a id="example-workflows"></a>🔀 Example Workflows

Six example workflows come with NexusTools, in ComfyUI's **Templates** menu (and in the [`workflows/`](workflows/) folder).

| Workflow | What it shows | Models | Other node packs |
| --- | --- | --- | --- |
| [Load / Save Audio](workflows/nexustools_load_save_audio.json) | Select part of an audio file with Start / Duration Seconds, then export it with Save Audio (FULL, TRIM, MERGE). | none | ComfyUI-Pixaroma (note) |
| [Load / Save Video](workflows/nexustools_load_save_video.json) | Trim a clip and save it, with Save Video's Pause / Continue. | none | ComfyUI-Pixaroma (note) |
| [Mixer](workflows/nexustools_mixer.json) | Two tracks in the Mixer, an FX Loader with a De-plosive, Track and Master presets, and Save Audio. | none | ComfyUI-Pixaroma (note) |
| [Speaker](workflows/nexustools_speaker.json) | Separate the voices and split a recording into one track per speaker. | Mel-Band RoFormer + diarization model A (switch on another installed model in the loader if you prefer) | ComfyUI-Pixaroma (note) |
| [Speaker + Voice Changer + Mixer](workflows/nexustools_speaker_voice_changer_mixer.json) | Give an existing video a new soundtrack: separate and identify the speakers, replace their voices, remix with effects, compare the original and new soundtracks, and save the video. The picture is not regenerated. | Mel-Band RoFormer, diarization model A, Fun-CosyVoice3 (+ `onnxruntime`) | ComfyUI-Pixaroma (note, labels) |
| [Regions Generator · MiniMax H3](workflows/nexustools_region_generator_minimax_h3.json) | Regenerate selected regions of a video with MiniMax H3 and put them back into it. | MiniMax H3 (see below) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes and ComfyUI-WanVideoWrapper are not NexusTools dependencies.** They are used only by these
example workflows: [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) for each workflow's information note
(instructions and links) and for the labels and helper nodes of the larger workflows,
[ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) for one preview node of the Regions Generator workflow, and
[ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) for its audio loudness node
(`NormalizeAudioLoudness`). Without them, ComfyUI reports the missing nodes when the workflow opens; the
NexusTools nodes still work, but the workflow's note is not shown. The MiniMax H3 nodes of the Regions Generator workflow
(sampling, loaders, VAE decode) are ComfyUI core nodes: they need a ComfyUI version with MiniMax H3 support.

MiniMax H3 files used by the Regions Generator workflow, as listed in its note:

| File | Size | Folder |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19.5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14.6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4.9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

Other versions of the diffusion model: [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models).
Licence: [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 NexusTools Help

One Help window for the whole pack, inside ComfyUI. Opening or closing it never changes the workflow and never starts a Run.

- **Context-sensitive:** select a NexusTools node and click **?** in ComfyUI's selection toolbox: Help opens beside the node, on its
  page (the node's **⚙** is there too; neither shows when ComfyUI's *Show selection toolbox* setting is off). The Diarization
  Models Loader's *Installation instructions* link opens the model pages.
- **Anywhere:** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd>, or the **NexusTools Help** command (rebindable in ComfyUI's
  Keybinding settings).
- **Search** over titles, keywords and page text, and a page list grouped as Start here, Audio (with FX), Video, Tools,
  Diarization and Models.
- **Eight languages:** English, French, Spanish, German, Italian, Chinese (Simplified), Japanese and Korean. A page without a
  translation is shown in English.
- **Settings:** the global settings are in **Settings > NexusTools** (see [ComfyUI Settings: NexusTools](#comfyui-settings-nexustools)).
  Settings that belong to one node are in that node's **⚙** panel and saved with it in the workflow; *Save as default* makes them
  those of every new node.

For contributors: `web/nexustools_help.js` is the viewer and its `openNexusToolsHelp({ document, section })` API,
`web/nexustools_help_registry.js` the document index, `web/nexustools_settings.js` the global settings, and the pages are
`web/docs/<id>/<locale>.md`. To add a page, create its `en_US.md` and add one entry to the registry. This README and
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) are shown in the Help as they are, in English.

---

## Security

NexusTools is made for local, single-user use: one person, in a browser on the computer ComfyUI runs on.

ComfyUI has no login: anyone who can reach its port can use it, NexusTools included. Keep it on `127.0.0.1` (the default).
Before exposing it with `--listen`, a reverse proxy or a tunnel, put a login in front of it, at the proxy.

Video Frame Extractor can write PNG files outside ComfyUI's output folder, with the rights of the account running ComfyUI. It
never overwrites a file, and each export makes its own new folder.

- A full path in Destination, and **Browse…**, work only from a page opened at `localhost`, `127.0.0.1` or `[::1]` on the computer
  ComfyUI runs on, without a proxy. Any other request can only export inside the output folder.
- This check is a filter, not a login: every program on that computer passes, and so does an SSH tunnel to `localhost`.
- With `--enable-cors-header`, other websites can call ComfyUI's API, including exports inside the output folder.
- An export's progress, with its destination folder, is sent to every page connected to the same ComfyUI.

Save Video's **Open** starts the default video player on the computer ComfyUI runs on, for any page that can reach ComfyUI.

---

## Project structure

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

Model documentation lives under `web/` because that is the only folder ComfyUI serves to the browser: the Help shows it.

---

## Learn more

- **GitHub:** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube:** [NexusTools channel](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (tutorials)
- **Comfy Registry:** publisher [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), package `comfyui-nexustools`
- **Help:** the [NexusTools Help](#nexustools-help) inside ComfyUI, and its
  [Credits & Acknowledgements](web/docs/guides/credits/en_US.md) page

---

## <a id="changelog"></a>📋 Changelog

### 0.1.0 — Initial public release

- 23 nodes in four categories: Audio (9), Video (7), Diarization (3) and Tools (4), plus the Clear Results button.
- Audio: Load / Preview / Save Audio with regions, a ten-track Mixer with EQ, FX chains, presets and VU meters, and a local Voice
  Changer (Fun-CosyVoice3-0.5B-2512).
- Video: Load / Save Video with regions and Pause, Video Frame Extractor, Video Compare, and the Regions Generator (Beta) chain for
  MiniMax H3.
- Diarization: vocal separation (Mel-Band RoFormer) and speaker diarization with four supported model configurations and Manual
  Selection.
- The NexusTools Help in eight languages, and six example workflows.
- NexusTools Setup & Model Manager for Windows (`NexusTools-Setup/NexusTools-Setup.bat`): model installation and removal with
  automatic `extra_model_paths.yaml` management, ONNX Runtime check and repair, backups and restore.

---

## License

NexusTools' own code is released under the MIT License ([`LICENSE`](LICENSE)). Third-party code adapted in the pack keeps its
own licence:

- `nodes/nemotron3.py`, adapted from NVIDIA NeMo Speech and Hugging Face Transformers, is under the Apache License 2.0
  ([`LICENSES/Apache-2.0.txt`](LICENSES/Apache-2.0.txt)).
- The Mel-Band RoFormer architecture (`nodes/melband_roformer.py`) and the Help window code adapted from ComfyUI-Pixaroma keep
  their MIT notices.
- `nodes/cosyvoice3_vc/upstream/` (Voice Changer) keeps the licences of its sources: CosyVoice (Apache-2.0), Matcha-TTS,
  openai-whisper and x-transformers (MIT).

Sources, copyrights and adaptations: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). No model weights are distributed with
NexusTools; each model's own licence is on its page in the NexusTools Help.

## Acknowledgements

Thanks to Pixaroma ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)) for the inspiration in ComfyUI interface
and documentation design, and for the Help browser code NexusTools adapts; to Claude Code (Anthropic), ChatGPT / HAL (OpenAI)
and Codex Desktop (OpenAI) for their help in building NexusTools; and to the open-source projects whose code is adapted here:
BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS,
openai-whisper and x-transformers.

The detailed credits are the *Credits & Acknowledgements* page of the NexusTools Help
([`web/docs/guides/credits/en_US.md`](web/docs/guides/credits/en_US.md)). The licences of the third-party code are in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`LICENSES/`](LICENSES/).
