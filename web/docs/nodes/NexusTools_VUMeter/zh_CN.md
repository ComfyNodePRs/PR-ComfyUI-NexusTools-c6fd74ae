# VU Meter - NexusTools {#vu-meter-nexustools}

用一块经典的模拟 VU 表观看 Mixer 的某条轨道、Voice Changer 的某个分区或某个 Master 的电平：播放时，指针随声音的响度来回摆动。

把它的 `source` 连接到 Mixer - NexusTools 的某个 **VU** 输出（轨道用 `track_1_vu` … `track_10_vu`，Master 用 `master_vu`），或 Voice Changer - NexusTools 的某个 **VU** 输出（New voice 用 `track_1_vu`，Original voice 用 `track_2_vu`，以及 `master_vu`）。下文都说“Mixer”；Voice Changer 的用法完全相同。这块表**只用于显示**：它不接收音频、不保存任何东西，也从不改变声音。它没有输出，所以 Run 从不执行它。

## 显示内容 {#what-it-shows}

![静止状态的 VU Meter，未连接 VU 源](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **单声道轨道**：一个表盘。
- **立体声轨道或 Master**：两个表盘，**L** 和 **R**。Mixer 的 Master 始终是立体声。Voice Changer 的 Master 在双单声道（两个声道是同一信号）时只显示一个表盘，一旦变为立体声就显示 **L** 和 **R**。

表盘下方的标签写着所显示的通道条（**Track 3**、**Master**）。什么都没连接时，显示 **No VU source connected**，
指针停在左端的止点上。

要等 Mixer 知道某条轨道的音源后，电平表才知道这条轨道是单声道还是立体声。在此之前（还没有音源，或音源要到运行时才知道），只显示一个表盘。

## 何时摆动 {#when-it-moves}

Mixer **播放**该通道条时（Master 的播放，或该轨道自己的播放），指针就会摆动。它显示的读数与 Mixer 中该通道条自己的电平表完全相同，
取自同一个位置：在该通道条的 Level、区域、EQ、FX 之后，立体声轨道还在 Pan 之后。Mixer 停止时，指针回落到静止位置。

多块电平表可以同时显示同一个 VU 输出。它们一起摆动，也不会拖慢 Mixer 的播放。

和 Mixer 自己的电平表一样，浏览器标签页被隐藏时，指针停止摆动。

## 刻度 {#scale}

刻度范围是 **−20** 到 **+3 VU**；红区为 **0 到 +3**。

- **0 VU** 对应 **−18 dBFS** 的稳定测试音（dBFS：相对数字满刻度的分贝数，满刻度就是文件能容纳的最高电平），这是欧洲广播的校准标准
  （EBU R68）。指针跟随通道条的平均电平（RMS），而不是短暂的峰值。
- 和机械 VU 表一样，指针的偏转与信号的振幅成正比，所以刻度越往左越密。
- 超过 +3 VU 时，指针停在刻度末端稍外一点的位置。

指针上升和回落的速度相同：遇到突然的变化，它在 300 ms 内走完 99 % 的行程。平滑的只是指针的运动；电平就是 Mixer 自己的电平。

## 尺寸 {#size}

节点可以随意调整大小。高度会跟随宽度变化，所以表盘保持原来的形状。单声道表盘保持双表盘中单个表盘的大小，居中显示。
除了节点尺寸，什么都不保存；重新加载后，指针从静止位置开始。
