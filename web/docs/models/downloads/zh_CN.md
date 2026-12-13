# 模型下载与安装 {#model-downloads-installation}

这里列出 NexusTools 可以使用的每一个模型文件，以及它的下载链接和存放位置。请自己下载每个文件，然后按照目录树所示，把它放到 ComfyUI 文件夹中的确切位置：这些节点从不下载或安装任何东西。在 Windows 上，可选的[NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows)可以替你完成。

你只需要下载自己用到的节点所需的模型：[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 需要 Mel-Band RoFormer 加一个说话人日志模型，[Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 需要 Fun-CosyVoice3。

## Mel-Band RoFormer {#mel-band-roformer}

**下载**：[MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**安装**：

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**下载**：[diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**安装**：

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**下载**：

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**安装**：在 `diarization/` 中解压 `.tar.bz2` 压缩包：解压后会得到 `sherpa-onnx-pyannote-segmentation-3-0/` 文件夹，里面是 `model.onnx`。把另一个 `.onnx` 文件放在这个文件夹旁边。

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**下载**：[Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**安装**：

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**下载**：无需再下载。它使用 [Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base) 的那两个文件，按那里的说明安装即可：装一次，两个模型共用。

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**下载**：下面五个文件（Hugging Face 版本 `29e01c4`，约 2.4 GB；模型的其他文件用不到）：[cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml)、[flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt)、[hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt)、[speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx)、[campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**安装**：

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

五个文件名都不要改；文件夹建议命名为 `Fun-CosyVoice3-0.5B-2512`。安装步骤、可能的错误以及它需要的 `onnxruntime` 包，见 [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader)。

该文件夹也可以放在 `extra_model_paths.yaml` 登记的 `cosyvoice` 文件夹中，而不是 `ComfyUI/models/`。文件夹名由你决定：`Fun-CosyVoice3-0.5B` 或 `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` 只要包含这五个文件就是同一个模型；仓库的完整副本（约 9.7 GB）也能用，只会读取这五个文件。

## NexusTools Setup & Model Manager（Windows） {#nexustools-setup-model-manager-windows}

一个可选的 Windows 窗口：安装、检查和删除这些模型，检查并修复用于 NVIDIA GPU 的 ONNX Runtime，并恢复它的备份。未经你确认，它不会做任何更改。它做的一切也都可以按上文所述手动完成。窗口为英文界面，下文按窗口中的显示引用按钮名称。

**开始之前：** NexusTools 及其 Python 依赖（`requirements.txt`）必须已经安装。Setup 不会安装它们，也不会安装 `torch` 或 `torchaudio`。

**启动方法：** 关闭 ComfyUI，然后在 NexusTools 的 `NexusTools-Setup` 文件夹（`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`）中，直接双击 `NexusTools-Setup.bat`：无需复制或安装任何东西。无论当前文件夹是什么，它都只作用于包含它的 ComfyUI 安装，从不寻找其他安装：Windows 便携版（`python_embeded` 位于 `ComfyUI` 文件夹旁边）或标准安装（`ComfyUI\venv` 或 `ComfyUI\.venv`）。如果找不到这些 Python 环境，或找到多个，它会说明原因，不会猜测。它不需要管理员权限，也不更改任何系统设置。不支持 ComfyUI Desktop：请手动安装文件，这始终可行。

| 部分 | 显示的内容和功能 |
| --- | --- |
| **Overview** | 打开窗口时检查的安装状态（只读）：ComfyUI 和 Python、GPU 和驱动、PyTorch / CUDA、ONNX Runtime、模型、模型文件夹和备份。**Run the diagnostics again** 重新检查。 |
| **Models** | 模型组：Mel-Band RoFormer、SortFormer v2.1（A）、Sherpa / ERes2Net Fixed Centroids（B / D，共用文件，因此为一组）、Nemotron-3 Diarization（C）和 Fun-CosyVoice3。每组为 *Installed*、*Missing* 或 *Incomplete*，并显示位置和大小。选择模型组，然后点击 **Install selected** 或 **Remove selected**。 |
| **ONNX Runtime** | ONNX Runtime 的[检查及可选修复](#onnx-runtime-check-windows)，以及 ComfyUI-Manager 中的保护。 |
| **Paths** | ComfyUI 用于 `audio_separation`、`diarization` 和 `cosyvoice` 的模型文件夹（按搜索顺序），以及 `extra_model_paths.yaml`。 |
| **Backups** | ONNX Runtime 备份，以及用于有效备份的 **Restore…**（见[备份与回滚](#backup-and-rollback)）。 |

**Show log** 保存每次检查和更改的完整记录，包括每个文件的路径；**Copy all** 可复制全部内容。

### 安装模型 {#installing-models}

- 每个文件都按精确大小和 SHA-256 与受支持的文件比对。B 和 D 的分割模型 `model.onnx` 没有公布校验和：只报告其是否存在。
- 每个文件从上面固定到特定修订版或发布版的链接下载，保存为 `<文件名>.part`，检查后再重命名。**Cancel** 会保留 `.part`：下次安装时继续下载。
- 有效的文件从不重新下载。无效的文件从不替换：请先自行移走或删除。现有模型从不移动。
- Fun-CosyVoice3 按 Voice Changer Model Loader 自身的规则检查，因此其他文件夹名称（如 `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`，或 `snapshots/<修订版>/` 结构）同样有效。下载到 `Fun-CosyVoice3-0.5B-2512`。

### 外部模型文件夹 {#external-model-folders}

模型可以放在 `ComfyUI\models\` 之外，例如另一个驱动器上。ComfyUI 通过 `ComfyUI\extra_model_paths.yaml` 找到它们，NexusTools 的加载器按 ComfyUI 的顺序使用其中登记的 `audio_separation`、`diarization` 和 `cosyvoice` 文件夹：先是带 `is_default: true` 的部分，然后按文件顺序是其他部分，最后是 `ComfyUI\models\`。使用第一个包含该文件的文件夹。Setup 在提供下载之前会检查所有这些文件夹。

**安装：**

- **没有 `extra_model_paths.yaml`：** 模型直接放入 `ComfyUI\models\…`，不会询问。不会创建任何文件。
- **有 `extra_model_paths.yaml`：** 一个对话框提供两个选项，各附其确切的文件夹：**Install in the external models directory**（你的文件中的 `base_path`，或其中已登记的文件夹）和 **Install in the default ComfyUI models directory**。如有多个外部文件夹，每个都会列出。无法使用的选项显示为灰色，并说明原因。无法读取的文件会以其错误中止安装：模型绝不会悄悄放到别处。
- **选择外部文件夹**时，还会登记 ComfyUI 尚不知道的内容，不再二次询问：只登记所选模型需要的模型类型。**Details** 会先显示确切的行，例如：

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- 重复使用现有登记，不会重复添加。这些行写入 `nexustools` 部分（文件末尾的新部分，或 Setup 之前创建的部分）；你自己的部分从不被编辑。只创建所需模型类型的文件夹。选择默认文件夹时，文件保持不变。
- 文件先保存到 `backup\NexusTools\configuration\<日期-时间>\`。其余内容逐字节保留（注释、格式、编码、换行符），新文件检查无误后一次性替换旧文件；如果期间文件被改动，则不写入任何内容。
- 之后重启 ComfyUI：它只在启动时读取 `extra_model_paths.yaml`（按 R 不够）。

**删除：** 确认对话框列出每个文件及其大小，然后说明每个外部文件夹的处理方式：

- **变为空：** 删除该文件夹，以及它在 `nexustools` 部分中的那一行（该部分变空时也删除该部分）。
- **仍有其他文件**，或**其他 NexusTools 模型**：只删除所选文件；保留文件夹及其登记行。
- 基础文件夹本身、链接和联接点（junction），以及你自己的部分中登记的文件夹，从不删除。文件夹只在为空时删除，从不连同内容一起删除。

删除是永久性的（不使用回收站）。在 ComfyUI 命令行中指定的文件夹（`--extra-model-paths-config`、`--base-directory`）无法识别；对于便携版，如果启动脚本使用了它们，Setup 会发出警告。

### ONNX Runtime 检查（Windows） {#onnx-runtime-check-windows}

**ONNX Runtime** 部分使用你的 ComfyUI 的 Python，用一个很小的内置模型测试 ONNX Runtime 是否真的能在你的 NVIDIA GPU 上运行。它不只是读取提供程序列表：即使 CUDA 的文件无法加载，该列表也会显示 CUDA。

- 一切正常，或没有 NVIDIA GPU：如实告知。ONNX Runtime 保持不变。
- 发现问题（未安装 ONNX Runtime、仅 CPU、OpenVINO 或 DirectML 版本、多个版本互相覆盖，或为其他 CUDA 版本构建的版本）：Setup 会说明原因，列出要求其他版本的自定义节点，并提供 **Repair ONNX Runtime**（或 **Install ONNX Runtime**）。
- PyTorch 无法加载，或没有适用于你的 CUDA 版本的已测试版本：检查会说明原因，不提供修复。

修复仅在你确认后进行：

1. 要求你关闭 ComfyUI：只要还有程序在使用此 Python 环境就会等待，并在删除或安装任何内容之前再检查一次。由其他 Windows 用户或以管理员身份启动的 ComfyUI 无法检测到：请自行关闭。
2. 将所有 ONNX Runtime 文件及其包记录复制到 `backup\NexusTools\onnxruntime\<日期-时间>\`，逐一与原文件比对（SHA-256），并在旁边写入 `ROLLBACK.bat` 和 `manifest.json`。如果备份失败，不做任何更改。
3. 删除所有 ONNX Runtime 版本，然后用 `--no-deps` 安装与你的 PyTorch 的 CUDA 版本相符的 `onnxruntime-gpu` 版本（见下表）：不安装、升级或删除任何其他包。
4. 再次运行 GPU 测试。如果安装或测试失败，会自动恢复之前的状态并进行检查。

在更改 Python 环境期间，修复无法取消，窗口也无法关闭。

| PyTorch | 安装的版本 | 状态 |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | 已测试 |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | 尚未在 CUDA 12 机器上测试；GPU 测试和自动恢复同样适用 |
| 其他 | 无：不提供修复 | |

修复会从 PyPI 下载约 160–230 MB。该包未按哈希固定：pip 信任其包索引。

### 备份与回滚 {#backup-and-rollback}

每次修复都会在安装文件夹的 `backup\NexusTools\onnxruntime\` 中有自己的备份文件夹（便携版位于 `python_embeded` 旁边，标准安装位于 `ComfyUI` 文件夹中）。要回到修复之前的状态，请关闭 ComfyUI，然后使用 **Backups** 部分中的 **Restore…**：它会删除当前的 ONNX Runtime，放回保存的文件，并逐一与 `manifest.json` 比对。双击该文件夹中的 `ROLLBACK.bat` 效果相同。

如果修复之后 ONNX Runtime 被更改过（例如被其他安装程序或自定义节点更改），或者备份文件夹被复制或移动到其他位置或其他安装，恢复会被拒绝且不做任何更改：否则它会撤销超出修复范围的内容，或作用于错误的安装。没有可用的备份文件夹时，手动修复方法是：关闭 ComfyUI，用运行 ComfyUI 的 Python 执行 `python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`，然后执行 `python -m pip install --no-deps onnxruntime-gpu==<表中的版本>`。

旧版控制台下载器创建的备份保留在 `ComfyUI\models\_nexustools_onnxruntime_backup\` 中：**Backups** 部分会显示它们，既不移动也不修改。任何操作都不会删除备份：请自行删除不再需要的文件夹。

### ComfyUI-Manager 中的保护（可选） {#protection-in-comfyui-manager-optional}

修复成功后，Setup 可以把 `onnxruntime`、`onnxruntime-openvino` 和 `onnxruntime-directml` 添加到它找到的每个 Manager 文件夹中的 ComfyUI-Manager `pip_blacklist.list`，使 Manager 不会随其他自定义节点再次安装它们。它会先显示这些行；保留现有的行，只添加缺少的行。其限制：

- 只有通过 ComfyUI-Manager（其窗口和 `cm-cli`）进行的安装才会读取此文件。手动执行的 `pip` 或 `uv` 命令、自定义节点的 `install.py` 以及其他安装程序都会忽略它。
- Python 包文件夹中的副本（`comfyui_manager`）会在 ComfyUI-Manager 更新或重新安装时被删除：请再次打开 Setup 检查。
- 需要 OpenVINO 或 DirectML 加速的节点随后将在 CPU 上运行。
- 要撤销，删除这些行即可。

### 限制 {#limits}

- Windows 10（1803 或更高版本）和 11，便携版或标准安装。ComfyUI Desktop、Linux 和 macOS：请手动安装文件。
- 如果组策略强制设置了 PowerShell 执行策略，窗口将无法打开。

---

在 `extra_model_paths.yaml` 中声明的 `diarization`、`audio_separation` 或 `cosyvoice` 文件夹同样可用；修改该文件后请重启 ComfyUI。许可证、Python 包和故障排除见：[Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)、[SortFormer v2.1](#doc/models/sortformer_v2_1)、[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)、[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)、[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)。
