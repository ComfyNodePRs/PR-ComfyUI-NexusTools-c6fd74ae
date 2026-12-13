<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> <strong>Italiano</strong> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="Logo di NexusTools">

# NexusTools

**Montaggio audio e video, conversione vocale e diarizzazione per ComfyUI**

Carica, riproduci, mixa e salva audio e video, trasforma le voci, rigenera sequenze video con MiniMax H3<br>
e suddividi una registrazione in tracce distinte per ciascun parlante. 23 nodi (API V3), con guida integrata in otto lingue.

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="Licenza: MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="Versione 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="Repository GitHub"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Publisher su Comfy Registry: nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="Canale YouTube"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 Nodi</a> &nbsp;·&nbsp;
<a href="#installation">📥 Installazione</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup e modelli</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ Impostazioni</a><br>
<a href="#models">📦 Modelli</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 Workflow</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 Guida</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 Registro delle modifiche</a>
</p>

</div>

---

## Informazioni su NexusTools

NexusTools integra strumenti interattivi di montaggio audio e video direttamente nei workflow di ComfyUI.

Pensata per la creazione di contenuti con l'IA, la produzione video e la postproduzione audio, questa estensione riunisce in un unico pacchetto l'elaborazione dei contenuti multimediali, la diarizzazione dei parlanti, la conversione vocale, il mixaggio multitraccia, gli effetti audio e la rigenerazione mirata di sequenze video.

I nodi di NexusTools non sono semplici blocchi di elaborazione: offrono forme d'onda interattive, timeline modificabili, funzioni di anteprima e impostazioni dedicate. Puoi così lavorare con maggiore precisione senza uscire da ComfyUI.

Sviluppato con l'API V3 di ComfyUI, NexusTools funziona in locale e dispone di una documentazione integrata in otto lingue, con funzione di ricerca. Puoi installare i modelli manualmente oppure, su Windows, tramite il Setup & Model Manager opzionale, mantenendo il controllo del tuo ambiente.

---

## <a id="all-nodes-at-a-glance"></a>🧩 Tutti i nodi in breve

I 23 nodi sono distribuiti in quattro categorie della libreria. Fai clic su una schermata per visualizzarla a grandezza originale, oppure sul nome di un nodo per consultare la relativa documentazione. Tutte le pagine sono accessibili anche dalla [Guida di NexusTools](#nexustools-help) integrata in ComfyUI.

### Audio

| Schermata | Nodo | Cosa fa |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/it_IT.md) | Carica un file audio o il segnale AUDIO di un altro nodo, visualizza la forma d'onda e ascolta il risultato. Delimita le parti da conservare tramite le regioni (FULL, TRIM o MERGE), senza modificare né ricampionare il segnale audio. |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/it_IT.md) | Ascolta l'audio in qualsiasi punto del workflow, con forma d'onda e durata, senza salvare un file. Delimita le parti da conservare oppure sospendi l'esecuzione per controllare il risultato. |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/it_IT.md) | Esporta audio mono o stereo in formato WAV, FLAC, MP3 o Opus, per intero o limitatamente alle regioni selezionate. Ogni file viene numerato automaticamente, senza mai sovrascrivere quelli esistenti. |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/it_IT.md) | Mixa fino a dieci tracce in stereo come su un banco di missaggio: livello, pan, mute e solo, regioni, equalizzatore grafico, catene di effetti, preset, indicatori di livello e funzione Pause. Ascolta il mix in tempo reale prima di eseguire il workflow. |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/it_IT.md) | Importa un preset da testo JSON nel Mixer o in Voice Changer, oppure salva le impostazioni correnti in un file di preset. |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/it_IT.md) | Crea una catena di effetti audio (compressore, limiter, attenuazione delle consonanti occlusive e altro) per una traccia o il master del Mixer, oppure per una sezione di Voice Changer. |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/it_IT.md) | Controlla durante la riproduzione il livello di una traccia del Mixer, di una sezione di Voice Changer o di un master tramite un classico VU meter analogico. |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/it_IT.md) | Trasferisci il timbro di una voce a un'altra, cercando di preservare le parole, il ritmo e le pause della registrazione originale. L'elaborazione avviene in locale con Fun-CosyVoice3; il risultato dipende dalle registrazioni utilizzate. |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/it_IT.md) | Carica Fun-CosyVoice3-0.5B-2512 per Voice Changer. Le dimensioni e l'hash SHA-256 dei cinque file vengono verificati prima dell'uso. Se il caricamento non è possibile, il nodo ne indica il motivo. |

### Video

| Schermata | Nodo | Cosa fa |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/it_IT.md) | Carica un video, riproducilo nel nodo e invia le immagini (VIDEO) e l'audio (AUDIO) al resto del workflow. Modifica frequenza dei fotogrammi, durata e dimensioni, ribalta l'immagine e delimita le sequenze da conservare o rigenerare. |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/it_IT.md) | Esporta fotogrammi o un segnale VIDEO con audio in formato MP4 o MKV (H.264 / H.265), con riproduzione nel nodo. Limita l'esportazione alle regioni selezionate oppure sospendi il workflow per verificare il video prima del salvataggio. |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/it_IT.md) | Estrai fotogrammi del video originale in PNG alla qualità originale: primo, ultimo, posizione corrente di riproduzione, intervallo o tutti i fotogrammi, dall'intero video o dalle sue regioni. Il pulsante Extract esegue subito l'estrazione, senza avviare il workflow. |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/it_IT.md) | Confronta due video in un unico player sincronizzato: due render, due impostazioni o due riprese. Invia quindi l'intero video scelto ai nodi successivi. |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/it_IT.md) (Beta) | Rigenera con MiniMax H3 immagini e audio delle sequenze video selezionate. Mantieni la durata originale di una sequenza oppure sostituiscila con una più lunga, anche oltre la fine del video. |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/it_IT.md) | Prepara per ogni regione definita in Regions Generator il conditioning e il latent vuoto necessari a MiniMax H3, senza dover collegare manualmente le guide o specificarne le dimensioni. |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/it_IT.md) | Reinserisci le sequenze generate esattamente nella posizione delle rispettive regioni, complete di immagini e audio. Le sequenze già prodotte vengono riutilizzate anziché essere generate di nuovo. |

