# Save Audio - NexusTools {#save-audio-nexustools}

Salva una clip audio mono o stereo come file WAV, FLAC, MP3 o Opus nella cartella output di ComfyUI. Nel nodo puoi vederne la forma d'onda e ascoltarla.

Usalo per conservare una voce, un mix o qualsiasi suono prodotto dal workflow, intero o solo nelle parti che scegli con le regioni. Ogni file riceve un nuovo numero, quindi un file esistente non viene mai sovrascritto.

Save Audio viene eseguito a ogni Run, anche quando nulla è cambiato: ogni Run (in Pass) crea un nuovo file.

![Save Audio dopo un'esecuzione: le impostazioni del nome del file, il formato, Sample Rate, la riga Pause | Pass e la forma d'onda del file salvato](asset/help/nodes/nexustools_save_audio_01_main.webp)

## Collegamenti {#connections}

| Input / output | Cos'è |
| --- | --- |
| `audio` | La clip da salvare: **una** clip (batch di dimensione 1), **mono o stereo**. Qualsiasi altra cosa interrompe l'esecuzione con un messaggio. |
| `prefix` | Prima parte facoltativa del nome del file. Scritta a mano, o collegata a un testo qualsiasi (per esempio l'output `Filename` di Save Video). |
| `audio` (output) | Ciò che contiene il file, alla frequenza di campionamento propria dell'audio: senza regioni, l'audio ricevuto, invariato; con le regioni, il loro taglio. L'impostazione **Sample Rate** scelta per il file non lo modifica mai. |

## Nome del file {#file-name}

Il nome del file è composto da **prefix**, **filename** e **counter**, uniti dal **delimiter**: `Take_Audio_001.wav` con il prefisso
`Take`. Una parte vuota viene omessa: con un prefisso vuoto il file è `Audio_001.wav`.

| Impostazione | Predefinito | Regola |
| --- | --- | --- |
| `prefix` | vuoto | Facoltativo. |
| `delimiter` | `_` | Inserito tra le parti. Può essere vuoto, o uno spazio. |
| `digits` | 3 | Da 1 a 8: la larghezza minima del contatore, completata con zeri. Un contatore più grande non viene mai troncato (3 cifre: `1234`). |
| `filename` | `Audio` | Non deve essere vuoto. |

I caratteri che un nome di file non può contenere (`< > : " / \ | ? *`) e i caratteri di controllo vengono sostituiti da `_`; gli spazi
iniziali e finali e i punti finali vengono rimossi; accenti, spazi e altri caratteri Unicode restano.
Le **sottocartelle** vanno in `filename`: `NexusTools/Audio` (o `NexusTools\Audio`) salva `NexusTools/Audio_001.wav` nella cartella output, e `NexusTools/Voices/Audio` salva `NexusTools/Voices/Audio_001.wav`; una cartella che manca viene creata, e ogni cartella ha il suo contatore. Devono restare dentro la cartella output: un'unità (`C:`), un `/` o `\` iniziale, o una cartella vuota, `.` o `..` vengono rifiutati. A differenza di Save Video, il prefisso non può indicare una sottocartella: qui un `/` diventa `_`.

**Contatore**: il numero più alto già usato per questo nome ed estensione esatti, più uno. I numeri mancanti non vengono riempiti (con
`Audio_001` e `Audio_003` nella cartella, il file successivo è `Audio_004`), e un file esistente non viene mai sovrascritto, nemmeno
quando due esecuzioni finiscono nello stesso momento. Ogni formato ha il suo conteggio: `Audio_001.wav` e `Audio_001.mp3` possono
esistere entrambi.

## Formato, Sample Rate e Quality {#format-sample-rate-and-quality}

| Formato | Codifica | Audio Quality |
| --- | --- | --- |
| `wav` (predefinito) | PCM float a 32 bit, lossless (senza perdita) | non usato |
| `flac` | lossless | non usato |
| `mp3` | Predefinito: V0 (bitrate variabile). Un bitrate scelto è costante. | Default, 96, 128, 192, 256, 320 kbps |
| `opus` | Predefinito: 128 kbps. Un bitrate scelto è un obiettivo di bitrate variabile. | Default, 96, 128, 192, 256, 320 kbps |

L'impostazione **Audio Quality** (**Quality** sul nodo) compare solo per MP3 e Opus; il suo valore resta memorizzato mentre è nascosta.
Un file Opus mono arriva fino a 256 kbps: 320 kbps viene rifiutato.

L'impostazione **Sample Rate** è la frequenza di campionamento del file:

- **Source** (predefinito): la frequenza propria dell'audio. Per Opus, una frequenza che Opus non supporta sale alla successiva che
  accetta (8, 12, 16, 24 o 48 kHz; oltre 48 kHz: 48 kHz).
- **44.1 kHz**, **48 kHz**, **96 kHz**: l'audio viene ricampionato solo per il file, dopo il taglio delle regioni.

Una combinazione che il formato non supporta viene rifiutata con un messaggio, mai modificata: MP3 arriva fino a 48 kHz (quindi non
96 kHz, né, con Source, una frequenza della sorgente superiore a 48 kHz), e Opus, tra queste scelte, accetta solo 48 kHz.

## Forma d'onda e player {#waveform-and-player}

Dopo un'esecuzione il nodo mostra la forma d'onda dell'audio **ricevuto**, intera, qualunque siano le regioni, e tre righe:

- **Play**, **Loop**, **Keep Regions**, **FULL | TRIM | MERGE**, **Reset** (la gomma) e, mentre un'anteprima è in attesa, **Save**.
- **Start** / **End** della regione selezionata (una pressione su una regione la seleziona: le sue due maniglie diventano rosso carminio finché è selezionata) e ciò che producono le regioni, per esempio **2 regions → 1.300 s**.
- I canali, la frequenza di campionamento e la durata dell'audio, per esempio **Stereo · 48 kHz · 0:25.000** (con **→ 44.1 kHz file** quando la frequenza del file è diversa), il nome del file salvato (o **Ready to save** mentre un'anteprima è in attesa) e il tempo della testina.

