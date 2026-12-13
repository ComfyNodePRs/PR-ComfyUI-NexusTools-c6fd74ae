# Signal {#signal}

Signal danneggia la trasmissione stessa: la voce si interrompe, va e viene, perde pacchetti, si inceppa in glitch digitali, si spegne del tutto o emerge mentre qualcuno sintonizza una radio.

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Signal**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). I preset **Transmission** e diversi preset **Device** lo usano già (scheda **Presets**, [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); mentre le regoli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda **FX**, o quello all'estremità destra della fila di schede FX del canale, apre questa pagina.

## Quando usarlo {#when-to-use-it}

- Una radio o una telefonata con cattiva ricezione: brevi interruzioni, affievolimenti lenti, pacchetti persi.
- Un guasto digitale: inceppamenti e glitch sgranati, una videochiamata che si spezza.
- Un momento chiave del racconto: il segnale si perde in un istante preciso, oppure una voce emerge dal rumore mentre qualcuno sintonizza una radio.
- I bassi e gli acuti tagliati, la distorsione e il colore lo-fi dell'apparecchio: usa [Device](#doc/guides/device). Scariche, fruscio o ronzio: [Noise](#doc/guides/noise). Squelch e roger beep alla fine di una trasmissione: [Radio Events](#doc/guides/radio_events).

## Impostazioni {#settings}

- **Profile**: **Default**, poi le impostazioni che Signal ha nei preset di fabbrica, con il nome del preset (CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), seguite dai tuoi preset. Quando sposti un controllo, al nome del profilo si aggiunge "· Modified". **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (predefinito Dropout): che cosa succede alla trasmissione. I controlli che il tipo scelto non usa appaiono in grigio (i loro valori restano).
- **Dropout** (**Rate**, **Length**, **Depth**, **Seed**): il suono sparisce per brevi istanti, a caso: in media **Rate** interruzioni al secondo, ognuna lunga **Length**, con un calo pari a **Depth**.
- **Fading** (**Rate**, **Depth**, **Seed**): il livello varia lentamente e senza scatti, come su una stazione AM o a onde corte lontana. **Rate** nuovi livelli al secondo, ognuno scelto a caso tra 0 dB e meno **Depth**.
- **Packet Loss** (**Length**, **Loss**, **Seed**): la voce che si spezza a scatti, robotica, di una chiamata da cellulare o via internet. Queste chiamate inviano la voce in brevi pezzi (pacchetti), qui lunghi **Length**; alcuni vanno persi. Un pacchetto perso viene sostituito da quello precedente, a metà livello (6 dB in meno); un secondo pacchetto perso di fila resta muto.
- **Glitch** (**Rate**, **Length**, **Seed**): in media **Rate** volte al secondo, un tratto lungo **Length** si inceppa: il suo primo quarto si ripete quattro volte, con una grana grossolana e sgranata.
- **Signal Lost** (**At**, **Seed**): negli 0,8 s che precedono **At** spariscono sempre più frammenti di suono da 30 ms; da **At** fino alla fine non c'è più nulla.
- **Radio Tuning** (**At**, **Noise**, **Seed**): all'inizio la voce è esile (solo da 700 Hz a 2,2 kHz), sotto le scariche e un fischio che scende di tono, al livello **Noise**; poi si schiarisce gradualmente ed è del tutto pulita ad **At**. Le scariche e il fischio seguono le regioni del canale, come quelli di [Noise](#doc/guides/noise#limitations).
- **Rate** (da 0,05 a 10 al secondo; predefinito 0,5/s; **Dropout**, **Fading**, **Glitch**): la frequenza degli eventi. **Più alto**: interruzioni o glitch più frequenti, un affievolimento più rapido e nervoso. **Più basso**: eventi rari, una deriva lenta.
- **Length** (da 5 a 1000 ms; predefinito 80 ms; **Dropout**, **Packet Loss**, **Glitch**): la durata di un'interruzione, di un pacchetto o di un glitch. 20 ms è un tipico pacchetto vocale; tra 50 e 200 ms si ottengono buchi o inceppamenti ben udibili.
- **Depth** (da 0 a 90 dB; predefinito 60 dB; **Dropout**, **Fading**): di quanto cala il livello. Da 60 dB in su: il suono sparisce. Da 3 a 6 dB: una leggera ondulazione; da 12 a 20 dB: un segnale chiaramente instabile.
- **Loss** (da 0 a 50 %; predefinito 5 %; solo **Packet Loss**): quanti pacchetti vanno persi. Dopo un pacchetto perso spesso va perso anche il successivo, quindi in totale se ne perde un po' di più (circa il 7 % con il 5 %, il 14 % con il 10 %). Dall'1 al 3 %: un singhiozzo occasionale; dal 10 % in su: una chiamata che si spezza.
- **At** (da 0 a 600 s; predefinito 3,5 s; **Signal Lost**, **Radio Tuning**): il momento in cui il segnale sparisce, o in cui la radio è sintonizzata, in secondi dall'inizio della timeline del canale.
- **Noise** (da -60 a 0 dB; predefinito -20 dB; solo **Radio Tuning**): il livello del fischio e delle scariche. **Più basso**: la voce emerge prima e più pulita.
- **Seed** (da 0 a 9999; predefinito 1; tutti i tipi): quale schema casuale viene riprodotto: dove cadono le interruzioni, quali pacchetti vanno persi, la curva dell'affievolimento, le scariche. Lo stesso **Seed** dà sempre esattamente lo stesso schema; un altro **Seed** ne dà un altro, altrettanto casuale.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- **Rate** e **Length** insieme stabiliscono quanto suono viene colpito: **Dropout** e **Glitch** colpiscono circa **Rate** × **Length** del tempo (0,5/s × 80 ms = 4 % del tempo). Quando **Rate** × **Length** arriva a 1, ogni tratto viene colpito.
- **Dropout** e **Signal Lost** hanno dissolvenze di 3 ms ai bordi, quindi non producono clic. **Packet Loss** e **Glitch** commutano di colpo, quindi i loro bordi possono fare clic, come i veri errori digitali.
- **Packet Loss** ripete ciò che è venuto subito prima: su una vocale tenuta suona fluido, sul parlato suona robotico.
- Metti Signal dopo [Device](#doc/guides/device), perché i buchi taglino il suono dell'apparecchio, e prima di [Noise](#doc/guides/noise) se le scariche devono continuare attraverso i buchi (il preset **Bad Reception**: Device, due Signal, poi Noise).
- Puoi sovrapporre più effetti Signal (**Fading** e **Dropout** insieme). Due effetti dello stesso tipo con lo stesso **Seed** colpiscono negli stessi istanti: assegna loro **Seed** diversi.

## Usi cinematografici {#cinematic-uses}

- Una radio lontana: il profilo **Signal Fading** (**Fading**, 0,35/s, 18 dB), oppure **AM Radio** (0,25/s, 3 dB) per una deriva leggera.
- Un walkie-talkie al limite della portata: **Bad Reception** (**Fading** 12 dB) con **Bad Reception 2** (**Dropout**, 60 ms, 40 dB).
- Una videochiamata o una chiamata da cellulare che si spezza: **Packet Loss** (20 ms, 12 %); **Mobile Phone** (3 %) per qualche singhiozzo occasionale.
- Una trasmissione corrotta: **Digital Glitch** (1,5/s, 140 ms).
- Il segnale muore nel momento cruciale: **Signal Lost** (**At** 3,2 s) con scariche di [Noise](#doc/guides/noise) che continuano dopo.
- Una voce trovata girando la manopola: **Radio Tuning** (**At** 1,8 s).

## Limiti {#limitations}

- Imita ciò che si sente quando una trasmissione si guasta; non simula una vera rete né un vero codec telefonico.
- Gli schemi casuali si contano dall'inizio dell'audio elaborato dal canale (la sua timeline), non dal punto in cui parte la riproduzione: ogni esecuzione, ogni **Continue** e ogni salto a un altro punto durante l'ascolto in tempo reale danno lo stesso risultato nello stesso istante.
- Non aggiunge né ritardo né coda; il suono in tempo reale e l'esecuzione danno lo stesso risultato.
