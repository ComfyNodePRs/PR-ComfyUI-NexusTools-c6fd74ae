# 术语表 {#glossary}

NexusTools 及其帮助中用到的技术术语，按领域分组。界面上显示的名称（节点、输入、按钮、选项）按 ComfyUI 中的显示原样书写。

## ComfyUI 与工作流 {#comfyui-and-workflows}

- **节点**（node）：工作流中的一个方框。它从输入接收数值，完成一项工作，再从输出给出结果。
- **自定义节点**（custom node）：不是 ComfyUI 自带的节点；NexusTools 就是一个自定义节点包。
- **工作流**（workflow）：由连线连起来的节点组成的图，保存为 JSON 文件，作为一个整体运行。
- **画布**（canvas）：ComfyUI 中显示和编辑工作流节点与连线的区域。
- **插槽（输入 / 输出）**（socket）：节点上的连接点。连线把一个输出连到同类型的输入，例如 AUDIO 连到 AUDIO。
- **组件**（widget）：画在节点上的控件（数字、列表、文本框），用来直接设置节点的某个值。
- **选择工具箱**（selection toolbox）：ComfyUI 在选中节点上方显示的小工具栏。NexusTools 在这里加入了 **?**（帮助）和 **⚙**（节点设置）。
- **组**（group）：画布上围住多个节点的框。组可以整体静音或绕过；NexusTools 的 [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) 读取的就是这个状态。
- **静音 / 绕过**（mute / bypass）：ComfyUI 中节点的两种模式。静音的节点不运行；绕过的节点让输入原样通过。
- **子图**（subgraph）：打包成单个节点的一组节点，可以打开来编辑内部。
- **运行（队列）**（run / queue）：把工作流交给 ComfyUI 执行；各次运行在队列中按顺序等待。
- **Pause / Pass**：部分 NexusTools 节点上的开关。**Pause** 让工作流停在这个节点，你可以在其余部分运行之前检查或编辑结果；**Pass** 让工作流直接通过。
- **Continue**：Pause 之后，运行暂停节点后面的部分，直接复用它的结果，而不是重新计算。
- **Regenerate**：一个按钮，用当前设置重新运行某个 NexusTools 节点，例如在你改了某项设置之后。
- **预设**（preset）：保存下来、可以再次加载的一组设置，例如 Mixer 的 Track 预设或 Master 预设（一个 JSON 文件）。
- **模型文件夹**（model folder）：ComfyUI 查找模型文件的文件夹，例如 `ComfyUI/models/diarization`；还可以在 `extra_model_paths.yaml` 中声明更多文件夹。

## 音频与混音 {#audio-and-mixing}

- **音频信号**（audio signal）：声音本身，即随时间排列的一连串采样点。
- **波形**（waveform）：音频信号随时间变化的图形，用来查看和编辑声音。它只是信号的图示，并不是信号本身。
- **采样点**（sample）：音频信号在某一瞬间的一个值。**采样率**（sample rate）：每秒有多少个采样点，例如 48 kHz。
- **声道**（channel）：音频信号中的一路：单声道有一个声道，立体声有两个（左和右）。
- **轨道**（track）：混音器上的一个音源，有自己的一套设置。轨道可以是单声道或立体声：轨道不等于声道。
- **通道条**（channel strip）：混音器中控制一条轨道或 Master 的那一列：电平、声像、EQ、效果和电平表。
- **Master**（主输出）：所有轨道在这里叠加，形成最终立体声混音的通道条。
- **电平 / 增益**（level / gain）：信号有多响，以分贝为单位。调高增益声音变响，调低增益声音变轻。
- **dB / dBFS**：分贝（dB）衡量电平之间的比值；dBFS 以满刻度为参照衡量数字电平，0 dBFS 是采样点所能达到的最高电平。
- **峰值**（peak）：信号达到的最高电平。**削波**（clipping）：信号超过 0 dBFS、波形顶部被削掉时出现的情况，能听到明显的失真。
- **电平表 / VU 表**（meter / VU meter）：显示电平的表。峰值表跟随每一个峰值；VU 表显示平均电平，更接近人耳感受到的响度。
- **声像**（pan）：声音在左右音箱之间所处的位置。
- **EQ（均衡器）**：提升或衰减选定的频段，改变声音的音色。
- **效果（FX） / 效果链**（effect / FX chain）：施加在声音上的处理，例如压缩器；效果链就是按固定顺序串起来的多个效果。
- **阈值**（threshold）：压缩器或噪声门这类效果开始起作用的电平。
- **压缩**（compression）：把超过阈值的响亮部分压低，让电平更平稳。
- **限制器**（limiter）：一种强力压缩器，把电平控制在输出上限之下。
- **噪声门 / 扩展器**（gate / expander）：压低低于阈值的安静部分，例如词与词之间的背景噪声。
- **混响**（reverb）：大量反射声叠在一起，让声音听起来像在房间、大厅或山洞里。
- **湿声 / 干声**（wet / dry）：处理后的声音（湿声）和原声（干声）；效果中两者的比例决定了效果听起来有多强。
- **旁通（效果）**（bypass）：效果被关闭，但仍留在效果链中；声音原样通过。
- **区域**（region）：音频文件时间线上的一段，画在波形上，由节点保留、播放或编辑。
- **时间线**（timeline）：声音或视频的时间轴，从开头到结尾。
- **FULL / TRIM / MERGE**：NexusTools 在输出时间线上排列区域的方式：FULL 保留整条时间线，区域之外为无声；TRIM 保留从第一个区域到最后一个区域的部分；MERGE 把各区域首尾相接。
- **播放头**（playhead）：时间线上标示当前播放位置的标记。
- **循环**（loop）：反复播放某一段。
- **监听**（monitoring）：一边处理声音一边听，可以在运行之前或完全不运行，例如 Mixer 的实时试听。

