# Radio Events {#radio-events}

Radio Eventsは、トランシーバーなどの無線機がセリフの前後に立てる音を加えるエフェクトです。送信ボタンのカチッというクリック、受信機のザッというノイズ、ビープ、自分で用意した効果音、そして声の下にかすかに流れるヒスノイズを加えられます。声そのものは変えません。帯域の狭い、ひずんだ無線の声にするには、その前に[Device](#doc/guides/device)を置きます。

このページに出てくる用語：

- **送信**（Transmission）：無線で送られるひとまとまりの話し声です。送信ボタンを押してから離すまでを指します。
- **PTT**（Push-to-talk、送信ボタン）：無線機の送信ボタンです。押すときと離すときに短いクリック音がします。
- **スケルチ**（Squelch）：誰も話していない間、受信機を無音に保つ回路です。信号が届いたときと途切れたときに、開閉にともなって短いザッというノイズが出ます。
- **ロジャービープ**（Roger Beep）：送信ボタンを離したときに一部の無線機が出すビープで、「どうぞ」の合図です。CB無線機は機種ごとに独自の音を持っています。
- **コーテシートーン**（Courtesy tone）：話し手が話し終えたあとに、レピーター（無線を中継して再送信する中継局）が出すビープで、チャンネルが空いたことを知らせます。
- **キャリア**（Carrier）：無線の信号そのものです。ここでは、誰かが送信している間に聞こえる、開いたチャンネルのかすかなヒスノイズを指します。

**FX Loader - NexusTools**で**FX**タブを開き（または検索欄に名前を入力し）、**Radio Events**をクリックすると、**CHAIN**の末尾に追加されます。Radio Eventsを使うファクトリープリセットを追加することもできます（**Presets**タブ、[カタログ](#doc/guides/fx_catalogue)）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)のトラックまたはMaster、あるいは[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)のストリップ）にあり、動かしながらリアルタイムで聞けます。FXタブにあるRadio Eventsの行の **?** 、またはストリップのFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- トランシーバー、CB無線、警察無線、軍用無線、インターホンのセリフ：クリックやビープが、聞き手に「これは無線だ」と伝えます。Deviceのプリセットと同じように、声を無線の音にする[Device](#doc/guides/device)のあとに置きます。
- Mixerのリージョンや別々のセリフに分かれた会話：セリフごとに1回の送信になり、それぞれに開始音と終了音が付きます（**Trigger** = **Sample Boundaries**）。
- フレーズの合間が自然なまま（ルームトーンが入ったまま）の長い録音：**Trigger** = **Speech Detection**にすると、音量からフレーズを見つけます。
- SFやゲームのシーンで、「通信終わり」の合図としてロジャービープやコーテシートーンを鳴らす。
- 無線の声そのもの（帯域が狭く、ひずんだ声）には[Device](#doc/guides/device)を使います。常に流れるヒスノイズやハムノイズには[Noise](#doc/guides/noise)、音切れ、グリッチ、チューニングには[Signal](#doc/guides/signal)を使います。

## 設定 {#settings}

MixerとVoice ChangerのFXエリアでは、**Simple**は主な設定（**Trigger**、**Threshold**、**PTT Press**、**Squelch In**、**Roger Beep**、**PTT Release**、**Squelch Tail**、**Level**、**Carrier**、**Extend**）だけを、**Advanced**はすべての設定を表示します。隠れた設定も値はそのままで、効果は続きます（[FXのコントロール](#doc/nodes/NexusTools_Mixer#fx-controls)を参照）。

- **Profile**：**Default**に続いて、ファクトリープリセットでのRadio Eventsの設定が、そのプリセット名で並びます（**Walkie-Talkie**、**CB Radio**、**Police Radio**、**Military Radio**、**Intercom**、**Helmet Comms**、**Squelch Burst**、**Squelch Tail**、**Roger Beep**、**Repeater Courtesy Tone**、**Custom Start and End**、**All Events Combined**、**Walkie Bad Reception**）。その後に自分のプリセットが並びます。コントロールを動かすと、プロファイルが変更済みと表示されます（例：**CB Radio · Modified**、または**Custom**）。**Save Profile** / **Load Profile**については[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)を参照してください。

### 送信の検出 {#finding-the-transmissions}

- **Trigger**（デフォルト**Sample Boundaries**）：送信がどこで始まり、どこで終わるかを、エフェクトがどう判断するかを選びます。
  - **Sample Boundaries**：2つのデジタル無音にはさまれたオーディオのひとまとまりを、それぞれ1回の送信とみなします。デジタル無音とは、サンプルの値がゼロかほぼゼロの状態です。Mixerのリージョンの間にできるすき間や、セリフとセリフの間の完全な無音がこれにあたります。ルームトーンが残っている合間では、送信は終わりません。
  - **Speech Detection**：音量（10 msごとに測定）が**Threshold**を超えるフレーズを、それぞれ1回の送信とみなします。最後に大きな音が鳴ってから**Hold**の時間が経つと、送信が終わります。50 ms以下の短い音は無視されます。
- **Silence**（Sample Boundariesのとき、-120〜-40 dB、デフォルト-90 dB）：デジタル無音とみなす音量の上限です。**上げる**と、静かな部分（かすかな余韻、ごく小さなノイズ）も無音とみなされるため、送信が早めに終わり、細かく分かれやすくなります。**下げる**と、完全なデジタル無音だけで送信が終わります。
- **Min Gap**（Sample Boundariesのとき、50〜300 ms、デフォルト300 ms）：2つの送信を分ける無音の最短の長さです。**上げる**と、短いすき間はつながり、送信の数が減ります。**下げる**と、短い無音のたびに新しい送信が始まり、そのたびにクリックやビープが鳴ります。
- **Threshold**（Speech Detectionのとき、-80〜0 dB、デフォルト-42 dB）：話し声とみなす音量です。**上げる**と、大きなフレーズだけが反応し、小さな声の言葉を拾い損ねることがあります。**下げる**と、息づかいや背景ノイズにも反応することがあります。
- **Hold**（Speech Detectionのとき、50〜2000 ms、デフォルト450 ms）：送信を終わらせるのに必要な合間の長さです。**上げる**と、1回の送信が複数のフレーズにまたがり、終了音は最後の言葉からさらに遅れて鳴ります。**下げる**と、短い合間のたびに送信が終わります。

### 開始音 {#start-sounds}

- **PTT Press**（Push-To-Talk Press、Off / On、デフォルトOn）：送信ボタンを押すクリック音で、送信の0.12 s前に鳴ります。
- **Squelch In**（Off / On、デフォルトOff）：受信機のスケルチが開くときの80 msのザッというノイズで、送信の直前に鳴ります。
- **Intro Beep**（Off / On、デフォルトOff）：送信の直前に鳴り終わる250 msのビープです。高さは**Beep Freq**の2.5倍です。
- **Start File**（デフォルトNone）：自分で用意する開始音です。ComfyUIのinputフォルダーにあるオーディオファイルを選びます（Load Audioと同じ一覧で、モノラルにまとめられます）。送信が始まる位置で鳴り終わります。**None**にすると、ファイルは使いません。

### 終了音 {#end-sounds}

終了音のどれかをオンにするか、別のロジャービープを選ぶと、**Extend**も自動でオンになり、最後のセリフの終了音が最後まで聞こえるようになります。

- **Roger Beep**（デフォルト**Generic Two-Tone**）：送信の終わりに鳴るビープです。
  - **Off**：ビープなし。
  - **Generic Two-Tone**：70 msのトーンが2つ。1つ目は**Beep Freq**、2つ目はその1.6倍の高さです。
  - 実在する20機種のCB無線機のビープ。それぞれの録音を分析し（音程、スイープ、音色、長さ）、そこから作り直した音です：**Globephone GS-480DX**、**HAM International Concorde II**、**HAM International Multimode II**、**Lafayette AFS-805 MKII**、**Lafayette AFS-805B**、**Major M688**、**Midland 7001**、**Midland ALAN 8001**、**Midland ALAN 87**、**Petrusse Pacific 2002 RE**、**President Grant DX**、**President Jackson MK1**、**President Lincoln**、**Sommerkamp TS-2000DX**、**Sommerkamp TS-790 DX**、**Super Galaxy**、**Super Star 360FM**、**Super Star 3900 MK1**、**Swiss Wipe 2000**、**Westland 707**。
- **PTT Release**（Off / On、デフォルトOn）：送信ボタンを離すクリック音で、ロジャービープの直後に鳴ります。
- **Squelch Tail**（Off / On、デフォルトOff）：信号が途切れて受信機のスケルチが閉じるときの230 msのザッというノイズで、ボタンを離すクリック音のあとに鳴ります。
- **Courtesy**（Off / On、デフォルトOff）：レピーターのコーテシートーンです。100 msのトーンが2つ（800 Hz、続いて600 Hz）で、ほかの終了音の0.35 s後に鳴ります。
- **End File**（デフォルトNone）：自分で用意する終了音です。ComfyUIのinputフォルダーにあるオーディオファイルを選びます。ほかのすべての終了音のあとに鳴ります。

### レベル・ビープ・ヒスノイズ {#level-beeps-and-hiss}

- **Level**（-60〜0 dB、デフォルト-16 dB）：すべての開始音と終了音の音量です。**上げる**と、クリックやビープが大きくなります。**下げる**と、声の下で控えめに鳴ります。
- **Beep Freq**（Beep Frequency。**Intro Beep**がオン、または**Roger Beep**が**Generic Two-Tone**のときに有効、300〜3000 Hz、デフォルト1000 Hz）：Intro Beepと、汎用のロジャービープの高さです。**上げる**と、鋭く細いビープになります。**下げる**と、こもったビープになります。
- **Roger Level**（**Roger Beep**がOff以外のときに有効、-24〜+6 dB、デフォルト0 dB）：ほかの音に対するロジャービープの音量です。0 dBで**Level**と同じになります。
- **Roger Pitch**（**Roger Beep**がOff以外のときに有効、-12〜+12 st、デフォルト0 st）：ロジャービープの高さを半音（st）単位で上下させます（12半音で1オクターブ）。0では、録音どおりの高さ（CB無線機の場合）、または**Beep Freq**の高さ（汎用の場合）です。
- **Roger Length**（**Roger Beep**がOff以外のときに有効、25〜400 %、デフォルト100 %）：高さを変えずに、ロジャービープを長くしたり短くしたりします。100 %では、録音どおりの長さ（CB無線機の場合）、またはトーン1つあたり70 ms（汎用の場合）です。**上げる**と、ゆっくりした長いビープになります。**下げる**と、ピッという短い音になります。
- **Carrier**（-90〜-20 dB、デフォルトOff）：開いたチャンネルのような、かすかなヒスノイズです（5 kHzより上の高域は含みません）。送信の間だけ鳴ります。-90 dBで**Off**になります。-48〜-36 dBあたりで、声の下にはっきり聞こえます（プリセットでは-46、-48、-36 dBを使っています）。
- **Seed**（0〜9999、デフォルト1）：クリック音、スケルチのノイズ、ヒスノイズのランダムなパターンを、別のものに変えます。
- **Extend**（Extend Duration、Off / On、デフォルトOn）：オーディオの終わりよりあとに来る終了音を残します。MixerのトラックやMasterでは、終了音が鳴り終わるまでタイムラインが延びます。リアルタイム再生では、終了音が鳴り終わるまで再生が続きます。**Off**にするとタイムラインの長さは変わらず、終わりからはみ出す終了音はフェードアウトします。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- まず送信を見つけ（**Trigger**とその2つのコントロール）、次にそれぞれの送信の前に開始音を、あとに終了音を付けます。開始音と終了音は自由に組み合わせられます。
- 送信は、FXチェーンに入ってきた時点のオーディオから見つけます。そのため、Radio Eventsより前に[Noise](#doc/guides/noise)や[Signal](#doc/guides/signal)を置いても、すき間が隠れたり、偽のすき間ができたりすることはありません。ノイズはずっと鳴り続けますが、クリックやビープは元のオーディオのセリフに合わせて鳴ります。
- **Sample Boundaries**では、開始音は次の順に並びます：**Start File**（送信の始まりで鳴り終わる）、**Intro Beep**（20 ms前に鳴り終わる）、**PTT Press**（0.12 s前）、**Squelch In**（0.09 s前）。どの開始音も、送信の0.35 sより前や、前の送信の終わりより前に始まることはありません（それより長いStart Fileは声と重なります）。
- **Speech Detection**では、すべての開始音が、検出されたフレーズの始まりで鳴り始めます。そのため、フレーズの最初の瞬間と重なります。終了音は、最後に大きな音が鳴ってから**Hold**の時間が経ったところで始まります。
- 終了音は次の順に続きます：**Roger Beep**、**PTT Release**（10 ms後）、**Squelch Tail**、**Courtesy**（0.35 s後）、**End File**。
- **Level**がすべての開始音と終了音の音量を決め、**Roger Level**がそこからさらにロジャービープだけを上げ下げします。**Carrier**は独自の音量を持ちます。
- **Extend**は終了音をオンにすると自動でオンになりますが、あとから再びオフにすることもできます。

## 映像作品での使い方 {#cinematic-uses}

- トランシーバー：**Walkie-Talkie**プリセット（Deviceファミリー）。PTT Press、Beep Freqを1400 HzにしたGeneric Two-Tone、PTT Release、Squelch Tail、-46 dBのキャリア。
- CB無線のトラック運転手：**CB Radio**プリセットは**President Lincoln**のロジャービープを使います。別の機種を試し、**Roger Pitch**と**Roger Length**で自分だけの音にできます。
- 警察の通信指令：**Police Radio**（PTT Press、PTT Release、Squelch Tail、ビープなし、送信中はかすかなヒスノイズ：**Carrier** -44 dB）。**Police Radio in Office**は、さらに部屋の響きを加えます。
- 軍用：**Military Radio**（PTT Press、Squelch In、PTT Release）。パイロットや宇宙飛行士には**Helmet Comms**（Intro Beepと、Beep Freqを1010 HzにしたGeneric Two-Tone、クリックなし）。
- レピーターやアマチュア無線：**Repeater Courtesy Tone**（Squelch Tailのあとにコーテシートーン）。
- 電波状態の悪い無線：**Walkie Bad Reception**（Radio Eventsの前にSignalの音量の揺れと音切れ、-36 dBのキャリア）。
- オリジナルの効果音：**Custom Start and End**を選び、inputフォルダーから**Start File**と**End File**を選びます。

## 制限事項 {#limitations}

- リアルタイム再生では、実行時と同じように開始音を声より前に鳴らすため、エフェクトは0.35 s先読み（ルックアヘッド）します。そのため、音が聞こえ始めるのはPlayの0.35 s後です（1つのチェーンにRadio Eventsが2つあるときは0.7 s後）。再生ヘッドは聞こえている位置を示します。**Loop**では、終了音が鳴り終わってから次の周回が始まります。
- オーディオが最後のセリフの直後に終わる場合、その終了音を聞くには**Extend**が必要です。Voice Changerでは、変換に送られる声の長さは変わりません（終わりからはみ出す終了音は、そこではフェードアウトします）。セクション自身の出力と再生には、余韻が最後まで残ります。
- **Sample Boundaries**には、本当のデジタル無音（**Silence**以下で、**Min Gap**より長いもの）が必要です。セリフの合間にルームトーンがある録音は、全体で1回の送信になります。**Speech Detection**を使うか、リージョンに分けてください。
- CB無線機のロジャービープは、録音の音程と音量を分析して作り直したものです。元の音に近いものの、録音そのものではありません（NexusToolsには録音は含まれていません）。
- **Start File**や**End File**は、ComfyUIのinputフォルダーにあるファイルでなければなりません。ファイルが見つからないと、実行はエラーで止まります。リアルタイム再生ではブラウザーがファイルを読み込み、読み込みが終わると聞こえるようになります。
