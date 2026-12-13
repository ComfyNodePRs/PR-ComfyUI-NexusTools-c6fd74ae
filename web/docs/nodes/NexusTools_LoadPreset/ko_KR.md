# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

JSON 텍스트에서 프리셋을 불러와 Mixer나 Voice Changer에 넘기거나, Mixer 또는 Voice Changer의 현재 설정을 프리셋 파일로
저장합니다.

같은 믹스나 음성 설정을 다른 워크플로에서 다시 쓰거나 다른 사람과 나눌 때 사용합니다. 프리셋은 네 종류입니다.

- **Track** 프리셋: Mixer 트랙 하나 또는 Voice Changer 섹션 하나;
- **Master** 프리셋: Mixer 또는 Voice Changer의 마스터;
- **일반** 프리셋: Mixer 전체(모든 트랙과 마스터);
- **Voice Changer** 프리셋: Voice Changer 전체(Speed와 Pitch 포함).

노드에는 두 가지 모드가 있으며, 무엇을 연결했는지에 따라 정해집니다.

| 모드 | 조건 | 하는 일 |
| --- | --- | --- |
| **Load** | `master_preset_in` / `track_preset_in` / `preset_in` 입력에 아무것도 연결되지 않음 | JSON(직접 입력, 붙여 넣기, 파일 또는 연결된 `preset_json` 입력)에서 프리셋을 읽고 검사한 뒤 Mixer나 Voice Changer에 넘깁니다. |
| **Save** | `master_preset_in`, `track_preset_in` 또는 `preset_in` 입력에 Mixer나 Voice Changer가 연결됨 | 그 설정을 JSON으로 실시간 표시하고, **Save** 버튼을 클릭하면 파일로 저장합니다. |

**Load** 버튼은 Save 모드에서 **Save** 버튼으로 바뀌고, Load 모드로 돌아오면 다시 **Load** 버튼이 됩니다. 이전 **Load Preset**
노드로 저장한 워크플로는 그대로 열립니다. 같은 노드이기 때문입니다. 예전 기본 제목은 새 이름으로 바뀌고, 직접 붙인 제목은 그대로
남습니다.

![편집기에 Mixer Track 프리셋, 버튼, Valid Mixer Track preset 상태가 표시된 Load & Save Preset 노드](asset/help/nodes/nexustools_load_preset_01_main.webp)

## 소켓 {#sockets}

| 소켓 | 유형 | 설명 |
| --- | --- | --- |
| `master_preset_in`(입력) | Master preset | Save 모드: Mixer나 Voice Changer의 `master_preset` 출력을 실시간으로 읽습니다. |
| `track_preset_in`(입력) | Track preset | Save 모드: Mixer나 Voice Changer의 `track_N_preset` 출력을 실시간으로 읽습니다. |
| `preset_json`(입력) | STRING | Load 모드: 아무 STRING 출력에서 오는 JSON 텍스트입니다. NexusTools Mixer의 **Track**, **Master**, **일반** 프리셋(Mixer의 규칙, 스키마 1~11로 검사)이나 **Voice Changer** 프리셋만 받습니다. |
| `preset_in`(입력) | preset | Save 모드: Mixer의 `preset` 출력(일반 프리셋)이나 Voice Changer의 `preset` 출력(Voice Changer 프리셋)을 실시간으로 읽습니다. |
| `master_preset_out`(출력) | Master preset | Load 모드: JSON의 Master 프리셋입니다. `master_preset` 입력에 연결합니다. |
| `track_preset_out`(출력) | Track preset | Load 모드: JSON의 Track 프리셋입니다. `track_N_preset` 입력에 연결합니다(여러 트랙 가능). |
| `preset_out`(출력) | preset | Load 모드: JSON의 일반 프리셋 또는 Voice Changer 프리셋입니다. Mixer나 Voice Changer의 `preset` 입력에 연결합니다. |

