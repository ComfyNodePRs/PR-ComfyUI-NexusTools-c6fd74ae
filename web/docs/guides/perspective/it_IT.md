# Perspective {#perspective}

Perspective colloca il suono nella scena: vicino al microfono o lontano, dietro una porta, un muro o un vetro, attraverso una maschera o un casco, sentito da un solo orecchio, mentre si avvicina, si allontana o passa. Una sorgente in movimento può avere il suo effetto Doppler: l'altezza sale mentre si avvicina e scende mentre si allontana, come una sirena che passa. Perspective cambia il livello, gli acuti, i bassi e i tempi di arrivo del suono come fanno la distanza e gli ostacoli; non aggiunge nessuna stanza (niente riverbero).

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Perspective**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Puoi anche aggiungere un preset di fabbrica che lo usa (scheda **Presets**, vedi il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si modificano nell'area **FX** del canale a cui è collegato l'FX Loader: una traccia o il Master del [Mixer](#doc/nodes/NexusTools_Mixer), oppure un canale del [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Mentre regoli i controlli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda FX e il **?** all'estremità destra della fila di schede FX del canale aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Un personaggio fuori campo, dall'altra parte della strada o in fondo al set: **Distance** con **Level** e **Air** lo rende più debole e più spento, «più lontano».
- Una voce nella stanza accanto, dietro una porta o una finestra, fuori da un'auto: i controlli di occlusione (l'occlusione è un ostacolo tra la sorgente e chi ascolta; **Occl. LP**, **Occl. Loss**, la risonanza).
- Una voce attraverso una maschera antigas, un casco spaziale o da sotto una coperta: un'occlusione leggera con una risonanza.
- Una voce vicina e intima (voce fuori campo, ASMR, podcast): **Proximity** aggiunge i bassi di un microfono usato da vicino.
- Un'auto, un drone o un personaggio che si avvicina, si allontana o passa: **Motion** con **Doppler**.
- Un pensiero o una radio sentiti da un solo orecchio, su una traccia stereo: **Ear**.
- Non per la stanza intorno al suono (riflessioni, coda del riverbero): per quella c'è lo [Space](#doc/guides/space); mettilo dopo Perspective per una voce lontana in una sala. Non per il suono di un telefono o di una radio: per quello c'è il [Device](#doc/guides/device). Non per modellare il timbro in generale: per quello c'è il [Tone](#doc/guides/tone). Non per collocare a sinistra o a destra una traccia mono: usa il controllo **Pan** della traccia nel [Mixer](#doc/nodes/NexusTools_Mixer).

## Impostazioni {#settings}

Nell'area FX del Mixer e del Voice Changer, **Simple** mostra le impostazioni essenziali (**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**) e **Advanced** le mostra tutte. Un'impostazione nascosta mantiene il suo valore e resta applicata (vedi [Controlli degli FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, poi le impostazioni dei preset di fabbrica, che ne portano il nome: **Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast**; seguiti dai preset che hai salvato. Quando sposti un controllo, il profilo risulta modificato (per esempio **Behind Door · Modified**, oppure **Custom**). **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Motion** (predefinito **Static**): **Static**: la sorgente resta a **Distance**. **Approaching**: va da **From** a **To**. **Moving Away**: da **To** a **From**. **Pass-By**: passa davanti a chi ascolta: è a **From** all'inizio e alla fine del movimento, a **To** (il punto più vicino) a metà.
- **Distance** (visibile con Static; da 0,05 a 500 m; predefinito 5 m): quanto è lontana la sorgente. **Più alto**: più debole (con **Level**) e più spenta (con **Air**). **Più basso**: più forte e più brillante; più vicino di **Ref.** il suono diventa più forte dell'originale.
- **From** (visibile con un movimento; da 0,5 a 500 m; predefinito 20 m): con Approaching / Moving Away, la distanza lontana; con Pass-By, la distanza alle due estremità.
- **To** (visibile con un movimento; da 0,5 a 500 m; predefinito 1,5 m): con Approaching / Moving Away, la distanza vicina; con Pass-By, la distanza minima.
- **Start** (visibile con un movimento; da 0 a 600 s; predefinito 0,5 s): quando parte il movimento, in secondi della timeline. Con Approaching / Moving Away, prima di quel momento la sorgente resta ferma alla sua prima distanza. Con Pass-By, la sorgente si muove sempre a velocità costante e si trova a **From** nell'istante **Start**.
- **Duration** (visibile con un movimento; da 0,1 a 600 s; predefinito 4 s): quanto dura il movimento. Approaching e Moving Away partono e si fermano con dolcezza, poi la sorgente resta alla sua ultima distanza; con Pass-By la sorgente continua ad allontanarsi anche dopo. **Più basso**: un movimento più rapido, un effetto Doppler più forte.
- **Doppler** (visibile con un movimento; da 0 a 100 %; predefinito 100 %): quanto è forte il cambio d'altezza di una sorgente in movimento. **100 %**: l'effetto reale, con il suono che viaggia a 343 m/s. **Più basso**: un cambio d'altezza più piccolo. **0 %**: nessun cambio.
- **Ref.** (Reference distance, distanza di riferimento; da 0,1 a 10 m; predefinito 1 m): la distanza alla quale il suono conserva il proprio livello, e oltre la quale **Air** comincia a spegnerlo.
- **Level** (Level Follow; da 0 a 100 %; predefinito 100 %): quanto il livello segue la distanza. **100 %**: la legge naturale, -6 dB ogni volta che la distanza raddoppia oltre **Ref.** (5 m con una Ref. di 1 m: circa -14 dB). **Più basso**: un calo più dolce. **0 %**: il livello resta com'è, cambiano solo il timbro e i tempi.
- **Air** (Off / On; predefinito On): gli acuti che l'aria assorbe con la distanza. Le frequenze sopra i 5 kHz circa scendono di 0,08 dB per metro oltre **Ref.**, al massimo di 24 dB. Appena percettibile da vicino, nettamente più spento oltre i 50-100 m.
- **Proximity** (da -12 a +12 dB; predefinito 0 dB): i bassi in più che un microfono raccoglie molto vicino alla bocca (l'effetto prossimità): alza o abbassa le frequenze sotto i 120 Hz circa. **Più alto**: più caldo e più pieno, «attaccato al microfono». **Più basso**: più esile, come da un microfono lontano o piccolo. Non segue **Distance**: regolalo tu.
- **Occl. LP** (Occlusion Low-Pass, passa-basso di occlusione; da 0 a 20000 Hz; predefinito Off): la frequenza più alta che passa ancora attraverso l'ostacolo (porta, muro, maschera); tutto quello che sta sopra viene tagliato. **Off** a 0. **Più basso**: più ovattato (un muro intorno ai 400 Hz, una porta intorno ai 900 Hz, un vetro intorno ai 3500 Hz). **Più alto**: un ostacolo più leggero.
- **Occl. Slope** (Occlusion Slope, pendenza del taglio; attivo quando **Occl. LP** è attivo; **12 dB/oct** o **24 dB/oct**; predefinito 12 dB/oct): quanto è netto il taglio degli acuti sopra **Occl. LP**. **24 dB/oct**: un ostacolo spesso e solido. **12 dB/oct**: più morbido, più naturale per un vetro o un tessuto.
- **Occl. Loss** (Occlusion Loss, perdita attraverso l'ostacolo; da 0 a 60 dB; predefinito 0 dB): il livello che si perde attraverso l'ostacolo, qualunque sia **Occl. LP**.
- **Res. Freq** (Resonance Frequency, frequenza di risonanza; da 0 a 8000 Hz; predefinito Off): l'altezza della risonanza propria dell'ostacolo, la nota su cui vibra (il rimbombo di una porta, il suono metallico di un casco). **Off** a 0.
- **Res. Gain** (Resonance Gain, guadagno della risonanza; attivo quando **Res. Freq** è attivo; da -12 a +18 dB; predefinito 0 dB): quanto la risonanza viene esaltata o attenuata. A 0 dB la risonanza non ha effetto.
- **Res. Q** (Resonance Q; attivo quando **Res. Freq** è attivo; da 0,3 a 10; predefinito 1,5): quanto è stretta la risonanza. **Più alto**: una nota stretta e squillante. **Più basso**: una colorazione ampia.
- **Ear** (**Both**, **Left** o **Right**; predefinito **Both**): suono sentito da un solo orecchio, su una traccia stereo: l'altro orecchio riceve il suono più spento, 7 dB più debole e 0,65 ms più tardi (l'ombra della testa). Una traccia mono resta mono: collocala con il suo **Pan**.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- All'interno dell'effetto l'ordine è: l'ostacolo (**Occl. LP**, la risonanza, **Occl. Loss**), poi **Proximity**, poi la distanza (**Air**, il ritardo del Doppler, **Level**), poi **Ear**.
- **Distance** (o, con un movimento, la distanza che cambia) comanda **Level** e **Air**, entrambi misurati a partire da **Ref.**. Con **Level** a 0 % e **Air** su Off, **Distance** non ha effetto su una sorgente ferma.
- Nei preset di ostacolo (da **Behind Door** a **Through Helmet**) **Distance** è uguale a **Ref.** (1 m): la variazione di livello viene solo da **Occl. Loss**. I preset di distanza cambiano il livello di proposito (una voce lontana è più debole); i preset di voce vicina (**Close**, **Voice Over**, **Radio Announcer**, **Podcast**) lo mantengono, con **Level** a 0 % e **Air** su Off.
- **Default** è una sorgente a 5 m con **Level** al 100 %: aggiungere Perspective abbassa il suono di circa 14 dB. Per compensare, alza la traccia oppure abbassa **Level**.
- Con un movimento, **Doppler** fa arrivare il suono tanto più tardi quanto più la sorgente è lontana dal suo punto più vicino (circa 1 s ogni 343 m al 100 %), come nella realtà: il cambio d'altezza nasce da questo ritardo che varia.
- Su una traccia stereo, **Pass-By** sposta anche la sorgente da sinistra a destra mentre passa.

## Usi cinematografici {#cinematic-uses}

- Voce fuori campo: **Distant** (8 m, **Level** 50 %) o **Very Distant** (30 m); aggiungi uno [Space](#doc/guides/space) dopo, per la stanza.
- Una lite nella stanza accanto: **Behind Wall** (**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, una risonanza a 120 Hz) o **Next Room** (1500 Hz, 6 dB).
- Qualcuno che bussa e parla dietro la porta: **Behind Door** (900 Hz, 24 dB/oct, 8 dB, una risonanza a 250 Hz).
- Una vetrina o il vetro di una sala regia: **Behind Glass** (3500 Hz, 12 dB/oct, 10 dB, una risonanza stretta e squillante a 2200 Hz).
- Dentro o fuori da un'auto: **Inside Vehicle**, **Outside Vehicle**.
- Maschera antigas o astronauta: **Through Mask** (un leggero taglio a 4500 Hz), **Through Helmet** (2500 Hz con una risonanza a 650 Hz a +8 dB); per la radio, abbinalo a un Device.
- Narrazione o podcast: **Voice Over**, **Radio Announcer**, **Podcast** (0,3 m, **Proximity** da +2 a +5 dB, livello invariato).
- Un'auto che passa: **Doppler** (Pass-By da 30 m a 3 m in 4,6 s); **Approaching** e **Moving Away** (da 25 m a 1,5 m in 4,2 s) per un arrivo o una partenza. Imposta **Start** sul momento giusto della scena.
- Il fischio nelle orecchie dopo un'esplosione: il preset **Tinnitus** (famiglia Creative) usa l'effetto ovattato di Perspective.

## Limiti {#limitations}

- Non è una simulazione di stanza né un panner 3D: niente riflessioni, niente altezza, niente davanti o dietro. Per la stanza usa lo [Space](#doc/guides/space).
- **Ear** e il panning di Pass-By funzionano solo sulle tracce stereo; una traccia mono resta mono.
- Con **Doppler** attivo, il suono arriva in ritardo finché la sorgente è lontana (fino a circa 1,5 s a 500 m): l'inizio di un suono Approaching arriva tardi, e la fine di un suono Moving Away o Pass-By va oltre la fine dell'audio. Perspective non ha **Extend**: quella parte viene sfumata alla fine, a meno che un altro effetto della stessa catena con **Extend** attivo (su una traccia del Mixer o sul Master) conservi la coda.
