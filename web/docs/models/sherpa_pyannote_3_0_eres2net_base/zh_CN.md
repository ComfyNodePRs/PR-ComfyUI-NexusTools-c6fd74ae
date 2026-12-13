# Sherpa - Pyannote 3.0 + ERes2Net Base（模型 B） {#sherpa-pyannote-3-0-eres2net-base-model-b}

**标签**：`Sherpa - Pyannote 3.0 + ERes2Net Base` · **固定 id**：`sherpa_pyannote_3_0_eres2net_base` · **槽位**：B

NexusTools 从不下载或安装任何东西。文件需要你自己放到位；之后 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 会自动检测到它们。

## 它的作用 {#what-it-does}

模型 B 由两个模型组合而成，通过 sherpa-onnx 包运行。pyannote 分割模型找出哪里有人说话、哪里换了说话人。ERes2Net Base 模型把每一小段语音变成一个“声纹”（说话人嵌入，embedding），声纹相近的语音段被归为同一个说话人。

- Speaker 上的 `num_speakers` 为 0 时，它自己决定有几个说话人。设为 1-4 时，它总是恰好分出这么多组，哪怕要把同一个真实的说话人拆成两个：只有在你确定人数时才填写。
- 如果找到四个以上的说话人，就保留说话时间最长的四位。
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)（模型 D）以另一种方式使用同样这两个文件。

## 所需文件 {#required-files}

只需要两个文件，相对路径必须完全一致：

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

只使用全精度的 `model.onnx`。`model.int8.onnx`、ERes2NetV2 模型、Community-1 模型以及其他任何文件都**不受**支持，会被忽略。

## 存放位置 {#where-to-put-them}

默认位置：

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

在 `extra_model_paths.yaml` 中为 `diarization` 模型类型注册的任意文件夹也可以：

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools 会在每个已注册的 `diarization` 文件夹中逐一查找这些确切的相对路径。两个文件甚至可以放在不同的已注册文件夹里，只要各自保持相对路径不变。

## 来源 / 下载 {#source-download}

两个文件都发布在 sherpa-onnx 项目的 GitHub releases 中，即**项目发布来源**。sherpa-onnx 项目为自己的运行时转换并打包了这些模型。这些并不是原始模型作者的发布渠道，两个文件也都不是来自镜像。

### 1. 分割模型 {#1-segmentation-model}

**项目发布来源**（sherpa-onnx）。下载并解压这个压缩包，让 `sherpa-onnx-pyannote-segmentation-3-0/` 文件夹（里面是 `model.onnx`）最终位于你的 `diarization` 文件夹内：

- **下载**：<https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>（一个 6,958,444 字节的 `.tar.bz2` 压缩包）

这是转换成 ONNX（一种通用的模型格式）的 pyannote `segmentation-3.0` 权重。压缩包自带的 `LICENSE` 文件是 MIT 许可证（Copyright (c) 2022 CNRS）。

**模型主页**（原始权重）：<https://huggingface.co/pyannote/segmentation-3.0>。这个 Hugging Face 页面需要申请访问：要求你登录并同意其条件。上面的 sherpa-onnx 压缩包两样都不需要，而且里面正是 NexusTools 使用的文件；原始仓库里则没有这个文件。

### 2. 说话人嵌入模型 {#2-speaker-embedding-model}

**项目发布来源**（sherpa-onnx）。把这个文件直接下载到你的 `diarization` 文件夹中（该 release 标签的拼写确实是 `speaker-recongition-models`）：

- **下载**：<https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>（39,593,761 字节）

**模型主页**（模型作者）：3D-Speaker 项目（<https://github.com/modelscope/3D-Speaker>，代码采用 Apache-2.0 许可证）；权重的使用条款请查阅该项目的模型条款。

### 许可证 {#licences}

sherpa-onnx 项目本身采用 Apache-2.0 许可证（<https://github.com/k2-fsa/sherpa-onnx>）。使用前，请阅读你下载来源处的许可条款。

## Python 运行时 {#python-runtime}

需要 `sherpa-onnx` Python 包，版本 **1.13.8**。它已列在 NexusTools 的 `requirements.txt` 中，安装 NexusTools 的依赖时就会一并装好；NexusTools 从不在后台偷偷安装它。手动安装的方法：

```
python -m pip install sherpa-onnx==1.13.8
```

（请使用运行 ComfyUI 的那个 Python。）

## 加载节点中显示的状态 {#status-shown-in-the-loader}

| 状态 | 含义 |
| --- | --- |
| ✓ Ready | 两个文件都已找到，`sherpa-onnx` 包也可用。 |
| Missing model | 两个文件都不在任何已注册的 `diarization` 文件夹中。 |
| Incomplete installation | 两个文件缺了一个。 |
| Runtime dependency missing | 两个文件都在，但没有安装 `sherpa-onnx` 包。 |

## 故障排除 {#troubleshooting}

- **"Incomplete installation"**：分割模型必须放在它自己的 `sherpa-onnx-pyannote-segmentation-3-0/` 文件夹中（解压压缩包时会自动生成），而 ERes2Net 文件则直接放在 `diarization` 文件夹中。
- **复制后仍显示 "Missing model"**：检查文件名是否完全一致（Linux/macOS 上区分大小写），然后在 Loader 上按 **Refresh**（或回到 ComfyUI 标签页）重新检查。修改 `extra_model_paths.yaml` 后，请重启 ComfyUI。
- **已经装了包，却仍显示 "Runtime dependency missing"**：包被装进了另一个 Python，而不是运行 ComfyUI 的那个。请用 ComfyUI 自己的 Python 安装。
