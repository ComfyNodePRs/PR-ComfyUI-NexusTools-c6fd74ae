# Compressor 压缩器 {#compressor}

Compressor（压缩器）用来让电平更平稳：声音一旦高于 **Threshold**（阈值），就会被或轻或重地压下去。人声听起来更近、更稳，压在音乐下面也更容易听清；安静的段落不受影响。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Compressor**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中的许多出厂预设已经包含它（参见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 人声忽轻忽响：它把响的字压下来，让整句台词保持在同一电平上。
- 对白或旁白要在音乐或环境声之上保持清晰：电平更稳，存在感更强。
- “广播腔”或“预告片腔”：较低的 Threshold、较高的 Ratio 加上较短的 Attack，就能得到电台和广告那种密实、贴脸的声音。
- 不适合把峰值挡在某个固定电平以下：那要用 [Limiter](#doc/guides/limiter)。不适合在句子之间压低背景噪声：那要用 [Gate / Expander](#doc/guides/gate_expander)。也不适合单纯调音量：请用 [Gain](#doc/guides/gain)。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Compressor 标签页，Balanced 配置](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**：出厂配置 **Gentle**、**Balanced**（默认）和 **Strong**，之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Thresh.**（Threshold，阈值；-60 至 0 dB，步进 0.5 dB；默认 -18 dB）：高于这个电平的声音会被压低。**调低**：被压的部分更多，声音更密实、更平。**调高**：只有最响的字会被处理。处理语音时，通常从 -30 至 -18 dB 起步。
- **Ratio**（比率；1:1 至 20:1，5:1 以下步进 0.1，之后步进 0.5；默认 4:1）：超出 Threshold 的部分被压得多狠。4:1 时，比 Threshold 高 4 dB 的声音，输出时只比它高 1 dB。**调高**：更紧、更平，更有“压扁”感。**调低**：更柔和、更自然。自然对白用 2:1 至 3:1，广播腔用 4:1 至 6:1。1:1 时完全不压缩；如果 Makeup 也是 0 dB，音频就完全保持原样。
- **Knee**（拐点；0 至 24 dB，步进 0.5 dB；默认 6 dB）：压缩介入得有多平缓。**0 dB**：一到 Threshold 就立即全力介入（即“硬拐点”），在响的字上可能听得出来。**调高**：压缩在 Threshold 附近的一段范围内逐渐加入，从低于 Threshold 半个 Knee 值的地方开始，更柔和、更不易察觉。
- **Attack**（起音；0.1 至 200 ms；默认 10 ms）：声音变响时，它多快把声音压下去。**缩短**：能抓住每个字的最开头，但人声会发闷，低沉的嗓音在低音处还可能失真。**加长**：每个字的开头先冲过去，再开始压缩，听起来更有冲击力。
- **Release**（释放；10 至 2000 ms；默认 120 ms）：声音变轻时，电平多快恢复。**缩短**：更密实，但能听出电平一起一落（即“抽吸效应”，pumping）。**加长**：更平滑，但一个响的字可能把后面轻的字也一起压住。
- **Makeup**（补偿增益；-12 至 +24 dB，步进 0.5 dB；默认 0 dB）：压缩之后加上的增益。压缩会让声音变轻，而 Makeup 从不自动设置：把它调高，直到 Compressor 切换 **ON** / **OFF** 时响度一致。否则，更响的那个版本总会显得更好听。

| Profile | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## 参数如何配合 {#how-the-settings-work-together}

- Threshold 和 Ratio 决定压掉多少：Threshold 越低、Ratio 越高，声音被压得越多。Knee 只让压缩的起点更柔和；Attack 和 Release 只决定它跟随声音的快慢。
- 送进来的信号决定它的工作量：前面加一个 [Gain](#doc/guides/gain)，或者录音本身更响，都会让更多声音超过 Threshold。

## 影视用法 {#cinematic-uses}

- 干净的对白、电影对白或纪录片对白：**Processing** 分类中的预设 **Clean Dialogue**（-24 dB，2.5:1）、**Cinema Dialogue**（-22 dB，3:1）和 **Documentary**（-24 dB，2:1，较慢的 20 ms / 250 ms）在 [Tone](#doc/guides/tone) 之后做轻度压缩。
- 广播和广告：**Advertising**（-28 dB，6:1，3 ms / 80 ms）、**Movie Trailer**（-30 dB，6:1）、**Radio Announcer**（-30 dB，5:1）、**News Broadcast** 和 **Voice Over** 压得更重，最后由 [Gain](#doc/guides/gain) 和 [Limiter](#doc/guides/limiter) 收尾。
- **Podcast** 串联了两个 Compressor：先用一个慢速的（-26 dB，3:1）控制整体电平，再用一个快速的（-14 dB，6:1，2 ms）专门抓峰值。**ASMR**（-30 dB，3:1，柔和的 10 dB Knee）把最细微的细节拉到耳边。
- **Street Interview** 适度压缩（-26 dB，2.5:1，15 ms / 150 ms），比 **News Broadcast** 保留更自然的动态。
- **Inner Voice**（**Creative**）用 4 dB 的 Makeup 压缩，再接调制和空间效果，营造贴近、私密的内心独白声。

## 局限 {#limitations}

- 立体声轨道的两个声道按较响的那一个同时被压低，所以立体声声像（各个声音在左右之间的位置）不会漂移。
- 它对到来的声音即时反应，不做前瞻：不增加任何延迟，但 Attack 较长时，响亮声音的最初一瞬会原封不动地冲过去。
- 它无法阻止输出超过 0 dBFS（数字音频能容纳的最高电平；Makeup 可能把电平推到那里）。请在它后面加一个 [Limiter](#doc/guides/limiter)。
- 运行得到的结果与你实时听到的完全一致。
