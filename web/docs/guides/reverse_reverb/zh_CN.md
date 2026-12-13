# Reverse Reverb 反向混响 {#reverse-reverb}

Reverse Reverb 让一段混响在每个声音之前逐渐涌起，并在声音开始的那一刻停住，就像把混响倒着放：这是鬼魂、梦境和闪回人声的经典做法。台词本身不会被倒放：倒着走的只有混响。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Reverse Reverb**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中的出厂预设 **Reverse Reverb**、**Ghost** 和 **Hallucination** 已经包含它（见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 鬼魂、幽灵、来自另一个世界的声音：每个字仿佛都是从虚空中被吸进来的。
- 梦境、闪回、幻觉、脑海里响起的声音：一种不自然的、“时间倒流”的感觉。
- 戏剧性地冲向某一个字或某一个音效（一声“嗖”冲进一记重击）。
- 不适合普通的房间或大厅：那要用 [Space](#doc/guides/space)。不适合声音之后的重复：那要用 [Echo](#doc/guides/echo)。它在声音之后什么也不加：想要尾音，请在它后面放一个 Space（**Ghost** 预设就是这样做的）。

## 参数 {#settings}

在 Mixer 和 Voice Changer 的 FX 区域中，**Simple** 只显示主要参数（**Swell**、**Wet**、**Dry**、**Length**、**Width**、**Height**、**Decay**），**Advanced** 显示全部参数。被隐藏的参数保留其数值，并继续生效（参见 [FX 控件](#doc/nodes/NexusTools_Mixer#fx-controls)）。

- **Profile**：先是 **Default**，然后是以使用它的目录预设命名的配置 **Reverse Reverb**、**Ghost** 和 **Hallucination**（见下表），之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值存进 Profile 列表或文件；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Swell**（涌起时长；0.1 至 3 s，步进 0.05 s；默认 1 s）：混响在每个声音之前涌起多久。**加长**：缓慢、诡异的上升，字与字更多地糊在一起。**缩短**：每个字前面快速的一声“呼”，台词更容易听清。说话一般用 0.5 至 1 s。实时试听时，播放会晚一个 Swell 的时长（见[局限](#limitations)）。
- **Wet**（湿声；-60 至 +12 dB，步进 0.5 dB；默认 -6 dB）：涌起部分的电平。**Dry**（干声；-60 至 +12 dB；默认 0 dB）：原声的电平；调低它，人声更像鬼魂（**Ghost**：-4 dB）。**Low Cut**（低切；Off，或 1 至 1000 Hz；默认 80 Hz）：只切掉涌起部分里低于这个频率的低音（12 dB/倍频程的平缓滤波器）。
- 房间参数，与 [Space](#doc/guides/space) 相同：**Length**、**Width**（0.3 至 500 m；默认 30 m 和 20 m）、**Height**（0.3 至 300 m；默认 12 m）、**Walls (L)**、**Walls (W)**、**Floor**、**Ceiling**（0 至 99 %；默认各 85 %）、**Decay**（0.05 至 12 s；默认 2 s）、**HF Decay**（10 至 150 %；默认 60 %）、**LF Decay**（50 至 200 %；默认 110 %）、**Pre-delay**（0 至 200 ms；默认 0 ms）、**Early Time**（10 至 2000 ms；默认 80 ms）、**Early**（-24 至 +12 dB；默认 0 dB）、**Late**（-40 至 +12 dB；默认 0 dB）、**Stereo**（0 至 100 %；默认 70 %）和 **Seed**（0 至 9999；默认 1）。每个参数的含义都与 Space 页面所说的一样；在这里，它们决定的是倒放出来的涌起（见下文）。

| 配置 | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0.9 s | -3 dB | -4 dB |
| Hallucination | 0.6 s | -10 dB | 0 dB |

四个配置用的是同一个房间：30 × 20 × 12 m，表面 85 %，Decay 2 s，HF Decay 60 %，LF Decay 110 %，Low Cut 80 Hz。

## 参数如何配合 {#how-the-settings-work-together}

- 效果先生成这个房间的混响（与 [Space](#doc/guides/space) 同一个模型），截取开头的 **Swell** 秒，倒过来放在每个声音前面：混响响亮的开头落在紧挨声音之前，安静的结尾落在涌起的起点。所以涌起先是慢慢升高，然后越来越快地冲进声音。
- **Decay** 决定上升的形状。**Decay** 比 **Swell** 长很多：涌起一开始就已经不小，并均匀地升高。**Decay** 很短：直到声音快出来之前，几乎什么都听不到。
- 涌起不可能比混响本身更长：混响大约是 Pre-delay + 1.3 × Decay（LF Decay 高于 100 % 时再乘以 LF Decay）+ 0.05 s。默认房间（Decay 2 s）约为 2.9 s。**Swell** 再加长，就只是用上整个混响：无论实时试听还是运行，都不会多出任何东西。
- **Pre-delay** 倒过来后，变成涌起结束和声音之间的一小段空白：一个小空隙，让每个字干净地起头。
- 早期反射是混响的开头部分，所以倒放后它们出现在涌起的最末端，紧挨着声音：**Early** 调高，每个字前面会有一阵更尖、发颤的声响。
- 每个声音都有自己的涌起，而且会叠加：语速快时，后面几个字的涌起在当前这个字还没说完时就已经升起来了。**Swell** 缩短或 **Wet** 调低，字与字就能分开。

## 影视用法 {#cinematic-uses}

- **Reverse Reverb**（**Creative**）：只用这个效果（Wet -4 dB），后面接一个 [Gain](#doc/guides/gain)。
- **Ghost**（**Creative**）：Reverse Reverb（Swell 0.9 s，Wet -3 dB，Dry -4 dB），然后是一个慢速合唱（[Modulation](#doc/guides/modulation)）、一个 [Tone](#doc/guides/tone) 和一个教堂 [Space](#doc/guides/space)，给每个字之后加上尾音。
- **Hallucination**（**Creative**）：一个颤音（vibrato）、一个轻微的 [Pitch Shift](#doc/guides/pitch_shift)（+30 音分）、一个左右来回的 [Echo](#doc/guides/echo)（ping-pong），最后是一个短的 Reverse Reverb（Swell 0.6 s，Wet -10 dB）。
- 冲向某一个字或某一记重击的涌起：把这句台词单独放在一条 Mixer 轨道或一个区域上，用 Reverse Reverb，Swell 设为 1.5 至 3 s，再配合较长的 **Decay**（3 至 6 s），让上升又长又均匀。

## 局限 {#limitations}

- 实时试听时，效果必须先“听到”声音，才能在它前面涌起：你听到的声音会晚一个涌起的时长（即 **Swell**，混响本身更短时则是整个混响；最多 3 s）。播放头显示的就是你听到的位置，Mixer 会让各条轨道保持同步。运行时没有这个延迟。
- 音频最开头的声音前面没有涌起：时间线保持不变，0 之前不会加任何东西。这个效果没有 **Extend**：音频结尾之后也不会加任何东西。
- 单声道轨道得到单声道的涌起：**Stereo** 需要立体声轨道。
- 每次改动房间或 **Swell**，都会重新计算房间的混响（实时试听时，在你停止拖动滑块 150 ms 之后）。**Wet**、**Dry** 和 **Low Cut** 的改动立即生效。
