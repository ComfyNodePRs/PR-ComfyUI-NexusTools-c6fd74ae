# Perspective 声音透视 {#perspective}

Perspective 决定声音在场景中的位置：贴着话筒还是在远处，在门后、墙后或玻璃后，隔着面罩或头盔，只从一只耳朵听到，逐渐靠近、逐渐远离或从面前经过。移动的声源可以带上多普勒效应：靠近时音高升高，远离时音高降低，就像一辆鸣笛驶过的警车。Perspective 像距离和障碍物那样改变声音的电平、高频、低频和到达时间；它不添加任何房间感（没有混响）。

在 **FX Loader - NexusTools** 节点中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Perspective**，它就会被添加到 **CHAIN** 的末尾。也可以添加使用它的出厂预设（**Presets** 标签页，见[预设目录](#doc/guides/fx_catalogue)）。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域：[Mixer](#doc/nodes/NexusTools_Mixer) 的某条轨道或 Master，或 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 的通道条。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或通道条 FX 标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 画外的角色、街对面或场景深处的人：**Distance** 配合 **Level** 和 **Air**，让声音更小、更闷，听起来“更远”。
- 隔壁房间、门后、窗后或车外的人声：用遮挡类控件（遮挡指声源和听者之间隔着的障碍物；**Occl. LP**、**Occl. Loss** 和共振）。
- 隔着防毒面具、太空头盔或蒙在被子里的人声：轻度遮挡加一个共振。
- 贴近、亲密的人声（旁白、ASMR、播客）：**Proximity** 加上嘴贴近话筒时多出来的低频。
- 靠近、远离或从面前驶过的汽车、无人机或角色：**Motion** 配合 **Doppler**。
- 在立体声轨道上只从一只耳朵听到的心声或电台声：**Ear**。
- 不适合声音周围的房间（反射、混响尾音）：那要用 [Space](#doc/guides/space)；想要大厅里的远处人声，就把它放在 Perspective 之后。不适合电话或电台的声音：那要用 [Device](#doc/guides/device)。不适合一般的音色调整：那要用 [Tone](#doc/guides/tone)。不适合单声道轨道的左右定位：请用 [Mixer](#doc/nodes/NexusTools_Mixer) 中该轨道的 **Pan**。

## 参数 {#settings}

在 Mixer 和 Voice Changer 的 FX 区域中，**Simple** 只显示主要参数（**Motion**、**Distance**、**From**、**To**、**Start**、**Duration**、**Air**、**Occl. LP**、**Occl. Loss**），**Advanced** 显示全部参数。被隐藏的参数保留其数值，并继续生效（参见 [FX 控件](#doc/nodes/NexusTools_Mixer#fx-controls)）。

- **Profile**：先是 **Default**，然后是 Perspective 在各个出厂预设中的设置，以对应的预设命名：**Close**、**Near**、**Distant**、**Very Distant**、**Behind Door**、**Behind Wall**、**Behind Glass**、**Next Room**、**Outside Vehicle**、**Inside Vehicle**、**Muffled**、**Through Mask**、**Through Helmet**、**Left Ear**、**Right Ear**、**Approaching**、**Moving Away**、**Doppler**、**Tinnitus**、**Voice Over**、**Radio Announcer**、**Podcast**；最后是你自己保存的预设。动过任一控件后，配置会显示为已修改（例如 **Behind Door · Modified**，或 **Custom**）。**Save Profile** / **Load Profile**：参见 [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)。
- **Motion**（运动；默认 **Static**）：**Static**：声源停在 **Distance** 处不动。**Approaching**：从 **From** 移到 **To**。**Moving Away**：从 **To** 移到 **From**。**Pass-By**：从听者面前经过：运动开始和结束时位于 **From**，一半时位于 **To**（最近点）。
- **Distance**（距离；Static 时显示；0.05 至 500 m；默认 5 m）：声源有多远。**调高**：更小（通过 **Level**）、更闷（通过 **Air**）。**调低**：更响、更亮；比 **Ref.** 更近时，会比原声还响。
- **From**（有运动时显示；0.5 至 500 m；默认 20 m）：Approaching / Moving Away 时为远端距离；Pass-By 时为两端的距离。
- **To**（有运动时显示；0.5 至 500 m；默认 1.5 m）：Approaching / Moving Away 时为近端距离；Pass-By 时为最近的距离。
- **Start**（有运动时显示；0 至 600 s；默认 0.5 s）：运动从时间线上的第几秒开始。Approaching / Moving Away：在此之前，声源停在起始距离等待。Pass-By：声源始终匀速移动，在 **Start** 这一刻位于 **From**。
- **Duration**（有运动时显示；0.1 至 600 s；默认 4 s）：运动持续多久。Approaching 和 Moving Away 会平缓地起步和停下，之后声源停在最终距离；Pass-By 结束后会继续远去。**缩短**：运动更快，多普勒效应更明显。
- **Doppler**（多普勒；有运动时显示；0 至 100 %；默认 100 %）：移动声源的音高变化有多强。**100 %**：真实的效果，按声速 343 m/s 计算。**调低**：音高变化更小。**0 %**：没有音高变化。
- **Ref.**（Reference distance，参考距离；0.1 至 10 m；默认 1 m）：声音保持自身电平的距离；超过这个距离，**Air** 才开始让声音变闷。
- **Level**（Level Follow，电平跟随；0 至 100 %；默认 100 %）：电平随距离变化的程度。**100 %**：自然规律，超过 **Ref.** 后距离每加倍，电平降低 6 dB（Ref. 为 1 m 时，5 m 处约 -14 dB）。**调低**：下降更平缓。**0 %**：电平不变，只改变音色和到达时间。
- **Air**（空气吸收；Off / On；默认 On）：空气在远距离上吸收掉的高频。约 5 kHz 以上的频率，在超过 **Ref.** 之后每米降低 0.08 dB，最多降低 24 dB。近处很细微，超过 50 到 100 m 就明显变闷。
- **Proximity**（近讲效应；-12 至 +12 dB；默认 0 dB）：嘴非常贴近话筒时多出来的低频：提升或削减约 120 Hz 以下的频率。**调高**：更暖、更饱满，“贴着话筒”的感觉。**调低**：更薄，像远处或小型话筒录的。它不跟随 **Distance**：需要你自己设置。
- **Occl. LP**（Occlusion Low-Pass，遮挡低通；0 至 20000 Hz；默认 Off）：还能穿过障碍物（门、墙、面罩）的最高频率；高于它的全部被切掉。0 时为 **Off**。**调低**：更闷（墙约 400 Hz，门约 900 Hz，玻璃约 3500 Hz）。**调高**：更薄、更轻的障碍物。
- **Occl. Slope**（Occlusion Slope，遮挡斜率；**Occl. LP** 打开时可用；**12 dB/oct** 或 **24 dB/oct**；默认 12 dB/oct）：**Occl. LP** 以上的高频被切得有多陡。**24 dB/oct**：厚重、结实的障碍物。**12 dB/oct**：更柔和，玻璃或布料听起来更自然。
- **Occl. Loss**（Occlusion Loss，遮挡损失；0 至 60 dB；默认 0 dB）：穿过障碍物时损失的电平，与 **Occl. LP** 的设置无关。
- **Res. Freq**（Resonance Frequency，共振频率；0 至 8000 Hz；默认 Off）：障碍物自身共振的音高，也就是它鸣响的那个音（门的“嗡”声、头盔的鸣响）。0 时为 **Off**。
- **Res. Gain**（Resonance Gain，共振增益；**Res. Freq** 打开时可用；-12 至 +18 dB；默认 0 dB）：共振的提升或削减。0 dB 时共振不起作用。
- **Res. Q**（Resonance Q，共振 Q 值；**Res. Freq** 打开时可用；0.3 至 10；默认 1.5）：共振有多窄。**调高**：窄而尖、带鸣响的音。**调低**：宽泛的染色。
- **Ear**（耳朵；**Both**、**Left** 或 **Right**；默认 **Both**）：在立体声轨道上只从一只耳朵听到：另一只耳朵听到的声音更闷、低 7 dB、晚 0.65 ms（头部的遮挡）。单声道轨道保持单声道：请用它的 **Pan** 定位。

## 参数如何配合 {#how-the-settings-work-together}

- 效果内部的顺序是：障碍物（**Occl. LP**、共振、**Occl. Loss**），然后 **Proximity**，然后距离（**Air**、多普勒延迟、**Level**），最后 **Ear**。
- **Distance**（有运动时则是不断变化的距离）驱动 **Level** 和 **Air**，两者都从 **Ref.** 开始算。**Level** 为 0 % 且 **Air** 为 Off 时，对静止的声源，**Distance** 不起作用。
- 在障碍物类预设（**Behind Door** ... **Through Helmet**）中，**Distance** 等于 **Ref.**（1 m）：电平变化只来自 **Occl. Loss**。距离类预设有意改变电平（远处的人声更小）；近距离人声预设（**Close**、**Voice Over**、**Radio Announcer**、**Podcast**）则用 **Level** 0 % 加 **Air** Off 来保持电平。
- **Default** 是一个位于 5 m、**Level** 为 100 % 的声源：加上 Perspective 后，声音会小约 14 dB。请调高轨道音量，或调低 **Level** 来补偿。
- 有运动时，**Doppler** 会让声源离最近点越远，声音到达得越晚（100 % 时每 343 m 约晚 1 s），和现实中一样：音高变化正是来自这个不断变化的延迟。
- 在立体声轨道上，**Pass-By** 还会在声源经过时把它从左移到右。

## 影视用法 {#cinematic-uses}

- 画外人声：**Distant**（8 m，**Level** 50 %）或 **Very Distant**（30 m）；在后面加一个 [Space](#doc/guides/space) 表现房间。
- 隔壁房间的争吵：**Behind Wall**（**Occl. LP** 400 Hz、24 dB/oct、**Occl. Loss** 14 dB、120 Hz 共振）或 **Next Room**（1500 Hz、6 dB）。
- 有人在门外敲门说话：**Behind Door**（900 Hz、24 dB/oct、8 dB、250 Hz 共振）。
- 商店橱窗或控制室的玻璃：**Behind Glass**（3500 Hz、12 dB/oct、10 dB、2200 Hz 的窄鸣响）。
- 车里或车外：**Inside Vehicle**、**Outside Vehicle**。
- 防毒面具或宇航员：**Through Mask**（4500 Hz 的轻微切除）、**Through Helmet**（2500 Hz，加一个 650 Hz、+8 dB 的共振）；再配合 Device 做电台声。
- 旁白或播客：**Voice Over**、**Radio Announcer**、**Podcast**（0.3 m，**Proximity** +2 至 +5 dB，电平保持不变）。
- 一辆驶过的汽车：**Doppler**（Pass-By，4.6 s 内从 30 m 到 3 m）；到达或离开则用 **Approaching** 和 **Moving Away**（4.2 s 内从 25 m 到 1.5 m）。把 **Start** 设到画面中对应的时刻。
- 爆炸后的耳鸣：**Tinnitus** 预设（Creative 类）用的就是 Perspective 的闷声效果。

## 局限 {#limitations}

- 它不是房间模拟，也不是 3D 声像器：没有反射，没有高度，也分不出前后。房间感请用 [Space](#doc/guides/space)。
- **Ear** 和 Pass-By 的左右移动只对立体声轨道有效；单声道轨道保持单声道。
- 打开 **Doppler** 时，声源在远处时声音会延后（500 m 时最多约 1.5 s）：Approaching 的开头会晚到，Moving Away 或 Pass-By 的结尾会超出音频结尾。Perspective 没有 **Extend**：超出的部分会在结尾淡出，除非同一条效果链里另一个打开了 **Extend** 的效果（在 Mixer 轨道或 Master 上）保留了尾音。
