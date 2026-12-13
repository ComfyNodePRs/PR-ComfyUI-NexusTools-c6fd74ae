# Nemotron-3 Diarization（モデルC） {#nemotron-3-diarization-model-c}

**ラベル：** `Nemotron-3 Diarization` · **安定ID：** `nemotron3_diarization` · **スロット：** C

NexusToolsが何かをダウンロードしたり、インストールしたりすることはありません。ファイルはご自身で置いてください。置けば、[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)が自動的に検出します。

モデルCはデフォルトで**オフ**です。使うときはローダーでオンにしてください（するとローダーは、ほかのモデルをオフにします）。

## できること {#what-it-does}

モデルCは、NVIDIAのNemotron-3 Diarizationです。SortFormer（モデルA）と同じ系統の新しいモデルで、NexusTools自身が`torch`上で動かします。

- 2人が同時に話している部分を検出します。この重複発話は、両方の話者のトラックに残ります。
- Speakerの`num_speakers`が0なら、話者数をモデル自身が判断し、話す量の多い順に最大4人までを残します。1〜4にすると、その人数だけを残します。聞こえなかった話者をでっち上げることはありません。
- ComfyUIの通常のメモリ管理のもとでGPU上で動作し、メモリが足りなくなれば、ほかのモデルと同じようにアンロードされます。

## 必要なファイル {#required-file}

次の名前のファイルが、ちょうど1つだけ必要です。

```
Nemotron-3-Diarization.nemo
```

ほかのファイル（例：`.gguf`への変換版）には**対応していない**ため、無視されます。

## 置き場所 {#where-to-put-it}

デフォルトの場所：

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

`extra_model_paths.yaml`で`diarization`モデルタイプに登録したフォルダーなら、どこでも使えます。NexusToolsは、登録されたすべての`diarization`フォルダーで、この正確なファイル名を探します。フォルダーの中を走査したり、ほかのファイルを開いたりすることはありません。

## 入手元／ダウンロード {#source-download}

- **モデルのホームページ：** <https://huggingface.co/nvidia/Nemotron-3-Diarization>（NVIDIA）
- **ダウンロード：** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>（198,676,480バイト。サインイン不要）

このリポジトリはNVIDIA自身によるリリースで、モデルカードに記載された**OpenMDW 1.1**ライセンスで公開されています。Hugging Face Transformers用の`model.safetensors`ファイルも置かれていますが、NexusToolsはこれを読み込まないため、`.nemo`ファイルをダウンロードしてください。`Nemotron-3-Diarization-preview`というリポジトリもありますが、これはアクセス申請が必要な先行公開版で、NexusToolsが対応しているファイルではありません。使う前に、入手元のライセンス条項を確認してください。

## Pythonランタイム {#python-runtime}

インストールするものはありません。モデルは、ComfyUIにすでに含まれている`torch`と`torchaudio`で動作します。NeMoやTransformersは使いません。

## ローダーに表示されるステータス {#status-shown-in-the-loader}

| ステータス | 意味 |
| --- | --- |
| ✓ Ready | ファイルが見つかり、`torchaudio`も使える状態です。 |
| Missing model | 登録されたどの`diarization`フォルダーにもファイルがありません。 |
| Runtime dependency missing | ファイルはありますが、`torchaudio`パッケージが使えません。 |

## トラブルシューティング {#troubleshooting}

- **ファイルをコピーしても「Missing model」のまま：** ファイル名が正確か（Linux／macOSでは大文字と小文字が区別されます）、ファイルがサブフォルダーではなく`diarization`フォルダーの直下にあるかを確認してください。Loaderの**Refresh**を押す（またはComfyUIのタブに戻る）と、もう一度確認されます。
- **Readyなのに、実行するとチェックポイントのエラーが出る：** そのファイルは、NexusToolsが対応しているNemotron-3ダイアライゼーションのチェックポイントではありません。NexusToolsは、モデルを初めて使うときに、ファイル内のすべての重みを確認します。
