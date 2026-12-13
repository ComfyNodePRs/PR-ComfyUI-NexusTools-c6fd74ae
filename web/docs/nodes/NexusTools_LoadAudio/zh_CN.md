# Load Audio - NexusTools {#load-audio-nexustools}

加载一个音频文件，或另一个节点输出的 AUDIO，在节点里查看波形并试听。

如果只需要其中一部分，比如录音里的一句话，就把它标记为**区域**，再选择这些区域的排列方式（**FULL**、**TRIM** 或 **MERGE**），然后把结果送往工作流的后续节点。声音本身保持原样：不重采样、不混音、不改电平，输出保留音源的采样率和全部声道。

![Standard 模式下的 Load Audio：一个文件、带两个区域的波形、Play、FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## 音源 {#source}

`audio` 这一行就是音源，有两种：

- ComfyUI 输入文件夹中的**一个文件**，在列表中选择。列表里有音频文件，也有视频文件（取其音轨）。点击 **choose file to upload**
  添加文件，或直接把音频文件拖放到节点上。输入文件夹里已有的同一文件会直接复用；名称已被占用的另一个文件会保存为 `name (1).ext`。
- 连接到 `audio` 插槽的**任意 AUDIO**。这一行随即显示它的来源；断开连接后，你原先选择的文件会回来。在已连接时选择、上传或拖放文件，
  会先断开这条连接。

音源是文件，或是来自文件加载节点（例如核心的 Load Audio）的连线时，不用运行就能看到波形。由其他节点计算出的音频，要等工作流运行后才知道：
这一行显示 **External Source**，波形在运行后出现。

换了新的音源，原来的区域就会清空，因为你画的区域属于之前那段音频（打开了 **Keep Regions** 时除外，见下文）。重新加载工作流、撤销或切换标签页都不算换音源：区域会保留。

磁盘上的文件有改动时，即使文件名不变，Load Audio 也会重新运行。

## 区域 {#regions}

区域就是音源中要保留的一段。**没有区域就表示整个音源**。

- **画**区域：在波形空白处拖动（移动 5 像素或以上才算拖动，否则算单击）。想画几个就画几个。
- **移动**区域：拖动区域内部。**调整长度**：拖动它的边缘。区域既不会重叠，也不会合并：移动或调整的区域碰到相邻区域就停下（两个区域可以首尾相接）。停止播放时，把边缘拖到播放头附近，它会自动吸附到播放头上。
- **选中**区域：在区域上按下（选中期间，它两端的手柄变为胭脂红）。然后按 **Delete** 或 **Backspace** 即可删除（这个按键不会再传给画布的其他部分）。
- **Start** / **End**（按钮下方）：选中区域的起点和终点，显示为 **0:03.719**（分:秒）。可以输入 **1:05.250** 或秒数（**65.25**），再按 **Enter**（离开输入框也会生效）；按 **Escape** 恢复原值。按 **↑** / **↓**，或在获得焦点的输入框上滚动鼠标滚轮，可以调整光标后面那一位数字（小数点前每次 1 s，小数点后依次为 100、10 或 1 ms）。超过相邻区域或音源末尾的数值会停在那里（琥珀色边框）；Start 晚于 End，或 End 早于 Start，都会被拒绝（红色边框）。没有选中区域时，两个输入框都为空并显示为灰色。
- **Clear**（橡皮擦按钮）删除所有区域，恢复为整个音源。双击永远不会删除区域。
- **Keep Regions**（在 Loop 旁边，随工作流保存）：关闭时（默认），换一个音源就会清空区域；打开时，区域保持在原来的时间位置
  （音源变短时在末尾截断）。只有运行后才知道内容的连接音频，声音变了才算换了音源；新一次运行得到相同的声音则不算。用橡皮擦（**Clear**）清空区域时，Keep Regions 也会随之关闭。
- 每次改动都可以撤销（Ctrl+Z）和重做，并随工作流保存。

区域边缘会对齐到最近的采样点（恰好落在两个采样点正中时取后一个）。超出音源末尾的区域（因为连接的音频或磁盘上的文件变短了）会在末尾截断；
完全落在末尾之后的区域不包含任何内容（见 [错误](#doc/nodes/NexusTools_LoadAudio#errors)）。

## FULL、TRIM 和 MERGE {#full-trim-and-merge}

这三个按钮决定区域如何变成输出。举例：一段 60 s 的音源，区域位于 8-12 s、20-26 s 和 40-43 s：

| 模式 | 输出 | 长度 |
| --- | --- | --- |
| **FULL**（默认） | 保留音源原来的时间轴，区域以外都是无声。 | 60 s |
| **TRIM** | 从第一个区域的起点到最后一个区域的终点，整体移到从 0 开始。区域之间的间隙保留，为无声。 | 35 s |
| **MERGE** | 各区域按在音源中的顺序首尾相接，没有间隙。 | 13 s |

没有区域时，三种模式都原样输出整个音源。Mixer 的轨道也用同样的规则；由 Load Audio 供音的 Mixer 不用运行就能显示这里的选择。

## 播放 {#playback}

- **Play**（▶）从播放头开始，播放输出将包含的内容：FULL 模式播放整个文件，区域以外无声；TRIM 模式从第一个区域的起点播到最后一个区域的终点，间隙无声；MERGE 模式只播放各区域，跳过间隙。再按一次暂停。
- 在区域内**单击**，从该区域开始播放（播放头已在区域内时，从播放头开始）；播放时，单击另一个区域会跳过去继续播放，单击正在播放的区域则暂停。
  在区域以外单击，从播放头开始播放或暂停。单击要过五分之一秒才生效，这样双击就不会同时被当成单击。
- 播放头用它的**三角形**拖动：拖到哪里，就能听到哪里的声音。也可以在底行末尾的 **▼ 0:00.000** 输入框中直接输入时间，
  或像 Start / End 一样用 **↑** / **↓** 或滚轮调整；按 **Escape** 恢复原位置。
- **Loop**（Play 旁边的按钮）让播放循环，而不是播完就停。FULL 模式下循环选中的区域（单击可以换选另一个），
  没有选中区域时循环整个音源。TRIM 和 MERGE 模式下循环整个结果——TRIM 是从第一个区域的起点到最后一个区域的终点，间隙无声；
  MERGE 是各区域依次相接，跳过间隙——选中某个区域也不会改变这一点。打开 Loop 后，**双击**某个区域会立即只循环这一个区域；
  再单击某个区域，就恢复循环整个结果。双击永远不会删除区域。按 Play 停止。拖动区域边缘时，Loop 会跟着变；
  它只影响试听：不会被保存，也从不改变输出。

波形显示出来后就能播放（**External Source** 要等运行之后）。播放状态不保存在工作流中。

## 起点和时长输入 {#start-and-duration-inputs}

在 Advanced 模式下，两个可选输入会用**一个**区域取代所有区域：

- 只连 `start_seconds`：区域的总跨度（从第一个起点到最后一个终点；没有区域时为整个音源）移到从这个时间开始，长度不变。
- 只连 `duration_seconds`：跨度的起点不变，长度改为这个值。
- 两个都连：区域就是 start → start + duration。

区域在音源末尾截断（从不补齐），FULL / TRIM / MERGE 模式照常作用于它。这两个输入连接期间，波形显示它们给出的区域，不能编辑。

[Start Seconds](#doc/nodes/NexusTools_StartSeconds) 和 [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) 就是为这两个输入准备的：
不用运行，它们的值就会显示在波形上，而且它们自己的数值不能超过音源长度（从 `value_in` 收到的值会原样传下去，再在音源末尾截断）。
每个节点只能接到自己对应的输入：把 Start Seconds 接到 `duration_seconds`（或反过来）会被拒绝。Primitive Float 的值也能在运行前显示；
其他任何节点计算出的值（包括由这种节点供值、处于 Input 模式的 Seconds 节点）要运行后才知道。

音源改变时（换了一个文件，或连线改指向另一个已知文件），已连接的 Start Seconds 会被设为 0，Duration Seconds 会被设为新的长度——
除非这个 Seconds 节点还连着另一个加载节点。

## 输出 {#outputs}

| 输出 | 类型 | 值 |
| --- | --- | --- |
| `audio` | AUDIO | 选中的内容，包含所有声道。 |
| `filename` | STRING | 不带扩展名的文件名；连接 AUDIO 时为空。 |
| `filename_ext` | STRING | 带扩展名的文件名；连接 AUDIO 时为空。 |
| `seconds` | FLOAT | `audio` 的长度。 |
| `left` | AUDIO | `audio` 的第 1 声道，作为单声道输出。 |
| `right` | AUDIO | `audio` 的第 2 声道，作为单声道输出（单声道音源时仍是第 1 声道）。 |
| `start_seconds` | FLOAT | `audio` 在音源中的起点：FULL 模式为 0，TRIM 和 MERGE 模式为第一个区域的起点。 |
| `end_seconds` | FLOAT | `audio` 在音源中的终点：FULL 模式为音源末尾，TRIM 和 MERGE 模式为最后一个区域的终点。 |
| `source_seconds` | FLOAT | 整个音源的长度。 |
| `channels` | INT | 音源的声道数。 |
| `sample_rate` | INT | 音源的采样率。 |

MERGE 模式去掉了间隙，所以 `seconds` 比 `end_seconds` - `start_seconds` 短。

### Standard 和 Advanced {#standard-and-advanced}

**Standard** 只显示 `audio` 和 `filename` 两个输出；**Advanced** 显示全部输出，以及起点 / 时长两个输入。用
**STD | ADV** 切换按钮（在按钮行和 Start / End 的右侧，当前模式点亮）在两者之间切换；两种模式下输出的编号不变。已连接的高级插槽永远不会被隐藏：节点会停留在
Advanced，**Disconnect Advanced** 只断开这些连线（`audio` 和 `filename` 的连线保留）。

![Advanced 模式下的 Load Audio：start_seconds / duration_seconds 输入和全部输出](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## 错误 {#errors}

- **the regions hold no sample**：所有区域都在音源之外（例如连接的音频或磁盘上的文件变短了；没有打开 Keep Regions 时，换一个文件会清空区域）。清空区域或重新画。
- **the selection ... is empty or outside**：`start_seconds` 位于音源末尾或更后，或者 `duration_seconds` 为 0。
- **the regions ... overlap**：只有在工作流文件里手写区域时才会出现。

## 设置 {#settings}

⚙ 面板里是本节点自己的设置：

- **Waveform**：波形颜色，**Global** 或 **Custom**（见下文[波形颜色](#waveform-color)）。
- **Outputs**：Standard 或 Advanced，以及 **Disconnect Advanced**。

**Save** 把这些设置应用到本节点。**Save as default** 先保存到本节点，再写入 Load Audio 的全局设置：每个新 Load Audio 初始使用的
**Default Output Mode**；节点处于 Custom 时，还会把它的颜色写为共享的 Waveform Color（节点本身仍是 Custom）。新的 Load Audio 一开始处于 Global。**Reset** 显示全局设置（Global、Default Output Mode），按 Save 后才生效。**Factory reset** 会立即把共享的 Waveform Color 恢复为 `#6FB3FF`（直接保存，作用于所有处于 Global 的节点），并把本节点恢复为 Global（直接保存：**×** 无法撤销）；出厂输出模式 Standard 只是显示出来，按 Save 后才生效。

![Load Audio 设置面板：Waveform 颜色和 Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

### 波形颜色 {#waveform-color}

⚙ 面板的 Waveform 行先显示 **Global** 或 **Custom**，后面是色块：

- **Global**：节点用共享的 Waveform Color（*Settings > NexusTools > Load Audio > Waveform Color*）绘制。出厂值是
  `#6FB3FF`，但你可能已经在那里改过。共享颜色一改，所有处于 Global 的节点立即跟着变。
- **Custom**：节点有自己的颜色。点击色块，颜色选择器会直接打开；选一种新颜色，它就成为本节点自己的颜色——不需要先打开什么开关。打开选择器后没选新颜色就关掉，什么都不会变。
  共享颜色的改动不会影响处于 Custom 的节点。
- **Use global color**（只在 Custom 时显示）：去掉本节点自己的颜色，波形立即恢复为共享颜色。共享颜色本身不变。

选颜色时，波形会实时显示该颜色。只有按 **Save**（或 **Save as default**）才会保留；用 **×** 关闭面板，会恢复节点原来的颜色。节点自己的颜色随工作流保存。

## 旧工作流 {#older-workflows}

用以前单一 Start / End 选择保存的工作流，加载后得到的采样点完全相同：没有选择的变成 FULL 模式、没有区域；有选择的变成 TRIM 模式、一个区域。

`regions` 和 `timeline_mode` 只能在节点上设置，没有输入插槽。旧工作流中连到它们之一的连线会保留，并且仍会取代节点上的设置值：
加载工作流时会有警告说明这一点。删除这条连线，就能重新在节点上编辑。
