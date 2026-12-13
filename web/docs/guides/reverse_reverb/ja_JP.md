# Reverse Reverb {#reverse-reverb}

Reverse Reverbは、それぞれの音の手前でリバーブをふくらませ、音が始まるところでぴたりと止めるエフェクトです。リバーブを逆再生したように聞こえ、幽霊、夢、回想シーンの声の定番です。言葉そのものは逆再生されません。逆向きに流れるのはリバーブだけです。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で**FX**タブを開き（または検索欄に名前を入力し）、**Reverse Reverb**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブのファクトリープリセット**Reverse Reverb**、**Ghost**、**Hallucination**には、すでにReverse Reverbが入っています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップ（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）の**FX**エリアにあり、専用のタブの下にコントロールが並びます。どの変更もリアルタイムで聞けます。**FX**タブにあるReverse Reverbの行の末尾の **?** 、またはFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- 幽霊、霊、あの世からの声：どの言葉も、何もないところから吸い込まれてくるように聞こえます。
- 夢、回想、幻覚、頭の中で聞こえる声：不自然な、「時間が逆に流れる」ような感覚。
- 1つの言葉や1つの効果音に向かって盛り上げる演出（ヒット音に向かうシュッという音）。
- 普通の部屋やホールの響きには[Space](#doc/guides/space)を、音のあとの繰り返しには[Echo](#doc/guides/echo)を使います。Reverse Reverbは音のあとには何も加えないので、余韻が欲しいときはそのあとにSpaceを置きます（**Ghost**のプリセットがそうしています）。

## 設定 {#settings}

MixerとVoice ChangerのFXエリアでは、**Simple**は主な設定（**Swell**、**Wet**、**Dry**、**Length**、**Width**、**Height**、**Decay**）だけを、**Advanced**はすべての設定を表示します。隠れた設定も値はそのままで、効果は続きます（[FXのコントロール](#doc/nodes/NexusTools_Mixer#fx-controls)を参照）。

- **Profile**：**Default**に続いて、Reverse Reverbを使うカタログのプリセット名のプロファイル（**Reverse Reverb**、**Ghost**、**Hallucination**。下の表）が並び、その後に自分のプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileの一覧かファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Swell**（0.1〜3 s、0.05 s刻み、デフォルト1 s）：それぞれの音の手前で、リバーブがふくらんでいく時間です。**長くする**と、ゆっくりと不気味に盛り上がり、言葉どうしがにじんで混ざります。**短くする**と、言葉の直前に「シュッ」と素早くふくらみ、話が聞き取りやすくなります。話し声なら0.5〜1 sが目安です。リアルタイム再生では、Swellの分だけ再生が遅れます（[制限事項](#limitations)を参照）。
- **Wet**（-60〜+12 dB、0.5 dB刻み、デフォルト-6 dB）：ふくらみの音量です。**Dry**（-60〜+12 dB、デフォルト0 dB）：元の音の音量です。下げると、声がより幽霊らしくなります（**Ghost**：-4 dB）。**Low Cut**（Off、または1〜1000 Hz、デフォルト80 Hz）：この周波数より下の低域を、ふくらみからだけ取り除きます（12 dB/オクターブのゆるやかなフィルター）。
- 部屋の設定は[Space](#doc/guides/space)と同じです：**Length**、**Width**（0.3〜500 m、デフォルト30 mと20 m）、**Height**（0.3〜300 m、デフォルト12 m）、**Walls (L)**、**Walls (W)**、**Floor**、**Ceiling**（0〜99 %、デフォルトはいずれも85 %）、**Decay**（0.05〜12 s、デフォルト2 s）、**HF Decay**（10〜150 %、デフォルト60 %）、**LF Decay**（50〜200 %、デフォルト110 %）、**Pre-delay**（0〜200 ms、デフォルト0 ms）、**Early Time**（10〜2000 ms、デフォルト80 ms）、**Early**（-24〜+12 dB、デフォルト0 dB）、**Late**（-40〜+12 dB、デフォルト0 dB）、**Stereo**（0〜100 %、デフォルト70 %）、**Seed**（0〜9999、デフォルト1）。それぞれの意味はSpaceのページのとおりです。ここでは、逆再生されるふくらみの形を決めます（下記参照）。

| プロファイル | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0.9 s | -3 dB | -4 dB |
| Hallucination | 0.6 s | -10 dB | 0 dB |

4つとも同じ部屋を使います：30 × 20 × 12 m、面85 %、Decay 2 s、HF Decay 60 %、LF Decay 110 %、Low Cut 80 Hz。

## 設定の組み合わせ方 {#how-the-settings-work-together}

- このエフェクトは部屋のリバーブを作り（[Space](#doc/guides/space)と同じモデル）、その最初の**Swell**秒分だけを取り出して、それぞれの音の手前に逆再生で置きます。リバーブの大きな始まりの部分が音の直前に、静かな終わりの部分がふくらみの始まりに来ます。そのため、ふくらみは最初はゆっくり、音に近づくにつれてどんどん速く大きくなります。
- **Decay**が、盛り上がり方の形を決めます。**Swell**に比べて**Decay**が長いと、ふくらみは始まりからある程度大きく、一定のペースで盛り上がります。**Decay**が短いと、音の直前までほとんど何も聞こえません。
- ふくらみは、リバーブそのものより長くはなりません。リバーブの長さはおよそPre-delay + 1.3 × Decay（LF Decayが100 %を超えるときは、さらに× LF Decay）+ 0.05 sで、デフォルトの部屋（Decay 2 s）では約2.9 sです。それより長い**Swell**にすると、リバーブ全体をそのまま使うだけで、それ以上は何も加わりません。リアルタイム再生でも実行でも同じです。
- **Pre-delay**は逆再生されると、ふくらみの終わりと音の間の短い無音になります。小さなすき間ができるので、それぞれの言葉がくっきり始まります。
- 初期反射はリバーブの最初の部分なので、逆再生ではふくらみのいちばん最後、音の直前に来ます。**Early**を上げると、各言葉の直前に、鋭くバラバラとした音のかたまりが入ります。
- ふくらみは音ごとに作られ、それらは足し合わされます。早口の話し声では、次の言葉のふくらみが、今の言葉の途中からもう盛り上がり始めます。**Swell**を短くするか、**Wet**を下げると、言葉どうしが分かれて聞こえます。

## 映像作品での使い方 {#cinematic-uses}

- **Reverse Reverb**（**Creative**）：エフェクト単体（Wet -4 dB）のあとに[Gain](#doc/guides/gain)。
- **Ghost**（**Creative**）：Reverse Reverb（Swell 0.9 s、Wet -3 dB、Dry -4 dB）のあとに、ゆっくりとしたコーラス（[Modulation](#doc/guides/modulation)）、[Tone](#doc/guides/tone)、そして言葉のあとに余韻を加える教会の[Space](#doc/guides/space)。
- **Hallucination**（**Creative**）：ビブラート、わずかな[Pitch Shift](#doc/guides/pitch_shift)（+30セント）、左右に跳ねるピンポンの[Echo](#doc/guides/echo)、最後に短いReverse Reverb（Swell 0.6 s、Wet -10 dB）。
- 1つの言葉やヒット音に向かう盛り上がり：そのセリフを専用のMixerのトラックかリージョンに置き、Reverse ReverbをSwell 1.5〜3 s、長い**Decay**（3〜6 s）で使うと、長く一定に盛り上がります。

## 制限事項 {#limitations}

- リアルタイム再生では、エフェクトは音を先に聞いてからでないと、その音に向けてふくらませられません。そのため、聞こえる音はふくらみの長さ（**Swell**、ただしリバーブ全体のほうが短ければその長さ。最大3 s）だけ遅れます。再生ヘッドは聞こえている位置を示し、Mixerはトラックどうしのタイミングをそろえたまま保ちます。実行ではこの遅れはありません。
- オーディオのいちばん最初にある音の手前には、ふくらみが付きません。タイムラインの長さは変わらず、0より前には何も加わりません。**Extend**もないため、オーディオの終わりのあとにも何も加わりません。
- モノラルトラックでは、ふくらみもモノラルになります。**Stereo**を使うにはステレオトラックが必要です。
- 部屋の設定や**Swell**を変えるたびに、部屋のリバーブは計算し直されます（リアルタイム再生では、スライダーを止めてから150 ms後）。**Wet**、**Dry**、**Low Cut**はすぐに反映されます。
