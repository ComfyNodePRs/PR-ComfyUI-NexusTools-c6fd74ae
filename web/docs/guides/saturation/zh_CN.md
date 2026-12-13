# Saturation / Distortion 饱和 / 失真 {#saturation-distortion}

Saturation / Distortion 把声音波形的峰值削圆。这样会产生新的泛音（谐波：与原声相关的更高音调，也就是模拟设备的那种“染色”）：**Drive** 低时是轻微的温暖感和密度，Drive 高时则是明显失真、充满攻击性的声音。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Saturation / Distortion**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中有几个出厂预设已经包含它（参见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 人声听起来单薄或太“干净”：少量 Drive 就能增加温暖感、密度和存在感（模拟设备、“磁带”般的染色）。
- 怪物、恶魔或机器人的声音：高 Drive 带来颗粒感和攻击性，通常放在变调之后。
- 需要穿透力的广播腔或预告片腔：几 dB 的 Drive，再用 Mix 与原声混合。
- 不适合模拟特定设备的声音（收音机、电话、扩音器）：那要用 [Device](#doc/guides/device) 效果。也不适合单纯把声音调响：请用 [Gain](#doc/guides/gain)。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Saturation / Distortion 标签页，Balanced 配置](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**：出厂配置 **Light**、**Balanced**（默认）和 **Heavy**，之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Drive**（驱动；0 至 24 dB，步进 0.5 dB；默认 6 dB）：把声音推进饱和的力度。**0 dB** 不做任何改变。**调高**：泛音更多，声音更密实，安静的部分也更响，再往上就是明显的失真。**调低**：细微的温暖感。2 至 6 dB 用来染色；10 dB 及以上就会失真。
- **Mix**（混合；0 至 100 %，步进 1 %；默认 100 %）：饱和后的声音与原声混合时所占的比例。**0 %** 就是原声。**调低**：原声保持清晰，饱和声在底下增加厚度（即“并行饱和”）。
- **Output**（输出；-24 至 +12 dB，步进 0.5 dB；默认 0 dB）：位于最末端、Mix 之后的增益。电平永远不会被自动修正，而 Drive 会让安静的部分变响：Drive 为 6 dB 时约 +2 dB，24 dB 时几乎等于 Drive 本身。把 Output 降低大约这么多，这样切换效果 **ON** / **OFF** 时，比较的是音色，而不是响度。

| Profile | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## 参数如何配合 {#how-the-settings-work-together}

- 低 Mix 配高 Drive：字保持清晰，底下多了一层颗粒感。
- 送进来的信号很关键：输入越响，饱和得越厉害。前面加一个 [Compressor](#doc/guides/compressor)，染色会更稳定。
- Drive 为 0 dB 或 Mix 为 0 %，且 Output 为 0 dB 时，音频完全保持原样。

## 影视用法 {#cinematic-uses}

- **Creative**：**Demon**（8 dB）和 **Monster**（12 dB）在变调之后做失真；**Demon in Cathedral**（**Combination**）在它后面再加一个大空间。
- **Processing**：**Advertising**（3 dB）、**Movie Trailer**（5 dB，Mix 60 %）和 **Radio Announcer**（2 dB，Mix 50 %）为压缩后的人声增加密度；**Analog Tape**（5 dB，Mix 80 %）用它作为效果链的第一级，带来磁带染色。
- 破旧的喇叭，或暴怒中的嗓音：**Heavy**（16 dB，Output -3 dB）。

## 局限 {#limitations}

- Output 为 0 dB 时，处于满刻度（0 dBFS，数字音频能容纳的最高电平）的采样点仍停在满刻度：曲线只把峰值削圆，不会把它推得更高。
- 只有一条平滑曲线，对波形的上下两半处理方式相同：没有音色控制，也不能选择失真类型。请在它后面用 [Tone](#doc/guides/tone) 修整结果。
- 设置最强时，在明亮的声音上还会加入一些与原声无关的刺耳音调（这个效果器内部没有用更高的采样率运算来避免它们）。这种声音适合创意失真，不适合母带处理中那种细腻的饱和。
- 它不增加延迟；运行得到的结果与你实时听到的一致。
