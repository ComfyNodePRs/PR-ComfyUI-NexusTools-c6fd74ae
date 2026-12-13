# Signal {#signal}

Signal estropea la propia transmisión: la voz se corta, se va y vuelve, pierde paquetes, tartamudea con fallos digitales, se apaga para siempre o aparece mientras alguien sintoniza una radio.

En el **FX Loader - NexusTools**, abre la pestaña **FX** (o escribe su nombre en el campo de búsqueda) y haz clic en **Signal**: se añade al final de la cadena (**CHAIN**). Los presets Transmission y varios presets Device ya lo usan (pestaña **Presets**, [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); los oyes en directo mientras los mueves. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Una radio o una llamada con mala cobertura: cortes breves, desvanecimientos lentos, paquetes perdidos.
- Un fallo digital: tartamudeos y glitches crujientes, una videollamada que se entrecorta.
- Un momento del relato: la señal se pierde en un instante preciso, o una voz surge del ruido mientras se sintoniza una radio.
- Para los graves y agudos recortados, la distorsión y el color lo-fi del aparato, usa [Device](#doc/guides/device). Para estática, soplido o zumbido, [Noise](#doc/guides/noise). Para el squelch y los roger beeps al final de una transmisión, [Radio Events](#doc/guides/radio_events).

## Ajustes {#settings}

- **Profile**: **Default**, luego los ajustes que Signal tiene en los presets de fábrica, con el nombre de cada preset (CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), y después tus propios presets. Al mover un control, el nombre del perfil se completa con "· Modified". **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Dropout por defecto): lo que le ocurre a la transmisión. Los controles que no usa el tipo elegido aparecen atenuados (conservan su valor).
- **Dropout** (Rate, Length, Depth, Seed): el sonido se hunde durante breves instantes, al azar: de media, tantos cortes por segundo como indica **Rate**, cada uno de la duración de **Length**, con una caída de **Depth**.
- **Fading** (Rate, Depth, Seed): el nivel va y viene de forma lenta y suave, como en una emisora lejana de AM o de onda corta. **Rate** fija cuántos niveles nuevos hay por segundo, cada uno elegido al azar entre 0 dB y menos **Depth**.
- **Packet Loss** (Length, Loss, Seed): el entrecortado robótico de una llamada por móvil o por internet. Estas llamadas envían la voz en trozos cortos (paquetes), aquí de la duración de **Length**, y algunos se pierden. Un paquete perdido se sustituye por el anterior a la mitad de nivel (6 dB menos); un segundo paquete perdido seguido queda en silencio.
- **Glitch** (Rate, Length, Seed): de media, tantas veces por segundo como indica **Rate**, un tramo de la duración de **Length** tartamudea: su primer cuarto se repite cuatro veces, con un grano basto y crujiente.
- **Signal Lost** (At, Seed): durante los 0,8 s anteriores a **At**, cada vez más fragmentos de sonido de 30 ms desaparecen; desde **At** hasta el final no queda nada.
- **Radio Tuning** (At, Noise, Seed): desde el principio, la voz suena fina (solo de 700 Hz a 2,2 kHz), bajo una estática y un silbido que baja de tono, al nivel de **Noise**; se aclara poco a poco y queda totalmente limpia en **At**. La estática y el silbido siguen las regiones de la tira, como los de [Noise](#doc/guides/noise#limitations).
- **Rate** (de 0,05 a 10 por segundo; 0,5/s por defecto; Dropout, Fading, Glitch): con qué frecuencia. **Más alto**: cortes o glitches más frecuentes, un desvanecimiento más rápido y nervioso. **Más bajo**: sucesos escasos, una deriva lenta.
- **Length** (de 5 a 1000 ms; 80 ms por defecto; Dropout, Packet Loss, Glitch): cuánto dura un corte, un paquete o un glitch. 20 ms es un paquete de voz típico; de 50 a 200 ms se oyen claramente los huecos o los tartamudeos.
- **Depth** (de 0 a 90 dB; 60 dB por defecto; Dropout, Fading): cuánto cae el nivel. A partir de 60 dB, el sonido desaparece. De 3 a 6 dB: una oscilación suave; de 12 a 20 dB: una señal claramente inestable.
- **Loss** (de 0 a 50 %; 5 % por defecto; solo Packet Loss): cuántos paquetes se pierden. Tras un paquete perdido, el siguiente también suele perderse, así que en total se pierde algo más (cerca del 7 % con 5 %, del 14 % con 10 %). De 1 a 3 %: algún tropiezo ocasional; a partir del 10 %: una llamada que se entrecorta.
- **At** (de 0 a 600 s; 3,5 s por defecto; Signal Lost, Radio Tuning): cuándo se pierde la señal, o cuándo queda sintonizada la radio, en segundos desde el inicio de la línea de tiempo de la tira.
- **Noise** (de -60 a 0 dB; -20 dB por defecto; solo Radio Tuning): el nivel del silbido y de la estática. **Más bajo**: la voz se abre paso antes y más limpia.
- **Seed** (de 0 a 9999; 1 por defecto; todos los tipos): qué patrón aleatorio se reproduce: dónde caen los cortes, qué paquetes se pierden, la curva del desvanecimiento, la estática. El mismo valor de Seed da siempre exactamente el mismo patrón; otro valor da otro, igual de aleatorio.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Rate y Length fijan juntos cuánto sonido se ve afectado: Dropout y Glitch afectan aproximadamente a Rate × Length del tiempo (0,5/s × 80 ms = 4 % del tiempo). Cuando Rate × Length llega a 1, se ve afectado todo el sonido.
- Dropout y Signal Lost hacen un fundido de 3 ms en sus bordes, para no producir clics. Packet Loss y Glitch conmutan de golpe, así que sus bordes pueden hacer clic, como los errores digitales reales.
- Packet Loss repite lo que acaba de sonar: en una vocal sostenida suena suave; en el habla, robótico.
- Coloca Signal después de [Device](#doc/guides/device) para que los huecos corten el sonido del aparato, y antes de [Noise](#doc/guides/noise) si la estática debe seguir sonando en los huecos (el preset Bad Reception: Device, dos Signal y después Noise).
- Puedes apilar varios efectos Signal (Fading más Dropout). Dos del mismo tipo con el mismo valor de Seed actúan en los mismos instantes: dales valores de Seed distintos.

## Usos cinematográficos {#cinematic-uses}

- Una radio lejana: el perfil **Signal Fading** (Fading, 0,35/s, 18 dB), o **AM Radio** (0,25/s, 3 dB) para una deriva suave.
- Un walkie-talkie al límite del alcance: **Bad Reception** (Fading 12 dB) con **Bad Reception 2** (Dropout, 60 ms, 40 dB).
- Una videollamada o una llamada de móvil que se entrecorta: **Packet Loss** (20 ms, 12 %); **Mobile Phone** (3 %) para tropiezos ocasionales.
- Una transmisión corrupta: **Digital Glitch** (1,5/s, 140 ms).
- La señal muere en un momento clave: **Signal Lost** (At 3,2 s), con una estática de [Noise](#doc/guides/noise) que sigue sonando después.
- Una voz encontrada en el dial: **Radio Tuning** (At 1,8 s).

## Limitaciones {#limitations}

- Imita lo que se oye cuando falla una transmisión; no simula una red real ni un codec telefónico real.
- Los patrones se cuentan desde el inicio del audio que procesa la tira (su línea de tiempo), no desde donde empieza la reproducción: cada ejecución, cada Continue y cada salto a otro punto durante la escucha en directo dan el mismo resultado en el mismo instante.
- No añade retraso ni cola; el sonido en directo y la ejecución dan el mismo resultado.
