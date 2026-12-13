<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> <strong>한국어</strong> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="NexusTools 로고">

# NexusTools

**ComfyUI용 오디오·영상 편집, 음성 변환 및 화자 분할 도구**

오디오와 영상을 불러와 재생·믹싱·저장하고, 목소리를 바꾸거나 MiniMax H3로 영상의 일부를 다시 생성할 수 있습니다.<br>녹음은 화자별 트랙으로 나눌 수 있습니다. V3 노드 API 기반의 노드 23개와 8개 언어의 내장 도움말을 제공합니다.

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="라이선스: MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="버전 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub 저장소"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Comfy Registry 게시자: nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube 채널"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 노드</a> &nbsp;·&nbsp;
<a href="#installation">📥 설치</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup 및 모델</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ 설정</a><br>
<a href="#models">📦 모델</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 워크플로</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 도움말</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 변경 내역</a>
</p>

</div>

---

## NexusTools 소개

NexusTools는 ComfyUI 워크플로 안에서 오디오와 영상을 직접 편집할 수 있는 확장 기능입니다.

AI 콘텐츠 제작, 영상 제작, 오디오 후반 작업을 위해 설계되었습니다. 미디어 처리, 화자 분할(누가 언제 말했는지 구분하는 작업), 음성 변환, 멀티트랙 믹싱, 오디오 효과, 영상의 부분 재생성을 하나의 커스텀 노드 패키지로 제공합니다.

NexusTools의 노드는 단순히 입력을 처리해 출력하는 데 그치지 않습니다. 직접 조작할 수 있는 파형, 편집 가능한 타임라인, 미리보기 기능과 전용 설정을 제공하여 ComfyUI 안에서 미디어를 더욱 세밀하게 다룰 수 있습니다.

ComfyUI V3 노드 API를 기반으로 개발되었으며, 로컬 환경에서 동작합니다. 검색 기능이 포함된 8개 언어의 문서를 내장하고 있습니다. 모델은 사용자가 직접 설치하며, 수동 설치 또는 선택 사항인 Windows용 Setup & Model Manager를 이용할 수 있습니다. 따라서 자신의 실행 환경을 직접 관리할 수 있습니다.

---

## <a id="all-nodes-at-a-glance"></a>🧩 모든 노드 한눈에 보기

노드 라이브러리에는 23개의 노드가 네 가지 범주로 나뉘어 있습니다. 스크린샷을 클릭하면 원본 크기로 볼 수 있고, 노드 이름을 클릭하면 해당 도움말 페이지가 열립니다. 자세한 사용법은 ComfyUI에 내장된 [NexusTools 도움말](#nexustools-help)에서도 확인할 수 있습니다.

### 오디오

| 스크린샷 | 노드 | 하는 일 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/ko_KR.md) | 오디오 파일이나 다른 노드에서 출력한 AUDIO를 불러와 파형을 확인하고 들어 볼 수 있습니다. 리전(FULL, TRIM, MERGE)을 지정해 필요한 구간만 남기며, 오디오 신호 자체를 변경하거나 리샘플링하지 않습니다. |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/ko_KR.md) | 워크플로의 어느 지점에서든 파일을 저장하지 않고 오디오를 들어 보며 파형과 재생 시간을 확인할 수 있습니다. 리전으로 필요한 구간을 지정하거나 워크플로를 일시 정지해 결과를 확인할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/ko_KR.md) | 모노 또는 스테레오 오디오를 WAV, FLAC, MP3, Opus 형식으로 저장합니다. 전체 또는 지정한 리전만 저장할 수 있습니다. 파일 이름에는 새 번호가 부여되며 기존 파일을 덮어쓰지 않습니다. |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/ko_KR.md) | 최대 10개의 트랙을 스테레오로 믹싱합니다. 실제 믹싱 콘솔처럼 레벨, 팬, 뮤트, 솔로, 리전, 그래픽 EQ, 이펙트 체인, 프리셋, 레벨 미터와 Pause를 제공하며 워크플로 실행 전에 실시간으로 들어 볼 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/ko_KR.md) | JSON 텍스트 형식의 프리셋을 Mixer 또는 Voice Changer에 불러오거나 현재 설정을 프리셋 파일로 저장합니다. |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/ko_KR.md) | Mixer의 트랙이나 마스터, Voice Changer의 섹션에 적용할 오디오 이펙트 체인을 구성합니다. 컴프레서, 리미터, 파열음 감소 등의 효과를 사용할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/ko_KR.md) | Mixer 트랙, Voice Changer 섹션 또는 마스터의 레벨을 재생 중에 클래식 아날로그 VU 미터로 확인합니다. |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/ko_KR.md) | 한 사람의 음성을 다른 목소리의 음색으로 변환합니다. 원본의 발화 내용, 타이밍, 쉼을 최대한 유지하는 것을 목표로 합니다. Fun-CosyVoice3를 이용해 로컬에서 처리하며, 결과는 녹음 품질과 내용에 따라 달라집니다. |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/ko_KR.md) | Voice Changer용 Fun-CosyVoice3-0.5B-2512 모델을 불러옵니다. 사용 전에 다섯 파일의 크기와 SHA-256을 검증하며, 모델을 불러올 수 없을 때는 그 이유를 표시합니다. |

### 영상

| 스크린샷 | 노드 | 하는 일 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/ko_KR.md) | 영상을 불러와 노드 안에서 재생하고 영상(VIDEO)과 오디오(AUDIO)를 후속 노드에 전달합니다. 프레임 레이트, 길이, 크기를 바꾸고 영상을 뒤집거나 유지·재생성할 구간을 지정할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/ko_KR.md) | 프레임 또는 오디오가 포함된 VIDEO를 MP4, MKV(H.264 / H.265)로 저장하고 노드에서 재생합니다. 지정한 리전만 저장하거나 저장 전 워크플로를 일시 정지해 영상을 확인할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/ko_KR.md) | 원본 영상의 프레임을 원본 품질의 PNG로 추출합니다. 첫 프레임, 마지막 프레임, 현재 재생 위치, 범위 또는 전체 프레임을 선택할 수 있으며, 영상 전체나 리전을 대상으로 합니다. Extract를 누르면 워크플로 실행 없이 바로 추출됩니다. |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/ko_KR.md) | 하나의 동기화된 플레이어에서 두 영상을 비교하고 선택한 영상을 통째로 후속 노드에 전달합니다. 두 렌더링 결과, 두 가지 설정 또는 두 테이크를 비교할 때 유용합니다. |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/ko_KR.md) (Beta) | 영상에서 지정한 구간의 화면과 음향을 MiniMax H3로 다시 생성합니다. 원래 구간과 같은 길이로 만들거나 영상의 끝을 넘어서는 더 긴 구간으로 대체할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/ko_KR.md) | Regions Generator에서 지정한 각 리전에 대해 MiniMax H3가 사용할 컨디셔닝과 빈 latent를 준비합니다. 가이드와 크기를 일일이 연결하거나 설정할 필요가 없습니다. |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/ko_KR.md) | 생성한 클립의 영상과 오디오를 각각 원래 리전의 정확한 위치에 삽입합니다. 이미 생성된 클립은 다시 생성하지 않고 재사용합니다. |

