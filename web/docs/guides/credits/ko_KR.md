# 크레딧 및 감사의 글 {#credits-acknowledgements}

NexusTools는 Nexus Fred가 만들었으며 MIT 라이선스로 배포됩니다. 이 페이지는 NexusTools 뒤에 있는 사람, 도구, 프로젝트에
감사를 전하고 각각이 무엇을 보탰는지 밝힙니다. 감사의 글일 뿐 라이선스 고지가 아닙니다. 서드파티 코드의 라이선스는
NexusTools 폴더 맨 위에 있는 `THIRD_PARTY_NOTICES.md` 파일과 `LICENSES/` 폴더에 있습니다.

## 감사의 말 {#thanks}

- **Pixaroma**([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)): 이 프로젝트에 준 영감, 특히 ComfyUI
  인터페이스와 문서 디자인에서 받은 영감에 감사합니다.
- **Claude Code — Anthropic**: NexusTools의 개발, 구현, 테스트, 검증에 참여했습니다.
- **ChatGPT / HAL — OpenAI**: 디자인, 아키텍처, 기술 조사, 사양, 문서 작업을 도왔습니다.
- **Codex Desktop — OpenAI**: 조사, 실험, 프로토타입에 때때로 힘을 보탰습니다. Load Video 노드의 타이밍과 안정성 점검, 도움말
  내용 점검, 그리고 Speaker Context from Video(지금은 삭제된 노드)의 프로토타입이 그 예입니다.

## 오픈 소스 프로젝트에서 가져와 고친 코드 {#adapted-code}

다음 프로젝트의 코드를 각 라이선스에 따라 NexusTools에서 그대로 쓰거나 고쳐서 씁니다.

| 프로젝트 | 만든 이 | 라이선스 | 쓰인 곳 |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | 도움말 창: 떠 있는 창 틀, 끌어서 옮기기와 크기 조절, 레이아웃과 스타일, 홈 화면, 검색, 페이지 동작 |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | Load Separation Model 노드의 Mel-Band RoFormer 아키텍처 |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | Mel-Band RoFormer 아키텍처와 어텐션 |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | Voice Changer 노드의 CosyVoice3 음성 변환(flow, HiFT 보코더) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | Voice Changer 노드의 flow-matching 기반과 멜 스펙트로그램 |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | Voice Changer 음성 토크나이저의 log-Mel 프런트엔드 |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | Voice Changer flow 모델의 회전 위치 임베딩 |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Nemotron-3 Diarization 런타임(모델 C)과 log-Mel 프런트엔드 |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Nemotron-3 화자 분할 모델과 특징 추출기(모델 C) |

Nemotron-3 런타임에는 NeMo 자체가 바탕으로 삼은 이전 코드의 고지도 함께 남아 있습니다.
[patter](https://github.com/ryanleary/patter)(Ryan Leary), [ESPnet](https://github.com/espnet/espnet)(Johns Hopkins
University)입니다.

## 영감 {#inspiration}

다음 프로젝트는 아이디어, 생김새, 동작 방식으로 NexusTools 기능에 영감을 주었습니다. 가져온 코드가 아니라 영감을 준
프로젝트로 소개합니다.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)**(pixaroma): Pause / Pass, Regenerate, Continue
  컨트롤(쓰는 방식은 같고 내부 구조는 다름), Save Video 노드의 파일 이름 편집기, 그리고 컨트롤과 기본값, 프레임 규칙이
  Pixaroma의 Load Video 노드를 따르는 Load Video 노드.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)**(Kosinkadink): Save Video 노드는
  `fps` 값을 VideoHelperSuite의 프레임 레이트 표시처럼 필요한 소수 자릿수까지만 보여 줍니다.

Drag & Drop 기능은 ComfyUI-VideoHelperSuite 팩과 ComfyUI-Pixaroma 팩이 설치되어 있으면 그 팩의 로더도 만들 수 있습니다.
이는 두 팩과의 호환 기능일 뿐, 그 팩에서 가져온 코드가 아닙니다.

## NexusTools가 기반으로 하는 소프트웨어 {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)**(Comfy Org): NexusTools가 기능을 더하는 애플리케이션입니다.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)**, **[PyAV](https://github.com/PyAV-Org/PyAV)**: ComfyUI에 함께 들어
  있습니다.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)**(k2-fsa, Apache-2.0): NexusTools의 `requirements.txt`에 들어 있으며,
  모델 B와 D에 쓰입니다.
- **[librosa](https://github.com/librosa/librosa)**, **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**:
  `requirements.txt`에 들어 있으며, Load Separation Model 노드에 쓰입니다.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)**(Microsoft, MIT): 사용자가 직접 설치하며, 모델 A와 D,
  그리고 Voice Changer 노드에 쓰입니다.

## 모델 {#models}

NexusTools에는 모델 가중치가 들어 있지 않습니다. NexusTools가 쓸 수 있는 모델은 각 제작자의 작업물입니다. NVIDIA(SortFormer v2.1,
Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio)(segmentation 3.0, sherpa-onnx 프로젝트가
ONNX로 변환), ModelScope의 [3D-Speaker](https://github.com/modelscope/3D-Speaker)(ERes2Net Base), Mel-Band
RoFormer 제작자들, [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice)(Fun-CosyVoice3-0.5B-2512, Voice Changer 노드에서 사용)입니다. 각 모델의 출처와 라이선스는 모델별 페이지와
[모델 다운로드 및 설치](#doc/models/downloads) 페이지에 있습니다.

함께 보기: [NexusTools 개요](#doc/guides/overview), [Third-Party Notices](#doc/guides/third_party_notices).
