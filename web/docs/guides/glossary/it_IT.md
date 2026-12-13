# Glossario {#glossary}

I termini tecnici usati in NexusTools e nella sua Guida, raggruppati per ambito. I nomi che compaiono nell'interfaccia (nodi, input,
pulsanti, opzioni) sono scritti come li mostra ComfyUI.

## ComfyUI e workflow {#comfyui-and-workflows}

- **Nodo (node)**: un singolo blocco di un workflow. Riceve valori sui suoi input, svolge un compito e restituisce il risultato sui
  suoi output.
- **Nodo personalizzato (custom node)**: un nodo che non fa parte di ComfyUI; NexusTools è un pacchetto di nodi personalizzati.
- **Workflow**: un grafo di nodi collegati, salvato come file JSON ed eseguito nel suo insieme.
- **Canvas**: l'area di ComfyUI in cui vedi e modifichi i nodi e i collegamenti del workflow.
- **Socket (input / output)**: un punto di connessione su un nodo. Un collegamento unisce un output a un input dello stesso tipo,
  per esempio AUDIO con AUDIO.
- **Widget**: un controllo disegnato su un nodo (un numero, un elenco, un campo di testo) che imposta direttamente uno dei suoi
  valori.
- **Barra degli strumenti di selezione (selection toolbox)**: la piccola barra che ComfyUI mostra sopra il nodo selezionato.
  NexusTools vi aggiunge il suo **?** (la Guida) e il suo **⚙** (le impostazioni del nodo).
- **Gruppo**: una cornice attorno a più nodi sul canvas. Un gruppo può essere messo in mute o bypassato tutto insieme; il nodo
  NexusTools [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) legge questo stato.
- **Mute / Bypass**: modalità di un nodo in ComfyUI. Un nodo in mute non viene eseguito; un nodo bypassato lascia passare i suoi
  input invariati.
- **Subgraph**: un gruppo di nodi racchiuso in un unico nodo, che puoi aprire per modificarne il contenuto.
- **Esecuzione, Run (coda)**: l'invio del workflow a ComfyUI perché lo esegua; le esecuzioni attendono il loro turno in coda.
- **Pause / Pass**: il selettore presente su alcuni nodi NexusTools. **Pause** ferma il workflow a quel nodo, così puoi controllare
  o modificare il risultato prima che venga eseguito il resto; **Pass** lascia che il workflow lo attraversi senza fermarsi.
- **Continue**: dopo un Pause, esegue ciò che viene dopo il nodo in pausa, riusandone il risultato invece di ricalcolarlo.
- **Regenerate**: un pulsante che riesegue un nodo NexusTools con le impostazioni attuali, per esempio dopo che ne hai cambiata una.
- **Preset**: un insieme di impostazioni salvato che puoi ricaricare, come un preset Track o Master del Mixer (un file JSON).
- **Cartella dei modelli**: una cartella in cui ComfyUI cerca i file dei modelli, come `ComfyUI/models/diarization`; altre
  cartelle si possono dichiarare in `extra_model_paths.yaml`.

## Audio e mix {#audio-and-mixing}

- **Segnale audio**: il suono stesso, una serie di campioni nel tempo.
- **Forma d'onda (waveform)**: il disegno di un segnale audio nel tempo, che serve a vederlo e a modificarlo. Rappresenta il
  segnale; non è il segnale.
- **Campione (sample)**: un valore di un segnale audio in un dato istante. **Frequenza di campionamento (sample rate)**: quanti
  campioni al secondo, per esempio 48 kHz.
- **Canale**: un flusso di un segnale audio: il mono ha un canale, lo stereo ne ha due (sinistro e destro).
- **Traccia**: una sorgente audio su un mixer, con le sue impostazioni. Una traccia può essere mono o stereo: una traccia non è un
  canale audio.
- **Canale del mixer (channel strip)**: la colonna di un mixer che controlla una traccia o il master: livello, pan, EQ, effetti e
  meter.
- **Master**: il canale del mixer in cui tutte le tracce si sommano nel mix stereo finale.
- **Livello / Gain**: quanto è forte un segnale, in decibel. Alzando il gain il suono diventa più forte, abbassandolo più debole.
- **dB / dBFS**: i decibel misurano rapporti di livello; i dBFS misurano un livello digitale rispetto al fondo scala, dove 0 dBFS è
  il livello più alto che un campione può raggiungere.
- **Picco (peak)**: il livello più alto raggiunto da un segnale. **Clipping**: ciò che succede quando un segnale supera 0 dBFS e le
  sue creste vengono tagliate, una distorsione udibile.
- **Meter / VU meter**: un indicatore di livello. Un peak meter segue ogni picco; un VU meter mostra un livello medio, più vicino al
  volume che percepisci.
- **Pan**: la posizione di un suono tra l'altoparlante sinistro e quello destro.
- **EQ (equalizzatore)**: alza o abbassa le bande di frequenza scelte per cambiare il timbro di un suono.
- **Effetto (FX) / Catena di effetti (FX chain)**: un'elaborazione applicata al suono, come un compressore; una catena di effetti
  è un insieme di effetti in un ordine stabilito.
