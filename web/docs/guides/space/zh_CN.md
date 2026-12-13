# Space 空间混响 {#space}

Space 把声音放进一个具体的地方：小房间、录音棚、大厅、大教堂、车里、隧道、森林或峡谷。你会听到两样东西：先是墙面对人声的回应（**早期反射**，声音从每个表面弹回来的第一批回声），然后是整个房间继续鸣响、慢慢消失（**晚期混响**）。混响是根据你描述的房间（大小、表面有多硬）计算出来的，而不是取自某个真实房间的录音。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Space**，它就会被添加到 **CHAIN** 的末尾。**Presets** 标签页中，凡是把人声放到某个地方的出厂预设，大多已经包含它（见[影视用法](#cinematic-uses)和[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 一段干声（近距离话筒录的、或生成的人声）要听起来像是在画面里那个房间录的：给它这个房间。
- 统一在不同地点录的人声：每条轨道用同一个 Space，就把它们放进了同一个房间。
- 大型或特殊的地方：教堂、洞穴、楼梯间、地下停车场、隧道、车内、头盔里、户外。
- 自然的峡谷回声，或在两面相距很远的墙之间来回弹的快速回声：房间模型就能做出来（见 **Hall** 和 **Canyon Echo** 配置）。
- 不适合按固定节奏重复的回声：那要用 [Echo](#doc/guides/echo)。不适合在台词之前涌起的混响：那要用 [Reverse Reverb](#doc/guides/reverse_reverb)。不适合把人声推远、放到门后或墙后：那要用 [Perspective](#doc/guides/perspective)（它的预设会在后面再加一个 Space）。

## 参数 {#settings}

在 Mixer 和 Voice Changer 的 FX 区域中，**Simple** 只显示主要参数（**Wet**、**Dry**、**Length**、**Width**、**Height**、**Decay**、**HF Decay**、**Extend**），**Advanced** 显示全部参数。被隐藏的参数保留其数值，并继续生效（参见 [FX 控件](#doc/nodes/NexusTools_Mixer#fx-controls)）。

- **Profile**：先是 **Default**，然后是每个给 Space 设了专门参数的目录预设所对应的配置，以该预设命名：**Speakerphone**、**Megaphone**、**PA System**、**Television**、**Recording Studio**、**Small Room**、**Living Room**、**Kitchen**、**Bathroom**、**Office**、**Corridor**、**Stairwell**、**Basement**、**Bunker**、**Warehouse**、**Theatre**、**Movie Theatre**、**Concert Hall**、**Hall**、**Church**、**Cathedral**、**Cave**、**Tunnel**、**Sewer**、**Parking Garage**、**Car Interior**、**Aircraft Cabin**、**Elevator**、**Forest**、**Open Field**、**City Street**、**Canyon**、**Canyon Echo**、**Underwater**、**Near**、**Distant**、**Very Distant**、**Behind Wall**、**Next Room**、**Outside Vehicle**、**Through Helmet**、**Reverb**、**Ghost**、**Demon**、**Monster**、**Inner Voice**、**Dream**、**Memory**、**Telepathy**、**Slow Motion**、**Movie Trailer**、**Police Radio in Office**、**Phone Call from Cathedral**（设置与前面某个预设相同的预设不会再多出一个配置）。之后是你自己保存的预设。动过任一控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值存进 Profile 列表或文件；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Wet**（湿声；-60 至 +12 dB，步进 0.5 dB；默认 -8 dB）：混响的电平。**调高**：声音更大、更远、更“糊”。**调低**：只隐约带出房间感。对白背后的自然房间用 -16 至 -10 dB，教堂或大教堂用 -6 至 -4 dB。
- **Dry**（干声；-60 至 +12 dB；默认 0 dB）：原声的电平。调低它，人声就离听众更远（**Distant** 配置：-6 dB；**Very Distant**：-12 dB）。-60 dB 时几乎只剩混响。
- **Low Cut**（低切；Off，或 1 至 1000 Hz；默认 80 Hz）：只切掉混响里低于这个频率的低音，从不碰干声（12 dB/倍频程的平缓滤波器）。**调高**：混响更轻、更干净，没有轰轰的低频。**Off**：保留房间的全部低频，可能听起来发闷发浊。
- **Length**、**Width**（0.3 至 500 m；默认 6 m 和 4.5 m）和 **Height**（0.3 至 300 m；默认 2.8 m）：房间的长、宽、高。它们决定早期反射什么时候到达：小房间的反射近而密（箱子味）；大房间的反射彼此拉开。又长又窄的形状就是走廊或隧道。混响持续多久由 **Decay** 决定，与尺寸无关。
- **Decay**（衰减；0.05 至 12 s；默认 0.5 s）：晚期混响消失所需的时间（中频下降 60 dB，基本就是听不见了；声学上叫 RT60，混响时间）。**加长**：地方更大、混响更多。车内约 0.1 s，客厅 0.45 s，录音棚 0.25 s，教堂 3.2 s，大教堂 6 s。
- **HF Decay**（高频衰减；10 至 150 %；默认 60 %）：高频持续多久，以 **Decay** 的百分比表示。**低于 100 %**：高频先消失，房间更暗、更柔和，像摆了家具的房间（大多数真实场所）。**高于 100 %**：明亮、坚硬的房间（瓷砖、玻璃）。它也会让早期反射变暗。**Underwater** 用的是 20 %。
- **LF Decay**（低频衰减；50 至 200 %；默认 110 %）：低频（约 400 Hz 以下）持续多久，以 **Decay** 的百分比表示。**高于 100 %**：房间更暖、低频更轰（石砌地下室、音乐厅）。**低于 100 %**：房间更单薄、更紧。
- **Pre-delay**（预延迟；0 至 200 ms；默认 0 ms）：原声与混响开始之间的空白。**加长**：即使混响很大，台词依然清楚地站在前面，空间也显得更大。大厅或教堂用 20 至 40 ms。
- **Early Time**（早期反射时长；10 至 2000 ms；默认 80 ms）：从原声开始算起，早期反射持续多久。更晚到达的反射被舍去：从这里往后只听得到晚期混响。**加长**：能分辨的反射更多，在非常大的地方甚至成为一个个分开的回声（**Canyon**：1500 ms；**Canyon Echo**：2000 ms）。
- **Early**（早期反射电平；-24 至 +12 dB；默认 0 dB）：早期反射相对于晚期混响的电平。**调高**：更近、箱子味更重、更像“真实的房间”。**调低**：混响更平滑、更远。
- **Late**（晚期混响电平；-40 至 +12 dB；默认 0 dB）：晚期混响相对于早期反射的电平。**调低**：只听到墙面的反射，没有房间的余响（户外，或分开的回声：**Hall** 和 **Canyon Echo** 配置用的是 -40 dB）。
- **Walls (L)**（0 至 99 %；默认 80 %）：长度方向两端的两面墙反射回多少声音。**Walls (W)**（0 至 99 %；默认 80 %）：两面侧墙。**Floor**（0 至 99 %；默认 75 %）：地板或地面。**Ceiling**（0 至 99 %；默认 80 %）：天花板。**调高**：坚硬的表面（混凝土、瓷砖、石头）：反射更强、更持久。**调低**：柔软或吸音的表面（窗帘、地毯）。**0 %**：那里没有表面，等于露天。
- **Stereo**（立体声；0 至 100 %；默认 70 %）：晚期混响在左右声道里差别有多大。**调高**：混响更宽地包围人声。**0 %**：两个声道的晚期混响相同，位于正中。只对立体声轨道起作用。
- **Seed**（种子；0 至 9999；默认 1）：同一种晚期混响的另一个变化（同样的房间、同样的衰减、换一种随机图样）。如果某个混响有一处鸣响或不均匀，换一个试试。早期反射不会改变。
- **Extend**（Extend Duration；**Off** / **On**；默认 **Off**）：音频结束时还在鸣响的混响怎么处理。**Off**：时间线长度不变，被截断的尾音在 10 ms 内淡出。**On**：保留尾音（直到低于 -96 dBFS，基本无声），音频变长，这只在 Mixer 轨道或 Master 上有效，因为那里的时间线可以变长；Voice Changer 的运行保持原有长度。实时试听时，尾音还在响，播放就会继续。

## 参数如何配合 {#how-the-settings-work-together}

- 混响分两部分。早期反射来自一个方盒形房间的模型：声音从六个表面弹回的每一次回声，都根据房间尺寸和每个表面的反射程度计算出来。**Length**、**Width**、**Height**、四个表面控件和 **Early Time** 决定它们的样子。晚期混响是一段密集、平滑的衰减：**Decay** 决定它的长度，**HF Decay** 和 **LF Decay** 分别改变高频和低频的衰减。尺寸和 Decay 互不相干：大房间配短 Decay、小房间配长 Decay，都可以。
- **Early** 和 **Late** 决定两部分之间的比例；**Wet** 决定整体电平。调好比例后，混响会被拉回到同样的总电平，所以把 Early 和 Late 同时调高同样的量，什么也不会变。所有表面都为 0 % 时没有早期反射，**Early** 也就不起作用。
- 声源和听者站在房间里的固定位置，靠近房间中部，离地面最多 1.6 m。你无法移动他们：要把人声推远，请调低 **Dry**，或在 Space 前面放一个 [Perspective](#doc/guides/perspective)。
- **Pre-delay** 把整个混响（早期和晚期）往后推。**Low Cut** 作用于整个混响，位于混响之后。
- 响度：干声和混响是叠加的。**Wet** 很高而 **Dry** 为 0 dB 时，结果会更响；大多数出厂预设的最后一个效果是 [Gain](#doc/guides/gain)，用来把响度拉回来。
- 一条链里有好几个带尾音的效果（例如先 Echo 后 Space）：只要其中一个打开了 **Extend**，整条链的尾音都会保留；全部关闭时，时间线长度不变。

## 影视用法 {#cinematic-uses}

- 对白背后的普通房间：**Small Room**（3.5 × 3 × 2.5 m，墙面 85 %，Decay 0.45 s，Wet -10 dB）、**Living Room**（5.5 × 4.5 × 2.6 m，Decay 0.45 s，Wet -12 dB）、**Office**、**Kitchen**、**Recording Studio**（Decay 0.25 s，Wet -16 dB）。
- 坚硬、回声重的房间：**Bathroom**（2.5 × 2 × 2.5 m，墙面 96 %，Decay 1.1 s，HF Decay 100 %）、**Bunker**、**Elevator**、**Stairwell**（高 14 m，Decay 2.6 s）。
- 大空间：**Church**（30 × 15 × 15 m，Decay 3.2 s，Pre-delay 20 ms，Wet -5 dB）、**Cathedral**（80 × 30 × 30 m，墙面 93 %，Decay 6 s，Pre-delay 35 ms，Wet -4 dB）、**Warehouse**、**Theatre**、**Concert Hall**、**Cave**、**Parking Garage**（50 × 40 × 2.8 m：低矮的混凝土天花板）。
- 又长又窄：**Corridor**（15 × 2 m）、**Tunnel**（100 × 6 × 6 m，两端墙面 30 %）、**Sewer**。
- 狭小的封闭空间：**Car Interior**（2 × 1.5 × 1.2 m，Decay 0.08 s，Early +4 dB）、**Aircraft Cabin**、**Through Helmet**（一个 0.4 m 的盒子，Early +8 dB，Low Cut 200 Hz）。
- 户外：**Open Field**（墙面和天花板 0 %，地面 60 %，Decay 0.15 s，Late -20 dB）、**Forest**、**City Street**（200 × 18 × 30 m，没有天花板，楼面 75 %）、**Canyon**。
- 由房间模型做出的分开回声：**Hall**（只有相距 24 m 的两面侧墙反射，Early Time 900 ms，Late -40 dB：一串快速的回声）和 **Canyon Echo**（侧墙相距 320 m，Early Time 2000 ms，Late -40 dB：远处传回的一声回声）。
- 距离与墙：**Perspective** 类预设都以一个 Space 结尾：**Distant**（Wet -6 dB，Dry -6 dB）、**Very Distant**（Dry -12 dB）、**Next Room**（Wet -4 dB，Dry -10 dB）。
- 创意用法：**Reverb**（一个大厅，Decay 1.8 s）、**Dream**（Decay 3 s，Pre-delay 40 ms，Wet -4 dB）、**Telepathy**（Pre-delay 60 ms，Stereo 100 %）、**Inner Voice**（小房间，Stereo 0 %，Wet -18 dB：贴近、居中）、**Ghost**、**Demon**、**Slow Motion**，以及 **Processing** 类中的 **Movie Trailer**。
- 某个地方里的设备：**Speakerphone**、**Megaphone**、**PA System** 和 **Television** 把一个 [Device](#doc/guides/device) 放进房间；Combinations 类中的 **Phone Call from Cathedral**、**Megaphone in Parking Garage**、**Police Radio in Office** 和 **Echo then Space** 则把它和其他效果串在一起。

## 局限 {#limitations}

- 房间是一个表面平整的长方体。穹顶、开着的门、家具和移动的听者都无法模拟；晚期混响是一段平滑的随机衰减，不是实测的房间。
- 混响最长为 Pre-delay + 1.3 × Decay（LF Decay 高于 100 % 时再乘以 LF Decay）+ 0.05 s，最多 12 s，最后十分之一会被淡出。**HF Decay** 高于 100 % 也不能让高频持续得比这更久。
- 每个方向最多计算 60 次反射（总共 200,000 次）：在小房间里，很长的 **Early Time** 填不满；最后一次计算出的反射之后，只听得到晚期混响。
- 单声道轨道得到单声道混响：**Stereo** 需要立体声轨道。在立体声轨道上，早期反射在两个声道之间也略有不同（两只耳朵相距 17 cm）。
- 每次改动房间都会重新计算混响（实时试听时，在你停止拖动滑块 150 ms 之后；大房间需要稍等片刻）。实时试听和运行用的是同一份计算结果。**Wet**、**Dry** 和 **Low Cut** 的改动立即生效。
- 相同的设置和 **Seed** 总是得到相同的混响。
