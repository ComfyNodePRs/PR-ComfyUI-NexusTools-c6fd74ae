# Regions Assembler - NexusTools {#regions-assembler-nexustools}

把 MiniMax H3 生成的片段放回 [Load Video](#doc/nodes/NexusTools_LoadVideo) 选出的视频中，每个片段的画面和声音都正好替换它所在的区域，最后输出重建好的视频和音轨。

它是 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 工作链的最后一步。区域以外的部分与 Load Video 给出的完全一致；已经生成过的片段直接复用，不会重新生成。

![尚未连接的 Regions Assembler：它的输入、输出，以及要求连接 Regions Generator 的提示行](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## 连接 {#connections}

| 插槽 | 说明 |
| --- | --- |
| `video`（输入） | 与 Regions Generator 相同的那个 Load Video `video` 输出。 |
| `regions`（输入） | Regions Generator 的 `regions` 输出：区域计划和每个区域的设置。 |
| `generated_frames`（输入，可选） | 解码后的 H3 帧，本次 Run 中每个生成的区域一批（H3 工作链给出的列表）。没有区域需要生成时不读取。 |
| `generated_audio`（输入，可选） | 每个生成区域的最终声音，顺序相同：直接来自 H3 音频解码器，或者经过 Normalize、Speaker、Voice Changer 或 Mixer 节点之后。 |
| `video`（输出） | 重建好的视频，24 fps，带重建好的音轨：交给 [Save Video](#doc/nodes/NexusTools_SaveVideo)。 |
| `audio`（输出） | 同一条重建好的音轨，交给音频节点。 |

典型的工作链：Regions Generator 的 `region_context` → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → 采样器（使用 Generator 的 `seed`）→ H3 视频解码器和音频解码器 → 本节点的 `generated_frames` 和 `generated_audio`。

## 节点上的显示 {#on-the-node}

节点以只读方式显示它的 Regions Generator 送来的内容：**Regions Generator #id**、区域数量和结果时长，然后每个区域一行，显示编号、在原视频中的时间、模式（以及 Extend 增加的秒数），开启时还显示 **Anchor** 和 **Continue**；行下方的条表示该区域落在结果中的位置。鼠标悬停在某一行上可以看到完整文字。没有连接 Regions Generator 时，这一行显示 **Connect the regions output of a Regions Generator - NexusTools.**

## 保留的片段 {#kept-clips}

为区域生成的每个片段都会**保留**在磁盘上，位于 ComfyUI 用户文件夹下的 `__nexustools_regions` 中：每个片段一个文件夹，每次生成一个新文件，从不覆盖已有文件。之后的 Run 会复用这些片段：只有设置、源帧或 H3 节点改变过的区域才会重新生成（见[哪些区域会被生成](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)）。

- 不需要生成任何区域的 Run 根本不运行 H3 工作链：整个结果都来自保留的片段。
- 只有整个重建成功后，新片段才会替换区域原先使用的片段。失败的 Run 不改变任何东西。
- **Keep Cache** 决定片段在最后一次被 Run 使用之后保留多久：24 小时、**48 小时**（出厂值）、1 周、1 个月或 Custom（1 至 8760 小时）。每次有 Run 使用某个片段（无论是新生成的还是复用的），它的倒计时都会重新开始。两个 Regions Assembler 以不同设置使用同一个片段时，以较长的时间为准。
- 过期的片段在 ComfyUI **启动**时删除，从不在 Run 期间删除；它的区域会在下一次 Run 时重新生成。这个版本之前保留的片段还没有期限：第一次启动时给它们 48 小时，之后如果没有 Run 使用就会被删除。
- 在 ComfyUI 关闭时手动删除 `__nexustools_regions` 文件夹，同样可以释放空间。

## 设置 {#settings}

![Regions Assembler Settings：Keep Cache、Current Cache Size、Flush Cache 和各按钮](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**：这个节点的保留期限（见上文）。选择 **Custom…** 会出现一个小时数输入框（1 至 8760）。
- **Current Cache Size**：**所有** Regions Assembler 保留的片段的大小和数量（它们共用一个文件夹），在打开面板时读取。
- **Flush Cache…** 会先弹出确认，显示片段数量和大小，然后一次性全部删除；点击 **Cancel** 则什么都不变。工作流运行期间会拒绝执行。之后面板会显示删除了什么，或哪些没能删除。
- **Reset** 显示全局默认值（*Settings › NexusTools › Regions Assembler › Default Cache Retention*），**Factory reset** 显示 48 小时；按 **Save** 之前什么都不会保存，**Save** 把 Keep Cache 保存到这个节点。**Save as default** 还会把它设为全局默认值，每个新的 Regions Assembler 都从它开始；已有节点保留各自的值。

## 结果如何生成 {#how-the-result-is-built}

- 区域以外的画面和声音都来自 Load Video，原样不动。
- 每个区域使用其片段的画面和声音；Load Video 的处理方式为 **Keep** 的部分则使用原素材。
- 片段的声音从片段的第一帧开始，所以声画不会错位。片段一侧有 10 ms 的交叉淡化，让它与原素材的声音自然衔接。
- 片段的声音会重采样到 Load Video 的采样率，并调整为相同的声道数。原素材没有声音时，得到立体声的无声音轨。
- 整个结果都保存在内存中：选区很长、尺寸又大时，需要大量 RAM。

## 提示信息 {#messages}

| 提示信息 | 处理方法 |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | 连接一个 `video` 和一个 `regions`。 |
| **the video has N frames, the Regions Generator's plan M** | 把同一个 Load Video 输出同时连到 Regions Generator 和本节点。 |
| **N region(s) regenerated (...), M generated_frames received.**（或 `generated_audio`） | 连接 H3 工作链的帧和声音，每个生成的区域一份；不要过滤它的列表。 |
| **region ... has no kept result for these settings** | 在连好 H3 工作链的情况下 Run，让该区域生成。 |
| **the kept result of region ... is missing** | 它的文件已被删除：该区域会在下一次 Run 时重新生成。 |
| **region ...'s clip is WxH, Load Video's selection WxH** | 把选区的宽度和高度交给 H3（H3 Region Conditioning 从 `region_context` 中获取）。 |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | 使用 Regions Generator 给出的 `length`；不要修剪片段。 |

如果 H3 生成的新片段明显没有结束在 **Last Frame Anchor** 上，ComfyUI 控制台会写出一条警告：请检查 H3 Region Conditioning 是否收到了 `region_context`，以及它的 `positive` 是否连到了采样器。
