# Device {#device}

Device hace que un sonido salga de un altavoz o de un aparato: un walkie-talkie, un teléfono, un megáfono, un televisor, un portátil, un gramófono. Conserva solo la parte del sonido que el aparato puede reproducir (sin graves profundos ni agudos altos), añade la resonancia de su carcasa, su compresión y su distorsión y, si quieres, una degradación digital. Los editores de sonido de cine llaman a este tratamiento por su nombre inglés: el *futz*.

En el **FX Loader - NexusTools**, abre la pestaña **FX** (o escribe su nombre en el campo de búsqueda) y haz clic en **Device**: se añade al final de la cadena (**CHAIN**). Es la base de los presets Device y de muchos otros (pestaña **Presets**, [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); los oyes en directo mientras los mueves. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz que se oye a través de un teléfono, una radio, un interfono, una megafonía o un televisor de la escena.
- Una textura lo-fi o digital: menos frecuencia de muestreo o menos resolución en bits, la codificación de una línea telefónica, clipping duro.
- Un personaje creativo (robot, androide, recuerdo): los presets Creative lo usan con mano ligera.
- Para estática, zumbido o crujidos en la línea, añade [Noise](#doc/guides/noise). Para cortes, desvanecimientos o paquetes perdidos, añade [Signal](#doc/guides/signal). Para los clics del pulsador de transmisión (push-to-talk) y los roger beeps, usa [Radio Events](#doc/guides/radio_events).
- Para una voz detrás de una pared o de una puerta, usa [Perspective](#doc/guides/perspective). Para una simple corrección tonal, [Tone](#doc/guides/tone). Para una saturación cálida sin más, [Saturation / Distortion](#doc/guides/saturation).

## Ajustes {#settings}

En el área FX del Mixer y del Voice Changer, **Simple** muestra los ajustes esenciales (**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**) y **Advanced** los muestra todos. Un ajuste oculto conserva su valor y se sigue aplicando (consulta [Controles de los FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, luego los ajustes que Device tiene en los presets de fábrica, con el nombre de cada preset (Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... 35 en total), y después tus propios presets. Al mover un control, el nombre del perfil se completa con "· Modified". **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Mono** (Off / On; Off por defecto): los dos canales sumados en uno, como si salieran de un único altavoz. Una pista estéreo sigue siendo estéreo, con el mismo sonido en los dos canales; un sonido panoramizado a un lado sale 6 dB más bajo.
- **Low Cut** (Off, de 1 Hz a 2 kHz; 300 Hz por defecto): la frecuencia más grave del aparato; el sonido por debajo se elimina. **Más alto**: un aparato más pequeño y más fino (un altavoz pequeño empieza hacia los 300-600 Hz). **Más bajo**: una caja más grande.
- **High Cut** (Off, de 1 Hz a 20 kHz; 3,4 kHz por defecto): la frecuencia más aguda del aparato; el sonido por encima se elimina. **Más bajo**: más opaco, más apagado (un teléfono llega hasta unos 3-3,4 kHz; la radio AM, hasta 4,5 kHz). **Más alto**: más claro, más moderno.
- **Slope** (12 dB/oct o 24 dB/oct; 24 dB/oct por defecto; solo activo si Low Cut o High Cut está activo): lo brusco que cae el sonido más allá de los cortes (en dB por octava). 24 dB/oct es más abrupto y suena más a un altavoz pequeño de verdad; 12 dB/oct es más suave.
- **Res. Freq** (Resonance frequency, frecuencia de resonancia; Off, de 1 Hz a 8 kHz; 1,5 kHz por defecto) y **Res. Gain** (Resonance gain, ganancia de resonancia; de -12 a +18 dB; +3 dB por defecto; activo si Res. Freq está activo): la frecuencia en la que resuenan el altavoz o la carcasa, y cuánto. **Más ganancia**: más nasal, más «de bocina» o «de caja». Hacia 1 kHz: un graznido «de cartón»; de 2 a 3 kHz: una radio dura y penetrante.
- **Res. 2 Freq** / **Res. 2 Gain** (Off, de 1 Hz a 8 kHz; de -12 a +18 dB; Off / 0 dB por defecto; la ganancia está activa si Res. 2 Freq está activo): una segunda resonancia, para una carcasa más compleja.
- **Res. Q** (de 0,3 a 10; 2 por defecto; activo si hay una resonancia activa): lo estrechas que son las resonancias; un único ajuste para las dos. **Más alto**: un pico estrecho que resuena. **Más bajo**: una coloración amplia.
- **Squash** (de 0 a 100 %; 40 % por defecto): la compresión propia del aparato (la ganancia automática de una radio, el procesado de un teléfono). **Más alto**: las palabras fuertes y flojas salen con niveles más parecidos; el sonido se vuelve más denso y algo más bajo. 0 %: ninguna.
- **Drive** (de 0 a 24 dB; 4 dB por defecto): la distorsión del amplificador o del altavoz. **Más alto**: más áspero, más roto y más fuerte. 0 dB: ninguna.
- **Clip** (Off, de -40 a -0,5 dB; Off por defecto): todo pico por encima de este nivel se aplana (clipping duro). **Más bajo**: más áspero, zumbante y forzado, con picos más bajos. -6 dB es un megáfono al límite; -18 dB, una línea muy sobrecargada.
- **Rate** (Off, de 2 a 48 kHz; Off por defecto): la frecuencia de muestreo de un aparato digital, es decir, cuántas veces por segundo mide el sonido. **Más bajo**: menos agudos y un grano metálico hecho de tonos que no están en el original (aliasing, el clásico sonido «digital»). 16 kHz: una llamada de móvil actual; 8 kHz: una radio digital antigua o una línea telefónica.
- **Bits** (Off, de 1 a 16 bits; Off por defecto): la resolución en bits, es decir, la finura con la que se guarda cada medida del nivel (16 bits es la calidad de un CD). **Más bajo**: más grano y más ruido, sobre todo en las partes flojas; a 8 bits o menos, el sonido queda claramente triturado.
- **µ-law** (Off / On; Off por defecto): la codificación de 8 bits de las líneas telefónicas digitales (µ-law, la norma G.711). Añade un grano ligero que sigue a la voz; las partes flojas conservan más detalle que con Bits a 8.
- **Output** (de -24 a +24 dB; 0 dB por defecto): una ganancia después del aparato, para igualar el nivel.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El orden es fijo: Mono, Low Cut / High Cut, las dos resonancias, Squash, Drive, Clip, Rate, µ-law, Bits y, por último, Output.
- Los cortes van antes de la distorsión: Drive y Clip moldean un sonido ya fino, como en un altavoz pequeño de verdad.
- Squash va antes de Drive: iguala el nivel, de modo que la distorsión se mantiene parecida en las palabras fuertes y en las flojas.
- Squash no recupera el nivel, y Drive lo cambia: corrígelo con **Output**, o con un [Gain](#doc/guides/gain) detrás, como hacen los presets de fábrica (su último efecto es un Gain).
- Rate también elimina todo lo que queda por encima de aproximadamente el 45 % de la frecuencia reducida; con Rate activo, High Cut solo cuenta cuando es más bajo.
- Con Mono en Off, los dos cortes y las dos resonancias en Off, Squash, Drive, Clip, Rate y Bits en Off o a 0, y µ-law en Off, el sonido no cambia.

## Usos cinematográficos {#cinematic-uses}

- Walkie-talkie: el perfil **Walkie-Talkie** (Mono, de 500 Hz a 3 kHz, resonancias a 2,3 y 1 kHz, Squash 60 %, Drive 10 dB), con [Radio Events](#doc/guides/radio_events) para los clics y el squelch.
- Llamada por teléfono fijo: **Vintage Telephone** (de 400 Hz a 3 kHz, dos resonancias, Drive 10 dB), o **Codec Degradation** (de 200 Hz a 3,6 kHz, Rate 8 kHz, µ-law) para una línea digital.
- Teléfono móvil: **Mobile Phone** (de 100 Hz a 7 kHz, Rate 16 kHz), con el tipo Packet Loss de [Signal](#doc/guides/signal).
- Megáfono: **Megaphone** (de 600 Hz a 4,5 kHz, resonancias fuertes, Drive 16 dB, Clip -6 dB), seguido de un [Space](#doc/guides/space) grande.
- Radio antigua: **AM Radio** (de 120 Hz a 4,5 kHz, Squash 70 %), con el tipo Static de [Noise](#doc/guides/noise) y un ligero Fading de Signal.
- Robot digital: **Android** (Rate 16 kHz, Bits 10) o **Cyborg** (Bits 8, Drive 4 dB).

## Limitaciones {#limitations}

- Imita cómo suenan los aparatos; no reproduce un codec telefónico real (la codificación que usa una línea digital) ni la grabación de un altavoz real.
- El grano de Rate es intencionado: nada filtra los agudos antes de reducir la frecuencia de muestreo, como haría un conversor limpio.
- No añade retraso ni cola; el sonido en directo y la ejecución dan el mismo resultado.
