# Load Separation Model - NexusTools {#load-separation-model-nexustools}

为 [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 加载人声分离模型：它把人声从音乐和其他声音中分离出来。

把它的 `separation_model` 输出连接到 Speaker 的 `separation_model` 输入。Speaker 总是先用它把音频分成 `vocals`（只有人声）和 `non_vocals`（人声以外的全部内容），Manual Selection 下也一样。之后的说话人轨道都从 `vocals` 中切出，所以分离得越干净，说话人轨道就越干净。

| 输入 / 输出 | 说明 |
| --- | --- |
| `model_name` | Checkpoint 文件（模型权重文件），从 `audio_separation` 模型文件夹中选择。 |
| `separation_model` | 加载好的模型，只供 Speaker Diarization 使用。 |

![已选择 MelBandRoformer_fp16.safetensors 的 Load Separation Model 及其 separation_model 输出](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## 所需模型 {#expected-model}

一个 **Mel-Band RoFormer** 人声 Checkpoint，架构必须与已发布的 *MelBandRoFormer fp16* 模型相同：一个分轨（stem，即人声）、立体声、44.1 kHz。请使用 [来源 / 下载](#source-download) 中给出的 `.safetensors` 文件。其他任何 Checkpoint，哪怕同样是 RoFormer，都会在加载时被拒绝，并报出有多少权重对不上。

模型由 NexusTools 自己加载；既不需要、也不会用到 ComfyUI-MelBandRoFormer 自定义节点。

## Python 包 {#python-packages}

Mel-Band RoFormer 需要两个 ComfyUI 不自带的 Python 包：`librosa` 和 `rotary-embedding-torch`。它们已列在 NexusTools 的 `requirements.txt` 中，安装 NexusTools 的依赖时就会一并装好；NexusTools 从不在后台偷偷安装它们。手动安装的方法：

```
python -m pip install librosa rotary-embedding-torch
```

（请使用运行 ComfyUI 的那个 Python。）只有这个模型需要它们：NexusTools 的其他节点和说话人日志模型都不需要。缺少其中某个包时，NexusTools 照常加载；只有本节点会在运行时出错，错误信息会写明缺少哪个包。

## 存放位置 {#where-to-put-it}

NexusTools 从不下载模型：请自己下载 Checkpoint，放到

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

或者放到 `extra_model_paths.yaml` 中注册为 `audio_separation` 的任意文件夹。这些文件夹里的每个文件都会出现在 `model_name` 列表中。添加文件后，按 **R**（或刷新页面），让 ComfyUI 重新读取文件夹。

## 来源 / 下载 {#source-download}

- **模型主页**（原始模型，MIT 许可证）：<https://huggingface.co/KimberleyJSN/melbandroformer>
- **下载**：<https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>（`MelBandRoformer_fp16.safetensors`，456,479,072 字节；无需登录）

这个下载文件是原始模型的 `.safetensors` 版本，由 Kijai 发布：NexusTools 就是用它测试的。原始仓库里提供的则是 `MelBandRoformer.ckpt` 文件。另见 [模型下载与安装](#doc/models/downloads)。

## 错误 {#errors}

- **no model selected**：文件夹是空的，或者没有选择文件。把 Checkpoint 放进文件夹，然后选中它。
- **checkpoint does not match the expected Mel-Band RoFormer architecture**：这个文件不是所需的模型。
- **Mel-Band RoFormer needs the Python package '...'**：运行 ComfyUI 的 Python 中没有安装 `librosa` 或 `rotary-embedding-torch`。见 [Python 包](#python-packages)。

## 显存 {#memory}

这个模型遵循 ComfyUI 常规的显存管理：Speaker 运行时，它会被移到 GPU（或 ComfyUI 所用的计算设备）上；需要腾出显存时，它和其他模型一样会被卸载。
