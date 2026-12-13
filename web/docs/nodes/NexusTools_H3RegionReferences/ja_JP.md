# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

H3 Region Conditioningは、[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator)が計画した各リージョンを、MiniMax H3が生成に使う入力に変換するノードです。Generatorの`region_context`から、リージョンのコンディショニング（サンプラーが従う内容：プロンプト、最初のフレーム、ガイド、終端アンカー、リファレンス）と、空の潜在（latent。正しいサイズと長さを持つ、生成用の白紙のキャンバス）を作ります。

Regions Generatorとサンプラーの間に置きます。生成するリージョンごとに1回実行され、ComfyUI標準のMiniMax H3ノードだけを使い、設定パネルはありません。ガイドやサイズを手で配線する必要はありません。

![H3 Region Conditioning：clip、region_context、vae、audio_vaeの入力、taskとref_image_size、positiveとLATENTの出力](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## 接続 {#connections}

| ソケット | 内容 |
| --- | --- |
| `clip`（入力） | H3のテキストエンコーダー。 |
| `region_context`（入力） | Regions Generatorの`region_context`出力。 |
| `vae`（入力、任意） | H3のビデオVAE。リージョンに映像（最初のフレーム、ビデオガイド、終端アンカー、リファレンス画像や動画）が1つでもあれば必要です。 |
| `audio_vae`（入力、任意） | H3のオーディオVAE。リージョンに音（オーディオガイド、リファレンス音声やその音声トラック）が1つでもあれば必要です。 |
| `positive`（出力） | コンディショニング。サンプラーのpositiveへ。 |
| `LATENT`（出力） | リージョンのサイズと長さを持つ空の潜在。サンプラーへ。 |

サイズはLoad Videoのフレームサイズ、長さはRegions Generatorが計算したものなので、クリップはそのまま[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler)に収まります。

## task {#task}

読み込んだH3チェックポイントに合ったタスクを選びます。

| 値 | 作るもの |
| --- | --- |
| `ref2va`（デフォルト） | H3 Reference to Video。リージョンのリファレンスには、Regions Generatorの表示どおりに番号が付きます。最初のフレームはフレーム0の潜在ガイドとしてだけ追加され、テキストエンコーダーには見えないため、`fl2va`とは同じになりません。GPUではまだ検証されていません。 |
| `fl2va` | H3 Image to Video。テキストエンコーダーが最初のフレームを見て、そのフレームはキーフレームとしても固定されます。リファレンスは読みません。 |

## ref_image_size {#ref-image-size}

`ref2va`のときだけ、リファレンス画像に使われます。`max`（デフォルト）は短辺2048 pxまで保ちます（細部が増える代わりに、遅くなりVRAMも多く使います）。`match`は各画像を、生成する映像のピクセル面積まで縮小します。

## ガイドと終端アンカー {#guides-and-end-anchor}

ガイドとは、H3が特定のフレームで従わなければならない元の映像や音のことです。ノードはコンディショニングの後に、Regions Generatorの計画どおり（Keep、**Last Frame Anchor**、First / Last FrameのExternal）、リージョンのビデオガイドとオーディオガイドを`guide_index`に、終端アンカーを`end_anchor_index`に追加します。これらのガイドを、このノードの後ろに置いた**Add Guide**ノードにも渡さないでください。映像が二重に固定されてしまいます。

**Continue**では、リージョン直前の5フレームはガイドとしては追加されません。潜在の先頭に書き込まれ、H3が残りを生成する間もそのまま保たれるので、H3はそれを描き直さずに続きを作ります。その音はフレーム0のガイドのままです。

## メッセージ {#messages}

| メッセージ | 対処 |
| --- | --- |
| **first_frame needs the vae input**（または`video_guide`、`end_anchor`） | H3のビデオVAEを`vae`に接続します。 |
| **references need task ref2va: H3 fl2va does not read them** | `ref2va`とそのチェックポイントを選ぶか、Regions GeneratorでそのリージョンのリファレンスをOffにします。 |
| **reference images and videos need the vae input** | `vae`を接続します。 |
| **reference audio and soundtracks need the audio_vae input** | `audio_vae`を接続します。 |
| **audio_guide needs the audio_vae input** | リージョンは自分の音（**Continue**では、その直前の音）をガイドにして生成します。H3のオーディオVAEを`audio_vae`に接続します。 |
| **... and ... both anchor a picture at frame N** | 2つの映像が同じフレームに重なっています。Regions Generatorでリージョンの設定を変えてください。 |
