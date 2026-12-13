# SortFormer v2.1 (modello A) {#sortformer-v2-1-model-a}

**Etichetta:** `SortFormer v2.1` · **Id stabile:** `sortformer_v2_1` · **Slot:** A

NexusTools non scarica né installa mai nulla. Il file lo metti al suo posto tu; il
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) poi lo rileva automaticamente.

## Cosa fa {#what-it-does}

Il modello A è SortFormer in streaming di NVIDIA, un modello addestrato a distinguere fino a quattro parlanti. È il modello con cui
parte un nuovo loader.

- Si accorge quando due persone parlano insieme: il parlato sovrapposto resta nelle tracce di entrambi i parlanti.
- Con `num_speakers` a 0 sullo Speaker, trova da solo il numero di parlanti. Con un valore da 1 a 4, tiene solo quel numero di
  parlanti, quelli che parlano di più; non inventa mai un parlante che non ha sentito pur di raggiungere il numero.
- Gira sulla GPU con una build `onnxruntime-gpu` funzionante, altrimenti sulla CPU: vedi [Dove gira](#where-it-runs).

## File richiesto {#required-file}

Un solo file, con esattamente questo nome:

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

Altri file SortFormer (per esempio `sortformer.onnx`, o le esportazioni `v2` / `v1`) **non** sono
supportati e vengono ignorati.

## Dove metterlo {#where-to-put-it}

Posizione predefinita:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

Funziona anche qualsiasi cartella registrata per il tipo di modello `diarization` in `extra_model_paths.yaml`:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

Con questa voce il file va in `/path/to/your/models/diarization/`. NexusTools cerca il nome esatto del file in ogni cartella
`diarization` registrata; non esplora mai le cartelle e non apre altri file.

## Fonte / download {#source-download}

- **Pagina del modello:** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **Download:** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (la conversione ONNX della community indicata sotto; non serve alcun accesso)

NexusTools ha bisogno di un file ONNX (un formato di modello portabile) chiamato esattamente `diar_streaming_sortformer_4spk-v2.1.onnx`
di **492.242.946 byte**, l'esportazione con cui è stato testato. Quel file è una **conversione della community** del modello
SortFormer in streaming di NVIDIA, non una release di NVIDIA. Ecco che cosa è ciascuna delle fonti:

| Tipo | Fonte | Note |
| --- | --- | --- |
| **Fonte ufficiale** (il modello originale e la sua licenza) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | `diar_streaming_sortformer_4spk-v2.1` di NVIDIA, rilasciato con la **NVIDIA Open Model License** (<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>). È da qui che vengono il modello e la sua licenza. I suoi file sono il checkpoint `.nemo` originale (`diar_streaming_sortformer_4spk-v2.1.nemo`), non il file ONNX che serve a NexusTools: quello scaricalo da una delle fonti qui sotto. |
| **Conversione ONNX della community** (il file con cui NexusTools è stato testato) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | Non pubblicata da NVIDIA. Fornisce un file chiamato esattamente `diar_streaming_sortformer_4spk-v2.1.onnx` di 492.242.946 byte. |
| **Mirror** (terze parti) | <https://huggingface.co/altunenes/modelsfolder> | Non pubblicato da NVIDIA. Fornisce anch'esso un file con lo stesso nome e la stessa dimensione. |

Scarica il file `.onnx` dalla scheda Files del repository. La dimensione giusta non basta a garantire che sia il file giusto: al
primo utilizzo del modello, NexusTools verifica che i suoi input e output siano quelli attesi e, se l'esportazione non è
compatibile, segnala un errore chiaro. Prima dell'uso, leggi i termini di licenza della fonte da cui scarichi.

## Runtime Python {#python-runtime}

Il pacchetto Python `onnxruntime`, in **una sola** build. ComfyUI non lo include, e non è nel `requirements.txt` di
NexusTools, quindi NexusTools non lo installa per te.

- **GPU NVIDIA:** `onnxruntime-gpu`, compilata per la stessa versione principale di CUDA del tuo PyTorch (`1.32.0` per CUDA
  13; `1.26.0` per CUDA 12, non ancora testata). Su Windows, `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) lo controlla e lo ripara per
  te, con un backup: vedi [Controllo di ONNX Runtime](#doc/models/downloads).
- **Altre macchine:** `onnxruntime` (CPU), o la build adatta al tuo hardware.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(usa il Python che esegue ComfyUI, con ComfyUI chiuso). Non installare mai una seconda build accanto alla prima: condividono
una cartella e si sovrascrivono a vicenda i file.

## Dove gira {#where-it-runs}

Su una GPU NVIDIA NexusTools usa automaticamente la GPU, altrimenti la CPU; non c'è nessuna impostazione. La prima delle
`notes` di `segments_info` dello Speaker dice dove ha girato: `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` o
`... on CPU`. Quando è disponibile una GPU NVIDIA ma SortFormer ha girato sulla CPU, segue un avviso con la causa, e lo
stesso avviso viene scritto nella console di ComfyUI quando il modello viene caricato. Un altro avviso compare quando sono
installate più build di ONNX Runtime.

Ogni esecuzione di SortFormer scrive inoltre una riga nella console, anche quando il modello già caricato viene riutilizzato:

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA` (o `CPU`) è il dispositivo principale della sessione ONNX Runtime del modello. Non significa che ogni operazione giri
lì: ONNX Runtime tiene di proposito alcune piccole operazioni di forma e indicizzazione sulla CPU ed esegue il resto, calcolo
pesante compreso, sulla GPU.

## Stato mostrato nel loader {#status-shown-in-the-loader}

| Stato | Significato |
| --- | --- |
| ✓ Ready | Il file c'è e `onnxruntime` è disponibile. |
| Missing model | Il file non si trova in nessuna cartella `diarization` registrata. |
| Runtime dependency missing | Il file c'è, ma il pacchetto `onnxruntime` non è installato. |

## Risoluzione dei problemi {#troubleshooting}

- **Ancora "Missing model" dopo aver copiato il file:** controlla il nome esatto (su Linux/macOS maiuscole e minuscole contano)
  e che il file si trovi direttamente nella cartella `diarization`, non in una sottocartella. Premi **Refresh** sul
  loader (o torna alla scheda di ComfyUI) per ricontrollare.
- **Ready, ma l'esecuzione segnala un errore sugli input o sugli output del modello:** il file non è l'esportazione di SortFormer
  v2.1 in streaming. Usa il file della fonte indicata sopra.
- **`ran on CPU` con una GPU NVIDIA:** l'avviso in `notes` dice perché. *No CUDA support*: è installata una build CPU,
  OpenVINO o DirectML. *CUDA provider could not start*: la build `onnxruntime-gpu` è per una versione di CUDA diversa da
  quella di PyTorch. Su Windows, esegui `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) per controllarlo e ripararlo.
- **Girava sulla GPU, poi sulla CPU dopo l'installazione di un custom node:** quel nodo ha installato un'altra build di ONNX
  Runtime sopra la tua. Riparala come sopra; la blacklist di ComfyUI-Manager può evitarlo la prossima volta (vedi [Download e
  installazione dei modelli](#doc/models/downloads)).
- **La voce `diarization` in `extra_model_paths.yaml` non ha alcun effetto:** dopo aver modificato quel file, riavvia ComfyUI.
