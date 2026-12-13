# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

[Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드가 쓰는 음성 변환 모델(Fun-CosyVoice3-0.5B-2512)을 불러옵니다.

이 노드의 `voice_changer_model` 출력을 Voice Changer 노드의 `voice_changer_model` 입력에 연결하세요. 모델은 `cosyvoice` 모델 폴더에 한 번만 직접 설치하면 됩니다(아래 단계 참고). NexusTools는 모델을 내려받지 않습니다.

| 입력 / 출력 | 내용 |
| --- | --- |
| `model_name` | 모델 폴더입니다. `cosyvoice` 모델 폴더 안에 있는 폴더 중에서 고릅니다. 하나도 없으면 `(no model found)`가 표시됩니다. 고른 모델을 불러올 수 없으면 그 아래에 경고가 표시됩니다([오류](#errors) 참고). |
| `voice_changer_model` | 불러온 모델입니다. Voice Changer 노드에서만 씁니다. |

![Fun-CosyVoice3-0.5B-2512 모델을 고른 Voice Changer Model Loader](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## 지원 모델 {#supported-model}

지원하는 모델은 FunAudioLLM의 **Fun-CosyVoice3-0.5B-2512** 하나이며, Hugging Face 리비전은
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`입니다. 노드는 이 중 파일 5개를 쓰며, 변환을 시작하기 전에 파일마다 정확한 크기와
체크섬(SHA-256, 파일 내용이 정확히 같은지 확인하는 값)을 검사합니다. 저장소의 다른 파일은 필요 없습니다.

| 파일 | 크기(바이트) | 직접 다운로드 |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

모델 페이지: <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (로그인할 필요 없음).

모델을 정하는 것은 이 저장소 `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`이며, 디스크에 있는 폴더 이름이 아닙니다. `Fun-CosyVoice3-0.5B`,
`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`, `Fun-CosyVoice3-0.5B-2512`는 이 파일 5개가 들어 있으면 같은 모델입니다. 저장소 전체를 복사한 폴더(약 9.7 GB, 텍스트 음성 변환 부분
포함)도 동작하지만, 노드가 읽는 것은 이 5개뿐입니다.

## 단계별 설치 {#install-it-step-by-step}

NexusTools는 모델을 내려받지 않습니다. 파일 5개를 한 번만 직접 내려받으면 됩니다.

**1단계 -- 저장할 폴더 만들기** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`: ComfyUI 폴더에서 `models` 폴더를 열고, `cosyvoice`
폴더가 없으면 만든 다음, 그 안에 `Fun-CosyVoice3-0.5B-2512` 폴더를 만드세요. 모델을 다 설치하면 정확히 다음과 같은 모습이 됩니다.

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

이것은 포터블 ComfyUI의 폴더입니다. `extra_model_paths.yaml`에 `cosyvoice` 폴더를 등록했다면 대신 그곳에 `Fun-CosyVoice3-0.5B-2512`를 만들어도 됩니다(아래 참고).

**2단계 -- 내려받기**: 위 표의 직접 링크로 파일 5개를 내려받으세요(모두 합쳐 약 2.4 GB). 모델 페이지에 있는 다른 파일(`llm.pt`,
`llm.rl.pt`, `flow.decoder.estimator.fp32.onnx` 등)은 쓰지 않으니 받지 않아도 됩니다.

**3단계 -- 파일 5개를 폴더로 옮기기**: 1단계에서 만든 폴더 바로 안에 넣고, 이름은 바꾸지 마세요(같은 파일을 두 번 내려받으면 브라우저가
이름에 ` (1)`을 붙일 수 있으니 지우세요).

**4단계 -- 모델 고르기**: **R** 키를 누르거나 페이지를 새로 고친 다음, Loader 노드의 `model_name` 위젯에서 `Fun-CosyVoice3-0.5B-2512`를
고르세요.

**5단계 -- 확인하기**: 첫 실행에서 파일 5개를 검사하고(크기와 체크섬, 몇 초 걸립니다) 모델을 불러옵니다. 파일이 없거나 이름이 다르면
노드가 **is incomplete ... (missing: [...])** 메시지로 그 파일 이름을 알려 주며 멈춥니다. 다시 내려받거나(2단계) 정확한 이름으로
되돌리세요(3단계). 다른 버전의 파일이거나 내려받다가 끊긴 파일이면 **has an unexpected size** 메시지와 함께 멈춥니다. 그 파일을 다시
내려받으세요.

반드시 지켜야 할 것:

- **파일 5개의 이름**: 절대 바꾸지 마세요. 노드는 이 이름으로 파일을 찾습니다.
- **폴더 이름**은 `Fun-CosyVoice3-0.5B-2512`를 권장하지만 다른 이름도 동작합니다. 이 이름이 `model_name`에 표시되고 워크플로에 저장됩니다. 이미 가지고 있는 폴더도 그대로 쓸 수 있습니다. 예를 들어
  파일이 `snapshots/<revision>/` 또는 `snapshots/master/` 안에 들어 있는 `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` 폴더가 그렇습니다. 파일 5개는 모델 폴더 안의 하위 폴더
  하나에 있어도 됩니다. 단, 실제 파일이어야 합니다. 스냅샷에 `blobs/`로 가는 링크만 있는 Hugging Face 캐시(Linux, macOS)는 읽지 않습니다. 파일 5개를 별도 폴더에 복사하세요.
- **다른 컴퓨터에서 만든 워크플로**에는 그 컴퓨터의 폴더 이름이 저장되어 있습니다. 내 폴더 이름이 다르면 Loader에 *Model '...' is not available*이 표시됩니다. `model_name`에서 내 폴더를 고르고
  워크플로를 저장하세요. NexusTools는 이름을 스스로 바꾸지 않습니다.
- **폴더 하나에 모델 하나**: 파일 5개가 두 벌 다 들어 있는 모델 폴더는 어느 쪽을 써야 할지 알 수 없어 거부됩니다.

`extra_model_paths.yaml`에 등록한 `cosyvoice` 폴더도 똑같이 동작합니다(이 파일을 고친 뒤에는 ComfyUI를 다시 시작하세요).
[모델 다운로드 및 설치](#doc/models/downloads)도 참고하세요.

등록된 모든 `cosyvoice` 폴더(`ComfyUI/models/cosyvoice/` 포함)를 검색하며, `model_name`에는 그 모든 폴더의 모델 폴더가 나열됩니다. 공유 폴더는 필요하지 않습니다.

## Python 패키지 {#python-packages}

모델의 작은 두 부분(음성 토크나이저와 화자 임베딩)은 Python 패키지 `onnxruntime`을 써서 CPU에서 실행됩니다. 이 패키지는 함께 설치할 수
없는 여러 빌드로 나오기 때문에, NexusTools의 `requirements.txt`에 일부러 넣지 않았습니다. ComfyUI를 실행하는 Python에 사용하는 컴퓨터에
맞는 빌드를 설치하세요. 설치하지 않아도 NexusTools는 정상적으로 불러와지며, 이 노드만 실행할 때 빠진 패키지 이름을 알리며 실패합니다.

## 오류 {#errors}

Loader는 이 문제들을 직접 보여 줍니다. 워크플로를 열거나 모델을 바꾸면 `model_name` 아래에 주황색으로 표시됩니다(연 워크플로는 알림으로도 한 번 보여 줍니다). 이 Loader가 필요한 실행은 아무것도 실행되기 전에 같은
문구로 멈춥니다. Pause 때문에 실행에서 빠진 Loader는 실제로 실행될 때만 확인합니다.

- **No CosyVoice3 model found in the 'cosyvoice' model folders**: ComfyUI가 `cosyvoice`용으로 등록한 폴더(메시지에 목록이 나옵니다) 어디에도 모델 폴더가 없습니다. 그중 한
  곳에서 위의 1~4단계를 따르세요.
- **Model '...' is not available**: 워크플로가 가리키는 모델 폴더가 여기에 설치되어 있지 않습니다(다른 컴퓨터에서 저장했거나, 이름이 바뀌었거나, 삭제됨). `model_name`에서 설치된 모델을
  고르거나(메시지에 목록이 나옵니다) 빠진 모델을 설치한 다음 워크플로를 저장하세요.
- **is incomplete ... (missing: [...])**: 모델 폴더에 파일 5개가 다 있지 않습니다. 빠진 파일은 메시지에 나옵니다. 그 파일을
  내려받아(2단계) 나머지 파일 옆에 넣으세요(3단계).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**: 다른 버전의 파일이거나, 다른 파일의 이름을
  바꾼 것이거나, 내려받다가 끊긴 파일입니다. 위의 링크로 그 파일을 다시 내려받으세요.
- **is ambiguous**: 모델 폴더 안의 하위 폴더 두 곳에 파일 5개가 각각 들어 있거나(하나만 남기세요), 같은 이름의 모델 폴더가 여러
  `cosyvoice` 모델 폴더에 있습니다(하나만 남기거나 하나의 이름을 바꾸세요).
- **needs the Python package 'onnxruntime'**: [Python 패키지](#python-packages)를 참고하세요.

모델은 ComfyUI의 일반적인 메모리 관리를 따릅니다. Voice Changer 노드가 변환할 때 ComfyUI의 연산 장치로 올라가고, 다른 모델처럼
메모리에서 내려집니다.
