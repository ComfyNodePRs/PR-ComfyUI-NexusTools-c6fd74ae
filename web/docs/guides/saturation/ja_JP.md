# Saturation / Distortion {#saturation-distortion}

Saturation / Distortionは、音の波形のピークを丸めるエフェクトです。これによって新しい倍音（元の音に関連した高い音の成分で、アナログ機材の「色」のもと）が加わります。**Drive**が低ければ軽い温かみと密度が、Driveが高ければはっきりとひずんだ攻撃的な音が得られます。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で、ライブラリの**FX**タブを開き（または検索欄に名前を入力し）、**Saturation / Distortion**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブのファクトリープリセットのいくつかには、すでに含まれています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、専用のタブの下にコントロールが並びます。変更はすべてリアルタイムで聞こえます。**FX**タブの行末にある **?** と、FXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 細く聞こえる声や、きれいすぎる声：少しDriveをかけると、温かみ、密度、存在感が加わります（アナログ機材や「テープ」のような色付け）。
- モンスター、悪魔、ロボットの声：Driveを高くすると、ざらつきと攻撃性が出ます。ピッチシフトのあとに使うのが一般的です。
- 埋もれずに抜けてほしい放送風や予告編風の声：数 dBのDriveを、Mixで元の音と混ぜます。
- 特定の機器（ラジオ、電話、拡声器）の音を作る用途には向きません。それは[Device](#doc/guides/device)エフェクトの役割です。音を大きくするなら[Gain](#doc/guides/gain)を使います。

## 設定 {#settings}

![MixerストリップのFXエリアにあるSaturation / Distortionタブ（Balancedプロファイル）](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**：ファクトリープロファイルの**Light**、**Balanced**（デフォルト）、**Heavy**に続いて、自分で保存したプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileリストまたはファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Drive**（ドライブ。0〜24 dB、0.5 dB刻み、デフォルト6 dB）：音をどれだけ強くサチュレーションに押し込むかです。**0 dB**では何も変わりません。**上げる**と倍音が増え、小さな部分が大きくなって密度の高い音になり、さらに上げるとはっきりひずみます。**下げる**と控えめな温かみになります。2〜6 dBで色付け、10 dB以上でディストーションになります。
- **Mix**（0〜100 %、1 %刻み、デフォルト100 %）：サチュレーションをかけた音を、元の音にどれだけ混ぜて聞かせるかです。**0 %** は元の音のままです。**下げる**と、元の音の明瞭さを保ったまま、その下でサチュレーションが厚みを加えます（パラレルサチュレーションと呼ばれる手法です）。
- **Output**（-24〜+12 dB、0.5 dB刻み、デフォルト0 dB）：Mixのあと、最後にかかるゲインです。レベルが自動で補正されることはなく、Driveをかけると小さな部分が大きくなります。Drive 6 dBで約+2 dB、24 dBではほぼDriveの値そのものだけ大きくなります。Outputをその分だけ下げておけば、エフェクトを**ON** / **OFF**で切り替えたとき、音量ではなく色付けの違いを比べられます。

| Profile | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## 設定の組み合わせ方 {#how-the-settings-work-together}

- Mixを低く、Driveを高くすると、言葉の明瞭さを保ちつつ、その下にざらつきを加えられます。
- 入力の音も重要です。入力が大きいほど、強くサチュレーションがかかります。前段に[Compressor](#doc/guides/compressor)を置くと、色付けが安定します。
- Drive 0 dBまたはMix 0 %で、さらにOutputが0 dBなら、オーディオはまったく変わりません。

## 映像作品での使い方 {#cinematic-uses}

- **Creative**：**Demon**（8 dB）と**Monster**（12 dB）は、ピッチシフトのあとでひずませます。**Demon in Cathedral**（**Combination**）は、さらにそのあとに大きな空間を加えます。
- **Processing**：**Advertising**（3 dB）、**Movie Trailer**（5 dB、Mix 60 %）、**Radio Announcer**（2 dB、Mix 50 %）は、圧縮した声に密度を加えます。**Analog Tape**（5 dB、Mix 80 %）は、テープらしい色付けのため、チェーンの先頭にこのエフェクトを置いています。
- 使い古されたスピーカーや、怒りに満ちた声：**Heavy**（16 dB、Output -3 dB）。

## 制限事項 {#limitations}

- Outputが0 dBなら、フルスケール（0 dBFS、デジタルオーディオで扱える最大レベル）のサンプルはフルスケールのままです。カーブはピークを丸めるだけで、それ以上に押し上げることはありません。
- カーブは滑らかな1種類だけで、波形の上半分と下半分に同じようにかかります。トーンコントロールも、ディストーションの種類の選択もありません。仕上がりは、後ろに置いた[Tone](#doc/guides/tone)で整えてください。
- 最も強い設定を明るい音に使うと、元の音と関係のない耳障りな音も加わります（このエフェクトは、それを防ぐための高い内部レートでの処理を行っていません）。クリエイティブなディストーション向けで、マスタリングで使うような繊細なサチュレーションには向きません。
- 遅延は生じません。実行結果は、リアルタイムで聞いたとおりになります。
