# Load Video - NexusTools {#load-video-nexustools}

加载一个视频文件，在节点里观看，并把它的画面（**VIDEO**）和声音（**AUDIO**）送往工作流的后续节点。

你可以更改它的帧率、长度和尺寸，翻转画面，还可以标记区域：只保留其中某些部分（**Keep**），或者选出要由 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 重新生成的部分（**Replace**）。只有在某个节点用到画面时才会解码帧：加载文件不会解码视频，只用声音的工作流一帧都不会解码。如有需要，还可以输出这些帧组成的 **IMAGE** 批次。

![Standard 模式下的 Load Video：播放器、带一个区域的波形、FULL | TRIM | MERGE 以及 Outside regions 行](asset/help/nodes/nexustools_load_video_01_standard.webp)

## 来源 {#source}

`video` 是 ComfyUI 输入文件夹（含子文件夹）中的一个文件：MP4、MOV、MKV、WebM、AVI、M4V、GIF、MPG、MPEG、WMV、FLV、OGV 或
TS。用上传按钮添加，或把视频文件拖放到节点或它的播放器上。如果 *Settings > NexusTools > Drag & Drop > Video*
设为 **NexusTools — Load Video**，把视频拖到画布空白处就会新建这个节点。

输入文件夹里已有的同一文件会直接复用；名称已被占用的另一个文件会保存为 `name (1).ext`。超过 ComfyUI 上传上限的文件
会改用流式传输，进度显示在播放器下方（这样的文件总是另存为一份新副本）。文件保存好后即被选中；
上传失败时保留当前文件，并说明原因。

磁盘上的文件有改动时，即使文件名不变，Load Video 也会重新运行。

## 播放器 {#player}

播放器会立即播放所选文件，无需运行：**Play / Pause**（或单击画面）、**Loop**、**Sound**（只让播放器静音，从不影响输出）、波形、播放头时间、**Download** 和 **Fullscreen**。
翻转会直接显示在画面上。缩放和 `force_fps` 不会显示：播放器始终播放源文件本身的帧。

### 波形和选择 {#waveform-and-selection}

视频下方画的是文件音频在**整个文件**上的波形。没有音频的视频显示
一条平线和 **No audio**；播放器照常工作。波形只读取音轨（不解码帧），
视频较长时要稍等片刻才出现（"Analysing audio…"）。

