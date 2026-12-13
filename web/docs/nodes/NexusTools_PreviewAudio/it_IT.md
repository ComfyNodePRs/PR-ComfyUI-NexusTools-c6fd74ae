# Preview Audio - NexusTools {#preview-audio-nexustools}

Ascolta l'audio in qualsiasi punto del workflow e vedine la forma d'onda e la durata, senza salvare alcun file.

Usalo per controllare un suono prima di andare avanti, per tenerne solo alcune parti con le regioni, o per mettere in pausa il workflow finché il risultato non ti convince. L'audio passa al nodo successivo, intero o tagliato alle sue regioni. Il player riproduce una copia scritta nella cartella temporanea di ComfyUI, che ComfyUI svuota a ogni avvio.

![Preview Audio in Pass: la forma d'onda con una regione, Play, Loop, Keep Regions e FULL | TRIM | MERGE](asset/help/nodes/nexustools_preview-audio_01_main.webp)

## Player {#player}

- **Play / Pause** riproduce dalla testina di riproduzione; la testina segue la riproduzione.
- Un **clic** in una regione riproduce da quella regione (dalla testina, se è già al suo interno); durante la riproduzione, un clic in
  un'altra regione salta lì e continua, un clic nella regione in riproduzione mette in pausa. Un clic fuori dalle regioni avvia o mette
  in pausa la riproduzione dalla testina. Il clic agisce un quinto di secondo dopo, perché un doppio clic non venga letto anche come
  clic singolo.
- La testina si sposta con il suo **triangolo**: trascinalo e senti l'audio nei punti in cui passa. Puoi anche scriverne il tempo nel
  campo **▶ 0:00.000** dell'ultima riga, oppure spostarla a passi con **↑** / **↓** o con la rotellina, come in Start / End;
  **Escape** la riporta dov'era.
- Prima di qualsiasi esecuzione, se l'input arriva da un Load Audio che mostra un file, il player mostra già quel file.
- Dopo un ricaricamento della pagina l'ultima anteprima ricompare, purché il suo file temporaneo esista ancora (cioè fino al riavvio di
  ComfyUI).
- Di un batch di più clip viene mostrata la prima; di un audio con più di due canali vengono riprodotti i primi due. L'output conserva
  tutte le clip e tutti i canali.
