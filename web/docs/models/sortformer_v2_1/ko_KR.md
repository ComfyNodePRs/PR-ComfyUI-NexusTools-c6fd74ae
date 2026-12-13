# SortFormer v2.1 (모델 A) {#sortformer-v2-1-model-a}

**라벨**: `SortFormer v2.1` · **고정 id**: `sortformer_v2_1` · **슬롯**: A

NexusTools는 아무것도 다운로드하거나 설치하지 않습니다. 파일을 직접 제자리에 두면
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드가 자동으로 찾아냅니다.

## 하는 일 {#what-it-does}

모델 A는 NVIDIA의 스트리밍 SortFormer로, 최대 4명의 화자를 구분하도록 학습된 모델입니다. 새로 만든 로더에서 기본으로 켜져
있는 모델입니다.

- 두 사람이 동시에 말하는 순간을 알아챕니다. 이렇게 겹치는 발화(중첩 발화)는 두 화자의 트랙에 모두 남습니다.
- Speaker 노드의 `num_speakers` 값이 0이면 화자 수를 스스로 찾습니다. 1~4로 지정하면 가장 많이 말한 화자만 그 수만큼
  남깁니다. 수를 채우려고 듣지 못한 화자를 만들어 내는 일은 없습니다.
- 제대로 동작하는 `onnxruntime-gpu` 빌드가 있으면 GPU에서, 그렇지 않으면 CPU에서 실행됩니다. [실행 위치](#where-it-runs)를 참고하세요.

## 필요한 파일 {#required-file}

정확히 이 이름의 파일 하나만 필요합니다.

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

다른 SortFormer 파일(예: `sortformer.onnx`, 또는 `v2` / `v1` 버전을 내보낸 파일)은 지원하지 **않으며**
무시됩니다.

## 두는 위치 {#where-to-put-it}

기본 위치:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

`extra_model_paths.yaml`에서 `diarization` 모델 유형으로 등록한 폴더도 쓸 수 있습니다.

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

이렇게 등록하면 파일은 `/path/to/your/models/diarization/` 폴더에 둡니다. NexusTools는 등록된 모든 `diarization` 폴더에서
정확히 이 파일 이름만 찾습니다. 폴더를 뒤지거나 다른 파일을 여는 일은 없습니다.

## 출처 / 다운로드 {#source-download}

- **모델 홈페이지**: <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **다운로드**: <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (아래 표의 커뮤니티 ONNX 변환본, 로그인 필요 없음)

NexusTools에는 이름이 정확히 `diar_streaming_sortformer_4spk-v2.1.onnx`이고 크기가
**492,242,946바이트**인 ONNX 파일(여러 환경에서 쓸 수 있는 모델 형식)이 필요합니다. NexusTools를 테스트할 때 쓴 파일입니다. 이 파일은 NVIDIA의
스트리밍 SortFormer 모델을 **커뮤니티에서 변환한 것**이며, NVIDIA가 배포한 파일이 아닙니다. 각 출처가 무엇인지는
아래 표에 정리되어 있습니다.

| 유형 | 출처 | 참고 |
| --- | --- | --- |
| **공식 출처**(원본 모델과 라이선스) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | NVIDIA의 `diar_streaming_sortformer_4spk-v2.1` 모델로, **NVIDIA Open Model License**(<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>)로 공개되었습니다. 모델과 라이선스의 원래 출처입니다. 이곳의 파일은 원본 `.nemo` 체크포인트(`diar_streaming_sortformer_4spk-v2.1.nemo`)이며, NexusTools에 필요한 ONNX 파일이 아닙니다. ONNX 파일은 아래 출처 중 한 곳에서 다운로드하세요. |
| **커뮤니티 ONNX 변환본**(NexusTools 테스트에 쓴 파일) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | NVIDIA가 공개한 것이 아닙니다. 이름이 정확히 `diar_streaming_sortformer_4spk-v2.1.onnx`이고 크기가 492,242,946바이트인 파일을 제공합니다. |
| **미러**(제3자) | <https://huggingface.co/altunenes/modelsfolder> | NVIDIA가 공개한 것이 아닙니다. 이름과 크기가 같은 파일을 제공합니다. |

저장소의 Files 탭에서 `.onnx` 파일을 다운로드하세요. 크기가 같다고 해서 맞는 파일이라는 보장은 없습니다.
NexusTools는 모델을 처음 사용할 때 입력과 출력이 예상한 형태인지 확인하고, 호환되지 않는 변환 파일이면 분명한 오류를
표시합니다. 사용하기 전에 다운로드한 출처의 라이선스 조건을 읽어 보세요.

## Python 런타임 {#python-runtime}

`onnxruntime` Python 패키지가 **하나의** 빌드로만 필요합니다. ComfyUI에는 들어 있지 않고 NexusTools의 `requirements.txt`에도 없으므로, NexusTools가 대신 설치해 주지
않습니다.

- **NVIDIA GPU:** PyTorch와 같은 CUDA 주 버전용으로 빌드된 `onnxruntime-gpu`(CUDA 13은 `1.32.0`, CUDA 12는 `1.26.0`이며 후자는 아직 테스트되지 않음).
  Windows에서는 `NexusTools-Setup.bat` (NexusTools Setup & Model Manager)가 백업을 만든 뒤 확인하고 복구해 줍니다. [ONNX Runtime 확인](#doc/models/downloads)을 참고하세요.
- **그 밖의 컴퓨터:** `onnxruntime`(CPU) 또는 하드웨어에 맞는 빌드.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(ComfyUI를 실행하는 Python으로, ComfyUI를 닫은 상태에서 실행하세요.) 첫 번째 빌드 옆에 두 번째 빌드를 절대 설치하지 마세요. 두 빌드는 한 폴더를 함께 쓰며 서로의 파일을 덮어씁니다.

## 실행 위치 {#where-it-runs}

NVIDIA GPU가 있으면 NexusTools는 자동으로 GPU를, 없으면 CPU를 사용합니다. 별도의 설정은 없습니다. Speaker의 `segments_info`에 있는 `notes`의 첫 항목이 실행 위치를 알려
줍니다: `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` 또는 `... on CPU`. NVIDIA GPU가 있는데도 SortFormer가 CPU에서 실행되었다면 원인을 담은
경고가 이어지고, 같은 경고가 모델을 불러올 때 ComfyUI 콘솔에도 기록됩니다. 여러 ONNX Runtime 빌드가 설치되어 있으면 또 다른 경고가 나타납니다.

또한 SortFormer를 실행할 때마다, 이미 불러온 모델을 다시 쓰는 경우에도 콘솔에 한 줄이 기록됩니다:

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA`(또는 `CPU`)는 모델의 ONNX Runtime 세션이 주로 사용하는 장치입니다. 모든 연산이 그곳에서 실행된다는 뜻은 아닙니다. ONNX Runtime은 형태와 인덱싱에 관한 작은 연산 일부를 설계상 CPU에
두고, 무거운 계산을 포함한 나머지를 GPU에서 실행합니다.

## 로더에 표시되는 상태 {#status-shown-in-the-loader}

| 상태 | 의미 |
| --- | --- |
| ✓ Ready | 파일을 찾았고 `onnxruntime` 패키지를 사용할 수 있습니다. |
| Missing model | 등록된 어느 `diarization` 폴더에도 파일이 없습니다. |
| Runtime dependency missing | 파일은 있지만 `onnxruntime` 패키지가 설치되어 있지 않습니다. |

## 문제 해결 {#troubleshooting}

- **파일을 복사했는데도 "Missing model" 상태가 계속되는 경우**: 파일 이름이 정확한지(Linux/macOS에서는 대소문자를 구분합니다),
  파일이 하위 폴더가 아니라 `diarization` 폴더 바로 안에 있는지 확인하세요. Loader 노드의 **Refresh** 버튼을
  누르거나 ComfyUI 탭으로 돌아오면 다시 확인합니다.
- **Ready 상태인데 실행하면 모델 입력이나 출력에 관한 오류가 나는 경우**: 파일이 스트리밍 SortFormer v2.1을
  변환한 파일이 아닙니다. 위 출처의 파일을 쓰세요.
- **NVIDIA GPU가 있는데 `ran on CPU`로 표시되는 경우**: `notes`의 경고가 이유를 알려 줍니다. *No CUDA support*: CPU, OpenVINO 또는 DirectML 빌드가 설치되어
  있습니다. *CUDA provider could not start*: `onnxruntime-gpu` 빌드가 PyTorch와 다른 CUDA 버전용입니다. Windows에서는
  `NexusTools-Setup.bat` (NexusTools Setup & Model Manager)를 실행해 확인하고 복구하세요.
- **GPU에서 실행되다가 커스텀 노드를 설치한 뒤 CPU에서 실행되는 경우**: 그 노드가 기존 빌드 위에 다른 ONNX Runtime 빌드를 설치했습니다. 위와 같이 복구하세요. 다음부터는 ComfyUI-Manager의
  블랙리스트로 막을 수 있습니다([모델 다운로드 및 설치](#doc/models/downloads) 참고).
- **`extra_model_paths.yaml`의 `diarization` 항목이 반영되지 않는 경우**: 그 파일을 수정한 뒤
  ComfyUI를 다시 시작하세요.
