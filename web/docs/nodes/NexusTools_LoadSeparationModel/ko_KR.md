# Load Separation Model - NexusTools {#load-separation-model-nexustools}

[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 노드에서 쓸 음원 분리 모델, 즉 목소리를 음악과 그 밖의 소리에서 떼어 내는 모델을 불러옵니다.

이 노드의 `separation_model` 출력을 Speaker 노드의 `separation_model` 입력에 연결하세요. Speaker 노드는 Manual Selection 모드에서도 항상 이 모델을 가장 먼저 사용해 오디오를 `vocals`(목소리만)와 `non_vocals`(목소리를 뺀 나머지 전부)로 나눕니다. 화자별 트랙은 그다음 `vocals` 출력에서 잘라 내므로, 분리가 깨끗할수록 화자 트랙도 깨끗해집니다.

| 입력 / 출력 | 내용 |
| --- | --- |
| `model_name` | `audio_separation` 모델 폴더에서 고르는 체크포인트 파일. |
| `separation_model` | 불러온 모델. Speaker Diarization 노드 전용입니다. |

![MelBandRoformer_fp16.safetensors를 선택한 Load Separation Model 노드와 separation_model 출력](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## 필요한 모델 {#expected-model}

공개된 *MelBandRoFormer fp16* 모델과 아키텍처가 같은 **Mel-Band RoFormer** 보컬 체크포인트가 필요합니다. 스템 하나(보컬),
스테레오, 44.1 kHz입니다. [출처 / 다운로드](#source-download)에 나온 `.safetensors` 파일을 쓰세요. 그 밖의 체크포인트는 다른 RoFormer라도
불러오는 순간 거부되며, 맞지 않는 가중치 수가 함께 표시됩니다.

모델은 NexusTools가 직접 불러옵니다. ComfyUI-MelBandRoFormer 커스텀 노드는 필요 없고 쓰이지도 않습니다.

## Python 패키지 {#python-packages}

Mel-Band RoFormer에는 ComfyUI에 들어 있지 않은 Python 패키지 두 개, `librosa`와 `rotary-embedding-torch`가 필요합니다. 둘 다
NexusTools의 `requirements.txt`에 들어 있으므로 NexusTools 요구 패키지를 설치하면 함께 설치됩니다. NexusTools가 사용자 몰래 설치하는 일은 없습니다.
직접 설치하려면 다음을 실행하세요.

```
python -m pip install librosa rotary-embedding-torch
```

(ComfyUI를 실행하는 Python으로 실행하세요.) 이 패키지는 이 모델에만 필요하며, 다른 NexusTools 노드와 화자 분할 모델에는 필요 없습니다.
하나가 없어도 NexusTools는 정상적으로 로드되고, 이 노드만 실행할 때 빠진 패키지 이름을 알려 주는 오류로 실패합니다.

## 두는 위치 {#where-to-put-it}

NexusTools는 모델을 다운로드하지 않습니다. 체크포인트를 직접 다운로드해 다음 위치에 두세요.

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

`extra_model_paths.yaml`에 `audio_separation`으로 등록한 폴더에 두어도 됩니다. 이 폴더들에 있는 파일은 모두 `model_name` 목록에 나타납니다.
파일을 추가한 뒤에는 **R** 키를 누르거나 페이지를 새로 고침해 ComfyUI가 폴더를 다시 읽게 하세요.

## 출처 / 다운로드 {#source-download}

- **모델 홈페이지**(원본 모델, MIT 라이선스): <https://huggingface.co/KimberleyJSN/melbandroformer>
- **다운로드**: <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456,479,072바이트, 로그인 필요 없음)

다운로드 파일은 Kijai가 공개한 원본 모델의 `.safetensors` 버전이며, NexusTools를 테스트할 때 쓴 파일입니다. 원본 저장소에는
이 파일 대신 `MelBandRoformer.ckpt` 파일이 있습니다.
[모델 다운로드 및 설치](#doc/models/downloads) 페이지도 참고하세요.

## 오류 {#errors}

- **no model selected**: 폴더가 비어 있거나 선택한 파일이 없습니다. 폴더에 체크포인트를 넣은 뒤 선택하세요.
- **checkpoint does not match the expected Mel-Band RoFormer architecture**: 파일이 필요한 모델이 아닙니다.
- **Mel-Band RoFormer needs the Python package '...'**: ComfyUI를 실행하는 Python에 `librosa` 또는 `rotary-embedding-torch` 패키지가
  설치되어 있지 않습니다. [Python 패키지](#python-packages) 섹션을 참고하세요.

## 메모리 {#memory}

이 모델은 ComfyUI의 일반적인 메모리 관리를 따릅니다. Speaker 노드가 실행될 때 GPU(또는 ComfyUI가 쓰는 연산 장치)로 옮겨지고,
메모리가 필요하면 다른 모델과 마찬가지로 그곳에서 내려집니다.
