# Radio Events {#radio-events}

Radio Events aggiunge, intorno a ogni battuta di dialogo, i suoni che fa una ricetrasmittente: il clic del tasto di trasmissione, lo sbuffo di rumore del ricevitore, i bip, i tuoi file audio e un leggero soffio sotto la voce. La voce in sé non cambia: per il suono stretto e distorto della voce alla radio, metti prima un [Device](#doc/guides/device).

Le parole che incontrerai in questa pagina:

- **Trasmissione**: un tratto di parlato inviato via radio, dal momento in cui si preme il tasto di trasmissione a quando lo si rilascia.
- **Push-to-talk (PTT)**: il tasto di trasmissione della radio. Premerlo e rilasciarlo produce un breve clic.
- **Squelch**: il circuito che tiene muto il ricevitore quando nessuno parla. Quando un segnale arriva o se ne va, si apre o si chiude con un breve sbuffo di rumore.
- **Roger Beep**: il bip che alcune radio emettono al rilascio del tasto di trasmissione, per dire «passo». Ogni apparato CB ha il suo.
- **Tono di cortesia**: il bip che un ripetitore (una stazione che ritrasmette la radio) emette quando chi parla ha finito, per dire che il canale è libero.
- **Portante**: il segnale radio vero e proprio. Qui, il debole soffio di un canale aperto mentre qualcuno trasmette.

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Radio Events**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Puoi anche aggiungere un preset di fabbrica che lo usa (scheda **Presets**, vedi il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si modificano nell'area **FX** del canale a cui è collegato l'FX Loader: una traccia o il Master del [Mixer](#doc/nodes/NexusTools_Mixer), oppure un canale del [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Mentre regoli i controlli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda FX e il **?** all'estremità destra della fila di schede FX del canale aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Dialoghi via walkie-talkie, CB, radio della polizia, radio militare o citofono: i clic e i bip dicono a chi ascolta «questa è una radio». Mettilo dopo un [Device](#doc/guides/device) che dà alla voce il suono della radio, come fanno i preset Device.
- Un dialogo tagliato in regioni del Mixer o in battute separate: ogni battuta diventa una trasmissione, con i suoi suoni di inizio e di fine (**Trigger** = **Sample Boundaries**).
- Una lunga registrazione con pause naturali (rumore d'ambiente tra le frasi): **Trigger** = **Speech Detection** trova le frasi in base al loro volume.
- Un Roger Beep o un tono di cortesia come segnale di «passo» in una scena di fantascienza o in un videogioco.
- Non per la voce alla radio in sé (stretta, distorta): per quella c'è il [Device](#doc/guides/device). Non per un soffio o un ronzio costante: per quello c'è il [Noise](#doc/guides/noise). Non per interruzioni, glitch o sintonizzazione: per quelli c'è il [Signal](#doc/guides/signal).

## Impostazioni {#settings}

Nell'area FX del Mixer e del Voice Changer, **Simple** mostra le impostazioni essenziali (**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**) e **Advanced** le mostra tutte. Un'impostazione nascosta mantiene il suo valore e resta applicata (vedi [Controlli degli FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, poi le impostazioni dei preset di fabbrica, che ne portano il nome: **Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception**; seguiti dai preset che hai salvato. Quando sposti un controllo, il profilo risulta modificato (per esempio **CB Radio · Modified**, oppure **Custom**). **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets).

### Trovare le trasmissioni {#finding-the-transmissions}

- **Trigger** (predefinito **Sample Boundaries**): il modo in cui l'effetto decide dove una trasmissione inizia e finisce.
  - **Sample Boundaries**: una trasmissione è ogni tratto di audio compreso tra due silenzi digitali. Silenzio digitale vuol dire campioni a zero, o quasi: quello che le regioni del Mixer lasciano tra loro, o un vero silenzio tra una battuta e l'altra. Una pausa che contiene ancora il rumore d'ambiente non chiude la trasmissione.
  - **Speech Detection**: una trasmissione è ogni frase più forte di **Threshold** (volume misurato su 10 ms). Finisce **Hold** dopo l'ultimo momento forte. Un suono breve, di 50 ms o meno, viene ignorato.
- **Silence** (con Sample Boundaries; da -120 a -40 dB; predefinito -90 dB): quanto deve essere debole l'audio per contare come silenzio digitale. **Più alto**: anche i passaggi deboli (una coda leggera, un rumore molto basso) contano come silenzio, quindi le trasmissioni finiscono prima e si spezzano più spesso. **Più basso**: solo un vero silenzio digitale chiude una trasmissione.
- **Min Gap** (con Sample Boundaries; da 50 a 300 ms; predefinito 300 ms): il silenzio più breve che separa due trasmissioni. **Più alto**: i brevi vuoti vengono scavalcati, quindi le trasmissioni sono meno numerose. **Più basso**: ogni breve silenzio fa partire una nuova trasmissione, con i suoi clic e i suoi bip.
- **Threshold** (con Speech Detection; da -80 a 0 dB; predefinito -42 dB): quanto deve essere forte un suono per contare come parlato. **Più alto**: contano solo le frasi forti, le parole dette piano possono sfuggire. **Più basso**: possono contare anche i respiri e il rumore di fondo.
- **Hold** (con Speech Detection; da 50 a 2000 ms; predefinito 450 ms): quanto deve durare una pausa per chiudere la trasmissione. **Più alto**: una sola trasmissione copre più frasi, e i suoni di fine arrivano più tardi dopo l'ultima parola. **Più basso**: ogni breve pausa chiude la trasmissione.

### Suoni di inizio {#start-sounds}

- **PTT Press** (Push-To-Talk Press; Off / On; predefinito On): il clic del tasto di trasmissione, 0,12 s prima della trasmissione.
- **Squelch In** (Off / On; predefinito Off): uno sbuffo di rumore di 80 ms all'apertura del ricevitore, subito prima della trasmissione.
- **Intro Beep** (Off / On; predefinito Off): un bip di 250 ms che finisce subito prima della trasmissione. La sua altezza è 2,5 volte **Beep Freq**.
- **Start File** (predefinito None): un tuo suono di inizio, un file audio della cartella input di ComfyUI (lo stesso elenco di Load Audio, mixato in mono). Finisce dove inizia la trasmissione. **None**: nessun file.

### Suoni di fine {#end-sounds}

Quando attivi un suono di fine, o scegli un altro Roger Beep, si attiva anche **Extend**, così i suoni di fine dell'ultima battuta si sentono per intero.

- **Roger Beep** (predefinito **Generic Two-Tone**): il bip alla fine della trasmissione.
  - **Off**: nessun bip.
  - **Generic Two-Tone**: due toni da 70 ms, il primo a **Beep Freq**, il secondo 1,6 volte più acuto.
  - Il bip di uno di 20 veri apparati CB, ricostruito dall'analisi di una sua registrazione (altezza, glissati, timbro e durata): **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release** (Off / On; predefinito On): il clic del tasto di trasmissione quando viene rilasciato, subito dopo il Roger Beep.
- **Squelch Tail** (Off / On; predefinito Off): lo sbuffo di rumore di 230 ms del ricevitore che si chiude quando il segnale cade, dopo il clic di rilascio.
- **Courtesy** (Off / On; predefinito Off): il tono di cortesia di un ripetitore, due toni da 100 ms (800 Hz e poi 600 Hz), 0,35 s dopo gli altri suoni di fine.
- **End File** (predefinito None): un tuo suono di fine, un file audio della cartella input di ComfyUI, riprodotto dopo tutti gli altri suoni di fine.

### Livello, bip e soffio {#level-beeps-and-hiss}

- **Level** (da -60 a 0 dB; predefinito -16 dB): il volume di tutti i suoni di inizio e di fine. **Più alto**: clic e bip più forti. **Più basso**: suoni discreti sotto la voce.
- **Beep Freq** (Beep Frequency, frequenza del bip; attivo quando **Intro Beep** è attivo o **Roger Beep** è su **Generic Two-Tone**; da 300 a 3000 Hz; predefinito 1000 Hz): l'altezza dell'Intro Beep e del Roger Beep generico. **Più alto**: un bip più acuto ed esile. **Più basso**: un bip più cupo.
- **Roger Level** (attivo quando **Roger Beep** non è su Off; da -24 a +6 dB; predefinito 0 dB): il volume del Roger Beep rispetto agli altri suoni; 0 dB = lo stesso di **Level**.
- **Roger Pitch** (attivo quando **Roger Beep** non è su Off; da -12 a +12 st; predefinito 0 st): alza o abbassa il Roger Beep in semitoni (st; 12 semitoni = un'ottava). 0 = come nella registrazione (un apparato CB) o a **Beep Freq** (generico).
- **Roger Length** (attivo quando **Roger Beep** non è su Off; da 25 a 400 %; predefinito 100 %): allunga o accorcia il Roger Beep senza cambiarne l'altezza. 100 % = come nella registrazione (un apparato CB) o 70 ms per tono (generico). **Più alto**: un bip più lento e lungo. **Più basso**: un cinguettio rapido.
- **Carrier** (da -90 a -20 dB; predefinito Off): un leggero soffio (senza acuti sopra i 5 kHz) che suona solo durante ogni trasmissione, come un canale aperto. **Off** a -90 dB. Tra -48 e -36 dB circa si sente chiaramente sotto la voce (i preset usano -46, -48 e -36 dB).
- **Seed** (da 0 a 9999; predefinito 1): un'altra variante casuale dei clic, degli sbuffi di squelch e del soffio.
- **Extend** (Extend Duration; Off / On; predefinito On): conserva i suoni di fine che cadono dopo la fine dell'audio. Su una traccia del Mixer o sul Master la timeline si allunga finché non finiscono; in tempo reale, la riproduzione prosegue finché non finiscono. **Off**: la timeline resta com'è, e un suono di fine che va oltre la fine viene sfumato.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- Prima l'effetto trova le trasmissioni (**Trigger** e i suoi due controlli). Poi a ognuna mette i suoni di inizio prima e i suoni di fine dopo. Suoni di inizio e di fine si combinano liberamente.
- Le trasmissioni vengono cercate nell'audio così come entra nella catena di effetti. Per questo un [Noise](#doc/guides/noise) o un [Signal](#doc/guides/signal) messo prima di Radio Events non nasconde mai una pausa e non ne crea una falsa: il rumore suona sempre, ma clic e bip seguono le battute dell'audio originale.
- Con **Sample Boundaries**, i suoni di inizio arrivano in questo ordine: **Start File** (finisce all'inizio), **Intro Beep** (finisce 20 ms prima), **PTT Press** (0,12 s prima), **Squelch In** (0,09 s prima). Nessuno comincia più di 0,35 s prima della trasmissione (uno Start File più lungo si sovrappone alla voce), né prima della fine della trasmissione precedente.
- Con **Speech Detection**, tutti i suoni di inizio partono dall'inizio rilevato della frase, quindi si sovrappongono al suo primo istante, e i suoni di fine partono **Hold** dopo l'ultimo momento forte.
- I suoni di fine si susseguono: **Roger Beep**, **PTT Release** (10 ms dopo), **Squelch Tail**, **Courtesy** (0,35 s dopo), **End File**.
- **Level** regola tutti i suoni di inizio e di fine; **Roger Level** alza o abbassa il Roger Beep in aggiunta. **Carrier** ha un livello tutto suo.
- **Extend** si attiva da solo con i suoni di fine, ma puoi disattivarlo di nuovo in seguito.

## Usi cinematografici {#cinematic-uses}

- Walkie-talkie: il preset **Walkie-Talkie** (famiglia Device): PTT Press, Generic Two-Tone con Beep Freq a 1400 Hz, PTT Release, Squelch Tail e una portante a -46 dB.
- Camionista al CB: il preset **CB Radio** usa il Roger Beep **President Lincoln**. Prova un altro apparato, poi **Roger Pitch** e **Roger Length** per renderlo tuo.
- Centrale operativa della polizia: **Police Radio** (PTT Press, PTT Release, Squelch Tail, nessun bip e un leggero soffio durante la trasmissione: **Carrier** -44 dB); **Police Radio in Office** aggiunge una stanza.
- Militare: **Military Radio** (PTT Press, Squelch In, PTT Release). Un pilota o un astronauta: **Helmet Comms** (Intro Beep e Generic Two-Tone con Beep Freq a 1010 Hz, nessun clic).
- Ripetitore o radioamatore: **Repeater Courtesy Tone** (Squelch Tail, poi il tono di cortesia).
- Cattiva ricezione: **Walkie Bad Reception** (affievolimenti e interruzioni del Signal prima di Radio Events, portante a -36 dB).
- Suoni personalizzati: **Custom Start and End**, poi scegli uno **Start File** e un **End File** dalla tua cartella input.

## Limiti {#limitations}

- In tempo reale, l'effetto ascolta 0,35 s in anticipo perché i suoni di inizio possano suonare prima della voce, come in un'esecuzione: ciò che senti parte 0,35 s dopo Play (0,7 s con due Radio Events nella stessa catena). La testina di riproduzione mostra ciò che senti, e con **Loop** il passaggio successivo parte solo quando i suoni di fine sono stati riprodotti.
- Se l'audio finisce subito dopo l'ultima battuta, i suoni di fine di quella battuta hanno bisogno di **Extend**. Nel Voice Changer, la voce inviata alla conversione mantiene la sua durata (lì un suono di fine che va oltre la fine viene sfumato); l'output e la riproduzione della sezione conservano invece tutta la coda.
- **Sample Boundaries** ha bisogno di un vero silenzio digitale (a **Silence** o sotto, più lungo di **Min Gap**). Una registrazione con rumore d'ambiente tra le battute conta come un'unica trasmissione: usa **Speech Detection**, oppure tagliala in regioni.
- I Roger Beep CB sono ricostruiti dall'analisi dell'altezza e del volume di una registrazione: vicini all'originale, ma non sono la registrazione stessa (NexusTools non include alcuna registrazione).
- Uno **Start File** o un **End File** deve essere un file della cartella input di ComfyUI. Se manca, l'esecuzione si ferma con un errore. In tempo reale lo carica il browser, e lo senti appena è caricato.
