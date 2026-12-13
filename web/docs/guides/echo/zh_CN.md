# Echo 回声 {#echo}

Echo 在一段延迟之后重复声音，每次重复都比上一次更轻、更暗：墙面弹回的一声短回声、峡谷、体育场里的广播、梦里的人声。延迟非常短时，这些重复会融成一种金属味、像机器人一样的鸣响。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Echo**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中有好几个出厂预设已经包含它（见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 让人声或声音清楚地一遍遍重复：山里的呼喊、体育场的广播、梦里的声音。
- 短促的拍打回声（slap-back：只重复一次，80 至 150 ms），让人声更厚，或暗示附近有一面硬墙。
- 机器人或机器的声音：10 至 20 ms 的延迟配合较高的 **Feedback**，人声会在一个固定的金属音高上鸣响。
- 不适合房间的声音：那要用 [Space](#doc/guides/space)（它的 **Canyon Echo** 和 **Hall** 配置也能用房间模型做出自然的回声）。不适合声音之前的涌起：那要用 [Reverse Reverb](#doc/guides/reverse_reverb)。不适合合唱（chorus）或镶边（flanger）：那要用 [Modulation](#doc/guides/modulation)。

## 参数 {#settings}

- **Profile**：先是 **Default**，然后是以使用它的目录预设命名的配置（见下表），之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值存进 Profile 列表或文件；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Time**（延迟时间；1 至 2000 ms：20 ms 以内步进 0.5 ms，100 ms 以内步进 1 ms，500 ms 以内步进 5 ms，之后步进 10 ms；默认 350 ms）：声音与第一次重复之间、以及每两次重复之间的间隔。**加长**：地方更大、更远（300 至 600 ms：峡谷或体育场）。**缩短**：附近的一面墙（80 至 150 ms：拍打回声，快速的一次重复）。低于约 30 ms 时，就听不出一次次的重复了：它们融成一种金属鸣响，音高约为 1000 ÷ Time Hz（12 ms：约 83 Hz）。
- **Feedback**（反馈；0 至 95 %；默认 35 %）：每次重复有多少会作为下一次重复再回来。**0 %**：只重复一次。**调高**：重复次数更多，尾音更长（35 %、350 ms 时，大约 2.8 s 后重复下降 60 dB）。它永远不会失控：最大只到 95 %。
- **Damping**（阻尼；500 Hz 至 20 kHz；默认 4 kHz）：每次重复回来时，把高于这个频率的高频削弱一点。第一次重复保留完整的声音；之后每多重复一次，就再削弱一次，所以重复越来越暗，就像在真实的场所或磁带回声里那样。**调低**：重复更暗，很快变闷。**20 kHz**：每次重复都和第一次一样亮。
- **Ping-Pong**（**Off** / **On**；默认 **Off**）：重复在左右之间来回弹。**On**：两个声道混在一起成为第一次重复，出现在左边；第二次在右边，依此类推，原声则留在原位。只对立体声轨道起作用：在单声道轨道上会被忽略。
- **Wet**（湿声；-60 至 +12 dB，步进 0.5 dB；默认 -9 dB）：重复的电平。**Dry**（干声；-60 至 +12 dB；默认 0 dB）：原声的电平。台词背后不显眼的回声用 -18 至 -12 dB，明显的回声用 -8 dB。
- **Extend**（Extend Duration；**Off** / **On**；默认 **Off**）：音频结束时还在响的重复怎么处理。**Off**：时间线长度不变，被截断的尾音在 10 ms 内淡出。**On**：保留这些重复（直到低于 -96 dBFS，基本无声），音频变长，这只在 Mixer 轨道或 Master 上有效，因为那里的时间线可以变长；Voice Changer 的运行保持原有长度。实时试听时，重复还在响，播放就会继续。

| 配置 | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3.5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3.5 kHz | Off | -8 dB | 0 dB |

## 参数如何配合 {#how-the-settings-work-together}

- **Time** 决定间隔，**Feedback** 决定重复次数，**Damping** 决定它们失去高频的快慢，**Wet** 决定它们整体有多响。长 Time 配高 Feedback，尾音可以长达好几秒。
- **Damping** 从第二次重复才开始起作用：**Feedback** 为 0 % 时只有一次重复，Damping 也就不起作用。
- 响度：重复是叠加在原声上的。**Wet** 和 **Feedback** 都很高时，结果会更响；大多数出厂预设的最后一个效果是 [Gain](#doc/guides/gain)，用来把响度拉回来。
- Echo then Space（这个 Combination 预设）：重复也会带上房间感。只要两个效果中有一个打开了 **Extend**，整条链的尾音都会保留；全部关闭时，时间线长度不变。

## 影视用法 {#cinematic-uses}

- 普通回声：**Echo**（**Creative**：380 ms，40 %，3.5 kHz）。**Echo then Space**（**Combination**）在它后面再加一个房间，反馈也更多（50 %）。
- 体育场或车站广播：**PA System**（**Device**）把一个喇叭 [Device](#doc/guides/device) 放进一个大 [Space](#doc/guides/space)，再加一个微弱的 180 ms 回声（Wet -18 dB）。
- 机器人和机器：**Robot**（一个环形调制器，然后是 12 ms、反馈 55 % 的回声，做出金属嗡鸣，最后是一个 [Device](#doc/guides/device)）；**Cyborg**（在变调和环形调制器之后接一个 15 ms 的回声）。环形调制器是 [Modulation](#doc/guides/modulation) 的一种。
- 梦境与心声：**Dream**（450 ms，Wet -14 dB，后面接一个大厅），**Telepathy** 和 **Hallucination**（左右来回弹的 ping-pong 重复，绕着头部移动）。
- 附近墙面弹回的拍打回声：Time 100 至 120 ms，Feedback 0 至 10 %，Wet -12 dB。

## 局限 {#limitations}

- **Time** 以毫秒为单位，不跟节拍同步。重复是原声的精确拷贝（每次更暗一点）：没有磁带回声那种音高晃动；需要的话请加一个 [Modulation](#doc/guides/modulation)。
- **Damping** 很平缓（6 dB/倍频程）：即使设为 500 Hz，最初几次重复仍然相当亮。
- 实时试听时，拖动 **Time** 会清掉正在响的重复；运行时整段音频只用一个 Time。
