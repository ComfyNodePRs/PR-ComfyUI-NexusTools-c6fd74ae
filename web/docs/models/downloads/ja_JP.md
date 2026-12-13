# モデルのダウンロードとインストール {#model-downloads-installation}

NexusToolsで使えるモデルファイルを、ダウンロードリンクと置き場所とあわせてすべてまとめました。各ファイルをご自身でダウンロードし、ComfyUIフォルダーの中の、ツリーに示したとおりの場所に置いてください。ノードが何かをダウンロードしたり、インストールしたりすることはありません。Windowsでは、オプションの[NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows)に任せることもできます。

必要なのは、使うノードのモデルだけです。[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization)にはMel-Band RoFormerとダイアライゼーションモデル1つ、[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)にはFun-CosyVoice3が必要です。

## Mel-Band RoFormer {#mel-band-roformer}

**ダウンロード：** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**インストール：**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**ダウンロード：** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**インストール：**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**ダウンロード：**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**インストール：** `.tar.bz2`アーカイブを`diarization/`の中に展開します。`model.onnx`の入った`sherpa-onnx-pyannote-segmentation-3-0/`フォルダーができます。もう1つの`.onnx`ファイルは、そのフォルダーと同じ階層に置いてください。

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**ダウンロード：** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**インストール：**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**ダウンロード：** 追加のファイルはありません。[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base)の2つのファイルを、そこに示したとおりにインストールして使います。一度インストールすれば、両方のモデルで使えます。

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**ダウンロード：** 次の5つのファイルです（Hugging Faceのリビジョン`29e01c4`、合計約2.4 GB。モデルのほかのファイルは使いません）：[cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml)、[flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt)、[hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt)、[speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx)、[campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**インストール：**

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

5つのファイル名は変えないでください。フォルダー名は`Fun-CosyVoice3-0.5B-2512`をおすすめします。手順、エラー、必要な`onnxruntime`パッケージについては、[Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader)を参照してください。

このフォルダーは`ComfyUI/models/`の代わりに、`extra_model_paths.yaml`の`cosyvoice`フォルダーに置いてもかまいません。名前は自由です。`Fun-CosyVoice3-0.5B`や`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`も、この5つのファイルが入っていれば同じモデルです。リポジトリ全体のコピー（約9.7 GB）でも動作し、読み込まれるのはこの5つのファイルだけです。

## NexusTools Setup & Model Manager（Windows） {#nexustools-setup-model-manager-windows}

これらのモデルのインストール・確認・削除、NVIDIA GPU向けONNX Runtimeのチェックと修復、そのバックアップの復元を行う、オプションのWindowsウィンドウです。確認なしに何かを変更することはありません。行うことはすべて、上記のとおり手作業でも行えます。ウィンドウは英語表示のため、ボタン名はウィンドウの表示どおりに記載しています。

**始める前に：** NexusToolsとそのPython依存パッケージ（`requirements.txt`）が、すでにインストールされている必要があります。Setupはこれらも、`torch`や`torchaudio`もインストールしません。

**起動方法：** ComfyUIを閉じてから、NexusToolsの`NexusTools-Setup`フォルダー（`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`）にある`NexusTools-Setup.bat`を、その場所でダブルクリックします。コピーやインストールは不要です。現在のフォルダーに関係なく、自分を含むComfyUIインストールに対して動作し、別のインストールを探すことはありません。対象は、Windowsポータブル版（`ComfyUI`フォルダーの隣に`python_embeded`）または標準インストール（`ComfyUI\venv`または`ComfyUI\.venv`）です。これらのPython環境が見つからない、または複数ある場合は、理由を説明し、推測はしません。管理者権限は不要で、システム設定も変更しません。ComfyUI Desktopには対応していません。ファイルを手作業でインストールしてください（いつでも可能です）。

| セクション | 表示内容と機能 |
| --- | --- |
| **Overview** | ウィンドウを開いたときに確認したインストールの状態（読み取りのみ）：ComfyUIとPython、GPUとドライバー、PyTorch / CUDA、ONNX Runtime、モデル、モデルフォルダー、バックアップ。**Run the diagnostics again**で再確認します。 |
| **Models** | モデルグループ：Mel-Band RoFormer、SortFormer v2.1（A）、Sherpa / ERes2Net Fixed Centroids（B / D。ファイルを共有するため1グループ）、Nemotron-3 Diarization（C）、Fun-CosyVoice3。それぞれ*Installed*、*Missing*、*Incomplete*のいずれかで、場所とサイズも表示されます。グループを選び、**Install selected**または**Remove selected**をクリックします。 |
| **ONNX Runtime** | ONNX Runtimeの[チェックとオプションの修復](#onnx-runtime-check-windows)、およびComfyUI-Managerでの保護。 |
| **Paths** | ComfyUIが`audio_separation`、`diarization`、`cosyvoice`に使うモデルフォルダー（検索順）と、`extra_model_paths.yaml`。 |
| **Backups** | ONNX Runtimeのバックアップと、有効なバックアップの**Restore…**（[バックアップとロールバック](#backup-and-rollback)を参照）。 |

**Show log**には、すべてのチェックと変更の記録が各ファイルのパス付きで残ります。**Copy all**でコピーできます。

### モデルのインストール {#installing-models}

- 各ファイルは、正確なサイズとSHA-256で、サポート対象のファイルと照合されます。BとDのセグメンテーション用`model.onnx`には公開されたチェックサムがないため、存在することだけが報告されます。
- 各ファイルは、特定のリビジョンまたはリリースに固定された上記のリンクから`<名前>.part`としてダウンロードされ、確認されてから名前が変更されます。**Cancel**しても`.part`は残り、次回のインストールで再開されます。
- 有効なファイルを再ダウンロードすることはありません。無効なファイルを置き換えることもありません。先にご自身で移動または削除してください。既存のモデルを移動することはありません。
- Fun-CosyVoice3はVoice Changer Model Loader自身のルールで確認されるため、別のフォルダー名（`FunAudioLLM--Fun-CosyVoice3-0.5B-2512`、`snapshots/<リビジョン>/`構成など）も有効です。ダウンロード先は`Fun-CosyVoice3-0.5B-2512`です。

### 外部モデルフォルダー {#external-model-folders}

モデルは、別のドライブなど`ComfyUI\models\`の外に置くこともできます。ComfyUIは`ComfyUI\extra_model_paths.yaml`を通じてそれらを見つけ、NexusToolsのローダーはそこに登録された`audio_separation`、`diarization`、`cosyvoice`フォルダーを、ComfyUIの順序で使います：まず`is_default: true`のセクション、次にファイル内の順のその他のセクション、最後に`ComfyUI\models\`。ファイルがある最初のフォルダーが使われます。Setupは、ダウンロードを提案する前にそのすべてを確認します。

**インストール：**

- **`extra_model_paths.yaml`がない場合：** モデルは確認なしで`ComfyUI\models\…`に直接入ります。ファイルは作成されません。
- **`extra_model_paths.yaml`がある場合：** 1つのダイアログに、それぞれ正確なフォルダー付きで2つの選択肢が表示されます：**Install in the external models directory**（ファイルの`base_path`、またはすでに登録されているフォルダー）と**Install in the default ComfyUI models directory**。外部フォルダーが複数あれば、それぞれが提示されます。使えない選択肢は理由付きでグレー表示されます。読み込めないファイルはエラーとともにインストールを止めます。モデルが黙って別の場所に入ることはありません。
- **外部フォルダーを選ぶ**と、2回目の確認なしに、ComfyUIがまだ知らないものも登録されます。登録するのは、選んだモデルに必要なモデルタイプだけです。**Details**に、先に正確な行が表示されます。例：

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- 既存の登録は再利用され、二重に追加されることはありません。行は`nexustools`セクション（ファイル末尾の新しいセクション、またはSetupが以前に作ったセクション）に入り、ご自身のセクションが編集されることはありません。作成されるのは必要なモデルタイプのフォルダーだけです。デフォルトフォルダーを選んだ場合、ファイルは変更されません。
- ファイルはまず`backup\NexusTools\configuration\<日時>\`に保存されます。残りの部分はバイト単位でそのまま保たれ（コメント、書式、エンコーディング、改行コード）、新しいファイルは確認されてから一度に古いファイルを置き換えます。その間にファイルが変更されていた場合は何も書き込みません。
- その後ComfyUIを再起動してください。ComfyUIは起動時にしか`extra_model_paths.yaml`を読み込みません（Rキーでは不十分です）。

**削除：** 確認画面には、各ファイルとそのサイズ、続いて各外部フォルダーがどうなるかが表示されます：

- **空になる場合：** フォルダーが削除され、`nexustools`セクションのその行も削除されます（セクションが空になればセクション自体も）。
- **ほかのファイル**、または**ほかのNexusToolsモデル**が残る場合：選んだファイルだけが削除され、フォルダーとその行は残ります。
- ベースフォルダー自体、リンクとジャンクション、ご自身のセクションに登録されたフォルダーが削除されることはありません。フォルダーは空になってから削除され、中身ごと削除されることはありません。

削除は元に戻せません（ごみ箱は使いません）。ComfyUIのコマンドラインで指定したフォルダー（`--extra-model-paths-config`、`--base-directory`）は認識されません。ポータブル版では、起動スクリプトがそれらを使っているとSetupが警告します。

### ONNX Runtimeのチェック（Windows） {#onnx-runtime-check-windows}

**ONNX Runtime**セクションは、ComfyUIのPythonを使い、小さな組み込みモデルで、ONNX RuntimeがNVIDIA GPUで実際に動作するかをテストします。プロバイダーの一覧を読むだけではありません。その一覧は、CUDAのファイルを読み込めない場合でもCUDAを表示するからです。

- すべて正常、またはNVIDIA GPUがない場合：その旨を表示します。ONNX Runtimeはそのままです。
- 問題が見つかった場合（ONNX Runtimeが未インストール、CPU専用・OpenVINO・DirectMLのビルド、互いに上書きし合う複数のビルド、別のCUDAバージョン用のビルド）：Setupが原因を説明し、別のビルドを要求するカスタムノードを一覧表示して、**Repair ONNX Runtime**（または**Install ONNX Runtime**）を提案します。
- PyTorchを読み込めない、またはお使いのCUDAバージョン用のテスト済みビルドがない場合：チェックが理由を説明し、修復は提案しません。

修復は、確認した場合にのみ行われます：

1. ComfyUIを閉じるよう求めます。このPython環境を使っているプログラムがある間は待ち、何かを削除またはインストールする直前にもう一度確認します。別のWindowsユーザーや管理者として起動されたComfyUIは検出できないため、ご自身で閉じてください。
2. ONNX Runtimeのすべてのファイルとそのパッケージ記録を`backup\NexusTools\onnxruntime\<日時>\`にコピーし、各コピーを元のファイルと照合し（SHA-256）、その隣に`ROLLBACK.bat`と`manifest.json`を書き出します。バックアップに失敗した場合は何も変更しません。
3. ONNX Runtimeのすべてのビルドを削除し、PyTorchのCUDAバージョンに合った`onnxruntime-gpu`ビルド（下の表）を`--no-deps`でインストールします。ほかのパッケージをインストール、更新、削除することはありません。
4. GPUテストを再実行します。インストールまたはテストに失敗した場合は、自動的に以前の状態に戻し、それを確認します。

Python環境を変更している間は、修復をキャンセルできず、ウィンドウも閉じられません。

| PyTorch | インストールされるビルド | 状態 |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | テスト済み |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | CUDA 12環境ではまだテストされていません。GPUテストと自動復元は同様に行われます |
| その他 | なし：修復は提案されません | |

修復ではPyPIから約160～230 MBをダウンロードします。パッケージはハッシュで固定されておらず、pipはパッケージインデックスを信頼します。

### バックアップとロールバック {#backup-and-rollback}

修復ごとに、インストールフォルダーの`backup\NexusTools\onnxruntime\`に専用のバックアップフォルダーが作られます（ポータブル版は`python_embeded`の隣、標準インストールは`ComfyUI`フォルダー内）。修復前の状態に戻すには、ComfyUIを閉じ、**Backups**セクションの**Restore…**を使います。現在のONNX Runtimeを削除し、保存したファイルを戻して、それぞれを`manifest.json`と照合します。そのフォルダーの`ROLLBACK.bat`をダブルクリックしても同じことができます。

修復後にONNX Runtimeが変更された場合（別のインストーラーやカスタムノードによるものなど）、またはバックアップフォルダーが別の場所や別のインストールにコピー・移動された場合、復元は何も変更せずに拒否されます。そのまま実行すると修復以上のものを元に戻したり、別のインストールに作用したりするためです。使えるバックアップフォルダーがない場合の手動修復：ComfyUIを閉じ、ComfyUIを実行しているPythonで`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`を実行してから、`python -m pip install --no-deps onnxruntime-gpu==<表のバージョン>`を実行します。

以前のコンソール版ダウンローダーが作ったバックアップは`ComfyUI\models\_nexustools_onnxruntime_backup\`に残ります。**Backups**セクションに表示され、移動も変更もされません。バックアップが自動で削除されることはありません。不要になったフォルダーはご自身で削除してください。

### ComfyUI-Managerでの保護（オプション） {#protection-in-comfyui-manager-optional}

修復に成功した後、Setupは`onnxruntime`、`onnxruntime-openvino`、`onnxruntime-directml`を、見つかった各ManagerフォルダーにあるComfyUI-Managerの`pip_blacklist.list`に追加できます。これにより、Managerがほかのカスタムノードと一緒にそれらを再インストールしなくなります。先に行が表示され、既存の行はそのまま、不足している行だけが追加されます。制限事項：

- このファイルを読むのは、ComfyUI-Manager（そのウィンドウと`cm-cli`）によるインストールだけです。手動の`pip`や`uv`コマンド、カスタムノードの`install.py`、その他のインストーラーはこれを無視します。
- Pythonパッケージフォルダー内のコピー（`comfyui_manager`）は、ComfyUI-Managerの更新や再インストールで削除されます。確認するにはSetupを再度開いてください。
- OpenVINOやDirectMLによる高速化が必要なノードは、CPUで動作するようになります。
- 元に戻すには、それらの行を削除します。

### 制限事項 {#limits}

- Windows 10（1803以降）と11、ポータブル版または標準インストール。ComfyUI Desktop、Linux、macOSでは、ファイルを手作業でインストールしてください。
- PowerShellの実行ポリシーを強制するグループポリシーがあると、ウィンドウが開きません。

---

`extra_model_paths.yaml`で指定した`diarization`、`audio_separation`、`cosyvoice`フォルダーも使えます。このファイルを編集したら、ComfyUIを再起動してください。ライセンス、Pythonパッケージ、トラブルシューティングについては、[Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)、[SortFormer v2.1](#doc/models/sortformer_v2_1)、[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)、[Nemotron-3 Diarization](#doc/models/nemotron3_diarization)、[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)を参照してください。
