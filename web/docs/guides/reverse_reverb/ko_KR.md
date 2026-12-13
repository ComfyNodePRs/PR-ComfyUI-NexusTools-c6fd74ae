# Reverse Reverb {#reverse-reverb}

Reverse Reverb 이펙트는 소리 하나하나 앞에서 리버브가 점점 부풀어 오르다가(스웰) 소리가 시작되는 순간 멈추게 합니다. 리버브를 거꾸로 재생한 것처럼 들리며, 유령, 꿈, 회상 장면에서 흔히 쓰는 바로 그 목소리입니다. 말 자체는 뒤집히지 않고, 리버브만 거꾸로 흐릅니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Reverse Reverb** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 **Reverse Reverb**, **Ghost**, **Hallucination** 프리셋에는 이 이펙트가 이미 들어 있습니다([영상 연출 활용](#cinematic-uses), [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이 이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 유령, 혼령, 저세상에서 들려오는 목소리: 단어 하나하나가 허공에서 빨려 들어오는 것처럼 들립니다.
- 꿈, 회상, 환각, 머릿속에서 울리는 목소리: "시간이 거꾸로 흐르는" 듯한 낯선 느낌을 줍니다.
- 한 단어나 효과음 하나를 향해 극적으로 차오르는 소리(타격음 직전의 '휘익' 하는 스우시).
- 평범한 방이나 홀 용도가 아닙니다. 그것은 [Space](#doc/guides/space) 이펙트가 합니다. 소리 뒤에 되풀이되는 반복음 용도도 아닙니다. 그것은 [Echo](#doc/guides/echo) 이펙트가 합니다. 이 이펙트는 소리 뒤에는 아무것도 더하지 않으므로, 꼬리(여운)가 필요하면 뒤에 Space 이펙트를 두세요(**Ghost** 프리셋이 그렇게 합니다).

## 설정 {#settings}

Mixer와 Voice Changer의 FX 영역에서 **Simple**은 핵심 설정(**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**)만, **Advanced**는 모든 설정을 표시합니다. 숨겨진 설정도 값이 그대로 유지되고 계속 적용됩니다([FX 컨트롤](#doc/nodes/NexusTools_Mixer#fx-controls) 참고).

- **Profile**: **Default**에 이어, 이 이펙트를 쓰는 카탈로그 프리셋 이름의 프로필 세 개(**Reverse Reverb**, **Ghost**, **Hallucination**, 아래 표)가 표시되고, 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고, **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell**(0.1~3초, 0.05초 단위, 기본값 1초): 소리 하나하나 앞에서 리버브가 부풀어 오르는 시간입니다. **길게 하면**: 느리고 으스스하게 차오르며, 단어들이 서로 더 뭉개집니다. **짧게 하면**: 단어 직전에 '휙' 하고 빠르게 지나가서 말을 알아듣기 쉬워집니다. 말소리에는 0.5~1초가 알맞습니다. 실시간 재생은 Swell 값만큼 늦어집니다([제한 사항](#limitations) 참고).
- **Wet**(-60 dB에서 +12 dB까지, 0.5 dB 단위, 기본값 -6 dB): 스웰의 레벨입니다. **Dry**(-60 dB에서 +12 dB까지, 기본값 0 dB): 원래 소리의 레벨입니다. 낮추면 목소리가 더 유령처럼 들립니다(**Ghost** 프로필은 -4 dB). **Low Cut**(Off 또는 1~1000 Hz, 기본값 80 Hz): 이 주파수 아래의 저음을 스웰에서만 걷어 냅니다(옥타브당 12 dB의 완만한 필터).
- 방 설정은 [Space](#doc/guides/space) 이펙트와 같습니다. **Length**, **Width**(0.3~500 m, 기본값 30 m와 20 m), **Height**(0.3~300 m, 기본값 12 m), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling**(0~99 %, 기본값 모두 85 %), **Decay**(0.05~12초, 기본값 2초), **HF Decay**(10~150 %, 기본값 60 %), **LF Decay**(50~200 %, 기본값 110 %), **Pre-delay**(0~200 ms, 기본값 0 ms), **Early Time**(10~2000 ms, 기본값 80 ms), **Early**(-24 dB에서 +12 dB까지, 기본값 0 dB), **Late**(-40 dB에서 +12 dB까지, 기본값 0 dB), **Stereo**(0~100 %, 기본값 70 %), **Seed**(0~9999, 기본값 1). 각 설정의 뜻은 Space 페이지에 나온 그대로이며, 여기서는 거꾸로 재생되는 스웰의 모양을 만듭니다(아래 참고).

| 프로필 | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1초 | -6 dB | 0 dB |
| Reverse Reverb | 1초 | -4 dB | 0 dB |
| Ghost | 0.9초 | -3 dB | -4 dB |
| Hallucination | 0.6초 | -10 dB | 0 dB |

네 프로필 모두 같은 방을 씁니다. 30 × 20 × 12 m, 면 85 %, Decay 2초, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz입니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 이 이펙트는 방의 리버브를 만들고([Space](#doc/guides/space) 이펙트와 같은 모델), 그 앞부분 **Swell** 초만큼을 떼어 내 소리마다 그 앞에서 거꾸로 재생합니다. 리버브의 큰 첫머리는 소리 바로 앞에, 작은 끝자락은 스웰의 시작에 놓입니다. 그래서 스웰은 천천히 오르다가 소리에 가까워질수록 점점 빠르게 차오릅니다.
- **Decay** 값이 차오르는 모양을 정합니다. **Swell** 값에 비해 **Decay** 값이 길면 스웰이 처음부터 어느 정도 크게 시작해 고르게 올라갑니다. **Decay** 값이 짧으면 소리 직전까지 거의 아무것도 들리지 않습니다.
- 스웰은 리버브 자체보다 길 수 없습니다. 리버브 길이는 대략 Pre-delay + 1.3 × Decay(LF Decay 값이 100 %를 넘으면 여기에 × LF Decay) + 0.05초이고, 기본 방(Decay 2초)에서는 약 2.9초입니다. 그보다 긴 **Swell** 값은 리버브 전체를 쓸 뿐, 실시간 재생에서도 실행에서도 더해지는 것이 없습니다.
- **Pre-delay** 값은 거꾸로 재생되면 스웰의 끝과 소리 사이의 짧은 빈틈이 됩니다. 이 작은 틈 덕분에 단어마다 깨끗하게 시작합니다.
- 초기 반사는 리버브의 첫 부분이므로, 거꾸로 재생하면 스웰의 맨 끝, 소리 바로 앞에 옵니다. **Early** 값을 높이면 단어 직전에 '드르륵' 떨리는 소리가 더 날카롭게 터집니다.
- 소리마다 스웰이 따로 생기고, 이 스웰들은 서로 더해집니다. 말이 빠르면 지금 단어가 나오는 동안 다음 단어들의 스웰이 벌써 차오릅니다. **Swell** 값을 줄이거나 **Wet** 값을 낮추면 단어들이 서로 떨어져 들립니다.

## 영상 연출 활용 {#cinematic-uses}

- **Reverse Reverb**(**Creative**): 이 이펙트 하나(Wet -4 dB) 뒤에 [Gain](#doc/guides/gain) 이펙트.
- **Ghost**(**Creative**): Reverse Reverb(Swell 0.9초, Wet -3 dB, Dry -4 dB) 다음에 느린 코러스([Modulation](#doc/guides/modulation)), [Tone](#doc/guides/tone), 그리고 단어마다 뒤에 꼬리를 더하는 교회 [Space](#doc/guides/space).
- **Hallucination**(**Creative**): 비브라토, 살짝 올린 [Pitch Shift](#doc/guides/pitch_shift)(+30센트), 좌우를 오가는 핑퐁 [Echo](#doc/guides/echo), 그리고 마지막에 짧은 Reverse Reverb(Swell 0.6초, Wet -10 dB).
- 한 단어나 타격음 하나를 향해 차오르는 소리: 그 대사를 따로 Mixer 트랙이나 리전에 두고 Reverse Reverb 이펙트를 Swell 1.5~3초, 긴 **Decay** 값(3~6초)으로 걸면 길고 고르게 차오릅니다.

## 제한 사항 {#limitations}

- 실시간 재생에서는 이펙트가 소리를 먼저 들어야 그 앞에 스웰을 만들 수 있습니다. 그래서 들리는 소리가 스웰 길이만큼(**Swell** 값, 리버브 전체가 그보다 짧으면 리버브 길이만큼, 최대 3초) 늦어집니다. 재생 헤드는 지금 들리는 위치를 가리키고, Mixer 노드는 트랙들의 싱크를 맞춰 둡니다. 실행에는 이런 지연이 없습니다.
- 오디오 맨 처음에 있는 소리 앞에는 스웰이 생기지 않습니다. 타임라인 길이는 그대로이고, 0초 앞에는 아무것도 더해지지 않습니다. **Extend** 옵션도 없으므로 오디오 뒤에도 아무것도 더해지지 않습니다.
- 모노 트랙에는 모노 스웰이 걸립니다. **Stereo** 설정은 스테레오 트랙이 있어야 적용됩니다.
- 방 설정이나 **Swell** 값을 바꿀 때마다 방의 리버브를 다시 계산합니다(실시간 재생에서는 슬라이더를 멈추고 150 ms 뒤). **Wet**, **Dry**, **Low Cut** 값은 바로 바뀝니다.
