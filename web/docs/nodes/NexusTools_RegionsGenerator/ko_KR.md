# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

AI 영상 모델 MiniMax H3로 영상의 선택한 부분에 새 화면과 소리를 생성합니다. 그 부분을 원래 길이로 다시 만들거나, 더 긴 내용으로 바꿀 수 있습니다.

원치 않는 순간을 고치거나, 장면의 다른 버전을 만들어 보거나, 숏을 늘릴 때 사용합니다. 영상의 원래 끝을 넘겨 늘릴 수도 있습니다.

이런 부분을 리전이라고 하며, Load Video 노드에서 그립니다. 이 노드에서는 리전마다 프롬프트, 모드, 길이, 시드를 따로 정합니다. H3 Region Conditioning 노드가 각 리전을 H3의 입력으로 바꾸고, Regions Assembler 노드가 생성된 클립을 영상에 다시 넣습니다.

## Beta {#beta}

노드는 정상적으로 동작하고, **Continue** 옵션을 쓰면 시작 부분이 매끄럽게 이어집니다(리전 앞의 프레임은 그대로 두고, 짧은 소리 도입부를
함께 줍니다). 다만 더 많은 실제 촬영 영상으로 검증될 때까지는 **Beta**입니다.

- 결과는 여전히 모델, 프롬프트, 시드, 장면 자체에 크게 좌우됩니다.
- 소리의 연속성은 보장되지 않습니다. 발소리, 목소리, 음악, 앰비언스가 바뀔 수 있습니다. 소리 도입부가 있어도 H3는 화면에는 어울리지만
  원본에는 없는 소리를 만들어 낼 수 있습니다.

