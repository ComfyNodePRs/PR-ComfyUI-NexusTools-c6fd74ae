# Credits und Danksagungen {#credits-acknowledgements}

NexusTools wird von Nexus Fred entwickelt und unter der MIT-Lizenz veröffentlicht. Diese Seite dankt den Menschen, Werkzeugen und
Projekten dahinter und sagt, was jedes davon beigetragen hat. Sie ist ein Dank, kein Lizenzhinweis: Die Lizenzen des Codes Dritter
stehen in `THIRD_PARTY_NOTICES.md` und im Ordner `LICENSES/`, beide auf der obersten Ebene des NexusTools-Ordners.

## Dank {#thanks}

- **Pixaroma** ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)): für die Inspiration, die Pixaroma dem Projekt gegeben
  hat, vor allem bei der Gestaltung von ComfyUI-Oberflächen und Dokumentation.
- **Claude Code — Anthropic**: für seinen Anteil an Entwicklung, Implementierung, Tests und Validierung von NexusTools.
- **ChatGPT / HAL — OpenAI**: für seine Hilfe bei Design, Architektur, technischer Recherche, Spezifikationen und Dokumentation.
- **Codex Desktop — OpenAI**: für gelegentliche Beiträge zu Recherche, Experimenten und Prototypen: die Audits zu Timing und
  Zuverlässigkeit von Load Video, ein Audit der Hilfeinhalte und den Prototyp von Speaker Context from Video (einem inzwischen
  entfernten Node).

## Aus Open-Source-Projekten übernommener Code {#adapted-code}

Code aus diesen Projekten wird in NexusTools unter ihren Lizenzen wiederverwendet oder angepasst.

| Projekt | Autor | Lizenz | Verwendet für |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | Das Hilfefenster: sein schwebender Rahmen, Verschieben und Größenänderung, Layout und Stile, Startseite, Suche und Seitenaktionen |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | Die Mel-Band-RoFormer-Architektur von Load Separation Model |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | Die Mel-Band-RoFormer-Architektur und ihre Attention |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | Die Stimmumwandlung mit CosyVoice3 im Voice Changer (Flow, HiFT-Vocoder) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | Die Flow-Matching-Basis und das Mel-Spektrogramm des Voice Changer |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | Das Log-Mel-Frontend des Sprach-Tokenizers im Voice Changer |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | Das Rotary Embedding des Flow-Modells im Voice Changer |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Die Runtime von Nemotron-3 Diarization (Modell C) und ihr Log-Mel-Frontend |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Das Diarisierungsmodell Nemotron-3 und sein Feature-Extractor (Modell C) |

Die Nemotron-3-Runtime bewahrt außerdem die Hinweise von älterem Code, von dem NeMo selbst abgeleitet ist:
[patter](https://github.com/ryanleary/patter) (Ryan Leary) und [ESPnet](https://github.com/espnet/espnet) (Johns Hopkins
University).

## Inspiration {#inspiration}

Diese Projekte haben Funktionen von NexusTools durch ihre Ideen, ihr Aussehen oder ihr Verhalten inspiriert. Sie stehen hier als
Inspiration, nicht als übernommener Code.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)** (pixaroma): die Bedienelemente Pause / Pass, Regenerate und
  Continue (dieselbe Arbeitsweise, im Inneren ein anderer Mechanismus), der Dateinamen-Editor von Save Video sowie Load Video,
  dessen Bedienelemente, Standardwerte und Frame-Regeln dem Load Video von Pixaroma folgen.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)** (Kosinkadink): Save Video zeigt seinen
  Wert `fps` so an wie VideoHelperSuite die Bildrate, nur mit den nötigen Nachkommastellen.

Drag & Drop kann außerdem die Loader von ComfyUI-VideoHelperSuite und ComfyUI-Pixaroma erstellen, wenn diese installiert sind:
Das ist Kompatibilität mit diesen Paketen, kein daraus übernommener Code.

## Software, auf der NexusTools läuft {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** (Comfy Org), die Anwendung, die NexusTools erweitert.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)** und **[PyAV](https://github.com/PyAV-Org/PyAV)**, die mit ComfyUI mitgeliefert werden.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** (k2-fsa, Apache-2.0), steht in der `requirements.txt` von NexusTools, für
  die Modelle B und D.
- **[librosa](https://github.com/librosa/librosa)** und **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**,
  stehen in der `requirements.txt`, für Load Separation Model.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)** (Microsoft, MIT), das Sie selbst installieren, für die Modelle A und D und
  für den Voice Changer.

## Modelle {#models}

NexusTools enthält keine Modellgewichte. Die Modelle, die es verwenden kann, sind das Werk ihrer Autoren: NVIDIA (SortFormer v2.1
und Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio) (segmentation 3.0, vom Projekt sherpa-onnx nach
ONNX konvertiert), [3D-Speaker](https://github.com/modelscope/3D-Speaker) von ModelScope (ERes2Net Base), die Autoren von
Mel-Band RoFormer und [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice) (Fun-CosyVoice3-0.5B-2512, vom Voice Changer verwendet). Ihre Quellen und Lizenzen stehen auf der jeweiligen Modellseite und unter
[Modell-Downloads und Installation](#doc/models/downloads).

Siehe auch: [NexusTools-Überblick](#doc/guides/overview), [Hinweise zu Drittanbietern](#doc/guides/third_party_notices).
