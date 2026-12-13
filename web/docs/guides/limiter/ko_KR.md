# Limiter {#limiter}

Limiter 이펙트는 소리의 모든 샘플을 **Ceiling** 값 이하로 묶어 둡니다. 그 값을 넘으려는 피크만, 가능한 한 짧은 시간 동안 줄입니다.
Ceiling 값보다 낮은 소리는 바뀌지 않습니다. 체인 끝에 두는 안전장치로, 클리핑(디지털 최고 레벨을 넘어선 소리가 찌그러지며 나는 거친
지직거림) 없이 소리를 더 크게 만들 수 있습니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고)
**Limiter** 항목을 클릭하면 **CHAIN** 목록 끝에 추가되며, 보통은 그 자리가 맞습니다. **Presets** 탭의 기본 제공 프리셋 중 상당수가 이미
이 이펙트로 끝납니다([영상 연출 활용](#cinematic-uses) 섹션과 [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가
연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에
있습니다. 이 이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?**
버튼이나 FX 영역 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 소리를 키우는 처리([Gain](#doc/guides/gain) 이펙트, Compressor 이펙트의 Makeup 값,
  [Saturation / Distortion](#doc/guides/saturation) 이펙트) 뒤: 피크가 디지털 오디오의 최고 레벨인 0 dBFS를 넘어 클리핑되지 않게
  막습니다.
- 마스터의 맨 마지막: 믹스 전체의 최고 레벨을 고정합니다.
- 목소리를 전체적으로 더 크게 만들 때: 이 이펙트 앞에서 레벨을 올리고, 피크는 이 이펙트가 잡게 하세요.
- 크게 말한 단어와 작게 말한 단어를 고르게 맞추는 용도가 아닙니다. 그것은 피크만이 아니라 레벨 전체에 작용하는
  [Compressor](#doc/guides/compressor) 이펙트가 합니다. 단순히 볼륨만 바꿀 때는 [Gain](#doc/guides/gain) 이펙트를 사용하세요.

## 설정 {#settings}

![Mixer 스트립 FX 영역의 Limiter 탭, Balanced 프로필](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**: 기본 제공 프로필 **Transparent**, **Balanced**(기본값), **Fast**에 이어 직접 저장한 프리셋이 표시됩니다. 컨트롤을
  움직이면 "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고,
  **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling**(-12~0 dBFS, 0.1 dB 단위, 기본값 -1 dBFS): 샘플이 도달할 수 있는 가장 높은 레벨, 즉 실링입니다. **낮추면**: 더 많은
  피크가 줄어들고 결과도 작아집니다. **높이면**: 0 dBFS에 더 가까워져 더 크게 들립니다. 보통은 -1 dBFS를 씁니다
  ([제한 사항](#limitations) 참고).
- **Release**(10~1000 ms, 기본값 100 ms): 피크가 지나간 뒤 레벨이 얼마나 빨리 돌아오는지 정하는 릴리스입니다. **짧게 하면**: 전체적으로
  더 크게 들리지만, 리미팅이 심하면 펌핑(레벨이 오르내리는 것이 귀에 들리는 현상)이나 디스토션으로 들릴 수 있습니다. **길게 하면**: 더
  매끄럽고 깨끗하지만, 피크가 지날 때마다 소리가 더 오래 눌려 있습니다.

| Profile | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## 설정 간의 관계 {#how-the-settings-work-together}

- Limiter 이펙트는 스스로 레벨을 올리지 않습니다. 앞에 둔 [Gain](#doc/guides/gain) 이펙트 등으로 더 세게 밀어 넣을수록 더 많이
  작동합니다. 피크를 몇 dB 줄이는 정도는 티가 나지 않지만, 그보다 훨씬 많이 줄이면 소리가 납작해지고 귀에 들립니다.
- Ceiling 값은 최고 레벨을 정하고, Release 값은 피크가 지날 때마다 소리가 어떻게 회복되는지만 정합니다.

## 영상 연출 활용 {#cinematic-uses}

- **Processing** 프리셋 **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast**, **ASMR**은 음량을 정하는 [Gain](#doc/guides/gain) 이펙트 바로 뒤에 -1 dBFS의 Limiter(Release
  50~150 ms)를 두어 마무리합니다. **Cinema Dialogue** 프리셋은 여유를 더 남겨 -2 dBFS를 씁니다.
- 빠르고 큰 방송 목소리: **Fast** 프로필, 또는 **Advertising** 프리셋과 **Radio Announcer** 프리셋의 50 ms Release.

## 제한 사항 {#limitations}

- 5 ms 앞을 미리 봅니다. 소리를 재생하기 조금 전에 먼저 읽기 때문에, 피크가 도착할 때는 이미 줄어든 상태입니다. 그래서 Mixer 노드가
  재생하는 동안 이 이펙트가 있는 스트립은 5 ms 늦게 나오며, Mixer 노드가 다른 트랙도 같은 만큼 늦추므로 싱크는 그대로 맞습니다. 실행
  출력은 전혀 지연되지 않습니다. Limiter 이펙트를 **OFF**로 꺼도 이 지연은 그대로 남으므로, 켜고 끌 때 트랙 위치가 밀리지 않습니다.
- 레벨은 피크보다 5 ms 앞에서 한 번에 떨어집니다(Attack 컨트롤은 없습니다). 아주 크게 줄이면 클릭이나 바삭거리는 소리로 들릴 수
  있습니다. 그럴 때는 이 이펙트로 들어가는 레벨을 낮추세요.
- 샘플 하나하나의 레벨을 검사할 뿐, 두 샘플 사이를 잇는 파형은 검사하지 않습니다. 컨버터를 거쳐 재생하거나 MP3, AAC 같은 압축 포맷으로
  내보내면 파형이 Ceiling 값을 살짝 넘을 수 있습니다. 그래서 -1 dBFS처럼 조금 여유를 두는 것이 일반적입니다.
- 스테레오 트랙의 두 채널은 함께 줄어듭니다. 그래서 스테레오 이미지(각 소리가 좌우 사이 어디에 자리하는지)가 흔들리지 않습니다.
