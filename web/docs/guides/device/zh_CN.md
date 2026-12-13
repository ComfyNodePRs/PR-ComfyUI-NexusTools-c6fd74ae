# Device 设备模拟 {#device}

Device 让声音听起来像是从喇叭或某台机器里发出来的：对讲机、电话、扩音器、电视、笔记本电脑、留声机。它只保留设备能还原的那部分声音（没有深沉的低音，也没有明亮的高音），加上机壳的共鸣、设备自身的压缩和失真，还可以按需加入数字劣化。电影声音剪辑师把这种处理叫作 “futz”（把声音“做脏”成设备音）。

在 **FX Loader - NexusTools** 中，打开 **FX** 标签页（或在搜索框中输入名称），点击 **Device**，它就会被添加到 **CHAIN** 的末尾。它是 Device 类预设以及许多其他预设的基础（**Presets** 标签页，[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有；一边调一边就能实时听到。点击 FX 标签页中它所在行的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 画面中通过电话、无线电、门禁对讲、扩声系统或电视传出的人声。
- Lo-fi 或数字质感：降低采样率或位深、电话编码、硬削波。
- 创意角色（机器人、仿生人、回忆）：Creative 预设会轻度使用它。
- 线路上的静电噪声、交流嗡声或噼啪声：加上 [Noise](#doc/guides/noise)。断续、信号衰落或丢包：加上 [Signal](#doc/guides/signal)。按键通话（PTT）的咔嗒声和通话结束提示音（roger beep）：用 [Radio Events](#doc/guides/radio_events)。
- 墙后或门后的人声：请用 [Perspective](#doc/guides/perspective)。简单的音色校正：用 [Tone](#doc/guides/tone)。只要温暖的饱和感：用 [Saturation / Distortion](#doc/guides/saturation)。

## 参数 {#settings}

在 Mixer 和 Voice Changer 的 FX 区域中，**Simple** 只显示主要参数（**Low Cut**、**High Cut**、**Res. Freq**、**Res. Gain**、**Squash**、**Drive**、**Output**），**Advanced** 显示全部参数。被隐藏的参数保留其数值，并继续生效（参见 [FX 控件](#doc/nodes/NexusTools_Mixer#fx-controls)）。

- **Profile**：先是 **Default**，然后是 Device 在各个出厂预设中的设置，以对应的预设命名（Walkie-Talkie、CB Radio、Police Radio、Military Radio、Vintage Telephone、Mobile Phone、Megaphone、AM Radio、FM Radio、Laptop、Gramophone、Codec Degradation、Clipping、Underwater、Robot、Cyborg ... 共 35 个），最后是你自己的预设。动过任一控件后，配置名称后面会加上 "· Modified"。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。
- **Mono**（Off / On；默认 Off）：把两个声道混成一个，就像只有一只喇叭在发声。立体声轨道仍是立体声，只是两个声道里的声音相同；声像偏向一侧的声音会轻 6 dB。
- **Low Cut**（低切；Off，1 Hz 至 2 kHz；默认 300 Hz）：设备能还原的最低频率，低于它的声音被切掉。**调高**：设备更小、声音更单薄（小喇叭大约从 300 至 600 Hz 起）。**调低**：更大的音箱。
- **High Cut**（高切；Off，1 Hz 至 20 kHz；默认 3.4 kHz）：设备能还原的最高频率，高于它的声音被切掉。**调低**：更暗、更闷（电话大约止于 3 至 3.4 kHz，AM 广播止于 4.5 kHz）。**调高**：更清晰、更现代。
- **Slope**（斜率；12 dB/oct 或 24 dB/oct；默认 24 dB/oct；只在 Low Cut 或 High Cut 开启时可用）：切点之外的声音衰减得有多陡（单位为 dB/倍频程）。24 dB/oct 更陡，更像真实的小喇叭；12 dB/oct 更平缓。
- **Res. Freq**（Resonance frequency，共振频率；Off，1 Hz 至 8 kHz；默认 1.5 kHz）和 **Res. Gain**（Resonance gain，共振增益；-12 至 +18 dB；默认 +3 dB；在 Res. Freq 开启时可用）：喇叭或机壳在哪个频率上共鸣，以及共鸣有多强。**增益调高**：更有鼻音、更“喇叭味”、更有箱体感。1 kHz 左右：“纸板”般的鼻音；2 至 3 kHz：硬朗、刺耳的对讲机声。
- **Res. 2 Freq** / **Res. 2 Gain**（Off，1 Hz 至 8 kHz；-12 至 +18 dB；默认 Off / 0 dB；增益在 Res. 2 Freq 开启时可用）：第二个共振，用来模拟结构更复杂的机壳。
- **Res. Q**（0.3 至 10；默认 2；任一共振开启时可用）：共振有多窄；两个共振共用这一个设置。**调高**：窄而尖、带鸣响的峰。**调低**：宽泛的染色。
- **Squash**（压扁度；0 至 100 %；默认 40 %）：设备自身的压缩（无线电的自动增益、手机的信号处理）。**调高**：响的字和轻的字输出电平更接近；声音更密实，也会稍微变轻。0 %：不压缩。
- **Drive**（驱动；0 至 24 dB；默认 4 dB）：功放或喇叭的失真。**调高**：更粗糙、更破，也更响。0 dB：无失真。
- **Clip**（削波；Off，-40 至 -0.5 dB；默认 Off）：凡是高于这个电平的峰值都被削平（硬削波）。**调低**：更刺耳、带嗡嗡的破音、过载感更强，峰值也更轻。-6 dB 是声嘶力竭的扩音器，-18 dB 是严重过载的线路。
- **Rate**（采样率；Off，2 至 48 kHz；默认 Off）：数字设备的采样率，也就是它每秒测量声音的次数。**调低**：高频更少，并出现由原声中没有的音调构成的颗粒状、金属味的毛刺（即“混叠”，经典的“数码味”）。16 kHz：现代手机通话；8 kHz：老式数字无线电或电话线路。
- **Bits**（位数；Off，1 至 16 bits；默认 Off）：位深，也就是每次测量电平时记录得有多精细（16 bits 为 CD 音质）。**调低**：颗粒感和噪声更多，安静的部分尤其明显；8 bits 及以下就明显“碎”了。
- **µ-law**（Off / On；默认 Off）：数字电话线路使用的 8 位编码（µ-law，G.711 标准）。它会加上一层随人声起伏的细微颗粒；与 Bits 设为 8 相比，安静的部分保留更多细节。
- **Output**（输出；-24 至 +24 dB；默认 0 dB）：设备之后的增益，用来匹配电平。

## 参数如何配合 {#how-the-settings-work-together}

- 顺序是固定的：Mono、Low Cut / High Cut、两个共振、Squash、Drive、Clip、Rate、µ-law、Bits，最后 Output。
- 切频在失真之前：Drive 和 Clip 处理的是已经变薄的声音，就像真实的小喇叭一样。
- Squash 在 Drive 之前：它先拉平电平，所以响的字和轻的字上失真程度差不多。
- Squash 不会把电平补回来，而 Drive 会改变电平：请用 **Output** 校正，或者像出厂预设那样在它后面放一个 [Gain](#doc/guides/gain)（这些预设的最后一个效果就是 Gain）。
- Rate 还会切掉降低后采样率约 45 % 以上的全部内容；设置了 Rate 时，只有 High Cut 比这个频率更低才起作用。
- Mono 为 Off，两个切频和两个共振都为 Off，Squash、Drive、Clip、Rate 和 Bits 都为 Off 或 0，且 µ-law 为 Off 时，声音保持原样。

## 影视用法 {#cinematic-uses}

- 对讲机：**Walkie-Talkie** 配置（Mono，500 Hz 至 3 kHz，共振在 2.3 kHz 和 1 kHz，Squash 60 %，Drive 10 dB），再用 [Radio Events](#doc/guides/radio_events) 加上咔嗒声和静噪（squelch）。
- 固定电话通话：**Vintage Telephone**（400 Hz 至 3 kHz，两个共振，Drive 10 dB）；数字线路则用 **Codec Degradation**（200 Hz 至 3.6 kHz，Rate 8 kHz，µ-law）。
- 手机：**Mobile Phone**（100 Hz 至 7 kHz，Rate 16 kHz），配合 [Signal](#doc/guides/signal) 的 Packet Loss。
- 扩音器：**Megaphone**（600 Hz 至 4.5 kHz，强烈的共振，Drive 16 dB，Clip -6 dB），后面接一个大的 [Space](#doc/guides/space)。
- 老式收音机：**AM Radio**（120 Hz 至 4.5 kHz，Squash 70 %），配合 [Noise](#doc/guides/noise) 的 Static 和 Signal 的轻度 Fading。
- 数字机器人：**Android**（Rate 16 kHz，Bits 10）或 **Cyborg**（Bits 8，Drive 4 dB）。

## 局限 {#limitations}

- 它模仿的是设备听起来的样子；并不复现真实的电话编解码器（数字线路所用的编码），也不是真实喇叭的录音。
- Rate 带来的毛刺是有意为之：降低采样率之前不会先滤掉高频，而一个干净的转换器会这样做。
- 它不增加延迟，也没有尾音；实时听到的声音与运行结果相同。
