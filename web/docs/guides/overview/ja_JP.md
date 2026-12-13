# NexusToolsの概要 {#nexustools-overview}

NexusToolsは、オーディオと動画のためのComfyUIノード集です。音と映像の読み込み、再生、ミックス、保存のほか、声の変換、動画の一部の再生成、録音を話者ごとのトラックに分ける処理ができます。このヘルプウィンドウでは、各ノード、ノードが必要とするモデル、オーディオエフェクトを説明します。

技術用語の意味は[用語集](#doc/guides/glossary)にまとめています。

## ヘルプを開く {#opening-help}

- NexusToolsノードを選択し、ComfyUIの選択ツールボックス（選択したノードの上に出る小さなバー）にある **?** をクリックします。ヘルプがノードの横に、そのノードのページを表示した状態で開きます。**?** が表示されるのは、そのノードを1つだけ選択しているときに限られます。ComfyUIの *Show selection toolbox* 設定がオフのときは、ツールボックス自体が表示されません。
- **Alt + Shift + H**を押すか、ComfyUIのコマンドパレットから**NexusTools Help**コマンドを実行します。ショートカットはComfyUIのKeybinding設定で変更できます（コマンド名は*NexusTools Help*です）。
- Diarization Models Loaderでは、**Installation instructions**を押すと、そのモデルのページが開きます。
- ヘルプを開いても閉じても、ワークフローが変わることはなく、実行が始まることもありません。

## ノード {#nodes}

### オーディオ {#audio}

| ノード | できること |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | オーディオファイル、または別のノードのAUDIOを読み込みます。波形表示、リージョン、FULL / TRIM / MERGEを備えています。 |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | 受け取ったオーディオを再生し、ファイルには保存せずにそのまま次へ渡します。Pause / Continueを備えています。 |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | 1つのクリップを、連番付きのファイル名でWAV、FLAC、MP3、Opusとして保存します。Pause / Saveを備えています。 |
| [Mixer](#doc/nodes/NexusTools_Mixer) | 最大10トラックを1つのステレオにミックスします。リージョン、Level、Pan、Mute / Solo、EQ、エフェクト、プリセット、メーター、Pause / Continueを備えています。 |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | JSONテキストからMixerまたはVoice Changerのプリセットを読み込みます。また、そのどちらかの現在の設定をリアルタイムで表示し、ファイルに保存できます。 |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Mixerのトラック1つかマスター、またはVoice Changerのセクション1つに使うエフェクトチェーンを組みます。 |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | 再生中のトラック1つ、またはマスターのレベルを、アナログのVUメーターで表示します。 |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Original voiceの話し声を、New voiceの声質に変えます（CosyVoice3）。セクション、Auto / Manual、Generate / Update output、LEVEL MATCH、Stereo Positionを備えています。 |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Voice Changerで使う音声変換モデル（Fun-CosyVoice3-0.5B-2512）を読み込みます。 |

### 動画 {#video}

| ノード | できること |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | 動画ファイルをVIDEOとそのAUDIOとして読み込みます。プレーヤーとリージョンを備え、フレームは必要になったときにだけデコードします。 |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | フレームまたはVIDEOを、音声付きのMP4またはMKVとして保存します。プレーヤーとPause / Saveを備えています。 |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Load Videoのリージョンごとに、MiniMax H3の生成を1回ずつ組み立てます。プロンプト、Replace / Extend、シード、Continueを設定できます。 |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Regions Generatorのregion_contextから、MiniMax H3が各リージョンの生成に必要とするものを作ります（ref2vaまたはfl2va）。 |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | 各リージョンのH3クリップをLoad Videoの選択範囲に戻し、組み直した動画とサウンドトラックを出力します。どのクリップも、次回以降の実行のために保持します。 |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | 動画の元のソースから選んだフレームを、ノード専用のExtractボタンでPNGファイルとして書き出します。最初、最後、すべて、範囲、再生ヘッドの位置、リージョンごとから選べます。 |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | 2本の動画を1つの同期プレーヤーで比較します（ワイプ、横並び、縦並び、オーバーレイ、差分、A/B）。音声、2つの波形、時間オフセットも使えます。選んだ動画をそのまま次へ送ります。 |

### ツール {#tools}

| ノード | できること |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Load AudioやLoad Videoの`start_seconds`に渡す、秒単位の開始時刻です。 |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Load AudioやLoad Videoの`duration_seconds`に渡す、秒単位の長さです。 |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | 選んだグループがアクティブかどうかを返します（BOOLEAN）。 |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | 選んだグループがアクティブかどうかに応じて、2つの入力のどちらかを出力します。 |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | 表示中のワークフローの NexusTools の結果をすべて消去し、次の Run で計算し直させます。 |

### ダイアライゼーション {#diarization}

| ノード | できること |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | 声とそれ以外の音を分けるモデルを読み込み、Speaker Diarizationに渡します。 |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | 対応する4つのダイアライゼーションモデルのうち、どれがインストール済みかを表示します。1つをオンにして、Speaker Diarizationに渡します。 |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | 声を分離し、話者ごとに最大4つのトラックに切り分けます。波形エディター、Manual Selection、Pause / Regenerate / Continueを備えています。 |

## ダイアライゼーションモデル {#diarization-models}

NexusToolsがモデルをダウンロードしたり、インストールしたりすることはありません。対応しているダイアライゼーション（誰がいつ話しているかを見つける処理）のモデルは4つで、[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)でそのうち1つをオンにします。モデルごとにページがあり、何をするモデルか、正確なファイル名、フォルダー、ダウンロード元、必要なPythonパッケージを記載しています。

- モデルA：[SortFormer v2.1](#doc/models/sortformer_v2_1)
- モデルB：[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- モデルC：[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- モデルD：[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)（Bと同じファイルを使います。話者数の指定が必須です）

Speaker Diarizationには音源分離モデルも必要です。[Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)を参照してください。すべてのモデルについて、ダウンロードリンクと置き場所のフォルダーを[モデルのダウンロードとインストール](#doc/models/downloads)の1ページにまとめています。

## オーディオエフェクト {#audio-effects}

[FX Loader](#doc/nodes/NexusTools_FxLoader)は、Mixerのトラックやマスター、またはVoice Changerのセクションにエフェクトを追加します。エフェクトはそのストリップの**FX**エリアで設定し、リアルタイムで聴きながら調整できます。

- ミキシング用のエフェクト：[De-Plosive](#doc/guides/de_plosive)、[Compressor](#doc/guides/compressor)、[Limiter](#doc/guides/limiter)、[Gate / Expander](#doc/guides/gate_expander)、[Stereo Width](#doc/guides/stereo_width)、[Saturation / Distortion](#doc/guides/saturation)、[Gain](#doc/guides/gain)。
- サウンドデザイン用のエフェクト：[Tone](#doc/guides/tone)、[Device](#doc/guides/device)、[Noise](#doc/guides/noise)、[Signal](#doc/guides/signal)、[Radio Events](#doc/guides/radio_events)、[Space](#doc/guides/space)、[Reverse Reverb](#doc/guides/reverse_reverb)、[Echo](#doc/guides/echo)、[Modulation](#doc/guides/modulation)、[Pitch Shift](#doc/guides/pitch_shift)、[Perspective](#doc/guides/perspective)。
- これらを組み合わせた既製の設定：ファクトリープリセットを集めた[映像作品向けFXカタログ](#doc/guides/fx_catalogue)。

## 言語 {#language}

ヘルプを開くときの言語は、*Settings > NexusTools > General > Default Help Language*で選びます。ヘルプは英語（`en_US`）、フランス語（`fr_FR`）、スペイン語（`es_ES`）、ドイツ語（`de_DE`）、イタリア語（`it_IT`）、中国語（`zh_CN`）、日本語（`ja_JP`）、韓国語（`ko_KR`）で読めます。まだ翻訳されていないページは英語で表示されます。ノード、入力、出力、ウィジェットの名前、バックエンドID、ファイル名、パスは翻訳しません。

## 設定 {#settings}

NexusToolsの設定には2種類あります。

**グローバル設定**は*Settings > NexusTools*にあり、ComfyUIのユーザープロファイルに保存されます。ワークフローには保存されず、変更してもワークフローは変わりません。各設定は[NexusTools Settings](#doc/guides/settings)で説明しています。

| グループ | 設定 |
| --- | --- |
| **General** | Default Help Language。 |
| **Appearance** | NexusTools Default Color、Node Header Color、Node Body Color、Pause Color、Pass Color、Reset Colors to Factory Defaults。ノード自体に付けた色はそのまま残ります。 |
| **Load Audio** | Waveform Color（Preview AudioとSave Audioと共通）とそのリセット、新しいLoad AudioノードのDefault Output Mode（StandardまたはAdvanced）。 |
| **Audio** | Mixer Sample Rate：44.1、48（デフォルト）、96 kHzのいずれか。すべてのMixerがこのサンプルレートで動作します。 |
| **Video Frame Extractor** | Default Output Directory：Destinationが空のノードが書き出す場所。 |
| **Regions Assembler** | Default Cache Retention（新しいRegions Assemblerが、生成したH3クリップを最後に使ってから保持する期間。デフォルトは48時間）と、そのCustomの時間数。 |
| **Drag & Drop** | 画像、動画、オーディオファイルをキャンバスの空いている場所にドロップしたときに作成するノード。 |
| **Canvas** | Pin / Unpin：選択ツールボックスの[Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin)ボタンを表示する（Enabled、デフォルト）か、隠す（Disabled）か。 |
| **Notifications** | Pauseで待っているノードの知らせ方：Beep（音を選べます）、Beep Visual（エフェクトと色を選べます）、またはどちらも使わない。**Global**に設定したノードはこれに従います。 |
| **Node Defaults** | 新しいノードの初期値（**Save as default**が書き込む内容）のExport、Import、Reset。 |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults：すべてのグローバル設定と、保存したすべてのノードのデフォルトを初期設定に戻します。ワークフローと既存のノードは変わりません。 |

**ノード設定**は1つのノードのもので、そのノードと一緒にワークフローに保存されます。ノードを選択し、ComfyUIの選択ツールボックスの⚙をクリックします。開いたパネルで**Save**を押すとそのノードに適用され、**Save as default**を押すと、その種類の新しいノードもすべてこの設定で始まるようになります。既存のノードは、それぞれの設定を保ちます。パネルの内容は各ノードのページで説明しています。たとえばSpeaker Diarizationのパネルには、**Regenerate Scope**（*Automatic (Group / Workflow)*、*Full Workflow*、*Current Group*のいずれか。[Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)を参照）と、Continueの上限（[Continueチェックポイントの上限](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)を参照）があります。
