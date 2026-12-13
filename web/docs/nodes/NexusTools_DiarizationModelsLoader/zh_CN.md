# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

选择 [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 用哪个说话人日志模型来区分说话人（说话人日志，speaker diarization，也常称“说话人分离”：找出谁在什么时候说话），并一眼看出哪些模型已经安装。把它的 `diarization_models` 输出连接到 Speaker 的 `diarization_models` 输入。

它从不下载或安装任何东西，也从不因为缺少模型而出错：它只显示每个模型的状态，什么时候运行由 Speaker 决定。如果工作流中的 Speaker 只用 **Manual Selection**，就不需要这个节点。

![Diarization Models Loader 及其四个模型开关：SortFormer v2.1 已开启，每个模型都是 Ready，下方是 Refresh 按钮](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## 支持的模型 {#the-supported-models}

| 槽位 | 模型 | 所需文件 |
| --- | --- | --- |
| **A**（默认开启） | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` 和 `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | 与 B 相同的两个文件 |

加载节点会在每个为 `diarization` 注册的模型文件夹中，按这些确切的相对路径查找：即 `ComfyUI/models/diarization/`，或 `extra_model_paths.yaml` 中的任意 `diarization:` 条目。除此之外的文件一概不用。所有下载链接见 [模型下载与安装](#doc/models/downloads)。

## 开关 {#switches}

节点为每个模型显示一个开关和一行状态，最下面是 **Refresh** 按钮。**同一时间最多只能开启一个模型**：开启一个模型，其他模型就会自动关闭（这算一次改动，一次撤销即可还原）。也可以全部关闭。新建的加载节点默认开启 A。

用哪个模型只取决于开关，与电脑上恰好装了哪些模型无关，而且**不会自动改用其他模型**：

- 开启的那个模型就是运行的模型。如果它不可用（见下文 [状态](#status)），运行会报错停止；不会改用别的模型。
- 全部关闭：在需要模型的那一步报错。
- 如果某个工作流中仍有多个模型处于开启状态（在开关改为互斥之前保存的），运行同样会报错停止，并列出这些模型的名称：只保留一个，其余都关掉。

## 状态 {#status}

加载节点会在每个模型下方显示以下状态之一：

- **✓ Ready**：文件已找到，所需的 Python 包也都可用。
- **Missing model**：该模型的文件一个都没找到。
- **Incomplete installation**：只找到了该模型的部分文件。
- **Runtime dependency missing**：文件都在，但缺少模型所需的某个 Python 包。

**Ready** 表示文件和包都在，并不表示模型使用 GPU：对于 SortFormer（A），Speaker 的 `segments_info` 中的 notes 会说明它是在 CUDA 还是 CPU 上运行，以及原因（[SortFormer v2.1](#doc/models/sortformer_v2_1)）。

检查期间，状态行显示 **Checking…**，按钮显示 **Refreshing…**。**Status unavailable** 表示检查本身失败了：按 **Refresh** 再试一次。没有就绪的模型还会显示 **Installation instructions**，这是一个链接，指向本帮助中该模型的页面。

状态是直接从磁盘读取的，所以刚装好的文件不用重启 ComfyUI 就能显示出来。以下时机会重新检查：创建节点时、加载工作流时、按下 **Refresh** 时、回到 ComfyUI 标签页时，以及每次 Run 之后（无论成功与否）。**Refresh** 从不改动你的 A / B / C / D 开关，也从不修改你的工作流。

## 安装说明 {#installation-instructions}

点击状态旁边的 **Installation instructions**，即可在本帮助中打开该模型的页面：上面列出了确切的文件、文件夹、下载来源和 Python 包。

- 模型 A：[SortFormer v2.1](#doc/models/sortformer_v2_1)
- 模型 B：[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- 模型 C：[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- 模型 D：[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
