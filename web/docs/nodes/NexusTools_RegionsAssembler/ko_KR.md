# Regions Assembler - NexusTools {#regions-assembler-nexustools}

MiniMax H3가 생성한 클립을 [Load Video](#doc/nodes/NexusTools_LoadVideo)에서 선택한 영상에 다시 넣습니다. 클립마다 화면과 소리가 정확히 자기 리전 자리에 들어가며, 다시 조립된 영상이 오디오 트랙과 함께 나옵니다.

[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 체인의 마지막 단계입니다. 리전 바깥은 모두 Load Video가 내보낸 그대로 남고, 이미 만든 클립은 다시 생성하지 않고 재사용합니다.

![아직 연결되지 않은 Regions Assembler: 입력, 출력, Regions Generator 연결을 요청하는 줄](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## 연결 {#connections}

| 소켓 | 설명 |
| --- | --- |
| `video`(입력) | Regions Generator에 연결한 것과 같은 Load Video의 `video` 출력. |
| `regions`(입력) | Regions Generator의 `regions` 출력: 리전 계획과 각 리전의 설정. |
| `generated_frames`(입력, 선택) | 디코딩된 H3 프레임. 이번 Run에서 생성하는 리전마다 배치 하나씩입니다(H3 체인의 리스트). 생성할 리전이 없으면 읽지 않습니다. |
| `generated_audio`(입력, 선택) | 생성된 각 리전의 최종 소리, 같은 순서. H3 오디오 디코더에서 바로 오거나, Normalize, Speaker, Voice Changer, Mixer 노드를 거쳐 옵니다. |
| `video`(출력) | 24 fps로 다시 만든 영상과 다시 만든 오디오 트랙. [Save Video](#doc/nodes/NexusTools_SaveVideo)에 연결합니다. |
| `audio`(출력) | 같은 오디오 트랙. 오디오 노드에 연결합니다. |

대표적인 체인: Regions Generator의 `region_context` → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → 샘플러
(Generator의 `seed` 출력과 함께) → H3 비디오 디코더와 오디오 디코더 → 이 노드의 `generated_frames` 입력과 `generated_audio` 입력.

## 노드 화면 {#on-the-node}

노드는 Regions Generator가 보내는 내용을 읽기 전용으로 보여 줍니다. **Regions Generator #id**, 리전 수와 결과 길이가 나오고, 리전마다
한 줄씩 번호, 소스에서의 시간, 모드(Extend 모드라면 늘어나는 초), 켜져 있으면 **Anchor** 표시와 **Continue** 표시가 표시됩니다. 그 아래 막대는
리전이 결과의 어디에 들어가는지 보여 줍니다. 줄 위에 마우스를 올리면 전체 텍스트가 보입니다. Regions Generator가 연결되지 않았으면
**Connect the regions output of a Regions Generator - NexusTools.** 메시지가 표시됩니다.

## 보관되는 클립 {#kept-clips}

리전마다 생성된 클립은 모두 디스크에 **보관**됩니다. 위치는 ComfyUI 사용자 폴더 안의 `__nexustools_regions`입니다. 클립마다 폴더가 하나
있고, 생성할 때마다 새 파일을 만들며, 다른 파일을 덮어쓰지 않습니다. 다음 Run부터는 이 클립을 재사용하고, 설정, 소스 프레임, H3 노드가
바뀐 리전만 다시 생성합니다([생성되는 리전](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated) 참고).

- 생성할 리전이 하나도 없는 Run은 H3 체인을 아예 실행하지 않습니다. 결과 전체가 보관된 클립으로 만들어집니다.
- 새 클립은 전체 재조립이 성공한 뒤에야 그 리전이 쓰던 클립을 대신합니다. 실패한 Run은 아무것도 바꾸지 않습니다.
- **Keep Cache** 설정은 클립을 마지막으로 쓴 Run 뒤로 얼마나 보관할지 정합니다. 24시간, **48시간**(공장 기본값), 1주, 1개월,
  Custom(1~8760시간) 중 하나입니다. 새로 만든 클립이든 재사용한 클립이든, 클립을 쓰는 Run마다 남은 시간을 처음부터 다시 셉니다. 두
  Regions Assembler가 같은 클립을 서로 다른 설정으로 쓰면 더 긴 쪽이 적용됩니다.
- 기간이 지난 클립은 ComfyUI가 **시작될 때** 지워지며, Run 도중에는 지워지지 않습니다. 그 리전은 다음 Run에서 다시 생성됩니다. 이 버전보다
  먼저 보관된 클립에는 아직 기간이 없습니다. 첫 시작 때 48시간이 주어지고, 그동안 Run이 쓰지 않으면 지워집니다.
- ComfyUI를 끈 상태에서 `__nexustools_regions` 폴더를 직접 지워도 공간을 비울 수 있습니다.

## 설정 {#settings}

![Regions Assembler 설정: Keep Cache, Current Cache Size, Flush Cache와 버튼](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**: 이 노드의 보관 기간(위 참고). **Custom…** 항목을 고르면 시간 입력란(1~8760)이 나타납니다.
- **Current Cache Size**: **모든** Regions Assembler가 보관한 클립의 크기와 개수입니다(폴더 하나를 함께 씁니다). 패널을 열 때 읽습니다.
- **Flush Cache…** 버튼은 클립 개수와 크기를 알려 주는 확인 창을 거쳐 클립을 한 번에 모두 지웁니다. **Cancel** 버튼을 누르면 아무것도
  바뀌지 않습니다. 워크플로가 실행 중일 때는 거부됩니다. 그 뒤 패널에 지운 것, 또는 지우지 못한 것이 표시됩니다.
- **Reset** 버튼은 전역 기본값(*Settings › NexusTools › Regions Assembler › Default Cache Retention*)을, **Factory reset** 버튼은 48시간을
  보여 줍니다. **Save** 버튼을 누르기 전에는 아무것도 저장되지 않으며, Save 버튼은 Keep Cache 값을 이 노드에 저장합니다. **Save as default**
  버튼은 그 값을 전역 기본값으로도 저장하여, 새로 만드는 Regions Assembler는 모두 그 값으로 시작합니다. 기존 노드는 각자의
  값을 그대로 둡니다.

## 결과를 만드는 방법 {#how-the-result-is-built}

- 리전 바깥의 프레임과 소리는 Load Video에서 온 그대로이며, 손대지 않습니다.
- 각 리전에는 클립의 화면과 소리가 들어갑니다. Load Video의 처리 방식이 원본을 남기는 곳(**Keep**)에서는 원본을 씁니다.
- 클립의 소리는 클립의 첫 프레임에서 시작하므로 화면과 소리의 싱크가 어긋나지 않습니다. 클립 쪽에 걸리는 10 ms 크로스페이드로 원본
  소리와 자연스럽게 이어집니다.
- 클립의 소리는 Load Video의 샘플레이트로 리샘플링되고 채널 수도 맞춰집니다. 소리가 없는 소스에는 스테레오 무음이 들어갑니다.
- 결과 전체를 메모리에 담아 둡니다. 큰 해상도로 긴 구간을 선택하면 RAM이 많이 필요합니다.

## 메시지 {#messages}

| 메시지 | 해결 방법 |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | `video` 하나와 `regions` 하나를 연결하세요. |
| **the video has N frames, the Regions Generator's plan M** | 같은 Load Video 출력을 Regions Generator와 이 노드에 연결하세요. |
| **N region(s) regenerated (...), M generated_frames received.** (또는 `generated_audio`) | H3 체인의 프레임과 소리를 생성하는 리전마다 하나씩 연결하세요. 리스트를 걸러 내지 마세요. |
| **region ... has no kept result for these settings** | H3 체인을 연결한 채 실행해 그 리전을 생성하세요. |
| **the kept result of region ... is missing** | 파일이 삭제되었습니다. 다음 Run에서 그 리전이 다시 생성됩니다. |
| **region ...'s clip is WxH, Load Video's selection WxH** | H3에 선택 구간의 너비와 높이를 넘기세요(H3 Region Conditioning은 `region_context` 출력에서 가져옵니다). |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Regions Generator가 주는 `length` 값을 쓰고, 클립을 잘라 내지 마세요. |

새 클립이 **Last Frame Anchor** 프레임에서 끝나지 않은 것이 분명하면 ComfyUI 콘솔에 경고가 기록됩니다. H3 Region Conditioning이
`region_context` 출력을 받는지, 그리고 그 `positive` 출력이 샘플러까지 연결되는지 확인하세요.
