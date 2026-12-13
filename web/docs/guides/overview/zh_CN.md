# NexusTools 概览 {#nexustools-overview}

NexusTools 是一套用于音频和视频的 ComfyUI 节点：加载、播放、混音并保存声音和画面，给人声变声，重新生成视频中的部分片段，还能把一段录音按说话人拆成一人一条轨道。本帮助窗口介绍这些节点、它们需要的模型以及各种音频效果。

技术术语的解释见 [术语表](#doc/guides/glossary)。

## 打开帮助 {#opening-help}

- 选中一个 NexusTools 节点，点击 ComfyUI 选择工具箱（选中节点上方的小工具栏）中的 **?**：帮助会在节点旁边打开，显示该节点的页面。只有单独选中这一个节点时，工具箱才会显示 **?**；如果关闭了 ComfyUI 的 *Show selection toolbox* 设置，则完全不显示。
- 按 **Alt + Shift + H**，或在 ComfyUI 的命令面板中运行 **NexusTools Help** 命令。快捷键可以在 ComfyUI 的 Keybinding 设置中修改（命令名为 *NexusTools Help*）。
- 在 Diarization Models Loader 上，点击 **Installation instructions** 会打开相应模型的页面。
- 打开或关闭帮助从不改动你的工作流，也从不启动运行。

## 节点 {#nodes}

### 音频 {#audio}

| 节点 | 作用 |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | 加载音频文件或其他节点传来的 AUDIO，带波形、区域以及 FULL / TRIM / MERGE 模式。 |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | 播放收到的音频并原样传给下游，不保存文件，支持 Pause / Continue。 |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | 把一个片段保存为 WAV、FLAC、MP3 或 Opus，文件名自动编号，支持 Pause / Save。 |
| [Mixer](#doc/nodes/NexusTools_Mixer) | 把最多十条轨道混成一个立体声结果：区域、Level、Pan、Mute / Solo、EQ、效果、预设、电平表以及 Pause / Continue。 |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | 从 JSON 文本加载 Mixer 或 Voice Changer 的预设，或实时显示其中一个的当前设置，并保存到文件。 |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | 为 Mixer 的某条轨道或 Master，或 Voice Changer 的某个分区，搭建效果链。 |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | 播放时，用模拟 VU 表显示某条轨道或 Master 的电平。 |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | 让 Original voice 用 New voice 的音色说话（CosyVoice3）：分区、Auto / Manual、Generate / Update output、LEVEL MATCH、Stereo Position。 |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | 为 Voice Changer 加载变声模型（Fun-CosyVoice3-0.5B-2512）。 |

### 视频 {#video}

| 节点 | 作用 |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | 把视频文件加载为 VIDEO 及其 AUDIO，带播放器和区域；帧只在需要时才解码。 |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | 把帧或 VIDEO 连同音频保存为 MP4 或 MKV，带播放器，支持 Pause / Save。 |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | 为 Load Video 的每个区域规划一次 MiniMax H3 生成：提示词、Replace / Extend、种子、Continue。 |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | 根据 Regions Generator 的 region_context，准备 MiniMax H3 生成每个区域所需的内容（ref2va 或 fl2va）。 |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | 把各区域的 H3 片段放回 Load Video 的选区，输出重建后的视频和音轨；保留每个片段，供之后的 Run 使用。 |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | 用节点自己的 Extract 按钮，把视频原始素材中选定的帧导出为 PNG 文件：首帧、末帧、全部、某个范围、播放头所在帧、按区域导出。 |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | 在一个同步播放器中比较两个视频（擦除、并排、上下、叠加、差值、A/B），包括它们的声音、两条波形和时间偏移，然后把你选的那个原样传下去。 |

### 工具 {#tools}

| 节点 | 作用 |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | 以秒为单位的起始时间，用于 Load Audio 或 Load Video 的 `start_seconds`。 |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | 以秒为单位的时长，用于 Load Audio 或 Load Video 的 `duration_seconds`。 |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | 判断你选择的组是否处于活动状态（BOOLEAN）。 |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | 根据你选择的组是否处于活动状态，输出两个输入中的一个。 |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | 清除当前工作流的所有 NexusTools 结果，让下一次 Run 重新计算。 |

### 说话人日志 {#diarization}

| 节点 | 作用 |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | 为 Speaker Diarization 加载人声分离模型，把人声从其他声音中分离出来。 |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | 显示支持的四个说话人日志模型中哪些已经安装，让你开启其中一个，并把它交给 Speaker Diarization。 |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | 分离人声，切出最多四条轨道，每个说话人一条，带波形编辑器、Manual Selection 以及 Pause / Regenerate / Continue。 |

## 说话人日志模型 {#diarization-models}

NexusTools 从不下载或安装任何模型。共支持四个说话人日志模型（说话人日志，speaker diarization，也常称“说话人分离”：找出谁在什么时候说话）；[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 用来开启其中一个。每个模型都有自己的页面，介绍它的作用、确切的文件名、文件夹、下载来源和 Python 包：

- 模型 A：[SortFormer v2.1](#doc/models/sortformer_v2_1)
- 模型 B：[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- 模型 C：[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- 模型 D：[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)（使用 B 的文件；必须指定说话人数）

Speaker Diarization 还需要一个人声分离模型：见 [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)。所有模型、下载链接和存放文件夹都汇总在一个页面上：[模型下载与安装](#doc/models/downloads)。

## 音频效果 {#audio-effects}

[FX Loader](#doc/nodes/NexusTools_FxLoader) 为 Mixer 的某条轨道或 Master，或 Voice Changer 的某个分区添加效果。效果的参数在该通道条的 **FX** 区域中调整，可以实时试听。

- 混音效果：[De-Plosive](#doc/guides/de_plosive)、[Compressor](#doc/guides/compressor)、[Limiter](#doc/guides/limiter)、[Gate / Expander](#doc/guides/gate_expander)、[Stereo Width](#doc/guides/stereo_width)、[Saturation / Distortion](#doc/guides/saturation) 和 [Gain](#doc/guides/gain)。
- 声音设计效果：[Tone](#doc/guides/tone)、[Device](#doc/guides/device)、[Noise](#doc/guides/noise)、[Signal](#doc/guides/signal)、[Radio Events](#doc/guides/radio_events)、[Space](#doc/guides/space)、[Reverse Reverb](#doc/guides/reverse_reverb)、[Echo](#doc/guides/echo)、[Modulation](#doc/guides/modulation)、[Pitch Shift](#doc/guides/pitch_shift) 和 [Perspective](#doc/guides/perspective)。
- 现成的效果组合：出厂预设组成的 [影视音效预设目录](#doc/guides/fx_catalogue)。

## 语言 {#language}

在 *Settings > NexusTools > General > Default Help Language* 中选择帮助打开时使用的语言。帮助提供英语（`en_US`）、法语（`fr_FR`）、西班牙语（`es_ES`）、德语（`de_DE`）、意大利语（`it_IT`）、中文（`zh_CN`）、日语（`ja_JP`）和韩语（`ko_KR`）版本；还没有翻译的页面以英语显示。节点、输入、输出和组件的名称、后端 id、文件名和路径从不翻译。

## 设置 {#settings}

NexusTools 有两类设置。

**全局设置**位于 *Settings > NexusTools*，属于你的 ComfyUI 用户配置：它们从不保存在工作流中，修改某项设置也从不会改动工作流。每项设置的说明见 [NexusTools Settings](#doc/guides/settings)。

| 分组 | 设置 |
| --- | --- |
| **General** | Default Help Language。 |
| **Appearance** | NexusTools Default Color、Node Header Color、Node Body Color、Pause Color、Pass Color，以及 Reset Colors to Factory Defaults。直接给某个节点设置的颜色会保留。 |
| **Load Audio** | Waveform Color（Preview Audio 和 Save Audio 共用）及其重置，以及新建 Load Audio 节点的 Default Output Mode（Standard 或 Advanced）。 |
| **Audio** | Mixer Sample Rate：44.1、48（默认）或 96 kHz，所有 Mixer 都以这个采样率工作。 |
| **Video Frame Extractor** | Default Output Directory：Destination 为空的节点导出到哪里。 |
| **Regions Assembler** | Default Cache Retention（新建的 Regions Assembler 在最后一次使用后，把生成的 H3 片段保留多久：默认 48 小时）及其 Custom 小时数。 |
| **Drag & Drop** | 把图像、视频或音频文件拖放到画布空白处时，创建哪个节点。 |
| **Canvas** | Pin / Unpin：显示（Enabled，默认）或隐藏（Disabled）选择工具箱中的 [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) 按钮。 |
| **Notifications** | 停在 Pause 等待的节点如何提醒你：Beep（及其提示音）或 Beep Visual（及其效果和颜色），也可以都不用。设为 **Global** 的节点遵循这里的设置。 |
| **Node Defaults** | 导出（Export）、导入（Import）和重置（Reset）新节点的初始设置（也就是 **Save as default** 写入的内容）。 |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults：所有全局设置以及所有已保存的节点默认设置。工作流和已有节点不会改变。 |

**节点设置**属于单个节点，随节点一起保存在工作流中。选中节点，点击 ComfyUI 选择工具箱中的 ⚙。在它的面板中，**Save** 把设置应用到这个节点，**Save as default** 还会把它们作为该类型每个新节点的初始设置；已有节点保留各自的设置。每个节点的页面都会介绍它的面板。例如，Speaker Diarization 的面板中有 **Regenerate Scope**（*Automatic (Group / Workflow)*、*Full Workflow* 或 *Current Group*，见 [Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)）和 Continue 上限（见 [Continue checkpoint limit](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)）。
