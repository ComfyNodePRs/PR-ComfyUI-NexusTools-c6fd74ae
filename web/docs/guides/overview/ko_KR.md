# NexusTools 개요 {#nexustools-overview}

NexusTools는 오디오와 영상을 위한 ComfyUI 노드 모음입니다. 소리와 영상을 불러오고, 재생하고, 믹싱하고, 저장할 수 있으며, 목소리를
바꾸고, 영상의 일부를 다시 생성하고, 녹음을 화자별 트랙으로 나눌 수 있습니다. 이 도움말 창에서는 노드, 노드에 필요한 모델, 오디오
이펙트를 설명합니다.

기술 용어는 [용어집](#doc/guides/glossary)에서 설명합니다.

## 도움말 열기 {#opening-help}

- NexusTools 노드를 선택하고 ComfyUI 선택 도구 상자(선택한 노드 위에 나타나는 작은 막대)의 **?** 버튼을 클릭하세요. 노드 옆에
  도움말이 열리고 그 노드의 페이지가 표시됩니다. **?** 버튼은 노드 하나만 선택했을 때만 나타나며, ComfyUI의 *Show selection toolbox*
  설정이 꺼져 있으면 나타나지 않습니다.
- **Alt + Shift + H** 키를 누르거나, ComfyUI 명령 팔레트에서 **NexusTools Help** 명령을 실행하세요. 단축키는 ComfyUI의 Keybinding
  설정에서 바꿀 수 있습니다(명령 이름은 *NexusTools Help*입니다).
- Diarization Models Loader 노드에서는 **Installation instructions** 링크가 해당 모델의 페이지를 엽니다.
- 도움말을 열거나 닫아도 워크플로는 바뀌지 않고, 실행이 시작되지도 않습니다.

## 노드 {#nodes}

### 오디오 {#audio}

| 노드 | 하는 일 |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | 오디오 파일이나 다른 노드의 AUDIO를 불러오며, 파형, 리전, FULL / TRIM / MERGE 모드를 제공합니다. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | 받은 오디오를 파일로 저장하지 않고 재생한 뒤 다음 노드로 넘기며, Pause / Continue를 제공합니다. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | 클립 하나를 번호가 붙은 파일 이름으로 WAV, FLAC, MP3, Opus 형식으로 저장하며, Pause / Save를 제공합니다. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | 최대 10개 트랙을 하나의 스테레오 결과로 믹싱합니다. 리전, Level, Pan, Mute / Solo, EQ, 이펙트, 프리셋, 미터, Pause / Continue를 제공합니다. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | JSON 텍스트에서 Mixer 또는 Voice Changer 프리셋을 불러오거나, 둘 중 하나의 현재 설정을 실시간으로 보여 주고 파일로 저장합니다. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Mixer의 트랙이나 마스터 하나, 또는 Voice Changer의 섹션 하나에 쓸 이펙트 체인을 만듭니다. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | 트랙이나 마스터 하나가 재생되는 동안 그 레벨을 아날로그 VU 미터로 보여 줍니다. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Original voice가 New voice의 음색으로 말하게 합니다(CosyVoice3). 섹션, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position을 제공합니다. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Voice Changer 노드에 쓸 음성 변환 모델(Fun-CosyVoice3-0.5B-2512)을 불러옵니다. |

### 영상 {#video}

| 노드 | 하는 일 |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | 영상 파일을 VIDEO와 AUDIO로 불러오며, 플레이어와 리전을 제공합니다. 프레임은 필요할 때만 디코딩합니다. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | 프레임이나 VIDEO를 오디오와 함께 MP4 또는 MKV로 저장하며, 플레이어와 Pause / Save를 제공합니다. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Load Video 노드의 리전마다 MiniMax H3 생성을 한 번씩 계획합니다. 프롬프트, Replace / Extend, 시드, Continue를 제공합니다. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Regions Generator 노드의 region_context를 바탕으로, MiniMax H3가 리전마다 생성하는 데 필요한 것을 만듭니다(ref2va 또는 fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | 리전별 H3 클립을 Load Video 노드의 선택 구간에 다시 끼워 넣고, 다시 만든 영상과 오디오 트랙을 출력합니다. 이후의 Run을 위해 클립을 모두 보관합니다. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | 영상 원본 소스에서 고른 프레임을 노드 자체의 Extract 버튼으로 PNG 파일로 내보냅니다. 첫 프레임, 마지막 프레임, 전체, 범위, 재생 헤드 위치, 리전별로 고를 수 있습니다. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | 두 영상을 하나의 동기화된 플레이어에서 비교합니다(와이프, 나란히, 위아래, 오버레이, 차이, A/B). 소리, 두 개의 파형, 시간 오프셋도 함께 씁니다. 고른 영상을 그대로 다음으로 보냅니다. |

### 도구 {#tools}

| 노드 | 하는 일 |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Load Audio 또는 Load Video 노드의 `start_seconds` 입력에 쓰는 초 단위 시작 시간입니다. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Load Audio 또는 Load Video 노드의 `duration_seconds` 입력에 쓰는 초 단위 길이입니다. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | 고른 그룹이 활성 상태인지 알려 줍니다(BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | 고른 그룹이 활성 상태인지에 따라 두 입력 중 하나를 출력합니다. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | 화면에 있는 워크플로의 모든 NexusTools 결과를 지워 다음 Run에서 다시 계산하게 합니다. |

### 화자 분할 {#diarization}

| 노드 | 하는 일 |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Speaker Diarization 노드에 쓸 모델, 즉 목소리를 나머지 소리에서 떼어 내는 모델을 불러옵니다. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | 지원하는 화자 분할 모델 4개 중 어느 것이 설치되어 있는지 보여 주고, 그중 하나를 켜서 Speaker Diarization 노드로 넘깁니다. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | 목소리를 분리하고 화자별 트랙을 최대 4개까지 잘라 냅니다. 파형 편집기, Manual Selection, Pause / Regenerate / Continue를 제공합니다. |

## 화자 분할 모델 {#diarization-models}

NexusTools는 모델을 다운로드하거나 설치하지 않습니다. 화자 분할 모델(화자 분할: 누가 언제 말하는지 찾아내는 작업, 화자
다이어라이제이션이라고도 합니다) 4개를 지원하며, [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드에서
그중 하나를 켭니다. 모델마다 하는 일, 정확한 파일 이름, 폴더, 다운로드 출처, Python 패키지를 정리한 페이지가 있습니다.

- 모델 A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- 모델 B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- 모델 C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- 모델 D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)(모델 B의 파일을 쓰며, 화자 수를 직접 지정해야 함)

Speaker Diarization 노드에는 음원 분리 모델도 필요합니다. [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) 페이지를
참고하세요. 모든 모델과 다운로드 링크, 폴더는 [모델 다운로드 및 설치](#doc/models/downloads) 페이지 한 곳에 정리되어 있습니다.

## 오디오 이펙트 {#audio-effects}

[FX Loader](#doc/nodes/NexusTools_FxLoader) 노드는 Mixer의 트랙이나 마스터, 또는 Voice Changer의 섹션에 이펙트를 추가합니다. 이펙트는
그 스트립의 **FX** 영역에서 설정하며, 값을 바꾸면 바로 들립니다.

- 믹싱용 이펙트: [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation), [Gain](#doc/guides/gain).
- 사운드 디자인용 이펙트: [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift), [Perspective](#doc/guides/perspective).
- 이 이펙트들을 미리 조합해 둔 기본 제공 프리셋: [Cinematic FX catalogue](#doc/guides/fx_catalogue).

## 언어 {#language}

도움말이 열릴 때의 언어는 *Settings > NexusTools > General > Default Help Language* 설정에서 고릅니다. 도움말은
영어(`en_US`), 프랑스어(`fr_FR`), 스페인어(`es_ES`), 독일어(`de_DE`), 이탈리아어(`it_IT`), 중국어(`zh_CN`), 일본어(`ja_JP`), 한국어(`ko_KR`)로
제공되며, 아직 번역되지 않은 페이지는 영어로 표시됩니다. 노드, 입력, 출력, 위젯 이름, 백엔드 ID, 파일 이름과 경로는
번역하지 않습니다.

## 설정 {#settings}

NexusTools의 설정은 두 가지입니다.

*Settings > NexusTools*에 있는 **전역 설정**은 ComfyUI 사용자 프로필에 속합니다. 워크플로에 저장되지 않으며, 바꿔도 워크플로는
수정되지 않습니다. 설정 하나하나는 [NexusTools 설정](#doc/guides/settings) 페이지에서 설명합니다.

| 그룹 | 설정 |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color, Reset Colors to Factory Defaults. 노드 자체에 지정한 색상은 그대로 유지됩니다. |
| **Load Audio** | Waveform Color(Preview Audio, Save Audio 노드와 공유)와 그 재설정, 그리고 새 Load Audio 노드의 Default Output Mode(Standard 또는 Advanced). |
| **Audio** | Mixer Sample Rate: 44.1, 48(기본값), 96 kHz 중 하나로, 모든 Mixer 노드가 이 샘플레이트로 동작합니다. |
| **Video Frame Extractor** | Default Output Directory: Destination이 비어 있는 노드가 내보내는 위치. |
| **Regions Assembler** | Default Cache Retention(새 Regions Assembler 노드가 생성된 H3 클립을 마지막으로 쓴 뒤 보관하는 기간, 기본값 48시간)과 Custom 시간. |
| **Drag & Drop** | 이미지, 영상, 오디오 파일을 캔버스의 빈 곳에 끌어다 놓았을 때 만들어지는 노드. |
| **Canvas** | Pin / Unpin: 선택 도구 상자의 [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) 버튼을 표시하거나(Enabled, 기본값) 숨깁니다(Disabled). |
| **Notifications** | Pause에서 기다리는 노드가 알리는 방식: Beep(소리 선택 포함), Beep Visual(효과와 색상 선택 포함), 또는 둘 다 쓰지 않음. **Global**로 설정한 노드가 이 설정을 따릅니다. |
| **Node Defaults** | 새 노드의 시작 기본값(**Save as default** 버튼이 기록하는 값)을 Export, Import, Reset합니다. |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults: 모든 전역 설정과 저장한 모든 노드 기본값을 초기화합니다. 워크플로와 기존 노드는 바뀌지 않습니다. |

**노드 설정**은 노드 하나에 속하며, 그 노드와 함께 워크플로에 저장됩니다. 노드를 선택하고 ComfyUI 선택 도구 상자의 ⚙ 버튼을 클릭하세요. 패널에서
**Save** 버튼은 설정을 그 노드에 적용하고, **Save as default** 버튼은 같은 종류의 새 노드가 모두 그 설정으로 시작하게 합니다. 기존
노드는 각자의 설정을 유지합니다. 패널 내용은 노드별 페이지에서 설명합니다. 예를 들어 Speaker Diarization 노드의 패널에는
**Regenerate Scope** 설정(*Automatic (Group / Workflow)*, *Full Workflow*, *Current Group*,
[Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope) 참고)과 Continue 제한
([Continue 체크포인트 제한](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit) 참고)이 있습니다.
