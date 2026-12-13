# Saturation / Distortion {#saturation-distortion}

Saturation / Distortion arrotonda i picchi dell'onda sonora. In questo modo aggiunge nuovi armonici (toni più acuti legati al suono
originale, il "colore" delle apparecchiature analogiche): da un leggero calore e una certa densità con un **Drive** basso, fino a un
suono chiaramente distorto e aggressivo con un **Drive** alto.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Saturation / Distortion**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Diversi preset di
fabbrica della scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il
[catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel
[Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i
controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?**
all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce che suona esile o troppo pulita: un po' di **Drive** aggiunge calore, densità e presenza (un colore analogico, "da nastro").
- Una voce di mostro, di demone o di robot: un **Drive** alto dà grinta e aggressività, spesso dopo un pitch shift.
- Una voce da radio o da trailer che deve bucare il mix: qualche dB di **Drive**, dosato con il **Mix**.
- Non serve per il suono di un apparecchio preciso (radio, telefono, megafono): per quello c'è l'effetto [Device](#doc/guides/device).
  Non serve per alzare il volume: usa [Gain](#doc/guides/gain).

## Impostazioni {#settings}

![La scheda Saturation / Distortion nell'area FX di un canale del Mixer, profilo Balanced](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**: i profili di fabbrica **Light**, **Balanced** (il predefinito) e **Heavy**, seguiti dai preset che hai salvato. Quando
  sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco **Profile** o
  in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive** (da 0 a 24 dB, a passi di 0,5 dB; predefinito 6 dB): quanto il suono viene spinto nella saturazione. A **0 dB** non cambia
  nulla. **Più alto**: più armonici, un suono più denso con le parti deboli più forti, poi una distorsione evidente. **Più basso**: un
  calore discreto. Da 2 a 6 dB aggiunge colore; da 10 dB in su distorce.
- **Mix** (da 0 a 100 %, a passi dell'1 %; predefinito 100 %): quanto suono saturato si sente, miscelato con l'originale. **0 %** è il
  suono originale. **Più basso**: l'originale resta chiaro e la saturazione aggiunge corpo sotto (la cosiddetta saturazione parallela).
- **Output** (da -24 a +12 dB, a passi di 0,5 dB; predefinito 0 dB): un guadagno applicato alla fine, dopo il **Mix**. Il livello non
  viene mai corretto automaticamente, e il **Drive** alza le parti deboli: circa +2 dB con 6 dB di **Drive**, quasi quanto il **Drive**
  stesso a 24 dB. Abbassa **Output** più o meno della stessa quantità, così passando l'effetto da **ON** a **OFF** confronti il colore e
  non il volume.

| Profilo | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- Un **Mix** basso con un **Drive** alto mantiene chiare le parole e aggiunge grinta sotto.
- Conta ciò che entra: un segnale in ingresso più forte viene saturato di più. Un [Compressor](#doc/guides/compressor) messo prima dà un
  colore più costante.
- **Drive** a 0 dB o **Mix** a 0 %, con **Output** a 0 dB, lascia l'audio esattamente com'è.

## Usi cinematografici {#cinematic-uses}

- **Creative**: **Demon** (8 dB) e **Monster** (12 dB) distorcono dopo un pitch shift; **Demon in Cathedral** (**Combination**) aggiunge
  poi un grande spazio.
- **Processing**: **Advertising** (3 dB), **Movie Trailer** (5 dB, **Mix** 60 %) e **Radio Announcer** (2 dB, **Mix** 50 %) aggiungono
  densità a una voce compressa; **Analog Tape** (5 dB, **Mix** 80 %) apre la sua catena con questo effetto, per un colore da nastro.
- Un altoparlante consumato o una voce in preda alla rabbia: **Heavy** (16 dB, **Output** -3 dB).

## Limiti {#limitations}

- Con **Output** a 0 dB, un campione a fondo scala (0 dBFS, il livello massimo che l'audio digitale può contenere) resta a fondo scala:
  la curva arrotonda i picchi, non li spinge più in alto.
- Una sola curva morbida, identica per la metà superiore e per quella inferiore dell'onda: non c'è un controllo di tono né una scelta del
  tipo di distorsione. Modella il risultato con un [Tone](#doc/guides/tone) messo dopo.
- Le impostazioni più spinte, sui suoni brillanti, aggiungono anche toni aspri non legati al suono originale (l'effetto non lavora a
  una frequenza interna più alta per evitarli). Vanno bene per una distorsione creativa, non per la saturazione discreta del mastering.
- Non aggiunge ritardo; l'esecuzione restituisce ciò che hai sentito in tempo reale.
