# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

Speaker Diarizationは、録音を話者ごとのトラック（最大**4**本）に分け、あわせて`vocals`（声だけ）と`non_vocals`（それ以外のすべて）を出力するノードです。

1人の声だけを取り出したいときに使います。たとえば[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)や[Mixer](#doc/nodes/NexusTools_Mixer)の前に置きます。ダイアライゼーションとは、誰がいつ話しているかを見つける処理です。このノードには、声をほかの音から分ける[Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)と、話者を聞き分ける[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader)が必要です。波形エディターで結果を確認し、聴いて、手で修正できます。

![Pause中のSpeaker Diarization：Regenerate、Continue、Manual Selection、話者・vocals・non-vocalsの各波形](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## 接続 {#connections}

| 入力 | 内容 |
| --- | --- |
| `separation_model` | [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel)のモデルです。必須です。 |
| `diarization_models` | Diarization Models Loaderから受け取るバンドルです。任意で、**Manual Selection**がONのときは不要です。 |
| `audio` | 処理する、ミックスされた状態のオーディオです。 |
| `num_speakers` | `0`：話者数をモデルが判断します。`1`-`4`：話者数を自分で指定します。 |

| 出力 | 内容 |
| --- | --- |
| `speaker_1` ... `speaker_4` | 話者ごとのトラックで、長さは入力と同じです。その話者のリージョン内にはボーカルが入り、それ以外の部分は無音です。使われなかった話者は、全体が無音のトラックになります。 |
| `vocals` | 分離したボーカルです。 |
| `non_vocals` | それ以外のすべての音です。 |
| `segments_info` | リージョンと、それがどう作られたかの情報です（下の[segments_info](#segments-info)を参照）。 |
| `num_speakers` | 見つかった話者の数です（Manual Selectionでは、リージョンが1つ以上ある話者の数。1つもなければ`0`）。 |

話者トラックは必ず`vocals`から切り出し、元のミックスから切り出すことはありません。

## 実行されるモデル {#which-model-runs}

実行されるのは、ローダーでオンになっているモデルです。ローダーでオンにできるのは1つだけです。そのモデルの準備ができていない場合（ファイルがない、そろっていない、Pythonパッケージがない）、ノードはエラーで止まります。黙ってほかのモデルを使うことはありません。オンのモデルがない、複数のモデルがオンになっている、ローダーが接続されていない、という場合も、その旨のエラーになります。

モデルDでは`num_speakers`（1〜4）の指定が必須で、重複発話を2つのトラックに入れることはありません。[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)を参照してください。

読み込まれるのは、実行するモデルだけです。ステータスの表示の意味は、[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status)のページで説明しています。

## Minimum Region Duration {#minimum-region-duration}

咳や、別の話者に割り当てられてしまった一言など、ごく短いリージョンを取り除くために使います。このSpeakerの⚙パネル（**Diarization**セクション）にある設定で、0〜5000 ms、デフォルトは0です。ダイアライゼーションのあと、これより短い話者リージョンはすべて削除されます。ちょうどこの長さのリージョンは残り、0ならすべてのリージョンが残ります。境界は動かず、隣り合うリージョンがつながることもなく、重なりもそのまま残ります。リージョンが1つも残らなかった話者は削除され、あとの話者が1トラックずつ繰り上がります（たとえば`speaker_3`が`speaker_2`になります）。このとき`num_speakers`は残った話者だけを数え、`segments_info`にもその旨が記録されます。この規則は、A、B、C、Dのどのモデルでも同じです。

値を変えても、表示中の波形は変わりません。**Save**してから、RunまたはRegenerateで新しい結果を出してください。この設定ができる前に保存したワークフローでは、以前の`min_duration_on_ms`入力の値がそのまま引き継がれます。

## Manual Selection {#manual-selection}

**Manual Selection**をONにすると、ダイアライゼーションを行わず、各話者のリージョンを自分で描きます。ボーカルの分離は行われますが、ダイアライゼーションモデルは読み込みも実行もされないため、ローダーは不要です。話者トラックは、描いたリージョンの中だけがボーカルから切り出されます。`diarization_models`、`num_speakers`、Minimum Region Durationは効きません。例外として、別のダイアライゼーションモデルを選ぶと、次のRunでそのモデルによるダイアライゼーションが行われます（下記参照）。

Manual SelectionをONにしても、いま表示されているリージョンは出発点としてそのまま残るので、最初からやり直さずに自動の結果を修正できます。**Clear Regions**を押すと、4つのレーンがすべて空になります。

**ダイアライゼーションモデルを変えたとき：** 手動のリージョンは、元になった自動結果のダイアライゼーションモデルを覚えています。そのモデルがDiarization Models Loaderで選ばれている間は、Run（PauseでもPassでも）でリージョンがそのまま使われます。別のモデルを選ぶと、次のRunでそのモデルによる自動のダイアライゼーションが行われます（PauseでもPassでも）。リージョンが置き換わるのはそれが成功したときだけで、そのときManual Selectionはオフになります。失敗したり中断されたりした場合は、Manual Selectionとリージョンは元のままです。モデルを選ぶだけではリージョンは変わらず、元のモデルを選び直せば変更は取り消されます。自動結果なしで描いたリージョンや、古いNexusToolsで保存されたリージョンはモデルを覚えていないため、Runではそのまま使われます。**Continue**はモデルを実行せず、表示中のリージョンを送ります。**Regenerate**は常に、選択中のモデルで自動のダイアライゼーションを行います。

## 波形エディターと再生 {#waveform-editor-and-playback}

実行が終わると、話者ごとにレーンが表示されます。各レーンにはボーカルの波形が表示され、その上にその話者のリージョンが重なります。

- **自動の結果は表示のみで、編集できません。** リージョンをクリックすると選択され、再生ヘッドもそこへ移動します。リージョンにマウスを重ねると、そのリージョンがループ再生されます。
- **Manual Selectionではレーンを編集できます：** レーンの空いている部分をドラッグするとリージョンができ、端をドラッグすると長さが変わり、本体をドラッグすると移動します。Deleteキーで選択中のリージョンを削除でき、Start / Endの値を直接入力することもできます。同じレーン内でリージョンを重ねることはできません。エディター内を一度クリックしたあとは、**Ctrl+Z**で元に戻す（**Clear Regions**も戻せます）、**Ctrl+Shift+Z**または**Ctrl+Y**でやり直す、**Ctrl+C**、**Ctrl+X**、**Ctrl+V**で選択中のリージョンのコピー、切り取り、貼り付けができます。
- レーンの**Play**を押すと、その話者のトラックが再生ヘッドの位置から再生され、一時停止するまでループします。最新の編集が常に反映されるので、実行し直す必要はありません。

## Pause、Pass、RegenerateとContinue {#pause-pass-regenerate-and-continue}

これらのコントロールは、ノード上のブロックにあります。ワークフローがSpeakerの先へいつ進むかを決めるもので、ノードが計算する内容は変えません。

| コントロール | 働き |
| --- | --- |
| **Pause** | 通常の実行では、ワークフローがこのノードで止まり、結果を確認・編集できます。このノードより下流は実行されません。結果は**Continue**のために保持されます。 |
| **Pass** | ほかのノードと同じように動作し、ワークフローは止まらずに先へ進みます。Continue用の結果は保持されず、その必要もありません。 |
| **Continue** | Pause時のみ：Speakerやそれより前の部分を実行し直さずに、止めたときの結果から、このノードの**下流**のワークフローを再開します（[Continue](#continue)を参照）。スイッチはPauseのままです。Regenerate Scopeの設定には左右されません。Passでは、Manual Selectionで編集したあとにだけ表示されます（[Continue](#continue)を参照）。 |
| **Regenerate** | PauseでもPassでも、現在の設定でこのノードをもう一度実行します。このノードが前回正常に実行されてから何かが変わったときだけ使えます。この「何か」には、ローダーのスイッチや、[Regenerate Scope](#regenerate-scope)によっては上流の変更も含まれます。実行できないときは、その理由を表示します（下記参照）。Manual SelectionがONのときにRegenerateを押すと、Manual Selectionがオフになり、自動のダイアライゼーションが実行されます。 Manual Selectionの結果が表示されている間は、何も変わっていなくても使え、選択中のモデルによる自動のダイアライゼーションに戻せます。失敗したり中断されたりした場合は、Manual Selectionとリージョンが元に戻ります。 |

サブグラフの中のSpeakerでは、RegenerateとContinueは使えません。PauseとPassはサブグラフの中でも動作します。

## Regenerate Scope {#regenerate-scope}

**Regenerate Scope**は、**Regenerate**でどこまでを実行し直すかを決めます。このSpeakerの⚙パネル（**Regenerate**セクション）にある設定で、ワークフローと一緒に保存されます（[設定](#settings)を参照）。変更しただけでは何も実行されません。

| 値 | Regenerateの動作 |
| --- | --- |
| **Automatic (Group / Workflow)**（デフォルト） | Speakerがどのグループにも入っていない場合：通常どおりワークフロー全体を実行します。Speakerが使えるグループに入っている場合：[グループ単位のRegenerate](#scoped-regenerate)になります。Speakerが使えないグループに入っている場合：Regenerateはメッセージを表示して止まります。 |
| **Full Workflow** | Speakerがグループに入っているかどうかに関係なく、常に通常どおりワークフロー全体を実行します。 |
| **Current Group** | Speakerを囲む使えるグループと、グループ単位のチェックポイント（キャプチャした入力）が必要です。ワークフロー全体を実行することはありません。 |

*使えるグループ*とは、Speaker Diarizationノードを含み、その境界を特定できるグループのことです（たとえば、グループの外へ出てまた中へ戻る経路があると、使えないグループになります）。

**NexusToolsが黙ってワークフロー全体の実行に切り替えることはありません。** Automaticが現在グループを使っている場合や、Current Groupを選んでいる場合に、グループ単位のRegenerateが実行できなければ、NexusToolsは**止まります**。理由を示すメッセージが表示され、キューには何も追加されません。ワークフロー全体が実行されるのは、**Full Workflow**を選んだとき（または自分でQueue Promptを押したとき）だけです。よくある理由：

| メッセージ | 理由 |
| --- | --- |
| Speaker is not inside a usable group. | Current Groupを選んでいるのに、Speakerがどのグループにも入っていません。 |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | 使えないグループです。境界を特定できません。 |
| Speaker checkpoint is no longer available. Run the workflow again. | チェックポイントがありません。まだ何もキャプチャされていないか、キャプチャが失われています。 |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | グループの境界が変わりました。グループに入ってくる接続が、前回の実行と違います。 |
| Scoped Regenerate currently supports AUDIO group boundaries only. | 対応していないDATAの境界です。オーディオ以外のものがグループに入ってきています。 |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | グループ外のDATAに依存しています。下流のノードが、キャプチャされていないグループ外のデータを必要としています。 |

ほかのメッセージも考え方は同じです。Queue Promptでワークフローをもう一度実行してから、Regenerateしてください。

## グループ単位のRegenerate {#scoped-regenerate}

Regenerateがグループ単位で動く場合（AutomaticまたはCurrent Groupで、Speakerが使えるグループに入っている場合）、ワークフロー全体は実行し直しません。

- **グループに入ってくるオーディオは、通常の実行（Queue Prompt）のたびにキャプチャされます。** Regenerateはこのキャプチャしたオーディオを再利用するので、グループより上流の重い処理（オーディオの読み込み、生成、加工）は再実行**されません**。
- Speakerを含む**グループの中**のノードは、現在の値で計算し直されます。
- **グループの外から**届く設定（モデル、数値、スイッチ）は最新のものが使われます。どれかを変更していれば、再実行では新しい値が使われます。
- **Pause：** 実行はSpeakerで止まり、下流は実行されません。**Pass：** 再実行のあと、ワークフローはSpeakerの下流へ進みます。
- キャプチャで**固定された上流のデータ**だけを変えても（たとえばグループより前で、ソースファイルやシードを変えても）、グループ単位のRegenerateは使えるようになりません。どのみちキャプチャしたオーディオが再利用されるからです。こうした変更を反映するには、Queue Promptを使います。
- 通常の**Queue Promptは、実行が成功したあとにキャプチャを更新します。** Regenerateはキャプチャをそのまま残すので、Regenerateは何度でも繰り返せます。ページを再読み込みするとキャプチャのない状態から始まるので、まず一度ワークフローを実行してください。
- 何かが変わったのにグループ単位の再実行ができない場合、Regenerateは押せる状態のままで、クリックするとその理由が表示されます。

## Continue {#continue}

**Pause**でSpeakerの結果が正常に出たあと、**Continue**はその結果をそのまま再利用し、Speakerより**下流**だけを実行します。Speaker、それより前のノード、上流の重いオーディオ生成は再実行**されません**。ComfyUIの通常の実行キャッシュが使えなくなっていても、Continueは止めたときのSpeakerの結果を再利用します。

- **Pause時のみ。** PauseでRunまたはRegenerateが成功すると、その結果がContinue用に保持されます。**Pass**では、ワークフローがもともと止まらずに下流へ進むので、Continue用の結果は保持されません。例外が1つあります。Passでも、Manual Selectionで編集したあとは、Continueが編集したリージョンを前回の結果のボーカルに適用し、Speakerを実行し直さずに下流へ進みます。
- **下流は最新の状態で動きます。** 止めたときのSpeakerの結果は固定されていますが、そのあとのノードは**現在の**値を使います。たとえば、Pauseで止め、Speakerのあとのゲインやエフェクトを変えてからContinueすると、同じSpeakerの結果が新しい設定を通ります。
- **何度でも繰り返せます。** どのContinueも同じ止めたときの結果を使うので、Speakerを実行せずに下流のノードを調整し、またContinueできます。ContinueがSpeakerの新しい結果を作ることはありません。
- **RegenerateとContinueの違い。** **Regenerate**はSpeakerを計算し直します（グループ単位のときは、グループの入力から）。**Continue**は現在の止めたときの結果をそのまま使い、下流へ進みます。PauseでRegenerateが成功すると、それ以降のContinueで使われる結果が置き換わります。

### Continueを使えない場合 {#when-continue-cannot-be-used}

Continueが再利用するのは、いまのSpeakerとまだ一致している結果だけです。Speakerの結果を変えるような変更（Speakerの設定、上流やグループ内の関係する変更、ローダーのスイッチ）をすると、それまでの結果は古くなります。まずPauseでRegenerate（またはRun）してください。その結果が、Continueで使われるようになります。例外は、同じオーディオに対するManual Selectionでの編集と**Clear Regions**で、Continueはそれらのリージョンを止めたときのボーカルに直接適用します。その間に別のダイアライゼーションモデルを選んでいても同じで、Continueは編集したリージョンを送り、そのモデルは実行しません。自動の結果で別のモデルが選ばれている場合は古い結果になるため、先にRunかRegenerateを行ってください。

**NexusToolsが黙って別の処理に切り替えることはありません。** Continue用の結果がない、壊れている、古い、または下記の上限のために保持されなかった場合、NexusToolsは**止まります**。理由を示すメッセージが表示され、キューには何も追加されません。Speakerも上流も実行し直さず、ワークフロー全体も実行しません。

| メッセージ | 意味 |
| --- | --- |
| No Speaker Continue checkpoint is available. | まだ何も保持されていません。まずPauseでワークフローを実行してください。 |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | 保持していた結果がないか、壊れています。 |
| Speaker changed. Regenerate before Continue. | 止めたときの結果のあとで、Speakerが変更されました。 |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | オーディオが[Continueチェックポイントの上限](#continue-checkpoint-limit)（この例では3分）より長かったためです。上限は、このSpeakerの⚙パネルにあります。 |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | 下流のノードが、保持した結果の外から来るデータを必要としています。 |
| Nothing after Speaker to continue. | Speakerの下流に出力ノードがありません。 |
| Speaker preview audio is no longer available. Run the workflow again. | PassでManual Selectionを編集したあとのContinueです。前回の結果のプレビューオーディオが失われています。 |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | PassでManual Selectionを編集したあとのContinueです。プレビューオーディオがフルスケール（デジタルで扱える最大レベル）を超えているため、使えません。 |

ほかのメッセージも考え方は同じです。Queue Promptでワークフローをもう一度実行してから、Continueしてください。

### Continueチェックポイントの上限 {#continue-checkpoint-limit}

Continueチェックポイント（保存された途中結果）の上限は、Continue用に保持する止めたときの結果の、最大の長さです。**1 minute**、**3 minutes**（デフォルト）、**5 minutes**、**10 minutes**、**20 minutes**から選びます。このSpeakerの⚙パネル（**Continue > Maximum audio duration**）にある設定で、ワークフローと一緒に保存されます（[設定](#settings)を参照）。

- 対象はContinue用に保持するもの**だけ**です。Speakerが処理できる長さを制限することはなく、Regenerateにも影響しません。
- それより長いオーディオも通常どおり処理されます。Continue用の結果が保持されないだけで、Continueはその旨を表示します。
- 変更は**これからの**実行にだけ反映されます。例：上限が3分のときに4分のオーディオを処理すると、Continue用の結果は保持されません。そのあと上限を5分に上げても、既存の結果に保持分が追加されるわけではありません。PauseでSpeakerをもう一度RunまたはRegenerateしてから、Continueしてください。

### 再読み込みや再起動のあと {#after-a-reload-or-a-restart}

Continue用の結果は、現在のページのセッションに属します。ページを再読み込みしたあと、ワークフローを開き直したあと、ComfyUIを再起動したあとは、残っていると考えないでください。Continueの前に、PauseでSpeakerをもう一度RunまたはRegenerateしてください。

## 設定 {#settings}

Speakerを選択し、ComfyUIの選択ツールボックスの⚙をクリックすると、**Speaker Settings**が開きます。これらは**このノード**の設定です。ノードと一緒にワークフローに保存され、Speakerをコピーや複製すれば、設定も一緒に引き継がれます。2つのSpeakerにそれぞれ別の設定を持たせることもできます。

| セクション | 設定 |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration)（ms単位）。 |
| **Regenerate** | [Regenerate Scope](#regenerate-scope)。 |
| **Continue** | **Maximum audio duration**：[Continueチェックポイントの上限](#continue-checkpoint-limit)。 |
| **Pause \| Pass** | **New node behavior**：新しいSpeakerをPauseとPassのどちらで始めるか。Save as defaultを使うときだけ意味があり、このSpeaker自体はノード上で設定したPause \| Passのままです。 |
| **Notifications** | このSpeakerがPauseで止まったときの知らせ方：**Global**（NexusToolsの設定に従う）、または**Custom**（このノード独自の選択）。**Beep**（音を選べます）か**Beep Visual**（エフェクトと色、Center AlertならAlert Messageを選べます）のどちらか1つ、またはどちらも使わない。 |
| **Waveform** | 各話者レーンの色とvocals / non-vocalsの波形の色、話者・vocals・non-vocalsの各レーンの高さ、レーン間の**Waveform Gap**（0〜16 px）。レーンを高くしてノードに収まらなくなると、ノードが自動的に大きくなります。 |
| **Buttons** | **Regenerate**、**Continue**、**Manual Selection**（オンのとき）、**Clear Regions**の色。PauseとPassには、NexusToolsのPauseとPassの色（*Settings > NexusTools > Appearance*）が使われます。 |

パネルを開いている間は、変更がノードにそのまま表示されます。保存するまでは何も確定しません。

- **Save**：設定をこのSpeakerに適用します。新しいMinimum Region Durationは、次のRunまたはRegenerateから使われます。
- **Save as default**：このSpeakerに保存したうえで、この設定を、**新しく作る**Speakerすべての初期値にします。既存のSpeakerとワークフローは、それぞれの設定のままです。Notificationsは初期値に含まれず、新しいSpeakerはGlobalになります。
- **Reset**は保存した初期値を、**Factory reset**は組み込みの設定（とPause）を表示します。どちらもNotificationsをGlobalに戻します。どちらも、それだけでは何も保存しません。
- それ以外の方法（×、Escape、パネルの外をクリック）でパネルを閉じると、キャンセルになります。

保存した初期値は、*Settings > NexusTools > Node Defaults*でエクスポート、インポート、リセットできます。Speakerが独自の設定を持つようになる前に保存されたワークフローのSpeakerは、当時このインストール環境でSpeakerに使われていた設定で開きます。より新しいNexusToolsで保存された設定は、表示はされますが変更できません。パネルにその旨が表示されます。

![Speaker Settingsパネル：Diarization、Regenerate、Continue、Pause | Pass、Notifications、Waveform、Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

結果の内容を記述したデータで、これを読み取るノードやスクリプトのためのものです。`schema_version` 1：`num_speakers_detected`、`segments`（それぞれ`start_sec`、`end_sec`、`speaker_index`を持ちます。`speaker_index`は0から始まり、0が`speaker_1`です）、`notes`、`source`。`source`は`automatic`、`edited`（保存した編集済みのリージョンで自動の結果を置き換えた）、`manual`のいずれかです。
