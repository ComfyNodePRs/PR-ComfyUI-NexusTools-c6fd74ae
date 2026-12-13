# Tone {#tone}

Tone è un modo rapido per scolpire il timbro di una voce: elimina il rimbombo, aggiunge corpo o aria, toglie l'effetto "scatola" e porta la voce in primo piano. Ha filtri propri e non modifica mai l'[EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx) del canale.

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Tone**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Molti preset di fabbrica lo usano già (scheda **Presets**, [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); mentre le regoli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda **FX**, o quello all'estremità destra della fila di schede FX del canale, apre questa pagina.

## Quando usarlo {#when-to-use-it}

- Pulizia dei dialoghi prima di un compressore: un **Low Cut** contro il rimbombo e i rumori di maneggiamento del microfono, un po' meno **Mud** per una voce più chiara.
- Una voce da radio o da trailer: più **Warmth** e **Presence**, un tocco di **Air**.
- Un personaggio dal suono ovattato o spento (un sogno, una voce interiore, una perdita d'udito): **Air** e **Presence** abbassati.
- Una correzione precisa su una frequenza a tua scelta: in questo caso usa l'EQ del canale, perché le frequenze di Tone sono fisse.
- Il suono di un telefono, di una radio o di un altoparlante: usa [Device](#doc/guides/device), che taglia anche i bassi e gli acuti e aggiunge le risonanze e la distorsione dell'apparecchio.

## Impostazioni {#settings}

- **Profile**: **Default**, poi le impostazioni che Tone ha nei preset di fabbrica, con il nome del preset (Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), seguite dai tuoi preset. Quando sposti un controllo, al nome del profilo si aggiunge "· Modified". **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets). Il profilo **Default** non è neutro: **Low Cut** 80 Hz, **Warmth** +2 dB, **Mud** 0 dB, **Presence** +3 dB, **Air** +2 dB, **Output** 0 dB.
- **Low Cut** (Off, da 1 Hz a 1 kHz; predefinito 80 Hz): elimina in modo graduale il suono sotto questa frequenza (12 dB per ottava: 12 dB in meno alla metà della frequenza). **Più alto**: suono più esile, meno rimbombo e meno boom; oltre i 300 Hz, una voce piccola, da telefono. **Più basso** / Off: tutti i bassi. Per i dialoghi si usa di solito un valore tra 60 e 120 Hz.
- **Warmth** (da -12 a +12 dB; predefinito +2 dB): alza o abbassa tutto ciò che sta sotto i 150 Hz circa (un filtro shelving dei bassi, o "low shelf"). **Più alto**: più pieno, più profondo, più vicino (la "voce da radio"). **Più basso**: più leggero, più esile.
- **Mud** (da -12 a +12 dB; predefinito 0 dB): alza o abbassa una banda centrata su 350 Hz (un filtro a campana: massimo a quella frequenza, sempre meno man mano che ci si allontana). **Più basso** (negativo): più chiaro, meno "scatolato" o "di cartone". **Più alto**: più denso, ovattato. Da -2 a -3 dB è una pulizia classica per i dialoghi.
- **Presence** (da -12 a +12 dB; predefinito +3 dB): una campana centrata su 4 kHz, dove il parlato è più intelligibile. **Più alto**: più in avanti e più comprensibile, aspro se esageri. **Più basso**: più indietro, più morbido, più spento.
- **Air** (da -12 a +12 dB; predefinito +2 dB): alza o abbassa tutto ciò che sta sopra gli 11 kHz circa (un filtro shelving degli acuti, o "high shelf"). **Più alto**: più brillante, più arioso, più aperto. **Più basso**: più scuro, ovattato, più datato.
- **Output** (da -24 a +24 dB; predefinito 0 dB): un guadagno applicato dopo la correzione timbrica. Gli aumenti alzano il volume: abbassa **Output** più o meno di quanto hai aggiunto, per tornare al livello di partenza.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- L'ordine è fisso: **Low Cut**, poi **Warmth**, **Mud**, **Presence**, **Air** e infine **Output**. Ogni banda lavora sulle proprie frequenze, quindi le bande si influenzano pochissimo.
- Con **Low Cut** su Off e tutti i guadagni a 0 dB, il suono resta invariato.
- Gli aumenti spingono di più anche gli effetti successivi: un compressore lavora di più, un limiter prende più picchi.
- Nei preset **Processing**, Tone viene per primo, prima di un compressore e di un limiter: così il compressore reagisce alla voce già modellata.

## Usi cinematografici {#cinematic-uses}

- Dialogo pulito: il profilo **Clean Dialogue** (**Low Cut** 80 Hz, **Mud** -2 dB, **Presence** +1,5 dB), oppure **Cinema Dialogue** per un po' più di peso e di aria.
- Trailer o annunciatore radiofonico: **Movie Trailer** o **Radio Announcer** (**Warmth** da +4 a +6 dB, **Presence** da +2,5 a +3 dB, **Air** +2 dB), seguiti da un compressore.
- Voce intima: **ASMR** (**Low Cut** 40 Hz, **Warmth** +4 dB, **Air** +5 dB).
- Udito ovattato: **Hearing Loss** (**Presence** -6 dB, **Air** -12 dB), poi [Device](#doc/guides/device) e un fischio nelle orecchie da [Noise](#doc/guides/noise).
- Dietro una finestra: **Behind Glass** (**Low Cut** 250 Hz) dopo [Perspective](#doc/guides/perspective).

## Limiti {#limitations}

- Le cinque frequenze e la pendenza del **Low Cut** sono fisse: non puoi spostare una banda né renderla più stretta o più larga. L'EQ del canale invece sì.
- Modella tutto il suono allo stesso modo, forte o piano: non può domare le "s" aspre solo quando compaiono, né eliminare il rumore.
- Con un audio a bassa frequenza di campionamento (sotto i 24 kHz circa), **Air** scende al 45 % della frequenza di campionamento, il valore più alto raggiungibile in quel caso.
- Non aggiunge né ritardo né coda; il suono in tempo reale e l'esecuzione danno lo stesso risultato.
