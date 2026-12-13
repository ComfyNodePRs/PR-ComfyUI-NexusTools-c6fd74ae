# FX Loader - NexusTools {#fx-loader-nexustools}

FX Loaderは、コンプレッサー、リミッター、De-Plosive（破裂音の軽減）などのオーディオエフェクトを並べたチェーンを組むノードです。チェーンは、[Mixer](#doc/nodes/NexusTools_Mixer)の1つのトラックまたはマスター、あるいは[Voice Changer](#doc/nodes/NexusTools_VoiceChanger)の1つのセクションに使います。

FX Loaderが持つのは、エフェクトの一覧、その順序と設定だけで、オーディオは持ちません。接続先のストリップが、試聴中はチェーンをリアルタイムで再生し、ワークフローの実行時にはそれを適用します。各エフェクトの設定は、そのストリップで編集します（[設定の場所](#where-the-settings-are)を参照）。

| 出力 | 内容 |
| --- | --- |
| `fx` | FXチェーン。**FX**入力の1つに接続します。Mixerでは、トラックなら`track_1_fx` ... `track_10_fx`、マスターなら`master_fx`です。Voice Changerでは、Master、New voice、Original voiceいずれかのセクションの**FX**入力です。 |

このノードには入力がありません。チェーンはワークフローと一緒に保存されます。（古いワークフローでは、非表示の`chain`入力にリンクが残っていることがあります。リンクは維持され、ワークフローを読み込むときに警告が表示されます。削除してください。）

![Track 1を操作するFX Loader：各エフェクトに?が付いたFXタブと、展開したWalkie-Talkieプリセット、その後にCompressorが続くチェーン](asset/help/nodes/nexustools_fx_loader_01_main.webp)

上から順に、3つのタブ（**FX**、**Presets**、**My Presets**）、検索欄、ライブラリの一覧、**CHAIN**ヘッダー、そしてチェーン本体が並びます。

## 1つのLoaderに1つのストリップ {#one-loader-one-strip}

1つのFX Loaderが操作するのは**1つ**のストリップだけです。Mixerのトラックかマスター、またはVoice Changerの1つのセクションです。どのストリップかはタイトル行に表示されます（例：**→ Track 1**、**→ Master**、**→ New voice**）。

`fx`出力から2本目のリンクを引こうとしても拒否されます。Loaderを複製して、ストリップごとに1つずつ接続してください。1つのLoaderから複数のストリップへ送っている古いワークフローも開けますが、タイトル行に**ONE DESTINATION ONLY**が赤で表示され、ストリップごとに専用のLoaderが接続されるまで、MixerやVoice Changerは実行を拒否します。

Loaderのチェーンが、そのストリップで実際に使われるチェーンです。MixerやVoice Changerのプリセットがストリップを設定すると（たとえば[Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)から）、Loaderにあった内容はプリセットのエフェクトに置き換わります。その後は自由に編集できます。

## ライブラリ {#the-library}

3つのタブで、一覧に表示する内容を切り替えます（開いていたタブはノードが覚えています）。

- **FX**：単体のエフェクトを1つずつ表示します。
- **Presets**：[映像作品向けFXカタログ](#doc/guides/fx_catalogue)のファクトリープリセットを、ファミリー別に表示します。
- **My Presets**：自分で保存したチェーンプリセットを表示します（[Save ChainとMy Presets](#save-chain-and-my-presets)を参照）。

**検索**欄は、開いているタブの一覧を絞り込みます。入力した単語がすべて一致したものだけが残ります。**FX**タブでは、エフェクト名のほか、そのコントロール名と選択肢、そのエフェクトを使うファクトリープリセットの名前、いくつかの一般的な単語でも探せます。*reverb*でSpaceが、*delay*でEchoも見つかります。**Presets**タブではプリセット名とファミリー名を、**My Presets**タブでは自分のプリセット名を検索します。

**行をクリックすると、チェーンの末尾に追加されます**。エフェクトはデフォルト設定で、ファクトリープリセットはすべてのモジュールとともに追加されます。同じエフェクトやプリセットを何度でも追加できます。**My Presets**タブでは、クリックするとそのチェーンプリセットが読み込まれ、チェーン全体が置き換わります（チェーンが空でない場合は、先に確認されます）。

各行の先頭には色付きのマークがあります（[色付きマーク](#colored-marks)を参照）。右端には次の表示があります。

- **FX**タブでは **?** 。そのエフェクトのヘルプページを開くだけで、何も追加しません。
- その項目がチェーンに入っていて、少なくとも1つが鳴っているときは**ON**、すべてバイパスされているときは**OFF**。チェーンにN個入っているときは、さらに **×N** が付きます。
- **My Presets**タブでは、現在のチェーンの元になったチェーンプリセットに**IN USE**が付きます。

ファクトリープリセットにマウスを重ねると、ツールチップが表示されます。何に使うものか、どんな音になるかに続いて、モジュールが処理順に並びます（例：*Device → Radio Events → Gain*）。

**FX**タブのエフェクト：

| エフェクト | ガイド |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## チェーン {#the-chain}

**CHAIN**ヘッダーには、チェーンの元になったチェーンプリセットの名前（保存した内容からチェーンが変わると **· Modified** が付きます）、エフェクトの数、**Save Chain**が表示されます。

行は処理順に並びます。最初の行が最初に処理され、番号はチェーン内での位置を表します。単体のエフェクトは1行です。

- マーク、番号、名前
- **ON** / **OFF**：OFFにするとエフェクトがバイパスされます（設定は残ります）
- **↑** / **↓**：上下に移動します
- **✕**：削除します

**ファクトリープリセットは1つの折りたたみグループです**。 **▸** / **▾** でモジュールの表示・非表示を切り替えます。続いてマーク、番号、名前、モジュール数、そしてプリセット全体に対する**ON** / **OFF**、 **↑** / **↓** 、 **✕** が並びます。展開すると、各モジュールにも**ON** / **OFF**、 **↑** / **↓** （プリセット内での移動）、 **✕** があります。モジュールを変更すると（設定、順序、ON / OFF、モジュールの削除）、プリセットのマークが赤くなり、名前に **· Modified** が付きます。

行は**ドラッグ＆ドロップ**で並べ替えられます。別の行の上半分にドロップするとその前に、下半分にドロップするとその後に入ります。プリセットのヘッダーをドラッグするとプリセット全体が移動し、モジュールはそのプリセットの中でだけ移動します。

チェーンが空のとき、またはすべてのエフェクトがOFFのときは、オーディオは変わりません。

## Save ChainとMy Presets {#save-chain-and-my-presets}

**Save Chain**は、チェーン全体（エフェクト、プリセット、設定、順序、ON / OFF）を自分のチェーンプリセットとして保存します。保存したプリセットは、どのワークフローでも**My Presets**に表示されます。クリックするとメニューが開きます。

- **Save as new chain preset…** ：名前を入力します。すでに使われている名前は拒否されるので、別の名前にしてください。
- **Update "\<name\>"** ：チェーンが自分のチェーンプリセットから作られたときに表示されます。そのプリセットを現在のチェーンで置き換えます。

保存によってプリセットが知らないうちに上書きされることはありません。置き換えるのは**Update**だけで、それも自分で選んだときだけです。

チェーンプリセットは**Profile**とは別物です。Profileは1つのエフェクトの設定を保存するもので、ストリップのFXエリアの**Save Profile**で保存します（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）。チェーンプリセットはチェーン全体を保存します。

## 色付きマーク {#colored-marks}

FX Loader（ライブラリとチェーン）と、MixerおよびVoice ChangerのストリップのFXエリアでは、同じマークを使います。

| マーク | 意味 | ストリップのFXエリアでは |
| --- | --- | --- |
| 青の◆ | 単体のエフェクト | タブの左端が青になります。 |
| オレンジの★ | 追加したままのファクトリープリセット | モジュールのタブがオレンジの枠で囲まれます。 |
| 緑の★ | 保存したままの自分のチェーンプリセット | タブ列の右側にその名前が表示されます。 |
| 赤の★ | 追加または保存した後に変更されたプリセット（**· Modified**） | 枠、またはチェーンプリセットの名前が赤くなります。 |

## 設定の場所 {#where-the-settings-are}

FX Loaderはチェーンを組むノードです。**各エフェクトの設定は、Loaderを接続したストリップで編集します**。そのMixerのトラックまたはMaster（[EQとFX](#doc/nodes/NexusTools_Mixer#eq-and-fx)）、あるいはそのVoice Changerセクションの**FX**エリアを開いてください。エフェクトごとのタブ、選択したエフェクトの設定と**Profile**、**Save Profile**、**Load Profile**（[FXプリセット](#doc/nodes/NexusTools_Mixer#fx-presets)）、そしてそのエフェクトのヘルプページを開く **?** が表示されます。そこで変更した内容はこのFX Loaderに保存され、すぐに音に反映されます。

Mixerでは、トラックのチェーンはそのトラックのEQの後、Panの前に処理されます。マスターのチェーンはMaster EQの後、Master Levelの前に処理されます。Voice Changerのセクションでは、チェーンはそのセクションのEQの後に処理されます。