### Diarizzazione

| Schermata | Nodo | Cosa fa |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/it_IT.md) | Carica Mel-Band RoFormer, il modello che Speaker Diarization utilizza come primo passaggio per isolare le voci dalla musica e dagli altri suoni. |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/it_IT.md) | Verifica a colpo d'occhio quali dei quattro modelli di diarizzazione supportati sono installati e attivane uno, oppure nessuno. L'assenza di un modello non provoca errori: il nodo ne mostra lo stato. |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/it_IT.md) | Suddividi una registrazione in un massimo di quattro tracce, una per parlante, oltre a `vocals` e `non_vocals`. Modifica il risultato sulla forma d'onda interattiva o seleziona manualmente i passaggi con Manual Selection, senza un modello di diarizzazione. Le funzioni Pause, Continue e Regenerate sono integrate. |

### Strumenti

| Schermata | Nodo | Cosa fa |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/it_IT.md) | Imposta la posizione iniziale in secondi tramite pulsanti, cursore o campo numerico, per Load Audio, Load Video o qualsiasi ingresso FLOAT. |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/it_IT.md) | Imposta allo stesso modo la durata in secondi da conservare in Load Audio o Load Video. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/it_IT.md) | Restituisce TRUE o FALSE a seconda che i gruppi selezionati siano attivi o meno. In questo modo una parte del workflow può dipendere dallo stato di un gruppo. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/it_IT.md) | Trasmette `input_A` quando i gruppi selezionati sono attivi, altrimenti `input_B`. Puoi così alternare due immagini, modelli o testi attivando o disattivando un gruppo. |

