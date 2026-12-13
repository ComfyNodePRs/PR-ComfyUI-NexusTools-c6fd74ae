# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

Carica un preset da un testo JSON e passalo a un Mixer o a un Voice Changer, oppure salva in un file di preset le impostazioni attuali di
un Mixer o di un Voice Changer.

Serve a riutilizzare lo stesso mix o le stesse impostazioni di voce in un altro workflow, o a condividerle. Un preset è di uno di
questi quattro tipi:

- un preset **Track**: una traccia del Mixer, o una sezione del Voice Changer;
- un preset **Master**: il master di un Mixer o di un Voice Changer;
- un preset **generale**: un Mixer intero, tutte le tracce e il master;
- un preset **Voice Changer**: un Voice Changer intero, Speed e Pitch compresi.

Il nodo ha due modalità, decise da ciò che è collegato:

| Modalità | Quando | Cosa fa |
| --- | --- | --- |
| **Load** | niente su `master_preset_in` / `track_preset_in` / `preset_in` | Legge un preset da JSON (scritto, incollato, da un file o da un `preset_json` collegato), lo verifica e lo passa a un Mixer o a un Voice Changer. |
| **Save** | un Mixer o un Voice Changer su `master_preset_in`, `track_preset_in` o `preset_in` | Mostra quelle impostazioni come JSON, in tempo reale, e le scrive in un file quando fai clic su **Save**. |

In modalità Save il pulsante **Load** diventa **Save**, e viceversa. I workflow salvati con il vecchio nodo **Load Preset** si aprono
invariati: è lo stesso nodo; il suo vecchio titolo predefinito prende il nuovo nome, mentre un titolo scelto da te resta.

![Load & Save Preset con un preset Track del Mixer nel suo editor, i suoi pulsanti e lo stato Valid Mixer Track preset](asset/help/nodes/nexustools_load_preset_01_main.webp)

## Socket {#sockets}

| Socket | Tipo | Cos'è |
| --- | --- | --- |
| `master_preset_in` (input) | Master preset | Modalità Save: l'output `master_preset` di un Mixer o di un Voice Changer, letto in tempo reale. |
| `track_preset_in` (input) | Track preset | Modalità Save: un output `track_N_preset` di un Mixer o di un Voice Changer, letto in tempo reale. |
| `preset_json` (input) | STRING | Modalità Load: testo JSON da qualsiasi output STRING. È accettato solo un preset **Track**, **Master** o **generale** del Mixer NexusTools (verificato con le regole del Mixer, schema da 1 a 11) o un preset **Voice Changer**. |
| `preset_in` (input) | preset | Modalità Save: l'output `preset` di un Mixer (il suo preset generale) o di un Voice Changer (il suo preset Voice Changer), letto in tempo reale. |
| `master_preset_out` (output) | Master preset | Modalità Load: il preset Master del JSON, per un input `master_preset`. |
| `track_preset_out` (output) | Track preset | Modalità Load: il preset Track del JSON, per un input `track_N_preset` (anche su più tracce). |
| `preset_out` (output) | preset | Modalità Load: il preset generale o Voice Changer del JSON, per l'input `preset` di un Mixer o di un Voice Changer. |

I workflow salvati prima di questi nomi conservano esattamente i loro collegamenti: ognuno resta sullo stesso tipo di preset (Track
resta Track, Master resta Master); sono cambiati solo i nomi mostrati. Per i prompt API gli id dei socket non cambiano: gli input sono
`master_source`, `track_source`, `text` e `mixer_source` (per `preset_in`); gli output vanno per indice, 0 il preset Track, 1 il preset
Master, 2 `preset_out` (aggiunto dopo gli altri, così i vecchi collegamenti non si spostano mai).

## Modalità Load {#load-mode}

Il nodo trasforma un testo JSON in un preset e lo manda fuori dall'output che corrisponde al suo tipo. Collega per esempio
`track_preset_out` all'input `track_N_preset` di un Mixer: quella traccia prende le impostazioni del preset (regioni, Loop, Level, Pan,
Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ, catena di effetti).

