# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

Scegli quale modello di diarizzazione usa [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) per distinguere i parlanti (diarizzazione: stabilire chi parla e quando) e vedi a colpo d'occhio quali modelli sono installati. Collega il suo output `diarization_models` all'input `diarization_models` dello Speaker.

Non scarica né installa mai nulla, e non va mai in errore perché manca un modello: mostra lo stato di ciascun modello, ed è lo Speaker a decidere quando eseguirlo. Un workflow che usa solo **Manual Selection** sullo Speaker non ha bisogno di questo nodo.

![Diarization Models Loader con i quattro interruttori dei modelli, SortFormer v2.1 attivo, tutti Ready, e Refresh](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## I modelli supportati {#the-supported-models}

| Slot | Modello | File richiesti |
| --- | --- | --- |
| **A** (attivo per impostazione predefinita) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` e `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | i due file di B |

Il loader cerca esattamente questi percorsi relativi in ogni cartella dei modelli registrata per `diarization`:
`ComfyUI/models/diarization/`, oppure qualsiasi voce `diarization:` di `extra_model_paths.yaml`. Nessun altro file viene mai
usato. La pagina [Download e installazione dei modelli](#doc/models/downloads) riporta tutti i link di download.

## Interruttori {#switches}

Il nodo mostra un interruttore e una riga di stato per ogni modello, poi un pulsante **Refresh**. **Al massimo un modello è attivo**:
se ne attivi uno, gli altri si disattivano (un'unica modifica, che annulli con un solo Undo). Possono essere anche tutti disattivati.
Un nuovo loader parte con A attivo.

Il modello usato dipende solo dagli interruttori, mai da quali modelli risultano installati, e **non c'è alcun ripiego
automatico**:

- Viene eseguito il modello attivo. Se non è disponibile (vedi [Stato](#status) più sotto), l'esecuzione si ferma con un
  errore; nessun altro modello lo sostituisce.
- Tutti disattivati: un errore, nel punto in cui servono i modelli.
- Anche un workflow che ha ancora più modelli attivi (salvato prima che gli interruttori diventassero esclusivi) si ferma con un
  errore che li elenca: disattivali tutti tranne uno.

## Stato {#status}

Sotto ogni modello il loader mostra uno di questi stati:

- **✓ Ready** - i file ci sono e i pacchetti Python sono disponibili.
- **Missing model** - non è stato trovato nessuno dei file del modello.
- **Incomplete installation** - sono stati trovati solo alcuni dei file del modello.
- **Runtime dependency missing** - i file ci sono, ma manca un pacchetto Python di cui il modello ha bisogno.

**Ready** significa che i file e il pacchetto ci sono, non che il modello usi la GPU: per SortFormer (A), le notes di
`segments_info` dello Speaker dicono se ha girato su CUDA o sulla CPU, e perché ([SortFormer
v2.1](#doc/models/sortformer_v2_1)).

Durante il controllo la riga indica **Checking…** e il pulsante **Refreshing…**. **Status unavailable** significa che il controllo
stesso non è riuscito: premi **Refresh** per riprovare. Un modello non pronto mostra anche **Installation instructions**, un link
alla pagina di quel modello in questa Guida.

Lo stato viene letto dal disco, quindi un file appena installato compare senza riavviare ComfyUI. Viene controllato di nuovo quando
il nodo viene creato, quando carichi un workflow, quando premi **Refresh**, quando torni alla scheda di ComfyUI e dopo ogni Run,
riuscito o no. **Refresh** non cambia mai i tuoi interruttori A / B / C / D e non modifica mai il workflow.

## Istruzioni di installazione {#installation-instructions}

Fai clic su **Installation instructions** accanto a uno stato per aprire questa Guida alla pagina di quel modello: i file esatti, le
cartelle, le fonti di download e i pacchetti Python.

- Modello A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modello B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modello C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modello D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
