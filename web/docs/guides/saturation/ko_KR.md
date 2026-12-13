# Saturation / Distortion {#saturation-distortion}

Saturation / Distortion 이펙트는 소리 파형의 피크를 둥글게 깎습니다. 이때 새로운 배음(원래 소리와 관련된 더 높은 음, 아날로그 장비가
주는 "색깔")이 생깁니다. **Drive** 값이 낮으면 은은한 따뜻함과 밀도가, Drive 값이 높으면 확실하게 찌그러진 공격적인 소리가 납니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고)
**Saturation / Distortion** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 중 몇 가지에 이미 들어
있습니다([영상 연출 활용](#cinematic-uses) 섹션과 [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의
**FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이
이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역
탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 얇거나 너무 깨끗하게 들리는 목소리: Drive를 조금만 걸어도 따뜻함, 밀도, 존재감이 더해집니다(아날로그 "테이프" 같은 색깔).
- 괴물, 악마, 로봇 목소리: Drive를 높이면 거칠고 공격적인 소리가 되며, 흔히 피치 시프트 뒤에 씁니다.
- 다른 소리를 뚫고 나와야 하는 방송이나 트레일러 목소리: Drive를 몇 dB 걸고 Mix 값으로 원래 소리와 섞습니다.
- 특정 기기(라디오, 전화, 메가폰)의 소리를 내는 용도가 아닙니다. 그것은 [Device](#doc/guides/device) 이펙트가 합니다. 소리를 키우는
  용도도 아닙니다. [Gain](#doc/guides/gain) 이펙트를 사용하세요.

## 설정 {#settings}

![Mixer 스트립 FX 영역의 Saturation / Distortion 탭, Balanced 프로필](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**: 기본 제공 프로필 **Light**, **Balanced**(기본값), **Heavy**에 이어 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면
  "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고,
  **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive**(0~24 dB, 0.5 dB 단위, 기본값 6 dB): 소리를 새추레이션에 얼마나 세게 밀어 넣을지 정합니다. **0 dB**에서는 아무것도 바뀌지
  않습니다. **높이면**: 배음이 늘고 조용한 부분이 커져 소리가 꽉 차다가, 결국 확실한 디스토션이 됩니다. **낮추면**: 은은한 따뜻함만
  남습니다. 2~6 dB는 색깔을 더하고, 10 dB 이상은 소리를 찌그러뜨립니다.
- **Mix**(0~100 %, 1 % 단위, 기본값 100 %): 새추레이션된 소리를 원래 소리와 섞어 얼마나 들려줄지 정합니다. **0 %**는 원래 소리입니다.
  **낮추면**: 원래 소리는 또렷하게 남고, 새추레이션이 그 밑에서 바디를 더합니다(병렬 새추레이션이라고 합니다).
- **Output**(-24 dB에서 +12 dB까지, 0.5 dB 단위, 기본값 0 dB): Mix 다음, 맨 마지막에 거는 게인입니다. 레벨은 자동으로 보정되지 않으며,
  Drive는 조용한 부분을 키웁니다. Drive 6 dB에서 약 +2 dB, Drive 24 dB에서는 거의 Drive 값만큼 커집니다. Output 값을 그만큼 낮추면,
  이펙트를 **ON** / **OFF**로 전환할 때 음량이 아니라 색깔을 비교할 수 있습니다.

| Profile | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## 설정 간의 관계 {#how-the-settings-work-together}

- Mix를 낮추고 Drive를 높이면, 단어는 또렷하게 유지하면서 그 밑에 거친 질감을 더할 수 있습니다.
- 들어오는 소리가 중요합니다. 입력이 클수록 더 많이 새추레이션됩니다. 앞에 [Compressor](#doc/guides/compressor) 이펙트를 두면 색깔이
  더 일정해집니다.
- Drive 0 dB 또는 Mix 0 %이고 Output 0 dB이면, 오디오가 원래 그대로 나옵니다.

## 영상 연출 활용 {#cinematic-uses}

- **Creative**: **Demon**(8 dB)과 **Monster**(12 dB) 프리셋은 피치 시프트 뒤에서 소리를 찌그러뜨립니다. **Demon in Cathedral**
  프리셋(**Combination**)은 그 뒤에 넓은 공간을 더합니다.
- **Processing**: **Advertising**(3 dB), **Movie Trailer**(5 dB, Mix 60 %), **Radio Announcer**(2 dB, Mix 50 %) 프리셋은 컴프레션된
  목소리에 밀도를 더합니다. **Analog Tape** 프리셋(5 dB, Mix 80 %)은 테이프 색깔을 내기 위해 체인을 이 이펙트로 시작합니다.
- 낡은 확성기나 분노에 찬 목소리: **Heavy** 프로필(16 dB, Output -3 dB).

## 제한 사항 {#limitations}

- Output이 0 dB이면 풀 스케일(0 dBFS, 디지털 오디오가 담을 수 있는 가장 높은 레벨)의 샘플은 풀 스케일 그대로 남습니다. 곡선이 피크를
  둥글게 깎을 뿐, 더 높이 밀어 올리지는 않습니다.
- 파형의 위쪽 절반과 아래쪽 절반에 똑같이 적용되는 부드러운 곡선 하나뿐입니다. 톤 컨트롤도, 디스토션 종류 선택도 없습니다. 결과는 뒤에
  [Tone](#doc/guides/tone) 이펙트를 두어 다듬으세요.
- 가장 강한 설정을 밝은 소리에 쓰면, 원래 소리와 관련 없는 거친 음도 생깁니다(이를 막기 위해 내부적으로 더 높은 샘플레이트로 처리하지는
  않습니다). 창의적인 디스토션에는 어울리지만, 마스터링용 은은한 새추레이션에는 맞지 않습니다.
- 지연은 생기지 않으며, 실행 결과는 실시간으로 들은 소리와 같습니다.
