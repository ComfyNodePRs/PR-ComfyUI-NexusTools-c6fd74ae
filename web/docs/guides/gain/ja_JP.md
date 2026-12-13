# Gain {#gain}

Gainは、音を一定の量だけ、デシベル（dB）単位で大きくしたり小さくしたりするエフェクトです。それ以外は何も変えません。音色も、ダイナミクス（音量の起伏）も、ステレオイメージもそのままです。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で、ライブラリの**FX**タブを開き（または検索欄に名前を入力し）、**Gain**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブのファクトリープリセットのほとんどに含まれています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップの**FX**エリア（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）にあり、専用のタブの下にコントロールがあります。変更はすべてリアルタイムで聞こえます。**FX**タブの行末にある **?** と、FXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- エフェクトチェーン通過後の音を、ドライ音（エフェクトをかける前の音）と同じレベルに戻します。こうすると**ON** / **OFF**を切り替えたとき、音量ではなく音そのものを比べられます。
- 次のエフェクトへの入り方を強めたり弱めたりします。[Compressor](#doc/guides/compressor)、[Limiter](#doc/guides/limiter)、[Saturation / Distortion](#doc/guides/saturation)の前に置くと、それらのかかり具合が変わります。
- 時間とともに変わるレベルをそろえる用途には向きません。それは[Compressor](#doc/guides/compressor)の役割です。ミックスの中でのトラック全体の音量は、[Mixer](#doc/nodes/NexusTools_Mixer)のストリップにある**Level**フェーダーで調整します。

## 設定 {#settings}

![MixerストリップのFXエリアにあるGainタブ](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain**（ゲイン。-24〜+24 dB、0.1 dB刻み、デフォルト0 dB）：スライダーとdBの入力欄です。**上げる**と大きくなり、+6 dBで波形の高さ（振幅）がほぼ2倍になります。**下げる**と小さくなり、-6 dBでほぼ半分になります。**0 dB** ではオーディオはまったく変わりません。-24〜+24 dBの範囲外の値を入力すると受け付けられず（入力欄が赤くなります）、元の値のままになります。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- チェーンの中のGainは、置いた位置で働きます。[Compressor](#doc/guides/compressor)の前なら圧縮のかかり具合が変わり、後ろなら仕上がりの音量だけが変わります。
- Gainにはプロファイルがありません。他のエフェクトにある**Profile**、**Save Profile**、**Load Profile**は表示されません。1つのチェーンに複数のGainを入れると、その値が単純に足し合わされます。

## 映像作品での使い方 {#cinematic-uses}

- ファクトリープリセットでは、Gainで音量をドライの声に合わせています。たとえば**Walkie-Talkie**は+2.5 dB、**AM Radio**は+10 dB、**Cathedral**は-3.5 dB、**Megaphone**は-9 dBです。ふつうはプリセットの最後のエフェクトです。
- **Processing**のプリセット（**Clean Dialogue**、**Voice Over**、**Podcast**など）では、[Compressor](#doc/guides/compressor)と最後の[Limiter](#doc/guides/limiter)の間に置かれています。声の最終的な音量をGainで決め、ピークはLimiterが抑えます。

## 制限事項 {#limitations}

- Gainは出力を制限しません。持ち上げるとピークが0 dBFS（デジタルオーディオで扱える最大レベル）を超え、クリッピングすることがあります。クリッピングさせたくない場合は、後ろに[Limiter](#doc/guides/limiter)を置いてください。
- 遅延は生じません。実行結果は、リアルタイムで聞いたとおりになります。
- このエフェクトが**Test Gain**という名前だった頃に保存したワークフローやMixerプリセットも、そのまま開けます。名前が変わっただけで、同じエフェクトです。
