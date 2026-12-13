# Video Compare - NexusTools {#video-compare-nexustools}

Confronta due video in un unico player sincronizzato, poi invia uno dei due, intero.

Usalo per scegliere tra due versioni di una clip: due render, due impostazioni, due take. Il video A è il riferimento: stabilisce il
rapporto d'aspetto e l'origine del tempo. B deve avere lo stesso rapporto d'aspetto (entro l'1 %); risoluzione, frame rate e durata
possono essere diversi. Due video con rapporti d'aspetto diversi fermano l'esecuzione con un messaggio. Il player riproduce copie scritte
nella cartella temporanea di ComfyUI, che ComfyUI svuota a ogni avvio. Niente di ciò che fai nel player cambia l'uscita.

![Video Compare in Pass: la riga Send, il wipe, le due forme d'onda, la riga Offset B e il grande selettore A | B](asset/help/nodes/nexustools_video_compare_01_main.webp)

## Ingressi {#inputs}

Ogni lato, A e B, ha bisogno di una sorgente d'immagine: **video_a** (un VIDEO) o **video_frames_a** (un batch IMAGE), e facoltativamente
**audio_a** (un AUDIO). Lo stesso per B.

- **VIDEO**: inviato esattamente com'è arrivato.
- **VIDEO + AUDIO**: i fotogrammi del VIDEO, al suo frame rate, con l'AUDIO al posto del suo suono.
- **IMAGE + AUDIO**: un video fatto dei fotogrammi a **fps_a** / **fps_b**, con l'AUDIO.
- **IMAGE** da sola: lo stesso, muto.

Un VIDEO e una IMAGE sullo stesso lato, o un AUDIO senza immagine, fermano l'esecuzione con un messaggio. Niente viene tagliato, messo in
loop, allungato o ricampionato. Quando un AUDIO è più lungo dei suoi fotogrammi, resta intero nel VIDEO inviato, ma ComfyUI termina il
suono all'ultimo fotogramma quando il video viene salvato; la riga sotto il player lo segnala. Un lato VIDEO + AUDIO decodifica ogni
fotogramma in memoria: per le clip lunghe usa solo il VIDEO.

## Modalità di visualizzazione {#display-modes}

La seconda riga sceglie come vengono confrontate le immagini:

- **Wipe ↔** / **Wipe ↕**: A da un lato di un divisore, B dall'altro. Trascina sull'immagine per spostare il divisore.
- **Side** / **Stack**: A e B affiancati, oppure uno sopra l'altro.
- **Overlay**: B sopra A, semitrasparente. Trascina sull'immagine per impostare l'opacità di B.
- **Diff**: la differenza tra A e B: nero dove sono uguali.
- **A/B**: un video alla volta, cambiato con il grande selettore **A** | **B**.

Un clic sull'immagine avvia o mette in pausa la riproduzione; un trascinamento sposta solo il divisore o imposta l'opacità, non avvia né
ferma mai la riproduzione. Le etichette **A** e **B** contrassegnano ogni video ([Impostazioni](#settings)); un piccolo altoparlante indica quello che
senti. Lo schermo intero (l'icona quadrata) mostra solo l'immagine. **Waveform** | **Mini** (a destra della riga di trasporto): Mini sostituisce le forme
d'onda e la riga di trasporto con un'unica riga di player compatta (riproduzione, barra di ricerca, tempo, volume, schermo intero) e cede
il loro spazio all'immagine. Cambiando restano la testina e lo stato di riproduzione.

## Immagine e suono {#picture-and-sound}

**Compare** sceglie cosa confronti:

- **Both**: immagini e suono. **Hear Auto** riproduce il suono del lato che l'immagine mostra di più: il lato più grande di un wipe, B da 50 %
  di opacità in Overlay, il video mostrato in A/B, altrimenti A. **Hear A** / **Hear B** lo sostituiscono.
- **Video**: le modalità di visualizzazione confrontano le immagini; il suono resta sul lato scelto in Hear (A in Auto).
- **Audio**: una sola immagine (**Show A** / **Show B**) mentre Hear cambia il suono. Con **Wipe ↔** o **Wipe ↕**, il divisore resta su quell'immagine: trascinalo oltre la metà per sentire A o B.

Il grande selettore **A** | **B** (in basso a destra) cambia ciò che la modalità permette di cambiare: l'immagine e il suono in A/B, il
suono nelle altre modalità (le composizioni wipe, side, stack, overlay e diff restano come sono). In Compare Video cambia l'immagine solo
in A/B; in Compare Audio, solo il suono (Show sceglie l'immagine). Un suono scelto con il selettore sostituisce Hear Auto finché non
premi di nuovo Auto. Il selettore serve solo all'anteprima: non invia mai nulla e non cambia mai la scelta di Pass.

Si sente un solo suono alla volta; il cambio è immediato, senza riavviare la riproduzione. Un video senza audio non si può ascoltare, e la
sua forma d'onda lo segnala. **Match** (Volume Match) abbassa il lato più forte al livello di quello più debole, solo per l'ascolto. I
cursori accanto alle forme d'onda impostano il volume d'ascolto di ciascun lato.

La piccola icona di livello contraddistingue **Match**: equalizza il volume di ascolto dei due video senza modificare l'audio originale.

## Timeline, forme d'onda e regioni {#timeline-waveforms-and-regions}

Le due forme d'onda, **A** sopra e **B** sotto, condividono una timeline, una testina e un insieme di regioni, ed entrambi i player
seguono le stesse regioni e lo stesso loop. Funzionano come su Load Audio: un clic avvia o mette in pausa (in una regione: avvia da lì),
trascina il triangolo della testina, disegna, sposta, ridimensiona ed elimina regioni su una delle due forme d'onda. **FULL** | **TRIM** |
**MERGE** scelgono cosa viene riprodotto: FULL l'intera timeline, muta fuori dalle regioni; TRIM dall'inizio della prima regione alla
fine dell'ultima, con i vuoti muti; MERGE le regioni una dopo l'altra. **Loop** ripete la regione selezionata in FULL, l'intero risultato
in TRIM e MERGE; un doppio clic su una regione la ripete da sola. Le regioni servono solo per ascoltare e guardare: Send invia sempre il
video intero.

La riga di trasporto ha anche **◀|** / **|▶** (un fotogramma di A), la velocità (da 0,25× a 2×, per entrambi i video), il tempo della
testina e la gomma (rimuove tutte le regioni).

## Offset {#offset}

**Offset B** sposta B, immagine e suono insieme, rispetto ad A: **+** B inizia più tardi, **−** B inizia prima. Premi **Offset B** e
trascina la forma d'onda B a sinistra o a destra: l'offset, la forma d'onda e la riproduzione seguono il trascinamento. Finché Offset B è
attivo, la forma d'onda B si sposta soltanto: non riproduce, non cerca e non modifica le regioni; premi di nuovo Offset B per tornare
indietro. **Move**: **−1f** / **+1f** (un fotogramma di B, al frame rate di B), **−10ms** / **+10ms**. **Reset Offset** lo riporta a 0.

La timeline va dal primo inizio all'ultima fine: dove un video non esiste (prima del suo inizio, dopo la sua fine), la sua immagine è nera
ed è silenzioso. Cambiare l'offset non sposta, non taglia e non elimina mai le regioni: restano al loro posto nel tempo.

La riga sotto il player indica dimensioni, frame rate, durata e audio di ogni video; il suo tooltip indica la durata di ogni flusso
(video, audio, contenitore). La timeline usa il più lungo; l'immagine finisce con il flusso video. L'avanzamento fotogramma per fotogramma
usa il frame rate che il file dichiara: con un frame rate variabile è approssimativo.

Finché esiste almeno una regione, **Offset B**, **Move** e **Reset Offset** sono in grigio: l'offset resta visibile e applicato, ma non
può cambiare. Rimuovi tutte le regioni per cambiarlo di nuovo; il **Reset** generale azzera comunque entrambi. Alla fine naturale ogni
video mantiene il suo ultimo fotogramma (uno più corto è nero, perché non esiste più); Play riparte poi dall'inizio dell'intervallo.

## Reset {#reset}

**Reset** (in alto a destra) riporta questo Video Compare ai suoi valori predefiniti dopo una conferma: modalità di visualizzazione,
Compare, Hear, offset, regioni, testina, velocità, loop, volumi, Volume Match, Waveform | Mini, etichette, Pause | Pass e la scelta di
Pass. Gli ingressi e i video nel player restano. Reset non invia mai nulla, non termina mai una Pause in attesa e non mette mai in coda
un'esecuzione.

## Pause e Pass {#pause-and-pass}

La riga Send si trova sopra **Pause** | **Pass**:

- **Pass**: il video scelto a destra (**Send A** | **Send B**) prosegue subito.
- **Pause**: l'esecuzione si ferma a Video Compare, con i due video nel lettore, e termina: la coda è libera e ComfyUI resta inattivo
  mentre confronti. **Send A** o **Send B** a sinistra esegue poi ciò che segue Video Compare con quel video, intero, così come lo aveva
  l'esecuzione. Pause invia una sola notifica, secondo la sua impostazione Notifications.

I pulsanti della modalità non in uso restano visibili, in grigio. Send funziona come Continue sugli altri nodi NexusTools: i nodi prima
di Video Compare non vengono rieseguiti, e puoi inviare di nuovo (l'altro video, o lo stesso dopo aver cambiato ciò che segue) finché i
pulsanti restano accesi. Un Send non cambia mai la scelta di Pass. La modalità di visualizzazione, l'offset, le regioni e le altre
impostazioni del lettore servono solo al confronto: non cambiano mai il video inviato.

Send viene rifiutato, con il motivo, quando qualcosa prima di Video Compare è cambiato dall'esecuzione, quando un file sorgente è
cambiato o quando i video non sono più conservati (ComfyUI è stato riavviato, o un'esecuzione più recente di questo nodo li ha
sostituiti): esegui di nuovo il workflow. ComfyUI conserva i video dell'ultima esecuzione in Pause di ogni Video Compare, e solo pochi in
tutto; i video creati da fotogrammi occupano memoria fino ad allora. Dopo il ricaricamento della pagina, Send funziona di nuovo finché
ComfyUI li conserva.

**API ed esecuzioni senza interfaccia**: un'esecuzione in Pause si ferma a Video Compare e termina; ciò che segue non viene eseguito. Usa
Pass per le esecuzioni non presidiate. Pause dentro un subgrafo viene rifiutato: usa Pass, o sposta Video Compare nel workflow principale.

**Dopo altre pause NexusTools**: quando nodi in Pause a monte (Speaker Diarization, Mixer, Save Video…) trattengono l'esecuzione, Video
Compare viene eseguito solo dopo che sono stati continuati. Fino ad allora i suoi pulsanti Send restano in grigio e la riga sotto indica
*Waiting for \<nodo\> (Continue)*: premi Continue su quel nodo (*Update output* su un Voice Changer, che la riga allora indica); Send A / Send B si accendono quando Video Compare stesso va in pausa.

## Impostazioni {#settings}

Il pannello ⚙: **Workflow** (Behavior, Pause o Pass), **Display** (le etichette A / B mostrate o nascoste, i colori A e B usati per
etichette, forme d'onda e pulsanti Send) e **Notifications** (Global, o quelle proprie di questo nodo). **Save** le applica a questo nodo;
**Save as default** le rende anche quelle con cui parte ogni nuovo Video Compare. **Reset** mostra i tuoi valori predefiniti salvati,
**Factory reset** quelli integrati; nulla viene conservato finché non premi Save.

![Il pannello delle impostazioni di Video Compare: Workflow, Display e Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

La modalità di visualizzazione, Compare, Hear, offset, FULL | TRIM | MERGE, regioni, velocità e volumi vengono salvati con il workflow.
Dopo un ricaricamento della pagina torna l'ultimo confronto, purché i suoi file temporanei esistano ancora (fino al riavvio di ComfyUI).
