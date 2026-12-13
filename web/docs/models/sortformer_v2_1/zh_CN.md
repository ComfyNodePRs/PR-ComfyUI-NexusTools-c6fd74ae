# SortFormer v2.1（模型 A） {#sortformer-v2-1-model-a}

**标签**：`SortFormer v2.1` · **固定 id**：`sortformer_v2_1` · **槽位**：A

NexusTools 从不下载或安装任何东西。文件需要你自己放到位；之后 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 会自动检测到它。

## 它的作用 {#what-it-does}

模型 A 是 NVIDIA 的流式 SortFormer，经过训练，最多可以区分四个说话人。新建的加载节点默认开启的就是它。

- 它能察觉两个人同时说话：这段重叠语音会同时保留在两个说话人的轨道中。
- Speaker 上的 `num_speakers` 为 0 时，它自己判断有几个说话人。设为 1-4 时，它只保留这么多人，也就是说话最多的那几位；如果实际听到的人数不够，它绝不会凭空编造一个说话人来凑数。
- 有可用的 `onnxruntime-gpu` 版本时它在 GPU 上运行，否则在 CPU 上运行：参见[运行位置](#where-it-runs)。

## 所需文件 {#required-file}

只需要一个文件，文件名必须完全一致：

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

其他 SortFormer 文件（例如 `sortformer.onnx`，或 `v2` / `v1` 的导出版本）**不受**支持，会被忽略。

## 存放位置 {#where-to-put-it}

默认位置：

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

在 `extra_model_paths.yaml` 中为 `diarization` 模型类型注册的任意文件夹也可以：

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

按这个条目，文件应放在 `/path/to/your/models/diarization/` 中。NexusTools 会在每个已注册的 `diarization` 文件夹中查找这个确切的文件名；它从不扫描文件夹，也从不打开其他文件。

## 来源 / 下载 {#source-download}

- **模型主页**：<https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **下载**：<https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>（即下表中的社区 ONNX 转换版本；无需登录）

NexusTools 需要一个 ONNX 文件（一种通用的模型格式），文件名正好是 `diar_streaming_sortformer_4spk-v2.1.onnx`，大小为 **492,242,946 字节**，也就是测试时所用的那个导出版本。这个文件是 NVIDIA 流式 SortFormer 模型的**社区转换版本**，并非 NVIDIA 官方发布。下表注明了每个来源的性质：

| 类型 | 来源 | 说明 |
| --- | --- | --- |
| **官方来源**（原始模型及其许可证） | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | NVIDIA 的 `diar_streaming_sortformer_4spk-v2.1`，以 **NVIDIA Open Model License**（<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>）发布。模型和许可证都出自这里。这里提供的是原始的 `.nemo` Checkpoint（`diar_streaming_sortformer_4spk-v2.1.nemo`），不是 NexusTools 需要的 ONNX 文件：ONNX 文件请从下面的来源之一下载。 |
| **社区 ONNX 转换版本**（NexusTools 测试时所用的文件） | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | 并非 NVIDIA 发布。提供的文件名正好是 `diar_streaming_sortformer_4spk-v2.1.onnx`，大小 492,242,946 字节。 |
| **镜像**（第三方） | <https://huggingface.co/altunenes/modelsfolder> | 并非 NVIDIA 发布。同样提供一个文件名和大小都相同的文件。 |

在仓库的 Files 标签页中下载 `.onnx` 文件。大小一致并不能证明就是正确的文件：首次使用模型时，NexusTools 会检查它的输入和输出是否符合预期，如果导出版本不兼容，会给出明确的错误提示。使用前，请阅读你下载来源处的许可条款。

## Python 运行时 {#python-runtime}

需要 `onnxruntime` Python 包，并且只能装**一个**版本。ComfyUI 本身不带它，NexusTools 的 `requirements.txt` 中也没有列出，所以 NexusTools 不会替你安装。

- **NVIDIA GPU：** 与你的 PyTorch 的 CUDA 主版本相同的 `onnxruntime-gpu`（CUDA 13 用 `1.32.0`；CUDA 12 用 `1.26.0`，尚未测试）。在 Windows 上，`NexusTools-Setup.bat`（NexusTools Setup & Model Manager） 会先备份，再替你检查和修复：参见 [ONNX Runtime 检查](#doc/models/downloads)。
- **其他机器：** `onnxruntime`（CPU），或适合你硬件的版本。

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

（请使用运行 ComfyUI 的那个 Python，并先关闭 ComfyUI。）不要在第一个版本旁边再装第二个：它们共用一个文件夹，会互相覆盖文件。

## 运行位置 {#where-it-runs}

有 NVIDIA GPU 时，NexusTools 会自动使用 GPU，否则使用 CPU；没有相关设置。Speaker 的 `segments_info` 中 `notes` 的第一条说明它在哪里运行：`sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` 或 `... on CPU`。如果有 NVIDIA GPU 但 SortFormer 在 CPU 上运行，后面会跟一条说明原因的警告，同样的警告也会在模型加载时写入 ComfyUI 控制台。安装了多个 ONNX Runtime 版本时，还会出现另一条警告。

此外，SortFormer 每运行一次都会在控制台写一行，即使复用已加载的模型也是如此：

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA`（或 `CPU`）是该模型的 ONNX Runtime 会话的主要设备。这并不表示每个运算都在那里执行：ONNX Runtime 按设计会把一些很小的形状和索引运算留在 CPU 上，其余部分（包括繁重的计算）在 GPU 上执行。

## 加载节点中显示的状态 {#status-shown-in-the-loader}

| 状态 | 含义 |
| --- | --- |
| ✓ Ready | 已找到文件，`onnxruntime` 也可用。 |
| Missing model | 文件不在任何已注册的 `diarization` 文件夹中。 |
| Runtime dependency missing | 文件在，但没有安装 `onnxruntime` 包。 |

## 故障排除 {#troubleshooting}

- **复制文件后仍显示 "Missing model"**：检查文件名是否完全一致（Linux/macOS 上区分大小写），并确认文件直接位于 `diarization` 文件夹中，而不是在某个子文件夹里。在 Loader 上按 **Refresh**（或回到 ComfyUI 标签页）重新检查。
- **显示 Ready，但运行时报出模型输入或输出方面的错误**：这个文件不是流式 SortFormer v2.1 的导出版本。请使用上面来源中的文件。
- **有 NVIDIA GPU 却显示 `ran on CPU`**：`notes` 中的警告会说明原因。*No CUDA support*：安装的是 CPU、OpenVINO 或 DirectML 版本。*CUDA provider could not start*：`onnxruntime-gpu` 版本对应的 CUDA 版本与 PyTorch 的不同。在 Windows 上，运行 `NexusTools-Setup.bat`（NexusTools Setup & Model Manager） 进行检查和修复。
- **原本在 GPU 上运行，安装某个自定义节点后变成在 CPU 上运行**：那个节点在你的版本之上又装了另一个 ONNX Runtime 版本。按上面的方法修复；ComfyUI-Manager 的黑名单可以防止下次再发生（参见[模型下载与安装](#doc/models/downloads)）。
- **`extra_model_paths.yaml` 中的 `diarization` 条目不起作用**：修改该文件后请重启 ComfyUI。
