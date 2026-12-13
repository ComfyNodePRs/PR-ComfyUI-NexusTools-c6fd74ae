# Duration Seconds - NexusTools {#duration-seconds-nexustools}

버튼, 슬라이더, 숫자 필드로 길이를 초 단위로 정하고, [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs)나 [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)로 보내 얼마만큼 남길지 정합니다.

`duration_seconds` 출력은 단순한 숫자(FLOAT)이므로 다른 FLOAT 입력에도 쓸 수 있습니다. [Start Seconds](#doc/nodes/NexusTools_StartSeconds) 노드와 똑같이 동작하며, 기본값만 다릅니다.

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| 기본값 | 0초 | 5초 |
| 기본 제공 프리셋 버튼 | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| 슬라이더 Min / Max / Step 공장 기본값 | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Buttons 모드의 Duration Seconds 노드](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Slider 모드의 Duration Seconds 노드](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Input 모드의 Duration Seconds 노드](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

나머지는 모두 Start Seconds 페이지에 설명된 대로 동작합니다.

- 세 가지 [표시 모드](#doc/nodes/NexusTools_StartSeconds#setting-the-value)(Buttons, Slider, Input), 숫자 입력란, 그리고
  Arrow Up / Arrow Down 키;
- Input 모드에서만 활성화되는 [value_in 소켓](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket). Start Seconds 노드에서 오는 링크(시작과 길이가 뒤바뀐 연결)나
  루프를 만드는 링크는 거부됩니다;
- [Load Audio / Load Video 제한](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video): 파일 길이를 알고 있는
  로더에 연결되면 노드는 그 길이를 넘을 수 없으며, 저장된 값이 더 길면 값은 그대로 두고 파일 길이를 출력합니다. 그 로더에서 다른 파일을
  고르면 값이 새 파일의 전체 길이로 설정됩니다. 단, 이 노드가 다른 로더에도 연결되어 있으면 그렇지 않습니다;
- **Save as default** 버튼을 포함한 [⚙ 패널](#doc/nodes/NexusTools_StartSeconds#settings). 노드 유형마다 자체 기본값이 있으므로,
  Duration Seconds 노드의 기본값을 저장해도 Start Seconds 노드는 바뀌지 않습니다.

Duration Seconds 노드는 Load Audio 또는 Load Video 노드의 `duration_seconds` 입력에만 연결됩니다. 두 노드의 `start_seconds` 입력으로 가는 링크는 거부됩니다.

![Duration Seconds 설정 패널. Start Seconds 노드와 같으며 길이에 맞는 기본값을 사용합니다](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
