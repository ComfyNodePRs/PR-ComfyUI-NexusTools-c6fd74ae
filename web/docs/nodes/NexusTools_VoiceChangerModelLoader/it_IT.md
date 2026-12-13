# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

Carica il modello di conversione vocale (Fun-CosyVoice3-0.5B-2512) usato dal [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Collega il suo output `voice_changer_model` all'input `voice_changer_model` del Voice Changer. Installa il modello una sola volta, a mano, in una cartella di modelli `cosyvoice` (passi qui sotto): NexusTools non lo scarica mai.

| Input / output | Cos'è |
| --- | --- |
| `model_name` | La cartella del modello, scelta tra le cartelle presenti nelle tue cartelle di modelli `cosyvoice`. Mostra `(no model found)` quando non ce n'è nessuna. Sotto compare un avviso quando il modello scelto non si può caricare (vedi [Errori](#errors)). |
| `voice_changer_model` | Il modello caricato, solo per il Voice Changer. |

![Voice Changer Model Loader con il modello Fun-CosyVoice3-0.5B-2512](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## Modello supportato {#supported-model}

È supportato un solo modello: **Fun-CosyVoice3-0.5B-2512** di FunAudioLLM, revisione Hugging Face
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`. Il nodo usa cinque dei suoi file e, prima di qualsiasi conversione, verifica di ciascuno la
dimensione esatta e il checksum (SHA-256); nient'altro di quel repository è necessario.

| File | Dimensione (byte) | Download diretto |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Pagina del modello: <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (non serve un account).

Il modello è identificato da questo repository, `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`, mai dal nome della sua cartella sul tuo disco:
`Fun-CosyVoice3-0.5B`, `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` e `Fun-CosyVoice3-0.5B-2512` sono lo stesso modello quando contengono
questi cinque file. Funziona anche una copia completa del repository (circa 9,7 GB, con le parti di sintesi vocale); il nodo legge solo
questi cinque.

## Installazione passo per passo {#install-it-step-by-step}

NexusTools non scarica mai un modello: scarichi tu i cinque file, una volta sola, a mano.

**Passo 1 -- crea la cartella di destinazione** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`: nella tua cartella ComfyUI apri
`models`, crea `cosyvoice` se non esiste, poi crea al suo interno `Fun-CosyVoice3-0.5B-2512`. Con il modello installato, la cartella
appare esattamente così:

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

È la cartella di un ComfyUI portable; se il tuo `extra_model_paths.yaml` registra una cartella `cosyvoice`, puoi creare
`Fun-CosyVoice3-0.5B-2512` lì al suo posto (vedi sotto).

**Passo 2 -- scarica** i cinque file con i link diretti della tabella qui sopra (circa 2,4 GB in tutto). Gli altri file della pagina
del modello (`llm.pt`, `llm.rl.pt`, `flow.decoder.estimator.fp32.onnx`, ...) non servono: ignorali.

**Passo 3 -- sposta i cinque file nella cartella** del passo 1, direttamente al suo interno, senza rinominarli (un browser può
aggiungere ` (1)` a un file scaricato due volte: toglilo).

**Passo 4 -- seleziona il modello**: premi **R** (o ricarica la pagina), poi scegli `Fun-CosyVoice3-0.5B-2512` nel widget
`model_name` del Loader.

**Passo 5 -- controlla**: la prima esecuzione verifica i cinque file (dimensione e checksum: pochi secondi), poi carica il modello. Un
file mancante, o con un altro nome, ferma il nodo con **is incomplete ... (missing: [...])**, che indica quale: scaricalo di nuovo
(passo 2) o ridagli il nome esatto (passo 3). Un file di un'altra versione, o un download interrotto, ferma il nodo con
**has an unexpected size**: scarica di nuovo quel file.

Da rispettare esattamente:

- **I cinque nomi dei file**: non rinominarli mai. Il nodo li trova con questi nomi.
- **Il nome della cartella** `Fun-CosyVoice3-0.5B-2512` è quello consigliato; funziona anche un altro nome: è ciò che mostra
  `model_name` e ciò che salva un workflow. Una cartella che hai già, come `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` con i file in
  `snapshots/<revision>/` o `snapshots/master/`, funziona così com'è: i cinque file possono trovarsi in una sottocartella della
  cartella del modello. Devono essere file veri: una cache Hugging Face il cui snapshot contiene solo collegamenti a `blobs/` (Linux,
  macOS) non viene letta -- copia i cinque file in una cartella a sé.
- **Un workflow di un'altra macchina** nomina la cartella di quella macchina: se la tua ha un altro nome, il Loader mostra *Model '...'
  is not available*. Scegli la tua cartella in `model_name` e salva il workflow; NexusTools non sostituisce mai il nome da solo.
- **Un modello per cartella**: una cartella di modello che contiene due copie complete dei cinque file viene rifiutata (ambigua).

Una cartella `cosyvoice` dichiarata in `extra_model_paths.yaml` funziona allo stesso modo (riavvia ComfyUI dopo aver modificato quel
file). Vedi anche [Download e installazione dei modelli](#doc/models/downloads).

Vengono cercate tutte le cartelle `cosyvoice` registrate, `ComfyUI/models/cosyvoice/` compresa, e `model_name` elenca le cartelle di
modello di tutte: non serve nessuna cartella condivisa.

## Pacchetti Python {#python-packages}

Due piccole parti del modello (il tokenizer vocale e l'embedding del parlante) funzionano sulla CPU con il pacchetto Python
`onnxruntime`. Di proposito non è nel `requirements.txt` di NexusTools, perché esiste in più versioni che non si possono installare
insieme: installa quella adatta alla tua macchina, nel Python che esegue ComfyUI. Senza di esso NexusTools si carica comunque; solo
questo nodo fallisce quando viene eseguito, indicando il pacchetto mancante.

## Errori {#errors}

Il Loader mostra da sé questi problemi, in arancione sotto `model_name`, quando il workflow viene aperto o il modello cambia (un
workflow aperto li mostra anche una volta come notifica). Un'esecuzione che richiede il Loader si ferma su di essi prima che parta
qualsiasi cosa, con lo stesso testo; un Loader che una Pausa lascia fuori dall'esecuzione viene controllato solo quando viene eseguito.

- **No CosyVoice3 model found in the 'cosyvoice' model folders**: nessuna delle cartelle che ComfyUI registra per `cosyvoice` (il
  messaggio le elenca) contiene una cartella di modello. Segui i passi da 1 a 4 qui sopra in una di esse.
- **Model '...' is not available**: il workflow nomina una cartella di modello che qui non è installata (salvato su un'altra macchina,
  rinominata o rimossa). Scegli un modello installato in `model_name` (il messaggio li elenca), oppure installa quello mancante, poi
  salva il workflow.
- **is incomplete ... (missing: [...])**: la cartella del modello non contiene tutti e cinque i file; il messaggio elenca quelli
  mancanti. Scaricali (passo 2) e mettili accanto agli altri (passo 3).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**: un file proviene da un'altra versione,
  è un altro file rinominato o il suo download si è interrotto. Scarica di nuovo quel file con il suo link qui sopra.
- **is ambiguous**: due sottocartelle della cartella del modello contengono ciascuna i cinque file (tienine una), oppure una cartella di
  modello con quel nome esiste in più cartelle di modelli `cosyvoice` (tienine una, o rinominane una).
- **needs the Python package 'onnxruntime'**: vedi [Pacchetti Python](#python-packages).

Il modello segue la normale gestione della memoria di ComfyUI: passa sul dispositivo di calcolo di ComfyUI quando il Voice Changer
converte, e ne esce (offload) come qualsiasi altro modello.
