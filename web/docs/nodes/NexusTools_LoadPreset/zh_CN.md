# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

这个节点可以从 JSON 文本加载预设，交给 Mixer 或 Voice Changer；也可以把 Mixer 或 Voice Changer 当前的设置保存为预设文件。

用它可以在另一个工作流里复用同一套混音或变声设置，也可以把设置分享给别人。预设分为四类：

- **Track** 预设：Mixer 的一条轨道，或 Voice Changer 的一个分区；
- **Master** 预设：Mixer 或 Voice Changer 的 Master；
- **通用**预设：整个 Mixer，包括所有轨道和 Master；
- **Voice Changer** 预设：整个 Voice Changer，包括 Speed 和 Pitch。

节点有两种模式，取决于连接了什么：

| 模式 | 条件 | 作用 |
| --- | --- | --- |
| **Load** | `master_preset_in` / `track_preset_in` / `preset_in` 都没有连接 | 从 JSON（手动输入、粘贴、文件，或连接的 `preset_json`）读取预设，检查后交给 Mixer 或 Voice Changer。 |
| **Save** | `master_preset_in`、`track_preset_in` 或 `preset_in` 上连接了 Mixer 或 Voice Changer | 以 JSON 实时显示这些设置，点击 **Save** 时写入文件。 |

进入 Save 模式时，**Load** 按钮变为 **Save**，退出时再变回来。用早期 **Load Preset** 节点保存的工作流打开后保持不变：它就是同一个节点；旧的默认标题会换成新名称，你自己改过的标题则会保留。

![Load & Save Preset 的编辑器中载有一个 Mixer Track 预设，下方是按钮和 Valid Mixer Track preset 状态](asset/help/nodes/nexustools_load_preset_01_main.webp)

## 插槽 {#sockets}

| 插槽 | 类型 | 说明 |
| --- | --- | --- |
| `master_preset_in`（输入） | Master 预设 | Save 模式：Mixer 或 Voice Changer 的 `master_preset` 输出，实时读取。 |
| `track_preset_in`（输入） | Track 预设 | Save 模式：Mixer 或 Voice Changer 的 `track_N_preset` 输出，实时读取。 |
| `preset_json`（输入） | STRING | Load 模式：来自任意 STRING 输出的 JSON 文本。只接受 NexusTools Mixer 的 **Track**、**Master** 或**通用**预设（按 Mixer 的规则检查，schema 1 至 11），或 **Voice Changer** 预设。 |
| `preset_in`（输入） | 预设 | Save 模式：Mixer 的 `preset` 输出（它的通用预设）或 Voice Changer 的 `preset` 输出（它的 Voice Changer 预设），实时读取。 |
| `master_preset_out`（输出） | Master 预设 | Load 模式：JSON 中的 Master 预设，连到 `master_preset` 输入。 |
| `track_preset_out`（输出） | Track 预设 | Load 模式：JSON 中的 Track 预设，连到 `track_N_preset` 输入（可以连多条轨道）。 |
| `preset_out`（输出） | 预设 | Load 模式：JSON 中的通用预设或 Voice Changer 预设，连到 Mixer 或 Voice Changer 的 `preset` 输入。 |

在这些名称出现之前保存的工作流，连线完全保留：每条连线仍连在同一类预设上（Track 还是 Track，Master 还是 Master），变的只是显示的名称。对 API 提示词来说，插槽 id 没有变：输入是 `master_source`、`track_source`、`text` 和 `mixer_source`（对应 `preset_in`）；输出按序号，0 是 Track 预设，1 是 Master 预设，2 是 `preset_out`（它排在前两者之后，所以旧连线永远不会错位）。

## Load 模式 {#load-mode}

节点把 JSON 文本变成预设，从与预设类型对应的输出送出。例如把 `track_preset_out` 连到 Mixer 的 `track_N_preset` 输入，这条轨道就会采用预设中的设置（区域、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ、FX chain）。

只要 JSON 有效，连接的 Mixer 轨道就会立即显示并播放它，不需要运行。JSON 无效时（比如正在输入），轨道保留上一个有效版本，绝不会用到无效 JSON 的任何部分。如果连接的文本要到运行时才能得到，它会在运行后才到达 Mixer。

### 来源 {#source}

节点读取一段 JSON 文本：

- `preset_json` 输入连接时，读取它（任意 STRING 输出，例如 Text 节点）；
- 否则读取节点自己的编辑器。

