# Voice Changer - NexusTools {#voice-changer-nexustools}

ある声を、別の人の声のように変えるノードです。**Original voice**の話し声を、**New voice**の声質で話し直させます。言葉、タイミング、合間はできるだけそのまま保ちます。仕上がりは録音の状態によって変わり、毎回同じになるとは限りません。

話者の声を差し替えたいときに使います。たとえば[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization)で分けたトラックの声です。変換はFun-CosyVoice3-0.5B-2512モデルが行い、モデルは[Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader)で読み込みます。モデルは自分のマシン上で動き、何もダウンロードされません。2つの声にはそれぞれ専用のセクションがあり、変換の前に声を整えられます。**Master**セクションは、変換後の声をノードから出す前に仕上げます。

![Voice Changer：Pause | Pass、Auto / Manual、LEVEL MATCH、Master・New voice・Original voiceの各セクション](asset/help/nodes/voice_changer_01_main.webp)

## レイアウト {#layout}

上から順に、ノードのソケット、**Pause | Pass**、2行のステータス（1行目が変換、2行目が出力の状態）が付いた**Auto / Manual**、ボタン行（**Collapse All**、**Reset All**、**Generate**、**Update output**）、[LEVEL MATCH](#level-match)、そして3つのセクション（**Master · Converted voice**、**New voice**、**Original voice**）が並びます。

各セクションの作りは[Mixer](#doc/nodes/NexusTools_Mixer)のストリップと同じです。タイトル、ボタン（**Play**、**Loop**、**Clear**、**EQ**、**FX**、**E**、**FULL | TRIM | MERGE**。Masterでは**MERGE**の後に[Stereo Position](#stereo-position)の切り替えボタンもあります）、リージョン付きの波形、**Level**フェーダーとメーター（声のセクションには**Pan**スライダーもあります）、**Speed**と**Pitch**の行、そして開いたときにはEQエリアとFXエリアがあります。セクションの **▸** ボタンを押すと、そのセクションはタイトル行だけに折りたたまれます（表示が変わるだけです）。

| ソケット | 内容 |
| --- | --- |
| `voice_changer_model`（入力） | [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader)から受け取るモデル。 |
| `new_voice`（入力） | 話させたい声。この声の声質が使われます。 |
| `original_voice`（入力） | 元の話し声。言葉とタイミングはこの声のものが保たれます。 |
| `master`（出力） | Masterセクションを通した変換後の声。常にステレオで、Mixer Sample Rateで出力されます。 |
| `new_voice`、`original_voice`（出力） | 各セクションが再生しているとおりの声（Speed、Pitch、Level、リージョン、タイムライン、EQ、FX、Pan）。Mixerのトラック出力と同じです。 |
| `preset`（入力と出力） | Voice Changerプリセット。Speed、Pitch、Auto / Manual、Stereo Positionを含むノード全体の設定です。入力はMixerのプリセットも受け付けます（[プリセット](#presets)を参照）。 |
| `master_preset`、`new_voice_preset`、`original_voice_preset`（入力と出力） | 1つのセクションのプリセット。Mixerと同じです（[プリセット](#doc/nodes/NexusTools_Mixer#presets)を参照）。 |
| **FX**入力、**VU**出力 | 各セクションの[FX Loader](#doc/nodes/NexusTools_FxLoader)（セクションごとに1つのLoader）とメーター。Mixerと同じです。セクションの**FX**エリアには、エフェクトごとのタブ、選択したエフェクトの設定と**Profile**、**Save Profile**、**Load Profile**、そしてヘルプページを開く **?** が表示されます（[EQとFX](#doc/nodes/NexusTools_Mixer#eq-and-fx)を参照）。 |

それぞれの声の長さは**最大30秒**です（モデルの制限）。それより長い声は、セクションのリージョンか、[Load Audio](#doc/nodes/NexusTools_LoadAudio)のリージョンで短くしてください。

## GenerateとUpdate output {#generate-and-update-output}

**Auto / Manual**の下には2行のステータスがあります。1行目は変換の状態、2行目は**Update output**が何をするかを示します。

- **Generate**（Pauseのみ）はプレビューです。このノードまでワークフローを実行し、結果をMasterセクションに表示して試聴できるようにします。Voice Changerの後ろのノードには何も送りません。**Pass**にはGenerateがありません。1回の実行で変換と受け渡しを行います。
- **Update output**（PauseまたはPass、実行後）は、ノードの現在の設定を1クリックでVoice Changerの後ろのノードに送ります。Masterを作り直してノード内の表示も更新し、変更にCosyVoice3の新しい変換が必要なときは、その変換も自分で行います。ワークフローを実行し直さずに、何度でも編集と更新ができます。Pause | Passは設定したままです。

**Update outputの前にGenerateは必要ありません。**ノード内のどの変更でも同じです：各セクションのLevel、リージョン、タイムライン、EQ、FX、Volume Envelope、SpeedまたはPitch、Auto / Manual、Stereo Position、モデル。変更に新しい変換が必要な場合も同じです。GenerateのあとにUpdate outputを押すと2回作り直し、Update outputだけなら1回です。

- **再変換なし**：Masterセクションの変更、Stereo Positionの変更、Auto / Manualの変更。保持された変換を**再利用**し、Masterだけを作り直します。
- **新しい変換**：声がモデルに送るものの変更（Manualと同じくAutoでも、リージョン、タイムライン、Level、EQ、FX、SpeedまたはPitch）、別のモデル。Update outputが自分で再変換します。声のVolume EnvelopeとPanはその声自身の出力だけを変えるので、再変換は起こりません。
- 最後のGenerate以降にノードが変わると、Masterはその変換を表示し続け、**· last Generate**と表示します。

**GenerateまたはRunが必要な場合：**

- **実行後に声の元の音声が変わった場合**：別のファイル、Load Audioのリージョン、Speakerの結果、話者分離モデルの切り替えなど。Update outputはその実行が記録した音声から作業するため、新しい音声を取り込めません。ボタンはグレーになり、ツールチップと2行目のステータスが何が変わったかを示します。例：*Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.*（Passでは*… Run the workflow again.*）。**Pause**では**Generate**が新しい音声を取り込み、続いて**Update output**が送ります。**Pass**ではワークフローを実行してください。変更を元に戻すと、Update outputは再び使えます。FX LoaderとVoice Changer Model Loaderがこれを妨げることはありません。
- **保持された実行がない場合**：ノードが一度も実行されていない、ページを再読み込みした、または実行が結果を保持しなかった（理由はステータスに表示されます）。Generate（Pause）を押すか、ワークフローを実行してください。
- Voice Changerの後ろが、その前のデータ（Speakerの結果、動画）も必要とし、その実行がそれを保持していない場合：ステータスに、先にワークフローを実行するよう表示されます。
- NexusToolsが再利用するものを確認できない場合（確認のタイムアウトや失敗）：何も送られず、メッセージでそう伝えます。もう一度試してください。

PassでSpeakerの**Regenerate**を行った後は、再実行しなくてもUpdate outputが新しいSpeakerの結果から動作します。

**ステータスメッセージ**

| 1行目 | 意味 |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | まだ変換がありません。 |
| **Converting…** / **Generating…** | 実行またはGenerateが進行中です。 |
| **Converted** / **Converted (reused)** | 表示中のMasterは設定と一致しています。*(reused)*：保持された変換から作り直しました。 |
| **Edited (no new conversion)** | Update outputが保持された変換から変更を適用します。 |
| **Edited (new conversion needed)** | Update outputが再変換して変更を適用します。 |
| **Source changed: Generate** / **…: run the workflow** | 声の元の音声が変わりました。上記を参照してください。 |
| **Out of date: Generate** / **…: run the workflow** | Update outputでは適用できません（保持された実行がない、または実行が必要）。*(no new conversion)*：変換は再利用されます。 |

| 2行目 | 意味 |
| --- | --- |
| **Update output applies the changes** | 1クリックで変更を送ります。 |
| **Update output converts and applies the changes** | 1クリックで再変換し、結果を送ります。 |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | ノード内のMasterは準備済みです。1クリックで送ります。 |
| **Update output unavailable — …** | 何が変わったか、何をすればよいかを示します。 |

Pause、Pass、Mixerの待機ゲートの仕組みは、[PauseとPass](#doc/nodes/NexusTools_Mixer#pause-and-pass)を参照してください。

## AutoとManual {#auto-and-manual}

- **Auto**（デフォルト）は、変換後の声の音量をOriginal voiceに合わせます。発話のリージョンごとに1つのゲインを±12 dBの範囲でかけ、ピークは-1 dBFS以下に抑えます。すべてのセクションのLevel、Pan、EQ、FX、Volume Envelope、Speed、Pitchは、プリセットとFX Loaderも含めて設定どおりに適用されます。Autoはそのコントロールをロックするだけです。編集するにはManualに切り替えます。
- **Manual**は、自動の音量合わせなしで同じ処理を適用し、編集できるようにします。
- AutoとManualを切り替えても設定は変わらず、再変換も必要ありません。Masterだけを作り直します。

## セクション {#sections}

- **New voice**と**Original voice**は、変換の前に処理されます。リージョンと[FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge)、Level、EQ、FX、Speed、Pitchです。モデルには、それぞれの声が1チャンネル（チャンネルの平均）として渡されます。2つのチャンネルが逆相のときは、声が打ち消し合わないよう、先に片方の極性を反転します。声のセクションの**Pan**が効くのはそのセクション自身の出力だけで、モデルに渡る音には影響しません。
- **Master · Converted voice**は、変換結果を仕上げます。最初に[Stereo Position](#stereo-position)、次にリージョンとタイムライン、EQ、FX、Level、最後にSpeedとPitchの順です。
- Original voiceの無音部分は、変換後も無音のままです。
- **Speed**（0.50×〜2.00×）は、音の高さを保ったまま長さを変えます。**Pitch**（-12〜+12半音）は、長さを保ったまま高さを変えます。同時にフォルマント（声の個性を決める共鳴）も動くので、声の印象も変わります。変換後の声の高さを決めるのは、MasterのPitchです。New voiceのSpeedを1.00×未満にして30秒を超える場合は、話し声が最も多い30秒が使われ、どの部分を使ったかがステータス行に表示されます。
- エフェクトの**Extend**スイッチは、Mixerと同じように、New voiceとOriginal voiceそれぞれの出力と再生を余韻の分だけ長くします。変換に送られる声の長さは変わらないので、変換後の声はOriginal voiceとずれません。MasterではMixerと同じように働きます。
- **Reset All**は、3つのセクションを初期設定に戻します。プリセットが接続されているセクションは、そのプリセットの設定に戻ります（Voice Changerプリセットなら、そのSpeedとPitchも）。Pause | Pass、Auto / Manual、Stereo Position、接続はそのまま残ります。

## Volume Envelope {#volume-envelope}

New voice、Original voice、Masterには、それぞれ独自の**Volume Envelope**があります。**FX**の後ろの**E**ボタンを押すと、セクションの波形のすぐ下に開きます。これは[Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope)と同じエディターで、使い方も同じです。カーブとポイント、Corner / SmoothとBézierハンドル、プリセット、Pre-FX / Post-FX、Power、Reset、Copy / Paste、Mirror Horizontal、Fit End to Audio、元に戻す（Undo）。エンベロープが音を変えている間は、**E**に色の点が表示されます。

- **出力の音量だけ。** New voiceとOriginal voiceのエンベロープは、それぞれの出力と再生だけを変え、変換に送られる声は変えません。編集しても再変換は起こらず、変換後の声のタイミングもそのままです。Masterのエンベロープは変換後の声を変えます。**Update output**で、再変換なしにMasterが作り直されます。
- **AutoとManual。** Level、EQ、FXと同じく、エンベロープはどちらのモードでも適用されます。**Auto**では読み取り専用で表示されるので、**Manual**で編集します。
- **時間について。** New voiceとOriginal voiceのエンベロープは**ソース**に従います。リージョン、FULL / TRIM / MERGE、Speedが変わっても、各ポイントは同じ音の上にとどまります。Masterのエンベロープは、波形に表示される**変換後の声**に従います（Masterのリージョンや FULL / TRIM / MERGEより前）。MasterのSpeedとPitchはその後にかかります。
- **長さの違う新しい変換**になっても、Masterのエンベロープは動きません。ポイントは秒数を保ちます。長いオーディオでは最後の音量が最後まで続き、短いオーディオでは終わりより後のポイントは残りますが聞こえません。**Fit End to Audio**（右クリック）を選ぶと、終わりをオーディオの長さに合わせます。
- **Pre-FX / Post-FX**（デフォルトはPost-FX）はMixerと同じで、再生中にも切り替えられます。連続したノイズを加えるエフェクト（Noise、Radio Tuning）はセクションのリージョンに従います。Pre-FXのエンベロープを無音にしても止まりませんが、Post-FXなら止まります。エフェクトの余韻（エコー、リバーブ、Roger Beep、Extend）は続き、Post-FXではカーブの最後の音量になります。
- **プリセットとCopy / Paste**はMixerと共有されます。MixerのどのストリップやVoice Changerのどのセクションで保存したプリセットもすべてのリストに表示され、どこかでコピーしたカーブはほかのどこにでも貼り付けられます。どちらもカーブだけを運び、セクションの長さに合わせます。セクションのPre / PostとBypassはそのままです。
- エンベロープはワークフローに保存され、セクションとVoice Changerのプリセットに含まれ、Continueでも使われます。

## Stereo Position {#stereo-position}

Masterのボタン行の**MERGE**のすぐ後にある切り替えボタン、またはノードの **⚙** 設定の**Master**セクションで設定します。どちらも同じ選択を表示し、片方を変えるともう片方もすぐに変わります。切り替えボタンは、Preserve Originalでは**2つの矢印**（点灯）、Centerでは**1つの点**（ニュートラル）を表示します。クリックするたびに切り替わり、ツールチップでどちらのモードかを確認できます。モデルが作る声は常に1チャンネルです。Stereo Positionは、その変換後の声をMasterの左右2チャンネルにどう置くかを決めます。

| 選択肢 | 動作 |
| --- | --- |
| **Preserve Original**（デフォルト） | 変換後の声を、Original voiceと同じ左右の位置に置きます。Original voiceが動けば、それについていきます。 |
| **Center** | 変換後の声を、同じ内容の2チャンネル（デュアルモノ）で出力します。この設定ができる前と同じ動作です。 |

- 再現するのは**位置**だけです。変換後の声に広がりを付け足すことはなく、Original voiceの**リバーブ、反響音、ステレオ効果も再現されません**。必要なら、MasterのFXで付け直してください。
- **モノラル**または**デュアルモノ**（左右が同じ内容）のOriginal voiceは、センターのままです。元にない広がりを作ることはありません。
- 声をどこに置いても、全体の音量は変わりません。片側に大きく寄った声は、元の声と同じく、その側で大きく、反対側で小さくなります。-1 dBFSを超えそうなピークは、両チャンネルで下げられます。
- Masterのメーターと、`master_vu`に接続した[VU Meter](#doc/nodes/NexusTools_VUMeter)は、Masterがデュアルモノ（両チャンネルに同じ信号）のあいだは**1つのレベル**を、ステレオになると**L**と**R**を表示します。ステレオになるのは、配置された声や、リバーブのようなステレオのFXがある場合です。`master`出力は常に2チャンネルです。
- Stereo Positionを変えても、再変換は行われません。同じ変換からMasterを作り直すだけです（**Update output**で送ります。Generateは不要です）。
- Masterのタイトルには、Masterがステレオの場合（左右に配置された変換、またはリバーブなどのステレオFX）はステレオ記号（2つの円）、デュアルモノラルの場合はモノラル記号（1つの円）が表示されます。ツールチップには、Stereo Positionが声をどこに置いたかと、センターになった理由（Center、またはモノラルかデュアルモノのOriginal voice）が表示されます。
- 声が片側から反対側へ飛ぶときは、約0.15秒かけてなめらかに移動します。ごく短い合間をはさむ場合は、フレーズの端がわずかに中央へ寄ることがあります。

## LEVEL MATCH {#level-match}

ボタン行とMasterの間にあるパネルは、**New voice**、**Original voice**、出力される**Master**の話し声の音量（RMS：平均的なレベル）を比べます。**Master vs Original voice**の差をdBで表示し、2つのレベルの時間変化を曲線で示します。測定は実行のたびに行われます。その後にLevelを変えるとリアルタイムで表示が追従し、それ以外の変更をすると **(last Generate)** と表示されます。

LEVEL MATCHは**すべてのチャンネル**（その平均パワー）を測るので、Stereo Positionで声をどこに置いても、同じレベルとして表示されます。**Auto**も同じ測り方でMasterをOriginal voiceに合わせるため、片側に大きく寄った声も音量が保たれます。

## プリセット {#presets}

- **Voice Changerプリセット**：`preset`を[Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)の`preset_in`に接続すると、ノード全体を`.json`ファイルとして保存できます。Load & Save Presetの`preset_out`をこの`preset`入力に接続すると、プリセットを読み込めます。読み込んだプリセットは、3つのセクション、SpeedとPitch、Auto / Manual、Stereo Positionを**すぐに**設定します。実行も変換も必要ありません（準備ができたら**Update output**で適用します。必要なら再変換も行います。Generateは試聴用です）。設定されるのは1回だけです。その後の変更は、ワークフローを保存して開き直しても、別のプリセットが届くまで残ります。セクション自身のプリセット入力があれば、そのセクションではそちらが優先されます。
- `preset`に接続した**Mixerのプリセット**（Mixerの`preset`、一般的なプリセットファイル）は、3つのセクションだけを設定します。Speed、Pitch、Auto / Manual、Stereo Positionはこのノードでの設定のままで、接続したときと、実行でセクションが設定されたときに、その旨のメッセージが表示されます。
- **⚙ Settings → Presets → Complete Voice Changer** では、同じVoice Changerプリセットをファイルとして保存・読み込みできます。古い形式の完全なプリセットファイル（Mixerのプリセット）も読み込めますが、Speed、Pitch、Auto / Manual、Stereo Positionは含まれません。
- プリセットには、オーディオ、モデル、変換結果、Pause | Pass、表示の設定は含まれません。

## 設定 {#settings}

ノードの **⚙** を押すと、**Voice Changer Settings**が開きます。**Workflow**（PauseまたはPass）、**Master**（[Stereo Position](#stereo-position)）、**Waveforms**（高さと色）、**Buttons**（色）、**Section Visibility**（最初から折りたたんでおくセクション）、**Presets**（Load JSON / Save JSON）、**Notifications**があります。**Save**を押すまでは何も変わりません。**Factory reset**を押すと初期設定が表示されます（Stereo PositionはPreserve Original）。**Save as default**を使うと、そのStereo Positionが、新しく作るVoice Changerすべての初期値にもなります。保存済みのワークフローは、常にそれぞれの設定を保ちます。

![Voice Changer Settingsパネル：Master、Waveforms、Buttons、Section visibility、Presets、Notifications](asset/help/nodes/voice_changer_02_settings.webp)
