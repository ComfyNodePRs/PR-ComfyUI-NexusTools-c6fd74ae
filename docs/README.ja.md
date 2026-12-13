<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> <strong>日本語</strong> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="NexusToolsのロゴ">

# NexusTools

**ComfyUIで使える音声・動画編集、声質変換、話者ダイアライゼーションツール**

音声・動画の読み込み、再生、ミキシング、保存、声質変換、MiniMax H3による動画の部分再生成、<br>
録音の話者別トラックへの分割に対応。23種類のノード（V3ノードAPI）と8言語の内蔵ヘルプを提供します。

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="ライセンス：MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="バージョン 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="GitHubリポジトリ"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Comfy Registryのパブリッシャー：nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTubeチャンネル"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 ノード</a> &nbsp;·&nbsp;
<a href="#installation">📥 インストール</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ セットアップとモデル</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ 設定</a><br>
<a href="#models">📦 モデル</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 ワークフロー</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 ヘルプ</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 変更履歴</a>
</p>

</div>

---

## NexusToolsについて

NexusToolsは、ComfyUIのワークフロー内で音声や動画をインタラクティブに編集できる拡張機能です。

AI生成コンテンツの制作、映像制作、音声のポストプロダクションを想定し、メディア処理、話者ダイアライゼーション（誰がいつ話したかの推定）、声質変換、マルチトラックミキシング、オーディオエフェクト、動画の部分再生成を一つのカスタムノードパッケージにまとめました。

単に入力を処理して出力するだけのノードとは異なり、NexusToolsには操作可能な波形表示、編集できるタイムライン、プレビュー機能、専用の設定画面があります。ComfyUIを離れることなく、素材を細かく調整しながら作業できます。

ComfyUIのV3ノードAPIを採用し、ローカル環境で動作します。検索機能付きのドキュメントを8言語で内蔵しています。モデルは手動で、またはWindows用のオプションツールSetup & Model Managerを使って、ご自身でインストールします。利用環境を自分で管理できる設計です。

---

## <a id="all-nodes-at-a-glance"></a>🧩 全ノード一覧

23種類のノードを、ノードライブラリの4つのカテゴリーに分類しています。スクリーンショットをクリックすると原寸で表示され、ノード名をクリックすると対応するヘルプページが開きます。詳しい使い方はComfyUI内の[NexusToolsヘルプ](#nexustools-help)からも確認できます。

### オーディオ

| スクリーンショット | ノード | できること |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/ja_JP.md) | 音声ファイル、または別のノードから出力されたAUDIOを読み込み、波形を確認しながら試聴できます。リージョン（FULL、TRIM、MERGE）で残す範囲を指定しても、音声信号自体の変更やリサンプリングは行いません。 |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/ja_JP.md) | ワークフローの途中で音声を試聴し、波形と長さを確認できます。ファイルの保存は不要です。リージョンで必要な範囲を指定したり、ワークフローを一時停止して結果を確認したりできます。 |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/ja_JP.md) | モノラルまたはステレオ音声をWAV、FLAC、MP3、Opus形式で保存します。全体の保存にも、指定したリージョンだけの保存にも対応します。ファイル名は順次採番され、既存ファイルを上書きしません。 |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/ja_JP.md) | 最大10トラックをステレオにミックスできます。ミキシングコンソールのように、レベル、パン、ミュート、ソロ、リージョン、グラフィックEQ、エフェクトチェーン、プリセット、レベルメーター、Pauseを備え、ワークフロー実行前にリアルタイムで試聴できます。 |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/ja_JP.md) | JSONテキストのプリセットをMixerまたはVoice Changerに読み込んだり、現在の設定をプリセットファイルに保存したりできます。 |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/ja_JP.md) | Mixerの各トラックやマスター、Voice Changerの各セクションに適用するオーディオエフェクトチェーンを組み立てます。コンプレッサー、リミッター、破裂音の低減などに対応します。 |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/ja_JP.md) | Mixerのトラック、Voice Changerのセクション、マスターのレベルを、再生中にクラシックなアナログVUメーターで確認できます。 |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/ja_JP.md) | 元の声を別の声質に変換します。発話内容、タイミング、間をできる限り保ちながら、別の声の音色で再現します。Fun-CosyVoice3を使ってローカルで処理し、結果の品質は録音素材に左右されます。 |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/ja_JP.md) | Voice Changer用のFun-CosyVoice3-0.5B-2512を読み込みます。使用前に5ファイルすべてのサイズとSHA-256を検証し、読み込めない場合は理由を表示します。 |

### 動画

| スクリーンショット | ノード | できること |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/ja_JP.md) | 動画を読み込み、ノード内で再生し、映像（VIDEO）と音声（AUDIO）を後続ノードに渡します。フレームレート、長さ、サイズの変更、反転、残す範囲や再生成する範囲の指定ができます。 |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/ja_JP.md) | フレーム列または音声付きVIDEOをMP4、MKV形式（H.264 / H.265）で保存し、ノード内で再生できます。指定リージョンだけを保存したり、保存前にワークフローを一時停止して確認したりできます。 |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/ja_JP.md) | 元の動画からフレームを画質を落とさずPNGとして書き出します。先頭、末尾、再生位置、指定範囲、全フレームを選べ、動画全体またはリージョンを対象にできます。Extractを押すと、ワークフローを実行せずにすぐ抽出できます。 |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/ja_JP.md) | 2本の動画を一つの同期プレーヤーで比較し、選んだ方を全体のまま後続ノードに渡します。異なるレンダリング結果、設定、テイクの比較に便利です。 |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/ja_JP.md) (Beta) | 動画内の指定した区間の映像と音声をMiniMax H3で再生成します。元の区間と同じ長さにすることも、動画の末尾を超えて長い区間に置き換えることもできます。 |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/ja_JP.md) | Regions Generatorで指定した各リージョンについて、MiniMax H3が生成に使うコンディショニングと空のlatentを準備します。参照ガイドの接続やサイズの指定を手作業で行う必要はありません。 |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/ja_JP.md) | 生成済みクリップの映像と音声を、それぞれ元のリージョンの正確な位置に戻します。すでに生成したクリップは再生成せずに再利用します。 |

