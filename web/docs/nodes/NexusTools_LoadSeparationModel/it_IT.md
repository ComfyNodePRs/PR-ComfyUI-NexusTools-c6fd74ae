# Load Separation Model - NexusTools {#load-separation-model-nexustools}

Carica il modello che separa le voci dalla musica e dagli altri suoni, per [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization).

Collega il suo output `separation_model` all'input `separation_model` dello Speaker. Lo Speaker lo usa sempre per primo, anche in Manual Selection, per dividere il suo audio in `vocals` (solo le voci) e `non_vocals` (tutto il resto). Le tracce dei parlanti si ricavano poi da `vocals`: più pulita è la separazione, più pulite sono le tracce dei parlanti.

| Input / output | Cos'è |
| --- | --- |
| `model_name` | Il file del checkpoint, scelto dalla cartella dei modelli `audio_separation`. |
| `separation_model` | Il modello caricato, solo per Speaker Diarization. |

![Load Separation Model con MelBandRoformer_fp16.safetensors selezionato e il suo output separation_model](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## Modello atteso {#expected-model}

Un checkpoint **Mel-Band RoFormer** per la voce, con l'architettura del modello pubblicato *MelBandRoFormer fp16*: un solo stem (la
voce), stereo, 44,1 kHz. Usa il file `.safetensors` indicato in [Fonte / download](#source-download). Qualsiasi altro checkpoint, anche
un altro RoFormer, viene rifiutato al caricamento, con il numero di pesi che non corrispondono.

Il modello lo carica NexusTools stesso: il custom node ComfyUI-MelBandRoFormer non serve e non viene usato.

## Pacchetti Python {#python-packages}

Mel-Band RoFormer ha bisogno di due pacchetti Python che ComfyUI non fornisce: `librosa` e `rotary-embedding-torch`. Sono elencati
nel `requirements.txt` di NexusTools, quindi li ottieni installando le dipendenze di NexusTools; NexusTools non li installa mai di
nascosto. Per installarli a mano:

```
python -m pip install librosa rotary-embedding-torch
```

(usa il Python che esegue ComfyUI). Servono solo a questo modello: gli altri nodi NexusTools e i modelli di diarizzazione non li usano.
Se ne manca uno, NexusTools si carica comunque; solo questo nodo va in errore quando viene eseguito, con un messaggio che indica il
pacchetto mancante.

## Dove metterlo {#where-to-put-it}

NexusTools non scarica mai un modello: scarica tu il checkpoint e mettilo in

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

oppure in qualsiasi cartella registrata come `audio_separation` in `extra_model_paths.yaml`. Tutti i file di queste cartelle compaiono
in `model_name`. Dopo aver aggiunto un file, premi **R** (o ricarica la pagina) perché ComfyUI rilegga la cartella.

## Fonte / download {#source-download}

- **Pagina del modello** (il modello originale, licenza MIT): <https://huggingface.co/KimberleyJSN/melbandroformer>
- **Download:** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456.479.072 byte; non serve alcun accesso)

Il download è una versione `.safetensors` del modello originale, pubblicata da Kijai: è il file con cui NexusTools è stato testato.
Il repository originale contiene invece un file `MelBandRoformer.ckpt`. Vedi anche
[Download e installazione dei modelli](#doc/models/downloads).

## Errori {#errors}

- **no model selected**: la cartella è vuota o non è stato scelto alcun file. Metti un checkpoint nella cartella, poi selezionalo.
- **checkpoint does not match the expected Mel-Band RoFormer architecture**: il file non è il modello atteso.
- **Mel-Band RoFormer needs the Python package '...'**: `librosa` o `rotary-embedding-torch` non è installato nel Python che esegue
  ComfyUI. Vedi [Pacchetti Python](#python-packages).

## Memoria {#memory}

Il modello segue la normale gestione della memoria di ComfyUI: passa sulla GPU (o sul dispositivo di calcolo di ComfyUI) quando lo
Speaker viene eseguito, e ne esce come qualsiasi altro modello quando serve memoria.
