# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

让 AI 视频模型 MiniMax H3 为视频中选定的部分重新生成画面和声音：可以按原长度重做这一部分，也可以用更长的新内容替换它。

用它可以修掉不想要的瞬间、给某场戏换一个版本，或者把一个镜头加长，甚至延伸到视频原来的结尾之后。

这些部分叫作区域，在 Load Video 上画出。在这个节点里，每个区域都有自己的提示词、模式、时长和种子。H3 Region Conditioning 把每个区域转换成 H3 的输入，Regions Assembler 再把生成的片段放回视频中。

## Beta {#beta}

这个节点可以正常使用，**Continue** 也能让开头衔接顺畅（区域之前的帧保持原样，并带一小段声音引入），但在更多真实素材上测试之前，它仍是 **Beta**：

- 结果仍然在很大程度上取决于模型、提示词、种子和场景本身。
- 声音的连续性无法保证：脚步声、人声、音乐和环境声都可能变化。即使有声音引入，H3 也可能生成与画面相符、但并非原素材的声音。

![Standard 模式下的 Regions Generator：一个区域，带 First Frame 和 Last Frame 缩略图、提示词、模式、时长、种子和参考](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## 开始之前 {#before-you-start}

- 把 Load Video 的 `force_fps` 设为 **24**：H3 以每秒 24 帧生成，其他帧率都会被节点拒绝（并用红色提示）。
- Load Video 在区域内的处理方式（**Video** 为 Black 或 Keep，**Audio** 为 Mute 或 Keep）决定 H3 生成什么，以及提供哪些模式：

| Load Video 处理方式 | 模式 | H3 生成 |
| --- | --- | --- |
| Black + Mute | Replace、Extend | 画面和声音 |
| Black + Keep | Replace | 画面；区域原有的声音保留，并引导 H3 |
| Keep + Mute | Replace | 只有声音（实验性：H3 没有真正的“视频生成声音”模式） |
| Keep + Keep | 无 | 不生成：Load Video 保留整个区域 |

## 连接 {#connections}

| 插槽 | 说明 |
| --- | --- |
| `video`（输入） | Load Video 的 VIDEO 输出。 |
| `region_plan`（输入） | 同一个 Load Video 的 `region_plan` 输出：要生成的区域，以及它们的 Black / Mute 处理方式。 |
| `regions`（输出） | 区域计划和每个区域的设置，交给 Regions Assembler。 |
| `seed`（输出） | 每个区域的种子，连到采样器的 seed。 |
| `region_context`（输出） | H3 处理每个区域所需的全部内容，合在一根连线里，交给 H3 Region Conditioning：提示词、尺寸、长度、首帧、引导（H3 必须遵循的原始画面或声音）、结束锚点（片段必须结束在的那一帧）和参考。 |
| 其他输出（Advanced） | 同样的内容逐项给出：`prompt`、`first_frame`、`length`、`video_guide`、`audio_guide`、`guide_index`、`end_anchor`、`end_anchor_index`、`references`。 |

状态行上的 **Standard / Advanced**：Standard 显示 `regions`、`seed` 和 `region_context`；Advanced 显示全部输出。只要连着某个高级输出，节点就保持 Advanced。状态行还会显示它读取的是哪个 Load Video（**Load Video #id**）。

![Advanced 模式下的 Regions Generator：显示全部输出](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## 区域 {#regions}

每个区域有自己的一栏：**Region #N** 和它的时间，**First Frame** 和 **Last Frame** 画面（紧挨在区域之前和之后的原始帧），以及它的时间轴，下面依次是：

- **Prompt**：希望 H3 为这个区域生成什么。它的插槽也可以改为接收另一个节点的 STRING；手动输入的提示词会保留，断开插槽后重新使用。
- **Mode**：**Replace** 按区域原来的长度重新生成。**Extend** 用 **Target Duration** 长度的新内容代替这个区域：比区域长，最多 15 s。
- **Last Frame Anchor**（Off | On）：片段结束在区域之后的那一帧原始画面上（Extend 时：整个 Target Duration 之后），从而与视频后面的部分接上。只在 Video 为 Black、且区域之后还有帧时可用。
- **Continue**（Off | On）：H3 从区域之前紧挨着的 5 帧原始画面开始，而不是 1 帧，这样能延续它们的运动。见 [Continue](#continue)。
- **Seed** 和 **New Seed**：区域的设置第一次建立时，会得到一个随机种子（0 至 9007199254740991）。只有输入框或 **New Seed** 会改变它，Run 永远不会。它的插槽也可以改为接收另一个节点的 INT。
- **First Frame** / **Last Frame**（Original | External）：在这一行的插槽上接一个 IMAGE 并选择 External，这张图片就会代替区域之前的原始帧（Continue 时不可用），或代替结束锚点。External 的 Last Frame 会把 Last Frame Anchor 设为 On，在视频末尾结束的区域也一样：片段会结束在这张图片上，视频之后不会再添加内容。两者都需要 Video 为 Black。
- **References**：H3 的参考图片、视频和声音插槽：最多 9 个 Image、3 个 Video（IMAGE 帧或一个 VIDEO，各自带一个配套的声音插槽）和 3 个 Audio。每个已连接的参考都有 Off | On 开关：Off 保留连线，但不把这个参考交给 H3。

区域标题栏上的折叠箭头可以把区域收起，只剩标题栏和插槽。

## 哪些区域会被生成 {#which-regions-are-generated}

每次 Run 时，只有当前设置下还没有保留片段的区域才会生成：从未生成过；它的提示词、种子、模式、源帧，或生成片段的节点（模型、LoRA、采样器、H3 conditioning）改变过；或者它的文件被删除了。其他区域都复用保留的片段。改回以前用过的种子，会重新找到那个种子的片段。

## Continue {#continue}

Continue 需要：

- Load Video 的 **Video Black** 和 **Audio Mute**；
- 区域之前的 5 帧原始画面，且没有被其他区域覆盖。

缺少其中一项时，开关的工具提示会说明缺的是哪一项。

Continue 只影响区域的开头：它不需要 **Last Frame Anchor**，所以在视频末尾结束的区域也能用。把 Continue 设为 On 时，如果区域可以有锚点，锚点也会一起设为 On；你可以再把它关掉。

视频有声音时，H3 还会听到这 5 帧开头的 200 ms 声音。这通常能让生成的环境声更接近原素材，但不保证：H3 仍可能改变它，提示词和种子也有影响。区域本身的声音完全不使用。

### 推荐设置 {#recommended-settings}

使用 Continue 时，在 **1152×640** 和 **1344×768** 下观察到的画面效果最好。Regions Generator 之后各节点的测试配置：

| 设置 | 值 |
| --- | --- |
| 模型 | MiniMax H3 FL2VA |
| LoRA | 无 |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

种子会明显影响运动是否流畅、运动轨迹以及区域的过渡，在 Last Frame Anchor 附近尤其如此：如果运动不流畅，用 **New Seed** 换一个种子试试。以上只是观察结果，不是要求，也不是保证；更低的分辨率同样可以使用。

## 设置 {#settings}

点击节点的 **⚙** 打开 **Regions Generator Settings**：

- **New regions**：**Default Mode**、**Last Frame Anchor**、**Default Seed**（Random 或 Fixed）和 **Fixed Seed**，在区域的设置第一次建立时使用。处理方式不提供 Extend 时，Extend 会改为 Replace；锚点只在区域可以有锚点时设置。已经设置好的区域保持自己的设置，**New Seed** 仍然抽取随机种子。
- **Appearance**：节点亮起的按钮的颜色，**Global** 或 **Custom**。
  - **Global**：使用 **NexusTools Default Color** 设置，实时跟随。
  - **Custom**：点击色块（颜色选择器会立即打开），选择另一种颜色。打开再关闭选择器而不选颜色，什么都不会变；之后修改 Default Color 也不会影响 Custom 的节点。**Use global color** 让节点重新使用 Default Color，但不修改该设置本身。
- **Node**：**Outputs**（Standard 或 Advanced）。

**Save** 把设置应用到这个节点。**Save as default** 还会把它们作为每个新 Regions Generator 的初始设置，包括按钮颜色（Global，或 Custom 颜色）。**Reset** 显示你保存的默认设置，**Factory reset** 显示出厂设置（按钮为 Global）；两者都要保存后才生效，也都不会修改 NexusTools Default Color。用 **×** 关闭面板，节点保持原样。

![Regions Generator Settings 面板：New regions、Appearance（按钮颜色，Custom）和 Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