### 話者ダイアライゼーション

| スクリーンショット | ノード | できること |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/ja_JP.md) | 人声を音楽やその他の音から分離するMel-Band RoFormerを読み込みます。Speaker Diarizationは常にこの処理を最初に行います。 |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/ja_JP.md) | 対応する4種類の話者ダイアライゼーションモデルのインストール状況を一覧で確認し、使用するモデルを1つ選択できます（未選択も可）。モデルがなくてもエラーにはならず、各モデルの状態が表示されます。 |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/ja_JP.md) | 録音を話者別のトラック（最大4本）に分け、`vocals` と `non_vocals` も出力します。操作可能な波形上で結果を編集するほか、Manual Selectionで範囲を手動指定することもできます（モデル不要）。Pause、Continue、Regenerateを備えています。 |

### ツール

| スクリーンショット | ノード | できること |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/ja_JP.md) | ボタン、スライダー、数値欄で開始位置を秒単位で指定します。Load Audio、Load Videoのほか、任意のFLOAT入力に接続できます。 |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/ja_JP.md) | 同じ操作で長さを秒単位で指定し、Load AudioやLoad Videoで残す区間を決められます。 |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/ja_JP.md) | 指定したグループの有効・無効に応じてTRUEまたはFALSEを出力し、ワークフローの一部をグループの状態に連動させます。 |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/ja_JP.md) | 指定グループが有効なら `input_A`、無効なら `input_B` を出力します。グループの切り替えだけで、画像、モデル、テキストなどを切り替えられます。 |

