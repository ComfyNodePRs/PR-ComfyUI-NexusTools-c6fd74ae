# FX Loader - NexusTools {#fx-loader-nexustools}

컴프레서, 리미터, 파열음 제거 같은 오디오 이펙트를 체인으로 엮어 [Mixer](#doc/nodes/NexusTools_Mixer) 노드의 트랙 하나나 마스터, 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드의 섹션 하나에 거는 노드입니다.

FX Loader 노드에는 이펙트 목록과 순서, 설정이 들어 있을 뿐 오디오는 들어 있지 않습니다. 연결된 스트립이 듣는 동안에는 체인을 실시간으로
재생하고, 워크플로를 실행하면 체인을 적용합니다. 각 이펙트의 설정은 그 스트립에서 편집합니다([설정을 편집하는 곳](#where-the-settings-are) 참고).

| 출력 | 내용 |
| --- | --- |
| `fx` | FX 체인입니다. **FX** 입력 하나에 연결하세요. Mixer 노드에서는 트랙이면 `track_1_fx` ... `track_10_fx` 입력, 마스터면 `master_fx` 입력이고, Voice Changer 노드에서는 Master, New voice, Original voice 섹션 중 하나의 **FX** 입력입니다. |

이 노드에는 입력이 없습니다. 체인은 워크플로와 함께 저장됩니다. (이전 워크플로에는 숨겨진 `chain` 입력에 링크가 남아 있을 수 있습니다. 이
링크는 유지되고 워크플로를 불러올 때 경고가 표시되니, 직접 제거하세요.)

![Track 1을 제어하는 FX Loader: 이펙트마다 ? 버튼이 있는 FX 탭과, 펼친 Walkie-Talkie 프리셋 뒤에 Compressor가 이어지는 체인](asset/help/nodes/nexustools_fx_loader_01_main.webp)

위에서부터 탭 3개(**FX**, **Presets**, **My Presets**), 검색 필드, 라이브러리 목록, 그리고 **CHAIN** 헤더와 체인이 차례로 있습니다.

## Loader 하나에 스트립 하나 {#one-loader-one-strip}

FX Loader 노드 하나는 스트립 **하나**만 제어합니다. Mixer 노드의 트랙 하나나 마스터, 또는 Voice Changer 노드의 섹션 하나입니다. 어느
스트립인지는 제목 줄에 표시됩니다(예: **→ Track 1**, **→ Master**, **→ New voice**).

`fx` 출력에 두 번째 링크를 연결하려 하면 거부됩니다. Loader 노드를 복제해서 스트립마다 하나씩 연결하세요. 예전 워크플로처럼 Loader 노드
하나가 여러 스트립에 연결되어 있어도 워크플로는 열리지만, 제목 줄에 **ONE DESTINATION ONLY**가 빨간색으로 표시되고, 스트립마다 Loader
노드가 따로 연결될 때까지 Mixer 노드나 Voice Changer 노드가 실행되지 않습니다.

Loader 노드의 체인이 곧 그 스트립의 작업용 체인입니다. Mixer 프리셋이나 Voice Changer 프리셋이 스트립을 설정하면(예:
[Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) 노드에서), 프리셋의 이펙트가 Loader 노드에 있던 내용을 대체합니다. 그 뒤에는
자유롭게 편집할 수 있습니다.

## 라이브러리 {#the-library}

탭 3개로 목록에 무엇을 보일지 고릅니다(노드는 열려 있던 탭을 기억합니다).

- **FX** 탭: 단일 이펙트가 하나씩 표시됩니다.
- **Presets** 탭: [Cinematic FX catalogue](#doc/guides/fx_catalogue)의 기본 제공 프리셋이 패밀리별로 표시됩니다.
- **My Presets** 탭: 직접 저장한 체인 프리셋이 표시됩니다([Save Chain 및 My Presets](#save-chain-and-my-presets) 참고).

**검색** 필드는 열려 있는 탭의 목록을 걸러 냅니다. 입력한 단어가 모두 들어맞아야 합니다. **FX** 탭에서는 이펙트 이름, 컨트롤 이름과 그
선택지, 그 이펙트를 쓰는 기본 제공 프리셋의 이름, 그리고 흔히 쓰는 몇몇 단어로 이펙트를 찾습니다. *reverb*를 입력하면 Space도, *delay*를
입력하면 Echo도 나옵니다. **Presets** 탭에서는 프리셋 이름과 패밀리 이름을, **My Presets** 탭에서는 내 프리셋 이름을 검색합니다.

**줄을 클릭하면 체인 끝에 추가됩니다**. 이펙트는 기본 설정으로, 기본 제공 프리셋은 모든 모듈과 함께 추가됩니다. 같은 이펙트나 프리셋을
몇 번이든 추가할 수 있습니다. **My Presets** 탭에서는 클릭한 체인 프리셋이 체인 전체를 대신합니다(체인이 비어 있지 않으면 먼저 확인을
묻습니다).

행마다 맨 앞에 색 표시가 있습니다([색 표시](#colored-marks) 참고). 행의 오른쪽 끝에는 다음이 있습니다.

- **FX** 탭에서는 **?** 버튼이 그 이펙트의 도움말 페이지를 엽니다. 체인에는 아무것도 추가하지 않습니다.
- 항목이 체인에 있고 그중 하나라도 재생되면 **ON**, 체인에 있는 것이 모두 우회되면 **OFF**가 표시되고, 체인에 N번 들어 있으면 **×N**이 붙습니다.
- **My Presets** 탭에서는 지금 체인을 불러온 체인 프리셋에 **IN USE**가 표시됩니다.

기본 제공 프리셋 위에 마우스를 올리면 툴팁이 표시됩니다. 어떤 용도인지, 어떤 소리가 나는지, 그리고 그 프리셋의 모듈이 순서대로
나옵니다(예: *Device → Radio Events → Gain*).

**FX** 탭의 이펙트:

| 이펙트 | 가이드 |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## 체인 {#the-chain}

**CHAIN** 헤더에는 체인을 불러온 체인 프리셋(그 이름, 그리고 저장한 내용과 달라지면 **· Modified**), 이펙트 수, **Save Chain** 버튼이
표시됩니다.

줄은 처리 순서대로 놓입니다. 첫 번째 줄이 가장 먼저 처리되고, 번호는 그 이펙트의 위치입니다. 단일 이펙트는 한 줄을 차지합니다.

- 색 표시, 번호와 이름
- **ON** / **OFF** 버튼: OFF로 두면 이펙트를 우회합니다(설정은 남아 있습니다).
- **↑** / **↓** 버튼: 위나 아래로 옮깁니다.
- **✕** 버튼: 제거합니다.

**기본 제공 프리셋은 접이식 그룹 하나입니다**. **▸** / **▾** 버튼으로 모듈을 펼치거나 접고, 이어서 색 표시, 번호, 이름, 모듈 수가 나오며,
프리셋 전체에 적용되는 **ON** / **OFF**, **↑** / **↓**, **✕** 버튼이 있습니다. 펼치면 모듈마다 **ON** / **OFF**, **↑** / **↓**(프리셋
안에서 이동), **✕** 버튼이 따로 있습니다. 모듈을 하나라도 바꾸면(설정, 순서, ON / OFF, 모듈 제거) 프리셋의 색 표시가 빨간색으로 바뀌고
이름 뒤에 **· Modified**가 붙습니다.

줄을 **드래그 앤드 드롭**해서 체인 순서를 바꿀 수 있습니다. 다른 줄의 위쪽 절반에 놓으면 그 앞에, 아래쪽 절반에 놓으면 그 뒤에 들어갑니다.
프리셋의 헤더를 끌면 프리셋 전체가 옮겨지고, 모듈은 자신이 속한 프리셋 안에서만 움직입니다.

체인이 비어 있거나 모든 이펙트가 OFF이면 오디오는 원래 그대로 나옵니다.

## Save Chain 및 My Presets {#save-chain-and-my-presets}

**Save Chain** 버튼은 체인 전체(이펙트, 프리셋, 설정, 순서, ON / OFF)를 내 체인 프리셋으로 보관합니다. 이 프리셋은 어느 워크플로에서든
**My Presets** 탭에 나옵니다. 버튼을 누르면 메뉴가 열립니다.

- **Save as new chain preset…** 메뉴는 이름을 묻습니다. 이미 쓰고 있는 이름은 거부되니 다른 이름을 고르세요.
- **Update "\<name\>"** 메뉴는 체인을 내 체인 프리셋에서 불러왔을 때 표시되며, 그 프리셋을 지금 상태의 체인으로 바꿉니다.

저장할 때 모르는 사이에 프리셋을 덮어쓰는 일은 없습니다. 프리셋을 대체하는 것은 **Update** 메뉴뿐이고, 직접 골랐을 때만 대체합니다.

체인 프리셋은 **Profile** 항목과 다릅니다. Profile은 이펙트 하나의 설정을 담으며, 스트립의 FX 영역에서 **Save Profile** 버튼으로
저장합니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)). 체인 프리셋은 체인 전체를 담습니다.

## 색 표시 {#colored-marks}

FX Loader 노드(라이브러리와 체인)와 Mixer, Voice Changer 스트립의 FX 영역에서 같은 표시를 씁니다.

| 표시 | 뜻 | 스트립의 FX 영역에서 |
| --- | --- | --- |
| 파란색 ◆ | 단일 이펙트 | 탭의 왼쪽 가장자리가 파란색입니다. |
| 주황색 ★ | 추가한 그대로의 기본 제공 프리셋 | 그 모듈들의 탭이 주황색 테두리로 묶입니다. |
| 초록색 ★ | 저장한 그대로의 내 체인 프리셋 | 탭 줄 오른쪽에 그 이름이 표시됩니다. |
| 빨간색 ★ | 추가하거나 저장한 뒤 바뀐 프리셋(**· Modified**) | 테두리나 체인 프리셋 이름이 빨간색으로 바뀝니다. |

## 설정을 편집하는 곳 {#where-the-settings-are}

FX Loader 노드는 체인을 만들고, **각 이펙트의 설정은 연결된 스트립에서 편집합니다**. 그 Mixer 트랙이나 Master의 **FX** 영역
([EQ and FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)), 또는 그 Voice Changer 섹션의 **FX** 영역을 여세요. 이펙트마다 탭이 하나씩 있고,
선택한 이펙트의 설정이 **Profile**, **Save Profile**, **Load Profile** 항목([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets))과 함께
표시되며, 그 이펙트의 도움말 페이지를 여는 **?** 버튼도 있습니다. 그곳에서 바꾼 값은 이 FX Loader 노드에 저장되고, 바로 들립니다.

Mixer 노드에서 트랙의 체인은 트랙 EQ 다음, Pan 앞에서 처리되고, 마스터의 체인은 Master EQ 다음, Master Level 앞에서 처리됩니다. Voice
Changer 섹션에서는 체인이 그 섹션의 EQ 다음에 처리됩니다.
