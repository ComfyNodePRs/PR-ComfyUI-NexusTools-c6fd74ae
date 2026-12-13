# De-Plosive {#de-plosive}

De-Plosive attenua i **pop** del microfono: le folate d'aria che una "p" o una "b" spingono contro la capsula e che si sentono come un
tonfo sordo all'inizio della parola. L'effetto riconosce ogni pop e interviene solo in quell'istante; nel resto dell'audio non cambia
nulla. È pensato per il parlato e i dialoghi.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **De-Plosive**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Nessun preset di fabbrica del
[catalogo](#doc/guides/fx_catalogue) lo usa. Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel
[Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i
controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?**
all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce registrata molto vicino al microfono, o senza filtro anti-pop: i tonfi sulle "p", sulle "b" e su suoni simili.
- Prima di un [Compressor](#doc/guides/compressor) o di un aumento di livello, che renderebbero i pop ancora più forti.
- Non serve per un rombo o un ronzio basso che dura nel tempo: agisce solo sui pop. Non serve nemmeno per il rumore di fondo tra una
  frase e l'altra: per quello c'è il [Gate / Expander](#doc/guides/gate_expander).

## Impostazioni {#settings}

![La scheda De-Plosive nell'area FX di un canale del Mixer, profilo Balanced](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile**: i profili di fabbrica **Mild**, **Balanced** (il predefinito) e **Strong**, seguiti dai preset che hai salvato. Ogni
  profilo imposta i tre valori qui sotto. Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile**
  salva i valori attuali nell'elenco **Profile** o in un file; **Load Profile** carica un file di questo tipo
  ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Sensitivity** (da 0 a 100 %, a passi dell'1 %; predefinito 50 %): la facilità con cui un pop viene riconosciuto. **Più alta**:
  vengono presi anche i pop più deboli, ma può capitare che venga trattato anche qualche suono grave e forte che non è un pop.
  **Più bassa**: vengono trattati solo i pop più evidenti.
- **Strength** (da 0 a 100 %, a passi dell'1 %; predefinito 50 %): di quanto viene abbassato ogni pop riconosciuto: 18 dB al 50 %, 36 dB
  al 100 %. **Più alta**: il tonfo sparisce più completamente. **Più bassa**: viene solo ammorbidito. A 0 % non cambia nulla.
- **Freq. Limit** (Frequency Limit, il limite di frequenza; da 80 a 350 Hz, a passi di 5 Hz; predefinito 250 Hz): durante un pop, tutto
  ciò che sta sotto questa frequenza viene abbassato. **Più alto**: se ne va una parte maggiore del tonfo, ma l'inizio della parola
  perde anche più corpo grave della voce e può suonare esile. **Più basso**: la voce resta più piena, ma la parte alta del tonfo rimane.

| Profilo | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- **Sensitivity** decide **quali** istanti vengono trattati; **Strength** e **Freq. Limit** decidono **quanto**. Ogni intervento è
  breve: l'attenuazione viene mantenuta per 15 ms, poi si richiude in circa 30 ms.
- Un pop viene riconosciuto come un salto improvviso nelle frequenze più gravi (circa da 20 a 60 Hz, sotto la voce stessa). Un suono
  grave che dura più di 120 ms non è un pop e non viene toccato.
- Parti da **Balanced**. Se un pop resta, alza prima **Strength**, poi **Freq. Limit** e infine **Sensitivity**.

## Usi cinematografici {#cinematic-uses}

- Narrazione o voice-over registrati vicino al microfono: **Balanced**, come primo effetto della catena, prima del tono e della
  compressione.
- Una voce sussurrata o intima, molto vicina al microfono: **Strong**.
- Una registrazione con pop leggeri, in cui il corpo della voce è importante: **Mild**.

## Limiti {#limitations}

- L'effetto guarda 10 ms avanti (lookahead): legge il suono con un leggero anticipo rispetto alla riproduzione, per cogliere l'inizio
  esatto di ogni pop. Per questo, durante la riproduzione nel Mixer, il canale su cui si trova è in ritardo di 10 ms; il Mixer ritarda
  le altre tracce della stessa quantità, quindi tutto resta sincronizzato. Gli output dell'esecuzione non hanno alcun ritardo. Il ritardo
  resta anche con De-Plosive su **OFF**, così attivarlo o disattivarlo non sposta mai la traccia.
- I pop più forti, e quelli registrati molto vicino al microfono, vengono attenuati ma non sempre eliminati, soprattutto quando
  partono in modo molto brusco.
- Mentre un pop viene attenuato, il suono attorno al **Frequency Limit** può calare per un attimo.
- Una voce che parte a pieno livello subito dopo un silenzio digitale (un taglio netto, senza fade) può essere scambiata per un pop.
  Un breve fade in risolve il problema.
- I canali audio di una traccia stereo vengono trattati insieme: un pop su un lato li abbassa entrambi.