`preset_json` 连接期间，编辑器为**只读**，显示连接的文本：来自普通文本节点（String、String (Multiline)、Primitive）时立即显示，否则在一次运行收到文本后显示。Copy 仍可使用；Replace、Load、Clear、Template 和 Var 不可用。你自己的文本会保留，断开连接后恢复。节点从不断开任何连线。

新节点的编辑器一开始是空的。文本完全按你写的样子保留：缩进、换行和任何 Unicode 字符。

### 输出 {#outputs}

JSON 中的 `preset_kind` 字段决定由哪个输出送出：

| 输出 | 提供 | 连接到 |
| --- | --- | --- |
| `master_preset_out` | Master 预设（`nexustools_mixer_master`） | `master_preset` 输入 |
| `track_preset_out` | Track 预设（`nexustools_mixer_track`） | `track_N_preset` 输入 |
| `preset_out` | 通用预设（`nexustools_mixer`）或 Voice Changer 预设（`nexustools_voice_changer`） | Mixer 或 Voice Changer 的 `preset` |

与 JSON 类型不对应的输出什么也不提供。不连接时没有影响；如果连接了，运行会在它所连的节点处停止，并给出提示信息，指出应该用哪个输出；状态行也会提前用红色提醒（例如 "connect master_preset_out, not track_preset_out"）。

各类预设何时生效：

