# Pitch Shift 变调 {#pitch-shift}

Pitch Shift 让人声或声音变高或变低，但时长不变，可以单独用，也可以与原声混合：恶魔和怪物（降调）、外星人和小生物（升调）、双人声（只差几个音分）、伪装的声音。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Pitch Shift**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中有好几个出厂预设已经包含它（见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 更低沉、更庞大、更有威胁感的声音（恶魔、怪物、巨人）：降几个半音，最多降一个八度。
- 更高、更小的声音（外星人、小生物、卡通角色）：升几个半音。
- 同时出现两个声音：原声与变调后的副本混在一起（恶魔用低一个八度；只差几个音分则得到一种叠在一起、略带不真实感的双人声）。
- 放在效果链里其他效果的前面或后面（例如环形调制器之前），这是通道条自带的 **Pitch** 做不到的。
- 不适合改变语速：要让台词变慢或变快（时长改变、音高不变），请用通道条的 **Speed**（[Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)）。不适合摇晃的人声：那要用 [Modulation](#doc/guides/modulation) 的 **Vibrato**。不适合把一个人的声音变成另一个人的：那要用 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger)。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是以使用它的目录预设命名的配置（见下表），之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值存进 Profile 列表或文件；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Semitones**（半音；-12 至 +12 st，步进 1；默认 -3 st）：以半音（st，音阶上相邻的两个音）计算的音高变化；±12 就是一个八度。**降低**：更低沉、更庞大、更暗。**升高**：更高、更小、更单薄。时长保持不变。
- **Cents**（音分；-100 至 +100 ct，步进 1；默认 0 ct）：精细的音高变化，以半音的百分之一为单位，加在 **Semitones** 之上。10 至 30 音分再与原声混合：一种叠在一起、略微跑调的双人声。
- **Mix**（混合比；0 至 100 %；默认 100 %；**Semitones** 或 **Cents** 不为 0 时可用）：变调后的声音与原声混合时占多少。**100 %**：只有变调后的声音。**50 % 左右**：同时两个声音，原声和变调后的。**0 %**：只有原声。

| 配置 | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## 参数如何配合 {#how-the-settings-work-together}

- 变调量 = **Semitones** + **Cents** / 100。总和为 0 时（例如 -1 st 加 +100 ct），效果让声音原样通过，**Mix** 也不起作用。
- 共振峰（喉咙和口腔的共鸣，决定一个人声音的特点）会跟着音高一起移动：降调时，人声听起来也更庞大，像个块头更大的人；升调时更小，像小孩或卡通角色。这不是同一个人用更高或更低的嗓音说话，而且无法校正。
- 连续两个 Pitch Shift：第二个会把第一个输出的全部内容（包括原声）再变调一次。**Demon** 预设（-12 st、45 %，然后 -5 st、50 %）就把原声与低 5、12 和 17 个半音的声音叠在一起。
- 与原声混合时（**Mix** 低于 100 %），变调后的声音和原声在时间上保持对齐，实时试听和运行都是如此。

## 影视用法 {#cinematic-uses}

- **Demon**（**Creative**）：两个 Pitch Shift（-12 st、45 %，然后 -5 st、50 %）、一个 [Saturation](#doc/guides/saturation)、一个 [Tone](#doc/guides/tone) 和一个大 [Space](#doc/guides/space)。**Demon in Cathedral**（**Combination**）把它放进大教堂。
- **Monster**（-7 st，85 %）后面接一个低频的环形调制器（[Modulation](#doc/guides/modulation)）；**Cyborg**（-3 st，50 %）后面接环形调制器、一个 [Device](#doc/guides/device) 和一个短 [Echo](#doc/guides/echo)。
- **Alien**（+5 st，50 %）后面接环形调制器和快速颤音。
- **Double Voice**（+18 ct，50 %）后面接单声部合唱；**Hallucination**（+30 ct，40 %）用在一条梦幻感的效果链里。
- **Slow Motion**（-5 st，100 %）：像慢镜头里那样更低沉的声音，后面接一个 [Tone](#doc/guides/tone) 和一个大 [Space](#doc/guides/space)；时长不变。
- **Anonymous**（-4 st，100 %）后面接一个 [Device](#doc/guides/device) 和一个 [Tone](#doc/guides/tone)：一种创意性的变声伪装，并不保证匿名（声音仍可能被认出来）。

## 局限 {#limitations}

- 变调的做法是把声音切成很短、相互重叠的小片段，再加快或放慢播放（与 Voice Changer 的方法相同）。变调幅度大时，尤其是升调，辅音和瞬态（声音突然起头的部分）可能出现颗粒感、相位感（发空、发飘）或轻微的“重影”；音乐、噪声和多人同时说话比单个人声受影响更大。
- 实时试听时，它使用 Voice Changer 的实时变调引擎，会让声音延后约 30 至 60 ms（降调时更多）；Mixer 会让各条轨道保持同步。运行的结果与实时听到的很接近，但并非逐个采样点完全相同。
- 这个效果没有 **Extend**，也没有尾音：时长永远不变。
