# Compressor {#compressor}

Il Compressor rende il livello più uniforme: quando il suono supera la soglia (**Threshold**), viene abbassato, con delicatezza o con
decisione. Una voce risulta più vicina, più stabile e più facile da seguire sotto la musica; i passaggi a basso volume restano come sono.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Compressor**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Molti preset di fabbrica della
scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)). Le
impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i controlli sotto. Ogni modifica si sente
subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede
dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce che passa da parole deboli a parole forti: il Compressor abbassa quelle forti, così l'intera battuta resta su un livello
  costante.
- Dialoghi o narrazione che devono restare chiari sopra musica o ambiente: livello più stabile, più presenza.
- Una voce "da radio" o "da trailer": una **Threshold** bassa, una **Ratio** alta e un **Attack** breve danno il suono compatto e in
  primo piano della radio e degli spot pubblicitari.
- Non serve per bloccare i picchi oltre un livello fisso: per quello c'è il [Limiter](#doc/guides/limiter). Non serve per abbassare il
  rumore di fondo tra una frase e l'altra: per quello c'è il [Gate / Expander](#doc/guides/gate_expander). Non serve per una semplice
  variazione di volume: usa [Gain](#doc/guides/gain).

## Impostazioni {#settings}

![La scheda Compressor nell'area FX di un canale del Mixer, profilo Balanced](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**: i profili di fabbrica **Gentle**, **Balanced** (il predefinito) e **Strong**, seguiti dai preset che hai salvato. Quando
  sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco **Profile**
  o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, la soglia; da -60 a 0 dB, a passi di 0,5 dB; predefinito -18 dB): il livello oltre il quale il suono viene
  abbassato. **Più bassa**: viene abbassata una parte maggiore del suono, che diventa più compatto e più piatto. **Più alta**: vengono
  toccate solo le parole più forti. Per il parlato, un valore tra -30 e -18 dB è un buon punto di partenza.
- **Ratio** (il rapporto di compressione; da 1:1 a 20:1, a passi di 0,1 fino a 5:1, poi di 0,5; predefinito 4:1): con quanta decisione
  viene abbassata la parte che supera la **Threshold**. A 4:1, un suono che supera la soglia di 4 dB ne esce superandola di 1 dB soltanto.
  **Più alta**: compressione più decisa, suono più piatto e più "schiacciato". **Più bassa**: più delicata e naturale. Tra 2:1 e 3:1 per
  un dialogo naturale, tra 4:1 e 6:1 per una voce da radio. A 1:1 non c'è compressione; se anche **Makeup** è a 0 dB, l'audio resta
  esattamente com'è.
- **Knee** (da 0 a 24 dB, a passi di 0,5 dB; predefinito 6 dB): quanto gradualmente entra la compressione. **0 dB**: entra di colpo
  alla soglia (hard knee), e sulle parole forti si può sentire. **Più alto**: entra in modo progressivo in una zona attorno alla soglia,
  a partire da metà del valore di **Knee** sotto di essa: più morbida e meno percepibile.
- **Attack** (l'attacco; da 0,1 a 200 ms; predefinito 10 ms): la rapidità con cui il suono viene abbassato quando cresce. **Più breve**:
  coglie l'inizio esatto di ogni parola, ma la voce suona più spenta e, su una voce profonda, le note gravi possono distorcere.
  **Più lungo**: l'inizio di ogni parola passa prima che intervenga la riduzione, e il suono è più incisivo.
- **Release** (il rilascio; da 10 a 2000 ms; predefinito 120 ms): la rapidità con cui il livello risale quando il suono si abbassa.
  **Più breve**: suono più compatto, ma si può sentire il livello che sale e scende (il cosiddetto pumping). **Più lungo**: più fluido,
  ma una parola forte può tenere bassa la parola debole che segue.
- **Makeup** (make-up gain; da -12 a +24 dB, a passi di 0,5 dB; predefinito 0 dB): un guadagno aggiunto dopo la compressione. La
  compressione abbassa il volume e **Makeup** non viene mai regolato automaticamente: alzalo finché, passando il Compressor da **ON** a
  **OFF**, il volume percepito resta uguale. Altrimenti la versione più forte sembrerà sempre la migliore.

| Profilo | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- **Threshold** e **Ratio** decidono quanto viene tolto: più è bassa la soglia e più è alto il rapporto, più il suono viene abbassato.
  **Knee** rende solo più morbido l'ingresso della compressione; **Attack** e **Release** decidono solo la rapidità con cui segue il
  suono.
- Il segnale in ingresso decide quanto lavora il Compressor: un [Gain](#doc/guides/gain) messo prima, o una registrazione più forte,
  porta una parte maggiore del suono oltre la soglia.

## Usi cinematografici {#cinematic-uses}

- Dialoghi puliti, da cinema o da documentario: i preset **Processing** **Clean Dialogue** (-24 dB, 2.5:1), **Cinema Dialogue**
  (-22 dB, 3:1) e **Documentary** (-24 dB, 2:1, lento: 20 ms / 250 ms) comprimono con delicatezza dopo un [Tone](#doc/guides/tone).
- Radio e pubblicità: **Advertising** (-28 dB, 6:1, 3 ms / 80 ms), **Movie Trailer** (-30 dB, 6:1), **Radio Announcer** (-30 dB, 5:1),
  **News Broadcast** e **Voice Over** comprimono di più, poi un [Gain](#doc/guides/gain) e un [Limiter](#doc/guides/limiter) chiudono la
  catena.
- **Podcast** usa due Compressor in serie: uno lento (-26 dB, 3:1) per il livello generale, poi uno veloce (-14 dB, 6:1, 2 ms) che
  prende solo i picchi. **ASMR** (-30 dB, 3:1, **Knee** morbido di 10 dB) porta in primo piano anche i dettagli più piccoli.
- **Street Interview** comprime in modo moderato (-26 dB, 2.5:1, 15 ms / 150 ms) e mantiene una dinamica più naturale di **News Broadcast**.
- **Inner Voice** (**Creative**) comprime con 4 dB di **Makeup** prima di una modulazione e di uno spazio, per una voce interiore
  vicina e intima.

## Limiti {#limitations}

- I due canali audio di una traccia stereo vengono abbassati insieme, in base al più forte, così l'immagine stereo (la posizione di ogni
  suono tra sinistra e destra) non si sposta.
- Reagisce al suono nel momento in cui arriva, senza guardare avanti: non aggiunge ritardo, ma con un **Attack** lungo il primissimo
  istante di un suono forte passa senza essere toccato.
- Non impedisce all'uscita di superare 0 dBFS (il livello massimo che l'audio digitale può contenere; **Makeup** può portarla fin lì).
  Metti un [Limiter](#doc/guides/limiter) dopo il Compressor.
- L'esecuzione restituisce esattamente ciò che hai sentito in tempo reale.
