# Download e installazione dei modelli {#model-downloads-installation}

Tutti i file di modello che NexusTools può usare, con il link di download e la loro collocazione. Scarica tu ogni file, poi mettilo
esattamente dove indica il suo albero, dentro la cartella di ComfyUI: i nodi non scaricano né installano mai nulla. Su Windows, il
[NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows) opzionale può farlo per te.

Ti servono solo i modelli dei nodi che usi: Mel-Band RoFormer e un modello di diarizzazione per
[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization), Fun-CosyVoice3 per il
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Mel-Band RoFormer {#mel-band-roformer}

**Download:** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**Installazione:**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**Download:** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**Installazione:**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**Download:**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**Installazione:** estrai l'archivio `.tar.bz2` dentro `diarization/`: crea la cartella
`sherpa-onnx-pyannote-segmentation-3-0/` con il suo `model.onnx`. Metti l'altro file `.onnx` accanto a quella cartella.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**Download:** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**Installazione:**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**Download:** nient'altro. Usa i due file di
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base), installati come indicato lì: una volta installati,
servono a entrambi i modelli.

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**Download:** i cinque file (revisione Hugging Face `29e01c4`, circa 2,4 GB; gli altri file del modello non vengono usati): [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**Installazione:**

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

Non cambiare i nomi dei cinque file; `Fun-CosyVoice3-0.5B-2512` è il nome di cartella consigliato. I passaggi, gli errori e il pacchetto `onnxruntime` che serve: [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader).

La cartella può anche stare in una cartella `cosyvoice` di `extra_model_paths.yaml` invece che in `ComfyUI/models/`. Il nome lo scegli tu: `Fun-CosyVoice3-0.5B` o `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` contengono lo stesso modello quando hanno questi cinque file, e funziona anche una copia completa del repository (circa 9,7 GB); vengono letti solo questi cinque file.

## NexusTools Setup & Model Manager (Windows) {#nexustools-setup-model-manager-windows}

Una finestra Windows facoltativa che installa, controlla e rimuove questi modelli, controlla e ripara ONNX Runtime per le GPU
NVIDIA e ripristina i suoi backup. Non cambia nulla senza la tua conferma. Tutto ciò che fa si può fare anche a mano, come
descritto sopra. La finestra è in inglese: i suoi pulsanti sono citati qui come li mostra.

**Prima di iniziare:** NexusTools e le sue dipendenze Python (`requirements.txt`) devono essere già installati. Il Setup non li
installa, e nemmeno `torch` o `torchaudio`.

**Per avviarlo:** chiudi ComfyUI, poi fai doppio clic su `NexusTools-Setup.bat` nella cartella `NexusTools-Setup` di NexusTools
(`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`), dove si trova: non c'è nulla da copiare né da installare. Lavora
sull'installazione di ComfyUI che lo contiene, qualunque sia la cartella corrente, e non ne cerca mai un'altra: la versione
portable di Windows (`python_embeded` accanto alla cartella `ComfyUI`) o un'installazione standard (`ComfyUI\venv` o
`ComfyUI\.venv`). Se non trova nessuno di questi ambienti Python, o ne trova più di uno, spiega perché e non tira a indovinare.
Non richiede diritti di amministratore e non cambia alcuna impostazione di sistema. ComfyUI Desktop non è supportato: installa i
file a mano, cosa che resta sempre possibile.

