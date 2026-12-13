# SortFormer v2.1（モデルA） {#sortformer-v2-1-model-a}

**ラベル：** `SortFormer v2.1` · **安定ID：** `sortformer_v2_1` · **スロット：** A

NexusToolsが何かをダウンロードしたり、インストールしたりすることはありません。ファイルはご自身で置いてください。置けば、[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)が自動的に検出します。

## できること {#what-it-does}

モデルAは、NVIDIAのストリーミング版SortFormerです。最大4人の話者を聞き分けるように学習したモデルで、新しく作ったローダーでは最初からこのモデルが選ばれています。

- 2人が同時に話している部分を検出します。この重複発話は、両方の話者のトラックに残ります。
- Speakerの`num_speakers`が0なら、話者数をモデル自身が判断します。1〜4にすると、話す量の多い順にその人数だけを残します。人数を合わせるために、聞こえなかった話者をでっち上げることはありません。
- 正常に動く`onnxruntime-gpu`ビルドがあればGPUで、そうでなければCPUで動作します。[どこで動作するか](#where-it-runs)を参照してください。

## 必要なファイル {#required-file}

次の名前のファイルが、ちょうど1つだけ必要です。

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

ほかのSortFormerのファイル（例：`sortformer.onnx`や、`v2`／`v1`のエクスポート）には**対応していない**ため、無視されます。

## 置き場所 {#where-to-put-it}

デフォルトの場所：

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

`extra_model_paths.yaml`で`diarization`モデルタイプに登録したフォルダーなら、どこでも使えます。

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

この設定なら、ファイルは`/path/to/your/models/diarization/`に置きます。NexusToolsは、登録されたすべての`diarization`フォルダーで、この正確なファイル名を探します。フォルダーの中を走査したり、ほかのファイルを開いたりすることはありません。

## 入手元／ダウンロード {#source-download}

- **モデルのホームページ：** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **ダウンロード：** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>（下記のコミュニティによるONNX変換版。サインイン不要）

NexusToolsに必要なのは、ONNXファイル（さまざまな環境で動かせるモデル形式）で、名前が正確に`diar_streaming_sortformer_4spk-v2.1.onnx`、サイズが**492,242,946バイト**のものです。これが動作確認に使ったエクスポートです。このファイルはNVIDIAのストリーミング版SortFormerモデルを**コミュニティが変換したもの**で、NVIDIAの公式リリースではありません。それぞれの入手元が何であるかは、次の表のとおりです。

| 種類 | 入手元 | 備考 |
| --- | --- | --- |
| **公式の入手元**（オリジナルのモデルとそのライセンス） | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | NVIDIAの`diar_streaming_sortformer_4spk-v2.1`で、**NVIDIA Open Model License**（<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>）のもとで公開されています。モデルとそのライセンスの出どころです。ここにあるのはオリジナルの`.nemo`チェックポイント（`diar_streaming_sortformer_4spk-v2.1.nemo`）で、NexusToolsが必要とするONNXファイルではありません。ONNXファイルは、以下のどちらかの入手元からダウンロードしてください。 |
| **コミュニティによるONNX変換版**（NexusToolsの動作確認に使ったファイル） | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | NVIDIAが公開したものではありません。名前が正確に`diar_streaming_sortformer_4spk-v2.1.onnx`で、492,242,946バイトのファイルを提供しています。 |
| **ミラー**（第三者） | <https://huggingface.co/altunenes/modelsfolder> | NVIDIAが公開したものではありません。同じ名前とサイズのファイルを提供しています。 |

`.onnx`ファイルは、リポジトリのFilesタブからダウンロードしてください。サイズが一致しても、正しいファイルである証明にはなりません。NexusToolsは、モデルを初めて使うときに入力と出力が想定どおりかを確認し、互換性のないエクスポートならわかりやすいエラーを表示します。使う前に、ダウンロード元のライセンス条項を確認してください。

## Pythonランタイム {#python-runtime}

`onnxruntime` Pythonパッケージが、**1つの**ビルドだけ必要です。ComfyUI本体には含まれておらず、NexusToolsの`requirements.txt`にも記載されていないため、NexusToolsが代わりにインストールすることはありません。

- **NVIDIA GPU：** お使いのPyTorchと同じCUDAメジャーバージョン用にビルドされた`onnxruntime-gpu`（CUDA 13は`1.32.0`、CUDA 12は`1.26.0`。後者はまだテストされていません）。Windowsでは、`NexusTools-Setup.bat`（NexusTools Setup & Model Manager）がバックアップを取ったうえで確認・修復します。[ONNX Runtimeのチェック](#doc/models/downloads)を参照してください。
- **その他のマシン：** `onnxruntime`（CPU）、またはお使いのハードウェアに合ったビルド。

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

（ComfyUIを動かしているPythonで、ComfyUIを閉じた状態で実行してください）。1つ目のビルドの隣に2つ目をインストールしないでください。同じフォルダーを共有し、互いのファイルを上書きしてしまいます。

## どこで動作するか {#where-it-runs}

NVIDIA GPUがあれば、NexusToolsは自動でGPUを使い、なければCPUを使います。設定項目はありません。Speakerの`segments_info`の`notes`の最初の項目に、どこで動作したかが示されます：`sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)`または`... on CPU`。NVIDIA GPUがあるのにSortFormerがCPUで動作した場合は、原因を示す警告が続き、同じ警告がモデルの読み込み時にComfyUIのコンソールにも書き出されます。複数のONNX Runtimeビルドがインストールされている場合は、別の警告が表示されます。

さらに、SortFormerを実行するたびに、読み込み済みのモデルを再利用する場合でも、コンソールに1行書き出されます：

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA`（または`CPU`）は、モデルのONNX Runtimeセッションの主なデバイスです。すべての演算がそこで実行されるという意味ではありません。ONNX Runtimeは、形状やインデックスに関する小さな演算の一部を設計上CPUに残し、重い計算を含む残りをGPUで実行します。

## ローダーに表示されるステータス {#status-shown-in-the-loader}

| ステータス | 意味 |
| --- | --- |
| ✓ Ready | ファイルが見つかり、`onnxruntime`も使える状態です。 |
| Missing model | 登録されたどの`diarization`フォルダーにもファイルがありません。 |
| Runtime dependency missing | ファイルはありますが、`onnxruntime`パッケージがインストールされていません。 |

## トラブルシューティング {#troubleshooting}

- **ファイルをコピーしても「Missing model」のまま：** ファイル名が正確か（Linux／macOSでは大文字と小文字が区別されます）、ファイルがサブフォルダーではなく`diarization`フォルダーの直下にあるかを確認してください。Loaderの**Refresh**を押す（またはComfyUIのタブに戻る）と、もう一度確認されます。
- **Readyなのに、実行するとモデルの入力や出力についてのエラーが出る：** そのファイルは、ストリーミング版SortFormer v2.1のエクスポートではありません。上記の入手元のファイルを使ってください。
- **NVIDIA GPUがあるのに`ran on CPU`と表示される：** `notes`の警告に理由が示されます。*No CUDA support*：CPU、OpenVINO、またはDirectMLのビルドがインストールされています。*CUDA provider could not start*：`onnxruntime-gpu`ビルドが、PyTorchとは別のCUDAバージョン用です。Windowsでは、`NexusTools-Setup.bat`（NexusTools Setup & Model Manager）を実行して確認・修復してください。
- **GPUで動いていたのに、カスタムノードをインストールした後CPUになった：** そのノードが、お使いのビルドの上に別のONNX Runtimeビルドをインストールしました。上記のとおり修復してください。次回からはComfyUI-Managerのブラックリストで防げます（[モデルのダウンロードとインストール](#doc/models/downloads)を参照）。
- **`extra_model_paths.yaml`の`diarization`の設定が反映されない：** そのファイルを編集したら、ComfyUIを再起動してください。
