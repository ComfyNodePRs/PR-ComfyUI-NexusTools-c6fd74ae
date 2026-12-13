# NexusToolsの設定 {#nexustools-settings}

NexusToolsのグローバル設定は、ComfyUIの**Settings**（左下の歯車）の **🛠️ NexusTools** セクションにあります。これらの設定はComfyUIのユーザープロファイルに保存されます。ワークフローには保存されず、すべてのワークフローに適用されます。一方、ノード1つ1つの設定はそのノードの⚙パネルにあり、ワークフローと一緒に保存されます。[NexusToolsの概要](#doc/guides/overview#settings)を参照してください。

![ComfyUIの設定のNexusToolsセクション：General、Appearance、Notifications、Load Audio、Audio、Drag & Drop、Canvas、Video Frame Extractor、Node Defaults、Factory Reset](asset/help/nexustools_settings_main.webp)

変更はすべて、その場で保存されます。以下で特に断りがない限り、ページの再読み込みやComfyUIの再起動をしなくても、すぐに反映されます。

## General {#general}

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | ヘルプを開くときの言語です。まだ翻訳されていないページは英語で表示されます。次にヘルプウィンドウを開いたときから使われます。ヘルプウィンドウ下部の言語メニューを使うと、言語がすぐに切り替わり、この設定も一緒に変わります。 |

## Appearance {#appearance}

| 設定項目 | デフォルト | 内容 |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | NexusTools共通のインターフェースのアクセントカラーです。ノード設定パネルのSaveボタンとスライダー、選択ツールボックスの⚙と?、一部のノードで選択中のオプションに使われます。ノード固有の色とアクションボタンは、それぞれの色のままです。 |
| **NexusTools Node Header Color** | `0098fd` | NexusToolsノードのタイトルバーの色です。ノード自体に付けた色はそのまま残ります。 |
| **NexusTools Node Body Color** | `1c324d` | NexusToolsノードの本体の色です。ノード自体に付けた色はそのまま残ります。 |
| **Pause Color** | `e56c7b` | NexusToolsのすべてのPause \| Passコントロールで、**Pause**に使う色です。 |
| **Pass Color** | `6a8a00` | NexusToolsのすべてのPause \| Passコントロールで、**Pass**に使う色です。 |
| **Reset Colors to Factory Defaults…** | **Reset…** ボタン | 確認のあと、上の5色をデフォルトに戻します。それ以外は何も変えません。ノード自体に付けた色はそのまま残ります。 |

ここの色はどれも、ノードの⚙パネルにある色見本と同じく、NexusToolsのカラーピッカーを開きます。

- 四角の中をドラッグすると濃淡が、縦のバーをドラッグすると色相が変わります。矢印キーも使えます（Shiftで大きく動きます）。
- HEX欄に `#RRGGBB` の値を入力するか貼り付けます。完全な値だけが反映されます。横のコピーボタンで値をコピーできます。
- **Factory colors**：48色の既製の色で、クリック1回で選べます。
- **My colors**：**+** で現在の色を保存します。保存した色をクリックすると適用され、ポインターを重ねて **×** をクリックすると削除されます。My colorsはすべてのノードとワークフローで共通で、ComfyUIのユーザープロファイルに保存されます。
- リセットボタン（↺）は、その設定自身のデフォルトの色に戻します。**Custom** のノードでは **Global** に戻ります。
- **Escape** で、ピッカーを開いたときの色に戻ります。**×**、**Enter**、または外側のクリックでピッカーを閉じ、色はそのまま残ります。

## Notifications {#notifications}

**Pause notifications**では、**Pause**で止まったNexusToolsノードが、どのようにあなたに知らせるかを決めます。音で知らせる（**Beep**）か、目に見える形で知らせる（**Beep Visual**）かです。同時にオンにできるのは片方だけで、一方をオンにするともう一方はオフになります。デフォルトではどちらもオフです。

| オプション | 値 | デフォルト |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound**（Beep使用時） | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect**（Beep Visual使用時） | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color**（枠線で知らせるエフェクト） | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message**（Center Alert） | テキスト。`{node}`はノード名に置き換わります | `{node} is waiting for your input.` |

- **▶** を押すと、選んだ音を試聴できます。**Custom sound**を選ぶと、WAV、MP3、FLAC、OGGファイルを指定できます。ファイルはComfyUIのユーザーデータ（`NexusTools/sounds/`）に保存され、最長5秒まで再生されます。
- ノードの⚙パネルでは、これらの設定に従う（**Global**）か、そのノード独自の設定にする（**Custom**）かを選べます。
- 変更は次のPauseから反映されます。

## Load Audio {#load-audio}

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Waveform Color** | 色 | `6fb3ff` | **Global**に設定したすべてのLoad Audio、Preview Audio、Save Audioノードの波形の色です。これらのノードは、⚙パネルで独自の色（**Custom**）にすることもできます。 |
| **Reset Waveform Color to Factory Default…** | **Reset…** ボタン | | 確認のあと、**Waveform Color**を`6fb3ff`に戻します。それ以外は何も変えません。独自の色を付けたノードは、その色のままです。 |
| **Default Output Mode** | Standard, Advanced | Standard | **新しく作る**[Load Audio](#doc/nodes/NexusTools_LoadAudio)に表示する出力です。Standardでは`audio`と`filename`、Advancedではすべての出力を表示します。既存のノードは、それぞれのモードのままです。 |

## Audio {#audio}

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | すべての[Mixer](#doc/nodes/NexusTools_Mixer)が、再生時にも実行時にも使うサンプルレートです。ほかのサンプルレートのオーディオはMixerに入る時点で変換され、Mixerの出力はこのサンプルレートになります。96 kHzはCPUとメモリを多く使います。変更するとMixerのリアルタイム再生がやり直しになります。実行には、キューに追加した時点の値が使われます。 |

## Video Frame Extractor {#video-frame-extractor}

[Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor)ノード用の設定です。

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Default Output Directory** | フォルダー | `Output` | Destinationが空のノードが書き出す場所です。`Output`（ComfyUIのoutputフォルダーそのもの）、その中のフォルダー（例：`Output/Frames`、または単に`Frames`）、フルパスのいずれかを指定します。フルパスは、ComfyUIが動作しているコンピューター上からしか受け付けません。書き出すたびに、そこに連番付きのフォルダーが作られます。ノードで設定したDestinationは変更されません。 |

プレビューの色はノードごとの設定で、各ノードの⚙パネルにあります（[プレビューの色](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)を参照）。

## Regions Assembler {#regions-assembler}

[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler)ノード用の設定です。Regions Assemblerは、生成したH3クリップをすべてディスクに保存し、次回以降の実行で再利用できるようにしています。

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | **新しく作る**Regions Assemblerが、生成したクリップを、それを使った最後の実行からどれだけの期間保持するかです。既存のノードは、⚙パネルで設定したそれぞれの**Keep Cache**のままです。期間を過ぎたクリップは、ComfyUIの起動時に削除されます。 |
| **Custom Cache Retention (hours)** | 1〜8760（1年） | 48 | Default Cache Retentionが **Custom…** のときに使う時間数です。 |

Regions Assemblerの**Save as default**は、この2つの設定にも書き込みます。

## Drag & Drop {#drag-drop}

キャンバスの空いている場所にファイルをドロップしたときに作成するものを決めます。ファイルの種類ごとに設定が1つずつあります（**Image**、**Video**、**Audio**）。どれもデフォルトは**Original behavior**で、ComfyUI本来のドロップ動作になります（ワークフローを含むファイルなら、そのワークフローを開きます）。

| 設定項目 | 値 |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- ローダーを選んでいると、ドロップしたファイルごとにノードが1つずつ作られます（画像を複数ドロップすれば、1枚につき1ノード）。ワークフローを含むファイルでも同じです。ワークフローを開きたいときは、**Ctrl**キーを押しながらファイルを**1つだけ**ドロップします。
- インストールされていないローダーは、そのファイルの種類に対応するComfyUI標準のローダーに置き換わります。VHSローダーに、VHSが読めないファイルを渡した場合も同じです（VHSが読めるのは、MP4、WebM、MKVの動画と、MP3、WAV、Oggのオーディオです）。
- 設定はドロップのたびに読み込まれます。

## Canvas {#canvas}

| 設定項目 | 値 | デフォルト | 内容 |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | ComfyUIの選択ツールボックスに、NexusToolsの[Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin)ボタンを表示します。Disabledにするとボタンが消えます。すでにピン留めした項目はそのままで、ComfyUI本来のPin / Unpin（右クリックメニュー）にも影響しません。 |

## Node Defaults {#node-defaults}

新しいNexusToolsノードが最初に使う設定です。ノードの⚙パネルで**Save as default**を押すと書き込まれます。

| 設定項目 | ボタン | 内容 |
| --- | --- | --- |
| **Export node defaults** | **Export…** | JSONファイル`nexustools_node_defaults.json`に保存します。このファイルは、別の環境でインポートできます。 |
| **Import node defaults** | **Import…** | このファイルを読み込みます。最初にファイル全体をチェックし、不正なファイルなら何も変えません。インポートしたデフォルトを使うのは、新しく作るノードだけです。 |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | 確認のあと、保存したノードのデフォルトをすべて消去します。新しいノードは、組み込みの設定から始まるようになります。 |

この3つの操作で、既存のノードやワークフローが変わることはありません。

このファイルには、**Save as default**が書き込むことのあるグローバル設定（**Waveform Color**、**Default Output Mode**、**Default Output Directory**、Regions Assemblerの2つのキャッシュ保持期間の設定）も含まれます。Exportはこれらも保存し、Importはファイルに含まれるものだけを設定して、ほかの設定には触れません。Reset Node Defaultsは、これらをそのままにします。これらを含まない古いファイルも、これまでどおりインポートできます。

## Factory Reset {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…**（**Factory Reset**ボタン）は、確認を求めたあと、次のことを行います。

- このページにあるNexusToolsの**すべての**設定をデフォルトに戻します：General、Appearance、Notifications（カスタムサウンドの名前を含む）、Load Audio、Audio、Video Frame Extractor、Regions Assembler、Drag & Drop、Canvas。
- **Reset Node Defaults**と同じように、保存したノードのデフォルトをすべて消去します。

ワークフロー、既存のノードの設定、サウンドファイル、FXプリセット、ヘルプでお気に入り（★）に登録したページは変わりません。リセットが終わるとメッセージで知らせ、リセットできなかったものがあれば、それを示します。
