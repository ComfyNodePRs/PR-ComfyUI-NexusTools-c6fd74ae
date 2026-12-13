# Noise {#noise}

Noise 이펙트는 입력 위에 자체 소리를 더합니다. 라디오의 지직거리는 잡음(스태틱), 테이프 히스, 레코드판의 탁탁 튀는 소리(크래클), 전원 험, 휴대전화가 스피커에 일으키는 간섭음, 피드백 하울링, 삐 하는 지속음, 낮게 깔리는 엔진 럼블 같은 소리입니다. 노이즈를 없애지는 않습니다.

**FX Loader - NexusTools** 노드에서 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Noise** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. 기본 제공 프리셋 중 상당수가 이미 이 이펙트를 쓰며, 두세 번 쓰는 경우도 많습니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue)). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있으며, 컨트롤을 움직이는 동안 바로 들립니다. FX 탭에서 이 이펙트 줄의 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 송신 중인 소리나 오래된 매체의 배경: 라디오의 스태틱, 테이프나 FM의 히스, 레코드판이나 오래된 전화 회선의 크래클.
- 전기적인 문제: 전원 험, 스피커 근처에 둔 휴대전화가 내는 지지직 소리, 장내 방송(PA)의 피드백 하울링.
- 인물이 느끼는 주관적인 소리: 폭발 뒤의 이명, 청력 손실을 나타내는 높은 지속음.
- 차량이나 객실 안에 깔리는 배경음: Rumble.
- 녹음에서 노이즈를 없애려면: 대신 [Gate / Expander](#doc/guides/gate_expander) 이펙트를 사용하세요. 끊기거나 사라져 가는 신호: [Signal](#doc/guides/signal) 이펙트. 스퀠치 잡음과 로저 비프: [Radio Events](#doc/guides/radio_events) 이펙트.

## 설정 {#settings}

- **Profile**: **Default**에 이어, 기본 제공 프리셋에서 Noise가 쓰는 설정이 해당 프리셋 이름으로 표시되며, 한 프리셋이 여러 번 쓰면 번호가 붙습니다(CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... 모두 39개). 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필 이름 뒤에 "· Modified"가 붙습니다. **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고.
- **Type**(기본값 Static): 무엇을 더할지 고릅니다. 고른 Type이 쓰지 않는 컨트롤은 회색으로 비활성화됩니다(값은 그대로 유지됩니다).
- **Static**: 라디오 스태틱으로, 300 Hz에서 **Color** 값까지의 대역에서 쏴 하고 흐르는 잡음입니다.
- **Hiss**: 2.5~12 kHz 대역의 밝은 쉬익 소리입니다(테이프, FM, 열려 있는 회선).
- **Crackle**: 무작위로 튀는 탁탁 소리와 팝으로, 초당 **Density** 값만큼 생깁니다(레코드판, 오래된 전화 회선).
- **Hum**: 전원 험으로, **Freq** 주파수의 낮은 음에 그보다 높은 배음 다섯 개가 더해집니다(유럽은 50 Hz, 북미는 60 Hz, 항공기는 400 Hz).
- **Interference**: 구형(GSM) 휴대전화가 근처 스피커에 일으키는 217 Hz의 지지직 소리로, 0.7초 단위로 무작위로 켜졌다 꺼집니다.
- **Feedback**: **Freq** 주파수에서 살짝 흔들리며 울리는 하울링으로, 입력이 **Threshold** 값보다 큰 동안 점점 커집니다.
- **Tone**: **Freq** 주파수의 순음(사인파)으로, 일정하게 유지되거나 서서히 사라집니다(**Fade**). 귀울림, 테스트 톤, TV 라인 휘슬 같은 소리입니다.
- **Rumble**: 20~90 Hz 대역에서 천천히 부풀었다 가라앉는 깊은 웅웅거림입니다(엔진, 객실, 마이크에 부는 바람).
- **Level**(-90 dBFS에서 0 dBFS까지, 기본값 -40 dB): 더해지는 소리의 레벨로, 입력 레벨과 상관없이 정해집니다. dBFS는 디지털 오디오가 담을 수 있는 가장 높은 레벨인 0에서부터 아래로 셉니다. Level은 노이즈의 평균 음량(RMS 레벨)이며, Crackle과 Feedback에서는 피크 레벨입니다. **높이면**: 노이즈가 커집니다. 대사 밑에 까는 노이즈는 보통 -60~-40 dB, 크래클의 피크는 -26~-14 dB입니다.
- **Color**(500 Hz~16 kHz, 기본값 6 kHz, Static 전용): Static의 가장 높은 주파수입니다. **낮추면**: AM 라디오나 싸구려 라디오처럼 더 어둡고 둥근 소리가 됩니다. **높이면**: 더 밝고 거칠어집니다.
- **Freq**(Frequency, 20 Hz~20 kHz, 기본값 50 Hz, Hum, Feedback, Tone): Hum에서는 전원 주파수, Feedback과 Tone에서는 하울링이나 톤의 음높이입니다. 피드백은 보통 2~4 kHz, 이명은 4~8 kHz에 있습니다.
- **Density**(초당 0.1~100, 기본값 10/s, Crackle 전용): 초당 튀는 소리의 수입니다. **낮추면**: 드문드문 튀는 소리. **높이면**: 기름에 튀기듯 촘촘하게 지글거리는 크래클.
- **Follow**(0~100 %, 기본값 0 %, Feedback을 뺀 모든 Type): 입력이 **Threshold** 값보다 클 때만 노이즈가 나게 하는 정도입니다. 0 %: 쉬는 구간까지 항상 납니다. 100 %: 소리 밑에서만 나고 쉬는 구간에서는 조용합니다(송신과 함께 실려 오는 노이즈처럼).
- **Threshold**(-80 dB에서 0 dB까지, 기본값 -45 dB, Feedback일 때나 Follow가 0 %보다 클 때 표시): Follow와 함께 쓰면 소리가 있다고 판단하는 입력 레벨입니다. Feedback에서는 하울링이 시작되는 입력 레벨이며, 그보다 약 12 dB 위에서 Level 값에 다다릅니다. **낮추면**: 더 작게 말한 단어에서도 노이즈가 나거나 하울링이 시작됩니다.
- **Fade**(Off, 0.05~60초, 기본값 Off, Tone 전용): 스트립 타임라인의 시작부터 톤이 서서히 사라집니다. Fade 값만큼 시간이 지나면 약 9 dB 낮아지고, 그 뒤에도 계속 줄어듭니다. Off: 일정하게 유지됩니다.
- **Seed**(0~9999, 기본값 1, Static, Hiss, Crackle, Interference, Rumble): 어떤 무작위 패턴을 재생할지 정합니다(Interference에서는 켜짐/꺼짐 단계에만 적용). 같은 Seed는 언제나 정확히 같은 노이즈를 내고, 다른 Seed는 같은 종류의, 똑같이 무작위인 다른 패턴을 냅니다. Hum, Feedback, Tone은 무작위가 아니므로 Seed가 없습니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- Noise는 입력에 소리를 더할 뿐 입력을 처리하지 않습니다. 입력은 그대로 통과하고, 더해지는 소리는 자체 고정 레벨을 가집니다. 노이즈를 줄이려면 스트립의 페이더가 아니라 **Level** 값을 낮추세요(페이더를 내리면 목소리도 함께 작아집니다).
- 체인 안의 위치가 중요합니다. [Device](#doc/guides/device) 이펙트 뒤에 두면 노이즈가 대역을 그대로 유지해 회선에 낀 잡음처럼 들립니다. Device 이펙트 앞에 두면 목소리와 함께 필터링되고 일그러져, 방 안의 잡음이 마이크에 함께 잡힌 것처럼 들립니다(Aircraft Radio 프리셋은 Rumble을 Device 앞에 둡니다).
- Noise 이펙트는 여러 개를 겹쳐 쓸 수 있습니다(스태틱 + 크래클 + 험). Type과 Seed가 같은 두 개는 정확히 같은 노이즈를 내므로, Seed를 서로 다르게 설정하세요.
- 스테레오 트랙에서 Static, Hiss, Crackle, Rumble은 채널마다 다르게 나고(넓게 퍼지는 노이즈), Hum, Interference, Tone은 두 채널에서 똑같이 납니다.

## 영상 연출 활용 {#cinematic-uses}

- CB 무전: **CB Radio** 프리셋은 [Device](#doc/guides/device) 이펙트 뒤에 Static(-40 dB, Color 4 kHz), Crackle(-24 dB, 6/s), 희미한 1.65 kHz Tone을 겹칩니다.
- 오래된 레코드판: **Vinyl**(Crackle -22 dB)과 **Vinyl 2**(Hiss -60 dB) 프로필. **Gramophone** 프리셋은 더 촘촘한 크래클(14/s, -16 dB)을 씁니다.
- 회의 중 울리는 휴대전화 간섭음: **Interference** 프로필(-36 dB).
- 연설 중 마이크 피드백: **Feedback** 프로필(2.6 kHz, Threshold -35 dB, Level -24 dB). 가장 크게 말한 단어에서 하울링이 생깁니다.
- 폭발 직후: **Tinnitus** 프로필(Tone 6.8 kHz, -28 dB, Fade 4초)에, [Tone](#doc/guides/tone) 이펙트로 먹먹하게 만든 목소리를 더합니다.
- 자동차나 비행기 안: **Car Interior**(-48 dB)나 **Aircraft Cabin**(-40 dB) 프로필처럼 Rumble을 씁니다.
- 오래된 TV: **Vintage TV**(60 Hz Hum)와 **Vintage TV 2**(15.734 kHz Tone, NTSC 브라운관 TV의 라인 휘슬) 프로필.

## 제한 사항 {#limitations}

- 노이즈는 녹음한 것이 아니라 만들어 낸 것입니다. 그럴듯한 질감이지만, 실제 기기를 현장에서 녹음한 소리는 아닙니다.
- Feedback은 합성한 하울링입니다. 입력 레벨을 따라가며 Level 값을 넘지 않으므로, 마이크와 스피커 사이의 실제 하울링처럼 걷잡을 수 없이 커지지는 않습니다.
- 패턴과 Tone의 Fade는 재생을 시작한 지점이 아니라 스트립이 처리하는 오디오의 시작(타임라인)부터 셉니다. 그래서 실행할 때마다, Continue할 때마다, 실시간 재생 중 다른 지점으로 이동할 때마다 같은 순간에 같은 노이즈가 납니다.
- 노이즈는 오디오의 레벨이 아니라 스트립의 리전을 따릅니다. 각 리전 전체(그 안의 무음 포함)에서 재생되고, 리전이 없으면 무음 스트립이라도 전체에서 재생됩니다. 리전 밖과 스트립의 오디오가 끝나는 곳에서 멈추며, 리버브 꼬리는 계속 울립니다. 자체 꼬리나 지연은 더하지 않습니다.