이 이름들이 생기기 전에 저장한 워크플로도 링크가 그대로 남습니다. 각 링크는 같은 종류의 프리셋에 그대로 연결되며(Track은 Track,
Master는 Master), 화면에 보이는 이름만 바뀌었습니다. API 프롬프트의 소켓 ID는 바뀌지 않았습니다. 입력은 `master_source`,
`track_source`, `text`, `mixer_source`(`preset_in`)이고, 출력은 인덱스로 구분합니다. 0이 Track 프리셋, 1이 Master 프리셋, 2가
`preset_out`입니다(맨 뒤에 추가했으므로 기존 링크가 밀려나는 일은 없습니다).

## Load 모드 {#load-mode}

노드는 JSON 텍스트를 프리셋으로 바꾸고, 그 종류에 맞는 출력으로 내보냅니다. 예를 들어 `track_preset_out` 출력을 Mixer의
`track_N_preset` 입력에 연결하면, 그 트랙이 프리셋의 설정(리전, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ,
FX 체인)을 그대로 받습니다.

JSON이 유효한 동안에는 연결된 Mixer 트랙이 실행 없이 바로 그 설정을 표시하고 재생합니다. 입력 중이라 JSON이 유효하지 않으면 마지막으로
유효했던 JSON을 유지하며, 잘못된 JSON의 일부만 반영되는 일은 없습니다. 실행할 때에만 내용이 정해지는 텍스트를 연결했다면, 실행한 뒤에
Mixer에 반영됩니다.

### 소스 {#source}

노드는 JSON 텍스트 하나를 읽습니다.

- `preset_json` 입력이 연결되어 있는 동안에는 그 입력(아무 STRING 출력, 예를 들어 Text 노드);
- 그렇지 않으면 노드 자체의 편집기.

`preset_json` 입력이 연결되어 있는 동안 편집기는 **읽기 전용**이 되고 연결된 텍스트를 보여 줍니다. 단순한 텍스트 노드(String,
String (Multiline), Primitive)에서 온 텍스트는 바로 표시되고, 그 밖의 경우에는 실행으로 텍스트를 받은 뒤에 표시됩니다. Copy 버튼은
그대로 쓸 수 있고, Replace, Load, Clear, Template, Var 버튼은 쓸 수 없습니다. 직접 작성한 텍스트는 보존되며, 연결을 끊으면 다시
나타납니다. 노드가 스스로 연결을 끊는 일은 없습니다.

새 노드는 빈 편집기로 시작합니다. 텍스트는 작성한 그대로 보존됩니다. 들여쓰기, 줄 바꿈, 어떤 유니코드 문자도 바뀌지 않습니다.

### 출력 {#outputs}

JSON의 `preset_kind` 필드가 어느 출력으로 프리셋을 내보낼지 정합니다.

| 출력 | 내보내는 것 | 연결할 곳 |
| --- | --- | --- |
| `master_preset_out` | Master 프리셋(`nexustools_mixer_master`) | `master_preset` 입력 |
| `track_preset_out` | Track 프리셋(`nexustools_mixer_track`) | `track_N_preset` 입력 |
| `preset_out` | 일반 프리셋(`nexustools_mixer`) 또는 Voice Changer 프리셋(`nexustools_voice_changer`) | Mixer나 Voice Changer의 `preset` 입력 |

