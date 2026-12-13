# NexusTools 设置 {#nexustools-settings}

NexusTools 的全局设置位于 ComfyUI 的 **Settings**（左下角的齿轮）中的 **🛠️ NexusTools** 部分。它们属于你的 ComfyUI 用户配置：从不保存在工作流中，对所有工作流都有效。单个节点的设置则在该节点的 ⚙ 面板中，随工作流一起保存：见 [NexusTools 概览](#doc/guides/overview#settings)。

![ComfyUI Settings 中的 NexusTools 部分：General、Appearance、Notifications、Load Audio、Audio、Drag & Drop、Canvas、Video Frame Extractor、Node Defaults 和 Factory Reset](asset/help/nexustools_settings_main.webp)

每次改动都会立即保存。除非下面某项设置另有说明，改动也会立即生效，无需重新加载页面或重启 ComfyUI。

## General {#general}

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | 帮助打开时使用的语言。还没有翻译的页面以英语显示。下次打开帮助窗口时生效。帮助窗口底部的语言菜单会立即切换语言，并同时更新这项设置。 |

## Appearance {#appearance}

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | NexusTools 通用界面的强调色：节点设置面板中的 Save 按钮和滑块、选择工具箱中的 ⚙ 和 ?、部分节点中被选中的选项。节点自身的颜色及其操作按钮保持各自的颜色。 |
| **NexusTools Node Header Color** | `0098fd` | NexusTools 节点标题栏的颜色。直接给某个节点设置的颜色会保留。 |
| **NexusTools Node Body Color** | `1c324d` | NexusTools 节点主体的颜色。直接给某个节点设置的颜色会保留。 |
| **Pause Color** | `e56c7b` | 所有 NexusTools Pause \| Pass 控件中 **Pause** 的颜色。 |
| **Pass Color** | `6a8a00` | 所有 NexusTools Pause \| Pass 控件中 **Pass** 的颜色。 |
| **Reset Colors to Factory Defaults…** | **Reset…** 按钮 | 确认之后，把上面五种颜色恢复为默认值，别的都不动。直接给某个节点设置的颜色会保留。 |

这里的每种颜色，和节点 ⚙ 面板中的每个色块一样，都会打开 NexusTools 取色器：

- 在方块中拖动调整深浅，在竖条上拖动调整色相。也可以用方向键（按住 Shift 步长更大）。
- 在 HEX 栏中输入或粘贴 `#RRGGBB` 值：只有完整的值才会生效。旁边的复制按钮会复制这个值。
- **Factory colors**：48 种现成的颜色，点一下即可。
- **My colors**：**+** 保存当前颜色。点击已保存的颜色即可应用；把指针移到它上面再点击它的 **×** 即可删除。My colors 由所有节点和工作流共用，保存在你的 ComfyUI 用户配置中。
- 重置按钮（↺）回到该设置自己的默认颜色；在设为 **Custom** 的节点上，回到 **Global**。
- **Escape** 回到打开取色器时的颜色。**×**、**Enter** 或在外面点击会关闭取色器并保留颜色。

## Notifications {#notifications}

**Pause notifications** 决定停在 **Pause** 的 NexusTools 节点用什么方式提醒你：声音（**Beep**）或画面提示（**Beep Visual**）。同一时间只能开启一种：开启一种，另一种就会关闭。两者默认都关闭。

| 选项 | 取值 | 默认值 |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound**（配合 Beep） | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect**（配合 Beep Visual） | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color**（轮廓类效果） | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message**（Center Alert） | 一段文字；`{node}` 会被替换为节点名称 | `{node} is waiting for your input.` |

- **▶** 播放所选的提示音。选择 **Custom sound** 时，需要指定一个 WAV、MP3、FLAC 或 OGG 文件，它会保存在 ComfyUI 的用户数据中（`NexusTools/sounds/`）；最多播放 5 秒。
- 节点的 ⚙ 面板可以沿用这些设置（**Global**），也可以有自己的设置（**Custom**）。
- 改动在下一次 Pause 时生效。

## Load Audio {#load-audio}

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Waveform Color** | 一种颜色 | `6fb3ff` | 所有设为 **Global** 的 Load Audio、Preview Audio 和 Save Audio 节点的波形颜色。这些节点各自的 ⚙ 面板也可以改为使用自己的颜色（**Custom**）。 |
| **Reset Waveform Color to Factory Default…** | **Reset…** 按钮 | | 确认之后，把 **Waveform Color** 恢复为 `6fb3ff`，别的都不动。设置了自己颜色的节点保持不变。 |
| **Default Output Mode** | Standard, Advanced | Standard | **新建**的 [Load Audio](#doc/nodes/NexusTools_LoadAudio) 显示哪些输出：Standard 为 `audio` 和 `filename`；Advanced 为全部输出。已有节点保持各自的模式。 |

## Audio {#audio}

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | 所有 [Mixer](#doc/nodes/NexusTools_Mixer) 在播放和运行时使用的采样率。其他采样率的音频在进入 Mixer 时会被转换，Mixer 的输出也是这个采样率。96 kHz 会占用更多 CPU 和内存。改动会重新启动 Mixer 的实时试听；一次运行使用的是它加入队列时设定的值。 |

## Video Frame Extractor {#video-frame-extractor}

用于 [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) 节点。

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Default Output Directory** | 一个文件夹 | `Output` | Destination 为空的节点导出到哪里：`Output`（ComfyUI 的 output 文件夹本身）、其中的某个文件夹（例如 `Output/Frames`，或直接写 `Frames`），或者一个完整路径。ComfyUI 只接受来自它所在电脑的完整路径。每次导出都会在那里新建一个自己的编号文件夹。节点上已经设置的 Destination 永远不会被改动。 |

预览颜色是每个节点自己的设置，位于节点的 ⚙ 面板中（见 [预览颜色](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)）。

## Regions Assembler {#regions-assembler}

用于 [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) 节点：它把每个生成的 H3 片段都保存在磁盘上，供之后的 Run 复用。

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | **新建**的 Regions Assembler 在最后一次用到某个生成片段的 Run 之后，把它保留多久。已有节点保持各自的 **Keep Cache**（在它们的 ⚙ 面板中设置）。超过保留期限的片段会在 ComfyUI 启动时删除。 |
| **Custom Cache Retention (hours)** | 1 至 8760（一年） | 48 | Default Cache Retention 设为 **Custom…** 时使用的小时数。 |

Regions Assembler 的 **Save as default** 也会写入这两项设置。

## Drag & Drop {#drag-drop}

把文件拖放到画布空白处时创建什么。每类文件各有一项设置：**Image**、**Video** 和 **Audio**。默认都是 **Original behavior**：即 ComfyUI 自己的拖放行为（包含工作流的文件会打开那个工作流）。

| 设置 | 取值 |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- 选定某个加载节点后，每个拖入的文件都会得到一个自己的节点（多张图像：每张一个节点），即使文件中包含工作流也是如此。拖放**单个**文件时按住 **Ctrl**，则改为打开它的工作流。
- 如果选定的加载节点没有安装，会改用 ComfyUI 自带的同类加载节点。VHS 加载节点遇到它读不了的文件时也一样（VHS 能读取 MP4、WebM 和 MKV 视频，以及 MP3、WAV 和 Ogg 音频）。
- 每次拖放时都会重新读取这项设置。

## Canvas {#canvas}

| 设置 | 取值 | 默认值 | 作用 |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | 在 ComfyUI 的选择工具箱中显示 NexusTools 的 [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) 按钮。设为 Disabled 则隐藏这个按钮。已经固定的对象保持固定，ComfyUI 自带的 Pin / Unpin（右键菜单）不受影响。 |

## Node Defaults {#node-defaults}

新建 NexusTools 节点的初始设置：也就是节点 ⚙ 面板中 **Save as default** 写入的内容。

| 设置 | 按钮 | 作用 |
| --- | --- | --- |
| **Export node defaults** | **Export…** | 把它们保存到一个 JSON 文件 `nexustools_node_defaults.json`，可以在另一台机器的安装中导入。 |
| **Import node defaults** | **Import…** | 读取这样的文件。会先检查整个文件：文件无效时什么都不会改变。只有新节点会使用导入的默认设置。 |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | 确认之后，清除所有已保存的节点默认设置：新节点将从内置设置开始。 |

这三项操作从不改动已有节点或工作流。

这个文件中还包含可由 **Save as default** 写入的全局设置：**Waveform Color**、**Default Output Mode**、**Default Output Directory**，以及 Regions Assembler 的两项缓存保留设置。Export 会保存它们，Import 只设置文件中包含的那几项、不碰其他设置，Reset Node Defaults 则保持它们不变。不含这些设置的旧文件照常可以导入。

## Factory Reset {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…**（**Factory Reset** 按钮）会先请你确认，然后：

- 把本页上的**每一项** NexusTools 设置恢复为默认值：General、Appearance、Notifications（包括自定义提示音的名称）、Load Audio、Audio、Video Frame Extractor、Regions Assembler、Drag & Drop 和 Canvas；
- 清除所有已保存的节点默认设置，与 **Reset Node Defaults** 的作用相同。

它不会改动你的工作流、已有节点的设置、提示音文件、FX 预设，以及你在帮助中加了星标（★）的页面。完成后会有一条提示信息确认已重置，或说明哪些内容未能重置。
