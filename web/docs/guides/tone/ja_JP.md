# Tone {#tone}

Toneは、声の音色を手早く整えるエフェクトです。ランブル（低いゴロゴロ音）を取り除き、厚みや空気感を加え、箱鳴り（狭い箱の中のようなこもった響き）をすっきりさせ、声を前に出します。専用のフィルターを持っているので、ストリップの[EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx)が変わることはありません。

**FX Loader - NexusTools**で**FX**タブを開き（または検索欄に名前を入力し）、**Tone**をクリックすると、**CHAIN**の末尾に追加されます。ファクトリープリセットの多くが、すでにToneを使っています（**Presets**タブ、[カタログ](#doc/guides/fx_catalogue)）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、動かしながらリアルタイムで聞けます。FXタブにあるToneの行の **?** 、またはストリップのFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- コンプレッサーの前でセリフを整える：Low Cutでランブルやハンドリングノイズ（マイクに触れたときのゴソゴソ音）を抑え、Mudを少し下げて声をすっきりさせます。
- 放送風や予告編風の声：WarmthとPresenceを上げ、Airを少し足します。
- こもった、くすんだ声のキャラクター（夢、心の声、難聴）：AirとPresenceを下げます。
- 好きな周波数をピンポイントで補正したい場合は、Toneではなくストリップのイコライザー（EQ）を使います。Toneの周波数は固定です。
- 電話、無線機、スピーカーの音には[Device](#doc/guides/device)を使います。低域と高域をカットするだけでなく、機器特有の共振やひずみも加えます。

## 設定 {#settings}

- **Profile**：**Default**に続いて、ファクトリープリセットでのToneの設定が、そのプリセット名で並びます（Behind Glass、Through Mask、Ghost、Demon、Android、Monster、Inner Voice、Dream、Telepathy、Anonymous、Slow Motion、Hearing Loss、Clean Dialogue、Cinema Dialogue、Advertising、Movie Trailer、Documentary、Voice Over、Radio Announcer、News Broadcast、Street Interview、Podcast、ASMR、Analog Tape、Vinyl）。その後に自分のプリセットが並びます。コントロールを動かすと、プロファイル名に「· Modified」が付きます。**Save Profile** / **Load Profile**については[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)を参照してください。Defaultは素通しの設定ではない点に注意してください。Low Cut 80 Hz、Warmth +2 dB、Mud 0 dB、Presence +3 dB、Air +2 dB、Output 0 dBです。
- **Low Cut**（Off、1 Hz〜1 kHz、デフォルト80 Hz）：この周波数より下の音を、なだらかにカットします（12 dB/オクターブ：周波数が半分になるごとに12 dB小さくなります）。**上げる**と細くなり、ランブルや低音のこもりが減ります。300 Hzを超えると、電話のような小さな声になります。**下げる**かOffにすると、低域がすべて残ります。セリフでは60〜120 Hzが一般的です。
- **Warmth**（-12〜+12 dB、デフォルト+2 dB）：約150 Hzより下の帯域全体を上げ下げします（ローシェルフ）。**上げる**と太く深く、近い音になります（いわゆる「ラジオボイス」）。**下げる**と軽く、細くなります。
- **Mud**（-12〜+12 dB、デフォルト0 dB）：350 Hzを中心とした帯域を上げ下げします（ベル型：その周波数でいちばん強く効き、離れるほど弱くなります）。**下げる**（マイナス）と、すっきりして、箱鳴りや「段ボール」のような響きが減ります。**上げる**と、厚ぼったくこもった音になります。セリフを整えるなら-2〜-3 dBがよく使われます。
- **Presence**（-12〜+12 dB、デフォルト+3 dB）：言葉がいちばん聞き取りやすくなる4 kHzを中心としたベル型です。**上げる**と前に出て聞き取りやすくなりますが、上げすぎると耳障りになります。**下げる**と奥に引っ込み、柔らかく、くすんだ音になります。
- **Air**（-12〜+12 dB、デフォルト+2 dB）：約11 kHzより上の帯域全体を上げ下げします（ハイシェルフ）。**上げる**と明るく、息づかいが感じられる開放的な音になります。**下げる**と暗く、こもった、古びた音になります。
- **Output**（-24〜+24 dB、デフォルト0 dB）：音色を整えたあとにかかるゲインです。ブーストすると音は大きくなります。足したブースト量とほぼ同じだけOutputを下げれば、元のレベルに戻ります。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- 処理の順番は固定で、Low Cut、Warmth、Mud、Presence、Air、最後にOutputです。各バンドはそれぞれの帯域だけに働くため、互いにほとんど影響しません。
- Low CutがOffで、すべてのゲインが0 dBなら、音は変わりません。
- ブーストすると、後段のエフェクトへの入力も強くなります。コンプレッサーはより深くかかり、リミッターはより多くのピークを抑えます。
- ProcessingのプリセットではToneが先頭に置かれ、そのあとにコンプレッサーとリミッターが続きます。そのため、コンプレッサーは音色を整えたあとの声に反応します。

## 映像作品での使い方 {#cinematic-uses}

- クリーンなセリフ：**Clean Dialogue**プロファイル（Low Cut 80 Hz、Mud -2 dB、Presence +1.5 dB）。もう少し厚みと空気感がほしければ**Cinema Dialogue**。
- 予告編やラジオのアナウンサー：**Movie Trailer**または**Radio Announcer**（Warmth +4〜+6 dB、Presence +2.5〜+3 dB、Air +2 dB）のあとにコンプレッサーを置きます。
- 親密な声：**ASMR**（Low Cut 40 Hz、Warmth +4 dB、Air +5 dB）。
- こもった聞こえ方：**Hearing Loss**（Presence -6 dB、Air -12 dB）のあとに[Device](#doc/guides/device)を置き、[Noise](#doc/guides/noise)で耳鳴りのような持続音を加えます。
- 窓越しの声：[Perspective](#doc/guides/perspective)のあとに**Behind Glass**（Low Cut 250 Hz）。

## 制限事項 {#limitations}

- 5つの周波数とLow Cutの傾きは固定です。バンドを動かしたり、幅を狭めたり広げたりはできません。それにはストリップのEQを使います。
- 音の大小にかかわらず、すべての音を同じように整えます。耳障りな「サ行」の音をそれが出た瞬間だけ抑えることも、ノイズを取り除くこともできません。
- サンプルレートの低いオーディオ（約24 kHz未満）では、Airの周波数がサンプルレートの45 %まで下がります。そこで扱える上限だからです。
- 遅延も余韻も加えません。リアルタイムで聞く音と実行結果は同じになります。
