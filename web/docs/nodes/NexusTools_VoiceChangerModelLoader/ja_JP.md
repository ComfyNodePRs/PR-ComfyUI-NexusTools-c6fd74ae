# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)が使う声質変換モデル（Fun-CosyVoice3-0.5B-2512）を読み込むノードです。

`voice_changer_model`出力を、Voice Changerの`voice_changer_model`入力に接続します。モデルは、事前に一度だけ、`cosyvoice`モデルフォルダーへ手動でインストールしておきます（手順は下記）。NexusToolsがモデルをダウンロードすることはありません。

| 入力 / 出力 | 内容 |
| --- | --- |
| `model_name` | モデルフォルダー。`cosyvoice`モデルフォルダーの中にあるフォルダーから選びます。1つもない場合は`(no model found)`と表示されます。選んだモデルを読み込めない場合は、その下に警告が表示されます（[エラー](#errors)を参照）。 |
| `voice_changer_model` | 読み込んだモデル。Voice Changer専用です。 |

![Fun-CosyVoice3-0.5B-2512モデルを選んだVoice Changer Model Loader](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## 対応モデル {#supported-model}

対応しているモデルは1つだけです。FunAudioLLMの**Fun-CosyVoice3-0.5B-2512**、Hugging Faceのリビジョン`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`です。ノードはこのうち5つのファイルを使い、変換の前に、それぞれの正確なサイズとチェックサム（SHA-256）を確認します。リポジトリのほかのファイルは必要ありません。

| ファイル | サイズ（バイト） | 直接ダウンロード |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

モデルのページ：<https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512>（サインイン不要）。

モデルを特定するのはこのリポジトリ`FunAudioLLM/Fun-CosyVoice3-0.5B-2512`であり、ディスク上のフォルダー名ではありません。`Fun-CosyVoice3-0.5B`、`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`、`Fun-CosyVoice3-0.5B-2512`は、この5つのファイルが入っていれば同じモデルです。リポジトリ全体のコピー（約9.7 GB、テキスト読み上げ用の部分を含む）でも動作しますが、ノードが読むのはこの5つだけです。

## インストール手順 {#install-it-step-by-step}

NexusToolsはモデルをダウンロードしません。5つのファイルを、一度だけ手動でダウンロードしてください。

**手順1 -- 保存先のフォルダーを作る**：`ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`。ComfyUIフォルダーの`models`を開き、`cosyvoice`がなければ作成し、その中に`Fun-CosyVoice3-0.5B-2512`を作ります。インストールが終わると、次のとおりの構成になります。

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

これはポータブル版ComfyUIのフォルダーです。`extra_model_paths.yaml`で`cosyvoice`フォルダーを登録している場合は、代わりにそちらに`Fun-CosyVoice3-0.5B-2512`を作ってもかまいません（下記参照）。

**手順2 -- ダウンロードする**：上の表の直接リンクから5つのファイルをダウンロードします（合計約2.4 GB）。モデルページにあるほかのファイル（`llm.pt`、`llm.rl.pt`、`flow.decoder.estimator.fp32.onnx`など）は使わないので、ダウンロードは不要です。

**手順3 -- 5つのファイルを手順1のフォルダーへ移す**：フォルダーの中に直接置き、名前は変えないでください（同じファイルを2回ダウンロードすると、ブラウザーが名前に` (1)`を付けることがあります。その場合は取り除いてください）。

**手順4 -- モデルを選ぶ**：**R**キーを押して（またはページを再読み込みして）から、Loaderの`model_name`で`Fun-CosyVoice3-0.5B-2512`を選びます。

**手順5 -- 確認する**：最初の実行で5つのファイルを確認し（サイズとチェックサム。数秒かかります）、それからモデルを読み込みます。ファイルが足りないときや名前が違うときは、ノードが **is incomplete ... (missing: [...])** と表示して止まり、そのファイル名を示します。もう一度ダウンロードするか（手順2）、正しい名前に戻してください（手順3）。別のバージョンのファイルや、途中で切れたダウンロードの場合は、**has an unexpected size**と表示して止まります。そのファイルをダウンロードし直してください。

必ず守ること：

- **5つのファイル名**：絶対に変えないでください。ノードはこの名前でファイルを探します。
- **フォルダー名**は`Fun-CosyVoice3-0.5B-2512`をおすすめしますが、ほかの名前でも動作します。この名前が`model_name`に表示され、ワークフローに保存されます。すでにあるフォルダー、たとえばファイルが`snapshots/<revision>/`または`snapshots/master/`に入っている`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`も、そのまま使えます。5つのファイルは、モデルフォルダー内の1つのサブフォルダーにまとまっていてもかまいません。ただし実体のファイルである必要があります。スナップショットに`blobs/`へのリンクしかないHugging Faceキャッシュ（Linux、macOS）は読み込まれません。5つのファイルを専用のフォルダーにコピーしてください。
- **別のマシンで作ったワークフロー**には、そのマシンのフォルダー名が保存されています。あなたのフォルダー名が違う場合、Loaderに*Model '...' is not available*と表示されます。`model_name`で自分のフォルダーを選び、ワークフローを保存してください。NexusToolsが名前を自動で置き換えることはありません。
- **1つのフォルダーに1つのモデル**：5つのファイル一式が2組入っているモデルフォルダーは、どちらを使うか決められないため拒否されます。

`extra_model_paths.yaml`で登録した`cosyvoice`フォルダーも、同じように使えます（このファイルを編集したら、ComfyUIを再起動してください）。[モデルのダウンロードとインストール](#doc/models/downloads)も参照してください。

登録されたすべての`cosyvoice`フォルダー（`ComfyUI/models/cosyvoice/`を含む）が検索され、`model_name`にはそのすべてのモデルフォルダーが並びます。共有フォルダーは必須ではありません。

## Pythonパッケージ {#python-packages}

モデルの小さな2つの部分（音声トークナイザーと話者埋め込み）は、Pythonパッケージ`onnxruntime`を使ってCPUで動きます。このパッケージには同時にインストールできない複数のビルドがあるため、NexusToolsの`requirements.txt`にはあえて含めていません。ComfyUIを動かしているPythonに、お使いのマシンに合ったビルドをインストールしてください。インストールしていなくてもNexusToolsは読み込まれ、このノードだけが、実行時に足りないパッケージ名を示して失敗します。

## エラー {#errors}

Loaderはこれらの問題を自分で表示します。ワークフローを開いたときやモデルを変えたときに、`model_name`の下にオレンジ色で表示されます（開いたワークフローでは1回だけ通知も出ます）。このLoaderを必要とする実行は、何かが動く前に同じ文面で止まります。Pauseによって実行から外れたLoaderは、実際に実行されるときにだけ確認されます。

- **No CosyVoice3 model found in the 'cosyvoice' model folders**：ComfyUIが`cosyvoice`用に登録しているフォルダー（メッセージに一覧が出ます）のどれにもモデルフォルダーがありません。そのうちの1つで上の手順1〜4を行ってください。
- **Model '...' is not available**：ワークフローが指定するモデルフォルダーがここにはインストールされていません（別のマシンで保存された、名前が変わった、削除された）。`model_name`でインストール済みのモデルを選ぶ（メッセージに一覧が出ます）か、足りないモデルをインストールしてから、ワークフローを保存してください。
- **is incomplete ... (missing: [...])** ：モデルフォルダーに5つのファイルがそろっていません。足りないファイルはメッセージに表示されます。ダウンロードして（手順2）、ほかのファイルと同じ場所に置いてください（手順3）。
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**：ファイルが別のバージョンのものか、別のファイルの名前を変えたものか、ダウンロードが途中で切れています。上のリンクから、そのファイルをダウンロードし直してください。
- **is ambiguous**：モデルフォルダー内の2つのサブフォルダーにそれぞれ5つのファイルがある（1つだけ残してください）か、同じ名前のモデルフォルダーが複数の`cosyvoice`モデルフォルダーにあります（1つだけ残すか、どれかの名前を変えてください）。
- **needs the Python package 'onnxruntime'**：[Pythonパッケージ](#python-packages)を参照してください。

モデルは、ComfyUIの通常のメモリ管理に従います。Voice Changerが変換するときにComfyUIの計算デバイスへ移され、ほかのモデルと同じようにオフロードされます。
