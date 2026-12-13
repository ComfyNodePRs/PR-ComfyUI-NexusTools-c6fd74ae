# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

Regions Generatorは、動画の中で選んだ部分の映像と音を、動画生成AIモデルのMiniMax H3に新しく作らせるノードです。その部分を同じ長さで作り直すことも、もっと長い内容に置き換えることもできます。

不要な瞬間を直す、シーンの別バージョンを試す、ショットを長くする（元の動画の終わりより先へ延ばすことも可能）といった用途に使います。

作り直す部分（リージョン）はLoad Videoで描きます。このノードでは、リージョンごとにプロンプト、モード、長さ、シードを設定します。H3 Region Conditioningが各リージョンをH3への入力に変換し、Regions Assemblerが生成されたクリップを動画に戻します。

## Beta {#beta}

ノードは動作し、**Continue**を使えば始まりも滑らかにつながります（リージョン直前のフレームはそのまま残り、短い音の導入部も加わります）。ただし、より多くの実際の映像素材で試されるまでは**Beta**です。

- 結果は今も、モデル、プロンプト、シード、シーンそのものに大きく左右されます。
- 音のつながりは保証されません。足音、声、音楽、環境音が変わることがあります。導入部の音があっても、H3が映像には合っているもののソースにはない音を作ることがあります。

