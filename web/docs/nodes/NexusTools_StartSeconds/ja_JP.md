# Start Seconds - NexusTools {#start-seconds-nexustools}

Start Secondsは、開始時間を秒単位でボタン、スライダー、数値欄のいずれかで設定し、[Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs)や[Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)に送って、どこから始めるかを決めるノードです。

出力`start_seconds`はただの数値（FLOAT）なので、ほかのFLOAT入力にも使えます。表示モードが**Input**のときは、代わりに`value_in`ソケットから値を受け取れます。値はワークフローと一緒に保存され、そのまま送られます。ノードが何かを計算することはありません。

## 値の設定 {#setting-the-value}

ノードは、⚙パネルで選ぶ3つの**表示モード**のいずれかで値を表示します。

| モード | ノードの表示内容 |
| --- | --- |
| **Buttons**（デフォルト） | プリセットボタン（初期値：0、1、2、5、10、20 s）と数値欄。現在の値のボタンが強調表示されます。 |
| **Slider** | スライダーと数値欄。 |
| **Input** | 数値欄だけ。`value_in`ソケットが有効になります（下記参照）。 |

どのモードでも、欄に値を入力するか、欄の中で**Arrow Up** / **Arrow Down**を押して**Step**ずつ値を動かせます（リンクが出力を決めている間は除きます）。値が⚙パネルの**Min**（デフォルトは0 s）を下回ることはなく、上限は[後述](#when-it-feeds-a-load-audio-or-a-load-video)のファイルの長さを除いてありません。値はマイクロ秒単位まで保持されます。

![ButtonsモードのStart Seconds：プリセットボタンと数値欄](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![SliderモードのStart Seconds](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![InputモードのStart Seconds：数値欄だけ](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## value_inソケット {#the-value-in-socket}

ノードには入力ソケットが1つ、`value_in`（FLOAT）があり、どのモードでも表示されます。

- **Input**モード：`value_in`に接続した値がそのまま出力になります。欄は読み取り専用になってその値を表示します。ワークフローを実行するまで値がわからない場合は、空欄のまま**at run**と表示されます。何も接続していなければ、数値欄の値が使われます。
- **Buttons**モードと**Slider**モード：ソケットは**無効**で、ラベルにもそう表示されます。新しい接続はメッセージとともに拒否されます。Inputモードで作ったリンクはモードを切り替えても残り、切断されることはありませんが、無視されます。ノードは自分の値を出力し、リンクの先のノードはそのためには実行されません。

次の2つのリンクは常に拒否されます。[Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)からのリンク（開始時間と長さの取り違え）と、ループになるリンク（このノードが、直接または間接的に、自分が読み取るノードに値を送る場合）です。Start Secondsが別のStart Secondsを読み取るのはかまいません。

InputモードのノードからLoad AudioやLoad Videoに値を送っている場合、接続した値が実行前にわかるとき（別のSecondsノード、Primitive Float）は、ローダーがその値でプレビューします。そうでなければ、選択範囲は実行時に決まると表示します。そのローダーで別のファイルを選んでも、`value_in`から値を受け取っているノードは変わりません。

**以前のワークフロー。** `value_in`ができる前は、ノードの非表示の値にリンクを接続できました。そのリンクがDuration Secondsでもループの一部でもないFLOATから来ていれば、`value_in`に移され、ノードはInputモードに切り替わります。実行結果は変わりません。それ以外のこうしたリンクは元の場所に残って出力を決め続け、ワークフローを開いたときにそのノード名を示すメッセージが表示されます。リンクを削除してから、Inputモードで`value_in`に接続し直してください。

## Load AudioまたはLoad Videoに値を送るとき {#when-it-feeds-a-load-audio-or-a-load-video}

ノードがLoad AudioまたはLoad Videoの`start_seconds`入力に（直接、またはRerouteを経由して）接続され、ファイルの長さがわかっている場合は、その長さがノードの範囲になります（複数のローダーに送っている場合は最も短いもの）。

- スライダーはその長さで終わります
- それを超えるプリセットボタンは使えなくなります
- 欄の値はその長さを超えられません（`value_in`で受け取った値はそのまま渡されます）
- ファイルより長い保存済みの値は、ファイルの長さとして表示・出力されますが、保存済みの値そのものは残るので、もっと長いファイルにすれば元の値に戻ります

値を送っている先のLoad AudioやLoad Videoで別のファイルを選ぶと、ノードは0に戻ります。ただし、ほかのこうしたローダーにも値を送っている場合はそのままです。ワークフローを開いても値は変わりません。

Start Secondsを接続できるのは、Load AudioまたはLoad Videoの`start_seconds`入力だけです。`duration_seconds`へのリンクは拒否されます（そこには[Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)を使ってください）。

## 設定 {#settings}

⚙パネルには、このノード自身の設定があります。

- **Display mode**：Buttons、Slider、Input。すぐに反映されます。
- **Button color**：選択中のプリセットボタンの色、または**Use NexusTools default**（*Settings > NexusTools > Appearance*の**NexusTools Default Color**に、リアルタイムで追従）。すぐに反映されます。
- **Slider**：**Min**、**Max**（初期値は0〜20 s）と**Step**（初期値は0.1 s）。Maxが使われるのは、Load Audio / Load Videoのファイルの長さがわかっていない間だけです。
- **Preset buttons**：ボタンの値の一覧で、並び順は自由です。**Add**でノードの現在の値を追加します。各行は上下に移動したり、削除したりできます。

**Save**はパネルの内容をこのノードに適用します。**Save as default**はさらに、これらの設定をすべての新しいStart Secondsノードの最初の設定にします。**Reset**は保存したデフォルトを、**Factory reset**は初期設定を表示します。どちらも表示モードとボタンの色はそのままで、保存するまで何も変わりません。MaxはMinより大きく、Stepは0より大きくなければなりません。そうでない場合はパネルにその旨が表示され、保存されません。

![Start SecondsのSettingsパネル：Display mode、Button color、Slider、Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
