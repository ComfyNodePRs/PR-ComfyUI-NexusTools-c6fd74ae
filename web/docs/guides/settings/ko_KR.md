# NexusTools 설정 {#nexustools-settings}

NexusTools 전역 설정은 ComfyUI의 **Settings**(왼쪽 아래 톱니바퀴)에서 **🛠️ NexusTools** 섹션에 있습니다. 이 설정은
ComfyUI 사용자 프로필에 속하므로 워크플로에 저장되지 않으며, 모든 워크플로에 똑같이 적용됩니다. 노드 하나의 설정은 그 노드의 ⚙ 패널에
따로 있고 워크플로와 함께 저장됩니다. [NexusTools 개요](#doc/guides/overview#settings) 페이지를 참고하세요.

![ComfyUI Settings의 NexusTools 섹션: General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults, Factory Reset](asset/help/nexustools_settings_main.webp)

바꾼 값은 곧바로 저장됩니다. 아래에서 따로 밝히지 않는 한, 페이지를 새로 고침하거나 ComfyUI를 다시 시작하지 않아도 바로
적용됩니다.

## General {#general}

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | 도움말이 열릴 때의 언어입니다. 아직 번역되지 않은 페이지는 영어로 표시됩니다. 다음에 도움말 창을 열 때부터 적용됩니다. 도움말 창 아래쪽의 언어 메뉴는 언어를 바로 바꾸고, 이 설정도 함께 바꿉니다. |

## Appearance {#appearance}

| 설정 | 기본값 | 하는 일 |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | NexusTools 공통 인터페이스의 강조 색상입니다. 노드 설정 패널의 Save 버튼과 슬라이더, 선택 도구 상자의 ⚙ 버튼과 ? 버튼, 일부 노드에서 선택된 옵션에 쓰입니다. 노드 고유의 색상과 동작 버튼은 각자의 색상을 유지합니다. |
| **NexusTools Node Header Color** | `0098fd` | NexusTools 노드의 제목 표시줄 색상입니다. 노드에 직접 지정한 색상은 그대로 유지됩니다. |
| **NexusTools Node Body Color** | `1c324d` | NexusTools 노드의 본문 색상입니다. 노드에 직접 지정한 색상은 그대로 유지됩니다. |
| **Pause Color** | `e56c7b` | 모든 NexusTools Pause \| Pass 컨트롤에서 **Pause** 버튼의 색상입니다. |
| **Pass Color** | `6a8a00` | 모든 NexusTools Pause \| Pass 컨트롤에서 **Pass** 버튼의 색상입니다. |
| **Reset Colors to Factory Defaults…** | **Reset…** 버튼 | 확인을 받은 뒤 위의 색상 다섯 개만 기본값으로 되돌리고, 그 밖에는 아무것도 바꾸지 않습니다. 노드에 직접 지정한 색상은 그대로 유지됩니다. |

여기의 색상은 모두, 노드 ⚙ 패널의 색상 견본과 마찬가지로 NexusTools 색상 선택기를 엽니다.

- 사각형 안을 드래그하면 명도와 채도가, 세로 막대를 드래그하면 색조가 바뀝니다. 화살표 키도 쓸 수 있습니다(Shift를 누르면 더 크게 움직입니다).
- HEX 칸에 `#RRGGBB` 값을 입력하거나 붙여 넣습니다. 완전한 값만 적용됩니다. 옆의 복사 버튼은 값을 복사합니다.
- **Factory colors**: 미리 준비된 48가지 색상으로, 한 번 클릭하면 됩니다.
- **My colors**: **+** 는 현재 색상을 저장합니다. 저장한 색상을 클릭하면 적용되고, 포인터를 올린 뒤 **×** 를 클릭하면 삭제됩니다. My colors는 모든 노드와 워크플로가 함께 쓰며 ComfyUI 사용자 프로필에 저장됩니다.
- 재설정 버튼(↺)은 그 설정 고유의 기본 색상으로 되돌립니다. **Custom** 인 노드에서는 **Global** 로 되돌립니다.
- **Escape** 는 선택기를 열었을 때의 색상으로 되돌립니다. **×**, **Enter** 또는 바깥쪽 클릭은 선택기를 닫고 색상을 유지합니다.

## Notifications {#notifications}

**Pause notifications** 설정은 **Pause**에서 멈춘 NexusTools 노드가 어떻게 알릴지 정합니다. 소리(**Beep**)로 알리거나 눈에
보이는 표시(**Beep Visual**)로 알립니다. 한 번에 하나만 켤 수 있으며, 하나를 켜면 다른 하나는 꺼집니다. 기본으로는 둘 다 꺼져 있습니다.

| 옵션 | 값 | 기본값 |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound**(Beep 사용 시) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect**(Beep Visual 사용 시) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color**(윤곽선 효과) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message**(Center Alert) | 텍스트. `{node}` 부분은 노드 이름으로 바뀝니다 | `{node} is waiting for your input.` |

- **▶** 버튼은 고른 소리를 재생합니다. **Custom sound** 항목을 고르면 WAV, MP3, FLAC, OGG 파일을 선택하게 되며, 이 파일은
  ComfyUI 사용자 데이터(`NexusTools/sounds/`)에 보관됩니다. 재생 길이는 최대 5초입니다.
- 노드의 ⚙ 패널에서는 이 설정을 따르거나(**Global**) 노드만의 설정을 쓸 수 있습니다(**Custom**).
- 바꾼 값은 다음 Pause부터 적용됩니다.

## Load Audio {#load-audio}

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Waveform Color** | 색상 | `6fb3ff` | **Global**로 설정된 모든 Load Audio, Preview Audio, Save Audio 노드의 파형 색상입니다. 각 노드의 ⚙ 패널에서 노드만의 색상(**Custom**)을 지정할 수도 있습니다. |
| **Reset Waveform Color to Factory Default…** | **Reset…** 버튼 | | 확인을 받은 뒤 **Waveform Color** 설정만 `6fb3ff`로 되돌리고, 그 밖에는 아무것도 바꾸지 않습니다. 자체 색상을 지정한 노드는 그 색상을 유지합니다. |
| **Default Output Mode** | Standard, Advanced | Standard | **새로 만든** [Load Audio](#doc/nodes/NexusTools_LoadAudio) 노드에 표시할 출력입니다. Standard 모드는 `audio`와 `filename` 출력만, Advanced 모드는 모든 출력을 표시합니다. 기존 노드는 각자의 모드를 유지합니다. |

## Audio {#audio}

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | 모든 [Mixer](#doc/nodes/NexusTools_Mixer) 노드가 재생할 때와 실행할 때 쓰는 샘플레이트입니다. 샘플레이트가 다른 오디오는 Mixer 노드에 들어올 때 변환되며, Mixer 노드의 출력은 이 샘플레이트로 나옵니다. 96 kHz는 CPU와 메모리를 더 많이 씁니다. 값을 바꾸면 Mixer 노드의 실시간 재생이 다시 시작되며, 실행에는 실행 대기열에 추가될 때의 값이 쓰입니다. |

## Video Frame Extractor {#video-frame-extractor}

[Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) 노드용 설정입니다.

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Default Output Directory** | 폴더 | `Output` | Destination이 비어 있는 노드가 내보낼 위치입니다. `Output`(ComfyUI의 output 폴더 자체), 그 안의 폴더(`Output/Frames` 또는 그냥 `Frames`처럼), 또는 전체 경로를 지정합니다. 전체 경로는 ComfyUI가 실행되는 컴퓨터에서 지정할 때만 받아들여집니다. 내보낼 때마다 그 위치에 번호가 붙은 폴더가 새로 만들어집니다. 노드에 지정한 Destination은 바뀌지 않습니다. |

미리보기 색상은 노드마다 따로 있으며, 각 노드의 ⚙ 패널에서 설정합니다([미리보기 색상](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors) 참고).

## Regions Assembler {#regions-assembler}

[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) 노드용 설정입니다. 이 노드는 생성된 H3 클립을 모두 디스크에 보관해 이후의
Run에서 다시 쓸 수 있게 합니다.

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | **새로 만든** Regions Assembler 노드가 생성된 클립을, 그 클립을 마지막으로 쓴 Run 이후 얼마 동안 보관할지 정합니다. 기존 노드는 ⚙ 패널에서 설정한 각자의 **Keep Cache** 값을 유지합니다. 보관 기간이 지난 클립은 ComfyUI를 시작할 때 삭제됩니다. |
| **Custom Cache Retention (hours)** | 1~8760(1년) | 48 | Default Cache Retention 설정이 **Custom…**일 때 쓰는 시간 수입니다. |

Regions Assembler 노드의 **Save as default** 버튼도 이 두 설정을 기록합니다.

## Drag & Drop {#drag-drop}

캔버스의 빈 곳에 파일을 끌어다 놓았을 때 무엇을 만들지 정합니다. 파일 종류마다 설정이 하나씩 있습니다(**Image**, **Video**,
**Audio**). 기본값은 모두 **Original behavior**로, ComfyUI 자체의 드롭 동작입니다(워크플로가 담긴 파일이면 그 워크플로가 열립니다).

| 설정 | 값 |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- 로더를 골라 두면 놓은 파일마다 노드가 하나씩 만들어집니다(이미지가 여러 개면 이미지마다 하나). 워크플로가 담긴 파일도
  마찬가지입니다. 파일 **하나**를 놓을 때 **Ctrl** 키를 누르고 있으면 대신 그 워크플로가 열립니다.
- 설치되지 않은 로더는 그 파일 종류에 맞는 ComfyUI 자체 로더로 바뀝니다. VHS 로더가 읽지 못하는 파일을 받은 경우도
  마찬가지입니다(VHS는 MP4, WebM, MKV 영상과 MP3, WAV, Ogg 오디오를 읽습니다).
- 이 설정은 파일을 놓을 때마다 새로 읽습니다.

## Canvas {#canvas}

| 설정 | 값 | 기본값 | 하는 일 |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | ComfyUI 선택 도구 상자에 NexusTools의 [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) 버튼을 표시합니다. Disabled 값이면 버튼이 숨겨집니다. 이미 고정한 항목은 고정된 채로 남고, ComfyUI 자체의 Pin / Unpin 항목(오른쪽 클릭 메뉴)은 바뀌지 않습니다. |

## Node Defaults {#node-defaults}

새 NexusTools 노드가 처음 만들어질 때 쓰는 설정으로, 노드 ⚙ 패널의 **Save as default** 버튼이 기록하는 값입니다.

| 설정 | 버튼 | 하는 일 |
| --- | --- | --- |
| **Export node defaults** | **Export…** | 다른 설치 환경에서 가져올 수 있는 JSON 파일 `nexustools_node_defaults.json`으로 저장합니다. |
| **Import node defaults** | **Import…** | 이런 파일을 읽어 들입니다. 먼저 파일 전체를 검사하며, 올바르지 않은 파일이면 아무것도 바뀌지 않습니다. 가져온 기본값은 새로 만드는 노드에만 쓰입니다. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | 확인을 받은 뒤 저장한 노드 기본값을 모두 지웁니다. 새 노드는 기본 제공 설정으로 시작합니다. |

이 세 기능은 기존 노드나 워크플로를 바꾸지 않습니다.

파일에는 **Save as default** 버튼이 기록할 수 있는 전역 설정인 **Waveform Color**, **Default Output Mode**,
**Default Output Directory**와 Regions Assembler 노드의 캐시 보관 설정 두 개도 들어 있습니다. Export는 이 설정을 저장하고, Import는 파일에 든 설정만 적용하며 다른 설정은 건드리지 않고,
Reset Node Defaults는 이 설정을 그대로 둡니다. 이 설정이 없는 예전 파일도 전과 같이 가져올 수 있습니다.

## Factory Reset {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…** 설정(**Factory Reset** 버튼)은 확인을 받은 뒤 다음 일을 합니다.

- 이 페이지의 NexusTools 설정을 **모두** 기본값으로 되돌립니다. General, Appearance, Notifications(사용자 지정 소리의 이름 포함),
  Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop, Canvas가 여기에 해당합니다.
- **Reset Node Defaults** 기능처럼 저장한 노드 기본값을 모두 지웁니다.

워크플로, 기존 노드의 설정, 소리 파일, FX 프리셋, 도움말에서 즐겨찾기(★)한 페이지는 바뀌지 않습니다. 초기화가 끝나면 이를
알리는 메시지가, 초기화하지 못한 항목이 있으면 그 항목을 알려 주는 메시지가 표시됩니다.
