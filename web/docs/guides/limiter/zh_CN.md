# Limiter 限制器 {#limiter}

Limiter（限制器）让声音的每一个采样点都不超过 **Ceiling**（输出上限）：只有会冲过上限的峰值才被压低，而且压的时间尽可能短。低于 Ceiling 的声音不受影响。它是效果链末端的安全网：声音更响，又不会削波（声音被推过数字最高电平时那种刺耳的破音）。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Limiter**，它就会被添加到 **CHAIN** 的末尾，通常这正是它该在的位置。**Presets** 标签页中的许多出厂预设已经以它收尾（参见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 放在任何会让声音变响的效果之后（[Gain](#doc/guides/gain)、Compressor 的 Makeup、[Saturation / Distortion](#doc/guides/saturation)）：防止峰值超过 0 dBFS（数字音频能容纳的最高电平）而削波。
- 放在 Master 上的最后一级：给整个混音定一个固定的最高电平。
- 让人声整体更响：提高它前面的电平，让它去抓峰值。
- 不适合平衡忽轻忽响的字：那要用 [Compressor](#doc/guides/compressor)，它处理的是整体电平，而不只是峰值。也不适合单纯调音量：请用 [Gain](#doc/guides/gain)。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Limiter 标签页，Balanced 配置](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**：出厂配置 **Transparent**、**Balanced**（默认）和 **Fast**，之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Ceiling**（输出上限；-12 至 0 dBFS，步进 0.1 dB；默认 -1 dBFS）：采样点允许达到的最高电平。**调低**：被压的峰值更多，结果更轻。**调高**：更响，更接近 0 dBFS。-1 dBFS 是常用值（参见[局限](#limitations)）。
- **Release**（释放；10 至 1000 ms；默认 100 ms）：峰值过后电平多快恢复。**缩短**：整体更响，但限制得很重时，可能听出抽吸效应（电平明显地一起一落）或失真。**加长**：更平滑、更干净，但每个峰值之后声音被压住的时间更长。

| Profile | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## 参数如何配合 {#how-the-settings-work-together}

- Limiter 自己从不提升电平：送进去的电平越高（在它前面加一个 [Gain](#doc/guides/gain)），它干的活越多。峰值上压掉几 dB 几乎听不出来；压得多了，声音会变扁，也听得出来。
- Ceiling 决定最高电平；Release 只决定每个峰值过后声音如何恢复。

## 影视用法 {#cinematic-uses}

- **Processing** 分类中的预设 **Clean Dialogue**、**Advertising**、**Movie Trailer**、**Voice Over**、**Radio Announcer**、**News Broadcast**、**Street Interview**、**Podcast** 和 **ASMR** 都以一个 -1 dBFS 的 Limiter（Release 50 至 150 ms）收尾，紧接在决定其响度的 [Gain](#doc/guides/gain) 之后。**Cinema Dialogue** 留出更多余量：-2 dBFS。
- 节奏快、响度大的广播人声：用 **Fast** 配置，或 **Advertising** 和 **Radio Announcer** 那样的 50 ms Release。

## 局限 {#limitations}

- 它会前瞻 5 ms：在播放之前提前一点读取声音，峰值一到就已经被压低。因此在 Mixer 播放时，它所在的通道条会晚 5 ms；Mixer 会把其他轨道延迟同样的时间，所以一切保持同步。运行的输出完全没有延迟。即使把 Limiter 设为 **OFF**，这段延迟也依然保留，所以开关它永远不会让轨道错位。
- 电平在峰值到来前 5 ms 一步降下（没有 Attack 控件）。衰减量非常大时，可能听到咔嗒声或破碎感：这时请改为降低送进它的电平。
- 它检查的是每个采样点的电平，而不是两个采样点之间的波形。经过数模转换器播放，或导出为 MP3、AAC 等有损压缩格式之后，波形可能略微超过 Ceiling。所以通常会留一点余量，比如 -1 dBFS。
- 立体声轨道的两个声道同时被压低，所以立体声声像（各个声音在左右之间的位置）不会漂移。