Sempre in Strumenti: [**Clear Results**](#clear-results), un'utilità a un solo pulsante che non viene mai eseguita con il workflow (vedi sotto).

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools**, disponibile nella libreria sotto *NexusTools > Utils*, è uno strumento di servizio, non un nodo di elaborazione. Non ha ingressi né uscite e non viene mai eseguito insieme al workflow; per questo non rientra nei 23 nodi. Inseriscilo in un punto qualsiasi del workflow e premi **CLEAR ALL RESULTS** per eliminare i risultati visualizzati da tutti i nodi NexusTools del workflow corrente, compresi i sottografi. Alla successiva esecuzione verranno ricalcolati la diarizzazione, la conversione vocale o il mixaggio. Puoi così ripartire da zero senza modificare le impostazioni.

Collegamenti, valori dei widget, sorgenti, regioni, modifiche, preset, impostazioni dei nodi, modelli caricati e file salvati restano invariati. Non viene accodata alcuna esecuzione: avvia tu il workflow. L'operazione non è consentita se un workflow è in esecuzione o in coda, oppure se lo stesso workflow è aperto in un'altra scheda. Dettagli: [Clear Results](../web/docs/nodes/NexusTools_ClearResults/it_IT.md).

---

## <a id="installation"></a>📥 Installazione

I nodi di NexusTools **non scaricano né installano mai autonomamente modelli o pacchetti**. Installa prima NexusTools e le relative dipendenze Python come descritto di seguito. Installa quindi i modelli manualmente (vedi [Modelli](#models)) oppure, su Windows, tramite il programma opzionale [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows).

### ComfyUI Manager / Comfy Registry (consigliato)

Cerca **NexusTools** in **ComfyUI Manager** (ID nel Registry `comfyui-nexustools`, publisher `nexusfred`), installa l'estensione e riavvia ComfyUI. In alternativa usa Comfy CLI: `comfy node install comfyui-nexustools`. Verifica poi [torchaudio](#torchaudio-required) e, per i modelli di diarizzazione A e D o Voice Changer, [ONNX Runtime](#onnx-runtime-optional). Nessuno dei due pacchetti è incluso in `requirements.txt`.

### <a id="manual-installation"></a>Installazione manuale

1. Clona il repository in `ComfyUI/custom_nodes/`:

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Installa le dipendenze Python (obbligatorio).**

   > **Copiare o clonare la cartella di NexusTools non basta a installare le dipendenze Python.** Esegui una volta il comando corrispondente alla tua installazione di ComfyUI, usando l'interprete Python di ComfyUI e non un altro Python presente nel sistema.

   **Installazione standard di ComfyUI.** Dalla cartella principale di ComfyUI, con l'ambiente Python di ComfyUI attivo
   (attiva prima il suo venv o il suo ambiente conda):

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Installazione Windows Portable.** Dalla cartella che contiene `python_embeded` e `ComfyUI`:

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt` installa `sherpa-onnx==1.13.8`, `librosa` e `rotary-embedding-torch`. Non installa né modifica mai `torch`.

3. **Riavvia ComfyUI** dopo aver installato i requisiti. I nodi si trovano nella libreria dei nodi sotto **NexusTools**.

NexusTools utilizza l'API V3 di ComfyUI (`comfy_api.latest`) e richiede quindi una versione recente di ComfyUI.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

Questo programma opzionale per Windows consente di installare, verificare e rimuovere i modelli NexusTools, diagnosticare e riparare ONNX Runtime per le GPU NVIDIA e ripristinare i relativi backup. Non apporta modifiche senza la tua conferma. Tutte le operazioni possono essere svolte anche manualmente, come spiegato in questo README.

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager: la sezione Overview"></a>

<p align="center"><sub>Illustrazione dell'interfaccia con valori dimostrativi. La sezione Overview mostra lo stato della tua installazione.</sub></p>

**Prima di iniziare:** NexusTools e le sue dipendenze Python devono essere già installati ([Installazione manuale](#manual-installation),
passaggio 2, oppure ComfyUI Manager). Il Setup non installa `requirements.txt`, `torch` né `torchaudio`.

**Per avviarlo:** chiudi ComfyUI, poi fai doppio clic su

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

Avvia il file direttamente dalla sua posizione originale, senza copiare né installare nulla. Indipendentemente dalla cartella di lavoro, il programma interviene soltanto sull'installazione di ComfyUI in cui si trova: versione portatile Windows (`python_embeded` accanto a `ComfyUI`) oppure installazione standard (`ComfyUI\venv` o `ComfyUI\.venv`). Non richiede privilegi di amministratore e non modifica impostazioni di sistema. Se non trova alcun ambiente Python o ne trova più di uno, segnala il problema senza effettuare una scelta arbitraria.

L'interfaccia è articolata in cinque sezioni:

| Sezione | Cosa mostra e fa |
| --- | --- |
| **Overview** | Diagnosi dell'installazione all'apertura della finestra, in sola lettura: ComfyUI e Python, GPU e driver, PyTorch / CUDA, ONNX Runtime, modelli, cartelle dei modelli e backup. |
| **Models** | Gruppi di modelli (Mel-Band RoFormer, modelli di diarizzazione A, B / D, C e Fun-CosyVoice3), con stato *Installed*, *Missing* o *Incomplete*, posizione e dimensioni. Seleziona i gruppi e premi **Install selected** o **Remove selected**. |
| **ONNX Runtime** | Verifica con un piccolo modello integrato se ONNX Runtime funziona effettivamente sulla GPU NVIDIA, mostra le distribuzioni installate e propone una riparazione quando necessario. |
| **Paths** | Cartelle utilizzate da ComfyUI per `audio_separation`, `diarization` e `cosyvoice`, nell'ordine di ricerca, e file `extra_model_paths.yaml`. |
| **Backups** | Backup di ONNX Runtime creati prima di ogni riparazione. **Restore…** permette di ripristinare un backup valido. |

**Show log** apre il registro dettagliato di verifiche e modifiche. **Copy all** lo copia negli appunti.

**Installazione dei modelli.** Ogni file viene scaricato dalla propria fonte (gli stessi link di [Modelli](#models)) con il nome provvisorio `<name>.part`. Prima della rinomina definitiva vengono verificati le dimensioni esatte e, se pubblicato dalla fonte, l'hash SHA-256. Se premi **Cancel**, il file `.part` viene conservato per riprendere il download al successivo tentativo. I file validi non vengono scaricati di nuovo, quelli non validi non vengono sovrascritti e i modelli esistenti non vengono spostati. B e D condividono gli stessi due file e costituiscono quindi un solo gruppo di download.

**Cartelle dei modelli esterne (`extra_model_paths.yaml`).**

- Se `extra_model_paths.yaml` non esiste, l'installazione parte direttamente in `ComfyUI\models\…`, senza domande né creazione di un file YAML.
- Se il file esiste, un'unica finestra mostra le cartelle di destinazione esatte per **Install in the external models directory** (`base_path` del file o cartelle già registrate) e **Install in the default ComfyUI models directory**. In presenza di più destinazioni esterne, vengono proposte singolarmente. Le opzioni inutilizzabili sono disabilitate e accompagnate da una spiegazione. Un YAML illeggibile interrompe l'installazione con il relativo errore: i modelli non vengono mai installati altrove senza avvisarti.
- Scegliendo una cartella esterna vengono aggiunte anche le registrazioni mancanti, limitatamente ai tipi di modello necessari (`audio_separation`, `diarization`, `cosyvoice`), in una sezione `nexustools`. Le righe vengono mostrate prima della conferma. Le registrazioni esistenti sono riutilizzate, senza duplicati né modifiche alle tue sezioni. Prima della modifica viene creato un backup; commenti, formattazione e terminatori di riga restano invariati. Il nuovo file viene verificato prima di sostituire quello originale. Riavvia ComfyUI al termine: il file viene letto solo all'avvio.

**Rimozione dei modelli.** La conferma elenca tutti i file con le relative dimensioni e indica cosa accadrà alle cartelle esterne. Una cartella che rimane vuota viene eliminata insieme alla voce corrispondente in `extra_model_paths.yaml`; viene rimossa anche la sezione `nexustools` se resta vuota. Se la cartella contiene altri file o altri modelli NexusTools, vengono conservate sia la cartella sia la relativa voce. La cartella di base, i collegamenti e le cartelle registrate nelle tue sezioni non vengono mai eliminati. La cancellazione è definitiva, senza passaggio dal Cestino.

**Riparazione di ONNX Runtime.** Quando viene rilevato un problema (ONNX Runtime assente, distribuzione CPU, OpenVINO o DirectML, più distribuzioni che si sovrascrivono a vicenda o versione CUDA incompatibile), **Repair ONNX Runtime** ne illustra la causa. Con ComfyUI chiuso, il programma esegue il backup di tutti i file di ONNX Runtime con verifica SHA-256, disinstalla le distribuzioni esistenti, installa `onnxruntime-gpu` compatibile con la versione CUDA di PyTorch (vedi [la tabella](#onnx-runtime-on-nvidia-gpus)) usando `--no-deps` e ripete il test della GPU. Se l'installazione o il test fallisce, ripristina automaticamente lo stato precedente. Durante la modifica dell'ambiente Python non è possibile annullare l'operazione né chiudere la finestra. Il download da PyPI occupa circa 160–230 MB.

**Backup.** Ogni riparazione crea una cartella dedicata in `backup\NexusTools\onnxruntime\` (accanto a `python_embeded` per una versione portatile, oppure all'interno di `ComfyUI` per un'installazione standard), con `ROLLBACK.bat` e `manifest.json`. **Restore…**, nella sezione **Backups**, ripristina i file salvati e li verifica singolarmente. Il ripristino viene rifiutato se ONNX Runtime è stato modificato dopo la riparazione oppure se la cartella del backup è stata spostata o copiata. I backup di `extra_model_paths.yaml` si trovano in `backup\NexusTools\configuration\`. Nessun backup viene eliminato automaticamente: rimuovi tu quelli che non ti servono più.

**Protezione tramite ComfyUI-Manager (opzionale).** Dopo una riparazione riuscita, Setup può aggiungere `onnxruntime`, `onnxruntime-openvino` e `onnxruntime-directml` alla lista di esclusione `pip_blacklist.list` di ComfyUI-Manager, per impedire al Manager di reinstallarli insieme a un altro nodo personalizzato. La protezione ha alcuni limiti:

- Solo le installazioni eseguite da ComfyUI-Manager (interfaccia grafica e `cm-cli`) consultano il file. I comandi manuali `pip` e `uv`, gli script `install.py` dei custom node e gli altri programmi di installazione lo ignorano.
- La copia presente nella cartella del pacchetto Python (`comfyui_manager`) viene eliminata quando ComfyUI-Manager viene aggiornato o reinstallato. Riapri Setup per verificare la protezione.
- Un nodo che necessita dell'accelerazione OpenVINO o DirectML viene quindi eseguito sulla CPU.
- Per disattivare la protezione, rimuovi le righe aggiunte.

**Limiti.**

- Windows 10 (versione 1803 o successiva) e Windows 11, in versione portatile o con installazione standard. ComfyUI Desktop, Linux e macOS non sono supportati: installa i modelli manualmente.
- Le cartelle dei modelli specificate negli argomenti di avvio di ComfyUI (`--extra-model-paths-config`, `--base-directory`) non vengono rilevate.
- Non è pubblicato un checksum del modello di segmentazione `model.onnx` di B e D, quindi non ne viene verificata l'impronta. Il wheel `onnxruntime-gpu` non è vincolato a un hash: pip si affida al proprio indice dei pacchetti.
- Il controllo dei processi ComfyUI non rileva istanze avviate da un altro utente Windows o con privilegi di amministratore. Chiudile manualmente.
- Se un criterio di gruppo impone la politica di esecuzione di PowerShell, la finestra non può aprirsi.

Dettagli passo per passo: [Download e installazione dei modelli](../web/docs/models/downloads/it_IT.md).

### <a id="torchaudio-required"></a>torchaudio (obbligatorio)

NexusTools richiede **`torchaudio` compilato per la stessa versione di `torch` e lo stesso acceleratore (CUDA, ROCm, XPU, CPU)**. Le installazioni ufficiali di ComfyUI (portatile Windows, ComfyUI Desktop e comandi di installazione del relativo README) lo includono già. Tuttavia, le versioni recenti di ComfyUI non lo dichiarano più nel proprio `requirements.txt`; in un ambiente configurato manualmente potrebbe quindi mancare. In tal caso ComfyUI segnala `No module named 'torchaudio'` e non viene visualizzato alcun nodo NexusTools.

Controllalo con il Python di ComfyUI:

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

Se `torchaudio` non è presente, installa **soltanto** `torchaudio` nella versione corrispondente a `torch`, usando lo stesso indice PyTorch da cui proviene `torch`. L'opzione `--no-deps` impedisce a pip di modificare `torch`. Esempio per `torch 2.11.0+cu130`:

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

Sostituisci `2.11.0` con la versione di `torch` installata (senza il suffisso `+...`) e `cu130` con l'identificativo dell'acceleratore (`cu128`, `rocm7.2`, `xpu`, `cpu`, ecc.; consulta il README di ComfyUI per la tua GPU). **Non eseguire** un semplice `pip install torchaudio`: potrebbe sostituire la versione GPU di `torch`. Per questo `torchaudio` non è volutamente incluso in `requirements.txt` di NexusTools.

### <a id="onnx-runtime-optional"></a>ONNX Runtime (facoltativo)

I modelli di diarizzazione **A** (SortFormer v2.1) e **D** (ERes2Net Fixed Centroids) e **Voice Changer** richiedono il pacchetto Python `onnxruntime`, in **una sola** distribuzione adatta al tuo sistema (`onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, ecc.). Le distribuzioni sono incompatibili tra loro e pip non rileva se una è già installata. ONNX Runtime è quindi volutamente **escluso** da `requirements.txt`: installa tu la distribuzione necessaria. In sua assenza NexusTools si carica comunque; Diarization Models Loader mostra *Runtime dependency missing* e Voice Changer Model Loader indica il nome del pacchetto mancante.

| Funzione | Pacchetti Python |
| --- | --- |
| Ogni nodo | `torch`, `torchaudio` (vedi sopra) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch` (in `requirements.txt`) |
| Modello di diarizzazione A | `onnxruntime`; `onnxruntime-gpu` per usare una GPU NVIDIA, vedi [sotto](#onnx-runtime-on-nvidia-gpus) |
| Modello di diarizzazione B | `sherpa-onnx==1.13.8` (in `requirements.txt`) |
| Modello di diarizzazione C | nient'altro |
| Modello di diarizzazione D | `sherpa-onnx==1.13.8` e `onnxruntime` |
| Voice Changer | `onnxruntime` (per due piccole parti del suo modello) |

Quando manca `librosa` o `rotary-embedding-torch`, l'estensione si carica comunque e Load Separation Model segnala il pacchetto
mancante quando viene eseguito.

### <a id="onnx-runtime-on-nvidia-gpus"></a>ONNX Runtime sulle GPU NVIDIA

SortFormer (modello A) viene eseguito sulla GPU solo se `onnxruntime-gpu` è compilato per la stessa versione principale di CUDA di PyTorch ed è installato **da solo**. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` e `onnxruntime-directml` utilizzano la stessa cartella: installarne una seconda sovrascrive i file della prima, generalmente a favore della distribuzione CPU. Alcuni custom node dichiarano `onnxruntime` o `onnxruntime-openvino` nel proprio `requirements.txt`; installarli o aggiornarli può quindi ripristinare il conflitto.

| PyTorch | onnxruntime-gpu | Stato |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | testata |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, l'ultima build per CUDA 12) | non ancora testata su una macchina CUDA 12 |
| AMD, Intel, Apple o CPU | lascia la tua build com'è | SortFormer funziona sulla CPU |

Per sapere quale dispositivo ha utilizzato SortFormer, consulta le `notes` dell'uscita `segments_info` di Speaker Diarization. La prima riporta `sortformer_v2_1 ran on CUDA` oppure `... on CPU`. Se una GPU NVIDIA era disponibile ma non è stata utilizzata, segue un avviso con la causa. Lo stesso avviso viene scritto una volta nella console di ComfyUI al caricamento del modello; ogni esecuzione di SortFormer produce inoltre una riga, ad esempio `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`. `CUDA` indica il dispositivo principale della sessione di ONNX Runtime, ma non garantisce che ogni operazione venga eseguita su di esso: per scelta progettuale, alcune piccole operazioni sulle dimensioni dei tensori rimangono sulla CPU.

Su Windows, la sezione **ONNX Runtime** di [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) esegue queste verifiche e propone una riparazione con backup e ripristino. Installa soltanto `onnxruntime-gpu` e può aggiungere le altre distribuzioni a `pip_blacklist.list` di ComfyUI-Manager, consultato esclusivamente dalle installazioni del Manager.

### Problema noto: "Windows fatal exception: access violation" al caricamento del primo modello (DynamicVRAM)

In alcuni avvii su Windows, ComfyUI può chiudersi improvvisamente con `Windows fatal exception: access violation` quando un modello viene caricato per la prima volta sulla GPU. Con NexusTools accade spesso mentre Speaker Diarization carica Mel-Band RoFormer («Requested to load MelBandRoformer»), perché in genere si tratta del primo caricamento sulla GPU della sessione.

Non è un bug di NexusTools. Il problema deriva da comfy-aimdo, la libreria che gestisce DynamicVRAM in ComfyUI: in alcuni avvii i suoi hook CUDA per Windows vengono inizializzati in uno stato errato ([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75); correzione proposta in [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). Può interessare qualsiasi modello, non solo NexusTools, e non si verifica a ogni avvio. In attesa di una versione di comfy-aimdo che includa la correzione:

- Riavviare il computer può evitarlo, perché il problema dipende da come è disposta la memoria all'avvio di ComfyUI.
- Se continua ad accadere, avvia ComfyUI con `--disable-dynamic-vram`. NexusTools funziona allo stesso modo con la DynamicVRAM attiva o disattivata.
- Aggiorna ComfyUI quando sarà disponibile una versione con la correzione di comfy-aimdo.

---

## Pin / Unpin

NexusTools aggiunge un pulsante **Pin** / **Unpin** alla barra degli strumenti che appare sopra una selezione in ComfyUI. Puoi così bloccare o sbloccare con un clic i nodi e i gruppi selezionati. È particolarmente utile per i gruppi, che normalmente richiedono un clic destro seguito da **Edit Group** e **Pin**. Nelle versioni recenti di ComfyUI con Nodes 2.0, Pin non compare nemmeno nel menu contestuale dei gruppi.

| Pin (nessun elemento selezionato è fissato) | Unpin (tutti gli elementi selezionati sono fissati) |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="La barra degli strumenti di selezione con il pulsante Pin, il secondo da destra"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="La barra degli strumenti di selezione con il pulsante Unpin, il secondo da destra"> |

- Il pulsante richiama il comando nativo **Pin/Unpin Selected Items** di ComfyUI. Lo stato di blocco viene salvato nel workflow come con il comando originale, per tutti i nodi e i gruppi, NexusTools o meno.
- Un gruppo bloccato non può essere spostato né ridimensionato. Un nodo bloccato non può essere spostato, ridimensionato o compresso e mostra un'icona a puntina; continua a funzionare normalmente e mantiene la propria posizione anche quando si sposta il gruppo.
- Se la selezione comprende elementi bloccati e non bloccati, non viene mostrato nessuno dei due pulsanti. I reroute e gli altri elementi restano invariati.
- Per nascondere il pulsante, seleziona **Disabled** in *Settings > NexusTools > Canvas > Pin / Unpin*. Gli elementi già bloccati restano tali.

Dettagli: [Pin](../web/docs/guides/pin/it_IT.md) e [Unpin](../web/docs/guides/unpin/it_IT.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ Impostazioni di ComfyUI: NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="La sezione NexusTools della finestra Settings di ComfyUI"></a>

Le impostazioni globali di NexusTools si trovano in **Settings** di ComfyUI (l'ingranaggio in basso a sinistra), nella sezione **🛠️ NexusTools**. Sono salvate nel profilo utente, valgono per tutti i workflow e non vengono memorizzate al loro interno. Ogni modifica viene salvata subito e, salvo indicazioni diverse, ha effetto immediato. Le impostazioni specifiche di ciascun nodo si trovano invece nel relativo pannello **⚙** e vengono salvate con il workflow. *Save as default* consente di applicarle ai nuovi nodi dello stesso tipo.

**Drag & Drop: azione predefinita per immagini, video e file audio.** Per ciascun tipo di file puoi scegliere quale nodo creare quando lo trascini su un'area libera del canvas. L'opzione predefinita, *Original behavior*, mantiene il comportamento nativo di ComfyUI. Di seguito le opzioni, nello stesso ordine dell'interfaccia:

| Media | Pacchetto di nodi | Nodo |
| --- | --- | --- |
| Immagine | — | *Original behavior* (predefinito) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| Video | — | *Original behavior* (predefinito) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| Audio | — | *Original behavior* (predefinito) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

Quando si seleziona un nodo di caricamento, per ogni file trascinato viene creato un nodo distinto, anche se il file contiene un workflow. Tieni premuto <kbd>Ctrl</kbd> mentre trascini **un solo** file per aprirne invece il workflow. Se il nodo scelto non è installato, viene utilizzato quello nativo di ComfyUI.

**Colori dei nodi (Appearance).** **NexusTools Node Header Color** (predefinito `0098fd`) e **NexusTools Node Body Color** (`1c324d`) definiscono i colori dell'intestazione e del corpo dei nodi NexusTools; eventuali colori assegnati ai singoli nodi vengono mantenuti. **NexusTools Default Color** (`0098fd`) definisce il colore di accento degli elementi comuni dell'interfaccia (pulsanti e cursori dei pannelli delle impostazioni, icone **⚙** e **?** nella barra di selezione). **Pause Color** e **Pass Color** impostano i colori dei relativi controlli. **Reset Colors to Factory Defaults…** ripristina soltanto questi cinque colori. Facendo clic su un colore si apre il selettore NexusTools, con regolazione di tonalità e sfumatura, campo HEX, 48 colori predefiniti e colori personalizzati salvati.

Le altre impostazioni:

| Gruppo | Impostazioni |
| --- | --- |
| General | **Default Help Language** (otto lingue) |
| Notifications | Come un nodo in attesa nel suo **Pause** richiama la tua attenzione: **Beep** (con una scelta di suoni, o il tuo) o **Beep Visual** (un contorno lampeggiante o fisso, oppure un avviso centrato) |
| Load Audio | **Waveform Color** di Load / Preview / Save Audio, e il **Default Output Mode** di un nuovo Load Audio (Standard o Advanced) |
| Audio | **Mixer Sample Rate**: 44.1, 48 (predefinito) o 96 kHz |
| Canvas | Pulsante **Pin / Unpin**: Enabled (predefinito) o Disabled |
| Video Frame Extractor | **Default Output Directory** (predefinito `Output`) |
| Regions Assembler | **Default Cache Retention** di un nuovo nodo (24 h, 48 h, 1 settimana, 1 mese oppure ore personalizzate) |
| Node Defaults | **Export…**, **Import…** e **Reset…** dei valori predefiniti con cui partono i nuovi nodi |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…** (workflow, nodi esistenti, suoni e preset FX non vengono modificati) |

Ogni impostazione, i suoi valori e il suo valore predefinito: [Impostazioni di NexusTools](../web/docs/guides/settings/it_IT.md).

<br clear="right">

---

## <a id="models"></a>📦 Modelli

Installa soltanto i modelli necessari ai nodi che utilizzi. Scarica i file e inseriscili esattamente nelle posizioni indicate oppure, su Windows, usa il [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) opzionale. I nodi non scaricano mai autonomamente i modelli. Puoi utilizzare anche una cartella registrata per il tipo di modello corrispondente in `extra_model_paths.yaml`; riavvia ComfyUI dopo aver modificato il file. Istruzioni dettagliate: [Download e installazione dei modelli](../web/docs/models/downloads/it_IT.md).

### Separazione audio: Mel-Band RoFormer

Richiesto da **Speaker Diarization**, tramite **Load Separation Model**.

| File | Dimensione | Cartella | Download | Documentazione |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456.5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/it_IT.md) |

Una versione `.safetensors` del modello originale ([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), licenza MIT).

### Diarizzazione dei parlanti: quattro configurazioni

**Speaker Diarization** utilizza questi modelli tramite **Diarization Models Loader**. Installane uno o più e attiva nel loader quello che ti serve. Un workflow che utilizza soltanto **Manual Selection** non ne richiede nessuno. Il loader cerca in `ComfyUI/models/diarization/` i nomi esatti indicati di seguito e ignora gli altri file.

| Slot | Modello | File (in `ComfyUI/models/diarization/`) | Dimensione | Runtime | Documentazione e licenza |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([download](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492.2 MB | `onnxruntime` | [Pagina del modello A](../web/docs/models/sortformer_v2_1/it_IT.md): una conversione ONNX della community del [modello di NVIDIA](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1) (NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, dall'[archivio](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2) estratto (7.0 MB)<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([download](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7.0 MB + 39.6 MB | `sherpa-onnx==1.13.8` | [Pagina del modello B](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/it_IT.md): release di sherpa-onnx (Apache-2.0); pesi di segmentazione MIT (CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([download](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198.7 MB | solo `torch` / `torchaudio` | [Pagina del modello C](../web/docs/models/nemotron3_diarization/it_IT.md): [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | i due file di **B**, nient'altro da scaricare | — | `sherpa-onnx==1.13.8` e `onnxruntime` | [Pagina del modello D](../web/docs/models/eres2net_fixed_centroid/it_IT.md): solo con un numero di parlanti esplicito, nessuna sovrapposizione di voci |

La dimensione indicata per il modello di segmentazione di B è quella dell'archivio `.tar.bz2`.

### Conversione vocale: Fun-CosyVoice3-0.5B-2512

**Voice Changer** utilizza questo modello tramite **Voice Changer Model Loader**. Sono necessari soltanto cinque file di [FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) (revisione Hugging Face `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, circa 2,4 GB complessivi). Prima del caricamento vengono verificati dimensioni e hash SHA-256 di ciascun file. Inseriscili in `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` (nome consigliato) oppure in una cartella registrata come `cosyvoice` in `extra_model_paths.yaml`. I cinque file possono anche trovarsi insieme in una sottocartella (`snapshots/<revision>/`).

| File | Dimensione | Download |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6.9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1.33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83.2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969.5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28.3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Il nome della cartella non determina l'identità del modello, ma viene salvato nel workflow. Aprendo un workflow proveniente da un computer con un nome di cartella diverso, il loader mostra un avviso finché non selezioni la cartella della tua installazione. Per le istruzioni, i messaggi di errore e la dipendenza `onnxruntime`, consulta [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/it_IT.md). Prima di usare il modello, leggi la licenza riportata nella sua scheda (model card).

Le dimensioni esatte in byte e i checksum si trovano nella pagina della Guida di ogni modello. Nessun peso di modello viene distribuito
con NexusTools.

Su Windows, il [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) permette di installare, verificare e rimuovere tutti questi modelli dalle stesse fonti, utilizzando per ognuno una revisione o una versione precisa.

---

## <a id="example-workflows"></a>🔀 Workflow di esempio

Con NexusTools vengono forniti sei workflow di esempio, nel menu **Templates** di ComfyUI (e nella cartella [`workflows/`](../workflows/)).

| Workflow | Cosa mostra | Modelli | Altri pacchetti di nodi |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Selezione di una parte di un file audio tramite Start / Duration Seconds ed esportazione con Save Audio (FULL, TRIM, MERGE). | nessuno | ComfyUI-Pixaroma (nota) |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | Ritaglio e salvataggio di una sequenza video con le funzioni Pause / Continue di Save Video. | nessuno | ComfyUI-Pixaroma (nota) |
| [Mixer](../workflows/nexustools_mixer.json) | Mixaggio di due tracce, FX Loader con De-plosive, preset di traccia e master ed esportazione con Save Audio. | nessuno | ComfyUI-Pixaroma (nota) |
| [Speaker](../workflows/nexustools_speaker.json) | Isolamento delle voci e suddivisione di una registrazione in una traccia per parlante. | Mel-Band RoFormer + modello di diarizzazione A (se preferisci, attiva nel loader un altro modello installato) | ComfyUI-Pixaroma (nota) |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | Creazione di una nuova colonna sonora per un video esistente: separazione e identificazione dei parlanti, sostituzione delle voci, mixaggio con effetti, confronto tra audio originale e nuovo ed esportazione del video. Le immagini non vengono rigenerate. | Mel-Band RoFormer, modello di diarizzazione A, Fun-CosyVoice3 (+ `onnxruntime`) | ComfyUI-Pixaroma (nota, etichette) |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | Rigenerazione con MiniMax H3 delle sequenze video selezionate e reinserimento nella posizione originale. | MiniMax H3 (vedi sotto) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes e ComfyUI-WanVideoWrapper non sono dipendenze di NexusTools.** Vengono utilizzati soltanto nei workflow di esempio: [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) per le note informative (istruzioni e link), le etichette e i nodi ausiliari dei workflow più articolati; [ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) per un nodo di anteprima di Regions Generator; [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) per il nodo di normalizzazione della loudness (`NormalizeAudioLoudness`). In assenza di queste estensioni, ComfyUI segnala i nodi mancanti all'apertura del workflow. I nodi NexusTools continuano a funzionare, ma la nota informativa non viene visualizzata. I nodi MiniMax H3 utilizzati da Regions Generator (campionamento, loader e decodifica VAE) sono nativi di ComfyUI e richiedono una versione compatibile con MiniMax H3.

File MiniMax H3 usati dal workflow Regions Generator, come elencati nella sua nota:

| File | Dimensione | Cartella |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19.5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14.6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4.9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

Altre versioni del modello di diffusione: [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models).
Licenza: [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 Guida di NexusTools

Un'unica finestra di guida integrata in ComfyUI consente di consultare tutta la documentazione di NexusTools. Aprirla o chiuderla non modifica mai il workflow e non avvia alcuna esecuzione.

- **Guida contestuale:** seleziona un nodo NexusTools e premi **?** nella barra di selezione di ComfyUI. La guida si apre accanto al nodo, sulla pagina corrispondente. Nella stessa barra compare anche il pulsante **⚙** del nodo; entrambi sono nascosti se l'opzione *Show selection toolbox* è disattivata. Il link *Installation instructions* di Diarization Models Loader apre le pagine dedicate ai modelli.
- **Accesso diretto:** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd>, oppure il comando **NexusTools Help**. La scorciatoia è modificabile nelle impostazioni Keybinding di ComfyUI.
- **Ricerca** nei titoli, nelle parole chiave e nel testo delle pagine, organizzate nelle categorie Inizia da qui, Audio (con FX), Video, Strumenti, Diarizzazione e Modelli.
- **Otto lingue:** inglese, francese, spagnolo, tedesco, italiano, cinese semplificato, giapponese e coreano. Le pagine non tradotte vengono mostrate in inglese.
- **Impostazioni:** le impostazioni globali si trovano in **Settings > NexusTools** (vedi [Impostazioni di ComfyUI: NexusTools](#comfyui-settings-nexustools)). Quelle specifiche dei nodi sono accessibili dal relativo pannello **⚙** e vengono salvate nel workflow. *Save as default* consente di applicarle ai nuovi nodi dello stesso tipo.

Per chi contribuisce al progetto: `web/nexustools_help.js` contiene il visualizzatore e la relativa API `openNexusToolsHelp({ document, section })`; `web/nexustools_help_registry.js` l'indice della documentazione; `web/nexustools_settings.js` le impostazioni globali. Le pagine si trovano in `web/docs/<id>/<locale>.md`. Per aggiungerne una, crea il file `en_US.md` e inserisci la voce corrispondente nel registro. Il README inglese e [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) vengono visualizzati nella guida senza modifiche.

---

## Sicurezza

NexusTools è pensato per un uso locale e da parte di un solo utente: una persona, in un browser sul computer su cui gira ComfyUI.

ComfyUI non dispone di un sistema di autenticazione: chiunque possa raggiungerne la porta può utilizzare ComfyUI e NexusTools. Mantieni l'indirizzo `127.0.0.1` (predefinito). Prima di renderlo accessibile dall'esterno tramite `--listen`, reverse proxy o tunnel, configura l'autenticazione a livello del proxy.

Video Frame Extractor può salvare file PNG al di fuori della cartella output di ComfyUI, con i permessi dell'account che esegue ComfyUI. Non sovrascrive file esistenti e crea una nuova cartella per ogni esportazione.

- Un percorso assoluto in Destination e il pulsante **Browse…** sono disponibili solo da una pagina aperta tramite `localhost`, `127.0.0.1` o `[::1]`, sul computer che esegue ComfyUI e senza proxy. Le altre richieste possono esportare soltanto nella cartella output.
- Questo controllo è un filtro di accesso, non un'autenticazione. Qualsiasi programma sul computer può superarlo, così come un tunnel SSH verso `localhost`.
- Con `--enable-cors-header`, altri siti web possono chiamare l'API di ComfyUI, anche per esportare file nella cartella output.
- L'avanzamento dell'esportazione e la cartella di destinazione vengono comunicati a tutte le pagine collegate alla stessa istanza di ComfyUI.

Il pulsante **Open** di Save Video avvia il lettore video predefinito sul computer che esegue ComfyUI, da qualsiasi pagina che possa accedere a ComfyUI.

---

## Struttura del progetto

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

La documentazione dei modelli si trova in `web/`, l'unica cartella dell'estensione che ComfyUI rende accessibile al browser per la visualizzazione nella guida.

---

## Per saperne di più

- **GitHub:** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube:** [canale NexusTools](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (tutorial)
- **Comfy Registry:** publisher [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), pacchetto `comfyui-nexustools`
- **Guida:** la [Guida di NexusTools](#nexustools-help) dentro ComfyUI, e la sua pagina
  [Crediti e ringraziamenti](../web/docs/guides/credits/it_IT.md)

---

## <a id="changelog"></a>📋 Registro delle modifiche

### 0.1.0 — Prima versione pubblica

- 23 nodi in quattro categorie: Audio (9), Video (7), Diarizzazione (3) e Strumenti (4), più il pulsante Clear Results.
- Audio: Load / Preview / Save Audio con le regioni, un Mixer a dieci tracce con EQ, catene di effetti, preset e VU meter, e un Voice
  Changer locale (Fun-CosyVoice3-0.5B-2512).
- Video: Load / Save Video con le regioni e Pause, Video Frame Extractor, Video Compare, e la catena Regions Generator (Beta) per
  MiniMax H3.
- Diarizzazione: separazione vocale (Mel-Band RoFormer) e diarizzazione dei parlanti con quattro configurazioni di modelli supportate e
  Manual Selection.
- La Guida di NexusTools in otto lingue, e sei workflow di esempio.
- NexusTools Setup & Model Manager per Windows (`NexusTools-Setup/NexusTools-Setup.bat`): installazione e rimozione dei modelli con
  gestione automatica di `extra_model_paths.yaml`, controllo e riparazione di ONNX Runtime, backup e ripristino.

---

## Licenza

Il codice sviluppato per NexusTools è distribuito con licenza MIT ([`LICENSE`](../LICENSE)). Il codice di terze parti adattato nell'estensione conserva la propria licenza originale:

- `nodes/nemotron3.py`, adattato da NVIDIA NeMo Speech e Hugging Face Transformers, è sotto Apache License 2.0
  ([`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)).
- L'architettura Mel-Band RoFormer (`nodes/melband_roformer.py`) e il codice della finestra della Guida adattato da ComfyUI-Pixaroma
  mantengono le loro note di licenza MIT.
- `nodes/cosyvoice3_vc/upstream/` (Voice Changer) mantiene le licenze delle sue fonti: CosyVoice (Apache-2.0), Matcha-TTS,
  openai-whisper e x-transformers (MIT).

Fonti, titolari dei diritti d'autore e adattamenti sono riportati in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). NexusTools non distribuisce pesi dei modelli; la licenza di ciascun modello è indicata nella relativa pagina della guida.

## Ringraziamenti

Grazie a Pixaroma ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)) per l'ispirazione nella progettazione dell'interfaccia e della documentazione di ComfyUI e per il codice del visualizzatore della guida adattato da NexusTools; a Claude Code (Anthropic), ChatGPT / HAL (OpenAI) e Codex Desktop (OpenAI) per il contributo allo sviluppo di NexusTools; e ai progetti open source da cui è stato adattato del codice: BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS, openai-whisper e x-transformers.

I riconoscimenti completi si trovano nella pagina dedicata della guida NexusTools ([`../web/docs/guides/credits/it_IT.md`](../web/docs/guides/credits/it_IT.md)). Le licenze del codice di terze parti sono disponibili in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) e [`LICENSES/`](../LICENSES/).