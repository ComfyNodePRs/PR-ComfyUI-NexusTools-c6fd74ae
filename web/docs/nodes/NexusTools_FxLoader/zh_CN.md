# FX Loader - NexusTools {#fx-loader-nexustools}

为 [Mixer](#doc/nodes/NexusTools_Mixer) 的一条轨道或 Master，或者为 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 的一个分区，搭一条音频效果链，比如压缩器、限制器或去爆破音（De-Plosive）。

FX Loader 只保存效果器的清单、顺序和参数，不保存任何音频。你试听时，与它相连的通道条实时播放这条效果链；工作流运行时，也由这个通道条把效果链应用到声音上。每个效果器的参数都在这个通道条上调（参见[参数在哪里调](#where-the-settings-are)）。

| 输出 | 说明 |
| --- | --- |
| `fx` | FX 效果链。把它接到一个 **FX** 输入：在 Mixer 上，轨道用 `track_1_fx` ... `track_10_fx`，Master 用 `master_fx`；在 Voice Changer 上，用 Master、New voice 或 Original voice 分区的 **FX** 输入。 |

本节点没有输入。效果链随工作流一起保存。（旧工作流里可能还有一条连到隐藏 `chain` 输入的连线：它会被保留，加载工作流时会有警告提示，你应该把它删掉。）

![控制 Track 1 的 FX Loader：FX 标签页中每个效果器都有一个 ?，效果链中是展开的 Walkie-Talkie 预设，其后是 Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

从上到下：三个标签页（**FX**、**Presets**、**My Presets**）、搜索框、效果库列表，然后是 **CHAIN** 标题栏和效果链本身。

## 一个 Loader，一个通道条 {#one-loader-one-strip}

一个 FX Loader 只控制**一个**通道条：Mixer 的一条轨道或 Master，或者 Voice Changer 的一个分区。它的标题行会写明是哪一个，例如 **→ Track 1**、**→ Master** 或 **→ New voice**。

从 `fx` 输出再拉第二条连线会被拒绝：请复制这个 Loader，每个通道条接一个副本。旧工作流里一个 Loader 同时接了多个通道条的，仍然可以打开，但标题行会以红色显示 **ONE DESTINATION ONLY**，而且在每个通道条都有自己的 Loader 之前，Mixer 或 Voice Changer 会拒绝运行。

Loader 里的效果链就是这个通道条正在用的效果链。当某个 Mixer 或 Voice Changer 预设设置这个通道条时（例如来自 [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)），预设里的效果器会替换 Loader 原有的内容；之后你可以随意修改。

## 效果库 {#the-library}

三个标签页决定列表显示什么（节点会记住打开的是哪一个）：

- **FX**：单个效果器，一个一个列出。
- **Presets**：[预设目录](#doc/guides/fx_catalogue)（Cinematic FX catalogue）中的出厂预设，按类别排列。
- **My Presets**：你自己保存的效果链预设（参见 [Save Chain 和 My Presets](#save-chain-and-my-presets)）。

**搜索**框只筛选当前打开的标签页；你输入的每个词都必须匹配。在 **FX** 中，可以按效果器的名称、它的控件名和选项名、用到它的出厂预设名，以及几个常用词来找：*reverb* 也能找到 Space，*delay* 也能找到 Echo。在 **Presets** 中，搜索预设名和类别名；在 **My Presets** 中，搜索你的预设名。

**点击一行即可把它添加到效果链末尾**：效果器带默认参数，出厂预设则带上它的全部模块。同一个效果器或预设可以添加任意多次。在 **My Presets** 中，点击会载入这个效果链预设，替换整条效果链（效果链不为空时会先询问你）。

每一行开头是它的彩色标记（参见[彩色标记](#colored-marks)）。行的右端：

- 在 **FX** 中，**?** 打开这个效果器的帮助页面；它不会添加任何东西；
- 该项在效果链中、且至少有一份在播放时显示 **ON**，所有副本都被绕过时显示 **OFF**；在效果链中出现 N 次时，还会显示 **×N**；
- 在 **My Presets** 中，当前效果链所来自的那个效果链预设上显示 **IN USE**。

鼠标悬停在出厂预设上，会弹出工具提示：它适合什么场景、听起来是什么效果，然后按顺序列出它的模块（例如 *Device → Radio Events → Gain*）。

**FX** 标签页中的效果器：

| 效果器 | 指南 |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## 效果链 {#the-chain}

**CHAIN** 标题栏显示当前效果链所来自的效果链预设（它的名称；效果链与保存时不一样后，名称后会加上 **· Modified**）、效果器的数量，以及 **Save Chain**。

各行按处理顺序排列：第一行最先处理，每个编号就是该效果器在链中的位置。一个单独的效果器占一行：

- 它的标记、编号和名称；
- **ON** / **OFF**：OFF 绕过这个效果器（参数保留）；
- **↑** / **↓**：上移或下移；
- **✕**：删除。

**一个出厂预设是一个可折叠的组**：**▸** / **▾** 显示或隐藏它的模块，后面依次是它的标记、编号、名称和模块数，以及作用于整个预设的 **ON** / **OFF**、**↑** / **↓** 和 **✕**。展开后，每个模块都有自己的 **ON** / **OFF**、**↑** / **↓**（只在预设内部移动）和 **✕**。只要你改动了某个模块（参数、顺序、ON / OFF，或删掉一个模块），预设的标记就会变红，名称后显示 **· Modified**。

**拖放**一行即可调整效果链的顺序：放在另一行的上半部分，就排到它前面；放在下半部分，就排到它后面。拖动预设的标题行会移动整个预设；模块只能在它所属的预设内部移动。

效果链为空，或者所有效果器都是 OFF 时，音频保持不变。

## Save Chain 和 My Presets {#save-chain-and-my-presets}

**Save Chain** 把整条效果链——效果器、预设、参数、顺序和 ON / OFF——保存为你自己的效果链预设，它会出现在每个工作流的 **My Presets** 中。点击后会打开一个菜单：

- **Save as new chain preset…** 会让你输入名称。名称已被占用时会被拒绝：请换一个。
- **Update "\<name\>"** 只在当前效果链来自你的某个效果链预设时出现，它用现在的效果链替换那个预设。

保存绝不会悄悄覆盖预设：只有 **Update** 会替换预设，而且只在你选择它时才替换。

效果链预设不是 **Profile**：Profile 只保存一个效果器的参数，在通道条 FX 区域中用 **Save Profile** 保存（[FX 预设](#doc/nodes/NexusTools_Mixer#fx-presets)）；效果链预设保存的是整条效果链。

## 彩色标记 {#colored-marks}

FX Loader（效果库和效果链）与 Mixer、Voice Changer 通道条的 FX 区域使用同一套标记：

| 标记 | 含义 | 在通道条的 FX 区域中 |
| --- | --- | --- |
| 蓝色 ◆ | 单个效果器 | 它的标签页左边缘为蓝色。 |
| 橙色 ★ | 出厂预设，保持添加时的样子 | 它的各模块标签页被一个橙色框框在一起。 |
| 绿色 ★ | 你的效果链预设，保持保存时的样子 | 它的名称显示在标签行右侧。 |
| 红色 ★ | 添加或保存之后被改动过的预设（**· Modified**） | 边框或效果链预设的名称变红。 |

## 参数在哪里调 {#where-the-settings-are}

FX Loader 负责搭建效果链；**每个效果器的参数都在它所连接的通道条上调**。打开这条 Mixer 轨道或 Master 的 **FX** 区域（[EQ 和 FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)），或者这个 Voice Changer 分区的 **FX** 区域。那里每个效果器都有一个标签页，下方是所选效果器的参数，以及它的 **Profile**、**Save Profile** 和 **Load Profile**（[FX 预设](#doc/nodes/NexusTools_Mixer#fx-presets)），还有一个打开该效果器帮助页面的 **?**。你在那里做的改动保存在这个 FX Loader 中，而且立刻就能听到。

在 Mixer 中，轨道的效果链位于该轨道的 EQ 之后、Pan 之前；Master 的效果链位于 Master EQ 之后、Master Level 之前。在 Voice Changer 的分区中，效果链位于该分区的 EQ 之后。
