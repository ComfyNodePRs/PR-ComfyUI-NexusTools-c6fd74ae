# Voice Changer - NexusTools {#voice-changer-nexustools}

Fa suonare una voce come un'altra: **Original voice** viene ripronunciata con il timbro di **New voice**, cercando di conservare le stesse parole, gli stessi tempi e le stesse pause. Il risultato dipende dalle registrazioni e può variare.

Usalo per sostituire la voce di un parlante, per esempio su una traccia di [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization). La conversione è affidata al modello Fun-CosyVoice3-0.5B-2512, caricato da un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). Il modello gira sul tuo computer; non viene scaricato nulla. Ogni voce ha la sua sezione, per prepararla prima della conversione, e la sezione **Master** tratta la voce convertita prima che esca dal nodo.

![Voice Changer: Pause | Pass, Auto / Manual, LEVEL MATCH e le sezioni Master, New voice e Original voice](asset/help/nodes/voice_changer_01_main.webp)

## Disposizione {#layout}

Dall'alto: i socket del nodo, **Pause | Pass**, **Auto / Manual** con due righe di stato (quella della conversione, poi quella degli
output), la riga dei pulsanti (**Collapse All**, **Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match), poi tre
sezioni: **Master · Converted voice**, **New voice** e **Original voice**.

