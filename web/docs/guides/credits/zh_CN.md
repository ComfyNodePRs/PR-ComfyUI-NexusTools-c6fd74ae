# 致谢 {#credits-acknowledgements}

NexusTools 由 Nexus Fred 开发，以 MIT 许可证发布。本页感谢背后的人、工具和项目，并说明各自做出了什么贡献。这里只是致谢，不是许可声明：第三方代码的许可证见 NexusTools 文件夹顶层的 `THIRD_PARTY_NOTICES.md` 文件和 `LICENSES/` 文件夹。

## 感谢 {#thanks}

- **Pixaroma**（[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)）：感谢它给本项目带来的灵感，尤其是在 ComfyUI 界面和文档的设计上。
- **Claude Code — Anthropic**：感谢它参与 NexusTools 的开发、实现、测试和验证。
- **ChatGPT / HAL — OpenAI**：感谢它在设计、架构、技术调研、需求规格和文档方面的帮助。
- **Codex Desktop — OpenAI**：感谢它在调研、实验和原型方面的不定期贡献：对 Load Video 时序与可靠性的审查、对帮助内容的一次审查，以及 Speaker Context from Video（这个节点后来已移除）的原型。

## 改编自开源项目的代码 {#adapted-code}

NexusTools 按照以下项目各自的许可证，复用或改编了它们的代码。

| 项目 | 作者 | 许可证 | 用途 |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | 帮助窗口：浮动窗框、拖动与调整大小、布局与样式、主页、搜索和页面操作 |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | Load Separation Model 的 Mel-Band RoFormer 架构 |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | Mel-Band RoFormer 架构及其注意力机制 |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | Voice Changer 的 CosyVoice3 变声（flow、HiFT 声码器） |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | Voice Changer 的 flow-matching 基础和梅尔频谱 |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | Voice Changer 语音分词器的 log-Mel 前端 |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | Voice Changer flow 模型的旋转位置编码 |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Nemotron-3 Diarization 的运行时（模型 C）及其 log-Mel 前端 |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Nemotron-3 说话人日志模型及其特征提取器（模型 C） |

Nemotron-3 运行时还保留了 NeMo 自身所源自的早期代码的声明：[patter](https://github.com/ryanleary/patter)（Ryan Leary）和 [ESPnet](https://github.com/espnet/espnet)（Johns Hopkins University）。

## 灵感来源 {#inspiration}

以下项目的理念、外观或行为启发了 NexusTools 的一些功能。它们列在这里是作为灵感来源，而不是被改编的代码。

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)**（pixaroma）：Pause / Pass、Regenerate 和 Continue 控件（用法相同，内部机制不同）、Save Video 的文件名编辑器，以及 Load Video：它的控件、默认值和帧规则都沿用了 Pixaroma 的 Load Video。
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)**（Kosinkadink）：Save Video 显示 `fps` 值的方式与 VideoHelperSuite 显示帧率的方式相同，只保留必要的小数位。

安装了 ComfyUI-VideoHelperSuite 和 ComfyUI-Pixaroma 时，Drag & Drop 也能创建它们的加载节点：这是对这些节点包的兼容，并没有使用它们的代码。

## NexusTools 依赖的软件 {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)**（Comfy Org）：NexusTools 所扩展的应用程序。
- **[PyTorch](https://github.com/pytorch/pytorch)**、**[torchaudio](https://github.com/pytorch/audio)**、**[NumPy](https://github.com/numpy/numpy)** 和 **[PyAV](https://github.com/PyAV-Org/PyAV)**：随 ComfyUI 一起提供。
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)**（k2-fsa，Apache-2.0）：已列在 NexusTools 的 `requirements.txt` 中，用于模型 B 和 D。
- **[librosa](https://github.com/librosa/librosa)** 和 **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**：已列在 `requirements.txt` 中，用于 Load Separation Model。
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)**（Microsoft，MIT）：需要你自己安装，用于模型 A 和 D 以及 Voice Changer。

## 模型 {#models}

NexusTools 不包含任何模型权重。它能使用的模型都是各自作者的成果：NVIDIA（SortFormer v2.1 和 Nemotron-3 Diarization）、[pyannote](https://github.com/pyannote/pyannote-audio)（segmentation 3.0，由 sherpa-onnx 项目转换为 ONNX）、ModelScope 的 [3D-Speaker](https://github.com/modelscope/3D-Speaker)（ERes2Net Base）、Mel-Band RoFormer 的作者，以及 [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice)（Fun-CosyVoice3-0.5B-2512，供 Voice Changer 使用）。它们的来源和许可证见各模型页面以及 [模型下载与安装](#doc/models/downloads)。

另见：[NexusTools 概览](#doc/guides/overview)、[第三方声明](#doc/guides/third_party_notices)。