![StandardモードのRegions Generator：First FrameとLast Frameのサムネイル、プロンプト、モード、長さ、シード、リファレンスを持つリージョン](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## 始める前に {#before-you-start}

- Load Videoの`force_fps`を**24**にしてください。H3は1秒24フレームで生成するため、ノードはほかのフレームレートを受け付けません（赤字でその旨を表示します）。
- リージョン内でのLoad Videoのポリシー（**Video**のBlackまたはKeep、**Audio**のMuteまたはKeep）によって、H3が作るものと選べるモードが決まります。

| Load Videoのポリシー | モード | H3が作るもの |
| --- | --- | --- |
| Black + Mute | Replace、Extend | 映像と音 |
| Black + Keep | Replace | 映像。リージョン本来の音は残り、H3のガイドになります |
| Keep + Mute | Replace | 音だけ（実験的：H3には本格的な映像から音を作るモードがありません） |
| Keep + Keep | なし | 何も作りません。Load Videoがリージョン全体をそのまま残します |

## 接続 {#connections}

| ソケット | 内容 |
| --- | --- |
| `video`（入力） | Load VideoのVIDEO出力。 |
| `region_plan`（入力） | 同じLoad Videoの`region_plan`出力：生成するリージョンと、そのBlack / Muteのポリシー。 |
| `regions`（出力） | プランと各リージョンの設定。Regions Assemblerへ。 |
| `seed`（出力） | 各リージョンのシード。サンプラーのシードへ。 |
| `region_context`（出力） | 各リージョンについてH3が必要とするものを1本のケーブルにまとめたもの。H3 Region Conditioningへ。プロンプト、サイズ、長さ、最初のフレーム、ガイド（H3が従うべき元の映像や音）、終端アンカー（クリップの最後に来るべきフレーム）、リファレンスを含みます。 |
| ほかの出力（Advanced） | 同じ項目を個別に：`prompt`、`first_frame`、`length`、`video_guide`、`audio_guide`、`guide_index`、`end_anchor`、`end_anchor_index`、`references`。 |

ステータス行の**Standard / Advanced**：Standardでは`regions`、`seed`、`region_context`を、Advancedではすべての出力を表示します。Advancedの出力が接続されている間、ノードはAdvancedのままです。ステータス行には、読み取っているLoad Video（**Load Video #id**）も表示されます。

![AdvancedモードのRegions Generator：すべての出力を表示](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## リージョン {#regions}

リージョンごとに専用の帯があります。**Region #N**とその時間、**First Frame**と**Last Frame**の画像（リージョンのすぐ前とすぐ後の元のフレーム）、タイムラインが並び、その下に次の項目があります。

- **Prompt**：このリージョンでH3に作らせる内容。ソケットにほかのノードのSTRINGを接続すると、そちらが使われます。入力したプロンプトは、接続を外したときのために残ります。
- **Mode**：**Replace**はリージョンを同じ長さで作り直します。**Extend**はリージョンの代わりに、**Target Duration**の長さの新しい内容を入れます。リージョンより長く、最大15秒です。
- **Last Frame Anchor**（Off | On）：クリップがリージョン直後の元のフレームで終わるので（Extendでは、Target Duration全体の後のフレーム）、動画の続きに自然につながります。Video Blackのときだけ、またリージョンの後にフレームがある場合だけ使えます。
- **Continue**（Off | On）：H3が1フレームではなく、リージョン直前の元の5フレームから始めるので、その動きを引き継ぎます。[Continue](#continue)を参照してください。
- **Seed**と**New Seed**：リージョンの設定が最初に作られたときに、ランダムなシード（0〜9007199254740991）が割り当てられます。変えられるのは入力欄と**New Seed**だけで、Runで変わることはありません。ソケットにほかのノードのINTを接続すると、そちらが使われます。
- **First Frame** / **Last Frame**（Original | External）：行のソケットにIMAGEを接続してExternalを選ぶと、その画像がリージョン直前の元のフレーム（Continueでは不可）、または終端アンカーの代わりになります。ExternalのLast Frameを使うと、動画の最後で終わるリージョンでもLast Frame AnchorがOnになります。クリップはその画像で終わり、動画の後には何も追加されません。どちらもVideo Blackが必要です。
- **References**：H3のリファレンス（参考にさせる画像、動画、音）を接続するソケット。Imageは最大9、Videoは最大3（IMAGEのフレームまたはVIDEO。それぞれ専用の音声トラック用ソケット付き）、Audioは最大3です。接続した各リファレンスにはOff | Onスイッチがあり、Offにするとケーブルはそのままで、そのリファレンスをH3に渡さなくなります。

リージョンのヘッダーにあるシェブロンで、リージョンをヘッダーとソケットだけに折りたためます。

## 生成されるリージョン {#which-regions-are-generated}

Runのたびに生成されるのは、今の設定で保持されたクリップがないリージョンだけです。一度も生成されていない、プロンプト・シード・モード・元のフレーム・クリップを作るノード（モデル、LoRA、サンプラー、H3のコンディショニング）のどれかが変わった、またはファイルが削除された、のいずれかの場合です。それ以外のリージョンは保持されたクリップを使い回します。前のシードに戻すと、そのシードのクリップがまた使われます。

## Continue {#continue}

Continueに必要な条件：

- Load Videoの**Video Black**と**Audio Mute**
- リージョン直前の元の5フレームが、ほかのリージョンに含まれていないこと

どれかが欠けている場合は、スイッチのツールチップがどれが足りないかを示します。

Continueが影響するのはリージョンの始まりだけです。**Last Frame Anchor**は不要なので、動画の最後で終わるリージョンにも使えます。ContinueをOnにすると、リージョンがアンカーを持てる場合はアンカーもOnになります。Offに戻すこともできます。

動画に音がある場合、H3はその5フレームのうち最初の200 msの音も聞きます。これで生成される環境音はたいていソースに近くなりますが、保証はありません。H3が変えてしまうこともあり、プロンプトとシードも影響します。リージョン自体の音は使われません。

### 推奨設定 {#recommended-settings}

Continueで最もきれいな映像が得られたのは**1152×640**と**1344×768**でした。Regions Generatorの後に続くノードの、試した構成は次のとおりです。

| 設定 | 値 |
| --- | --- |
| モデル | MiniMax H3 FL2VA |
| LoRA | なし |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

シードによって、動きの滑らかさや軌道、リージョンのつなぎ目が大きく変わることがあります。特にLast Frame Anchorの近くで顕著です。動きが滑らかでない場合は、**New Seed**で別のシードを試してください。これらは観察結果であり、必須条件でも保証でもありません。もっと低い解像度でもかまいません。

## 設定 {#settings}

ノードの **⚙** で**Regions Generator Settings**が開きます。

- **New regions**：**Default Mode**、**Last Frame Anchor**、**Default Seed**（RandomまたはFixed）、**Fixed Seed**。リージョンの設定が最初に作られるときに使われます。ポリシーがExtendに対応していない場合、ExtendはReplaceになり、アンカーはリージョンがアンカーを持てる場合だけ設定されます。すでに設定済みのリージョンはそのままで、**New Seed**は引き続きランダムなシードを引きます。
- **Appearance**：ノードの点灯したボタンの色。**Global**または**Custom**。
  - **Global**：**NexusTools Default Color**設定に従い、変更はリアルタイムで反映されます。
  - **Custom**：色見本をクリックすると（カラーピッカーがすぐに開きます）、別の色を選べます。色を選ばずにピッカーを開いて閉じても何も変わらず、後からDefault Colorを変えてもCustomのノードには反映されません。**Use global color**を押すと、Default Color自体は変えずに、ノードをDefault Colorに戻します。
- **Node**：**Outputs**（StandardまたはAdvanced）。

**Save**は設定をこのノードに適用します。**Save as default**はさらに、ボタンの色（Global、またはCustomの色）も含めて、すべての新しいRegions Generatorの最初の設定にします。**Reset**は保存したデフォルトを、**Factory reset**は初期設定（ボタンはGlobal）を表示します。どちらも保存したときに初めて適用され、NexusTools Default Colorは変わりません。 **×** でパネルを閉じると、ノードは元のままです。

![Regions Generator Settingsパネル：New regions、Appearance（ボタンの色、Custom）、Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