ツールにはもう1つ、[**Clear Results**](#clear-results)があります。ワークフローと一緒に実行されることのない、ボタン1つのユーティリティです（下記参照）。

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools** は、ノードライブラリの *NexusTools > Utils* にある補助ツールです。処理ノードではなく、入出力がなく、ワークフローの実行にも含まれないため、23種類のノードには数えていません。任意の位置に配置して **CLEAR ALL RESULTS** を押すと、現在表示中のワークフローにあるNexusToolsノードの結果がすべて消去されます（サブグラフを含む）。次回の実行では、話者ダイアライゼーション、声質変換、ミキシングなどが改めて計算されます。設定を変えずに処理をやり直したい場合に便利です。

接続、ウィジェットの値、素材、リージョン、編集内容、プリセット、ノード設定、読み込み済みモデル、保存済みファイルは保持されます。実行キューには何も追加されないので、ご自身でワークフローを実行してください。ワークフローの実行中やキューに処理がある場合、または同じワークフローを別のタブで開いている場合は消去できません。詳しくは[Clear Results](../web/docs/nodes/NexusTools_ClearResults/ja_JP.md)をご覧ください。

---

## <a id="installation"></a>📥 インストール

NexusToolsのノードがモデルやパッケージを自動的にダウンロード・インストールすることは **ありません**。まず以下の手順でNexusToolsとPythonの依存パッケージをインストールし、その後、モデルを手動（[モデル](#models)を参照）またはWindows用のオプションツール[NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows)でインストールしてください。

### ComfyUI Manager / Comfy Registry（推奨）

**ComfyUI Manager** で **NexusTools**（Registry ID: `comfyui-nexustools`、パブリッシャー: `nexusfred`）を検索してインストールし、ComfyUIを再起動します。Comfy CLIでは `comfy node install comfyui-nexustools` を実行します。その後、[torchaudio](#torchaudio-required)、および話者ダイアライゼーションモデルA・DまたはVoice Changerを使用する場合は[ONNX Runtime](#onnx-runtime-optional)を確認してください。どちらも `requirements.txt` には含まれていません。

### <a id="manual-installation"></a>手動インストール

1. リポジトリを`ComfyUI/custom_nodes/`にクローンします：

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Python依存パッケージをインストールします（必須）。**

   > **NexusToolsのフォルダーをコピーまたはクローンしただけでは、Pythonの依存パッケージはインストールされません。** ご使用のComfyUI環境に対応するコマンドを一度実行してください。システム内の別のPythonではなく、ComfyUIを実行しているPythonを使用します。

   **標準のComfyUIインストール。** ComfyUIのルートディレクトリで、ComfyUIのPython環境を有効にした状態で実行します（先にそのvenvまたはconda環境を有効にしてください）：

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Windowsポータブル版。** `python_embeded`と`ComfyUI`を含むディレクトリで実行します：

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt`は`sherpa-onnx==1.13.8`、`librosa`、`rotary-embedding-torch`をインストールします。`torch`をインストールしたり変更したりすることはありません。

3. 依存パッケージのインストール後、**ComfyUIを再起動します**。ノードライブラリの **NexusTools** にノードが表示されます。

NexusToolsはComfyUIのV3ノードAPI（`comfy_api.latest`）を使用するため、新しいバージョンのComfyUIが必要です。

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager（Windows）

Windows向けのオプションツールです。NexusTools用モデルのインストール、検証、削除のほか、NVIDIA GPU用ONNX Runtimeの診断・修復とバックアップの復元を行えます。ユーザーの確認なしに変更することはありません。このREADMEに記載した手順で、すべて手動で行うこともできます。

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager：Overviewセクション"></a>

<p align="center"><sub>デモ用の値を使ったインターフェースの図です。Overviewには、ご自身のインストールの状態が表示されます。</sub></p>

**始める前に：** NexusToolsとそのPython依存パッケージが、すでにインストールされている必要があります（[手動インストール](#manual-installation)の手順2、またはComfyUI Manager）。Setupは`requirements.txt`も、`torch`や`torchaudio`もインストールしません。

**起動方法：** ComfyUIを閉じてから、次のファイルをダブルクリックします。

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

ファイルを元の場所で実行してください。コピーやインストールは不要です。カレントディレクトリに関係なく、ツールが置かれたComfyUI環境だけが対象です。Windowsポータブル版（`ComfyUI` の隣に `python_embeded` がある構成）または標準インストール（`ComfyUI\venv`、`ComfyUI\.venv`）に対応します。管理者権限は不要で、システム設定も変更しません。Python環境が見つからない場合や複数見つかった場合は、勝手に選ばず理由を表示します。

画面は次の5つのセクションで構成されています。

| セクション | 表示内容と機能 |
| --- | --- |
| **Overview** | 起動時に行う読み取り専用の診断。ComfyUI、Python、GPUとドライバー、PyTorch / CUDA、ONNX Runtime、モデル、モデルフォルダー、バックアップの状態を確認できます。 |
| **Models** | モデルグループ（Mel-Band RoFormer、話者ダイアライゼーションモデルA、B / D、C、Fun-CosyVoice3）の状態（*Installed*、*Missing*、*Incomplete*）、保存場所、サイズを表示します。グループを選択し、**Install selected** または **Remove selected** をクリックします。 |
| **ONNX Runtime** | 小さな内蔵モデルを使い、ONNX RuntimeがNVIDIA GPUで実際に動作するか確認します。インストール済みのパッケージの種類を表示し、必要に応じて修復できます。 |
| **Paths** | ComfyUIが `audio_separation`、`diarization`、`cosyvoice` に使用するモデルフォルダー（検索順）と `extra_model_paths.yaml` を表示します。 |
| **Backups** | ONNX Runtimeの修復前に作成したバックアップを表示します。有効なバックアップは **Restore…** で復元できます。 |

**Show log** で検証と変更の詳細なログを確認できます。**Copy all** でログ全体をコピーできます。

**モデルのインストール。** 各ファイルは配布元（[モデル](#models)に掲載したリンクと同じ）から `<name>.part` という一時ファイル名でダウンロードされます。正確なサイズと、配布元が公開している場合はSHA-256を検証した後、正式な名前に変更します。**Cancel** を押しても `.part` は保持され、次のインストールでダウンロードを再開できます。有効なファイルの再ダウンロード、無効なファイルの上書き、既存モデルの移動は行いません。BとDは同じ2ファイルを使うため、一つのグループとして一度だけダウンロードします。

**外部モデルフォルダー（`extra_model_paths.yaml`）。**

- `extra_model_paths.yaml` がない場合は、確認画面なしで `ComfyUI\models\…` に直接インストールします。YAMLファイルは新規作成しません。
- ファイルがある場合は、**Install in the external models directory**（YAMLの `base_path` または登録済みフォルダー）と **Install in the default ComfyUI models directory** の選択肢が一つのダイアログに表示されます。各候補には実際のパスが表示され、外部の保存先が複数あれば個別に選択できます。使用できない候補は理由とともに無効表示になります。YAMLを読み込めない場合はエラーを表示して中止し、無断で別の保存先へ切り替えることはありません。
- 外部フォルダーを選ぶと、必要なモデルタイプ（`audio_separation`、`diarization`、`cosyvoice`）について不足している登録も `nexustools` セクションに追加されます。追加する行は確定前に表示されます。既存の登録は再利用し、重複追加やユーザー自身のセクションの編集は行いません。元のファイルをバックアップしてから編集し、コメント、書式、改行コードを保持したまま新しいYAMLを検証して置き換えます。ComfyUIは起動時にのみこのファイルを読むため、完了後は再起動してください。

**モデルの削除。** 確認画面には、削除対象のファイルとサイズ、外部フォルダーの処理内容が表示されます。削除後に空になるフォルダーは `extra_model_paths.yaml` の該当行とともに削除され、`nexustools` セクションも空になれば削除されます。他のファイルやNexusToolsモデルが残るフォルダーは、その登録とともに保持されます。ベースフォルダー、リンク、ユーザー自身のセクションに登録されたフォルダーは削除しません。ファイルはごみ箱を経由せず完全に削除されます。

**ONNX Runtimeの修復。** ONNX Runtimeがない場合、CPU専用版・OpenVINO版・DirectML版が入っている場合、複数のパッケージのファイルが互いに上書きされている場合、またはCUDAのバージョンが合わない場合、**Repair ONNX Runtime** で原因を確認できます。ComfyUIを終了した状態で、ONNX Runtimeの全ファイルをバックアップしてSHA-256を検証し、既存のパッケージをすべて削除して、PyTorchのCUDAバージョンに対応する `onnxruntime-gpu` を `--no-deps` 付きでインストールします（[表](#onnx-runtime-on-nvidia-gpus)を参照）。その後GPUテストを再実行し、インストールやテストに失敗した場合は自動的に元の状態に戻します。Python環境を変更している間はキャンセルもウィンドウの終了もできません。PyPIからのダウンロード量は約160～230 MBです。

**バックアップ。** 修復ごとに `backup\NexusTools\onnxruntime\` 内に専用フォルダーが作成されます。ポータブル版では `python_embeded` の隣、標準インストールでは `ComfyUI` フォルダー内です。各バックアップには `ROLLBACK.bat` と `manifest.json` が含まれます。**Backups** の **Restore…** は保存したファイルを復元し、一つずつ検証します。修復後にONNX Runtimeが変更されていたり、バックアップフォルダーが移動・コピーされていたりする場合は復元できません。`extra_model_paths.yaml` のバックアップは `backup\NexusTools\configuration\` に保存されます。バックアップは自動削除されないため、不要になったものは手動で削除してください。

**ComfyUI-Managerによる保護（オプション）。** 修復に成功すると、Setupは `onnxruntime`、`onnxruntime-openvino`、`onnxruntime-directml` をComfyUI-Managerの除外リスト `pip_blacklist.list` に追加できます。これにより、別のカスタムノードをManagerからインストールした際の再インストールを防ぎます。ただし次の制限があります。

- このファイルを参照するのはComfyUI-Manager（画面または `cm-cli`）からのインストールだけです。手動の `pip` や `uv`、カスタムノードの `install.py`、その他のインストーラーには適用されません。
- Pythonパッケージフォルダー（`comfyui_manager`）内のコピーはManagerの更新・再インストール時に削除されます。Setupを開き直して確認してください。
- OpenVINOやDirectMLによる高速化が必要なノードはCPUで動作することになります。
- 解除するには、追加された行を削除してください。

**制限事項。**

- Windows 10（1803以降）とWindows 11のポータブル版・標準インストールに対応します。ComfyUI Desktop、Linux、macOSは非対応のため、手動でモデルをインストールしてください。
- ComfyUIの起動引数（`--extra-model-paths-config`、`--base-directory`）で指定されたモデルフォルダーは検出できません。
- BとDのセグメンテーションモデル `model.onnx` はチェックサムが公開されていないため、その検証はできません。`onnxruntime-gpu` のwheelもハッシュ固定されておらず、pipはパッケージインデックスを信頼します。
- ComfyUIの起動チェックでは、別のWindowsユーザーや管理者権限で起動されたComfyUIを検出できません。ご自身で終了してください。
- グループポリシーによってPowerShellの実行ポリシーが強制されている場合、ウィンドウを開けません。

詳しい手順：[モデルのダウンロードとインストール](../web/docs/models/downloads/ja_JP.md)。

### <a id="torchaudio-required"></a>torchaudio（必須）

NexusToolsには、**使用中の `torch` と同じバージョンおよび同じアクセラレーター（CUDA、ROCm、XPU、CPU）向けにビルドされた `torchaudio`** が必要です。ComfyUI公式のインストール方法（Windowsポータブル版、ComfyUI Desktop、公式READMEのインストールコマンド）ではすでに含まれています。ただし最近のComfyUIでは独自の `requirements.txt` に記載されなくなったため、手動構築した環境では不足することがあります。その場合、ComfyUIに `No module named 'torchaudio'` と表示され、NexusToolsのノードが一つも表示されません。

ComfyUIのPythonで確認します：

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

`torchaudio` がない場合は、`torch` と同じバージョンの `torchaudio` **だけ** を、`torch` のインストールに使用したPyTorchインデックスからインストールしてください。`--no-deps` を指定することで、pipが `torch` を変更するのを防ぎます。`torch 2.11.0+cu130` の例：

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

`2.11.0` を使用中の `torch` のバージョン（`+...` より前の部分）に、`cu130` を対応するアクセラレーターのタグ（`cu128`、`rocm7.2`、`xpu`、`cpu` など。GPUごとの詳細はComfyUIのREADMEを参照）に置き換えてください。単に `pip install torchaudio` を実行しないでください。GPU向けの `torch` が置き換えられる可能性があります。このため、NexusToolsでは意図的に `torchaudio` を `requirements.txt` に含めていません。

### <a id="onnx-runtime-optional"></a>ONNX Runtime（オプション）

話者ダイアライゼーションモデル **A**（SortFormer v2.1）と **D**（ERes2Net Fixed Centroids）、および **Voice Changer** にはPythonパッケージ `onnxruntime` が必要です。`onnxruntime`、`onnxruntime-gpu`、`onnxruntime-openvino` などの中から、環境に適したものを **一つだけ** インストールしてください。これらのパッケージは共存できず、pipは別の種類がすでにインストールされているかどうかを判断できません。そのため `requirements.txt` には意図的に含めていません。必要なものをご自身で一度インストールしてください。未導入でもNexusTools自体は読み込まれますが、Diarization Models Loaderには *Runtime dependency missing*、Voice Changer Model Loaderには不足するパッケージ名が表示されます。

| 機能 | Pythonパッケージ |
| --- | --- |
| すべてのノード | `torch`、`torchaudio`（上記参照） |
| Load Separation Model（Mel-Band RoFormer） | `librosa`、`rotary-embedding-torch`（`requirements.txt`に含まれます） |
| ダイアライゼーションモデルA | `onnxruntime`。NVIDIA GPUを使うには`onnxruntime-gpu`、[下記](#onnx-runtime-on-nvidia-gpus)を参照 |
| ダイアライゼーションモデルB | `sherpa-onnx==1.13.8`（`requirements.txt`に含まれます） |
| ダイアライゼーションモデルC | 追加は不要 |
| ダイアライゼーションモデルD | `sherpa-onnx==1.13.8`と`onnxruntime` |
| Voice Changer | `onnxruntime`（モデルの小さな2つの部分に使用） |

`librosa`または`rotary-embedding-torch`がない場合でも拡張機能は読み込まれ、Load Separation Modelが実行時に不足しているパッケージを報告します。

### <a id="onnx-runtime-on-nvidia-gpus"></a>NVIDIA GPUでのONNX Runtime

SortFormer（モデルA）がGPUで動作するには、PyTorchと同じCUDAメジャーバージョン向けの `onnxruntime-gpu` を **単独で** インストールする必要があります。`onnxruntime`、`onnxruntime-gpu`、`onnxruntime-openvino`、`onnxruntime-directml` は同じフォルダーを使用するため、別の種類を追加すると先に入っていたファイルが上書きされ、通常はCPU専用版が優先されます。他のカスタムノードの `requirements.txt` に `onnxruntime` や `onnxruntime-openvino` が含まれていることがあり、それらのインストールや更新で問題が再発する可能性があります。

| PyTorch | onnxruntime-gpu | 状態 |
| --- | --- | --- |
| CUDA 13（`cu130`） | `1.32.0` | テスト済み |
| CUDA 12（`cu126`、`cu128`など） | `1.26.0`（CUDA 12.8、最後のCUDA 12ビルド） | CUDA 12環境ではまだテストされていません |
| AMD、Intel、AppleまたはCPU | 現在のビルドのままにしてください | SortFormerはCPUで動作します |

SortFormerがどのデバイスで実行されたかは、Speaker Diarizationの `segments_info` にある `notes` で確認できます。最初の項目が `sortformer_v2_1 ran on CUDA` または `... on CPU` です。NVIDIA GPUが利用可能なのに使われなかった場合は、その理由が警告として表示されます。同じ警告はモデルの読み込み時にComfyUIコンソールへ一度出力され、SortFormerの実行ごとに `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0` のようなログが出力されます。`CUDA` はONNX Runtimeセッションの主デバイスを示すもので、すべての演算がGPUで実行されたことを意味しません。テンソルの形状を扱う小規模な演算の一部は、ONNX Runtimeの仕様でCPUに残ります。

Windowsでは、[Setup & Model Manager](#nexustools-setup-and-model-manager-windows)の **ONNX Runtime** セクションがこれらを診断し、バックアップと復元機能付きの修復を提供します。インストールするのは `onnxruntime-gpu` のみです。他のパッケージをComfyUI-Managerの `pip_blacklist.list` に追加することもできます（Managerからのインストール時にのみ有効）。

### 既知の問題：最初のモデルの読み込み時に「Windows fatal exception: access violation」が出る（DynamicVRAM）

Windowsでは、ComfyUIの起動後に最初のモデルをGPUへ読み込む際、まれに `Windows fatal exception: access violation` でクラッシュすることがあります。NexusToolsでは、Speaker DiarizationがMel-Band RoFormerを読み込むタイミング（「Requested to load MelBandRoformer」）で発生することが多く、通常これがセッション最初のGPU読み込みとなるためです。

これはNexusToolsの不具合ではなく、ComfyUIのDynamicVRAMを支えるライブラリcomfy-aimdoに起因します。一部の起動時にWindows用CUDAフックが正しく初期化されないことが原因です（[comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75)、修正案は[#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)）。NexusToolsに限らず、どのモデルでも発生する可能性があり、毎回発生するわけではありません。修正が含まれるcomfy-aimdoのリリースが出るまでは、次の対処方法をお試しください。

- コンピューターを再起動すると、回避できることがあります。この問題は、ComfyUIの起動時のメモリ配置に左右されるためです。
- 何度も起こる場合は、ComfyUIを`--disable-dynamic-vram`付きで起動してください。DynamicVRAMがオンでもオフでも、NexusToolsの動作は変わりません。
- comfy-aimdoの修正を含むバージョンが出たら、ComfyUIを更新してください。

---

## Pin / Unpin

NexusToolsは、ComfyUIで項目を選択した際に上部に表示される選択ツールバーに **Pin** / **Unpin** ボタンを追加します。選択したノードやグループをワンクリックで固定・解除できます。特にグループでは、通常必要な右クリック、**Edit Group**、**Pin** の操作を省略できます。最近のComfyUIでNodes 2.0を使用する場合は、グループの右クリックメニューにPin自体が表示されません。

| Pin（選択したものがどれもピン留めされていない） | Unpin（選択したものがすべてピン留めされている） |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="右から2番目にPinボタンがある選択ツールボックス"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="右から2番目にUnpinボタンがある選択ツールボックス"> |

- このボタンはComfyUI標準の **Pin/Unpin Selected Items** を呼び出します。固定状態は標準機能と同様にワークフローに保存され、NexusTools以外のノードやグループにも適用できます。
- 固定したグループは移動・リサイズできません。固定したノードは移動・リサイズ・折りたたみができなくなり、ピンアイコンが表示されます。動作は変わらず、所属グループを移動しても元の位置に留まります。
- 固定済みと未固定の項目が混在する選択では、どちらのボタンも表示されません。Rerouteなど、その他の項目には影響しません。
- *Settings > NexusTools > Canvas > Pin / Unpin* で **Disabled** を選ぶとボタンを非表示にできます。固定済みの項目はそのままです。

詳細：[Pin](../web/docs/guides/pin/ja_JP.md)と[Unpin](../web/docs/guides/unpin/ja_JP.md)。

---

## <a id="comfyui-settings-nexustools"></a>⚙️ ComfyUIの設定：NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="ComfyUIの設定ウィンドウのNexusToolsセクション"></a>

NexusTools全体の設定は、ComfyUIの **Settings**（左下の歯車）にある **🛠️ NexusTools** から変更できます。設定はComfyUIのユーザープロファイルに保存され、すべてのワークフローに適用されます。ワークフロー自体には記録されません。変更は即座に保存され、特記のない限りその場で反映されます。一方、ノード固有の設定は各ノードの **⚙** パネルにあり、ワークフローとともに保存されます。*Save as default* を使うと、同じ種類の新規ノードの初期設定として利用できます。

**Drag & Drop：画像・動画・音声ファイルの既定の動作。** キャンバスの空いている場所へファイルをドロップした際に作成するノードを、ファイルの種類ごとに指定できます。既定値の *Original behavior* ではComfyUI標準のドラッグ＆ドロップ動作を維持します。以下は設定画面の表示順です。

| メディア | ノードパック | ノード |
| --- | --- | --- |
| 画像 | — | *Original behavior*（デフォルト） |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| 動画 | — | *Original behavior*（デフォルト） |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| オーディオ | — | *Original behavior*（デフォルト） |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

読み込みノードを選んでいる場合は、ドロップしたファイルごとにノードが作成されます。ワークフローが埋め込まれたファイルも同様です。ワークフローを開きたい場合は、ファイル **1つ** を <kbd>Ctrl</kbd> を押しながらドロップしてください。選択した読み込みノードがインストールされていない場合は、ComfyUI標準のノードが使用されます。

**ノードの配色（Appearance）。** **NexusTools Node Header Color**（既定値 `0098fd`）と **NexusTools Node Body Color**（`1c324d`）で、NexusToolsノードのヘッダーと本体の色を設定します。個別に指定したノードの色は保持されます。**NexusTools Default Color**（`0098fd`）は、設定パネルのボタンやスライダー、選択ツールバーの **⚙** と **?** など、共通インターフェースのアクセントカラーです。**Pause Color** と **Pass Color** は各Pause・Passコントロールの配色を設定します。**Reset Colors to Factory Defaults…** で戻るのはこの5色だけです。色をクリックすると専用のカラーピッカーが開き、色相や色調、HEX値、48色の既定パレット、自分で保存した色から選べます。

その他の設定：

| グループ | 設定 |
| --- | --- |
| General | **Default Help Language**（8か国語） |
| Notifications | **Pause**で待っているノードの知らせ方：**Beep**（音を選べます。ご自身の音も使えます）または**Beep Visual**（点滅する枠線、固定の枠線、または中央のアラート） |
| Load Audio | Load / Preview / Save Audioの**Waveform Color**と、新しいLoad Audioの**Default Output Mode**（StandardまたはAdvanced） |
| Audio | **Mixer Sample Rate**：44.1、48（デフォルト）、96 kHz |
| Canvas | **Pin / Unpin**ボタン：Enabled（デフォルト）またはDisabled |
| Video Frame Extractor | **Default Output Directory**（デフォルト `Output`） |
| Regions Assembler | 新しいノードの**Default Cache Retention**（24時間、48時間、1週間、1か月、またはカスタムの時間数） |
| Node Defaults | 新しいノードが最初に使うデフォルトの **Export…**、**Import…**、**Reset…** |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…**（ワークフロー、既存のノード、サウンド、FXプリセットは変わりません） |

すべての設定、その値とデフォルト：[NexusToolsの設定](../web/docs/guides/settings/ja_JP.md)。

<br clear="right">

---

## <a id="models"></a>📦 モデル

使用するノードに必要なモデルだけを用意してください。各ファイルを手動でダウンロードして指定された場所に配置するか、Windowsではオプションの[Setup & Model Manager](#nexustools-setup-and-model-manager-windows)を利用します。ノード自体がモデルをダウンロードすることはありません。`extra_model_paths.yaml` に対応するモデルタイプとして登録済みのフォルダーも利用できます。YAML変更後はComfyUIを再起動してください。詳しい手順は[モデルのダウンロードとインストール](../web/docs/models/downloads/ja_JP.md)をご覧ください。

### 音源分離：Mel-Band RoFormer

**Speaker Diarization**が、**Load Separation Model**を通じて必要とします。

| ファイル | サイズ | フォルダー | ダウンロード | ドキュメント |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456.5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/ja_JP.md) |

元のモデル（[KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer)、MITライセンス）の`.safetensors`版です。

### 話者ダイアライゼーション：4つの構成

**Speaker Diarization** が **Diarization Models Loader** を介して使用するモデルです。一つまたは複数をインストールし、ローダーで使用するモデルを選択してください。**Manual Selection** のみを使うワークフローではモデルは不要です。ローダーは `ComfyUI/models/diarization/` 内の以下の正確なファイル名を検索し、それ以外のファイルは無視します。

| スロット | モデル | ファイル（`ComfyUI/models/diarization/`内） | サイズ | ランタイム | ドキュメントとライセンス |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx`（[ダウンロード](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)） | 492.2 MB | `onnxruntime` | [モデルAのページ](../web/docs/models/sortformer_v2_1/ja_JP.md)：[NVIDIAのモデル](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1)をコミュニティがONNXに変換したもの（NVIDIA Open Model License） |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`、展開した[アーカイブ](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)（7.0 MB）から<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`（[ダウンロード](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)） | 7.0 MB + 39.6 MB | `sherpa-onnx==1.13.8` | [モデルBのページ](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/ja_JP.md)：sherpa-onnxのリリース（Apache-2.0）。セグメンテーションの重みはMIT（CNRS） |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo`（[ダウンロード](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)） | 198.7 MB | `torch` / `torchaudio`のみ | [モデルCのページ](../web/docs/models/nemotron3_diarization/ja_JP.md)：[NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization)（OpenMDW 1.1） |
| **D** | ERes2Net Fixed Centroids | **B**の2つのファイル。追加のダウンロードはありません | — | `sherpa-onnx==1.13.8`と`onnxruntime` | [モデルDのページ](../web/docs/models/eres2net_fixed_centroid/ja_JP.md)：話者数の明示的な指定のみ、重なった発話には非対応 |

Bのセグメンテーションモデルのサイズは、`.tar.bz2`アーカイブのサイズです。

### 声質変換：Fun-CosyVoice3-0.5B-2512

**Voice Changer** が **Voice Changer Model Loader** を介して使用するモデルです。[FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512)のうち使用するのは5ファイルのみです（Hugging Faceのリビジョン `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`、合計約2.4 GB）。読み込み前に各ファイルのサイズとSHA-256を検証します。`ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`（推奨フォルダー名）または `extra_model_paths.yaml` で `cosyvoice` として登録されたフォルダーに配置してください。5ファイルを同じサブフォルダー（`snapshots/<revision>/`）にまとめて置くこともできます。

| ファイル | サイズ | ダウンロード |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6.9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1.33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83.2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969.5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28.3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

フォルダー名はモデルの識別子ではありませんが、ワークフローには保存されます。他のマシンで別の名前を使っていたワークフローを開くと、現在の環境に合うフォルダーを選択するまでローダーに警告が表示されます。インストール手順、エラー、必要な `onnxruntime` パッケージについては[Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/ja_JP.md)をご覧ください。使用前にモデルカードでライセンスをご確認ください。

正確なバイト数とチェックサムは、各モデルのヘルプページにあります。NexusToolsにモデルの重みは含まれていません。

Windowsでは、[Setup & Model Manager](#nexustools-setup-and-model-manager-windows)を使ってこれらすべてのモデルのインストール、検証、削除ができます。配布元は同じで、モデルごとに特定のリビジョンまたはリリースを使用します。

---

## <a id="example-workflows"></a>🔀 ワークフローの例

NexusToolsには6つのワークフローの例が付属しており、ComfyUIの**Templates**メニュー（および[`workflows/`](../workflows/)フォルダー）にあります。

| ワークフロー | 内容 | モデル | ほかのノードパック |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Start / Duration Secondsで音声ファイルの区間を指定し、Save Audioで書き出します（FULL、TRIM、MERGE）。 | なし | ComfyUI-Pixaroma（ノート） |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | 動画をトリミングして保存します。Save VideoのPause / Continueも使用します。 | なし | ComfyUI-Pixaroma（ノート） |
| [Mixer](../workflows/nexustools_mixer.json) | 2トラックのミキシング、FX LoaderのDe-plosive、トラックとマスターのプリセット、Save Audioを組み合わせます。 | なし | ComfyUI-Pixaroma（ノート） |
| [Speaker](../workflows/nexustools_speaker.json) | 人声を分離し、録音を話者ごとのトラックに振り分けます。 | Mel-Band RoFormer + ダイアライゼーションモデルA（お好みで、インストール済みの別のモデルをローダーでオンにしてもかまいません） | ComfyUI-Pixaroma（ノート） |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | 既存動画の音声を作り直します。話者の分離と識別、声質の置き換え、エフェクト付きミキシング、元の音声と新しい音声の比較、動画の保存を行います。映像の再生成は行いません。 | Mel-Band RoFormer、ダイアライゼーションモデルA、Fun-CosyVoice3（+ `onnxruntime`） | ComfyUI-Pixaroma（ノート、ラベル） |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | 動画内の指定区間をMiniMax H3で再生成し、元の位置に戻します。 | MiniMax H3（下記参照） | ComfyUI-Pixaroma、ComfyUI-KJNodes、ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma、ComfyUI-KJNodes、ComfyUI-WanVideoWrapperはNexusToolsの依存関係ではありません。** これらを使うのはサンプルワークフローだけです。[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)は各ワークフローの説明ノート（手順とリンク）、複雑なワークフローのラベルや補助ノードに、[ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes)はRegions Generatorワークフローのプレビューノードに、[ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper)は音量の正規化ノード（`NormalizeAudioLoudness`）に使用します。未導入の場合、ワークフローを開くとComfyUIに不足ノードが表示されます。NexusToolsのノードは引き続き動作しますが、説明ノートは表示されません。Regions Generatorワークフローで使用するMiniMax H3ノード（サンプリング、モデルローダー、VAEデコード）はComfyUI本体の機能であり、MiniMax H3対応版が必要です。

Regions Generatorワークフローで使うMiniMax H3のファイル（ワークフローのノートに記載のとおり）：

| ファイル | サイズ | フォルダー |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19.5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14.6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4.9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

拡散モデルのほかのバージョン：[Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models)。ライセンス：[MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE)。

---

## <a id="nexustools-help"></a>📚 NexusToolsヘルプ

ComfyUI内の一つのヘルプウィンドウから、NexusTools全体のドキュメントを参照できます。開閉してもワークフローは変更されず、実行も開始されません。

- **コンテキストヘルプ：** NexusToolsノードを選択し、ComfyUIの選択ツールバーの **?** をクリックすると、そのノードのヘルプページが隣に開きます。同じツールバーにノード設定の **⚙** もあります。*Show selection toolbox* をオフにするとどちらも表示されません。Diarization Models Loaderの *Installation instructions* からはモデルのページを開けます。
- **直接アクセス：** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> または **NexusTools Help** コマンド。ComfyUIのKeybinding設定でショートカットを変更できます。
- **検索：** タイトル、キーワード、本文を検索できます。ページ一覧は、はじめに、オーディオ（FXを含む）、ビデオ、ツール、話者ダイアライゼーション、モデルに分類されています。
- **8言語：** 英語、フランス語、スペイン語、ドイツ語、イタリア語、中国語（簡体字）、日本語、韓国語。未翻訳のページは英語で表示されます。
- **設定：** 全体設定は **Settings > NexusTools**（[ComfyUIの設定：NexusTools](#comfyui-settings-nexustools)を参照）、ノード固有の設定は各ノードの **⚙** パネルにあります。後者はワークフローとともに保存され、*Save as default* で同じ種類の新規ノードの初期設定にできます。

開発に参加する方へ：`web/nexustools_help.js` はヘルプビューアーとAPI `openNexusToolsHelp({ document, section })`、`web/nexustools_help_registry.js` はドキュメントのインデックス、`web/nexustools_settings.js` は全体設定を担当します。各ページは `web/docs/<id>/<locale>.md` にあります。ページを追加するには `en_US.md` を作成し、レジストリに項目を追加してください。英語版READMEと[`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)はヘルプに原文のまま表示されます。

---

## セキュリティ

NexusToolsは、ComfyUIを実行するコンピューター上のブラウザーから、1人のユーザーがローカルで利用することを想定しています。

ComfyUIにはログイン認証機能がないため、ポートにアクセスできる人なら誰でもNexusToolsを含むComfyUIを使用できます。既定の `127.0.0.1` のままご利用ください。`--listen`、リバースプロキシ、トンネルなどで外部公開する場合は、事前にプロキシ側で認証を設定してください。

Video Frame Extractorは、ComfyUIを実行しているアカウントの権限で、outputフォルダーの外にもPNGを書き出せます。既存ファイルを上書きせず、書き出しごとに専用の新規フォルダーを作成します。

- Destinationへの絶対パス入力と **Browse…** は、ComfyUIを実行するコンピューター上で、プロキシを経由せず `localhost`、`127.0.0.1`、`[::1]` のいずれかで開いたページからのみ利用できます。それ以外のリクエストはoutputフォルダー内にしか書き出せません。
- このチェックはアクセスを絞り込むフィルターであり、認証ではありません。そのコンピューター上のすべてのプログラムが通過でき、`localhost` へのSSHトンネルも同様です。
- `--enable-cors-header` を使用すると、他のWebサイトからComfyUIのAPIを呼び出すことができ、outputフォルダー内への書き出しも可能になります。
- 書き出しの進行状況と保存先フォルダーは、同じComfyUIインスタンスに接続しているすべてのページへ送信されます。

Save Videoの **Open** は、ComfyUIを実行しているコンピューターで既定の動画プレーヤーを起動します。ComfyUIにアクセスできるすべてのページから実行可能です。

---

## プロジェクト構成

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

モデルのドキュメントは `web/` に置いています。ComfyUIが拡張機能からブラウザーに配信するのはこのフォルダーだけで、ヘルプはここからページを表示します。

---

## 詳しく知る

- **GitHub：** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube：** [NexusToolsチャンネル](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ)（チュートリアル）
- **Comfy Registry：** パブリッシャー [`nexusfred`](https://registry.comfy.org/publishers/nexusfred)、パッケージ `comfyui-nexustools`
- **ヘルプ：** ComfyUI内の[NexusToolsヘルプ](#nexustools-help)と、その[クレジットと謝辞](../web/docs/guides/credits/ja_JP.md)ページ

---

## <a id="changelog"></a>📋 変更履歴

### 0.1.0 — 最初の公開リリース

- 4つのカテゴリーに23のノード：オーディオ（9）、動画（7）、ダイアライゼーション（3）、ツール（4）。さらにClear Resultsボタン。
- オーディオ：リージョン付きのLoad / Preview / Save Audio、EQ・FXチェーン・プリセット・VUメーターを備えた10トラックのMixer、ローカルで動作するVoice Changer（Fun-CosyVoice3-0.5B-2512）。
- 動画：リージョンとPause付きのLoad / Save Video、Video Frame Extractor、Video Compare、MiniMax H3用のRegions Generator（Beta）チェーン。
- ダイアライゼーション：ボーカル分離（Mel-Band RoFormer）と、対応する4つのモデル構成およびManual Selectionによる話者ダイアライゼーション。
- 8か国語のNexusToolsヘルプと、6つのワークフローの例。
- Windows用のNexusTools Setup & Model Manager（`NexusTools-Setup/NexusTools-Setup.bat`）：`extra_model_paths.yaml`の自動管理付きのモデルのインストールと削除、ONNX Runtimeのチェックと修復、バックアップと復元。

---

## ライセンス

NexusTools独自のコードはMITライセンス（[`LICENSE`](../LICENSE)）で公開されています。拡張機能に取り込んで改変した第三者のコードには、元のライセンスが適用されます。

- `nodes/nemotron3.py`はNVIDIA NeMo SpeechとHugging Face Transformersを改変したもので、Apache License 2.0です（[`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)）。
- Mel-Band RoFormerのアーキテクチャ（`nodes/melband_roformer.py`）と、ComfyUI-Pixaromaを改変したヘルプウィンドウのコードは、それぞれのMITの表示を保持しています。
- `nodes/cosyvoice3_vc/upstream/`（Voice Changer）は、元のソースのライセンスを保持しています：CosyVoice（Apache-2.0）、Matcha-TTS、openai-whisper、x-transformers（MIT）。

出典、著作権表示、改変内容については[`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)をご覧ください。NexusToolsはモデルの重みを配布しません。各モデルのライセンスはNexusToolsヘルプの該当ページに記載しています。

## 謝辞

ComfyUIのインターフェースとドキュメントの設計において参考とさせていただき、ヘルプブラウザーのコードも利用させていただいたPixaroma（[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)）、NexusToolsの開発を支援したClaude Code（Anthropic）、ChatGPT / HAL（OpenAI）、Codex Desktop（OpenAI）、そしてコードを利用・改変したオープンソースプロジェクトの皆様に感謝します：BS-RoFormer、Music-Source-Separation-Training、NVIDIA NeMo Speech、Hugging Face Transformers、CosyVoice、Matcha-TTS、openai-whisper、x-transformers。

詳しいクレジットはNexusToolsヘルプの謝辞ページ（[`../web/docs/guides/credits/ja_JP.md`](../web/docs/guides/credits/ja_JP.md)）に掲載しています。第三者コードのライセンスは[`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)と[`LICENSES/`](../LICENSES/)をご覧ください。