## 视频与后期制作 {#video-and-post-production}

- **帧**（frame）：视频中的一幅静止画面。
- **帧率（FPS）**（frame rate）：视频每秒显示多少帧。它不是音频的采样率。
- **CFR / VFR**：恒定帧率（每一帧的时长都相同）和可变帧率（各帧时长不一，很多手机录像都是这样）。
- **编解码器**（codec）：压缩视频或音频的方法，例如 H.264、H.265 或 AAC。
- **容器**（container，封装格式）：装载各路数据流的文件格式，例如 MP4 或 MKV。同一种容器可以装不同编解码器的内容。
- **编码 / 重新编码**（encode / re-encode）：用编解码器压缩；重新编码是先解码再重新压缩，而直接复制则保持原始数据不变。
- **片段**（clip）：放在时间轴上、来自同一个文件的一段视频或音频。
- **入点 / 出点**（in / out points）：选择范围在源素材中的开始和结束位置，例如 Load Audio 和 Load Video 的 `start_seconds` 与 `duration_seconds` 所框出的范围。
- **裁剪**（crop）：切掉画面边缘来改变画面比例，而不拉伸画面。

## 说话人日志与 AI 模型 {#speaker-diarization-and-ai-models}

- **说话人日志**（speaker diarization，也常称“说话人分离”）：在录音中找出谁在什么时候说话，并把每一段语音分给对应的说话人。
- **说话人**（speaker）：录音中说话的一个人。
- **分割**（segmentation）：把录音切成一段段语音，这是说话人日志的第一步。
- **重叠语音**（overlap）：两个说话人同时说话的时刻。
- **说话人嵌入**（speaker embedding）：描述一个声音的一组数字，就像声纹，用来区分不同的声音。
- **质心**（centroid）：每个说话人一个参考声音，由该说话人的嵌入计算得出；模型 D（ERes2Net Fixed Centroids）把每一时刻的语音分给最接近的那个质心。
- **音源分离**（source separation，人声分离）：把混音拆成各个组成部分，例如人声和其余所有内容。它不是说话人日志：音源分离给出 `vocals` 和 `non_vocals`，说话人日志负责区分说话人。
- **模型 / Checkpoint**（model / checkpoint）：保存训练好的 AI 模型权重的文件，例如 `.safetensors`、`.nemo` 或 `.onnx` 文件。不要和 Continue 检查点混淆：后者是 NexusTools 为 **Continue** 保留的暂停结果。
- **ONNX / 运行时**（runtime）：ONNX 是一种通用的模型格式；运行时（例如 `onnxruntime`）是运行这种格式模型的 Python 包。

另见：[NexusTools 概览](#doc/guides/overview)、[模型下载与安装](#doc/models/downloads)。
