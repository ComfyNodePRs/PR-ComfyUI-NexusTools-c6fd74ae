# 모델 다운로드 및 설치 {#model-downloads-installation}

NexusTools가 사용할 수 있는 모든 모델 파일과 다운로드 링크, 넣을 위치를 정리한 페이지입니다. 파일은 직접 다운로드한 뒤 ComfyUI 폴더 안에서
트리에 표시된 위치에 정확히 넣으세요. 노드는 아무것도 다운로드하거나 설치하지 않습니다. Windows에서는 선택 사항인
[NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows)가 대신 해 줄 수 있습니다.

사용하는 노드의 모델만 있으면 됩니다. [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 노드에는
Mel-Band RoFormer와 화자 분할 모델 하나가, [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에는
Fun-CosyVoice3가 필요합니다.

## Mel-Band RoFormer {#mel-band-roformer}

**다운로드**: [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**설치**:

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**다운로드**: [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**설치**:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**다운로드**:

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**설치**: `.tar.bz2` 압축 파일을 `diarization/` 폴더 안에 푸세요. `model.onnx` 파일이 든
`sherpa-onnx-pyannote-segmentation-3-0/` 폴더가 만들어집니다. 나머지 `.onnx` 파일은 그 폴더 옆에 두세요.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**다운로드**: [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**설치**:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**다운로드**: 더 받을 것이 없습니다. 이 모델은
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base) 모델의 파일 두 개를 그대로 사용하며, 설치 방법도 그곳과 같습니다. 한 번만
설치하면 두 모델이 함께 씁니다.

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**다운로드**: 다음 파일 5개(Hugging Face 리비전 `29e01c4`, 약 2.4 GB, 모델의 다른 파일은 쓰지 않음): [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**설치**:

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

파일 이름 5개는 바꾸지 마세요. 폴더 이름은 `Fun-CosyVoice3-0.5B-2512`를 권장합니다. 설치 단계, 오류, 필요한 `onnxruntime` 패키지는 [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) 페이지에 있습니다.

이 폴더는 `ComfyUI/models/` 대신 `extra_model_paths.yaml`의 `cosyvoice` 폴더에 두어도 됩니다. 이름은 마음대로 정하세요. `Fun-CosyVoice3-0.5B`나 `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`도 이 파일 5개가 들어 있으면 같은 모델이며, 저장소 전체를 복사한 폴더(약 9.7 GB)도 동작합니다. 읽는 것은 이 파일 5개뿐입니다.

## NexusTools Setup & Model Manager (Windows) {#nexustools-setup-model-manager-windows}

이 모델들을 설치·확인·제거하고, NVIDIA GPU용 ONNX Runtime을 확인·복구하며, 그 백업을 복원하는 선택 사항 Windows 창입니다. 확인 없이는
아무것도 바꾸지 않습니다. 이 창이 하는 일은 모두 위에 설명한 대로 직접 할 수도 있습니다. 창이 영어로 표시되므로 버튼 이름은 창에 보이는
그대로 적었습니다.

**시작하기 전에:** NexusTools와 그 Python 의존성(`requirements.txt`)이 이미 설치되어 있어야 합니다. Setup은 이것들도, `torch`나
`torchaudio`도 설치하지 않습니다.

**실행 방법:** ComfyUI를 닫은 다음, NexusTools의 `NexusTools-Setup` 폴더(`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`)에
있는 `NexusTools-Setup.bat`를 그 자리에서 더블클릭하세요. 복사하거나 설치할 것은 없습니다. 현재 폴더와 관계없이 자신을 포함한 ComfyUI 설치에서
동작하며, 다른 설치를 찾지 않습니다. 대상은 Windows 포터블 버전(`ComfyUI` 폴더 옆의 `python_embeded`) 또는 표준 설치(`ComfyUI\venv` 또는
`ComfyUI\.venv`)입니다. 이 Python 환경을 찾지 못하거나 여러 개를 찾으면 이유를 설명하고 추측하지 않습니다. 관리자 권한이 필요 없고 시스템
설정도 바꾸지 않습니다. ComfyUI Desktop은 지원하지 않습니다. 파일을 직접 설치하세요. 이 방법은 언제나 가능합니다.

| 섹션 | 표시하는 내용과 기능 |
| --- | --- |
| **Overview** | 창을 열 때 확인한 설치 상태(읽기 전용): ComfyUI와 Python, GPU와 드라이버, PyTorch / CUDA, ONNX Runtime, 모델, 모델 폴더, 백업. **Run the diagnostics again**으로 다시 확인합니다. |
| **Models** | 모델 그룹: Mel-Band RoFormer, SortFormer v2.1(A), Sherpa / ERes2Net Fixed Centroids(B / D, 파일을 공유하므로 한 그룹), Nemotron-3 Diarization(C), Fun-CosyVoice3. 각각 *Installed*, *Missing*, *Incomplete* 중 하나이며 위치와 크기가 함께 표시됩니다. 그룹을 선택한 다음 **Install selected** 또는 **Remove selected**를 누르세요. |
| **ONNX Runtime** | ONNX Runtime [확인 및 선택적 복구](#onnx-runtime-check-windows)와 ComfyUI-Manager 보호. |
| **Paths** | ComfyUI가 `audio_separation`, `diarization`, `cosyvoice`에 사용하는 모델 폴더(검색 순서대로)와 `extra_model_paths.yaml`. |
| **Backups** | ONNX Runtime 백업과, 유효한 백업의 **Restore…**([백업과 롤백](#backup-and-rollback) 참고). |

**Show log**에는 모든 확인과 변경의 기록이 각 파일 경로와 함께 남습니다. **Copy all**로 복사할 수 있습니다.

### 모델 설치 {#installing-models}

- 각 파일은 정확한 크기와 SHA-256으로 지원 파일과 비교됩니다. B와 D의 분할(segmentation)용 `model.onnx`는 공개된 체크섬이 없어 존재 여부만
  보고됩니다.
- 각 파일은 특정 리비전이나 릴리스로 고정된 위의 링크에서 `<이름>.part`로 다운로드되고, 확인된 뒤 이름이 바뀝니다. **Cancel**을 눌러도
  `.part`는 남으며, 다음 설치에서 이어서 받습니다.
- 유효한 파일은 다시 다운로드하지 않습니다. 유효하지 않은 파일은 교체하지 않으니 먼저 직접 옮기거나 삭제하세요. 기존 모델은 옮기지 않습니다.
- Fun-CosyVoice3는 Voice Changer Model Loader 자체의 규칙으로 확인하므로, 다른 폴더 이름(`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`,
  `snapshots/<리비전>/` 구조 등)도 인정됩니다. 다운로드는 `Fun-CosyVoice3-0.5B-2512`로 받습니다.

### 외부 모델 폴더 {#external-model-folders}

모델은 다른 드라이브 등 `ComfyUI\models\` 밖에 둘 수도 있습니다. ComfyUI는 `ComfyUI\extra_model_paths.yaml`을 통해 이를 찾으며, NexusTools
로더는 거기에 등록된 `audio_separation`, `diarization`, `cosyvoice` 폴더를 ComfyUI의 순서대로 사용합니다: 먼저 `is_default: true`인 섹션,
다음으로 파일 순서대로 나머지 섹션, 마지막으로 `ComfyUI\models\`. 파일이 있는 첫 번째 폴더가 사용됩니다. Setup은 다운로드를 제안하기 전에
이 폴더들을 모두 확인합니다.

**설치:**

- **`extra_model_paths.yaml`이 없을 때:** 모델은 묻지 않고 `ComfyUI\models\…`에 바로 들어갑니다. 파일은 만들어지지 않습니다.
- **`extra_model_paths.yaml`이 있을 때:** 하나의 대화 상자에 두 가지 선택지가 각각 정확한 폴더와 함께 표시됩니다: **Install in the external
  models directory**(파일의 `base_path` 또는 이미 등록된 폴더)와 **Install in the default ComfyUI models directory**. 외부 폴더가 여러 개면
  각각 제시됩니다. 사용할 수 없는 선택지는 이유와 함께 회색으로 표시됩니다. 읽을 수 없는 파일은 오류와 함께 설치를 멈춥니다. 모델이 조용히
  다른 곳에 들어가는 일은 없습니다.
- **외부 폴더를 선택하면** 두 번째 확인 없이 ComfyUI가 아직 모르는 것도 등록합니다. 선택한 모델에 필요한 모델 유형만 등록합니다.
  **Details**에 정확한 줄이 먼저 표시됩니다. 예:

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- 기존 등록은 다시 사용하며, 같은 것을 두 번 추가하지 않습니다. 줄은 `nexustools` 섹션(파일 끝의 새 섹션, 또는 Setup이 이전에 만든 섹션)에
  들어가며, 사용자의 섹션은 절대 편집하지 않습니다. 필요한 모델 유형의 폴더만 만듭니다. 기본 폴더를 선택하면 파일은 바뀌지 않습니다.
- 파일은 먼저 `backup\NexusTools\configuration\<날짜-시간>\`에 저장됩니다. 나머지 내용은 바이트 단위로 그대로 유지되고(주석, 서식, 인코딩,
  줄 끝), 새 파일은 확인을 거친 뒤 한 번에 이전 파일을 대체합니다. 그사이 파일이 바뀌었다면 아무것도 쓰지 않습니다.
- 그다음 ComfyUI를 다시 시작하세요. ComfyUI는 시작할 때만 `extra_model_paths.yaml`을 읽습니다(R 키로는 부족합니다).

**제거:** 확인 화면에 각 파일과 크기, 그리고 각 외부 폴더가 어떻게 되는지 표시됩니다:

- **비게 되는 경우:** 폴더가 제거되고, `nexustools` 섹션의 해당 줄도 제거됩니다(섹션이 비면 섹션 자체도).
- **다른 파일** 또는 **다른 NexusTools 모델**이 남는 경우: 선택한 파일만 삭제되고, 폴더와 그 줄은 유지됩니다.
- 기본(base) 폴더 자체, 링크와 정션, 사용자의 섹션에 등록된 폴더는 절대 제거하지 않습니다. 폴더는 비어 있을 때만 제거하며, 내용째 지우는
  일은 없습니다.

제거는 되돌릴 수 없습니다(휴지통을 쓰지 않음). ComfyUI 명령줄에서 지정한 폴더(`--extra-model-paths-config`, `--base-directory`)는 인식하지
못합니다. 포터블 버전에서는 시작 스크립트가 이를 사용하면 Setup이 경고합니다.

### ONNX Runtime 확인 (Windows) {#onnx-runtime-check-windows}

**ONNX Runtime** 섹션은 ComfyUI의 Python으로, 작은 내장 모델을 사용해 ONNX Runtime이 NVIDIA GPU에서 실제로 동작하는지 테스트합니다.
프로바이더 목록만 읽지 않습니다. 그 목록은 CUDA 파일을 불러올 수 없을 때도 CUDA를 표시하기 때문입니다.

- 모두 정상이거나 NVIDIA GPU가 없으면: 그렇다고 알려 줍니다. ONNX Runtime은 그대로 둡니다.
- 문제가 발견되면(ONNX Runtime 미설치, CPU 전용·OpenVINO·DirectML 빌드, 서로 덮어쓰는 여러 빌드, 다른 CUDA 버전용 빌드): Setup이 원인을
  설명하고, 다른 빌드를 요구하는 커스텀 노드를 나열한 뒤 **Repair ONNX Runtime**(또는 **Install ONNX Runtime**)을 제안합니다.
- PyTorch를 불러올 수 없거나 사용 중인 CUDA 버전에 맞는 테스트된 빌드가 없으면: 이유를 설명하고 복구는 제안하지 않습니다.

복구는 확인한 경우에만 진행됩니다:

1. ComfyUI를 닫도록 요청합니다. 이 Python 환경을 사용하는 프로그램이 있는 동안 기다리며, 무엇이든 제거하거나 설치하기 직전에 다시
   확인합니다. 다른 Windows 사용자나 관리자 권한으로 시작한 ComfyUI는 감지할 수 없으니 직접 닫으세요.
2. ONNX Runtime의 모든 파일과 패키지 기록을 `backup\NexusTools\onnxruntime\<날짜-시간>\`에 복사하고, 각 사본을 원본과 대조(SHA-256)한 뒤
   옆에 `ROLLBACK.bat`과 `manifest.json`을 씁니다. 백업에 실패하면 아무것도 바꾸지 않습니다.
3. 모든 ONNX Runtime 빌드를 제거한 다음, PyTorch의 CUDA 버전에 맞는 `onnxruntime-gpu` 빌드(아래 표)를 `--no-deps`로 설치합니다. 다른
   패키지는 설치·업그레이드·제거하지 않습니다.
4. GPU 테스트를 다시 실행합니다. 설치나 테스트가 실패하면 스스로 이전 상태를 복원하고 확인합니다.

Python 환경을 바꾸는 동안에는 복구를 취소할 수 없고 창도 닫을 수 없습니다.

| PyTorch | 설치되는 빌드 | 상태 |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | 테스트됨 |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | CUDA 12 환경에서는 아직 테스트되지 않음. GPU 테스트와 자동 복원은 똑같이 적용됨 |
| 기타 | 없음: 복구를 제안하지 않음 | |

복구 시 PyPI에서 약 160~230 MB를 다운로드합니다. 패키지는 해시로 고정되지 않으며, pip은 패키지 인덱스를 신뢰합니다.

### 백업과 롤백 {#backup-and-rollback}

복구마다 설치 폴더의 `backup\NexusTools\onnxruntime\`에 전용 백업 폴더가 만들어집니다(포터블 버전은 `python_embeded` 옆, 표준 설치는 `ComfyUI`
폴더 안). 복구 이전 상태로 돌아가려면 ComfyUI를 닫고 **Backups** 섹션의 **Restore…**를 사용하세요. 현재 ONNX Runtime을 제거하고, 저장된
파일을 되돌린 뒤 각각을 `manifest.json`과 대조합니다. 그 폴더의 `ROLLBACK.bat`을 더블클릭해도 같습니다.

복구 이후 ONNX Runtime이 바뀌었거나(다른 설치 프로그램이나 커스텀 노드 등), 백업 폴더가 다른 위치나 다른 설치로 복사·이동된 경우에는
복원을 거부하고 아무것도 바꾸지 않습니다. 그대로 실행하면 복구보다 많은 것을 되돌리거나 다른 설치에 작용하기 때문입니다. 사용할 수 있는 백업
폴더가 없을 때의 수동 복구: ComfyUI를 닫고, ComfyUI를 실행하는 Python으로
`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`을 실행한 다음
`python -m pip install --no-deps onnxruntime-gpu==<표의 버전>`을 실행합니다.

이전 콘솔 다운로더가 만든 백업은 `ComfyUI\models\_nexustools_onnxruntime_backup\`에 남아 있습니다. **Backups** 섹션에 표시되며, 옮기거나
바꾸지 않습니다. 백업은 자동으로 삭제되지 않으니 더 이상 필요 없는 폴더는 직접 삭제하세요.

### ComfyUI-Manager 보호 (선택 사항) {#protection-in-comfyui-manager-optional}

복구에 성공한 뒤, Setup은 `onnxruntime`, `onnxruntime-openvino`, `onnxruntime-directml`을 찾은 각 Manager 폴더의 ComfyUI-Manager
`pip_blacklist.list`에 추가할 수 있습니다. 그러면 Manager가 다른 커스텀 노드와 함께 이를 다시 설치하지 않습니다. 줄을 먼저 보여 주며,
기존 줄은 유지하고 없는 줄만 추가합니다. 제한 사항:

- 이 파일은 ComfyUI-Manager(그 창과 `cm-cli`)를 통한 설치만 읽습니다. 수동 `pip`·`uv` 명령, 커스텀 노드의 `install.py`, 다른 설치
  프로그램은 이를 무시합니다.
- Python 패키지 폴더 안의 사본(`comfyui_manager`)은 ComfyUI-Manager를 업데이트하거나 다시 설치하면 삭제됩니다. 확인하려면 Setup을 다시
  여세요.
- OpenVINO나 DirectML 가속이 필요한 노드는 CPU에서 실행됩니다.
- 되돌리려면 그 줄들을 삭제하세요.

### 제한 사항 {#limits}

- Windows 10(1803 이상)과 11, 포터블 버전 또는 표준 설치. ComfyUI Desktop, Linux, macOS에서는 파일을 직접 설치하세요.
- PowerShell 실행 정책을 강제하는 그룹 정책이 있으면 창이 열리지 않습니다.

---

`extra_model_paths.yaml` 파일에 선언한 `diarization`, `audio_separation`, `cosyvoice` 폴더도 쓸 수 있습니다. 이 파일을 수정한 뒤에는 ComfyUI를
다시 시작하세요. 라이선스, Python 패키지, 문제 해결은 각 페이지를 참고하세요: [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
