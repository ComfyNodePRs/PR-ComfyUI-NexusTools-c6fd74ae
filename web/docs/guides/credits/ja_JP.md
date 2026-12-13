# クレジットと謝辞 {#credits-acknowledgements}

NexusToolsはNexus Fredが制作し、MITライセンスで公開しています。このページでは、NexusToolsを支えてくれた人、ツール、プロジェクトに感謝し、それぞれが何をもたらしてくれたかを記します。これは謝辞であって、ライセンス表示ではありません。サードパーティのコードのライセンスは、NexusToolsフォルダーの最上位にある`THIRD_PARTY_NOTICES.md`と`LICENSES/`フォルダーにあります。

## 謝辞 {#thanks}

- **Pixaroma**（[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)）：このプロジェクトに与えてくれたインスピレーション、とりわけComfyUIのインターフェースとドキュメントのデザインに対して。
- **Claude Code — Anthropic**：NexusToolsの開発、実装、テスト、検証での貢献に対して。
- **ChatGPT / HAL — OpenAI**：設計、アーキテクチャ、技術調査、仕様策定、ドキュメント作成への協力に対して。
- **Codex Desktop — OpenAI**：調査、実験、プロトタイプへの折々の貢献に対して。Load Videoのタイミングと信頼性の監査、ヘルプの内容の監査、そしてSpeaker Context from Video（現在は削除されたノード）のプロトタイプです。

## オープンソースプロジェクトから流用したコード {#adapted-code}

以下のプロジェクトのコードを、それぞれのライセンスに従って、NexusToolsで再利用または改変しています。

| プロジェクト | 作者 | ライセンス | 用途 |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | ヘルプウィンドウ：フローティングの枠、ドラッグとサイズ変更、レイアウトとスタイル、ホーム画面、検索、ページ操作 |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | Load Separation ModelのMel-Band RoFormerアーキテクチャ |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | Mel-Band RoFormerアーキテクチャとそのアテンション |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | Voice ChangerのCosyVoice3音声変換（フローモデル、HiFTボコーダー） |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | Voice Changerのフローマッチングの基盤とメルスペクトログラム |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | Voice Changerの音声トークナイザーのlog-Melフロントエンド |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | Voice Changerのフローモデルの回転位置埋め込み |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Nemotron-3 Diarizationのランタイム（モデルC）とそのlog-Melフロントエンド |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Nemotron-3のダイアライゼーションモデルと特徴量抽出器（モデルC） |

Nemotron-3のランタイムには、NeMo自体の元になった先行コードの表示も残しています。[patter](https://github.com/ryanleary/patter)（Ryan Leary）と[ESPnet](https://github.com/espnet/espnet)（Johns Hopkins University）です。

## インスピレーション {#inspiration}

以下のプロジェクトは、そのアイデアや見た目、動作によって、NexusToolsの機能に影響を与えてくれました。流用したコードではなく、着想の源としてここに挙げています。

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)**（pixaroma）：Pause / Pass、Regenerate、Continueの各コントロール（操作の考え方は同じで、内部の仕組みは別物です）、Save Videoのファイル名エディター、そしてLoad Video。Load Videoのコントロール、デフォルト値、フレームの扱いは、PixaromaのLoad Videoにならっています。
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)**（Kosinkadink）：Save Videoは`fps`の値を、VideoHelperSuiteのフレームレートと同じく、必要な桁数の小数だけで表示します。

Drag & Dropは、ComfyUI-VideoHelperSuiteとComfyUI-Pixaromaがインストールされていれば、それらのローダーも作成できます。これはそれらのパックとの互換性であり、そこから取り込んだコードではありません。

## NexusToolsが動作するソフトウェア {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)**（Comfy Org）：NexusToolsが拡張するアプリケーションです。
- **[PyTorch](https://github.com/pytorch/pytorch)**、**[torchaudio](https://github.com/pytorch/audio)**、**[NumPy](https://github.com/numpy/numpy)**、**[PyAV](https://github.com/PyAV-Org/PyAV)**：ComfyUIに付属しています。
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)**（k2-fsa、Apache-2.0）：NexusToolsの`requirements.txt`に記載されており、モデルBとDで使います。
- **[librosa](https://github.com/librosa/librosa)**、**[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**：`requirements.txt`に記載されており、Load Separation Modelで使います。
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)**（Microsoft、MIT）：ご自身でインストールするパッケージで、モデルAとD、そしてVoice Changerで使います。

## モデル {#models}

NexusToolsにはモデルの重みは含まれていません。NexusToolsで使えるモデルは、それぞれの作者の成果です。NVIDIA（SortFormer v2.1とNemotron-3 Diarization）、[pyannote](https://github.com/pyannote/pyannote-audio)（segmentation 3.0。sherpa-onnxプロジェクトがONNXに変換）、ModelScopeの[3D-Speaker](https://github.com/modelscope/3D-Speaker)（ERes2Net Base）、Mel-Band RoFormerの作者たち、そして[FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice)（Fun-CosyVoice3-0.5B-2512。Voice Changerで使用）です。各モデルの出典とライセンスは、それぞれのモデルページと[モデルのダウンロードとインストール](#doc/models/downloads)に記載しています。

関連項目：[NexusToolsの概要](#doc/guides/overview)、[サードパーティ通知](#doc/guides/third_party_notices)。
