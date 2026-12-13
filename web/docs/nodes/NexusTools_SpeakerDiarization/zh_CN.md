# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

把一段录音按说话人拆开，每人一条轨道，最多**四**条；另外输出 `vocals`（只有人声）和 `non_vocals`（人声以外的全部内容）。

想单独拿出某个人的声音时就用它，比如接在 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 或 [Mixer](#doc/nodes/NexusTools_Mixer) 之前。说话人日志（speaker diarization，也常称“说话人分离”）就是找出谁在什么时候说话。这个节点需要一个 [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) 把人声从其他声音中分离出来，还需要一个 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 来区分不同的说话人。在它的波形编辑器里，你可以检查结果、试听，并手动修正。

![处于 Pause 状态的 Speaker Diarization：Regenerate、Continue、Manual Selection 以及各说话人、人声和非人声的波形](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## 连接 {#connections}

| 输入 | 说明 |
| --- | --- |
| `separation_model` | 来自 [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) 的模型。必需。 |
| `diarization_models` | 来自 Diarization Models Loader 的模型包。可选：**Manual Selection** 为 ON 时不需要。 |
| `audio` | 要处理的混合音频。 |
| `num_speakers` | `0`：由模型判断有几个说话人。`1`-`4`：由你指定人数。 |

| 输出 | 说明 |
| --- | --- |
| `speaker_1` ... `speaker_4` | 每个说话人一条轨道，长度与输入相同：该说话人的区域内是人声，其余位置都是无声。没用到的说话人输出一条全长的无声轨道。 |
| `vocals` | 分离出的人声。 |
| `non_vocals` | 人声以外的全部内容。 |
| `segments_info` | 各区域及其产生方式（见下文 [segments_info](#segments-info)）。 |
| `num_speakers` | 找到的说话人数（Manual Selection 下：至少有一个区域的说话人数，一个都没有则为 `0`）。 |

说话人轨道始终从 `vocals` 中切出，从不取自原始混音。

## 运行哪个模型 {#which-model-runs}

运行的是加载节点中开启的那个模型；加载节点只允许开启一个。如果这个模型没有就绪（文件缺失、不完整或缺少它的 Python 包），节点会报错停止：它绝不会悄悄换用别的模型。没有开启任何模型、开启了多个模型，或者没有连接加载节点，错误信息都会说明。

模型 D 必须明确指定 `num_speakers`（1-4），而且从不把重叠语音同时放进两条轨道：见 [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)。

只有实际运行的模型才会被加载。各个状态的含义见 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status) 页面。

## Minimum Region Duration {#minimum-region-duration}

用它去掉非常短的区域，比如一声咳嗽，或者被分给错误说话人的一个单词。这是本 Speaker 节点 ⚙ 面板（**Diarization** 分组）中的一项设置：0 至 5000 ms，默认 0。说话人日志完成后，凡是短于这个值的说话人区域都会被删除；长度正好等于这个值的区域会保留，设为 0 则保留全部区域。不会移动任何边界，不会合并相邻区域，重叠部分也保持不变。如果某个说话人一个区域都不剩，就会被移除，后面的说话人依次上移一条轨道（例如 `speaker_3` 变成 `speaker_2`）；这时 `num_speakers` 只统计剩下的说话人，`segments_info` 中也会注明。这条规则对所有模型都一样：A、B、C 和 D。

修改它不会改变当前显示的波形：先点击 **Save**，再 Run 或 Regenerate，才能得到新结果。在这项设置出现之前保存的工作流，会沿用原来 `min_duration_on_ms` 输入的值。

## Manual Selection {#manual-selection}

打开 **Manual Selection** 会跳过说话人日志：每个说话人的区域由你自己画。人声照样会被分离，但不会加载或运行任何说话人日志模型，所以不需要加载节点。说话人轨道只在你画出的区域内从人声中切出。`diarization_models`、`num_speakers` 和 Minimum Region Duration 都不起作用。例外：一旦选中了其他说话人日志模型，下一次 Run 就会用它进行说话人日志（见下文）。

把 Manual Selection 设为 ON 时，当前显示的区域会保留下来作为起点，所以你可以在自动结果的基础上修正，不必从头画起。**Clear Regions** 会清空全部四条波形道。

**更换说话人日志模型。** 手动区域会记住它们所来自的那个自动结果使用的说话人日志模型。只要 Diarization Models Loader 里选中的仍是这个模型，Run（Pause 或 Pass）就会保留你的区域。一旦选中了其他模型，下一次 Run（Pause 和 Pass 下都一样）会用它进行自动说话人日志：只有成功时才会替换你的区域，这时 Manual Selection 关闭；如果失败或被中断，Manual Selection 和你的区域保持原样。仅仅选择模型不会改动你的区域；重新选回原来的模型即可取消这次更改。没有自动结果时画出的区域，或由旧版 NexusTools 保存的区域，不记录模型：Run 会保留它们。**Continue** 从不运行模型：它发送当前显示的区域。**Regenerate** 总是用所选模型进行自动说话人日志。

## 波形编辑器与播放 {#waveform-editor-and-playback}

运行之后，每个说话人都有一条波形道：底下是人声波形，上面叠着该说话人的区域。

- **自动结果是只读的**。点击一个区域即可选中它，同时移动播放头；鼠标悬停在区域上会循环试听这一段。
- **Manual Selection 让波形道可以编辑**：在波形道空白处拖动可以新建区域，拖动边缘调整长短，拖动区域本身移动位置，按 Delete 删除选中的区域，也可以直接输入精确的 Start / End 数值。同一条波形道中的区域不能重叠。在编辑器里点击一下之后，**Ctrl+Z** 撤销（**Clear Regions** 也能撤销），**Ctrl+Shift+Z** 或 **Ctrl+Y** 重做，**Ctrl+C**、**Ctrl+X** 和 **Ctrl+V** 分别复制、剪切和粘贴选中的区域。
- 波形道上的 **Play** 从播放头位置播放该说话人的轨道，并一直循环，直到你暂停。播放的始终是你最新的编辑结果：不需要重新 Run。

## Pause、Pass、Regenerate 和 Continue {#pause-pass-regenerate-and-continue}

这些控件位于节点上的控件区。它们决定工作流什么时候越过 Speaker 继续往下走；节点计算出的结果不受它们影响。

| 控件 | 作用 |
| --- | --- |
| **Pause** | 正常 Run 时，工作流停在这个节点，方便你检查和编辑。它下游的节点不会运行。结果会保留下来，供 **Continue** 使用。 |
| **Pass** | 节点和其他节点一样：工作流直接通过。不保留 Continue 结果，也用不着。 |
| **Continue** | 仅限 Pause：从暂停时的结果出发，继续运行本节点**下游**的工作流，不会再次运行 Speaker 或它之前的任何节点（见 [Continue](#continue)）。开关仍停在 Pause。它不受 Regenerate Scope 设置的影响。在 Pass 下，只有做过 Manual Selection 编辑之后才会出现（见 [Continue](#continue)）。 |
| **Regenerate** | 用当前设置重新运行本节点，Pause 和 Pass 下都可以。只有在本节点上次成功运行之后有东西改动过才可用：包括加载节点上的开关，以及上游的内容（取决于 [Regenerate Scope](#regenerate-scope)）。无法执行时，它会告诉你原因（见下文）。Manual Selection 为 ON 时，Regenerate 会关闭 Manual Selection，改为运行自动说话人日志。 显示 Manual Selection 的结果时，即使没有改动它也可用，用来以所选模型回到自动说话人日志。如果失败或被中断，Manual Selection 和你的区域会恢复。 |

子图内的 Speaker 不能使用 Regenerate 和 Continue；Pause 和 Pass 在子图里照常有效。

## Regenerate Scope {#regenerate-scope}

**Regenerate Scope** 决定 **Regenerate** 重新运行哪些内容。这是本 Speaker 节点 ⚙ 面板（**Regenerate** 分组）中的设置，随工作流一起保存（见 [设置](#settings)）。修改它本身不会运行任何东西。

| 取值 | Regenerate 的行为 |
| --- | --- |
| **Automatic (Group / Workflow)**（默认） | Speaker 不在任何组内：照常运行整个工作流。Speaker 在可用的组内：执行[限定范围的 Regenerate](#scoped-regenerate)。Speaker 所在的组无法使用：Regenerate 停止并给出提示。 |
| **Full Workflow** | 不管 Speaker 在不在组内，始终照常运行整个工作流。 |
| **Current Group** | 要求 Speaker 外面有一个可用的组，并且已有限定范围的检查点。它从不运行整个工作流。 |

*可用的组*指包含 Speaker Diarization 节点、并且能确定边界的组（例如，有一条连线离开组之后又绕回组内，这个组就无法使用）。

**NexusTools 从不悄悄退回到运行整个工作流**。如果 Automatic 当前正在使用某个组，或者选择了 Current Group，而限定范围的 Regenerate 又无法执行，NexusTools 会**停止**：提示信息会说明原因，队列中不会加入任何任务。只有当你选择 **Full Workflow**（或自己点击 Queue Prompt）时，才会运行整个工作流。常见原因：

| 提示信息 | 原因 |
| --- | --- |
| Speaker is not inside a usable group. | 选择了 Current Group，但 Speaker 不在任何组内。 |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | 组无法使用：确定不了它的边界。 |
| Speaker checkpoint is no longer available. Run the workflow again. | 检查点缺失：还没有捕获过任何内容，或者捕获的内容已经不在了。 |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | 组边界变了：进入该组的连线与上次运行时不同。 |
| Scoped Regenerate currently supports AUDIO group boundaries only. | 不支持的 DATA 边界：有音频以外的数据进入该组。 |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | 依赖外部 DATA：某个下游节点需要来自组外、但没有被捕获的数据。 |

其他提示信息的处理方法相同：先用 Queue Prompt 重新运行工作流，再点 Regenerate。

## 限定范围的 Regenerate {#scoped-regenerate}

当 Regenerate 限定在组的范围内时（Speaker 位于可用的组内，并且设为 Automatic 或 Current Group），它不会重新运行整个工作流：

- 每次正常 Run（Queue Prompt）时，**进入该组的音频都会被捕获**。Regenerate 复用这段捕获的音频，所以组上游那些耗时的工作（加载、生成或处理音频）**不会**再运行一遍。
- **组内**的节点（包括 Speaker）会用各自的当前值重新计算。
- **从组外**传入的设置（模型、数值、开关）始终取当前值：你改了其中某项，重新运行就会用新值。
- **Pause**：运行停在 Speaker；下游不运行。**Pass**：重新运行之后，工作流继续执行 Speaker 的下游。
- 只改动**冻结的上游数据**（例如组之前换了一个源文件或一个新种子）不会让限定范围的 Regenerate 变为可用，因为它无论如何都会复用已捕获的音频。这类改动要通过 Queue Prompt 才能生效。
- 一次成功运行之后，正常的 **Queue Prompt 会刷新捕获内容**。Regenerate 不会改动它，所以你可以随意多次 Regenerate。重新加载页面后就没有捕获内容了：请先运行一次工作流。
- 如果有东西改动过，但无法限定范围重新运行，Regenerate 仍然可以点，点击后会说明原因。

## Continue {#continue}

在 **Pause** 下得到一个成功的 Speaker 结果之后，**Continue** 会原封不动地复用这个结果，只运行 Speaker **下游**的部分。Speaker、它之前的节点以及上游任何耗时的音频生成都**不会**再运行。即使 ComfyUI 常规的执行缓存已经失效，Continue 也照样能复用暂停时的 Speaker 结果。

- **仅限 Pause**。在 Pause 下成功的 Run 或 Regenerate 会保留结果供 Continue 使用。**Pass** 下不保留 Continue 结果：工作流本来就会自己继续往下走。一个例外：在 Pass 下做过 Manual Selection 编辑后，Continue 会把编辑后的区域套用到上一次结果的人声上，然后继续运行下游，不会再次运行 Speaker。
- **下游始终取当前值**。暂停的 Speaker 结果是固定的，但它后面的节点使用各自的**当前**值。例如：Pause，修改 Speaker 之后的某个增益或效果，再 Continue：同一个 Speaker 结果会经过新的设置。
- **想重复多少次都行**。每次 Continue 用的都是同一个暂停结果，所以你可以调整下游节点后再次 Continue，无需运行 Speaker。Continue 从不生成新的 Speaker 结果。
- **Regenerate 与 Continue 的区别**。**Regenerate** 重新计算 Speaker（限定范围时，从组的输入开始）。**Continue** 保留当前暂停的结果，继续运行下游。在 Pause 下成功的 Regenerate 会替换之后各次 Continue 所用的结果。

### 无法使用 Continue 的情况 {#when-continue-cannot-be-used}

Continue 只复用仍与 Speaker 相符的结果。如果你做了会改变 Speaker 结果的改动（Speaker 的某项设置、上游或其所在组内的相关改动，或加载节点上的开关），旧结果就过时了。请先在 Pause 下 Regenerate（或 Run）；之后 Continue 用的就是这个新结果。例外是在同一段音频上做的 Manual Selection 编辑或 **Clear Regions**：Continue 会把这些区域直接套用到暂停时的人声上。即使在此期间选中了其他说话人日志模型也是如此：Continue 发送编辑过的区域，不运行那个模型。自动结果在选中其他模型后就过时了：请先 Run 或 Regenerate。

**NexusTools 从不悄悄退而求其次**。当 Continue 结果缺失、损坏、过时，或因下面的上限而没有保留时，NexusTools 会**停止**：提示信息会说明原因，队列中不会加入任何任务。它不会重新运行 Speaker，不会重新运行上游，也不会运行整个工作流。

| 提示信息 | 含义 |
| --- | --- |
| No Speaker Continue checkpoint is available. | 还没有保留任何结果：请先在 Pause 下运行工作流。 |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | 保留的结果缺失或已损坏。 |
| Speaker changed. Regenerate before Continue. | Speaker 在暂停结果之后有过改动。 |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | 音频超过了 [Continue 检查点上限](#continue-checkpoint-limit)（这里是 3 分钟）。这个上限在本 Speaker 节点的 ⚙ 面板中。 |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | 某个下游节点需要保留结果之外的数据。 |
| Nothing after Speaker to continue. | Speaker 下游没有任何输出节点。 |
| Speaker preview audio is no longer available. Run the workflow again. | 在 Pass 下做过 Manual Selection 编辑后执行 Continue：上一次结果的预览音频已经不在了。 |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | 在 Pass 下做过 Manual Selection 编辑后执行 Continue：预览音频无法使用。 |

其他提示信息的处理方法相同：先用 Queue Prompt 重新运行工作流，再点 Continue。

### Continue 检查点上限 {#continue-checkpoint-limit}

Continue 检查点上限决定了为 Continue 保留的暂停结果最长能有多长：**1 minute**、**3 minutes**（默认）、**5 minutes**、**10 minutes** 或 **20 minutes**。这是本 Speaker 节点 ⚙ 面板中的设置（**Continue > Maximum audio duration**），随工作流一起保存（见 [设置](#settings)）。

- 它**只**影响为 Continue 保留的内容。它不限制 Speaker 能处理多长的音频，也不影响 Regenerate。
- 更长的音频照常处理，只是不保留 Continue 结果，Continue 会给出提示。
- 修改只对**之后的**运行生效。例如：上限为 3 分钟时，一段 4 分钟的音频不会保留 Continue 结果。把上限提高到 5 分钟，也不会给已有的结果补上一个：请在 Pause 下重新 Run 或 Regenerate Speaker，然后再 Continue。

### 重新加载或重启之后 {#after-a-reload-or-a-restart}

Continue 结果只属于当前这次页面会话。重新加载页面、重新打开工作流或重启 ComfyUI 之后，别指望它还在：请先在 Pause 下重新 Run 或 Regenerate Speaker，再 Continue。

## 设置 {#settings}

选中 Speaker 节点，点击 ComfyUI 选择工具箱中的 ⚙，即可打开 **Speaker Settings**。这些设置属于**本节点**：它们随节点一起保存在工作流中，复制出来的 Speaker 也会带着它们。两个 Speaker 可以有不同的设置。

| 分组 | 设置 |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration)，单位 ms。 |
| **Regenerate** | [Regenerate Scope](#regenerate-scope)。 |
| **Continue** | **Maximum audio duration**：即 [Continue 检查点上限](#continue-checkpoint-limit)。 |
| **Pause \| Pass** | **New node behavior**：新建的 Speaker 默认处于 Pause 还是 Pass。只有配合 Save as default 才有意义；本 Speaker 保持节点上已设的 Pause \| Pass。 |
| **Notifications** | 本 Speaker 停在 Pause 时如何提醒你：**Global**（使用 NexusTools 全局设置）或 **Custom**，即本节点自己的选择：**Beep**（及其提示音）或 **Beep Visual**（及其效果和颜色，Center Alert 时则是它的 Alert Message），二选一，也可以都不用。 |
| **Waveform** | 每条说话人波形道以及人声 / 非人声波形的颜色，说话人、人声和非人声波形道的高度，以及波形道之间的 **Waveform Gap**（0 至 16 px）。节点太矮放不下更高的波形道时，会自动加高。 |
| **Buttons** | **Regenerate**、**Continue**、**Manual Selection**（开启时）和 **Clear Regions** 的颜色。Pause 和 Pass 使用 NexusTools 的 Pause 和 Pass 颜色（*Settings > NexusTools > Appearance*）。 |

面板打开时，改动会直接显示在节点上；但在你保存之前，什么都不会保留。

- **Save**：把设置应用到本 Speaker。新的 Minimum Region Duration 会在下一次 Run 或 Regenerate 时生效。
- **Save as default**：先保存到本 Speaker，再把这些设置作为每个**新建** Speaker 的初始设置。已有的 Speaker 和工作流保留各自的设置。Notifications 不属于默认设置：新建的 Speaker 使用 Global。
- **Reset** 显示你保存的默认设置。**Factory reset** 显示内置设置（以及 Pause）。两者都会把 Notifications 恢复为 Global。两者本身都不会保存任何东西。
- 用其他方式关闭面板（×、Escape、点击面板外部）都会取消改动。

保存的默认设置可以在 *Settings > NexusTools > Node Defaults* 中导出、导入或重置。如果工作流保存于 Speaker 拥有独立设置之前，其中的 Speaker 打开时会使用本机当时给 Speaker 的设置。由更新版本 NexusTools 保存的设置会显示出来，但无法修改：面板会说明这一点。

![Speaker Settings 面板：Diarization、Regenerate、Continue、Pause | Pass、Notifications、Waveform 和 Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

对结果的描述，供读取它的节点或脚本使用。`schema_version` 1：`num_speakers_detected`、`segments`（每一项包含 `start_sec`、`end_sec` 和 `speaker_index`，后者从 0 开始：0 即 `speaker_1`）、`notes` 以及 `source`，其值为 `automatic`、`edited`（保存过的编辑区域取代了自动结果）或 `manual`。