- Track 预设：立即生效，不用运行就能在 Mixer 上试听；
- Master 预设：下一次运行时生效；
- 通用预设：下一次运行时生效（见[通用预设](#general-preset)）；
- Voice Changer 预设连到 Voice Changer 上：立即生效，不用运行（见 [Voice Changer 预设](#voice-changer-preset)）。

每次只用一个输出。`track_preset_out` 可以连多条轨道，但只要它有连线，其他输出的连线就会被拒绝并给出提示信息（反过来也一样）：请先断开另一个输出。已经在多个输出上都有连线的工作流，打开后保持不变，但会给出警告，状态行一直显示红色，直到只剩一个输出有连线。JSON 的类型改变时，连线保持不变，状态行会告诉你该用哪个输出。

## Save 模式 {#save-mode}

把 Mixer 或 Voice Changer 的 `master_preset` 输出连到 `master_preset_in`，把 `track_N_preset` 输出连到 `track_preset_in`，或把 `preset` 输出连到 `preset_in`。在 Mixer 上，`preset` 是通用预设（所有轨道和 Master）；在 Voice Changer 上，它是 Voice Changer 预设（全部设置，包括 Speed、Pitch、Auto / Manual 和 Stereo Position）。

- **实时显示，不用运行**。编辑器以**只读**方式显示这些设置，内容与 Mixer 自己的 **Save JSON**（在它的 ⚙ 面板中）写出的完全一致：区域、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ，以及该通道条当前使用的 FX。Mixer 上的每个改动都会立即显示：拖动推子或 Pan、绘制或移动区域、调整 EQ 频段、在 FX Loader 中添加或设置 FX、在 Mixer 上加载预设。不需要 Queue Prompt，工作流也不会因此被标记为已修改。
- 只有点击 **Save** 时，才会把显示的 JSON 写入文件。如果浏览器有保存对话框（Chrome 或 Edge，且 ComfyUI 通过 `localhost` 或 https 打开），你可以自己选文件夹和文件名，替换已有文件前浏览器会询问；取消则什么也不写。建议的文件名是 `nexustools_mixer_track_N_preset.json`、`nexustools_mixer_master_preset.json` 或 `nexustools_mixer_preset.json`；Voice Changer 则是 `nexustools_voice_changer_preset.json`（它的 Voice Changer 预设）或 `nexustools_voice_changer_..._preset.json`。其他浏览器会把文件下载到下载文件夹，这种方式从不替换已有文件。
- **你自己的 JSON 会保留**。Copy 仍可使用；Replace、Clear、Template 和 Var 不可用。断开来源后，编辑器重新显示它在 Load 模式下的 JSON。
- 保存过的工作流重新打开时仍处于 Save 模式，并继续跟随 Mixer。

### 连接 {#connections}

| 允许 | 拒绝，并给出提示信息 |
| --- | --- |
| 一个来源：`master_preset_in`、`track_preset_in`、`preset_in` **或** `preset_json` | 已连接一个来源时，再连第二个来源 |
| `master_preset_in` / `track_preset_in` / `preset_in` 连自 Mixer 或 Voice Changer 的预设输出 | 在它们上连接任何其他节点 |
| `track_preset_out` 连到多条轨道（Load 模式） | 已连接来源时再连输出，已连接输出时再连来源 |

节点从不替你断开连线：被拒绝的连线只是不会建立。读取 Mixer 的节点不提供预设，所以不可能形成经过 Mixer 的回环。

### 已知限制 {#known-limits}

- **子图**：经过子图边界才能到达的来源无法读取。状态行会用红色提示，编辑器为空，Save 不可用，这样就绝不会把旧文本当成当前内容显示。请直接连接 Mixer。
- **保存对话框**：Firefox、Safari，或通过 IP 地址以 http 打开的 ComfyUI 没有保存对话框，文件会改为直接下载。
- `master_preset_in`、`track_preset_in` 和 `preset_in` 只由浏览器读取：运行从不使用它们，处于 Save 模式的节点也不会运行。

## 通用预设 {#general-preset}

通用预设（`preset_kind` 为 `nexustools_mixer`）就是 Mixer 的 `preset` 输出给出的内容；Mixer 和 Voice Changer 的 `preset` 输入都接受它。对十条轨道，它包含每个分区的全部设置：区域、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ 和 FX chain。对 Master：它的区域和播放区域、Loop、Level、时间线、EQ 和 FX。

在 **Voice Changer** 上，轨道 1 设置 New voice，轨道 2 设置 Original voice；其余轨道不使用，而且无论预设怎么写，Enabled、Mute 和 Solo 始终是 on / off / off。通用预设**不包含** Speed、Pitch、Auto / Manual 或 Stereo Position：Voice Changer 上这些设置保持原样，连接通用预设期间 Voice Changer 会给出提示。预设从不包含音频、声音、模型、转换或结果。

典型用法：Mixer 的 `preset` → `preset_in` → **Save**（得到一个 `.json` 文件）；之后，该文件 → **Load** → `preset_out` → Mixer（或 Voice Changer）的 `preset`。接收节点的各分区在下一次运行时设置（在此之前它们显示 "Set by the connected preset at the next run"）。之后你可以随意修改：同一个预设永远不会重置你的改动，换一个预设才会重新设置。

## Voice Changer 预设 {#voice-changer-preset}

Voice Changer 预设（`preset_kind` 为 `nexustools_voice_changer`）保存整个 Voice Changer，也就是它的 `preset` 输出给出的内容。

| 部分 | 包含的内容 |
| --- | --- |
| `new_voice`、`original_voice` | 区域、Loop、Level、Pan、FULL / TRIM / MERGE、EQ、FX chain、**Speed** 和 **Pitch** |
| `master` | 区域和播放区域、Loop、Level、FULL / TRIM / MERGE、EQ、FX chain、**Speed** 和 **Pitch** |
| `volume`、`stereo` | **Auto / Manual** 和 **Stereo Position** |

它从不包含：音频、声音、模型、转换或结果、Pause | Pass、显示设置（颜色、高度、折叠的分区、LEVEL MATCH 展开或收起），以及 Enabled、Mute 和 Solo（在 Voice Changer 上始终是 on / off / off）。缺少的字段取默认值。未知字段、超出 0.5 至 2 的 Speed，或超出 -12 至 +12 半音的 Pitch 都会被拒绝，并说明原因。

典型用法：Voice Changer 的 `preset` → `preset_in` → **Save**（得到一个 `.json` 文件）；之后，该文件 → **Load** → `preset_out` → 另一个 Voice Changer 的 `preset`。它的各分区、Speed 和 Pitch、Auto / Manual 和 Stereo Position 会**立即设置**，不用运行，也不用转换。之后你可以随意修改：同一个预设永远不会重置你的改动（保存并重新打开工作流后也一样），换一个预设才会重新设置；**Reset All** 会回到预设中的 Speed 和 Pitch。某个分区自己的 `new_voice_preset` / `original_voice_preset` / `master_preset` 输入对该分区优先。

在 **Mixer** 上，Voice Changer 预设设置 Track 1（New voice）、Track 2（Original voice）和 Master。它的 Speed、Pitch、Auto / Manual 和 Stereo Position 不会应用，因为 Mixer 没有这些设置，Mixer 会给出提示。

## 按钮 {#buttons}

- **Copy**：把整个 JSON 复制到剪贴板，其他什么都不变。
- **Replace**：用剪贴板中的文本替换整个 JSON（从不追加或合并）。如果浏览器拒绝访问剪贴板，会有提示信息，JSON 保持不变：这时请在编辑器中用 Ctrl+V 粘贴。
- **Load**：用一个本地 `.json` 文件替换 JSON，内容与文件完全一致。文件只会被读取：不会上传，也不会保存任何东西。在 Save 模式下，这个按钮是 **Save**（见 [Save 模式](#save-mode)）。
- **Clear**：清空 JSON。在重新写入有效预设之前，输出不可用。
- **Template**：用一个默认值的示例预设替换 JSON，采用当前格式（schema 11），类型取决于已连接的输出：
  - 只连了 `master_preset_out`：Master 预设（默认的 Mixer Master，包含所有字段）；
  - 只连了 `preset_out`：通用预设（默认的 Mixer，十条轨道和 Master）；如果它连的是 Voice Changer，则为 Voice Changer 预设（默认的 Voice Changer）；
  - 其他情况，包括什么都没连：Track 预设。

  连了多个输出时，它什么也不写，并给出提示：请断开不需要的输出。
- **Var**：显示或隐藏生成器（见 [Var](#var)）。

## 校验 {#validation}

你输入时，以及每次点击按钮后，文本都会按 Mixer 自己的规则检查。按钮下方的状态行显示：

- **Empty**：还没有可读取的内容（灰色）。
- **Valid Mixer Track preset**、**Valid Mixer Master preset**、**Valid general Mixer preset** 或 **Valid Voice Changer preset**（绿色）；如果只连了另一个输出，则显示为红色，并提示 "connect ..., not ..."。
- **Invalid JSON**：语法错误，并给出错误位置（红色）。
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer preset**：JSON 本身有效，但不是这类预设，并说明原因（红色）。例如 `preset_kind` 不对、有未知字段（Master 预设有 `regions`，旧预设中是单个 `region`，但没有 Pan、Enabled、Mute 或 Solo）、区域重叠，或 Level 超出范围。

文本无效时编辑器变红，但仍可编辑。连接进来的文本如果无效，在编辑器中同样显示为红色。运行时会再检查一次：文本为空或无效时，运行会以相同原因停止，并在节点上显示原因。

## 旧版预设 {#older-presets}

Mixer 仍能读取的旧 schema（1 至 10）的 Track、Master 和通用预设都会被接受（"schema N, read as schema 11"），它们缺少的设置按 [Mixer 的规则](#doc/nodes/NexusTools_Mixer#presets)补上（例如没有 Pan：居中；没有 EQ：关闭）。编辑器完全保留你的文本，只有输出采用当前格式。高于 11 的 schema 会被拒绝。Voice Changer 预设以同样方式读取它的各分区（依据它的 `mixer_schema_version`）。

## Var {#var}

一个用来填写 **Track** 预设设置的小表单（用于其他类型时会提示 "Var builds Mixer Track presets only"）：

- **Regions**：每个区域一行，**Start** 和 **End** 是音源中的秒数，**×** 删除该行，**+ Region** 添加一行。JSON 按时间顺序列出区域；你正在编辑的行会停在原位，直到再次打开 Var。没有区域表示整条轨道都播放。
- **Loop**、**Enabled**、**Mute** 和 **Solo**：on / off（Mute 和 Solo 只决定 Mixer 的 Master 听到什么）。
- **Level**：单位 dB，范围 -60 至 +12。
- **Pan**：从 -1（左）经 0（居中）到 +1（右）。
- **Timeline**：FULL、TRIM 或 MERGE。
- **EQ**：on / off、**Preamp**，以及 31 Hz 至 16 kHz 的十个频段，每段 -12 至 +12 dB（Mixer 的图示均衡器）。
- **FX chain**（`effects.fx_chain`）不在这里编辑，会按原样保留。请用 [FX Loader](#doc/nodes/NexusTools_FxLoader) 和 Mixer 搭建效果链。

打开 Var 时会从 JSON 读取各字段（编辑器为空时取默认值；JSON 无效时显示 "Fix JSON or use Template first"）。每次改动都会以 schema 11 重新写出整个 JSON。它不会替你修正任何东西：重叠的区域或超出范围的值会原样写入，并显示为红色。`preset_json` 连接期间，生成器保持关闭。

## 节点尺寸 {#node-size}

JSON 编辑器占满整个节点：把节点拉高或拉宽，编辑器随之变大，按钮和状态行始终在它下方。较长的 JSON 可以用编辑器右侧的滚动条滚动，也可以把鼠标放在编辑器上用滚轮滚动；这时滚轮滚动的是 JSON，而不是缩放画布（Ctrl + 滚轮仍然缩放）。Save 模式下的实时更新会保持你在文本中的位置和选区。节点有最小尺寸，尺寸随工作流保存；较长的 JSON 和 Save 模式下的实时文本都不会改变它的大小。打开 Var 会在按钮下方加入它的各行，节点相应变高；关闭后恢复原来的高度。
