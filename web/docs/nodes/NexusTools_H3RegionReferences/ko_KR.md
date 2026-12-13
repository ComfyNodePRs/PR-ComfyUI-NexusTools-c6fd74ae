# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)가 계획한 리전마다, MiniMax H3가 생성에 쓸 입력을 만듭니다. Generator의 `region_context` 출력에서 리전의 컨디셔닝(샘플러가 따르는 것: 프롬프트, 첫 프레임, 가이드, 끝 앵커, 레퍼런스)과 빈 레이턴트(크기와 길이를 맞춘 빈 캔버스)를 만듭니다.

Regions Generator와 샘플러 사이에 둡니다. 생성할 리전마다 한 번씩 실행되고, ComfyUI에 기본으로 들어 있는 MiniMax H3 노드만 쓰며, 설정 패널은 없습니다. 가이드나 크기를 직접 연결할 필요가 없습니다.

![H3 Region Conditioning: clip, region_context, vae, audio_vae 입력, task와 ref_image_size, positive와 LATENT 출력](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## 연결 {#connections}

| 소켓 | 설명 |
| --- | --- |
| `clip`(입력) | H3 텍스트 인코더. |
| `region_context`(입력) | Regions Generator의 `region_context` 출력. |
| `vae`(입력, 선택) | H3 비디오 VAE. 리전에 화면 요소(첫 프레임, 비디오 가이드, 끝 앵커, 레퍼런스 이미지나 영상)가 하나라도 있으면 필요합니다. |
| `audio_vae`(입력, 선택) | H3 오디오 VAE. 리전에 소리(오디오 가이드, 레퍼런스 오디오나 오디오 트랙)가 하나라도 있으면 필요합니다. |
| `positive`(출력) | 컨디셔닝. 샘플러의 positive 입력에 연결합니다. |
| `LATENT`(출력) | 리전의 크기와 길이에 맞춘 빈 레이턴트. 샘플러에 연결합니다. |

크기는 Load Video의 프레임 크기이고 길이는 Regions Generator가 계산한 값이므로, 클립은 손대지 않아도
[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler)에 그대로 맞습니다.

## task {#task}

불러온 H3 체크포인트에 맞는 작업을 고르세요.

| 값 | 만드는 것 |
| --- | --- |
| `ref2va`(기본값) | H3 Reference to Video. 리전의 레퍼런스에는 Regions Generator에 보이는 대로 번호가 붙습니다. 첫 프레임은 프레임 0에만 레이턴트 가이드로 들어갑니다. 텍스트 인코더는 첫 프레임을 보지 못하므로 `fl2va` 작업과 같지 않습니다. 아직 GPU에서 검증되지 않았습니다. |
| `fl2va` | H3 Image to Video. 텍스트 인코더가 첫 프레임을 보고, 그 프레임은 키프레임으로도 고정됩니다. 레퍼런스는 읽지 않습니다. |

## ref_image_size {#ref-image-size}

`ref2va` 작업에서 레퍼런스 이미지에만 적용됩니다. `max` 값(기본값)은 짧은 변을 최대 2048 px까지 유지합니다(디테일은 많아지지만 더 느리고
VRAM을 더 씁니다). `match` 값은 각 이미지를 생성 화면의 픽셀 면적에 맞게 줄입니다.

## 가이드와 끝 앵커 {#guides-and-end-anchor}

가이드는 H3가 정해진 프레임에서 따라야 하는 원본 화면이나 소리입니다. 노드는 컨디셔닝을 만든 뒤, Regions Generator가 계획한 대로(Keep,
**Last Frame Anchor**, First / Last Frame External) 리전의 비디오 가이드와 오디오 가이드를 `guide_index` 위치에, 끝 앵커를
`end_anchor_index` 위치에 넣습니다. 이 가이드를 이 노드 뒤의 **Add Guide** 노드에 또 넣지 마세요. 화면이 두 번 고정됩니다.

**Continue** 옵션을 쓰면 리전 앞의 프레임 5개는 가이드로 넣지 않습니다. 이 프레임들은 레이턴트의 맨 앞에 쓰여, H3가 나머지를 생성하는
동안 그대로 유지됩니다. 그래서 H3는 이 프레임을 다시 그리지 않고 그 뒤를 이어 갑니다. 이 프레임들의 소리는 프레임 0의 가이드로 남습니다.

## 메시지 {#messages}

| 메시지 | 해결 방법 |
| --- | --- |
| **first_frame needs the vae input** (또는 `video_guide`, `end_anchor`) | H3 비디오 VAE를 `vae` 입력에 연결하세요. |
| **references need task ref2va: H3 fl2va does not read them** | `ref2va` 작업과 그에 맞는 체크포인트를 고르거나, Regions Generator에서 리전의 레퍼런스를 Off로 하세요. |
| **reference images and videos need the vae input** | `vae` 입력을 연결하세요. |
| **reference audio and soundtracks need the audio_vae input** | `audio_vae` 입력을 연결하세요. |
| **audio_guide needs the audio_vae input** | 리전이 자기 소리(Continue 옵션을 쓰면 그 앞의 소리)로 생성을 이끕니다. H3 오디오 VAE를 `audio_vae` 입력에 연결하세요. |
| **... and ... both anchor a picture at frame N** | 두 화면이 같은 프레임에 놓입니다. Regions Generator에서 리전의 설정을 바꾸세요. |
