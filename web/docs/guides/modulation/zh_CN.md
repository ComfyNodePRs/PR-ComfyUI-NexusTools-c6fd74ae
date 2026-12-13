# Modulation 调制 {#modulation}

Modulation 让声音以缓慢、规律的方式反复变化，从而“动”起来：让人声变厚的合唱（chorus）、镶边（flanger）的扫动、颤音（vibrato）的音高晃动、震音（tremolo）一起一伏的音量、环形调制器那种机器人或外星人的嗡鸣，以及老磁带和黑胶唱片忽快忽慢的转速。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Modulation**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中有许多出厂预设已经包含它（见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 更厚、像叠录或带梦幻感的人声：**Chorus**。
- 缓慢的“呼——”扫动，像喷气机或仿生人的音色：**Flanger** 配合较短的 **Delay**。
- 摇摇晃晃的人声（水下、醉酒、身体不适、外星人）：**Vibrato**。
- 一跳一跳、忽大忽小的音量（信号快断了、像直升机那样的脉动）：**Tremolo**。
- 机器人、Dalek（《神秘博士》里的外星机器）、外星人、金属质感的人声：**Ring**。
- 磨损的磁带、留声机或黑胶唱片那种不稳的转速：**Wow / Flutter**。
- 不适合固定的音高变化：那要用 [Pitch Shift](#doc/guides/pitch_shift)。不适合重复的回声：那要用 [Echo](#doc/guides/echo)。不适合加宽立体声轨道：那要用 [Stereo Width](#doc/guides/stereo_width)。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是以使用它的目录预设命名的配置（见下表），之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值存进 Profile 列表或文件；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Type**（默认 **Chorus**）：调制的种类。当前 Type 用不到的控件会变灰（数值保留）。
  - **Chorus**：把声音复制一到四份，每份都延后一点点，延后的量缓慢变化，再与原声混合：更厚、更宽，像好几个人同时在说。
  - **Flanger**：一份延后几毫秒、延后量不断变化的副本，与原声混合：一种中空、来回扫动的“呼——”声。
  - **Vibrato**：只听得到副本，它的延迟在变化：音高上下晃动。
  - **Tremolo**：音量有规律地一降一升。
  - **Ring**：环形调制器。声音被乘上一个频率为 **Freq** 的稳定音，人声的每个频率都被上下移动 Freq 那么多。人声失去原本和谐的泛音关系：变成金属味、机器人般的声音。
  - **Wow / Flutter**：磨损的磁带或唱片的转速。一个缓慢的漂移（wow，每秒 0.55 次）加上一个更快、更小的抖动（flutter，每秒 6.5 次，幅度为深度的 15 %）；只听得到副本。
- **Rate**（速率；0.05 至 20 Hz，1 Hz 以内步进 0.01 Hz，之后步进 0.1 Hz；默认 0.8 Hz；用于 Chorus、Flanger、Vibrato 和 Tremolo）：调制的快慢，单位是每秒的周期数。**调慢**（0.1 至 1 Hz）：柔和、飘浮的运动。**调快**（5 至 10 Hz）：神经质的颤动或抖动。
- **Depth**（深度；0 至 20 ms，步进 0.1 ms；默认 3 ms；用于 Chorus、Flanger、Vibrato 和 Wow / Flutter）：副本的延迟变化幅度有多大。**加大**：音高晃得更厉害，扫动更宽。合唱用 1 至 5 ms，颤音用 0.3 至 2 ms，磁带和黑胶用 0.15 至 1.2 ms。
- **Depth**（深度；0 至 100 %；默认 50 %；用于 Tremolo）：音量往下降多深。**100 %**：每个周期都降到无声。**减小**：轻柔的起伏。
- **Delay**（延迟；0.1 至 50 ms，步进 0.1 ms；默认 18 ms；用于 Chorus 和 Flanger）：副本在被 **Depth** 摆动之前，先延后多少。合唱用 15 至 30 ms，镶边用 0.5 至 5 ms（默认的 18 ms 是合唱的数值：做镶边请调低）。
- **Voices**（声部数；1 至 4；默认 2；用于 Chorus）：复制多少份。**增加**：更厚的齐唱感。它们的运动在一个周期里均匀错开。
- **Freq**（频率；1 至 2000 Hz；默认 60 Hz；用于 Ring）：环形调制器的音。**低**（30 至 60 Hz）：嗡嗡响的机器人。**调高**（200 至 500 Hz）：金属味、外星人般的声音，台词更难听清。低于约 10 Hz 时，听起来反而像快速的震音。
- **Mix**（混合比；0 至 100 %；默认 40 %；用于 Chorus、Flanger 和 Ring）：调制后的声音与原声混合时占多少。**0 %**：只有原声。**100 %**：只有调制后的声音。Vibrato、Tremolo 和 Wow / Flutter 始终完全作用。

| 配置 | Type | 参数 |
|---|---|---|
| Default | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1.2 ms |
| Underwater | Vibrato | Rate 0.3 Hz, Depth 1.5 ms |
| Ghost | Chorus | Rate 0.8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0.25 Hz, Depth 1 ms, Delay 1.5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0.4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0.8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0.4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0.8 ms |
| Hallucination | Vibrato | Rate 0.9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0.3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0.3 ms |
| Early Talkies | Wow / Flutter | Depth 0.5 ms |
| Analog Tape | Wow / Flutter | Depth 0.25 ms |
| Vinyl | Wow / Flutter | Depth 0.15 ms |

## 参数如何配合 {#how-the-settings-work-together}

- 被某个 Type 隐藏的控件会保留数值：把 **Type** 切回来时，它们原样恢复。
- 对于 Chorus、Flanger、Vibrato 和 Wow / Flutter，音高晃动随 **Depth** 和 **Rate** 一起增大：Rate 快就要配小的 Depth（**Alien 2**：7 Hz，0.4 ms），Rate 慢则可以大一些（**Underwater**：0.3 Hz，1.5 ms）。
- **Delay** 决定 Chorus 和 Flanger 的性格：1 ms 左右是来回扫动的镶边；从 15 ms 左右起，就是分开的几个声音（合唱、双人声）。
- **Wow / Flutter** 没有 Rate：它的两个速度是固定的，只靠 **Depth** 决定磁带听起来有多旧。**Ring** 也没有 Rate：**Freq** 是它唯一的速度。
- 在立体声轨道上，Chorus 和 Flanger 让右声道比左声道领先四分之一个周期：声像更宽、会动。Vibrato、Tremolo、Ring 和 Wow / Flutter 在两个声道上完全相同。
- 运动跟着时间线走：每次运行都一样，Continue 之后、实时试听中跳转位置之后也一样。

## 影视用法 {#cinematic-uses}

- 老录音：**Gramophone**（**Device**）、**Vintage Recording**、**Early Talkies**、**Analog Tape** 和 **Vinyl**（**Processing**）都用 **Wow / Flutter**，从 1.2 ms（磨损的留声机）到 0.15 ms（保存完好的唱片），再配上噪声，以及一个 [Device](#doc/guides/device) 或 [Tone](#doc/guides/tone)。**Memory**（**Creative**：0.8 ms）让回忆中的人声带上同样的不稳定感。
- 机器人和怪物：**Robot**（Ring 50 Hz，Mix 80 %，后面接一个短 [Echo](#doc/guides/echo)）、**Cyborg**（Ring 55 Hz）、**Monster**（Ring 35 Hz，Mix 30 %，前面先用 [Pitch Shift](#doc/guides/pitch_shift) 降调）、**Alien**（380 Hz 的环形调制加快速颤音，前面先升调）、**Android**（慢速镶边，Delay 1.5 ms）。
- 梦境与超自然：**Ghost** 和 **Dream**（慢速合唱，Mix 50 %）、**Telepathy**（3 个声部）、**Hallucination**（颤音）、**Inner Voice**（很淡的合唱，Mix 15 %）。
- **Double Voice**（**Creative**）：一个延后 25 ms、缓慢移动的合唱声部，再加几个音分的变调：同一个演员说了两遍。
- **Underwater**（**Space**）：一个昏暗的房间后面接慢速颤音。

## 局限 {#limitations}

- **Flanger** 没有反馈：只是轻柔的扫动，而不是硬件镶边效果器那种强烈共鸣的“喷气机”声。
- **Ring** 的 **Mix** 为 100 % 时，原来的人声一点不剩，只剩它被移频后的副本：请与原声混合（出厂配置用的是 25 至 80 %）。
- 运动始终是一条平滑、规律的波形（正弦波）：没有别的波形，不跟节拍同步，也没有随机运动。合唱的各声部只是在周期中的位置不同。
- Vibrato 和 Wow / Flutter 会让声音稍微延后（Vibrato 至少 0.5 ms，Wow / Flutter 约 2 ms 或更多）：单独听听不出来，但如果在另一条轨道上叠入未处理的同一段人声，就能察觉。
- 这个效果没有 **Extend**：超出音频结尾的那几毫秒会被截掉，并带 10 ms 的淡出。
- 运行得到的结果与你实时听到的一致。
