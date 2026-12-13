# Start Seconds - NexusTools {#start-seconds-nexustools}

用按钮、滑块或数值输入框设置一个以秒为单位的开始时间，发送给 [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) 或 [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)，决定它们从哪里开始。

它的 `start_seconds` 输出是一个普通数字（FLOAT），所以也能连到任何其他 FLOAT 输入。在 **Input** 显示模式下，数值也可以改由 `value_in` 插槽提供。数值随工作流保存，并原样发送：节点不做任何计算。

## 设置数值 {#setting-the-value}

节点以三种**显示模式**之一显示数值，在它的 ⚙ 面板中选择：

| 模式 | 节点显示什么 |
| --- | --- |
| **Buttons**（默认） | 预设按钮（出厂：0、1、2、5、10、20 s）和一个数值输入框。当前值对应的按钮会高亮。 |
| **Slider** | 一个滑块和一个数值输入框。 |
| **Input** | 只有数值输入框，`value_in` 插槽处于启用状态（见下文）。 |

在任何模式下，你都可以在输入框中直接输入数值，或在其中按 **Arrow Up** / **Arrow Down**，每次增减一个 **Step**（有连线设定输出时除外）。数值永远不会低于 ⚙ 面板中的 **Min**（默认 0 s），也没有上限，只受[下文](#when-it-feeds-a-load-audio-or-a-load-video)所述的文件时长限制。数值精确到微秒。

![Buttons 模式下的 Start Seconds：预设按钮和数值输入框](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Slider 模式下的 Start Seconds](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Input 模式下的 Start Seconds：只有数值输入框](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## value_in 插槽 {#the-value-in-socket}

节点有一个输入插槽 `value_in`（FLOAT），在每种模式下都会显示：

- **Input** 模式：连到 `value_in` 的值就是输出。输入框变为只读并显示这个值；如果这个值要到工作流运行时才知道，输入框保持为空，并标注 **at run**。什么都没连时，使用输入框中的值。
- **Buttons** 和 **Slider** 模式：插槽**不起作用**，它的标签会注明这一点。新的连接会被拒绝，并给出提示信息。在 Input 模式下建立的连线，切换模式后仍会保留，从不断开，但会被忽略：节点输出自己的值，为这条连线提供数据的节点也不会为它运行。

有两种连线总是被拒绝：来自 [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) 的连线（开始时间和时长接反了），以及会形成回环的连线（本节点直接或间接地为它要读取的节点提供数据）。一个 Start Seconds 可以读取另一个 Start Seconds。

由 Input 模式的节点提供数据的 Load Audio 或 Load Video，如果运行前就能知道连接的值（另一个 Seconds 节点、一个 Primitive Float），会直接预览这个值；否则会提示选择范围在运行时确定。在这个加载节点上换一个文件，从不会改变数值来自 `value_in` 的节点。

**旧工作流**。在有 `value_in` 之前，连线可以接到节点隐藏的数值上。如果这条连线来自一个 FLOAT，且既不是 Duration Seconds，也不构成回环，它会被移到 `value_in`，节点切换到 Input 模式：运行结果不变。其他这类连线都留在原处，仍然设定输出；打开工作流时，会有一条提示信息指出是哪个节点：请删除这条连线，然后在 Input 模式下连接到 `value_in`。

## 连到 Load Audio 或 Load Video 时 {#when-it-feeds-a-load-audio-or-a-load-video}

当节点连到 Load Audio 或 Load Video 的 `start_seconds` 输入（直接连接或经过 Reroute），并且文件时长已知时，这个时长就成为节点的取值范围（同时连着多个加载节点时，取最短的那个）：

- 滑块的终点就是这个时长；
- 超出它的预设按钮会被禁用；
- 输入框中的值不能超过它（从 `value_in` 收到的值则原样传递）；
- 保存的值如果比文件还长，会按文件时长显示和输出，但保存的值本身仍保留，换成更长的文件时会恢复它。

在它连接的 Load Audio 或 Load Video 上换一个文件时，节点会回到 0；如果它同时还连着另一个这样的加载节点，则保持不变。打开工作流从不会改变它。

Start Seconds 只能连到 Load Audio 或 Load Video 的 `start_seconds` 输入：连到它们的 `duration_seconds` 会被拒绝（那里请用 [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)）。

## 设置 {#settings}

⚙ 面板中是这个节点自己的设置：

- **Display mode**：Buttons、Slider 或 Input。立即生效。
- **Button color**：选中的预设按钮的颜色，或 **Use NexusTools default**（使用 *Settings > NexusTools > Appearance* 中的 **NexusTools Default Color**，并实时跟随）。立即生效。
- **Slider**：**Min**、**Max**（出厂 0 至 20 s）和 **Step**（出厂 0.1 s）。只有在 Load Audio / Load Video 的文件时长未知时，Max 才起作用。
- **Preset buttons**：按钮的数值，按你定的顺序排列。**Add** 添加节点的当前值；每一行都可以上移、下移或删除。

**Save** 把面板中的设置应用到这个节点。**Save as default** 还会把这些设置作为每个新 Start Seconds 节点的初始设置。**Reset** 显示你保存的默认值，**Factory reset** 显示出厂值；两者都不改变显示模式和按钮颜色，并且在你保存之前什么都不会变。Max 必须大于 Min，Step 必须大于 0；否则面板会给出提示，并且不保存。

![Start Seconds 的设置面板：Display mode、Button color、Slider 和 Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
