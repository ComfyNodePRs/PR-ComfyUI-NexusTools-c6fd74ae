# De-Plosive 去爆破音 {#de-plosive}

De-Plosive 用来减轻**喷麦**：发 “p”、“b” 这类爆破音时，一股气流直冲话筒，在字的开头留下一声沉闷的“噗”。它会侦测每一次喷麦，只处理那一瞬间，其余部分的音频完全不动。它专为语音和对白设计。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **De-Plosive**，它就会被添加到 **CHAIN** 的末尾。[预设目录](#doc/guides/fx_catalogue)中的出厂预设都没有用到它。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 贴近话筒录制、或没有用防喷罩的人声：“p”、“b” 等音上的“噗”声。
- 放在 [Compressor](#doc/guides/compressor) 或电平提升之前，否则它们会把喷麦放得更响。
- 不适合持续的隆隆声或低频嗡声：它只处理喷麦。也不适合句子之间的背景噪声：那要用 [Gate / Expander](#doc/guides/gate_expander)。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 De-Plosive 标签页，Balanced 配置](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile**：出厂配置 **Mild**、**Balanced**（默认）和 **Strong**，之后是你自己保存的预设。选择其中一个，会同时设定下面三个参数。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Sensitivity**（灵敏度；0 至 100 %，步进 1 %；默认 50 %）：喷麦被检测出来的难易程度。**调高**：较弱的喷麦也会被抓到，少数并非喷麦的强烈低频声音也可能被一并处理。**调低**：只处理最明显的喷麦。
- **Strength**（强度；0 至 100 %，步进 1 %；默认 50 %）：每次检测到的喷麦被压低多少：50 % 时 18 dB，100 % 时 36 dB。**调高**：“噗”声去得更干净。**调低**：只是变柔和一些。0 % 不做任何改变。
- **Freq. Limit**（Frequency Limit，频率上限；80 至 350 Hz，步进 5 Hz；默认 250 Hz）：喷麦出现时，低于这个频率的声音都会被压低。**调高**：“噗”声去掉得更多，但字头也会损失更多人声的低频厚度，听起来可能发薄。**调低**：人声更饱满，但“噗”声的上半部分会残留。

| Profile | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## 参数如何配合 {#how-the-settings-work-together}

- Sensitivity 决定处理**哪些**瞬间；Strength 和 Freq. Limit 决定处理**多少**。每次处理都很短：衰减保持 15 ms，然后在大约 30 ms 内淡出。
- 喷麦的判断依据，是最低的超低频（约 20 至 60 Hz，低于人声本身）突然跃升。持续超过 120 ms 的低频声音不算喷麦，不会被处理。
- 先用 **Balanced**。如果还有喷麦残留，先调高 Strength，再调高 Freq. Limit，最后调高 Sensitivity。

## 影视用法 {#cinematic-uses}

- 近距离收音的旁白或画外音：**Balanced**，放在效果链最前面，在音色调整和压缩之前。
- 贴着话筒的耳语或私密人声：**Strong**。
- 喷麦很轻、又需要保留人声厚度的录音：**Mild**。

## 局限 {#limitations}

- 它会前瞻 10 ms：在播放之前提前一点读取声音，以便抓住每个喷麦的最开头。因此在 Mixer 播放时，它所在的通道条会晚 10 ms；Mixer 会把其他轨道延迟同样的时间，所以一切保持同步。运行的输出完全没有延迟。即使把 De-Plosive 设为 **OFF**，这段延迟也依然保留，所以开关它永远不会让轨道错位。
- 最强的喷麦，以及贴得极近录下的喷麦，会被减轻，但不一定能完全去掉，尤其是起音非常突然的时候。
- 在压低喷麦的过程中，Frequency Limit 附近的声音可能会短暂地凹下去。
- 如果人声在数字静音之后直接以满电平开始（硬切，没有淡入），可能会被误判为喷麦。加一个短淡入即可避免。
- 立体声轨道的两个声道一起处理：一侧出现喷麦，两侧都会被压低。
