# Stereo Width 立体声宽度 {#stereo-width}

Stereo Width 让立体声声音变窄或变宽。它把声音拆成两侧共有的部分（中间，Mid）和两侧不同的部分（两侧，Side），只调高或调低两侧：从单声道（两只音箱里是同一个声音），到原始声像，再到更宽、更开阔的声音。

在 [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 中，打开效果库的 **FX** 标签页（或在搜索框中输入名称），点击 **Stereo Width**，它就会被添加到 **CHAIN** 的末尾。[预设目录](#doc/guides/fx_catalogue)中的出厂预设都没有用到它。它的参数位于该 FX Loader 所连接的通道条的 **FX** 区域，[Mixer](#doc/nodes/NexusTools_Mixer) 和 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 上都有：它有自己的标签页，控件就在下方。所有改动都能实时听到。点击 **FX** 标签页中它所在行末尾的 **?**，或 FX 区域标签行最右端的 **?**，都可以打开本页。

## 何时使用 {#when-to-use-it}

- 让环境声、音乐或立体声混响更宽，包裹住居中的人声。
- 收窄过宽或过于杂乱的立体声声音，或把它合成单声道（电话、收音机、从某一个位置传来的声音）。
- 检查混音在单声道下听起来如何（0 %）。
- 不适合把声音往左或往右移：那是 [Mixer](#doc/nodes/NexusTools_Mixer) 上通道条的 **Pan**。也不能把单声道人声变成立体声：单声道轨道不会被改变。

## 参数 {#settings}

![Mixer 通道条 FX 区域中的 Stereo Width 标签页，Natural 配置](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile**：出厂配置 **Mono**、**Natural**（默认）和 **Wide**，之后是你自己保存的预设。动过这个控件后，会显示 "\<name\> · Modified"（或 **Custom**）。**Save Profile** 把当前数值保存到 Profile 列表或文件中；**Load Profile** 读取这样的文件（[FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Width**（宽度；0 至 200 %，步进 1 %；默认 100 %）：**0 %** 为单声道，**100 %** 保持原样，高于 100 % 时两侧更响（200 % 时加倍）。**调高**：更宽、更开阔，但中间不那么扎实。**调低**：更窄、更集中。120 至 150 % 能让环境声变宽，又不会显得空洞。

| Profile | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## 参数如何配合 {#how-the-settings-work-together}

- 两侧相同的部分，比如居中的人声，无论 Width 设为多少都不会改变。
- 放在效果链中立体声混响或回声之后时，它也会把它们的尾音一起加宽或收窄。

## 影视用法 {#cinematic-uses}

- 对白背后更宽广的城市、森林或人群环境声：在环境声轨道上用 **Wide**（140 %），人声保持原样。
- 逐渐展开的回忆或梦境场景：在音乐或混响上用较高的 Width，人声保持居中。
- 从单个喇叭传来的声音（房间里的收音机、电话）：在设备效果之前用 **Mono**。

## 局限 {#limitations}

- 超过两个声道时，只处理前两个（左和右）；其余声道原样通过。
- 加宽可能让峰值更响，甚至超过 0 dBFS（数字音频能容纳的最高电平），而电平永远不会被自动修正：结果接近这个电平时，请在它后面加一个 [Limiter](#doc/guides/limiter)。
- 设得非常宽时，声音可能发空；而且在单声道下（比如手机外放）听，混音的变化会更大：加出来的宽度会消失。
- 它不增加延迟；运行得到的结果与你实时听到的一致。
