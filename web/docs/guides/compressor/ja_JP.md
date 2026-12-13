# Compressor {#compressor}

Compressorは音量のばらつきを整えるエフェクトです。音が**Threshold**を超えて大きくなると、その分を穏やかに、または強めに下げます。声は近く、安定して聞こえ、音楽の下でも聞き取りやすくなります。小さな部分は変わりません。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で、ライブラリの**FX**タブを開き（または検索欄に名前を入力し）、**Compressor**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブのファクトリープリセットの多くには、すでに含まれています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、専用のタブの下にコントロールが並びます。変更はすべてリアルタイムで聞こえます。**FX**タブの行末にある **?** と、FXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 小さく話す言葉と大きく話す言葉の差が激しい声：大きな言葉を下げ、セリフ全体を一定のレベルにそろえます。
- 音楽や環境音の上でもはっきり聞かせたいセリフやナレーション：レベルが安定し、声が前に出ます。
- 「放送」や「予告編」風の声：Thresholdを低く、Ratioを高く、Attackを短くすると、ラジオやCMのような密度の高い、前に張り出した音になります。
- 一定のレベルを超えるピークを止める用途には向きません。それは[Limiter](#doc/guides/limiter)の役割です。フレーズ間の背景ノイズを下げるなら[Gate / Expander](#doc/guides/gate_expander)、単純な音量の変更なら[Gain](#doc/guides/gain)を使います。

## 設定 {#settings}

![MixerストリップのFXエリアにあるCompressorタブ（Balancedプロファイル）](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**：ファクトリープロファイルの**Gentle**、**Balanced**（デフォルト）、**Strong**に続いて、自分で保存したプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileリストまたはファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Thresh.**（Threshold、スレッショルド。-60〜0 dB、0.5 dB刻み、デフォルト-18 dB）：これを超えた音が下げられるレベルです。**下げる**と、より多くの音が抑えられ、密度が高く平坦な音になります。**上げる**と、いちばん大きな言葉だけが処理されます。話し声なら-30〜-18 dBあたりから始めるのが一般的です。
- **Ratio**（レシオ。1:1〜20:1、5:1までは0.1刻み、それ以降は0.5刻み、デフォルト4:1）：Thresholdを超えた部分をどれだけ強く下げるかです。4:1では、Thresholdより4 dB大きい音が、Thresholdより1 dBだけ大きい音になって出てきます。**上げる**と、より強く平坦な、「つぶれた」音になります。**下げる**と、穏やかで自然になります。自然なセリフには2:1〜3:1、放送風の声には4:1〜6:1が目安です。1:1では圧縮されません。さらにMakeupも0 dBなら、オーディオはまったく変わりません。
- **Knee**（ニー。0〜24 dB、0.5 dB刻み、デフォルト6 dB）：圧縮がどれだけなだらかに始まるかです。**0 dB**では、Thresholdで一気に圧縮が始まり（「ハードニー」）、大きな言葉でそれが聞き取れることがあります。**上げる**と、Thresholdの前後の範囲で徐々にかかるようになり（Kneeの半分だけThresholdより下から始まります）、柔らかく目立たなくなります。
- **Attack**（アタック。0.1〜200 ms、デフォルト10 ms）：音が大きくなったとき、どれだけ速く下げるかです。**短くする**と、言葉の出だしまで捉えますが、声がこもって聞こえ、低い声では低音がひずむことがあります。**長くする**と、言葉の出だしが抑えられる前に通り抜け、パンチのある音になります。
- **Release**（リリース。10〜2000 ms、デフォルト120 ms）：音が小さくなったとき、どれだけ速くレベルが戻るかです。**短くする**と密度は上がりますが、レベルが上下するのが聞こえることがあります（ポンピングと呼ばれる現象です）。**長くする**と滑らかになりますが、大きな言葉のあとの小さな言葉まで下がったままになることがあります。
- **Makeup**（メイクアップゲイン。-12〜+24 dB、0.5 dB刻み、デフォルト0 dB）：圧縮のあとに加えるゲインです。圧縮すると音は小さくなりますが、Makeupが自動で設定されることはありません。Compressorを**ON** / **OFF**で切り替えても同じ音量に聞こえるところまで上げてください。そうしないと、音量の大きいほうが常に良い音に聞こえてしまいます。

| Profile | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## 設定の組み合わせ方 {#how-the-settings-work-together}

- どれだけ下げるかはThresholdとRatioで決まります。Thresholdが低く、Ratioが高いほど、音は大きく下げられます。Kneeは圧縮のかかり始めを柔らかくするだけで、AttackとReleaseは音に追従する速さを決めるだけです。
- どれだけ強く働くかは入力の音で決まります。前段の[Gain](#doc/guides/gain)や、もともと大きな録音は、より多くの音をThresholdの上へ押し上げます。

## 映像作品での使い方 {#cinematic-uses}

- クリーンなセリフ、映画やドキュメンタリーのセリフ：**Processing**のプリセット**Clean Dialogue**（-24 dB、2.5:1）、**Cinema Dialogue**（-22 dB、3:1）、**Documentary**（-24 dB、2:1、遅めの20 ms / 250 ms）は、[Tone](#doc/guides/tone)のあとで穏やかに圧縮します。
- 放送とCM：**Advertising**（-28 dB、6:1、3 ms / 80 ms）、**Movie Trailer**（-30 dB、6:1）、**Radio Announcer**（-30 dB、5:1）、**News Broadcast**、**Voice Over**はより強く圧縮し、そのあと[Gain](#doc/guides/gain)と[Limiter](#doc/guides/limiter)でチェーンを締めくくります。
- **Podcast**はCompressorを2つ直列に使います。全体のレベルを整える遅いもの（-26 dB、3:1）と、ピークだけを捉える速いもの（-14 dB、6:1、2 ms）です。**ASMR**（-30 dB、3:1、柔らかい10 dBのKnee）は、ごく小さな音のディテールを耳元まで引き寄せます。
- **Street Interview**は適度に圧縮し（-26 dB、2.5:1、15 ms / 150 ms）、**News Broadcast**より自然なダイナミクスを残します。
- **Inner Voice**（**Creative**）は、4 dBのMakeupで圧縮してからモジュレーションと空間系に送り、すぐそばで聞こえる親密な心の声を作ります。

## 制限事項 {#limitations}

- ステレオトラックの両チャンネルは、大きいほうに合わせて一緒に下げられます。そのため、ステレオイメージ（それぞれの音が左右のどこに定位しているか）は動きません。
- 入ってきた音にその場で反応し、先読みはしません。遅延は生じませんが、Attackが長いと、大きな音の最初の瞬間は処理されずに通ります。
- 出力が0 dBFS（デジタルオーディオで扱える最大レベル）を超えるのは防ぎません。Makeupでそこまで押し上げてしまうこともあります。後ろに[Limiter](#doc/guides/limiter)を置いてください。
- 実行結果は、リアルタイムで聞いたとおりになります。