![Standard 모드의 Regions Generator: First Frame / Last Frame 썸네일, 프롬프트, 모드, 길이, 시드, 레퍼런스가 있는 리전](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## 시작하기 전에 {#before-you-start}

- Load Video 노드의 `force_fps` 위젯을 **24**로 설정하세요. H3는 초당 24프레임으로 생성하며, 노드는 다른 프레임 레이트를 받지 않습니다
  (빨간색으로 알려 줍니다).
- 리전 안에 대한 Load Video의 처리 방식(**Video** Black 또는 Keep, **Audio** Mute 또는 Keep)에 따라 H3가 만드는 것과 고를 수 있는
  모드가 정해집니다.

| Load Video 처리 방식 | 모드 | H3가 만드는 것 |
| --- | --- | --- |
| Black + Mute | Replace, Extend | 화면과 소리 |
| Black + Keep | Replace | 화면. 리전의 원래 소리는 그대로 남고 H3의 가이드가 됩니다 |
| Keep + Mute | Replace | 소리만(실험적 기능: H3에는 영상에서 소리를 만드는 전용 모드가 없습니다) |
| Keep + Keep | 없음 | 없음. Load Video가 리전 전체를 그대로 둡니다 |

## 연결 {#connections}

| 소켓 | 설명 |
| --- | --- |
| `video`(입력) | Load Video의 VIDEO 출력. |
| `region_plan`(입력) | 같은 Load Video의 `region_plan` 출력: 생성할 리전과 그 Black / Mute 처리 방식. |
| `regions`(출력) | 리전 계획과 각 리전의 설정. Regions Assembler에 연결합니다. |
| `seed`(출력) | 각 리전의 시드. 샘플러의 seed 입력에 연결합니다. |
| `region_context`(출력) | 리전마다 H3에 필요한 모든 것을 케이블 하나로 묶은 것. H3 Region Conditioning에 연결합니다. 프롬프트, 크기, 길이, 첫 프레임, 가이드(H3가 따라야 할 원본 화면이나 소리), 끝 앵커(클립이 끝나야 할 프레임), 레퍼런스가 들어 있습니다. |
| 그 밖의 출력(Advanced) | 같은 항목을 하나씩: `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

상태 줄의 **Standard / Advanced** 토글: Standard 모드는 `regions`, `seed`, `region_context` 출력을 보여 주고, Advanced 모드는 모든 출력을
보여 줍니다. 고급 출력이 연결되어 있는 동안에는 노드가 Advanced 모드에 머뭅니다. 상태 줄에는 읽고 있는 Load Video(**Load Video #id**)도
표시됩니다.

![Advanced 모드의 Regions Generator: 모든 출력 표시](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## 리전 {#regions}

리전마다 띠가 하나씩 있습니다. **Region #N**과 그 시간, **First Frame**과 **Last Frame** 그림(리전 바로 앞과 바로 뒤의 원본 프레임),
타임라인이 있고, 그 아래에 다음 항목이 있습니다.

- **Prompt**: 이 리전에서 H3가 만들 내용. 소켓에 다른 노드의 STRING을 연결하면 그 텍스트를 대신 씁니다. 직접 입력한 프롬프트는
  연결을 끊을 때를 위해 남아 있습니다.
- **Mode**: **Replace** 모드는 리전을 원래 길이로 다시 만듭니다. **Extend** 모드는 리전 자리에 **Target Duration** 길이의 새 내용을
  넣습니다. 리전보다 길어야 하며, 최대 15초입니다.
- **Last Frame Anchor**(Off | On): 클립이 리전 바로 뒤의 원본 프레임에서 끝나므로(Extend 모드에서는 Target Duration 전체가 끝난 뒤),
  영상의 나머지 부분과 자연스럽게 이어집니다. Video Black일 때만, 그리고 리전 뒤에 프레임이 있을 때만 쓸 수 있습니다.
- **Continue**(Off | On): H3가 프레임 하나가 아니라 리전 바로 앞의 원본 프레임 5개에서 시작하므로, 그 움직임을 이어 갑니다.
  [Continue](#continue) 참고.
- **Seed**와 **New Seed**: 리전의 설정이 처음 만들어질 때 무작위 시드(0~9007199254740991)가 주어집니다. 시드는 입력란이나 **New Seed**
  버튼으로만 바뀌며, Run으로는 바뀌지 않습니다. 소켓에 다른 노드의 INT를 연결하면 그 값을 대신 씁니다.
- **First Frame** / **Last Frame**(Original | External): 그 줄의 소켓에 IMAGE를 연결하고 External을 고르면, 그 이미지가 리전 앞의 원본
  프레임(Continue와 함께는 쓸 수 없음)이나 끝 앵커를 대신합니다. External Last Frame을 쓰면 Last Frame Anchor 설정이 On이 되며, 영상
  끝에서 끝나는 리전도 마찬가지입니다. 이때 클립은 그 이미지로 끝나고, 영상 뒤에는 아무것도 덧붙지 않습니다. 둘 다 Video Black이
  필요합니다.
- **References**: H3에 줄 레퍼런스 이미지, 영상, 소리를 연결하는 소켓입니다. Image 최대 9개, Video 3개(IMAGE 프레임 또는 VIDEO, 각각
  오디오 트랙 소켓이 따로 있음), Audio 3개입니다. 연결된 레퍼런스마다 Off | On 스위치가 있습니다. Off로 하면 케이블은 그대로 두고 그
  레퍼런스만 H3에서 뺍니다.

리전 머리글의 셰브런을 누르면 리전이 머리글과 소켓만 남기고 접힙니다.

## 생성되는 리전 {#which-regions-are-generated}

Run을 누를 때마다, 현재 설정으로 보관된 클립이 없는 리전만 생성됩니다. 한 번도 생성하지 않았거나, 프롬프트, 시드, 모드, 원본 프레임,
클립을 만드는 노드(모델, LoRA, 샘플러, H3 컨디셔닝)가 바뀌었거나, 파일이 삭제된 경우입니다. 나머지 리전은 보관된 클립을 다시 씁니다.
예전 시드로 되돌리면 그 시드의 클립을 다시 찾아 씁니다.

## Continue {#continue}

Continue를 쓰려면 다음이 필요합니다.

- Load Video의 **Video Black**과 **Audio Mute**;
- 다른 리전에 덮이지 않은, 리전 앞의 원본 프레임 5개.

하나라도 빠지면 스위치의 툴팁이 무엇이 빠졌는지 알려 줍니다.

Continue는 리전의 시작 부분에만 영향을 줍니다. **Last Frame Anchor** 설정이 필요 없으므로, 영상 끝에서 끝나는 리전에도 쓸 수 있습니다.
Continue를 On으로 하면 앵커를 둘 수 있는 리전에서는 앵커도 On이 되며, 다시 Off로 바꿀 수 있습니다.

영상에 소리가 있으면 H3는 그 5개 프레임의 처음 200 ms 소리도 듣습니다. 그래서 생성되는 앰비언스가 대개 원본에 더 가깝게 나오지만, 보장되지는
않습니다. H3가 여전히 바꿀 수 있고, 프롬프트와 시드도 영향을 줍니다. 리전 자체의 소리는 전혀 쓰지 않습니다.

### 권장 설정 {#recommended-settings}

Continue를 썼을 때 화면 결과가 가장 좋았던 해상도는 **1152×640**과 **1344×768**이었습니다. Regions Generator 뒤에 오는 노드들의 테스트
구성은 다음과 같습니다.

| 설정 | 값 |
| --- | --- |
| 모델 | MiniMax H3 FL2VA |
| LoRA | 없음 |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

시드에 따라 움직임의 부드러움, 궤적, 리전의 전환이 크게 달라질 수 있으며, 특히 Last Frame Anchor 근처에서 그렇습니다. 움직임이 부드럽지
않으면 **New Seed** 버튼으로 다른 시드를 시도해 보세요. 이것은 관찰 결과일 뿐 요구 사항이나 보장이 아니며, 더 낮은 해상도도 쓸 수 있습니다.

## 설정 {#settings}

노드의 **⚙** 버튼을 누르면 **Regions Generator Settings** 패널이 열립니다.

- **New regions**: **Default Mode**, **Last Frame Anchor**, **Default Seed**(Random 또는 Fixed), **Fixed Seed**. 리전의 설정이 처음
  만들어질 때 쓰입니다. 처리 방식상 Extend 모드가 없는 곳에서는 Replace 모드가 되고, 앵커는 리전이 앵커를 둘 수 있을 때만 켜집니다. 이미
  설정된 리전은 자기 설정을 그대로 두며, **New Seed** 버튼은 여전히 무작위 시드를 뽑습니다.
- **Appearance**: 노드에서 켜진 버튼의 색, **Global** 또는 **Custom**.
  - **Global**: **NexusTools Default Color** 설정을 따르며, 바뀌면 바로 반영됩니다.
  - **Custom**: 색 견본을 클릭하면(색상 선택기가 바로 열립니다) 다른 색을 고를 수 있습니다. 색을 고르지 않고 선택기를 열었다 닫으면
    아무것도 바뀌지 않으며, 나중에 Default Color를 바꿔도 Custom인 노드에는 반영되지 않습니다. **Use global color** 버튼은 그 설정 자체는
    바꾸지 않고 노드를 다시 Default Color로 되돌립니다.
- **Node**: **Outputs**(Standard 또는 Advanced).

**Save** 버튼은 설정을 이 노드에 적용합니다. **Save as default** 버튼은 버튼 색(Global 또는 Custom 색)까지 포함해, 새로 만드는 모든
Regions Generator의 시작값으로도 저장합니다. **Reset** 버튼은 저장해 둔 기본값을, **Factory reset** 버튼은 기본 제공 값(버튼은 Global)을
보여 줍니다. 둘 다 저장해야 적용되며, 어느 쪽도 NexusTools Default Color 설정을 바꾸지 않습니다. **×** 버튼으로 패널을 닫으면 노드는 그대로입니다.

![Regions Generator Settings 패널: New regions, Appearance(버튼 색, Custom), Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
