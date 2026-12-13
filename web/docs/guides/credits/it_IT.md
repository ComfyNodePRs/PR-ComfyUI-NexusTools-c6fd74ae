# Crediti e ringraziamenti {#credits-acknowledgements}

NexusTools è realizzato da Nexus Fred e distribuito con licenza MIT. Questa pagina ringrazia le persone, gli strumenti e i progetti
che ci sono dietro, e dice che cosa ha portato ciascuno. È un ringraziamento, non un avviso di licenza: le licenze del codice di terze
parti si trovano in `THIRD_PARTY_NOTICES.md` e nella cartella `LICENSES/`, entrambi al primo livello della cartella di NexusTools.

## Ringraziamenti {#thanks}

- **Pixaroma** ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)): per l'ispirazione data al progetto,
  soprattutto nel design delle interfacce e della documentazione per ComfyUI.
- **Claude Code — Anthropic**: per il suo ruolo nello sviluppo, nell'implementazione, nei test e nella validazione di NexusTools.
- **ChatGPT / HAL — OpenAI**: per il suo aiuto nel design, nell'architettura, nella ricerca tecnica, nelle specifiche e nella
  documentazione.
- **Codex Desktop — OpenAI**: per i contributi occasionali a ricerche, esperimenti e prototipi: gli audit sulla temporizzazione e
  sull'affidabilità di Load Video, un audit dei contenuti della Guida e il prototipo di Speaker Context from Video (un nodo poi rimosso).

## Codice adattato da progetti open source {#adapted-code}

Il codice di questi progetti è riutilizzato o adattato in NexusTools, secondo le rispettive licenze.

| Progetto | Autore | Licenza | Usato per |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | La finestra della Guida: il riquadro flottante, il trascinamento e il ridimensionamento, il layout e gli stili, la schermata Home, la ricerca e le azioni sulle pagine |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | L'architettura Mel-Band RoFormer di Load Separation Model |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | L'architettura Mel-Band RoFormer e il suo meccanismo di attention |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | La conversione vocale CosyVoice3 del Voice Changer (flow, vocoder HiFT) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | La base flow-matching e lo spettrogramma mel del Voice Changer |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | Il front-end log-Mel del tokenizer vocale del Voice Changer |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | Il rotary embedding del modello flow del Voice Changer |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Il runtime di Nemotron-3 Diarization (modello C) e il suo front-end log-Mel |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Il modello di diarizzazione Nemotron-3 e l'estrattore di feature (modello C) |

Il runtime di Nemotron-3 conserva anche gli avvisi del codice precedente da cui deriva NeMo stesso:
[patter](https://github.com/ryanleary/patter) (Ryan Leary) ed [ESPnet](https://github.com/espnet/espnet) (Johns Hopkins
University).

## Ispirazione {#inspiration}

Questi progetti hanno ispirato funzioni di NexusTools con le loro idee, il loro aspetto o il loro comportamento. Sono elencati qui
come fonte d'ispirazione, non come codice adattato.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)** (pixaroma): i controlli Pause / Pass, Regenerate e Continue
  (lo stesso modo di lavorare, con un meccanismo interno diverso), l'editor del nome file di Save Video e Load Video, i cui
  controlli, valori predefiniti e regole sui fotogrammi seguono il Load Video di Pixaroma.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)** (Kosinkadink): Save Video mostra il
  suo valore `fps` come VideoHelperSuite mostra la frequenza fotogrammi, con i soli decimali necessari.

Drag & Drop può anche creare i loader di ComfyUI-VideoHelperSuite e ComfyUI-Pixaroma, se sono installati: si tratta di
compatibilità con questi pacchetti, non di codice preso da essi.

## Software su cui si basa NexusTools {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** (Comfy Org), l'applicazione che NexusTools estende.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)** e **[PyAV](https://github.com/PyAV-Org/PyAV)**, forniti con ComfyUI.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** (k2-fsa, Apache-2.0), elencato nel `requirements.txt` di NexusTools, per i
  modelli B e D.
- **[librosa](https://github.com/librosa/librosa)** e **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**,
  elencati in `requirements.txt`, per Load Separation Model.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)** (Microsoft, MIT), che installi tu, per i modelli A e D e
  per il Voice Changer.

## Modelli {#models}

NexusTools non contiene pesi di modelli. I modelli che può usare sono opera dei rispettivi autori: NVIDIA (SortFormer v2.1 e
Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio) (segmentation 3.0, convertito in ONNX dal progetto
sherpa-onnx), [3D-Speaker](https://github.com/modelscope/3D-Speaker) di ModelScope (ERes2Net Base), gli autori di Mel-Band
RoFormer e [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice) (Fun-CosyVoice3-0.5B-2512, usato dal Voice Changer). Le loro fonti
e licenze sono indicate nella pagina di ciascun modello e in
[Download e installazione dei modelli](#doc/models/downloads).

Vedi anche: [Panoramica di NexusTools](#doc/guides/overview), [Avvisi di terze parti](#doc/guides/third_party_notices).
