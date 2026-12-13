# Modulation {#modulation}

Modulationは、音をゆっくり規則的に変化させ続けることで、音に動きを与えるエフェクトです。声を厚くするコーラス、シュワーと流れるフランジャー、音程が揺れるビブラート、音量が脈打つトレモロ、ロボットや宇宙人のようなうなりを出すリングモジュレーター、そして古いテープやレコードの不安定な回転を作れます。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で**FX**タブを開き（または検索欄に名前を入力し）、**Modulation**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブの多くのファクトリープリセットには、すでにModulationが入っています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップ（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）の**FX**エリアにあり、専用のタブの下にコントロールが並びます。どの変更もリアルタイムで聞けます。**FX**タブにあるModulationの行の末尾の **?** 、またはFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 厚みのある声、重ねたような声、夢の中のような声：**Chorus**。
- ゆっくりとシュワーと流れる音、「ジェット機」のような音やアンドロイドらしい色付け：**Delay**を短くした**Flanger**。
- 揺らぐ声（水中、酔っている、具合が悪い、宇宙人）：**Vibrato**。
- 脈打つように揺れる音量（途切れかけた信号、ヘリコプターのような脈動）：**Tremolo**。
- ロボット、ダーレク、宇宙人、金属的な声：**Ring**。
- 傷んだテープ、蓄音機、レコードの不安定な回転：**Wow / Flutter**。
- 音程を一定のまま変えるには[Pitch Shift](#doc/guides/pitch_shift)を使います。繰り返しには[Echo](#doc/guides/echo)、ステレオトラックを広げるには[Stereo Width](#doc/guides/stereo_width)を使います。

## 設定 {#settings}

- **Profile**：**Default**に続いて、Modulationを使うカタログのプリセット名のプロファイル（下の表）が並び、その後に自分のプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileの一覧かファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Type**（デフォルト**Chorus**）：モジュレーションの種類です。選んだTypeで使わないコントロールはグレー表示になります（値はそのまま残ります）。
  - **Chorus**：音のコピーを1〜4つ作り、それぞれをゆっくり変化する量だけ少し遅らせて、元の音と混ぜます。何人もが同時に声を出しているような、厚く広がった音になります。
  - **Flanger**：数ミリ秒だけ遅らせ、その遅れを変化させたコピーを1つ、元の音と混ぜます。中が空洞のような、シュワーと流れる音になります。
  - **Vibrato**：遅れが変化するコピーだけが聞こえます。音程が上下に揺れます。
  - **Tremolo**：音量が規則的に下がっては戻ります。
  - **Ring**：リングモジュレーターです。音に**Freq**の一定のトーンを掛け合わせ、声に含まれるすべての周波数を、Freqの分だけ上下にずらします。声は本来の自然な響きを失い、金属的でロボットのような音になります。
  - **Wow / Flutter**：傷んだテープやレコードの回転の揺れです。ゆっくりしたずれ（ワウ、1秒に0.55回）に、速く小さなずれ（フラッター、1秒に6.5回、深さの15 %）を重ねます。コピーだけが聞こえます。
- **Rate**（0.05〜20 Hz、1 Hzまでは0.01 Hz刻み、それより上は0.1 Hz刻み、デフォルト0.8 Hz、Chorus・Flanger・Vibrato・Tremolo）：モジュレーションの速さで、1秒あたりの周期の数です。**遅くする**と（0.1〜1 Hz）、穏やかに漂う動きになります。**速くする**と（5〜10 Hz）、せわしなく震える音やフラッターになります。
- **Depth**（0〜20 ms、0.1 ms刻み、デフォルト3 ms、Chorus・Flanger・Vibrato・Wow / Flutter）：コピーの遅れが動く幅です。**大きくする**と、音程の揺れが強く、流れる幅が広くなります。目安は、コーラスで1〜5 ms、ビブラートで0.3〜2 ms、テープやレコードで0.15〜1.2 msです。
- **Depth**（0〜100 %、デフォルト50 %、Tremolo）：音量がどこまで下がるかです。**100 %** にすると、周期ごとに無音まで下がります。**小さくする**と、穏やかな脈動になります。
- **Delay**（0.1〜50 ms、0.1 ms刻み、デフォルト18 ms、ChorusとFlanger）：**Depth**で動かす前の、コピーの基本の遅れです。コーラスなら15〜30 ms、フランジャーなら0.5〜5 msが目安です（デフォルトの18 msはコーラス向けの値なので、フランジャーにするときは下げてください）。
- **Voices**（1〜4、デフォルト2、Chorus）：コピーの数です。**増やす**と、より厚いアンサンブルになります。それぞれの動きは、周期の中で均等にずらして配置されます。
- **Freq**（1〜2000 Hz、デフォルト60 Hz、Ring）：リングモジュレーターのトーンの周波数です。**低め**（30〜60 Hz）では、ブーンとうなるロボットになります。**高め**（200〜500 Hz）では、金属的な宇宙人のような音になり、言葉は聞き取りにくくなります。約10 Hzより下では、速いトレモロのように聞こえます。
- **Mix**（0〜100 %、デフォルト40 %、Chorus・Flanger・Ring）：元の音に混ぜる、モジュレーションをかけた音の量です。**0 %** では元の音だけ、**100 %** ではモジュレーションをかけた音だけになります。Vibrato、Tremolo、Wow / Flutterは常に全体にかかります。

| プロファイル | Type | 設定 |
|---|---|---|
| Default | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1.2 ms |
| Underwater | Vibrato | Rate 0.3 Hz, Depth 1.5 ms |
| Ghost | Chorus | Rate 0.8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0.25 Hz, Depth 1 ms, Delay 1.5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0.4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0.8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0.4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0.8 ms |
| Hallucination | Vibrato | Rate 0.9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0.3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0.3 ms |
| Early Talkies | Wow / Flutter | Depth 0.5 ms |
| Analog Tape | Wow / Flutter | Depth 0.25 ms |
| Vinyl | Wow / Flutter | Depth 0.15 ms |

## 設定の組み合わせ方 {#how-the-settings-work-together}

- Typeで隠れたコントロールも値を保っています。**Type**を元に戻すと、前の値のまま戻ります。
- Chorus、Flanger、Vibrato、Wow / Flutterでは、音程の揺れは**Depth**と**Rate**のどちらを上げても大きくなります。Rateが速いときはDepthを小さくし（**Alien 2**：7 Hz、0.4 ms）、Rateが遅いときはDepthを大きくできます（**Underwater**：0.3 Hz、1.5 ms）。
- **Delay**が、ChorusとFlangerの性格を決めます。1 ms前後ではシュワーと流れるフランジャーに、約15 ms以上では別々の声（コーラス、重ねた声）に聞こえます。
- **Wow / Flutter**にはRateがありません。2つの速さは固定で、テープの傷み具合は**Depth**だけで決まります。**Ring**にもRateはなく、**Freq**だけが速さを決めます。
- ステレオトラックでは、ChorusとFlangerは右チャンネルの動きを左より4分の1周期先に進め、広がりのある、動くステレオイメージ（それぞれの音が左右のどこに定位しているか）を作ります。Vibrato、Tremolo、Ring、Wow / Flutterは左右で同じです。
- 動きはタイムラインに合わせて決まります。どの実行でも、Continueのあとでも、リアルタイム再生中に別の位置へ移動したあとでも同じです。

## 映像作品での使い方 {#cinematic-uses}

- 古い録音：**Gramophone**（**Device**）、**Vintage Recording**、**Early Talkies**、**Analog Tape**、**Vinyl**（**Processing**）は、**Wow / Flutter**を1.2 ms（傷んだ蓄音機）から0.15 ms（状態のよいレコード）までの深さで使い、ノイズや[Device](#doc/guides/device)、[Tone](#doc/guides/tone)と組み合わせています。**Memory**（**Creative**：0.8 ms）は、思い出の中の声に同じ不安定さを与えます。
- ロボットやクリーチャー：**Robot**（Ring 50 Hz、Mix 80 %、そのあとに短い[Echo](#doc/guides/echo)）、**Cyborg**（Ring 55 Hz）、**Monster**（Ring 35 Hz、Mix 30 %、音程を下げる[Pitch Shift](#doc/guides/pitch_shift)のあと）、**Alien**（380 HzのRingと速いビブラート、音程を上げるピッチシフトのあと）、**Android**（ゆっくりしたフランジャー、Delay 1.5 ms）。
- 夢や超自然的な声：**Ghost**と**Dream**（ゆっくりしたコーラス、Mix 50 %）、**Telepathy**（3声）、**Hallucination**（ビブラート）、**Inner Voice**（かすかなコーラス、Mix 15 %）。
- **Double Voice**（**Creative**）：25 ms遅れてゆっくり動くコーラスの声を1つ重ね、さらに数セントのピッチシフトを加えます。同じ俳優が2人で話しているように聞こえます。
- **Underwater**（**Space**）：こもった部屋の響きのあとに、ゆっくりしたビブラート。

## 制限事項 {#limitations}

- **Flanger**にはフィードバックがありません。穏やかに流れる音で、ハードウェアのフランジャーのような、強くクセのある「ジェット機」の音にはなりません。
- **Mix**を100 %にした**Ring**は元の声を何も残さず、周波数をずらしたコピーだけになります。元の音と混ぜて使ってください（ファクトリープロファイルは25〜80 %）。
- 動きは常に、なめらかで規則的な波（サイン波）です。ほかの波形、テンポ同期、ランダムな動きはありません。コーラスの各声の違いは、周期の中の位置だけです。
- VibratoとWow / Flutterでは、音がわずかに遅れます（Vibratoは最低0.5 ms、Wow / Flutterは約2 ms以上）。単独では聞き取れませんが、処理していない同じ声を別のトラックで混ぜると気づくことがあります。
- **Extend**はありません。オーディオの終わりからはみ出す数ミリ秒は、10 msのフェードで切られます。
- リアルタイム再生と実行の音は同じです。
