# ERes2Net Fixed Centroids（模型 D） {#eres2net-fixed-centroids-model-d}

**标签**：`ERes2Net Fixed Centroids` · **固定 id**：`eres2net_fixed_centroid` · **槽位**：D

NexusTools 从不下载或安装任何东西。模型 D 使用**与模型 B 相同的两个文件**：只要装好了 [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)，模型 D 的文件也就装好了。[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 会自动检测到它们。它还需要 `onnxruntime` 包（见 [Python 运行时](#python-runtime)）。

模型 D 默认**关闭**：要使用它，请在加载节点中把它打开（加载节点随即会关闭其他模型）。它**必须明确指定说话人数**（Speaker 上的 `num_speakers` 设为 1-4）。

## 它的作用 {#what-it-does}

它先找出有人说话的部分，再从只有一个人说话的较长段落中，为每个说话人建立一个参考声纹，然后把每一时刻的语音分给最接近的那个参考声纹。它和模型 B 使用相同的文件，但方法不同。知道有几个人说话时，就用它。

- **必须设置 num_speakers（1-4）**。不支持自动判断人数（`num_speakers` 为 0）：节点会报错停止，并说明原因。2 人和 3 人是已经验证过的情况；4 人可以设置，但尚未验证。
- 每个说话人至少需要一段约 1.25 s 或更长、只有他一个人说话的段落。如果录音中这样的段落少于 `num_speakers`，节点会报错停止：请把 `num_speakers` 调小。
- **不处理重叠语音**：每一时刻的语音只分给一个说话人，绝不会同时出现在两条轨道中。

## 所需文件 {#required-files}

只需要两个文件，相对路径必须完全一致（就是模型 B 的那两个文件）：

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

存放位置和下载地址见 [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)。为 `diarization` 模型类型注册的任意文件夹都可以。

## Python 运行时 {#python-runtime}

需要两个包，缺一不可：

- `sherpa-onnx`，版本 **1.13.8**（已列在 NexusTools 的 `requirements.txt` 中）；
- `onnxruntime`（任何版本都可以），模型 A 用的也是这个包。它不在 `requirements.txt` 中：请安装适合你电脑的版本。

```
python -m pip install sherpa-onnx==1.13.8
```

（请使用运行 ComfyUI 的那个 Python。）NexusTools 从不替你安装任何包。

## 加载节点中显示的状态 {#status-shown-in-the-loader}

| 状态 | 含义 |
| --- | --- |
| ✓ Ready | 两个文件都已找到，两个 Python 包也都可用。 |
| Missing model | 两个文件都不在任何已注册的 `diarization` 文件夹中。 |
| Incomplete installation | 两个文件缺了一个。 |
| Runtime dependency missing | 两个文件都在，但没有安装 `sherpa-onnx` 或 `onnxruntime`（错误信息会写明是哪一个）。 |
