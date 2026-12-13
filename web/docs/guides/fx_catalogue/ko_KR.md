# Cinematic FX catalogue {#cinematic-fx-catalogue}

영화와 영상을 위해 미리 만들어 둔 사운드 처리입니다. 무전기와 전화기, 방과 장소, 거리감과 벽 너머, 괴물과 꿈속 목소리, 방송용 마무리까지
담겨 있습니다. [FX Loader](#doc/nodes/NexusTools_FxLoader) 노드의 **Presets** 탭에는 기본 제공 프리셋 131개가 패밀리별로 정리되어 있습니다.
단일 처리 123개와 조합 8개입니다. 프리셋을 클릭하면 체인 끝에 추가되고, 그다음 장면에 맞게 다듬으면 됩니다.

- **프리셋 위에 마우스를 올리면** 툴팁이 표시됩니다. 어떤 용도인지, 어떤 소리가 나는지, 그리고 그 프리셋을 이루는 이펙트가 순서대로 나옵니다.
- **검색**: **Presets** 탭에서는 프리셋 이름이나 패밀리 이름의 일부를 입력하세요. **FX** 탭에서 프리셋 이름을 입력하면 그 프리셋이 쓰는
  이펙트가 나옵니다(*Walkie-Talkie*를 입력하면 Device, Radio Events, Gain이 나열됩니다).

## 패밀리 {#families}

| 패밀리 | 프리셋 |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## 프리셋의 작동 방식 {#how-a-preset-works}

- 프리셋은 자신의 이펙트를 순서대로 체인에 추가하며, 주황색 ★ 표시가 붙은 접이식 그룹 하나로 묶입니다. 그 안의 이펙트는 하나하나 따로
  남습니다. 값을 조절하거나, **OFF**로 끄거나, 프리셋 안에서 옮기거나, 제거할 수 있고, (Gain을 제외하면) 다른 **Profile** 항목을 고를 수도
  있습니다. 무엇이든 바꾸면 표시가 빨간색으로 바뀌고 이름 뒤에 **· Modified**가 붙습니다.
- 이펙트의 설정은 FX Loader 노드가 연결된 스트립([Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx) 노드의 트랙이나 Master, 또는 Voice
  Changer 노드의 섹션)의 **FX** 영역에서 편집합니다. 그곳에서는 한 프리셋에 속한 이펙트들이 하나의 테두리로 묶여 표시됩니다.
- 프리셋 끝에 있는 **Gain** 이펙트는 결과물을 원래 목소리와 거의 같은 크기로 되돌려 놓습니다. 자유롭게 바꾸거나 제거하세요.
- 프리셋은 서로 조합할 수 있습니다. 여러 개를 추가하고 순서를 바꾸거나, **Combination** 패밀리의 프리셋에서 시작하세요. 결과는 **Save
  Chain** 버튼으로 보관합니다([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## 길이와 싱크 {#duration-and-synchronization}

- 기본적으로 오디오 길이는 바뀌지 않습니다. 리버브, 에코, 무전 종료음은 뒤따르는 무음 속으로 울려 퍼지다가, 오디오가 끝나는 지점에서
  페이드 아웃됩니다.
- **Extend** 옵션(Space, Echo, Radio Events 이펙트)을 켜면 꼬리(여운)를 끝까지 살립니다. 실시간 재생에서도, 실행 결과에서도 Mixer 노드의
  트랙이나 Master, 또는 Voice Changer 노드의 Master가 그만큼 길어집니다. Voice Changer 노드의 New voice 섹션이나 Original voice 섹션에서는
  섹션 자체의 출력이 길어지지만, 변환으로 보내는 목소리는 길이가 그대로입니다.
- 무전 종료음이 있는 프리셋은 **Extend** 옵션이 켜져 있어, 마지막 송신의 종료음이 오디오 뒤에 들립니다.
- 오디오의 시작 지점은 절대 움직이지 않으므로 오디오와 영상의 싱크는 그대로 맞습니다.

## 알아 두면 좋은 점 {#good-to-know}

- **Custom Start and End** 프리셋에는 직접 준비한 소리가 필요합니다. 그 프리셋의 Radio Events 이펙트에서 **Start File** 항목과 **End File**
  항목으로 고르세요.
- **Anonymous** 프리셋은 창작용 음성 변조이며, 신원을 확실히 감춰 주는 익명화 도구가 아닙니다.
- **Codec Degradation** 프리셋은 품질 나쁜 디지털 전화 회선을 흉내 낸 것이며, 실제 코덱이 아닙니다.
