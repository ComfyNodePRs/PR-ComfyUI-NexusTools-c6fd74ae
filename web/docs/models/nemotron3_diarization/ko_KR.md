# Nemotron-3 Diarization (모델 C) {#nemotron-3-diarization-model-c}

**라벨**: `Nemotron-3 Diarization` · **고정 id**: `nemotron3_diarization` · **슬롯**: C

NexusTools는 아무것도 다운로드하거나 설치하지 않습니다. 파일을 직접 제자리에 두면
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드가 자동으로 찾아냅니다.

모델 C는 기본으로 **꺼져** 있습니다. 사용하려면 로더에서 켜세요(그러면 로더가 다른 모델을 끕니다).

## 하는 일 {#what-it-does}

모델 C는 NVIDIA의 Nemotron-3 Diarization으로, SortFormer(모델 A)와 같은 계열의 더 새로운 모델입니다. NexusTools가 `torch`로
직접 실행합니다.

- 두 사람이 동시에 말하는 순간을 알아챕니다. 이렇게 겹치는 발화(중첩 발화)는 두 화자의 트랙에 모두 남습니다.
- Speaker 노드의 `num_speakers` 값이 0이면 화자 수를 스스로 찾고, 가장 많이 말한 화자를 최대 4명까지 남깁니다. 1~4로
  지정하면 그 수만큼만 남깁니다. 듣지 못한 화자를 만들어 내는 일은 없습니다.
- ComfyUI의 일반적인 메모리 관리를 거쳐 GPU에서 실행되며, 메모리가 필요하면 다른 모델과 마찬가지로 내려집니다.

## 필요한 파일 {#required-file}

정확히 이 이름의 파일 하나만 필요합니다.

```
Nemotron-3-Diarization.nemo
```

다른 파일(예: `.gguf` 변환본)은 지원하지 **않으며** 무시됩니다.

## 두는 위치 {#where-to-put-it}

기본 위치:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

`extra_model_paths.yaml`에서 `diarization` 모델 유형으로 등록한 폴더도 쓸 수 있습니다. NexusTools는
등록된 모든 `diarization` 폴더에서 정확히 이 파일 이름만 찾습니다. 폴더를 뒤지거나 다른 파일을 여는 일은
없습니다.

## 출처 / 다운로드 {#source-download}

- **모델 홈페이지**: <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **다운로드**: <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198,676,480바이트, 로그인 필요 없음)

이 저장소는 NVIDIA가 직접 배포하는 곳이며, 모델 카드에 적힌 **OpenMDW 1.1** 라이선스를 따릅니다. Hugging Face Transformers용
`model.safetensors` 파일도 있지만 NexusTools는 이 파일을 읽지 않으므로 `.nemo` 파일을 다운로드하세요.
`Nemotron-3-Diarization-preview` 저장소도 있는데, 접근 제한이 걸린 얼리 액세스 버전이며 NexusTools가
지원하는 파일이 아닙니다. 사용하기 전에 출처의 라이선스 조건을 읽어 보세요.

## Python 런타임 {#python-runtime}

따로 설치할 것이 없습니다. 이 모델은 ComfyUI에 이미 들어 있는 `torch`와 `torchaudio`로 실행됩니다. NeMo나 Transformers는
쓰지 않습니다.

## 로더에 표시되는 상태 {#status-shown-in-the-loader}

| 상태 | 의미 |
| --- | --- |
| ✓ Ready | 파일을 찾았고 `torchaudio` 패키지를 사용할 수 있습니다. |
| Missing model | 등록된 어느 `diarization` 폴더에도 파일이 없습니다. |
| Runtime dependency missing | 파일은 있지만 `torchaudio` 패키지를 사용할 수 없습니다. |

## 문제 해결 {#troubleshooting}

- **파일을 복사했는데도 "Missing model" 상태가 계속되는 경우**: 파일 이름이 정확한지(Linux/macOS에서는 대소문자를 구분합니다),
  파일이 하위 폴더가 아니라 `diarization` 폴더 바로 안에 있는지 확인하세요. Loader 노드의 **Refresh** 버튼을
  누르거나 ComfyUI 탭으로 돌아오면 다시 확인합니다.
- **Ready 상태인데 실행하면 체크포인트 오류가 나는 경우**: 파일이 NexusTools가 지원하는 Nemotron-3 화자 분할 체크포인트가
  아닙니다. NexusTools는 모델을 처음 사용할 때 파일에 든 가중치를 모두 확인합니다.
