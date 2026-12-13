# Cinematic FX catalogue 影视音效预设目录 {#cinematic-fx-catalogue}

为影视和视频准备的现成声音处理：对讲机和电话、各种房间和场所、距离和隔墙、怪物和梦境人声、广播级润色。[FX Loader](#doc/nodes/NexusTools_FxLoader) 的 **Presets** 标签页里有 131 个出厂预设：123 个单项处理和 8 个组合，按类别排列。点击一个预设，就把它添加到效果链末尾，再根据你的镜头调整。

- **鼠标悬停在预设上**，会弹出工具提示：它适合什么场景、听起来是什么效果，然后按顺序列出它由哪些效果器组成。
- **搜索**：在 **Presets** 标签页中，输入预设名或类别名的一部分即可。在 **FX** 标签页中，输入某个预设的名称，会找到它用到的效果器（*Walkie-Talkie* 会列出 Device、Radio Events 和 Gain）。

## 类别 {#families}

| 类别 | 预设 |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## 预设如何工作 {#how-a-preset-works}

- 预设会把它的效果器按顺序加入效果链，作为一个可折叠的组，以橙色 ★ 标记。组里的每个效果器都是独立的：你可以调整它、把它设为 **OFF**、在预设内部移动或删除，还可以（Gain 除外）给它换一个 **Profile**。只要改动了任何东西，标记就会变红，名称后显示 **· Modified**。
- 效果器的参数在 FX Loader 所连接的通道条的 **FX** 区域中调整（[Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx) 的一条轨道或 Master，或者 Voice Changer 的一个分区），同一个预设的效果器在那里被框在一起。
- 预设末尾的 **Gain** 会把结果拉回到与原始语音差不多的响度。你可以随意修改或删掉它。
- 预设可以组合：添加多个、调整它们的顺序，或者直接从一个 **Combination** 预设开始。用 **Save Chain** 保存结果（[My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)）。

## 时长与同步 {#duration-and-synchronization}

- 默认情况下，音频的长度不会改变。混响、回声和无线电结尾音效会延续到后面的无声处，并在音频结束的地方淡出。
- **Extend**（Space、Echo 和 Radio Events 上都有）则会保留完整的尾音：Mixer 轨道或 Master，或者 Voice Changer 的 Master 会因此变长，实时试听和运行都一样。在 Voice Changer 的 New voice 或 Original voice 分区中，分区自己的输出会变长，但送去转换的声音保持原有长度。
- 带无线电结尾音效的预设已经打开了 **Extend**，所以最后一段通话的结尾音效会在音频之后完整播出。
- 音频的开头永远不会移动：声音和画面始终保持同步。

## 须知 {#good-to-know}

- **Custom Start and End** 需要你自己的声音素材：在它的 Radio Events 效果器中，把它们选为 **Start File** 和 **End File**。
- **Anonymous** 是一种创意性的声音伪装，并不保证真正匿名。
- **Codec Degradation** 模仿的是音质很差的数字电话线路；它不是真正的编解码器。
