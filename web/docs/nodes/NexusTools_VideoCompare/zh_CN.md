# Video Compare - NexusTools {#video-compare-nexustools}

在一个同步播放器中比较两个视频，然后完整地传出其中一个。

用它在一个片段的两个版本之间做选择：两次渲染、两组设置、两条镜头。视频 A 是基准：它决定宽高比和时间起点。B 的宽高比
必须相同（误差在 1 % 以内）；分辨率、帧率和时长可以不同。两个视频的宽高比不同时，运行会停止并给出提示。播放器播放的是
写入 ComfyUI 临时文件夹的副本，ComfyUI 每次启动时都会清空这个文件夹。你在播放器中的任何操作都不会改变输出。

![处于 Pass 的 Video Compare：Send 行、擦除对比、两条波形、Offset B 行和大的 A | B 切换按钮](asset/help/nodes/nexustools_video_compare_01_main.webp)

## 输入 {#inputs}

A、B 每一侧都需要一个画面来源：**video_a**（一个 VIDEO）或 **video_frames_a**（一个 IMAGE 批次），另外可选
**audio_a**（一个 AUDIO）。B 同理。

- **VIDEO**：按收到时的原样传出。
- **VIDEO + AUDIO**：VIDEO 的帧，按它自己的帧率，用 AUDIO 替换它原来的声音。
- **IMAGE + AUDIO**：由这些帧按 **fps_a** / **fps_b** 组成的视频，配上 AUDIO。
- **IMAGE** 单独使用：同上，但没有声音。

同一侧同时接入 VIDEO 和 IMAGE，或只有 AUDIO 而没有画面时，运行会停止并给出提示。不做任何裁剪、循环、拉伸或重采样。
AUDIO 比帧更长时，它会完整保留在传出的 VIDEO 中，但保存视频时 ComfyUI 会在最后一帧处结束声音；播放器下方的一行会注明
这一点。VIDEO + AUDIO 的一侧会把每一帧都解码到内存中：长片段请只用 VIDEO。

## 显示模式 {#display-modes}

第二行选择画面的比较方式：

- **Wipe ↔** / **Wipe ↕**：分隔线的一侧是 A，另一侧是 B。在画面上拖动即可移动分隔线。
- **Side** / **Stack**：A 和 B 左右并排，或上下叠放。
- **Overlay**：B 半透明地叠在 A 上。在画面上拖动可设置 B 的不透明度。
- **Diff**：A 与 B 的差异：相同的地方为黑色。
- **A/B**：一次只显示一个视频，用大的 **A** | **B** 切换按钮切换。

