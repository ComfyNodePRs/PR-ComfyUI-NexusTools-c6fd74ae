# Mixer - NexusTools {#mixer-nexustools}

Mixa fino a dieci tracce audio in un unico risultato stereo, come un piccolo banco di missaggio dentro ComfyUI.

Usalo per regolare Level e Pan di ogni traccia, mettere le tracce in mute o in solo, tenere solo alcune parti con le regioni, modellare il suono con un EQ grafico e una catena di effetti, e ascoltare in tempo reale prima di eseguire. Preset, meter e Pause sono integrati. Il Mixer non normalizza né limita mai l'audio: i livelli che imposti sono i livelli che ottieni.

## Disposizione {#layout}

Il titolo di ogni canale del Mixer ne indica il nome e, quando sono noti, un simbolo per i suoi canali audio e la sua frequenza di
campionamento, per esempio **Track 1 · 48 kHz** (il Master è sempre stereo, alla frequenza dell'impostazione
[Mixer Sample Rate](#sample-rate)). La riga sotto ogni forma d'onda mostra **Start** e **End** della regione selezionata (scrivi un
valore e premi Invio per applicarlo), l'audio (per esempio **Mono · 48 kHz · Src: 31.00 s**) e la durata che risulta dalla sua
modalità FULL / TRIM / MERGE (per esempio **TRIM: 12.00 s**). Il contatore nella riga dei pulsanti è la posizione della testina di
riproduzione.

![Il Mixer: la riga Pause | Pass, il canale Master e due tracce con forme d'onda, regioni, fader e meter](asset/help/nodes/nexustools_mixer_01_main.webp)

Dall'alto: i socket del nodo, **Pause | Pass**, la riga con [Collapse All](#collapse), [Reset All](#reset-all), la riga di stato e **Continue**, il canale
**Master** (il bus, separato dalle tracce), poi da **Track 1** a **Track 10**.

Ogni canale ha il suo titolo; i pulsanti **Play**, **Loop** (l'icona di ripetizione), **Loop to Master** (su una traccia: l'icona di ripetizione tra due barre), **Clear** (l'icona della gomma), **EQ**, **FX** e
**FULL | TRIM | MERGE** (una traccia ha anche **M**, **S** e il suo interruttore on / off); la forma d'onda, con alla sua destra un
fader verticale **Level** e un meter (e, per una traccia, il controllo [Pan](#pan) sotto il fader **Level**); e, quando sono aperte, le
aree EQ e FX sotto la forma d'onda.

| Socket | Cosa sono |
| --- | --- |
| `track_1` ... `track_10` (input) | L'audio di ogni traccia. |
| `master`, `track_1` ... `track_10` (output) | Il mix stereo, e ogni traccia così come la sente il Mixer (vedi [Tracce](#tracks)). |
| `preset` (input e output) | Un preset completo del Mixer (vedi [Preset](#presets)). |
| `master_preset`, `track_N_preset` (input e output) | Il preset di un solo canale del Mixer. |
| Input **FX**: `track_1_fx` ... `track_10_fx`, `master_fx` | L'[FX Loader](#doc/nodes/NexusTools_FxLoader) di ogni canale (vedi [EQ e FX](#eq-and-fx)). |
| Output **VU**: `track_1_vu` ... `track_10_vu`, `master_vu` | Il meter di ogni canale, per un [VU Meter](#doc/nodes/NexusTools_VUMeter) (vedi [Output VU](#vu-outputs)). |

I socket audio e l'input e l'output **preset** completi sono le righe di socket proprie del nodo, in alto. L'input **FX** di ogni canale
si trova all'estremità sinistra della sua riga di pulsanti e il suo output **VU** all'estremità destra, con le etichette **FX** e
**VU**. Sul canvas classico, il socket del preset di ogni canale (**master_preset**, **track_N_preset**) si trova sulla riga del titolo
di quel canale; con Nodes 2.0 i socket dei preset restano nell'elenco dei socket del nodo: prima i socket audio e il preset completo, poi
i preset dei canali.

## Tracce {#tracks}

- **track_1** è presente fin dall'inizio. Collegandolo compare **track_2**, collegando quest'ultimo compare **track_3**, e così via fino
  a **track_10**. Una traccia collegata resta sempre visibile, insieme a tutte le tracce che la precedono, e rimuovere un collegamento non
  sposta mai un'altra traccia: track_3 resta Track 3. Una traccia visibile senza audio collegato mostra solo il titolo e i socket. Tutte
  e dieci le tracce funzionano allo stesso modo; con molte tracce il nodo è semplicemente più alto.
- Gli output da **track_1** a **track_10** restituiscono ogni traccia così come la sente il Mixer: al suo Level, in silenzio fuori dalle
  sue regioni, sulla sua timeline **FULL / TRIM / MERGE**, attraverso il suo EQ e i suoi FX (e il suo Pan, per una traccia stereo), e
  tutto in silenzio quando la traccia è spenta. Ognuno conserva i propri canali audio (una traccia mono resta mono) e le proprie clip,
  alla frequenza dell'impostazione [Mixer Sample Rate](#sample-rate). L'output di una traccia senza audio collegato è un silenzio lungo
  quanto il **master**, con le clip e i canali audio del master: un nodo che lo legge viene eseguito comunque, e nulla di esso arriva al
  master.
- **master** è sempre presente ed è sempre **stereo**. Ogni traccia attiva vi entra così come esce (Level, regioni, la sua
  FULL / TRIM / MERGE, EQ, FX, Pan): una traccia **mono** collocata secondo il suo [Pan](#pan) (al centro suona sui due lati circa 3 dB
  più bassa, così il volume percepito resta quello di prima), una traccia **stereo** così com'è. Le tracce vengono sommate a partire
  dall'inizio (una traccia più corta viene completata con silenzio), poi vengono applicati la timeline del Master
  (**FULL / TRIM / MERGE**), l'EQ e gli FX del Master e il **Master Level**. Il mix **non viene normalizzato, né limitato, né tagliato**:
  le tracce forti possono superare il fondo scala.
- Ogni traccia deve essere mono o stereo e avere lo stesso numero di clip: altrimenti il Mixer indica quale traccia è diversa. Le
  frequenze di campionamento delle tracce possono essere diverse ([Frequenza di campionamento](#sample-rate)).

## Frequenza di campionamento {#sample-rate}

Ogni Mixer lavora a una sola frequenza di campionamento: l'impostazione **Mixer Sample Rate** delle impostazioni di NexusTools
(**NexusTools > Audio**: 44,1 kHz, **48 kHz** come valore predefinito, oppure 96 kHz). Una traccia a un'altra frequenza viene convertita
automaticamente quando entra nel Mixer, prima di Level, regioni, EQ e FX, così tracce a frequenze diverse si mixano insieme. Gli output
**track_N** e **master** sono alla frequenza della Mixer Sample Rate. I nodi prima del Mixer, come Load Audio, conservano il loro audio
alla sua frequenza d'origine.

- In tempo reale è il browser a convertire le tracce; un'esecuzione usa un convertitore di alta qualità. Entrambi conservano il timing e
  l'intonazione di ogni traccia; possono differire solo gli ultimi bit dei campioni.
- Cambiare l'impostazione ferma la riproduzione del Mixer; il Play e l'esecuzione successivi usano la nuova frequenza. Un Mixer in
  attesa di Continue conserva l'audio della sua esecuzione: dopo un cambio di frequenza, riesegui il workflow.
- 96 kHz usa più CPU e memoria, in tempo reale e nelle esecuzioni.
- È una tua impostazione, non del workflow: non viene mai salvata in un workflow o in un preset. Un workflow aperto da qualcuno che ha
  l'impostazione a 96 kHz viene eseguito a 96 kHz sul suo computer.
- Il titolo di una traccia mostra la frequenza propria della sua sorgente; quello del Master mostra la Mixer Sample Rate.

## Forme d'onda {#waveforms}

La forma d'onda di una traccia compare prima di qualsiasi esecuzione quando il suo audio è davvero noto:

- da un nodo **Load Audio - NexusTools** che legge un file, la forma d'onda è ciò che il nodo restituisce: le sue regioni con la sua
  FULL / TRIM / MERGE, oppure l'unica regione definita da `start_seconds` / `duration_seconds` quando i loro valori sono noti (uno Start
  Seconds, un Duration Seconds o un Float costante);
- da un altro nodo che carica un file, come il Load Audio di base, l'intero file.

Cambiare quel file, quella selezione o quel valore la aggiorna. L'audio calcolato da altri nodi, o un valore di timing calcolato da un
altro nodo, è noto solo dopo l'esecuzione del workflow: la sua forma d'onda compare dopo l'esecuzione. Dopo un'esecuzione, ogni traccia
mostra l'audio che ha davvero ricevuto, a patto che la sua sorgente sia quella di quell'esecuzione (per un Load Audio: lo stesso file,
le stesse regioni, la stessa modalità e gli stessi input di timing; una modifica a monte del nodo che calcola un valore di timing non si
vede prima dell'esecuzione successiva). Mentre il Mixer è in attesa in Pause, mostra l'audio dell'esecuzione in pausa. Dopo un
ricaricamento della pagina, le forme d'onda dell'ultima esecuzione ricompaiono finché ComfyUI conserva i file temporanei
dell'esecuzione.

**Last Run**: quando metti in coda un Run che porta nuovo audio al Mixer (il Mixer viene eseguito, oppure lo è un nodo prima di lui,
come il Generate di un Voice Changer o un nodo che si mette in pausa prima del Mixer), ogni traccia che mostra l'audio di un'esecuzione
viene attenuata e contrassegnata **Last Run** (anche il Master, finché mixa una traccia del genere), finché il Mixer stesso non riceve
l'audio di quel Run. È l'audio dell'esecuzione precedente, conservato come riferimento; una traccia che mostra la sua sorgente nota non
viene mai contrassegnata. Un Run che non arriva al Mixer (si mette in pausa prima, o fallisce) lascia il contrassegno.

Il **Master** è un **monitor in tempo reale** del mix: riproduce le tracce visibili, mixate nel browser con le stesse regole
dell'esecuzione (Level, regioni, FULL / TRIM / MERGE, EQ, FX e Pan di ogni traccia, mono verso stereo, completamento con silenzio,
somma, poi FULL / TRIM / MERGE, EQ, FX e Level del Master; mai normalizzato o limitato). Muovi un fader o cambia una regione mentre il
Master suona: lo senti subito, e la riproduzione continua dallo stesso punto della musica. Non si ricarica nulla e non serve
un'esecuzione. La sua forma d'onda è quel mix prima della FULL / TRIM / MERGE del Master, disegnato in scala (l'altezza piena è il fondo
scala) al Master Level; viene ridisegnata un attimo dopo una modifica, senza interrompere il suono. Il monitor richiede tracce mono o
stereo: altrimenti il Master indica il motivo e non riproduce nulla, e l'esecuzione rifiuta il mix. Il monitor serve ad ascoltare e a
guardare: gli output provengono sempre dall'esecuzione, e le corrispondono.

Se un'esecuzione fallisce nel Mixer, la riga di stato (sotto Pause | Pass) mostra **Last run failed** con il motivo; i canali conservano
ciò che mostravano prima.

Il mouse su una forma d'onda:

- Un **clic** ferma un canale in riproduzione nel punto in cui si trova. Su un canale fermo, riproduce fino alla fine dell'audio (con
  **Loop**, l'intera forma d'onda in ciclo continuo): dalla testina quando non c'è nessuna regione o quando la testina è già in una
  regione; altrimenti dall'inizio della regione su cui hai fatto clic, o della prima. Il clic agisce un quinto di secondo dopo, così un
  doppio clic non avvia la riproduzione.
- La testina si sposta solo con il suo **triangolo**: trascinalo e la linea lo segue, e senti l'audio nei punti in cui passa. Il punto
  in cui lo rilasci diventa la nuova posizione della testina; un canale in riproduzione continua a suonare da lì.
- Un movimento di oltre **5 pixel** è un trascinamento, non un clic: su uno spazio vuoto disegna una regione, dentro una regione la
  sposta, su un bordo la ridimensiona. Ogni canale, **Master** compreso, può avere tutte le regioni che vuoi. Una regione che disegni,
  sposti o ridimensioni si ferma contro le sue vicine: le regioni non si sovrappongono mai e non vengono mai unite (due regioni possono
  toccarsi).
- Premere su una regione la **seleziona** (diventa un po' più luminosa); **Delete** o **Backspace** la rimuove (il tasto arriva solo
  alla forma d'onda, mai al nodo).
- Un **doppio clic** non fa nulla: non rimuove regioni, non sposta nulla, e nessuno dei suoi due clic avvia o ferma la riproduzione.
- Il pulsante **Clear** (la gomma) rimuove tutte le regioni del suo canale, e nient'altro: le regioni degli altri canali, la testina, la
  riproduzione, Loop, FULL / TRIM / MERGE, Level e l'interruttore restano com'erano.

Il pulsante **Play** è diverso da un clic: riproduce l'output del canale nella sua modalità. In **FULL**, Play riproduce dalla testina
fino alla fine, qualunque siano le regioni, e **Loop** ripete l'intera timeline. In **TRIM** o **MERGE**, Play riproduce dall'**inizio
della prima regione alla fine dell'ultima**, ovunque si trovi la testina: una volta, o in ciclo continuo con **Loop**. Una traccia
riproduce **il suo output**: in FULL e TRIM gli spazi tra le sue regioni restano in silenzio, in MERGE le sue regioni si susseguono
senza spazi (vedi [Timeline della traccia](#track-timeline-full-trim-merge)). Premere di nuovo Play mette in pausa. Suona un solo canale
alla volta: Play su un canale qualsiasi, Master compreso, ferma tutti gli altri (anche uno in loop, che non riparte).

**Le regioni di una traccia sono le parti in cui la traccia è attiva.** **Senza regioni**, l'intera traccia è attiva. Con **una o più
regioni**, si sentono solo le parti al loro interno: fuori da ogni regione la traccia è in silenzio (nel suo output, nel Master e quando
riproduci la traccia), e gli spazi tra le regioni restano spazi. Al loro interno la traccia suona dove si trova: nulla viene spostato
all'inizio, accorciato o unito. Rimuovendo tutte le regioni torna l'intera traccia. I bordi delle regioni si agganciano al campione più
vicino, come in Load Audio. Le regioni del **Master** agiscono sul mix (vedi [Timeline del Master](#master-timeline-full-trim-merge)).

## Timeline della traccia: FULL / TRIM / MERGE {#track-timeline-full-trim-merge}

Ogni traccia ha il suo **FULL | TRIM | MERGE** (FULL per una nuova traccia). Determina l'**output** di quella traccia: ciò che
restituisce **track_N**, ciò che la traccia riproduce e ciò che porta al Master. La sua forma d'onda non cambia: resta la **sorgente**,
dove disegni e modifichi le regioni. Per esempio, con regioni a 8-12 s, 20-26 s e 40-43 s:

- **FULL**: le regioni restano dove sono sulla timeline della sorgente, in silenzio fuori da esse (l'output ha la durata della sorgente).
- **TRIM**: viene tolto solo il tempo prima della prima regione e dopo l'ultima. L'output è il tratto da 8 a 43 s della sorgente, a
  partire da 0: lungo 35 s, con i silenzi da 12 a 20 s e da 26 a 40 s ancora presenti.
- **MERGE**: le regioni una dopo l'altra, nel loro ordine nella sorgente, senza spazi: 4 + 6 + 3 = 13 s.

Senza regioni, TRIM e MERGE equivalgono a FULL. Una traccia in TRIM o MERGE le cui regioni non contengono alcun campione ferma
l'esecuzione con un messaggio chiaro.

TRIM e MERGE spostano quella traccia rispetto alle altre: nell'esempio, MERGE porta gli 8 s della sorgente a 0 s. È proprio questo il
montaggio: nulla riallinea le tracce. Mentre una traccia suona, la sua testina mostra il punto della **sorgente** che sta riproducendo:
in MERGE salta dalla fine di una regione all'inizio della successiva. Un clic in una regione fa partire da quella regione (in MERGE,
dalla sua posizione nell'output unito). Se cambi la modalità di una traccia mentre il Master suona, la traccia resta nello stesso punto
della sua sorgente (un punto che MERGE elimina passa alla regione successiva; se non ne resta nessuna, la traccia è in silenzio da lì in
poi), e il Master continua.

## Stessa sorgente su più tracce {#same-source-on-several-tracks}

Lo stesso identico output audio non può alimentare due tracce: il nuovo collegamento viene rifiutato, il primo resta, e il Mixer indica
quale traccia lo ha già. Conta solo lo stesso identico output (un Reroute in mezzo non cambia nulla): un altro output dello stesso nodo,
o un altro loader dello stesso file, è una sorgente diversa e viene accettato.

## Interruttore della traccia {#track-switch}

Il piccolo interruttore all'estremità destra dei pulsanti di ogni traccia è **verde** quando la traccia è accesa e **rosso** quando è
spenta. Una traccia spenta è in silenzio: esce dal Master (lo senti subito, anche mentre il Master suona), il suo output **track_N** è un
silenzio con la stessa durata, frequenza di campionamento, canali audio e clip (e con la durata data dalla sua FULL / TRIM / MERGE), e
anche la riproduzione della traccia sul suo canale del Mixer è muta. Non conta per la FULL, la TRIM o la MERGE del Master. Non si perde
nulla: la forma d'onda, le regioni, il Level e il preset restano come sono, e riaccendendo la traccia torna tutto. Un Run con tutte le
tracce collegate spente si ferma con un messaggio chiaro, e lo stesso vale per un Run senza alcuna traccia collegata.

## Mute e Solo {#mute-and-solo}

**M** (Mute) e **S** (Solo), tra i pulsanti di ogni traccia, decidono solo cosa sente il **Master**. L'output **track_N** della traccia
e la riproduzione sul suo canale non cambiano mai con questi pulsanti (per quello c'è l'interruttore della traccia).

- **Mute**: la traccia viene esclusa dal Master.
- **Solo**: appena una traccia **accesa** è in solo, il Master sente solo le tracce in solo. Più tracce in solo si sentono insieme.
- Mute ha la precedenza: una traccia in solo che è anche in mute resta muta, e le altre tracce restano escluse. Il Master allora è in
  silenzio; non torna a sentire le altre tracce.
- Il Solo su una traccia spenta, o senza audio collegato, non esclude nulla.

Entrambi si sentono subito, anche mentre il Master suona, e la forma d'onda del Master li segue. Non cambiano mai la durata **FULL** del
Master (la traccia accesa più lunga), quindi la testina e le regioni del Master restano dove sono. In **TRIM** e **MERGE** senza regioni
del Master, solo le tracce che il Master sente decidono le parti mantenute. Quando il Master non sente nessuna traccia, è un silenzio
per tutta la durata FULL, in ogni modalità.

## Timeline del Master: FULL / TRIM / MERGE {#master-timeline-full-trim-merge}

**FULL | TRIM | MERGE** tra i pulsanti del Master sceglie la timeline del Master (FULL per un nuovo Mixer), indipendentemente da quelle
delle tracce. Lavora sulle tracce **così come escono** dalla loro FULL / TRIM / MERGE: una traccia in MERGE conta da 0 alla fine del suo
output unito, mai ai tempi della sua sorgente. La forma d'onda del Master mostra sempre tutto quel **mix**, da 0 alla fine dell'output di
traccia **attiva** più lungo, qualunque sia la modalità.

Il Master può avere **regioni** proprie, disegnate sulla sua forma d'onda. Seguono le stesse regole di quelle di una traccia, ma sul mix:

- **FULL**: tutto il mix, in silenzio fuori dalle regioni del Master.
- **TRIM**: dall'inizio della prima regione del Master alla fine dell'ultima, a partire da 0; gli spazi tra le regioni restano in
  silenzio.
- **MERGE**: solo le regioni del Master, una dopo l'altra (due regioni che si toccano formano un solo pezzo).

Una regione del Master che va oltre la fine del mix viene tagliata lì. In TRIM o MERGE, delle regioni che non contengono nulla del mix
fermano l'esecuzione indicando il motivo (lo mostra anche il Master).

**Senza regioni del Master**, TRIM e MERGE conservano ciò che le tracce rendono **attivo**: una traccia è attiva dentro le sue regioni,
oppure per tutta la durata se non ha regioni; le tracce spente non contano mai.

- **FULL**: il Master va da 0 alla fine dell'output di traccia **attiva** più lungo. Le regioni delle tracce si limitano a mettere in
  silenzio: non lo accorciano.
- **TRIM**: viene tolto solo il tempo inutilizzato all'inizio e alla fine. Il Master va dal primo all'ultimo istante in cui è attiva una
  qualsiasi traccia che sente (Mute / Solo), e lì parte da 0. Il silenzio tra le parti attive viene **conservato**.
- **MERGE**: vengono conservate solo le parti attive, **una dopo l'altra**: gli spazi di silenzio in cui nessuna delle tracce che sente
  è attiva vengono **rimossi**. Le parti di più tracce che si sovrappongono o si toccano contano come una sola parte (nulla viene
  riprodotto due volte).

Un esempio, con entrambe le tracce in FULL: Track 1 con regioni a 5-10 s e 20-25 s, Track 2 con regioni a 8-15 s e 30-35 s. Insieme
sono attive da 5 a 15 s, da 20 a 25 s e da 30 a 35 s.

- FULL: le tracce intere, da 0.
- TRIM: da 5 a 35 s, 30 s in tutto; i silenzi da 15 a 20 s e da 25 a 30 s sono ancora presenti.
- MERGE: 5-15 s, poi 20-25 s, poi 30-35 s, uno dopo l'altro: 20 s in tutto. Il tratto 0-10 s del Master è il 5-15 s della musica, il
  tratto 10-15 s del Master è il 20-25 s, il tratto 15-20 s del Master è il 30-35 s.

Le stesse tracce con Track 1 in **MERGE** (10 s: il suo 5-10 s, poi il suo 20-25 s) e Track 2 in **TRIM** (il suo tratto da 8 a 35 s:
27 s, attivo a 0-7 s e 22-27 s): il Master in FULL dura 27 s (non 40); anche in TRIM dura 27 s (qualcosa è attivo da 0 a 27 s); in MERGE
conserva 0-10 s e 22-27 s: 15 s.

La modalità e le regioni del Master cambiano allo stesso modo ciò che senti, la durata del Master e l'output **master** della prossima
esecuzione; gli output **track_N** seguono la propria traccia, mai la modalità o le regioni del Master. Ogni EQ, catena di effetti e
Level viene applicato una sola volta. Mentre il Master suona, la testina di ogni traccia segue il punto della sorgente che viene
riprodotto, e salta dove la MERGE del Master o la TRIM / MERGE della traccia lascia fuori qualcosa.

La forma d'onda, le regioni e la testina del Master stanno sul mix: cambiare la modalità del Master non ne sposta nessuna. Una modifica
a una traccia che sposta il mix (una regione disegnata, spostata, ridimensionata o rimossa, una traccia accesa o spenta, un'altra
sorgente, la FULL / TRIM / MERGE della traccia) lascia le regioni del Master dove sono sul mix: dopo una modifica del genere,
controllale. Un Master in riproduzione continua dallo stesso punto della musica (un punto non più conservato passa all'inizio della parte
conservata successiva; dopo l'ultima, la riproduzione si ferma alla fine). Quando si è spostata la timeline di una sola traccia (la sua
modalità, l'inizio della TRIM o una regione in MERGE diventata più lunga o più corta), il Master segue l'audio di **quella traccia**. Loop
resta com'è.

**I workflow e i preset salvati prima delle regioni del Master** (schema 10 e precedenti) possono contenere una regione del Master che
sceglieva soltanto cosa riproduceva Play. Resta esattamente questo, una **regione di riproduzione**, disegnata tenue sulla forma d'onda
del Master: Play e Loop la riproducono, e l'output **master** è lo stesso di prima. Disegnando una regione del Master la sostituisci con
regioni del nuovo tipo; **Clear** la rimuove.

## Master Duration {#master-duration}

Il menu **Duration**, alla fine della riga Speed e Pitch del Master, sceglie cosa fissa la durata del mix:

- **Auto (Longest)** (predefinito): la traccia attiva più lunga, come descritto sopra.
- Da **Track 1** a **Track 10**: il mix dura esattamente quanto quella traccia come entra nel mix: la sua Speed, il suo FULL / TRIM /
  MERGE e, quando uno dei suoi effetti ha **Extend Duration** attivo, la coda concessa ai suoi effetti. Le tracce più lunghe vengono
  tagliate lì, quelle più corte completate con silenzio.

Esempio: Track 1 una voce di 10 s, Track 2 un effetto sonoro di 40 s, Track 3 una musica di 25 s, **Duration** su **Track 1**: il mix
dura 10 s; l'effetto e la musica si sentono solo in quei 10 s e si fermano lì.

Si possono scegliere solo tracce con audio collegato che non usano Loop to Master (solo queste compaiono nel menu, con il loro numero). Mute, Solo e l'interruttore
della traccia non la cambiano mai. Se la traccia scelta perde il suo audio, il menu torna su **Auto (Longest)**. La traccia scelta non può
attivare Loop to Master (il messaggio dice perché); un preset che imposta entrambi disattiva il loop.

Le tracce stesse non vengono mai tagliate: forme d'onda, regioni, impostazioni, riproduzione propria e uscite **track_N** restano
complete. Forma d'onda, riproduzione, testina e uscita **master** del Master usano la nuova durata. Le regioni del Master mantengono i
loro valori: si usa la loro parte dentro il mix e tornano intere quando il mix si allunga. In TRIM o MERGE, le regioni del Master
interamente dopo la fine non contengono nulla e fermano il run con il motivo (in FULL il mix lì è silenzioso). FULL / TRIM / MERGE,
Volume Envelope, EQ, FX (con la loro Extend Duration), Speed e Pitch del Master vengono dopo: la Speed del Master e una coda Extend
possono ancora cambiare la durata finale.

La scelta viene salvata con il workflow e viaggia nei preset Mixer e Master (un preset senza: **Auto (Longest)**); Reset All la riporta
su Auto.

## Level {#level}

Il fader verticale a destra di ogni forma d'onda imposta il **Level** del canale in dB, da -60.0 a +12.0 dB a passi di 0,1 dB (0.0 dB
come valore predefinito). Il campo sotto il fader mostra il valore e accetta un valore scritto a mano; un valore fuori dall'intervallo
viene riportato al suo interno. Un doppio clic sul fader lo riporta a 0.0 dB.

Il Level è una semplice variazione di volume. -60 dB è molto basso, ma non è silenzio; +12 dB è quattro volte l'ampiezza e può superare
il fondo scala (nulla lo limita). Il Level di una **traccia** cambia l'output di quella traccia e il suo contributo al master; il Level
del **Master** cambia solo l'output master. Una modifica di Level si sente subito, senza eseguire il workflow, anche mentre il Master
suona. Il Level viene salvato con il workflow e viaggia nei preset; Continue usa i Level e le regioni così come sono quando lo premi.

## Pan {#pan}

Ogni traccia ha un cursore **Pan** sotto il campo del Level: da -1.00 (sinistra) passando per 0 (centro, la tacca) fino a +1.00
(destra), a passi di 0,01. Il valore è nel suo tooltip; un doppio clic lo riporta al centro. Il Master non ha Pan.

- Una traccia **stereo** viene spostata nel panorama già nel suo output **track_N**, poi entra nel master così com'è. Al centro non
  cambia nulla.
- Una traccia **mono** conserva il suo unico canale in **track_N**: il suo Pan decide solo dove si colloca nel master (al centro suona
  sui due lati con lo stesso volume).

Il Pan si sente subito, anche mentre il Master suona, e l'esecuzione applica lo stesso panning del browser. Agisce dopo l'EQ e gli FX
della traccia. Il Pan viene salvato con il workflow e viaggia nei preset di traccia.

## Speed e Pitch {#speed-and-pitch}

Ogni canale, Master compreso, ha una riga **Speed** e **Pitch** sotto la riga di informazioni, con gli stessi controlli,
intervalli ed elaborazione del Voice Changer. Ciascuno è un cursore con il suo campo; un doppio clic sul cursore lo riporta al valore
predefinito. Mentre un canale suona, ogni modifica si sente subito, già mentre trascini.

- **Speed**: da 0.50× a 2.00× a passi di 0.01, **1.00×** come valore predefinito. Più veloce o più lento, con l'intonazione invariata.
- **Pitch**: da -12 a +12 semitoni a passi di 0.1, **0** come valore predefinito. Più acuto o più grave, con la durata invariata. Le
  formanti (le risonanze che danno a una voce il suo carattere) si spostano con l'intonazione, quindi cambia anche il carattere della
  voce.

Un valore scritto fuori dal suo intervallo viene rifiutato (il campo diventa rosso): nulla viene mai riportato d'ufficio entro i limiti.

Speed e Pitch **di una traccia** agiscono **prima di tutto sull'intera sorgente**; poi vengono Level, regioni, FULL / TRIM / MERGE, EQ,
FX e Pan. La forma d'onda mostra quella sorgente modificata (la sua durata divisa per Speed) con le regioni nel punto in cui vi cadono; i
campi **Start** / **End**, la riga di informazioni e la testina sono in quel tempo. Le regioni sono salvate nei secondi propri della
sorgente: riportando Speed a 1.00× ritrovi esattamente gli stessi confini. Mentre trascini lo Speed di una traccia lo senti subito;
forma d'onda, regioni e posizione si aggiornano quando rilasci il cursore.

Speed e Pitch **del Master** agiscono sul mix dopo la sua FULL / TRIM / MERGE e le sue regioni, prima dei suoi EQ, FX e Level: tutto il
mix più veloce o più lento, più acuto o più grave. La forma d'onda e le regioni restano quelle del mix; i loro tempi sono mostrati divisi
per lo Speed del Master, e le regioni sono salvate nel tempo proprio del mix (a 1.00× ritrovi gli stessi confini). L'output proprio di
una traccia non ha mai lo Speed né il Pitch del Master. Sul Master, una traccia suona al suo Speed moltiplicato per quello del Master: da
0.25× a 4.00× in tutto, sempre consentito.

La riproduzione in tempo reale e l'esecuzione usano lo stesso metodo, ma non gli stessi campioni: suonano simili, non identiche. In tempo
reale, a una velocità combinata superiore a 1×, si perdono le frequenze più alte (sopra 12 kHz a 2×, sopra 6 kHz a 4×, a 48 kHz);
l'esecuzione le conserva. In tempo reale, Speed e Pitch aggiungono da 40 a 200 ms tra Play e il suono; la testina segue ciò che senti. A
1.00× e 0 su tutti i canali, il Mixer suona esattamente come senza questi controlli, e i workflow e i preset salvati prima della loro
introduzione suonano esattamente come prima. Speed e Pitch vengono salvati con il workflow, viaggiano nei preset e vengono usati da
Continue.

## Loop to Master {#loop-to-master}

Ogni traccia ha un pulsante **Loop to Master** a destra di **Loop** (l'icona di ripetizione tra due barre). I due sono
indipendenti e possono essere attivi insieme:

- **Loop** (il loop di riproduzione) ripete solo ciò che stai ascoltando; l'esecuzione non cambia.
- **Loop to Master** cambia la traccia stessa: la sua regione viene ripetuta fino alla fine del Master, nell'ascolto e nell'esecuzione
  (anche la sua uscita di traccia). Usi tipici: un'ambientazione, un tappeto musicale, un motore o una macchina, una folla, qualsiasi
  suono ripetitivo.

**Il pannello.** Il pulsante apre o chiude il pannello **Loop to Master** della traccia, sotto Speed e Pitch, separato da una linea come
l'editor dell'inviluppo di volume. Mostrare il pannello e attivare il loop sono cose distinte: il pulsante **Power** del pannello lo
attiva o lo disattiva, il suo **Reset** (la gomma) riporta Start Offset e Phase Offset a 0 s e Crossfade a 10 ms (lo stato attivo, la
regione e il resto della traccia restano), il suo **Close** nasconde il pannello e lascia il loop com'è. La primissima volta che apri il
pannello di una traccia che può andare in loop, il loop si attiva; dopo, aprire o chiudere il pannello non lo cambia mai. A pannello
chiuso, il pulsante mostra un punto colorato finché il loop è attivo. Puoi tenere aperti più pannelli insieme, accanto agli editor
dell'inviluppo di volume.

Ogni impostazione ha un cursore e un campo. Trascina il cursore (il valore si applica quando lo rilasci: un solo passo di annullamento)
oppure digita un valore: Invio lo applica, Esc ripristina il campo, Su / Giù lo spostano di un passo (dieci con Maiusc).

**Che cosa serve.** L'audio della traccia, la modalità **TRIM** ed **esattamente una regione**: è quella regione a ripetersi. FULL,
MERGE, TRIM senza regioni o con più regioni vengono rifiutati: *Loop to Master requires TRIM mode with exactly one region.* Serve anche
un'altra traccia attiva che non sia in loop per stabilire la durata: *Loop to Master requires at least one non-looping track to define
the Master duration.* Se un loop attivo diventa impossibile (un'altra modalità, una regione aggiunta o rimossa, l'ultima altra traccia
disattivata o scollegata), si disattiva e ne spiega il motivo. Le tue regioni non vengono mai modificate e i suoi valori restano per la
prossima volta. Disattivarlo è sempre possibile.

**La durata del Master** che riempie è quella della traccia attiva più lunga che non è in loop, così come entra nel mix: con il suo
Speed, il suo FULL / TRIM / MERGE e, quando uno dei suoi effetti ha **Extend Duration** attivo, tutta la coda lasciata ai suoi effetti
per spegnersi. Mute e Solo non la cambiano mai, e una traccia in loop non la stabilisce mai. L'ascolto, la forma d'onda del Master e
l'esecuzione usano la stessa durata. Le regioni, il FULL / TRIM / MERGE e lo Speed / Pitch del Master vengono dopo, come per qualsiasi
traccia.

Quando il menu **Duration** del Master indica una traccia, la durata del Master è quella di questa traccia (vedi Master Duration).

- **Start Offset** (secondi, 0 di default): dove iniziano le ripetizioni sul tempo del Master; prima, la traccia è in silenzio. Il suo
  cursore va da 0 alla durata del Master; un valore più lungo viene riportato a essa.
- **Phase Offset** (secondi, 0 di default): dove inizia la prima ripetizione all'interno della regione. Con 1 s, suona da 1 s dentro la
  regione fino alla sua fine, poi riparte dall'inizio. Non aggiunge silenzio. Si misura sulla regione così come suona allo Speed della
  traccia. Il suo cursore copre una ripetizione; un valore più lungo si può digitare e viene conservato: ricomincia da capo, e la nota
  accanto al campo indica la posizione usata.
- **Crossfade** (millisecondi, 10 di default, da 0 a 100): la fine di ogni ripetizione si dissolve nell'inizio della successiva, così
  le giunzioni non fanno clic; con 0 si susseguono una dopo l'altra. La dissolvenza sovrappone le due ripetizioni, quindi ognuna inizia
  altrettanto prima. Vale al massimo metà della regione (la nota indica allora il valore usato).

L'ultima ripetizione viene tagliata esattamente alla fine del Master: un loop di 3 s in un Master di 14 s suona quattro ripetizioni
intere e 2 s della quinta.

Lo **Speed e il Pitch** della traccia si applicano prima alla regione; questa si ripete così come suona allora. Il suo **inviluppo di
volume** si ripete con la regione: ogni ripetizione riceve la parte di curva che le corrisponde (in Pre-FX come in Post-FX), e a una
giunzione le due parti si fondono come il suono. Il suo **EQ e i suoi FX** elaborano una sola volta l'intera traccia ripetuta, senza
ripartire a ogni giunzione: eco, riverberi, modulazioni e trasmissioni radio proseguono da una ripetizione all'altra, e un rumore aggiunto
come Static suona dallo Start Offset fino alla fine, compreso il silenzio dentro la regione. Ciò che gli effetti della traccia fanno
ancora risuonare alla fine del Master si spegne in 10 ms; gli effetti del Master mantengono il loro Extend Duration.

La forma d'onda della traccia resta il suo audio originale, con la sua regione; durante la riproduzione, la sua testina gira dentro la
regione. La forma d'onda del Master mostra la traccia ripetuta. Play, Stop, un clic o il triangolo in qualsiasi punto del Master e il loop
di riproduzione funzionano come per qualsiasi traccia. Loop to Master e i suoi valori vengono salvati con il workflow e viaggiano nei
preset di traccia (un preset che non li contiene lascia il loop disattivato); Reset All e il reset di una traccia lo disattivano.

## Volume Envelope {#volume-envelope}

Ogni strip, Master compreso, ha un pulsante **E** dopo **FX**. Apre la **Volume Envelope** dello strip subito sotto la sua waveform:
il volume dello strip nel tempo, sullo stesso asse dei tempi della waveform. Chiudere l'editor lascia attivo l'inviluppo. Aperto o
chiuso, **E** mostra un punto colorato quando l'inviluppo cambia il suono (acceso e non piatto).

La scala è quella di un fader: **+12 dB** in alto, **0 dB** sulla linea più chiara (predefinito: una linea piatta che non cambia nulla),
spazio attorno ai guadagni usuali e il vero silenzio digitale (**-∞**) in basso.

- **Clic sulla curva**: un punto lì; la curva mantiene la sua forma.
- **Trascinare un punto**: il suo tempo e il suo guadagno. Il primo e l'ultimo punto restano all'inizio e alla fine (cambia solo il
  guadagno) e non si possono eliminare; i punti non si superano mai.
- **Doppio clic su un punto**: Corner (linee rette) o Smooth (una curva con due maniglie di Bézier, visibili sul punto selezionato).
- **Trascinare una maniglia**: la forma della curva. Una maniglia resta nel suo segmento e nella scala: la curva non torna mai indietro
  nel tempo e non supera mai +12 dB.
- **Clic destro su un punto**: eliminato. **Clic destro altrove**: Copy Envelope, Paste Envelope, Mirror Horizontal (curva invertita
  nel tempo) e, se la durata dell'audio è diversa, Fit End to Audio.
- Passando sopra o trascinando un punto se ne vedono tempo e guadagno; un clic altrove deseleziona; Canc elimina il punto selezionato.
  I tasti premuti lì non arrivano mai a ComfyUI (le scorciatoie Ctrl / Cmd come Annulla sì). Nessuna rotellina.

Un trascinamento si disegna subito e si salva al rilascio: un passo di Annulla per modifica.

La barra sotto la curva: **Preset** (i preset predefiniti Flat, Fade In, Fade Out, Fade In / Out, Duck, Swell, Linear Fade In, Linear
Fade Out, Pulse e i propri; tracciati in proporzione su tutta la durata e poi modificabili; **Custom** se la curva non corrisponde a
nessun preset, **\<preset\> · Modified** dopo una modifica), **Pre-FX / Post-FX** (il pittogramma mostra l'ordine: curva → FX o FX → curva, e si cambia anche durante la riproduzione; Pre-FX prima dell'EQ e degli FX dello strip;
**Post-FX**, predefinito, dopo i suoi FX, anche sulle loro code, con la latenza compensata), **Power** (acceso o Bypass: la curva resta),
**Reset** (gomma: curva piatta a 0 dB; nessun preset eliminato), **Save** (dischetto: come nuovo preset personale o Update del preset
personale di origine; un nome già usato viene rifiutato) e **Delete** (cestino: il preset personale mostrato, dopo conferma; i preset
predefiniti non si possono eliminare).

I preset personali si trovano nei dati utente di ComfyUI (`nexustools/envelope_presets`), separati dai preset EQ e FX. Contengono solo
la curva, con i tempi in proporzione alla durata (mai Bypass né Pre / Post), e vanno bene per qualsiasi strip di qualsiasi durata;
Copy / Paste allo stesso modo, tra tutte le tracce e il Master.

**Tempo.** L'inviluppo di una traccia segue la sua **sorgente**: ogni punto resta sullo stesso audio qualunque siano le regioni, il
FULL / TRIM / MERGE (ogni pezzo tenuto conserva la sua parte di curva) e la Speed (a 2.00×, un punto a 6 s della sorgente si sente a
3 s); il Pitch non lo sposta. Quello del Master segue il **mix** mostrato dalla sua waveform, prima delle sue regioni e del suo
FULL / TRIM / MERGE, e la sua Speed come per una traccia.

**Un altro audio** non sposta mai un inviluppo modificato: i suoi punti mantengono i loro secondi. Audio più lungo: la curva mantiene
l'ultimo livello fino alla fine (tratteggiata). Audio più corto: i punti oltre la fine restano ma non si sentono (il grafico lo indica).
**Fit End to Audio** (clic destro) porta la fine alla durata dell'audio quando lo si sceglie.

L'inviluppo è un guadagno a sé: Level, Pan, Mute e Solo funzionano come prima (una traccia in Mute resta muta), ogni canale riceve lo
stesso guadagno e il bilanciamento stereo è conservato. Un inviluppo piatto o in Bypass lascia il suono esattamente com'era. La waveform
del Master include gli inviluppi delle tracce; la riproduzione dal vivo e il run applicano la stessa curva. L'inviluppo si salva con il
workflow, viaggia nei preset di traccia, di Master e di Mixer ed è usato da Continue.

## Meter {#meters}

Accanto a ogni fader, un sottile meter si muove mentre quel canale si sente nella riproduzione del nodo: la barra è l'**RMS** (il livello
medio), la linea il **Peak** (il campione più alto), da -60 dBFS (in basso, mostrato anche per il silenzio) a 0 dBFS (il fondo scala, in
alto; la linea diventa rossa da 0 dBFS in su). Il tooltip indica entrambi i valori in dBFS. Il Peak è il campione più alto di uno dei due
canali audio; l'RMS è calcolato su tutti i campioni dei due canali (una traccia mono conta allo stesso modo sui due lati). Il meter di una
**traccia** mostra la traccia stessa (Level, regioni, FULL / TRIM / MERGE, EQ, FX, il Pan di una traccia stereo, l'interruttore) e
continua a muoversi quando Mute o il Solo di un'altra traccia la escludono dal master. Il meter del **Master** mostra esattamente ciò che
il master riproduce, al Master Level. I meter si limitano ad ascoltare: non cambiano nulla di ciò che senti, non eseguono nulla, non
salvano nulla, e tornano a riposo quando la riproduzione si ferma.

### Output VU {#vu-outputs}

L'output **VU** di ogni canale (`track_1_vu` ... `track_10_vu`, `master_vu`) alimenta un [VU Meter](#doc/nodes/NexusTools_VUMeter):
la visualizzazione analogica a lancetta del meter di quel canale. Non trasporta audio: il VU Meter si muove mentre il Mixer riproduce
quel canale, e un'esecuzione non lo esegue.

## EQ e FX {#eq-and-fx}

![L'EQ aperto di una traccia: Enabled, Reset, Preamp e le dieci bande da 31 Hz a 16 kHz](asset/help/nodes/nexustools_fx_eq_01_main.webp)

**EQ** e **FX** aprono un'area sotto la forma d'onda di quel canale (ogni canale per conto suo; le due aree possono essere aperte
insieme). Il fatto che siano aperte viene salvato con il workflow, mai in un preset; aprire l'EQ non lo attiva.

L'EQ è un equalizzatore grafico: **Enabled** (disattivato per impostazione predefinita), **Reset** (tutti i cursori tornano a 0.0 dB,
Enabled invariato), un **Preamp** e dieci bande, da 31 Hz a 16 kHz, a un'ottava l'una dall'altra, ciascuna da -12 a +12 dB (doppio clic
su un cursore: 0.0 dB; il valore è nel suo tooltip). L'EQ di una traccia agisce nel suo output `track_N` e nel suo contributo al master;
l'EQ del Master agisce solo nel master, dopo la timeline del Master e prima del Master Level. Disattivato, o con tutti i cursori a
0.0 dB, non elabora nulla. L'EQ fa parte delle impostazioni del canale e dei suoi preset.

**FX** mostra gli effetti dell'[FX Loader](#doc/nodes/NexusTools_FxLoader) collegato all'input **FX** del canale, e le impostazioni
dell'effetto selezionato (per esempio [De-Plosive](#doc/guides/de_plosive)). Senza Loader indica **No FX Loader connected**; con un
Loader vuoto, **No FX**. Il Loader contiene la catena (quali effetti, il loro ordine, ON / OFF), e le impostazioni che modifichi qui
vengono memorizzate nel Loader. Mentre il Mixer è in attesa in Pause, gli FX che modifichi qui sono quelli che Continue esegue. Gli FX di
una traccia agiscono dopo il suo EQ e prima del suo Pan; quelli del Master dopo il Master EQ e prima del Master Level. Un FX Loader
controlla un solo canale.

- **Una scheda per effetto**, in ordine di elaborazione: il nome dell'effetto, o la sua icona quando i nomi non entrano nella fila. La
  scheda di un effetto bypassato appare attenuata. Fai clic su una scheda per mostrarne le impostazioni.
- La scheda di un effetto singolo ha il bordo sinistro blu. I moduli di un preset di fabbrica sono incorniciati insieme in arancione; la
  cornice diventa rossa appena il preset viene modificato (vedi i [contrassegni colorati](#doc/nodes/NexusTools_FxLoader#colored-marks)
  dell'FX Loader).
- **Trascina una scheda, o la cornice di un preset, per riordinare la catena**, come nell'FX Loader: una cornice sposta l'intero preset,
  la scheda di un modulo si sposta solo all'interno della propria cornice.
- A destra della fila di schede: il nome del preset di catena da cui proviene la catena del Loader (in verde, o in rosso con
  **· Modified**); un badge **PRESET** quando gli FX mostrati sono quelli di un preset collegato, in sola lettura (così come li ha
  riprodotti la sua ultima esecuzione, finché l'esecuzione successiva non li scrive nell'FX Loader del canale); e un **?** che apre la
  pagina della Guida dell'effetto selezionato.
- Sotto le schede: i controlli dell'effetto selezionato, con i comandi **Profile**, **Save Profile** e **Load Profile** (vedi
  [preset FX](#fx-presets)). Ogni modifica si sente subito, in tempo reale.

### Controlli degli FX {#fx-controls}

- **Cursori**: trascina un cursore per cambiare un'impostazione. Senti il cambiamento subito, mentre trascini; viene salvato quando
  rilasci il cursore (un solo passo di annullamento).
- **Campi valore**: la casella accanto a ogni cursore mostra il valore esatto. Fai clic, scrivi un nuovo valore, con o senza unità
  (`-12`, `-12 dB`, `1.2k`, `1.2 kHz`, `50%`, `Off`), e premi **Invio**. **Esc**, o un clic altrove, annulla. Un valore che
  l'impostazione non può avere (fuori dal suo intervallo, o che non è un numero) viene rifiutato: la casella diventa rossa e non cambia
  nulla. I pulsanti **▲** e **▼**, o i tasti **Su** e **Giù** nella casella, passano al passo successivo o precedente del cursore. La
  rotella del mouse non cambia mai un valore: continua a spostare il canvas di ComfyUI.
- **Controlli in grigio**: un'impostazione che non ha effetto con le impostazioni attuali (per esempio **Res. Gain** mentre **Res. Freq**
  è su Off, o i controlli che il **Type** scelto non usa) appare in grigio e bloccata, al suo solito posto. Il suo valore resta, e torna
  a funzionare appena l'impostazione da cui dipende viene riattivata.
- **Simple / Advanced**: Device, Radio Events, Space, Reverse Reverb e Perspective hanno molte impostazioni. **Simple** mostra quelle
  essenziali, **Advanced** le mostra tutte. Cambia solo ciò che vedi: un'impostazione nascosta mantiene il suo valore e resta applicata.
  Un punto su **Advanced** indica che un'impostazione nascosta non è al valore Default dell'effetto (il suo tooltip la nomina). La scelta
  viene ricordata per ogni effetto, in questo browser.
- **Altezza**: l'area è alta quanto serve all'effetto più alto della catena nella sua modalità attuale, quindi non cambia quando passi
  da una scheda all'altra o sposti un valore. Cambia quando aggiungi o togli un effetto, passi da Simple ad Advanced o ridimensioni il
  nodo.
- **Dopo la fine dell'audio**, gli effetti continuano a suonare come in un'esecuzione: ripetizioni dell'eco, riverbero, la risonanza di
  un filtro, la copia ritardata di una modulazione, i suoni finali di Radio Events. Con **Extend** su On, la riproduzione continua finché
  non finiscono; con Extend su Off, si ferma alla fine della timeline.

### Preset FX {#fx-presets}

Ogni effetto con un Profile (tutti gli effetti tranne Gain) ha **Save Profile** e **Load Profile** accanto alle impostazioni. Agiscono
solo sull'effetto della scheda selezionata, e solo sulle sue impostazioni.

- **Profile** elenca i profili di fabbrica dell'effetto, seguiti dai profili che hai salvato. Sceglierne uno applica le sue impostazioni
  all'effetto. Appena muovi un controllo, mostra **"\<name\> · Modified"** (il profilo da cui provengono le impostazioni), oppure
  **Custom**.
- **Save Profile → Save to `<effect>` profile list…** (per esempio *Save to De-Plosive profile list…*) memorizza le impostazioni attuali
  con un nome. Il nome compare poi nell'elenco **Profile** di quell'effetto, dopo i profili di fabbrica, in ogni workflow e anche dopo un
  riavvio. Un nome già usato viene rifiutato: scegline un altro.
- **Save Profile → Save as file…** le scarica come file JSON portabile, `FX_<name>_<NNN>.json` (NNN: uno in più dell'ultimo numero
  esportato).
- **Load Profile** carica un file di questo tipo e applica le sue impostazioni all'effetto selezionato. Un file creato per un altro
  effetto viene rifiutato. Un file caricato non viene aggiunto all'elenco: per questo usa **Save to … profile list**.

Un profilo contiene solo le impostazioni di quell'effetto. Salvare non cambia mai il suono; scegliere un Profile o caricare un file è una
modifica dell'effetto selezionato nell'FX Loader del canale, come qualsiasi altra. Per conservare l'intera catena (effetti, preset,
ordine e impostazioni), usa **Save Chain** dell'FX Loader
([Save Chain e My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Preset {#presets}

Un preset contiene solo impostazioni, mai audio: per ogni traccia le regioni, l'interruttore, Mute, Solo, Pan e la sua
FULL / TRIM / MERGE; per il Master le regioni e la FULL / TRIM / MERGE; per ogni canale Loop, Level, Speed, Pitch, EQ e catena di
effetti. Il formato attuale dei preset è `schema_version` 11. Esistono tre tipi, così ogni socket accetta solo quello giusto:

- **preset** (input e output): il Mixer completo, cioè il master e le dieci tracce. L'input accetta anche un preset del Voice Changer:
  il suo New voice imposta Track 1, il suo Original voice Track 2 e il suo Master il master. Speed, Pitch, Auto / Manual e Stereo
  Position di quel preset non vengono applicati, e un messaggio lo segnala.
- da **track_1_preset** a **track_10_preset**: una traccia. Un preset di traccia va bene per qualsiasi traccia.
- **master_preset**: il master.

Un preset collegato **inizializza** un canale; non lo blocca mai. Un **track_N_preset** o un **master_preset** imposta il proprio canale;
un **preset** completo imposta ogni canale che non ha un preset proprio.

- Un preset noto prima di qualsiasi esecuzione, da un nodo **Load & Save Preset - NexusTools** con un JSON valido, imposta subito il
  canale.
- Qualsiasi altro preset è noto solo quando un'esecuzione lo riceve. Fino ad allora il canale è in sola lettura e mostra ciò che ha usato
  l'ultima esecuzione (una modifica verrebbe sostituita). L'esecuzione imposta il canale, lo segnala, e da quel momento il canale è
  modificabile.

Poi modifica liberamente il canale: EQ, regioni, FULL / TRIM / MERGE, Level, Pan, Speed, Pitch, Mute / Solo, Loop, e i suoi FX
nell'FX Loader. Rieseguendo con lo **stesso** preset, le tue modifiche restano, ed è quello che l'esecuzione usa. Un preset il cui
contenuto **cambia davvero** imposta di nuovo il canale. Scollegando il preset, il canale resta com'è; collegando un canale a un altro
preset non ancora noto, il canale diventa di sola lettura fino all'esecuzione successiva. Gli output dei preset restituiscono le
impostazioni usate dall'esecuzione. Mentre il Mixer è in attesa in Pause, i preset di quell'esecuzione restano com'erano: le modifiche
che fai in Pause sono quelle che usa Continue.

Un preset di un altro tipo, di una versione sconosciuta o con un campo sconosciuto viene rifiutato indicandone il motivo, e lo stesso
vale per regioni di traccia sovrapposte (le regioni salvate fuori ordine temporale vengono riordinate). I preset più vecchi (schemi da 1
a 10) vengono ancora letti, con il significato che avevano:

- i preset della prima versione (senza Level) ricevono 0.0 dB;
- i preset salvati prima dell'interruttore della traccia e di FULL / TRIM hanno tutte le tracce accese e in FULL;
- i preset con una sola regione per traccia ricevono un elenco che contiene quella regione;
- i preset salvati prima che le tracce avessero una propria modalità hanno tutte le tracce in FULL;
- i preset e i workflow salvati quando il Mixer aveva quattro tracce conservano esattamente quelle quattro; le tracce da 5 a 10 partono
  come tracce nuove;
- nei preset salvati prima di Mute e Solo, entrambi sono disattivati; prima del Pan, le tracce sono al centro; prima dell'EQ di traccia,
  l'EQ è disattivato; prima degli FX, non ce ne sono;
- il vecchio EQ a tre bande del Master diventa l'EQ grafico più vicino;
- una regione del Master dello schema 10 o precedente diventa la sua regione di riproduzione (vedi
  [Timeline del Master](#master-timeline-full-trim-merge)).

La **catena di effetti** di un preset viene scritta nell'FX Loader del canale quando il preset inizializza il canale, al posto della
catena del Loader (un preset senza FX la svuota); da quel momento viene eseguita la catena del Loader. Senza un FX Loader collegato al
canale, i suoi FX non possono suonare e il canale lo segnala. Una catena con un effetto che questa versione di NexusTools non ha, o con
impostazioni che non può usare, non viene applicata (il Loader resta com'è) e il canale ne indica il motivo; quando viene salvato di
nuovo, il preset conserva comunque quella catena.

### File JSON {#json-files}

Nel pannello ⚙, **Presets** offre **Load JSON** e **Save JSON** per il Mixer completo, il master e ogni traccia:

- **Save JSON** scarica le impostazioni mostrate dal nodo come file JSON leggibile (è il browser a decidere dove salvarlo).
- **Load JSON** carica un file che scegli, lo verifica e lo applica subito (un solo passo di Undo). Un file non valido non cambia nulla e
  ne indica il motivo.

## Comprimi {#collapse}

Il piccolo pulsante **▾** all'estremità destra della riga dei pulsanti di ogni canale (a destra dell'interruttore di una traccia)
comprime il canale alle sue righe di titolo e di pulsanti; **▸** lo espande di nuovo com'era (forma d'onda, regioni, testina, aree
aperte). Comprimere cambia solo la visualizzazione: una traccia compressa si sente ancora nel Master ed esce ancora da un Run, una
riproduzione continua e nessuna sua impostazione cambia. Finché un canale è compresso, la sua riga dei pulsanti mostra solo il suo
interruttore e il pulsante Comprimi.

**Collapse All**, a sinistra di Reset All, comprime il Master e ogni traccia con audio; quando sono tutti compressi diventa
**Expand All** ed espande ogni canale. Una traccia senza audio mostra comunque solo le righe di titolo e di pulsanti e non ha il
pulsante Comprimi; una traccia il cui audio viene scollegato torna espansa. I canali compressi sono salvati con il workflow, solo per
questo nodo; Reset All non li cambia.

## Reset All {#reset-all}

**Reset All**, a sinistra della riga di stato, riporta ogni traccia e il Master alle impostazioni di fabbrica (regioni, Loop, Level, Pan,
Speed, Pitch, l'interruttore, Mute, Solo, FULL / TRIM / MERGE, EQ e Volume Envelope) in una sola modifica (un solo passo di Undo), dopo una conferma.

- Un canale il cui preset collegato è noto qui (un **Load & Save Preset - NexusTools**) riprende le impostazioni di quel preset, e i
  suoi FX tornano nel suo FX Loader.
- Un canale il cui preset collegato è noto solo tramite un'esecuzione riceve le impostazioni di fabbrica e resta in sola lettura finché
  quell'esecuzione non lo imposta; il suo FX Loader resta com'è.
- Senza preset, il canale riceve le impostazioni di fabbrica e il suo FX Loader conserva i suoi effetti, il loro ordine e ON / OFF; le
  impostazioni di ogni effetto tornano a quelle di fabbrica (un effetto che questa versione di NexusTools non conosce conserva le sue).

Pause | Pass, i colori e l'altezza della forma d'onda, i collegamenti e i nodi dei preset restano com'erano. Mentre il Mixer è in attesa
in Pause, Continue passa poi l'audio dell'esecuzione in pausa con le impostazioni ripristinate. Dopo un'esecuzione in Pass, Reset All
mantiene Pass e non propone Continue da solo. Reset All aspetta mentre un Continue è in corso.

## Pause e Pass {#pause-and-pass}

**Pause | Pass** funziona come su Preview Audio (i suoi colori sono i colori Pause e Pass di NexusTools, **NexusTools > Appearance**):

- **Pass**: l'audio prosegue direttamente.
- **Pause**: un'esecuzione si ferma dopo il Mixer; i nodi successivi restano in attesa e compare **Continue**. Modifica i canali e i
  preset, poi premi **Continue**: il Mixer passa l'audio ricevuto in quell'esecuzione, con le impostazioni così come sono in quel momento
  (regioni, Level, Pan, Speed, Pitch, EQ, gli FX dei suoi FX Loader, interruttori, Mute, Solo, la FULL / TRIM / MERGE delle tracce e del
  Master). Nulla prima del Mixer viene rieseguito. Continue poi scompare finché non fai una modifica che cambia il suono: modifica e
  premilo di nuovo, tutte le volte che vuoi, ogni volta a partire dall'audio di quell'esecuzione. Loop, la testina, una selezione o la
  vista non lo fanno mai ricomparire. Una pausa creata da una versione più vecchia di NexusTools richiede una nuova esecuzione. Pause ti
  avvisa una sola volta, come stabilito dalla sua impostazione Notifications.

Dopo un'esecuzione in **Pass**, il Mixer conserva anche l'audio di quell'esecuzione quando c'è spazio (fino a 1 GB, con spazio libero
nella cartella temporanea di ComfyUI). La prima modifica che cambia il suono porta allora il Mixer in **Pause** e mostra **Continue**:
il prossimo Run normale si ferma qui, quindi scegli Pass per tornare a proseguire direttamente. Quando l'audio di un'esecuzione non è
stato conservato, la prima modifica ne indica il motivo e il Mixer resta in Pass.

Una traccia di cui modifichi il Load Audio o il nodo che carica il file dopo l'esecuzione (le sue regioni, la modalità, il file) viene
mostrata com'è ora, e Continue riesegue quel nodo per lei; le altre tracce vengono ancora dall'audio dell'esecuzione.

Una traccia che colleghi, ricolleghi o svuoti dopo l'esecuzione segue la stessa regola: un Load Audio, un Load Video o un nodo che
carica un file viene rieseguito per lei, un Voice Changer o uno Speaker Diarization che ha consegnato il suo audio (Continue o Update
output; un Voice Changer anche con un'esecuzione in Pass, non modificato da allora) dà quell'audio senza essere rieseguito, e una traccia svuotata viene tolta. Ogni altra nuova sorgente è nota solo dopo
un'esecuzione: Continue allora non viene proposto, e il messaggio indica la traccia, il suo nodo sorgente e cosa fare.

Continue non viene proposto, e ne indica il motivo, quando è cambiato ciò da cui proviene l'audio dell'esecuzione: la sorgente di una
traccia calcolata da un altro nodo, un preset a monte, la Mixer Sample Rate o un'impostazione a monte del Mixer, verificata quando premi
il pulsante (un seed che ComfyUI cambia dopo ogni esecuzione non conta). In quel caso riesegui il workflow. Ogni Continue riesegue ciò che
segue il Mixer: un nodo Save in quel punto salva ogni volta un nuovo file, mai sopra uno precedente. L'audio conservato resta nella
cartella temporanea di ComfyUI finché un'esecuzione più recente dello stesso Mixer non lo sostituisce o ComfyUI non si riavvia; dopo
aver ricaricato la pagina, riesegui il workflow per continuare.

Scegliere Pass mentre il nodo è in attesa cambia solo ciò che fa l'esecuzione successiva. Pause | Pass cambia solo quando lo scegli tu,
oppure, dopo un'esecuzione in Pass il cui audio è stato conservato, alla prima modifica che cambia il suono (vedi sopra). Un Mixer in
attesa di Continue lo conserva nella propria scheda di workflow: cambiare scheda o aprire un altro workflow non lo mostra mai su un altro
Mixer, e lo ritrovi quando torni. Pause funziona solo nel workflow principale: un Mixer in Pause all'interno di un subgraph viene
rifiutato quando il workflow viene messo in coda.

Se NexusTools non riesce a verificare ciò che Continue riutilizza, un risultato conservato o un file sorgente (la verifica è scaduta o non è riuscita), non viene messo nulla in coda e il messaggio lo dice: riprova. Solo un file davvero mancante o cambiato viene segnalato come mancante o cambiato.

## Impostazioni {#settings}

Il pannello ⚙: **Workflow** (Behavior, Pause o Pass), **Waveforms** (l'altezza della forma d'onda di tutti i canali, 100 px per un
nuovo Mixer, e un colore per ogni canale), **Presets** (i file JSON descritti sopra) e **Notifications** (Global, o quelle proprie di
questo nodo). **Save as default** rende Behavior, l'altezza della forma d'onda e i colori quelli di ogni nuovo Mixer. EQ, FX e Level si
trovano sui canali, non in questo pannello.

![Il pannello Settings del Mixer: Workflow, Waveforms, Presets e Notifications](asset/help/nodes/nexustools_mixer_02_settings.webp)

## Workflow meno recenti {#older-workflows}

`gate`, `state` e `sample_rate` sono impostati solo dal nodo (la riga Pause | Pass, i canali, l'impostazione Mixer Sample Rate) e non
hanno un socket di input. Il collegamento di un workflow meno recente su uno di essi viene mantenuto e continua a sostituire ciò che il
nodo mostra e imposta (un `sample_rate` collegato ha la precedenza sull'impostazione Mixer Sample Rate), e un avviso lo segnala quando il
workflow viene caricato. Un collegamento del genere non può essere sostituito da un altro; rimuovilo per restituire al nodo i suoi
valori.
