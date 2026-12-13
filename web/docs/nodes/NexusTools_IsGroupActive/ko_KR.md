# Is Group Active - NexusTools {#is-group-active-nexustools}

고른 그룹이 켜져 있는지 확인하고, 그 답인 `status`(BOOLEAN: TRUE 또는 FALSE)를 BOOLEAN을 받는 아무 노드로 보냅니다.

워크플로의 일부가 그룹 상태에 따라 움직이게 할 때 사용합니다. 그룹을 켜거나 끄고 실행 대기열에 넣으면, `status` 출력을 읽는 노드가 그에 따릅니다.

이 노드는 그룹을 **읽기만** 합니다. 그룹이나 노드를 음소거, 우회, 활성화하지 않으며, 노드를 그룹 안으로 넣거나 밖으로 빼지도 않습니다.
노드에서 그룹을 클릭하는 것은 어떤 그룹을 **관찰**할지 고르는 것일 뿐입니다. 그룹을 켜거나 끄려면 ComfyUI 자체의 명령(그룹 메뉴, 또는
그룹 안 노드의 음소거 / 우회 단축키)을 쓰세요. 그러면 노드가 바뀐 상태를 알려 줍니다.

## 활성 {#active}

그룹 안의 노드 중 하나라도 음소거(**Never**)나 우회(**Bypass**) 상태가 아니면 그 그룹은 **활성** 상태입니다. 노드의 중심이 그룹 안에
있으면 그 노드는 그룹 안에 있는 것으로 봅니다. ComfyUI 자체와 같은 규칙입니다. Is Group Active 노드는 자기 자신을 세지 않습니다.

| 그룹 안의 노드 | 그룹 |
| --- | --- |
| 모두 Always | 활성 |
| 모두 Never | 비활성 |
| 모두 Bypass | 비활성 |
| Always + Never, 또는 Always + Bypass | 활성 |
| 없음(빈 그룹) | 비활성 |

관찰하는 그룹이 **모두** 활성이면 `status` 출력은 TRUE이고, 하나라도 활성이 아니면 FALSE입니다. 이 값은 워크플로를 실행 대기열에 넣을 때
읽습니다. 그룹의 모드를 바꾸고 다시 실행 대기열에 넣으면 `status` 출력도 따라 바뀝니다. 빈 그룹은 오류가 아니라 그냥 비활성 그룹입니다.

## 그룹 버튼 {#the-group-buttons}

![두 그룹이 모두 비활성이고 Selection status가 FALSE로 표시된 Is Group Active 노드](asset/help/nodes/nexustools_is_group_active_01_main.webp)

