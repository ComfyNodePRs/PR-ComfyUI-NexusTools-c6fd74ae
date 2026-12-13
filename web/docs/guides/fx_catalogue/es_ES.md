# Cinematic FX catalogue {#cinematic-fx-catalogue}

Tratamientos de sonido listos para cine y vídeo: radios y teléfonos, salas y lugares, distancia y paredes, voces de criaturas y de sueño,
acabado de emisión. La pestaña **Presets** del [FX Loader](#doc/nodes/NexusTools_FxLoader) reúne 131 presets de fábrica: 123 tratamientos
sueltos y 8 combinaciones, ordenados por familia. Haz clic en un preset para añadirlo al final de la cadena y ajústalo después a tu plano.

- **Pasa el ratón sobre un preset** para leer su descripción emergente: para qué sirve y qué se oye y, después, los efectos que lo forman, en orden.
- **Búsqueda**: en la pestaña **Presets**, escribe parte del nombre de un preset o de su familia. En la pestaña **FX**, el nombre de un preset
  encuentra los efectos que usa (*Walkie-Talkie* muestra Device, Radio Events y Gain).

## Familias {#families}

| Familia | Presets |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## Cómo funciona un preset {#how-a-preset-works}

- Un preset añade sus efectos a la cadena en orden, como un grupo plegable marcado con una ★ naranja. Cada efecto del grupo sigue siendo
  independiente: puedes ajustarlo, ponerlo en **OFF**, moverlo dentro del preset o quitarlo y (salvo Gain) darle otro **Profile**. En
  cuanto cambias algo, la marca se vuelve roja y el nombre muestra **· Modified**.
- Los ajustes de los efectos se editan en el área **FX** de la tira de canal a la que está conectado el FX Loader (una pista o el Master de
  un [Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx), o una sección de un Voice Changer), donde los efectos de un preset aparecen enmarcados juntos.
- Un **Gain** al final de un preset devuelve el resultado a un volumen parecido al de la voz original. Cámbialo o quítalo con toda libertad.
- Los presets se combinan: añade varios, cambia su orden o parte de un preset de la familia **Combination**. Guarda el resultado con
  **Save Chain** ([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Duración y sincronización {#duration-and-synchronization}

- Por defecto, la duración del audio no cambia. Las reverberaciones, los ecos y los sonidos de fin de transmisión siguen sonando en el
  silencio que viene detrás y se apagan con un fundido donde termina el audio.
- **Extend** (en Space, Echo y Radio Events) conserva en cambio la cola entera: la pista o el Master del Mixer, o el Master del Voice
  Changer, se alarga, tanto en directo como en la ejecución. En las secciones New voice u Original voice de un Voice Changer, se alarga
  la salida propia de la sección, pero la voz enviada a la conversión conserva su duración.
- Los presets con sonido de fin de transmisión tienen **Extend** activado, así que los sonidos finales de la última transmisión se oyen
  después del audio.
- El inicio del audio nunca se desplaza: audio y vídeo siguen sincronizados.

## Conviene saber {#good-to-know}

- **Custom Start and End** necesita tus propios sonidos: elígelos como **Start File** y **End File** en su efecto Radio Events.
- **Anonymous** es un disfraz de voz creativo, no una anonimización garantizada.
- **Codec Degradation** imita una línea telefónica digital de mala calidad; no es un códec real.
