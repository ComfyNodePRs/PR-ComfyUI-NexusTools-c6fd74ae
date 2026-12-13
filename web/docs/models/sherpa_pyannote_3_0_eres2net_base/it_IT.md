# Sherpa - Pyannote 3.0 + ERes2Net Base (modello B) {#sherpa-pyannote-3-0-eres2net-base-model-b}

**Etichetta:** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **Id stabile:** `sherpa_pyannote_3_0_eres2net_base` · **Slot:** B

NexusTools non scarica né installa mai nulla. I file li metti al loro posto tu; il
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) poi li rileva automaticamente.

## Cosa fa {#what-it-does}

Il modello B combina due modelli, eseguiti dal pacchetto sherpa-onnx. Il modello di segmentazione pyannote individua dove c'è parlato
e dove cambia il parlante. Il modello ERes2Net Base trasforma ogni tratto di parlato in un'impronta vocale (un embedding), e i tratti
con impronte simili vengono raggruppati in un unico parlante.

- Con `num_speakers` a 0 sullo Speaker, decide da solo il numero di parlanti. Con un valore da 1 a 4, crea sempre esattamente quel
  numero di gruppi, anche a costo di dividere in due un parlante reale: indica il numero solo quando ne sei sicuro.
- Quando trova più di quattro parlanti, tiene i quattro che parlano più a lungo.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (modello D) usa gli stessi due file in un altro modo.

## File richiesti {#required-files}

Due file, con esattamente questi percorsi relativi:

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Viene usato solo `model.onnx` a precisione piena. `model.int8.onnx`, il modello ERes2NetV2, i modelli
Community-1 e qualsiasi altro file **non** sono supportati e vengono ignorati.

## Dove metterli {#where-to-put-them}

Posizione predefinita:

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Funziona anche qualsiasi cartella registrata per il tipo di modello `diarization` in `extra_model_paths.yaml`:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools cerca ciascun percorso relativo esatto in ogni cartella `diarization` registrata. I due file possono anche stare in
cartelle registrate diverse, purché ciascuno mantenga il proprio percorso relativo.

## Fonte / download {#source-download}

Entrambi i file sono pubblicati nelle release GitHub del progetto sherpa-onnx: la **fonte di release del progetto**.
È il progetto sherpa-onnx ad aver convertito e impacchettato i modelli per il proprio runtime. Non sono i canali di rilascio degli
autori originali dei modelli, e nessuno dei due file proviene da un mirror.

### 1. Modello di segmentazione {#1-segmentation-model}

**Fonte di release del progetto** (sherpa-onnx). Scarica ed estrai questo archivio in modo che la cartella
`sherpa-onnx-pyannote-segmentation-3-0/` (che contiene `model.onnx`) finisca dentro la tua
cartella `diarization`:

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (un archivio `.tar.bz2` di 6.958.444 byte)

Sono i pesi pyannote `segmentation-3.0` convertiti in ONNX (un formato di modello portabile). Il file `LICENSE` contenuto
nell'archivio è la licenza MIT (Copyright (c) 2022 CNRS).

**Pagina del modello** (i pesi originali): <https://huggingface.co/pyannote/segmentation-3.0>. Quella pagina Hugging Face è
ad accesso controllato: ti chiede di accedere e di accettarne le condizioni. L'archivio sherpa-onnx indicato sopra non richiede né
l'una né l'altra cosa e contiene il file che NexusTools usa; il repository originale no.

### 2. Modello di embedding del parlante {#2-speaker-embedding-model}

**Fonte di release del progetto** (sherpa-onnx). Scarica questo singolo file nella tua cartella `diarization`
(il tag della release si scrive davvero `speaker-recongition-models`):

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39.593.761 byte)

**Pagina del modello** (gli autori del modello): il progetto 3D-Speaker
(<https://github.com/modelscope/3D-Speaker>, Apache-2.0 per il codice); per i pesi, verifica le condizioni del modello indicate da
quel progetto.

### Licenze {#licences}

Il progetto sherpa-onnx è a sua volta rilasciato con licenza Apache-2.0 (<https://github.com/k2-fsa/sherpa-onnx>).
Prima dell'uso, leggi i termini di licenza della fonte da cui scarichi.

## Runtime Python {#python-runtime}

Il pacchetto Python `sherpa-onnx`, versione **1.13.8**. È elencato nel `requirements.txt` di NexusTools, quindi lo ottieni
installando le dipendenze di NexusTools; NexusTools non lo installa mai di nascosto. Per installarlo a mano:

```
python -m pip install sherpa-onnx==1.13.8
```

(usa il Python che esegue ComfyUI).

## Stato mostrato nel loader {#status-shown-in-the-loader}

| Stato | Significato |
| --- | --- |
| ✓ Ready | Entrambi i file ci sono e il pacchetto `sherpa-onnx` è disponibile. |
| Missing model | Nessuno dei due file si trova in una cartella `diarization` registrata. |
| Incomplete installation | Manca uno dei due file. |
| Runtime dependency missing | Entrambi i file ci sono, ma il pacchetto `sherpa-onnx` non è installato. |

## Risoluzione dei problemi {#troubleshooting}

- **"Incomplete installation":** il modello di segmentazione deve trovarsi nella sua cartella
  `sherpa-onnx-pyannote-segmentation-3-0/` (la crea l'estrazione dell'archivio), mentre il file ERes2Net
  va direttamente nella cartella `diarization`.
- **Ancora "Missing model" dopo la copia:** controlla i nomi esatti (su Linux/macOS maiuscole e minuscole contano), poi premi
  **Refresh** sul loader (o torna alla scheda di ComfyUI) per ricontrollare. Dopo aver modificato
  `extra_model_paths.yaml`, riavvia ComfyUI.
- **"Runtime dependency missing" anche se hai installato il pacchetto:** l'hai installato in un Python diverso
  da quello che esegue ComfyUI. Installalo con il Python di ComfyUI.
