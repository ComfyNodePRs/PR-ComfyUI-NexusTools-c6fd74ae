# Cinematic FX catalogue {#cinematic-fx-catalogue}

Trattamenti sonori pronti per il cinema e il video: radio e telefoni, stanze e luoghi, distanza e muri, voci di creature e di sogno,
rifinitura da broadcast. La scheda **Presets** dell'[FX Loader](#doc/nodes/NexusTools_FxLoader) contiene 131 preset di fabbrica:
123 trattamenti singoli e 8 combinazioni, ordinati per famiglia. Fai clic su un preset per aggiungerlo in fondo alla catena, poi
adattalo alla tua inquadratura.

- **Passa il mouse su un preset** per leggerne il tooltip: a cosa serve e cosa senti, poi gli effetti che lo compongono, nel loro ordine.
- **Ricerca**: nella scheda **Presets**, scrivi una parte del nome di un preset o della sua famiglia. Nella scheda **FX**, il nome di un
  preset trova gli effetti che usa (*Walkie-Talkie* elenca Device, Radio Events e Gain).

## Famiglie {#families}

| Famiglia | Preset |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## Come funziona un preset {#how-a-preset-works}

- Un preset aggiunge i suoi effetti alla catena, in ordine, come un unico gruppo richiudibile contrassegnato da una ★ arancione. Ogni
  effetto resta separato: puoi regolarlo, metterlo su **OFF**, spostarlo all'interno del preset o rimuoverlo e (tranne Gain) dargli un
  altro **Profile**. Appena cambi qualcosa, il contrassegno diventa rosso e il nome mostra **· Modified**.
- Le impostazioni degli effetti si modificano nell'area **FX** del canale a cui è collegato l'FX Loader (una traccia o il Master di un
  [Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx), oppure una sezione di un Voice Changer), dove gli effetti di un preset sono
  incorniciati insieme.
- Un **Gain** in fondo a un preset riporta il risultato più o meno al volume del parlato originale. Puoi cambiarlo o rimuoverlo
  liberamente.
- I preset si combinano: aggiungine diversi, riordinali o parti da un preset **Combination**. Conserva il risultato con **Save Chain**
  ([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Durata e sincronizzazione {#duration-and-synchronization}

- Per impostazione predefinita la durata dell'audio non cambia. Riverberi, echi e suoni di fine trasmissione radio continuano a
  suonare nel silenzio che segue e sfumano dove finisce l'audio.
- **Extend** (su Space, Echo e Radio Events) conserva invece tutta la coda: la traccia o il Master del Mixer, oppure il Master del Voice
  Changer, si allunga, in tempo reale e nell'esecuzione. Nella sezione New voice o Original voice di un Voice Changer, si allunga
  l'output proprio della sezione, ma la voce inviata alla conversione mantiene la sua durata.
- I preset con un suono di fine trasmissione radio hanno **Extend** attivo, così i suoni di fine dell'ultima trasmissione si sentono
  dopo la fine dell'audio.
- L'inizio dell'audio non si sposta mai: audio e video restano sincronizzati.

## Da sapere {#good-to-know}

- **Custom Start and End** richiede suoni tuoi: sceglili come **Start File** e **End File** nel suo effetto Radio Events.
- **Anonymous** è un travestimento creativo della voce, non un'anonimizzazione garantita.
- **Codec Degradation** imita una linea telefonica digitale scadente; non è un vero codec.
