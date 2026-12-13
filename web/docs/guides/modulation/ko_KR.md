# Modulation {#modulation}

Modulation 이펙트는 소리를 천천히, 규칙적으로 되풀이해 바꾸면서 소리에 움직임을 줍니다. 목소리를 두툼하게 만드는 코러스, 플랜저의 일렁이는 스윕, 음높이가 떨리는 비브라토, 레벨이 출렁이는 트레몰로, 로봇이나 외계인처럼 웅웅거리는 링 모듈레이터, 그리고 오래된 테이프와 레코드판의 고르지 않은 회전 속도입니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Modulation** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 가운데 이 이펙트가 이미 들어 있는 것이 많습니다([영상 연출 활용](#cinematic-uses), [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이 이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 더 두툼하거나, 두 겹으로 겹치거나, 몽환적인 목소리: **Chorus** 타입.
- 느리게 '쉬익' 하고 일렁이는 스윕, "제트기" 같거나 안드로이드 같은 색깔: **Delay** 값을 짧게 한 **Flanger** 타입.
- 흔들리는 목소리(물속, 술에 취했거나 몸이 아플 때, 외계인): **Vibrato** 타입.
- 레벨이 쿵쿵 출렁이는 소리(끊어질 듯한 신호, 헬리콥터 같은 맥동): **Tremolo** 타입.
- 로봇, 달렉, 외계인, 금속성 목소리: **Ring** 타입.
- 낡은 테이프, 축음기, 레코드판의 고르지 않은 회전 속도: **Wow / Flutter** 타입.
- 음높이를 일정하게 바꾸는 용도가 아닙니다. 그것은 [Pitch Shift](#doc/guides/pitch_shift) 이펙트가 합니다. 반복음 용도도 아닙니다. 그것은 [Echo](#doc/guides/echo) 이펙트가 합니다. 스테레오 트랙을 넓히는 용도도 아닙니다. 그것은 [Stereo Width](#doc/guides/stereo_width) 이펙트가 합니다.

## 설정 {#settings}

- **Profile**: **Default**에 이어 이 이펙트를 쓰는 카탈로그 프리셋 이름의 프로필(아래 표)이 표시되고, 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고, **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type**(기본값 **Chorus**): 모듈레이션의 종류입니다. 고른 Type이 쓰지 않는 컨트롤은 회색으로 비활성화됩니다(값은 그대로 유지됩니다).
  - **Chorus**: 소리의 복사본 1~4개를 만들어, 저마다 천천히 변하는 만큼 살짝 늦게 재생하고 원래 소리와 섞습니다. 여러 사람이 동시에 말하는 것처럼 더 두툼하고 넓게 들립니다.
  - **Flanger**: 몇 밀리초씩 변하며 늦춰지는 복사본 하나를 원래 소리와 섞습니다. 속이 빈 듯 일렁이는 '쉬익' 소리가 납니다.
  - **Vibrato**: 복사본만 들리고, 그 지연 시간이 움직입니다. 음높이가 위아래로 떨립니다.
  - **Tremolo**: 레벨이 규칙적으로 내려갔다 올라옵니다.
  - **Ring**: 링 모듈레이터입니다. 소리에 **Freq** 주파수의 일정한 톤을 곱해서, 목소리의 모든 주파수를 Freq 값만큼 위아래로 옮깁니다. 목소리의 자연스러운 화음 구조가 무너져 금속성의 로봇 같은 소리가 됩니다.
  - **Wow / Flutter**: 낡은 테이프나 레코드판의 회전 속도 흔들림입니다. 느린 흔들림(와우, 초당 0.55번)에 더 빠르고 작은 흔들림(플러터, 초당 6.5번, 깊이의 15 %)을 더하며, 복사본만 들립니다.
- **Rate**(0.05~20 Hz, 1 Hz까지는 0.01 Hz 단위, 그 위로는 0.1 Hz 단위, 기본값 0.8 Hz, Chorus, Flanger, Vibrato, Tremolo): 모듈레이션의 속도로, 초당 주기 수입니다. **느리게 하면**(0.1~1 Hz): 부드럽게 떠다니는 움직임이 됩니다. **빠르게 하면**(5~10 Hz): 신경질적으로 떨리거나 파르르 흔들립니다.
- **Depth**(0~20 ms, 0.1 ms 단위, 기본값 3 ms, Chorus, Flanger, Vibrato, Wow / Flutter): 복사본의 지연 시간이 움직이는 폭입니다. **늘리면**: 음높이가 더 크게 흔들리고 스윕이 넓어집니다. 코러스는 1~5 ms, 비브라토는 0.3~2 ms, 테이프와 레코드판은 0.15~1.2 ms가 알맞습니다.
- **Depth**(0~100 %, 기본값 50 %, Tremolo): 레벨이 얼마나 깊이 내려가는지 정합니다. **100 %**: 주기마다 무음까지 내려갑니다. **줄이면**: 부드럽게 출렁입니다.
- **Delay**(0.1~50 ms, 0.1 ms 단위, 기본값 18 ms, Chorus, Flanger): **Depth** 값으로 움직이기 전에 복사본이 늦춰지는 기본 시간입니다. 코러스는 15~30 ms, 플랜저는 0.5~5 ms입니다(기본값 18 ms는 코러스용 값이므로, 플랜저로 쓰려면 낮추세요).
- **Voices**(1~4, 기본값 2, Chorus): 복사본의 수입니다. **늘리면**: 더 두툼한 합창처럼 들립니다. 각 복사본의 움직임은 한 주기 안에 고르게 나뉘어 배치됩니다.
- **Freq**(1~2000 Hz, 기본값 60 Hz, Ring): 링 모듈레이터의 톤입니다. **낮추면**(30~60 Hz): 웅웅거리는 로봇이 됩니다. **높이면**(200~500 Hz): 금속성의 외계인 같은 소리가 되고, 말을 알아듣기 어려워집니다. 약 10 Hz 아래에서는 오히려 빠른 트레몰로처럼 들립니다.
- **Mix**(0~100 %, 기본값 40 %, Chorus, Flanger, Ring): 원래 소리에 섞이는 모듈레이션된 소리의 양입니다. **0 %**: 원래 소리만 들립니다. **100 %**: 모듈레이션된 소리만 들립니다. Vibrato, Tremolo, Wow / Flutter 타입은 언제나 100 % 적용됩니다.

| 프로필 | Type | 설정 |
|---|---|---|
| Default | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1.2 ms |
| Underwater | Vibrato | Rate 0.3 Hz, Depth 1.5 ms |
| Ghost | Chorus | Rate 0.8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0.25 Hz, Depth 1 ms, Delay 1.5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0.4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0.8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0.4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0.8 ms |
| Hallucination | Vibrato | Rate 0.9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0.3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0.3 ms |
| Early Talkies | Wow / Flutter | Depth 0.5 ms |
| Analog Tape | Wow / Flutter | Depth 0.25 ms |
| Vinyl | Wow / Flutter | Depth 0.15 ms |

## 설정 간의 관계 {#how-the-settings-work-together}

- 고른 Type 때문에 숨겨진 컨트롤도 값은 그대로 갖고 있습니다. **Type** 설정을 되돌리면 그 값이 그대로 돌아옵니다.
- Chorus, Flanger, Vibrato, Wow / Flutter 타입에서는 음높이 흔들림이 **Depth** 값과 **Rate** 값이 클수록 함께 커집니다. Rate 값이 빠르면 Depth 값을 작게 해야 하고(**Alien 2** 프로필: 7 Hz, 0.4 ms), 느리면 더 크게 해도 됩니다(**Underwater** 프로필: 0.3 Hz, 1.5 ms).
- **Delay** 값이 Chorus 타입과 Flanger 타입의 성격을 정합니다. 1 ms 안팎이면 일렁이는 플랜저, 약 15 ms부터는 따로 들리는 목소리(코러스, 두 겹으로 겹친 목소리)가 됩니다.
- **Wow / Flutter** 타입에는 Rate 설정이 없습니다. 두 가지 흔들림 속도가 고정되어 있고, 테이프가 얼마나 낡게 들릴지는 **Depth** 값 하나로 정합니다. **Ring** 타입에도 Rate 설정이 없으며, **Freq** 값이 유일한 속도입니다.
- 스테레오 트랙에서 Chorus 타입과 Flanger 타입은 오른쪽 채널을 왼쪽보다 4분의 1 주기 앞서 움직여, 더 넓게 움직이는 스테레오 이미지를 만듭니다. Vibrato, Tremolo, Ring, Wow / Flutter 타입은 두 채널에서 똑같습니다.
- 움직임은 타임라인을 기준으로 합니다. 그래서 실행할 때마다, Continue 뒤에도, 실시간 재생 중 다른 지점으로 이동한 뒤에도 똑같습니다.

## 영상 연출 활용 {#cinematic-uses}

- 오래된 녹음: **Gramophone**(**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape**, **Vinyl**(**Processing**) 프리셋은 **Wow / Flutter** 타입을 1.2 ms(낡은 축음기)부터 0.15 ms(상태 좋은 레코드판)까지 쓰고, 노이즈와 [Device](#doc/guides/device) 또는 [Tone](#doc/guides/tone) 이펙트를 함께 씁니다. **Memory**(**Creative**: 0.8 ms)는 기억 속 목소리에 같은 불안정함을 줍니다.
- 로봇과 괴물: **Robot**(Ring 50 Hz, Mix 80 %, 그 뒤 짧은 [Echo](#doc/guides/echo)), **Cyborg**(Ring 55 Hz), **Monster**(음높이를 내리는 [Pitch Shift](#doc/guides/pitch_shift) 뒤에 Ring 35 Hz, Mix 30 %), **Alien**(음높이를 올리는 피치 시프트 뒤에 380 Hz 링 모듈레이터와 빠른 비브라토), **Android**(느린 플랜저, Delay 1.5 ms).
- 꿈과 초자연: **Ghost**, **Dream**(느린 코러스, Mix 50 %), **Telepathy**(목소리 3개), **Hallucination**(비브라토), **Inner Voice**(희미한 코러스, Mix 15 %).
- **Double Voice**(**Creative**): 25 ms 늦게 천천히 움직이는 코러스 목소리 하나에 몇 센트의 피치 시프트를 더합니다. 같은 배우가 두 번 말하는 것처럼 들립니다.
- **Underwater**(**Space**): 어두운 방의 울림 뒤에 느린 비브라토를 겁니다.

## 제한 사항 {#limitations}

- **Flanger** 타입에는 피드백이 없습니다. 부드러운 스윕일 뿐, 하드웨어 플랜저처럼 강하게 공명하는 "제트기" 소리는 나지 않습니다.
- **Mix** 값이 100 %인 **Ring** 타입은 원래 목소리를 전혀 남기지 않고, 주파수를 옮긴 복사본만 남깁니다. 원래 소리와 섞어 쓰세요(기본 제공 프로필은 25~80 %를 씁니다).
- 움직임은 언제나 매끄럽고 규칙적인 파형(사인파)입니다. 다른 모양, 템포 맞춤, 무작위 움직임은 없습니다. 코러스의 각 목소리는 주기 안의 위치만 다릅니다.
- Vibrato 타입과 Wow / Flutter 타입은 소리를 조금 늦춥니다(Vibrato는 최소 0.5 ms, Wow / Flutter는 약 2 ms 이상). 그것만 들으면 알아챌 수 없지만, 처리하지 않은 같은 목소리를 다른 트랙에 섞으면 티가 납니다.
- **Extend** 옵션은 없습니다. 오디오 끝을 넘어가는 몇 밀리초는 10 ms 페이드와 함께 잘립니다.
- 실시간 재생과 실행의 소리는 같습니다.