Ogni sezione è costruita come un canale del [Mixer](#doc/nodes/NexusTools_Mixer): il titolo; i pulsanti (**Play**, **Loop**,
**Clear**, **EQ**, **FX**, **E**, **FULL | TRIM | MERGE** e, sul Master, il pulsante [Stereo Position](#stereo-position) dopo **MERGE**); la
forma d'onda con le sue regioni, il fader **Level** e il meter (una sezione voce ha anche un cursore **Pan**); una riga **Speed** e
**Pitch**; e, quando sono aperte, le aree EQ e FX. Il pulsante **▸** di una sezione la comprime alla sola riga del titolo (cambia solo
la visualizzazione).

| Socket | Cosa sono |
| --- | --- |
| `voice_changer_model` (input) | Il modello, da un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). |
| `new_voice` (input) | La voce con cui parlare: ne viene preso il timbro. |
| `original_voice` (input) | La voce che parla: ne vengono conservati le parole e i tempi. |
| `master` (output) | La voce convertita dopo la sezione Master, sempre stereo, alla frequenza dell'impostazione Mixer Sample Rate. |
| `new_voice`, `original_voice` (output) | Ogni voce così come la riproduce la sua sezione (Speed, Pitch, Level, regioni, timeline, EQ, FX e Pan), come gli output delle tracce di un Mixer. |
| `preset` (input e output) | Il preset del Voice Changer: l'intero nodo, Speed, Pitch, Auto / Manual e Stereo Position compresi; l'input accetta anche un preset del Mixer (vedi [Preset](#presets)). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (input e output) | Il preset di una sola sezione, come sul Mixer (vedi [Preset](#doc/nodes/NexusTools_Mixer#presets)). |
| Input **FX**, output **VU** | L'[FX Loader](#doc/nodes/NexusTools_FxLoader) (un Loader per sezione) e il meter di ogni sezione, come sul Mixer. L'area **FX** della sezione mostra una scheda per effetto, le impostazioni di quello selezionato con i comandi **Profile**, **Save Profile** e **Load Profile**, e un **?** per la sua pagina della Guida (vedi [EQ e FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)). |

Ogni voce può durare **30 secondi al massimo** (il limite del modello): accorcia una voce più lunga con le sue regioni oppure con una
regione di [Load Audio](#doc/nodes/NexusTools_LoadAudio).

## Generate e Update output {#generate-and-update-output}

Sotto **Auto / Manual** ci sono due righe di stato: la prima dice a che punto è la conversione, la seconda che cosa farà **Update output**.

- **Generate** (solo in Pause) è un'anteprima: esegue il workflow fino a questo nodo e mostra il risultato nella sezione Master, così puoi ascoltarlo. Non invia nulla ai nodi dopo il Voice Changer. In **Pass** non c'è Generate: un'esecuzione converte e consegna.
- **Update output** (in Pause o in Pass, dopo un'esecuzione) invia con un clic le impostazioni attuali del nodo ai nodi dopo il Voice Changer. Rigenera il Master, lo aggiorna nel nodo e, quando una modifica richiede una nuova conversione di CosyVoice3, fa da sé quella conversione. Modifica e aggiorna tutte le volte che vuoi senza rieseguire il workflow; Pause | Pass resta come l'hai impostato.

**Generate non serve prima di Update output** per nessuna modifica fatta nel nodo: Level, regioni, timeline, EQ, FX, Volume Envelope, Speed o Pitch di qualsiasi sezione, Auto / Manual, Stereo Position o il modello. Vale anche quando la modifica richiede una nuova conversione. Generate e poi Update output rigenera due volte; Update output da solo una volta.

- **Nessuna nuova conversione**: una modifica nella sezione Master, a Stereo Position, o ad Auto / Manual. La conversione conservata viene **riutilizzata**: solo il Master viene rigenerato.
- **Una nuova conversione**: una modifica a ciò che una voce invia al modello (le sue regioni, timeline, Level, EQ, FX, Speed o Pitch, in Auto come in Manual), o un altro modello. Update output riconverte da sé. Volume Envelope e Pan di una voce cambiano solo la sua uscita: mai una nuova conversione.
- Quando il nodo è cambiato dall'ultimo Generate, il Master continua a mostrare quella conversione, segnata **· last Generate**.

**Quando servono Generate o un'esecuzione:**

- **L'audio sorgente di una voce è cambiato dall'esecuzione**: un altro file, le sue regioni nel Load Audio, un risultato di Speaker, un interruttore del modello di diarizzazione... Update output lavora sull'audio registrato da quell'esecuzione, quindi non può portare il nuovo audio: è in grigio, e il suo tooltip e la seconda riga di stato indicano che cosa è cambiato, per esempio *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (in Pass: *… Run the workflow again.*). In **Pause**, **Generate** porta il nuovo audio, poi **Update output** lo invia. In **Pass**, esegui il workflow. Annullando la modifica Update output torna disponibile. I FX Loader e il Voice Changer Model Loader non lo bloccano mai.
- **Nessuna esecuzione conservata**: il nodo non è mai stato eseguito, la pagina è stata ricaricata, o l'esecuzione non ha conservato alcun risultato (la riga di stato dice perché). Generate (Pause) o esegui il workflow.
- Ciò che segue il Voice Changer ha bisogno anche di dati precedenti (un risultato di Speaker, un video) e quell'esecuzione non ne ha conservati: la riga di stato ti chiede di eseguire prima il workflow.
- NexusTools non può verificare ciò che riutilizza (la verifica è scaduta o non è riuscita): non viene inviato nulla e il messaggio lo dice. Riprova.

Dopo un **Regenerate** di Speaker in Pass, Update output lavora dal nuovo risultato di Speaker senza un'altra esecuzione.

**Messaggi di stato**

| Prima riga | Significato |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | Nessuna conversione ancora. |
| **Converting…** / **Generating…** | Un'esecuzione o un Generate è in corso. |
| **Converted** / **Converted (reused)** | Il Master mostrato corrisponde alle impostazioni; *(reused)*: rigenerato dalla conversione conservata. |
| **Edited (no new conversion)** | Update output applica la modifica dalla conversione conservata. |
| **Edited (new conversion needed)** | Update output riconverte e applica la modifica. |
| **Source changed: Generate** / **…: run the workflow** | L'audio sorgente di una voce è cambiato: vedi sopra. |
| **Out of date: Generate** / **…: run the workflow** | Update output non può applicarla (nessuna esecuzione conservata, o serve un'esecuzione); *(no new conversion)*: la conversione verrebbe riutilizzata. |

| Seconda riga | Significato |
| --- | --- |
| **Update output applies the changes** | Un clic invia le modifiche. |
| **Update output converts and applies the changes** | Un clic riconverte e invia il risultato. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | Il Master nel nodo è pronto: un clic lo invia. |
| **Update output unavailable — …** | Indica che cosa è cambiato e che cosa fare. |

Vedi [Pause e Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass) per il funzionamento di Pause, di Pass e dei punti di attesa del Mixer.

## Auto e Manual {#auto-and-manual}

- **Auto** (il valore predefinito) adegua il volume della voce convertita a quello di Original voice: un gain per ogni regione di
  parlato, entro ±12 dB, con i picchi mantenuti a -1 dBFS o meno. Level, Pan, EQ, FX, Volume Envelope, Speed e Pitch di tutte le sezioni vengono
  applicati come sono impostati, preset e FX Loader compresi: Auto blocca solo i loro controlli. Passa a Manual per modificarli.
- **Manual** applica gli stessi trattamenti, senza l'adeguamento automatico, e ti permette di modificarli.
- Passare da Auto a Manual o viceversa non cambia mai un'impostazione e non richiede mai una nuova conversione: solo il Master viene
  rigenerato.

## Sezioni {#sections}

- **New voice** e **Original voice** vengono trattate prima della conversione: regioni e
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), Level, EQ, FX, Speed e Pitch. Il modello sente
  ogni voce come un unico canale (la media dei suoi canali; quando due canali sono in polarità opposta, uno viene prima invertito, così
  la voce non si annulla). Il **Pan** di una sezione voce agisce solo sul suo output, mai su ciò che sente il modello.
- **Master · Converted voice** tratta la conversione: prima la sua [Stereo Position](#stereo-position), poi le regioni e la timeline,
  EQ, FX e Level, infine Speed e Pitch.
- I silenzi di Original voice restano silenzi nella conversione.
- **Speed** (da 0.50× a 2.00×) cambia la durata e conserva l'intonazione. **Pitch** (da -12 a +12 semitoni) conserva la durata; sposta
  anche le formanti (le risonanze che danno a una voce il suo carattere), quindi cambia anche il carattere della voce. È il Pitch del
  Master a stabilire l'intonazione della voce convertita. Se uno Speed di New voice sotto 1.00× la rendesse più lunga di 30 s, vengono
  usati i 30 s con più parlato, e la riga di stato indica quale parte.
- L'interruttore **Extend** di un effetto allunga della coda l'output e la riproduzione propri di New voice e di Original voice, come sul
  Mixer; la voce inviata alla conversione mantiene la sua durata, così la voce convertita resta sincronizzata con Original voice. Sul
  Master funziona come sul Mixer.
- **Reset All** riporta le tre sezioni alle impostazioni di fabbrica, oppure a quelle del preset collegato (con un preset del Voice
  Changer, anche Speed e Pitch). Pause | Pass, Auto / Manual, Stereo Position e i collegamenti restano invariati.

## Volume Envelope {#volume-envelope}

New voice, Original voice e Master hanno ciascuno la propria **Volume Envelope**: il pulsante **E** dopo **FX** la apre subito
sotto la forma d'onda della sezione. È l'editor del [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope) e funziona allo stesso modo: la curva e i suoi punti,
Corner / Smooth e le maniglie di Bézier, i preset, Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to Audio e
Annulla. Il pulsante **E** mostra un punto colorato finché l'inviluppo cambia il suono.

- **Solo il volume dell'uscita.** Gli inviluppi di New voice e Original voice modellano la loro uscita e la loro riproduzione, mai la
  voce inviata alla conversione: modificarli non converte mai di nuovo, e la voce convertita mantiene i suoi tempi. L'inviluppo del
  Master modella la voce convertita: **Update output** rigenera il Master senza nuova conversione.
- **Auto e Manual.** Come Level, EQ e FX, gli inviluppi si applicano in entrambe le modalità. In **Auto** sono mostrati in sola lettura:
  modificali in **Manual**.
- **Tempo.** Gli inviluppi di New voice e Original voice seguono la loro **sorgente**: ogni punto resta sullo stesso audio qualunque
  siano le regioni, FULL / TRIM / MERGE e Speed. Quello del Master segue la **voce convertita** mostrata dalla sua forma d'onda, prima
  delle sue regioni e del suo FULL / TRIM / MERGE; Speed e Pitch del Master vengono dopo.
- **Una nuova conversione** di durata diversa non sposta mai l'inviluppo del Master: i suoi punti mantengono i loro secondi. Audio più
  lungo: l'ultimo livello resta fino alla fine; audio più corto: i punti dopo la fine restano, ma non si sentono.
  **Fit End to Audio** (clic destro) porta la fine alla durata dell'audio quando lo scegli.
- **Pre-FX / Post-FX** (predefinito Post-FX) come sul Mixer, commutabile anche durante la riproduzione. Gli effetti che aggiungono un
  rumore continuo (Noise, Radio Tuning) seguono le regioni della sezione: un inviluppo Pre-FX sul silenzio non li ferma, uno Post-FX sì.
  Le code degli effetti (eco, riverbero, Roger Beep, Extend) continuano, all'ultimo livello della curva in Post-FX.
- **Preset e Copy / Paste** sono condivisi con il Mixer: un preset salvato su qualsiasi strip del Mixer o sezione del Voice Changer è
  in ogni elenco, e una curva copiata su uno si incolla su qualsiasi altro. Entrambi portano solo la curva, adattata alla durata della
  sezione: Pre / Post e Bypass della sezione restano.
- Gli inviluppi si salvano con il workflow, viaggiano nei preset di sezione e di Voice Changer e sono usati da Continue.

## Stereo Position {#stereo-position}

Si imposta con il pulsante nella riga dei pulsanti del Master, subito dopo **MERGE**, oppure nelle impostazioni **⚙** del nodo, sezione
**Master**: entrambi mostrano la stessa scelta e si aggiornano a vicenda all'istante. Il pulsante mostra **due frecce** (accese) per
Preserve Original e **un punto** (neutro) per Center; un clic cambia modalità, e il tooltip indica quella attiva. Il modello produce
sempre un unico canale; Stereo Position decide come collocare quella voce convertita sui due canali del Master.

| Scelta | Cosa fa |
| --- | --- |
| **Preserve Original** (il valore predefinito) | La voce convertita viene collocata dove si trova Original voice, a sinistra o a destra, e la segue quando si sposta. |
| **Center** | La voce convertita su due canali identici (dual mono), come prima che esistesse questa impostazione. |

- Viene conservata solo la **posizione**: la voce convertita non viene mai allargata, e **il riverbero, gli echi e gli effetti stereo**
  di Original voice **non vengono riprodotti**. Se ti servono, aggiungili di nuovo con gli FX del Master.
- Una Original voice **mono** o **dual mono** (due canali identici) resta al centro: non viene inventato nulla.
- Il volume complessivo resta lo stesso ovunque venga collocata la voce. Una voce molto spostata su un lato è più forte su quel canale e
  più debole sull'altro, come nell'originale; un picco che supererebbe -1 dBFS viene abbassato su entrambi i canali.
- L'indicatore del Master e un [VU Meter](#doc/nodes/NexusTools_VUMeter) su `master_vu` mostrano **un solo livello** finché il Master è
  dual mono (lo stesso segnale su entrambi i canali), e **L** e **R** appena è stereo: una voce collocata, o un FX stereo come un
  riverbero. L'uscita `master` ha sempre due canali.
- Cambiare Stereo Position non riconverte mai: il Master viene rielaborato dalla stessa conversione (**Update output** lo invia; Generate non serve).
- Il titolo del Master mostra il simbolo stereo (due cerchi) quando il Master è stereo (una conversione collocata, o un FX stereo come un
  riverbero), il simbolo mono (un cerchio) quando è dual mono; il tooltip dice anche dove Stereo Position ha messo la voce e perché (Center, oppure una Original voice mono o dual mono).
- Una voce che salta da un lato all'altro ci arriva scivolando in circa 0,15 s; attraverso una pausa molto breve, l'inizio e la fine
  delle frasi possono pendere leggermente verso il centro.

## LEVEL MATCH {#level-match}

Il pannello tra la riga dei pulsanti e il Master confronta il volume del parlato (RMS: il livello medio) di **New voice**,
**Original voice** e del **Master** consegnato. Mostra **Master vs Original voice** in dB, con le due curve di livello nel tempo. La
misura viene fatta a ogni esecuzione; le modifiche di Level che fai dopo vengono seguite in tempo reale, le altre modifiche la
contrassegnano con **(last Generate)**.

LEVEL MATCH misura **tutti i canali** (la loro potenza media), così una voce mostra lo stesso livello ovunque Stereo Position la
collochi. **Auto** allinea il Master a Original voice misurata allo stesso modo, così una voce molto spostata su un lato conserva il suo
volume.

## Preset {#presets}

- **Preset del Voice Changer**: collega `preset` all'input `preset_in` di un [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)
  per salvare l'intero nodo come file `.json`, oppure l'output `preset_out` di un Load & Save Preset a questo input `preset` per
  caricarne uno. Un preset caricato imposta le tre sezioni, Speed e Pitch, Auto / Manual e Stereo Position **subito**, senza esecuzione
  e senza conversione (**Update output** lo applica quando sei pronto e riconverte se serve; Generate ne dà un'anteprima). Le imposta una sola volta: le tue modifiche restano, anche dopo aver
  salvato e riaperto il workflow, finché non arriva un preset diverso. Per una sezione, ha la precedenza il suo input di preset.
- **Un preset del Mixer** su `preset` (il `preset` di un Mixer, un file di preset generale) imposta solo le tre sezioni: Speed, Pitch,
  Auto / Manual e Stereo Position restano come li hai impostati qui, e un messaggio lo segnala quando il preset viene collegato e quando
  un'esecuzione imposta le sezioni.
- **⚙ Settings → Presets → Complete Voice Changer** salva e carica lo stesso preset del Voice Changer come file; un file di preset
  completo meno recente (un preset del Mixer) si carica ancora, senza Speed, Pitch, Auto / Manual e Stereo Position.
- Un preset non contiene mai l'audio, il modello, una conversione, Pause | Pass o le impostazioni di visualizzazione.

## Impostazioni {#settings}

Il **⚙** del nodo apre **Voice Changer Settings**: **Workflow** (Pause o Pass), **Master** ([Stereo Position](#stereo-position)),
**Waveforms** (altezza e colori), **Buttons** (colori), **Section Visibility** (quali sezioni partono compresse), **Presets**
(Load JSON / Save JSON) e **Notifications**. Non cambia nulla finché non premi **Save**; **Factory reset** mostra le impostazioni di
fabbrica (Stereo Position: Preserve Original). **Save as default** rende inoltre la sua Stereo Position quella di partenza di ogni nuovo
Voice Changer; un workflow salvato conserva sempre la propria.

![Il pannello Voice Changer Settings: Master, Waveforms, Buttons, Section visibility, Presets e Notifications](asset/help/nodes/voice_changer_02_settings.webp)