- **Soglia (threshold)**: il livello a partire dal quale un effetto come un compressore o un gate comincia ad agire.
- **Compressione**: abbassare le parti forti che superano una soglia, per rendere il livello più uniforme.
- **Limiter**: un compressore molto energico che tiene il livello sotto un tetto (ceiling).
- **Gate / Expander**: abbassa le parti deboli sotto una soglia, come il rumore di fondo tra una parola e l'altra.
- **Riverbero (reverb)**: le innumerevoli riflessioni che fanno sembrare un suono collocato in una stanza, in una sala o in una
  grotta.
- **Wet / Dry**: il suono elaborato (wet) e il suono originale (dry); la proporzione tra i due nel mix di un effetto stabilisce
  quanto l'effetto si sente.
- **Bypass (effetto)**: un effetto disattivato che resta nella sua catena; il suono passa invariato.
- **Regione**: una parte della timeline di un file audio, disegnata sulla sua forma d'onda, che un nodo conserva, riproduce o
  modifica.
- **Timeline**: l'asse del tempo di un suono o di un video, dall'inizio alla fine.
- **FULL / TRIM / MERGE**: il modo in cui NexusTools dispone le regioni sulla timeline dell'output: FULL conserva l'intera timeline,
  con silenzio fuori dalle regioni; TRIM conserva il tratto dalla prima all'ultima regione; MERGE unisce le regioni una dopo l'altra.
- **Testina di riproduzione (playhead)**: l'indicatore della posizione di riproduzione corrente su una timeline.
- **Loop**: la riproduzione ripetuta di una parte.
- **Monitoring (ascolto)**: ascoltare il suono mentre ci lavori, prima di un'esecuzione o senza eseguire nulla, come con la
  riproduzione in tempo reale del Mixer.

## Video e post-produzione {#video-and-post-production}

- **Fotogramma (frame)**: una singola immagine fissa di un video.
- **Frequenza fotogrammi (FPS)**: quanti fotogrammi mostra un video al secondo. Non è la frequenza di campionamento dell'audio.
- **CFR / VFR**: frequenza fotogrammi costante (ogni fotogramma dura lo stesso tempo) e variabile (la durata dei fotogrammi cambia,
  come in molte registrazioni fatte con il telefono).
- **Codec**: il metodo che comprime il video o l'audio, come H.264, H.265 o AAC.
- **Container**: il formato di file che contiene i flussi, come MP4 o MKV. Lo stesso container può contenere codec diversi.
- **Codifica / Ricodifica (encode / re-encode)**: comprimere con un codec; la ricodifica decodifica e comprime di nuovo, mentre
  una copia lascia invariati i dati originali.
- **Clip**: un pezzo di video o di audio collocato su una timeline, proveniente da un unico file.
- **Punti In / Out**: dove inizia e dove finisce una selezione in una sorgente, come l'intervallo definito da `start_seconds` e
  `duration_seconds` in Load Audio e Load Video.
- **Ritaglio (crop)**: tagliare i bordi di un'immagine per cambiarne la forma, senza deformarla.

## Diarizzazione dei parlanti e modelli di IA {#speaker-diarization-and-ai-models}

- **Diarizzazione dei parlanti (speaker diarization)**: stabilire chi parla e quando in una registrazione, attribuendo ogni parte
  del parlato a un parlante.
- **Parlante (speaker)**: una persona che parla in una registrazione.
- **Segmentazione**: dividere una registrazione in tratti di parlato, il primo passo della diarizzazione.
- **Overlap (parlato sovrapposto)**: i momenti in cui due parlanti parlano insieme.
- **Embedding (embedding del parlante)**: una lista di numeri che descrive una voce, come un'impronta digitale, e che serve a
  distinguere le voci tra loro.
- **Centroide (centroid)**: una voce di riferimento per ogni parlante, costruita dagli embedding di quel parlante; il modello D
  (ERes2Net Fixed Centroids) assegna ogni momento di parlato al centroide più vicino.
- **Separazione delle sorgenti (source separation)**: dividere un mix nelle sue parti, come le voci e tutto il resto. Non è la
  diarizzazione: la separazione produce `vocals` e `non_vocals`, la diarizzazione distingue i parlanti.
- **Modello / Checkpoint**: il file che contiene i pesi di un modello di IA addestrato, come un file `.safetensors`, `.nemo` o
  `.onnx`. Da non confondere con un checkpoint di Continue: il risultato in pausa che NexusTools conserva per **Continue**.
- **ONNX / Runtime**: ONNX è un formato di modello portabile; un runtime, come `onnxruntime`, è il pacchetto Python che lo
  esegue.

Vedi anche: [Panoramica di NexusTools](#doc/guides/overview), [Download e installazione dei modelli](#doc/models/downloads).