- La forma d'onda è disegnata come quelle di Load Audio e Save Audio, nel colore condiviso o in quello proprio di questo nodo ([Colore della forma d'onda](#waveform-color)).

## Regioni {#regions}

Le regioni funzionano come su Load Audio, sull'audio ricevuto dal nodo:

- **Trascina** sulla forma d'onda per disegnare una regione; puoi disegnarne diverse. Trascina una regione per spostarla, trascinane i
  bordi per ridimensionarla. Le regioni non si sovrappongono mai. A riproduzione ferma, un bordo trascinato vicino alla testina vi si
  aggancia.
- Una pressione seleziona una regione (le sue due maniglie diventano rosso carminio finché è selezionata); **Delete** o **Backspace** rimuove la regione selezionata.
- **Start** / **End** (sotto i pulsanti): i bordi della regione selezionata, nel formato **0:03.719** (minuti:secondi). Scrivi
  **1:05.250** oppure i secondi (**65.25**), poi premi **Enter** (anche uscire dal campo applica il valore); **Escape** lo ripristina.
  **↑** / **↓**, o la rotellina del mouse sul campo attivo, aumentano o diminuiscono la cifra subito dopo il cursore (1 s prima del
  punto decimale, poi 100, 10 o 1 ms). Un valore che oltrepassa una regione vicina o la fine si ferma lì (bordo ambra); uno Start dopo
  il proprio End, o un End prima del proprio Start, viene rifiutato (bordo rosso). Finché nessuna regione è selezionata, i due campi
  sono vuoti e in grigio.
- **Reset** (la gomma) rimuove tutte le regioni, anche quelle oltre la fine di questo audio, in un'unica modifica. La modalità e
  Pause | Pass restano.
- Ogni modifica si può annullare (Ctrl+Z) e ripetere, e viene salvata con il workflow.

**FULL | TRIM | MERGE** decide che cosa esce alla prossima esecuzione o al prossimo Continue:

- **FULL**: l'intera durata, in silenzio fuori dalle regioni.
- **TRIM**: dall'inizio della prima regione alla fine dell'ultima; gli spazi tra le regioni sono in silenzio.
- **MERGE**: le regioni una dopo l'altra, senza gli spazi.

Senza regioni l'audio esce invariato, qualunque sia la modalità. La riga sotto i pulsanti mostra le regioni e quanto durerà
l'output.

L'ultima riga indica i canali, la frequenza di campionamento e la durata dell'audio, per esempio **Stereo · 48 kHz · 0:25.000** (canali
e frequenza solo dopo un'esecuzione), poi il tempo della testina.

**Keep Regions** (accanto a Loop, salvato con il workflow) decide che cosa succede quando arriva un audio diverso. Disattivato
(predefinito), le regioni e la selezione vengono cancellate. Attivato, restano agli stessi tempi: una regione che va oltre la nuova
fine viene tagliata lì, e una che sta interamente oltre viene esclusa. La riga sotto i pulsanti lo segnala; se nessuna regione cade
all'interno dell'audio, l'esecuzione si ferma con un messaggio: cancellale con **Reset** o disegnane di nuove. Lo stesso audio di
nuovo (una nuova esecuzione che dà lo stesso suono) non cambia nulla. L'esecuzione che ha portato il nuovo audio ha usato ancora le
regioni che aveva. Anche la gomma (**Reset**) disattiva Keep Regions.

## Riproduzione e Loop {#playback-and-loop}

- **Play** riproduce ciò che conterrà l'output: in FULL tutto l'audio, in silenzio fuori dalle regioni; in TRIM dall'inizio della prima regione alla fine dell'ultima, con gli spazi in silenzio; in MERGE solo le regioni, saltando gli spazi. Senza regioni riproduce tutto l'audio. La riproduzione si ferma alla fine di ciò che riproduce.
- **Loop** (il pulsante accanto a Play) ripete la riproduzione invece di fermarsi. In FULL ripete la regione selezionata (un clic ne
  seleziona un'altra), oppure l'intera sorgente se nessuna è selezionata. In TRIM e MERGE ripete l'intero risultato -- dall'inizio
  della prima regione alla fine dell'ultima, con gli spazi in silenzio (TRIM), oppure le regioni una dopo l'altra, saltando gli spazi
  (MERGE) -- e selezionare una regione non cambia nulla. Con Loop attivo, un **doppio clic** su una regione ripete subito solo quella
  regione; un clic su una regione torna all'intero risultato. Un doppio clic non rimuove mai una regione. Premi Play per fermare. Loop
  segue i bordi di una regione mentre li trascini; riguarda solo l'ascolto: non viene salvato e non modifica mai l'output.

## Pause e Pass {#pause-and-pass}

**Pause | Pass**, come su Speaker Diarization e Save Video:

- **Pass**: l'audio prosegue subito, attraverso le sue regioni.
- **Pause**: l'esecuzione si ferma dopo Preview Audio. L'audio è nel player e compare **Continue** (il ▶ blu in fondo alla fila di pulsanti); i nodi successivi attendono.
  Durante l'attesa puoi modificare le regioni e la modalità. **Continue** trasmette l'audio ricevuto attraverso le regioni e la
  modalità impostate in quel momento, ed esegue ciò che segue: nulla di ciò che sta prima di Preview Audio viene rieseguito. Ogni
  Continue riparte dall'audio ricevuto. Pause invia una sola notifica, secondo la sua impostazione Notifications; Pass e Continue non
  ne inviano mai.

Scegliere Pass mentre il nodo attende cambia solo ciò che farà la prossima esecuzione. Pause funziona solo nel workflow principale: un
Preview Audio in Pause dentro un subgraph viene rifiutato quando il workflow viene messo in coda.

## Impostazioni {#settings}

Il pannello ⚙: **Workflow** (Behavior, Pause o Pass), **Waveform** (il colore della forma d'onda, **Global** o **Custom**: vedi
sotto) e **Notifications** (Global, o quelle proprie di questo nodo).

**Save** le applica a questo nodo. **Save as default** fa inoltre del Behavior quello con cui parte ogni nuovo Preview Audio; il
colore della forma d'onda e le notifiche non fanno parte dei valori predefiniti (un nuovo Preview Audio parte in Global). **Reset**
mostra il Behavior predefinito salvato, Global e le notifiche globali; **Factory reset** mostra Pass, Global e le notifiche globali.
Nulla viene conservato finché non premi Save, e nessuno dei due pulsanti cambia il Waveform Color condiviso. Il Reset del pannello non
tocca le regioni (per quelle c'è la gomma).

![Il pannello Preview Audio Settings: Workflow, Waveform (Custom) e Notifications](asset/help/nodes/nexustools_preview-audio_02_settings.webp)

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
