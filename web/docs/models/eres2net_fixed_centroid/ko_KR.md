# ERes2Net Fixed Centroids (모델 D) {#eres2net-fixed-centroids-model-d}

**라벨**: `ERes2Net Fixed Centroids` · **고정 id**: `eres2net_fixed_centroid` · **슬롯**: D

NexusTools는 아무것도 다운로드하거나 설치하지 않습니다. 모델 D는 **모델 B와 같은 파일 두 개**를 씁니다.
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) 모델을 설치했다면
모델 D의 파일도 이미 설치된 것입니다. [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) 노드가
자동으로 찾아냅니다. `onnxruntime` 패키지도 필요합니다([Python 런타임](#python-runtime) 참고).

모델 D는 기본으로 **꺼져** 있습니다. 사용하려면 로더에서 켜세요(그러면 로더가 다른 모델을 끕니다). 이 모델은
**화자 수를 직접 지정해야 합니다**(Speaker 노드의 `num_speakers` 값 1~4).

## 하는 일 {#what-it-does}

말소리를 찾은 다음, 한 사람만 말하는 비교적 긴 구간을 바탕으로 화자마다 목소리 기준(고정 센트로이드)을 하나씩 만들고,
말소리의 모든 순간을 가장 가까운 기준에 배정합니다. 같은 파일을 쓰지만 모델 B와는 다른 방식입니다. 말하는 사람이 몇 명인지
알 때 쓰세요.

- **num_speakers 값을 반드시 지정해야 합니다(1~4)**. 화자 수 자동 추정(`num_speakers` 값 0)은 지원하지 않으며, 노드가 그렇게
  알리는 오류와 함께 멈춥니다. 검증된 경우는 화자 2명과 3명이고, 4명은 허용되지만 아직 검증되지 않았습니다.
- 화자마다 그 사람만 말하는 약 1.25초 이상의 구간이 적어도 하나 있어야 합니다. 녹음에 이런 구간이 `num_speakers` 값보다
  적으면 노드가 오류와 함께 멈춥니다. 이때는 `num_speakers` 값을 줄이세요.
- **중첩 발화 없음**: 말소리의 모든 순간은 정확히 한 화자에게만 배정되며, 두 트랙에 동시에 들어가지 않습니다.

## 필요한 파일 {#required-files}

정확히 이 상대 경로의 파일 두 개만 필요합니다(모델 B의 파일).

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

두는 위치와 다운로드할 곳은
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) 페이지를 참고하세요.
`diarization` 모델 유형으로 등록한 폴더는 어디든 쓸 수 있습니다.

## Python 런타임 {#python-runtime}

패키지 두 개가 모두 필요합니다.

- `sherpa-onnx` **1.13.8** 버전(NexusTools의 `requirements.txt`에 들어 있음)
- `onnxruntime`(빌드 종류는 상관없음): 모델 A도 쓰는 패키지입니다. `requirements.txt`에는 없으므로 사용하는 컴퓨터에 맞는
  빌드를 설치하세요.

```
python -m pip install sherpa-onnx==1.13.8
```

(ComfyUI를 실행하는 Python으로 실행하세요.) NexusTools가 패키지를 대신 설치하는 일은 없습니다.

## 로더에 표시되는 상태 {#status-shown-in-the-loader}

| 상태 | 의미 |
| --- | --- |
| ✓ Ready | 두 파일을 모두 찾았고 두 Python 패키지도 모두 사용할 수 있습니다. |
| Missing model | 등록된 어느 `diarization` 폴더에도 두 파일이 모두 없습니다. |
| Incomplete installation | 두 파일 중 하나가 없습니다. |
| Runtime dependency missing | 두 파일은 있지만 `sherpa-onnx` 또는 `onnxruntime` 패키지가 설치되어 있지 않습니다(오류 메시지에 어느 패키지인지 나옵니다). |
