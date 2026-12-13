# Limiter {#limiter}

Il Limiter mantiene ogni campione del suono al livello del **Ceiling** (il tetto) o al di sotto: abbassa solo i picchi che lo
supererebbero, e per il tempo più breve possibile. Sotto il **Ceiling** il suono non cambia. È la rete di sicurezza alla fine della
catena: più volume, senza clipping (il crepitio aspro di un suono spinto oltre il livello digitale massimo).

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Limiter**: l'effetto si aggiunge in fondo alla catena (**CHAIN**), che di solito è proprio il suo
posto. Molti preset di fabbrica della scheda **Presets** finiscono già con un Limiter (vedi [Usi cinematografici](#cinematic-uses) e il
[catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel
[Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i
controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?**
all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Dopo qualsiasi effetto che alza il volume ([Gain](#doc/guides/gain), il **Makeup** di un Compressor,
  [Saturation / Distortion](#doc/guides/saturation)): impedisce ai picchi di andare in clipping oltre 0 dBFS, il livello massimo che
  l'audio digitale può contenere.
- Sul **Master**, come ultimo effetto: un livello massimo fisso per tutto il mix.
- Per rendere una voce più forte nel complesso: alza il livello prima del Limiter e lascia che sia lui a prendere i picchi.
- Non serve per uniformare parole forti e deboli: per quello c'è il [Compressor](#doc/guides/compressor), che lavora su tutto il
  livello e non solo sui picchi. Non serve per una semplice variazione di volume: usa [Gain](#doc/guides/gain).

## Impostazioni {#settings}

![La scheda Limiter nell'area FX di un canale del Mixer, profilo Balanced](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**: i profili di fabbrica **Transparent**, **Balanced** (il predefinito) e **Fast**, seguiti dai preset che hai salvato.
  Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco
  **Profile** o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling** (da -12 a 0 dBFS, a passi di 0,1 dB; predefinito -1 dBFS): il livello più alto che un campione può raggiungere.
  **Più basso**: vengono abbassati più picchi e il risultato è più basso di volume. **Più alto**: più forte, più vicino a 0 dBFS. -1 dBFS
  è un valore abituale (vedi [Limiti](#limitations)).
- **Release** (il rilascio; da 10 a 1000 ms; predefinito 100 ms): la rapidità con cui il livello risale dopo un picco. **Più breve**:
  più forte nel complesso, ma una limitazione pesante si può sentire come pumping (il livello che sale e scende in modo udibile) o come
  distorsione. **Più lungo**: più fluido e più pulito, ma dopo ogni picco il suono resta basso più a lungo.

| Profilo | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- Il Limiter non alza mai il livello da solo: più lo spingi (con un [Gain](#doc/guides/gain) messo prima), più lavora. Qualche dB di
  riduzione sui picchi passa inosservato; molto di più appiattisce il suono e si sente.
- **Ceiling** fissa il livello massimo; **Release** decide solo come il suono si riprende dopo ogni picco.

## Usi cinematografici {#cinematic-uses}

- I preset **Processing** **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast** e **ASMR** finiscono con un Limiter a -1 dBFS (**Release** da 50 a 150 ms), subito dopo un
  [Gain](#doc/guides/gain) che ne fissa il volume. **Cinema Dialogue** lascia più margine: -2 dBFS.
- Una voce da radio veloce e forte: il profilo **Fast**, oppure il **Release** di 50 ms di **Advertising** e **Radio Announcer**.

## Limiti {#limitations}

- L'effetto guarda 5 ms avanti (lookahead): legge il suono con un leggero anticipo rispetto alla riproduzione, così un picco è già
  abbassato quando arriva. Per questo, durante la riproduzione nel Mixer, il canale su cui si trova è in ritardo di 5 ms; il Mixer
  ritarda le altre tracce della stessa quantità, quindi tutto resta sincronizzato. Gli output dell'esecuzione non hanno alcun ritardo.
  Il ritardo resta anche con il Limiter su **OFF**, così attivarlo o disattivarlo non sposta mai la traccia.
- Il livello scende in un solo passo, 5 ms prima del picco (non c'è un controllo **Attack**). Una riduzione molto forte si può sentire
  come un clic o uno scricchiolio: in quel caso abbassa piuttosto il livello in ingresso.
- Controlla il livello di ogni campione, non l'onda tra due campioni. Dopo la riproduzione attraverso un convertitore, o l'esportazione
  in un formato compresso come MP3 o AAC, l'onda può superare leggermente il **Ceiling**. Per questo si lascia di solito un po' di
  margine, per esempio -1 dBFS.
- I due canali audio di una traccia stereo vengono abbassati insieme, così l'immagine stereo (la posizione di ogni suono tra sinistra e
  destra) non si sposta.
