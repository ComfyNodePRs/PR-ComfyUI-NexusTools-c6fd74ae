# Duration Seconds - NexusTools {#duration-seconds-nexustools}

用按钮、滑块或数值输入框设置一个以秒为单位的时长，发送给 [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) 或 [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)，决定它们保留多长。

它的 `duration_seconds` 输出是一个普通数字（FLOAT），所以也能连到任何其他 FLOAT 输入。它的用法与 [Start Seconds](#doc/nodes/NexusTools_StartSeconds) 完全相同，只是默认值不同：

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| 默认值 | 0 s | 5 s |
| 出厂预设按钮 | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| 出厂滑块 Min / Max / Step | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Buttons 模式下的 Duration Seconds](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Slider 模式下的 Duration Seconds](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Input 模式下的 Duration Seconds](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

其余一切都与 Start Seconds 页面所述相同：

- 三种[显示模式](#doc/nodes/NexusTools_StartSeconds#setting-the-value)（Buttons、Slider、Input）、数值输入框，以及 Arrow Up / Arrow Down；
- [value_in 插槽](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket)，只在 Input 模式下起作用；来自 Start Seconds 的连线（开始时间和时长接反了）或会形成回环的连线会被拒绝；
- [Load Audio / Load Video 的时长限制](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video)：连到文件时长已知的加载节点时，本节点的值不能超过该时长；保存的值如果更长，会按文件时长输出，但仍然保留；在这个加载节点上换一个文件时，节点会设为新文件的完整时长，除非它同时还连着另一个加载节点；
- [⚙ 面板](#doc/nodes/NexusTools_StartSeconds#settings)，包括 **Save as default**。每种节点都有自己的默认值：保存 Duration Seconds 的默认值，从不改变 Start Seconds 的默认值。

Duration Seconds 只能连到 Load Audio 或 Load Video 的 `duration_seconds` 输入：连到它们的 `start_seconds` 会被拒绝。

![Duration Seconds 的设置面板，与 Start Seconds 的相同，只是采用时长的默认值](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