### 화자 분할

| 스크린샷 | 노드 | 하는 일 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/ko_KR.md) | 인간의 음성을 음악이나 다른 소리에서 분리하는 Mel-Band RoFormer 모델을 불러옵니다. Speaker Diarization은 항상 이 작업을 먼저 수행합니다. |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/ko_KR.md) | 지원하는 네 가지 화자 분할 모델의 설치 상태를 한눈에 확인하고, 사용할 모델을 하나 선택하거나 선택하지 않을 수 있습니다. 모델이 없더라도 오류가 발생하지 않으며 각 모델의 상태를 표시합니다. |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/ko_KR.md) | 녹음을 화자별 트랙(최대 네 개)으로 나누고 `vocals`와 `non_vocals`도 출력합니다. 파형에서 결과를 직접 편집하거나 Manual Selection으로 구간을 수동 지정할 수 있습니다(모델 불필요). Pause, Continue, Regenerate가 내장되어 있습니다. |

### 도구

| 스크린샷 | 노드 | 하는 일 |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/ko_KR.md) | 버튼, 슬라이더 또는 숫자 입력란으로 시작 위치를 초 단위로 설정합니다. Load Audio, Load Video와 모든 FLOAT 입력에 사용할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/ko_KR.md) | 같은 방식으로 유지할 길이를 초 단위로 설정하여 Load Audio 또는 Load Video의 처리 구간을 지정합니다. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/ko_KR.md) | 선택한 그룹의 활성 상태에 따라 TRUE 또는 FALSE를 출력합니다. 워크플로의 일부를 그룹의 활성 여부와 연동할 수 있습니다. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/ko_KR.md) | 선택한 그룹이 활성 상태이면 `input_A`, 그렇지 않으면 `input_B`를 전달합니다. 그룹을 켜거나 끄는 것만으로 이미지, 모델 또는 텍스트를 전환할 수 있습니다. |

