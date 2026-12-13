# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

Diarization Models Loaderは、[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization)が話者を聞き分けるのに使うダイアライゼーションモデル（ダイアライゼーション：誰がいつ話しているかを見つける処理）を選び、どのモデルがインストール済みかをひと目で確認できるノードです。`diarization_models`出力を、Speakerの`diarization_models`入力に接続してください。

何かをダウンロードしたり、インストールしたりすることはなく、モデルがないという理由でこのノードがエラーになることもありません。各モデルのステータスを表示し、実行時にどうするかはSpeakerが判断します。Speakerで**Manual Selection**だけを使うワークフローなら、このノードは不要です。

![4つのモデルスイッチがあり、SortFormer v2.1がオンで、どのモデルもReady、Refreshボタンも見えるDiarization Models Loader](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## 対応モデル {#the-supported-models}

| スロット | モデル | 必要なファイル |
| --- | --- | --- |
| **A**（デフォルトでオン） | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`と`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | Bの2つのファイル |

ローダーは、`diarization`用に登録されたすべてのモデルフォルダー（`ComfyUI/models/diarization/`、または`extra_model_paths.yaml`の`diarization:`の設定）で、これらの相対パスを正確に探します。ほかのファイルが使われることはありません。ダウンロードリンクはすべて[モデルのダウンロードとインストール](#doc/models/downloads)にまとめています。

## スイッチ {#switches}

ノードには、モデルごとにスイッチとステータス行が1つずつ並び、その下に**Refresh**ボタンがあります。**オンにできるモデルは1つだけです**。あるモデルをオンにすると、ほかのモデルはオフになります（これで1回の変更として扱われ、1回の元に戻すで戻せます）。すべてをオフにすることもできます。新しく作ったローダーでは、Aがオンになっています。

使われるモデルはスイッチだけで決まり、たまたまどのモデルがインストールされているかには左右されません。また、**ほかのモデルへの自動切り替えはありません**。

- 実行されるのは、オンになっているモデルです。そのモデルが使えない状態なら（下の[ステータス](#status)を参照）、実行はエラーで止まります。代わりにほかのモデルが使われることはありません。
- すべてオフの場合：モデルが必要になった時点でエラーになります。
- 複数のモデルがオンのまま残っているワークフロー（スイッチが1つしかオンにできなくなる前に保存したもの）も、そのモデル名を示すエラーで止まります。1つだけ残して、ほかはオフにしてください。

## ステータス {#status}

ローダーは、各モデルの下に次のどれかを表示します。

- **✓ Ready**：ファイルが見つかり、Pythonパッケージも使える状態です。
- **Missing model**：モデルのファイルが1つも見つかりません。
- **Incomplete installation**：モデルのファイルの一部は見つかりましたが、全部はそろっていません。
- **Runtime dependency missing**：ファイルはありますが、モデルが必要とするPythonパッケージがインストールされていません。

**Ready**は、ファイルとパッケージがそろっているという意味で、モデルがGPUを使うという意味ではありません。SortFormer（A）の場合、CUDAとCPUのどちらで動作したか、そしてその理由は、Speakerの`segments_info`のnotesに示されます（[SortFormer v2.1](#doc/models/sortformer_v2_1)）。

確認中は、行に **Checking…** 、ボタンに **Refreshing…** と表示されます。**Status unavailable**は、確認そのものが失敗したという意味です。**Refresh**を押して、もう一度試してください。準備ができていないモデルには **Installation instructions** も表示されます。このヘルプ内の、そのモデルのページへのリンクです。

ステータスはディスクから読み取るので、インストールしたばかりのファイルも、ComfyUIを再起動せずに反映されます。確認し直すのは、ノードを作成したとき、ワークフローを読み込んだとき、**Refresh**を押したとき、ComfyUIのタブに戻ったとき、そして実行のたび（成功しても失敗しても）です。**Refresh**がA / B / C / Dのスイッチを変えることはなく、ワークフローを変更することもありません。

## インストール手順 {#installation-instructions}

ステータスの横にある **Installation instructions** をクリックすると、このヘルプがそのモデルのページで開きます。正確なファイル名、フォルダー、ダウンロード元、Pythonパッケージを確認できます。

- モデルA：[SortFormer v2.1](#doc/models/sortformer_v2_1)
- モデルB：[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- モデルC：[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- モデルD：[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
