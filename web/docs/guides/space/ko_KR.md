# Space {#space}

Space 이펙트는 소리를 어떤 장소 안에 놓습니다. 작은 방, 스튜디오, 홀, 대성당, 자동차 안, 터널, 숲, 협곡 같은 곳입니다. 두 가지 소리가 들립니다. 먼저 벽이 목소리를 되돌려 보내는 소리(**초기 반사**, 각 면에서 처음 튕겨 나오는 반사음)가 들리고, 이어서 공간 전체가 울리다 잦아드는 소리(**후기 잔향**)가 들립니다. 리버브는 실제 공간을 녹음한 소리를 쓰는 것이 아니라, 직접 정한 방(크기와 벽면이 얼마나 단단한지)으로부터 계산됩니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Space** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 가운데 목소리를 어떤 장소에 놓는 것은 대부분 이 이펙트를 이미 담고 있습니다([영상 연출 활용](#cinematic-uses), [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이 이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 울림 없이 녹음된 소리(마이크를 가까이 대고 녹음한 목소리, 생성한 목소리)를 장면 속 공간에서 녹음한 것처럼 들려야 할 때: 그 공간의 울림을 입힙니다.
- 서로 다른 곳에서 녹음한 목소리를 맞출 때: 트랙마다 같은 Space 이펙트를 걸면 모두 한 공간에 있는 것처럼 들립니다.
- 크거나 특별한 장소: 교회, 동굴, 계단실, 지하 주차장, 터널, 자동차 안, 헬멧 속, 야외.
- 협곡에서 돌아오는 자연스러운 메아리나, 멀리 떨어진 두 벽 사이를 빠르게 오가는 반향: 방 모델이 만들어 냅니다(**Hall**, **Canyon Echo** 프로필 참고).
- 일정한 박자로 되풀이되는 반복음 용도가 아닙니다. 그것은 [Echo](#doc/guides/echo) 이펙트가 합니다. 말이 나오기 전에 부풀어 오르는 리버브 용도도 아닙니다. 그것은 [Reverse Reverb](#doc/guides/reverse_reverb) 이펙트가 합니다. 목소리를 더 멀리, 문이나 벽 뒤로 보내는 용도도 아닙니다. 그것은 [Perspective](#doc/guides/perspective) 이펙트가 합니다(그 프리셋들은 뒤에 Space 이펙트를 붙입니다).

## 설정 {#settings}

Mixer와 Voice Changer의 FX 영역에서 **Simple**은 핵심 설정(**Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**, **HF Decay**, **Extend**)만, **Advanced**는 모든 설정을 표시합니다. 숨겨진 설정도 값이 그대로 유지되고 계속 적용됩니다([FX 컨트롤](#doc/nodes/NexusTools_Mixer#fx-controls) 참고).

- **Profile**: **Default**에 이어, Space 이펙트에 고유한 설정을 주는 카탈로그 프리셋마다 그 이름의 프로필이 하나씩 표시됩니다. **Speakerphone**, **Megaphone**, **PA System**, **Television**, **Recording Studio**, **Small Room**, **Living Room**, **Kitchen**, **Bathroom**, **Office**, **Corridor**, **Stairwell**, **Basement**, **Bunker**, **Warehouse**, **Theatre**, **Movie Theatre**, **Concert Hall**, **Hall**, **Church**, **Cathedral**, **Cave**, **Tunnel**, **Sewer**, **Parking Garage**, **Car Interior**, **Aircraft Cabin**, **Elevator**, **Forest**, **Open Field**, **City Street**, **Canyon**, **Canyon Echo**, **Underwater**, **Near**, **Distant**, **Very Distant**, **Behind Wall**, **Next Room**, **Outside Vehicle**, **Through Helmet**, **Reverb**, **Ghost**, **Demon**, **Monster**, **Inner Voice**, **Dream**, **Memory**, **Telepathy**, **Slow Motion**, **Movie Trailer**, **Police Radio in Office**, **Phone Call from Cathedral**(앞의 프리셋과 같은 설정을 주는 프리셋은 프로필을 따로 만들지 않습니다). 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고, **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Wet**(-60 dB에서 +12 dB까지, 0.5 dB 단위, 기본값 -8 dB): 리버브의 레벨입니다. **높이면**: 더 크고 멀고, 울림에 더 잠긴 소리가 됩니다. **낮추면**: 공간이 살짝 느껴지는 정도가 됩니다. 대사 뒤의 자연스러운 방은 -16~-10 dB, 교회나 대성당은 -6~-4 dB가 알맞습니다.
- **Dry**(-60 dB에서 +12 dB까지, 기본값 0 dB): 원래 소리의 레벨입니다. 낮추면 목소리가 듣는 사람에게서 멀어집니다(**Distant** 프로필은 -6 dB, **Very Distant** 프로필은 -12 dB). -60 dB에서는 거의 리버브만 남습니다.
- **Low Cut**(Off 또는 1~1000 Hz, 기본값 80 Hz): 이 주파수 아래의 저음을 리버브에서만 걷어 내고, 처리 전 원래 소리는 건드리지 않습니다(옥타브당 12 dB의 완만한 필터). **높이면**: 웅웅거림 없이 더 가볍고 깨끗한 리버브가 됩니다. **Off**: 공간의 저음이 모두 남아 탁하게 들릴 수 있습니다.
- **Length**, **Width**(0.3~500 m, 기본값 6 m와 4.5 m)와 **Height**(0.3~300 m, 기본값 2.8 m): 방의 크기입니다. 초기 반사가 언제 도착할지를 정합니다. 작은 방은 가깝고 촘촘한 반사(상자 속처럼 답답한 소리)를, 큰 방은 간격이 벌어진 반사를 만듭니다. 길고 좁은 모양은 복도나 터널이 됩니다. 리버브가 얼마나 오래가는지는 크기가 아니라 **Decay** 값이 정합니다.
- **Decay**(0.05~12초, 기본값 0.5초): 후기 잔향이 사라지는 데 걸리는 시간입니다(중음역에서 60 dB, 사실상 무음이 될 때까지 떨어지는 시간으로, 음향 전문가들은 RT60이라고 부릅니다). **길게 하면**: 더 크고 더 많이 울리는 장소가 됩니다. 자동차 안은 약 0.1초, 거실 0.45초, 스튜디오 0.25초, 교회 3.2초, 대성당 6초입니다.
- **HF Decay**(10~150 %, 기본값 60 %): 고음이 지속되는 시간을 **Decay** 값에 대한 비율로 정합니다. **100 % 미만**: 고음이 먼저 사라져, 가구가 들어찬 방처럼 더 어둡고 부드러워집니다(실제 장소는 대부분 이렇습니다). **100 % 초과**: 타일이나 유리로 된 방처럼 밝고 딱딱해집니다. 초기 반사도 함께 어두워집니다. **Underwater** 프로필은 20 %를 씁니다.
- **LF Decay**(50~200 %, 기본값 110 %): 저음(약 400 Hz 아래)이 지속되는 시간을 **Decay** 값에 대한 비율로 정합니다. **100 % 초과**: 돌로 된 지하실이나 콘서트홀처럼 더 따뜻하고 웅웅 울리는 방이 됩니다. **100 % 미만**: 더 가늘고 단단한 방이 됩니다.
- **Pre-delay**(0~200 ms, 기본값 0 ms): 원래 소리와 리버브 시작 사이의 빈 시간입니다. **길게 하면**: 큰 리버브 앞에서도 말소리가 또렷하게 들리고, 장소가 더 크게 느껴집니다. 홀이나 교회는 20~40 ms입니다.
- **Early Time**(10~2000 ms, 기본값 80 ms): 초기 반사가 원래 소리부터 얼마 동안 이어지는지 정합니다. 그보다 늦게 도착할 반사는 빠지고, 그 뒤로는 후기 잔향만 들립니다. **길게 하면**: 반사가 더 또렷해지고, 아주 큰 장소에서는 따로따로 들리는 메아리가 됩니다(**Canyon** 프로필은 1500 ms, **Canyon Echo** 프로필은 2000 ms).
- **Early**(-24 dB에서 +12 dB까지, 기본값 0 dB): 후기 잔향과 비교한 초기 반사의 레벨입니다. **높이면**: 더 가깝고 상자 속 같은, "진짜 방"에 가까운 소리가 됩니다. **낮추면**: 더 매끄럽고 먼 리버브가 됩니다.
- **Late**(-40 dB에서 +12 dB까지, 기본값 0 dB): 초기 반사와 비교한 후기 잔향의 레벨입니다. **낮추면**: 울리는 공간 없이 벽의 반사만 들립니다(야외나 따로 들리는 메아리. **Hall**, **Canyon Echo** 프로필은 -40 dB를 씁니다).
- **Walls (L)**(0~99 %, 기본값 80 %): 방의 길이 방향 양 끝에 있는 두 벽이 소리를 얼마나 되돌려 보내는지 정합니다. **Walls (W)**(0~99 %, 기본값 80 %): 양옆의 두 벽입니다. **Floor**(0~99 %, 기본값 75 %): 바닥이나 땅입니다. **Ceiling**(0~99 %, 기본값 80 %): 천장입니다. **높이면**: 콘크리트, 타일, 돌 같은 단단한 면이 되어 반사가 더 세고 오래갑니다. **낮추면**: 커튼이나 카펫처럼 부드럽고 소리를 빨아들이는 면이 됩니다. **0 %**: 그 자리에 면이 없는 것, 즉 탁 트인 야외입니다.
- **Stereo**(0~100 %, 기본값 70 %): 왼쪽과 오른쪽 채널의 후기 잔향이 얼마나 다른지 정합니다. **높이면**: 목소리를 더 넓게 감싸는 리버브가 됩니다. **0 %**: 두 채널에 같은 후기 잔향이 가운데에 놓입니다. 스테레오 트랙에서만 적용됩니다.
- **Seed**(0~9999, 기본값 1): 같은 후기 잔향의 다른 변형입니다(같은 방, 같은 감쇠, 다른 무작위 패턴). 리버브의 어느 한 곳이 '윙' 하고 울리거나 고르지 않으면 다른 값을 써 보세요. 초기 반사는 바뀌지 않습니다.
- **Extend**(Extend Duration, **Off** / **On**, 기본값 **Off**): 오디오가 끝날 때 아직 울리고 있는 리버브를 어떻게 할지 정합니다. **Off**: 타임라인 길이는 그대로이고, 잘린 꼬리(여운)는 10 ms에 걸쳐 페이드 아웃됩니다. **On**: Mixer 노드의 트랙이나 Master처럼 타임라인이 늘어날 수 있는 곳에서는 꼬리가 -96 dBFS(사실상 무음) 아래로 떨어질 때까지 남고 오디오가 길어집니다. Voice Changer 노드의 실행은 길이를 그대로 유지합니다. 실시간 재생에서는 꼬리가 울리는 동안 재생이 이어집니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 리버브는 두 부분으로 이루어집니다. 초기 반사는 상자 모양 방의 모델에서 나옵니다. 여섯 면에서 튕겨 나오는 반사 하나하나를 방의 크기와 각 면의 반사 정도로 계산합니다. **Length**, **Width**, **Height**, 네 가지 면 컨트롤과 **Early Time** 값이 초기 반사를 빚어냅니다. 후기 잔향은 촘촘하고 매끄럽게 잦아드는 울림입니다. **Decay** 값이 그 길이를 정하고, **HF Decay** 값과 **LF Decay** 값이 고음과 저음의 길이를 바꿉니다. 크기와 Decay 값은 서로 독립적이므로, 큰 방에 짧은 Decay 값도, 작은 방에 긴 Decay 값도 쓸 수 있습니다.
- **Early** 값과 **Late** 값은 두 부분의 균형을 정하고, **Wet** 값은 전체 레벨을 정합니다. 균형을 맞춘 뒤 리버브 전체를 같은 레벨로 되돌리므로, Early 값과 Late 값을 같은 만큼 올리면 아무것도 바뀌지 않습니다. 모든 면이 0 %이면 초기 반사가 없으므로 **Early** 값은 아무 일도 하지 않습니다.
- 음원과 듣는 사람은 방 가운데 근처, 바닥에서 1.6 m 이하 높이의 고정된 자리에 있습니다. 이 자리는 옮길 수 없습니다. 목소리를 멀리 보내려면 **Dry** 값을 낮추거나, Space 이펙트 앞에 [Perspective](#doc/guides/perspective) 이펙트를 두세요.
- **Pre-delay** 값은 리버브 전체(초기 반사와 후기 잔향)를 뒤로 미룹니다. **Low Cut** 값은 리버브가 만들어진 뒤 리버브 전체에 적용됩니다.
- 음량: 원래 소리와 리버브는 더해집니다. **Dry** 값이 0 dB인 상태에서 **Wet** 값을 높이면 결과가 더 커집니다. 기본 제공 프리셋은 대부분 끝에 [Gain](#doc/guides/gain) 이펙트를 두어 음량을 되돌립니다.
- 한 체인에 꼬리가 남는 이펙트가 여럿 있을 때(Echo 다음 Space): 그중 하나라도 **Extend** 옵션이 켜져 있으면 체인 전체의 꼬리가 남고, 모두 꺼져 있으면 타임라인 길이가 유지됩니다.

## 영상 연출 활용 {#cinematic-uses}

- 대사 뒤의 평범한 방: **Small Room**(3.5 × 3 × 2.5 m, 벽 85 %, Decay 0.45초, Wet -10 dB), **Living Room**(5.5 × 4.5 × 2.6 m, Decay 0.45초, Wet -12 dB), **Office**, **Kitchen**, **Recording Studio**(Decay 0.25초, Wet -16 dB).
- 딱딱하고 잘 울리는 방: **Bathroom**(2.5 × 2 × 2.5 m, 벽 96 %, Decay 1.1초, HF Decay 100 %), **Bunker**, **Elevator**, **Stairwell**(높이 14 m, Decay 2.6초).
- 큰 장소: **Church**(30 × 15 × 15 m, Decay 3.2초, Pre-delay 20 ms, Wet -5 dB), **Cathedral**(80 × 30 × 30 m, 벽 93 %, Decay 6초, Pre-delay 35 ms, Wet -4 dB), **Warehouse**, **Theatre**, **Concert Hall**, **Cave**, **Parking Garage**(50 × 40 × 2.8 m, 낮은 콘크리트 천장).
- 길고 좁은 곳: **Corridor**(15 × 2 m), **Tunnel**(100 × 6 × 6 m, 양 끝 벽 30 %), **Sewer**.
- 좁은 밀폐 공간: **Car Interior**(2 × 1.5 × 1.2 m, Decay 0.08초, Early +4 dB), **Aircraft Cabin**, **Through Helmet**(0.4 m 상자, Early +8 dB, Low Cut 200 Hz).
- 야외: **Open Field**(벽과 천장 0 %, 땅 60 %, Decay 0.15초, Late -20 dB), **Forest**, **City Street**(200 × 18 × 30 m, 천장 없음, 건물 외벽 75 %), **Canyon**.
- 방 모델로 만드는 또렷한 메아리: **Hall**(24 m 떨어진 양옆 벽만 반사, Early Time 900 ms, Late -40 dB: 빠르게 이어지는 메아리)과 **Canyon Echo**(양옆 벽이 320 m 떨어짐, Early Time 2000 ms, Late -40 dB: 멀리서 한 번 돌아오는 메아리).
- 거리와 벽: **Perspective** 계열 프리셋은 끝에 Space 이펙트를 둡니다. **Distant**(Wet -6 dB, Dry -6 dB), **Very Distant**(Dry -12 dB), **Next Room**(Wet -4 dB, Dry -10 dB).
- 연출용 효과: **Reverb**(큰 홀, Decay 1.8초), **Dream**(Decay 3초, Pre-delay 40 ms, Wet -4 dB), **Telepathy**(Pre-delay 60 ms, Stereo 100 %), **Inner Voice**(작은 방, Stereo 0 %, Wet -18 dB: 가깝고 가운데에 모인 소리), **Ghost**, **Demon**, **Slow Motion**, 그리고 **Processing** 계열의 **Movie Trailer**.
- 어떤 장소 안의 기기: **Speakerphone**, **Megaphone**, **PA System**, **Television** 프리셋은 [Device](#doc/guides/device) 이펙트를 방 안에 놓습니다. Combinations 계열의 **Phone Call from Cathedral**, **Megaphone in Parking Garage**, **Police Radio in Office**, **Echo then Space** 프리셋은 여기에 다른 이펙트를 이어 붙입니다.

## 제한 사항 {#limitations}

- 방은 평평한 면으로 된 직육면체 상자입니다. 둥근 천장, 열린 문, 가구, 움직이는 청취자는 재현하지 않습니다. 후기 잔향은 매끄럽게 잦아드는 무작위 울림이며, 실제 공간을 측정한 것이 아닙니다.
- 리버브의 길이는 최대 Pre-delay + 1.3 × Decay(LF Decay 값이 100 %를 넘으면 여기에 × LF Decay) + 0.05초이고, 아무리 길어도 12초이며, 마지막 10분의 1은 페이드 아웃됩니다. **HF Decay** 값을 100 % 넘게 올려도 고음이 그보다 오래가지는 않습니다.
- 방향마다 최대 60개(전체 200,000개)의 반사만 계산합니다. 그래서 작은 방에서는 긴 **Early Time** 값을 끝까지 채우지 못하고, 마지막으로 계산된 반사 뒤로는 후기 잔향만 들립니다.
- 모노 트랙에는 모노 리버브가 걸립니다. **Stereo** 설정은 스테레오 트랙이 있어야 적용됩니다. 스테레오 트랙에서는 초기 반사도 두 채널 사이에서 조금 다릅니다(17 cm 떨어진 두 귀).
- 방 설정을 바꿀 때마다 리버브를 다시 계산합니다(실시간 재생에서는 슬라이더를 멈추고 150 ms 뒤에 계산하며, 큰 방은 잠시 걸립니다). 실시간 재생과 실행은 같은 계산 결과를 씁니다. **Wet**, **Dry**, **Low Cut** 값은 바로 바뀝니다.
- 설정과 **Seed** 값이 같으면 언제나 같은 리버브가 나옵니다.
