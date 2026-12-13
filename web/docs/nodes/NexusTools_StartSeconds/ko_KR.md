# Start Seconds - NexusTools {#start-seconds-nexustools}

버튼, 슬라이더, 숫자 필드로 시작 시간을 초 단위로 정하고, [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs)나 [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)로 보내 어디서 시작할지 정합니다.

`start_seconds` 출력은 단순한 숫자(FLOAT)이므로 다른 FLOAT 입력에도 쓸 수 있습니다. **Input** 표시 모드에서는 값을 `value_in` 소켓에서 대신 받을 수도 있습니다. 값은 워크플로와 함께 저장되어 그대로 나가며, 노드는 아무것도 계산하지 않습니다.

## 값 설정하기 {#setting-the-value}

노드는 ⚙ 패널에서 고르는 세 가지 **표시 모드** 중 하나로 값을 보여 줍니다.

| 모드 | 노드에 표시되는 내용 |
| --- | --- |
| **Buttons**(기본값) | 프리셋 버튼(공장 기본값: 0, 1, 2, 5, 10, 20초)과 숫자 필드. 현재 값의 버튼이 강조 표시됩니다. |
| **Slider** | 슬라이더와 숫자 필드. |
| **Input** | 숫자 필드만 표시되고, `value_in` 소켓이 활성화됩니다(아래 참고). |