JSON과 맞지 않는 출력은 아무것도 내보내지 않습니다. 연결하지 않았다면 아무 문제가 없습니다. 연결했다면 그 출력을 받는 노드에서 실행이
멈추고 올바른 출력을 알려 주는 메시지가 나오며, 상태 줄도 미리 빨간색으로 경고합니다(예: "connect master_preset_out, not
track_preset_out").

종류별로 적용되는 시점은 다음과 같습니다.

- Track 프리셋: 바로 적용되며, 실행 없이 Mixer에서 미리 들어 볼 수 있습니다;
- Master 프리셋: 다음 실행 때;
- 일반 프리셋: 다음 실행 때([일반 프리셋](#general-preset) 참고);
- Voice Changer에 연결한 Voice Changer 프리셋: 실행 없이 바로([Voice Changer 프리셋](#voice-changer-preset) 참고).

출력은 한 번에 하나만 쓰세요. `track_preset_out` 출력은 여러 트랙에 연결할 수 있지만, 이 출력에 링크가 있는 동안에는 다른 출력의
링크가 메시지와 함께 거부됩니다(반대도 마찬가지입니다). 먼저 다른 출력의 연결을 끊으세요. 이미 여러 출력에 링크가 있는 워크플로는
경고와 함께 그대로 열리며, 링크가 하나만 남을 때까지 상태 줄이 빨간색으로 남습니다. JSON의 종류가 바뀌어도 링크는 그대로이며, 어느
출력을 써야 하는지 상태 줄이 알려 줍니다.

## Save 모드 {#save-mode}

Mixer나 Voice Changer의 `master_preset` 출력을 `master_preset_in` 입력에, `track_N_preset` 출력을 `track_preset_in` 입력에, 또는
`preset` 출력을 `preset_in` 입력에 연결합니다. Mixer의 `preset` 출력은 일반 프리셋(모든 트랙과 마스터)이고, Voice Changer의 `preset`
출력은 Voice Changer 프리셋(Speed, Pitch, Auto / Manual, Stereo Position까지 포함한 전체 설정)입니다.

- **실행 없이 실시간으로**. 편집기는 그 설정을 **읽기 전용**으로 보여 줍니다. 내용은 Mixer 자체의 **Save JSON** 기능(⚙ 패널)이
  기록하는 것과 똑같습니다. 리전, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ, 그리고 스트립이 실제로 재생에 쓰는
  FX입니다. Mixer에서 바꾼 내용은 모두 바로 보입니다. 페이더나 Pan을 드래그하는 중에도, 리전을 그리거나 옮길 때도, EQ 밴드를 바꿀 때도,
  FX Loader에서 FX를 추가하거나 설정할 때도, Mixer에 프리셋을 불러올 때도 마찬가지입니다. Queue Prompt는 필요 없고, 이 때문에
  워크플로가 변경된 것으로 표시되지도 않습니다.
- **Save** 버튼은 클릭했을 때만 표시된 JSON을 파일로 저장합니다. 브라우저에 저장 대화 상자가 있으면(Chrome 또는 Edge에서 ComfyUI를
  `localhost`나 https로 연 경우) 폴더와 파일 이름을 직접 고르며, 기존 파일을 덮어쓰기 전에 브라우저가 확인을 묻습니다. 취소하면
  아무것도 저장되지 않습니다. 제안되는 파일 이름은 `nexustools_mixer_track_N_preset.json`, `nexustools_mixer_master_preset.json`,
  `nexustools_mixer_preset.json`이고, Voice Changer는 `nexustools_voice_changer_preset.json`(Voice Changer 프리셋) 또는
  `nexustools_voice_changer_..._preset.json`입니다. 그 밖의 브라우저는 파일을 다운로드 폴더에 내려받으며, 기존 파일을 덮어쓰지 않습니다.
- **직접 작성한 JSON은 보존됩니다**. Copy 버튼은 그대로 쓸 수 있고, Replace, Clear, Template, Var 버튼은 쓸 수 없습니다. 소스 연결을
  끊으면 편집기에 Load 모드에서 쓰던 JSON이 다시 나타납니다.
- 저장한 워크플로는 Save 모드로 다시 열리며, 다시 Mixer를 따라갑니다.

### 연결 {#connections}

| 허용 | 거부(메시지 표시) |
| --- | --- |
| 소스 하나: `master_preset_in`, `track_preset_in`, `preset_in` **또는** `preset_json` | 소스가 이미 연결된 상태에서 두 번째 소스 |
| Mixer나 Voice Changer의 프리셋 출력에서 `master_preset_in` / `track_preset_in` / `preset_in` 입력으로 | 이 입력들에 연결하는 그 밖의 모든 노드 |
| `track_preset_out` 출력에서 여러 트랙으로(Load 모드) | 소스가 연결된 상태에서 출력, 출력이 연결된 상태에서 소스 |

노드가 대신 연결을 끊는 일은 없습니다. 거부된 링크는 그냥 만들어지지 않습니다. Mixer를 읽는 노드는 프리셋을 내보내지 않으므로, Mixer를
거쳐 되돌아오는 루프는 생길 수 없습니다.

### 알려진 제한 사항 {#known-limits}

- **서브그래프**: 서브그래프 경계를 거쳐 들어오는 소스는 읽을 수 없습니다. 상태 줄이 빨간색으로 알려 주고, 편집기는 비며, Save 버튼은
  쓸 수 없습니다. 그래서 예전 텍스트가 현재 설정처럼 보이는 일은 없습니다. Mixer를 직접 연결하세요.
- **저장 대화 상자**: Firefox, Safari, 또는 IP 주소와 http로 연 ComfyUI에는 저장 대화 상자가 없으므로, 파일이 대신 다운로드됩니다.
- `master_preset_in`, `track_preset_in`, `preset_in` 입력은 브라우저만 읽습니다. 실행에서는 쓰이지 않으며, Save 모드의 노드는
  실행되지 않습니다.

## 일반 프리셋 {#general-preset}

일반 프리셋(`preset_kind` `nexustools_mixer`)은 Mixer의 `preset` 출력이 내보내는 프리셋이며, Mixer와 Voice Changer의 `preset`
입력이 받습니다. 10개 트랙마다 섹션 설정을 모두 담습니다. 리전, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ,
FX 체인입니다. 마스터는 리전과 재생 리전, Loop, Level, 타임라인, EQ, FX를 담습니다.

**Voice Changer**에서는 트랙 1이 New voice를, 트랙 2가 Original voice를 설정합니다. 나머지 트랙은 쓰이지 않으며, Enabled, Mute,
Solo는 프리셋 내용과 관계없이 항상 on / off / off입니다. 일반 프리셋에는 Speed, Pitch, Auto / Manual, Stereo Position이 **없습니다**.
Voice Changer에서는 이 값들이 지금 그대로 남고, 일반 프리셋이 연결되어 있는 동안 Voice Changer가 그 사실을 알려 줍니다. 프리셋에는
오디오, 음성, 모델, 변환, 결과가 담기지 않습니다.

대표적인 사용법: Mixer의 `preset` → `preset_in` → **Save**(`.json` 파일). 나중에 그 파일 → **Load** → `preset_out` → Mixer(또는
Voice Changer)의 `preset`. 받는 노드의 섹션은 다음 실행 때 설정되며, 그때까지 "Set by the connected preset at the next run"이라고
표시됩니다. 그 뒤에는 자유롭게 편집할 수 있습니다. 같은 프리셋은 바꾼 내용을 되돌리지 않고, 다른 프리셋을 연결하면 다시 설정합니다.

## Voice Changer 프리셋 {#voice-changer-preset}

Voice Changer 프리셋(`preset_kind` `nexustools_voice_changer`)은 Voice Changer 전체를 담습니다. Voice Changer의 `preset` 출력이
내보내는 프리셋입니다.

| 부분 | 담는 내용 |
| --- | --- |
| `new_voice`, `original_voice` | 리전, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, FX 체인, **Speed**, **Pitch** |
| `master` | 리전과 재생 리전, Loop, Level, FULL / TRIM / MERGE, EQ, FX 체인, **Speed**, **Pitch** |
| `volume`, `stereo` | **Auto / Manual**, **Stereo Position** |

담지 않는 것: 오디오, 음성, 모델, 변환, 결과, Pause | Pass, 표시 설정(색상, 높이, 접힌 섹션, LEVEL MATCH 패널이 열려 있는지),
Enabled, Mute, Solo(Voice Changer에서는 항상 on / off / off). 빠진 필드는 기본값을 씁니다. 알 수 없는 필드, 0.5~2 범위를 벗어난
Speed, -12~+12반음 범위를 벗어난 Pitch는 이유와 함께 거부됩니다.

대표적인 사용법: Voice Changer의 `preset` → `preset_in` → **Save**(`.json` 파일). 나중에 그 파일 → **Load** → `preset_out` → 다른
Voice Changer의 `preset`. 섹션, Speed와 Pitch, Auto / Manual, Stereo Position이 실행도 변환도 없이 **바로 설정됩니다**. 그 뒤에는
자유롭게 편집할 수 있습니다. 같은 프리셋은 바꾼 내용을 되돌리지 않고(워크플로를 저장했다가 다시 열어도 마찬가지), 다른 프리셋을
연결하면 다시 설정합니다. **Reset All** 버튼을 누르면 그 프리셋의 Speed와 Pitch로 돌아갑니다. 섹션마다 있는 `new_voice_preset` /
`original_voice_preset` / `master_preset` 입력이 연결되어 있으면 그 섹션에서는 그 입력이 우선합니다.

**Mixer**에서는 Voice Changer 프리셋이 Track 1(New voice), Track 2(Original voice), 마스터를 설정합니다. Mixer에는 Speed, Pitch,
Auto / Manual, Stereo Position 설정이 없으므로 이 값들은 적용되지 않으며, Mixer가 그 사실을 알려 줍니다.

## 버튼 {#buttons}

- **Copy**: JSON 전체를 클립보드에 복사합니다. 다른 것은 바뀌지 않습니다.
- **Replace**: JSON 전체를 클립보드의 텍스트로 바꿉니다(덧붙이거나 합치지 않습니다). 브라우저가 클립보드 접근을 막으면 메시지가
  나오고 JSON은 바뀌지 않습니다. 이때는 편집기에서 Ctrl+V로 붙여 넣으세요.
- **Load**: JSON을 로컬 `.json` 파일의 내용으로 작성된 그대로 바꿉니다. 파일은 읽기만 하며, 업로드하거나 저장하지 않습니다. Save
  모드에서는 이 버튼이 **Save** 버튼이 됩니다([Save 모드](#save-mode) 참고).
- **Clear**: JSON을 비웁니다. 유효한 프리셋을 다시 작성할 때까지 출력은 아무것도 내보내지 않습니다.
- **Template**: 연결된 출력에 맞춰, 기본값으로 채운 현재 형식(스키마 11)의 예시 프리셋으로 JSON을 바꿉니다.
  - `master_preset_out` 출력만 연결된 경우: Master 프리셋(Mixer 마스터의 기본값, 모든 필드);
  - `preset_out` 출력만 연결된 경우: 일반 프리셋(기본 Mixer, 10개 트랙과 마스터). 그 출력이 Voice Changer에 연결되어 있으면 Voice
    Changer 프리셋(기본 Voice Changer);
  - 그 밖의 경우(아무것도 연결되지 않은 경우 포함): Track 프리셋.

  여러 출력이 연결되어 있으면 아무것도 쓰지 않고 그 사실을 알려 줍니다. 필요 없는 출력의 연결을 끊으세요.
- **Var**: 빌더를 표시하거나 숨깁니다([Var](#var) 참고).

## 검사 {#validation}

텍스트는 입력하는 동안, 그리고 버튼을 누를 때마다 Mixer 자체의 규칙으로 검사됩니다. 버튼 아래 줄에 다음 중 하나가 표시됩니다.

- **Empty**: 아직 읽을 것이 없습니다(회색).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset**, **Valid Voice Changer preset**
  (녹색). 다른 출력만 연결되어 있는 동안에는 "connect ..., not ..." 메시지와 함께 빨간색으로 표시됩니다.
- **Invalid JSON**: 구문 오류와 그 위치(빨간색).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset**: JSON 문법은 맞지만 그 종류의 프리셋이 아닌 경우로, 이유가 함께 표시됩니다(빨간색). 예를 들어 잘못된 `preset_kind` 값,
  알 수 없는 필드(Master 프리셋에는 `regions` 필드가 있고(예전 프리셋은 `region` 하나), Pan, Enabled, Mute, Solo는 없습니다), 겹치는
  리전, 범위를 벗어난 Level 값 등입니다.

텍스트가 유효하지 않은 동안 편집기는 빨간색이 되지만 계속 편집할 수 있습니다. 연결된 텍스트가 유효하지 않을 때도 편집기에 빨간색으로
표시됩니다. 실행할 때 텍스트를 다시 검사하며, 비어 있거나 유효하지 않은 텍스트는 같은 이유로 실행을 멈추고 노드에 그 이유를
표시합니다.

## 이전 프리셋 {#older-presets}

Mixer가 아직 읽을 수 있는 이전 스키마(1~10)의 Track, Master, 일반 프리셋도 받습니다("schema N, read as schema 11"). 예전 프리셋에 없던
설정은 [Mixer의 규칙](#doc/nodes/NexusTools_Mixer#presets)에 따라 채워집니다(예: Pan이 없으면 가운데, EQ가 없으면 꺼짐). 편집기의
텍스트는 그대로 두고, 출력만 현재 형식으로 내보냅니다. 11보다 새로운 스키마는 거부됩니다. Voice Changer 프리셋도 섹션을 같은 방식으로
읽습니다(`mixer_schema_version` 필드 기준).

## Var {#var}

**Track** 프리셋의 설정을 채우는 작은 입력 양식입니다(다른 종류의 프리셋에서는 "Var builds Mixer Track presets only"라고 표시됩니다).

- **Regions**: 리전마다 한 줄이며, **Start** 값과 **End** 값은 소스 기준 초 단위입니다. **×** 버튼으로 지우고 **+ Region** 버튼으로
  추가합니다. JSON에는 시간 순서로 나열되며, 편집 중인 줄은 Var를 다시 열 때까지 제자리에 있습니다. 리전이 없으면 트랙 전체가 재생됩니다.
- **Loop**, **Enabled**, **Mute**, **Solo**: on / off(Mute와 Solo는 Mixer의 마스터에서 무엇이 들릴지만 정합니다).
- **Level**: dB 단위, -60에서 +12까지.
- **Pan**: -1(왼쪽)부터 0(가운데)을 거쳐 +1(오른쪽)까지.
- **Timeline**: FULL, TRIM, MERGE 중 하나.
- **EQ**: on / off, **Preamp**, 31 Hz에서 16 kHz까지 10개 밴드, 각각 -12 dB에서 +12 dB까지(Mixer의 그래픽 EQ).
- **FX chain**(`effects.fx_chain`)은 여기서 편집하지 않으며, 작성된 그대로 보존됩니다. FX 체인은
  [FX Loader](#doc/nodes/NexusTools_FxLoader) 노드와 Mixer로 만드세요.

Var를 열면 JSON에서 필드 값을 읽어 옵니다(편집기가 비어 있으면 기본값을 쓰고, 유효하지 않으면 "Fix JSON or use Template first"라고
표시합니다). 값을 바꿀 때마다 JSON 전체를 스키마 11로 다시 씁니다. 자동으로 고쳐 주는 것은 없습니다. 겹치는 리전이나 범위를 벗어난
값은 그대로 기록되고 빨간색으로 표시됩니다. `preset_json` 입력이 연결되어 있는 동안에는 빌더가 닫혀 있습니다.

## 노드 크기 {#node-size}

JSON 편집기가 노드 전체를 채웁니다. 노드를 더 높거나 넓게 늘리면 편집기도 커지고, 버튼과 상태 줄은 그 아래에 있습니다. 긴 JSON은
편집기 오른쪽의 스크롤 막대나 편집기 위에서 돌리는 마우스 휠로 스크롤합니다. 이때 휠은 캔버스를 확대/축소하지 않고 JSON을
스크롤합니다(Ctrl + 휠은 여전히 확대/축소합니다). Save 모드에서 실시간 업데이트가 일어나도 텍스트에서 보고 있던 위치와 선택 영역은
그대로입니다. 노드에는 최소 크기가 있고, 크기는 워크플로와 함께 저장되며, 긴 JSON이나 Save 모드의 실시간 텍스트 때문에 크기가 바뀌지는
않습니다. Var를 열면 버튼 아래에 입력 줄이 추가되어 그만큼 노드가 높아지고, 닫으면 그 높이가 원래대로 돌아갑니다.