单击画面会播放或暂停；拖动只会移动分隔线或设置不透明度，绝不会开始或停止播放。**A** 和 **B** 标签用来标记各个视频
（[设置](#settings)）；一个小扬声器标记你正在听的那一个。全屏（方形图标）只显示画面。**Waveform** | **Mini**（传输控制行的右端）：
Mini 用一行紧凑的播放器（播放、进度条、时间、音量、全屏）取代波形和播放控制行，并把空出的位置让给画面。切换时
播放头位置和是否正在播放都保持不变。

## 画面与声音 {#picture-and-sound}

**Compare** 选择你要比较什么：

- **Both**：画面和声音。**Hear Auto** 播放画面中占比最大一侧的声音：擦除对比中较大的一侧，Overlay 中 B 的不透明度
  达到 50 % 起为 B，A/B 中为当前显示的视频，其他情况为 A。**Hear A** / **Hear B** 可覆盖这一设置。
- **Video**：由显示模式比较画面；声音停留在 Hear 所选的一侧（Auto 时为 A）。
- **Audio**：只显示一个画面（**Show A** / **Show B**），由 Hear 切换声音。选择 **Wipe ↔** 或 **Wipe ↕** 时，分隔线仍在该画面上：把它拖过中线即可听 A 或 B。

大的 **A** | **B** 切换按钮（右下角）切换当前模式允许切换的内容：A/B 中切换画面和声音，其他模式中切换声音（擦除对比、
Side、Stack、Overlay 和 Diff 的合成画面保持不变）。在 Compare Video 中，它只在 A/B 中切换画面；在 Compare Audio 中，
只切换声音（画面由 Show 选择）。用切换按钮选中的声音会取代 Hear Auto，直到你再次按下 Auto。切换按钮只用于预览：它绝不
会传出视频，也绝不会改变 Pass 的选择。

同一时间只播放一路声音；切换是即时的，不会重新开始播放。没有音频的视频无法听到，它的波形上会注明。**Match**
（Volume Match）会把较响的一侧降到较轻一侧的音量，仅用于试听。波形旁边的滑块设置各侧的试听音量。

小小的电平图标标示 **Match**：它在不修改原始音频的情况下，使两个视频的试听音量一致。

## 时间线、波形和区域 {#timeline-waveforms-and-regions}

两条波形，**A** 在上、**B** 在下，共用一条时间线、一个播放头和一组区域，两个播放器都遵循相同的区域和循环。它们的用法
与 Load Audio 相同：单击会播放或暂停（在区域内：从该区域开始播放），拖动播放头的三角形，在任一条波形上绘制、移动、
调整大小和删除区域。**FULL** | **TRIM** | **MERGE** 选择播放的内容：FULL 播放整条时间线，区域之外静音；TRIM 从第一个
区域的开始到最后一个区域的结束，中间的空隙静音；MERGE 把各区域首尾相接。**Loop** 在 FULL 中重复所选区域，在 TRIM 和
MERGE 中重复整个结果；双击某个区域可单独循环它。区域只用于试听和查看：Send 总是传出完整的视频。

播放控制行还有 **◀|** / **|▶**（A 的一帧）、速度（0.25× 到 2×，对两个视频都生效）、播放头的时间以及橡皮擦（删除所有
区域）。

## 偏移 {#offset}

**Offset B** 让 B 的画面和声音一起相对于 A 移动：**+** 表示 B 开始得更晚，**−** 表示 B 开始得更早。按下 **Offset B**
并向左或向右拖动波形 B：偏移、波形和播放都会随拖动而变化。Offset B 打开期间，波形 B 只会移动：不会播放、定位或编辑
区域；再按一次 Offset B 即可返回。**Move**：**−1f** / **+1f**（B 的一帧，按 B 自己的帧率）、**−10ms** / **+10ms**。
**Reset Offset** 将偏移恢复为 0。

时间线从最早的开始到最晚的结束：某个视频不存在的地方（开始之前、结束之后），它的画面为黑色，也没有声音。更改偏移绝不会
移动、裁剪或删除区域：它们在时间上的位置保持不变。

播放器下方的一行给出每个视频的尺寸、帧率、长度和音频；它的提示框给出每个流（视频、音频、容器）的长度。时间线采用其中
最长的；画面随视频流结束而结束。逐帧步进使用文件声明的帧率：可变帧率时只是近似值。

只要至少存在一个区域，**Offset B**、**Move** 和 **Reset Offset** 就会变灰：偏移仍然显示并生效，但无法更改。删除所有区域后才能再次更改；总的 **Reset** 仍会同时重置两者。自然播放结束时，每个视频保留其最后一帧（较短的视频已不存在，因此为黑色）；随后 Play 从范围的开头重新开始。

## Reset {#reset}

**Reset**（右上角）在确认后将这个 Video Compare 恢复为默认状态：显示模式、Compare、Hear、偏移、区域、播放头、速度、
循环、音量、Volume Match、Waveform | Mini、标签、Pause | Pass 以及 Pass 的选择。输入和播放器中的视频保持不变。Reset
绝不会传出视频，绝不会结束正在等待的 Pause，也绝不会将运行加入队列。

## Pause 和 Pass {#pause-and-pass}

Send 行位于 **Pause** | **Pass** 上方：

- **Pass**：右侧选中的视频（**Send A** | **Send B**）立即继续传递。
- **Pause**：运行在 Video Compare 处停下，两个视频都在播放器中，然后运行结束：比较期间队列空闲，ComfyUI 处于空闲状态。之后点击左侧的 **Send A** 或 **Send B**，会用该视频（完整、与运行时相同）执行 Video Compare 之后的部分。Pause 按其 Notifications 设置只通知一次。

未使用模式的按钮仍然可见，显示为灰色。Send 的工作方式与其他 NexusTools 节点的 Continue 相同：Video Compare 之前的节点不会重新运行；只要按钮仍然亮着，就可以再次发送（另一个视频，或在修改后续部分后发送同一个视频）。Send 不会改变 Pass 的选择。显示模式、偏移、区域等播放器设置仅用于比较，绝不会改变发送的视频。

如果运行之后 Video Compare 之前的内容发生了变化、源文件发生了变化，或视频已不再保留（ComfyUI 已重启，或此节点的较新运行替换了它们），Send 会被拒绝并说明原因：请重新运行工作流。ComfyUI 保留每个 Video Compare 最后一次 Pause 运行的视频，总共只保留少量；由帧构建的视频在此之前会占用内存。刷新页面后，只要 ComfyUI 仍保留这些视频，Send 就可以再次使用。

**API 和无界面运行**：Pause 运行在 Video Compare 处停下并结束，后续部分不会运行。无人值守的运行请使用 Pass。子图中的 Pause 会被拒绝：请使用 Pass，或将 Video Compare 移到根工作流。

**在其他 NexusTools 暂停之后**：当上游处于 Pause 的节点（Speaker Diarization、Mixer、Save Video…）拦住运行时，Video Compare 要等这些节点 Continue 之后才会运行。在此之前，它的 Send 按钮保持灰色，下方一行显示 *Waiting for \<节点\> (Continue)*：请在该节点上按 Continue（Voice Changer 则为 *Update output*，该行也会这样显示）；当 Video Compare 自身暂停时，Send A / Send B 会亮起。

## 设置 {#settings}

⚙ 面板：**Workflow**（Behavior，Pause 或 Pass）、**Display**（A / B 标签的显示或隐藏，以及用于标签、波形和 Send 按钮
的 A 和 B 颜色）和 **Notifications**（Global，或本节点自己的设置）。**Save** 将它们应用到本节点；**Save as default**
还会让它们成为每个新建 Video Compare 的初始设置。**Reset** 显示你保存的默认值，**Factory reset** 显示内置的默认值；
在你按下 Save 之前，什么都不会保留。

![Video Compare 的设置面板：Workflow、Display 和 Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

显示模式、Compare、Hear、偏移、FULL | TRIM | MERGE、区域、速度和音量会随工作流一起保存。刷新页面后，只要临时文件仍然
存在（直到 ComfyUI 重启），上一次的比较就会恢复。
