<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> <strong>简体中文</strong>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="NexusTools 标志">

# NexusTools

**面向 ComfyUI 的音视频编辑、声音转换与说话人区分工具**

加载、播放、混合和保存音视频，转换声音，使用 MiniMax H3 重新生成指定视频片段，<br>
还可将录音按说话人拆分为独立音轨。内含 23 个基于 V3 节点 API 的节点，并提供八种语言的内置帮助。

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="许可证：MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="版本 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub 仓库"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Comfy Registry 发布者：nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube 频道"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 节点</a> &nbsp;·&nbsp;
<a href="#installation">📥 安装</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup 与模型</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ 设置</a><br>
<a href="#models">📦 模型</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 工作流</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 帮助</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 更新日志</a>
</p>

</div>

---

## 关于 NexusTools

NexusTools 是一套 ComfyUI 扩展，可直接在工作流中交互式编辑音频和视频。

它面向 AI 内容创作、视频制作及音频后期处理，将多媒体处理、说话人区分（Speaker Diarization，即判断谁在何时说话）、声音转换、多轨混音、音频效果以及指定视频片段的重新生成集成在同一套自定义节点中。

NexusTools 的节点不只是简单的数据处理模块，还提供可交互的波形、可编辑的时间轴、预览功能和专用设置，让你不必离开 ComfyUI，就能更精细地控制素材的处理过程。

NexusTools 基于 ComfyUI V3 节点 API 开发，在本地运行，并内置支持搜索的八种语言文档。模型由用户自行安装：既可以手动安装，也可以在 Windows 上使用可选的 Setup & Model Manager，从而始终掌控自己的运行环境。

---

## <a id="all-nodes-at-a-glance"></a>🧩 所有节点一览

23 个节点分为节点库中的四个类别。点击截图可查看原图，点击节点名称可打开对应的帮助页面。所有节点的完整文档也可以在 ComfyUI 内置的 [NexusTools 帮助](#nexustools-help) 中查阅。

### 音频

| 截图 | 节点 | 作用 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/zh_CN.md) | 加载音频文件或其他节点输出的 AUDIO 信号，查看波形并试听。通过区域（FULL、TRIM 或 MERGE）指定要保留的片段，整个过程不会对音频信号重新采样或进行其他修改。 |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/zh_CN.md) | 在工作流的任意位置试听音频，查看波形与时长，无需保存文件。可通过区域指定所需片段，也可暂停工作流以确认处理结果。 |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/zh_CN.md) | 将单声道或立体声音频保存为 WAV、FLAC、MP3 或 Opus 格式，支持完整保存或仅保存指定区域。每个导出文件自动编号，不会覆盖已有文件。 |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/zh_CN.md) | 像使用调音台一样，将最多十条音轨混合为立体声音频。支持电平、声像、静音、独奏、区域、图示均衡器、效果链、预设、电平表和 Pause，并可在运行工作流前实时试听混音。 |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/zh_CN.md) | 将 JSON 文本格式的预设导入 Mixer 或 Voice Changer，也可以将当前设置保存为预设文件。 |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/zh_CN.md) | 为 Mixer 的单条音轨或主输出，以及 Voice Changer 的各个处理阶段配置音频效果链，支持压缩器、限幅器、爆破音抑制等效果。 |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/zh_CN.md) | 播放时通过经典的模拟式 VU 表查看 Mixer 音轨、Voice Changer 处理阶段或主输出的电平。 |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/zh_CN.md) | 将一种声音转换为另一种音色，尽可能保留原始录音中的发音内容、时间节奏和停顿。使用 Fun-CosyVoice3 在本地处理，转换效果取决于录音素材。 |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/zh_CN.md) | 为 Voice Changer 加载 Fun-CosyVoice3-0.5B-2512。使用前检查全部五个文件的大小和 SHA-256；若无法加载模型，节点会说明原因。 |

### 视频

| 截图 | 节点 | 作用 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/zh_CN.md) | 加载视频，在节点内播放，并将画面（VIDEO）和声音（AUDIO）传递给后续节点。可以调整帧率、时长和尺寸、翻转画面，以及标记需要保留或重新生成的片段。 |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/zh_CN.md) | 将视频帧或带声音的 VIDEO 保存为 MP4 或 MKV（H.264 / H.265），并在节点内播放。可以仅保存指定区域，也可以暂停工作流，在正式保存前检查视频。 |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/zh_CN.md) | 将原始视频的帧以原始画质导出为 PNG，可选择首帧、末帧、当前播放位置的帧、指定范围或全部帧，适用于整个视频或指定区域。点击 Extract 即可立即提取，无需运行工作流。 |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/zh_CN.md) | 在同一个同步播放器中比较两段视频，例如不同的渲染结果、设置或拍摄素材，再将选中的完整视频传递给后续节点。 |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/zh_CN.md)（Beta） | 利用 MiniMax H3 重新生成指定视频片段的画面和声音。可以保持原片段时长，也可以用更长的片段替换，甚至延伸到原视频结尾之后。 |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/zh_CN.md) | 为 Regions Generator 指定的每个区域准备 MiniMax H3 所需的条件信息（conditioning）和空 latent，无需手动连接参考数据或设置尺寸。 |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/zh_CN.md) | 将生成片段的画面与声音准确放回视频中各自对应的位置。已经生成的片段会直接复用，不必重新生成。 |

