# Nemotron-3 Diarization（模型 C） {#nemotron-3-diarization-model-c}

**标签**：`Nemotron-3 Diarization` · **固定 id**：`nemotron3_diarization` · **槽位**：C

NexusTools 从不下载或安装任何东西。文件需要你自己放到位；之后 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 会自动检测到它。

模型 C 默认**关闭**：要使用它，请在加载节点中把它打开（加载节点随即会关闭其他模型）。

## 它的作用 {#what-it-does}

模型 C 是 NVIDIA 的 Nemotron-3 Diarization，与 SortFormer（模型 A）同属一个系列，但更新，由 NexusTools 自己在 `torch` 上运行。

- 它能察觉两个人同时说话：这段重叠语音会同时保留在两个说话人的轨道中。
- Speaker 上的 `num_speakers` 为 0 时，它自己判断有几个说话人，最多保留四位，也就是说话最多的那几位。设为 1-4 时，它只保留这么多人；它绝不会凭空编造一个没听到的说话人。
- 它通过 ComfyUI 常规的显存管理在 GPU 上运行；需要腾出显存时，它和其他模型一样会被卸载。

## 所需文件 {#required-file}

只需要一个文件，文件名必须完全一致：

```
Nemotron-3-Diarization.nemo
```

其他文件（例如 `.gguf` 转换版本）**不受**支持，会被忽略。

## 存放位置 {#where-to-put-it}

默认位置：

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

在 `extra_model_paths.yaml` 中为 `diarization` 模型类型注册的任意文件夹也可以。NexusTools 会在每个已注册的 `diarization` 文件夹中查找这个确切的文件名；它从不扫描文件夹，也从不打开其他文件。

## 来源 / 下载 {#source-download}

- **模型主页**：<https://huggingface.co/nvidia/Nemotron-3-Diarization>（NVIDIA）
- **下载**：<https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>（198,676,480 字节；无需登录）

这个仓库是 NVIDIA 官方发布的，采用其模型卡上注明的 **OpenMDW 1.1** 许可证。仓库里还有一个供 Hugging Face Transformers 使用的 `model.safetensors` 文件：NexusTools 不读取它，所以请下载 `.nemo` 文件。另外还有一个 `Nemotron-3-Diarization-preview` 仓库：那是需要申请访问的抢先体验版，不是 NexusTools 支持的文件。使用前，请阅读来源处的许可条款。

## Python 运行时 {#python-runtime}

无需安装任何东西：这个模型运行在 ComfyUI 自带的 `torch` 和 `torchaudio` 上。它不使用 NeMo，也不使用 Transformers。

## 加载节点中显示的状态 {#status-shown-in-the-loader}

| 状态 | 含义 |
| --- | --- |
| ✓ Ready | 已找到文件，`torchaudio` 也可用。 |
| Missing model | 文件不在任何已注册的 `diarization` 文件夹中。 |
| Runtime dependency missing | 文件在，但 `torchaudio` 包不可用。 |

## 故障排除 {#troubleshooting}

- **复制文件后仍显示 "Missing model"**：检查文件名是否完全一致（Linux/macOS 上区分大小写），并确认文件直接位于 `diarization` 文件夹中，而不是在某个子文件夹里。在 Loader 上按 **Refresh**（或回到 ComfyUI 标签页）重新检查。
- **显示 Ready，但运行时报出 Checkpoint 错误**：这个文件不是 NexusTools 支持的 Nemotron-3 说话人日志 Checkpoint。首次使用模型时，NexusTools 会检查文件中的每一项权重。
