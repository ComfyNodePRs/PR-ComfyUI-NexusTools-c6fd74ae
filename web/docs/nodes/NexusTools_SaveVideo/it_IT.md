# Save Video - NexusTools {#save-video-nexustools}

Salva il tuo video come file MP4 o MKV e guardalo direttamente nel nodo, con o senza audio.

Usalo alla fine di un workflow per conservare il risultato, per salvare solo alcune parti del video con le regioni, o per mettere in pausa il workflow e controllare il video prima che venga salvato. Accetta un VIDEO oppure un batch di fotogrammi.

![Save Video in modalità Standard, in attesa in Pause: l'anteprima, la sua forma d'onda con una regione, FULL | TRIM | MERGE, Outside regions e Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## Sorgente {#source}

Collega **una** sola sorgente -- non entrambe, e non nessuna (l'esecuzione si ferma con un messaggio):

| Input | Cos'è | Come viene scritto |
| --- | --- | --- |
| `video_frames` | Un batch IMAGE: ogni immagine è un fotogramma. | Codificato qui, a **fps** (predefinito 24), con il codec video scelto. |
| `video` | Un VIDEO, per esempio da [Load Video](#doc/nodes/NexusTools_LoadVideo). | I suoi flussi vengono conservati: **fps** non viene usato (il VIDEO mantiene la propria frequenza) ed è nascosto mentre `video` è collegato. |

Un VIDEO viene copiato flusso per flusso quando è possibile, e ricodificato solo quando il container o il codec devono cambiare. I codec
scelti vengono confrontati con ciò che viene scritto, mai sostituiti di nascosto:

- **H.264**: sempre possibile. Un VIDEO che non è già H.264 viene ricodificato in H.264.
- **H.265**: solo per un file VIDEO che è già H.265 e viene copiato così com'è (stesso container, senza rifilature né ritagli);
  altrimenti l'esecuzione si ferma: scegli H.264, oppure collega `video_frames`. Con [regioni](#regions) che modificano il video, H.265
  funziona sempre: il VIDEO viene allora decodificato e codificato dal nodo stesso.

Del VIDEO viene conservato solo il primo flusso video, con al massimo un flusso audio (vedi [Audio](#audio)).

## Nome del file {#file-name}

Il nome del file è **prefix**\_**filename**\_**counter**, per esempio `Shot_Take_00001.mp4`. Una parte vuota viene omessa:
con un prefisso vuoto il file è `Take_00001.mp4`. Prefix e filename non possono essere vuoti entrambi.

- **prefix** può indicare una sottocartella della cartella output (`clips/Shot`) e usare le variabili in stile `%date:...%` di
  ComfyUI, come i nodi di salvataggio di ComfyUI stesso.
- Anche **filename** può indicare delle sottocartelle (`Tina/Take`, o `Tina\Take`): `Tina/Take` salva `Tina/Take_00001.mp4` nella cartella output, dentro la sottocartella del prefisso. Una cartella che manca viene creata, e ogni cartella ha il suo contatore. Devono restare dentro la cartella output: un'unità (`C:`), un `/` o `\` iniziale, una cartella vuota, `.` o `..`, o un token nel nome di una cartella vengono rifiutati. In Pause, l'anteprima finisce nella stessa sottocartella della cartella temporanea.
- Accenti, spazi e altri caratteri Unicode restano. Solo i caratteri che un nome di file non può contenere (`< > : " / \ | ? *`) e i
  caratteri di controllo vengono sostituiti da `_`; gli spazi iniziali e finali e i punti finali vengono rimossi.

### Token {#tokens}

**filename** può contenere dei token, sostituiti dai loro valori quando il file viene salvato:

| Token | Valore |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | il contatore, inserito in questo punto |
| `{width}`, `{height}` | dimensioni del fotogramma, `1280`, `720` |
| `{fps}` | frequenza fotogrammi, `24`, `23.976` |
| `{duration}` | secondi, `2.5` |
| `{frames}` | numero di fotogrammi |

`Video_{date}_{counter}` dà `Video_2026-10-03_00001.mp4`; `{width}x{height}_{fps}fps` dà `1280x720_24fps_00001.mp4`.
Senza `{counter}` il contatore viene aggiunto alla fine, come per un nome semplice; `{counter}` può comparire una sola volta. Qualsiasi
altro `{word}` ferma l'esecuzione con un messaggio che elenca i token riconosciuti.

### Campo Filename e input filename {#filename-field-and-filename-input}

Nel campo **Filename** del nodo si scrive il filename (un normale campo di testo: cursore, selezione, copia e incolla).
In Advanced, il **filename builder** sotto il campo inserisce un token nella posizione del cursore, o al posto del testo selezionato;
**Clear** svuota il filename, **Reset** rimette quello predefinito, e **Will save as** mostra il nome che un'esecuzione darebbe adesso
(`{counter}` e i valori propri del video restano token fino all'esecuzione).

Il socket di input **filename** riceve invece un testo da un altro nodo. Finché è collegato, quel testo è il filename
(token inclusi): il campo e il builder sono disattivati, e il filename scritto a mano resta così com'è. Scollegalo e torna a valere il
filename scritto a mano. Un workflow salvato in precedenza conserva il suo filename scritto a mano, e un collegamento che aveva verso il
filename passa a questo input.

## Contatore {#counter}

Il contatore è il numero più alto già usato per questo nome esatto (con il testo intorno a `{counter}`) ed estensione, più uno. I numeri
mancanti non vengono riempiti: con `file_00001` e `file_00003` nella cartella, il file successivo è `file_00004`. Un file esistente non
viene mai sovrascritto, nemmeno quando due esecuzioni finiscono nello stesso momento. I file MP4 e MKV hanno conteggi separati.

**digits** (Advanced, da 1 a 8, predefinito 5) è la larghezza minima del contatore, completata con zeri: 3 dà `Video_001`. Un
contatore più grande non viene mai troncato (3 cifre: `Video_1234`).

## Formato {#format}

| Impostazione | Scelte |
| --- | --- |
| **container** | MP4, MKV |
| **video_codec** | H.264 (si riproduce quasi ovunque), H.265 (file più piccoli) |
| **audio_codec** | MP4: AAC, MP3. MKV: AAC, MP3, FLAC, PCM 16-bit, Opus |
| **audio_quality** | Da 96 a 320 kbps, per AAC, MP3 e Opus |

MKV è un container, come MP4: un unico file che contiene insieme il flusso video e il flusso audio. Accetta semplicemente più codec
audio. FLAC e PCM sono lossless (senza perdita), quindi non hanno un'impostazione di qualità. Opus accetta 8, 12, 16, 24 o 48 kHz: un'altra frequenza di campionamento viene salvata alla successiva superiore (oltre 48 kHz: 48 kHz). MP3 oltre 48 kHz viene
scritto a 48 kHz.

Vengono proposte solo queste combinazioni. Una scelta che il container non accetta non viene mai sostituita con un'altra: il nodo
si ferma con un messaggio che dice che cosa cambiare.

## Audio {#audio}

**Audio Off**: il file non ha flusso audio, qualunque cosa sia collegata (l'audio proprio di un VIDEO viene tolto). Le opzioni audio sono
nascoste.

**Audio On** dipende dalla sorgente:

| Sorgente | `audio` collegato | `audio` non collegato |
| --- | --- | --- |
| `video_frames` | L'audio viene codificato con **audio_codec** e **audio_quality**, e tagliato alla fine del video. | L'esecuzione si ferma: collega un AUDIO o imposta Audio Off. |
| `video` | L'audio collegato **sostituisce** quello proprio del VIDEO, codificato come per `video_frames` e tagliato alla fine del video. | Il primo flusso audio proprio del VIDEO viene **copiato** così com'è, fino alla fine del video, con il suo bitrate. Deve già essere nell'**audio_codec** scelto, altrimenti l'esecuzione indica di quale codec si tratta: scegli quel codec, collega un AUDIO o imposta Audio Off. Un VIDEO senza audio ferma l'esecuzione: imposta Audio Off. Quando il VIDEO stesso va ricodificato, il suo audio diventa AAC. |

**trim_to_audio** e **audio_fade_ms** restano per i workflow meno recenti: compaiono (in Advanced) solo finché sono impostati.

- **trim_to_audio** accorcia il video alla durata dell'audio quando l'audio è più corto. Richiede `video_frames`: con un VIDEO
  l'esecuzione si ferma (un VIDEO viene salvato intero).
- **audio_fade_ms** sfuma la fine dell'audio (fade out). Richiede un AUDIO collegato: l'audio copiato di un VIDEO non si può sfumare, e
  l'esecuzione si ferma finché il valore è superiore a 0.

## Regioni {#regions}

Le regioni si disegnano sulla forma d'onda sotto il player, come in [Load Video](#doc/nodes/NexusTools_LoadVideo#regions), e decidono
che cosa tiene il file. Si disegnano sull'ultimo risultato: la forma d'onda e il player mostrano allora il video **prima** delle regioni
(se quel risultato era stato tagliato, il nodo riproduce una copia non tagliata che l'esecuzione ha scritto nella cartella temporanea),
così le regioni restano dove le hai disegnate.

| Sulla forma d'onda | Cosa fa |
| --- | --- |
| Trascina su uno spazio vuoto | Disegna una regione. Disegnane quante ne servono. |
| Trascina un bordo / al suo interno | La ridimensiona / la sposta. A riproduzione ferma, un bordo trascinato vicino alla testina si aggancia all'inizio del fotogramma mostrato. |
| **Delete** / **Backspace** (dopo aver premuto su una regione) | Rimuove quella regione. |
| Premi su una regione | La seleziona: le sue due maniglie diventano rosso carminio. |
| **Start** / **End** (sotto i pulsanti, con una regione selezionata) | I suoi bordi, nel formato **0:03.719** (minuti:secondi): scrivi **1:05.250** oppure i secondi (**65.25**), poi premi **Enter** (anche uscire dal campo applica il valore); **Escape** lo ripristina. **↑** / **↓**, o la rotellina sul campo attivo, aumentano o diminuiscono la cifra subito dopo il cursore (1 s, poi 100, 10 o 1 ms). Un valore che oltrepassa una regione vicina o la fine si ferma lì (bordo ambra); uno Start dopo il proprio End, o un End prima del proprio Start, viene rifiutato (bordo rosso). |
| **Reset** (la gomma) | Rimuove tutte le regioni. |
| Clic | In una regione: riproduce da lì (durante la riproduzione: salta lì; nella regione in riproduzione: pausa). Altrove: play / pausa. |
| **Loop** (accanto a Play) | FULL: la regione selezionata, altrimenti l'intero video. TRIM / MERGE: l'intero risultato; un doppio clic su una regione ripete solo quella, un clic torna all'intero risultato. |
| Trascina il triangolo della testina | Ti sposti nel video. Puoi anche scrivere il tempo nel campo **▼ 0:00.000**, oppure spostarti a passi con **↑** / **↓** o con la rotellina. |

Ogni modifica è un passo di Undo; le regioni vengono salvate con il workflow. **FULL | TRIM | MERGE**, sotto la forma d'onda, funziona
come in Load Video:

| Modalità | Il file |
| --- | --- |
| **FULL** | L'intero video. Fuori dalle regioni decide la riga **Outside regions**: **Video** Black o Keep, **Audio** Mute o Keep. |
| **TRIM** | Dall'inizio della prima regione alla fine dell'ultima; fotogrammi neri e silenzio tra le regioni. |
| **MERGE** | Le regioni una dopo l'altra: nessun fotogramma nero, nessun silenzio, nessun fotogramma ripetuto nei punti di giunzione. |

Le quattro combinazioni di FULL: **Black + Mute** (nero e silenzio fuori dalle regioni), **Keep + Mute** (l'immagine continua, il
suono si interrompe), **Black + Keep** (immagine nera, il suono continua), **Keep + Keep** (il video originale: usalo per confrontare,
le regioni restano). La riga Outside regions compare in FULL quando c'è una regione; negli altri casi i suoi valori restano memorizzati.

- **Nessuna regione** (e FULL Keep + Keep): il file è quello che Save Video ha sempre creato, nulla viene tagliato.
- Le regioni che si toccano o si sovrappongono vengono unite. Se ci sono regioni disegnate ma nessuna contiene un fotogramma,
  l'esecuzione si ferma con un messaggio: ridisegnale, oppure rimuovile.
- Ogni regione diventa un numero intero di fotogrammi, con l'arrotondamento di Load Video. In MERGE il suono di ogni regione inizia
  esattamente al suo primo fotogramma, così suono e immagine restano sincronizzati a ogni giunzione, qualunque sia la frequenza
  fotogrammi.
- **audio_fade_ms** sfuma una sola volta la fine dell'audio del file, dopo le regioni (senza regioni funziona come prima).
- Il player mostra ciò che conterrà il file: fuori dalle regioni l'immagine diventa nera (FULL con Video Black, TRIM, e MERGE, dove quelle parti non sono nel file) e lì il suono viene tolto (FULL con Audio Mute, TRIM); Play copre l'intero video in FULL e l'arco delle regioni in TRIM, e in MERGE salta gli spazi. Dentro le regioni l'immagine è quella della sorgente.
- Le regioni valgono alla prossima esecuzione in **Pass**, e per un'anteprima in attesa quando premi **Save** (vedi sotto).
  Un'esecuzione in **Pause** crea sempre l'anteprima dell'intero video e la avvia senza regioni: disegnale su quell'anteprima (la
  modalità e le scelte Outside regions restano).
- In TRIM e MERGE, disegnare, spostare o ridimensionare una regione porta la testina (e l'immagine) all'inizio di quella regione; eliminare la regione sotto la testina la porta su una delle regioni rimaste. In FULL la testina resta dov'è.
- Un VIDEO con regioni viene decodificato e codificato una volta con i codec del nodo; il suo audio viene codificato con
  **audio_codec** (copiandolo, non si potrebbe tagliare). Qualità: un VIDEO è già compresso -- il file ne è una codifica in più, come
  qualsiasi ricodifica.

## Pause e Pass {#pause-and-pass}

Pause funziona solo nel workflow principale: un Save Video in Pause dentro un subgraph viene rifiutato quando il workflow viene messo in
coda.

**Pause | Pass**, subito dopo filename (dopo il filename builder in Advanced), sceglie che cosa fa un'esecuzione con il video,
come il Pause | Pass di Speaker Diarization:

- **Pass** salva subito il video nella cartella output di ComfyUI, e il workflow prosegue. Ogni esecuzione crea un nuovo file.
- **Pause** crea il video una volta, nella cartella temporanea di ComfyUI, come anteprima da rivedere nel player. I nodi dopo Save Video
  non vengono ancora eseguiti, e una notifica ti avvisa che il nodo è in attesa (impostazione **Notifications** del nodo: Global o la
  sua).
- **Save** (il pulsante blu nella fila di pulsanti: `[Open] [Save] [Download] [Fullscreen]`) compare mentre un'anteprima è in attesa. Salva proprio quell'anteprima nella cartella output così com'è (senza
  ricodificarla), con il nome dato da prefix, filename e dal contatore successivo, come farebbe Pass, poi il workflow prosegue: i
  nodi dopo Save Video vengono eseguiti, con gli output del nodo che puntano al file salvato. Pass e Save non inviano mai notifiche.
- Mentre l'anteprima è in attesa, anche le **regioni**, la modalità e le scelte Outside regions possono cambiare: Save le applica come
  sono nel momento in cui lo premi. Se non cambiano nulla nell'anteprima, Save la copia così com'è (bit per bit, anche se rinominata).
  Se la cambiano, Save crea di nuovo il file, una volta, dalla **sorgente conservata dalla Pause** -- mai dall'anteprima compressa:
  - `video_frames`: una copia lossless dei fotogrammi, scritta accanto all'anteprima nella cartella temporanea di ComfyUI mentre
    l'esecuzione crea l'anteprima. Occupa spazio su disco -- circa da 0,75 a 2,5 MB per fotogramma 1080p, quindi da 1 a 4 GB al minuto
    a 24 fps -- e allunga un po' l'esecuzione. Se nella cartella temporanea manca lo spazio (o si riempie), l'anteprima viene creata
    comunque, senza quella copia: Save allora conserva l'anteprima così com'è e rifiuta le regioni modificate con un messaggio (in quel
    caso esegui di nuovo).
  - `video`: il VIDEO stesso, come l'esecuzione l'ha scritto (i suoi flussi, se si potevano copiare): Save codifica una volta a partire
    da quello.
  - La copia viene eliminata una volta salvata l'anteprima, e quando un'esecuzione più recente del nodo o l'eliminazione del nodo fanno
    abbandonare l'anteprima. Se un Save fallisce, la copia resta, così puoi riprovare Save. Ciò che rimane viene cancellato al riavvio di
    ComfyUI (come la cartella temporanea).
- Mentre l'anteprima è in attesa, **prefix**, **filename** e **digits** possono ancora cambiare: Save dà il nome al file con i valori
  che hanno nel momento in cui lo premi, con le stesse regole, gli stessi token e lo stesso contatore di un'esecuzione -- `{date}` /
  `{time}` indicano allora il momento del Save, gli altri token i valori del video. Una parte che arriva da un collegamento (il socket
  `filename`, un prefix collegato) mantiene il valore ricevuto dall'esecuzione in pausa: il nodo a cui è collegata non viene rieseguito.
  Se non cambi nulla, il file prende il nome che gli ha dato l'esecuzione. Il container, i codec, la qualità e le impostazioni audio
  restano quelli dell'esecuzione in pausa: valgono per l'esecuzione successiva.
- **Open** e **Download** mostrano o copiano soltanto il video: non salvano l'anteprima, e il workflow resta in attesa fino a
  Save.
- Per cambiare invece il video, modifica il workflow ed eseguilo di nuovo: la nuova anteprima sostituisce quella in attesa.
- Un'anteprima resta in attesa solo finché ComfyUI e la pagina restano aperti: la cartella temporanea viene svuotata al riavvio di
  ComfyUI, e una pagina ricaricata non ha nulla in attesa.
- Se un nodo dopo Save Video ha bisogno di dati che vengono da prima di esso (per esempio lo stesso audio da un Load Audio), Save non
  può eseguirlo senza il workflow e lo segnala: esegui di nuovo il workflow in Pass.

I workflow conservano la loro impostazione: Pass è memorizzato come `save` e Pause come `preview` nel `save_mode` del nodo.

## Player {#player}

Il player mostra l'ultimo file salvato dal nodo; prima della prima esecuzione è un riquadro vuoto. Sotto l'immagine:

- **Play / Pause**, **Loop**, **Sound** (toglie l'audio solo al player, mai al file salvato), il tempo della testina e **Fullscreen**.
- La **forma d'onda** dell'audio del video (prima delle [regioni](#regions)) fa da timeline -- è la forma d'onda di Load Audio, 90 px,
  nel colore globale Waveform Color (*Settings > NexusTools > Load Audio > Waveform Color*). Un clic in una regione riproduce da lì;
  altrove avvia o mette in pausa (un quinto di secondo dopo, perché un doppio clic non venga letto anche come clic singolo); trascina il
  triangolo della testina per spostarla e muoverti nel video. Mentre trascini, l'immagine segue e, con Sound attivo, senti brevi
  frammenti dell'audio; quando rilasci, il video riprende a suonare solo se era in riproduzione prima. Con Audio Off la timeline è una
  linea piatta con **No audio**.
- **Open** (l'icona della cartella) apre il file con il lettore video predefinito del computer su cui gira ComfyUI.
- **Download** (l'icona della freccia) salva una copia. Se il browser lo permette, una finestra Salva con nome ti fa scegliere la
  cartella e il nome, e chiede conferma prima di sostituire un file; altrimenti il browser lo scarica nella sua cartella dei download.

Alcuni browser non riescono a riprodurre tutti i file (per esempio H.265 o MKV): il player lo segnala, e Open o Download funzionano
comunque.

## Standard e Advanced {#standard-and-advanced}

I pulsanti **Standard** / **Advanced**, uno sopra l'altro a destra delle righe Start / End e Outside regions, passano dall'una all'altra modalità; quella attiva è illuminata.

- **Standard**: fps (nascosto mentre `video` è collegato), prefix, il campo Filename, Pause | Pass, e gli output video, audio,
  video_frames, filename.
- **Advanced**: in più container, video_codec, Audio, audio_codec, audio_quality (le righe audio con Audio On), digits, il filename
  builder, e gli output filename_ext, duration, fps, width, height, frame_count, source_video.

Gli output mantengono i loro numeri (la tabella più sotto) in entrambe le viste: Standard ne nasconde solo alcuni.

Un socket collegato non viene mai nascosto: il nodo resta in Advanced finché uno dei suoi socket avanzati è collegato.

![Save Video in modalità Advanced: il filename builder, container, codec, Audio, digits e tutti gli output](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## Impostazioni {#settings}

Il pulsante ⚙ raccoglie in un unico punto le impostazioni di questo nodo, e **Save as default** ne fa il punto di partenza di ogni nuovo
nodo Save Video:

- **File name**: Prefix, Filename, Digits.
- **Workflow**: Behavior, Pause o Pass.
- **Format**: Container, Video codec.
- **Audio**: Audio On / Off, Audio codec, Audio quality (le righe del codec e della qualità si nascondono con Audio Off; i loro valori
  restano).
- **Metadata**: **Embed Workflow** (attivo per impostazione predefinita) salva questo workflow dentro ogni file salvato: trascina un MP4
  su ComfyUI per riaprire il workflow (se in Drag & Drop hai scelto un loader NexusTools per il video, tieni premuto Ctrl mentre lo
  rilasci). Anche un MKV lo contiene, ma ComfyUI non apre i file MKV. Un'anteprima non lo contiene mai: il suo Save incorpora il
  workflow com'è al momento del clic. Disattivato: nessun workflow nel file.
- **Notifications**: Global (le impostazioni di NexusTools) o Custom, quelle proprie di questo nodo, come sullo Speaker: **Beep** (con
  il suo suono) o **Beep Visual** (con il suo effetto e colore), uno alla volta, o nessuno dei due.
- **Node**: View, Standard o Advanced.

**Save** le applica a questo nodo; **Reset** mostra i valori predefiniti che hai salvato, **Factory reset** quelli di fabbrica (Pass,
Standard). Nulla cambia finché non salvi. Le notifiche non fanno parte dei valori predefiniti: un nuovo nodo, Reset e Factory reset
usano Global.

![Il pannello Settings di Save Video: File name, Workflow, Format, Audio, Metadata, Notifications e Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## Output {#outputs}

| # | Output | Tipo | Valore |
| --- | --- | --- | --- |
| 0 | video | VIDEO | Il file salvato |
| 1 | audio | AUDIO | L'audio del file (audio collegato: sfumato e tagliato alla fine del video; audio copiato di un VIDEO: fino alla fine del video; con le regioni: come lo hanno reso le regioni); niente con Audio Off |
| 2 | video_frames | IMAGE | Il `video_frames` collegato, trasmesso invariato |
| 3 | filename | STRING | Il nome del file senza estensione |
| 4 | filename_ext | STRING | Il nome del file con estensione |
| 5 | duration | FLOAT | Durata del video in secondi |
| 6 | fps | FLOAT | Frequenza fotogrammi |
| 7 | width | INT | Larghezza del fotogramma |
| 8 | height | INT | Altezza del fotogramma |
| 9 | frame_count | INT | Numero di fotogrammi |
| 10 | source_video | VIDEO | Il `video` collegato, trasmesso invariato |

`video_frames` e `source_video` trasmettono la sorgente esattamente come è arrivata: gli stessi fotogrammi o lo stesso VIDEO, mai
copiati, decodificati, convertiti o tagliati (`trim_to_audio` accorcia solo il file salvato, quindi `frame_count` può allora essere
inferiore ai fotogrammi trasmessi). Solo l'output della sorgente collegata trasporta qualcosa; l'altro non è disponibile. Dopo un
**Save** di un'anteprima in pausa (Continue) nessuno dei due è disponibile: la sorgente non c'è più. Un output non disponibile non fa
nulla finché non è collegato; se è collegato, ferma solo i nodi che lo leggono, con un messaggio che ne spiega il motivo (esegui di
nuovo in Pass per usarlo). `video` (0) è sempre il file salvato.

Dalla V175 gli output seguono l'ordine degli input (video, audio, video_frames, filename, poi gli altri): un workflow salvato prima mantiene ogni collegamento sullo stesso output.

## Workflow meno recenti {#older-workflows}

Un workflow salvato con un Save Video precedente si carica invariato: il suo **filename_prefix** diventa **prefix** (con il suo
collegamento, se c'è), filename è vuoto, e il nodo continua a creare file MP4 / H.264 con audio AAC a 128 kbps, con gli stessi nomi di
prima. Audio è On se il suo input audio era collegato, Off altrimenti.
