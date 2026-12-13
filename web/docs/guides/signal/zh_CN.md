# Signal 信号 {#signal}

Signal 破坏的是传输本身：人声断断续续、忽强忽弱、丢包、在数字故障中卡顿、彻底中断，或者像收音机正在调台那样从噪声中慢慢浮现。

在 **FX Loader - NexusTools** 中，打开 **FX** 标签页（或在搜索框中输入名称），点击 **Signal**，它就会被添加到 **CHAIN** 的末尾。Transmission 类预设和若干 Device 类预设已经用到它（**Presets** 标签页，[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有；一边调一边就能实时听到。点击 FX 标签页中它所在行的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 信号不好的无线电或电话通话：短暂断续、缓慢的衰落、丢包。
- 数字故障：卡顿和刺耳的爆音，视频通话断断续续。
- 剧情节点：信号在某个准确的时间点丢失，或者在调台时人声从噪声中浮现出来。
- 设备切掉的低频和高频、失真和 lo-fi 质感：请用 [Device](#doc/guides/device)。静电噪声、嘶声或嗡声：用 [Noise](#doc/guides/noise)。传输结束时的静噪（squelch）和通话结束提示音（roger beep）：用 [Radio Events](#doc/guides/radio_events)。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是 Signal 在各个出厂预设中的设置，以对应的预设命名（CB Radio、Military Radio、Aircraft Radio、Mobile Phone、Speakerphone、AM Radio、Dropout、Signal Fading、Radio Tuning、Digital Glitch、Packet Loss、Codec Degradation、Bad Reception、Bad Reception 2、Signal Lost），最后是你自己的预设。动过任一控件后，配置名称后面会加上 "· Modified"。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。
- **Type**（类型；默认 Dropout）：传输出了什么问题。所选 Type 用不到的控件会变灰（数值保留）。
- **Dropout**（Rate、Length、Depth、Seed）：声音随机地短暂消失：平均每秒 **Rate** 次，每次持续 **Length**，电平下降 **Depth**。
- **Fading**（Rate、Depth、Seed）：电平缓慢而平滑地漂移，就像收听遥远的中波（AM）或短波电台。每秒 **Rate** 个新电平，每个都是 0 dB 至负 **Depth** 之间的随机值。
- **Packet Loss**（Length、Loss、Seed）：手机或网络通话那种断断续续、带机器人味的破碎声。这类通话把人声切成一小段一小段（数据包）发送，这里每段长 **Length**；其中一些会丢失。丢失的数据包由前一个数据包以一半电平（低 6 dB）顶替；连续丢失的第二个数据包则是无声。
- **Glitch**（Rate、Length、Seed）：平均每秒 **Rate** 次，一段长 **Length** 的声音出现卡顿：它的前四分之一重复四次，带着粗糙、刺耳的颗粒感。
- **Signal Lost**（At、Seed）：在 **At** 之前的 0.8 s 内，越来越多 30 ms 长的声音碎片消失；从 **At** 到结尾完全无声。
- **Radio Tuning**（At、Noise、Seed）：从一开始，人声很单薄（只有 700 Hz 至 2.2 kHz），压在静电噪声和一个音高逐渐下滑的啸叫声底下，电平为 **Noise**；然后平滑地变清晰，到 **At** 时完全干净。静电噪声和啸叫与 [Noise](#doc/guides/noise#limitations) 一样跟随通道条的区域。
- **Rate**（速率；每秒 0.05 至 10 次；默认 0.5/s；Dropout、Fading、Glitch）：发生得有多频繁。**调高**：断续或卡顿更频繁，衰落更快、更不稳。**调低**：偶尔发生，缓慢漂移。
- **Length**（长度；5 至 1000 ms；默认 80 ms；Dropout、Packet Loss、Glitch）：一次断续、一个数据包或一次卡顿持续多久。20 ms 是典型的语音数据包；50 至 200 ms 会产生明显可闻的空洞或卡顿。
- **Depth**（深度；0 至 90 dB；默认 60 dB；Dropout、Fading）：电平下降多少。60 dB 及以上：声音完全消失。3 至 6 dB：轻微的晃动；12 至 20 dB：明显不稳定的信号。
- **Loss**（丢包率；0 至 50 %；默认 5 %；仅 Packet Loss）：丢失多少数据包。一个数据包丢失后，下一个也常常跟着丢，所以总丢失量会略多一些（设为 5 % 时约 7 %，10 % 时约 14 %）。1 至 3 %：偶尔卡一下；10 % 及以上：通话断断续续。
- **At**（时间点；0 至 600 s；默认 3.5 s；Signal Lost、Radio Tuning）：信号消失、或收音机调准的时刻，以从通道条时间线起点算起的秒数表示。
- **Noise**（噪声；-60 至 0 dB；默认 -20 dB；仅 Radio Tuning）：啸叫声和静电噪声的电平。**调低**：人声更早、更干净地出现。
- **Seed**（种子；0 至 9999；默认 1；所有 Type）：播放哪一种随机图样：断续落在哪里、丢失哪些数据包、衰落曲线、静电噪声。同一个 Seed 总是给出完全相同的图样；换一个 Seed，就得到另一种同样随机的图样。

## 参数如何配合 {#how-the-settings-work-together}

- Rate 和 Length 一起决定受影响的比例：Dropout 和 Glitch 大约影响 Rate × Length 的时间（0.5/s × 80 ms = 4 % 的时间）。当 Rate × Length 达到 1 时，每一段都会受影响。
- Dropout 和 Signal Lost 在边缘有 3 ms 的渐变，所以不会产生咔嗒声。Packet Loss 和 Glitch 是瞬间切换的，边缘可能出现咔嗒声，就像真实的数字错误一样。
- Packet Loss 重复的是紧挨在前面的内容：在拖长的元音上听起来很平滑，在说话时则听起来像机器人。
- 把 Signal 放在 [Device](#doc/guides/device) 之后，让空洞切断设备的声音；如果静电噪声要在空洞中继续，就把它放在 [Noise](#doc/guides/noise) 之前（Bad Reception 预设：Device、两个 Signal，然后是 Noise）。
- 可以叠加多个 Signal 效果（Fading 加 Dropout）。两个 Type 相同、Seed 也相同的 Signal 会在同样的时刻起作用：请给它们不同的 Seed。

## 影视用法 {#cinematic-uses}

- 遥远的电台：**Signal Fading** 配置（Fading，0.35/s，18 dB），或用 **AM Radio**（0.25/s，3 dB）做轻微的漂移。
- 处在通信距离边缘的对讲机：**Bad Reception**（Fading 12 dB）加上 **Bad Reception 2**（Dropout，60 ms，40 dB）。
- 断断续续的视频通话或手机通话：**Packet Loss**（20 ms，12 %）；偶尔卡一下则用 **Mobile Phone**（3 %）。
- 被破坏的传输：**Digital Glitch**（1.5/s，140 ms）。
- 信号在关键时刻中断：**Signal Lost**（At 3.2 s），再加上 [Noise](#doc/guides/noise) 的静电噪声，在中断之后继续响着。
- 在调谐盘上找到的人声：**Radio Tuning**（At 1.8 s）。

## 局限 {#limitations}

- 它模仿的是传输出故障时你听到的声音；并不模拟真实的网络或真实的电话编解码器。
- 各种图样都从通道条所处理音频的起点（即它的时间线）开始计算，而不是从播放开始的位置算起：每次运行、每次 Continue、实时播放时每次跳到别的位置，同一时刻得到的结果都完全相同。
- 它不增加延迟，也没有尾音；实时听到的声音与运行结果相同。
