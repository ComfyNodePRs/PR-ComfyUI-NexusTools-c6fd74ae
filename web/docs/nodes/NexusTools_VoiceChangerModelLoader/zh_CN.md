# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

加载 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 所用的变声模型（Fun-CosyVoice3-0.5B-2512）。

把它的 `voice_changer_model` 输出接到 Voice Changer 的 `voice_changer_model` 输入。模型需要你手动安装一次，放进一个 `cosyvoice` 模型文件夹（步骤见下文）：NexusTools 从不下载它。

| 输入 / 输出 | 说明 |
| --- | --- |
| `model_name` | 模型文件夹，从你的各个 `cosyvoice` 模型文件夹里的子文件夹中选择。一个都没有时显示 `(no model found)`。所选模型无法加载时，下方会显示一条警告（见[错误](#errors)）。 |
| `voice_changer_model` | 加载好的模型，仅供 Voice Changer 使用。 |

![选择了 Fun-CosyVoice3-0.5B-2512 模型的 Voice Changer Model Loader](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## 支持的模型 {#supported-model}

只支持一个模型：FunAudioLLM 发布的 **Fun-CosyVoice3-0.5B-2512**，Hugging Face 修订版本
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`。节点只用到其中五个文件，并在任何转换之前逐一核对每个文件的确切大小和校验和（SHA-256）；该仓库里的其他文件都不需要。

| 文件 | 大小（字节） | 直接下载 |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

模型页面：<https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512>（无需登录）。

模型由这个仓库 `FunAudioLLM/Fun-CosyVoice3-0.5B-2512` 确定，而不是由它在你磁盘上的文件夹名确定：`Fun-CosyVoice3-0.5B`、`FunAudioLLM--Fun-CosyVoice3-0.5B-2512` 和 `Fun-CosyVoice3-0.5B-2512` 只要包含这五个文件，就是同一个模型。仓库的完整副本（约 9.7 GB，含文本转语音部分）也能用；节点只读取这五个文件。

## 分步安装 {#install-it-step-by-step}

NexusTools 从不下载模型：这五个文件由你手动下载，只需一次。

**第 1 步 -- 创建目标文件夹** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`：在 ComfyUI 文件夹中打开 `models`，如果还没有 `cosyvoice` 就新建一个，再在里面新建 `Fun-CosyVoice3-0.5B-2512`。模型装好后，目录结构应当和下面完全一样：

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

这是便携版 ComfyUI 的文件夹；如果你的 `extra_model_paths.yaml` 登记了 `cosyvoice` 文件夹，也可以改在那里创建 `Fun-CosyVoice3-0.5B-2512`（见下文）。

**第 2 步 -- 下载**：用上表中的直接链接下载这五个文件（合计约 2.4 GB）。模型页面上的其他文件（`llm.pt`、`llm.rl.pt`、`flow.decoder.estimator.fp32.onnx` 等）用不到：跳过即可。

**第 3 步 -- 把五个文件移进第 1 步的文件夹**，直接放在里面，不要改名（同一个文件下载两次时，浏览器可能会在文件名后加上 ` (1)`：请把它去掉）。

**第 4 步 -- 选择模型**：按 **R**（或刷新页面），然后在 Loader 的 `model_name` 中选择 `Fun-CosyVoice3-0.5B-2512`。

**第 5 步 -- 检查**：第一次运行会先核对这五个文件（大小和校验和，需要几秒钟），再加载模型。缺少某个文件，或文件名不对时，节点会停止并报 **is incomplete ... (missing: [...])**，其中会写出是哪个文件：请重新下载（第 2 步），或把它改回准确的文件名（第 3 步）。文件属于别的版本，或下载中途中断时，节点会停止并报 **has an unexpected size**：请重新下载这个文件。

必须严格遵守的几点：

- **五个文件名**：绝对不要改名。节点就是按这些名字找文件的。
- **文件夹名**：推荐用 `Fun-CosyVoice3-0.5B-2512`；换个名字也能用：它就是 `model_name` 里显示、工作流里保存的名称。你已有的文件夹也能原样使用，例如文件位于 `snapshots/<revision>/` 或 `snapshots/master/` 中的 `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`：五个文件可以放在模型文件夹里的某一个子文件夹中。它们必须是真实文件：snapshot 中只有指向 `blobs/` 的链接的 Hugging Face 缓存（Linux、macOS）不会被读取 -- 请把五个文件复制到单独的文件夹中。
- **来自另一台电脑的工作流**保存的是那台电脑上的文件夹名：如果你的文件夹名不同，Loader 会显示 *Model '...' is not available*。在 `model_name` 中选择你的文件夹并保存工作流；NexusTools 从不自动替换这个名称。
- **一个文件夹只放一个模型**：如果一个模型文件夹里有两整套这五个文件，会被拒绝（无法确定用哪一套）。

在 `extra_model_paths.yaml` 中登记的 `cosyvoice` 文件夹用法完全相同（修改该文件后请重启 ComfyUI）。另请参阅
[模型下载与安装](#doc/models/downloads)。

所有登记的 `cosyvoice` 文件夹（包括 `ComfyUI/models/cosyvoice/`）都会被搜索，`model_name` 列出其中所有的模型文件夹：不需要共享文件夹。

## Python 包 {#python-packages}

模型中有两个较小的部分（语音分词器和说话人嵌入）在 CPU 上运行，依赖 Python 包 `onnxruntime`。它特意没有写进 NexusTools 的 `requirements.txt`，因为它有好几个不能同时安装的版本：请在运行 ComfyUI 的那个 Python 中，安装适合你机器的版本。缺少它时，NexusTools 照样能加载；只有本节点会在运行时失败，并指出缺的是哪个包。

## 错误 {#errors}

Loader 会自己显示这些问题：打开工作流或更换模型时，在 `model_name` 下方以橙色显示（打开的工作流还会以通知显示一次）。需要该 Loader 的运行会在执行任何内容之前以同样的文字停止；被 Pause 排除在运行之外的 Loader 只在它运行时才检查。

- **No CosyVoice3 model found in the 'cosyvoice' model folders**：ComfyUI 为 `cosyvoice` 登记的文件夹（消息中会列出）里都没有模型文件夹。请在其中一个文件夹中完成上面的第 1 至 4 步。
- **Model '...' is not available**：工作流指定的模型文件夹没有安装在这里（在另一台电脑上保存、被改名或被删除）。在 `model_name` 中选择一个已安装的模型（消息中会列出），或安装缺少的模型，然后保存工作流。
- **is incomplete ... (missing: [...])**：模型文件夹里不全是这五个文件；提示信息会列出缺少的文件。请下载它们（第 2 步），放到其他文件旁边（第 3 步）。
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**：某个文件属于别的版本、是由其他文件改名而来，或者下载中断了。请用上面的链接重新下载这个文件。
- **is ambiguous**：模型文件夹中有两个子文件夹都各自包含这五个文件（只保留一个）；或者多个 `cosyvoice` 模型文件夹里都有同名的模型文件夹（只保留一个，或给其中一个改名）。
- **needs the Python package 'onnxruntime'**：参见 [Python 包](#python-packages)。

模型遵循 ComfyUI 常规的内存管理：Voice Changer 转换时，它被移到 ComfyUI 的计算设备上，并像其他模型一样被卸载。
