# Load Audio - NexusTools {#load-audio-nexustools}

Carica un file audio, o l'AUDIO di un altro nodo, ne mostra la forma d'onda e te lo fa ascoltare.

Usalo per tenere solo le parti che ti servono, per esempio una frase di una registrazione: contrassegnale come **regioni**, scegli come disporle (**FULL**, **TRIM** o **MERGE**) e invia il risultato al resto del workflow. Il suono in sé resta intatto: nulla viene ricampionato, mixato o cambiato di livello, e l'output conserva la frequenza di campionamento della sorgente e tutti i suoi canali.

![Load Audio in modalità Standard: un file, la sua forma d'onda con due regioni, Play, FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## Sorgente {#source}

La riga `audio` è la sorgente. Può essere:

- **Un file** della cartella input di ComfyUI, scelto dall'elenco. Sono elencati i file audio e i file video (per la loro traccia
  audio). Aggiungine uno con **choose file to upload**, oppure trascina un file audio sul nodo. Un file già presente nella cartella input
  viene riutilizzato; un file diverso con un nome già usato viene salvato come `name (1).ext`.
- **Qualsiasi AUDIO** collegato al socket `audio`. La riga indica allora da dove arriva, e il file che avevi scelto torna quando togli
  il collegamento. Scegliere, caricare o trascinare un file mentre il socket è collegato rimuove prima quel collegamento.

La forma d'onda compare prima di qualsiasi esecuzione quando la sorgente è un file, o un collegamento da un nodo che carica un file
(come il Load Audio di base di ComfyUI). L'audio calcolato da altri nodi è noto solo dopo l'esecuzione del workflow: la riga mostra
**External Source** e la forma d'onda compare dopo l'esecuzione.

Una nuova sorgente parte senza regioni, perché le regioni che avevi disegnato appartenevano all'audio precedente (a meno che
**Keep Regions** non sia attivo, vedi sotto). Ricaricare il workflow, un Undo o un cambio di scheda non sono una nuova sorgente: le
regioni restano.

Load Audio viene rieseguito quando il suo file cambia su disco, anche se il nome resta lo stesso.

## Regioni {#regions}

Una regione è una parte della sorgente da tenere. **Nessuna regione significa l'intera sorgente.**

- **Disegna** una regione: trascina su uno spazio vuoto della forma d'onda (un movimento di 5 pixel o più è un trascinamento, non un
  clic). Aggiungine quante vuoi.
- **Spostala**: trascinane il corpo. **Ridimensionala**: trascinane un bordo. Le regioni non si sovrappongono mai e non vengono mai
  unite: una regione che sposti o ridimensioni si ferma contro le vicine (due regioni possono toccarsi). A riproduzione ferma, un bordo
  trascinato vicino alla testina di riproduzione vi si aggancia.
- **Selezionala**: premici sopra (le sue due maniglie diventano rosso carminio finché è selezionata). **Delete** o **Backspace** la
  rimuove (il tasto non arriva al resto del canvas).
- **Start** / **End** (sotto i pulsanti): i bordi della regione selezionata, nel formato **0:03.719** (minuti:secondi). Scrivi
  **1:05.250** oppure i secondi (**65.25**), poi premi **Enter** (anche uscire dal campo applica il valore); **Escape** lo ripristina.
  **↑** / **↓**, o la rotellina del mouse sul campo attivo, aumentano o diminuiscono la cifra subito dopo il cursore (1 s prima del
  punto decimale, poi 100, 10 o 1 ms). Un valore che oltrepassa una regione vicina o la fine si ferma lì (bordo ambra); uno Start dopo
  il proprio End, o un End prima del proprio Start, viene rifiutato (bordo rosso). Finché nessuna regione è selezionata, i due campi
  sono vuoti e in grigio.
- **Clear** (il pulsante con la gomma) rimuove tutte le regioni: torni all'intera sorgente. Un doppio clic non rimuove mai una regione.
- **Keep Regions** (accanto a Loop, salvato con il workflow): disattivato (predefinito), scegliere un'altra sorgente cancella le
  regioni; attivato, restano agli stessi tempi (tagliate alla fine di una sorgente più corta). Un audio collegato noto solo dopo
  un'esecuzione conta come un'altra sorgente quando il suo suono cambia, mai quando una nuova esecuzione dà lo stesso suono. Anche la
  gomma (**Clear**) disattiva Keep Regions.
- Ogni modifica si può annullare (Ctrl+Z) e ripetere, e viene salvata con il workflow.

