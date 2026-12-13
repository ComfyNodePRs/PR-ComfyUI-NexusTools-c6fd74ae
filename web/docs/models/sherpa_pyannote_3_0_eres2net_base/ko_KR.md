# Sherpa - Pyannote 3.0 + ERes2Net Base (모델 B) {#sherpa-pyannote-3-0-eres2net-base-model-b}

**라벨**: `Sherpa - Pyannote 3.0 + ERes2Net Base` · **고정 id**: `sherpa_pyannote_3_0_eres2net_base` · **슬롯**: B

NexusTools는 아무것도 다운로드하거나 설치하지 않습니다. 파일을 직접 제자리에 두면
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드가 자동으로 찾아냅니다.

## 하는 일 {#what-it-does}

모델 B는 두 모델을 묶어 sherpa-onnx 패키지로 실행합니다. pyannote 세그멘테이션 모델은 어디서 말소리가 나는지, 어디서 화자가
바뀌는지 찾습니다. ERes2Net Base 모델은 말소리 조각마다 목소리 지문(임베딩)을 만들고, 지문이 비슷한 조각끼리 한 화자로
묶습니다.

- Speaker 노드의 `num_speakers` 값이 0이면 화자 수를 스스로 정합니다. 1~4로 지정하면 실제 화자 한 명을 둘로 나누는 한이
  있어도 항상 정확히 그 수만큼 묶음을 만듭니다. 화자 수가 확실할 때만 지정하세요.
- 화자를 4명보다 많이 찾으면 가장 오래 말한 4명만 남깁니다.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)(모델 D)는 같은 파일 두 개를 다른 방식으로 사용합니다.

## 필요한 파일 {#required-files}

정확히 이 상대 경로의 파일 두 개만 필요합니다.

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

정밀도를 낮추지 않은 원래 `model.onnx` 파일만 씁니다. `model.int8.onnx`, ERes2NetV2 모델,
Community-1 모델, 그 밖의 파일은 지원하지 **않으며** 무시됩니다.

## 두는 위치 {#where-to-put-them}

기본 위치:

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

`extra_model_paths.yaml`에서 `diarization` 모델 유형으로 등록한 폴더도 쓸 수 있습니다.

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools는 등록된 모든 `diarization` 폴더에서 각 상대 경로를 정확히 찾습니다. 각 파일이 자기 상대 경로만 지키면
두 파일이 서로 다른 등록 폴더에 있어도 됩니다.

## 출처 / 다운로드 {#source-download}

두 파일 모두 sherpa-onnx 프로젝트의 GitHub 릴리스, 즉 **프로젝트 릴리스 출처**에서 공개됩니다.
sherpa-onnx 프로젝트가 자체 런타임에 맞게 모델을 변환하고 패키징한 것입니다. 원본 모델 제작자가 배포하는 곳이 아니며,
미러에서 받는 파일도 없습니다.

### 1. 세그멘테이션 모델 {#1-segmentation-model}

**프로젝트 릴리스 출처**(sherpa-onnx). 이 압축 파일을 다운로드해 풀고,
`sherpa-onnx-pyannote-segmentation-3-0/` 폴더(`model.onnx`가 든 폴더)가
`diarization` 폴더 안에 오도록 하세요.

- **다운로드**: <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (6,958,444바이트의 `.tar.bz2` 압축 파일)

pyannote `segmentation-3.0` 가중치를 ONNX(여러 환경에서 쓸 수 있는 모델 형식)로 변환한 파일입니다. 압축 파일 안의 `LICENSE`
파일은 MIT 라이선스입니다(Copyright (c) 2022 CNRS).

**모델 홈페이지**(원본 가중치): <https://huggingface.co/pyannote/segmentation-3.0>. 이 Hugging Face 페이지는
접근 제한이 걸려 있어 로그인하고 이용 조건에 동의해야 합니다. 위의 sherpa-onnx 압축 파일은 둘 다 필요 없고, NexusTools가
쓰는 파일도 이쪽에 있습니다. 원본 저장소에는 이 파일이 없습니다.

### 2. 화자 임베딩 모델 {#2-speaker-embedding-model}

**프로젝트 릴리스 출처**(sherpa-onnx). 이 파일 하나를 `diarization` 폴더에 다운로드하세요
(릴리스 태그 철자는 실제로 `speaker-recongition-models`입니다).

- **다운로드**: <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39,593,761바이트)

**모델 홈페이지**(모델 제작자): 3D-Speaker 프로젝트
(<https://github.com/modelscope/3D-Speaker>, 코드는 Apache-2.0). 가중치의 이용 조건은 이 프로젝트의 모델
약관을 확인하세요.

### 라이선스 {#licences}

sherpa-onnx 프로젝트 자체는 Apache-2.0 라이선스입니다(<https://github.com/k2-fsa/sherpa-onnx>).
사용하기 전에 다운로드한 출처의 라이선스 조건을 읽어 보세요.

## Python 런타임 {#python-runtime}

`sherpa-onnx` Python 패키지 **1.13.8** 버전이 필요합니다. NexusTools의 `requirements.txt`에 들어 있으므로
NexusTools 요구 패키지를 설치하면 함께 설치됩니다. NexusTools가 사용자 몰래 설치하는 일은 없습니다. 직접 설치하려면 다음을 실행하세요.

```
python -m pip install sherpa-onnx==1.13.8
```

(ComfyUI를 실행하는 Python으로 실행하세요.)

## 로더에 표시되는 상태 {#status-shown-in-the-loader}

| 상태 | 의미 |
| --- | --- |
| ✓ Ready | 두 파일을 모두 찾았고 `sherpa-onnx` 패키지를 사용할 수 있습니다. |
| Missing model | 등록된 어느 `diarization` 폴더에도 두 파일이 모두 없습니다. |
| Incomplete installation | 두 파일 중 하나가 없습니다. |
| Runtime dependency missing | 두 파일은 있지만 `sherpa-onnx` 패키지가 설치되어 있지 않습니다. |

## 문제 해결 {#troubleshooting}

- **"Incomplete installation" 상태인 경우**: 세그멘테이션 모델은 전용 폴더
  `sherpa-onnx-pyannote-segmentation-3-0/` 안에 있어야 하고(압축을 풀면 이 폴더가 생깁니다), ERes2Net
  파일은 `diarization` 폴더 바로 안에 있어야 합니다.
- **복사했는데도 "Missing model" 상태가 계속되는 경우**: 파일 이름이 정확한지 확인하고(Linux/macOS에서는 대소문자를 구분합니다),
  Loader 노드의 **Refresh** 버튼을 누르거나 ComfyUI 탭으로 돌아와 다시 확인하세요.
  `extra_model_paths.yaml`을 수정했다면 ComfyUI를 다시 시작하세요.
- **패키지를 설치했는데도 "Runtime dependency missing" 상태인 경우**: ComfyUI를 실행하는 Python이 아닌 다른 Python에
  설치된 것입니다. ComfyUI 자체의 Python으로 설치하세요.
