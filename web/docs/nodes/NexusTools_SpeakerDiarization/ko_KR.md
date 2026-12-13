# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

녹음을 화자별 트랙으로 최대 **4**개까지 나누고, `vocals`(목소리만)와 `non_vocals`(목소리를 뺀 나머지 전부)도 함께 출력합니다.

한 사람의 목소리만 따로 떼어 낼 때 씁니다. 예를 들어 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드나 [Mixer](#doc/nodes/NexusTools_Mixer) 노드 앞에 둡니다. 화자 분할이란 누가 언제 말하는지 찾아내는 작업입니다. 이 노드에는 목소리를 나머지 소리에서 떼어 낼 [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) 노드와 화자를 구분할 [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드가 필요합니다. 파형 편집기에서 결과를 확인하고, 들어 보고, 직접 고칠 수 있습니다.

![Pause 상태의 Speaker Diarization 노드: Regenerate, Continue, Manual Selection, 그리고 화자, 보컬, 보컬 외 소리의 파형](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## 연결 {#connections}

| 입력 | 내용 |
| --- | --- |
| `separation_model` | [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) 노드에서 오는 모델입니다. 필수입니다. |
| `diarization_models` | Diarization Models Loader 노드에서 오는 번들입니다. 선택 사항이며, **Manual Selection** 옵션이 ON이면 필요 없습니다. |
| `audio` | 처리할 오디오(여러 소리가 섞인 믹스)입니다. |
| `num_speakers` | `0`: 모델이 화자 수를 찾습니다. `1`-`4`: 화자 수를 직접 지정합니다. |

| 출력 | 내용 |
| --- | --- |
| `speaker_1` ... `speaker_4` | 화자마다 입력과 길이가 같은 트랙 하나입니다. 그 화자의 리전 안에는 보컬이, 나머지 부분에는 무음이 들어갑니다. 쓰이지 않은 화자는 전체 길이가 무음인 트랙이 됩니다. |
| `vocals` | 분리된 보컬입니다. |
| `non_vocals` | 보컬을 뺀 나머지 전부입니다. |
| `segments_info` | 리전 목록과 리전이 만들어진 방식입니다(아래 [segments_info](#segments-info) 참고). |
| `num_speakers` | 찾아낸 화자 수입니다(Manual Selection 모드에서는 리전이 하나 이상 있는 화자의 수, 하나도 없으면 `0`). |

화자 트랙은 항상 `vocals` 출력에서 잘라 내며, 원본 믹스에서 잘라 내는 일은 없습니다.

## 실행되는 모델 {#which-model-runs}

로더에서 켜 둔 모델이 실행되며, 로더에서는 하나만 켤 수 있습니다. 그 모델이 준비되지 않았으면(파일이 없거나, 일부만 있거나,
Python 패키지가 없으면) 노드가 오류와 함께 멈춥니다. 다른 모델을 조용히 대신 쓰는 일은 없습니다. 켜진 모델이 없거나, 여러 모델이
켜져 있거나, 로더가 연결되어 있지 않으면 그렇다고 알려 주는 오류가 납니다.

모델 D는 `num_speakers` 값(1~4)을 직접 지정해야 하고, 겹치는 발화(중첩 발화)를 두 트랙에 함께 넣지 않습니다.
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) 페이지를 참고하세요.

실행되는 모델만 불러옵니다. 상태 표시의 뜻은
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status) 페이지에 설명되어 있습니다.

## Minimum Region Duration {#minimum-region-duration}

기침 소리나 다른 화자에게 잘못 배정된 한 단어처럼 아주 짧은 리전을 없앨 때 씁니다. 이 Speaker 노드의 ⚙ 패널(**Diarization**
섹션)에 있는 설정으로, 범위는 0~5000 ms, 기본값은 0입니다. 화자 분할이 끝나면 이 값보다 짧은 화자 리전이 모두 제거됩니다. 길이가
정확히 이 값인 리전은 남으며, 0이면 모든 리전이 남습니다. 경계는 움직이지 않고, 이웃한 리전이 합쳐지지도 않으며, 겹친 부분도 그대로
남습니다. 리전이 하나도 남지 않은 화자는
없어지고 그 뒤의 화자들이 한 트랙씩 앞으로 당겨집니다(예를 들어 `speaker_3` 출력이 `speaker_2` 출력이 됩니다). 이때 `num_speakers`
출력은 남은 화자만 세고, `segments_info` 출력에 이 사실이 기록됩니다. 이 규칙은 A, B, C, D 모든 모델에 똑같이 적용됩니다.

값을 바꿔도 표시된 파형은 달라지지 않습니다. **Save** 버튼을 누른 뒤 Run 또는 Regenerate를 실행해야 새 결과가 나옵니다. 이 설정이
생기기 전에 저장한 워크플로는 예전 `min_duration_on_ms` 입력에 있던 값을 그대로 씁니다.

## Manual Selection {#manual-selection}

**Manual Selection** 옵션을 ON으로 하면 화자 분할을 건너뛰고, 화자마다 리전을 직접 그립니다. 보컬 분리는 그대로 하지만 화자 분할
모델은 불러오지도 실행하지도 않으므로 로더가 필요 없습니다. 화자 트랙은 직접 그린 리전 안에서만 보컬을 잘라 냅니다.
`diarization_models` 입력, `num_speakers` 입력, Minimum Region Duration 설정은 아무 영향도 주지 않습니다. 예외: 다른 화자 분할 모델을 선택하면 다음 Run이 그 모델로 화자 분할을 합니다(아래 참고).

Manual Selection 옵션을 ON으로 바꾸면 지금 표시된 리전이 출발점으로 그대로 남으므로, 처음부터 다시 하지 않고 자동 결과를 고칠 수
있습니다. **Clear Regions** 버튼은 레인 4개를 모두 비웁니다.

**화자 분할 모델을 바꿨을 때.** 수동 리전은 출발점이 된 자동 결과의 화자 분할 모델을 기억합니다. 그 모델이 Diarization Models Loader에서 선택되어 있는 동안에는 Run(Pause 모드든 Pass 모드든)이 리전을 그대로 씁니다. 다른 모델을 선택하면 다음 Run이 Pause 모드와 Pass 모드 모두에서 그 모델로 자동 화자 분할을 합니다. 리전은 그것이 성공했을 때만 바뀌고, 그때 Manual Selection 옵션이 꺼집니다. 실패하거나 중단되면 Manual Selection 옵션과 리전은 그대로 남습니다. 모델을 선택하기만 해서는 리전이 바뀌지 않으며, 원래 모델을 다시 선택하면 변경이 취소됩니다. 자동 결과 없이 그린 리전이나 이전 NexusTools 버전으로 저장된 리전은 모델을 기억하지 않으므로 Run이 그대로 씁니다. **Continue** 버튼은 모델을 실행하지 않고 표시된 리전을 보냅니다. **Regenerate** 버튼은 항상 선택된 모델로 자동 화자 분할을 합니다.

## 파형 편집기와 재생 {#waveform-editor-and-playback}

실행이 끝나면 화자마다 레인이 하나씩 생깁니다. 레인에는 보컬 파형이 표시되고, 그 위에 해당 화자의 리전이 겹쳐 표시됩니다.

- **자동 결과는 읽기 전용입니다**. 리전을 클릭하면 그 리전이 선택되고 재생 헤드가 그 위치로 옮겨집니다. 리전 위에 마우스를
  올리면 그 리전이 반복 재생됩니다.
- **Manual Selection 옵션을 켜면 레인을 편집할 수 있습니다**. 레인의 빈 곳을 드래그하면 리전이 만들어지고, 가장자리를 드래그하면
  길이가, 가운데를 드래그하면 위치가 바뀝니다. Delete 키를 누르면 선택한 리전이 지워지고, Start / End 값을 정확히 입력할 수도
  있습니다. 같은 레인의 리전끼리는 겹칠 수 없습니다. 편집기를 한 번 클릭한 뒤에는 **Ctrl+Z** 키로 실행 취소(**Clear Regions** 동작도 포함),
  **Ctrl+Shift+Z** 또는 **Ctrl+Y** 키로 다시 실행하고, **Ctrl+C**, **Ctrl+X**, **Ctrl+V** 키로 선택한 리전을 복사, 잘라내기,
  붙여넣기합니다.
- 레인의 **Play** 버튼은 그 화자의 트랙을 재생 헤드 위치부터 재생하고, 일시 정지할 때까지 반복합니다. 항상 가장 최근에 편집한
  내용이 반영되므로 다시 Run을 실행할 필요가 없습니다.

## Pause, Pass, Regenerate 및 Continue {#pause-pass-regenerate-and-continue}

이 컨트롤은 노드 위의 블록에 있습니다. 워크플로가 언제 Speaker 노드를 지나 계속 진행할지만 정할 뿐, 노드가 계산하는 내용은 바꾸지
않습니다.

| 컨트롤 | 기능 |
| --- | --- |
| **Pause** | 일반 Run에서 워크플로가 이 노드에서 멈추므로 결과를 확인하고 편집할 수 있습니다. 이 노드 뒤쪽의 노드는 실행되지 않습니다. 결과는 **Continue** 버튼을 위해 보관됩니다. |
| **Pass** | 노드가 다른 노드와 똑같이 동작해, 워크플로가 멈추지 않고 그대로 지나갑니다. Continue용 결과는 보관되지 않으며, 필요하지도 않습니다. |
| **Continue** | Pause 모드 전용입니다. Speaker 노드와 그 앞의 노드를 다시 실행하지 않고, 일시 정지된 결과에서 이 노드 **뒤쪽**의 워크플로를 이어서 실행합니다([Continue](#continue) 참고). 스위치는 Pause에 그대로 남습니다. Regenerate Scope 설정의 영향을 받지 않습니다. Pass 모드에서는 Manual Selection으로 편집한 뒤에만 나타납니다([Continue](#continue) 참고). |
| **Regenerate** | 현재 설정으로 이 노드를 다시 실행하며, Pause 모드와 Pass 모드에서 모두 쓸 수 있습니다. 이 노드가 마지막으로 성공한 실행 이후 무언가 바뀌었을 때만 누를 수 있습니다. 로더의 스위치, 그리고 [Regenerate Scope](#regenerate-scope) 설정에 따라 앞쪽 노드의 변경도 여기에 포함됩니다. 실행할 수 없을 때는 그 이유를 알려 줍니다(아래 참고). Manual Selection 옵션이 ON이면 Regenerate 버튼은 Manual Selection 옵션을 끄고 자동 화자 분할을 실행합니다. Manual Selection 결과가 표시되어 있는 동안에는 바뀐 것이 없어도 누를 수 있으며, 선택된 모델의 자동 화자 분할로 돌아갑니다. 실패하거나 중단되면 Manual Selection 옵션과 리전이 되돌아옵니다. |

서브그래프 안에 있는 Speaker 노드에서는 Regenerate와 Continue를 쓸 수 없습니다. Pause와 Pass는 서브그래프 안에서도 동작합니다.

## Regenerate Scope {#regenerate-scope}

**Regenerate Scope** 설정은 **Regenerate** 버튼이 무엇을 다시 실행할지 정합니다. 이 Speaker 노드의 ⚙ 패널(**Regenerate** 섹션)에 있는
설정이며, 워크플로와 함께 저장됩니다([설정](#settings) 참고). 이 설정을 바꾼다고 무언가 실행되지는 않습니다.

| 값 | Regenerate 동작 |
| --- | --- |
| **Automatic (Group / Workflow)**(기본값) | Speaker 노드가 그룹 밖에 있으면: 평소처럼 워크플로 전체를 실행합니다. 쓸 수 있는 그룹 안에 있으면: [범위 지정 Regenerate](#scoped-regenerate)를 실행합니다. 쓸 수 없는 그룹 안에 있으면: 메시지를 표시하고 멈춥니다. |
| **Full Workflow** | Speaker 노드가 그룹 안에 있든 없든 항상 평소처럼 워크플로 전체를 실행합니다. |
| **Current Group** | Speaker 노드를 감싼 쓸 수 있는 그룹과 범위 지정 체크포인트가 있어야 합니다. 워크플로 전체를 실행하는 일은 없습니다. |

*쓸 수 있는 그룹*이란 Speaker Diarization 노드를 포함하고 경계를 정확히 파악할 수 있는 그룹입니다(예를 들어 그룹 밖으로 나갔다가
다시 들어오는 연결 경로가 있으면 쓸 수 없는 그룹이 됩니다).

**NexusTools는 워크플로 전체 실행으로 몰래 바꾸지 않습니다**. Automatic 값이 지금 그룹을 사용하고 있거나 Current Group 값이 선택되어
있는데 범위 지정 Regenerate를 할 수 없으면, NexusTools는 **멈춥니다**. 이유를 알려 주는 메시지가 표시되고, 실행 대기열에는 아무것도
추가되지 않습니다. 워크플로 전체는 **Full Workflow** 값을 골랐을 때(또는 직접 Queue Prompt를 눌렀을 때)만 실행됩니다.
대표적인 이유는 다음과 같습니다.

| 메시지 | 이유 |
| --- | --- |
| Speaker is not inside a usable group. | Current Group 값이 선택되어 있는데 Speaker 노드가 어느 그룹에도 들어 있지 않습니다. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | 쓸 수 없는 그룹: 경계를 파악할 수 없습니다. |
| Speaker checkpoint is no longer available. Run the workflow again. | 체크포인트 없음: 아직 아무것도 캡처되지 않았거나 캡처가 사라졌습니다. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | 그룹 경계가 바뀜: 그룹으로 들어오는 연결이 마지막 실행 때와 다릅니다. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | 지원하지 않는 DATA 경계: 오디오가 아닌 데이터가 그룹으로 들어옵니다. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | 그룹 밖 DATA에 의존: 뒤쪽의 어떤 노드가 그룹 밖에서 오는 데이터를 필요로 하는데, 그 데이터는 캡처되지 않았습니다. |

다른 메시지도 마찬가지입니다. Queue Prompt로 워크플로를 다시 실행한 뒤 Regenerate를 누르세요.

## 범위 지정 Regenerate {#scoped-regenerate}

Regenerate가 범위 지정으로 동작할 때(Automatic 또는 Current Group 값이고 Speaker 노드가 쓸 수 있는 그룹 안에 있을 때)는 워크플로
전체를 다시 실행하지 않습니다.

- 일반 Run(Queue Prompt)을 할 때마다 **그룹으로 들어오는 오디오가 캡처됩니다**. Regenerate는 캡처한 오디오를 다시 쓰므로, 그룹
  앞쪽의 무거운 작업(오디오 불러오기, 생성, 처리)은 다시 실행되지 **않습니다**.
- Speaker 노드를 포함해 **그룹 안의** 노드는 현재 값으로 다시 계산됩니다.
- **그룹 밖에서** 들어오는 설정(모델, 숫자, 스위치)은 현재 값을 따릅니다. 그중 하나를 바꿨다면 다시 실행할 때 새 값이 쓰입니다.
- **Pause:** 실행이 Speaker 노드에서 멈추고, 뒤쪽의 노드는 실행되지 않습니다. **Pass:** 다시 실행한 뒤 Speaker 노드 뒤쪽으로
  워크플로가 계속 진행됩니다.
- **고정된 앞쪽 데이터**만 바꾼 경우(예: 그룹 앞에서 새 소스 파일이나 새 시드를 고른 경우)에는 범위 지정 Regenerate를 누를 수
  없습니다. 어차피 캡처한 오디오를 다시 쓰기 때문입니다. 이런 변경은 Queue Prompt로 반영하세요.
- 일반 **Queue Prompt** 실행이 성공하면 **캡처가 새로 갱신됩니다**. Regenerate는 캡처를 그대로 두므로 원하는 만큼 반복할 수
  있습니다. 페이지를 새로 고침하면 캡처가 없는 상태로 시작하므로, 먼저 워크플로를 한 번 실행하세요.
- 무언가 바뀌었지만 범위 지정으로 다시 실행할 수 없을 때는 Regenerate 버튼이 그대로 활성 상태로 남고, 누르면 그 이유를 알려 줍니다.

## Continue {#continue}

**Pause** 모드에서 Speaker 노드의 결과가 성공적으로 나오면, **Continue** 버튼은 바로 그 결과를 다시 써서 Speaker 노드
**뒤쪽**만 실행합니다. Speaker 노드, 그 앞의 노드, 앞쪽의 무거운 오디오 생성은 다시 실행되지 **않습니다**. ComfyUI의 일반 실행
캐시를 더 이상 쓸 수 없더라도 Continue는 일시 정지된 Speaker 결과를 다시 씁니다.

- **Pause 모드 전용입니다**. Pause 모드에서 Run 또는 Regenerate가 성공하면 그 결과가 Continue를 위해 보관됩니다. **Pass** 모드에서는
  워크플로가 이미 스스로 뒤쪽으로 진행하므로 Continue용 결과를 보관하지 않습니다. 예외가 하나 있습니다. Pass 모드에서 Manual
  Selection으로 편집한 뒤에는, Continue가 편집한 리전을 마지막 결과의 보컬에 적용하고 Speaker 노드를 다시 실행하지 않은 채 뒤쪽으로
  진행합니다.
- **뒤쪽 노드는 현재 값을 씁니다**. 일시 정지된 Speaker 결과는 고정되어 있지만, 그 뒤의 노드는 **현재** 값을 씁니다. 예를 들어
  Pause 상태에서 Speaker 노드 뒤의 게인이나 이펙트를 바꾸고 Continue를 누르면, 같은 Speaker 결과가 새 설정을 거쳐 나옵니다.
- **원하는 만큼 반복할 수 있습니다**. Continue는 매번 같은 일시 정지 결과를 쓰므로, Speaker 노드를 실행하지 않고 뒤쪽 노드를
  조정하며 Continue를 다시 누를 수 있습니다. Continue가 새 Speaker 결과를 만드는 일은 없습니다.
- **Regenerate와 Continue의 차이**. **Regenerate** 버튼은 Speaker 노드를 다시 계산합니다(범위 지정일 때는 그룹 입력에서부터).
  **Continue** 버튼은 지금의 일시 정지 결과를 그대로 두고 뒤쪽으로 진행합니다. Pause 모드에서 Regenerate가 성공하면, 이후의
  Continue는 그 새 결과를 씁니다.

### Continue를 사용할 수 없는 경우 {#when-continue-cannot-be-used}

Continue는 아직 Speaker 노드와 맞는 결과만 다시 씁니다. Speaker 노드의 결과를 바꿀 만한 변경(Speaker 설정, 앞쪽이나
그룹 안의 관련 변경, 로더의 스위치)이 있으면 예전 결과는 더 이상 맞지 않습니다. 먼저 Pause 모드에서 Regenerate(또는 Run)를
실행하세요. 그 결과가 이후 Continue에 쓰입니다. 같은 오디오에서 Manual Selection으로 편집했거나 **Clear Regions** 버튼을 누른 경우는
예외입니다. Continue가 그 리전을 일시 정지된 보컬에 바로 적용합니다. 그사이 다른 화자 분할 모델을 선택했어도 마찬가지입니다. Continue 버튼은 편집한 리전을 보내고 그 모델은 실행하지 않습니다. 자동 결과에서 다른 모델이 선택되어 있으면 결과가 오래된 것이므로 먼저 Run이나 Regenerate를 하세요.

**NexusTools는 몰래 다른 방식으로 실행하지 않습니다**. Continue용 결과가 없거나, 손상되었거나, 오래되었거나, 아래 제한 때문에 보관되지
않았으면 NexusTools는 **멈춥니다**. 이유를 알려 주는 메시지가 표시되고, 실행 대기열에는 아무것도 추가되지 않습니다. Speaker 노드도,
앞쪽 노드도 다시 실행하지 않으며, 워크플로 전체도 실행하지 않습니다.

| 메시지 | 의미 |
| --- | --- |
| No Speaker Continue checkpoint is available. | 아직 보관된 결과가 없습니다. 먼저 Pause 모드에서 워크플로를 실행하세요. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | 보관된 결과가 없어졌거나 손상되었습니다. |
| Speaker changed. Regenerate before Continue. | 일시 정지된 결과가 나온 뒤 Speaker 노드가 바뀌었습니다. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | 오디오가 [Continue 체크포인트 제한](#continue-checkpoint-limit)(여기서는 3분)보다 길었습니다. 이 제한은 이 Speaker 노드의 ⚙ 패널에 있습니다. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | 뒤쪽의 어떤 노드가 보관된 결과 밖에서 오는 데이터를 필요로 합니다. |
| Nothing after Speaker to continue. | Speaker 노드 뒤쪽에 출력 노드가 없습니다. |
| Speaker preview audio is no longer available. Run the workflow again. | Pass 모드에서 Manual Selection으로 편집한 뒤의 Continue: 마지막 결과의 미리보기 오디오가 사라졌습니다. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Pass 모드에서 Manual Selection으로 편집한 뒤의 Continue: 미리보기 오디오를 쓸 수 없습니다. |

다른 메시지도 마찬가지입니다. Queue Prompt로 워크플로를 다시 실행한 뒤 Continue를 누르세요.

### Continue 체크포인트 제한 {#continue-checkpoint-limit}

Continue 체크포인트 제한은 Continue를 위해 보관할 일시 정지 결과의 최대 길이입니다. **1 minute**, **3 minutes**(기본값),
**5 minutes**, **10 minutes**, **20 minutes** 중에서 고릅니다. 이 Speaker 노드의 ⚙ 패널(**Continue > Maximum audio duration**)에
있는 설정이며, 워크플로와 함께 저장됩니다([설정](#settings) 참고).

- Continue를 위해 보관하는 결과에**만** 적용됩니다. Speaker 노드가 처리할 수 있는 길이를 제한하지 않으며, Regenerate에도 영향을
  주지 않습니다.
- 더 긴 오디오도 평소대로 처리됩니다. Continue용 결과만 보관되지 않으며, Continue를 누르면 그렇게 알려 줍니다.
- 바꾼 값은 **이후의** 실행에만 적용됩니다. 예를 들어 제한이 3분일 때 4분짜리 오디오는 Continue용 결과가 보관되지 않습니다. 제한을
  5분으로 올려도 이미 나온 결과에 Continue용 결과가 생기지는 않습니다. Pause 모드에서 Speaker 노드를 다시 Run 또는 Regenerate한 뒤
  Continue를 누르세요.

### 새로 고침 또는 재시작 후 {#after-a-reload-or-a-restart}

Continue용 결과는 현재 페이지 세션에만 있습니다. 페이지를 새로 고침하거나, 워크플로를 다시 열거나, ComfyUI를 다시 시작했다면 이
결과가 남아 있다고 기대하지 마세요. Continue를 누르기 전에 Pause 모드에서 Speaker 노드를 다시 Run 또는 Regenerate하세요.

## 설정 {#settings}

Speaker 노드를 선택하고 ComfyUI 선택 도구 상자의 ⚙ 버튼을 누르면 **Speaker Settings** 패널이 열립니다. 이 설정은 **이 노드**의 것입니다. 노드와 함께
워크플로에 저장되며, Speaker 노드를 복사하거나 복제하면 설정도 함께 따라갑니다. Speaker 노드 두 개가 서로 다른 설정을 가질 수 있습니다.

| 섹션 | 설정 |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration)(ms 단위). |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration**: [Continue 체크포인트 제한](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior**: 새 Speaker 노드가 Pause와 Pass 중 어느 상태로 시작할지 정합니다. Save as default 버튼을 쓸 때만 의미가 있으며, 이 Speaker 노드는 노드에서 고른 Pause \| Pass 상태를 그대로 유지합니다. |
| **Notifications** | 이 Speaker 노드가 Pause에서 멈췄을 때 알리는 방식입니다. **Global**(NexusTools 설정을 따름) 또는 **Custom**(이 노드만의 선택)을 고르며, Custom에서는 **Beep**(소리 선택 포함)과 **Beep Visual**(효과와 색상, Center Alert에서는 Alert Message 선택 포함) 중 하나를 쓰거나 둘 다 쓰지 않습니다. |
| **Waveform** | 화자 레인마다의 색상과 보컬 / 보컬 외 소리 파형의 색상, 화자 레인, 보컬 레인, 보컬 외 소리 레인의 높이, 그리고 레인 사이의 **Waveform Gap** 간격(0~16 px). 레인을 높였을 때 노드 높이가 모자라면 노드가 알맞게 커집니다. |
| **Buttons** | **Regenerate**, **Continue**, **Manual Selection**(켜져 있을 때), **Clear Regions** 버튼의 색상. Pause와 Pass 버튼은 NexusTools의 Pause / Pass 색상(*Settings > NexusTools > Appearance*)을 씁니다. |

패널이 열려 있는 동안에는 바꾼 내용이 노드에 바로 보이지만, 저장하기 전까지는 아무것도 남지 않습니다.

- **Save**: 설정을 이 Speaker 노드에 적용합니다. 새 Minimum Region Duration 값은 다음 Run 또는 Regenerate부터 쓰입니다.
- **Save as default**: 이 Speaker 노드에 저장한 다음, 이 설정을 앞으로 만들 **새** Speaker 노드의 시작 설정으로 삼습니다. 기존 Speaker
  노드와 워크플로는 각자의 설정을 유지합니다. Notifications 설정은 기본값에 들어가지 않으며, 새 Speaker 노드는 Global 값을 씁니다.
- **Reset** 버튼은 저장해 둔 기본값을, **Factory reset** 버튼은 기본 제공 설정(그리고 Pause)을 패널에 불러옵니다. 둘 다
  Notifications 설정을 Global 값으로 되돌리며, 그 자체로는 아무것도 저장하지 않습니다.
- 그 밖의 방법(×, Escape 키, 패널 바깥 클릭)으로 패널을 닫으면 변경이 취소됩니다.

저장해 둔 기본값은 *Settings > NexusTools > Node Defaults*에서 내보내거나, 가져오거나, 재설정할 수 있습니다. Speaker 노드마다 설정을
갖기 전에 저장한 워크플로의 Speaker 노드는, 당시 이 설치 환경에서 Speaker 노드에 쓰던 설정으로 열립니다. 더 새로운 버전의
NexusTools에서 저장한 설정은 표시되지만 바꿀 수 없으며, 패널에 그렇게 안내됩니다.

![Speaker Settings 패널: Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform, Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

결과를 설명하는 데이터로, 이 값을 읽는 노드나 스크립트를 위한 것입니다. `schema_version` 1: `num_speakers_detected`, `segments`
(각각 `start_sec`, `end_sec`, `speaker_index`를 가지며, `speaker_index`는 0부터 시작해 0이 `speaker_1`입니다), `notes`, `source`. `source` 값은 `automatic`, `edited`
(저장한 편집 리전이 자동 결과를 대신함), `manual` 중 하나입니다.
