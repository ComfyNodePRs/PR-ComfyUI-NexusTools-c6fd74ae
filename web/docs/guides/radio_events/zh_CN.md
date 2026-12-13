# Radio Events 无线电通话音效 {#radio-events}

Radio Events 在每句台词前后加上对讲机、电台通话时的那些声音：按下通话键的咔嗒声、接收机的一小段噪声、提示音、你自己的音效文件，以及人声下面轻轻的嘶声。它不改变人声本身：想要那种频带窄、带失真的电台人声，请在它前面放一个 [Device](#doc/guides/device)。

本页会用到的几个词：

- **Transmission**（一段通话）：从按下通话键到松开通话键，通过电台发出的一段话。
- **Push-to-talk（PTT）**（按键通话）：电台上的通话键。按下和松开时都会发出一声短促的咔嗒。
- **Squelch**（静噪）：没人说话时让接收机保持安静的电路。信号到来或消失时，它会打开或关闭，同时发出一小段“刷”的噪声。
- **Roger Beep**（通话结束提示音）：有些电台在松开通话键时发出的“嘀”声，意思是“完毕”。每款 CB 电台都有自己的声音。
- **Courtesy tone**（礼貌音）：中继台（把电台信号接收后再转发出去的中转站）在对方说完后发出的提示音，表示信道已经空出来。
- **Carrier**（载波）：电台信号本身。在这里指有人发话时，开着的信道里那层微弱的嘶声。

在 **FX Loader - NexusTools** 节点中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Radio Events**，它就会被添加到 **CHAIN** 的末尾。也可以添加使用它的出厂预设（**Presets** 标签页，见[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域：[Mixer](#doc/nodes/NexusTools_Mixer) 的某条轨道或 Master，或 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 的通道条。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 对讲机、CB 电台、警用、军用或门禁对讲的对白：咔嗒声和提示音告诉观众“这是电台里的声音”。把它放在负责电台音色的 [Device](#doc/guides/device) 之后，Device 类预设就是这样搭的。
- 已经切成 Mixer 区域或一句一句分开的对白：每句台词就是一段通话，各有自己的开头和结尾音效（**Trigger** = **Sample Boundaries**）。
- 一整段带自然停顿的长录音（句与句之间有房间底噪）：**Trigger** = **Speech Detection** 会按音量找出每一句。
- 科幻或游戏场景里，用 Roger Beep 或礼貌音作为“讲话完毕”的提示。
- 不适合电台人声本身（频带窄、失真）：那要用 [Device](#doc/guides/device)。不适合持续的嘶声或嗡声：那要用 [Noise](#doc/guides/noise)。不适合断续、卡顿或调台声：那要用 [Signal](#doc/guides/signal)。

## 参数 {#settings}

在 Mixer 和 Voice Changer 的 FX 区域中，**Simple** 只显示主要参数（**Trigger**、**Threshold**、**PTT Press**、**Squelch In**、**Roger Beep**、**PTT Release**、**Squelch Tail**、**Level**、**Carrier**、**Extend**），**Advanced** 显示全部参数。被隐藏的参数保留其数值，并继续生效（参见 [FX 控件](#doc/nodes/NexusTools_Mixer#fx-controls)）。

- **Profile**：先是 **Default**，然后是 Radio Events 在各个出厂预设中的设置，以对应的预设命名：**Walkie-Talkie**、**CB Radio**、**Police Radio**、**Military Radio**、**Intercom**、**Helmet Comms**、**Squelch Burst**、**Squelch Tail**、**Roger Beep**、**Repeater Courtesy Tone**、**Custom Start and End**、**All Events Combined**、**Walkie Bad Reception**；最后是你自己保存的预设。动过任一控件后，配置会显示为已修改（例如 **CB Radio · Modified**，或 **Custom**）。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。

### 找出每段通话 {#finding-the-transmissions}

- **Trigger**（默认 **Sample Boundaries**）：效果怎样判断一段通话从哪里开始、到哪里结束。
  - **Sample Boundaries**：两段数字静音之间的每一段音频就是一段通话。数字静音指采样点的值为零或几乎为零：Mixer 区域之间留下的空白，或台词之间真正的无声。仍有房间底噪的停顿不会结束一段通话。
  - **Speech Detection**：音量（按 10 ms 测量）高于 **Threshold** 的每一句就是一段通话。在最后一个响亮的瞬间之后再过 **Hold** 的时间，通话结束。50 ms 及以下的短促声音会被忽略。
- **Silence**（Sample Boundaries 时；-120 至 -40 dB；默认 -90 dB）：音频要安静到什么程度才算数字静音。**调高**：很轻的段落（微弱的尾音、很低的噪声）也算静音，通话结束得更早，也更容易被切成好几段。**调低**：只有真正的数字静音才会结束通话。
- **Min Gap**（Sample Boundaries 时；50 至 300 ms；默认 300 ms）：把两段通话分开所需的最短静音。**调高**：短的空隙被连起来，通话段数更少。**调低**：每个短静音都会开始一段新通话，各自带上咔嗒声和提示音。
- **Threshold**（Speech Detection 时；-80 至 0 dB；默认 -42 dB）：声音要多响才算说话。**调高**：只有响亮的句子才算，轻声的字可能被漏掉。**调低**：呼吸声和背景噪声也可能被算进去。
- **Hold**（Speech Detection 时；50 至 2000 ms；默认 450 ms）：停顿要持续多久才结束这段通话。**加长**：一段通话包含好几句，结尾音效在最后一个字之后更晚才出现。**缩短**：每个短停顿都会结束通话。

### 开头音效 {#start-sounds}

- **PTT Press**（Push-To-Talk Press，按下通话键；Off / On；默认 On）：通话开始前 0.12 s 按下通话键的咔嗒声。
- **Squelch In**（Off / On；默认 Off）：接收机打开时一段 80 ms 的噪声，紧挨在通话之前。
- **Intro Beep**（Off / On；默认 Off）：一声 250 ms 的提示音，在通话开始前刚好结束。音高是 **Beep Freq** 的 2.5 倍。
- **Start File**（默认 None）：你自己的开头音效，取自 ComfyUI 的 input 文件夹中的音频文件（与 Load Audio 的列表相同，混为单声道）。它在通话开始的位置结束。**None**：不用文件。

### 结尾音效 {#end-sounds}

打开任意一个结尾音效，或换一种 Roger Beep，都会同时打开 **Extend**，好让最后一句台词的结尾音效完整播出。

- **Roger Beep**（默认 **Generic Two-Tone**）：通话结束时的提示音。
  - **Off**：没有提示音。
  - **Generic Two-Tone**：两个各 70 ms 的音，先是 **Beep Freq**，再高 1.6 倍。
  - 20 款真实 CB 电台之一的提示音，根据其录音的分析重新合成（音高、滑音、音色和长度）：**Globephone GS-480DX**、**HAM International Concorde II**、**HAM International Multimode II**、**Lafayette AFS-805 MKII**、**Lafayette AFS-805B**、**Major M688**、**Midland 7001**、**Midland ALAN 8001**、**Midland ALAN 87**、**Petrusse Pacific 2002 RE**、**President Grant DX**、**President Jackson MK1**、**President Lincoln**、**Sommerkamp TS-2000DX**、**Sommerkamp TS-790 DX**、**Super Galaxy**、**Super Star 360FM**、**Super Star 3900 MK1**、**Swiss Wipe 2000**、**Westland 707**。
- **PTT Release**（Off / On；默认 On）：松开通话键的咔嗒声，紧跟在 Roger Beep 之后。
- **Squelch Tail**（Off / On；默认 Off）：信号消失、接收机关闭时那段 230 ms 的噪声，在松键咔嗒声之后。
- **Courtesy**（Off / On；默认 Off）：中继台的礼貌音，两个各 100 ms 的音（先 800 Hz，后 600 Hz），在其他结尾音效之后 0.35 s 响起。
- **End File**（默认 None）：你自己的结尾音效，取自 ComfyUI 的 input 文件夹中的音频文件，在所有其他结尾音效之后播放。

### 电平、提示音和嘶声 {#level-beeps-and-hiss}

- **Level**（-60 至 0 dB；默认 -16 dB）：所有开头和结尾音效的音量。**调高**：咔嗒声和提示音更响。**调低**：更含蓄地藏在人声下面。
- **Beep Freq**（Beep Frequency，提示音频率；**Intro Beep** 打开或 **Roger Beep** 为 **Generic Two-Tone** 时可用；300 至 3000 Hz；默认 1000 Hz）：Intro Beep 和通用 Roger Beep 的音高。**调高**：提示音更尖、更细。**调低**：更闷。
- **Roger Level**（**Roger Beep** 不为 Off 时可用；-24 至 +6 dB；默认 0 dB）：Roger Beep 相对于其他音效的音量；0 dB 即与 **Level** 相同。
- **Roger Pitch**（**Roger Beep** 不为 Off 时可用；-12 至 +12 st；默认 0 st）：以半音（st；12 个半音 = 一个八度）为单位升高或降低 Roger Beep。0 = 保持原录音的音高（CB 电台）或 **Beep Freq**（通用型）。
- **Roger Length**（**Roger Beep** 不为 Off 时可用；25 至 400 %；默认 100 %）：加长或缩短 Roger Beep，音高不变。100 % = 原录音的长度（CB 电台）或每个音 70 ms（通用型）。**调高**：更慢、更长的提示音。**调低**：短促的一声“啾”。
- **Carrier**（-90 至 -20 dB；默认 Off）：一层轻轻的嘶声（5 kHz 以上没有高频），只在每段通话期间出现，就像信道开着一样。-90 dB 时为 **Off**。-48 至 -36 dB 左右：在人声下面清晰可闻（预设用的是 -46、-48 和 -36 dB）。
- **Seed**（种子；0 至 9999；默认 1）：让咔嗒声、静噪噪声和嘶声换一种随机变化。
- **Extend**（Extend Duration；Off / On；默认 On）：保留落在音频结尾之后的结尾音效。在 Mixer 轨道或 Master 上，时间线会延长到它们播完为止；实时试听时，播放会持续到它们播完。**Off**：时间线长度不变，超出结尾的音效会被淡出。

## 参数如何配合 {#how-the-settings-work-together}

- 先找出各段通话（**Trigger** 及其两个控件），再给每段通话在前面加上开头音效、在后面加上结尾音效。开头和结尾音效可以随意组合。
- 通话是从刚进入 FX 链的音频里找出来的。所以放在 Radio Events 之前的 [Noise](#doc/guides/noise) 或 [Signal](#doc/guides/signal) 既不会盖住空隙，也不会制造假的空隙：噪声一直在响，但咔嗒声和提示音跟着原始音频的台词走。
- 使用 **Sample Boundaries** 时，开头音效的先后顺序是：**Start File**（在通话开始处结束）、**Intro Beep**（提前 20 ms 结束）、**PTT Press**（提前 0.12 s）、**Squelch In**（提前 0.09 s）。它们都不会比通话早 0.35 s 以上开始（更长的 Start File 会与人声重叠），也不会早于上一段通话的结束。
- 使用 **Speech Detection** 时，所有开头音效都从检测到的句子开头开始，因此会与这句话最开始的一瞬重叠；结尾音效则在最后一个响亮的瞬间之后再过 **Hold** 才开始。
- 结尾音效依次为：**Roger Beep**、**PTT Release**（10 ms 后）、**Squelch Tail**、**Courtesy**（0.35 s 后）、**End File**。
- **Level** 统一控制所有开头和结尾音效；**Roger Level** 在此基础上再单独调高或调低 Roger Beep。**Carrier** 有自己的电平。
- 结尾音效会自动帮你打开 **Extend**，但之后你可以再把它关掉。

## 影视用法 {#cinematic-uses}

- 对讲机：**Walkie-Talkie** 预设（Device 类）：PTT Press、Beep Freq 为 1400 Hz 的 Generic Two-Tone、PTT Release、Squelch Tail，以及 -46 dB 的载波。
- CB 电台里的卡车司机：**CB Radio** 预设用的是 **President Lincoln** 的 Roger Beep。换一款电台试试，再用 **Roger Pitch** 和 **Roger Length** 调出你自己的味道。
- 警方调度：**Police Radio**（PTT Press、PTT Release、Squelch Tail，无提示音，发话时带一层轻微的嘶声：**Carrier** -44 dB）；**Police Radio in Office** 再加上一个房间。
- 军用：**Military Radio**（PTT Press、Squelch In、PTT Release）。飞行员或宇航员：**Helmet Comms**（Intro Beep 和 Beep Freq 为 1010 Hz 的 Generic Two-Tone，没有咔嗒声）。
- 中继台或业余无线电：**Repeater Courtesy Tone**（Squelch Tail，然后是礼貌音）。
- 信号不好：**Walkie Bad Reception**（Radio Events 之前有 Signal 的衰落和断续，载波 -36 dB）。
- 专属音效：**Custom Start and End**，然后从你的 input 文件夹中选择 **Start File** 和 **End File**。

## 局限 {#limitations}

- 实时试听时，效果会提前读取 0.35 s 的声音，好让开头音效像运行时一样出现在人声之前：按下 Play 后，你要过 0.35 s 才听到声音（同一条效果链里有两个 Radio Events 时是 0.7 s）。播放头显示的就是你听到的位置；开启 **Loop** 时，要等结尾音效播完，下一遍才会开始。
- 如果音频在最后一句台词之后立刻结束，它的结尾音效需要 **Extend** 才能完整播出。在 Voice Changer 中，送去变声的人声保持原有长度（超出结尾的音效在那里会被淡出）；该分区自己的输出和播放则保留完整的尾音。
- **Sample Boundaries** 需要真正的数字静音（不高于 **Silence**，且长于 **Min Gap**）。台词之间有房间底噪的录音会被当作一整段通话：请改用 **Speech Detection**，或把它切成区域。
- CB 电台的 Roger Beep 是根据对录音音高和音量的分析重新合成的：接近原声，但不是录音本身（NexusTools 不附带任何录音）。
- **Start File** 或 **End File** 必须是 ComfyUI 的 input 文件夹中的文件。文件缺失时，运行会报错停止。实时试听时由浏览器加载，加载完成后才能听到。
