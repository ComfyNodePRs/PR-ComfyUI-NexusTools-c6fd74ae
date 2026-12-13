# Gate / Expander 噪声门 / 扩展器 {#gate-expander}

Gate / Expander（噪声门 / 扩展器）把安静的部分压低：句子之间的背景噪声、呼吸声、房间声。声音低于 **Threshold**（阈值）时，会被进一步压低；回到阈值以上时，原样通过。**Ratio** 较低时，它是一个温和的扩展器，只把停顿压低一些；Ratio 和 **Range** 都调高时，它就成了噪声门，让停顿完全安静下来。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Gate / Expander**，它就会被添加到 **CHAIN** 的末尾。[预设目录](#doc/guides/fx_catalogue)中的出厂预设都没有用到它。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 录音里带有嘶声、交流嗡声或房间噪声：句子之间的停顿会变得更安静，甚至完全无声。
- 台词之间的换气声和小杂音，想让它们轻一些，但不要完全消失（用 Range 较小的扩展器）。
- 放在 [Compressor](#doc/guides/compressor) 之前，否则压缩器会在停顿处把背景噪声抬上来。
- 不适合处理压在人声底下的噪声：它只在声音低于 Threshold 时起作用，说话时的噪声依然存在。也不适合处理喷麦：那要用 [De-Plosive](#doc/guides/de_plosive)。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Gate / Expander 标签页，Voice Gate 配置](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile**：出厂配置 **Expander**、**Voice Gate**（默认）和 **Hard Gate**，之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Thresh.**（Threshold，阈值；-80 至 0 dB，步进 0.5 dB；默认 -40 dB）：低于这个电平的声音会被压低。把它设在停顿中的噪声之上、最轻的字之下。**调高**：切掉的更多，连字尾的轻声也会被切。**调低**：只处理最安静的噪声。
- **Ratio**（比率；1:1 至 20:1，5:1 以下步进 0.1，之后步进 0.5；默认 6:1）：低于 Threshold 的声音被压得多狠。2:1 时，比 Threshold 低 1 dB 的声音，输出时比它低 2 dB；20:1 时几乎被切断。**调高**：硬噪声门。**调低**：温和、自然的扩展器。1:1 不做任何改变。
- **Range**（范围；0 至 80 dB，步进 0.5 dB；默认 40 dB）：最多把声音压低多少。**减小**：保留一部分背景声，更自然。**加大**：停顿变得完全无声。0 dB 不做任何改变。
- **Attack**（起音；0.1 至 100 ms；默认 5 ms）：声音回到 Threshold 以上时，门多快打开。**缩短**：保住每个字的开头，但硬噪声门可能产生咔嗒声。**加长**：更柔和，但每个字的最初一瞬会被淡入。
- **Hold**（保持；0 至 500 ms，100 以下步进 1 ms，之后步进 5；默认 50 ms）：声音降到 Threshold 以下后，门保持打开多久。**加长**：能衔接短暂的间隙，保住字尾。**缩短**：门关得更早；遇到在 Threshold 附近徘徊的人声，门可能快速反复开合（chatter，俗称“门抖”）。
- **Release**（释放；10 至 2000 ms；默认 150 ms）：Hold 结束后，门多快关上。**缩短**：更干脆，但字尾和房间的余音会被切掉。**加长**：自然地淡入停顿。

| Profile | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## 参数如何配合 {#how-the-settings-work-together}

- Threshold 决定它**何时**起作用；Ratio 和 Range 决定压**多少**：声音低于 Threshold 越多、Ratio 越高，被压得越多，但永远不会超过 Range。
- 时间上：声音一重新升高，门就按 Attack 打开；声音回落后，先等待 Hold，再按 Release 关上。每次声音重新升高，Hold 都会重新计时。
- 在效果链中，把它放在会抬高安静声音的效果（[Compressor](#doc/guides/compressor)、[Saturation / Distortion](#doc/guides/saturation)）之前，也放在混响或回声之前，以免它们的尾音被切掉。

## 影视用法 {#cinematic-uses}

- 清理在嘈杂房间里录的对白：先用 **Voice Gate**，再降低 Threshold，直到最轻的字也能把门打开。
- 台词之间要有“录音棚”般干净利落的安静（电台主持人、游戏解说）：用 **Hard Gate**；如果字尾被切掉，就把 Hold 加长。
- 保留房间的生气，只是让它安静一些：用 **Expander**（2:1，18 dB Range），背景声被压低而不是被去掉。

## 局限 {#limitations}

- 立体声轨道的两个声道按较响的那一个同时开门、关门。
- 它对到来的声音即时反应，不做前瞻：不增加任何延迟，但从很深的停顿中开始的字，会在 Attack 时间内被淡入。
- 它只认电平，不认声音是什么：高于 Threshold 的响亮噪声会把门打开，低于 Threshold 的轻声字会被压低。如果字尾的轻声被切掉，请降低 Threshold，或加长 Hold 和 Release。
