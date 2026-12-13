# Gain {#gain}

Gain alza o abbassa il volume di un suono di una quantità fissa, espressa in decibel (dB). Non cambia nient'altro: né il timbro, né la
dinamica, né l'immagine stereo.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Gain**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). La maggior parte dei preset di fabbrica
della scheda **Presets** ne contiene uno (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)).
L'impostazione si trova nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con il controllo sotto. Ogni modifica si sente
subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede
dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Riportare una catena di effetti al livello del suono non trattato, così passando da **ON** a **OFF** confronti il suono e non il
  volume.
- Spingere di più o di meno l'effetto successivo: messo prima di un [Compressor](#doc/guides/compressor), di un
  [Limiter](#doc/guides/limiter) o di un [Saturation / Distortion](#doc/guides/saturation), cambia quanto lavorano.
- Non serve per uniformare il livello nel tempo: per quello c'è il [Compressor](#doc/guides/compressor). Non serve per il livello di
  un'intera traccia nel mix: lo regola il fader **Level** del canale nel [Mixer](#doc/nodes/NexusTools_Mixer).

## Impostazioni {#settings}

![La scheda Gain nell'area FX di un canale del Mixer](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain** (da -24 a +24 dB, a passi di 0,1 dB; predefinito 0 dB): un cursore con il relativo campo in dB. **Più alto**: più forte;
  +6 dB raddoppiano circa l'ampiezza dell'onda sonora. **Più basso**: più piano; -6 dB la dimezzano. A **0 dB** l'audio resta
  esattamente com'è. Un valore digitato fuori dall'intervallo tra -24 e +24 dB viene rifiutato (il campo diventa rosso) e resta il valore
  precedente.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- In una catena, Gain agisce nel punto in cui si trova: prima di un [Compressor](#doc/guides/compressor) cambia quanto il suono viene
  compresso, dopo cambia solo il volume del risultato.
- Gain non ha profili: per questo effetto i controlli **Profile**, **Save Profile** e **Load Profile** degli altri effetti non
  compaiono. Più Gain nella stessa catena si sommano.

## Usi cinematografici {#cinematic-uses}

- I preset di fabbrica usano Gain per allineare il proprio volume a quello della voce non trattata: per esempio +2,5 dB in
  **Walkie-Talkie**, +10 dB in **AM Radio**, -3,5 dB in **Cathedral**, -9 dB in **Megaphone**. Di solito è l'ultimo effetto del preset.
- Nei preset **Processing** (**Clean Dialogue**, **Voice Over**, **Podcast**...) si trova tra il [Compressor](#doc/guides/compressor) e
  il [Limiter](#doc/guides/limiter) finale: decide il volume finale della voce, e il Limiter prende i picchi.

## Limiti {#limitations}

- Gain non limita mai la propria uscita: un aumento può spingere i picchi oltre 0 dBFS (il livello massimo che l'audio digitale può
  contenere) e mandarli in clipping. Se il risultato non deve andare in clipping, metti un [Limiter](#doc/guides/limiter) dopo il Gain.
- Non aggiunge ritardo; l'esecuzione restituisce ciò che hai sentito in tempo reale.
- I workflow e i preset del Mixer salvati quando questo effetto si chiamava **Test Gain** si aprono senza modifiche: è lo stesso
  effetto, con il nuovo nome.
