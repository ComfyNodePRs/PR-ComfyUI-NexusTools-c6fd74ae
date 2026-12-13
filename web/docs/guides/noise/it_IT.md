# Noise {#noise}

Noise aggiunge un suono proprio sopra il segnale in ingresso: le scariche di una radio, il fruscio di un nastro, il crepitio di un vinile, il ronzio della rete elettrica, il disturbo ronzante di un cellulare, il fischio di un larsen, un fischio continuo o il rombo grave di un motore. Non elimina mai il rumore.

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Noise**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Molti preset di fabbrica lo usano già, spesso due o tre volte (scheda **Presets**, [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); mentre le regoli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda **FX**, o quello all'estremità destra della fila di schede FX del canale, apre questa pagina.

## Quando usarlo {#when-to-use-it}

- Il fondo di una trasmissione o di un vecchio supporto: le scariche di una radio, il fruscio di un nastro o dell'FM, il crepitio di un disco o di una vecchia linea telefonica.
- Problemi elettrici: il ronzio di rete, il disturbo di un cellulare vicino a un altoparlante, il larsen di un impianto di diffusione.
- Suono soggettivo: il fischio dell'acufene dopo un'esplosione, un tono acuto per una perdita d'udito.
- Un tappeto di fondo per un veicolo o una cabina: **Rumble**.
- Per eliminare il rumore da una registrazione usa invece [Gate / Expander](#doc/guides/gate_expander). Interruzioni o un segnale che muore: [Signal](#doc/guides/signal). Colpi di squelch e roger beep: [Radio Events](#doc/guides/radio_events).

## Impostazioni {#settings}

- **Profile**: **Default**, poi le impostazioni che Noise ha nei preset di fabbrica, con il nome del preset e un numero quando un preset lo usa più di una volta (CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... 39 in tutto), seguite dai tuoi preset. Quando sposti un controllo, al nome del profilo si aggiunge "· Modified". **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (predefinito Static): il tipo di suono aggiunto. I controlli che il tipo scelto non usa appaiono in grigio (i loro valori restano).
- **Static**: le scariche di una radio, un soffio tra 300 Hz e il valore di **Color**.
- **Hiss**: un fruscio brillante tra 2,5 e 12 kHz (nastro, FM, una linea aperta).
- **Crackle**: clic e scoppiettii casuali, **Density** al secondo (un disco, una vecchia linea telefonica).
- **Hum**: il ronzio di rete, un tono grave a **Freq** più cinque armonici superiori (50 Hz in Europa, 60 Hz in Nord America; 400 Hz sugli aerei).
- **Interference**: il ronzio a 217 Hz che un vecchio cellulare (GSM) produce in un altoparlante vicino, e che si accende e si spegne a caso a scatti di 0,7 s.
- **Feedback**: un larsen a **Freq**, con una leggera oscillazione, che cresce finché il segnale in ingresso supera **Threshold**.
- **Tone**: un tono puro (un'onda sinusoidale) a **Freq**, costante o in dissolvenza (**Fade**): un fischio nelle orecchie, un tono di prova, il fischio di riga di una TV.
- **Rumble**: un rombo profondo che cresce e cala lentamente, tra 20 e 90 Hz (un motore, una cabina, il vento sul microfono).
- **Level** (da -90 a 0 dBFS; predefinito -40 dB): il livello del suono aggiunto, indipendente da quello dell'ingresso. I dBFS si contano all'ingiù a partire da 0, il livello massimo che l'audio digitale può contenere. **Level** è il volume medio del rumore (il suo livello RMS); per **Crackle** e **Feedback** è il loro picco. **Più alto**: più rumore. Un tappeto di rumore sotto i dialoghi sta di solito tra -60 e -40 dB; i picchi del crepitio tra -26 e -14 dB.
- **Color** (da 500 Hz a 16 kHz; predefinito 6 kHz; solo **Static**): la frequenza più alta delle scariche. **Più basso**: più scuro e più rotondo, come l'AM o una radiolina economica. **Più alto**: più brillante, più aspro.
- **Freq** (Frequency, la frequenza; da 20 Hz a 20 kHz; predefinito 50 Hz; **Hum**, **Feedback** e **Tone**): la frequenza di rete di **Hum**, oppure l'altezza del larsen o del tono. Un larsen sta di solito tra 2 e 4 kHz; un acufene tra 4 e 8 kHz.
- **Density** (da 0,1 a 100 al secondo; predefinito 10/s; solo **Crackle**): quanti clic al secondo. **Più bassa**: scoppiettii radi. **Più alta**: un crepitio fitto, "da frittura".
- **Follow** (da 0 a 100 %; predefinito 0 %; tutti i tipi tranne **Feedback**): quanto il rumore suona solo mentre l'ingresso supera **Threshold**. 0 %: sempre, anche nelle pause. 100 %: solo sotto il suono, muto nelle pause (come un rumore che arriva insieme alla trasmissione).
- **Threshold** (da -80 a 0 dB; predefinito -45 dB; visibile con **Feedback**, oppure quando **Follow** è sopra 0 %): con **Follow**, il livello d'ingresso che conta come suono. Con **Feedback**, il livello d'ingresso a cui parte il larsen, che raggiunge il suo **Level** pieno circa 12 dB più in alto. **Più bassa**: il rumore suona, o il larsen parte, anche su parole più deboli.
- **Fade** (Off, da 0,05 a 60 s; predefinito Off; solo **Tone**): il tono si affievolisce a partire dall'inizio della timeline del canale; dopo **Fade** secondi è circa 9 dB più basso, e continua ad affievolirsi. Off: costante.
- **Seed** (da 0 a 9999; predefinito 1; **Static**, **Hiss**, **Crackle**, **Interference** e **Rumble**): quale schema casuale viene riprodotto (per **Interference**, solo i suoi scatti di accensione e spegnimento). Lo stesso **Seed** dà sempre esattamente lo stesso rumore; un altro **Seed** dà un altro schema dello stesso tipo, altrettanto casuale. **Hum**, **Feedback** e **Tone** non sono casuali e non hanno **Seed**.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- Noise si somma all'ingresso, non lo elabora: l'ingresso passa invariato e il suono aggiunto ha un proprio livello fisso. Abbassa il rumore con **Level**, non con il fader del canale (che abbassa anche la voce).
- Conta la posizione nella catena. Dopo [Device](#doc/guides/device), il rumore conserva tutta la sua gamma di frequenze, come un disturbo sulla linea. Prima di Device, viene filtrato e distorto insieme alla voce, come un rumore della stanza captato dal microfono (il preset **Aircraft Radio** mette il suo **Rumble** prima del Device).
- Puoi sovrapporre più effetti Noise (scariche, crepitio e ronzio insieme). Due effetti dello stesso tipo con lo stesso **Seed** riproducono esattamente lo stesso rumore: assegna loro **Seed** diversi.
- **Static**, **Hiss**, **Crackle** e **Rumble** sono diversi in ciascun canale di una traccia stereo (un rumore ampio); **Hum**, **Interference** e **Tone** sono identici nei due canali.

## Usi cinematografici {#cinematic-uses}

- Radio CB: il preset **CB Radio** sovrappone **Static** (-40 dB, **Color** 4 kHz), **Crackle** (-24 dB, 6/s) e un debole **Tone** a 1,65 kHz dopo un [Device](#doc/guides/device).
- Vecchio disco: **Vinyl** (**Crackle** -22 dB) e **Vinyl 2** (**Hiss** -60 dB); **Gramophone** usa un crepitio più fitto (14/s, -16 dB).
- Il disturbo di un telefono durante una riunione: il profilo **Interference** (-36 dB).
- Il larsen del microfono durante un discorso: **Feedback** (2,6 kHz, **Threshold** -35 dB, **Level** -24 dB): il fischio arriva sulle parole più forti.
- Dopo un'esplosione: **Tinnitus** (**Tone** 6,8 kHz, -28 dB, **Fade** 4 s), con la voce resa ovattata da [Tone](#doc/guides/tone).
- Dentro un'auto o un aereo: **Rumble**, come in **Car Interior** (-48 dB) o **Aircraft Cabin** (-40 dB).
- Vecchia TV: **Vintage TV** (**Hum** a 60 Hz) e **Vintage TV 2** (un **Tone** a 15,734 kHz, il fischio di riga di un televisore NTSC).

## Limiti {#limitations}

- Il rumore è generato, non registrato: è una texture convincente, non una registrazione sul campo di un apparecchio reale.
- **Feedback** è un larsen sintetico: segue il livello dell'ingresso e non supera mai il suo **Level**, quindi non può andare fuori controllo come un vero larsen tra un microfono e un altoparlante.
- Gli schemi casuali e il **Fade** di **Tone** si contano dall'inizio dell'audio elaborato dal canale (la sua timeline), non dal punto in cui parte la riproduzione: ogni esecuzione, ogni **Continue** e ogni salto a un altro punto durante l'ascolto in tempo reale danno lo stesso rumore nello stesso istante.
- Il rumore segue le regioni del canale, mai il livello dell'audio: suona per tutta ogni regione (anche in un silenzio al suo interno) e, senza regioni, su tutto il canale, anche silenzioso; si ferma fuori dalle regioni e dove l'audio del canale finisce, mentre le code dei riverberi continuano. Non aggiunge né una coda propria né ritardo.