Finché il JSON è valido, le tracce del Mixer collegate lo mostrano e lo riproducono subito, senza esecuzione. Quando non è valido (mentre
lo stai scrivendo), conservano l'ultimo valido, mai un pezzo di uno non valido. Un testo collegato che si conosce solo al momento
dell'esecuzione arriva al Mixer dopo un'esecuzione.

### Sorgente {#source}

Il nodo legge un solo testo JSON:

- l'input `preset_json` collegato (qualsiasi output STRING, per esempio un nodo di testo), finché è collegato;
- altrimenti il suo editor.

Finché `preset_json` è collegato, l'editor è in **sola lettura** e mostra il testo collegato: subito, se arriva da un semplice nodo di
testo (String, String (Multiline), un Primitive), altrimenti dopo che un'esecuzione lo ha ricevuto. Copy funziona ancora; Replace, Load,
Clear, Template e Var non sono disponibili. Il tuo testo resta da parte e ritorna quando scolleghi. Il nodo non scollega mai nulla.

Un nodo nuovo parte con l'editor vuoto. Il testo resta esattamente come l'hai scritto: rientri, a capo e qualsiasi carattere Unicode.

### Output {#outputs}

Il campo `preset_kind` del JSON decide quale output lo porta:

| Output | Fornisce | Collegalo a |
| --- | --- | --- |
| `master_preset_out` | un preset Master (`nexustools_mixer_master`) | un input `master_preset` |
| `track_preset_out` | un preset Track (`nexustools_mixer_track`) | un input `track_N_preset` |
| `preset_out` | un preset generale (`nexustools_mixer`) o un preset Voice Changer (`nexustools_voice_changer`) | l'input `preset` di un Mixer o di un Voice Changer |

Gli output che non corrispondono al JSON non forniscono nulla. Se non sono collegati, non fanno danni. Se sono collegati, l'esecuzione
si ferma al nodo che alimentano con un messaggio che indica l'output giusto, e la riga di stato avvisa già prima in rosso (per esempio
"connect master_preset_out, not track_preset_out").

Quando ha effetto ogni tipo:

