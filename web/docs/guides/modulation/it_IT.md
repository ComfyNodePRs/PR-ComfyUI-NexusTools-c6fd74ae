# Modulation {#modulation}

Modulation fa muovere il suono modificandolo in modo lento e regolare, di continuo: un chorus che ispessisce una voce, lo sweep di un flanger, l'altezza che ondeggia in un vibrato, il volume che pulsa in un tremolo, il ronzio da robot o da alieno di un modulatore ad anello, e la velocità instabile di vecchi nastri e vinili.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Modulation**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Molti preset di fabbrica della scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce più piena, raddoppiata o sognante: **Chorus**.
- Uno sweep lento e soffiato, un effetto "jet" o un colore da androide: **Flanger** con un **Delay** breve.
- Una voce che trema (sott'acqua, ubriaca, malata, aliena): **Vibrato**.
- Un volume che pulsa, che martella (un segnale che va e viene, un battito simile a quello di un elicottero): **Tremolo**.
- Robot, Dalek, alieni, voci metalliche: **Ring**.
- La velocità instabile di un nastro consumato, di un grammofono o di un disco in vinile: **Wow / Flutter**.
- Non per cambiare l'altezza in modo fisso: per quello c'è il [Pitch Shift](#doc/guides/pitch_shift). Non per le ripetizioni: per quelle c'è l'[Echo](#doc/guides/echo). Non per allargare una traccia stereo: per quello c'è lo [Stereo Width](#doc/guides/stereo_width).

## Impostazioni {#settings}

- **Profile**: **Default**, poi i profili che portano il nome dei preset del catalogo che lo usano (tabella qui sotto), seguiti dai preset che hai salvato. Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco Profile o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type** (predefinito **Chorus**): il tipo di modulazione. I controlli che il tipo scelto non usa appaiono in grigio (i loro valori restano).
  - **Chorus**: da una a quattro copie del suono, ognuna riprodotta con un piccolo ritardo che varia lentamente, mixate con l'originale: un suono più pieno e più ampio, come più voci insieme.
  - **Flanger**: una sola copia, in ritardo di pochi millisecondi variabili, mixata con l'originale: un "whoosh" cavo che va e viene.
  - **Vibrato**: si sente solo la copia, con il suo ritardo in movimento: l'altezza oscilla su e giù.
  - **Tremolo**: il volume scende e risale regolarmente.
  - **Ring**: un modulatore ad anello. Il suono viene moltiplicato per un tono fisso a **Freq**, che sposta ogni frequenza della voce in alto e in basso di Freq. La voce perde la sua armonia naturale: un suono metallico, da robot.
  - **Wow / Flutter**: la velocità di un nastro o di un disco consumato. Una deriva lenta (wow, 0,55 volte al secondo) più una rapida e più piccola (flutter, 6,5 volte al secondo, al 15 % della profondità); si sente solo la copia.
- **Rate** (da 0,05 a 20 Hz, a passi di 0,01 Hz fino a 1 Hz, poi di 0,1 Hz; predefinito 0,8 Hz; Chorus, Flanger, Vibrato e Tremolo): la velocità della modulazione, in cicli al secondo. **Più lento** (da 0,1 a 1 Hz): un movimento dolce, fluttuante. **Più veloce** (da 5 a 10 Hz): un tremolio nervoso o un flutter.
- **Depth** (da 0 a 20 ms, a passi di 0,1 ms; predefinito 3 ms; Chorus, Flanger, Vibrato e Wow / Flutter): quanto si sposta il ritardo della copia. **Di più**: un'oscillazione d'altezza più forte e uno sweep più ampio. Da 1 a 5 ms per un chorus, da 0,3 a 2 ms per un vibrato, da 0,15 a 1,2 ms per nastro e vinile.
- **Depth** (da 0 a 100 %; predefinito 50 %; Tremolo): quanto scende il volume. **100 %**: fino al silenzio a ogni ciclo. **Di meno**: una pulsazione leggera.
- **Delay** (da 0,1 a 50 ms, a passi di 0,1 ms; predefinito 18 ms; Chorus e Flanger): di quanto sono in ritardo le copie, prima che **Depth** le muova. Da 15 a 30 ms per un chorus, da 0,5 a 5 ms per un flanger (i 18 ms predefiniti sono un valore da chorus: abbassalo per un flanger).
- **Voices** (da 1 a 4; predefinito 2; Chorus): quante copie. **Di più**: un ensemble più pieno. I loro movimenti sono distribuiti in modo uniforme sul ciclo.
- **Freq** (da 1 a 2000 Hz; predefinito 60 Hz; Ring): il tono del modulatore ad anello. **Basso** (da 30 a 60 Hz): un robot che ronza. **Più alto** (da 200 a 500 Hz): un suono metallico, alieno, con parole più difficili da capire. Sotto i 10 Hz circa suona invece come un tremolo rapido.
- **Mix** (da 0 a 100 %; predefinito 40 %; Chorus, Flanger e Ring): quanto suono modulato si sente, miscelato con l'originale. **0 %**: solo l'originale. **100 %**: solo il suono modulato. Vibrato, Tremolo e Wow / Flutter si applicano sempre per intero.

| Profile | Type | Impostazioni |
|---|---|---|
| Default | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1,2 ms |
| Underwater | Vibrato | Rate 0,3 Hz, Depth 1,5 ms |
| Ghost | Chorus | Rate 0,8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0,25 Hz, Depth 1 ms, Delay 1,5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0,4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0,8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0,4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0,8 ms |
| Hallucination | Vibrato | Rate 0,9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0,3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0,3 ms |
| Early Talkies | Wow / Flutter | Depth 0,5 ms |
| Analog Tape | Wow / Flutter | Depth 0,25 ms |
| Vinyl | Wow / Flutter | Depth 0,15 ms |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- I controlli che un tipo nasconde conservano i loro valori: quando torni al **Type** di prima, li ritrovi come li avevi lasciati.
- Con Chorus, Flanger, Vibrato e Wow / Flutter, l'oscillazione d'altezza cresce sia con **Depth** sia con **Rate**: un Rate veloce vuole una Depth piccola (**Alien 2**: 7 Hz, 0,4 ms), uno lento ne sopporta di più (**Underwater**: 0,3 Hz, 1,5 ms).
- **Delay** decide il carattere di Chorus e Flanger: intorno a 1 ms, un flanger che va e viene; da circa 15 ms in su, voci separate (un chorus, una voce raddoppiata).
- **Wow / Flutter** non ha Rate: le sue due velocità sono fisse, e solo **Depth** decide quanto il nastro suona consumato. Nemmeno **Ring** ha Rate: la sua unica velocità è **Freq**.
- Su una traccia stereo, Chorus e Flanger muovono il canale destro con un quarto di ciclo d'anticipo sul sinistro: un'immagine più ampia e in movimento. Vibrato, Tremolo, Ring e Wow / Flutter sono uguali sui due canali.
- Il movimento segue la timeline: è identico a ogni esecuzione, dopo un Continue e dopo un salto della testina in tempo reale.

## Usi cinematografici {#cinematic-uses}

- Vecchie registrazioni: **Gramophone** (**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape** e **Vinyl** (**Processing**) usano **Wow / Flutter** da 1,2 ms (un grammofono consumato) fino a 0,15 ms (un buon disco), con rumore e un [Device](#doc/guides/device) o un [Tone](#doc/guides/tone). **Memory** (**Creative**: 0,8 ms) dà la stessa instabilità a una voce ricordata.
- Robot e creature: **Robot** (Ring 50 Hz, Mix 80 %, poi un [Echo](#doc/guides/echo) breve), **Cyborg** (Ring 55 Hz), **Monster** (Ring 35 Hz, Mix 30 %, dopo un [Pitch Shift](#doc/guides/pitch_shift) verso il basso), **Alien** (un Ring a 380 Hz e un vibrato rapido, dopo un pitch shift verso l'alto), **Android** (un flanger lento, Delay 1,5 ms).
- Sogni e soprannaturale: **Ghost** e **Dream** (un chorus lento, Mix 50 %), **Telepathy** (3 voci), **Hallucination** (un vibrato), **Inner Voice** (un chorus leggero, Mix 15 %).
- **Double Voice** (**Creative**): una voce di chorus in ritardo di 25 ms, che si muove lentamente, più qualche cent di pitch shift: lo stesso attore due volte.
- **Underwater** (**Space**): un vibrato lento dopo una stanza scura.

## Limiti {#limitations}

- **Flanger** non ha feedback: uno sweep dolce, non il "jet" forte e risonante di un flanger hardware.
- **Ring** con **Mix** al 100 % non lascia nulla della voce originale, solo la sua copia spostata: miscelalo (i profili di fabbrica usano dal 25 all'80 %).
- Il movimento è sempre un'onda morbida e regolare (una sinusoide): nessun'altra forma, nessuna sincronizzazione al tempo, nessun movimento casuale. Le voci del chorus si distinguono solo per la loro posizione nel ciclo.
- Vibrato e Wow / Flutter ritardano leggermente il suono (Vibrato almeno 0,5 ms, Wow / Flutter circa 2 ms o più): da solo non si sente, ma si nota se mixi la stessa voce non trattata su un'altra traccia.
- Non c'è **Extend**: i pochi millisecondi che vanno oltre la fine dell'audio vengono tagliati, con una sfumatura di 10 ms.
- Tempo reale ed esecuzione suonano allo stesso modo.