它就是 [Load Audio](#doc/nodes/NexusTools_LoadAudio) 的波形，使用全局 Waveform Color（*Settings > NexusTools >
Load Audio > Waveform Color*），带有同样的播放头和控件。运行时将加载的部分会着色、波形条点亮，其余部分为灰色；
这部分的时间和长度写在波形下方。它按与运行完全相同的规则计算（帧取整、`force_fps`、可变帧率），依据以下第一个已设置的条件：

- 连接了 `start_seconds` 和 / 或 `duration_seconds`：取它们给出的时间范围（[起点和时长输入](#start-and-duration-inputs)）；
- 否则取在波形上画的区域（[区域](#regions)）；
- 否则取 `max_frames` 和 `skip_first_frames` 给出的范围。

只要文件有一部分被排除在外，预览就**只播放选中的部分**：**Play** 从它的起点开始（播到终点后，再按又从起点开始），
播到终点就停，拖动播放头也只能在其中移动。改动某个 Seconds 值、某个区域或某个组件，选择范围和这些界限会立即跟着变，
无需运行，播放中也一样。没有任何部分被排除时，播放整个文件，播到结尾停止。时间都是文件自身的时间，从第一帧算起。

- 在区域内**单击**，从该区域开始播放（播放头已在区域内时，从播放头开始）；播放时，单击另一个区域会跳过去继续播放，单击正在播放的区域则暂停。
  在区域以外单击，从播放头开始播放或暂停。单击要过五分之一秒才生效，这样双击就不会同时被当成单击。
- 播放头可以拖动它的**三角形**来移动，也可以在 **▼ 0:00.000** 输入框中直接输入时间（像 Start / End 一样，用 **↑** / **↓** 或
  滚轮调整；按 **Escape** 恢复原位置）。
- **Loop**（Play 旁边的按钮）让播放循环，而不是播完就停。FULL 模式下循环选中的区域（单击可以换选另一个），
  没有选中区域时循环整个视频。TRIM 和 MERGE 模式下循环整个结果——TRIM 是从第一个区域的起点到最后一个区域的终点，间隙无声；
  MERGE 是各区域依次相接，跳过间隙——选中某个区域也不会改变这一点。打开 Loop 后，**双击**某个区域会立即只循环这一个区域；
  再单击某个区域，就恢复循环整个结果。双击永远不会删除区域。按 Play 停止。Loop 不会被保存，也从不改变输出。

如果连接的值由另一个节点计算，选择范围要到运行时才知道：波形显示 **Selection set at run**，
并播放整个文件。选择为空时（例如起点在结尾或更后），显示 **Empty selection: the run will stop**。
这些都不会改变输出。

### 区域 {#regions}

区域画在波形上，用法与 Load Audio 相同：

| 在波形上 | 作用 |
| --- | --- |
| 在空白处拖动 | 画一个区域。需要几个就画几个。 |
| 拖动边缘 | 调整长度。停止播放时，把边缘拖到播放头附近，它会自动吸附到当前显示那一帧的起点。 |
| 在区域内部拖动 | 移动区域。 |
| **Delete** / **Backspace**（先在区域上按下） | 删除该区域。 |
| 在区域上按下 | 选中该区域：它两端的手柄变为胭脂红。 |
| **Start** / **End**（按钮下方，选中区域时） | 区域的起点和终点，显示为 **0:03.719**（分:秒）：输入 **1:05.250** 或秒数（**65.25**），再按 **Enter**（离开输入框也会生效）；按 **Escape** 恢复原值。按 **↑** / **↓**，或在获得焦点的输入框上滚动滚轮，可以调整光标后面那一位数字（每次 1 s，或 100、10、1 ms）。超过相邻区域或结尾的数值会停在那里（琥珀色边框）；Start 晚于 End，或 End 早于 Start，都会被拒绝（红色边框）。 |
| **Reset**（按钮行上的橡皮擦） | 删除所有区域，即使它们当前被忽略。没有区域时 Reset 显示为灰色。已连接的 Seconds 节点不受影响。 |
| 单击 | 在区域内：从该区域播放（播放时：跳过去；在正在播放的区域内：暂停）。其他位置：播放 / 暂停。 |
| 双击区域（Loop 打开时） | 只循环这个区域；单击恢复循环整个结果（TRIM / MERGE）。 |
| 拖动播放头的三角形 | 在视频中移动。 |

在 **Keep** 下（默认；见下文 **Keep and Replace**），区域就是运行时加载的内容：视频、`audio` 和
`video_frames` 都跟随区域，按 **FULL**、**TRIM** 或 **MERGE** 排列（[时间轴](#timeline-full-trim-merge)）。每个区域都换算成完整的帧，
取整方式与[起点和时长输入](#start-and-duration-inputs)相同。相接或重叠的区域会合并：任何一帧都不会被加载两次。太短、容纳不下一帧的区域，
或完全落在视频结尾之后的区域，会被略过；超出结尾的区域在结尾截断。画了区域却没有一个包含帧时，运行会停止并给出提示信息
（波形显示 **Empty selection: the run will stop**）：重新画区域，或者删掉它们以加载整个视频。

区域会**取代** `max_frames` 和 `skip_first_frames`（它们的值保留，并标明已被忽略：**● regions: max 100 ignored**）。区域随
工作流保存，每次编辑算作一步撤销；在本节点上换一个文件会删除它们。

**没有区域就没有任何变化**。没有区域时，视频的加载结果与没有区域功能时完全一样，无论
模式和 Outside 选项如何设置：所有帧、原始音频，没有黑帧，也没有额外的无声段。你永远不需要画一个覆盖整个视频的区域来得到原片。

连接了 `start_seconds` 或 `duration_seconds` 时，由这两个输入决定：区域保留但被忽略（**● regions ignored**），
也不能编辑；断开这两个输入后，区域重新生效。**Reset** 照样能删除它们。区域从不改动 Seconds
节点。● 标记只是提示：点击它没有任何作用。

### 时间轴：FULL、TRIM、MERGE {#timeline-full-trim-merge}

按钮行上的 **FULL | TRIM | MERGE** 决定区域把视频变成什么样。源文件永远不会被改动。

| 模式 | 结果 | 长度 |
| --- | --- | --- |
| **FULL** | 整个视频。区域内保留原来的画面和声音；区域以外按 **Outside regions** 的选项处理。 | 视频原长 |
| **TRIM** | 从第一个区域的起点到最后一个区域的终点。区域之间：黑帧和无声。 | 这段跨度 |
| **MERGE** | 各区域按时间顺序首尾相接：没有黑帧、没有无声段，接缝处也没有重复帧。 | 各区域的帧数之和 |

只有一个区域时，TRIM 和 MERGE 都只输出这个区域。FULL 模式下，只要至少有一个区域，Start / End 下方的那一行就会显示
**Outside regions**：

| Video | Audio | 区域以外 |
| --- | --- | --- |
| **Black** | **Mute** | 黑帧和无声。 |
| **Keep** | **Mute** | 原始画面，没有声音。 |
| **Black** | **Keep** | 黑帧，原始声音连续不断。 |
| **Keep** | **Keep** | 原始画面和声音。 |

Video **Keep** + Audio **Keep** 会在保留区域的同时还原出原片：可以用它把遮罩后的结果与原片对比，然后
再切回来。TRIM 和 MERGE 模式下以及没有区域时，这些选项会隐藏；它们的值会保留到下次使用。新节点
一开始是 FULL 模式，选项为 Black 和 Mute。在这些模式出现之前保存的、带一个区域的工作流，会以 **TRIM** 模式打开：加载的内容和以前一样。

黑帧的尺寸与输出一致（缩放之后），而且从不需要解码。MERGE 模式下，每个区域的声音都恰好从该区域在输出中的第一帧开始，
所以无论有多少区域、帧率是多少，声画始终同步。没有音频的视频在所有模式下都能用（只是仍然没有 `audio`）。

**Preview**（Outside regions 选项后面的复选框，随工作流保存；新节点默认关闭）决定播放器如何显示区域的效果：

- **打开**：播放器显示运行后的结果。输出为黑帧的地方（FULL 配合 Video Black、TRIM 的间隙，以及 MERGE 中被略去的部分），
  画面变黑并写着 *Outside the regions*；输出无声的地方（FULL 配合 Audio Mute、TRIM 的间隙），声音被静音。
- **关闭**：播放器显示原片的画面和声音，运行时会变黑的地方蒙上一层浅黄色。

无论哪种，Play 在 FULL 模式下都播放整个视频，在 TRIM 模式下播放区域的跨度，在 MERGE 模式下跳过间隙。

### Keep 和 Replace {#keep-and-replace}

Start / End 那一行最右端的 **Keep | Replace** 决定区域的含义。切换时区域本身不会改变；每次切换算作一步撤销。

- **Keep**（默认）：区域就是运行时加载的内容，如上所述。
- **Replace**：区域是要由 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 重新生成的部分，显示为橙色。
  运行时总是加载整个视频（FULL：TRIM 和 MERGE 显示为灰色），区域以外的一切保持原样。选项行变为 **Inside regions**，作用于区域内部：Video **Black** 或 **Keep**，Audio **Mute** 或 **Keep**。
  打开 **Preview** 时，区域内的画面变黑（Video Black）并写着 *Replaced region*，声音在那里被静音（Audio Mute）。
  关闭 Preview 时，保持不变的部分蒙上一层浅蓝色。

对 Regions Generator 来说，要生成的部分在 Keep 下是被略去的部分：FULL 中是区域以外，TRIM 中是区域之间（MERGE 中没有）；
在 Replace 下就是区域本身。

## 控件 {#controls}

| 控件 | 默认值 | 作用 |
| --- | --- | --- |
| `flip_horizontal` | 关 | 每一帧左右镜像。 |
| `flip_vertical` | 关 | 每一帧上下镜像。 |
| `max_frames` | 0 | 从开头起保留多少帧，在 `force_fps` 之后计算。0 = 全部。 |
| `force_fps` | 0 | 恒定的帧率，通过在整个视频中重复或丢弃帧来实现。0 = 视频自身的帧率。 |
| `skip_first_frames` | 0 | 从 `max_frames` 保留的部分开头去掉的帧数。 |
| `custom_width` | 0 | 0 = 原始尺寸。只设宽度时，高度按比例跟随。 |
| `custom_height` | 0 | 0 = 原始尺寸。只设高度时，宽度按比例跟随。 |
| `generate_video_frames` | 关 | 同时把帧作为 IMAGE 批次输出（见 [video_frames](#video-frames)）。 |

它们的执行顺序是：先 `force_fps`，再 `max_frames`，最后 `skip_first_frames`。例如：一段 300 帧的视频，`max_frames` 设为 100、
`skip_first_frames` 设为 10，得到源视频的第 11 到 100 帧，共 90 帧。

- 同时设置 `custom_width` 和 `custom_height` 时，画面会填满这个尺寸，多出的部分从中心裁剪：画面永远不会被
  拉伸变形。缩放使用 Lanczos 算法；翻转在缩放之后进行。
- **可变帧率**（VFR）的视频会被转换为恒定帧率：每个输出帧显示该时刻屏幕上的源帧。
  帧率取 `force_fps`，或视频的平均帧率。
- 不应用旋转元数据和透明通道：帧按存储时的样子以 RGB 读取。
- 如果 `skip_first_frames` 去掉了保留的全部帧，运行会停止并给出提示信息：调低它，或调高 `max_frames`。

## 起点和时长输入 {#start-and-duration-inputs}

两个可选插槽 `start_seconds` 和 `duration_seconds` 在 Standard 和 Advanced 模式下都会显示，用秒数选择帧。它们是
为 [Start Seconds](#doc/nodes/NexusTools_StartSeconds) 和 [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) 准备的（每个节点
只能接到自己对应的插槽；接反会被拒绝），也接受任意 FLOAT。

只要至少连接了一个，它就会**取代** `max_frames` 和 `skip_first_frames`：这两个值保留但被忽略，播放器下方那一行
会注明（例如 **● seconds: max 100, skip 10 ignored**）。

- 只连 `start_seconds`：从这个时间到结尾。只连 `duration_seconds`：从 0 开始，取这个长度。两个都连：取这个时间范围。
- 时间以 `force_fps` 之后（或可变帧率转为恒定之后）的视频为准。第一帧取最接近起点的那一帧，
  时长取整为最接近的整数帧（恰好半帧时向上取整），与 Load Audio 对采样点的处理方式相同。
- 时间范围到视频结尾为止。范围为空时（起点在结尾或更后、时长为 0），运行会停止并给出提示信息。
- 音频跟随这个时间范围，帧仍然只在有节点需要时才解码，而 `video_frames` 只解码这个范围内的帧。

在本节点上换一个文件（从列表选择、上传或拖放）时，一旦浏览器知道了视频长度，就会把已连接的 Start Seconds 设为 0、
Duration Seconds 设为视频长度——除非这个 Seconds 节点还连着另一个 Load Audio 或 Load Video，那样它就保持不变。
加载工作流从不改动它们。视频长度已知时，它就是 Seconds 节点的取值范围，与 Load Audio 相同。

## 音频 {#audio}

`audio` 是文件真实的音轨，截取到所选的帧，并与之同步：第一个输出帧位于 0 s，每个声音
相对于画面保持原来的位置（有区域时，在[时间轴](#timeline-full-trim-merge)规定的地方无声）。`force_fps` 不会改变音频的速度或音高。没有音频流的文件
不输出音频：需要音频的节点这时会停止。

所选部分的音频保存在内存中（48 kHz 立体声每小时约 1.3 GB）。

## video_frames {#video-frames}

`video_frames` 把所选部分作为 IMAGE 批次输出，供接收帧的节点使用。它需要打开 `generate_video_frames`（在 Advanced 中）：这时每一帧
都会一次性解码到内存中，每帧约占 宽 × 高 × 12 字节（一帧 1920 × 1080 约 25 MB），所以长视频或
大尺寸视频需要大量内存。关闭时，由 `video_frames` 供数据的节点会停止并给出提示信息，而不是收到一张空图像。

`video` 输出从不需要它：只要下一个节点接收 VIDEO（例如
[Save Video](#doc/nodes/NexusTools_SaveVideo)），就优先用它。

## 输出 {#outputs}

| 输出 | 类型 | 值 |
| --- | --- | --- |
| `video` | VIDEO | 所选部分。帧由使用它的节点解码。 |
| `audio` | AUDIO | 所选部分的音轨；文件没有音频时为空。 |
| `filename` | STRING | 不含文件夹和扩展名的文件名。 |
| `filename_ext` | STRING | 带扩展名、不含文件夹的文件名。 |
| `width`, `height` | INT | 缩放后的画面尺寸。 |
| `fps` | FLOAT | 所选部分的帧率（设置了 `force_fps` 时就是该值）。 |
| `frame_count` | INT | 所选部分的帧数。 |
| `duration` | FLOAT | 所选部分的时长，单位为秒。 |
| `video_frames` | IMAGE | 所选部分的帧，仅在打开 `generate_video_frames` 时输出。 |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | 供 Regions 节点使用：区域以及剩下要生成的部分（Keep 下：FULL 中为区域以外，TRIM 中为区域之间，MERGE 中没有；Replace 下：区域本身），以所选部分的帧和采样点表示。 |

未经改动的恒定帧率文件（没有设置任何控件、没有区域——或 FULL 配合 Keep + Keep）输出的 VIDEO 就是文件本身：Save Video 这时可以
直接复制它的流，无需重新编码。只要设置了任何控件、有改变结果的区域，或者是可变帧率，就会成为一段新的
选择，在保存时重新编码。

帧率取能与每一帧时间戳都吻合的那个值。标称平均帧率与时间戳不符的文件（某些 MKV 文件，包括 ComfyUI 自己另存的 MKV）会保留真实的帧率和帧数，并在保存时重新编码。

## Standard 和 Advanced {#standard-and-advanced}

底行最右端的 **Standard** / **Advanced** 按钮在两者之间切换；当前模式点亮。

- **Standard**：文件、翻转、上传、播放器，以及输出 `video`、`audio`、`filename`、`filename_ext`、`width`、
  `height`、`region_plan`。
- **Advanced**：另外还有 `max_frames`、`force_fps`、`skip_first_frames`、`custom_width`、`custom_height`、`generate_video_frames`，以及
  输出 `fps`、`frame_count`、`duration`、`video_frames`。

切换只是显示或隐藏：不会重置任何值。在 Standard 下仍保持设置的控件，会在播放器下方列出名称（只是提示：
切换到 Advanced 就能看到它）。`start_seconds` 和 `duration_seconds` 插槽在两种模式下都显示。已连接的高级插槽永远不会被隐藏：节点会停留在 Advanced，断开这条连线之前无法切回 Standard。
在 Standard 下隐藏的控件不接受新连线，即使把连线拖放到节点上也不行：先切换到 Advanced（会有提示信息说明）。

![Advanced 模式下的 Load Video：加载选项以及 fps、frame_count 和 duration 输出](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## 设置 {#settings}

⚙ 面板：**Node**（View，Standard 或 Advanced）。**Save** 把它应用到本节点；**Save as default** 还会让它成为每个新 Load Video
初始使用的视图。**Reset** 显示你保存的默认值，**Factory reset** 显示 Standard，按 Save 后才生效。已连接高级插槽时，
视图保持 Advanced。

![Load Video 设置面板：Node、View](asset/help/nodes/nexustools_load_video_03_settings.webp)