버튼 하나가 그룹 하나입니다. 버튼에는 그룹의 제목, **관찰** 중일 때 나타나는 체크 상자와 외곽선, 현재 상태(**active** / **inactive**)가
표시됩니다. 버튼의 색은 꾸밈일 뿐이며([Appearance](#appearance) 참고), 상태를 나타내지 않습니다.

버튼 아래의 **Selection status → TRUE** 또는 **FALSE** 줄은 지금 실행 대기열에 넣으면 `status` 출력이 보낼 값입니다. Inverse 설정도
반영됩니다. Inverse 설정이 켜져 있으면 줄 끝에 **(Inverse)** 표시가 붙습니다.

노드는 그룹을 제목이 아니라 내부 id로 추적합니다. 그룹 이름이나 색을 바꿔도 계속 관찰되고, 제목이 같은 두 그룹은 서로 다른 버튼 두 개가
되며, 삭제된 그룹은 노드에서 그냥 사라집니다.

노드가 놓인 그래프(메인 워크플로, 또는 노드가 들어 있는 서브그래프)의 그룹만 목록에 표시됩니다. 다른 워크플로 탭의 그룹은 읽지 않습니다.

## 설정 {#settings}

노드의 **⚙** 버튼을 누르면 설정 패널이 열립니다. 컨트롤은 두 가지 방식으로 적용됩니다.

- **Groups** 설정(All / Pick)과 Pick 체크 상자는 **바로** 적용됩니다. Save 버튼을 누르지 않아도 노드의 목록이 즉시 바뀌고, 패널을 닫아도
  그대로 남습니다.
- **Selection**, **Inverse**, **Color mode**, **Custom color** 설정은 **Save** 버튼을 눌러야 적용됩니다. 그때까지 노드와 다음 실행은
  저장된 값을 쓰고, 패널을 닫으면(×, Escape) 바꾼 내용은 버려집니다. 패널이 열려 있는 동안 색은 노드의 버튼에 미리 표시됩니다.

**Save as default** 버튼은 노드를 저장한 다음, Groups, Selection, Inverse, Color mode, Custom color 설정을 새로 만드는 모든 Is Group
Active 노드의 시작값으로 만듭니다. 고르거나 관찰하는 그룹은 기본값이 되지 않습니다. 그 그룹은 한 워크플로에만 속하기 때문입니다. **Reset**
버튼은 저장해 둔 기본값을, **Factory reset** 버튼은 기본 제공 값을 보여 주며, Selection, Inverse, 색에만 해당합니다(Groups 설정은 그대로
둡니다). 유지하려면 Save 버튼을 누르세요.

### Groups {#groups}

- **All**(공장 기본값): 워크플로의 모든 그룹이 목록에 표시됩니다. 새 그룹은 나타나고, 삭제된 그룹은 사라집니다.
- **Pick**: 패널에서 체크한 그룹만 목록에 표시됩니다. 체크한 그룹이 없으면 노드에 아무것도 표시되지 않고 `status` 출력은 FALSE입니다.

### Selection {#selection}

- **Free**: 그룹을 몇 개든 관찰할 수 있습니다. **모든** 그룹이 활성일 때만 `status` 출력이 TRUE입니다.
- **Only one at a time**(공장 기본값): 최대 한 그룹. 다른 그룹을 클릭하면 선택이 그 그룹으로 옮겨 가고, 관찰 중인 그룹을 클릭하면 아무
  그룹도 관찰하지 않게 됩니다.
- **Always keep one on**: 노드에 그룹이 하나라도 표시되는 동안에는 정확히 한 그룹을 관찰합니다. 관찰 중인 그룹을 클릭해도 그대로 남으며,
  그 그룹이 삭제되면 목록의 첫 번째 그룹을 관찰합니다.

### 출력 {#output}

**Inverse** 설정은 관찰하는 그룹들을 합친 결과를 뒤집습니다. 모두 활성이면 FALSE, 그렇지 않으면 TRUE입니다. 아무것도 관찰하지 않을 때(고른
그룹이 없거나 고른 그룹이 삭제된 경우)는 Inverse 설정과 관계없이 `status` 출력이 **항상 FALSE**입니다.

### Appearance {#appearance}

- **Color mode**:
  - **NexusTools**: 모든 버튼이 **NexusTools Default Color** 설정(Settings › NexusTools)의 색을 쓰고, 그 설정을 따라갑니다.
  - **Group colors**: 각 버튼이 자기 그룹의 ComfyUI 색을 쓰고, 실시간으로 따라갑니다.
  - **Custom**: 모든 버튼이 **Custom color** 설정의 색을 씁니다.
- **Custom color**: Custom 모드에서 쓰는 색입니다. 색을 고르면 Color mode 설정이 Custom으로 바뀝니다.

저장된 기본값이 없는 새 노드와 **Factory reset** 버튼은 Color mode 설정을 NexusTools로 하고, 그 시점의 NexusTools Default Color를
Custom color로 씁니다. 글자는 밝은 색에서도 어두운 색에서도 잘 읽히며, 관찰하는 그룹에는 늘 외곽선이 남습니다.

![Is Group Active 설정 패널: Groups, Selection, Output, Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## 이전 워크플로 {#older-workflows}

노드는 내부 `active` 값을 스스로 정하며, 이 값을 위한 소켓은 없습니다. 예전 버전으로 만든 워크플로에는 `active` 값에 연결된 링크가 남아 있을
수 있습니다. 그 링크는 유지되어 그룹의 상태보다 우선하며, 워크플로를 열 때 경고 메시지가 이를 알려 줍니다. 노드가 다시 그룹을 읽게 하려면
그 링크를 지우세요. Is Active Group Switch 노드도 마찬가지입니다.
