# Voice Changer - NexusTools {#voice-changer-nexustools}

한 사람의 목소리를 다른 사람의 목소리처럼 들리게 합니다. **Original voice**의 말을 **New voice**의 음색으로 다시 말하게 하며, 단어, 타이밍, 쉼은 그대로 살리는 것을 목표로 합니다. 결과는 녹음 상태에 따라 달라질 수 있습니다.

화자의 목소리를 바꿀 때 씁니다. 예를 들어 [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 노드에서 나온 트랙의 목소리를 바꿀 수 있습니다. 변환은 [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) 노드가 불러온 Fun-CosyVoice3-0.5B-2512 모델이 합니다. 모델은 이 컴퓨터에서 실행되며, 아무것도 내려받지 않습니다. 목소리마다 변환 전에 손질하는 섹션이 따로 있고, **Master** 섹션은 변환된 목소리가 노드를 나가기 전에 처리합니다.

![Voice Changer: Pause | Pass, Auto / Manual, LEVEL MATCH, 그리고 Master, New voice, Original voice 섹션](asset/help/nodes/voice_changer_01_main.webp)

## 레이아웃 {#layout}

위에서부터 노드의 소켓, **Pause | Pass**, 상태 줄 두 개(변환 상태, 그다음 출력 상태)가 딸린 **Auto / Manual**, 버튼 행(**Collapse All**,
**Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match), 그리고 세 섹션 **Master · Converted voice**, **New voice**,
**Original voice** 섹션이 차례로 있습니다.

섹션마다 [Mixer](#doc/nodes/NexusTools_Mixer) 노드의 스트립과 같은 구성입니다. 제목, 버튼(**Play**, **Loop**, **Clear**, **EQ**, **FX**, **E**,
**FULL | TRIM | MERGE**, 그리고 Master에는 **MERGE** 뒤에 [Stereo Position](#stereo-position) 토글), 리전이 표시되는 파형, **Level** 페이더와
미터(목소리 섹션에는 **Pan** 슬라이더도 있음), **Speed** / **Pitch** 줄, 그리고 열었을 때 나오는 EQ 영역과 FX 영역이 있습니다. 섹션의 **▸**
버튼은 그 섹션을 제목 줄만 남기고 접습니다(화면 표시만 바뀝니다).

| 소켓 | 내용 |
| --- | --- |
| `voice_changer_model` (입력) | [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) 노드에서 오는 모델입니다. |
| `new_voice` (입력) | 새로 입힐 목소리입니다. 이 목소리의 음색을 가져옵니다. |
| `original_voice` (입력) | 실제로 말하는 목소리입니다. 이 목소리의 단어와 타이밍이 유지됩니다. |
| `master` (출력) | Master 섹션을 거친 변환된 목소리입니다. 항상 스테레오이며, Mixer Sample Rate 설정의 샘플레이트로 나옵니다. |
| `new_voice`, `original_voice` (출력) | 각 섹션이 재생하는 그대로의 목소리입니다(Speed, Pitch, Level, 리전, 타임라인, EQ, FX, Pan). Mixer 노드의 트랙 출력과 같습니다. |
| `preset` (입력 및 출력) | Voice Changer 프리셋입니다. Speed, Pitch, Auto / Manual, Stereo Position을 포함한 노드 전체를 담습니다. 입력은 Mixer 프리셋도 받습니다([프리셋](#presets) 참고). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (입력 및 출력) | 섹션 하나의 프리셋입니다. Mixer 노드와 같습니다([프리셋](#doc/nodes/NexusTools_Mixer#presets) 참고). |
| **FX** 입력, **VU** 출력 | Mixer 노드와 마찬가지로 각 섹션의 [FX Loader](#doc/nodes/NexusTools_FxLoader) 노드(섹션마다 Loader 노드 하나)와 미터입니다. 섹션의 **FX** 영역에는 이펙트마다 탭이 하나씩 있고, 선택한 이펙트의 설정이 **Profile**, **Save Profile**, **Load Profile** 항목과 함께 표시되며, 도움말 페이지를 여는 **?** 버튼도 있습니다([EQ and FX](#doc/nodes/NexusTools_Mixer#eq-and-fx) 참고). |

목소리 하나는 **최대 30초**까지입니다(모델의 한계). 더 긴 목소리는 그 섹션의 리전이나
[Load Audio](#doc/nodes/NexusTools_LoadAudio) 노드의 리전으로 줄이세요.

## Generate 및 Update output {#generate-and-update-output}

**Auto / Manual** 아래에는 상태 줄이 두 개 있습니다. 첫 줄은 변환 상태를, 둘째 줄은 **Update output**이 할 일을 알려 줍니다.

- **Generate**(Pause에서만)는 미리 듣기입니다. 이 노드까지 워크플로를 실행하고 결과를 Master 섹션에 보여 주어 들어 볼 수 있게 합니다. Voice Changer 뒤의 노드에는 아무것도 보내지 않습니다. **Pass**에는 Generate가 없습니다. 실행 한 번으로 변환하고 전달합니다.
- **Update output**(Pause 또는 Pass, 실행 후)은 노드의 현재 설정을 한 번의 클릭으로 Voice Changer 뒤의 노드에 보냅니다. Master를 다시 렌더링하고 노드 안의 Master도 새로 고치며, 변경 때문에 CosyVoice3의 새 변환이 필요하면 그 변환도 직접 합니다. 워크플로를 다시 실행하지 않고 원하는 만큼 편집하고 업데이트하세요. Pause | Pass는 설정한 그대로 유지됩니다.

**Update output 전에 Generate는 필요 없습니다.** 노드 안의 어떤 변경이든 마찬가지입니다: 각 섹션의 Level, 리전, 타임라인, EQ, FX, Volume Envelope, Speed 또는 Pitch, Auto / Manual, Stereo Position, 모델. 변경에 새 변환이 필요할 때도 같습니다. Generate 다음 Update output은 두 번 렌더링하고, Update output만 누르면 한 번 렌더링합니다.

- **새 변환 없음**: Master 섹션의 변경, Stereo Position의 변경, Auto / Manual 변경. 보관된 변환을 **재사용**하고 Master만 다시 렌더링합니다.
- **새 변환**: 목소리가 모델에 보내는 것의 변경(Manual과 마찬가지로 Auto에서도 리전, 타임라인, Level, EQ, FX, Speed 또는 Pitch), 다른 모델. Update output이 직접 다시 변환합니다. 목소리의 Volume Envelope와 Pan은 그 목소리의 출력만 바꾸므로 새 변환이 일어나지 않습니다.
- 마지막 Generate 이후 노드가 바뀌면 Master는 그 변환을 계속 보여 주고 **· last Generate** 표시를 붙입니다.

**Generate나 실행이 필요한 경우:**

- **실행 이후 목소리의 원본 오디오가 바뀐 경우**: 다른 파일, Load Audio의 리전, Speaker 결과, 화자 분리 모델 스위치 등. Update output은 그 실행이 기록한 오디오로 작업하므로 새 오디오를 가져올 수 없습니다. 버튼이 회색으로 바뀌고, 툴팁과 둘째 상태 줄이 무엇이 바뀌었는지 알려 줍니다. 예: *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (Pass에서는 *… Run the workflow again.*). **Pause**에서는 **Generate**가 새 오디오를 가져오고, 그다음 **Update output**이 보냅니다. **Pass**에서는 워크플로를 실행하세요. 변경을 되돌리면 Update output을 다시 쓸 수 있습니다. FX Loader와 Voice Changer Model Loader는 이를 막지 않습니다.
- **보관된 실행이 없는 경우**: 노드를 실행한 적이 없거나, 페이지를 새로 고쳤거나, 실행이 결과를 보관하지 않았습니다(상태 줄이 이유를 알려 줍니다). Generate(Pause)를 누르거나 워크플로를 실행하세요.
- Voice Changer 뒤에 오는 것이 그 앞의 데이터(Speaker 결과, 비디오)도 필요한데 그 실행이 이를 보관하지 않았다면, 상태 줄이 먼저 워크플로를 실행하라고 안내합니다.
- NexusTools가 재사용할 것을 확인할 수 없으면(확인 시간 초과 또는 실패) 아무것도 보내지 않고 메시지로 알려 줍니다. 다시 시도하세요.

Pass에서 Speaker **Regenerate** 후에는 다시 실행하지 않아도 Update output이 새 Speaker 결과로 작동합니다.

**상태 메시지**

| 첫째 줄 | 의미 |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | 아직 변환이 없습니다. |
| **Converting…** / **Generating…** | 실행 또는 Generate가 진행 중입니다. |
| **Converted** / **Converted (reused)** | 표시된 Master가 설정과 일치합니다. *(reused)*: 보관된 변환으로 다시 렌더링했습니다. |
| **Edited (no new conversion)** | Update output이 보관된 변환으로 변경을 적용합니다. |
| **Edited (new conversion needed)** | Update output이 다시 변환하고 변경을 적용합니다. |
| **Source changed: Generate** / **…: run the workflow** | 목소리의 원본 오디오가 바뀌었습니다. 위를 참고하세요. |
| **Out of date: Generate** / **…: run the workflow** | Update output으로 적용할 수 없습니다(보관된 실행이 없거나 실행이 필요). *(no new conversion)*: 변환은 재사용됩니다. |

| 둘째 줄 | 의미 |
| --- | --- |
| **Update output applies the changes** | 클릭 한 번으로 변경을 보냅니다. |
| **Update output converts and applies the changes** | 클릭 한 번으로 다시 변환하고 결과를 보냅니다. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | 노드의 Master가 준비되었습니다. 클릭 한 번으로 보냅니다. |
| **Update output unavailable — …** | 무엇이 바뀌었고 무엇을 해야 하는지 알려 줍니다. |

Pause, Pass, 그리고 Mixer 노드의 대기 게이트가 어떻게 동작하는지는 [Pause 및 Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass)를 참고하세요.

## Auto 및 Manual {#auto-and-manual}

- **Auto** 모드(기본값)는 변환된 목소리의 음량을 Original voice에 맞춥니다. 발화 리전마다 게인을 하나씩 ±12 dB 안에서 정하고, 피크는
  -1 dBFS 이하로 유지합니다. 모든 섹션의 Level, Pan, EQ, FX, Volume Envelope, Speed, Pitch는 프리셋과 FX Loader를
  포함해 설정된 그대로 적용됩니다. Auto 모드는 그 컨트롤을 잠글 뿐입니다. 편집하려면 Manual 모드로 바꾸세요.
- **Manual** 모드는 같은 처리를 자동 맞춤 없이 적용하고, 직접 편집할 수 있게 합니다.
- Auto와 Manual 사이를 전환해도 설정은 바뀌지 않고 새 변환도 필요 없습니다. Master만 다시 렌더링합니다.

## 섹션 {#sections}

- **New voice** 섹션과 **Original voice** 섹션은 변환 전에 처리됩니다. 리전과
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), Level, EQ, FX, Speed, Pitch가 여기에 해당합니다. 모델은
  각 목소리를 채널 하나로 듣습니다(여러 채널의 평균입니다. 두 채널의 극성이 서로 반대이면 목소리가 상쇄되지 않도록 먼저 한쪽을 뒤집습니다).
  목소리 섹션의 **Pan** 슬라이더는 그 섹션의 출력에만 작용하며, 모델이 듣는 소리는 바꾸지 않습니다.
- **Master · Converted voice** 섹션은 변환 결과를 처리합니다. 먼저 [Stereo Position](#stereo-position), 그다음 리전과 타임라인, EQ, FX,
  Level, 마지막으로 Speed와 Pitch 순서입니다.
- Original voice의 무음 구간은 변환 결과에서도 무음으로 남습니다.
- **Speed**(0.50×~2.00×)는 피치를 유지한 채 길이를 바꿉니다. **Pitch**(-12에서 +12반음까지)는 길이를 유지하며, 포먼트(목소리의 개성을
  만드는 공명)도 함께 옮기므로 목소리의 성격도 달라집니다. 변환된 목소리의 피치를 정하는 것은 Master의 Pitch입니다. New voice 섹션의
  Speed를 1.00× 미만으로 해서 목소리가 30초보다 길어지면, 말소리가 가장 많은 30초를 쓰고 상태 줄에 어느 부분인지 표시합니다.
- 이펙트의 **Extend** 스위치는 Mixer 노드에서처럼 New voice 섹션과 Original voice 섹션 자체의 출력과 재생을 꼬리만큼 늘립니다. 변환으로
  보내는 목소리는 길이가 그대로여서, 변환된 목소리가 Original voice와 계속 맞아 들어갑니다. Master에서는 Mixer 노드에서와 똑같이 동작합니다.
- **Reset All** 버튼은 세 섹션을 공장 기본값으로, 또는 연결된 프리셋의 설정으로 되돌립니다(Voice Changer 프리셋이면 그 Speed와 Pitch도).
  Pause | Pass, Auto / Manual, Stereo Position, 연결은 그대로 남습니다.

## Volume Envelope {#volume-envelope}

New voice, Original voice, Master는 각자 자신의 **Volume Envelope**를 가집니다. **FX** 다음의 **E** 버튼이 섹션 파형 바로 아래에
엽니다. [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope)와 같은 편집기이며 사용법도 같습니다. 커브와 포인트, Corner / Smooth와 Bézier 핸들, 프리셋,
Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to Audio, 실행 취소. 엔벨로프가 소리를 바꾸는 동안 **E**에 색
점이 표시됩니다.

- **출력의 볼륨만.** New voice와 Original voice의 엔벨로프는 자신의 출력과 재생만 바꾸며, 변환으로 보내는 목소리는 절대 바꾸지
  않습니다. 편집해도 다시 변환하지 않고, 변환된 목소리의 타이밍도 그대로입니다. Master의 엔벨로프는 변환된 목소리를 바꿉니다.
  **Update output**이 새 변환 없이 Master를 다시 만듭니다.
- **Auto와 Manual.** Level, EQ, FX처럼 엔벨로프는 두 모드 모두에서 적용됩니다. **Auto** 모드에서는 읽기 전용으로 표시되므로
  **Manual** 모드에서 편집하세요.
- **시간.** New voice와 Original voice의 엔벨로프는 **소스**를 따릅니다. 리전, FULL / TRIM / MERGE, Speed와 관계없이 각 포인트는 같은
  소리 위에 머뭅니다. Master의 엔벨로프는 파형이 보여 주는 **변환된 목소리**를 따르며(리전과 FULL / TRIM / MERGE 이전), Master의
  Speed와 Pitch는 그 뒤에 적용됩니다.
- **길이가 다른 새 변환**도 Master의 엔벨로프를 옮기지 않습니다. 포인트는 초 단위 위치를 유지합니다. 오디오가 길면 마지막 레벨이
  끝까지 유지되고, 짧으면 끝 이후의 포인트는 남지만 들리지 않습니다. **Fit End to Audio**(오른쪽 클릭)를 고르면 끝을 오디오 길이에
  맞춥니다.
- **Pre-FX / Post-FX**(기본값 Post-FX)는 Mixer와 같으며 재생 중에도 전환됩니다. 연속 노이즈를 더하는 이펙트(Noise, Radio Tuning)는
  섹션의 리전을 따릅니다. Pre-FX 엔벨로프를 무음으로 해도 멈추지 않지만 Post-FX는 멈춥니다. 이펙트 잔향(에코, 리버브, Roger Beep,
  Extend)은 계속 울리며, Post-FX에서는 커브의 마지막 레벨이 적용됩니다.
- **프리셋과 Copy / Paste**는 Mixer와 공유됩니다. 어느 Mixer 스트립이나 Voice Changer 섹션에서 저장한 프리셋이든 모든 목록에 나타나고,
  한 곳에서 복사한 커브는 다른 어디에든 붙여 넣을 수 있습니다. 둘 다 커브만 가져와 섹션 길이에 맞추며, 섹션의 Pre / Post와 Bypass는
  그대로입니다.
- 엔벨로프는 워크플로와 함께 저장되고, 섹션 및 Voice Changer 프리셋에 담기며, Continue에서도 사용됩니다.

## Stereo Position {#stereo-position}

Master 버튼 줄에서 **MERGE** 바로 뒤에 있는 토글이나, 노드의 **⚙** 설정의 **Master** 섹션에서 정합니다. 두 곳은 같은 선택을 보여 주며
서로 즉시 따라 바뀝니다. 토글은 Preserve Original일 때 **화살표 두 개**(켜짐)를, Center일 때 **점 하나**(중립)를 표시합니다. 한 번
클릭할 때마다 바뀌며, 툴팁에 지금 어떤 모드인지 나옵니다. 모델은 항상 채널 하나만 만들어 내고, Stereo Position은 변환된 목소리를
Master의 두 채널에 어떻게 놓을지 정합니다.

| 선택 | 동작 |
| --- | --- |
| **Preserve Original** (기본값) | 변환된 목소리를 Original voice가 있던 자리(왼쪽 또는 오른쪽)에 놓고, 원래 목소리가 움직이면 따라갑니다. |
| **Center** | 변환된 목소리를 똑같은 두 채널(듀얼 모노)에 놓습니다. 이 설정이 생기기 전과 같습니다. |

- 유지되는 것은 **위치**뿐입니다. 변환된 목소리가 더 넓어지지는 않으며, Original voice의 **리버브, 에코, 스테레오 이펙트는 재현되지
  않습니다**. 필요하면 Master의 FX로 다시 더하세요.
- **모노**이거나 **듀얼 모노**(똑같은 두 채널)인 Original voice는 가운데에 그대로 둡니다. 없는 위치를 지어내지 않습니다.
- 목소리를 어디에 놓든 전체 음량은 같습니다. 한쪽으로 크게 치우친 목소리는 원래처럼 그쪽 채널에서 더 크고 반대쪽에서 더 작게 들립니다.
  -1 dBFS를 넘을 피크는 두 채널 모두에서 낮춥니다.
- Master의 미터와 `master_vu`에 연결한 [VU Meter](#doc/nodes/NexusTools_VUMeter)는 Master가 듀얼 모노(두 채널에 같은 신호)인 동안
  **레벨 하나**를 표시하고, 스테레오가 되면 **L**과 **R**을 표시합니다. 배치된 목소리나 리버브 같은 스테레오 FX가 그런 경우입니다.
  `master` 출력은 항상 두 채널입니다.
- Stereo Position을 바꿔도 다시 변환하지 않습니다. 같은 변환으로 Master만 다시 렌더링합니다(**Update output** 버튼이 전달합니다. Generate는 필요 없습니다).
- Master가 스테레오이면(좌우에 배치된 변환, 또는 리버브 같은 스테레오 FX) Master의 제목에 스테레오 기호(원 두 개)가, 듀얼 모노이면 모노 기호(원 하나)가 표시됩니다. 툴팁에는
  Stereo Position이 목소리를 어디에 두었는지와 그 이유(Center, 또는 모노나 듀얼 모노인 Original voice)도 나옵니다.
- 한쪽에서 반대쪽으로 갑자기 옮겨 가는 목소리는 약 0.15초에 걸쳐 부드럽게 이동합니다. 쉼이 아주 짧으면 문장의 앞뒤 끝이 가운데 쪽으로
  조금 쏠릴 수 있습니다.

## LEVEL MATCH {#level-match}

버튼 행과 Master 사이에 있는 패널은 **New voice**, **Original voice**, 그리고 실제로 넘겨지는 **Master**의 말소리 음량(RMS: 평균
레벨)을 비교합니다. **Master vs Original voice** 값을 dB로 보여 주고, 두 레벨 곡선을 시간 축 위에 그립니다. 실행할 때마다 측정합니다. 그
뒤에 바꾼 Level 값은 실시간으로 반영되고, 그 밖의 변경이 있으면 **(last Generate)** 표시가 붙습니다.

LEVEL MATCH는 **모든 채널**(그 평균 파워)을 측정하므로, Stereo Position이 목소리를 어디에 놓든 같은 레벨로 읽힙니다. **Auto** 모드는
Master를 같은 방식으로 측정한 Original voice에 맞추므로, 한쪽으로 크게 치우친 목소리도 음량을 그대로 유지합니다.

## 프리셋 {#presets}

- **Voice Changer 프리셋**: `preset` 출력을 [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) 노드의 `preset_in` 입력에 연결하면 노드
  전체를 `.json` 파일로 저장하고, Load & Save Preset 노드의 `preset_out` 출력을 이 노드의 `preset` 입력에 연결하면 프리셋을 불러옵니다.
  불러온 프리셋은 세 섹션, Speed와 Pitch, Auto / Manual, Stereo Position을 실행도 변환도 없이 **즉시** 설정합니다(준비가 되면 **Update output** 버튼이 적용하고, 필요하면 다시 변환합니다. Generate는 미리 듣기용입니다). 설정은 한 번만 적용됩니다. 그 뒤에 바꾼 내용은 워크플로를 저장하고 다시 연 뒤에도, 다른 프리셋이 들어올 때까지
  유지됩니다. 섹션 자체의 프리셋 입력이 있으면 그 섹션에는 그쪽이 우선합니다.
- `preset` 입력에 들어온 **Mixer 프리셋**(Mixer 노드의 `preset`, 일반 프리셋 파일)은 세 섹션만 설정합니다. Speed, Pitch, Auto / Manual,
  Stereo Position은 이 노드에서 정한 그대로이며, 연결할 때와 실행이 섹션을 설정할 때 메시지로 알려 줍니다.
- **⚙ Settings → Presets → Complete Voice Changer** 메뉴는 같은 Voice Changer 프리셋을 파일로 저장하고 불러옵니다. 예전의 전체 프리셋
  파일(Mixer 프리셋)도 불러올 수 있지만, Speed, Pitch, Auto / Manual, Stereo Position은 들어 있지 않습니다.
- 프리셋에는 오디오, 모델, 변환 결과, Pause | Pass, 표시 설정이 절대 들어가지 않습니다.

## 설정 {#settings}

노드의 **⚙** 버튼은 **Voice Changer Settings** 창을 엽니다. 항목은 **Workflow**(Pause 또는 Pass), **Master**([Stereo Position](#stereo-position)),
**Waveforms**(높이와 색), **Buttons**(색), **Section Visibility**(처음에 접힌 채로 시작할 섹션), **Presets**(Load JSON / Save JSON), **Notifications**입니다. **Save** 버튼을 누르기 전에는 아무것도 바뀌지 않으며, **Factory reset** 버튼은 공장
기본값을 보여 줍니다(Stereo Position: Preserve Original). **Save as default** 버튼을 누르면 그 Stereo Position이 새로 만드는 모든 Voice
Changer 노드의 시작 값이 됩니다. 저장된 워크플로는 언제나 자신의 값을 유지합니다.

![Voice Changer Settings 패널: Master, Waveforms, Buttons, Section visibility, Presets, Notifications](asset/help/nodes/voice_changer_02_settings.webp)
