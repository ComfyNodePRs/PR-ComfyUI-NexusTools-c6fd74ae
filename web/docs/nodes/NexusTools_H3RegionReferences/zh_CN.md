# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

把 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 规划的每个区域，转换成 MiniMax H3 生成时使用的输入。它根据 Generator 的 `region_context`，为区域构建 conditioning（采样器要遵循的内容：提示词、首帧、引导、结束锚点和参考）和空 latent（尺寸和长度都正确的“画布”）。

把它放在 Regions Generator 和采样器之间。每个要生成的区域它都运行一次，只使用 ComfyUI 自带的 MiniMax H3 节点，没有设置面板。引导和尺寸都不需要你手动连线。

![H3 Region Conditioning：clip、region_context、vae 和 audio_vae 输入，task 和 ref_image_size，以及 positive 和 LATENT 输出](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## 连接 {#connections}

| 插槽 | 说明 |
| --- | --- |
| `clip`（输入） | H3 文本编码器。 |
| `region_context`（输入） | Regions Generator 的 `region_context` 输出。 |
| `vae`（输入，可选） | H3 视频 VAE。只要区域涉及画面就需要：首帧、视频引导、结束锚点、参考图片或参考视频。 |
| `audio_vae`（输入，可选） | H3 音频 VAE。只要区域涉及声音就需要：音频引导、参考音频或配套音轨。 |
| `positive`（输出） | conditioning，连到采样器的 positive。 |
| `LATENT`（输出） | 与区域尺寸和长度一致的空 latent，连到采样器。 |

尺寸取 Load Video 的画面尺寸，长度取 Regions Generator 计算出的长度，所以生成的片段可以原样交给 [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler)。

## task {#task}

选择与你加载的 H3 Checkpoint 对应的任务：

| 值 | 构建的内容 |
| --- | --- |
| `ref2va`（默认） | H3 Reference to Video，区域的参考按 Regions Generator 上显示的顺序编号。首帧只作为第 0 帧的 latent 引导加入：文本编码器看不到它，所以效果与 `fl2va` 不同。尚未在 GPU 上验证。 |
| `fl2va` | H3 Image to Video：文本编码器能看到首帧，首帧同时被固定为关键帧。不读取任何参考。 |

## ref_image_size {#ref-image-size}

只用于 `ref2va` 的参考图片：`max`（默认）保留短边最多 2048 px（细节更多，但更慢、占用更多显存）；`match` 把每张图片缩小到与生成画面相同的像素面积。

## 引导和结束锚点 {#guides-and-end-anchor}

引导是 H3 在某一帧必须遵循的原始画面或声音。构建 conditioning 之后，节点按 Regions Generator 的规划（Keep、**Last Frame Anchor**、First / Last Frame External），在 `guide_index` 加入区域的视频引导和音频引导，在 `end_anchor_index` 加入结束锚点。不要在本节点之后再把这些引导送进 **Add Guide** 节点：画面会被固定两次。

使用 **Continue** 时，区域之前的 5 帧不作为引导加入：它们被直接写进 latent 的开头，在 H3 生成其余部分时保持不变，这样 H3 是接着它们往下生成，而不是重新画一遍。它们的声音仍作为第 0 帧的引导。

## 提示信息 {#messages}

| 提示信息 | 处理方法 |
| --- | --- |
| **first_frame needs the vae input**（或 `video_guide`、`end_anchor`） | 把 H3 视频 VAE 连到 `vae`。 |
| **references need task ref2va: H3 fl2va does not read them** | 选择 `ref2va` 和对应的 Checkpoint，或在 Regions Generator 上把该区域的参考设为 Off。 |
| **reference images and videos need the vae input** | 连接 `vae`。 |
| **reference audio and soundtracks need the audio_vae input** | 连接 `audio_vae`。 |
| **audio_guide needs the audio_vae input** | 该区域用它自己的声音（使用 Continue 时，则是它之前的声音）来引导生成：把 H3 音频 VAE 连到 `audio_vae`。 |
| **... and ... both anchor a picture at frame N** | 两张画面落在了同一帧上：在 Regions Generator 上修改该区域的设置。 |
