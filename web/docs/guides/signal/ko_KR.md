# Signal {#signal}

Signal 이펙트는 전송 자체를 망가뜨립니다. 목소리가 끊기고, 커졌다 작아졌다 하고, 패킷이 빠지고, 디지털 글리치로 더듬거리고, 아예 사라지거나, 라디오 주파수를 맞출 때처럼 잡음 속에서 서서히 들려옵니다.

**FX Loader - NexusTools** 노드에서 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Signal** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. Transmission 프리셋과 여러 Device 프리셋이 이미 이 이펙트를 씁니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue)). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있으며, 컨트롤을 움직이는 동안 바로 들립니다. FX 탭에서 이 이펙트 줄의 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 수신 상태가 나쁜 라디오나 전화 통화: 짧은 끊김, 느린 페이딩, 패킷 손실.
- 디지털 오류: 더듬거림과 바삭거리는 글리치, 뚝뚝 끊기는 화상 통화.
- 이야기의 결정적인 순간: 정해진 시점에 신호가 끊기거나, 라디오 주파수를 맞추면서 잡음 속에서 목소리가 떠오릅니다.
- 기기 특유의 잘린 저역과 고역, 디스토션, 로파이 색깔: [Device](#doc/guides/device) 이펙트를 사용하세요. 스태틱, 히스, 험: [Noise](#doc/guides/noise) 이펙트. 송신 끝의 스퀠치와 로저 비프: [Radio Events](#doc/guides/radio_events) 이펙트.

## 설정 {#settings}

- **Profile**: **Default**에 이어, 기본 제공 프리셋에서 Signal이 쓰는 설정이 해당 프리셋 이름으로 표시되고(CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필 이름 뒤에 "· Modified"가 붙습니다. **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고.
- **Type**(기본값 Dropout): 전송에 어떤 문제가 생길지 고릅니다. 고른 Type이 쓰지 않는 컨트롤은 회색으로 비활성화됩니다(값은 그대로 유지됩니다).
- **Dropout**(Rate, Length, Depth, Seed): 소리가 무작위로 잠깐씩 뚝 떨어집니다. 평균적으로 초당 **Rate** 값만큼 끊기며, 한 번 끊길 때마다 **Length** 길이 동안 **Depth** 값만큼 레벨이 떨어집니다.
- **Fading**(Rate, Depth, Seed): 멀리 있는 AM 방송이나 단파 방송처럼 레벨이 천천히, 부드럽게 오르내립니다. 초당 **Rate** 값만큼 새 레벨이 정해지며, 각 레벨은 0 dB에서 마이너스 **Depth** 값 사이에서 무작위로 고릅니다.
- **Packet Loss**(Length, Loss, Seed): 휴대전화나 인터넷 통화가 뚝뚝 끊기며 로봇처럼 들리는 현상입니다. 이런 통화는 목소리를 짧은 조각(패킷)으로 나눠 보내는데, 여기서는 한 조각이 **Length** 길이이고 그중 일부가 사라집니다. 사라진 패킷은 바로 앞 패킷을 절반 레벨(6 dB 낮게)로 다시 재생해 메우고, 연달아 사라진 두 번째 패킷은 무음이 됩니다.
- **Glitch**(Rate, Length, Seed): 평균적으로 초당 **Rate** 값만큼, **Length** 길이의 구간이 더듬거립니다. 그 구간의 처음 4분의 1이 거칠고 바삭거리는 질감으로 네 번 반복됩니다.
- **Signal Lost**(At, Seed): **At** 시점 전 0.8초 동안 30 ms 길이의 소리 조각이 점점 더 많이 빠지고, **At** 시점부터 끝까지는 아무 소리도 나지 않습니다.
- **Radio Tuning**(At, Noise, Seed): 처음에는 목소리가 얇고(700 Hz~2.2 kHz만 남음), **Noise** 레벨의 스태틱과 음높이가 미끄러지듯 내려가는 휘슬 밑에 묻혀 있습니다. 소리가 부드럽게 맑아져 **At** 시점에 완전히 깨끗해집니다. 잡음과 휘파람 소리는 [Noise](#doc/guides/noise#limitations)처럼 스트립의 리전을 따릅니다.
- **Rate**(초당 0.05~10, 기본값 0.5/s, Dropout, Fading, Glitch): 얼마나 자주 일어나는지 정합니다. **높이면**: 끊김이나 글리치가 더 잦아지고, 페이딩이 더 빠르고 불안정해집니다. **낮추면**: 드물게 일어나고, 느리게 흘러갑니다.
- **Length**(5~1000 ms, 기본값 80 ms, Dropout, Packet Loss, Glitch): 끊김 하나, 패킷 하나, 글리치 하나의 길이입니다. 음성 패킷은 보통 20 ms이고, 50~200 ms면 빈 구멍이나 더듬거림이 확실히 들립니다.
- **Depth**(0~90 dB, 기본값 60 dB, Dropout, Fading): 레벨이 얼마나 떨어지는지 정합니다. 60 dB 이상이면 소리가 사라집니다. 3~6 dB는 부드러운 흔들림, 12~20 dB는 확실히 불안정한 신호입니다.
- **Loss**(0~50 %, 기본값 5 %, Packet Loss 전용): 사라지는 패킷의 비율입니다. 패킷 하나가 사라지면 다음 패킷도 사라지는 경우가 많아서, 실제로는 조금 더 많이 사라집니다(5 %에서 약 7 %, 10 %에서 약 14 %). 1~3 %는 가끔 멈칫하는 정도, 10 % 이상은 통화가 뚝뚝 끊기는 정도입니다.
- **At**(0~600초, 기본값 3.5초, Signal Lost, Radio Tuning): 신호가 사라지는 시점, 또는 라디오 주파수가 맞춰지는 시점으로, 스트립 타임라인의 시작부터 초 단위로 셉니다.
- **Noise**(-60 dB에서 0 dB까지, 기본값 -20 dB, Radio Tuning 전용): 휘슬과 스태틱의 레벨입니다. **낮추면**: 목소리가 더 일찍, 더 깨끗하게 들립니다.
- **Seed**(0~9999, 기본값 1, 모든 Type): 어떤 무작위 패턴을 재생할지 정합니다. 끊김이 생기는 위치, 사라지는 패킷, 페이딩 곡선, 스태틱이 달라집니다. 같은 Seed는 언제나 정확히 같은 패턴을 내고, 다른 Seed는 똑같이 무작위인 다른 패턴을 냅니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 얼마나 많은 부분이 영향을 받는지는 Rate와 Length가 함께 정합니다. Dropout과 Glitch는 전체 시간의 약 Rate × Length만큼을 건드립니다(0.5/s × 80 ms = 전체 시간의 4 %). Rate × Length가 1에 이르면 모든 구간이 영향을 받습니다.
- Dropout과 Signal Lost는 시작과 끝에서 3 ms에 걸쳐 페이드되므로 클릭 소리가 나지 않습니다. Packet Loss와 Glitch는 즉시 바뀌므로, 실제 디지털 오류처럼 경계에서 클릭 소리가 날 수 있습니다.
- Packet Loss는 바로 앞의 소리를 반복합니다. 길게 끄는 모음에서는 매끄럽게, 일반적인 말소리에서는 로봇처럼 들립니다.
- 끊긴 구멍이 기기 소리까지 잘라 내도록 Signal 이펙트를 [Device](#doc/guides/device) 이펙트 뒤에 두고, 끊긴 구멍 속에서도 스태틱이 계속 들려야 한다면 [Noise](#doc/guides/noise) 이펙트 앞에 두세요(Bad Reception 프리셋: Device, Signal 두 개, 그다음 Noise).
- Signal 이펙트는 여러 개를 겹쳐 쓸 수 있습니다(Fading + Dropout). Type과 Seed가 같은 두 개는 같은 순간에 작동하므로, Seed를 서로 다르게 설정하세요.

## 영상 연출 활용 {#cinematic-uses}

- 멀리서 들려오는 라디오: **Signal Fading** 프로필(Fading, 0.35/s, 18 dB). 은은하게 흔들리게 하려면 **AM Radio** 프로필(0.25/s, 3 dB).
- 수신 범위 끝자락의 무전기: **Bad Reception** 프로필(Fading 12 dB)과 **Bad Reception 2** 프로필(Dropout, 60 ms, 40 dB)을 함께 씁니다.
- 뚝뚝 끊기는 화상 통화나 휴대전화 통화: **Packet Loss** 프로필(20 ms, 12 %). 가끔 멈칫하는 정도라면 **Mobile Phone** 프로필(3 %).
- 손상된 전송: **Digital Glitch** 프로필(1.5/s, 140 ms).
- 결정적인 순간에 끊기는 신호: **Signal Lost** 프로필(At 3.2초)에, 끊긴 뒤에도 계속되는 [Noise](#doc/guides/noise) 이펙트의 스태틱을 더합니다.
- 다이얼을 돌리다 잡히는 목소리: **Radio Tuning** 프로필(At 1.8초).

## 제한 사항 {#limitations}

- 전송이 실패할 때 들리는 소리를 흉내 낼 뿐, 실제 네트워크나 실제 전화 코덱을 시뮬레이션하지는 않습니다.
- 패턴은 재생을 시작한 지점이 아니라 스트립이 처리하는 오디오의 시작(타임라인)부터 셉니다. 그래서 실행할 때마다, Continue할 때마다, 실시간 재생 중 다른 지점으로 이동할 때마다 같은 순간에 같은 결과가 나옵니다.
- 지연도, 꼬리(여운)도 더하지 않습니다. 실시간으로 들은 소리와 실행 결과가 같습니다.
