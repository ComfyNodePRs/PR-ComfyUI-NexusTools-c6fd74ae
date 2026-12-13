# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

Video Frame Extractorは、動画の**元のソース**のフレームをPNGファイルとして保存するノードです。最初か最後のフレーム、再生ヘッド位置のフレーム、範囲、全フレームのいずれかを、動画全体から、または[Load Video](#doc/nodes/NexusTools_LoadVideo)で描いたリージョンから書き出せます。

レタッチ用の画像、サムネイル、[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)用のLast Frame画像など、最高画質の静止画を取り出すのに使います。**Extract**ボタンを押すと、Queue Promptなしですぐに書き出しが始まります。フレームは1枚ずつデコードされるので、長い書き出しでもメモリはあまり使いません。このノードには**出力がなく**（IMAGEも、メモリ上のフレームのバッチもありません）、ワークフローの実行時には何もしません。

![RegionsタブのVideo Frame Extractor：2つのリージョン、そのオプションとプレビュー、Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## 接続 {#connections}

| ソケット | 内容 |
| --- | --- |
| `video` | Load Videoの`video`出力。 |
| `video_frames` | Load Videoの`video_frames`出力。 |
| `region_plan` | Load Videoの`region_plan`出力。**Regions**タブに必要です。 |

ソケットがノードに伝えるのは**どのLoad Videoに従うか**だけです。フレームがソケットを通ることはなく、`generate_video_frames`も必要ありません。**Video**タブならソケットは1つで足り、**Regions**タブには`region_plan`が必要です。接続するソケットはすべて同じLoad Videoから来ている必要があり、そうでない場合はExtractが無効のままになり、その横の行に直すべきソケットが表示されます。

ノードは実行しなくても、そのLoad Videoのファイル、フレームレート、再生ヘッド、リージョンに**リアルタイムで**追従します。Destinationの下の行には、ファイル、フレーム数、フレームレート、長さが表示されます。ファイルを変える、再生ヘッドを動かす、リージョンを描くといった操作はすぐにノードに反映され、Load Videoに何かが書き戻されることはありません。

## Videoタブ {#video-tab}

**ソースファイル全体**から書き出します。フレーム1はファイルの最初のフレームです。リージョンは必要ありません。**FULL**、**TRIM**、**MERGE**、**Video Black**、`force_fps`、`max_frames`、`skip_first_frames`、リサイズ、反転はすべて無視されます。各PNGは、ファイルに記録されているままのフレームを、ファイル本来のサイズで保存したものです。

## Regionsタブ {#regions-tab}

Load Videoで描いたリージョンごとに、枠で囲んだセクションを時間順に表示します（**Region 1**、**Region 2**…）。各セクションには元のフレームと長さが示されます。接しているリージョンは、Load Videoと同じく1つとして数えます。Videoタブと同じく、このタブも元のソースのフレームを読み込むので、FULL、TRIM、MERGE、Video Blackはここでは何も変えません。

各リージョンには**専用の**オプション、Range、プレビュー、Extractボタン、書き出し履歴があり、Extractを押すとそのリージョンだけが書き出されます。

**Range**はリージョンの中で数えますが、**ファイル名とキャプションは常に元のフレーム番号を示します**。元のフレーム57〜92（36フレーム）のリージョンの場合：

| Rangeの欄 | 元のフレーム | ファイル |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### リージョンが変わったとき {#when-a-region-changes}

| Load Video側 | このノード側 |
| --- | --- |
| リージョンを動かす、または長さを変える | オプションはそのまま残ります。First、Last、Rangeは別の元のフレームを指すようになり、プレビューも追従し、次の書き出しのフォルダー名には新しいフレーム番号が入ります。 |
| リージョンがほかのリージョンの前後に移る | リージョンは時間順に番号が振り直されますが、オプションは元のリージョンに付いたままです。次回からのフォルダーとファイルには新しい番号が使われます。 |
| リージョンがRangeのStart Frameより短くなる | このリージョンではRangeから何も書き出されません。ほかのオプションでフレームが指定されていない場合は、Extractの横の行にその旨が表示されます。 |
| リージョンを描く | 何もチェックされていない状態で始まります。 |
| リージョンを削除する | そのセクションは消えますが、ほかのリージョンのオプションはそのままです。元に戻すと、選択内容ごと復元されます。 |

実行中の書き出しや、すでに書き込まれたファイルが影響を受けることはありません。書き出しには、Extractをクリックした時点でノードに表示されていた内容が使われます。

## 抽出オプション {#extraction-options}

オプションは自由に組み合わせてチェックでき、チェックしたものがまとめて1回の書き出しになります。

| オプション | 書き出す内容 | 例 |
| --- | --- | --- |
| **First Frame** | 動画またはリージョンの最初のフレーム。 | ショットのきれいな出だしを、開始画像として使う。 |
| **Last Frame** | 動画またはリージョンの最後のフレーム。 | クリップの終わりから続きを作る。 |
| **All Frames** | 動画またはリージョンの全フレーム。 | 36フレームのリージョンなら36枚のPNG。 |
| **Range** | **Start Frame**から**End Frame**までのフレーム（両端を含む）。 | Start Frame 10、End Frame 12なら3枚のPNG。 |
| **Playhead** | Extractをクリックした時点の、Load Videoの再生ヘッド位置のフレーム。 | 欲しい絵ぴったりで一時停止してからExtract。 |

Rangeの欄では、欄にフォーカスがある間、 **↑** / **↓** またはマウスホイールで1フレームずつ、**Shift**と矢印キーで10フレームずつ動きます。入力した数値は**Enter**を押すか、欄から離れたときに確定します。値は1からフレーム数までに収まり、End FrameがStart Frameより前になることはありません。

**RegionsタブのPlayhead**：このオプションがフレームを書き出すのは、再生ヘッドの現在の元のフレームを含むリージョンだけです。ほかのリージョンのセクションには**Playhead (frame N) is outside this region**と表示されますが、そのリージョンのほかのオプションは書き出されます。

2つのオプションで選ばれたフレームは、オプションごとに1つずつ、計2つのファイルになります。デコードは1回だけです。

## プレビュー {#previews}

**First**、**Last**、Rangeの**Start**と**End**、**Playhead**には、それぞれサムネイルが元のフレーム番号付きで表示されます（例：`Start · 59`）。**All Frames**にはサムネイルがなく、フレーム数だけが表示されます。

サムネイルは160 × 90 pxの16:9の枠に収まり、縦横比の違う動画は比率を保ったまま周囲に帯が付きます。新しいノードの幅720 pxでは1行に4つ収まり、5つ目は次の行に回ります（ノードを広げれば並びます）。狭い幅で保存されたノードはその幅のままなので、早めに折り返します。

プレビューが書き出しに影響することはありません。各PNGは、ソースからフルサイズで書き込まれます。

## Destination {#destination}

**Destination**はノードの上部にあり、このノードだけの設定です。空のときは**Default Output Directory**が使われ、欄にグレーで表示されます。その初期値は`Output`です。次の書き出し先は、Extractの横の行に表示されます。

| 入力内容 | 書き出し先 |
| --- | --- |
| `Output` | ComfyUIのoutputフォルダーそのもの。 |
| `Output/Frames`または`Frames` | その中の`Frames`フォルダー。なければ作られます。 |
| `D:/Frames` | そのフォルダー。フルパスは、ComfyUIが動いているコンピューターからだけ受け付けます。 |
| `\\server\share\frames` | そのネットワークフォルダー（UNC）。同じ条件で、Windowsからアクセスできれば使えます。 |

**Browse…** は、ブラウザーを表示しているコンピューターではなく、**ComfyUIが動いているコンピューター上で**、Windowsのフォルダー選択ダイアログを現在の書き出し先で開きます。ComfyUIのoutputフォルダー内のフォルダーは`Output/...`、それ以外はフルパスで入力されます。ダイアログを閉じても何も変わりません。ダイアログがほかのウィンドウの後ろに隠れたときは、もう一度 **Browse…** をクリックすると前面に出てきます。

### フォルダーとファイル名 {#folders-and-file-names}

書き出しのたびに、書き出し先に**専用の新しいフォルダー**が作られます。ファイル名は動画の名前で始まり、リージョン（ある場合）、オプション、元のフレーム番号が続きます。

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005`は、Load Videoのファイル名から拡張子を除いたものです。アクセント付きの文字やスペースはそのまま残り、Windowsが受け付けない文字だけが`_`になります。
- `VIDEO`はVideoタブを表します。`REGION_01_0057-0092`はRegion 1と、その最初と最後の元のフレームです。
- `R01`はリージョンの番号です。オプションは`first`、`last`、`all`、`range`、`playhead`です。
- フレーム番号は1から始まり、最低4桁です。10,000フレーム以上の動画では桁が増えます。

**もう一度Extractしても、何も上書きされません**。フォルダー名の最後の番号（counter）は、未完了の書き出しのものも含めた既存の最大値に1を足したもので、欠番が埋められることはありません。番号が最大のフォルダーを削除すると、その番号はまた使えるようになります。

## 進行状況、履歴、Cancel {#progress-history-and-cancel}

実行中の書き出しは、そのExtractボタンの下に進行状況を表示します（例：**Exporting 12 / 100 PNG**）。フォルダー、プログレスバー、**Cancel**も表示されます。複数の書き出しを同時に実行でき、そのまま作業も続けられます。プレビューはリアルタイムのままで、何を変えても実行中の書き出しには影響しません。各Extractには直近3回の書き出しが一覧表示されます。この履歴は開いているページのもので、再読み込みすると消えますが、実行中の書き出しは止まりません。

**Cancel**はその書き出しを止めます。ComfyUIのキューのキャンセルボタンでは止まりません。すでに書き込まれたPNGは残り、フォルダー名の末尾に`_incomplete`が付きます（例：`RG_00005_VIDEO_0003_incomplete`）。何も書き込まれていなければ、フォルダーは削除されます。ディスクがいっぱいになったなどで失敗した書き出しも同じように扱われ、エラーが表示されます。

### 長い動画 {#long-videos}

- 書き出しの長さにかかわらず、メモリ使用量はほぼ一定です。フレームは1枚ずつデコードされ、書き込まれます。
- **ディスクの空き容量は事前に確認されません。** PNGはロスレスで、サイズは解像度と絵柄によって変わるので、まずRangeで試して1フレームあたりのサイズを見積もってください。
- **All Frames**はフレームごとに1ファイルを作ります。30 fpsで1時間なら、1つのフォルダーに108,000枚のPNGができます。このようなフォルダーを開くと重くなるアプリケーションもあります。

## 設定 {#settings}

ノードの **⚙** で**Video Frame Extractor Settings**が開き、このノードのDestinationと[プレビューの色](#preview-colors)の下書きが表示されます。保存するまで何も保存されませんが、色は変更中もノードに表示されます。

| コントロール | 動作 |
| --- | --- |
| **Browse…** | 選んだフォルダーを下書きに入れます。保存はしません。 |
| **Reset** | 下書きのDestinationを空にし（保存すると、ノードは再びDefault Output Directoryに従います）、新しいノードの最初の色を入れます。 |
| **Factory reset** | 下書きに`Output`と色の初期値を入れます。ほかは何も変わりません。 |
| **Save** | 下書きを**このノード**（Destinationと色）に書き込みます。元に戻す操作1回分になります。 |
| **Save as default** | 同じことをしたうえで、下書きの色を**新しい**ノードすべての最初の色にし、そのDestinationを**Default Output Directory**にします。Destinationが空なら、そのデフォルトは変わりません。 |
| **×**、**Escape**、パネルの外でのクリックまたはホイール | パネルを閉じます。下書きは破棄され、ノードは自分の色の表示に戻ります。 |

Default Output Directoryは、*Settings > NexusTools > Video Frame Extractor*にもあります。変更すると、Destinationが**空の**ノードすべてにすぐ反映されます。ノードに設定したDestinationは、**Save as default**が今のノードに書き込んだものも含めて、**上書きされることはありません**。そのノードは、後でデフォルトが変わってもその値を保ちます。

## プレビューの色 {#preview-colors}

ノードの⚙パネルの**Preview Colors**セクションにある5つの色は、オプションのラベルとサムネイルのキャプションに色を付けます。画像そのものには色を付けません。

| 色 | デフォルト | 色が付く対象 |
| --- | --- | --- |
| **First Frame** | `3fcfae` | First Frameのラベルとキャプション。 |
| **Last Frame** | `f2a541` | Last Frameのラベルとキャプション。 |
| **Playhead** | `62c9f2` | Playheadのラベルとキャプション。 |
| **Range Start** | `b9a3f5` | Rangeのラベルと、Startのキャプション。 |
| **Range End** | `b9a3f5` | RangeのEndのキャプション。 |

色はノードごとに持ちます。新しいノードは**Save as default**で保存した色で始まり、その色は*Export node defaults*と*Import node defaults*（*Settings > NexusTools > Node Defaults*）で持ち運べます。この色を変えても、既存のノードは変わりません。色がパネルに移る前に保存されたノードは、表示されていた色をそのまま保ちます。

![Video Frame Extractor Settingsパネル：DestinationとPreview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## 例 {#examples}

**動画の1フレーム**：Load Videoの`video`を接続し、Load Videoの再生ヘッドを欲しい絵に合わせ、Videoタブで**Playhead**をチェックして、**Extract**をクリックします。

**リージョンの最初と最後**：Load Videoでリージョンを描き、`region_plan`を接続します。**Regions**タブのそのリージョンのセクションで**First Frame**と**Last Frame**をチェックし、そのセクションの**Extract**をクリックします。

**1つのリージョンのRange**：そのリージョンのセクションで**Range**をチェックし、Start FrameとEnd Frameをリージョンの先頭から数えて設定します。サムネイルとファイル名には元のフレーム番号が表示されます。

**動画の全フレーム**：Videoタブで**All Frames**をチェックし、書き出し先のディスクに空きがあることを確かめてから、**Extract**をクリックします。

**ComfyUIの外で編集したフレーム**：フレームを書き出し、画像編集ソフトでPNGを編集してから、ComfyUIのLoad Imageノードで読み込みます。たとえば、そのノードを[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)のリージョンの**First Frame**または**Last Frame**ソケットに接続し、**External**を選びます。

## 制限事項とトラブルシューティング {#limitations-and-troubleshooting}

- 動画は、Load Videoが使うとおり、ComfyUIのinputフォルダーにある必要があります。可変フレームレートの動画ファイルにも対応しており、フレームはタイムスタンプで見つけます。
- **Browse…** はWindows専用です。別のコンピューターからの場合や、ComfyUIをWindowsサービスとして動かしている場合は使えません。その場合はDestinationにフォルダーを入力してください。
- 別のコンピューターからは、DestinationにはComfyUIのoutputフォルダー内しか指定できません。
- 書き出し中にComfyUI自体が終了した場合、フォルダーにはすでに書き込まれたPNGが残り、名前に`_incomplete`は付きません。

| メッセージ | 対処 |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | ソケットをLoad Videoに接続します。 |
| **The Load Video shows no file** | Load Videoで動画を選びます。 |
| `<file>: not found` | ファイルがComfyUIのinputフォルダーからなくなっています。Load Videoで選び直してください。 |
| **Regions tab unavailable: connect region_plan from the Load Video** | 同じLoad Videoから`region_plan`を接続します。 |
| **No region is drawn on the Load Video** | リージョンを描くか、Videoタブを使います。 |
| **... does not come from the Load Video #N the frames come from** | 表示されたソケットをすべて同じLoad Videoに接続します。 |
| **Check what to export** | オプションを1つ以上チェックします。 |
| **The playhead is outside this region** | 再生ヘッドをリージョン内に動かすか、別のオプションをチェックします。 |
| **Range starts after the region's N frames** | Start Frameを下げます。 |
| **... changed on disk after the node read it** | ファイルが置き換えられています。プレビューに再び表示されるのを待ってから、Extractをクリックします。 |
| **... is accepted only from the computer ComfyUI runs on** | ComfyUIのoutputフォルダー内のフォルダーを使うか、そのコンピューターで作業します。 |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Destinationのフォルダーを直します。 |
| **... cannot be used** | フォルダーを作れないか、書き込めません。パス、権限、ディスクを確認してください。 |
