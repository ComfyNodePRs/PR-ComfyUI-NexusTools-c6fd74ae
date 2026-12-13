# Limiter {#limiter}

Limiterは、音のすべてのサンプルを**Ceiling**以下に収めるエフェクトです。Ceilingを超えそうなピークだけを、できるだけ短い時間だけ下げます。Ceilingより下の音は変わりません。チェーンの最後に置く安全装置で、クリッピング（デジタルで扱える最大レベルを超えて押し込まれた音の、耳障りなバリバリという音割れ）を起こさずに音を大きくできます。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で、ライブラリの**FX**タブを開き（または検索欄に名前を入力し）、**Limiter**をクリックすると、**CHAIN**の末尾に追加されます。ふつうはそこが正しい位置です。**Presets**タブのファクトリープリセットの多くは、すでにLimiterで終わっています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、専用のタブの下にコントロールが並びます。変更はすべてリアルタイムで聞こえます。**FX**タブの行末にある **?** と、FXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 音を大きくする処理（[Gain](#doc/guides/gain)、CompressorのMakeup、[Saturation / Distortion](#doc/guides/saturation)）のあと：ピークが0 dBFS（デジタルオーディオで扱える最大レベル）を超えてクリッピングするのを防ぎます。
- Masterの最後：ミックス全体の上限レベルを固定します。
- 声を全体的に大きくしたいとき：Limiterの前でレベルを上げ、ピークはLimiterに任せます。
- 大きな言葉と小さな言葉の差をそろえる用途には向きません。それはピークだけでなくレベル全体に働く[Compressor](#doc/guides/compressor)の役割です。単純な音量の変更なら[Gain](#doc/guides/gain)を使います。

## 設定 {#settings}

![MixerストリップのFXエリアにあるLimiterタブ（Balancedプロファイル）](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**：ファクトリープロファイルの**Transparent**、**Balanced**（デフォルト）、**Fast**に続いて、自分で保存したプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileリストまたはファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Ceiling**（シーリング。-12〜0 dBFS、0.1 dB刻み、デフォルト-1 dBFS）：サンプルが到達できる最大レベルです。**下げる**と、より多くのピークが抑えられ、仕上がりは小さくなります。**上げる**と、0 dBFSに近づき、大きくなります。-1 dBFSが一般的な値です（[制限事項](#limitations)を参照）。
- **Release**（リリース。10〜1000 ms、デフォルト100 ms）：ピークのあと、どれだけ速くレベルが戻るかです。**短くする**と全体に大きくなりますが、強くかけるとポンピング（レベルが上下するのがわかる状態）やひずみとして聞こえることがあります。**長くする**と滑らかでクリーンになりますが、ピークのたびに音が下がったままの時間が長くなります。

| Profile | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## 設定の組み合わせ方 {#how-the-settings-work-together}

- Limiterがみずからレベルを上げることはありません。強く突っ込むほど（前段の[Gain](#doc/guides/gain)を上げるほど）、よく働きます。ピークを数 dB下げる程度なら気づかれませんが、それ以上になると音が平坦になり、処理が耳につきます。
- 上限レベルを決めるのはCeilingで、Releaseはピークのあとの戻り方を決めるだけです。

## 映像作品での使い方 {#cinematic-uses}

- **Processing**のプリセット**Clean Dialogue**、**Advertising**、**Movie Trailer**、**Voice Over**、**Radio Announcer**、**News Broadcast**、**Street Interview**、**Podcast**、**ASMR**は、音量を決める[Gain](#doc/guides/gain)の直後に、-1 dBFS（Release 50〜150 ms）のLimiterを置いて終わります。**Cinema Dialogue**は余裕を多めに取り、-2 dBFSです。
- テンポよく大きく聞かせる放送風の声：**Fast**プロファイル、または**Advertising**や**Radio Announcer**の50 msのRelease。

## 制限事項 {#limitations}

- 5 msの先読み（ルックアヘッド）を行います。音を再生する少し前に読み取る仕組みで、ピークが届いた時点ではすでに下げてあります。そのためMixerの再生中は、Limiterを入れたストリップが5 ms遅れます。Mixerは他のトラックも同じだけ遅らせるので、全体の同期はずれません。実行時の出力はまったく遅れません。この遅延はLimiterを**OFF**にしても残るため、オン・オフを切り替えてもトラックの位置はずれません。
- レベルはピークの5 ms前に一段で下がります（Attackのコントロールはありません）。下げる量が非常に大きいと、クリックやバリッというざらついた音として聞こえることがあります。その場合は、Limiterに入るレベルのほうを下げてください。
- チェックするのは各サンプルのレベルで、サンプルとサンプルの間の波形ではありません。コンバーターを通して再生したり、MP3やAACなどの圧縮フォーマットに書き出したりすると、波形がCeilingをわずかに超えることがあります。-1 dBFSのように少し余裕を残すのが一般的なのはそのためです。
- ステレオトラックの両チャンネルは一緒に下げられます。そのため、ステレオイメージ（それぞれの音が左右のどこに定位しているか）は動きません。
