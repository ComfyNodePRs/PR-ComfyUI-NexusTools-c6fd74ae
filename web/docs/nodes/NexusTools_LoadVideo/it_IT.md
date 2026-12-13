# Load Video - NexusTools {#load-video-nexustools}

Carica un file video, te lo fa vedere nel nodo e invia la sua immagine (**VIDEO**) e il suo suono (**AUDIO**) al resto del workflow.

Puoi cambiarne la frequenza fotogrammi, la durata e le dimensioni, capovolgerlo e segnare delle regioni: per tenere solo alcune parti (**Keep**), o per scegliere le parti che [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) rigenererà (**Replace**). I fotogrammi vengono decodificati solo quando un nodo ne ha bisogno: caricare il file non decodifica il video, e un workflow che usa solo il suono non decodifica mai un fotogramma. Su richiesta è disponibile anche un batch **IMAGE** dei fotogrammi.

![Load Video in modalità Standard: il player, la forma d'onda con una regione, FULL | TRIM | MERGE e la riga Outside regions](asset/help/nodes/nexustools_load_video_01_standard.webp)

## Sorgente {#source}

`video` è un file della cartella input di ComfyUI (sottocartelle incluse): MP4, MOV, MKV, WebM, AVI, M4V, GIF, MPG, MPEG, WMV, FLV, OGV o
TS. Aggiungine uno con il pulsante di caricamento, oppure trascina un file video sul nodo o sul suo player. Se l'impostazione
*Settings > NexusTools > Drag & Drop > Video* è su **NexusTools — Load Video**, un video trascinato su un punto vuoto del canvas crea
questo nodo.

Un file già presente nella cartella input viene riutilizzato; un file diverso con un nome già usato viene salvato come `name (1).ext`.
Un file più grande del limite di caricamento di ComfyUI viene invece inviato in streaming, con l'avanzamento mostrato sotto il player (un
file del genere viene sempre salvato come nuova copia). Il file viene selezionato non appena è salvato;
un caricamento non riuscito mantiene il file attuale e ne spiega il motivo.

Load Video viene rieseguito quando il suo file cambia su disco, anche se il nome resta lo stesso.

## Player {#player}

Il player riproduce subito il file scelto, senza bisogno di un'esecuzione: **Play / Pause** (o un clic sull'immagine), **Loop**, **Sound** (toglie l'audio solo al player, mai agli output), la forma d'onda, il tempo della testina, **Download** e **Fullscreen**. I
capovolgimenti si vedono sull'immagine. Il ridimensionamento e `force_fps` non vengono mostrati: il player riproduce sempre i
fotogrammi originali del file sorgente.

### Forma d'onda e selezione {#waveform-and-selection}

Sotto il video, l'audio del file è disegnato sull'**intero file**. Un video senza audio mostra
una linea piatta e **No audio**; il player funziona lo stesso. La forma d'onda viene letta solo dalla traccia audio (i fotogrammi non
vengono decodificati) e, su un video lungo, compare dopo qualche istante ("Analysing audio…").

È la forma d'onda di [Load Audio](#doc/nodes/NexusTools_LoadAudio), nel colore globale Waveform Color (*Settings > NexusTools >
Load Audio > Waveform Color*), con la sua testina di riproduzione e i suoi controlli. La parte che l'esecuzione caricherà è colorata e
le sue barre sono illuminate, il resto è grigio, e i suoi tempi e la sua durata sono scritti sotto la forma d'onda. Questa parte viene
calcolata con le stesse regole dell'esecuzione (arrotondamento ai fotogrammi, `force_fps`, frequenza fotogrammi variabile), a partire
dal primo di questi elementi che è impostato:

- `start_seconds` e / o `duration_seconds` collegati: la loro finestra ([Input di inizio e durata](#start-and-duration-inputs));
- altrimenti le regioni disegnate sulla forma d'onda ([Regioni](#regions));
- altrimenti la finestra data da `max_frames` e `skip_first_frames`.

Quando una parte del file resta esclusa, l'anteprima **riproduce solo la selezione**: **Play** parte dal suo inizio (e riparte
dall'inizio una volta raggiunta la fine), la riproduzione si ferma alla sua fine, e trascinando la testina resti al suo interno.
Cambiare un valore Seconds, una regione o un widget sposta subito la selezione e questi limiti, senza un'esecuzione, anche durante la
riproduzione. Se nulla è escluso, viene riprodotto l'intero file, fino alla fine. I tempi sono quelli del file, a partire dal suo primo
fotogramma.

- Un **clic** in una regione riproduce da quella regione (dalla testina, se è già al suo interno); durante la riproduzione, un clic in
  un'altra regione salta lì e continua, un clic nella regione in riproduzione mette in pausa. Un clic fuori dalle regioni avvia o mette
  in pausa la riproduzione dalla testina. Il clic agisce un quinto di secondo dopo, perché un doppio clic non venga letto anche come
  clic singolo.
- La testina si sposta con il suo **triangolo**, oppure scrivendone il tempo nel campo **▼ 0:00.000** (puoi spostarla a passi con
  **↑** / **↓** o con la rotellina, come in Start / End; **Escape** la riporta dov'era).
- **Loop** (il pulsante accanto a Play) ripete la riproduzione invece di fermarsi. In FULL ripete la regione selezionata (un clic ne
  seleziona un'altra), oppure l'intera sorgente se nessuna è selezionata. In TRIM e MERGE ripete l'intero risultato -- dall'inizio
  della prima regione alla fine dell'ultima, con gli spazi in silenzio (TRIM), oppure le regioni una dopo l'altra, saltando gli spazi
  (MERGE) -- e selezionare una regione non cambia nulla. Con Loop attivo, un **doppio clic** su una regione ripete subito solo quella
  regione; un clic su una regione torna all'intero risultato. Un doppio clic non rimuove mai una regione. Premi Play per fermare. Loop
  non viene salvato e non modifica mai gli output.

Quando un valore collegato è calcolato da un altro nodo, la selezione è nota solo al momento dell'esecuzione: la forma d'onda indica
**Selection set at run** e viene riprodotto l'intero file. Una selezione vuota (per esempio un inizio alla fine o oltre) indica
**Empty selection: the run will stop**. Niente di tutto questo modifica gli output.

### Regioni {#regions}

Le regioni si disegnano sulla forma d'onda, come in Load Audio:

| Sulla forma d'onda | Cosa fa |
| --- | --- |
| Trascina su uno spazio vuoto | Disegna una regione. Disegnane quante ne servono. |
| Trascina un bordo | La ridimensiona. A riproduzione ferma, un bordo trascinato vicino alla testina si aggancia all'inizio del fotogramma mostrato. |
| Trascina al suo interno | La sposta. |
| **Delete** / **Backspace** (dopo aver premuto su una regione) | Rimuove quella regione. |
| Premi su una regione | La seleziona: le sue due maniglie diventano rosso carminio. |
| **Start** / **End** (sotto i pulsanti, con una regione selezionata) | I suoi bordi, nel formato **0:03.719** (minuti:secondi): scrivi **1:05.250** oppure i secondi (**65.25**), poi premi **Enter** (anche uscire dal campo applica il valore); **Escape** lo ripristina. **↑** / **↓**, o la rotellina sul campo attivo, aumentano o diminuiscono la cifra subito dopo il cursore (1 s, poi 100, 10 o 1 ms). Un valore che oltrepassa una regione vicina o la fine si ferma lì (bordo ambra); uno Start dopo il proprio End, o un End prima del proprio Start, viene rifiutato (bordo rosso). |
| **Reset** (la gomma, nella fila di pulsanti) | Rimuove tutte le regioni, anche mentre sono ignorate. Reset è in grigio quando non ce n'è nessuna. I nodi Seconds collegati non cambiano. |
| Clic | In una regione: riproduce da lì (durante la riproduzione: salta lì; nella regione in riproduzione: pausa). Altrove: play / pausa. |
| Doppio clic su una regione (Loop attivo) | Ripete solo quella regione; un clic torna all'intero risultato (TRIM / MERGE). |
| Trascina il triangolo della testina | Ti sposti nel video. |

In **Keep** (predefinito; vedi **Keep e Replace** più sotto), le regioni sono la selezione che l'esecuzione carica: il video, `audio` e
`video_frames` le seguono, secondo **FULL**, **TRIM** o **MERGE** ([Timeline](#timeline-full-trim-merge)). Ogni regione diventa un
numero intero di fotogrammi, arrotondato come per gli [Input di inizio e durata](#start-and-duration-inputs). Le regioni che si toccano o si sovrappongono vengono unite: nessun fotogramma viene mai
caricato due volte. Una regione troppo corta per contenere un fotogramma, o interamente oltre la fine
del video, viene esclusa; una che supera la fine viene tagliata lì. Se ci sono regioni disegnate ma nessuna contiene un fotogramma,
l'esecuzione si ferma con un messaggio (la forma d'onda indica **Empty selection: the run will stop**): ridisegnale, oppure rimuovile
per caricare l'intero video.

Le regioni **sostituiscono** `max_frames` e `skip_first_frames` (conservati, e indicati come ignorati: **● regions: max 100 ignored**).
Vengono salvate con il workflow, ogni modifica è un passo di Undo, e scegliere un altro file su questo nodo le rimuove.

**Nessuna regione, nessun cambiamento.** Senza regioni il video si carica esattamente come se le regioni non esistessero, qualunque siano
la modalità e le scelte Outside: tutti i fotogrammi, l'audio originale, nessun fotogramma nero, nessun silenzio aggiunto. Non ti serve
mai una regione sull'intero video per avere l'originale.

Quando `start_seconds` o `duration_seconds` è collegato, decidono quegli input: le regioni vengono conservate ma ignorate
(**● regions ignored**) e non si possono modificare; tornano a valere quando gli input vengono scollegati. **Reset** le rimuove comunque.
Le regioni non modificano mai un nodo Seconds. L'indicatore ● serve solo a informare: un clic su di esso non fa nulla.

### Timeline: FULL, TRIM, MERGE {#timeline-full-trim-merge}

**FULL | TRIM | MERGE**, nella fila di pulsanti, indicano che cosa fanno le regioni del video. Il file sorgente non viene mai modificato.

| Modalità | Risultato | Durata |
| --- | --- | --- |
| **FULL** | L'intero video. Le regioni conservano i loro fotogrammi e il loro suono; fuori da esse valgono le scelte **Outside regions**. | Quella del video |
| **TRIM** | Dall'inizio della prima regione alla fine dell'ultima. Tra le regioni: fotogrammi neri e silenzio. | Quell'arco di tempo |
| **MERGE** | Le regioni una dopo l'altra, in ordine di tempo: nessun fotogramma nero, nessun silenzio, nessun fotogramma ripetuto nei punti di giunzione. | I fotogrammi delle regioni |

Con una sola regione, TRIM e MERGE danno solo quella regione. In FULL, finché esiste almeno una regione, la riga sotto Start / End
mostra **Outside regions**:

| Video | Audio | Fuori dalle regioni |
| --- | --- | --- |
| **Black** | **Mute** | Fotogrammi neri e silenzio. |
| **Keep** | **Mute** | I fotogrammi originali, senza suono. |
| **Black** | **Keep** | Fotogrammi neri, con il suono originale senza interruzioni. |
| **Keep** | **Keep** | I fotogrammi e il suono originali. |

Video **Keep** + Audio **Keep** restituisce il video originale senza perdere le regioni: usalo per confrontare il risultato mascherato con la sorgente, poi
torna alla scelta precedente. Le scelte sono nascoste in TRIM e MERGE e quando non ci sono regioni; i loro valori restano per la volta
successiva. Un nuovo nodo parte in FULL con Black e Mute. Un workflow salvato prima che esistessero le modalità, con la sua unica
regione, si apre in **TRIM**: carica ciò che caricava prima.

I fotogrammi neri hanno le dimensioni dell'output (dopo il ridimensionamento) e non vengono mai decodificati. In MERGE, il suono di ogni
regione inizia esattamente al suo primo fotogramma nell'output, così suono e immagine restano sincronizzati qualunque siano il numero di
regioni o la frequenza fotogrammi. Un video senza audio funziona in tutte le modalità (semplicemente non c'è `audio`).

**Preview** (la casella di spunta dopo le scelte Outside regions, salvata con il workflow; disattivata su un nuovo nodo) decide che cosa
mostra il player delle regioni:

- **Attiva**: il player mostra ciò che produce l'esecuzione. Dove l'output è nero (FULL con Video Black, gli spazi di TRIM e, in MERGE,
  le parti escluse), l'immagine diventa nera con la scritta *Outside the regions*; dove l'output è in silenzio (FULL con Audio Mute,
  gli spazi di TRIM), il suono viene tolto.
- **Disattivata**: il player mostra la sorgente, immagine e suono, con una leggera tinta gialla dove l'esecuzione rende l'immagine nera.

In entrambi i casi, Play copre l'intero video in FULL e l'arco delle regioni in TRIM, e in MERGE salta gli spazi.

### Keep e Replace {#keep-and-replace}

**Keep | Replace**, all'estremità destra della riga Start / End, decide che cosa significano le regioni. Il passaggio non modifica mai le
regioni stesse; ogni passaggio è un passo di Undo.

- **Keep** (predefinito): le regioni sono ciò che l'esecuzione carica, come descritto sopra.
- **Replace**: le regioni sono le parti che [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) rigenererà. Sono disegnate in
  arancione. L'esecuzione carica sempre l'intero video (FULL: TRIM e MERGE sono in grigio), e tutto ciò che sta fuori dalle regioni resta
  come nella sorgente. La riga delle scelte diventa **Inside regions** e vale all'interno delle regioni: Video **Black** o **Keep**,
  Audio **Mute** o **Keep**. Con **Preview** attiva, l'immagine dentro le regioni diventa nera (Video Black) con la scritta
  *Replaced region*, e lì il suono viene tolto (Audio Mute). Con Preview disattivata, una leggera tinta azzurra segna le parti che
  restano invariate.

Per Regions Generator, le parti da generare sono, in Keep, quelle escluse: fuori dalle regioni in FULL, tra le regioni in TRIM
(nessuna in MERGE); in Replace, le regioni stesse.

## Controlli {#controls}

| Controllo | Predefinito | Cosa fa |
| --- | --- | --- |
| `flip_horizontal` | off | Specchia ogni fotogramma da sinistra a destra. |
| `flip_vertical` | off | Specchia ogni fotogramma dall'alto in basso. |
| `max_frames` | 0 | Quanti fotogrammi tenere dall'inizio, dopo `force_fps`. 0 = tutti. |
| `force_fps` | 0 | Una frequenza fotogrammi costante, ottenuta ripetendo o scartando fotogrammi su tutto il video. 0 = la frequenza propria del video. |
| `skip_first_frames` | 0 | Fotogrammi tolti dall'inizio di ciò che `max_frames` ha tenuto. |
| `custom_width` | 0 | 0 = originale. Se impostato da solo, l'altezza segue in proporzione. |
| `custom_height` | 0 | 0 = originale. Se impostato da solo, la larghezza segue in proporzione. |
| `generate_video_frames` | off | Restituisce anche i fotogrammi come batch IMAGE (vedi [video_frames](#video-frames)). |

Si applicano in questo ordine: `force_fps`, poi `max_frames`, poi `skip_first_frames`. Esempio: un video di 300 fotogrammi con
`max_frames` 100 e `skip_first_frames` 10 dà i fotogrammi da 11 a 100 della sorgente: 90 fotogrammi.

- Con `custom_width` e `custom_height` entrambi impostati, i fotogrammi riempiono quelle dimensioni e l'eccedenza viene ritagliata al
  centro: non vengono mai deformati. Il ridimensionamento usa Lanczos; i capovolgimenti si applicano dopo.
- Un video a **frequenza fotogrammi variabile** viene reso costante: ogni fotogramma in uscita mostra il fotogramma della sorgente che
  è sullo schermo in quell'istante. La frequenza è `force_fps`, oppure la frequenza media del video.
- I metadati di rotazione e la trasparenza non vengono applicati: i fotogrammi vengono letti così come sono memorizzati, in RGB.
- Se `skip_first_frames` toglie tutti i fotogrammi tenuti, l'esecuzione si ferma con un messaggio: abbassalo, oppure alza `max_frames`.

## Input di inizio e durata {#start-and-duration-inputs}

Due socket facoltativi, visibili in Standard e in Advanced, selezionano i fotogrammi in secondi: `start_seconds` e `duration_seconds`.
Sono pensati per [Start Seconds](#doc/nodes/NexusTools_StartSeconds) e [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)
(ciascuno solo sul proprio socket; un collegamento incrociato viene rifiutato) e accettano qualsiasi FLOAT.

Finché almeno uno dei due è collegato, **sostituisce** `max_frames` e `skip_first_frames`: i loro valori vengono conservati ma ignorati, e
la riga sotto il player lo segnala (per esempio **● seconds: max 100, skip 10 ignored**).

- Solo `start_seconds`: da quel punto alla fine. Solo `duration_seconds`: da 0 per quella durata. Entrambi: quella finestra.
- I tempi si riferiscono al video dopo `force_fps` (o dopo che una frequenza fotogrammi variabile è stata resa costante). Il primo
  fotogramma è quello più vicino all'inizio, e la durata viene arrotondata al numero intero di fotogrammi più vicino (il mezzo
  fotogramma si arrotonda per eccesso), come fa Load Audio con i campioni.
- La finestra si ferma alla fine del video. Una finestra vuota (un inizio alla fine o oltre, una durata di 0) ferma l'esecuzione con un
  messaggio.
- L'audio segue la finestra, i fotogrammi vengono comunque decodificati solo quando un nodo ne ha bisogno, e `video_frames` decodifica
  solo la finestra.

Scegliere un altro file su questo nodo (dall'elenco, con un caricamento o trascinandolo) riporta a 0 uno Start Seconds collegato e dà a
Duration Seconds la durata del video, non appena il browser la conosce -- a meno che quel nodo Seconds non alimenti anche un altro Load
Audio o Load Video: in quel caso resta com'è. Caricare un workflow non li modifica mai. Quando la durata del video è nota, è l'intervallo
dei nodi Seconds, come con Load Audio.

## Audio {#audio}

`audio` è la vera colonna sonora del file, tagliata sui fotogrammi selezionati e sincronizzata con essi: il primo fotogramma in uscita è
a 0 s, e ogni suono mantiene la sua posizione rispetto ai fotogrammi (con le regioni, in silenzio dove lo prevede la [Timeline](#timeline-full-trim-merge)). `force_fps` non cambia la velocità né l'intonazione dell'audio. Un file senza flusso audio non dà
audio: un nodo che ne ha bisogno, in quel caso, si ferma.

L'audio della selezione è tenuto in memoria (circa 1,3 GB per ora di stereo a 48 kHz).

## video_frames {#video-frames}

`video_frames` è la selezione come batch IMAGE, per i nodi che lavorano sui fotogrammi. Richiede `generate_video_frames` attivo (in
Advanced): tutti i fotogrammi vengono allora decodificati in memoria in una volta sola, circa larghezza × altezza × 12 byte per
fotogramma (un fotogramma 1920 × 1080: circa 25 MB), quindi i video lunghi o di grandi dimensioni richiedono molta RAM. Se è
disattivato, un nodo alimentato da `video_frames` si ferma con un messaggio invece di ricevere un'immagine vuota.

L'output `video` non ne ha mai bisogno: preferiscilo ogni volta che il nodo successivo accetta un VIDEO, come
[Save Video](#doc/nodes/NexusTools_SaveVideo).

## Output {#outputs}

| Output | Tipo | Valore |
| --- | --- | --- |
| `video` | VIDEO | La selezione. I suoi fotogrammi vengono decodificati dai nodi che li usano. |
| `audio` | AUDIO | La colonna sonora della selezione; niente se il file non ha audio. |
| `filename` | STRING | Il nome del file senza cartella né estensione. |
| `filename_ext` | STRING | Il nome del file con la sua estensione, senza cartella. |
| `width`, `height` | INT | Le dimensioni del fotogramma dopo il ridimensionamento. |
| `fps` | FLOAT | La frequenza fotogrammi della selezione (`force_fps`, se impostato). |
| `frame_count` | INT | Il numero di fotogrammi della selezione. |
| `duration` | FLOAT | La durata della selezione, in secondi. |
| `video_frames` | IMAGE | La selezione come fotogrammi, solo con `generate_video_frames` attivo. |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | Per i nodi Regions: le regioni e le parti da generare (in Keep: fuori dalle regioni in FULL, tra le regioni in TRIM, nessuna in MERGE; in Replace: le regioni stesse), in fotogrammi e campioni della selezione. |

Un VIDEO di un file a frequenza costante non modificato (nessun controllo impostato, nessuna regione -- oppure FULL con Keep + Keep) è il
file stesso: Save Video può allora copiarne i flussi senza ricodificarli. Qualsiasi controllo, una regione che cambia il risultato o una
frequenza fotogrammi variabile ne fanno una nuova selezione, che viene codificata al salvataggio.

La frequenza fotogrammi è quella su cui cade il timestamp di ogni fotogramma. Un file la cui frequenza media dichiarata non corrisponde (alcuni file MKV, comprese le copie MKV fatte da ComfyUI stesso) conserva la sua frequenza e il suo numero di fotogrammi reali, e viene codificato al salvataggio.

## Standard e Advanced {#standard-and-advanced}

I pulsanti **Standard** / **Advanced**, all'estremità destra dell'ultima riga, passano dall'una all'altra modalità; quella attiva è illuminata.

- **Standard**: il file, i capovolgimenti, il caricamento, il player, e gli output `video`, `audio`, `filename`, `filename_ext`, `width`,
  `height`, `region_plan`.
- **Advanced**: in più `max_frames`, `force_fps`, `skip_first_frames`, `custom_width`, `custom_height`, `generate_video_frames`, e gli
  output `fps`, `frame_count`, `duration`, `video_frames`.

Il passaggio mostra o nasconde soltanto: nessun valore viene azzerato. Un controllo rimasto impostato mentre è visibile Standard viene
segnalato sotto il player (solo come informazione: passa ad Advanced per vederlo). I socket `start_seconds` e `duration_seconds` sono visibili in entrambe le modalità. Un socket avanzato collegato non viene mai nascosto: il nodo resta in Advanced, e Standard viene rifiutato finché quel collegamento non viene rimosso. Un controllo
nascosto in Standard non accetta nuovi collegamenti, nemmeno uno rilasciato sul nodo: passa prima ad Advanced (un messaggio te lo dice).

![Load Video in modalità Advanced: le opzioni di caricamento e gli output fps, frame_count e duration](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## Impostazioni {#settings}

Il pannello ⚙: **Node** (View, Standard o Advanced). **Save** la applica a questo nodo; **Save as default** ne fa anche la vista con cui
parte ogni nuovo Load Video. **Reset** mostra il valore predefinito che hai salvato e **Factory reset** mostra Standard, finché non premi
Save. Finché un socket avanzato è collegato, la vista resta Advanced.

![Il pannello Settings di Load Video: Node, View](asset/help/nodes/nexustools_load_video_03_settings.webp)