| Sezione | Cosa mostra e fa |
| --- | --- |
| **Overview** | Lo stato dell'installazione, controllato all'apertura della finestra (sola lettura): ComfyUI e Python, GPU e driver, PyTorch / CUDA, ONNX Runtime, i modelli, le cartelle dei modelli e i backup. **Run the diagnostics again** controlla di nuovo. |
| **Models** | I gruppi di modelli: Mel-Band RoFormer, SortFormer v2.1 (A), Sherpa / ERes2Net Fixed Centroids (B / D, un unico gruppo: condividono i loro file), Nemotron-3 Diarization (C) e Fun-CosyVoice3. Ognuno è *Installed*, *Missing* o *Incomplete*, con posizione e dimensione. Seleziona dei gruppi, poi **Install selected** o **Remove selected**. |
| **ONNX Runtime** | Il [controllo e la riparazione facoltativa](#onnx-runtime-check-windows) di ONNX Runtime, e la protezione in ComfyUI-Manager. |
| **Paths** | Le cartelle dei modelli che ComfyUI usa per `audio_separation`, `diarization` e `cosyvoice`, nell'ordine in cui le cerca, e `extra_model_paths.yaml`. |
| **Backups** | I backup di ONNX Runtime, e **Restore…** per un backup valido (vedi [Backup e ripristino](#backup-and-rollback)). |

**Show log** conserva il registro completo di ogni controllo e modifica, con il percorso di ogni file; **Copy all** lo copia.

### Installare i modelli {#installing-models}

- Ogni file è confrontato con quello supportato per dimensione esatta e SHA-256. Il `model.onnx` di segmentazione di B e D non ha
  un checksum pubblicato: viene solo segnalato come presente.
- Ogni file è scaricato dai link qui sopra, fissati a una revisione o release precisa, come `<nome>.part`, controllato e poi
  rinominato. **Cancel** conserva il `.part`: l'installazione successiva lo riprende.
- Un file valido non viene mai scaricato di nuovo. Un file non valido non viene mai sostituito: spostalo o eliminalo prima tu. I
  modelli esistenti non vengono mai spostati.
- Fun-CosyVoice3 è controllato con le regole stesse del Voice Changer Model Loader, quindi vale anche un altro nome di cartella
  (come `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`, o una struttura `snapshots/<revisione>/`). I download vanno in
  `Fun-CosyVoice3-0.5B-2512`.

### Cartelle dei modelli esterne {#external-model-folders}

I modelli possono trovarsi fuori da `ComfyUI\models\`, ad esempio su un altro disco. ComfyUI li trova tramite
`ComfyUI\extra_model_paths.yaml`, e i loader di NexusTools usano le cartelle `audio_separation`, `diarization` e `cosyvoice`
registrate lì, nell'ordine di ComfyUI: prima le sezioni con `is_default: true`, poi le altre nell'ordine del file, poi
`ComfyUI\models\`. Viene usata la prima cartella che contiene un file. Il Setup le controlla tutte prima di proporre un download.

**Installazione:**

- **Senza `extra_model_paths.yaml`:** i modelli vanno direttamente in `ComfyUI\models\…`, senza domande. Non viene creato alcun file.
- **Con `extra_model_paths.yaml`:** un'unica finestra propone due scelte, ciascuna con le sue cartelle esatte: **Install in the
  external models directory** (il `base_path` del tuo file, o le cartelle che registra già) e **Install in the default ComfyUI
  models directory**. Se ci sono più cartelle esterne, ognuna viene proposta. Una scelta non utilizzabile appare in grigio, con il
  motivo. Un file illeggibile ferma l'installazione con il suo errore: i modelli non finiscono mai altrove in silenzio.
- **Scegliere la cartella esterna** registra anche ciò che ComfyUI non conosce ancora, senza una seconda domanda: solo i tipi di
  modello necessari ai modelli scelti. I **Details** mostrano prima le righe esatte, ad esempio:

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- Le registrazioni esistenti vengono riutilizzate e nulla viene aggiunto due volte. Le righe vanno in una sezione `nexustools`
  (una nuova in fondo al file, o quella creata in precedenza dal Setup); le tue sezioni non vengono mai modificate. Vengono create
  solo le cartelle dei tipi di modello necessari. Scegliere la cartella predefinita lascia il file invariato.
- Il file viene prima salvato in `backup\NexusTools\configuration\<data-ora>\`. Il resto è conservato byte per byte (commenti,
  formattazione, codifica, fine riga), il nuovo file è controllato prima di sostituire il vecchio in un solo passaggio, e nulla
  viene scritto se il file è cambiato nel frattempo.
- Poi riavvia ComfyUI: legge `extra_model_paths.yaml` solo all'avvio (premere R non basta).

**Rimozione:** la conferma elenca ogni file con la sua dimensione, poi cosa succede a ogni cartella esterna:

- **Rimasta vuota:** la cartella viene rimossa, insieme alla sua riga nella sezione `nexustools` (e alla sezione stessa una volta vuota).
- **Restano altri file**, o **altri modelli NexusTools**: vengono eliminati solo i file scelti; la cartella e la sua riga restano.
- La cartella base stessa, i collegamenti e le junction, e le cartelle registrate nelle tue sezioni non vengono mai rimossi. Una
  cartella viene rimossa solo quando è vuota, mai con il suo contenuto.

La rimozione è definitiva (nessun Cestino). Le cartelle indicate sulla riga di comando di ComfyUI (`--extra-model-paths-config`,
`--base-directory`) non sono viste; per la versione portable, il Setup avvisa quando uno script di avvio le usa.

### Controllo di ONNX Runtime (Windows) {#onnx-runtime-check-windows}

La sezione **ONNX Runtime** usa il Python del tuo ComfyUI e verifica, con un minuscolo modello integrato, se ONNX Runtime funziona
davvero sulla tua GPU NVIDIA. Non si limita a leggere l'elenco dei provider: quell'elenco mostra CUDA anche quando i suoi file non
si possono caricare.

- Tutto funziona, o non c'è una GPU NVIDIA: lo dice. ONNX Runtime resta com'è.
- Viene trovato un problema (ONNX Runtime non installato, una build solo CPU, OpenVINO o DirectML, più build che si sovrascrivono,
  o una build per un'altra versione di CUDA): il Setup lo spiega, elenca i custom node che chiedono un'altra build e propone
  **Repair ONNX Runtime** (o **Install ONNX Runtime**).
- PyTorch non si carica, o non esiste una build testata per la tua versione di CUDA: il controllo spiega perché e non propone la
  riparazione.

La riparazione, solo dopo la tua conferma:

1. Ti chiede di chiudere ComfyUI: aspetta finché un programma usa ancora questo ambiente Python, e controlla di nuovo subito prima
   di rimuovere o installare qualcosa. Un ComfyUI avviato da un altro utente Windows o come amministratore non è visibile: chiudilo tu.
2. Copia ogni file di ONNX Runtime e i suoi dati di pacchetto in `backup\NexusTools\onnxruntime\<data-ora>\`, controlla ogni
   copia rispetto all'originale (SHA-256) e scrive accanto `ROLLBACK.bat` e `manifest.json`. Se il backup non riesce, non cambia nulla.
3. Rimuove ogni build di ONNX Runtime, poi installa la build `onnxruntime-gpu` per la versione CUDA del tuo PyTorch (tabella qui
   sotto) con `--no-deps`: nessun altro pacchetto viene installato, aggiornato o rimosso.
4. Esegue di nuovo il test della GPU. Se l'installazione o il test falliscono, ripristina da sola lo stato precedente e lo controlla.

Mentre modifica l'ambiente Python, la riparazione non può essere annullata e la finestra non può essere chiusa.

| PyTorch | Build installata | Stato |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | testata |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | non ancora testata su una macchina CUDA 12; il test della GPU e il ripristino automatico valgono comunque |
| altro | nessuna: la riparazione non viene proposta | |

La riparazione scarica circa 160-230 MB da PyPI. Il pacchetto non è fissato tramite hash: pip si fida del suo indice dei pacchetti.

### Backup e ripristino {#backup-and-rollback}

Ogni riparazione ha la sua cartella di backup in `backup\NexusTools\onnxruntime\`, nella cartella di installazione: accanto a
`python_embeded` per la versione portable, nella cartella `ComfyUI` per un'installazione standard. Per tornare allo stato
precedente a una riparazione, chiudi ComfyUI e usa **Restore…** nella sezione **Backups**: rimuove l'ONNX Runtime attuale, rimette
i file salvati e controlla ognuno di essi rispetto a `manifest.json`. Fare doppio clic su `ROLLBACK.bat` in quella cartella fa lo
stesso.

Un ripristino viene rifiutato, senza cambiare nulla, quando ONNX Runtime è stato modificato dopo la riparazione (ad esempio da un
altro installer o da un custom node), o quando la cartella di backup è stata copiata o spostata in un'altra posizione o
installazione: annullerebbe più della riparazione, o agirebbe sull'installazione sbagliata. Senza una cartella di backup
utilizzabile, una riparazione manuale consiste nel chiudere ComfyUI, eseguire
`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`, poi
`python -m pip install --no-deps onnxruntime-gpu==<versione dalla tabella>`, con il Python che esegue ComfyUI.

I backup fatti dal vecchio downloader da console restano in `ComfyUI\models\_nexustools_onnxruntime_backup\`: la sezione
**Backups** li mostra, e non vengono né spostati né modificati. Nulla elimina i backup: elimina le cartelle che non ti servono più.

### Protezione in ComfyUI-Manager (facoltativa) {#protection-in-comfyui-manager-optional}

Dopo una riparazione riuscita, il Setup può aggiungere `onnxruntime`, `onnxruntime-openvino` e `onnxruntime-directml` al file
`pip_blacklist.list` di ComfyUI-Manager, in ogni cartella di Manager che trova, perché Manager non li reinstalli con un altro custom
node. Mostra prima le righe; le righe esistenti restano, vengono aggiunte solo quelle mancanti. I suoi limiti:

- Solo le installazioni fatte da ComfyUI-Manager (la sua finestra e `cm-cli`) leggono questo file. I comandi `pip` o `uv`
  manuali, l'`install.py` di un custom node e gli altri installer lo ignorano.
- La copia nella cartella dei pacchetti Python (`comfyui_manager`) viene eliminata quando ComfyUI-Manager viene aggiornato o
  reinstallato: riapri il Setup per controllare.
- Un nodo che richiede l'accelerazione OpenVINO o DirectML funziona allora sulla CPU.
- Per annullarla, elimina quelle righe.

### Limiti {#limits}

- Windows 10 (1803 o successivo) e 11, versione portable o installazione standard. ComfyUI Desktop, Linux e macOS: installa i
  file a mano.
- Un criterio di gruppo che impone il criterio di esecuzione di PowerShell impedisce l'apertura della finestra.

---

Funziona anche una cartella `diarization`, `audio_separation` o `cosyvoice` dichiarata in `extra_model_paths.yaml`; dopo aver
modificato quel file, riavvia ComfyUI. Licenze, pacchetti Python e risoluzione dei problemi: [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
