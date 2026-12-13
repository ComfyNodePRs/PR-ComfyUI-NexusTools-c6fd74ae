# Signal {#signal}

Signalは、通信そのものを不安定にするエフェクトです。声が途切れる、大きくなったり小さくなったりする、パケットが抜ける、デジタルのグリッチでつっかえる、そのまま完全に途絶える、あるいはラジオのチューニングを合わせていくように聞こえてくる、といった状態を作れます。

**FX Loader - NexusTools**で**FX**タブを開き（または検索欄に名前を入力し）、**Signal**をクリックすると、**CHAIN**の末尾に追加されます。Transmissionのプリセットと、いくつかのDeviceのプリセットがすでにSignalを使っています（**Presets**タブ、[カタログ](#doc/guides/fx_catalogue)）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、動かしながらリアルタイムで聞けます。FXタブにあるSignalの行の **?** 、またはストリップのFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 電波状態の悪い無線や電話：短い音切れ、ゆっくりとした音量の揺れ、パケットの欠落。
- デジタルの不具合：つっかえやザクザクしたグリッチ、途切れ途切れになるビデオ通話。
- 物語の山場：狙ったタイミングで信号が途絶える、またはラジオのチューニングが合うにつれてノイズの中から声が浮かび上がる。
- 機器による低域・高域のカット、ひずみ、ローファイな色付けには[Device](#doc/guides/device)を使います。空電ノイズ、ヒスノイズ、ハムノイズには[Noise](#doc/guides/noise)、通信の終わりのスケルチやロジャービープには[Radio Events](#doc/guides/radio_events)を使います。

## 設定 {#settings}

- **Profile**：**Default**に続いて、ファクトリープリセットでのSignalの設定が、そのプリセット名で並びます（CB Radio、Military Radio、Aircraft Radio、Mobile Phone、Speakerphone、AM Radio、Dropout、Signal Fading、Radio Tuning、Digital Glitch、Packet Loss、Codec Degradation、Bad Reception、Bad Reception 2、Signal Lost）。その後に自分のプリセットが並びます。コントロールを動かすと、プロファイル名に「· Modified」が付きます。**Save Profile** / **Load Profile**については[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)を参照してください。
- **Type**（デフォルトDropout）：通信に何が起きるかを選びます。選んだTypeで使わないコントロールはグレー表示になります（値はそのまま残ります）。
- **Dropout**（Rate、Length、Depth、Seed）：ランダムに、短い時間だけ音が落ち込みます。平均で1秒あたり**Rate**回、1回につき**Length**の長さだけ、**Depth**の分だけ下がります。
- **Fading**（Rate、Depth、Seed）：遠くのAM局や短波局のように、レベルがゆっくり滑らかに揺れ動きます。1秒あたり**Rate**回、0 dBからマイナス**Depth**までの間のランダムなレベルに移っていきます。
- **Packet Loss**（Length、Loss、Seed）：携帯電話やインターネット通話で起きる、途切れ途切れでロボットのような音切れです。こうした通話では声を短い断片（パケット）に分けて送っており、ここではその長さが**Length**です。そのうちいくつかが失われます。失われたパケットは、直前のパケットを半分のレベル（6 dB下）にしたもので置き換えられ、2つ続けて失われた場合の2つ目は無音になります。
- **Glitch**（Rate、Length、Seed）：平均で1秒あたり**Rate**回、**Length**の区間がつっかえます。その区間の最初の4分の1が、粗くザクザクした質感で4回繰り返されます。
- **Signal Lost**（At、Seed）：**At**までの0.8秒間に、30 msの音の断片がだんだん多く抜け落ちていき、**At**から最後まではまったく何も聞こえなくなります。
- **Radio Tuning**（At、Noise、Seed）：最初は声が細く（700 Hz〜2.2 kHzだけ）、空電ノイズと、音程が下がっていくピューという音に埋もれています（その音量が**Noise**）。そこから滑らかにクリアになり、**At**で完全にきれいに聞こえるようになります。雑音と口笛は[Noise](#doc/guides/noise#limitations)と同じく、ストリップのリージョンに従います。
- **Rate**（1秒あたり0.05〜10回、デフォルト0.5/s、Dropout・Fading・Glitch）：起きる頻度です。**上げる**と、音切れやグリッチが増え、音量の揺れが速く落ち着きのないものになります。**下げる**と、たまにしか起きず、ゆっくりとした揺らぎになります。
- **Length**（5〜1000 ms、デフォルト80 ms、Dropout・Packet Loss・Glitch）：1回の音切れ、1つのパケット、1回のグリッチの長さです。20 msが音声パケットの典型的な長さで、50〜200 msにすると、穴やつっかえがはっきり聞こえます。
- **Depth**（0〜90 dB、デフォルト60 dB、Dropout・Fading）：レベルが下がる量です。60 dB以上で音が消えます。3〜6 dBで穏やかな揺れ、12〜20 dBで明らかに不安定な信号になります。
- **Loss**（0〜50 %、デフォルト5 %、Packet Lossのみ）：失われるパケットの割合です。1つ失われると次も失われやすいため、実際に失われる量はやや多くなります（5 %で約7 %、10 %で約14 %）。1〜3 %でときどき引っかかる程度、10 %以上で途切れ途切れの通話になります。
- **At**（0〜600秒、デフォルト3.5秒、Signal Lost・Radio Tuning）：信号が途絶える時刻、またはラジオのチューニングが合う時刻です。ストリップのタイムラインの先頭からの秒数で指定します。
- **Noise**（-60〜0 dB、デフォルト-20 dB、Radio Tuningのみ）：ピューという音と空電ノイズのレベルです。**下げる**と、声がより早く、よりきれいに聞こえてきます。
- **Seed**（0〜9999、デフォルト1、すべてのType）：どのランダムなパターンを鳴らすかを選びます。音切れが起きる位置、失われるパケット、音量の揺れのカーブ、空電ノイズが決まります。同じSeedなら、いつもまったく同じパターンになります。別のSeedにすると、同じようにランダムな別のパターンになります。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- 影響を受ける量は、RateとLengthの組み合わせで決まります。DropoutとGlitchは、全体の時間のおよそRate × Lengthに作用します（0.5/s × 80 ms = 時間の4 %）。Rate × Lengthが1に達すると、すべての区間が影響を受けます。
- DropoutとSignal Lostは、切り替わりの前後を3 msかけてフェードするので、クリックノイズは出ません。Packet LossとGlitchは瞬時に切り替わるため、本物のデジタルエラーと同じように、切り替わりでクリックノイズが出ることがあります。
- Packet Lossは直前の音を繰り返します。伸ばした母音では滑らかに聞こえ、話し声ではロボットのように聞こえます。
- 穴が機器の音を切り取るように、Signalは[Device](#doc/guides/device)のあとに置きます。穴の間も空電ノイズを鳴らし続けたい場合は、[Noise](#doc/guides/noise)より前に置きます（Bad Receptionプリセットの順番：Device、Signalを2つ、そしてNoise）。
- 複数のSignalを重ねられます（FadingとDropoutなど）。同じTypeで同じSeedのものを2つ使うと、同じ瞬間に作用します。Seedを変えてください。

## 映像作品での使い方 {#cinematic-uses}

- 遠くの無線：**Signal Fading**プロファイル（Fading、0.35/s、18 dB）。穏やかな揺らぎなら**AM Radio**（0.25/s、3 dB）。
- 通信圏ぎりぎりのトランシーバー：**Bad Reception**（Fading 12 dB）と**Bad Reception 2**（Dropout、60 ms、40 dB）。
- 途切れ途切れのビデオ通話や携帯電話の通話：**Packet Loss**（20 ms、12 %）。ときどき引っかかる程度なら**Mobile Phone**（3 %）。
- 壊れた通信：**Digital Glitch**（1.5/s、140 ms）。
- ここぞという瞬間に信号が途絶える：**Signal Lost**（At 3.2 s）に、途絶えたあとも鳴り続ける[Noise](#doc/guides/noise)の空電ノイズを組み合わせます。
- ダイヤルを回して見つけた声：**Radio Tuning**（At 1.8 s）。

## 制限事項 {#limitations}

- 通信が不安定になったときの聞こえ方を模したもので、本物のネットワークや電話のコーデックをシミュレートするものではありません。
- パターンは、再生を始めた位置からではなく、ストリップが処理するオーディオの先頭（そのタイムライン）から数えられます。そのため、どの実行でも、どのContinueでも、リアルタイム再生中に別の位置へ移動しても、同じ瞬間には同じ結果になります。
- 遅延も余韻も加えません。リアルタイムで聞く音と実行結果は同じになります。
