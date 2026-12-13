# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

고른 그룹이 켜져 있는지에 따라 두 입력 중 하나를 고릅니다. 활성이면 `input_A` 입력, 아니면 `input_B` 입력입니다.

그룹을 켜고 끄는 것만으로 두 이미지, 모델, 텍스트 등 어떤 값이든 맞바꿀 때 사용합니다. 고른 값은 들어온 그대로 나가며, 변환하거나 복사하지 않습니다.

그룹을 고르고 읽는 방식은 [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) 노드와 완전히 같습니다. 같은 버튼, 같은 ⚙ 설정
(Groups, Selection, Output, Appearance), 그리고 **활성** 판단 규칙도 같습니다. 버튼 아래 줄에는 판단 결과와, 지금 실행 대기열에 넣으면
출력될 입력이 표시됩니다. 예: **Selection status → TRUE → output input_A** (Inverse 설정이 켜져 있으면 TRUE 또는 FALSE 뒤에 **(Inverse)** 표시가 붙습니다).
이전 워크플로에서 내부 `active` 입력에 연결된 링크는 Is Group Active 노드와 같은 방식으로 처리됩니다.

![input_A, input_B 입력과 그룹 버튼이 있는 Is Active Group Switch: Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Is Group Active 노드와 같은 Is Active Group Switch 설정 패널](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## 선택된 입력만 실행됩니다 {#only-the-chosen-input-runs}

판단 결과는 워크플로를 실행 대기열에 넣을 때 읽습니다. 그다음 고른 입력만 계산됩니다. `input_A` 입력이 선택되면 `input_B` 입력에 연결된
노드들은 이 스위치를 위해 실행되지 않으며, 반대의 경우도 마찬가지입니다. 그룹의 상태를 바꾸고 다시 실행 대기열에 넣으면 스위치가 그 상태를
따르고, 다른 분기가 실행됩니다(전에 실행된 적이 있으면 ComfyUI 캐시에서 가져옵니다).

스위치가 막을 수 없는 경우가 두 가지 있습니다. 고르지 않은 분기의 노드라도 다른 무언가가 필요로 하면(다른 출력, 또는 두 분기가 공유하는 노드) 실행되며,
ComfyUI가 이미 캐시한 결과는 재사용됩니다.

## 입력 {#inputs}

- `input_A`, `input_B`: 모든 타입. 하나가 연결되면 다른 하나와 `output` 출력이 그 타입을 따릅니다.
- 어느 쪽이든 연결하지 않거나 음소거된 그룹에서 오게 해도 됩니다. 고른 입력만 스위치에 들어오면 됩니다. 고른 입력이 없으면 아무것도 보내지
  않는 대신, 그 입력을 알려 주는 오류와 함께 실행이 멈춥니다.
