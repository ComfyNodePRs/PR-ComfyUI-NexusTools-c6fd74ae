# Save Video - NexusTools {#save-video-nexustools}

把视频保存为 MP4 或 MKV 文件，并直接在节点里观看，可以带声音，也可以不带。

把它放在工作流末尾保存结果；也可以用区域只保存视频的某些部分，或者让工作流暂停，先检查视频再保存。输入可以是 VIDEO，也可以是一批帧。

![Standard 模式下在 Pause 中等待的 Save Video：预览、带一个区域的波形、FULL | TRIM | MERGE、Outside regions 和 Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## 来源 {#source}

只连接**一个**来源——两个都连或都不连，运行都会停止并给出提示信息：

| 输入 | 说明 | 写入方式 |
| --- | --- | --- |
| `video_frames` | 一个 IMAGE 批次：每张图像就是一帧。 | 在本节点中以 **fps**（默认 24）和所选视频编解码器编码。 |
| `video` | 一个 VIDEO，例如来自 [Load Video](#doc/nodes/NexusTools_LoadVideo)。 | 保留它的流：不使用 **fps**（VIDEO 保持自己的帧率），连接 `video` 时 **fps** 会隐藏。 |

VIDEO 能直接复制流时就逐流复制，只有在容器（封装格式）或编解码器必须改变时才重新编码。所选的编解码器
会与实际写入的内容核对，绝不会被悄悄换掉：

- **H.264**：总是可以。原本不是 H.264 的 VIDEO 会重新编码为 H.264。
- **H.265**：只适用于本身已是 H.265、并且原样复制的 VIDEO 文件（容器相同，没有截短或裁剪）；否则
  运行会停止：请选 H.264，或改接 `video_frames`。如果[区域](#regions)改变了视频，H.265 总是可以：这时 VIDEO
  由本节点自己解码和编码。

只保留 VIDEO 的第一条视频流，最多再加一条音频流（见[音频](#audio)）。

## 文件名 {#file-name}

文件名为 **prefix**\_**filename**\_**counter**，例如 `Shot_Take_00001.mp4`。空的部分会省略：
前缀为空时，文件名为 `Take_00001.mp4`。prefix 和 filename 不能同时为空。

- **prefix** 可以指定输出文件夹下的子文件夹（`clips/Shot`），并可以使用 ComfyUI 的 `%date:...%` 这类变量，与
  ComfyUI 自带的保存节点相同。
- **filename** 也可以指定子文件夹（`Tina/Take` 或 `Tina\Take`）：`Tina/Take` 会在输出文件夹中、前缀所指的子文件夹之下保存 `Tina/Take_00001.mp4`。不存在的文件夹会自动创建，每个文件夹各自编号。子文件夹必须位于输出文件夹之内：盘符（`C:`）、开头的 `/` 或 `\`、空的、`.` 或 `..` 文件夹，以及文件夹名中的占位符，都会被拒绝。Pause 的预览放在临时文件夹中的同一子文件夹里。
- 带重音的字母、空格和其他 Unicode 字符都会保留。只有文件名中不允许出现的字符（`< > : " / \ | ? *`）和
  控制字符会替换为 `_`；开头和结尾的空格以及末尾的点会被删除。

### 占位符 {#tokens}

**filename** 可以包含占位符（token），在保存文件时填入实际值：

| 占位符 | 值 |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | 编号，放在这个位置 |
| `{width}`, `{height}` | 画面尺寸，`1280`、`720` |
| `{fps}` | 帧率，`24`、`23.976` |
| `{duration}` | 秒数，`2.5` |
| `{frames}` | 帧数 |

`Video_{date}_{counter}` 得到 `Video_2026-10-03_00001.mp4`；`{width}x{height}_{fps}fps` 得到 `1280x720_24fps_00001.mp4`。
没有 `{counter}` 时，编号加在末尾，与普通名称一样；`{counter}` 只能出现一次。其他任何 `{word}` 都会让运行停止，
提示信息中会列出可用的占位符。

### Filename 输入框和 filename 输入 {#filename-field-and-filename-input}

节点的 **Filename** 输入框用来输入文件名（普通文本框：可以移动光标、选择、复制和粘贴）。
在 Advanced 中，下方的 **filename builder** 会在光标处插入一个占位符，或替换选中的文字；**Clear**
清空文件名，**Reset** 恢复默认文件名，**Will save as** 显示此刻运行会得到的文件名
（`{counter}` 和视频本身的值在运行前仍显示为占位符）。

**filename** 输入插槽则从另一个节点获取文本。连接后，这段文本就是文件名
（包括其中的占位符）：输入框和 builder 被禁用，手动输入的文件名原样保留。断开后，重新使用手动输入的
文件名。以前保存的工作流保留它手动输入的文件名，原先连到文件名的连线会移到这个
输入上。

## 编号 {#counter}

编号（counter）取名称（包括 `{counter}` 前后的文字）和扩展名完全相同的文件已用过的最大编号，再加一。中间空出的编号不会补上：文件夹里有
`file_00001` 和 `file_00003` 时，下一个文件是 `file_00004`。已有文件永远不会被覆盖，即使
两次运行同时完成也一样。MP4 和 MKV 文件各自编号。

**digits**（Advanced，1 至 8，默认 5）是编号的最少位数，不足时前面补零：设为 3 得到 `Video_001`。编号更大时不会被
截断（3 位：`Video_1234`）。

## 格式 {#format}

| 设置 | 选项 |
| --- | --- |
| **container** | MP4、MKV |
| **video_codec** | H.264（几乎到处都能播放）、H.265（文件更小） |
| **audio_codec** | MP4：AAC、MP3。MKV：AAC、MP3、FLAC、PCM 16-bit、Opus |
| **audio_quality** | 96 至 320 kbps，用于 AAC、MP3 和 Opus |

MKV 和 MP4 一样是一种容器：一个文件里同时装着视频流和音频流，只是 MKV 接受的音频
编解码器更多。FLAC 和 PCM 是无损的，所以没有质量设置。Opus 支持 8、12、16、24 或 48 kHz：其他采样率会按高一档保存（高于 48 kHz 时取 48 kHz）。高于 48 kHz 的 MP3
以 48 kHz 写入。

只提供这些组合。容器不接受的选项绝不会被换成别的：节点
会停止并给出提示信息，说明需要改什么。

## 音频 {#audio}

**Audio Off**：不管连接了什么，文件都没有音频流（VIDEO 自带的音频会被去掉）。音频选项会隐藏。

**Audio On** 的结果取决于来源：

| 来源 | 已连接 `audio` | 未连接 `audio` |
| --- | --- | --- |
| `video_frames` | 音频按 **audio_codec** 和 **audio_quality** 编码，并在视频结尾截断。 | 运行停止：请连接一个 AUDIO，或设为 Audio Off。 |
| `video` | 连接的音频**取代** VIDEO 自带的音频，编码方式与 `video_frames` 相同，并在视频结尾截断。 | VIDEO 自带的第一条音频流会原样**复制**，直到视频结尾，保持它原来的码率。它必须已经是所选的 **audio_codec**，否则运行会告诉你它是哪种编解码器：请选择该编解码器、连接一个 AUDIO，或设为 Audio Off。没有音频的 VIDEO 会让运行停止：请设为 Audio Off。如果 VIDEO 本身必须重新编码，它的音频会变成 AAC。 |

**trim_to_audio** 和 **audio_fade_ms** 是为旧工作流保留的：只有在设置了值时才会（在 Advanced 中）显示。

- **trim_to_audio** 在音频比视频短时，把视频截短到音频的长度。它需要 `video_frames`：接的是 VIDEO 时运行会停止
  （VIDEO 总是整段保存）。
- **audio_fade_ms** 让音频结尾淡出。它需要连接 AUDIO：VIDEO 复制过来的音频不能淡出，只要它大于 0，
  运行就会停止。

## 区域 {#regions}

区域画在播放器下方的波形上，用法与 [Load Video](#doc/nodes/NexusTools_LoadVideo#regions) 相同，决定
文件保留哪些内容。区域画在上一次的结果上：这时波形和播放器显示的是应用区域**之前**的视频（如果那次结果
被截取过，节点会播放运行时写入临时文件夹的一份未截取副本），所以区域会一直留在你画的位置。

| 在波形上 | 作用 |
| --- | --- |
| 在空白处拖动 | 画一个区域。需要几个就画几个。 |
| 拖动边缘 / 在区域内部拖动 | 调整长度 / 移动区域。停止播放时，把边缘拖到播放头附近，它会自动吸附到当前显示那一帧的起点。 |
| **Delete** / **Backspace**（先在区域上按下） | 删除该区域。 |
| 在区域上按下 | 选中该区域：它两端的手柄变为胭脂红。 |
| **Start** / **End**（按钮下方，选中区域时） | 区域的起点和终点，显示为 **0:03.719**（分:秒）：输入 **1:05.250** 或秒数（**65.25**），再按 **Enter**（离开输入框也会生效）；按 **Escape** 恢复原值。按 **↑** / **↓**，或在获得焦点的输入框上滚动滚轮，可以调整光标后面那一位数字（每次 1 s，或 100、10、1 ms）。超过相邻区域或结尾的数值会停在那里（琥珀色边框）；Start 晚于 End，或 End 早于 Start，都会被拒绝（红色边框）。 |
| **Reset**（橡皮擦） | 删除所有区域。 |
| 单击 | 在区域内：从该区域播放（播放时：跳过去；在正在播放的区域内：暂停）。其他位置：播放 / 暂停。 |
| **Loop**（Play 旁边） | FULL：循环选中的区域，没有选中时循环整个视频。TRIM / MERGE：循环整个结果；双击某个区域只循环这一个，单击恢复循环整个结果。 |
| 拖动播放头的三角形 | 在视频中移动。也可以在 **▼ 0:00.000** 输入框中直接输入时间，或用 **↑** / **↓** 或滚轮调整。 |

每次编辑算作一步撤销；区域随工作流保存。波形下方的 **FULL | TRIM | MERGE** 用法与 Load Video 相同：

| 模式 | 文件 |
| --- | --- |
| **FULL** | 整个视频。区域以外由 **Outside regions** 行决定：**Video** 选 Black 或 Keep，**Audio** 选 Mute 或 Keep。 |
| **TRIM** | 从第一个区域的起点到最后一个区域的终点；区域之间为黑帧和无声。 |
| **MERGE** | 各区域首尾相接：没有黑帧、没有无声段，接缝处也没有重复帧。 |

FULL 的四种组合：**Black + Mute**（区域以外黑屏且无声）、**Keep + Mute**（画面继续，声音
停止）、**Black + Keep**（黑屏，声音继续）、**Keep + Keep**（原片：用来对比，区域保留）。
FULL 模式下有区域时显示 Outside regions 行；其他情况下它的值会保留。

- **没有区域**（以及 FULL 配合 Keep + Keep）：文件与 Save Video 一直以来生成的完全一样，什么都不截取。
- 相接或重叠的区域会合并。画了区域却没有一个包含帧时，运行会停止并给出提示信息：重新画，或
  删掉它们。
- 每个区域都按 Load Video 的取整方式换算成完整的帧。MERGE 模式下，每个区域的声音都恰好从它的第一帧开始，所以
  无论帧率是多少，每个接缝处的声画都保持同步。
- **audio_fade_ms** 在区域处理之后，对文件音频的结尾做一次淡出（没有区域时与以前相同）。
- 播放器显示文件将包含的内容：区域以外画面变黑（FULL 的 Video Black、TRIM，以及 MERGE——MERGE 中这些部分不在文件里），声音在那里被静音（FULL 的 Audio Mute、TRIM）；Play 在 FULL 模式下播放整个视频，在 TRIM 模式下播放区域的跨度，MERGE 模式下跳过间隙。区域内的画面是源视频的画面。
- 区域在下一次以 **Pass** 运行时生效；对正在等待的预览，则在你按下 **Save** 时生效（见下文）。以 **Pause** 运行时，
  总是生成整个视频的预览，并且从没有区域开始：请在这份预览上画区域（模式和 Outside
  regions 选项保持不变）。
- 在 TRIM 和 MERGE 模式下，画出、移动或调整一个区域时，播放头（和画面）会跳到该区域的起点；删除播放头所在的区域时，播放头会移到剩下的某个区域上。在 FULL 模式下，播放头留在原处。
- 带区域的 VIDEO 会用本节点的编解码器解码并编码一次；它自带的音频按 **audio_codec** 编码（直接复制时无法
  截取）。画质方面：VIDEO 本来就是压缩过的——保存的文件是对它的又一次编码，和任何重新编码一样。

## Pause 和 Pass {#pause-and-pass}

Pause 只在主工作流中有效：子图中处于 Pause 的 Save Video 会在工作流加入队列时被拒绝。

**Pause | Pass** 位于 filename 之后（Advanced 中位于 filename builder 之后），决定一次运行如何处理视频，
与 Speaker Diarization 的 Pause | Pass 相同：

- **Pass** 立即把视频保存到 ComfyUI 的输出文件夹，工作流继续执行。每次运行都会生成一个新文件。
- **Pause** 只生成一次视频，放进 ComfyUI 的临时文件夹，作为在播放器里审看的预览。Save Video 之后的节点
  暂不运行，并会有通知提醒你它在等待（取决于节点的 **Notifications** 设置：Global 或它自己的设置）。
- 有预览在等待时，会出现 **Save**（按钮行中的蓝色按钮：`[Open] [Save] [Download] [Fullscreen]`）。它把这份预览原样保存到输出文件夹（不
  重新编码），像 Pass 一样用 prefix、filename 和下一个编号命名，然后工作流继续：Save Video 之后的
  节点开始运行，它的输出指向已保存的文件。Pass 和 Save 从不发出通知。
- 预览等待期间，**区域**、模式和 Outside regions 选项也可以修改：Save 按你按下它那一刻的
  设置处理。如果这些设置对预览没有任何改变，Save 会原样复制预览（逐位相同，改了名也一样）。如果有改变，Save 会
  从 **Pause 保留的来源**重新生成一次文件——绝不会从压缩过的预览生成：
  - `video_frames`：帧的一份无损副本，在运行生成预览时写入 ComfyUI 临时文件夹，放在预览旁边。
    它占用磁盘空间——每个 1080p 帧约 0.75 至 2.5 MB，即 24 fps 下每分钟 1 至 4 GB——也会让运行稍慢一点。
    临时文件夹空间不够（或被写满）时，预览照样生成，只是没有这份副本：这时 Save 会原样保留
    预览，并拒绝改动过的区域，给出提示信息（请改为重新运行）。
  - `video`：运行时写入的 VIDEO 本身（能复制时就是它原来的流）：Save 从它编码一次。
  - 预览保存后，或者节点新一次运行、节点被删除而放弃这份预览时，副本会被删除。如果
    Save 失败，副本会保留，以便再次尝试 Save。剩下的任何文件都会在 ComfyUI 重启时清除（和临时文件夹一起）。
- 预览等待期间，**prefix**、**filename** 和 **digits** 仍可修改：Save 按你按下它那一刻的值命名文件，
  规则、占位符和编号方式与一次运行相同——这时 `{date}` / `{time}` 是按下 Save 的时刻，其他
  占位符取视频本身的值。通过连线提供的部分（`filename` 插槽、连线提供的 prefix）保留暂停的那次运行收到的值：
  连线另一端的节点不会重新运行。如果不改，文件就用运行时给出的名称。容器、编解码器、质量和音频
  设置保持暂停的那次运行的值：它们对下一次运行生效。
- **Open** 和 **Download** 只是显示或复制视频：它们不会保存预览，工作流会一直等到
  按下 Save。
- 如果想改动视频本身，请修改工作流后重新运行：新的预览会取代正在等待的预览。
- 只有 ComfyUI 和页面一直开着，预览才会继续等待：ComfyUI 重启时会清空临时文件夹，重新加载的
  页面上也没有正在等待的预览。
- 如果 Save Video 之后的某个节点需要它之前的数据（例如来自 Load Audio 的同一段音频），Save 在没有
  工作流的情况下无法运行该节点，并会提示：请以 Pass 重新运行工作流。

工作流会保留这个设置：在节点的 `save_mode` 中，Pass 存为 `save`，Pause 存为 `preview`。

## 播放器 {#player}

播放器显示节点最近保存的文件；第一次运行之前是一个空框。画面下方有：

- **Play / Pause**、**Loop**、**Sound**（只让播放器静音，从不影响保存的文件）、播放头时间和 **Fullscreen**。
- 视频音频的**波形**（应用[区域](#regions)之前）就是它的时间轴——也就是 Load Audio 的波形，90 px，使用全局 Waveform Color（*Settings >
  NexusTools > Load Audio > Waveform Color*）。在区域内单击，从该区域开始播放；在其他位置单击，播放或暂停（过五分之一秒才生效，这样
  双击就不会同时被当成单击）；拖动播放头的三角形可以移动播放头、在视频中定位。拖动时画面会跟着走，Sound 打开时还会播放一小段一小段的
  声音；松手后，只有拖动前正在播放，视频才会继续播放。Audio Off 时，时间轴是一条平线，并显示
  **No audio**。
- **Open**（文件夹图标）用运行 ComfyUI 的那台电脑上的默认视频播放器打开文件。
- **Download**（箭头图标）保存一份副本。浏览器支持时，会弹出“另存为”对话框，让你选择文件夹和文件名，并在
  覆盖同名文件前询问；否则浏览器会把它下载到默认的下载文件夹。

有些浏览器无法播放所有文件（例如 H.265 或 MKV）：播放器会说明这一点，Open 和 Download 仍然可用。

## Standard 和 Advanced {#standard-and-advanced}

Start / End 行和 Outside regions 行右侧上下排列的 **Standard** / **Advanced** 按钮在两者之间切换；当前模式点亮。

- **Standard**：fps（连接 `video` 时隐藏）、prefix、Filename 输入框、Pause | Pass，以及输出 video、audio、
  video_frames、filename。
- **Advanced**：另外还有 container、video_codec、Audio、audio_codec、audio_quality（Audio On 时的音频行）、digits、filename
  builder，以及输出 filename_ext、duration、fps、width、height、frame_count、source_video。

两种视图下输出都保持各自的编号（见下表）：Standard 只是隐藏了其中一些。

已连接的插槽永远不会被隐藏：只要有一个高级插槽已连接，节点就停留在 Advanced。

![Advanced 模式下的 Save Video：filename builder、容器、编解码器、Audio、digits 和全部输出](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## 设置 {#settings}

⚙ 按钮把本节点的设置集中在一处，**Save as default** 会让这些设置成为每个新 Save Video 节点的初始设置：

- **File name**：Prefix、Filename、Digits。
- **Workflow**：Behavior，Pause 或 Pass。
- **Format**：Container、Video codec。
- **Audio**：Audio On / Off、Audio codec、Audio quality（Audio Off 时，编解码器和质量这两行会隐藏；它们的值保留）。
- **Metadata**：**Embed Workflow**（默认打开）会把当前工作流嵌入每个保存的文件：把 MP4 拖到 ComfyUI 上就能重新打开
  工作流（如果在 Drag & Drop 中为视频设置了 NexusTools 加载节点，拖放时按住 Ctrl）。MKV 也会包含工作流，但 ComfyUI 不能
  打开 MKV 文件。预览文件从不包含工作流：它的 Save 会嵌入点击那一刻的工作流。关闭：文件中不含工作流。
- **Notifications**：Global（使用 NexusTools 设置）或 Custom（本节点自己的设置），与 Speaker 相同：**Beep**（附带提示音）或
  **Beep Visual**（附带视觉效果和颜色），一次只能选一个，也可以都不选。
- **Node**：View，Standard 或 Advanced。

**Save** 把它们应用到本节点；**Reset** 显示你保存的默认值，**Factory reset** 显示内置的出厂值（Pass、Standard）。
按 Save 之前什么都不会改变。通知不属于默认值：新节点、Reset 和 Factory reset 都使用 Global。

![Save Video 设置面板：File name、Workflow、Format、Audio、Metadata、Notifications 和 Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## 输出 {#outputs}

| # | 输出 | 类型 | 值 |
| --- | --- | --- | --- |
| 0 | video | VIDEO | 已保存的文件 |
| 1 | audio | AUDIO | 文件中的音频（连接的音频：已淡出，并在视频结尾截断；VIDEO 复制来的音频：直到视频结尾；有区域时：区域处理后的结果）；Audio Off 时为空 |
| 2 | video_frames | IMAGE | 连接的 `video_frames`，原样传出 |
| 3 | filename | STRING | 不带扩展名的文件名 |
| 4 | filename_ext | STRING | 带扩展名的文件名 |
| 5 | duration | FLOAT | 视频时长，单位为秒 |
| 6 | fps | FLOAT | 帧率 |
| 7 | width | INT | 画面宽度 |
| 8 | height | INT | 画面高度 |
| 9 | frame_count | INT | 帧数 |
| 10 | source_video | VIDEO | 连接的 `video`，原样传出 |

`video_frames` 和 `source_video` 把来源按进来时的样子原样传出：同样的帧或同一个 VIDEO，从不复制、
解码、转换或截取（`trim_to_audio` 只截短保存的文件，所以这时 `frame_count` 可能小于传出的
帧数）。只有已连接的那个来源对应的输出才有内容；另一个输出不可用。对暂停的预览按下 **Save**
（即 Continue）之后，两个都不可用：来源已经不在了。不可用的输出没有连线时没有影响；有连线时，
只会让读取它的节点停止，并给出说明原因的提示信息（要使用它，请以 Pass 重新运行）。`video`（0）始终是已保存的文件。

从 V175 起，输出的顺序与输入一致（video、audio、video_frames、filename，然后是其他）：之前保存的工作流中，每条连线仍连在原来的输出上。

## 旧工作流 {#older-workflows}

用早期版本 Save Video 保存的工作流会原样加载：它的 **filename_prefix** 变为 **prefix**（如有连线，连线一并保留），
filename 为空，节点继续生成 MP4 / H.264 文件，音频为 128 kbps 的 AAC，命名方式与以前相同。如果原来的音频输入
已连接，Audio 为 On，否则为 Off。
