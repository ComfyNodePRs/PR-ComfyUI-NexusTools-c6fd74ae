# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

영상의 **원본 소스** 프레임을 PNG 파일로 저장합니다. 첫 프레임이나 마지막 프레임, 재생 헤드 위치의 프레임, 범위, 또는 전체 프레임을 영상 전체나 [Load Video](#doc/nodes/NexusTools_LoadVideo)에 그린 리전에서 내보냅니다.

화질 손실 없는 정지 이미지가 필요할 때 사용합니다. 보정할 이미지, 썸네일, [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)에 줄 Last Frame 이미지 등입니다. **Extract** 버튼을 누르면 Queue Prompt 없이 바로 내보내기가 시작되고, 프레임은 한 장씩 디코딩되므로 긴 내보내기도 메모리를 적게 씁니다. 이 노드에는 **출력이 없으며**(IMAGE도, 메모리 속 프레임 배치도 없음) 워크플로가 실행될 때는 아무것도 하지 않습니다.

![Regions 탭의 Video Frame Extractor: 두 리전, 옵션과 미리보기, Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## 연결 {#connections}

| 소켓 | 설명 |
| --- | --- |
| `video` | Load Video 노드의 `video` 출력. |
| `video_frames` | Load Video 노드의 `video_frames` 출력. |
| `region_plan` | Load Video 노드의 `region_plan` 출력. **Regions** 탭에 필요합니다. |

소켓은 노드에 **어떤 Load Video 노드를 따를지**만 알려 줍니다. 소켓으로 넘어오는 프레임은 없으며, `generate_video_frames` 위젯도 필요하지
않습니다. **Video** 탭에는 소켓 하나면 충분하고, **Regions** 탭에는 `region_plan` 입력이 필요합니다. 연결된 소켓은 모두 같은 Load Video
노드에서 와야 합니다. 그렇지 않으면 Extract 버튼이 흐리게 표시된 채로 남고, 그 옆 줄에 고쳐야 할 소켓이 표시됩니다.

노드는 해당 Load Video 노드의 파일, 프레임 레이트, 재생 헤드, 리전을 Run 없이 **실시간으로** 따라갑니다. Destination 아래 줄에는 파일,
프레임 수, 프레임 레이트, 길이가 표시됩니다. 파일을 바꾸거나 재생 헤드를 옮기거나 리전을 그리면 노드가 바로 갱신되며, 이 노드가 Load Video
노드에 무언가를 써넣는 일은 없습니다.

## Video 탭 {#video-tab}

**소스 파일 전체**에서 내보내며, 프레임 1은 파일의 첫 프레임입니다. 리전은 필요하지 않습니다. **FULL**, **TRIM**, **MERGE**, **Video Black**,
`force_fps`, `max_frames`, `skip_first_frames`, 크기 조정, 뒤집기는 모두 무시됩니다. 각 PNG는 파일에 들어 있는 프레임 그대로이며 크기도 파일 자체의
크기입니다.

## Regions 탭 {#regions-tab}

Load Video 노드에 그린 리전마다 테두리가 있는 섹션을 시간 순서로 하나씩 표시합니다: **Region 1**, **Region 2**... 각 섹션에는 원본 프레임과 길이가
함께 표시됩니다. 서로 맞닿은 리전은 Load Video 노드에서와 마찬가지로 하나로 취급됩니다. 이 탭도 Video 탭처럼 원본 소스의 프레임을 읽으므로,
FULL, TRIM, MERGE, Video Black은 여기서 아무것도 바꾸지 않습니다.

각 리전에는 **자체** 옵션, Range, 미리보기, Extract 버튼, 내보내기 기록이 있으며, 각 Extract 버튼은 해당 리전만 내보냅니다.

**Range** 옵션은 리전 안에서 프레임을 세지만, **파일 이름과 캡션에는 항상 원본 프레임이 표시됩니다**. 원본 프레임 57~92(36프레임)를 포함하는
리전의 예:

| Range 필드 | 원본 프레임 | 파일 |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### 리전이 바뀔 때 {#when-a-region-changes}

| Load Video 노드에서 | 이 노드에서 |
| --- | --- |
| 리전을 옮기거나 크기를 바꿈 | 옵션은 유지됩니다. First, Last, Range는 다른 원본 프레임을 가리키게 되고, 미리보기가 이를 따라가며, 다음 내보내기 폴더 이름에 새 프레임이 들어갑니다. |
| 리전이 다른 리전의 앞이나 뒤로 이동함 | 리전 번호가 시간 순서로 다시 매겨지고, 옵션은 각 리전에 그대로 남습니다. 이후의 폴더와 파일에는 새 번호가 사용됩니다. |
| 리전이 Range의 Start Frame보다 짧아짐 | 이 리전에서 Range는 아무것도 내보내지 않습니다. 프레임을 지정하는 다른 옵션이 없으면 Extract 옆의 줄에 그 사실이 표시됩니다. |
| 리전을 그림 | 아무것도 선택되지 않은 상태로 시작합니다. |
| 리전을 제거함 | 해당 섹션이 사라지고, 다른 리전의 옵션은 유지됩니다. 실행 취소하면 선택 내용과 함께 되돌아옵니다. |

진행 중인 내보내기와 이미 기록된 파일은 영향을 받지 않습니다. 내보내기는 Extract를 클릭한 시점에 노드에 표시된 내용을 사용합니다.

## 추출 옵션 {#extraction-options}

옵션을 원하는 대로 조합해 선택하세요. 선택한 옵션이 모여 한 번의 내보내기가 됩니다.

| 옵션 | 내보내는 내용 | 예 |
| --- | --- | --- |
| **First Frame** | 영상 또는 리전의 첫 프레임. | 시작 이미지로 쓸, 숏의 깨끗한 첫 화면. |
| **Last Frame** | 영상 또는 리전의 마지막 프레임. | 클립의 끝 화면. 여기서부터 이어 가기 위해 씁니다. |
| **All Frames** | 영상 또는 리전의 모든 프레임. | 36프레임 리전이면 PNG 36개가 나옵니다. |
| **Range** | **Start Frame**부터 **End Frame**까지의 프레임(양 끝 포함). | Start Frame 10과 End Frame 12이면 PNG 3개가 나옵니다. |
| **Playhead** | Extract를 클릭할 때 Load Video 노드의 재생 헤드에 있는 프레임. | 원하는 화면에서 정확히 멈춘 다음 Extract 버튼을 클릭합니다. |

Range 필드에 커서가 들어가 있을 때 **↑** / **↓** 키나 마우스 휠을 쓰면 한 프레임씩 이동하고, **Shift** 키와 화살표 키를 함께 누르면 열 프레임씩 이동합니다.
입력한 숫자는 **Enter** 키를 누르거나 필드에서 벗어날 때 적용됩니다. 값은 1과 프레임 수 사이로 유지되며, End Frame은 Start Frame보다 앞설 수
없습니다.

**Regions 탭의 Playhead 옵션**: 재생 헤드의 현재 원본 프레임을 포함하는 리전에서만 프레임을 내보냅니다. 다른 리전의 섹션에는
**Playhead (frame N) is outside this region** 메시지가 표시되며, 그 리전의 다른 옵션은 그대로 내보내집니다.

두 옵션이 같은 프레임을 선택하면 옵션마다 하나씩 파일 두 개가 만들어지며, 디코딩은 한 번만 합니다.

## 미리보기 {#previews}

**First**, **Last**, Range의 **Start** 및 **End**, **Playhead** 옵션은 각각 원본 프레임 번호와 함께 썸네일을 표시합니다. 예:
`Start · 59`. **All Frames** 옵션은 썸네일 없이 프레임 수만 표시합니다.

썸네일은 160 × 90 px 크기의 16:9 상자에 들어가며, 화면비가 다른 영상은 비율을 유지한 채 주위에 여백 막대가 생깁니다. 새 노드의 너비인 720 px에서는
한 줄에 네 개가 들어가고, 노드를 넓히지 않으면 다섯 번째는 다음 줄로 넘어갑니다. 더 좁게 저장된 노드는 그 너비를 유지하므로 더 일찍 줄이 바뀝니다.

미리보기는 내보내기에 아무 영향을 주지 않습니다. 각 PNG는 소스에서 원본 크기로 기록됩니다.

## Destination {#destination}

**Destination** 입력란은 노드 맨 위에 있으며 이 노드에 속합니다. 비어 있으면 노드는 입력란에 회색으로 표시되는 **Default Output Directory** 설정을
사용하며, 그 공장 기본값은 `Output`입니다. Extract 옆의 줄에는 다음 내보내기가 저장될 위치가 표시됩니다.

| 입력 내용 | 저장 위치 |
| --- | --- |
| `Output` | ComfyUI의 출력 폴더 자체. |
| `Output/Frames` 또는 `Frames` | 그 안의 `Frames` 폴더. 필요하면 만들어집니다. |
| `D:/Frames` | 해당 폴더. 전체 경로는 ComfyUI가 실행되는 컴퓨터에서만 허용됩니다. |
| `\\server\share\frames` | 해당 네트워크 폴더(UNC). 같은 조건이 적용되며, Windows에서 접근할 수 있어야 합니다. |

**Browse…** 버튼은 브라우저를 띄운 컴퓨터가 아니라 **ComfyUI가 실행되는 컴퓨터에서** Windows 폴더 대화 상자를 현재 저장 위치로 엽니다.
ComfyUI 출력 폴더 안의 폴더는 `Output/...` 형식으로, 그 밖의 폴더는 전체 경로로 기록됩니다. 대화 상자를 닫으면 아무것도 바뀌지 않습니다. 대화 상자가
다른 창 뒤에 숨어 있으면 **Browse…** 버튼을 다시 클릭하세요. 맨 앞으로 나옵니다.

### 폴더와 파일 이름 {#folders-and-file-names}

내보낼 때마다 저장 위치에 **새 폴더가 따로** 만들어집니다. 각 파일 이름은 영상 이름으로 시작하고, 리전이 있으면 리전 번호, 그 뒤에 옵션과 원본
프레임 번호가 붙습니다.

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` 부분은 Load Video 노드의 파일 이름에서 확장자를 뺀 것입니다. 악센트와 공백은 유지되며, Windows가 허용하지 않는 문자만
  `_` 문자로 바뀝니다.
- `VIDEO` 부분은 Video 탭을 뜻합니다. `REGION_01_0057-0092` 부분은 Region 1과 그 첫 원본 프레임 및 마지막 원본 프레임을 뜻합니다.
- `R01` 부분은 리전 번호이고, 옵션은 `first`, `last`, `all`, `range`, `playhead`입니다.
- 프레임 번호는 1부터 시작하고 최소 네 자리이며, 10,000프레임 이상인 영상에서는 자릿수가 더 늘어납니다.

**다시 추출해도 아무것도 덮어쓰지 않습니다**. 폴더 이름의 마지막 카운터는 완료되지 않은 내보내기를 포함해 현재 가장 높은 값에 1을 더한 값이며,
빠진 번호를 채우지 않습니다. 카운터가 가장 높은 폴더를 삭제하면 그 번호는 다시 사용할 수 있게 됩니다.

## 진행 상황, 기록, Cancel {#progress-history-and-cancel}

실행 중인 내보내기는 Extract 버튼 아래에 진행 상황을 표시합니다. 예를 들어 **Exporting 12 / 100 PNG** 메시지와 함께 폴더, 진행 막대,
**Cancel** 버튼이 표시됩니다. 여러 내보내기를 동시에 실행할 수 있고 작업을 계속할 수도 있습니다. 미리보기는 계속 실시간으로 갱신되며, 무엇을
바꿔도 실행 중인 내보내기에는 영향을 주지 않습니다. 각 Extract 버튼에는 최근 내보내기 세 개가 나열됩니다. 이 기록은 열려 있는 페이지에 속합니다.
페이지를 새로 고침하면 기록이 지워지지만, 이미 실행 중인 내보내기는 멈추지 않습니다.

**Cancel** 버튼은 그 내보내기를 멈춥니다. ComfyUI 실행 대기열의 취소 버튼으로는 멈추지 않습니다. 이미 기록된 PNG는 유지되고, 폴더 이름 끝에
`_incomplete`가 붙습니다. 예: `RG_00005_VIDEO_0003_incomplete`. 기록된 것이 없으면 폴더가 제거됩니다. 디스크가 가득 차는 등 내보내기가 실패한
경우에도 같은 방식으로 처리되며 오류가 표시됩니다.

### 긴 영상 {#long-videos}

- 내보내기 길이에 관계없이 메모리 사용량은 거의 일정합니다. 프레임을 한 번에 하나씩 디코딩하고 기록하기 때문입니다.
- **디스크 공간은 미리 확인하지 않습니다**. PNG는 무손실이며 크기는 해상도와 화면 내용에 따라 달라지므로, 먼저 Range 옵션으로 프레임당 크기를
  가늠해 보세요.
- **All Frames** 옵션은 프레임마다 파일을 하나씩 만듭니다. 30 fps로 한 시간이면 한 폴더에 PNG 108,000개가 들어갑니다. 이런 폴더를 열 때 느려지는
  애플리케이션도 있습니다.

## 설정 {#settings}

노드의 **⚙** 버튼을 누르면 **Video Frame Extractor Settings** 패널이 열리고, 이 노드 Destination과 [미리보기 색상](#preview-colors)의 초안이 표시됩니다.
저장하기 전에는 아무것도 저장되지 않으며, 색상은 바꾸는 동안 노드에 바로 표시됩니다.

| 컨트롤 | 기능 |
| --- | --- |
| **Browse…** | 선택한 폴더를 저장하지 않고 초안에 넣습니다. |
| **Reset** | 초안의 Destination을 비우고(저장하면 노드가 다시 Default Output Directory 설정을 따릅니다), 새 노드가 시작할 때 쓰는 색상을 넣습니다. |
| **Factory reset** | 초안에 `Output` 값과 공장 기본 색상을 넣습니다. 그 밖에는 아무것도 바뀌지 않습니다. |
| **Save** | 초안을 **이 노드**(Destination과 색상)에 기록합니다. 실행 취소 한 단계로 처리됩니다. |
| **Save as default** | 같은 작업을 한 다음, 초안의 색상을 모든 **새** 노드가 시작할 때 쓰는 색상으로, 초안의 Destination을 **Default Output Directory** 설정으로 지정합니다. Destination이 비어 있으면 이 기본값은 그대로 유지됩니다. |
| **×**, **Escape**, 바깥쪽 클릭 또는 휠 | 패널을 닫습니다. 초안은 사라지고 노드는 다시 자기 색상을 표시합니다. |

Default Output Directory 설정은 *Settings > NexusTools > Video Frame Extractor*에도 있습니다. 이 값을 바꾸면 Destination이 **비어 있는** 모든 노드가
바로 갱신됩니다. 노드에 지정된 Destination은 **절대 덮어쓰지 않으며**, **Save as default** 버튼이 방금 현재 노드에 기록한 값도 마찬가지입니다. 그
노드는 나중에 기본값이 바뀌어도 그 값을 유지합니다.

## 미리보기 색상 {#preview-colors}

다섯 가지 색상은 노드 ⚙ 패널의 **Preview Colors** 섹션에 있습니다. 이 색상은 옵션 레이블과 썸네일 캡션에만 입혀지며, 그림 자체에는 입혀지지
않습니다.

| 색상 | 기본값 | 적용 대상 |
| --- | --- | --- |
| **First Frame** | `3fcfae` | First Frame의 레이블과 캡션. |
| **Last Frame** | `f2a541` | Last Frame의 레이블과 캡션. |
| **Playhead** | `62c9f2` | Playhead의 레이블과 캡션. |
| **Range Start** | `b9a3f5` | Range의 레이블과 Start 캡션. |
| **Range End** | `b9a3f5` | Range의 End 캡션. |

각 노드는 자기만의 색상을 가집니다. 새 노드는 **Save as default**로 저장한 색상으로 시작하며, *Export node defaults*와 *Import node defaults*
(*Settings > NexusTools > Node Defaults*)가 이 색상을 함께 옮깁니다. 이 색상을 바꿔도 이미 있는 노드는 절대 바뀌지 않습니다. 색상이 패널로
옮겨지기 전에 저장된 노드는 표시되던 색상을 그대로 유지합니다.

![Video Frame Extractor Settings 패널: Destination, Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## 예시 {#examples}

**영상의 프레임 하나**: Load Video 노드의 `video` 출력을 연결하고, Load Video 노드의 재생 헤드를 원하는 화면으로 옮긴 다음, Video 탭에서
**Playhead** 옵션을 선택하고 **Extract** 버튼을 클릭하세요.

**리전의 시작과 끝**: Load Video 노드에 리전을 그리고 `region_plan` 입력을 연결하세요. **Regions** 탭의 해당 리전 섹션에서 **First Frame**과
**Last Frame** 옵션을 선택한 다음, 그 섹션의 **Extract** 버튼을 클릭하세요.

**한 리전의 Range**: 해당 리전 섹션에서 **Range** 옵션을 선택한 다음, 리전의 시작부터 세어 Start Frame과 End Frame을 설정하세요. 썸네일과 파일
이름에는 원본 프레임이 표시됩니다.

**영상의 모든 프레임**: Video 탭에서 **All Frames** 옵션을 선택하고, 저장 위치의 디스크에 공간이 충분한지 확인한 다음, **Extract** 버튼을
클릭하세요.

**ComfyUI 밖에서 편집한 프레임**: 프레임을 추출하고, 이미지 편집기에서 PNG를 편집한 다음, ComfyUI의 Load Image 노드로 불러오세요. 예를 들어 그
노드를 [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) 노드에 있는 리전의 **First Frame** 또는 **Last Frame** 소켓에 연결하고
**External** 옵션을 선택하세요.

## 제한 사항 및 문제 해결 {#limitations-and-troubleshooting}

- 영상은 Load Video 노드가 쓰는 대로 ComfyUI의 입력 폴더에 있어야 합니다. 가변 프레임 레이트(VFR) 영상 파일도 지원되며, 프레임은
  타임스탬프로 찾습니다.
- **Browse…** 버튼은 Windows에서만 사용할 수 있습니다. 다른 컴퓨터에서 사용하거나 ComfyUI가 Windows 서비스로 실행될 때는 거부됩니다. 그럴 때는
  Destination 입력란에 폴더를 직접 입력하세요.
- 다른 컴퓨터에서는 Destination이 ComfyUI의 출력 폴더 안에 있어야 합니다.
- 내보내는 중에 ComfyUI 자체가 닫히면, 폴더에는 이미 기록된 PNG가 남고 이름에 `_incomplete`는 붙지 않습니다.

| 메시지 | 조치 |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | 소켓을 Load Video 노드에 연결하세요. |
| **The Load Video shows no file** | Load Video 노드에서 영상을 선택하세요. |
| `<file>: not found` | 파일이 ComfyUI의 입력 폴더에서 사라졌습니다. Load Video 노드에서 다시 선택하세요. |
| **Regions tab unavailable: connect region_plan from the Load Video** | 같은 Load Video 노드의 `region_plan` 출력을 연결하세요. |
| **No region is drawn on the Load Video** | 리전을 그리거나 Video 탭을 사용하세요. |
| **... does not come from the Load Video #N the frames come from** | 나열된 소켓을 모두 같은 Load Video 노드에 연결하세요. |
| **Check what to export** | 옵션을 하나 이상 선택하세요. |
| **The playhead is outside this region** | 재생 헤드를 리전 안으로 옮기거나 다른 옵션을 선택하세요. |
| **Range starts after the region's N frames** | Start Frame 값을 낮추세요. |
| **... changed on disk after the node read it** | 파일이 교체되었습니다. 미리보기에 다시 표시될 때까지 기다린 다음 Extract 버튼을 클릭하세요. |
| **... is accepted only from the computer ComfyUI runs on** | ComfyUI의 출력 폴더 안에 있는 폴더를 사용하거나 해당 컴퓨터에서 작업하세요. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Destination 입력란의 폴더를 수정하세요. |
| **... cannot be used** | 폴더를 만들거나 쓸 수 없습니다. 경로, 권한, 디스크를 확인하세요. |
