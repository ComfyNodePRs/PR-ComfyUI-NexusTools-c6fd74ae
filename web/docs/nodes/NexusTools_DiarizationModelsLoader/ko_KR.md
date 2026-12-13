# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) 노드가 화자를 구분할 때 어떤 화자 분할 모델을 쓸지 고르고(화자 분할: 누가 언제 말하는지 찾아내는 작업), 어떤 모델이 설치되어 있는지 한눈에 확인하는 노드입니다. 이 노드의 `diarization_models` 출력을 Speaker 노드의 `diarization_models` 입력에 연결하세요.

아무것도 다운로드하거나 설치하지 않으며, 모델이 없다고 해서 실패하지도 않습니다. 각 모델의 상태를 보여 줄 뿐이고, 실행 여부는 Speaker 노드가 정합니다. Speaker 노드에서 **Manual Selection** 모드만 쓰는 워크플로에는 이 노드가 필요 없습니다.

![모델 스위치 4개가 있고 SortFormer v2.1이 켜져 있으며 모두 Ready 상태이고 Refresh 버튼이 있는 Diarization Models Loader 노드](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## 지원 모델 {#the-supported-models}

| 슬롯 | 모델 | 필요한 파일 |
| --- | --- | --- |
| **A** (기본으로 켜짐) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | B와 같은 파일 2개 |

로더는 `diarization`으로 등록된 모든 모델 폴더에서 정확히 이 상대 경로를 찾습니다.
`ComfyUI/models/diarization/` 폴더, 또는 `extra_model_paths.yaml`의 `diarization:` 항목이 가리키는 폴더입니다. 그 밖의 파일은
절대 사용하지 않습니다. 다운로드 링크는 모두 [모델 다운로드 및 설치](#doc/models/downloads) 페이지에 있습니다.

## 스위치 {#switches}

노드에는 모델마다 스위치 하나와 상태 줄 하나가 있고, 그 아래에 **Refresh** 버튼이 있습니다. **켤 수 있는 모델은 하나뿐입니다**.
모델 하나를 켜면 나머지는 꺼집니다(변경 한 번이므로 실행 취소 한 번으로 되돌아갑니다). 모두 꺼 둘 수도 있습니다. 새로 만든 로더는
A가 켜진 상태로 시작합니다.

어떤 모델을 쓸지는 스위치로만 정해집니다. 어떤 모델이 설치되어 있는지는 상관없으며, **다른 모델로 자동 전환되지
않습니다**.

- 켜진 모델이 실행됩니다. 그 모델을 쓸 수 없으면(아래 [상태](#status) 참고) 실행이 오류와 함께 멈추고,
  다른 모델이 대신 쓰이지 않습니다.
- 모두 꺼져 있으면 모델이 필요한 시점에 오류가 납니다.
- 여러 모델이 켜진 채로 남아 있는 워크플로(스위치가 하나만 켜지도록 바뀌기 전에 저장한 것)도 켜진 모델 이름을 알려 주는 오류와 함께
  멈춥니다. 하나만 남기고 모두 끄세요.

## 상태 {#status}

로더는 각 모델 아래에 다음 중 하나를 표시합니다.

- **✓ Ready**: 파일을 찾았고 필요한 Python 패키지도 사용할 수 있습니다.
- **Missing model**: 이 모델의 파일을 하나도 찾지 못했습니다.
- **Incomplete installation**: 이 모델의 파일 중 일부만 찾았습니다.
- **Runtime dependency missing**: 파일은 있지만 이 모델에 필요한 Python 패키지가 설치되어 있지 않습니다.

**Ready**는 파일과 패키지가 있다는 뜻이지, 모델이 GPU를 사용한다는 뜻이 아닙니다. SortFormer(A)의 경우 CUDA와 CPU 중 어디에서 실행되었는지와 그 이유는 Speaker의
`segments_info`에 있는 notes에 나옵니다([SortFormer v2.1](#doc/models/sortformer_v2_1)).

확인하는 동안에는 상태 줄에 **Checking…**, 버튼에 **Refreshing…** 이 표시됩니다. **Status unavailable** 상태는 확인 작업 자체가
실패했다는 뜻이므로 **Refresh** 버튼을 눌러 다시 시도하세요. 준비되지 않은 모델에는 **Installation
instructions** 링크도 표시되며, 도움말에서 그 모델의 페이지를 엽니다.

상태는 디스크에서 직접 읽으므로, 방금 설치한 파일도 ComfyUI를 다시 시작하지 않고 바로 반영됩니다. 상태는
노드를 만들 때, 워크플로를 불러올 때, **Refresh** 버튼을 누를 때, ComfyUI 탭으로 돌아올 때, 그리고 실행이 끝날 때마다(성공이든
실패든) 다시 확인합니다. **Refresh** 버튼은 A / B / C / D 스위치를 바꾸지 않으며 워크플로도 수정하지 않습니다.

## 설치 안내 {#installation-instructions}

상태 옆의 **Installation instructions** 링크를 클릭하면 도움말에서 그 모델의 페이지가 열립니다. 필요한 파일, 폴더,
다운로드 출처, Python 패키지가 정확히 나와 있습니다.

- 모델 A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- 모델 B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- 모델 C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- 모델 D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
