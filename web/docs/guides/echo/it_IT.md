# Echo {#echo}

Echo ripete il suono dopo un ritardo, e ogni ripetizione è più debole e più scura della precedente: lo slap-back di un muro, un canyon, gli altoparlanti di uno stadio, una voce da sogno. Con ritardi molto brevi, le ripetizioni si fondono in una risonanza metallica, da robot.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Echo**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Diversi preset di fabbrica della scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Ripetizioni distinte di una voce o di un suono: un grido in montagna, un annuncio in uno stadio, una voce in un sogno.
- Uno slap-back breve (una sola ripetizione, da 80 a 150 ms) che dà corpo a una voce o fa pensare a un muro duro lì vicino.
- Una voce da robot o da macchina: un ritardo da 10 a 20 ms con un **Feedback** alto fa risuonare la voce su un'altezza metallica fissa.
- Non per il suono di una stanza: per quello c'è lo [Space](#doc/guides/space) (anche i suoi profili **Canyon Echo** e **Hall** creano echi naturali da un modello di stanza). Non per una crescita prima del suono: per quella c'è il [Reverse Reverb](#doc/guides/reverse_reverb). Non per un chorus o un flanger: per quelli c'è il [Modulation](#doc/guides/modulation).

## Impostazioni {#settings}

- **Profile**: **Default**, poi i profili che portano il nome dei preset del catalogo che lo usano (tabella qui sotto), seguiti dai preset che hai salvato. Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco Profile o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Time** (da 1 a 2000 ms: a passi di 0,5 ms fino a 20 ms, di 1 ms fino a 100 ms, di 5 ms fino a 500 ms, poi di 10 ms; predefinito 350 ms): il ritardo tra il suono e la prima ripetizione, e tra una ripetizione e l'altra. **Più lungo**: un luogo più grande e lontano (da 300 a 600 ms: un canyon o uno stadio). **Più breve**: un muro vicino (da 80 a 150 ms: uno slap-back, una sola ripetizione rapida). Sotto i 30 ms circa le ripetizioni non si distinguono più una per una: si fondono in una risonanza metallica la cui altezza è di circa 1000 ÷ Time in Hz (12 ms: circa 83 Hz).
- **Feedback** (da 0 a 95 %; predefinito 35 %): quanta parte di ogni ripetizione ritorna come ripetizione successiva. **0 %**: una sola ripetizione. **Più alto**: più ripetizioni, una coda più lunga (a 35 % e 350 ms, circa 2,8 s prima che le ripetizioni scendano di 60 dB). Non va mai fuori controllo: il massimo è 95 %.
- **Damping** (da 500 Hz a 20 kHz; predefinito 4 kHz): attenua gli acuti sopra questa frequenza ogni volta che una ripetizione ritorna. La prima ripetizione conserva il suono pieno; ogni ripetizione successiva viene attenuata una volta in più, quindi le ripetizioni diventano sempre più scure, come in un luogo reale o in un'eco a nastro. **Più basso**: ripetizioni più scure, che si ovattano presto. **20 kHz**: ogni ripetizione brillante quanto la prima.
- **Ping-Pong** (**Off** / **On**; predefinito **Off**): le ripetizioni rimbalzano tra sinistra e destra. **On**: i due canali vengono mixati nella prima ripetizione, a sinistra; la seconda arriva a destra, e così via, mentre l'originale resta dov'è. Solo sulle tracce stereo: su una traccia mono viene ignorato.
- **Wet** (da -60 a +12 dB, a passi di 0,5 dB; predefinito -9 dB): il livello delle ripetizioni. **Dry** (da -60 a +12 dB; predefinito 0 dB): il livello del suono originale. Da -18 a -12 dB per un'eco discreta dietro il parlato, -8 dB per un'eco evidente.
- **Extend** (Extend Duration; **Off** / **On**; predefinito **Off**): cosa succede alle ripetizioni che suonano ancora quando l'audio finisce. **Off**: la timeline resta com'è, e la coda tagliata viene sfumata in 10 ms. **On**: le ripetizioni vengono conservate (finché non scendono sotto -96 dBFS, cioè praticamente in silenzio) e l'audio si allunga, su una traccia del Mixer o sul Master, dove la timeline può crescere; un'esecuzione del Voice Changer mantiene la sua durata. In tempo reale, la riproduzione prosegue finché le ripetizioni suonano.

| Profile | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3,5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3,5 kHz | Off | -8 dB | 0 dB |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- **Time** decide la distanza tra le ripetizioni, **Feedback** quante sono, **Damping** quanto in fretta perdono gli acuti, **Wet** quanto sono forti nel complesso. Un Time lungo con un Feedback alto dà una coda di molti secondi.
- **Damping** agisce solo dalla seconda ripetizione in poi: con **Feedback** a 0 % c'è una sola ripetizione, e Damping non ha effetto.
- Volume: le ripetizioni si sommano all'originale. Un **Wet** alto con un **Feedback** alto rende il risultato più forte; quasi tutti i preset di fabbrica finiscono con un [Gain](#doc/guides/gain) che riporta il volume al livello giusto.
- Echo then Space (la Combination): anche le ripetizioni ricevono la stanza. Se **Extend** è attivo in uno dei due effetti, si conservano le code di tutta la catena; se è disattivato ovunque, la timeline resta com'è.

## Usi cinematografici {#cinematic-uses}

- Un'eco semplice: **Echo** (**Creative**: 380 ms, 40 %, 3,5 kHz). **Echo then Space** (**Combination**) aggiunge una stanza dopo, con più feedback (50 %).
- Un annuncio in uno stadio o in una stazione: **PA System** (**Device**) mette un [Device](#doc/guides/device) da altoparlante in un grande [Space](#doc/guides/space), con una debole eco a 180 ms (Wet -18 dB).
- Robot e macchine: **Robot** (un modulatore ad anello, poi un'eco a 12 ms con 55 % di feedback per un ronzio metallico, poi un [Device](#doc/guides/device)); **Cyborg** (un'eco a 15 ms dopo un pitch shift e un modulatore ad anello). Il modulatore ad anello è uno dei tipi del [Modulation](#doc/guides/modulation).
- Sogni e pensieri: **Dream** (450 ms, Wet -14 dB, prima di una grande sala), **Telepathy** e **Hallucination** (ripetizioni ping-pong che girano intorno alla testa).
- Lo slap-back di un muro vicino: Time da 100 a 120 ms, Feedback da 0 a 10 %, Wet -12 dB.

## Limiti {#limitations}

- **Time** è in millisecondi, non sincronizzato a un tempo musicale. Le ripetizioni sono copie esatte (ogni volta più scure): nessuna oscillazione d'intonazione come in un'eco a nastro; per quella, aggiungi un [Modulation](#doc/guides/modulation).
- **Damping** è dolce (6 dB/ottava): anche a 500 Hz le prime ripetizioni restano piuttosto brillanti.
- In tempo reale, muovere **Time** cancella le ripetizioni che stanno già suonando; un'esecuzione usa un solo Time per tutto l'audio.
