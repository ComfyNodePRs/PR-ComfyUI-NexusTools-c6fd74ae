# Device {#device}

Device fa sembrare che un suono esca da un altoparlante o da un apparecchio: un walkie-talkie, un telefono, un megafono, una TV, un portatile, un grammofono. Conserva solo la parte del suono che l'apparecchio è in grado di riprodurre (niente bassi profondi, niente acuti estremi), aggiunge la risonanza del suo involucro, la sua compressione e la sua distorsione e, se vuoi, un degrado digitale. Nel montaggio del suono per il cinema questa lavorazione si chiama "futz".

Nel nodo **FX Loader - NexusTools**, apri la scheda **FX** (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Device**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). È la base dei preset Device e di molti altri (scheda **Presets**, [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); mentre le regoli, senti il risultato in tempo reale. Il **?** della sua riga nella scheda **FX**, o quello all'estremità destra della fila di schede FX del canale, apre questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce che arriva da un telefono, da una radio, da un citofono, da un impianto di diffusione o da una TV presenti nella scena.
- Una texture lo-fi o digitale: frequenza di campionamento o profondità in bit ridotte, codifica telefonica, hard clipping.
- Un personaggio creativo (robot, androide, ricordo): i preset **Creative** lo usano con leggerezza.
- Scariche, ronzio o crepitii sulla linea: aggiungi [Noise](#doc/guides/noise). Interruzioni, affievolimenti o pacchetti persi: aggiungi [Signal](#doc/guides/signal). Clic del push-to-talk e roger beep: [Radio Events](#doc/guides/radio_events).
- Una voce dietro un muro o una porta: usa [Perspective](#doc/guides/perspective). Una semplice correzione timbrica: [Tone](#doc/guides/tone). Solo una saturazione calda: [Saturation / Distortion](#doc/guides/saturation).

## Impostazioni {#settings}

Nell'area FX del Mixer e del Voice Changer, **Simple** mostra le impostazioni essenziali (**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**) e **Advanced** le mostra tutte. Un'impostazione nascosta mantiene il suo valore e resta applicata (vedi [Controlli degli FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, poi le impostazioni che Device ha nei preset di fabbrica, con il nome del preset (Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... 35 in tutto), seguite dai tuoi preset. Quando sposti un controllo, al nome del profilo si aggiunge "· Modified". **Save Profile** / **Load Profile**: vedi [preset FX](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Mono** (Off / On; predefinito Off): i due canali audio vengono sommati in uno solo, come se uscissero da un unico altoparlante. Una traccia stereo resta stereo, con lo stesso suono nei due canali; un suono spostato con il pan tutto da un lato esce 6 dB più basso.
- **Low Cut** (Off, da 1 Hz a 2 kHz; predefinito 300 Hz): la frequenza più bassa dell'apparecchio; il suono al di sotto viene eliminato. **Più alto**: un apparecchio più piccolo, dal suono più esile (un piccolo altoparlante parte da circa 300-600 Hz). **Più basso**: una cassa più grande.
- **High Cut** (Off, da 1 Hz a 20 kHz; predefinito 3,4 kHz): la frequenza più alta dell'apparecchio; il suono al di sopra viene eliminato. **Più basso**: più spento, più ovattato (un telefono si ferma a circa 3-3,4 kHz, la radio AM a 4,5 kHz). **Più alto**: più chiaro, più moderno.
- **Slope** (12 dB/oct o 24 dB/oct; predefinito 24 dB/oct; attivo solo quando **Low Cut** o **High Cut** è attivo): la pendenza con cui il suono si spegne oltre i tagli (in dB per ottava). 24 dB/oct è più netto e somiglia di più a un vero piccolo altoparlante; 12 dB/oct è più dolce.
- **Res. Freq** (Resonance frequency, la frequenza di risonanza; Off, da 1 Hz a 8 kHz; predefinito 1,5 kHz) e **Res. Gain** (Resonance gain, il guadagno della risonanza; da -12 a +18 dB; predefinito +3 dB; attivo quando **Res. Freq** è attivo): la frequenza su cui l'altoparlante o l'involucro risuona, e con quanta forza. **Più guadagno**: più nasale, più "a tromba" o più scatolato. Intorno a 1 kHz: un timbro nasale "di cartone"; da 2 a 3 kHz: una radio dura e penetrante.
- **Res. 2 Freq** / **Res. 2 Gain** (Off, da 1 Hz a 8 kHz; da -12 a +18 dB; predefinito Off / 0 dB; il guadagno è attivo quando **Res. 2 Freq** è attivo): una seconda risonanza, per un involucro più complesso.
- **Res. Q** (da 0,3 a 10; predefinito 2; attivo quando una risonanza è attiva): quanto sono strette le risonanze; un solo valore per entrambe. **Più alto**: un picco stretto che "suona". **Più basso**: una colorazione ampia.
- **Squash** (da 0 a 100 %; predefinito 40 %): la compressione propria dell'apparecchio (il controllo automatico del guadagno di una radio, l'elaborazione di un telefono). **Più alto**: le parole forti e quelle deboli escono a livelli più vicini; il suono diventa più compatto e un po' più basso. 0 %: nessuna compressione.
- **Drive** (da 0 a 24 dB; predefinito 4 dB): la distorsione dell'amplificatore o dell'altoparlante. **Più alto**: più sporco, più rotto e più forte. 0 dB: nessuna distorsione.
- **Clip** (Off, da -40 a -0,5 dB; predefinito Off): ogni picco oltre questo livello viene schiacciato (hard clipping). **Più basso**: più aspro, ronzante, saturo, con picchi più bassi. -6 dB è un megafono al limite, -18 dB una linea gravemente sovraccarica.
- **Rate** (Off, da 2 a 48 kHz; predefinito Off): la frequenza di campionamento di un apparecchio digitale, cioè quante volte al secondo misura il suono. **Più bassa**: meno acuti e una grana metallica fatta di toni che non esistono nell'originale (l'aliasing, il classico suono "digitale"). 16 kHz: una chiamata con un telefono moderno; 8 kHz: una vecchia radio digitale o una linea telefonica.
- **Bits** (Off, da 1 a 16 bit; predefinito Off): la profondità in bit, cioè la finezza con cui viene memorizzata ogni misura del livello (16 bit è la qualità CD). **Più bassa**: più grana e più rumore, soprattutto nelle parti deboli; da 8 bit in giù il suono è chiaramente frantumato.
- **µ-law** (Off / On; predefinito Off): la codifica a 8 bit delle linee telefoniche digitali (µ-law, lo standard G.711). Aggiunge una grana leggera che segue la voce; le parti deboli conservano più dettaglio che con **Bits** a 8.
- **Output** (da -24 a +24 dB; predefinito 0 dB): un guadagno applicato dopo l'apparecchio, per riallineare il livello.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- L'ordine è fisso: **Mono**, **Low Cut** / **High Cut**, le due risonanze, **Squash**, **Drive**, **Clip**, **Rate**, **µ-law**, **Bits** e infine **Output**.
- I tagli vengono prima della distorsione: **Drive** e **Clip** lavorano su un suono già esile, come in un vero piccolo altoparlante.
- **Squash** viene prima di **Drive**: uniforma il livello, così la distorsione resta più o meno la stessa sulle parole forti e su quelle deboli.
- **Squash** non riporta su il livello e **Drive** lo cambia: correggi con **Output**, oppure con un [Gain](#doc/guides/gain) messo dopo, come fanno i preset di fabbrica (il loro ultimo effetto è un Gain).
- **Rate** elimina anche tutto ciò che sta sopra circa il 45 % della frequenza ridotta; con **Rate** attivo, **High Cut** conta solo se è più basso.
- Con **Mono** su Off, entrambi i tagli e entrambe le risonanze su Off, **Squash**, **Drive**, **Clip**, **Rate** e **Bits** su Off o a 0, e **µ-law** su Off, il suono resta invariato.

## Usi cinematografici {#cinematic-uses}

- Walkie-talkie: il profilo **Walkie-Talkie** (**Mono**, da 500 Hz a 3 kHz, risonanze a 2,3 e 1 kHz, **Squash** 60 %, **Drive** 10 dB), con [Radio Events](#doc/guides/radio_events) per i clic e lo squelch.
- Chiamata da rete fissa: **Vintage Telephone** (da 400 Hz a 3 kHz, due risonanze, **Drive** 10 dB), oppure **Codec Degradation** (da 200 Hz a 3,6 kHz, **Rate** 8 kHz, **µ-law**) per una linea digitale.
- Cellulare: **Mobile Phone** (da 100 Hz a 7 kHz, **Rate** 16 kHz), con **Packet Loss** di [Signal](#doc/guides/signal).
- Megafono: **Megaphone** (da 600 Hz a 4,5 kHz, risonanze forti, **Drive** 16 dB, **Clip** -6 dB), seguito da un grande [Space](#doc/guides/space).
- Vecchia radio: **AM Radio** (da 120 Hz a 4,5 kHz, **Squash** 70 %) con **Static** di [Noise](#doc/guides/noise) e un leggero **Fading** di Signal.
- Robot digitale: **Android** (**Rate** 16 kHz, **Bits** 10) o **Cyborg** (**Bits** 8, **Drive** 4 dB).

## Limiti {#limitations}

- Imita il modo in cui suonano gli apparecchi; non riproduce un vero codec telefonico (la codifica usata da una linea digitale) né la registrazione di un altoparlante reale.
- La grana di **Rate** è voluta: nessun filtro elimina gli acuti prima della riduzione della frequenza, come farebbe invece un convertitore pulito.
- Non aggiunge né ritardo né coda; il suono in tempo reale e l'esecuzione danno lo stesso risultato.
