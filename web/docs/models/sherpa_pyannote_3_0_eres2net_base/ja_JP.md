# Sherpa - Pyannote 3.0 + ERes2Net Base（モデルB） {#sherpa-pyannote-3-0-eres2net-base-model-b}

**ラベル：** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **安定ID：** `sherpa_pyannote_3_0_eres2net_base` · **スロット：** B

NexusToolsが何かをダウンロードしたり、インストールしたりすることはありません。ファイルはご自身で置いてください。置けば、[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)が自動的に検出します。

## できること {#what-it-does}

モデルBは2つのモデルを組み合わせたもので、sherpa-onnxパッケージが動かします。pyannoteのセグメンテーションモデルが、話し声のある場所と話者が入れ替わる位置を見つけます。ERes2Net Baseモデルが、話し声の各部分を声の指紋（埋め込み）に変換し、指紋の似ている部分どうしを1人の話者としてまとめます。

- Speakerの`num_speakers`が0なら、話者数をモデル自身が決めます。1〜4にすると、必ずちょうどその数のグループを作ります。そのために実際は1人の話者を2人に分けてしまうこともあるので、人数は確実にわかっているときだけ指定してください。
- 5人以上の話者が見つかった場合は、話している時間の長い4人を残します。
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)（モデルD）は、同じ2つのファイルを別の方法で使います。

## 必要なファイル {#required-files}

次の相対パスのファイルが、ちょうど2つ必要です。

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

使うのはフル精度の`model.onnx`だけです。`model.int8.onnx`、ERes2NetV2モデル、Community-1モデル、そのほかのファイルには**対応していない**ため、無視されます。

## 置き場所 {#where-to-put-them}

デフォルトの場所：

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

`extra_model_paths.yaml`で`diarization`モデルタイプに登録したフォルダーなら、どこでも使えます。

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusToolsは、登録されたすべての`diarization`フォルダーで、それぞれの正確な相対パスを探します。それぞれが相対パスを保っていれば、2つのファイルを別々の登録フォルダーに置いてもかまいません。

## 入手元／ダウンロード {#source-download}

どちらのファイルも、sherpa-onnxプロジェクトのGitHubリリースで公開されています。これが**プロジェクトのリリース元**です。sherpa-onnxプロジェクトが、自身のランタイム向けにモデルを変換してパッケージ化しました。オリジナルのモデル作者による公開経路ではなく、どちらのファイルもミラーから取得したものではありません。

### 1. セグメンテーションモデル {#1-segmentation-model}

**プロジェクトのリリース元**（sherpa-onnx）。このアーカイブをダウンロードして展開し、`sherpa-onnx-pyannote-segmentation-3-0/`フォルダー（中に`model.onnx`があります）が`diarization`フォルダーの中に入るようにしてください。

- **ダウンロード：** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>（6,958,444バイトの`.tar.bz2`アーカイブ）

中身は、pyannoteの`segmentation-3.0`の重みをONNX（さまざまな環境で動かせるモデル形式）に変換したものです。アーカイブに同梱の`LICENSE`ファイルはMITライセンスです（Copyright (c) 2022 CNRS）。

**モデルのホームページ**（オリジナルの重み）：<https://huggingface.co/pyannote/segmentation-3.0>。このHugging Faceのページはアクセス制限付きで、サインインと利用条件への同意を求められます。上記のsherpa-onnxのアーカイブはどちらも不要で、NexusToolsが使うファイルが入っています。オリジナルのリポジトリには、このファイルはありません。

### 2. 話者埋め込みモデル {#2-speaker-embedding-model}

**プロジェクトのリリース元**（sherpa-onnx）。この1つのファイルを、`diarization`フォルダーにダウンロードしてください（リリースタグの綴りは、本当に`speaker-recongition-models`です）。

- **ダウンロード：** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>（39,593,761バイト）

**モデルのホームページ**（モデルの作者）：3D-Speakerプロジェクト（<https://github.com/modelscope/3D-Speaker>、コードはApache-2.0）。重みについては、このプロジェクトのモデルの利用条件を確認してください。

### ライセンス {#licences}

sherpa-onnxプロジェクト自体はApache-2.0ライセンスです（<https://github.com/k2-fsa/sherpa-onnx>）。使う前に、ダウンロード元のライセンス条項を確認してください。

## Pythonランタイム {#python-runtime}

`sherpa-onnx` Pythonパッケージのバージョン**1.13.8**が必要です。NexusToolsの`requirements.txt`に記載されているので、NexusToolsの依存パッケージをインストールすれば入ります。NexusToolsが知らないうちにインストールすることはありません。手動でインストールするには：

```
python -m pip install sherpa-onnx==1.13.8
```

（ComfyUIを動かしているPythonで実行してください）。

## ローダーに表示されるステータス {#status-shown-in-the-loader}

| ステータス | 意味 |
| --- | --- |
| ✓ Ready | 両方のファイルが見つかり、`sherpa-onnx`パッケージも使える状態です。 |
| Missing model | 登録されたどの`diarization`フォルダーにも、どちらのファイルもありません。 |
| Incomplete installation | 2つのファイルのうち、1つが見つかりません。 |
| Runtime dependency missing | 両方のファイルはありますが、`sherpa-onnx`パッケージがインストールされていません。 |

## トラブルシューティング {#troubleshooting}

- **「Incomplete installation」：** セグメンテーションモデルは、専用の`sherpa-onnx-pyannote-segmentation-3-0/`フォルダーの中に置く必要があります（アーカイブを展開すると、このフォルダーができます）。一方、ERes2Netのファイルは`diarization`フォルダーの直下に置きます。
- **コピーしても「Missing model」のまま：** ファイル名が正確か（Linux／macOSでは大文字と小文字が区別されます）を確認し、Loaderの**Refresh**を押して（またはComfyUIのタブに戻って）もう一度確認させてください。`extra_model_paths.yaml`を編集したら、ComfyUIを再起動してください。
- **パッケージをインストールしたのに「Runtime dependency missing」になる：** ComfyUIを動かしているPythonとは別のPythonにインストールされています。ComfyUI自身のPythonでインストールしてください。