I bordi delle regioni vengono arrotondati al campione audio più vicino (il mezzo campione si arrotonda per eccesso). Una regione che va
oltre la fine della sorgente (perché un audio collegato, o il file su disco, è diventato più corto) viene tagliata alla fine; una
regione che sta interamente oltre la fine non contiene nulla (vedi [Errori](#doc/nodes/NexusTools_LoadAudio#errors)).

## FULL, TRIM e MERGE {#full-trim-and-merge}

I tre pulsanti decidono come le regioni diventano l'output. Per esempio, con regioni a 8-12 s, 20-26 s e 40-43 s di una sorgente di
60 s:

| Modalità | Output | Durata |
| --- | --- | --- |
| **FULL** (predefinita) | La timeline della sorgente così com'è, in silenzio fuori dalle regioni. | 60 s |
| **TRIM** | Dall'inizio della prima regione alla fine dell'ultima, spostato in modo da partire da 0. Gli spazi tra le regioni restano, in silenzio. | 35 s |
| **MERGE** | Le regioni una dopo l'altra, nell'ordine della sorgente, senza spazi. | 13 s |

Senza regioni, le tre modalità restituiscono l'intera sorgente invariata. La stessa regola vale per le tracce del Mixer, e un Mixer
alimentato da Load Audio mostra la sua selezione prima di qualsiasi esecuzione.

## Riproduzione {#playback}

- **Play** (▶) riproduce ciò che conterrà l'output, a partire dalla testina di riproduzione: in FULL l'intero file, in silenzio fuori dalle regioni; in TRIM dall'inizio della prima regione alla fine dell'ultima, con gli spazi in silenzio; in MERGE solo le regioni, saltando gli spazi. Premilo di nuovo per mettere in pausa.
- Un **clic** in una regione riproduce da quella regione (dalla testina, se è già al suo interno); durante la riproduzione, un clic in
  un'altra regione salta lì e continua, un clic nella regione in riproduzione mette in pausa. Un clic fuori dalle regioni avvia o mette
  in pausa la riproduzione dalla testina. Il clic agisce un quinto di secondo dopo, perché un doppio clic non venga letto anche come
  clic singolo.
- La testina si sposta con il suo **triangolo**: trascinalo e senti l'audio nei punti in cui passa. Puoi anche scriverne il tempo nel
  campo **▼ 0:00.000** in fondo all'ultima riga, oppure spostarla a passi con **↑** / **↓** o con la rotellina, come in Start / End;
  **Escape** la riporta dov'era.
- **Loop** (il pulsante accanto a Play) ripete la riproduzione invece di fermarsi. In FULL ripete la regione selezionata (un clic ne
  seleziona un'altra), oppure l'intera sorgente se nessuna è selezionata. In TRIM e MERGE ripete l'intero risultato -- dall'inizio
  della prima regione alla fine dell'ultima, con gli spazi in silenzio (TRIM), oppure le regioni una dopo l'altra, saltando gli spazi
  (MERGE) -- e selezionare una regione non cambia nulla. Con Loop attivo, un **doppio clic** su una regione ripete subito solo quella
  regione; un clic su una regione torna all'intero risultato. Un doppio clic non rimuove mai una regione. Premi Play per fermare. Loop
  segue i bordi di una regione mentre li trascini; riguarda solo l'ascolto: non viene salvato e non modifica mai l'output.

La riproduzione funziona quando la forma d'onda è visibile (per un **External Source**: dopo un'esecuzione). Non viene salvata nel
workflow.

## Input di inizio e durata {#start-and-duration-inputs}

In Advanced, due input opzionali sostituiscono le regioni con **una sola** regione:

- solo `start_seconds`: l'arco coperto dalle tue regioni (dal primo inizio all'ultima fine; l'intera sorgente se non ci sono regioni)
  viene spostato in modo da iniziare in quel punto e mantiene la sua durata.
- solo `duration_seconds`: l'arco mantiene il suo inizio e assume questa durata.
- Entrambi: la regione è esattamente inizio → inizio + durata.

La regione viene tagliata alla fine della sorgente (mai allungata con silenzio), e le si applica la modalità FULL / TRIM / MERGE.
Finché gli input sono collegati, la forma d'onda mostra la loro regione e non si può modificare.

I nodi [Start Seconds](#doc/nodes/NexusTools_StartSeconds) e [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) sono fatti per
questi input: il loro valore compare sulla forma d'onda prima di qualsiasi esecuzione, e il valore impostato su di essi non può superare
la durata della sorgente (un valore ricevuto su `value_in` viene trasmesso così com'è, poi tagliato alla fine della sorgente). Ognuno
alimenta solo il proprio input: Start Seconds collegato a `duration_seconds` (o viceversa) viene rifiutato. Anche un Primitive Float
viene mostrato prima dell'esecuzione; un valore calcolato da qualsiasi altro nodo (compreso un nodo Seconds in modalità Input
alimentato da uno di questi) è noto solo dopo un'esecuzione.

Quando la sorgente cambia (un altro file, o un collegamento a un altro file noto), uno Start Seconds collegato torna a 0 e un Duration
Seconds prende la nuova durata -- a meno che quel nodo Seconds non alimenti anche un altro loader.

## Output {#outputs}

| Output | Tipo | Valore |
| --- | --- | --- |
| `audio` | AUDIO | La selezione, con tutti i canali. |
| `filename` | STRING | Il nome del file senza estensione; vuoto per un AUDIO collegato. |
| `filename_ext` | STRING | Il nome del file con estensione; vuoto per un AUDIO collegato. |
| `seconds` | FLOAT | La durata di `audio`. |
| `left` | AUDIO | Il canale 1 di `audio`, in mono. |
| `right` | AUDIO | Il canale 2 di `audio`, in mono (di nuovo il canale 1 per una sorgente mono). |
| `start_seconds` | FLOAT | Dove inizia `audio` nella sorgente: 0 in FULL, l'inizio della prima regione in TRIM e MERGE. |
| `end_seconds` | FLOAT | Dove finisce `audio` nella sorgente: la fine della sorgente in FULL, la fine dell'ultima regione in TRIM e MERGE. |
| `source_seconds` | FLOAT | La durata dell'intera sorgente. |
| `channels` | INT | Il numero di canali della sorgente. |
| `sample_rate` | INT | La frequenza di campionamento della sorgente. |

In MERGE gli spazi vengono rimossi, quindi `seconds` è più corto di `end_seconds` - `start_seconds`.

### Standard e Advanced {#standard-and-advanced}

**Standard** mostra solo gli output `audio` e `filename`; **Advanced** mostra tutti gli output e i due input di inizio / durata. Il
selettore **STD | ADV** (a destra dei pulsanti e di Start / End; la modalità attiva è illuminata) passa dall'una all'altra; gli output mantengono i loro numeri in entrambe. Un socket avanzato collegato non viene mai nascosto: il nodo resta in
Advanced, e **Disconnect Advanced** rimuove solo quei collegamenti (quelli di `audio` e `filename` restano).

![Load Audio in modalità Advanced: gli input start_seconds / duration_seconds e tutti gli output](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## Errori {#errors}

- **the regions hold no sample**: tutte le regioni sono fuori dalla sorgente (per esempio quando un audio collegato, o il file su disco,
  è diventato più corto: scegliere un altro file cancella le regioni, salvo con Keep Regions attivo). Cancellale o ridisegnale.
- **the selection ... is empty or outside**: `start_seconds` è alla fine della sorgente o oltre, oppure `duration_seconds` è 0.
- **the regions ... overlap**: succede solo con regioni scritte a mano nel file del workflow.

## Impostazioni {#settings}

Il pannello ⚙ contiene le impostazioni proprie di questo nodo:

- **Waveform**: il colore della forma d'onda, **Global** o **Custom** ([Colore della forma d'onda](#waveform-color) qui sotto).
- **Outputs**: Standard o Advanced, e **Disconnect Advanced**.

**Save** le applica a questo nodo. **Save as default** le salva su questo nodo, poi scrive le impostazioni globali di Load Audio: il
**Default Output Mode** con cui parte ogni nuovo Load Audio e, se il nodo è in Custom, il suo colore come Waveform Color condiviso (il
nodo resta in Custom). Un nuovo Load Audio parte in Global. **Reset** mostra le impostazioni globali (Global, il Default Output Mode)
finché non salvi. **Factory reset** riporta subito il Waveform Color condiviso a `#6FB3FF` (salvato, per tutti i nodi in Global) e
rimette questo nodo in Global (salvato: **×** non lo annulla); la modalità di output di fabbrica, Standard, resta mostrata finché non
salvi.

![Il pannello Settings di Load Audio: colore Waveform e Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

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

## Workflow meno recenti {#older-workflows}

Un workflow salvato con la vecchia selezione unica Start / End si carica con gli stessi campioni: nessuna selezione diventa nessuna
regione in FULL, una selezione diventa una regione in TRIM.

`regions` e `timeline_mode` si impostano solo sul nodo e non hanno un socket di input. Il collegamento di un workflow più vecchio su uno
di essi viene mantenuto e continua a sostituire il valore impostato sul nodo: un avviso lo segnala quando il workflow viene caricato.
Rimuovi quel collegamento per poter modificare di nuovo il nodo.
