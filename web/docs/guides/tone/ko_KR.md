# Tone {#tone}

Tone 이펙트는 목소리의 음색을 빠르게 다듬는 톤 셰이퍼입니다. 럼블(낮게 웅웅거리는 소리)을 없애고, 바디감이나 공기감을 더하고, 상자 안에서 말하는 듯한 답답한 울림을 걷어 내고, 목소리를 앞으로 끌어냅니다. 자체 필터를 쓰므로 스트립의 [EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx) 설정은 절대 바꾸지 않습니다.

**FX Loader - NexusTools** 노드에서 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Tone** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. 기본 제공 프리셋 중 상당수가 이미 이 이펙트를 씁니다(**Presets** 탭, [카탈로그](#doc/guides/fx_catalogue)). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있으며, 컨트롤을 움직이는 동안 바로 들립니다. FX 탭에서 이 이펙트 줄의 **?** 버튼이나 스트립 FX 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 컴프레서 앞에서 대사 정리: Low Cut으로 럼블과 핸들링 노이즈(마이크를 만지거나 움직일 때 나는 소리)를 막고, Mud를 조금 낮춰 목소리를 더 또렷하게 합니다.
- 방송이나 트레일러 목소리: Warmth와 Presence를 올리고 Air를 살짝 더합니다.
- 먹먹하거나 답답한 느낌(꿈, 속마음 목소리, 청력 손실): Air와 Presence를 낮춥니다.
- 원하는 주파수를 정확히 보정해야 할 때: Tone의 주파수는 고정되어 있으므로, 대신 스트립의 EQ를 사용하세요.
- 전화, 라디오, 확성기 소리: [Device](#doc/guides/device) 이펙트를 사용하세요. 저역과 고역을 잘라 내는 것은 물론, 기기의 공진과 디스토션도 더합니다.

## 설정 {#settings}

- **Profile**: **Default**에 이어, 기본 제공 프리셋에서 Tone이 쓰는 설정이 해당 프리셋 이름으로 표시되고(Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 프로필 이름 뒤에 "· Modified"가 붙습니다. **Save Profile** / **Load Profile** 버튼: [FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets) 참고. Default 프로필은 중립이 아닙니다. 값은 Low Cut 80 Hz, Warmth +2 dB, Mud 0 dB, Presence +3 dB, Air +2 dB, Output 0 dB입니다.
- **Low Cut**(Off, 1 Hz~1 kHz, 기본값 80 Hz): 이 주파수보다 낮은 소리를 서서히 잘라 냅니다(옥타브당 12 dB, 즉 주파수가 절반으로 내려갈 때마다 12 dB씩 작아짐). **높이면**: 소리가 얇아지고 럼블과 웅웅거림이 줄어듭니다. 300 Hz를 넘기면 작고 전화 같은 목소리가 됩니다. **낮추면** / Off: 저역이 모두 남습니다. 대사에는 보통 60~120 Hz를 씁니다.
- **Warmth**(-12 dB에서 +12 dB까지, 기본값 +2 dB): 약 150 Hz 아래를 모두 올리거나 내립니다("로우 셸프"). **높이면**: 더 풍성하고 깊고 가깝게 들립니다("라디오 목소리"). **낮추면**: 더 가볍고 얇아집니다.
- **Mud**(-12 dB에서 +12 dB까지, 기본값 0 dB): 350 Hz를 중심으로 한 대역을 올리거나 내립니다("벨": 그 주파수에서 가장 강하고, 멀어질수록 약해짐). **낮추면**(음수): 더 또렷해지고, 상자 안이나 "종이 상자" 속에서 말하는 듯한 답답함이 줄어듭니다. **높이면**: 두껍고 먹먹해집니다. 대사 정리에는 흔히 -2~-3 dB를 씁니다.
- **Presence**(-12 dB에서 +12 dB까지, 기본값 +3 dB): 말소리가 가장 잘 알아들리는 4 kHz를 중심으로 한 벨입니다. **높이면**: 목소리가 앞으로 나오고 알아듣기 쉬워지지만, 너무 올리면 귀에 거슬립니다. **낮추면**: 뒤로 물러나고 부드러워지며 둔해집니다.
- **Air**(-12 dB에서 +12 dB까지, 기본값 +2 dB): 약 11 kHz 위를 모두 올리거나 내립니다("하이 셸프"). **높이면**: 더 밝고 숨결이 살아나며 탁 트인 소리가 됩니다. **낮추면**: 더 어둡고 먹먹하며 오래된 소리가 됩니다.
- **Output**(-24 dB에서 +24 dB까지, 기본값 0 dB): 톤을 다듬은 뒤에 거는 게인입니다. 부스트하면 소리가 커지므로, 더한 부스트만큼 Output 값을 낮추면 원래 레벨로 돌아갑니다.

## 설정 간의 관계 {#how-the-settings-work-together}

- 처리 순서는 고정입니다. Low Cut, 그다음 Warmth, Mud, Presence, Air, 마지막으로 Output 순입니다. 대역마다 맡은 주파수가 달라서 서로 거의 영향을 주지 않습니다.
- Low Cut이 Off이고 모든 게인이 0 dB이면 소리는 바뀌지 않습니다.
- 부스트하면 다음 이펙트에도 더 세게 들어갑니다. 컴프레서는 더 많이 작동하고, 리미터는 더 많은 피크를 잡습니다.
- Processing 프리셋에서는 Tone이 컴프레서와 리미터보다 앞, 맨 처음에 옵니다. 그래서 컴프레서는 이미 다듬어진 목소리에 반응합니다.

## 영상 연출 활용 {#cinematic-uses}

- 깔끔한 대사: **Clean Dialogue** 프로필(Low Cut 80 Hz, Mud -2 dB, Presence +1.5 dB). 무게감과 공기감을 조금 더 원하면 **Cinema Dialogue** 프로필.
- 트레일러나 라디오 아나운서: **Movie Trailer** 또는 **Radio Announcer** 프로필(Warmth +4~+6 dB, Presence +2.5~+3 dB, Air +2 dB)을 쓰고, 그 뒤에 컴프레서를 둡니다.
- 가깝고 은밀한 목소리: **ASMR** 프로필(Low Cut 40 Hz, Warmth +4 dB, Air +5 dB).
- 먹먹해진 청각: **Hearing Loss** 프로필(Presence -6 dB, Air -12 dB)에 이어 [Device](#doc/guides/device) 이펙트, 그리고 [Noise](#doc/guides/noise) 이펙트로 만든 삐 하는 이명.
- 유리창 너머: [Perspective](#doc/guides/perspective) 이펙트 뒤에 **Behind Glass** 프로필(Low Cut 250 Hz).

## 제한 사항 {#limitations}

- 다섯 주파수와 Low Cut의 기울기는 고정되어 있습니다. 대역을 옮기거나 폭을 좁히고 넓힐 수 없습니다. 그런 조정은 스트립의 EQ에서 할 수 있습니다.
- 소리가 크든 작든 모든 소리를 똑같이 다듬습니다. 귀에 거슬리는 "s" 소리(치찰음)를 그 소리가 날 때만 줄이거나, 노이즈를 제거할 수는 없습니다.
- 샘플레이트가 낮은 오디오(약 24 kHz 미만)에서는 Air가 샘플레이트의 45 % 위치로 내려갑니다. 그 오디오에서 도달할 수 있는 가장 높은 위치입니다.
- 지연도, 꼬리(여운)도 더하지 않습니다. 실시간으로 들은 소리와 실행 결과가 같습니다.