- un preset Track: subito, in anteprima sul Mixer senza esecuzione;
- un preset Master: all'esecuzione successiva;
- un preset generale: all'esecuzione successiva (vedi [Preset generale](#general-preset));
- un preset Voice Changer su un Voice Changer: subito, senza esecuzione (vedi [Preset Voice Changer](#voice-changer-preset)).

Usa un output alla volta. `track_preset_out` può alimentare più tracce, ma finché ha un collegamento, un collegamento da un altro output
viene rifiutato con un messaggio (e viceversa): scollega prima l'altro output. Un workflow che ha già collegamenti su più output si apre
invariato, con un avviso, e la riga di stato resta rossa finché non ne rimane uno solo. Quando il JSON cambia tipo, i collegamenti
restano; la riga di stato indica quale output usare.

## Modalità Save {#save-mode}

Collega l'output `master_preset` di un Mixer o di un Voice Changer a `master_preset_in`, un output `track_N_preset` a `track_preset_in`,
oppure il suo output `preset` a `preset_in`. Su un Mixer, `preset` è il preset generale (tutte le tracce e il master); su un Voice
Changer è il preset Voice Changer (tutte le sue impostazioni, Speed, Pitch, Auto / Manual e Stereo Position compresi).

- **In tempo reale, senza esecuzione.** L'editor mostra quelle impostazioni, in **sola lettura**, esattamente come le scrive il comando
  **Save JSON** del Mixer stesso (nel suo pannello ⚙): regioni, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ e gli FX
  con cui suona il canale. Ogni modifica sul Mixer compare subito: un fader o un Pan mentre lo trascini, una regione disegnata o spostata,
  una banda dell'EQ, un FX aggiunto o regolato nel suo FX Loader, un preset caricato sul Mixer. Non serve alcun Queue Prompt, e il
  workflow non viene segnato come modificato.
- **Save** scrive in un file il JSON mostrato, solo quando ci fai clic. Se il browser ha una finestra di salvataggio (Chrome o Edge,
  con ComfyUI aperto come `localhost` o via https), scegli tu la cartella e il nome, e il browser chiede conferma prima di sostituire
  un file; se annulli, non viene scritto nulla. Il nome proposto è `nexustools_mixer_track_N_preset.json`,
  `nexustools_mixer_master_preset.json` o `nexustools_mixer_preset.json`; per un Voice Changer,
  `nexustools_voice_changer_preset.json` (il suo preset Voice Changer) o `nexustools_voice_changer_..._preset.json`. Gli altri browser
  scaricano il file nella loro cartella dei download, e così non sostituiscono mai un file.
- **Il tuo JSON resta da parte.** Copy funziona ancora; Replace, Clear, Template e Var non sono disponibili. Scollega la sorgente e
  l'editor torna a mostrare il JSON che aveva in modalità Load.
- Un workflow salvato si riapre in modalità Save e torna a seguire il Mixer.

### Collegamenti {#connections}

| Ammessi | Rifiutati, con un messaggio |
| --- | --- |
| una sola sorgente: `master_preset_in`, `track_preset_in`, `preset_in` **oppure** `preset_json` | una seconda sorgente mentre ce n'è già una collegata |
| `master_preset_in` / `track_preset_in` / `preset_in` dagli output dei preset di un Mixer o di un Voice Changer | qualsiasi altro nodo su questi input |
| `track_preset_out` verso più tracce (modalità Load) | un output mentre è collegata una sorgente, una sorgente mentre è collegato un output |

Nulla viene mai scollegato al posto tuo: un collegamento rifiutato semplicemente non viene creato. Un nodo che legge un Mixer non fornisce
alcun preset, quindi un loop attraverso un Mixer è impossibile.

### Limiti noti {#known-limits}

- **Subgraph**: una sorgente raggiunta attraverso il bordo di un subgraph non può essere letta. La riga di stato lo segnala in rosso,
  l'editor è vuoto e Save non è disponibile, così un testo vecchio non viene mai mostrato come quello attuale. Collega direttamente il
  Mixer.
- **Finestra di salvataggio**: Firefox, Safari, o ComfyUI aperto con il suo indirizzo IP via http non hanno la finestra di salvataggio,
  quindi il file viene scaricato.
- `master_preset_in`, `track_preset_in` e `preset_in` vengono letti solo dal browser: l'esecuzione non li usa mai, e un nodo in modalità
  Save non viene eseguito.

## Preset generale {#general-preset}

Il preset generale (`preset_kind` `nexustools_mixer`) è ciò che fornisce l'output `preset` di un Mixer; lo accettano l'input `preset`
di un Mixer e quello di un Voice Changer. Per le dieci tracce contiene tutte le impostazioni di sezione: regioni, Loop, Level, Pan,
Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ e la catena di effetti. Per il master: le sue regioni e la regione di riproduzione, Loop,
Level, timeline, EQ e FX.

Su un **Voice Changer**, la traccia 1 imposta New voice e la traccia 2 Original voice; le altre tracce non servono, ed Enabled, Mute e
Solo restano sempre on / off / off, qualunque cosa dica il preset. Un preset generale **non** contiene Speed, Pitch, Auto / Manual né
Stereo Position: su un Voice Changer restano come sono, e il Voice Changer lo segnala finché un preset generale è collegato. Un preset non
contiene mai audio, una voce, un modello, una conversione o un risultato.

Uso tipico: `preset` di un Mixer → `preset_in` → **Save** (un file `.json`); più tardi, il file → **Load** → `preset_out` → l'input
`preset` di un Mixer (o di un Voice Changer). Le sezioni del nodo che lo riceve vengono impostate all'esecuzione successiva (fino ad
allora mostrano "Set by the connected preset at the next run"). Dopo puoi modificarle liberamente: lo stesso preset non annulla mai le
tue modifiche, uno diverso le reimposta.

## Preset Voice Changer {#voice-changer-preset}

Il preset Voice Changer (`preset_kind` `nexustools_voice_changer`) contiene un Voice Changer intero: è ciò che fornisce il suo output
`preset`.

| Parte | Cosa contiene |
| --- | --- |
| `new_voice`, `original_voice` | regioni, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, catena di effetti, **Speed** e **Pitch** |
| `master` | regioni e regione di riproduzione, Loop, Level, FULL / TRIM / MERGE, EQ, catena di effetti, **Speed** e **Pitch** |
| `volume`, `stereo` | **Auto / Manual** e **Stereo Position** |

Non contiene mai: audio, una voce, il modello, una conversione o un risultato, Pause | Pass, le impostazioni di visualizzazione (colori,
altezze, sezioni compresse, LEVEL MATCH aperto o chiuso), né Enabled, Mute e Solo (sempre on / off / off su un Voice Changer). Un campo
mancante prende il valore predefinito. Un campo sconosciuto, uno Speed fuori da 0,5-2 o un Pitch fuori da -12/+12 semitoni viene
rifiutato con il motivo.

Uso tipico: `preset` di un Voice Changer → `preset_in` → **Save** (un file `.json`); più tardi, il file → **Load** → `preset_out` →
l'input `preset` di un altro Voice Changer. Le sue sezioni, Speed e Pitch, Auto / Manual e Stereo Position vengono **impostati subito**,
senza esecuzione e senza conversione. Dopo puoi modificarli liberamente: lo stesso preset non annulla mai le tue modifiche (anche dopo
aver salvato e riaperto il workflow), uno diverso le reimposta; **Reset All** torna allo Speed e al Pitch del preset. L'input proprio
di una sezione, `new_voice_preset` / `original_voice_preset` / `master_preset`, ha la precedenza per quella sezione.

Su un **Mixer**, un preset Voice Changer imposta la Track 1 (New voice), la Track 2 (Original voice) e il master. Speed, Pitch, Auto /
Manual e Stereo Position non vengono applicati, perché il Mixer non ha queste impostazioni, e il Mixer lo segnala.

## Pulsanti {#buttons}

- **Copy**: copia l'intero JSON negli appunti. Nient'altro cambia.
- **Replace**: sostituisce l'intero JSON con il testo degli appunti (mai aggiunto in coda o unito). Se il browser nega l'accesso agli
  appunti, un messaggio lo segnala e il JSON resta com'è: in quel caso incolla con Ctrl+V nell'editor.
- **Load**: sostituisce il JSON con un file `.json` locale, esattamente com'è scritto. Il file viene solo letto: nulla viene caricato
  sul server o salvato. In modalità Save questo pulsante è **Save** (vedi [Modalità Save](#save-mode)).
- **Clear**: svuota il JSON. L'output resta allora non disponibile finché non scrivi di nuovo un preset valido.
- **Template**: sostituisce il JSON con un preset di esempio con i valori predefiniti, nel formato attuale (schema 11), per l'output
  collegato:
  - solo `master_preset_out`: un preset Master (il master predefinito di un Mixer, tutti i campi);
  - solo `preset_out`: un preset generale (un Mixer predefinito, dieci tracce e il master), oppure un preset Voice Changer (un Voice
    Changer predefinito) quando alimenta un Voice Changer;
  - in tutti gli altri casi, anche senza nulla collegato: un preset Track.

  Con più output collegati non scrive nulla e lo segnala: scollega quelli che non ti servono.
- **Var**: mostra o nasconde il generatore (vedi [Var](#var)).

## Validazione {#validation}

Il testo viene verificato mentre scrivi, e dopo ogni pulsante, con le regole del Mixer stesso. La riga sotto i pulsanti indica:

- **Empty**: ancora niente da leggere (grigio).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset** o **Valid Voice Changer preset**
  (verde); rosso con "connect ..., not ..." finché è collegato solo un altro output.
- **Invalid JSON**: un errore di sintassi, con la sua posizione (rosso).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset**: JSON valido che però non è un preset di quel tipo, con il motivo (rosso). Per esempio un `preset_kind` sbagliato, un campo
  sconosciuto (un preset Master ha `regions`, o una sola `region` in quelli più vecchi, e niente Pan, Enabled, Mute o Solo), regioni
  sovrapposte o un Level fuori intervallo.

Finché il testo non è valido l'editor diventa rosso, ma resta modificabile. Anche un testo collegato non valido appare in rosso
nell'editor. L'esecuzione verifica di nuovo il testo: un testo vuoto o non valido ferma l'esecuzione con lo stesso motivo, e il nodo lo
mostra.

## Preset precedenti {#older-presets}

I preset Track, Master e generali di schemi precedenti (da 1 a 10) che il Mixer legge ancora vengono accettati ("schema N, read as
schema 11"), con le [regole del Mixer](#doc/nodes/NexusTools_Mixer#presets) per le impostazioni che mancavano (per esempio niente Pan: al
centro; niente EQ: disattivato). L'editor lascia il tuo testo esattamente com'è; solo l'output usa il formato attuale. Uno schema più
recente di 11 viene rifiutato. Un preset Voice Changer legge le sue sezioni allo stesso modo (dal suo `mixer_schema_version`).

## Var {#var}

Un piccolo modulo per le impostazioni di un preset **Track** (con qualsiasi altro tipo indica "Var builds Mixer Track presets only"):

- **Regions**: una riga per regione, **Start** ed **End** in secondi della sorgente, **×** per rimuoverla, **+ Region** per aggiungerne
  una. Il JSON le elenca in ordine di tempo; una riga che stai modificando resta al suo posto finché non riapri Var. Senza regioni
  suona l'intera traccia.
- **Loop**, **Enabled**, **Mute** e **Solo**: on / off (Mute e Solo decidono solo che cosa sente il master del Mixer).
- **Level**: in dB, da -60 a +12.
- **Pan**: da -1 (sinistra) a +1 (destra), passando per 0 (centro).
- **Timeline**: FULL, TRIM o MERGE.
- **EQ**: on / off, **Preamp** e le dieci bande da 31 Hz a 16 kHz, ciascuna da -12 a +12 dB (l'EQ grafico del Mixer).
- La catena di effetti (**FX chain**, `effects.fx_chain`) non si modifica qui: resta esattamente com'è scritta. Per costruire una
  catena di effetti usa un [FX Loader](#doc/nodes/NexusTools_FxLoader) e il Mixer.

Quando apri Var, legge i campi dal JSON (un editor vuoto dà i valori predefiniti; uno non valido mostra "Fix JSON or use Template
first"). Ogni modifica riscrive l'intero JSON, nello schema 11. Nulla viene corretto al posto tuo: regioni sovrapposte o un valore fuori
intervallo vengono scritti così come sono e mostrati in rosso. Il generatore è chiuso finché `preset_json` è collegato.

## Dimensioni del nodo {#node-size}

L'editor JSON riempie il nodo: rendi il nodo più alto o più largo e l'editor cresce, con i pulsanti e la riga di stato sotto. Un JSON
lungo scorre con la barra di scorrimento a destra dell'editor o con la rotellina del mouse sopra l'editor; la rotellina allora fa
scorrere il JSON invece di zoomare il canvas (Ctrl + rotellina zooma comunque). Un aggiornamento in tempo reale in modalità Save
conserva la tua posizione nel testo e la tua selezione. Il nodo ha una dimensione minima, la sua dimensione viene salvata con il
workflow, e né un JSON lungo né il testo in tempo reale della modalità Save lo ridimensionano. Aprire Var aggiunge le sue righe sotto i
pulsanti e allunga il nodo di altrettanto; chiuderlo restituisce quell'altezza.