### 说话人区分

| 截图 | 节点 | 作用 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/zh_CN.md) | 加载 Mel-Band RoFormer 模型，用于从音乐和其他声音中分离人声。这是 Speaker Diarization 始终执行的第一步。 |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/zh_CN.md) | 查看四种受支持的说话人区分模型的安装状态，并选择启用其中一个，也可以不启用任何模型。缺少模型不会导致节点报错，节点会显示各模型的状态。 |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/zh_CN.md) | 将录音按说话人分成最多四条独立音轨，并额外输出 `vocals` 和 `non_vocals`。可以在交互式波形上编辑结果，也可以使用 Manual Selection 手动选择片段（无需说话人区分模型）。内置 Pause、Continue 和 Regenerate 功能。 |

### 工具

| 截图 | 节点 | 作用 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/zh_CN.md) | 使用按钮、滑块或数值输入框以秒为单位设置起始位置，适用于 Load Audio、Load Video 或任意 FLOAT 类型输入。 |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/zh_CN.md) | 以同样的方式设置时长（秒），确定 Load Audio 或 Load Video 要保留的片段长度。 |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/zh_CN.md) | 根据所选组的启用状态输出 TRUE 或 FALSE，使工作流的一部分与组的状态联动。 |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/zh_CN.md) | 当选中的组处于启用状态时传递 `input_A`，否则传递 `input_B`。只需启用或停用组，即可在两张图像、两个模型或两段文本之间切换。 |

