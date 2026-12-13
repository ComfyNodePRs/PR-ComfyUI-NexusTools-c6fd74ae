# Voice Changer - NexusTools {#voice-changer-nexustools}

把一个人的声音变成另一个人的声音：让 **Original voice** 用 **New voice** 的音色重新说一遍，尽量保留原来的词句、节奏和停顿。效果取决于录音本身，可能有所不同。

可以用它替换某个说话人的声音，例如 [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 分出的某一条轨道。转换由 Fun-CosyVoice3-0.5B-2512 模型完成，模型由 [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) 加载。模型在你自己的电脑上运行，不会下载任何东西。每个声音都有自己的分区，用来在转换前对它做准备；**Master** 分区则在转换后的声音离开节点之前对它做处理。

![Voice Changer：Pause | Pass、Auto / Manual、LEVEL MATCH，以及 Master、New voice 和 Original voice 分区](asset/help/nodes/voice_changer_01_main.webp)

## 界面布局 {#layout}

从上到下：节点的插槽、**Pause | Pass**、**Auto / Manual** 及其下方的两行状态（先是转换的状态，再是输出的状态）、按钮行（**Collapse All**、**Reset All**、**Generate**、**Update output**）、[LEVEL MATCH](#level-match)，然后是三个分区：**Master · Converted voice**、**New voice** 和 **Original voice**。

每个分区的结构都和 [Mixer](#doc/nodes/NexusTools_Mixer) 的通道条一样：标题；按钮（**Play**、**Loop**、**Clear**、**EQ**、**FX**、**E**、**FULL | TRIM | MERGE**，Master 在 **MERGE** 之后还有 [Stereo Position](#stereo-position) 开关）；带区域的波形、**Level** 推子和电平表（声音分区还有一个 **Pan** 滑块）；一行 **Speed** 和 **Pitch**；展开时还有 EQ 和 FX 区域。分区的 **▸** 按钮可以把它折叠到只剩标题行（只影响显示）。

| 插槽 | 说明 |
| --- | --- |
| `voice_changer_model`（输入） | 模型，来自 [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader)。 |
| `new_voice`（输入） | 要借用的声音：取它的音色。 |
| `original_voice`（输入） | 原来说话的声音：保留它的词句和节奏。 |
| `master`（输出） | 经过 Master 分区处理后的转换结果，始终是立体声，采样率为 Mixer Sample Rate。 |
| `new_voice`、`original_voice`（输出） | 每个声音在其分区中播放时的样子（Speed、Pitch、Level、区域、时间线、EQ、FX 和 Pan），与 Mixer 的轨道输出相同。 |
| `preset`（输入和输出） | Voice Changer 预设：整个节点，包括 Speed、Pitch、Auto / Manual 和 Stereo Position；这个输入也接受 Mixer 预设（参见[预设](#presets)）。 |
| `master_preset`、`new_voice_preset`、`original_voice_preset`（输入和输出） | 单个分区的预设，与 Mixer 相同（参见[预设](#doc/nodes/NexusTools_Mixer#presets)）。 |
| **FX** 输入、**VU** 输出 | 每个分区的 [FX Loader](#doc/nodes/NexusTools_FxLoader)（每个分区一个 Loader）和电平表，与 Mixer 相同。分区的 **FX** 区域中每个效果器一个标签页，显示所选效果器的参数及其 **Profile**、**Save Profile** 和 **Load Profile**，还有一个打开其帮助页面的 **?**（参见 [EQ 和 FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)）。 |

每个声音**最长 30 秒**（模型的限制）：更长的声音，请用它自己的区域，或者 [Load Audio](#doc/nodes/NexusTools_LoadAudio) 的区域来缩短。

## Generate 和 Update output {#generate-and-update-output}

**Auto / Manual** 下方有两行状态：第一行显示转换的状态，第二行显示 **Update output** 将要做什么。

- **Generate**（仅在 Pause 下）是预览：它把工作流运行到这个节点，并在 Master 分区显示结果，供你试听。它不会向 Voice Changer 之后的节点发送任何内容。在 **Pass** 下没有 Generate：一次运行即完成转换和交付。
- **Update output**（Pause 或 Pass 下，运行之后）一键把节点当前的设置发送给 Voice Changer 之后的节点。它会重新渲染 Master，并刷新节点中的 Master；如果某项更改需要 CosyVoice3 重新转换，它会自己完成这次转换。你可以随意多次编辑和更新，无需重新运行工作流；Pause | Pass 保持你的设置不变。

**Update output 之前不需要 Generate**，节点中的任何更改都是如此：任一分区的 Level、区域、时间线、EQ、FX、Volume Envelope、Speed 或 Pitch，Auto / Manual，Stereo Position，或模型。即使更改需要重新转换也是如此。先 Generate 再 Update output 会渲染两次；只用 Update output 只渲染一次。

- **不重新转换**：Master 分区的更改、Stereo Position 的更改，或切换 Auto / Manual。保留的转换会被**复用**：只重新渲染 Master。
- **重新转换**：更改某个人声送给模型的内容（区域、时间线、Level、EQ、FX、Speed 或 Pitch，Auto 下与 Manual 下一样），或更换模型。Update output 会自己重新转换。人声的 Volume Envelope 和 Pan 只改变它自己的输出：从不重新转换。
- 如果节点在上次 Generate 之后有改动，Master 会继续显示那次转换，并标记 **· last Generate**。

**何时需要 Generate 或运行：**

- **运行之后某个人声的源音频变了**：换了文件、Load Audio 上的区域、Speaker 的结果、说话人分离模型的开关等。Update output 使用那次运行记录的音频，无法带入新的音频：按钮变灰，其提示和第二行状态会说明改动了什么，例如 *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.*（Pass 下为 *… Run the workflow again.*）。在 **Pause** 下，先用 **Generate** 带入新音频，再用 **Update output** 发送。在 **Pass** 下，请运行工作流。撤销改动后 Update output 又可用。FX Loader 和 Voice Changer Model Loader 从不会阻止它。
- **没有保留的运行**：节点从未运行过、页面已重新加载，或那次运行没有保留结果（状态行会说明原因）。请 Generate（Pause）或运行工作流。
- Voice Changer 之后的节点还需要它之前的数据（Speaker 结果、视频），而那次运行没有保留：状态行会提示你先运行工作流。
- NexusTools 无法检查要复用的内容（检查超时或失败）：不会发送任何内容，消息会说明这一点。请重试。

在 Pass 下对 Speaker 执行 **Regenerate** 后，无需再次运行，Update output 即可使用 Speaker 的新结果。

**状态消息**

| 第一行 | 含义 |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | 尚未转换。 |
| **Converting…** / **Generating…** | 正在运行或 Generate。 |
| **Converted** / **Converted (reused)** | 显示的 Master 与设置一致；*(reused)*：由保留的转换重新渲染。 |
| **Edited (no new conversion)** | Update output 用保留的转换应用更改。 |
| **Edited (new conversion needed)** | Update output 重新转换并应用更改。 |
| **Source changed: Generate** / **…: run the workflow** | 某个人声的源音频变了：见上文。 |
| **Out of date: Generate** / **…: run the workflow** | Update output 无法应用（没有保留的运行，或需要运行）；*(no new conversion)*：转换将被复用。 |

| 第二行 | 含义 |
| --- | --- |
| **Update output applies the changes** | 一键发送更改。 |
| **Update output converts and applies the changes** | 一键重新转换并发送结果。 |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | 节点中的 Master 已就绪：一键发送。 |
| **Update output unavailable — …** | 说明改动了什么以及该怎么做。 |

Pause、Pass 以及 Mixer 的等待机制如何工作，参见 [Pause 和 Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass)。

## Auto 和 Manual {#auto-and-manual}

- **Auto**（默认）让转换后声音的响度与 Original voice 一致：每个语音区域一个增益，范围在 ±12 dB 以内，峰值保持在 -1 dBFS 或以下。所有分区的 Level、Pan、EQ、FX、Volume Envelope、Speed 和 Pitch 都按设置生效，预设和 FX Loader 也包括在内：Auto 只是锁定它们的控件。要编辑它们，请切换到 Manual。
- **Manual** 应用同样的处理，但不做自动匹配，并允许你编辑它们。
- 在 Auto 和 Manual 之间切换从不改变任何设置，也从不需要重新转换：只重新渲染 Master。

## 各分区 {#sections}

- **New voice** 和 **Original voice** 在转换之前处理：区域和 [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge)、Level、EQ、FX、Speed 和 Pitch。模型把每个声音当作单声道来听（各声道的平均值；如果两个声道极性相反，会先把其中一个反相，以免声音相互抵消）。声音分区的 **Pan** 只作用于它自己的输出，从不影响模型听到的声音。
- **Master · Converted voice** 处理转换结果：先是它的 [Stereo Position](#stereo-position)，然后是它的区域和时间线、EQ、FX 和 Level，最后是它的 Speed 和 Pitch。
- Original voice 中的无声段，在转换结果中仍然无声。
- **Speed**（0.50× 至 2.00×）改变时长，音高不变。**Pitch**（-12 至 +12 个半音）时长不变；它也会移动共振峰（喉咙和口腔的共鸣，决定一个声音的特质），所以声音的特质也会随之改变。决定转换后音高的是 Master 的 Pitch。如果 New voice 的 Speed 低于 1.00× 会让它超过 30 s，就使用其中语音最多的那 30 s，状态行会说明用的是哪一段。
- 效果器的 **Extend** 开关会让 New voice 和 Original voice 自己的输出和播放加长一段尾音，与在 Mixer 上相同；送去转换的声音则保持原有长度，这样转换后的声音才能与 Original voice 保持同步。在 Master 上，它的作用与在 Mixer 上相同。
- **Reset All** 把三个分区恢复为出厂设置，或恢复为所连接预设的设置（如果是 Voice Changer 预设，还包括其中的 Speed 和 Pitch）。Pause | Pass、Auto / Manual、Stereo Position 和各条连线保持不变。

## Volume Envelope {#volume-envelope}

New voice、Original voice 和 Master 各有自己的 **Volume Envelope**：**FX** 后面的 **E** 按钮会在分区波形正下方打开它。它就是 [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope) 的编辑器，用法相同：曲线和点、Corner / Smooth 与 Bézier 手柄、预设、Pre-FX / Post-FX、Power、Reset、Copy / Paste、Mirror Horizontal、Fit End to Audio 以及撤销。只要包络改变了声音，**E** 上就会显示一个彩色圆点。

- **只影响输出的音量。** New voice 和 Original voice 的包络只改变它们自己的输出和播放，从不改变送去转换的声音：编辑它们不会重新转换，转换后声音的时间也保持不变。Master 的包络作用于转换后的声音：用 **Update output** 即可不重新转换而重新生成 Master。
- **Auto 和 Manual。** 和 Level、EQ、FX 一样，包络在两种模式下都生效。在 **Auto** 下它们以只读方式显示：请在 **Manual** 下编辑。
- **时间。** New voice 和 Original voice 的包络跟随各自的**源音频**：无论区域、FULL / TRIM / MERGE 和 Speed 如何，每个点都停留在同一段声音上。Master 的包络跟随其波形显示的**转换后的声音**（在 Master 的区域和 FULL / TRIM / MERGE 之前）；Master 的 Speed 和 Pitch 在它之后。
- **长度不同的新转换**不会移动 Master 的包络：点保持各自的秒数。音频更长时，最后的电平保持到结束；音频更短时，结尾之后的点会保留但听不到。需要时可选择 **Fit End to Audio**（右键）把结尾移到音频长度处。
- **Pre-FX / Post-FX**（默认 Post-FX）与 Mixer 相同，播放时也可切换。添加连续噪声的效果（Noise、Radio Tuning）跟随分区的区域：Pre-FX 包络处于静音时不会让它们停止，Post-FX 包络则会。效果的尾音（回声、混响、Roger Beep、Extend）会继续，Post-FX 时取曲线的最后电平。
- **预设和 Copy / Paste** 与 Mixer 共享：在任何 Mixer 声道条或 Voice Changer 分区保存的预设都会出现在所有列表中，在一处复制的曲线可以粘贴到任何其他地方。两者都只带来曲线，并按分区长度调整：分区的 Pre / Post 和 Bypass 保持不变。
- 包络随工作流保存，包含在分区和 Voice Changer 预设中，并由 Continue 使用。

## Stereo Position {#stereo-position}

可以用 Master 按钮行里紧跟在 **MERGE** 之后的开关设置，也可以在节点 **⚙** 设置的 **Master** 分组中设置：两处显示的是同一个选项，并且会立即互相同步。开关显示**两个箭头**（点亮）表示 Preserve Original，显示**一个圆点**（中性）表示 Center；点击一次即可切换，它的工具提示会说明当前是哪种模式。模型始终只生成一个声道；Stereo Position 决定这个转换后的声音如何放到 Master 的两个声道上。

| 选项 | 作用 |
| --- | --- |
| **Preserve Original**（默认） | 转换后的声音放在 Original voice 所在的位置（偏左或偏右），并在它移动时跟着移动。 |
| **Center** | 转换后的声音放在两个完全相同的声道上（双单声道），与这个设置出现之前一样。 |

- 只保留**位置**：转换后的声音绝不会被加宽，Original voice 中的**混响**、**回声**和**立体声效果也不会被还原**。如果需要，请用 Master 的 FX 重新加上。
- **单声道**或**双单声道**（两个完全相同的声道）的 Original voice 保持居中：不会凭空捏造任何东西。
- 无论声音放在哪里，总响度都不变。偏向一侧很远的声音，在那一侧的声道上更响、另一侧更轻，与原声一样；会超过 -1 dBFS 的峰值会在两个声道上同时压低。
- 当 Master 为双单声道（两个声道是同一信号）时，Master 的电平表和接在 `master_vu` 上的 [VU Meter](#doc/nodes/NexusTools_VUMeter) 只显示**一个电平**；一旦变为立体声（放置后的声音，或混响这类立体声 FX），就显示 **L** 和 **R**。`master` 输出始终是两个声道。
- 更改 Stereo Position 不会重新转换：Master 用同一次转换结果重新渲染（用 **Update output** 发送，无需 Generate）。
- Master 为立体声时（转换做了定位，或有混响之类的立体声 FX），Master 的标题显示立体声符号（两个圆圈）；为双单声道时显示单声道符号（一个圆圈）；它的工具提示还会说明 Stereo Position 把声音放在哪里以及原因（Center，或者 Original voice 是单声道或双单声道）。
- 声音从一侧跳到另一侧时，会在约 0.15 s 内平滑移过去；遇到很短的停顿时，句子的头尾可能会稍微偏向中间。

## LEVEL MATCH {#level-match}

按钮行和 Master 之间的这块面板，比较 **New voice**、**Original voice** 和输出的 **Master** 的语音响度（RMS：平均电平）。它以 dB 显示 **Master vs Original voice**，并画出两者随时间变化的电平曲线。每次运行时测量；之后你对 Level 的改动会被实时跟踪，其他改动则会让它标记为 **(last Generate)**。

LEVEL MATCH 测量的是**所有声道**（它们的平均功率），所以无论 Stereo Position 把声音放在哪里，读数都一样。**Auto** 用同样的测量方式把 Master 与 Original voice 对齐，因此偏向一侧很远的声音也能保持原有的响度。

## 预设 {#presets}

- **Voice Changer 预设**：把 `preset` 接到 [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) 的 `preset_in`，就能把整个节点保存为 `.json` 文件；把 Load & Save Preset 的 `preset_out` 接到这里的 `preset` 输入，就能载入一个预设。载入的预设会**立即**设置三个分区、Speed 和 Pitch、Auto / Manual 以及 Stereo Position，不需要运行，也不会转换（准备好之后用 **Update output** 应用，需要时它会重新转换；Generate 仅用于试听）。它只设置一次：你之后的改动会保留，保存并重新打开工作流后也一样，直到换上另一个预设。某个分区自己的预设输入，对该分区优先。
- 接在 `preset` 上的 **Mixer 预设**（Mixer 的 `preset`，或通用预设文件）只设置三个分区：Speed、Pitch、Auto / Manual 和 Stereo Position 保持这里的设置不变；连接时，以及某次运行设置这些分区时，会给出提示信息。
- **⚙ Settings → Presets → Complete Voice Changer** 以文件形式保存和载入同样的 Voice Changer 预设；旧的完整预设文件（Mixer 预设）仍可载入，只是不含 Speed、Pitch、Auto / Manual 和 Stereo Position。
- 预设从不包含音频、模型、转换结果、Pause | Pass 或显示设置。

## 设置 {#settings}

节点的 **⚙** 打开 **Voice Changer Settings**：**Workflow**（Pause 或 Pass）、**Master**（[Stereo Position](#stereo-position)）、**Waveforms**（高度和颜色）、**Buttons**（颜色）、**Section Visibility**（哪些分区一开始是折叠的）、**Presets**（Load JSON / Save JSON）和 **Notifications**。在按下 **Save** 之前，什么都不会改变；**Factory reset** 显示出厂设置（Stereo Position：Preserve Original）。**Save as default** 还会把这里的 Stereo Position 设为每个新建 Voice Changer 的初始值；已保存的工作流始终保留它自己的设置。

![Voice Changer Settings 面板：Master、Waveforms、Buttons、Section visibility、Presets 和 Notifications](asset/help/nodes/voice_changer_02_settings.webp)
