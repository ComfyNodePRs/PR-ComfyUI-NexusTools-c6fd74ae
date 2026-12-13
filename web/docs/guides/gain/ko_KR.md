# Gain {#gain}

Gain 이펙트는 소리를 정해진 양만큼, 데시벨(dB) 단위로 키우거나 줄입니다. 그 밖에는 아무것도 바꾸지 않습니다. 톤도, 다이내믹(소리의
크고 작음의 변화)도, 스테레오 이미지도 그대로입니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고)
**Gain** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 대부분에 하나씩 들어 있습니다
([영상 연출 활용](#cinematic-uses) 섹션과 [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX**
영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이 이펙트의
탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역 탭 줄
오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 이펙트 체인의 레벨을 처리 전 원래 소리와 같게 되돌릴 때: 그래야 **ON** / **OFF**로 전환할 때 음량이 아니라 소리 자체를 비교할 수
  있습니다.
- 다음 이펙트에 더 세게, 또는 더 약하게 밀어 넣을 때: [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Saturation / Distortion](#doc/guides/saturation) 이펙트 앞에 두면 그 이펙트가 작동하는 정도가 달라집니다.
- 시간에 따라 달라지는 레벨을 고르게 맞추는 용도가 아닙니다. 그것은 [Compressor](#doc/guides/compressor) 이펙트가 합니다. 믹스에서
  트랙 전체의 레벨을 정하는 용도도 아닙니다. 그것은 [Mixer](#doc/nodes/NexusTools_Mixer) 노드에 있는 스트립의 **Level** 페이더가 합니다.

## 설정 {#settings}

![Mixer 스트립 FX 영역의 Gain 탭](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain**(-24 dB에서 +24 dB까지, 0.1 dB 단위, 기본값 0 dB): 슬라이더와 dB 입력 필드입니다. **높이면**: 소리가 커집니다. +6 dB면 파형의
  높이가 대략 두 배가 됩니다. **낮추면**: 소리가 작아집니다. -6 dB면 절반이 됩니다. **0 dB**에서는 오디오가 원래 그대로 나옵니다.
  -24~+24 dB 범위를 벗어난 값을 입력하면 받아들이지 않고(필드가 빨간색으로 바뀜), 이전 값이 유지됩니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 체인에서 Gain 이펙트는 놓인 자리에서 작동합니다. [Compressor](#doc/guides/compressor) 이펙트 앞에 두면 소리가 얼마나 세게
  컴프레션되는지가 달라지고, 뒤에 두면 결과의 음량만 달라집니다.
- Gain 이펙트에는 프로필이 없습니다. 다른 이펙트에 있는 **Profile**, **Save Profile**, **Load Profile** 항목이 표시되지 않습니다. 한
  체인에 Gain 이펙트를 여러 개 두면 값이 그대로 더해집니다.

## 영상 연출 활용 {#cinematic-uses}

- 기본 제공 프리셋은 Gain 이펙트로 음량을 처리 전 목소리에 맞춥니다. 예를 들어 **Walkie-Talkie** 프리셋은 +2.5 dB, **AM Radio** 프리셋은
  +10 dB, **Cathedral** 프리셋은 -3.5 dB, **Megaphone** 프리셋은 -9 dB입니다. 보통 프리셋의 마지막 이펙트입니다.
- **Processing** 프리셋(**Clean Dialogue**, **Voice Over**, **Podcast** 등)에서는 [Compressor](#doc/guides/compressor) 이펙트와 마지막
  [Limiter](#doc/guides/limiter) 이펙트 사이에 있습니다. 목소리의 최종 음량을 정하고, 피크는 Limiter 이펙트가 잡습니다.

## 제한 사항 {#limitations}

- Gain 이펙트는 출력을 제한하지 않습니다. 부스트하면 피크가 0 dBFS(디지털 오디오가 담을 수 있는 가장 높은 레벨)를 넘어 클리핑될 수
  있습니다. 클리핑이 생기면 안 될 때는 뒤에 [Limiter](#doc/guides/limiter) 이펙트를 두세요.
- 지연은 생기지 않으며, 실행 결과는 실시간으로 들은 소리와 같습니다.
- 이 이펙트의 이름이 **Test Gain**이던 때 저장한 워크플로와 Mixer 프리셋도 그대로 열립니다. 이름만 바뀐 같은 이펙트입니다.
