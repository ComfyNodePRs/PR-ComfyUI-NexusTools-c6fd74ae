# Regions Assembler - NexusTools {#regions-assembler-nexustools}

Regions Assemblerは、MiniMax H3が生成したクリップを、[Load Video](#doc/nodes/NexusTools_LoadVideo)で選んだ動画の中に戻すノードです。各クリップは映像も音もそれぞれのリージョンの位置にぴったり収まり、組み立て直された動画が音声トラック付きで出力されます。

[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)のチェーンの最後のステップです。リージョンの外側はLoad Videoが出力したままで、すでにできているクリップは生成し直さずに使い回します。

![まだ接続されていないRegions Assembler：入力、出力、Regions Generatorの接続を求める行](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## 接続 {#connections}

| ソケット | 内容 |
| --- | --- |
| `video`（入力） | Regions Generatorと同じ、Load Videoの`video`出力。 |
| `regions`（入力） | Regions Generatorの`regions`出力：プランと各リージョンの設定。 |
| `generated_frames`（入力、任意） | デコードされたH3のフレーム。このRunで生成するリージョンごとに1バッチ（H3チェーンのリスト）。生成するリージョンがなければ読み取りません。 |
| `generated_audio`（入力、任意） | 生成した各リージョンの最終的な音。同じ順序で、H3のオーディオデコーダーから直接、またはNormalize、Speaker、Voice Changer、Mixerなどのノードを通した後のもの。 |
| `video`（出力） | 組み立て直した24 fpsの動画と、組み立て直した音声トラック。[Save Video](#doc/nodes/NexusTools_SaveVideo)へ。 |
| `audio`（出力） | 同じ組み立て直した音声トラック。オーディオ系のノードへ。 |

典型的なチェーン：Regions Generatorの`region_context` → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → サンプラー（Generatorの`seed`を使用） → H3のビデオデコーダーとオーディオデコーダー → このノードの`generated_frames`と`generated_audio`。

## ノード上の表示 {#on-the-node}

ノードには、Regions Generatorから届く内容が読み取り専用で表示されます。**Regions Generator #id**、リージョン数、結果の長さに続いて、リージョンごとに1行ずつ、番号、ソース上の時間、モード（Extendなら追加される秒数も）、オンのときは**Anchor**と**Continue**が並び、その下のバーで結果の中のどこに入るかを示します。行にマウスを重ねると全文が表示されます。Regions Generatorが接続されていないときは、**Connect the regions output of a Regions Generator - NexusTools.** と表示されます。

## 保持されるクリップ {#kept-clips}

リージョン用に生成したクリップは、すべてディスクに**保持**されます。場所はComfyUIのユーザーフォルダー内の`__nexustools_regions`で、クリップごとに1フォルダー、生成のたびに新しいファイルができ、ほかのファイルを上書きすることはありません。次のRunからはこのクリップが使い回され、設定、元のフレーム、H3のノードが変わったリージョンだけが生成し直されます（[生成されるリージョン](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)を参照）。

- 生成するリージョンがないRunでは、H3チェーンは一切実行されず、結果はすべて保持されたクリップから作られます。
- リージョンが新しいクリップに切り替わるのは、組み立て全体が成功してからです。失敗したRunでは何も変わりません。
- **Keep Cache**は、クリップを最後に使ったRunの後、どれだけの間残すかを決めます。24時間、**48時間**（初期値）、1週間、1か月、またはCustom（1〜8760時間）です。クリップを使うRunのたびに（新しいクリップでも、使い回したクリップでも）、残り時間は最初から数え直されます。2つのRegions Assemblerが同じクリップを違う設定で使っている場合は、長いほうが優先されます。
- 期限を過ぎたクリップはComfyUIの**起動時**に削除され、Runの最中に削除されることはありません。そのリージョンは次のRunで生成し直されます。このバージョンより前から保持されているクリップにはまだ期限がありません。最初の起動で48時間が与えられ、その間にRunで使われなければ削除されます。
- ComfyUIを止めた状態で`__nexustools_regions`フォルダーを手で削除しても、容量を空けられます。

## 設定 {#settings}

![Regions Assemblerの設定：Keep Cache、Current Cache Size、Flush Cacheとボタン](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**：このノードの保持期間（上記）。**Custom…** を選ぶと時間の入力欄（1〜8760）が表示されます。
- **Current Cache Size**：**すべての**Regions Assemblerが保持しているクリップ（1つのフォルダーを共有しています）のサイズと数。パネルを開いたときに読み取ります。
- **Flush Cache…** は、数とサイズを示す確認のあと、それらをすべて一度に削除します。**Cancel**なら何も変わりません。ワークフローの実行中は使えません。削除の後、パネルに削除したもの、または削除できなかったものが表示されます。
- **Reset**はグローバルなデフォルト（*Settings › NexusTools › Regions Assembler › Default Cache Retention*）を、**Factory reset**は48時間を表示します。**Save**を押すまで何も保存されず、SaveはこのノードのKeep Cacheを保存します。**Save as default**はさらにその値をグローバルなデフォルトにし、新しいRegions Assemblerはすべてその値で始まります。既存のノードは自分の値のままです。

## 結果の作り方 {#how-the-result-is-built}

- リージョンの外側のフレームと音は、Load Videoのものに一切手を加えません。
- 各リージョンにはクリップの映像と音が入ります。Load Videoのポリシーで残す設定（**Keep**）の部分は、ソースの映像や音が使われます。
- クリップの音はクリップの最初のフレームから始まるので、映像と音がずれることはありません。クリップ側にかかる10 msのクロスフェードで、ソースの音となめらかにつなぎます。
- クリップの音はLoad Videoのサンプルレートにリサンプリングされ、チャンネル数も合わせられます。音のないソースには、ステレオの無音が入ります。
- 結果全体をメモリ上に置くので、長い範囲を大きなサイズで扱うと多くのRAMが必要です。

## メッセージ {#messages}

| メッセージ | 対処 |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | `video`と`regions`を1つずつ接続します。 |
| **the video has N frames, the Regions Generator's plan M** | 同じLoad Videoの出力を、Regions Generatorとこのノードの両方に接続します。 |
| **N region(s) regenerated (...), M generated_frames received.**（または`generated_audio`） | H3チェーンのフレームと音を、生成するリージョンごとに1つずつ接続します。リストを絞り込まないでください。 |
| **region ... has no kept result for these settings** | H3チェーンを接続してRunし、リージョンを生成します。 |
| **the kept result of region ... is missing** | ファイルが削除されています。次のRunでリージョンが生成し直されます。 |
| **region ...'s clip is WxH, Load Video's selection WxH** | H3に選択範囲の幅と高さを渡します（H3 Region Conditioningは`region_context`から取得します）。 |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Regions Generatorが出力する`length`を使い、クリップを切り詰めないでください。 |

H3が新しいクリップを明らかに**Last Frame Anchor**で終えていない場合は、ComfyUIのコンソールに警告が出ます。H3 Region Conditioningが`region_context`を受け取り、その`positive`がサンプラーに届いているか確認してください。