모든 모드에서 필드에 값을 입력하거나, 필드에서 **Arrow Up** / **Arrow Down** 키를 눌러 **Step** 값만큼 움직일 수 있습니다(링크가 출력을 설정하는
동안은 제외). 값은 ⚙ 패널의 **Min** 값(기본값 0초)보다 작아지지 않으며, [아래](#when-it-feeds-a-load-audio-or-a-load-video)에서
설명하는 파일 길이 말고는 상한이 없습니다. 값은 마이크로초 단위까지 유지됩니다.

![Buttons 모드의 Start Seconds: 프리셋 버튼과 숫자 필드](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Slider 모드의 Start Seconds](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Input 모드의 Start Seconds: 숫자 필드만 표시](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## value_in 소켓 {#the-value-in-socket}

노드에는 입력 소켓 `value_in`(FLOAT) 하나가 있으며, 모든 모드에서 표시됩니다.

- **Input** 모드: `value_in` 소켓에 연결된 값이 노드의 출력이 됩니다. 필드는 읽기 전용이 되어 그 값을 표시합니다(값을 워크플로 실행
  시에만 알 수 있으면 비어 있고 **at run** 표시가 나옵니다). 아무것도 연결되지 않으면 숫자 필드의 값을 씁니다.
- **Buttons** 모드와 **Slider** 모드: 소켓이 **비활성** 상태입니다(라벨에 그렇게 표시됩니다). 새 연결은 메시지와 함께 거부됩니다. Input 모드에서
  만든 링크는 모드를 바꿔도 끊기지 않고 남지만, 무시됩니다. 노드는 자기 값을 출력하고, 링크로 값을 보내던 노드는 이 링크 때문에 실행되지는
  않습니다.

두 가지 링크는 항상 거부됩니다. [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) 노드에서 오는 링크(시작과 길이가 뒤바뀐 연결), 그리고
루프를 만드는 링크(이 노드가 직접 또는 다른 노드를 거쳐, 자신이 읽으려는 노드에 값을 보내는 경우)입니다. Start Seconds 노드는 다른 Start Seconds 노드의 값을 읽을 수 있습니다.

Input 모드의 노드가 값을 공급하는 Load Audio 노드나 Load Video 노드는, 연결된 값을 실행 전에 알 수 있으면(다른 Seconds 노드, Primitive Float)
그 값을 미리보기로 보여 줍니다. 그렇지 않으면 선택 구간이 실행 시에 정해진다고 표시합니다. 그 로더에서 다른 파일을 골라도, 값이
`value_in` 소켓에서 오는 노드는 바뀌지 않습니다.

**이전 워크플로**. `value_in` 소켓이 생기기 전에는 노드의 숨겨진 값에 링크를 연결할 수 있었습니다. 그 링크가 Duration Seconds 노드도 아니고
루프의 일부도 아닌 FLOAT에서 오면 `value_in` 소켓으로 옮겨지고 노드가 Input 모드로 바뀝니다. 실행 결과는 같습니다.
그 밖의 이런 링크는 원래 자리에 유지되며(이전처럼 계속 출력을 설정합니다), 불러올 때 메시지가 해당 노드를 알려 줍니다. 그 링크를 제거한 다음,
Input 모드에서 `value_in` 소켓에 연결하세요.

## Load Audio 또는 Load Video 노드에 값을 공급할 때 {#when-it-feeds-a-load-audio-or-a-load-video}

노드가 Load Audio 노드나 Load Video 노드의 `start_seconds` 입력에(직접 또는 경유점을 거쳐) 연결되어 있고 파일 길이를 알 수 있으면, 그
길이가 노드의 범위가 됩니다(여러 로더에 값을 보내면 가장 짧은 길이).

- 슬라이더는 그 길이에서 끝납니다;
- 그보다 큰 프리셋 버튼은 흐리게 표시되어 누를 수 없습니다;
- 필드 값은 그 길이를 넘을 수 없습니다(`value_in` 소켓으로 받은 값은 그대로 넘깁니다);
- 저장된 값이 파일보다 길면 파일 길이로 표시되고 출력되지만, 저장된 값 자체는 남아 있으므로 더 긴 파일에서는 그 값을 다시
  씁니다.

값을 보내는 Load Audio 노드나 Load Video 노드에서 다른 파일을 고르면 노드 값은 0으로 돌아갑니다. 단, 이 노드가 이런 로더에 하나 더
값을 보내고 있으면 그대로 둡니다. 워크플로를 열 때는 바뀌지 않습니다.

Start Seconds 노드는 Load Audio 노드나 Load Video 노드의 `start_seconds` 입력에만 연결됩니다. 이 노드들의 `duration_seconds` 입력으로 가는
링크는 거부됩니다(그곳에는 [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) 노드를 쓰세요).

## 설정 {#settings}

⚙ 패널에는 이 노드 자체의 설정이 있습니다.

- **Display mode**: Buttons, Slider 또는 Input. 즉시 적용됩니다.
- **Button color**: 선택된 프리셋 버튼의 색, 또는 **Use NexusTools default** 옵션(*Settings > NexusTools > Appearance*의 NexusTools Default Color를
  실시간으로 따라감). 즉시 적용됩니다.
- **Slider**: **Min**, **Max**(공장 기본값 0~20초), **Step**(공장 기본값 0.1초). Max 값은 Load Audio / Load Video의 파일 길이를 모를 때만 적용됩니다.
- **Preset buttons**: 버튼 값의 목록으로, 원하는 순서대로 둡니다. **Add** 버튼은 노드의 현재 값을 추가하며, 각 줄은 위로 올리거나, 아래로
  내리거나, 지울 수 있습니다.

**Save** 버튼은 패널의 내용을 이 노드에 적용합니다. **Save as default** 버튼은 이 설정을 새로 만드는 모든 Start Seconds 노드의 시작 설정으로도 만듭니다.
**Reset** 버튼은 저장해 둔 기본값을, **Factory reset** 버튼은 기본 제공 값을 보여 줍니다(둘 다 표시 모드와 버튼 색은
그대로 둡니다). 저장하기 전까지는 아무것도 바뀌지 않습니다. Max 값은 Min 값보다 커야 하고 Step 값은 0보다 커야 하며, 그렇지 않으면 패널이 이를 알리고
저장하지 않습니다.

![Start Seconds 설정 패널: Display mode, Button color, Slider, Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
