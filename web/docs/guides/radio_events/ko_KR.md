# Radio Events {#radio-events}

Radio Events 이펙트는 무전기가 대사 한 줄 한 줄 앞뒤로 내는 소리를 더합니다. 송신 버튼을 누르는 딸깍 소리, 수신기가 열리고 닫힐 때 '치익' 하고 터지는 잡음, 비프음, 직접 준비한 사운드 파일, 그리고 목소리 밑에 깔리는 은은한 히스입니다. 목소리 자체는 바꾸지 않습니다. 좁고 일그러진 무전기 목소리를 만들려면 이 이펙트 앞에 [Device](#doc/guides/device) 이펙트를 두세요.

이 페이지에 나오는 용어는 다음과 같습니다.

- **송신**: 무전으로 보내는 말 한 덩어리로, 송신 버튼을 누른 순간부터 놓는 순간까지입니다.
- **푸시 투 토크(PTT)**: 무전기의 송신 버튼입니다. 누를 때와 놓을 때 짧게 딸깍 소리가 납니다.
- **스퀠치**: 아무도 말하지 않는 동안 수신기를 조용하게 막아 두는 회로입니다. 신호가 들어오거나 끊기면 짧게 '치익' 하는 잡음과 함께 열리거나 닫힙니다.
- **로저 비프**(Roger Beep): 송신 버튼을 놓을 때 일부 무전기가 보내는 비프음으로, "오버"라는 뜻입니다. CB 무전기는 기종마다 고유한 로저 비프가 있습니다.
- **커티시 톤**: 중계기(무전을 받아 다시 송출하는 중계국)가 말하던 사람이 송신을 멈춘 뒤 보내는 비프음으로, 채널이 비었다는 신호입니다.
- **캐리어**: 무전 신호 그 자체입니다. 여기서는 누군가 송신하는 동안 열린 채널에서 들리는 희미한 히스를 말합니다.

**FX Loader - NexusTools** 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Radio Events** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. 이 이펙트를 쓰는 기본 제공 프리셋을 추가해도 됩니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 노드의 트랙이나 Master, 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드의 스트립에 있습니다. 컨트롤을 움직이면 모든 변화가 바로 들립니다. FX 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 워키토키, CB, 경찰, 군 무전, 인터폰 대사: 딸깍 소리와 비프음이 관객에게 "이건 무전이다"라고 알려 줍니다. 목소리에 무전기 소리를 입히는 [Device](#doc/guides/device) 이펙트 뒤에 두세요. Device 계열 프리셋도 그렇게 되어 있습니다.
- Mixer 리전이나 따로 녹음한 대사로 잘린 대화: 대사 한 줄이 송신 하나가 되어 저마다 시작음과 종료음을 가집니다(**Trigger** = **Sample Boundaries**).
- 문장 사이에 자연스러운 쉼(룸톤)이 있는 긴 녹음 하나: **Trigger** = **Speech Detection** 설정이 소리 크기로 문장을 찾아냅니다.
- SF나 게임 장면에서 "메시지 끝" 신호로 쓰는 로저 비프나 커티시 톤.
- 무전기 목소리 자체(좁고 일그러진 소리) 용도가 아닙니다. 그것은 [Device](#doc/guides/device) 이펙트가 합니다. 계속 깔리는 히스나 험 용도도 아닙니다. 그것은 [Noise](#doc/guides/noise) 이펙트가 합니다. 신호 끊김, 글리치, 주파수 맞추는 소리 용도도 아닙니다. 그것은 [Signal](#doc/guides/signal) 이펙트가 합니다.

## 설정 {#settings}

Mixer와 Voice Changer의 FX 영역에서 **Simple**은 핵심 설정(**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**)만, **Advanced**는 모든 설정을 표시합니다. 숨겨진 설정도 값이 그대로 유지되고 계속 적용됩니다([FX 컨트롤](#doc/nodes/NexusTools_Mixer#fx-controls) 참고).

- **Profile**: **Default**에 이어, 기본 제공 프리셋이 이 이펙트에 주는 설정이 해당 프리셋 이름으로 표시됩니다(**Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception**). 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필이 수정된 것으로 표시됩니다(예: **CB Radio · Modified** 또는 **Custom**). **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고.

### 송신 구간 찾기 {#finding-the-transmissions}

- **Trigger**(기본값 **Sample Boundaries**): 송신이 어디서 시작하고 어디서 끝나는지 정하는 방식입니다.
  - **Sample Boundaries**: 디지털 무음과 디지털 무음 사이의 오디오 한 구간이 송신 하나입니다. 디지털 무음이란 샘플 값이 0이거나 거의 0인 상태로, Mixer 리전 사이에 남는 빈 곳이나 대사 사이의 완전한 무음이 여기에 해당합니다. 룸톤이 남아 있는 쉼은 송신을 끝내지 않습니다.
  - **Speech Detection**: **Threshold** 값보다 큰 문장 하나가 송신 하나입니다(소리 크기는 10 ms 단위로 잽니다). 마지막으로 큰 소리가 난 순간부터 **Hold** 시간이 지나면 송신이 끝납니다. 50 ms 이하의 짧은 소리는 무시합니다.
- **Silence**(Sample Boundaries 모드, -120 dB에서 -40 dB까지, 기본값 -90 dB): 오디오가 어느 정도 작아야 디지털 무음으로 볼지 정합니다. **높이면**: 작은 구간(희미한 여운, 아주 작은 노이즈)도 무음으로 보므로, 송신이 더 일찍 끝나고 더 자주 나뉩니다. **낮추면**: 완전한 디지털 무음에서만 송신이 끝납니다.
- **Min Gap**(Sample Boundaries 모드, 50~300 ms, 기본값 300 ms): 두 송신을 가르는 가장 짧은 무음 길이입니다. **높이면**: 짧은 틈은 이어 붙여지므로 송신 수가 줄어듭니다. **낮추면**: 짧은 무음마다 새 송신이 시작되고, 그때마다 딸깍 소리와 비프음이 붙습니다.
- **Threshold**(Speech Detection 모드, -80 dB에서 0 dB까지, 기본값 -42 dB): 소리가 어느 정도 커야 말소리로 볼지 정합니다. **높이면**: 큰 문장만 인식되고 작게 말한 단어는 놓칠 수 있습니다. **낮추면**: 숨소리나 배경 노이즈까지 말소리로 볼 수 있습니다.
- **Hold**(Speech Detection 모드, 50~2000 ms, 기본값 450 ms): 송신이 끝나려면 쉼이 얼마나 길어야 하는지 정합니다. **높이면**: 송신 하나가 여러 문장을 덮고, 종료음이 마지막 단어 뒤에 더 늦게 나옵니다. **낮추면**: 짧게 쉴 때마다 송신이 끝납니다.

### 시작음 {#start-sounds}

- **PTT Press**(Push-To-Talk Press, Off / On, 기본값 On): 송신 0.12초 전에 나는, 송신 버튼을 누르는 딸깍 소리입니다.
- **Squelch In**(Off / On, 기본값 Off): 수신기가 열리며 송신 직전에 나는 80 ms 길이의 '치익' 잡음입니다.
- **Intro Beep**(Off / On, 기본값 Off): 송신 직전에 끝나는 250 ms 길이의 비프음입니다. 음높이는 **Beep Freq** 값의 2.5배입니다.
- **Start File**(기본값 None): 직접 준비한 시작음으로, ComfyUI input 폴더에 있는 오디오 파일입니다(Load Audio 노드와 같은 목록이며, 모노로 합쳐집니다). 송신이 시작되는 지점에서 끝납니다. **None**: 파일을 쓰지 않습니다.

### 종료음 {#end-sounds}

종료음을 하나라도 켜거나 Roger Beep 항목을 다른 것으로 고르면 **Extend** 옵션도 함께 켜집니다. 마지막 대사의 종료음이 끝까지 들리게 하기 위해서입니다.

- **Roger Beep**(기본값 **Generic Two-Tone**): 송신 끝에 나는 비프음입니다.
  - **Off**: 비프음이 없습니다.
  - **Generic Two-Tone**: 70 ms 길이의 톤 두 개로, 먼저 **Beep Freq** 값, 이어서 그보다 1.6배 높은 음이 납니다.
  - 실제 CB 무전기 20개 기종 중 하나의 비프음으로, 그 녹음을 분석해 음높이, 스윕(음높이가 미끄러지듯 변하는 움직임), 음색, 길이를 다시 만든 것입니다. **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release**(Off / On, 기본값 On): 송신 버튼을 놓는 딸깍 소리로, 로저 비프 바로 뒤에 납니다.
- **Squelch Tail**(Off / On, 기본값 Off): 신호가 끊기면서 수신기가 닫힐 때 나는 230 ms 길이의 '치익' 잡음으로, 버튼을 놓는 딸깍 소리 뒤에 납니다.
- **Courtesy**(Off / On, 기본값 Off): 중계기의 커티시 톤으로, 100 ms 길이의 톤 두 개(800 Hz, 이어서 600 Hz)가 다른 종료음이 끝나고 0.35초 뒤에 납니다.
- **End File**(기본값 None): 직접 준비한 종료음으로, ComfyUI input 폴더에 있는 오디오 파일이며 다른 모든 종료음 뒤에 재생됩니다.

### 레벨, 비프, 히스 {#level-beeps-and-hiss}

- **Level**(-60 dB에서 0 dB까지, 기본값 -16 dB): 모든 시작음과 종료음의 크기입니다. **높이면**: 딸깍 소리와 비프음이 커집니다. **낮추면**: 목소리 밑에서 은은하게 납니다.
- **Beep Freq**(Beep Frequency, **Intro Beep** 옵션이 켜져 있거나 **Roger Beep** 설정이 **Generic Two-Tone**일 때 활성, 300~3000 Hz, 기본값 1000 Hz): Intro Beep 비프음과 범용 로저 비프의 음높이입니다. **높이면**: 더 날카롭고 가는 비프음이 됩니다. **낮추면**: 더 둔한 비프음이 됩니다.
- **Roger Level**(**Roger Beep** 설정이 Off가 아닐 때 활성, -24 dB에서 +6 dB까지, 기본값 0 dB): 다른 소리와 비교한 로저 비프의 크기입니다. 0 dB면 **Level** 값과 같습니다.
- **Roger Pitch**(**Roger Beep** 설정이 Off가 아닐 때 활성, -12 st에서 +12 st까지, 기본값 0 st): 로저 비프를 반음(st, 12반음 = 1옥타브) 단위로 올리거나 내립니다. 0이면 녹음 그대로(CB 기종) 또는 **Beep Freq** 값 그대로(범용)입니다.
- **Roger Length**(**Roger Beep** 설정이 Off가 아닐 때 활성, 25~400 %, 기본값 100 %): 음높이는 그대로 둔 채 로저 비프를 길게 또는 짧게 만듭니다. 100 %면 녹음 그대로(CB 기종) 또는 톤 하나당 70 ms(범용)입니다. **높이면**: 더 느리고 긴 비프음이 됩니다. **낮추면**: 짧게 '삑' 하는 소리가 됩니다.
- **Carrier**(-90 dB에서 -20 dB까지, 기본값 Off): 송신하는 동안에만 나는 은은한 히스로(5 kHz 위의 고음은 없음), 열린 채널처럼 들립니다. -90 dB에서는 **Off** 상태입니다. -48~-36 dB 정도면 목소리 밑에서 또렷하게 들립니다(프리셋은 -46, -48, -36 dB를 씁니다).
- **Seed**(0~9999, 기본값 1): 딸깍 소리, 스퀠치 잡음, 히스의 무작위 패턴을 다른 것으로 바꿉니다.
- **Extend**(Extend Duration, Off / On, 기본값 On): 오디오가 끝난 뒤에 오는 종료음을 살려 둡니다. Mixer 노드의 트랙이나 Master에서는 종료음이 끝날 때까지 타임라인이 늘어나고, 실시간 재생에서는 종료음이 끝날 때까지 재생이 이어집니다. **Off**: 타임라인 길이는 그대로이고, 끝을 넘어가는 종료음은 페이드 아웃됩니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 먼저 송신 구간을 찾습니다(**Trigger** 설정과 그에 딸린 두 컨트롤). 그다음 송신마다 앞에는 시작음, 뒤에는 종료음을 붙입니다. 시작음과 종료음은 자유롭게 조합할 수 있습니다.
- 송신 구간은 FX 체인에 들어오는 그대로의 오디오에서 찾습니다. 그래서 Radio Events 앞에 [Noise](#doc/guides/noise)나 [Signal](#doc/guides/signal) 이펙트를 두어도 틈이 가려지거나 가짜 틈이 생기지 않습니다. 노이즈는 계속 나지만, 딸깍 소리와 비프음은 원래 오디오의 대사를 따라갑니다.
- **Sample Boundaries** 모드에서 시작음은 다음 순서로 납니다. **Start File**(송신 시작 지점에서 끝남), **Intro Beep**(20 ms 전에 끝남), **PTT Press**(0.12초 전), **Squelch In**(0.09초 전). 어떤 시작음도 송신보다 0.35초 넘게 앞서 시작하지 않으며(그보다 긴 Start File 파일은 목소리와 겹칩니다), 앞 송신이 끝나기 전에 시작하지도 않습니다.
- **Speech Detection** 모드에서는 모든 시작음이 감지된 문장의 시작 지점에서 함께 시작하므로 문장 첫머리와 겹칩니다. 종료음은 마지막으로 큰 소리가 난 순간부터 **Hold** 시간이 지난 뒤에 시작합니다.
- 종료음은 다음 순서로 이어집니다. **Roger Beep**, **PTT Release**(10 ms 뒤), **Squelch Tail**, **Courtesy**(0.35초 뒤), **End File**.
- **Level** 설정은 모든 시작음과 종료음의 크기를 정하고, **Roger Level** 설정은 그 위에서 로저 비프만 키우거나 줄입니다. **Carrier** 설정은 자체 레벨을 가집니다.
- **Extend** 옵션은 종료음을 켜면 자동으로 켜지지만, 그 뒤에 다시 끌 수 있습니다.

## 영상 연출 활용 {#cinematic-uses}

- 워키토키: **Walkie-Talkie** 프리셋(Device 계열)은 PTT Press, Beep Freq 1400 Hz의 Generic Two-Tone, PTT Release, Squelch Tail, -46 dB 캐리어를 씁니다.
- CB 무전을 쓰는 트럭 운전사: **CB Radio** 프리셋은 **President Lincoln** 로저 비프를 씁니다. 다른 기종을 골라 본 뒤 **Roger Pitch** 설정과 **Roger Length** 설정으로 나만의 소리를 만들어 보세요.
- 경찰 무전 지령: **Police Radio**(PTT Press, PTT Release, Squelch Tail, 비프음 없음, 송신하는 동안 은은한 히스: **Carrier** -44 dB). **Police Radio in Office** 프리셋은 여기에 방의 울림을 더합니다.
- 군 무전: **Military Radio**(PTT Press, Squelch In, PTT Release). 조종사나 우주비행사: **Helmet Comms**(Intro Beep, 그리고 Beep Freq 1010 Hz의 Generic Two-Tone, 딸깍 소리 없음).
- 중계기나 아마추어 무선(햄): **Repeater Courtesy Tone**(Squelch Tail 다음에 커티시 톤).
- 수신 불량: **Walkie Bad Reception**(Radio Events 앞에 Signal 이펙트의 페이딩과 끊김, -36 dB 캐리어).
- 브랜드 고유의 사운드: **Custom Start and End** 프리셋을 쓴 다음, input 폴더에서 **Start File** 파일과 **End File** 파일을 고르세요.

## 제한 사항 {#limitations}

- 실시간 재생에서는 실행할 때처럼 시작음을 목소리보다 먼저 내기 위해 이펙트가 0.35초 앞을 미리 읽습니다. 그래서 소리는 Play를 누르고 0.35초 뒤에 들리기 시작합니다(한 체인에 Radio Events 이펙트가 두 개면 0.7초). 재생 헤드는 지금 들리는 위치를 가리키고, **Loop** 옵션을 켜면 종료음이 다 울린 뒤에 다음 반복이 시작됩니다.
- 마지막 대사 바로 뒤에서 오디오가 끝나면, 그 대사의 종료음을 들으려면 **Extend** 옵션이 필요합니다. Voice Changer 노드에서 변환으로 보내는 목소리는 길이가 그대로이므로, 끝을 넘어가는 종료음은 그쪽에서 페이드 아웃됩니다. 섹션 자체의 출력과 재생에는 꼬리가 끝까지 남습니다.
- **Sample Boundaries** 모드에는 진짜 디지털 무음(**Silence** 값 이하이고 **Min Gap** 값보다 긴 무음)이 필요합니다. 대사 사이에 룸톤이 있는 녹음은 통째로 송신 하나로 처리됩니다. **Speech Detection** 모드를 쓰거나 리전으로 잘라 주세요.
- CB 로저 비프는 녹음의 음높이와 크기를 분석해 다시 만든 것입니다. 원래 소리에 가깝지만 녹음 그 자체는 아닙니다(NexusTools에는 녹음 파일이 들어 있지 않습니다).
- **Start File** 파일이나 **End File** 파일은 ComfyUI input 폴더에 있는 파일이어야 합니다. 파일이 없으면 실행이 오류로 멈춥니다. 실시간 재생에서는 브라우저가 파일을 불러오며, 다 불러온 뒤부터 들립니다.
