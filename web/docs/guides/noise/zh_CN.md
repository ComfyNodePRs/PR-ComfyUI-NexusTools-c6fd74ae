# Noise 噪声 {#noise}

Noise 在输入之上叠加一段它自己生成的声音：无线电静电噪声、磁带嘶声、黑胶噼啪声、交流电源嗡声、手机的干扰杂音、啸叫、一声持续的鸣音，或低沉的引擎隆隆声。它从不去除噪声。

在 **FX Loader - NexusTools** 中，打开 **FX** 标签页（或在搜索框中输入名称），点击 **Noise**，它就会被添加到 **CHAIN** 的末尾。许多出厂预设已经用到它，常常用两三次（**Presets** 标签页，[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有；一边调一边就能实时听到。点击 FX 标签页中它所在行的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 传输或老式介质的底噪：收音机里的静电噪声，磁带或 FM 广播的嘶声，唱片或老式电话线路的噼啪声。
- 电气故障：交流嗡声，手机靠近音箱时发出的“哒哒”杂音，扩声系统的啸叫。
- 主观听感：爆炸后的耳鸣，表现听力受损的高频鸣音。
- 车辆或机舱的背景底噪：Rumble。
- 要去除录音里的噪声：请改用 [Gate / Expander](#doc/guides/gate_expander)。断续或渐渐消失的信号：用 [Signal](#doc/guides/signal)。静噪（squelch）噪声和通话结束提示音（roger beep）：用 [Radio Events](#doc/guides/radio_events)。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是 Noise 在各个出厂预设中的设置，以对应的预设命名，一个预设用了多次时加上编号（CB Radio、CB Radio 2、CB Radio 3、Static、Crackle、Interference、Electrical Hum、Feedback、Tinnitus、Vinyl、Vinyl 2 ... 共 39 个），最后是你自己的预设。动过任一控件后，配置名称后面会加上 "· Modified"。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。
- **Type**（类型；默认 Static）：叠加什么声音。所选 Type 用不到的控件会变灰（数值保留）。
- **Static**：无线电静电噪声，300 Hz 至 **Color** 之间的“沙沙”声。
- **Hiss**：2.5 至 12 kHz 之间明亮的嘶声（磁带、FM、空线路）。
- **Crackle**：随机的咔嗒声和噼啪声，每秒 **Density** 次（唱片、老式电话线路）。
- **Hum**：交流电源嗡声，一个位于 **Freq** 的低音再加上五个更高的泛音（欧洲为 50 Hz，北美为 60 Hz；飞机上为 400 Hz）。
- **Interference**：老式（GSM）手机在附近音箱里引起的 217 Hz 杂音，以 0.7 s 为一格随机开关。
- **Feedback**：位于 **Freq** 的啸叫，带一点轻微的晃动，输入响于 **Threshold** 时逐渐增强。
- **Tone**：位于 **Freq** 的纯音（正弦波），持续不变或逐渐减弱（**Fade**）：耳鸣、测试音、电视的行频啸叫。
- **Rumble**：20 至 90 Hz 之间低沉、缓慢起伏的隆隆声（引擎、机舱、吹到话筒上的风）。
- **Level**（电平；-90 至 0 dBFS；默认 -40 dB）：叠加声音的电平，与输入电平无关。dBFS 从 0 往下计，0 是数字音频能容纳的最高电平。Level 指噪声的平均响度（RMS 电平）；对 Crackle 和 Feedback 来说则是峰值。**调高**：噪声更多。对白下面的底噪通常在 -60 至 -40 dB 之间；噼啪声的峰值在 -26 至 -14 dB 之间。
- **Color**（音色；500 Hz 至 16 kHz；默认 6 kHz；仅 Static）：Static 的最高频率。**调低**：更暗、更圆润，像 AM 广播或廉价收音机。**调高**：更亮、更刺耳。
- **Freq**（Frequency，频率；20 Hz 至 20 kHz；默认 50 Hz；Hum、Feedback 和 Tone）：Hum 的电源频率，或啸叫、鸣音的音高。Feedback 通常在 2 至 4 kHz 之间；耳鸣在 4 至 8 kHz 之间。
- **Density**（密度；每秒 0.1 至 100 次；默认 10/s；仅 Crackle）：每秒多少次咔嗒声。**调低**：稀疏的噼啪声。**调高**：密集的、像油锅里煎炸一样的噼啪声。
- **Follow**（跟随；0 至 100 %；默认 0 %；除 Feedback 外的所有 Type）：噪声在多大程度上只在输入高于 **Threshold** 时出现。0 %：始终都有，停顿处也有。100 %：只在声音底下出现，停顿处安静（就像随传输一起来的噪声）。
- **Threshold**（阈值；-80 至 0 dB；默认 -45 dB；用于 Feedback，或在 Follow 大于 0 % 时显示）：配合 Follow 时，它是被算作“有声音”的输入电平。配合 Feedback 时，它是啸叫开始出现的输入电平；高出约 12 dB 时啸叫达到完整的 Level。**调低**：在更轻的字上噪声就会出现，或啸叫就会开始。
- **Fade**（渐弱；Off，0.05 至 60 s；默认 Off；仅 Tone）：鸣音从通道条时间线的起点开始渐弱；经过 Fade 秒后大约低 9 dB，之后继续减弱。Off：保持不变。
- **Seed**（种子；0 至 9999；默认 1；Static、Hiss、Crackle、Interference 和 Rumble）：播放哪一种随机图样（对 Interference 来说，只决定它的开关节奏）。同一个 Seed 总是给出完全相同的噪声；换一个 Seed，就得到同类型、同样随机的另一种图样。Hum、Feedback 和 Tone 不是随机的，没有 Seed。

## 参数如何配合 {#how-the-settings-work-together}

- Noise 是叠加到输入上的，而不是处理输入：输入原样通过，叠加的声音有它自己固定的电平。要降低噪声，请用 **Level**，而不是通道条的推子（那样人声也会一起变轻）。
- 它在效果链中的位置很关键。放在 [Device](#doc/guides/device) 之后，噪声保留完整的频带，就像线路上的噪声。放在 Device 之前，它会和人声一起被滤波、被失真，就像被话筒拾进去的房间噪声（Aircraft Radio 预设就把它的 Rumble 放在 Device 之前）。
- 可以叠加多个 Noise 效果（静电噪声加噼啪声再加嗡声）。两个 Type 相同、Seed 也相同的 Noise 会播放完全相同的噪声：请给它们不同的 Seed。
- 在立体声轨道上，Static、Hiss、Crackle 和 Rumble 在每个声道里都不一样（宽阔的噪声）；Hum、Interference 和 Tone 在两个声道里相同。

## 影视用法 {#cinematic-uses}

- CB 电台：**CB Radio** 预设在一个 [Device](#doc/guides/device) 之后叠加了 Static（-40 dB，Color 4 kHz）、Crackle（-24 dB，6/s）和一个微弱的 1.65 kHz Tone。
- 老唱片：**Vinyl**（Crackle -22 dB）和 **Vinyl 2**（Hiss -60 dB）；**Gramophone** 的噼啪声更密（14/s，-16 dB）。
- 开会时手机干扰音箱的杂音：**Interference** 配置（-36 dB）。
- 演讲时话筒啸叫：**Feedback**（2.6 kHz，Threshold -35 dB，Level -24 dB）：啸叫出现在最响的字上。
- 爆炸之后：**Tinnitus**（Tone 6.8 kHz，-28 dB，Fade 4 s），再用 [Tone](#doc/guides/tone) 让人声变闷。
- 汽车或飞机里：Rumble，比如 **Car Interior**（-48 dB）或 **Aircraft Cabin**（-40 dB）。
- 老电视：**Vintage TV**（60 Hz Hum）和 **Vintage TV 2**（15.734 kHz 的 Tone，即 NTSC 电视机的行频啸叫）。

## 局限 {#limitations}

- 噪声是生成的，不是录制的：它是可信的质感，而不是真实设备的实地录音。
- Feedback 是合成的啸叫：它跟随输入电平，而且从不超过它的 Level，所以不会像话筒和音箱之间真实的啸叫那样失控。
- 各种图样和 Tone 的 Fade 都从通道条所处理音频的起点（即它的时间线）开始计算，而不是从播放开始的位置算起：每次运行、每次 Continue、实时播放时每次跳到别的位置，同一时刻听到的噪声都完全相同。
- 噪声跟随通道条的区域，而不是音频的电平：它在每个区域内全程播放（区域内的静音也包括在内），没有区域时在整个通道条上播放，即使通道条是静音的；在区域之外以及通道条音频结束处停止，而混响尾音照常延续。它自己不加尾音，也不增加延迟。
