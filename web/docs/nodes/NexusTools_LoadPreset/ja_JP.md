# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

Load & Save Presetは、JSONテキストからプリセットを読み込んでMixerやVoice Changerに渡したり、MixerやVoice Changerの現在の設定をプリセットファイルとして保存したりするノードです。

同じミックスや声の設定を別のワークフローで使い回したり、ほかの人と共有したりするのに使います。プリセットには次の4種類があります。

- **Track**プリセット：Mixerのトラック1本、またはVoice Changerのセクション1つ
- **Master**プリセット：MixerまたはVoice Changerのマスター
- **一般**プリセット：Mixer全体（すべてのトラックとマスター）
- **Voice Changer**プリセット：Voice Changer全体（SpeedとPitchも含む）

ノードには2つのモードがあり、何を接続したかで決まります。

| モード | 条件 | 動作 |
| --- | --- | --- |
| **Load** | `master_preset_in` / `track_preset_in` / `preset_in`に何も接続されていない | JSON（入力、貼り付け、ファイル、または接続した`preset_json`）からプリセットを読み込み、内容をチェックしてMixerまたはVoice Changerに渡します。 |
| **Save** | `master_preset_in`、`track_preset_in`、`preset_in`のいずれかにMixerまたはVoice Changerが接続されている | その設定をJSONとしてリアルタイムで表示し、**Save**をクリックするとファイルに書き出します。 |

Saveモードでは**Load**ボタンが**Save**に変わり、Loadモードに戻ると元に戻ります。以前の**Load Preset**ノードで保存したワークフローもそのまま開けます。同じノードなので、古いデフォルトのタイトルは新しい名前になり、自分で付けたタイトルはそのまま残ります。

![エディターにMixerのTrackプリセットを表示したLoad & Save Preset。ボタンと「Valid Mixer Track preset」ステータスが見えます](asset/help/nodes/nexustools_load_preset_01_main.webp)

## ソケット {#sockets}

| ソケット | 型 | 内容 |
| --- | --- | --- |
| `master_preset_in`（入力） | Masterプリセット | Saveモード：MixerまたはVoice Changerの`master_preset`出力。リアルタイムで読み取ります。 |
| `track_preset_in`（入力） | Trackプリセット | Saveモード：MixerまたはVoice Changerの`track_N_preset`出力。リアルタイムで読み取ります。 |
| `preset_json`（入力） | STRING | Loadモード：任意のSTRING出力からのJSONテキスト。受け付けるのは、NexusTools Mixerの**Track**・**Master**・**一般**プリセット（Mixerのルールでチェック、スキーマ1〜11）と**Voice Changer**プリセットだけです。 |
| `preset_in`（入力） | プリセット | Saveモード：Mixerの`preset`出力（その一般プリセット）またはVoice Changerの`preset`出力（そのVoice Changerプリセット）。リアルタイムで読み取ります。 |
| `master_preset_out`（出力） | Masterプリセット | Loadモード：JSONのMasterプリセット。`master_preset`入力に接続します。 |
| `track_preset_out`（出力） | Trackプリセット | Loadモード：JSONのTrackプリセット。`track_N_preset`入力に接続します（複数のトラックに接続できます）。 |
| `preset_out`（出力） | プリセット | Loadモード：JSONの一般プリセットまたはVoice Changerプリセット。MixerまたはVoice Changerの`preset`入力に接続します。 |

これらの名前になる前に保存したワークフローも、リンクはそのまま残ります。各リンクは同じ種類のプリセットにつながったままで（TrackはTrack、MasterはMaster）、変わったのは表示名だけです。APIプロンプトでのソケットIDは変わりません。入力は`master_source`、`track_source`、`text`、`mixer_source`（`preset_in`）です。出力はインデックスで指定し、0がTrackプリセット、1がMasterプリセット、2が`preset_out`です（後から追加したので、既存のリンクがずれることはありません）。

## Loadモード {#load-mode}

