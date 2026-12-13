# Duration Seconds - NexusTools {#duration-seconds-nexustools}

Duration Secondsは、長さを秒単位でボタン、スライダー、数値欄のいずれかで設定し、[Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs)や[Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs)に送って、どれだけの長さを使うかを決めるノードです。

出力`duration_seconds`はただの数値（FLOAT）なので、ほかのFLOAT入力にも使えます。動作は[Start Seconds](#doc/nodes/NexusTools_StartSeconds)とまったく同じで、デフォルトだけが違います。

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| デフォルト値 | 0 s | 5 s |
| プリセットボタンの初期値 | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| スライダーのMin / Max / Stepの初期値 | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![ButtonsモードのDuration Seconds](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![SliderモードのDuration Seconds](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![InputモードのDuration Seconds](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

それ以外はすべて、Start Secondsのページの説明どおりに動作します。

- 3つの[表示モード](#doc/nodes/NexusTools_StartSeconds#setting-the-value)（Buttons、Slider、Input）、数値欄、Arrow Up / Arrow Down
- [value_inソケット](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket)：有効なのはInputモードのときだけです。Start Secondsからのリンク（開始時間と長さの取り違え）や、ループになるリンクは拒否されます
- [Load Audio / Load Videoの上限](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video)：ファイルの長さがわかっているローダーに接続すると、ノードはその長さを超えられません。それより長い保存済みの値は、ファイルの長さとして出力されますが、値そのものは残ります。そのローダーで別のファイルを選ぶと、ノードは新しいファイルの全長に設定されます（ほかのローダーにも値を送っている場合を除きます）
- [⚙パネル](#doc/nodes/NexusTools_StartSeconds#settings)（**Save as default**を含む）。デフォルトはノードの種類ごとに別々で、Duration Secondsのデフォルトを保存しても、Start Secondsのデフォルトは変わりません

Duration Secondsを接続できるのは、Load AudioまたはLoad Videoの`duration_seconds`入力だけです。`start_seconds`へのリンクは拒否されます。

![Duration SecondsのSettingsパネル。Start Secondsと同じで、デフォルトが長さ向けになっています](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