工具类别中还提供[**Clear Results**](#clear-results)。这是一个单按钮辅助工具，不参与工作流执行（见下文）。

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools** 位于节点库的 *NexusTools > Utils* 分类中，是辅助工具而非处理节点。它没有输入或输出，不参与工作流执行，因此不计入 23 个节点。将它放在工作流的任意位置，点击 **CLEAR ALL RESULTS**，即可清除当前屏幕上工作流内所有 NexusTools 节点显示的结果，包括子图中的结果。下一次运行时，相关的说话人区分、声音转换或混音会重新计算。这样就能在保留设置的情况下重新开始处理。

节点连线、控件值、源素材、区域、编辑结果、预设、节点设置、已加载模型以及已保存文件均会保留。工具也不会自动提交新的任务，需要你自行运行工作流。存在正在运行或排队的工作流，或同一工作流在另一个标签页中打开时，清除操作会被拒绝。详情：[Clear Results](../web/docs/nodes/NexusTools_ClearResults/zh_CN.md)。

---

## <a id="installation"></a>📥 安装

NexusTools 节点 **不会自行下载或安装模型及软件包**。请先按下文安装 NexusTools 及其 Python 依赖，再手动安装模型（参见 [模型](#models)），或在 Windows 上使用可选的 [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows)。

### ComfyUI Manager / Comfy Registry（推荐）

在 **ComfyUI Manager** 中搜索 **NexusTools**（Registry ID：`comfyui-nexustools`，发布者：`nexusfred`），安装后重启 ComfyUI。也可以通过 Comfy CLI 执行 `comfy node install comfyui-nexustools`。随后检查 [torchaudio](#torchaudio-required)；如需使用说话人区分模型 A、D 或 Voice Changer，还要检查 [ONNX Runtime](#onnx-runtime-optional)。这两个软件包均未列入 `requirements.txt`。

### <a id="manual-installation"></a>手动安装

1. 把仓库克隆到 `ComfyUI/custom_nodes/`：

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **安装 Python 依赖（必需）。**

   > **仅复制或克隆 NexusTools 文件夹，并不会安装 Python 依赖。** 请根据 ComfyUI 的安装方式执行一次对应命令。务必使用实际运行 ComfyUI 的 Python 解释器，而非系统中的其他 Python 环境。

   **标准 ComfyUI 安装。** 在 ComfyUI 根目录下，在 ComfyUI 的 Python 环境已激活的情况下（先激活它的 venv 或 conda 环境）运行：

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Windows 便携版安装。** 在包含 `python_embeded` 和 `ComfyUI` 的目录下运行：

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt` 会安装 `sherpa-onnx==1.13.8`、`librosa` 和 `rotary-embedding-torch`。它从不安装或更改 `torch`。

3. 安装依赖后 **重启 ComfyUI**。这些节点位于节点库的 **NexusTools** 下。

NexusTools 使用 ComfyUI V3 节点 API（`comfy_api.latest`），因此需要较新版本的 ComfyUI。

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager（Windows）

这是一个可选的 Windows 管理工具，可安装、验证和删除 NexusTools 模型，诊断及修复 NVIDIA GPU 所需的 ONNX Runtime，并恢复相关备份。所有更改均须经过你确认。也可以按照本 README 的说明，手动完成全部操作。

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager：Overview 部分"></a>

<p align="center"><sub>界面示意图，使用演示数值。Overview 显示的是你自己安装的状态。</sub></p>

**开始之前：** NexusTools 及其 Python 依赖必须已经安装（[手动安装](#manual-installation)第 2 步，或 ComfyUI Manager）。Setup 不会安装 `requirements.txt`、`torch` 或 `torchaudio`。

**启动方法：** 关闭 ComfyUI，然后直接在原位置双击：

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

直接在文件原有位置运行即可，无需复制或另行安装。无论当前工作目录是什么，该工具始终只管理其所在的 ComfyUI 安装环境，不会搜索其他实例。支持 Windows 便携版（`python_embeded` 位于 `ComfyUI` 文件夹旁）和标准安装（`ComfyUI\venv` 或 `ComfyUI\.venv`）。无需管理员权限，也不会修改系统设置。未找到 Python 环境或检测到多个环境时，会说明原因，不会擅自选择。

界面包含以下五个部分：

| 部分 | 显示的内容和功能 |
| --- | --- |
| **Overview** | 窗口打开时进行只读诊断，显示 ComfyUI、Python、GPU 及驱动、PyTorch / CUDA、ONNX Runtime、模型、模型目录与备份状态。 |
| **Models** | 显示模型组（Mel-Band RoFormer、说话人区分模型 A、B / D、C 和 Fun-CosyVoice3）的状态（*Installed*、*Missing*、*Incomplete*）、位置和大小。选中模型组后点击 **Install selected** 或 **Remove selected**。 |
| **ONNX Runtime** | 通过一个小型内置模型验证 ONNX Runtime 是否确实在 NVIDIA GPU 上运行，列出已安装的软件包类型，并在需要时提供修复功能。 |
| **Paths** | 按 ComfyUI 的搜索顺序列出 `audio_separation`、`diarization` 和 `cosyvoice` 对应的模型目录，以及 `extra_model_paths.yaml` 文件。 |
| **Backups** | 显示每次 ONNX Runtime 修复前创建的备份。可通过 **Restore…** 恢复有效备份。 |

点击 **Show log** 可查看所有检查和更改的完整日志，点击 **Copy all** 可将其全部复制到剪贴板。

**安装模型。** 文件直接从原始发布源下载（与 [模型](#models) 中的链接相同），暂存为 `<name>.part`。确认精确大小后，如果发布源提供 SHA-256，还会验证哈希值，然后改为正式文件名。点击 **Cancel** 不会删除 `.part` 文件，下次安装时可继续下载。不会重复下载有效文件、覆盖无效文件或移动已有模型。B 和 D 共用同样的两个文件，因此作为一个模型组仅下载一次。

**外部模型文件夹（`extra_model_paths.yaml`）。**

- 如果没有 `extra_model_paths.yaml`，模型会直接安装到 `ComfyUI\models\…`，不弹出选择框，也不会创建 YAML 文件。
- 如果该文件存在，会在同一个对话框中提供 **Install in the external models directory**（YAML 的 `base_path` 或已登记的模型目录）和 **Install in the default ComfyUI models directory** 两种选择，并显示准确的目标路径。存在多个外部位置时，各位置可单独选择。不可用的选项呈禁用状态，并注明原因。无法读取 YAML 时会显示错误并停止安装，不会在未告知你的情况下改用其他目录。
- 选择外部目录后，会在 `nexustools` 区段中为缺少路径的所需模型类型（`audio_separation`、`diarization`、`cosyvoice`）补充配置。确认前会显示拟添加的各行。已有路径将直接复用，不重复添加，也不会修改用户自己的区段。修改前先备份原文件，并保留注释、格式和换行符；新文件通过验证后才会替换原文件。ComfyUI 仅在启动时读取该文件，安装完成后请重启 ComfyUI。

**删除模型。** 确认对话框会列出每个待删除文件及其大小，以及相关外部目录的处理方式。删除后变空的目录会连同 `extra_model_paths.yaml` 中的对应配置一起移除；`nexustools` 区段为空时也会移除。如果目录中仍有其他文件或 NexusTools 模型，则保留目录及其路径配置。基础目录本身、链接，以及用户自己的区段中登记的目录永远不会被删除。文件将被永久删除，不经过回收站。

**修复 ONNX Runtime。** 如果发现问题（未安装 ONNX Runtime、安装了 CPU 专用版、OpenVINO 版或 DirectML 版、多个发行包互相覆盖文件，或 CUDA 版本不兼容），**Repair ONNX Runtime** 会说明原因。在 ComfyUI 关闭的情况下，工具会备份所有 ONNX Runtime 文件并验证 SHA-256，卸载所有现有发行包，通过 `--no-deps` 安装与 PyTorch 的 CUDA 版本相匹配的 `onnxruntime-gpu`（参见 [该表](#onnx-runtime-on-nvidia-gpus)），再执行 GPU 测试。如果安装或测试失败，将自动恢复之前的状态。在修改 Python 环境期间，不能取消操作，也不能关闭窗口。需要从 PyPI 下载约 160–230 MB 的文件。

**备份。** 每次修复均在安装环境的 `backup\NexusTools\onnxruntime\` 中创建独立的备份目录（便携版位于 `python_embeded` 旁，标准安装位于 `ComfyUI` 文件夹内），其中包含 `ROLLBACK.bat` 和 `manifest.json`。在 **Backups** 中点击 **Restore…** 可恢复已备份文件并逐个验证。如果修复后 ONNX Runtime 已被修改，或备份目录被移动、复制，恢复操作将被拒绝。`extra_model_paths.yaml` 的备份保存在 `backup\NexusTools\configuration\`。备份不会自动删除，请自行清理不再需要的备份。

**ComfyUI-Manager 保护功能（可选）。** 修复成功后，Setup 可以将 `onnxruntime`、`onnxruntime-openvino` 和 `onnxruntime-directml` 加入 ComfyUI-Manager 的安装排除列表 `pip_blacklist.list`，防止 Manager 在安装其他自定义节点时重新安装这些发行包。此功能有以下限制：

- 只有通过 ComfyUI-Manager（图形界面或 `cm-cli`）执行的安装才会读取该文件。手动执行的 `pip`、`uv` 命令、自定义节点的 `install.py` 和其他安装工具均不受其约束。
- 更新或重新安装 ComfyUI-Manager 时，Python 软件包目录（`comfyui_manager`）中的列表副本会被删除。请重新打开 Setup 检查保护状态。
- 需要 OpenVINO 或 DirectML 加速的节点将改用 CPU 运行。
- 如需取消保护，删除添加的相应行即可。

**限制。**

- 支持 Windows 10（1803 及更新版本）和 Windows 11 的便携版及标准安装。不支持 ComfyUI Desktop、Linux 或 macOS；请手动安装模型。
- 无法检测通过 ComfyUI 启动参数（`--extra-model-paths-config`、`--base-directory`）指定的模型目录。
- B 和 D 的分割模型 `model.onnx` 未发布校验和，因此不进行哈希校验。`onnxruntime-gpu` 的 wheel 也未固定哈希值，pip 依赖其软件包索引的可信性。
- 检查 ComfyUI 运行状态时，无法检测其他 Windows 用户或以管理员身份启动的 ComfyUI。请自行关闭这些实例。
- 如果组策略强制规定了 PowerShell 执行策略，工具窗口将无法打开。

详细步骤：[模型下载与安装](../web/docs/models/downloads/zh_CN.md)。

### <a id="torchaudio-required"></a>torchaudio（必需）

NexusTools 需要 **与当前 `torch` 版本相同、且面向相同加速环境（CUDA、ROCm、XPU、CPU）构建的 `torchaudio`**。ComfyUI 官方安装方式（Windows 便携版、ComfyUI Desktop 以及官方 README 中的安装命令）已包含该包。不过，较新的 ComfyUI 版本不再将它列入自身的 `requirements.txt`，因此手动搭建的环境可能缺少它。此时 ComfyUI 会报错 `No module named 'torchaudio'`，所有 NexusTools 节点均不会显示。

用 ComfyUI 的 Python 检查：

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

如果缺少 `torchaudio`，请从安装 `torch` 时使用的同一 PyTorch 软件包索引中，**仅安装与 `torch` 版本对应的 `torchaudio`**，并指定 `--no-deps`，以免 pip 修改 `torch`。以 `torch 2.11.0+cu130` 为例：

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

将 `2.11.0` 替换为当前 `torch` 的版本号（不含 `+...` 后缀），将 `cu130` 替换为对应加速环境的标签（例如 `cu128`、`rocm7.2`、`xpu`、`cpu`；不同 GPU 的说明请参见 ComfyUI README）。**不要** 直接运行 `pip install torchaudio`，否则可能替换掉现有的 GPU 版 `torch`。正因如此，NexusTools 有意未在 `requirements.txt` 中声明 `torchaudio`。

### <a id="onnx-runtime-optional"></a>ONNX Runtime（可选）

说话人区分模型 **A**（SortFormer v2.1）、**D**（ERes2Net Fixed Centroids）以及 **Voice Changer** 需要 Python 软件包 `onnxruntime`。请从 `onnxruntime`、`onnxruntime-gpu`、`onnxruntime-openvino` 等发行包中，选择适合自身环境的 **一个** 安装。这些发行包不能共存，pip 也无法判断是否已有其他类型的包。因此，`requirements.txt` 有意未包含 ONNX Runtime，请自行安装所需发行包一次即可。即使没有安装，NexusTools 仍可加载；Diarization Models Loader 会显示 *Runtime dependency missing*，Voice Changer Model Loader 则会指出缺少的软件包。

| 功能 | Python 包 |
| --- | --- |
| 所有节点 | `torch`、`torchaudio`（见上文） |
| Load Separation Model（Mel-Band RoFormer） | `librosa`、`rotary-embedding-torch`（包含在 `requirements.txt` 中） |
| 说话人区分模型 A | `onnxruntime`；要使用 NVIDIA GPU 则需 `onnxruntime-gpu`，见[下文](#onnx-runtime-on-nvidia-gpus) |
| 说话人区分模型 B | `sherpa-onnx==1.13.8`（包含在 `requirements.txt` 中） |
| 说话人区分模型 C | 无需其他包 |
| 说话人区分模型 D | `sherpa-onnx==1.13.8` 和 `onnxruntime` |
| Voice Changer | `onnxruntime`（用于其模型中的两个小部分） |

缺少 `librosa` 或 `rotary-embedding-torch` 时，扩展照常加载，Load Separation Model 会在运行时报告缺少的包。

### <a id="onnx-runtime-on-nvidia-gpus"></a>NVIDIA GPU 上的 ONNX Runtime

若要在 GPU 上运行 SortFormer（模型 A），必须安装与 PyTorch 使用的 CUDA 主版本一致的 `onnxruntime-gpu`，并且 **只能安装这一种** ONNX Runtime 发行包。`onnxruntime`、`onnxruntime-gpu`、`onnxruntime-openvino` 和 `onnxruntime-directml` 共用同一目录，后安装的发行包会覆盖先前的文件，通常导致 CPU 专用版生效。某些自定义节点会在 `requirements.txt` 中声明 `onnxruntime` 或 `onnxruntime-openvino`，安装或更新它们时可能再次引入冲突。

| PyTorch | onnxruntime-gpu | 状态 |
| --- | --- | --- |
| CUDA 13（`cu130`） | `1.32.0` | 已测试 |
| CUDA 12（`cu126`、`cu128` 等） | `1.26.0`（CUDA 12.8，最后一个 CUDA 12 版本） | 尚未在 CUDA 12 机器上测试 |
| AMD、Intel、Apple 或 CPU | 保持现有版本不变 | SortFormer 在 CPU 上运行 |

如需确认 SortFormer 使用了哪个设备，请查看 Speaker Diarization 输出 `segments_info` 中的 `notes`。第一条记录为 `sortformer_v2_1 ran on CUDA` 或 `... on CPU`。如果 NVIDIA GPU 可用但未使用，后面会附有说明原因的警告。模型加载时，该警告也会在 ComfyUI 控制台记录一次；每次运行 SortFormer 都会输出类似 `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0` 的日志。`CUDA` 表示 ONNX Runtime 会话的主要执行设备，并不代表所有运算都在 GPU 上执行。按照 ONNX Runtime 的设计，一些小型张量形状运算仍在 CPU 上处理。

在 Windows 上，[Setup & Model Manager](#nexustools-setup-and-model-manager-windows) 的 **ONNX Runtime** 部分可以完成上述检查，并提供带备份及恢复功能的修复操作。它只安装 `onnxruntime-gpu`，还可以将其他发行包加入 ComfyUI-Manager 的 `pip_blacklist.list`（仅对通过 Manager 进行的安装有效）。

### 已知问题：首次加载模型时出现“Windows fatal exception: access violation”（DynamicVRAM）

在 Windows 上，ComfyUI 启动后首次将模型加载到 GPU 时，有时会因 `Windows fatal exception: access violation` 错误崩溃。使用 NexusTools 时，这通常发生在 Speaker Diarization 加载 Mel-Band RoFormer 的阶段（“Requested to load MelBandRoformer”），因为这往往是本次会话首次向 GPU 加载模型。

这不是 NexusTools 的问题，而是 ComfyUI 的 DynamicVRAM 所使用的 comfy-aimdo 库存在缺陷：部分启动过程中，Windows CUDA 钩子未能正确初始化（[comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75)，修复方案见 [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)）。该问题可能影响任何模型，并非 NexusTools 特有，也不会在每次启动时发生。在发布包含修复的 comfy-aimdo 版本之前，可尝试以下方法：

- 重启电脑可以避免它，因为问题取决于 ComfyUI 启动时的内存布局。
- 如果问题反复出现，请用 `--disable-dynamic-vram` 启动 ComfyUI。无论 DynamicVRAM 开启还是关闭，NexusTools 都同样工作。
- 有包含 comfy-aimdo 修复的版本时，请更新 ComfyUI。

---

## Pin / Unpin

NexusTools 在 ComfyUI 的选择工具栏（选中项目后出现在其上方的小工具栏）中添加 **Pin** / **Unpin** 按钮，可一键固定或解除固定所选节点和组。对于组尤其方便，省去了右键点击、选择 **Edit Group** 再选择 **Pin** 的步骤。在使用 Nodes 2.0 的较新 ComfyUI 版本中，组的右键菜单甚至不再提供 Pin。

| Pin（选中的内容都未固定） | Unpin（选中的内容全部已固定） |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="选择工具箱，Pin 按钮位于右起第二个"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="选择工具箱，Unpin 按钮位于右起第二个"> |

- 按钮调用 ComfyUI 原生的 **Pin/Unpin Selected Items** 命令。固定状态与原生功能完全一致，并保存在工作流中，适用于所有节点和组，而不限于 NexusTools。
- 固定后的组不能移动或调整大小。固定后的节点不能移动、调整大小或折叠，并显示图钉图标；其功能不变，即使所属组被移动，节点也保持原位。
- 同时选中已固定与未固定的项目时，两个按钮都不会出现。Reroute 等其他项目不受影响。
- 在 *Settings > NexusTools > Canvas > Pin / Unpin* 中选择 **Disabled** 即可隐藏按钮。已经固定的项目仍保持固定状态。

详情：[Pin](../web/docs/guides/pin/zh_CN.md) 和 [Unpin](../web/docs/guides/unpin/zh_CN.md)。

---

## <a id="comfyui-settings-nexustools"></a>⚙️ ComfyUI 设置：NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="ComfyUI Settings 窗口中的 NexusTools 部分"></a>

NexusTools 的全局设置位于 ComfyUI 的 **Settings**（左下角齿轮图标）中的 **🛠️ NexusTools** 分类。设置保存在 ComfyUI 用户配置中，对所有工作流生效，不写入工作流文件。修改会立即保存，并在没有特殊说明的情况下即时生效。单个节点的设置则位于对应的 **⚙** 面板中，随工作流保存。使用 *Save as default* 可将这些设置用作新建同类节点的默认值。

**Drag & Drop：图像、视频和音频文件的默认拖放操作。** 可以分别设置将不同类型的文件拖到画布空白处时创建哪个节点。默认选项 *Original behavior* 保留 ComfyUI 的原生拖放行为。以下选项按设置界面中的显示顺序列出：

| 媒体 | 节点包 | 节点 |
| --- | --- | --- |
| 图像 | — | *Original behavior*（默认） |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| 视频 | — | *Original behavior*（默认） |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| 音频 | — | *Original behavior*（默认） |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

选择加载节点后，每个拖放的文件都会创建一个独立节点，即使该文件包含工作流也一样。若要打开文件中的工作流，请按住 <kbd>Ctrl</kbd> 键拖放 **单个** 文件。如果选定的加载节点尚未安装，将使用 ComfyUI 自带的加载节点。

**节点配色（Appearance）。** **NexusTools Node Header Color**（默认 `0098fd`）与 **NexusTools Node Body Color**（`1c324d`）分别设置 NexusTools 节点的标题栏及主体颜色；单独为某个节点指定的颜色会保留。**NexusTools Default Color**（`0098fd`）设置公共界面的强调色，例如设置面板中的按钮和滑块、选择工具栏中的 **⚙** 和 **?**。**Pause Color** 和 **Pass Color** 设置所有 Pause、Pass 控件的颜色。**Reset Colors to Factory Defaults…** 仅恢复这五项配色。点击任意颜色可打开 NexusTools 取色器，支持色相和色调调整、HEX 输入、48 种预设颜色以及自行保存的颜色。

其他设置：

| 分组 | 设置 |
| --- | --- |
| General | **Default Help Language**（八种语言） |
| Notifications | 停在 **Pause** 等待的节点如何提醒你：**Beep**（可选择提示音，或使用你自己的声音）或 **Beep Visual**（闪烁或固定的轮廓，或居中的提示） |
| Load Audio | Load / Preview / Save Audio 的 **Waveform Color**，以及新建 Load Audio 的 **Default Output Mode**（Standard 或 Advanced） |
| Audio | **Mixer Sample Rate**：44.1、48（默认）或 96 kHz |
| Canvas | **Pin / Unpin** 按钮：Enabled（默认）或 Disabled |
| Video Frame Extractor | **Default Output Directory**（默认 `Output`） |
| Regions Assembler | 新节点的 **Default Cache Retention**（24 小时、48 小时、1 周、1 个月或自定义小时数） |
| Node Defaults | 新节点初始默认设置的 **Export…**、**Import…** 和 **Reset…** |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…**（工作流、已有节点、提示音和 FX 预设不会改变） |

每项设置、它的取值和默认值：[NexusTools 设置](../web/docs/guides/settings/zh_CN.md)。

<br clear="right">

---

## <a id="models"></a>📦 模型

只需安装你所使用的节点需要的模型。手动下载各个文件并放在准确的指定位置，也可以在 Windows 上使用可选的 [Setup & Model Manager](#nexustools-setup-and-model-manager-windows)。节点本身不会自动下载模型。在 `extra_model_paths.yaml` 中以对应模型类型登记的目录同样有效。修改此文件后，请重启 ComfyUI。详细安装步骤：[模型下载与安装](../web/docs/models/downloads/zh_CN.md)。

### 音频分离：Mel-Band RoFormer

**Speaker Diarization** 需要它，通过 **Load Separation Model** 加载。

| 文件 | 大小 | 文件夹 | 下载 | 文档 |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456.5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/zh_CN.md) |

原始模型（[KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer)，MIT 许可证）的 `.safetensors` 版本。

### 说话人区分：四种配置

这些模型供 **Speaker Diarization** 通过 **Diarization Models Loader** 使用。可安装一种或多种，在加载节点中选择要启用的模型。如果工作流只使用 **Manual Selection**，则不需要安装任何说话人区分模型。加载节点会在 `ComfyUI/models/diarization/` 中查找下列准确的文件名，其他文件均会被忽略。

| 编号 | 模型 | 文件（位于 `ComfyUI/models/diarization/`） | 大小 | 运行时 | 文档与许可证 |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx`（[下载](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)） | 492.2 MB | `onnxruntime` | [模型 A 页面](../web/docs/models/sortformer_v2_1/zh_CN.md)：[NVIDIA 模型](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1)的社区 ONNX 转换版（NVIDIA Open Model License） |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`，来自解压后的[压缩包](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)（7.0 MB）<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`（[下载](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)） | 7.0 MB + 39.6 MB | `sherpa-onnx==1.13.8` | [模型 B 页面](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/zh_CN.md)：sherpa-onnx 发布版（Apache-2.0）；分割权重 MIT（CNRS） |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo`（[下载](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)） | 198.7 MB | 仅 `torch` / `torchaudio` | [模型 C 页面](../web/docs/models/nemotron3_diarization/zh_CN.md)：[NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization)（OpenMDW 1.1） |
| **D** | ERes2Net Fixed Centroids | **B** 的两个文件，无需再下载 | — | `sherpa-onnx==1.13.8` 和 `onnxruntime` | [模型 D 页面](../web/docs/models/eres2net_fixed_centroid/zh_CN.md)：只能显式指定说话人数，不支持重叠语音 |

B 的分割模型所列大小是 `.tar.bz2` 压缩包的大小。

### 声音转换：Fun-CosyVoice3-0.5B-2512

**Voice Changer** 通过 **Voice Changer Model Loader** 使用此模型。[FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) 中仅需五个文件（Hugging Face 修订版本 `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`，总计约 2.4 GB）。加载前会逐一验证文件大小与 SHA-256。请放入 `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`（推荐目录名称），或 `extra_model_paths.yaml` 中登记为 `cosyvoice` 的目录。也可以将这五个文件一起放在该目录下的同一个子目录（`snapshots/<revision>/`）内。

| 文件 | 大小 | 下载 |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6.9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1.33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83.2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969.5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28.3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

目录名称并非模型的身份标识，但会保存在工作流中。如果打开来自另一台电脑、且模型目录名称不同的工作流，加载节点会显示警告，直至选择本机对应的目录。安装步骤、错误说明及所需的 `onnxruntime` 软件包详见 [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/zh_CN.md)。使用模型前请阅读模型卡上的许可证。

确切的字节大小和校验和见每个模型的帮助页面。NexusTools 不分发任何模型权重。

在 Windows 上，可通过 [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) 安装、验证和删除上述全部模型。工具使用相同的发布源，并为每个模型指定固定的修订版本或发布版本。

---

## <a id="example-workflows"></a>🔀 示例工作流

NexusTools 附带六个示例工作流，位于 ComfyUI 的 **Templates** 菜单中（也在 [`workflows/`](../workflows/) 文件夹中）。

| 工作流 | 演示内容 | 模型 | 其他节点包 |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | 通过 Start / Duration Seconds 指定音频文件中的一个片段，再用 Save Audio 导出（FULL、TRIM、MERGE）。 | 无 | ComfyUI-Pixaroma（说明） |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | 裁剪并保存视频片段，同时演示 Save Video 的 Pause / Continue 功能。 | 无 | ComfyUI-Pixaroma（说明） |
| [Mixer](../workflows/nexustools_mixer.json) | 使用 Mixer 混合两条音轨，通过 FX Loader 应用 De-plosive，使用音轨与主输出的预设，再用 Save Audio 导出。 | 无 | ComfyUI-Pixaroma（说明） |
| [Speaker](../workflows/nexustools_speaker.json) | 从混合音频中分离人声，再将录音按说话人分配到独立音轨。 | Mel-Band RoFormer + 说话人区分模型 A（如果你愿意，也可以在加载器中开启另一个已安装的模型） | ComfyUI-Pixaroma（说明） |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | 为现有视频制作新音轨：区分说话人并分离各自的声音、替换音色、应用效果并重新混音、比较原始和新音轨，最后保存视频。画面不会重新生成。 | Mel-Band RoFormer、说话人区分模型 A、Fun-CosyVoice3（+ `onnxruntime`） | ComfyUI-Pixaroma（说明、标签） |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | 使用 MiniMax H3 重新生成选定的视频片段，并准确放回原位置。 | MiniMax H3（见下文） | ComfyUI-Pixaroma、ComfyUI-KJNodes、ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma、ComfyUI-KJNodes 和 ComfyUI-WanVideoWrapper 不是 NexusTools 的依赖项。** 它们仅用于示例工作流：[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) 用于各工作流的说明（操作步骤和链接），以及较复杂工作流中的标签和辅助节点；[ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) 用于 Regions Generator 工作流中的预览节点；[ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) 用于音频响度归一化节点（`NormalizeAudioLoudness`）。未安装这些扩展时，ComfyUI 在打开工作流时会提示缺少节点。NexusTools 节点仍可正常工作，但工作流说明不会显示。Regions Generator 工作流中的 MiniMax H3 节点（采样、模型加载、VAE 解码）属于 ComfyUI 核心功能，需要支持 MiniMax H3 的 ComfyUI 版本。

Regions Generator 工作流使用的 MiniMax H3 文件，与其说明中列出的一致：

| 文件 | 大小 | 文件夹 |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19.5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14.6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4.9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

扩散模型的其他版本：[Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models)。许可证：[MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE)。

---

## <a id="nexustools-help"></a>📚 NexusTools 帮助

整个 NexusTools 扩展共用一个 ComfyUI 内置帮助窗口。打开或关闭窗口不会修改工作流，也不会启动任何执行任务。

- **上下文帮助：** 选中 NexusTools 节点，点击 ComfyUI 选择工具栏中的 **?**，对应的帮助页面将在节点旁打开。节点设置的 **⚙** 也位于该工具栏；关闭 *Show selection toolbox* 后，两者都不显示。Diarization Models Loader 中的 *Installation instructions* 链接可打开模型说明页面。
- **直接访问：** 使用 <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> 或 **NexusTools Help** 命令。可在 ComfyUI 的 Keybinding 设置中修改快捷键。
- **搜索：** 支持在标题、关键词及正文中搜索；页面按“从这里开始”、“音频”（含 FX）、“视频”、“工具”、“说话人日志”（说话人区分）和“模型”分类。
- **八种语言：** 英语、法语、西班牙语、德语、意大利语、简体中文、日语和韩语。尚未翻译的页面以英语显示。
- **设置：** 全局设置位于 **Settings > NexusTools**（参见 [ComfyUI 设置：NexusTools](#comfyui-settings-nexustools)）。节点专用设置位于各节点的 **⚙** 面板，并随工作流保存。*Save as default* 可将其设为新建同类节点的默认设置。

贡献者指南：`web/nexustools_help.js` 包含帮助浏览器及其 API `openNexusToolsHelp({ document, section })`，`web/nexustools_help_registry.js` 为文档索引，`web/nexustools_settings.js` 管理全局设置。文档位于 `web/docs/<id>/<locale>.md`。新增页面时，创建 `en_US.md` 并在注册表中添加相应条目。英文版 README 和 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) 在帮助窗口中保持原文显示。

---

## 安全

NexusTools 面向本地单用户场景，供一名用户通过运行 ComfyUI 的电脑上的浏览器使用。

ComfyUI 没有登录认证机制。任何能够访问其网络端口的人都可以使用 ComfyUI，包括 NexusTools。请保持默认监听地址 `127.0.0.1`。如需通过 `--listen`、反向代理或隧道向外部开放访问，必须先在代理端配置身份验证。

Video Frame Extractor 可使用运行 ComfyUI 的账户权限，在 output 目录以外写入 PNG 文件。它不会覆盖已有文件，并为每次导出创建独立的新目录。

- 只有在运行 ComfyUI 的同一台电脑上，通过 `localhost`、`127.0.0.1` 或 `[::1]` 直接打开且不经过代理的页面，才可在 Destination 中指定绝对路径或使用 **Browse…**。其他请求只能导出到 output 目录内。
- 此检查是访问过滤机制，并非身份验证。该电脑上的任何程序均可通过检查，连接到 `localhost` 的 SSH 隧道也不例外。
- 使用 `--enable-cors-header` 后，其他网站可调用 ComfyUI API，包括向 output 目录导出文件。
- 导出进度与目标目录信息会发送到所有连接至同一个 ComfyUI 实例的页面。

Save Video 的 **Open** 会在运行 ComfyUI 的电脑上启动默认视频播放器。任何能够访问 ComfyUI 的页面均可触发该操作。

---

## 项目结构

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

模型文档放在 `web/` 下，因为这是 ComfyUI 向浏览器提供的唯一扩展目录，帮助窗口从这里读取文档。

---

## 了解更多

- **GitHub：** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube：** [NexusTools 频道](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ)（教程）
- **Comfy Registry：** 发布者 [`nexusfred`](https://registry.comfy.org/publishers/nexusfred)，包 `comfyui-nexustools`
- **帮助：** ComfyUI 内的 [NexusTools 帮助](#nexustools-help)，以及其中的[致谢](../web/docs/guides/credits/zh_CN.md)页面

---

## <a id="changelog"></a>📋 更新日志

### 0.1.0 — 首个公开版本

- 23 个节点，分为四个类别：音频（9 个）、视频（7 个）、说话人区分（3 个）和工具（4 个），另有 Clear Results 按钮。
- 音频：带区域的 Load / Preview / Save Audio，带 EQ、效果链、预设和 VU 表的十轨 Mixer，以及本地运行的 Voice Changer（Fun-CosyVoice3-0.5B-2512）。
- 视频：带区域和 Pause 的 Load / Save Video、Video Frame Extractor、Video Compare，以及用于 MiniMax H3 的 Regions Generator（Beta）节点链。
- 说话人区分：人声分离（Mel-Band RoFormer），以及支持四种模型配置和 Manual Selection 的说话人区分。
- 八种语言的 NexusTools 帮助，以及六个示例工作流。
- 适用于 Windows 的 NexusTools Setup & Model Manager（`NexusTools-Setup/NexusTools-Setup.bat`）：模型安装和删除，并自动管理 `extra_model_paths.yaml`；ONNX Runtime 检查和修复；备份和恢复。

---

## 许可证

NexusTools 自有代码采用 MIT 许可证发布（[`LICENSE`](../LICENSE)）。扩展中引用并修改的第三方代码继续遵循其原始许可证：

- `nodes/nemotron3.py` 改编自 NVIDIA NeMo Speech 和 Hugging Face Transformers，采用 Apache License 2.0（[`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)）。
- Mel-Band RoFormer 架构（`nodes/melband_roformer.py`）以及改编自 ComfyUI-Pixaroma 的帮助窗口代码保留其 MIT 声明。
- `nodes/cosyvoice3_vc/upstream/`（Voice Changer）保留其来源的许可证：CosyVoice（Apache-2.0）、Matcha-TTS、openai-whisper 和 x-transformers（MIT）。

来源、版权声明及改动详情请参见 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)。NexusTools 不分发模型权重；各模型的许可证可在 NexusTools 帮助中的对应页面查阅。

## 致谢

感谢 Pixaroma（[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)）为 ComfyUI 界面和文档设计带来的启发，以及提供 NexusTools 所采用并修改的帮助浏览器代码；感谢 Claude Code（Anthropic）、ChatGPT / HAL（OpenAI）和 Codex Desktop（OpenAI）对 NexusTools 开发的支持；也感谢以下提供原始代码的开源项目：BS-RoFormer、Music-Source-Separation-Training、NVIDIA NeMo Speech、Hugging Face Transformers、CosyVoice、Matcha-TTS、openai-whisper 和 x-transformers。

完整的贡献者信息请参见 NexusTools 帮助中的致谢页面（[`../web/docs/guides/credits/zh_CN.md`](../web/docs/guides/credits/zh_CN.md)）。第三方代码的许可证收录于 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) 和 [`LICENSES/`](../LICENSES/)。