La forma d'onda è disegnata come quelle di Load Audio e Preview Audio, e il player riproduce l'audio ricevuto: il file salvato stesso
quando lo contiene tutto (un Pass senza regioni), altrimenti una copia lossless dell'audio ricevuto, conservata nella cartella
temporanea di ComfyUI.

- Un **clic** in una regione riproduce da quella regione (dalla testina di riproduzione, se è già al suo interno); durante la
  riproduzione, un clic in un'altra regione salta lì e continua, un clic nella regione in riproduzione mette in pausa. Un clic fuori
  dalle regioni avvia o mette in pausa la riproduzione dalla testina. Il clic agisce un quinto di secondo dopo, perché un doppio clic
  non venga letto anche come clic singolo.
- La testina si sposta con il suo **triangolo**: trascinalo e senti l'audio nei punti in cui passa. Puoi anche scriverne il tempo nel
  campo **▼ 0:00.000** dell'ultima riga, oppure spostarla a passi con **↑** / **↓** o con la rotellina, come in Start / End;
  **Escape** la riporta dov'era.
- **Play** riproduce ciò che conterrà il file, dalla testina: in FULL tutto l'audio, in silenzio fuori dalle regioni; in TRIM dall'inizio della prima regione alla fine dell'ultima, con gli spazi in silenzio; in MERGE solo le regioni, saltando gli spazi. Senza regioni riproduce tutto l'audio. La riproduzione si ferma alla fine di ciò che riproduce.
- **Loop** (il pulsante accanto a Play) ripete la riproduzione invece di fermarsi. In FULL ripete la regione selezionata (un clic ne
  seleziona un'altra), oppure l'intera sorgente se nessuna è selezionata. In TRIM e MERGE ripete l'intero risultato -- dall'inizio
  della prima regione alla fine dell'ultima, con gli spazi in silenzio (TRIM), oppure le regioni una dopo l'altra, saltando gli spazi
  (MERGE) -- e selezionare una regione non cambia nulla. Con Loop attivo, un **doppio clic** su una regione ripete subito solo quella
  regione; un clic su una regione torna all'intero risultato. Un doppio clic non rimuove mai una regione. Premi Play per fermare. Loop
  segue i bordi di una regione mentre li trascini; riguarda solo l'ascolto: non viene salvato e non modifica mai il file.

La forma d'onda compare dopo la prima esecuzione: prima il nodo non ha audio da mostrare.
Il player serve solo a vedere e ascoltare: non viene salvato nel workflow, e un'esecuzione che fallisce lo svuota.

## Regioni {#regions}

Le regioni funzionano come su Load Audio, sull'audio ricevuto dal nodo:

- **Trascina** sulla forma d'onda per disegnare una regione; puoi disegnarne diverse. Trascina una regione per spostarla, trascinane i
  bordi per ridimensionarla. Le regioni non si sovrappongono mai. A riproduzione ferma, un bordo trascinato vicino alla testina vi si
  aggancia.
- Una pressione seleziona una regione; **Delete** o **Backspace** rimuove la regione selezionata.
- **Start** / **End** (sotto i pulsanti): i bordi della regione selezionata, nel formato **0:03.719** (minuti:secondi). Scrivi
  **1:05.250** oppure i secondi (**65.25**), poi premi **Enter** (anche uscire dal campo applica il valore); **Escape** lo ripristina.
  **↑** / **↓**, o la rotellina del mouse sul campo attivo, aumentano o diminuiscono la cifra subito dopo il cursore (1 s prima del
  punto decimale, poi 100, 10 o 1 ms). Un valore che oltrepassa una regione vicina o la fine si ferma lì (bordo ambra); uno Start dopo
  il proprio End, o un End prima del proprio Start, viene rifiutato (bordo rosso). Finché nessuna regione è selezionata, i due campi
  sono vuoti e in grigio.
- **Reset** (la gomma) rimuove tutte le regioni, anche quelle oltre la fine di questo audio, in un'unica modifica. La modalità e
  Pause | Pass restano.
- Ogni modifica si può annullare (Ctrl+Z) e ripetere, e viene salvata con il workflow.

**FULL | TRIM | MERGE** decide che cosa contengono il file e l'output `audio`:

- **FULL**: l'intera durata, in silenzio fuori dalle regioni.
- **TRIM**: dall'inizio della prima regione alla fine dell'ultima; gli spazi tra le regioni sono in silenzio.
- **MERGE**: le regioni una dopo l'altra, senza gli spazi.

Senza regioni viene salvato tutto l'audio, qualunque sia la modalità. Le regioni tagliano l'audio alla sua frequenza di campionamento,
prima della Sample Rate del file e della codifica: il file e l'output `audio` contengono gli stessi campioni. La seconda riga mostra le
regioni e quanto durerà il file.

**Keep Regions** (accanto a Loop, salvato con il workflow) decide che cosa succede quando arriva un audio diverso. Disattivato
(predefinito), le regioni e la selezione vengono cancellate. Attivato, restano agli stessi tempi: una regione che va oltre la nuova
fine viene tagliata lì, e una che sta interamente oltre viene esclusa. La seconda riga lo segnala; se nessuna regione cade all'interno
dell'audio, l'esecuzione si ferma con un messaggio: cancellale con **Reset** o disegnane di nuove. Lo stesso audio di nuovo (una nuova
esecuzione che dà lo stesso suono) non cambia nulla. L'esecuzione che ha portato il nuovo audio ha usato ancora le regioni che aveva.
Anche la gomma (**Reset**) disattiva Keep Regions.

## Pause e Pass {#pause-and-pass}

**Pause | Pass**, come su [Save Video](#doc/nodes/NexusTools_SaveVideo#pause-and-pass) (i colori sono quelli di Pause e Pass di NexusTools):

- **Pass** (predefinito): il file viene salvato subito nella cartella output, e il workflow prosegue.
- **Pause**: il file viene creato una volta, nella cartella temporanea di ComfyUI, come anteprima da ascoltare. I nodi dopo Save Audio
  non vengono ancora eseguiti, e una notifica ti avvisa che il nodo è in attesa (impostazione **Notifications** del nodo).
- **Save** compare mentre un'anteprima è in attesa e la salva nella cartella output con il contatore successivo; poi vengono eseguiti i
  nodi dopo Save Audio. Nulla di ciò che sta prima di Save Audio viene rieseguito. Un'anteprima si salva una sola volta.

Mentre l'anteprima è in attesa:

- **Le regioni e la modalità** possono cambiare: Save le usa come sono nel momento in cui lo premi, sempre a partire dall'audio
  ricevuto dall'esecuzione in pausa, non tagliato.
- **Il nome del file** può cambiare: Save usa prefix, delimiter, digits e filename come sono nel momento in cui lo premi, con le stesse
  regole e lo stesso contatore di un'esecuzione. Una parte del nome che arriva da un collegamento mantiene il valore ricevuto
  dall'esecuzione in pausa: il nodo a cui è collegata non viene rieseguito.
- **Format, Sample Rate e Audio Quality** restano quelli dell'esecuzione in pausa: se li modifichi, valgono per l'esecuzione successiva.

Quando le regioni e la modalità danno esattamente i campioni dell'anteprima (il nome può essere cambiato), Save mette l'anteprima nella
cartella output così com'è: gli stessi byte, senza ricodificarla. Altrimenti Save codifica il file una volta, dall'audio ricevuto, con
il formato, la Sample Rate e la qualità dell'esecuzione in pausa. L'output `audio` del nodo è ciò che contiene il file salvato.

- Se Save viene rifiutato (per esempio nessuna regione dentro l'audio, o un filename vuoto), l'anteprima resta in attesa: correggi e
  premi di nuovo Save.
- Per cambiare l'audio stesso, modifica il workflow ed eseguilo di nuovo: la nuova anteprima sostituisce quella in attesa.
- Un'anteprima resta in attesa solo finché ComfyUI e la pagina restano aperti: ComfyUI svuota la cartella temporanea al riavvio.
- Se un nodo dopo Save Audio ha bisogno di dati che vengono da prima di esso, Save non può eseguirlo e lo segnala: esegui di nuovo il
  workflow.
- Pause funziona solo nel workflow principale: un Save Audio in Pause dentro un subgraph viene rifiutato quando il workflow viene messo
  in coda.

Pass e Save non inviano mai notifiche.

## Impostazioni {#settings}

Il pannello ⚙ raccoglie in un unico punto le impostazioni di questo nodo:

- **File name**: Filename, Delimiter, Digits.
- **Format**: Format, Sample Rate, Audio Quality (solo MP3 e Opus).
- **Workflow**: Behavior, Pause o Pass.
- **Waveform**: il colore della forma d'onda, **Global** o **Custom** ([Colore della forma d'onda](#waveform-color) qui sotto).
- **Metadata**: **Embed Workflow** (attivo per impostazione predefinita) salva questo workflow dentro ogni file salvato (WAV, FLAC, MP3,
  Opus): trascina il file su ComfyUI per riaprire il workflow (se in Drag & Drop hai scelto un loader NexusTools per l'audio, tieni
  premuto Ctrl mentre lo rilasci; anche Workflow > Open lo apre). Un'anteprima non lo contiene mai: il suo Save incorpora il workflow
  com'è al momento del clic. Disattivato: nessun workflow nel file. Un file WAV che non può contenere il workflow (oltre 4 GB, per
  esempio) non viene salvato: l'esecuzione si ferma e ti chiede di disattivare Embed Workflow.
- **Notifications**: Global (le impostazioni di NexusTools) o Custom, quelle proprie di questo nodo: **Beep** (con il suo suono) o
  **Beep Visual** (con il suo effetto e colore), uno alla volta, o nessuno dei due.

**Save** le applica a questo nodo. **Save as default** ne fa anche il punto di partenza di ogni nuovo Save Audio -- colore della forma
d'onda incluso (Global, o il colore Custom), senza cambiare il Waveform Color condiviso -- tranne il prefisso, che non è nel pannello, e
le notifiche, che un nuovo nodo prende da Global. **Reset** mostra i valori predefiniti che hai salvato (colore incluso) finché non
salvi. **Factory reset** riporta subito il Waveform Color condiviso a `#6FB3FF` (salvato, per tutti i nodi in Global) e rimette questo
nodo in Global (salvato: **×** non lo annulla), poi mostra le altre impostazioni di fabbrica (Pass, WAV, Source) finché non salvi. Il
pannello non tocca mai le regioni.

![Il pannello Settings di Save Audio: File name, Format, Workflow, Waveform e Notifications](asset/help/nodes/nexustools_save_audio_02_settings.webp)

### Colore della forma d'onda {#waveform-color}

La riga Waveform del pannello ⚙ mostra **Global** o **Custom**, poi il campione di colore:

- **Global**: il nodo disegna con il Waveform Color condiviso (*Settings > NexusTools > Load Audio > Waveform Color*). Il valore di
  fabbrica è `#6FB3FF`, ma potresti averlo cambiato lì. Una modifica del colore condiviso arriva subito a tutti i nodi in Global.
- **Custom**: il nodo ha un colore proprio. Fai clic sul campione: il selettore colore si apre subito, e scegliere un altro colore lo
  rende il colore proprio di questo nodo -- non c'è niente da attivare prima. Aprire e chiudere il selettore senza scegliere un altro
  colore non cambia nulla. Una modifica del colore condiviso non arriva a un nodo in Custom.
- **Use global color** (visibile solo in Custom): toglie il colore proprio di questo nodo; la forma d'onda riprende subito il colore
  condiviso. Il colore condiviso in sé non cambia.

La forma d'onda mostra il colore mentre lo scegli. Viene conservato solo con **Save** (o **Save as default**); chiudere il pannello con
**×** rimette il colore che il nodo aveva. Il colore proprio del nodo viene salvato con il workflow.
