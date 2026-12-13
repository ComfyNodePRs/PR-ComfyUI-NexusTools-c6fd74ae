# Clear Results - NexusTools {#clear-results-nexustools}

清除当前工作流中所有 NexusTools 节点显示的结果，让下一次 Run 重新计算：重新进行说话人分离、重新转换声音、重新混音。当你看到的结果来自之前的 Run，而你想在不改动任何设置的情况下重新开始时，就用它。

该节点没有输入和输出，也从不随工作流运行。把它放在工作流中任意位置，然后点击 **CLEAR ALL RESULTS**。不会自动排队：准备好后请自己运行工作流。

## 清除的内容 {#what-is-cleared}

工作流中的每个 NexusTools 节点（包括子图中的节点）：

- **Speaker Diarization**：屏幕上的区域，以及它的 Continue 和 Regenerate 检查点。Regenerate 和 Continue 会等待下一次 Run。
- **Voice Changer**：它的转换结果、尚未交付的 Generate，以及等待中的结果。
- **Mixer**：它的混音，以及各轨道显示的 Run 结果。
- **Preview Audio**、**Save Audio**、**Save Video**：播放器的最后一个结果。Save Video 也会忘记它保存过哪个文件。
- **Video Compare**：A / B 对比对及其在内存中暂停的会话。
- 所有等待中的 Pause、Continue 和 **Last Run** 状态，以及此浏览器为页面重新加载保存的结果。

## 保留的内容 {#what-is-kept}

连接、控件值、源及其预览、区域、Speaker 的 Manual 编辑、EQ、FX、包络、预设、电平、声像、速度、音高、静音、独奏、Pause | Pass、Auto | Manual、节点颜色和设置、已加载的模型、Regions Assembler 缓存，以及 output 文件夹中保存的所有文件。其他工作流保留各自的结果。

## 何时拒绝 {#when-it-refuses}

- **有工作流正在运行或排队**：等队列清空后再清除。
- **同一个工作流在另一个标签页中打开**：两个标签页共享其结果。关闭其中一个，再清除。

按钮下方的文字会说明发生了什么。如果服务器无法清除结果，屏幕上不会有任何变化：请重试。无法立即删除的检查点文件会在该 Speaker 下一次运行时删除。
