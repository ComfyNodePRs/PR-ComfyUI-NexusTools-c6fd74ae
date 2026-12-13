# Load Separation Model - NexusTools {#load-separation-model-nexustools}

Load Separation Modelは、声を音楽やほかの音から分けるモデルを読み込み、[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization)に渡すノードです。

`separation_model`出力を、Speakerの`separation_model`入力に接続してください。Speakerは、Manual Selectionのときも含めて必ず最初にこのモデルを使い、オーディオを`vocals`（声だけ）と`non_vocals`（それ以外のすべて）に分けます。話者ごとのトラックは`vocals`から切り出すので、分離がきれいなほど、話者トラックもきれいになります。

| 入力 / 出力 | 内容 |
| --- | --- |
| `model_name` | チェックポイントファイルです。`audio_separation`モデルフォルダーから選びます。 |
| `separation_model` | 読み込んだモデルです。Speaker Diarization専用です。 |

![MelBandRoformer_fp16.safetensorsを選んだLoad Separation Modelと、そのseparation_model出力](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## 対応するモデル {#expected-model}

公開されている*MelBandRoFormer fp16*モデルと同じアーキテクチャの、**Mel-Band RoFormer**のボーカル用チェックポイントです。ステムは1つ（ボーカル）、ステレオ、44.1 kHzです。[入手元／ダウンロード](#source-download)に記載した`.safetensors`ファイルを使ってください。それ以外のチェックポイントは、別のRoFormerであっても読み込み時に拒否され、一致しない重みの数が表示されます。

モデルはNexusTools自身が読み込みます。ComfyUI-MelBandRoFormerカスタムノードは必要なく、使われることもありません。

## Pythonパッケージ {#python-packages}

Mel-Band RoFormerには、ComfyUIに含まれていない2つのPythonパッケージ、`librosa`と`rotary-embedding-torch`が必要です。どちらもNexusToolsの`requirements.txt`に記載されているので、NexusToolsの依存パッケージをインストールすれば入ります。NexusToolsが知らないうちにインストールすることはありません。手動でインストールするには：

```
python -m pip install librosa rotary-embedding-torch
```

（ComfyUIを動かしているPythonで実行してください）。これらが必要なのはこのモデルだけで、ほかのNexusToolsノードやダイアライゼーションモデルには不要です。どちらかが欠けていてもNexusTools自体は読み込まれ、このノードだけが実行時に、足りないパッケージ名を示すエラーで止まります。

## 置き場所 {#where-to-put-it}

NexusToolsがモデルをダウンロードすることはありません。チェックポイントはご自身でダウンロードし、次の場所に置いてください。

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

または、`extra_model_paths.yaml`で`audio_separation`として登録したフォルダーに置きます。これらのフォルダーにあるファイルは、すべて`model_name`に表示されます。ファイルを追加したら**R**キーを押して（またはページを再読み込みして）、ComfyUIにフォルダーを読み直させてください。

## 入手元／ダウンロード {#source-download}

- **モデルのホームページ**（オリジナルのモデル、MITライセンス）：<https://huggingface.co/KimberleyJSN/melbandroformer>
- **ダウンロード：** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>（`MelBandRoformer_fp16.safetensors`、456,479,072バイト。サインイン不要）

ダウンロードできるのは、Kijaiが公開しているオリジナルモデルの`.safetensors`版で、NexusToolsの動作確認に使ったファイルです。オリジナルのリポジトリにあるのは、`MelBandRoformer.ckpt`ファイルのほうです。[モデルのダウンロードとインストール](#doc/models/downloads)も参照してください。

## エラー {#errors}

- **no model selected**：フォルダーが空か、ファイルが選ばれていません。フォルダーにチェックポイントを置いてから、それを選んでください。
- **checkpoint does not match the expected Mel-Band RoFormer architecture**：ファイルが、対応しているモデルではありません。
- **Mel-Band RoFormer needs the Python package '...'**：ComfyUIを動かしているPythonに、`librosa`または`rotary-embedding-torch`がインストールされていません。[Pythonパッケージ](#python-packages)を参照してください。

## メモリ {#memory}

このモデルは、ComfyUIの通常のメモリ管理に従います。Speakerの実行時にGPU（またはComfyUIの計算デバイス）へ移され、メモリが足りなくなれば、ほかのモデルと同じようにそこからアンロードされます。
