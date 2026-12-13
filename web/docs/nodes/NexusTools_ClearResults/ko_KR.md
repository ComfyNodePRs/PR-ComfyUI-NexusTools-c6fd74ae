# Clear Results - NexusTools {#clear-results-nexustools}

화면에 있는 워크플로의 NexusTools 노드들이 표시하는 모든 결과를 지워, 다음 Run에서 다시 계산하게 합니다. 새로운 화자 분리, 새로운 음성 변환, 새로운 믹스가 됩니다. 보이는 결과가 이전 Run의 것이고 설정을 바꾸지 않고 처음부터 다시 하고 싶을 때 사용하세요.

이 노드에는 입력도 출력도 없으며 워크플로와 함께 실행되지 않습니다. 워크플로 아무 곳에나 두고 **CLEAR ALL RESULTS**를 클릭하세요. 대기열에는 아무것도 추가되지 않습니다. 준비가 되면 직접 워크플로를 실행하세요.

## 지워지는 것 {#what-is-cleared}

워크플로의 모든 NexusTools 노드(서브그래프 포함)에 대해:

- **Speaker Diarization**: 화면의 영역과 Continue 및 Regenerate 체크포인트. Regenerate와 Continue는 다음 Run을 기다립니다.
- **Voice Changer**: 변환 결과, 아직 전달되지 않은 Generate, 대기 중인 결과.
- **Mixer**: 믹스와 각 스트립이 보여 주는 Run 결과.
- **Preview Audio**, **Save Audio**, **Save Video**: 플레이어의 마지막 결과. Save Video는 저장한 파일에 대한 기록도 잊습니다.
- **Video Compare**: A / B 쌍과 메모리에 있는 일시 정지된 세션.
- 대기 중인 모든 Pause, Continue, **Last Run** 상태와, 페이지 새로 고침을 위해 이 브라우저에 보관된 결과.

## 유지되는 것 {#what-is-kept}

연결, 위젯 값, 소스와 그 미리 보기, 영역, Speaker의 Manual 편집, EQ, FX, 엔벨로프, 프리셋, 레벨, 팬, 속도, 피치, 뮤트, 솔로, Pause | Pass, Auto | Manual, 노드 색상과 설정, 로드된 모델, Regions Assembler 캐시, output 폴더에 저장된 모든 파일. 다른 워크플로의 결과도 유지됩니다.

## 거부되는 경우 {#when-it-refuses}

- **워크플로가 실행 중이거나 대기열에 있음**: 대기열이 빌 때까지 기다린 뒤 지우세요.
- **같은 워크플로가 다른 탭에서 열려 있음**: 두 탭이 결과를 공유합니다. 하나를 닫은 뒤 지우세요.

버튼 아래 줄에 결과가 표시됩니다. 서버가 결과를 지우지 못하면 화면에는 아무 변화가 없습니다. 다시 시도하세요. 바로 삭제되지 않은 체크포인트 파일은 해당 Speaker의 다음 실행 때 삭제됩니다.
