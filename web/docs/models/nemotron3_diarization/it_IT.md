# Nemotron-3 Diarization (modello C) {#nemotron-3-diarization-model-c}

**Etichetta:** `Nemotron-3 Diarization` · **Id stabile:** `nemotron3_diarization` · **Slot:** C

NexusTools non scarica né installa mai nulla. Il file lo metti al suo posto tu; il
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) poi lo rileva automaticamente.

Il modello C è **disattivato** per impostazione predefinita: per usarlo, attivalo nel loader (che disattiva gli altri modelli).

## Cosa fa {#what-it-does}

Il modello C è Nemotron-3 Diarization di NVIDIA, un modello più recente della stessa famiglia di SortFormer (modello A), eseguito
direttamente da NexusTools con `torch`.

- Si accorge quando due persone parlano insieme: il parlato sovrapposto resta nelle tracce di entrambi i parlanti.
- Con `num_speakers` a 0 sullo Speaker, trova da solo il numero di parlanti e ne tiene al massimo quattro, quelli che parlano di più.
  Con un valore da 1 a 4, tiene solo quel numero di parlanti; non inventa mai un parlante che non ha sentito.
- Gira sulla GPU con la normale gestione della memoria di ComfyUI, e ne esce come qualsiasi altro modello quando serve memoria.

## File richiesto {#required-file}

Un solo file, con esattamente questo nome:

```
Nemotron-3-Diarization.nemo
```

Altri file (per esempio una conversione `.gguf`) **non** sono supportati e vengono ignorati.

## Dove metterlo {#where-to-put-it}

Posizione predefinita:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

Funziona anche qualsiasi cartella registrata per il tipo di modello `diarization` in `extra_model_paths.yaml`. NexusTools
cerca il nome esatto del file in ogni cartella `diarization` registrata; non esplora mai le cartelle e non apre altri file.

## Fonte / download {#source-download}

- **Pagina del modello:** <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **Download:** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198.676.480 byte; non serve alcun accesso)

Il repository è la release ufficiale di NVIDIA, con la licenza **OpenMDW 1.1** indicata nella sua model card. Contiene anche un
file `model.safetensors` per Hugging Face Transformers: NexusTools non lo legge, quindi scarica il file `.nemo`. Esiste anche un
repository `Nemotron-3-Diarization-preview`: è una release ad accesso anticipato e controllato, non il file supportato da
NexusTools. Prima dell'uso, leggi i termini di licenza della fonte.

## Runtime Python {#python-runtime}

Niente da installare: il modello gira con `torch` e `torchaudio`, già inclusi in ComfyUI. Non usa
NeMo né Transformers.

## Stato mostrato nel loader {#status-shown-in-the-loader}

| Stato | Significato |
| --- | --- |
| ✓ Ready | Il file c'è e `torchaudio` è disponibile. |
| Missing model | Il file non si trova in nessuna cartella `diarization` registrata. |
| Runtime dependency missing | Il file c'è, ma il pacchetto `torchaudio` non è disponibile. |

## Risoluzione dei problemi {#troubleshooting}

- **Ancora "Missing model" dopo aver copiato il file:** controlla il nome esatto (su Linux/macOS maiuscole e minuscole contano)
  e che il file si trovi direttamente nella cartella `diarization`, non in una sottocartella. Premi **Refresh** sul
  loader (o torna alla scheda di ComfyUI) per ricontrollare.
- **Ready, ma l'esecuzione segnala un errore di checkpoint:** il file non è il checkpoint di diarizzazione Nemotron-3
  supportato da NexusTools. Al primo utilizzo del modello, NexusTools verifica tutti i pesi del file.