JSONテキストをプリセットに変換し、その種類に合った出力から送り出します。たとえば`track_preset_out`をMixerの`track_N_preset`入力に接続すると、そのトラックにプリセットの設定（リージョン、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ、FXチェーン）が反映されます。

JSONが有効な間は、接続したMixerのトラックが実行しなくてもすぐにそれを表示・再生します。入力途中などでJSONが無効な間は、最後に有効だったプリセットを使い続けます。無効なJSONの一部が使われることはありません。実行時にしか内容が決まらない接続テキストは、実行後にMixerに届きます。

### ソース {#source}

ノードが読み取るJSONテキストは1つです。

- `preset_json`入力が接続されている間は、その入力（任意のSTRING出力。たとえばTextノード）
- それ以外は、ノード自身のエディター

`preset_json`が接続されている間、エディターは**読み取り専用**になり、接続されたテキストを表示します。String、String (Multiline)、Primitiveのような単純なテキストノードからならすぐに、それ以外のノードからなら実行でテキストを受け取った時点で表示されます。Copyは使えますが、Replace、Load、Clear、Template、Varは使えません。自分で書いたテキストはそのまま残り、切断すると戻ってきます。ノードが接続を勝手に切ることはありません。

新しいノードのエディターは空です。テキストはインデント、改行、あらゆるUnicode文字を含めて、書いたとおりに保持されます。

### 出力 {#outputs}

どの出力から送り出すかは、JSONの`preset_kind`フィールドで決まります。

| 出力 | 送り出すもの | 接続先 |
| --- | --- | --- |
| `master_preset_out` | Masterプリセット（`nexustools_mixer_master`） | `master_preset`入力 |
| `track_preset_out` | Trackプリセット（`nexustools_mixer_track`） | `track_N_preset`入力 |
| `preset_out` | 一般プリセット（`nexustools_mixer`）またはVoice Changerプリセット（`nexustools_voice_changer`） | MixerまたはVoice Changerの`preset` |

JSONに合わない出力からは何も出ません。未接続なら問題ありません。接続されている場合は、その出力の接続先ノードで実行が止まり、正しい出力を示すメッセージが表示されます。その前に、ステータス行が赤字で警告します（例：「connect master_preset_out, not track_preset_out」）。

各プリセットが反映されるタイミング：

