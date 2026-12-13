# Gain 增益 {#gain}

Gain 把声音按固定的分贝数（dB）调响或调轻，其他一概不变：不改音色，不改动态，也不改立体声声像。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Gain**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中的大多数出厂预设都含有一个 Gain（参见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 把效果链拉回到干声的电平，这样切换 **ON** / **OFF** 时比较的是声音本身，而不是响度。
- 让下一个效果工作得更重或更轻：放在 [Compressor](#doc/guides/compressor)、[Limiter](#doc/guides/limiter) 或 [Saturation / Distortion](#doc/guides/saturation) 之前，它会改变它们的工作量。
- 不适合让电平随时间保持平稳：那要用 [Compressor](#doc/guides/compressor)。也不适合调整整条轨道在混音中的电平：那是 [Mixer](#doc/nodes/NexusTools_Mixer) 上通道条 **Level** 推子的事。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Gain 标签页](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain**（-24 至 +24 dB，步进 0.1 dB，默认 0 dB）：一个滑块加一个 dB 数值框。**调高**：更响；+6 dB 大约让波形高度翻倍。**调低**：更轻；-6 dB 让它减半。**0 dB** 时音频完全保持原样。输入超出 -24 至 +24 dB 的值会被拒绝（数值框变红），原来的值保持不变。

## 参数如何配合 {#how-the-settings-work-together}

- 在效果链中，Gain 在哪里就在哪里起作用：放在 [Compressor](#doc/guides/compressor) 之前，它改变声音被压缩的程度；放在之后，只改变结果有多响。
- Gain 没有配置：其他效果的 **Profile**、**Save Profile** 和 **Load Profile** 在它这里不会显示。同一条效果链里的多个 Gain 直接相加。

## 影视用法 {#cinematic-uses}

- 出厂预设用 Gain 让自身的响度与干声人声一致：例如 **Walkie-Talkie** 中是 +2.5 dB，**AM Radio** 中是 +10 dB，**Cathedral** 中是 -3.5 dB，**Megaphone** 中是 -9 dB。它通常是预设里的最后一个效果。
- 在 **Processing** 预设（**Clean Dialogue**、**Voice Over**、**Podcast**……）中，它位于 [Compressor](#doc/guides/compressor) 和最后的 [Limiter](#doc/guides/limiter) 之间：它决定人声最终有多响，Limiter 负责抓峰值。

## 局限 {#limitations}

- Gain 从不限制自己的输出：提升增益可能把峰值推过 0 dBFS（数字音频能容纳的最高电平），造成削波。如果结果不能削波，请在它后面接一个 [Limiter](#doc/guides/limiter)。
- 它不增加延迟；运行得到的结果与你实时听到的一致。
- 这个效果以前叫 **Test Gain**；当时保存的工作流和 Mixer 预设可以原样打开：它是同一个效果，只是换了新名字。
