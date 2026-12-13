# Pitch Shift {#pitch-shift}

Pitch Shiftは、長さを変えずに、声や音を高くしたり低くしたりするエフェクトです。変えた音だけを聞かせることも、元の音と混ぜることもできます。悪魔や怪物（下げる）、宇宙人や小さな生き物（上げる）、重ねた声（数セント）、正体を隠した声などを作れます。

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader)で**FX**タブを開き（または検索欄に名前を入力し）、**Pitch Shift**をクリックすると、**CHAIN**の末尾に追加されます。**Presets**タブのいくつかのファクトリープリセットには、すでにPitch Shiftが入っています（[映像作品での使い方](#cinematic-uses)と[カタログ](#doc/guides/fx_catalogue)を参照）。設定は、FX Loaderを接続したストリップ（[Mixer](#doc/nodes/NexusTools_Mixer)または[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)）の**FX**エリアにあり、専用のタブの下にコントロールが並びます。どの変更もリアルタイムで聞けます。**FX**タブにあるPitch Shiftの行の末尾の **?** 、またはFXエリアのタブ列の右端にある **?** から、このページを開けます。

## 使いどころ {#when-to-use-it}

- より低く、大きく、威圧的な声（悪魔、怪物、巨人）：数半音から1オクターブまで下げます。
- より高く、小さな声（宇宙人、生き物、アニメのキャラクター）：数半音上げます。
- 2つの声を同時に鳴らす：元の声に、音程を変えたコピーを混ぜます（悪魔なら1オクターブ下、少し現実離れした重ねた声なら数セント）。
- チェーンの中で、ほかのエフェクトの前やあとに置く（たとえばリングモジュレーターの前）。ストリップ自体の**Pitch**ではこれができません。
- 速さを変えるとき（音程はそのままで、話を遅くしたり速くしたりして長さを変える）は、ストリップの**Speed**を使います（[Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)）。揺らぐ声には[Modulation](#doc/guides/modulation)の**Vibrato**を、ある声を別の人の声に変えるには[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)を使います。

## 設定 {#settings}

- **Profile**：**Default**に続いて、Pitch Shiftを使うカタログのプリセット名のプロファイル（下の表）が並び、その後に自分のプリセットが並びます。コントロールを動かすと「\<name\> · Modified」（または**Custom**）と表示されます。**Save Profile**は現在の値をProfileの一覧かファイルに保存し、**Load Profile**はそのファイルを読み込みます（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。
- **Semitones**（-12〜+12 st、1刻み、デフォルト-3 st）：音程の変化量を、音階の1段にあたる半音（st）単位で指定します。±12で1オクターブです。**下げる**と、低く、大きく、暗い声になります。**上げる**と、高く、小さく、細い声になります。長さは変わりません。
- **Cents**（-100〜+100 ct、1刻み、デフォルト0 ct）：半音の100分の1単位の細かな音程の変化で、**Semitones**に加わります。10〜30セントにして元の音と混ぜると、少しだけ音程のずれた、重ねた声になります。
- **Mix**（0〜100 %、デフォルト100 %、**Semitones**か**Cents**が0以外のときに有効）：元の音に混ぜる、音程を変えた声の量です。**100 %** では音程を変えた声だけ、**50 %前後**では元の声と音程を変えた声の2つが同時に、**0 %** では元の音だけが聞こえます。

| プロファイル | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## 設定の組み合わせ方 {#how-the-settings-work-together}

- 音程の変化量は**Semitones** + **Cents** / 100です。合計が0のとき（たとえば-1 stと+100 ct）、エフェクトは音をそのまま通し、**Mix**は効きません。
- フォルマント（のどや口の共鳴で、声の個性を決めるもの）は音程といっしょに動きます。下げると、体の大きな人のように声も大きく聞こえ、上げると、子どもやアニメのキャラクターのように小さく聞こえます。同じ人が高い声や低い声で話しているようには聞こえず、これは補正できません。
- Pitch Shiftを2つ続けると、2つ目は1つ目から出てくる音すべてを、元の音も含めて変えます。**Demon**のプリセット（-12 stを45 %、続いて-5 stを50 %）は、元の声に5、12、17半音下の声を重ねています。
- 元の音と混ぜるとき（**Mix**が100 %未満）、音程を変えた声と元の声は、リアルタイム再生でも実行でもタイミングがそろったままです。

## 映像作品での使い方 {#cinematic-uses}

- **Demon**（**Creative**）：2つのPitch Shift（-12 stを45 %、続いて-5 stを50 %）、[Saturation](#doc/guides/saturation)、[Tone](#doc/guides/tone)、大きな[Space](#doc/guides/space)。**Demon in Cathedral**（**Combination**）は、それを大聖堂の中に置きます。
- **Monster**（-7 st、85 %）は低い周波数のリングモジュレーター（[Modulation](#doc/guides/modulation)）の前に、**Cyborg**（-3 st、50 %）はリングモジュレーター、[Device](#doc/guides/device)、短い[Echo](#doc/guides/echo)の前に置かれています。
- **Alien**（+5 st、50 %）は、リングモジュレーターと速いビブラートの前に置かれています。
- **Double Voice**（+18 ct、50 %）は1声のコーラスの前に、**Hallucination**（+30 ct、40 %）は夢の中のようなチェーンの中に置かれています。
- **Slow Motion**（-5 st、100 %）：スローモーションのショットのような低い声にし、そのあとに[Tone](#doc/guides/tone)と大きな[Space](#doc/guides/space)を置きます。長さは変わりません。
- **Anonymous**（-4 st、100 %）のあとに[Device](#doc/guides/device)と[Tone](#doc/guides/tone)：演出としての声の変装で、匿名化を保証するものではありません（声から本人だと分かることがあります）。

## 制限事項 {#limitations}

- 音程は、音を短く重なり合う断片に切り分け、それを速く、または遅く再生することで変えています（Voice Changerと同じ方式）。大きく変えると、特に上げる方向では、子音や音の立ち上がりがざらついたり、うねるような質感になったり、わずかに「二重」に聞こえたりすることがあります。音楽、ノイズ、複数の人が同時に話している音は、1人の声よりも影響を受けやすくなります。
- リアルタイム再生では、Voice Changerのリアルタイム用ピッチエンジンを使うため、音が約30〜60 ms遅れます（下げる方向ほど大きく遅れます）。Mixerはトラックどうしのタイミングをそろえたまま保ちます。実行の結果は、リアルタイムで聞いた音に近いものの、サンプル単位で同一ではありません。
- **Extend**も余韻もありません。長さが変わることはありません。
