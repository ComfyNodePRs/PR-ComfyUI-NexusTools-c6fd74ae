# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

把视频**原始文件**中的帧保存为 PNG 文件：第一帧或最后一帧、播放头所在的帧、一段范围，或者全部帧；可以取自整个视频，也可以取自 [Load Video](#doc/nodes/NexusTools_LoadVideo) 上画出的区域。

用它可以得到原画质的静帧：一张要修图的画面、一张缩略图，或者给 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 用的 Last Frame 图片。点击 **Extract** 按钮会立即开始导出，不需要 Queue Prompt；帧是一张一张解码的，所以即使导出很长，占用的内存也很少。这个节点**没有输出**（没有 IMAGE，内存里也没有帧批次），工作流运行时它什么也不做。

![Regions 标签页上的 Video Frame Extractor：两个区域、它们的选项和预览，以及 Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## 连接 {#connections}

| 插槽 | 说明 |
| --- | --- |
| `video` | Load Video 的 `video` 输出。 |
| `video_frames` | Load Video 的 `video_frames` 输出。 |
| `region_plan` | Load Video 的 `region_plan` 输出。**Regions** 标签页需要它。 |

这些插槽只是告诉节点**要跟随哪个 Load Video**：没有任何帧经过它们，也不需要 `generate_video_frames`。**Video** 标签页连一个插槽就够了；**Regions** 标签页需要 `region_plan`。所有已连接的插槽都必须来自同一个 Load Video，否则 Extract 保持禁用，旁边的一行文字会指出要修正哪些插槽。

节点**实时**跟随这个 Load Video，不需要 Run：它的文件、帧率、播放头和区域。Destination 下方的一行文字显示文件名、帧数、帧率和时长。更换文件、移动播放头或画出区域，节点都会立即更新，而且从不向 Load Video 写回任何东西。

## Video 标签页 {#video-tab}

从**整个原始文件**导出，第 1 帧就是文件的第一帧，不需要区域。**FULL**、**TRIM**、**MERGE**、**Video Black**、`force_fps`、`max_frames`、`skip_first_frames`、缩放和翻转全部不起作用：每个 PNG 都是文件中原本的那一帧，尺寸与文件本身相同。

## Regions 标签页 {#regions-tab}

按时间顺序，为 Load Video 上画出的每个区域显示一个带边框的分区：**Region 1**、**Region 2**...，标出它在原始文件中的帧和长度。相互接触的区域算作一个，与 Load Video 上一样。和 Video 标签页一样，这里读取的是原始文件的帧：FULL、TRIM、MERGE 和 Video Black 在这里都不起作用。

每个区域都有**自己的**选项、Range、预览、Extract 按钮和导出记录，每次 Extract 只导出这一个区域。

**Range** 在区域内部计数，而**文件名和说明文字始终给出原始文件中的帧号**。例如一个覆盖原始文件第 57 至 92 帧（36 帧）的区域：

| Range 输入框 | 原始帧 | 文件 |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### 区域改变时 {#when-a-region-changes}

| 在 Load Video 上 | 在这个节点中 |
| --- | --- |
| 移动区域或调整其长度 | 它保留自己的选项。First、Last 和 Range 随之指向其他原始帧，预览跟着变化，下一次导出的文件夹名会带上新的帧号。 |
| 区域移到另一个区域之前或之后 | 区域按时间顺序重新编号，选项仍跟着各自的区域。之后的文件夹和文件使用新编号。 |
| 区域变得比 Range 的 Start Frame 还短 | Range 不为这个区域导出任何帧；如果没有其他选项指定帧，Extract 旁边的一行文字会说明这一点。 |
| 画出新区域 | 一开始什么都没勾选。 |
| 删除区域 | 它的分区消失，其他区域保留各自的选项。撤销会把它连同原来的选择一起恢复。 |

正在进行的导出和已经写出的文件都不受影响：导出使用的是点击 Extract 那一刻节点显示的内容。

## 提取选项 {#extraction-options}

可以勾选任意组合的选项，它们合起来构成一次导出。

| 选项 | 导出什么 | 例子 |
| --- | --- | --- |
| **First Frame** | 视频或区域的第一帧。 | 镜头干净的开头，当作起始画面。 |
| **Last Frame** | 视频或区域的最后一帧。 | 片段的结尾，以便从这里接着生成。 |
| **All Frames** | 视频或区域的每一帧。 | 36 帧的区域得到 36 个 PNG 文件。 |
| **Range** | 从 **Start Frame** 到 **End Frame** 的帧，首尾都包括在内。 | Start Frame 10、End Frame 12 得到 3 个 PNG 文件。 |
| **Playhead** | 点击 Extract 时 Load Video 播放头所在的帧。 | 停在你想要的那个画面上，然后 Extract。 |

在 Range 输入框中，按 **↑** / **↓** 或滚动鼠标滚轮（输入框获得焦点时）每次移动一帧，按住 **Shift** 再按方向键每次移动十帧；手动输入的数字在按 **Enter** 或离开输入框时生效。数值始终在 1 到总帧数之间，End Frame 永远不会早于 Start Frame。

**Regions 标签页上的 Playhead**：只有当播放头当前的原始帧落在某个区域内时，这个选项才为该区域导出帧。其他区域的分区会显示 **Playhead (frame N) is outside this region**，它们的其他选项照常导出。

同一帧被两个选项选中时，会得到两个文件（每个选项一个），但只解码一次。

## 预览 {#previews}

**First**、**Last**、Range 的 **Start** 和 **End**，以及 **Playhead**，各显示一张缩略图和它的原始帧号，例如 `Start · 59`。**All Frames** 不显示缩略图，只显示帧数。

缩略图放在 160 × 90 px 的 16:9 方框里；其他比例的视频保持原比例，四周留黑边。新节点宽 720 px，一行能放四张，第五张会换到下一行，除非你把节点拉宽。以较窄宽度保存的节点保持原宽度，换行也会更早。

预览从不影响导出：每个 PNG 都从原始文件以完整尺寸写出。

## Destination {#destination}

**Destination** 位于节点顶部，只属于这个节点。留空时，节点使用 **Default Output Directory**（以灰色显示在输入框中），出厂值为 `Output`。Extract 旁边的一行文字显示下一次导出会写到哪里。

| 你输入 | 写到哪里 |
| --- | --- |
| `Output` | ComfyUI 的输出文件夹本身。 |
| `Output/Frames` 或 `Frames` | 输出文件夹中的 `Frames` 文件夹，需要时自动创建。 |
| `D:/Frames` | 这个文件夹。只有在运行 ComfyUI 的那台电脑上操作时，才接受完整路径。 |
| `\\server\share\frames` | 这个网络文件夹（UNC），条件同上，并且 Windows 要能访问到它。 |

**Browse…** 会**在运行 ComfyUI 的电脑上**打开 Windows 的文件夹对话框（而不是在显示浏览器的电脑上），并定位到当前的目标位置。ComfyUI 输出文件夹内的文件夹写成 `Output/...`，其他文件夹写成完整路径。关闭对话框不会改变任何东西。如果对话框被其他窗口挡住了，再点一次 **Browse…**，它会回到最前面。

### 文件夹和文件名 {#folders-and-file-names}

每次导出都会在目标位置新建**一个自己的文件夹**。每个文件名以视频名称开头，后面依次是区域（如果有）、选项和原始帧号：

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` 是 Load Video 中文件的名称，不带扩展名。重音字母和空格都会保留；只有 Windows 不允许的字符才会变成 `_`。
- `VIDEO` 表示 Video 标签页。`REGION_01_0057-0092` 表示 Region 1，以及它的第一个和最后一个原始帧。
- `R01` 是区域编号；选项写作 `first`、`last`、`all`、`range` 和 `playhead`。
- 帧号从 1 开始，至少四位数；视频达到 10,000 帧或更长时，位数会更多。

**再次提取从不覆盖任何东西**：文件夹名末尾的编号是现有最大编号加 1（未完成的导出也算在内），中间的空缺从不填补。如果删掉编号最大的文件夹，这个编号就又可以用了。

## 进度、记录和 Cancel {#progress-history-and-cancel}

正在进行的导出会在它的 Extract 按钮下方显示进度，例如 **Exporting 12 / 100 PNG**，同时显示文件夹、进度条和 **Cancel**。多个导出可以同时进行，你也可以继续工作：预览照常实时更新，你做的任何改动都不会影响正在进行的导出。每个 Extract 都会列出最近三次导出。这份记录只属于当前打开的页面：刷新页面会清空它，但不会停止正在进行的导出。

**Cancel** 会停止这次导出；ComfyUI 队列的取消按钮则不会。已经写出的 PNG 文件会保留，文件夹名末尾加上 `_incomplete`，例如 `RG_00005_VIDEO_0003_incomplete`。如果什么都还没写出，文件夹会被删除。失败的导出（例如磁盘已满）按同样方式处理，并显示错误原因。

### 长视频 {#long-videos}

- 无论导出多长，内存占用都基本不变：帧是逐张解码、逐张写出的。
- **不会事先检查磁盘空间**。PNG 是无损格式，文件大小取决于分辨率和画面内容，所以请先用 Range 试导几帧，估算每帧的大小。
- **All Frames** 每帧一个文件：30 fps 的一小时视频，会在一个文件夹里生成 108,000 个 PNG 文件。有些应用程序打开这样的文件夹会很慢。

## 设置 {#settings}

点击节点的 **⚙** 打开 **Video Frame Extractor Settings**，里面是这个节点的 Destination 和[预览颜色](#preview-colors)的草稿。保存之前什么都不会保存；改颜色时，节点上会即时显示。

| 控件 | 作用 |
| --- | --- |
| **Browse…** | 把选中的文件夹放进草稿，但不保存。 |
| **Reset** | 清空草稿中的 Destination（保存后，节点重新跟随 Default Output Directory），并放入新节点的初始颜色。 |
| **Factory reset** | 把 `Output` 和出厂颜色放进草稿，其他什么都不变。 |
| **Save** | 把草稿写入**这个节点**（Destination 和颜色），算作一步撤销。 |
| **Save as default** | 先做同样的事，再把草稿中的颜色设为每个**新**节点的初始颜色，把草稿中的 Destination 设为 **Default Output Directory**。Destination 为空时，这个默认值保持不变。 |
| **×**、**Escape**，或在面板外点击、滚动滚轮 | 关闭面板；草稿丢弃，节点重新显示自己的颜色。 |

Default Output Directory 也可以在 *Settings > NexusTools > Video Frame Extractor* 中设置。修改它会立即更新所有 Destination **为空**的节点。节点上已经设置的 Destination **从不被覆盖**，包括 **Save as default** 刚刚写入当前节点的那个：即使之后默认值改变，这个节点也会保留它。

## 预览颜色 {#preview-colors}

节点 ⚙ 面板的 **Preview Colors** 分区中有五种颜色，用于选项标签和缩略图下的说明文字，从不改变画面本身：

| 颜色 | 默认值 | 着色对象 |
| --- | --- | --- |
| **First Frame** | `3fcfae` | First Frame 的标签和说明文字。 |
| **Last Frame** | `f2a541` | Last Frame 的标签和说明文字。 |
| **Playhead** | `62c9f2` | Playhead 的标签和说明文字。 |
| **Range Start** | `b9a3f5` | Range 的标签，以及它的 Start 说明文字。 |
| **Range End** | `b9a3f5` | Range 的 End 说明文字。 |

每个节点都有自己的颜色。新节点使用 **Save as default** 保存的颜色，*Export node defaults* 和 *Import node defaults*（*Settings > NexusTools > Node Defaults*）会一并导出、导入这些颜色；修改它们从不影响已有的节点。在这些颜色移到节点面板之前保存的节点，保留它当时显示的颜色。

![Video Frame Extractor Settings 面板：Destination 和 Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## 示例 {#examples}

**视频中的一帧**：从 Load Video 连接 `video`，把 Load Video 的播放头移到想要的画面，在 Video 标签页上勾选 **Playhead**，然后点击 **Extract**。

**一个区域的开头和结尾**：在 Load Video 上画出区域，并连接 `region_plan`。在 **Regions** 标签页上，在该区域的分区中勾选 **First Frame** 和 **Last Frame**，然后点击它的 **Extract**。

**一个区域中的一段 Range**：在该区域的分区中勾选 **Range**，然后设置 Start Frame 和 End Frame，从区域开头算起。缩略图和文件名显示的是原始帧号。

**视频的每一帧**：在 Video 标签页上勾选 **All Frames**，确认目标磁盘空间足够，然后点击 **Extract**。

**在 ComfyUI 之外修改一帧**：先把它提取出来，在你的修图软件中编辑 PNG，再用 ComfyUI 的 Load Image 节点加载。例如把这个节点连到 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 上某个区域的 **First Frame** 或 **Last Frame** 插槽，并选择 **External**。

## 限制与故障排除 {#limitations-and-troubleshooting}

- 视频必须位于 ComfyUI 的输入文件夹中，和 Load Video 使用它时一样。支持可变帧率的视频文件：按时间戳查找它们的帧。
- **Browse…** 只在 Windows 上可用。从另一台电脑操作，或 ComfyUI 作为 Windows 服务运行时，它会被拒绝。请改为在 Destination 中直接输入文件夹。
- 从另一台电脑操作时，Destination 只能位于 ComfyUI 的输出文件夹之内。
- 如果导出过程中 ComfyUI 本身被关闭，文件夹会保留已经写出的 PNG 文件，但名称中不会带 `_incomplete`。

| 提示信息 | 处理方法 |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | 把一个插槽连到 Load Video。 |
| **The Load Video shows no file** | 在 Load Video 上选择一个视频。 |
| `<file>: not found` | 文件已经不在 ComfyUI 的输入文件夹中：请在 Load Video 上重新选择。 |
| **Regions tab unavailable: connect region_plan from the Load Video** | 从同一个 Load Video 连接 `region_plan`。 |
| **No region is drawn on the Load Video** | 画出一个区域，或者使用 Video 标签页。 |
| **... does not come from the Load Video #N the frames come from** | 把列出的所有插槽连到同一个 Load Video。 |
| **Check what to export** | 至少勾选一个选项。 |
| **The playhead is outside this region** | 把播放头移进这个区域，或者勾选其他选项。 |
| **Range starts after the region's N frames** | 调小 Start Frame。 |
| **... changed on disk after the node read it** | 文件已被替换：等预览重新显示它，然后点击 Extract。 |
| **... is accepted only from the computer ComfyUI runs on** | 使用 ComfyUI 输出文件夹内的文件夹，或者到那台电脑上操作。 |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | 修改 Destination 中的文件夹。 |
| **... cannot be used** | 无法创建或写入这个文件夹：请检查路径、权限和磁盘。 |