도구 카테고리에는 버튼 하나로 동작하며 워크플로와 함께 실행되지 않는 유틸리티인 [**Clear Results**](#clear-results)도 있습니다(아래 참고).

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools** (노드 라이브러리의 *NexusTools > Utils*)는 처리 노드가 아닌 보조 도구입니다. 입력이나 출력이 없고 워크플로 실행에 포함되지 않으므로 23개의 노드 수에 포함하지 않습니다. 워크플로의 원하는 위치에 배치한 뒤 **CLEAR ALL RESULTS** 를 누르면 현재 화면에 표시된 워크플로의 모든 NexusTools 노드에 표시되는 결과를 지웁니다(서브그래프 포함). 다음 실행에서는 화자 분할, 음성 변환, 믹싱 결과 등을 새로 계산합니다. 설정을 바꾸지 않고 작업을 처음부터 다시 처리할 때 사용할 수 있습니다.

연결, 위젯 값, 소스, 리전, 편집 내용, 프리셋, 노드 설정, 로드한 모델과 저장한 파일은 그대로 유지됩니다. 실행 대기열에도 아무것도 추가하지 않으므로 워크플로는 직접 실행해야 합니다. 워크플로가 실행 중이거나 대기열에 있을 때, 또는 동일한 워크플로가 다른 탭에서 열려 있을 때는 작업이 거부됩니다. 자세한 내용: [Clear Results](../web/docs/nodes/NexusTools_ClearResults/ko_KR.md).

---

## <a id="installation"></a>📥 설치

NexusTools 노드는 모델이나 패키지를 **자동으로 다운로드하거나 설치하지 않습니다**. 아래 설명에 따라 NexusTools와 Python 의존 패키지를 먼저 설치하세요. 그런 다음 모델을 수동으로 설치하거나([모델](#models) 참조), Windows에서는 선택 사항인 [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows)를 이용하세요.

### ComfyUI Manager / Comfy Registry (권장)

**ComfyUI Manager** 에서 **NexusTools** (Registry ID: `comfyui-nexustools`, 게시자: `nexusfred`)를 검색해 설치한 다음 ComfyUI를 다시 시작하세요. Comfy CLI에서는 `comfy node install comfyui-nexustools`를 사용합니다. 이후 [torchaudio](#torchaudio-required)를 확인하고, 화자 분할 모델 A·D 또는 Voice Changer를 사용하는 경우 [ONNX Runtime](#onnx-runtime-optional)도 확인하세요. 두 패키지 모두 `requirements.txt`에 포함되어 있지 않습니다.

### <a id="manual-installation"></a>수동 설치

1. 저장소를 `ComfyUI/custom_nodes/`에 클론합니다.

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Python 의존성을 설치합니다(필수).**

   > **NexusTools 폴더를 복사하거나 클론하는 것만으로는 Python 의존 패키지가 설치되지 않습니다.** 자신의 ComfyUI 설치 방식에 맞는 명령을 한 번 실행하세요. 시스템에 설치된 다른 Python이 아니라 실제로 ComfyUI를 실행하는 Python을 사용해야 합니다.

   **표준 ComfyUI 설치.** ComfyUI Python 환경을 활성화한 상태로(먼저 그 venv나 conda 환경을 활성화하세요) ComfyUI 루트 디렉터리에서 실행합니다.

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Windows 포터블 설치.** `python_embeded`와 `ComfyUI`가 들어 있는 디렉터리에서 실행합니다.

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt`는 `sherpa-onnx==1.13.8`, `librosa`, `rotary-embedding-torch`를 설치합니다. `torch`는 절대 설치하거나 바꾸지 않습니다.

3. 의존 패키지를 설치한 뒤 **ComfyUI를 다시 시작하세요**. 노드는 노드 라이브러리의 **NexusTools** 아래에 있습니다.

NexusTools는 ComfyUI V3 노드 API(`comfy_api.latest`)를 사용하므로 최신 ComfyUI 환경이 필요합니다.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

Windows용 선택 사항인 관리 도구입니다. NexusTools 모델의 설치·검증·제거, NVIDIA GPU용 ONNX Runtime의 진단 및 복구, 관련 백업의 복원을 지원합니다. 사용자 확인 없이 변경하지 않으며 이 README에 설명된 방법으로 모든 작업을 수동으로 수행할 수도 있습니다.

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager: Overview 섹션"></a>

<p align="center"><sub>데모 값을 사용한 인터페이스 예시입니다. Overview에는 사용자 자신의 설치 상태가 표시됩니다.</sub></p>

**시작하기 전에:** NexusTools와 그 Python 의존성이 이미 설치되어 있어야 합니다([수동 설치](#manual-installation)의 2단계 또는 ComfyUI Manager). Setup은 `requirements.txt`, `torch`, `torchaudio`를 설치하지 않습니다.

**실행 방법:** ComfyUI를 닫은 다음, 아래 파일을

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

파일을 원래 위치에서 실행하세요. 복사하거나 별도로 설치할 필요가 없습니다. 현재 작업 폴더와 관계없이 이 도구가 들어 있는 ComfyUI 설치 환경만 대상으로 합니다. Windows 포터블 버전(`ComfyUI` 폴더 옆에 `python_embeded`가 있는 구조) 또는 표준 설치(`ComfyUI\venv`, `ComfyUI\.venv`)를 지원합니다. 관리자 권한이 필요하지 않고 시스템 설정도 변경하지 않습니다. Python 환경을 찾지 못하거나 여러 개가 발견되면 임의로 선택하지 않고 이유를 알려 줍니다.

인터페이스는 다음 다섯 섹션으로 구성됩니다.

| 섹션 | 표시하는 내용과 기능 |
| --- | --- |
| **Overview** | 창을 열 때 수행하는 읽기 전용 진단입니다. ComfyUI, Python, GPU와 드라이버, PyTorch / CUDA, ONNX Runtime, 모델, 모델 폴더 및 백업 상태를 표시합니다. |
| **Models** | 모델 그룹(Mel-Band RoFormer, 화자 분할 모델 A, B / D, C, Fun-CosyVoice3)의 상태(*Installed*, *Missing*, *Incomplete*)와 위치 및 크기를 표시합니다. 그룹을 선택한 후 **Install selected** 또는 **Remove selected** 를 누르세요. |
| **ONNX Runtime** | 작은 내장 모델을 이용해 ONNX Runtime이 NVIDIA GPU에서 실제로 실행되는지 확인하고 설치된 패키지 종류를 표시합니다. 필요하면 복구할 수 있습니다. |
| **Paths** | ComfyUI가 `audio_separation`, `diarization`, `cosyvoice`에 사용하는 모델 폴더(검색 순서대로)와 `extra_model_paths.yaml`을 표시합니다. |
| **Backups** | ONNX Runtime을 복구하기 전에 생성한 백업입니다. 유효한 백업은 **Restore…** 로 복원할 수 있습니다. |

**Show log** 에서 모든 검사 및 변경 작업의 상세 기록을 확인할 수 있으며, **Copy all** 로 전체 내용을 복사할 수 있습니다.

**모델 설치.** 파일은 원본 배포처([모델](#models)의 링크와 동일)에서 `<name>.part`라는 임시 이름으로 다운로드됩니다. 정확한 파일 크기와 배포처에서 공개한 경우 SHA-256을 검증한 다음 정식 이름으로 변경합니다. **Cancel** 을 눌러도 `.part` 파일이 남으므로 다음 설치 시 다운로드를 재개할 수 있습니다. 유효한 파일을 다시 다운로드하거나 유효하지 않은 파일을 덮어쓰거나 기존 모델을 이동하지 않습니다. B와 D는 같은 두 파일을 사용하므로 하나의 그룹으로 한 번만 다운로드합니다.

**외부 모델 폴더(`extra_model_paths.yaml`).**

- `extra_model_paths.yaml`이 없으면 별도의 질문 없이 `ComfyUI\models\…`에 바로 설치하며 YAML 파일을 생성하지 않습니다.
- 파일이 있으면 한 개의 대화 상자에서 **Install in the external models directory** (`base_path` 또는 이미 등록된 모델 폴더)와 **Install in the default ComfyUI models directory** 를 선택할 수 있습니다. 실제 대상 경로가 표시되며 외부 위치가 여러 개면 각각 선택할 수 있습니다. 사용할 수 없는 항목은 비활성화되고 이유가 표시됩니다. YAML을 읽을 수 없으면 오류를 표시하고 설치를 중단합니다. 사용자 모르게 다른 경로로 설치하지 않습니다.
- 외부 폴더를 선택하면 필요한 모델 유형(`audio_separation`, `diarization`, `cosyvoice`)의 누락된 경로만 `nexustools` 섹션에 추가합니다. 추가할 줄은 확인 전에 표시됩니다. 기존 경로를 재사용하며 중복 등록이나 사용자가 작성한 섹션의 수정은 하지 않습니다. 먼저 원본을 백업하고 주석, 서식, 줄바꿈 형식을 유지합니다. 새 파일을 검증한 후 기존 파일과 교체합니다. ComfyUI는 시작 시에만 이 파일을 읽으므로 완료 후 다시 시작하세요.

**모델 제거.** 확인 대화 상자에 삭제할 파일과 크기, 외부 폴더의 처리 방식이 표시됩니다. 삭제 후 비게 되는 폴더는 `extra_model_paths.yaml`의 해당 줄과 함께 제거하며, `nexustools` 섹션이 비면 섹션도 삭제합니다. 다른 파일이나 다른 NexusTools 모델이 남아 있는 폴더는 경로 등록과 함께 유지합니다. 기본 경로 자체, 링크, 사용자가 작성한 섹션에 등록된 폴더는 삭제하지 않습니다. 파일은 휴지통을 거치지 않고 영구 삭제됩니다.

**ONNX Runtime 복구.** ONNX Runtime이 없거나 CPU 전용, OpenVINO, DirectML 패키지가 설치된 경우, 여러 패키지가 서로의 파일을 덮어쓴 경우, CUDA 버전이 맞지 않는 경우에는 **Repair ONNX Runtime** 에서 원인을 확인할 수 있습니다. ComfyUI를 종료한 상태에서 모든 ONNX Runtime 파일을 백업하고 SHA-256을 검증합니다. 기존 패키지를 모두 제거한 다음 PyTorch의 CUDA 버전에 맞는 `onnxruntime-gpu`를 `--no-deps` 옵션으로 설치하고([표](#onnx-runtime-on-nvidia-gpus) 참조), GPU 테스트를 다시 실행합니다. 설치나 테스트가 실패하면 이전 상태를 자동으로 복원합니다. Python 환경을 변경하는 중에는 작업을 취소하거나 창을 닫을 수 없습니다. PyPI 다운로드 용량은 약 160~230 MB입니다.

**백업.** 복구할 때마다 설치 환경의 `backup\NexusTools\onnxruntime\` 안에 별도 폴더를 생성합니다(포터블 버전은 `python_embeded` 옆, 표준 설치는 `ComfyUI` 폴더 내부). 여기에는 `ROLLBACK.bat`와 `manifest.json`이 있습니다. **Backups** 의 **Restore…** 는 백업된 파일을 복원하고 각 파일을 검증합니다. 복구 이후 ONNX Runtime이 변경되었거나 백업 폴더가 이동 또는 복사된 경우에는 복원이 거부됩니다. `extra_model_paths.yaml`의 백업은 `backup\NexusTools\configuration\`에 있습니다. 백업은 자동으로 삭제하지 않으므로 더 이상 필요하지 않은 것은 직접 지우세요.

**ComfyUI-Manager 보호 기능(선택 사항).** 복구에 성공하면 Setup은 `onnxruntime`, `onnxruntime-openvino`, `onnxruntime-directml`을 ComfyUI-Manager의 설치 제외 목록 `pip_blacklist.list`에 추가할 수 있습니다. 이를 통해 Manager가 다른 커스텀 노드를 설치할 때 해당 패키지를 다시 설치하는 것을 막습니다. 다음과 같은 제한이 있습니다.

- ComfyUI-Manager(그래픽 인터페이스 및 `cm-cli`)를 통한 설치에서만 이 파일을 참조합니다. 수동 `pip`, `uv` 명령, 커스텀 노드의 `install.py`와 다른 설치 프로그램에는 적용되지 않습니다.
- Python 패키지 폴더(`comfyui_manager`)에 있는 목록의 복사본은 Manager를 업데이트하거나 다시 설치하면 삭제됩니다. Setup을 다시 열어 보호 상태를 확인하세요.
- OpenVINO 또는 DirectML 가속을 필요로 하는 노드는 CPU에서 실행됩니다.
- 보호를 해제하려면 추가된 줄을 삭제하세요.

**제한 사항.**

- Windows 10(1803 이상)과 Windows 11의 포터블 또는 표준 설치를 지원합니다. ComfyUI Desktop, Linux, macOS는 지원하지 않으므로 모델을 직접 설치하세요.
- ComfyUI 실행 인수(`--extra-model-paths-config`, `--base-directory`)로 지정한 모델 폴더는 감지하지 못합니다.
- B와 D의 세그멘테이션 모델 `model.onnx`는 체크섬이 공개되지 않아 체크섬 검증을 하지 않습니다. `onnxruntime-gpu` wheel 역시 해시를 고정하지 않으며 pip는 패키지 인덱스를 신뢰합니다.
- ComfyUI 실행 여부 검사는 다른 Windows 사용자나 관리자 권한으로 실행한 ComfyUI를 감지하지 못합니다. 직접 종료하세요.
- 그룹 정책에서 PowerShell 실행 정책을 강제하는 경우 창이 열리지 않습니다.

단계별 자세한 내용: [모델 다운로드 및 설치](../web/docs/models/downloads/ko_KR.md).

### <a id="torchaudio-required"></a>torchaudio (필수)

NexusTools에는 **설치된 `torch`와 동일한 버전 및 동일한 가속기(CUDA, ROCm, XPU, CPU)용으로 빌드한 `torchaudio`** 가 필요합니다. 공식 ComfyUI 설치 방식(Windows 포터블, ComfyUI Desktop, ComfyUI README의 설치 명령)에는 이미 포함되어 있습니다. 그러나 최근 ComfyUI 버전은 자체 `requirements.txt`에 이 패키지를 포함하지 않으므로 수동으로 구성한 환경에서는 빠져 있을 수 있습니다. 이 경우 ComfyUI에 `No module named 'torchaudio'`가 표시되고 NexusTools 노드가 하나도 나타나지 않습니다.

ComfyUI의 Python으로 확인하세요.

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

`torchaudio`가 없다면 `torch`와 같은 버전의 `torchaudio`만 설치하세요. `torch`를 설치할 때 사용한 PyTorch 인덱스를 이용하고 `--no-deps`를 지정해 pip가 `torch`를 변경하지 못하도록 합니다. `torch 2.11.0+cu130`의 예:

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

`2.11.0`은 사용 중인 `torch` 버전(`+...` 앞부분)으로, `cu130`은 해당 가속기 태그(`cu128`, `rocm7.2`, `xpu`, `cpu` 등. GPU별 안내는 ComfyUI README 참조)로 바꾸세요. 단순히 `pip install torchaudio`를 실행하면 GPU용 `torch`가 교체될 수 있으므로 실행하지 마세요. 이러한 이유로 NexusTools의 `requirements.txt`에는 `torchaudio`를 의도적으로 포함하지 않았습니다.

### <a id="onnx-runtime-optional"></a>ONNX Runtime (선택 사항)

화자 분할 모델 **A** (SortFormer v2.1), **D** (ERes2Net Fixed Centroids)와 **Voice Changer** 에는 Python 패키지 `onnxruntime`이 필요합니다. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` 등에서 자신의 환경에 맞는 종류를 **하나만** 설치해야 합니다. 이 패키지들은 공존할 수 없고 pip는 다른 종류가 이미 설치되어 있는지 판단하지 못합니다. 따라서 `requirements.txt`에 의도적으로 포함하지 않았으므로 필요한 패키지를 직접 한 번 설치하세요. 패키지가 없어도 NexusTools 자체는 로드되지만 Diarization Models Loader에는 *Runtime dependency missing*이 표시되며 Voice Changer Model Loader에는 누락된 패키지 이름이 표시됩니다.

| 기능 | Python 패키지 |
| --- | --- |
| 모든 노드 | `torch`, `torchaudio`(위 참고) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch`(`requirements.txt`에 포함) |
| 화자 분할 모델 A | `onnxruntime`. NVIDIA GPU를 쓰려면 `onnxruntime-gpu`, [아래](#onnx-runtime-on-nvidia-gpus) 참고 |
| 화자 분할 모델 B | `sherpa-onnx==1.13.8`(`requirements.txt`에 포함) |
| 화자 분할 모델 C | 추가로 필요한 것 없음 |
| 화자 분할 모델 D | `sherpa-onnx==1.13.8` 및 `onnxruntime` |
| Voice Changer | `onnxruntime`(모델의 작은 두 부분에 사용) |

`librosa`나 `rotary-embedding-torch`가 없어도 확장 기능은 불러와지며, Load Separation Model이 실행될 때 빠진 패키지를 알려 줍니다.

### <a id="onnx-runtime-on-nvidia-gpus"></a>NVIDIA GPU에서의 ONNX Runtime

SortFormer(모델 A)를 GPU에서 실행하려면 PyTorch와 같은 CUDA 메이저 버전용 `onnxruntime-gpu`가 설치되어 있어야 하며, 다른 ONNX Runtime 패키지와 함께 설치하면 안 됩니다. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, `onnxruntime-directml`은 같은 폴더를 사용합니다. 두 번째 종류를 설치하면 기존 파일을 덮어쓰고 일반적으로 CPU 전용 패키지가 우선하게 됩니다. 다른 커스텀 노드의 `requirements.txt`에 `onnxruntime` 또는 `onnxruntime-openvino`가 포함될 수 있으므로 설치하거나 업데이트할 때 문제가 다시 생길 수 있습니다.

| PyTorch | onnxruntime-gpu | 상태 |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | 테스트됨 |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, 마지막 CUDA 12 빌드) | CUDA 12 환경에서는 아직 테스트되지 않음 |
| AMD, Intel, Apple 또는 CPU | 현재 빌드를 그대로 두세요 | SortFormer는 CPU에서 실행됨 |

SortFormer가 어떤 장치에서 실행되었는지는 Speaker Diarization의 `segments_info` 출력에 있는 `notes`에서 확인할 수 있습니다. 첫 항목은 `sortformer_v2_1 ran on CUDA` 또는 `... on CPU`입니다. NVIDIA GPU를 사용할 수 있었지만 사용하지 못했다면 원인을 설명하는 경고가 뒤따릅니다. 모델 로드 시 같은 경고가 ComfyUI 콘솔에 한 번 기록되며, SortFormer가 실행될 때마다 `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`과 같은 로그가 기록됩니다. `CUDA`는 ONNX Runtime 세션의 주 장치를 뜻하며 모든 연산이 해당 장치에서 실행되었다는 의미는 아닙니다. 텐서의 형태를 처리하는 일부 작은 연산은 ONNX Runtime 설계상 CPU에 남습니다.

Windows에서는 [Setup & Model Manager](#nexustools-setup-and-model-manager-windows)의 **ONNX Runtime** 섹션에서 이러한 항목을 검사하고 백업 및 복원 기능을 갖춘 복구를 제공할 수 있습니다. 설치하는 패키지는 `onnxruntime-gpu`뿐이며 다른 종류를 ComfyUI-Manager의 `pip_blacklist.list`에 추가할 수 있습니다(Manager를 통한 설치에만 적용).

### 알려진 문제: 첫 모델을 불러올 때 "Windows fatal exception: access violation" 발생 (DynamicVRAM)

Windows에서 ComfyUI를 시작한 후 처음으로 모델을 GPU에 로드할 때 간혹 `Windows fatal exception: access violation` 오류와 함께 종료될 수 있습니다. NexusTools를 사용할 때는 Speaker Diarization에서 Mel-Band RoFormer를 로드하는 시점(“Requested to load MelBandRoformer”)에 주로 발생하는데, 이 작업이 해당 세션의 첫 GPU 모델 로드인 경우가 많기 때문입니다.

NexusTools 자체의 버그가 아닙니다. ComfyUI의 DynamicVRAM에 사용되는 라이브러리 comfy-aimdo에서 비롯된 문제로, 일부 실행 시 Windows용 CUDA 훅이 올바르지 않은 상태로 초기화됩니다([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75), 수정 제안: [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). NexusTools뿐 아니라 모든 모델에 영향을 줄 수 있으며 매번 발생하는 것은 아닙니다. 수정 사항을 포함한 comfy-aimdo 버전이 출시되기 전까지는 다음 방법을 사용할 수 있습니다.

- 컴퓨터를 다시 시작하면 피할 수 있습니다. 이 문제는 ComfyUI가 시작될 때 메모리가 어떻게 배치되는지에 따라 달라지기 때문입니다.
- 계속 발생하면 ComfyUI를 `--disable-dynamic-vram` 옵션으로 시작하세요. NexusTools는 DynamicVRAM이 켜져 있든 꺼져 있든 똑같이 동작합니다.
- comfy-aimdo 수정이 포함된 버전이 나오면 ComfyUI를 업데이트하세요.

---

## Pin / Unpin

NexusTools는 ComfyUI에서 항목을 선택하면 그 위에 표시되는 선택 도구 모음에 **Pin** / **Unpin** 버튼을 추가합니다. 선택한 노드와 그룹을 클릭 한 번으로 고정하거나 해제할 수 있습니다. 그룹은 보통 우클릭한 뒤 **Edit Group**, **Pin** 을 선택해야 하므로 특히 편리합니다. Nodes 2.0을 사용하는 최신 ComfyUI에서는 그룹의 우클릭 메뉴에 Pin 자체가 표시되지 않습니다.

| Pin (선택한 항목 중 고정된 것이 없을 때) | Unpin (선택한 항목이 모두 고정되어 있을 때) |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="선택 도구 상자의 Pin 버튼(오른쪽에서 두 번째)"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="선택 도구 상자의 Unpin 버튼(오른쪽에서 두 번째)"> |

- 버튼은 ComfyUI 자체의 **Pin/Unpin Selected Items** 명령을 호출합니다. 고정 상태는 기존 ComfyUI 기능과 동일하게 워크플로에 저장되며 NexusTools 외의 노드와 그룹에도 적용됩니다.
- 고정된 그룹은 이동하거나 크기를 변경할 수 없습니다. 고정된 노드는 이동, 크기 변경, 접기가 불가능하며 핀 아이콘이 표시됩니다. 노드는 이전과 같이 작동하고 소속 그룹을 이동해도 원래 위치에 남습니다.
- 고정된 항목과 고정되지 않은 항목을 함께 선택하면 두 버튼 모두 표시되지 않습니다. Reroute 등의 다른 항목은 변경되지 않습니다.
- *Settings > NexusTools > Canvas > Pin / Unpin*에서 **Disabled** 를 선택하면 버튼을 숨길 수 있습니다. 이미 고정된 항목은 그대로 유지됩니다.

자세한 내용: [Pin](../web/docs/guides/pin/ko_KR.md), [Unpin](../web/docs/guides/unpin/ko_KR.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ ComfyUI 설정: NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="ComfyUI Settings 창의 NexusTools 섹션"></a>

NexusTools 전역 설정은 ComfyUI의 **Settings** (왼쪽 아래 톱니바퀴)에서 **🛠️ NexusTools** 를 선택하면 열 수 있습니다. 설정은 ComfyUI 사용자 프로필에 저장되어 모든 워크플로에 적용되며 워크플로 파일 자체에는 저장되지 않습니다. 변경 사항은 즉시 저장되고 별도 설명이 없는 한 바로 적용됩니다. 개별 노드 설정은 해당 노드의 **⚙** 패널에서 변경하며 워크플로와 함께 저장됩니다. *Save as default*를 사용하면 같은 종류의 새 노드에 적용할 기본값으로 지정할 수 있습니다.

**Drag & Drop: 이미지·영상·오디오 파일의 기본 동작.** 각 파일 형식에 대해 캔버스의 빈 공간에 파일을 놓았을 때 생성할 노드를 지정합니다. 기본값 *Original behavior*는 ComfyUI의 기존 드래그 앤 드롭 동작을 유지합니다. 설정 화면에 표시되는 순서대로 선택 항목은 다음과 같습니다.

| 미디어 | 노드 팩 | 노드 |
| --- | --- | --- |
| 이미지 | — | *Original behavior*(기본값) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| 영상 | — | *Original behavior*(기본값) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| 오디오 | — | *Original behavior*(기본값) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

로더를 지정하면 캔버스에 놓는 파일마다 별도 노드가 생성됩니다. 워크플로가 포함된 파일도 마찬가지입니다. 파일 **하나**를 드롭할 때 <kbd>Ctrl</kbd> 키를 누르고 있으면 대신 해당 워크플로가 열립니다. 선택한 로더가 설치되어 있지 않으면 ComfyUI의 기본 로더를 사용합니다.

**노드 색상(Appearance).** **NexusTools Node Header Color** (기본값 `0098fd`)와 **NexusTools Node Body Color** (`1c324d`)는 NexusTools 노드의 헤더와 본문 색상을 지정합니다. 개별 노드에 직접 지정한 색상은 유지됩니다. **NexusTools Default Color** (`0098fd`)는 설정 패널의 버튼과 슬라이더, 선택 도구 모음의 **⚙**, **?** 등 공통 인터페이스의 강조 색상입니다. **Pause Color** 와 **Pass Color** 는 모든 Pause 및 Pass 컨트롤의 색상을 설정합니다. **Reset Colors to Factory Defaults…** 는 이 다섯 색상만 초기화합니다. 색상을 클릭하면 NexusTools 색상 선택기가 열리며 색조와 명암, HEX 입력, 48개의 기본 색상, 사용자가 저장한 색상을 이용할 수 있습니다.

그 밖의 설정:

| 그룹 | 설정 |
| --- | --- |
| General | **Default Help Language**(8개 언어) |
| Notifications | **Pause**에서 기다리는 노드가 알리는 방식: **Beep**(소리 선택 가능, 직접 고른 소리도 가능) 또는 **Beep Visual**(깜박이거나 고정된 윤곽선, 또는 가운데 알림) |
| Load Audio | Load / Preview / Save Audio의 **Waveform Color**와 새 Load Audio의 **Default Output Mode**(Standard 또는 Advanced) |
| Audio | **Mixer Sample Rate**: 44.1, 48(기본값), 96 kHz |
| Canvas | **Pin / Unpin** 버튼: Enabled(기본값) 또는 Disabled |
| Video Frame Extractor | **Default Output Directory**(기본값 `Output`) |
| Regions Assembler | 새 노드의 **Default Cache Retention**(24시간, 48시간, 1주, 1개월 또는 사용자 지정 시간) |
| Node Defaults | 새 노드가 시작할 때 쓰는 기본값의 **Export…**, **Import…**, **Reset…** |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…**(워크플로, 기존 노드, 소리, FX 프리셋은 바뀌지 않음) |

모든 설정과 그 값, 기본값: [NexusTools 설정](../web/docs/guides/settings/ko_KR.md).

<br clear="right">

---

## <a id="models"></a>📦 모델

실제로 사용하는 노드에 필요한 모델만 설치하면 됩니다. 각 파일을 직접 다운로드하여 표시된 정확한 위치에 저장하거나 Windows에서 선택 사항인 [Setup & Model Manager](#nexustools-setup-and-model-manager-windows)를 사용하세요. 노드 자체에서 모델을 자동으로 다운로드하지는 않습니다. `extra_model_paths.yaml`에 해당 모델 유형으로 등록한 폴더도 사용할 수 있습니다. 파일을 수정한 후에는 ComfyUI를 다시 시작하세요. 상세 설치 방법: [모델 다운로드 및 설치](../web/docs/models/downloads/ko_KR.md).

### 음원 분리: Mel-Band RoFormer

**Speaker Diarization**에 필요하며, **Load Separation Model**로 불러옵니다.

| 파일 | 크기 | 폴더 | 다운로드 | 문서 |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456.5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/ko_KR.md) |

원래 모델([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), MIT 라이선스)의 `.safetensors` 버전입니다.

### 화자 분할: 4가지 구성

**Speaker Diarization** 이 **Diarization Models Loader** 를 통해 사용하는 모델입니다. 한 개 이상 설치한 뒤 로더에서 사용할 모델을 선택하세요. **Manual Selection** 만 사용하는 워크플로에는 모델이 필요하지 않습니다. 로더는 `ComfyUI/models/diarization/`에서 아래에 나열된 정확한 파일 이름을 찾으며 다른 파일은 무시합니다.

| 슬롯 | 모델 | 파일 (`ComfyUI/models/diarization/` 안) | 크기 | 런타임 | 문서와 라이선스 |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([다운로드](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492.2 MB | `onnxruntime` | [모델 A 페이지](../web/docs/models/sortformer_v2_1/ko_KR.md): [NVIDIA 모델](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1)의 커뮤니티 ONNX 변환본(NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | 압축을 푼 [압축 파일](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)(7.0 MB)의 `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([다운로드](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7.0 MB + 39.6 MB | `sherpa-onnx==1.13.8` | [모델 B 페이지](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/ko_KR.md): sherpa-onnx 릴리스(Apache-2.0), 분할(segmentation) 가중치는 MIT(CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([다운로드](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198.7 MB | `torch` / `torchaudio`만 | [모델 C 페이지](../web/docs/models/nemotron3_diarization/ko_KR.md): [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | **B**의 파일 두 개, 추가로 다운로드할 것 없음 | — | `sherpa-onnx==1.13.8` 및 `onnxruntime` | [모델 D 페이지](../web/docs/models/eres2net_fixed_centroid/ko_KR.md): 화자 수를 직접 지정해야 하며, 겹치는 발화는 처리하지 않음 |

B의 분할 모델 크기는 `.tar.bz2` 압축 파일의 크기입니다.

### 음성 변환: Fun-CosyVoice3-0.5B-2512

**Voice Changer** 가 **Voice Changer Model Loader** 를 통해 사용하는 모델입니다. [FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512)에서 필요한 파일은 다섯 개뿐입니다(Hugging Face 리비전 `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, 총 약 2.4 GB). 로드하기 전에 모든 파일의 크기와 SHA-256을 검증합니다. `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`(권장 폴더 이름) 또는 `extra_model_paths.yaml`에 `cosyvoice`로 등록한 폴더에 넣으세요. 다섯 파일 모두를 그 안의 하나의 하위 폴더(`snapshots/<revision>/`)에 넣어도 됩니다.

| 파일 | 크기 | 다운로드 |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6.9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1.33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83.2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969.5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28.3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

폴더 이름은 모델의 식별자가 아니지만 워크플로에 저장됩니다. 폴더 이름이 다른 컴퓨터에서 만든 워크플로를 열면 현재 환경에 맞는 폴더를 선택할 때까지 로더에 경고가 표시됩니다. 설치 방법, 오류 및 필요한 `onnxruntime` 패키지는 [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/ko_KR.md)를 참조하세요. 모델을 사용하기 전에 모델 카드에서 라이선스를 확인하세요.

정확한 바이트 크기와 체크섬은 각 모델의 도움말 페이지에 있습니다. NexusTools에는 모델 가중치가 포함되어 있지 않습니다.

Windows에서는 [Setup & Model Manager](#nexustools-setup-and-model-manager-windows)를 이용해 이 모델들을 설치, 검증, 제거할 수 있습니다. 배포처는 동일하며 모델별로 지정된 리비전 또는 릴리스를 사용합니다.

---

## <a id="example-workflows"></a>🔀 예제 워크플로

NexusTools에는 예제 워크플로 6개가 들어 있으며, ComfyUI의 **Templates** 메뉴(그리고 [`workflows/`](../workflows/) 폴더)에서 찾을 수 있습니다.

| 워크플로 | 보여 주는 내용 | 모델 | 다른 노드 팩 |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Start / Duration Seconds로 오디오 구간을 지정한 뒤 Save Audio로 내보냅니다(FULL, TRIM, MERGE). | 없음 | ComfyUI-Pixaroma (노트) |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | 영상 클립을 잘라 저장하며 Save Video의 Pause / Continue 기능도 사용합니다. | 없음 | ComfyUI-Pixaroma (노트) |
| [Mixer](../workflows/nexustools_mixer.json) | Mixer의 두 트랙, FX Loader의 De-plosive, 트랙 및 마스터 프리셋, Save Audio를 사용합니다. | 없음 | ComfyUI-Pixaroma (노트) |
| [Speaker](../workflows/nexustools_speaker.json) | 사람의 음성을 분리하고 녹음을 화자마다 하나의 트랙으로 나눕니다. | Mel-Band RoFormer + 화자 분할 모델 A(원하면 로더에서 설치된 다른 모델을 켜세요) | ComfyUI-Pixaroma (노트) |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | 기존 영상의 사운드트랙을 새로 제작합니다. 화자를 분리·식별하고 목소리를 교체한 뒤 효과를 적용해 믹싱합니다. 기존 및 새 사운드트랙을 비교하고 영상을 저장합니다. 화면은 다시 생성하지 않습니다. | Mel-Band RoFormer, 화자 분할 모델 A, Fun-CosyVoice3(+ `onnxruntime`) | ComfyUI-Pixaroma (노트, 레이블) |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | 영상에서 선택한 구간을 MiniMax H3로 재생성하고 원래 위치에 삽입합니다. | MiniMax H3(아래 참고) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper는 NexusTools의 의존성이 아닙니다.** 예제 워크플로에서만 사용합니다. [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)는 각 워크플로의 설명 노트(사용법과 링크), 큰 워크플로의 라벨과 보조 노드에 사용되며, [ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes)는 Regions Generator 워크플로의 미리보기 노드에, [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper)는 음량 정규화 노드(`NormalizeAudioLoudness`)에 사용됩니다. 설치되어 있지 않으면 워크플로를 열 때 ComfyUI에서 누락된 노드를 알립니다. NexusTools 노드는 계속 작동하지만 설명 노트는 표시되지 않습니다. Regions Generator 워크플로의 MiniMax H3 노드(샘플링, 로더, VAE 디코딩)는 ComfyUI 자체 노드이므로 MiniMax H3를 지원하는 버전이 필요합니다.

Regions Generator 워크플로가 쓰는 MiniMax H3 파일(워크플로의 노트에 나열된 대로):

| 파일 | 크기 | 폴더 |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19.5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14.6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4.9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

디퓨전 모델의 다른 버전: [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models). 라이선스: [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 NexusTools 도움말

ComfyUI에 내장된 하나의 도움말 창에서 NexusTools 전체 문서를 확인할 수 있습니다. 창을 열거나 닫아도 워크플로가 변경되거나 실행이 시작되지 않습니다.

- **상황별 도움말:** NexusTools 노드를 선택하고 ComfyUI 선택 도구 모음의 **?** 를 클릭하면 해당 노드의 도움말이 바로 옆에 열립니다. 노드 설정의 **⚙** 도 이 도구 모음에 있으며, *Show selection toolbox*를 끄면 둘 다 표시되지 않습니다. Diarization Models Loader의 *Installation instructions* 링크로는 모델 페이지를 열 수 있습니다.
- **직접 열기:** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> 또는 **NexusTools Help** 명령을 사용합니다. 단축키는 ComfyUI의 Keybinding 설정에서 변경할 수 있습니다.
- **검색:** 제목, 키워드, 페이지 본문을 검색할 수 있습니다. 페이지 목록은 시작하기, 오디오(FX 포함), 비디오, 도구, 화자 분할, 모델로 분류됩니다.
- **8개 언어:** 영어, 프랑스어, 스페인어, 독일어, 이탈리아어, 중국어(간체), 일본어, 한국어. 번역되지 않은 페이지는 영어로 표시됩니다.
- **설정:** 전역 설정은 **Settings > NexusTools** ([ComfyUI 설정: NexusTools](#comfyui-settings-nexustools) 참조)에 있고 노드별 설정은 각 노드의 **⚙** 패널에 있습니다. 노드 설정은 워크플로와 함께 저장되며 *Save as default*를 통해 같은 종류의 새 노드의 기본값으로 사용할 수 있습니다.

기여자 안내: `web/nexustools_help.js`에는 도움말 뷰어와 API `openNexusToolsHelp({ document, section })`가, `web/nexustools_help_registry.js`에는 문서 인덱스가, `web/nexustools_settings.js`에는 전역 설정이 있습니다. 페이지는 `web/docs/<id>/<locale>.md`에 있습니다. 새 페이지를 추가하려면 `en_US.md`를 만들고 레지스트리에 항목을 추가하세요. 영어 README와 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)는 원문 그대로 도움말에 표시됩니다.

---

## 보안

NexusTools는 로컬 단일 사용자 환경, 즉 ComfyUI가 실행되는 컴퓨터의 브라우저에서 한 사람이 사용하도록 만들어졌습니다.

ComfyUI에는 로그인 인증 기능이 없으므로 네트워크 포트에 접근할 수 있는 사람은 누구나 NexusTools를 포함한 ComfyUI를 사용할 수 있습니다. 기본 주소인 `127.0.0.1`을 유지하세요. `--listen`, 리버스 프록시, 터널을 통해 외부에 공개하려면 먼저 프록시에서 인증을 설정해야 합니다.

Video Frame Extractor는 ComfyUI를 실행하는 계정의 권한으로 output 폴더 외부에 PNG 파일을 저장할 수 있습니다. 기존 파일을 덮어쓰지 않으며 내보낼 때마다 별도의 새 폴더를 만듭니다.

- Destination의 절대 경로 입력과 **Browse…** 는 ComfyUI를 실행하는 컴퓨터에서 프록시 없이 `localhost`, `127.0.0.1` 또는 `[::1]`로 연 페이지에서만 사용할 수 있습니다. 그 외의 요청은 output 폴더 안으로만 내보낼 수 있습니다.
- 이 검사는 접근을 제한하는 필터이지 인증 기능이 아닙니다. 해당 컴퓨터의 모든 프로그램과 `localhost`로 연결되는 SSH 터널도 통과할 수 있습니다.
- `--enable-cors-header`를 사용하면 다른 웹사이트가 ComfyUI API를 호출할 수 있으며 output 폴더로 파일을 내보내는 것도 가능합니다.
- 내보내기 진행 상태와 대상 폴더 정보는 같은 ComfyUI 인스턴스에 연결된 모든 페이지로 전송됩니다.

Save Video의 **Open** 은 ComfyUI가 실행 중인 컴퓨터에서 기본 영상 플레이어를 시작합니다. ComfyUI에 접근할 수 있는 모든 페이지에서 실행할 수 있습니다.

---

## 프로젝트 구조

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

모델 문서는 `web/`에 있습니다. ComfyUI가 확장 기능에서 브라우저로 제공하는 유일한 폴더이므로 도움말은 여기에서 문서를 표시합니다.

---

## 더 알아보기

- **GitHub:** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube:** [NexusTools 채널](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (튜토리얼)
- **Comfy Registry:** 게시자 [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), 패키지 `comfyui-nexustools`
- **도움말:** ComfyUI 안의 [NexusTools 도움말](#nexustools-help)과 그 [크레딧 및 감사의 글](../web/docs/guides/credits/ko_KR.md) 페이지

---

## <a id="changelog"></a>📋 변경 내역

### 0.1.0 — 첫 공개 릴리스

- 4개 카테고리의 노드 23개: 오디오(9), 영상(7), 화자 분할(3), 도구(4), 그리고 Clear Results 버튼.
- 오디오: 리전을 지원하는 Load / Preview / Save Audio, EQ·FX 체인·프리셋·VU 미터를 갖춘 10트랙 Mixer, 로컬 Voice Changer(Fun-CosyVoice3-0.5B-2512).
- 영상: 리전과 Pause를 지원하는 Load / Save Video, Video Frame Extractor, Video Compare, MiniMax H3용 Regions Generator(Beta) 체인.
- 화자 분할: 보컬 분리(Mel-Band RoFormer)와, 지원하는 모델 구성 4가지 및 Manual Selection을 갖춘 화자 분할.
- 8개 언어로 된 NexusTools 도움말과 예제 워크플로 6개.
- Windows용 NexusTools Setup & Model Manager(`NexusTools-Setup/NexusTools-Setup.bat`): `extra_model_paths.yaml` 자동 관리를 포함한 모델 설치·제거, ONNX Runtime 확인·복구, 백업과 복원.

---

## 라이선스

NexusTools 자체 코드는 MIT 라이선스([`LICENSE`](../LICENSE))로 공개됩니다. 확장 기능에 포함되어 수정된 제3자 코드는 원래 라이선스를 유지합니다.

- NVIDIA NeMo Speech와 Hugging Face Transformers에서 가져와 수정한 `nodes/nemotron3.py`는 Apache License 2.0([`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt))을 따릅니다.
- Mel-Band RoFormer 아키텍처(`nodes/melband_roformer.py`)와 ComfyUI-Pixaroma에서 가져와 수정한 도움말 창 코드는 MIT 고지를 유지합니다.
- `nodes/cosyvoice3_vc/upstream/`(Voice Changer)는 원본의 라이선스를 유지합니다: CosyVoice(Apache-2.0), Matcha-TTS, openai-whisper, x-transformers(MIT).

출처, 저작권 표시 및 수정 내역은 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)에 기록되어 있습니다. NexusTools는 모델 가중치를 배포하지 않으며 모델별 라이선스는 NexusTools 도움말의 해당 페이지에서 확인할 수 있습니다.

## 감사의 글

ComfyUI 인터페이스와 문서 디자인에 영감을 주고 도움말 브라우저의 원본 코드를 제공한 Pixaroma([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)), NexusTools 개발을 지원한 Claude Code(Anthropic), ChatGPT / HAL(OpenAI), Codex Desktop(OpenAI), 그리고 코드를 활용하고 수정할 수 있게 해 준 오픈 소스 프로젝트에 감사드립니다: BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS, openai-whisper, x-transformers.

자세한 기여자 정보는 NexusTools 도움말의 감사 페이지([`../web/docs/guides/credits/ko_KR.md`](../web/docs/guides/credits/ko_KR.md))를 참조하세요. 제3자 코드의 라이선스는 [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) 및 [`LICENSES/`](../LICENSES/)에 있습니다.