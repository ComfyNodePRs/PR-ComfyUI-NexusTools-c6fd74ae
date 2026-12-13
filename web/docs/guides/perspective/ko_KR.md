# Perspective {#perspective}

Perspective 이펙트는 소리를 장면 속 어느 위치에 놓습니다. 마이크 바로 앞이나 먼 곳, 문이나 벽이나 유리 너머, 마스크나 헬멧 속, 한쪽 귀에만 들리는 소리, 다가오거나 멀어지거나 옆을 지나가는 소리입니다. 움직이는 음원에는 도플러 효과를 줄 수 있습니다. 지나가는 사이렌처럼, 다가오는 동안에는 음높이가 올라가고 멀어지는 동안에는 내려갑니다. Perspective 이펙트는 거리와 장애물이 실제로 그러하듯 레벨, 고음, 저음, 도착 시간을 바꿉니다. 공간의 울림(리버브)은 더하지 않습니다.

**FX Loader - NexusTools** 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Perspective** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. 이 이펙트를 쓰는 기본 제공 프리셋을 추가해도 됩니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 노드의 트랙이나 Master, 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드의 스트립에 있습니다. 컨트롤을 움직이면 모든 변화가 바로 들립니다. FX 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 화면 밖, 길 건너편, 세트 저 안쪽에 있는 인물: **Distance** 설정을 **Level**, **Air** 설정과 함께 쓰면 소리가 작고 먹먹해져 "더 멀리" 들립니다.
- 옆방, 문이나 창문 너머, 차 밖에서 들리는 목소리: 오클루전 컨트롤(오클루전: 음원과 듣는 사람 사이를 가로막는 장애물. **Occl. LP**, **Occl. Loss**, 공진).
- 방독면, 우주 헬멧 속, 이불 밑에서 나는 목소리: 가벼운 오클루전에 공진을 더합니다.
- 가깝고 친밀한 목소리(내레이션, ASMR, 팟캐스트): **Proximity** 설정이 마이크를 입에 바짝 댔을 때의 두툼한 저음을 더합니다.
- 다가오거나 멀어지거나 옆을 지나가는 자동차, 드론, 인물: **Motion** 설정과 **Doppler** 설정.
- 스테레오 트랙에서 한쪽 귀에만 들리는 속마음이나 무전: **Ear** 설정.
- 소리를 둘러싼 공간(반사음, 리버브의 꼬리) 용도가 아닙니다. 그것은 [Space](#doc/guides/space) 이펙트가 합니다. 홀 안의 먼 목소리라면 Perspective 뒤에 Space 이펙트를 두세요. 전화나 무전기 소리 용도도 아닙니다. 그것은 [Device](#doc/guides/device) 이펙트가 합니다. 일반적인 음색 다듬기 용도도 아닙니다. 그것은 [Tone](#doc/guides/tone) 이펙트가 합니다. 모노 트랙을 좌우에 배치하는 용도도 아닙니다. [Mixer](#doc/nodes/NexusTools_Mixer) 노드에서 트랙의 **Pan** 컨트롤을 쓰세요.

## 설정 {#settings}

Mixer와 Voice Changer의 FX 영역에서 **Simple**은 핵심 설정(**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**)만, **Advanced**는 모든 설정을 표시합니다. 숨겨진 설정도 값이 그대로 유지되고 계속 적용됩니다([FX 컨트롤](#doc/nodes/NexusTools_Mixer#fx-controls) 참고).

- **Profile**: **Default**에 이어, 기본 제공 프리셋이 이 이펙트에 주는 설정이 해당 프리셋 이름으로 표시됩니다(**Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast**). 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필이 수정된 것으로 표시됩니다(예: **Behind Door · Modified** 또는 **Custom**). **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고.
- **Motion**(기본값 **Static**): **Static**: 음원이 **Distance** 거리에 머뭅니다. **Approaching**: 음원이 **From** 거리에서 **To** 거리로 다가옵니다. **Moving Away**: **To** 거리에서 **From** 거리로 멀어집니다. **Pass-By**: 음원이 듣는 사람 앞을 지나갑니다. 움직임이 시작될 때와 끝날 때는 **From** 거리에, 한가운데에서는 **To** 거리(가장 가까운 지점)에 있습니다.
- **Distance**(Static 모드일 때 표시, 0.05~500 m, 기본값 5 m): 음원이 얼마나 멀리 있는지 정합니다. **높이면**: 소리가 작아지고(**Level** 설정) 먹먹해집니다(**Air** 설정). **낮추면**: 소리가 커지고 밝아집니다. **Ref.** 값보다 가까우면 원래 소리보다 커집니다.
- **From**(움직임이 있을 때 표시, 0.5~500 m, 기본값 20 m): Approaching / Moving Away 모드에서는 먼 쪽 거리, Pass-By 모드에서는 시작과 끝의 거리입니다.
- **To**(움직임이 있을 때 표시, 0.5~500 m, 기본값 1.5 m): Approaching / Moving Away 모드에서는 가까운 쪽 거리, Pass-By 모드에서는 가장 가까운 거리입니다.
- **Start**(움직임이 있을 때 표시, 0~600초, 기본값 0.5초): 움직임이 시작되는 시점으로, 타임라인 기준의 초입니다. Approaching / Moving Away 모드: 그 전까지 음원은 처음 거리에서 기다립니다. Pass-By 모드: 음원은 내내 같은 속도로 움직이며, **Start** 시점에 **From** 거리에 있습니다.
- **Duration**(움직임이 있을 때 표시, 0.1~600초, 기본값 4초): 움직임이 이어지는 시간입니다. Approaching 모드와 Moving Away 모드는 부드럽게 출발해 부드럽게 멈춘 뒤 마지막 거리에 머물고, Pass-By 모드는 그 뒤에도 계속 멀어집니다. **짧게 하면**: 움직임이 빨라지고 도플러 효과가 강해집니다.
- **Doppler**(움직임이 있을 때 표시, 0~100 %, 기본값 100 %): 움직이는 음원의 음높이 변화가 얼마나 강한지 정합니다. **100 %**: 소리가 초속 343 m로 퍼지는 실제 효과 그대로입니다. **낮추면**: 음높이 변화가 작아집니다. **0 %**: 음높이가 변하지 않습니다.
- **Ref.**(Reference distance, 0.1~10 m, 기본값 1 m): 소리가 원래 레벨을 유지하는 거리입니다. 이 거리를 넘어서면 **Air** 설정이 소리를 먹먹하게 만들기 시작합니다.
- **Level**(Level Follow, 0~100 %, 기본값 100 %): 레벨이 거리에 따라 얼마나 변하는지 정합니다. **100 %**: 자연 법칙 그대로, **Ref.** 거리 너머에서 거리가 두 배가 될 때마다 -6 dB입니다(Ref. 1 m에서 5 m 거리면 약 -14 dB). **낮추면**: 더 완만하게 작아집니다. **0 %**: 레벨은 그대로이고 음색과 도착 시간만 바뀝니다.
- **Air**(Off / On, 기본값 On): 먼 거리를 지나는 동안 공기가 빨아들이는 고음입니다. **Ref.** 거리 너머에서 1 m마다 약 5 kHz 위의 주파수를 0.08 dB씩, 최대 24 dB까지 낮춥니다. 가까이에서는 거의 티가 나지 않고, 50~100 m를 넘으면 확실히 먹먹해집니다.
- **Proximity**(-12 dB에서 +12 dB까지, 기본값 0 dB): 마이크를 입에 바짝 댔을 때 더 잡히는 저음입니다. 약 120 Hz 아래의 주파수를 올리거나 깎습니다. **높이면**: 따뜻하고 꽉 찬, "마이크에 바짝 붙은" 소리가 됩니다. **낮추면**: 먼 마이크나 작은 마이크로 녹음한 듯 얇아집니다. **Distance** 값을 따라 바뀌지 않으므로 직접 정해 주세요.
- **Occl. LP**(Occlusion Low-Pass, 0~20000 Hz, 기본값 Off): 장애물(문, 벽, 마스크)을 통과할 수 있는 가장 높은 주파수입니다. 그 위는 모두 잘립니다. 0에서는 **Off** 상태입니다. **낮추면**: 더 먹먹해집니다(벽은 약 400 Hz, 문은 약 900 Hz, 유리는 약 3500 Hz). **높이면**: 더 얇은 장애물이 됩니다.
- **Occl. Slope**(Occlusion Slope, **Occl. LP** 설정이 켜져 있을 때 활성, **12 dB/oct** 또는 **24 dB/oct**, 기본값 12 dB/oct): **Occl. LP** 주파수 위의 고음을 얼마나 가파르게 자를지 정합니다. **24 dB/oct**: 두껍고 단단한 장애물. **12 dB/oct**: 더 부드럽고, 유리나 천에 자연스럽습니다.
- **Occl. Loss**(Occlusion Loss, 0~60 dB, 기본값 0 dB): 장애물을 지나며 줄어드는 레벨로, **Occl. LP** 값과 상관없이 적용됩니다.
- **Res. Freq**(Resonance Frequency, 0~8000 Hz, 기본값 Off): 장애물 자체의 공진, 즉 장애물이 울리는 고유한 음의 높이입니다(문이 '웅' 하고 울리는 소리, 헬멧 속에서 '웅웅' 울리는 소리). 0에서는 **Off** 상태입니다.
- **Res. Gain**(Resonance Gain, **Res. Freq** 설정이 켜져 있을 때 활성, -12 dB에서 +18 dB까지, 기본값 0 dB): 공진을 얼마나 키우거나 깎을지 정합니다. 0 dB에서는 공진이 아무 일도 하지 않습니다.
- **Res. Q**(Resonance Q, **Res. Freq** 설정이 켜져 있을 때 활성, 0.3~10, 기본값 1.5): 공진의 폭이 얼마나 좁은지 정합니다. **높이면**: 좁고 '윙' 하고 울리는 음이 됩니다. **낮추면**: 넓게 퍼진 색깔이 됩니다.
- **Ear**(**Both**, **Left**, **Right**, 기본값 **Both**): 스테레오 트랙에서 한쪽 귀로 듣는 소리를 만듭니다. 반대쪽 귀에는 더 먹먹하고 7 dB 작으며 0.65 ms 늦은 소리가 갑니다(머리에 가려지는 효과). 모노 트랙은 모노로 남으므로 **Pan** 컨트롤로 위치를 정하세요.

## 설정 간의 관계 {#how-the-settings-work-together}

- 이펙트 안의 처리 순서는 장애물(**Occl. LP**, 공진, **Occl. Loss**), 이어서 **Proximity**, 이어서 거리(**Air**, 도플러 지연, **Level**), 마지막으로 **Ear**입니다.
- **Distance** 값(움직임이 있으면 시시각각 바뀌는 거리)이 **Level** 설정과 **Air** 설정을 움직이며, 둘 다 **Ref.** 거리부터 잽니다. **Level** 값이 0 %이고 **Air** 설정이 Off이면, 움직이지 않는 음원에서는 **Distance** 값이 아무 일도 하지 않습니다.
- 장애물 프리셋(**Behind Door** ... **Through Helmet**)에서는 **Distance** 값이 **Ref.** 값과 같으므로(1 m) 레벨 변화는 **Occl. Loss** 값에서만 생깁니다. 거리 프리셋은 일부러 레벨을 바꿉니다(먼 목소리는 작으니까요). 가까운 목소리 프리셋(**Close**, **Voice Over**, **Radio Announcer**, **Podcast**)은 **Level** 값 0 %, **Air** 설정 Off로 레벨을 그대로 둡니다.
- **Default** 프로필은 **Level** 값 100 %에 5 m 거리의 음원입니다. 그래서 Perspective 이펙트를 추가하면 소리가 약 14 dB 작아집니다. 트랙 레벨을 올리거나 **Level** 값을 낮춰서 보정하세요.
- 움직임이 있을 때 **Doppler** 설정은, 실제와 마찬가지로 음원이 가장 가까운 지점보다 멀리 있을수록 소리를 늦게 도착시킵니다(100 %에서 343 m마다 약 1초). 음높이 변화는 이렇게 바뀌는 지연에서 생깁니다.
- 스테레오 트랙에서 **Pass-By** 모드는 음원이 지나가는 동안 소리를 왼쪽에서 오른쪽으로 옮기기도 합니다.

## 영상 연출 활용 {#cinematic-uses}

- 화면 밖 목소리: **Distant**(8 m, **Level** 50 %) 또는 **Very Distant**(30 m). 공간의 울림이 필요하면 그 뒤에 [Space](#doc/guides/space) 이펙트를 더하세요.
- 옆방의 말다툼: **Behind Wall**(**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, 120 Hz 공진) 또는 **Next Room**(1500 Hz, 6 dB).
- 문을 두드리며 말하는 사람: **Behind Door**(900 Hz, 24 dB/oct, 8 dB, 250 Hz 공진).
- 상점 진열창이나 녹음실 조정실의 유리: **Behind Glass**(3500 Hz, 12 dB/oct, 10 dB, 2200 Hz의 좁은 울림).
- 차 안이나 차 밖: **Inside Vehicle**, **Outside Vehicle**.
- 방독면이나 우주비행사: **Through Mask**(4500 Hz에서 가볍게 자름), **Through Helmet**(2500 Hz에 650 Hz, +8 dB 공진). 무전 소리가 필요하면 Device 이펙트와 함께 쓰세요.
- 내레이션이나 팟캐스트: **Voice Over**, **Radio Announcer**, **Podcast**(0.3 m, **Proximity** +2~+5 dB, 레벨 유지).
- 옆을 지나가는 자동차: **Doppler**(Pass-By, 4.6초 동안 30 m에서 3 m까지). 도착이나 출발에는 **Approaching**, **Moving Away**(4.2초 동안 25 m에서 1.5 m까지). **Start** 값을 장면 속 그 순간에 맞추세요.
- 폭발 뒤 귀가 울리는 소리: **Tinnitus** 프리셋(Creative 계열)이 Perspective 이펙트의 먹먹함을 씁니다.

## 제한 사항 {#limitations}

- 공간 시뮬레이션도, 3D 패너도 아닙니다. 반사음, 높이, 앞뒤 구분이 없습니다. 공간의 울림에는 [Space](#doc/guides/space) 이펙트를 쓰세요.
- **Ear** 설정과 Pass-By 모드의 좌우 이동은 스테레오 트랙에서만 작동합니다. 모노 트랙은 모노로 남습니다.
- **Doppler** 설정이 켜져 있으면 음원이 멀리 있는 동안 소리가 늦게 도착합니다(500 m에서 최대 약 1.5초). 그래서 Approaching 소리의 시작은 늦게 들리고, Moving Away나 Pass-By 소리의 끝은 오디오 끝을 넘어갑니다. Perspective 이펙트에는 **Extend** 옵션이 없으므로 그 부분은 끝에서 페이드 아웃됩니다. 다만 같은 체인의 다른 이펙트에서 **Extend** 옵션이 켜져 있으면(Mixer 노드의 트랙이나 Master에서) 꼬리가 남습니다.