- Trackプリセット：すぐに。実行しなくてもMixerでプレビューされます
- Masterプリセット：次の実行時
- 一般プリセット：次の実行時（[一般プリセット](#general-preset)を参照）
- Voice ChangerプリセットをVoice Changerに接続した場合：実行しなくてもすぐに（[Voice Changerプリセット](#voice-changer-preset)を参照）

出力は一度に1つだけ使ってください。`track_preset_out`は複数のトラックに接続できますが、リンクがある間はほかの出力からのリンクはメッセージとともに拒否されます（逆も同じです）。先にもう一方の出力を切断してください。すでに複数の出力にリンクがあるワークフローはそのまま開きますが、警告が表示され、リンクが1つの出力だけになるまでステータス行は赤字のままです。JSONの種類が変わってもリンクは残り、どの出力を使えばよいかをステータス行が示します。

## Saveモード {#save-mode}

MixerまたはVoice Changerの`master_preset`出力を`master_preset_in`に、`track_N_preset`出力を`track_preset_in`に、または`preset`出力を`preset_in`に接続します。Mixerの`preset`は一般プリセット（すべてのトラックとマスター）、Voice Changerの`preset`はVoice Changerプリセット（Speed、Pitch、Auto / Manual、Stereo Positionを含むすべての設定）です。

- **実行なしでリアルタイムに表示。** エディターにはその設定が**読み取り専用**で表示されます。内容は、Mixer自身の**Save JSON**（⚙パネル内）が書き出すものとまったく同じです：リージョン、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ、そしてそのストリップで実際に鳴っているFX。Mixerでの変更はすべてすぐに反映されます。ドラッグ中のフェーダーやPan、描いたり動かしたりしたリージョン、EQのバンド、FX Loaderで追加・設定したFX、Mixerで読み込んだプリセットなどです。Queue Promptは不要で、ワークフローが変更済みになることもありません。
- **Save**は、クリックしたときだけ、表示中のJSONをファイルに書き出します。ブラウザーに保存ダイアログがある場合（ChromeまたはEdgeで、ComfyUIを`localhost`またはhttpsで開いているとき）は、保存先のフォルダーと名前を選べ、既存のファイルを置き換える前にはブラウザーが確認します。キャンセルすれば何も書き出されません。提案されるファイル名は`nexustools_mixer_track_N_preset.json`、`nexustools_mixer_master_preset.json`、`nexustools_mixer_preset.json`のいずれかで、Voice Changerの場合は`nexustools_voice_changer_preset.json`（Voice Changerプリセット）または`nexustools_voice_changer_..._preset.json`です。ほかのブラウザーではダウンロードフォルダーにダウンロードされるので、既存のファイルが置き換えられることはありません。
- **自分で書いたJSONは残ります。** Copyは使えますが、Replace、Clear、Template、Varは使えません。ソースを切断すると、エディターにはLoadモードのときのJSONが再び表示されます。
- 保存したワークフローはSaveモードで開き、再びMixerに追従します。

### 接続 {#connections}

| 許可される接続 | 拒否される接続（メッセージ付き） |
| --- | --- |
| ソースは1つ：`master_preset_in`、`track_preset_in`、`preset_in`、**または**`preset_json` | ソースが1つ接続されている間の2つ目のソース |
| MixerまたはVoice Changerのプリセット出力から`master_preset_in` / `track_preset_in` / `preset_in`へ | それ以外のノードからこれらへの接続 |
| `track_preset_out`から複数のトラックへ（Loadモード） | ソースが接続されている間の出力、出力が接続されている間のソース |

ノードが接続を勝手に切ることはありません。拒否されたリンクは作られないだけです。Mixerを読み取るノードはプリセットを出力しないので、Mixerを経由するループはできません。

### 既知の制限 {#known-limits}

- **サブグラフ**：サブグラフの境界の向こうにあるソースは読み取れません。ステータス行が赤字でそれを示し、エディターは空になり、Saveも使えません。古いテキストが現在の内容として表示されることはありません。Mixerを直接接続してください。
- **保存ダイアログ**：Firefox、Safari、またはIPアドレスとhttpで開いたComfyUIには保存ダイアログがないため、ファイルは代わりにダウンロードされます。
- `master_preset_in`、`track_preset_in`、`preset_in`を読み取るのはブラウザーだけです。実行では使われず、Saveモードのノードは実行されません。

## 一般プリセット {#general-preset}

一般プリセット（`preset_kind` `nexustools_mixer`）は、Mixerの`preset`出力が送り出すプリセットで、MixerとVoice Changerの`preset`入力が受け取ります。10本のトラックについては各セクションのすべての設定（リージョン、Loop、Level、Pan、Enabled、Mute、Solo、FULL / TRIM / MERGE、EQ、FXチェーン）を、マスターについてはリージョンと再生リージョン、Loop、Level、タイムライン、EQ、FXを保持します。

**Voice Changer**では、トラック1がNew voiceを、トラック2がOriginal voiceを設定します。ほかのトラックは使われず、Enabled、Mute、Soloはプリセットの内容にかかわらず常にon / off / offのままです。一般プリセットにはSpeed、Pitch、Auto / Manual、Stereo Positionは**含まれません**。Voice Changerではこれらは今の設定のままで、一般プリセットが接続されている間はVoice Changerがそのことを表示します。プリセットにオーディオ、声、モデル、変換、結果が含まれることはありません。

典型的な使い方：Mixerの`preset` → `preset_in` → **Save**（`.json`ファイル）。後でそのファイル → **Load** → `preset_out` → Mixer（またはVoice Changer）の`preset`。受け取ったノードのセクションは次の実行時に設定されます（それまでは「Set by the connected preset at the next run」と表示されます）。その後は自由に編集できます。同じプリセットが変更をリセットすることはなく、別のプリセットにすると改めて設定されます。

## Voice Changerプリセット {#voice-changer-preset}

Voice Changerプリセット（`preset_kind` `nexustools_voice_changer`）はVoice Changer全体を保持するプリセットで、Voice Changerの`preset`出力が送り出します。

| 部分 | 保持する内容 |
| --- | --- |
| `new_voice`、`original_voice` | リージョン、Loop、Level、Pan、FULL / TRIM / MERGE、EQ、FXチェーン、**Speed**、**Pitch** |
| `master` | リージョンと再生リージョン、Loop、Level、FULL / TRIM / MERGE、EQ、FXチェーン、**Speed**、**Pitch** |
| `volume`、`stereo` | **Auto / Manual**と**Stereo Position** |

含まれないもの：オーディオ、声、モデル、変換、結果、Pause | Pass、表示設定（色、高さ、折りたたんだセクション、LEVEL MATCHの開閉）、Enabled・Mute・Solo（Voice Changerでは常にon / off / off）。欠けているフィールドはデフォルト値になります。不明なフィールド、0.5〜2の範囲外のSpeed、-12〜+12半音の範囲外のPitchは、理由を示して拒否されます。

典型的な使い方：Voice Changerの`preset` → `preset_in` → **Save**（`.json`ファイル）。後でそのファイル → **Load** → `preset_out` → 別のVoice Changerの`preset`。セクション、SpeedとPitch、Auto / Manual、Stereo Positionは、実行も変換もせずに**すぐに設定されます**。その後は自由に編集できます。同じプリセットが変更をリセットすることはなく（ワークフローを保存して開き直した後も同じです）、別のプリセットにすると改めて設定されます。**Reset All**を押すと、プリセットのSpeedとPitchに戻ります。セクション自身の`new_voice_preset` / `original_voice_preset` / `master_preset`入力があれば、そのセクションではそちらが優先されます。

**Mixer**では、Voice ChangerプリセットがTrack 1（New voice）、Track 2（Original voice）、マスターを設定します。Mixerにはその設定がないため、Speed、Pitch、Auto / Manual、Stereo Positionは適用されず、Mixerがそのことを表示します。

## ボタン {#buttons}

- **Copy**：JSON全体をクリップボードにコピーします。ほかは何も変わりません。
- **Replace**：JSON全体をクリップボードのテキストで置き換えます（追記や結合はしません）。ブラウザーがクリップボードへのアクセスを拒否した場合は、メッセージが表示され、JSONは変わりません。その場合はエディター内でCtrl+Vで貼り付けてください。
- **Load**：JSONをローカルの`.json`ファイルの内容に、書かれているとおりに置き換えます。ファイルは読み取るだけで、アップロードも保存もしません。Saveモードではこのボタンは**Save**になります（[Saveモード](#save-mode)を参照）。
- **Clear**：JSONを空にします。有効なプリセットを書き直すまで、出力は使えません。
- **Template**：JSONを、デフォルト値で埋めた現行形式（スキーマ11）のプリセットの例に置き換えます。種類は接続している出力で決まります。
  - `master_preset_out`だけ：Masterプリセット（デフォルトのMixerマスター、全フィールド）
  - `preset_out`だけ：一般プリセット（デフォルトのMixer、10トラックとマスター）。接続先がVoice ChangerならVoice Changerプリセット（デフォルトのVoice Changer）
  - それ以外（何も接続していない場合も）：Trackプリセット

  複数の出力が接続されている場合は何も書き込まず、その旨を表示します。不要な出力を切断してください。
- **Var**：ビルダーの表示・非表示を切り替えます（[Var](#var)を参照）。

## 検証 {#validation}

テキストは入力中と、各ボタンの操作のたびに、Mixer自身のルールでチェックされます。ボタンの下の行には次のように表示されます。

- **Empty**：まだ読み取るものがありません（グレー）。
- **Valid Mixer Track preset**、**Valid Mixer Master preset**、**Valid general Mixer preset**、**Valid Voice Changer preset**（緑）。ほかの出力だけが接続されている間は、「connect ..., not ...」と赤字で表示されます。
- **Invalid JSON**：構文エラー。エラーの位置も表示されます（赤）。
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer preset**：JSONとしては正しいものの、そのプリセットとしては正しくない場合で、理由も表示されます（赤）。たとえば`preset_kind`の誤り、不明なフィールド（Masterプリセットが持つのは`regions`（古いものは`region`が1つ）で、Pan、Enabled、Mute、Soloは持ちません）、重なり合うリージョン、範囲外のLevelなどです。

テキストが無効な間はエディターが赤くなりますが、編集は続けられます。接続されたテキストが無効な場合も、エディターに赤く表示されます。実行時にはテキストがもう一度チェックされ、空または無効なテキストは同じ理由で実行を止め、ノードにその理由が表示されます。

## 古いプリセット {#older-presets}

Mixerが今も読み込める古いスキーマ（1〜10）のTrack・Master・一般プリセットは受け付けられ（「schema N, read as schema 11」）、足りない設定は[Mixerのルール](#doc/nodes/NexusTools_Mixer#presets)で補われます（例：Panがなければセンター、EQがなければオフ）。エディターのテキストはそのまま残り、出力だけが現行の形式になります。11より新しいスキーマは拒否されます。Voice Changerプリセットのセクションも同じように読み込まれます（`mixer_schema_version`に従います）。

## Var {#var}

**Track**プリセットの設定を組み立てる小さな入力フォームです（ほかの種類のプリセットでは「Var builds Mixer Track presets only」と表示されます）。

- **Regions**：リージョンごとに1行。**Start**と**End**はソースの秒数で、 **×** で削除、 **+ Region** で追加します。JSONでは時間順に並びますが、編集中の行はVarを開き直すまでその位置に残ります。リージョンがなければトラック全体が鳴ります。
- **Loop**、**Enabled**、**Mute**、**Solo**：on / off（MuteとSoloが決めるのは、Mixerのマスターで何が聞こえるかだけです）。
- **Level**：dB単位で、-60〜+12。
- **Pan**：-1（左）から0（センター）を経て+1（右）まで。
- **Timeline**：FULL、TRIM、MERGE。
- **EQ**：on / off、**Preamp**、31 Hz〜16 kHzの10バンド。各バンドは-12〜+12 dB（Mixerのグラフィックイコライザー）。
- **FXチェーン**（`effects.fx_chain`）はここでは編集せず、書かれているとおりに残します。FXチェーンは[FX Loader](#doc/nodes/NexusTools_FxLoader)とMixerで組み立ててください。

Varを開くと、JSONから各フィールドを読み込みます（エディターが空ならデフォルト値、JSONが無効なら「Fix JSON or use Template first」と表示されます）。変更するたびに、JSON全体がスキーマ11で書き直されます。自動的に直されるものは何もありません。重なり合うリージョンや範囲外の値はそのまま書き込まれ、赤く表示されます。`preset_json`が接続されている間、ビルダーは閉じています。

## ノードのサイズ {#node-size}

JSONエディターはノードいっぱいに広がります。ノードを高く、または広くするとエディターも大きくなり、ボタンとステータス行はその下に並びます。長いJSONは、エディター右側のスクロールバーか、エディターの上でのマウスホイールでスクロールします。このときホイールはキャンバスのズームではなくJSONのスクロールになります（Ctrl + ホイールなら引き続きズームします）。Saveモードのリアルタイム更新でも、テキスト内の位置と選択範囲はそのまま保たれます。ノードには最小サイズがあり、サイズはワークフローと一緒に保存されます。長いJSONやSaveモードのリアルタイムのテキストでノードのサイズが変わることはありません。Varを開くとボタンの下にその行が加わり、その分だけノードが高くなります。閉じるとその高さは元に戻ります。
