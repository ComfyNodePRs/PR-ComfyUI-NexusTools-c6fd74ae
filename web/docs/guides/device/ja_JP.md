# Device {#device}

Deviceは、音をスピーカーや機械から鳴っているように聞かせるエフェクトです。トランシーバー、電話、拡声器、テレビ、ノートPC、蓄音機などを再現できます。その機器が再生できる帯域だけを残し（深い低音も、高い高音も出ません）、筐体の鳴り、機器のコンプレッションやひずみ、さらに必要ならデジタルの劣化を加えます。映画の音響編集では、こうした処理を「futz（ファッツ）」と呼びます。

**FX Loader - NexusTools**で**FX**タブを開き（または検索欄に名前を入力し）、**Device**をクリックすると、**CHAIN**の末尾に追加されます。Deviceのプリセットをはじめ、多くのプリセットの土台になっています（**Presets**タブ、[カタログ](#doc/guides/fx_catalogue)）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、動かしながらリアルタイムで聞けます。FXタブにあるDeviceの行の **?** 、またはストリップのFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 劇中の電話、無線機、インターホン、場内放送（PA）、テレビから聞こえる声。
- ローファイな質感やデジタルの質感：サンプルレートやビット深度を落とす、電話回線の符号化、ハードクリッピング。
- クリエイティブなキャラクター（ロボット、アンドロイド、回想）：Creativeのプリセットが控えめに使っています。
- 回線に乗るザーッというノイズ、ハム、パチパチ音には[Noise](#doc/guides/noise)を加えます。音の途切れ、フェージング（電波の強弱による音量の揺れ）、パケットの欠落には[Signal](#doc/guides/signal)を加えます。PTT（送信ボタン）のクリック音やロジャービープには[Radio Events](#doc/guides/radio_events)を使います。
- 壁やドアの向こうの声には[Perspective](#doc/guides/perspective)を使います。単純な音色の補正なら[Tone](#doc/guides/tone)、温かみのあるサチュレーションだけなら[Saturation / Distortion](#doc/guides/saturation)です。

## 設定 {#settings}

MixerとVoice ChangerのFXエリアでは、**Simple**は主な設定（**Low Cut**、**High Cut**、**Res. Freq**、**Res. Gain**、**Squash**、**Drive**、**Output**）だけを、**Advanced**はすべての設定を表示します。隠れた設定も値はそのままで、効果は続きます（[FXのコントロール](#doc/nodes/NexusTools_Mixer#fx-controls)を参照）。

- **Profile**：**Default**に続いて、ファクトリープリセットでのDeviceの設定が、そのプリセット名で並びます（Walkie-Talkie、CB Radio、Police Radio、Military Radio、Vintage Telephone、Mobile Phone、Megaphone、AM Radio、FM Radio、Laptop、Gramophone、Codec Degradation、Clipping、Underwater、Robot、Cyborg ... 全35種類）。その後に自分のプリセットが並びます。コントロールを動かすと、プロファイル名に「· Modified」が付きます。**Save Profile** / **Load Profile**については[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)を参照してください。
- **Mono**（Off / On、デフォルトOff）：1つのスピーカーから鳴っているように、両チャンネルを1つにまとめます。ステレオトラックはステレオのままで、左右から同じ音が出ます。片側にパンした音は6 dB小さくなります。
- **Low Cut**（Off、1 Hz〜2 kHz、デフォルト300 Hz）：機器が出せる最も低い周波数で、これより下の音はカットされます。**上げる**と、小さく細い機器になります（小型スピーカーは300〜600 Hzあたりから下が出ません）。**下げる**と、大きな筐体になります。
- **High Cut**（Off、1 Hz〜20 kHz、デフォルト3.4 kHz）：機器が出せる最も高い周波数で、これより上の音はカットされます。**下げる**と、くすんだ、こもった音になります（電話は約3〜3.4 kHz、AMラジオは4.5 kHzまで）。**上げる**と、クリアで現代的な音になります。
- **Slope**（12 dB/octまたは24 dB/oct、デフォルト24 dB/oct、Low CutかHigh CutがOnのときだけ有効）：カットした周波数の外側で、音がどれだけ急に消えていくかです（1オクターブあたりのdB）。24 dB/octはより急で、本物の小型スピーカーらしく聞こえます。12 dB/octはなだらかです。
- **Res. Freq**（Resonance frequency、共振周波数。Off、1 Hz〜8 kHz、デフォルト1.5 kHz）と**Res. Gain**（Resonance gain、共振ゲイン。-12〜+18 dB、デフォルト+3 dB、Res. FreqがOnのとき有効）：スピーカーや筐体が鳴る周波数と、その強さです。**ゲインを上げる**と、ホーンのような鼻にかかった、箱っぽい音になります。1 kHz付近なら「段ボール」のような鳴り、2〜3 kHzなら硬く突き刺さる無線機の音です。
- **Res. 2 Freq** / **Res. 2 Gain**（Off、1 Hz〜8 kHz／-12〜+18 dB、デフォルトOff / 0 dB、ゲインはRes. 2 FreqがOnのとき有効）：より複雑な筐体を表す、2つ目の共振です。
- **Res. Q**（0.3〜10、デフォルト2、共振がOnのとき有効）：共振の幅の狭さで、2つの共振に共通の設定です。**上げる**と、幅の狭いキンキンと鳴るピークになります。**下げる**と、幅の広い色付けになります。
- **Squash**（0〜100 %、デフォルト40 %）：機器自体のコンプレッション（無線機の自動音量調整や、電話の音声処理）です。**上げる**と、大きな言葉と小さな言葉のレベルが近づき、音が詰まって、やや小さくなります。0 %ではかかりません。
- **Drive**（0〜24 dB、デフォルト4 dB）：アンプやスピーカーのひずみです。**上げる**と、ざらついた、壊れかけた音になり、音量も上がります。0 dBではかかりません。
- **Clip**（Off、-40〜-0.5 dB、デフォルトOff）：このレベルを超えるピークをすべて平らに切り落とします（ハードクリッピング）。**下げる**と、荒くビリビリとした、過大入力でつぶれた音になり、ピークは小さくなります。-6 dBで無理をしている拡声器、-18 dBでひどく過負荷になった回線の音です。
- **Rate**（Off、2〜48 kHz、デフォルトOff）：デジタル機器のサンプルレート、つまり1秒間に音を何回測るかです。**下げる**と高域が減り、元の音にない音の成分による、粒っぽく金属的なざらつきが出ます（エイリアシング。典型的な「デジタル」っぽい音です）。16 kHzで現代の携帯電話の通話、8 kHzで古いデジタル無線や電話回線の音になります。
- **Bits**（Off、1〜16ビット、デフォルトOff）：ビット深度、つまり測ったレベルをどれだけ細かく記録するかです（16ビットがCD品質）。**下げる**と、特に小さな部分でざらつきとノイズが増えます。8ビット以下ではっきりとつぶれた音になります。
- **µ-law**（Off / On、デフォルトOff）：デジタル電話回線で使われる8ビットの符号化方式（µ-law、G.711規格）です。声に寄り添う軽い粒子感が加わります。Bitsを8にした場合より、小さな部分の細部がよく残ります。
- **Output**（-24〜+24 dB、デフォルト0 dB）：Deviceの処理のあとにかかるゲインで、レベル合わせに使います。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- 処理の順番は固定で、Mono、Low Cut / High Cut、2つの共振、Squash、Drive、Clip、Rate、µ-law、Bits、最後にOutputです。
- 帯域のカットはひずみより前にあります。本物の小型スピーカーと同じように、DriveとClipはすでに細くなった音を加工します。
- SquashはDriveより前にあります。Squashでレベルをそろえるので、大きな言葉でも小さな言葉でも、ひずみ具合がほぼ同じになります。
- Squashは下がったレベルを持ち上げず、Driveはレベルを変えます。**Output**で補正するか、ファクトリープリセットと同じように後ろに[Gain](#doc/guides/gain)を置いて補正してください（ファクトリープリセットの最後のエフェクトはGainです）。
- Rateを設定すると、下げたレートの約45 %より上の帯域もすべてカットされます。そのため、Rateを使っているときは、High Cutはそれより低い場合にだけ効きます。
- MonoがOff、2つのカットと2つの共振がOff、Squash、Drive、Clip、Rate、BitsがOffまたは0、µ-lawがOffなら、音は変わりません。

## 映像作品での使い方 {#cinematic-uses}

- トランシーバー：**Walkie-Talkie**プロファイル（Mono、500 Hz〜3 kHz、2.3 kHzと1 kHzの共振、Squash 60 %、Drive 10 dB）。クリック音とスケルチ（無音時に入るザッというノイズ）は[Radio Events](#doc/guides/radio_events)で加えます。
- 固定電話の通話：**Vintage Telephone**（400 Hz〜3 kHz、2つの共振、Drive 10 dB）。デジタル回線なら**Codec Degradation**（200 Hz〜3.6 kHz、Rate 8 kHz、µ-law）。
- 携帯電話：**Mobile Phone**（100 Hz〜7 kHz、Rate 16 kHz）に、[Signal](#doc/guides/signal)のPacket Lossを組み合わせます。
- 拡声器：**Megaphone**（600 Hz〜4.5 kHz、強い共振、Drive 16 dB、Clip -6 dB）のあとに、大きな[Space](#doc/guides/space)を置きます。
- 古いラジオ：**AM Radio**（120 Hz〜4.5 kHz、Squash 70 %）に、[Noise](#doc/guides/noise)のStaticと、Signalの軽いFadingを組み合わせます。
- デジタルなロボット：**Android**（Rate 16 kHz、Bits 10）または**Cyborg**（Bits 8、Drive 4 dB）。

## 制限事項 {#limitations}

- 機器の聞こえ方を模したもので、本物の電話のコーデック（デジタル回線が使う符号化）や、実在するスピーカーの録音を再現するものではありません。
- Rateのざらつきは意図的なものです。きれいなコンバーターのように、レートを下げる前に高域をフィルターで取り除くことはしていません。
- 遅延も余韻も加えません。リアルタイムで聞く音と実行結果は同じになります。
