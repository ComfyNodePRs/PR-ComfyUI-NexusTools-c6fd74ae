# ERes2Net Fixed Centroids（モデルD） {#eres2net-fixed-centroids-model-d}

**ラベル：** `ERes2Net Fixed Centroids` · **安定ID：** `eres2net_fixed_centroid` · **スロット：** D

NexusToolsが何かをダウンロードしたり、インストールしたりすることはありません。モデルDは**モデルBと同じ2つのファイル**を使います。[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)をインストールしていれば、モデルDのファイルもインストール済みです。[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)が自動的に検出します。`onnxruntime`パッケージも必要です（[Pythonランタイム](#python-runtime)を参照）。

モデルDはデフォルトで**オフ**です。使うときはローダーでオンにしてください（するとローダーは、ほかのモデルをオフにします）。このモデルでは、**話者数の指定が必須です**（Speakerの`num_speakers`を1〜4に設定）。

## できること {#what-it-does}

話し声のある場所を見つけ、1人だけが話している長めの部分から、話者ごとに声の基準を1つずつ作ります。そのうえで、話し声の各瞬間を、最も近い基準の話者に割り当てます。モデルBと同じファイルを使いますが、手法は異なります。話している人数がわかっているときに使ってください。

- **num_speakersの指定が必須です（1〜4）。** 話者数の自動判定（`num_speakers`が0）には対応しておらず、ノードはその旨のエラーで止まります。動作を確認済みなのは話者2人と3人の場合です。4人も指定できますが、まだ確認されていません。
- 話者ごとに、その人だけが話している約1.25 s以上の部分が、少なくとも1か所必要です。録音の中にそうした部分が`num_speakers`より少ないと、ノードはエラーで止まります。その場合は`num_speakers`を小さくしてください。
- **重複発話は扱いません：** 話し声の各瞬間は、必ず1人の話者だけに割り当てられ、2つのトラックに同時に入ることはありません。

## 必要なファイル {#required-files}

次の相対パスのファイルが、ちょうど2つ必要です（モデルBのファイル）。

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

置き場所とダウンロード元は、[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)を参照してください。`diarization`モデルタイプに登録したフォルダーなら、どこでも使えます。

## Pythonランタイム {#python-runtime}

次の2つのパッケージが、どちらも必要です。

- `sherpa-onnx`のバージョン**1.13.8**（NexusToolsの`requirements.txt`に記載）。
- `onnxruntime`（ビルドの種類は問いません）。モデルAでも使うパッケージです。`requirements.txt`には含まれていないので、お使いのマシンに合ったビルドをインストールしてください。

```
python -m pip install sherpa-onnx==1.13.8
```

（ComfyUIを動かしているPythonで実行してください）。NexusToolsが代わりにパッケージをインストールすることはありません。

## ローダーに表示されるステータス {#status-shown-in-the-loader}

| ステータス | 意味 |
| --- | --- |
| ✓ Ready | 両方のファイルが見つかり、2つのPythonパッケージも使える状態です。 |
| Missing model | 登録されたどの`diarization`フォルダーにも、どちらのファイルもありません。 |
| Incomplete installation | 2つのファイルのうち、1つが見つかりません。 |
| Runtime dependency missing | 両方のファイルはありますが、`sherpa-onnx`または`onnxruntime`がインストールされていません（エラーにパッケージ名が表示されます）。 |
