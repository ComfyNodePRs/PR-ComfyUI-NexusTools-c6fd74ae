# Tone 音色 {#tone}

Tone 是一个专为人声准备的快速音色调整工具：去掉低频隆隆声，增加厚度或空气感，清理“箱子味”般的闷浊，让人声更靠前。它有自己的一套滤波器，从不改动通道条的 [EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx)。

在 **FX Loader - NexusTools** 中，打开 **FX** 标签页（或在搜索框中输入名称），点击 **Tone**，它就会被添加到 **CHAIN** 的末尾。许多出厂预设已经用到它（**Presets** 标签页，[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有；一边调一边就能实时听到。点击 FX 标签页中它所在行的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 压缩之前清理对白：用 Low Cut 去掉隆隆声和手持噪声，再稍微减一点 Mud，让人声更清楚。
- 广播腔或预告片腔：多加一些 Warmth 和 Presence，再加一点 Air。
- 发闷、发暗的角色声音（梦境、内心独白、听力受损）：调低 Air 和 Presence。
- 要在你指定的频率上做精确校正：请改用通道条的 EQ；Tone 的频率是固定的。
- 电话、收音机或喇叭的声音：请用 [Device](#doc/guides/device)，它同样会切掉低频和高频，还会加上设备的共振和失真。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是 Tone 在各个出厂预设中的设置，以对应的预设命名（Behind Glass、Through Mask、Ghost、Demon、Android、Monster、Inner Voice、Dream、Telepathy、Anonymous、Slow Motion、Hearing Loss、Clean Dialogue、Cinema Dialogue、Advertising、Movie Trailer、Documentary、Voice Over、Radio Announcer、News Broadcast、Street Interview、Podcast、ASMR、Analog Tape、Vinyl），最后是你自己的预设。动过任一控件后，配置名称后面会加上 "· Modified"。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。Default 并不是中性的：Low Cut 80 Hz、Warmth +2 dB、Mud 0 dB、Presence +3 dB、Air +2 dB、Output 0 dB。
- **Low Cut**（低切；Off，1 Hz 至 1 kHz；默认 80 Hz）：把低于这个频率的声音逐渐切掉（每倍频程 12 dB：频率减半处轻 12 dB）。**调高**：更单薄，隆隆声和轰鸣更少；高于 300 Hz 时，人声会变得又小又细，像电话里的声音。**调低** / Off：保留完整的低频。对白通常用 60 至 120 Hz。
- **Warmth**（温暖度；-12 至 +12 dB；默认 +2 dB）：提升或衰减约 150 Hz 以下的全部声音（“低架”滤波）。**调高**：更饱满、更低沉、更近（“电台嗓”）。**调低**：更轻、更薄。
- **Mud**（浑浊度；-12 至 +12 dB；默认 0 dB）：提升或衰减以 350 Hz 为中心的一段频带（“钟形”滤波：在该频率作用最强，向两边逐渐减弱）。**调低**（负值）：更清晰，少了箱子味或“纸板味”。**调高**：更厚、更闷。-2 至 -3 dB 是常见的对白清理设置。
- **Presence**（临场感；-12 至 +12 dB；默认 +3 dB）：以 4 kHz 为中心的钟形滤波，这是语音最容易听清的频段。**调高**：更靠前、更容易听懂，推得太多会刺耳。**调低**：更靠后、更柔和、更暗淡。
- **Air**（空气感；-12 至 +12 dB；默认 +2 dB）：提升或衰减约 11 kHz 以上的全部声音（“高架”滤波）。**调高**：更明亮、气声更多、更通透。**调低**：更暗、更闷、更有年代感。
- **Output**（输出；-24 至 +24 dB；默认 0 dB）：音色调整之后的增益。提升会让声音变响：把 Output 降低大约你提升的量，就能回到原来的电平。

## 参数如何配合 {#how-the-settings-work-together}

- 顺序是固定的：先 Low Cut，然后 Warmth、Mud、Presence、Air，最后 Output。每个频段只作用于自己的频率区域，因此彼此几乎不干扰。
- Low Cut 为 Off、所有增益都为 0 dB 时，声音保持原样。
- 提升也会把后面的效果推得更狠：压缩器压得更多，限制器抓到的峰值更多。
- 在 Processing 预设中，Tone 排在最前面，位于压缩器和限制器之前：这样压缩器处理的就是已经调好音色的人声。

## 影视用法 {#cinematic-uses}

- 干净的对白：**Clean Dialogue** 配置（Low Cut 80 Hz、Mud -2 dB、Presence +1.5 dB），想多一点分量和空气感就用 **Cinema Dialogue**。
- 预告片或电台播音员：**Movie Trailer** 或 **Radio Announcer**（Warmth +4 至 +6 dB、Presence +2.5 至 +3 dB、Air +2 dB），后面再接压缩器。
- 私密的人声：**ASMR**（Low Cut 40 Hz、Warmth +4 dB、Air +5 dB）。
- 听觉变闷：**Hearing Loss**（Presence -6 dB、Air -12 dB），然后接 [Device](#doc/guides/device)，再用 [Noise](#doc/guides/noise) 加一个耳鸣音。
- 隔着窗户：在 [Perspective](#doc/guides/perspective) 之后用 **Behind Glass**（Low Cut 250 Hz）。

## 局限 {#limitations}

- 五个频率和 Low Cut 的斜率都是固定的：不能移动频段，也不能把它调窄或调宽。通道条的 EQ 可以做到。
- 无论声音响还是轻，它都用同样的方式调整全部声音：不能只在齿音（刺耳的 “s” 音）出现时才压制它，也不能去除噪声。
- 在低采样率的音频中（低于约 24 kHz），Air 会下移到采样率的 45 %，这是它在那里能达到的最高频率。
- 它不增加延迟，也没有尾音；实时听到的声音与运行结果相同。
