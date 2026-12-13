# Device {#device}

Device 이펙트는 소리가 스피커나 기계에서 흘러나오는 것처럼 만듭니다. 무전기, 전화, 메가폰, TV, 노트북, 축음기 같은 기기입니다. 기기가 재생할 수 있는 대역만 남기고(깊은 저음과 높은 고음은 잘라 냄), 케이스가 울리는 소리, 기기 자체의 컴프레션과 디스토션을 더하며, 원하면 디지털 열화도 더합니다. 영화 사운드 편집자들은 이런 처리를 "futz" 처리라고 부릅니다.

**FX Loader - NexusTools** 노드에서 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Device** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. Device 프리셋과 그 밖의 많은 프리셋이 이 이펙트를 바탕으로 합니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue)). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있으며, 컨트롤을 움직이는 동안 바로 들립니다. FX 탭에서 이 이펙트 줄의 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 장면 속 전화, 라디오, 인터폰, 장내 방송(PA), TV를 통해 들리는 목소리.
- 로파이 또는 디지털 질감: 샘플레이트나 비트 심도 낮추기, 전화 회선식 부호화, 하드 클리핑.
- 개성 있는 캐릭터(로봇, 안드로이드, 회상): Creative 프리셋이 이 이펙트를 가볍게 씁니다.
- 회선의 지직거림, 험, 크래클: [Noise](#doc/guides/noise) 이펙트를 더하세요. 끊김, 페이딩, 패킷 손실: [Signal](#doc/guides/signal) 이펙트를 더하세요. 무전기 송신 버튼의 딸깍 소리와 로저 비프(송신 끝을 알리는 삑 소리): [Radio Events](#doc/guides/radio_events) 이펙트.
- 벽이나 문 너머의 목소리: [Perspective](#doc/guides/perspective) 이펙트를 사용하세요. 간단한 톤 보정: [Tone](#doc/guides/tone) 이펙트. 따뜻한 새추레이션만 필요할 때: [Saturation / Distortion](#doc/guides/saturation) 이펙트.

## 설정 {#settings}

Mixer와 Voice Changer의 FX 영역에서 **Simple**은 핵심 설정(**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**)만, **Advanced**는 모든 설정을 표시합니다. 숨겨진 설정도 값이 그대로 유지되고 계속 적용됩니다([FX 컨트롤](#doc/nodes/NexusTools_Mixer#fx-controls) 참고).

- **Profile**: **Default**에 이어, 기본 제공 프리셋에서 Device가 쓰는 설정이 해당 프리셋 이름으로 표시되고(Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... 모두 35개), 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필 이름 뒤에 "· Modified"가 붙습니다. **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고.
- **Mono**(Off / On, 기본값 Off): 스피커 하나에서 나오는 것처럼 두 채널을 하나로 합칩니다. 스테레오 트랙은 스테레오로 남고, 두 채널에 같은 소리가 들어갑니다. 한쪽으로 패닝된 소리는 6 dB 작아집니다.
- **Low Cut**(Off, 1 Hz~2 kHz, 기본값 300 Hz): 기기가 낼 수 있는 가장 낮은 주파수로, 그보다 낮은 소리는 잘려 나갑니다. **높이면**: 더 작고 얇은 기기가 됩니다(작은 스피커는 300~600 Hz 부근부터 소리를 냅니다). **낮추면**: 더 큰 기기가 됩니다.
- **High Cut**(Off, 1 Hz~20 kHz, 기본값 3.4 kHz): 기기가 낼 수 있는 가장 높은 주파수로, 그보다 높은 소리는 잘려 나갑니다. **낮추면**: 더 둔하고 먹먹해집니다(전화는 약 3~3.4 kHz, AM 라디오는 4.5 kHz에서 끝납니다). **높이면**: 더 또렷하고 현대적인 소리가 됩니다.
- **Slope**(12 dB/oct 또는 24 dB/oct, 기본값 24 dB/oct, Low Cut이나 High Cut이 켜져 있을 때만 활성): 잘라 낸 주파수 바깥에서 소리가 얼마나 가파르게 줄어드는지 정합니다(옥타브당 dB). 24 dB/oct는 더 가파르고 실제 작은 스피커에 더 가깝게 들리며, 12 dB/oct는 더 완만합니다.
- **Res. Freq**(Resonance frequency, 공진 주파수, Off, 1 Hz~8 kHz, 기본값 1.5 kHz)와 **Res. Gain**(Resonance gain, 공진 게인, -12 dB에서 +18 dB까지, 기본값 +3 dB, Res. Freq가 켜져 있을 때 활성): 스피커나 케이스가 울리는 주파수와 그 세기입니다. **게인을 높이면**: 더 코맹맹이 같고 비음 섞인, 상자 같은 소리가 됩니다. 1 kHz 부근은 "종이 상자" 같은 콧소리, 2~3 kHz는 딱딱하고 귀를 찌르는 무전기 소리입니다.
- **Res. 2 Freq** / **Res. 2 Gain**(Off, 1 Hz~8 kHz / -12 dB에서 +18 dB까지, 기본값 Off / 0 dB, 게인은 Res. 2 Freq가 켜져 있을 때 활성): 더 복잡한 케이스를 위한 두 번째 공진입니다.
- **Res. Q**(0.3~10, 기본값 2, 공진이 하나라도 켜져 있을 때 활성): 공진의 폭을 정하며, 두 공진에 함께 적용됩니다. **높이면**: 좁고 쨍하게 울리는 피크가 됩니다. **낮추면**: 넓게 물드는 착색이 됩니다.
- **Squash**(0~100 %, 기본값 40 %): 기기 자체의 컴프레션입니다(라디오의 자동 게인, 전화의 음성 처리). **높이면**: 크게 말한 단어와 작게 말한 단어의 레벨 차이가 줄어들고, 소리가 더 촘촘해지며 다소 작아집니다. 0 %: 적용 안 함.
- **Drive**(0~24 dB, 기본값 4 dB): 앰프나 스피커의 디스토션입니다. **높이면**: 더 거칠고 깨지며, 소리도 커집니다. 0 dB: 적용 안 함.
- **Clip**(Off, -40 dB에서 -0.5 dB까지, 기본값 Off): 이 레벨을 넘는 피크를 모두 납작하게 잘라 냅니다(하드 클리핑). **낮추면**: 더 거칠고 지글거리는 과부하 소리가 되며, 피크는 작아집니다. -6 dB는 한계까지 소리치는 메가폰, -18 dB는 심하게 과부하된 회선입니다.
- **Rate**(Off, 2~48 kHz, 기본값 Off): 디지털 기기의 샘플레이트, 즉 1초에 소리를 몇 번 측정하는지입니다. **낮추면**: 고역이 줄고, 원래 소리에 없던 음들이 만드는 자글자글한 금속성 질감이 생깁니다(에일리어싱, 전형적인 "디지털" 소리). 16 kHz는 요즘 휴대전화 통화, 8 kHz는 오래된 디지털 무전기나 전화 회선입니다.
- **Bits**(Off, 1~16비트, 기본값 Off): 비트 심도, 즉 측정한 레벨 하나하나를 얼마나 세밀하게 저장하는지입니다(16비트가 CD 음질). **낮추면**: 특히 조용한 부분에서 거친 질감과 노이즈가 늘어납니다. 8비트 이하는 확실히 뭉개진 소리가 됩니다.
- **µ-law**(Off / On, 기본값 Off): 디지털 전화 회선의 8비트 부호화 방식(µ-law, G.711 표준)입니다. 목소리를 따라다니는 가벼운 입자감이 생기며, Bits를 8로 낮췄을 때보다 조용한 부분의 디테일이 더 많이 남습니다.
- **Output**(-24 dB에서 +24 dB까지, 기본값 0 dB): 기기 처리 뒤에 거는 게인으로, 레벨을 맞출 때 씁니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 처리 순서는 고정입니다. Mono, Low Cut / High Cut, 두 공진, Squash, Drive, Clip, Rate, µ-law, Bits, 마지막으로 Output 순입니다.
- 대역을 자르는 처리가 디스토션보다 먼저 옵니다. 실제 작은 스피커처럼, Drive와 Clip은 이미 얇아진 소리를 일그러뜨립니다.
- Squash가 Drive보다 먼저 옵니다. 레벨을 고르게 맞춰 두므로, 큰 단어와 작은 단어에서 디스토션이 거의 같게 유지됩니다.
- Squash는 줄어든 레벨을 다시 올리지 않고, Drive는 레벨을 바꿉니다. 기본 제공 프리셋처럼(마지막 이펙트가 Gain입니다) **Output** 값이나 뒤에 둔 [Gain](#doc/guides/gain) 이펙트로 보정하세요.
- Rate는 낮춘 샘플레이트의 약 45 %보다 높은 소리도 모두 없앱니다. Rate를 설정했다면 High Cut은 그보다 낮을 때만 효과가 있습니다.
- Mono가 Off, 두 컷과 두 공진이 Off, Squash, Drive, Clip, Rate, Bits가 Off 또는 0, µ-law가 Off이면 소리는 바뀌지 않습니다.

## 영상 연출 활용 {#cinematic-uses}

- 무전기: **Walkie-Talkie** 프로필(Mono, 500 Hz~3 kHz, 2.3 kHz와 1 kHz의 공진, Squash 60 %, Drive 10 dB)에, 딸깍 소리와 스퀠치(송신이 끝날 때 나는 짧은 잡음)를 위한 [Radio Events](#doc/guides/radio_events) 이펙트를 더합니다.
- 유선 전화 통화: **Vintage Telephone** 프로필(400 Hz~3 kHz, 공진 두 개, Drive 10 dB). 디지털 회선이라면 **Codec Degradation** 프로필(200 Hz~3.6 kHz, Rate 8 kHz, µ-law).
- 휴대전화: **Mobile Phone** 프로필(100 Hz~7 kHz, Rate 16 kHz)에 [Signal](#doc/guides/signal) 이펙트의 Packet Loss를 더합니다.
- 메가폰: **Megaphone** 프로필(600 Hz~4.5 kHz, 강한 공진, Drive 16 dB, Clip -6 dB) 뒤에 넓은 [Space](#doc/guides/space) 이펙트를 둡니다.
- 오래된 라디오: **AM Radio** 프로필(120 Hz~4.5 kHz, Squash 70 %)에 [Noise](#doc/guides/noise) 이펙트의 Static과 Signal 이펙트의 가벼운 Fading을 더합니다.
- 디지털 로봇: **Android** 프로필(Rate 16 kHz, Bits 10) 또는 **Cyborg** 프로필(Bits 8, Drive 4 dB).

## 제한 사항 {#limitations}

- 기기의 소리를 흉내 낼 뿐, 실제 전화 코덱(디지털 회선이 쓰는 부호화 방식)이나 실제 스피커를 녹음한 소리를 재현하지는 않습니다.
- Rate가 만드는 자글자글한 질감은 의도된 것입니다. 깨끗한 컨버터처럼 샘플레이트를 낮추기 전에 고역을 걸러 내지 않습니다.
- 지연도, 꼬리(여운)도 더하지 않습니다. 실시간으로 들은 소리와 실행 결과가 같습니다.
