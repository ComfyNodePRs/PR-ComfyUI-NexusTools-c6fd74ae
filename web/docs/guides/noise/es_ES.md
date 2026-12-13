# Noise {#noise}

Noise añade un sonido propio por encima de la entrada: estática de radio, soplido de cinta, crujidos de vinilo, zumbido de red, el zumbido de interferencia de un móvil, el aullido de un acople, un pitido o un retumbo grave de motor. Nunca quita ruido.

En el **FX Loader - NexusTools**, abre la pestaña **FX** (o escribe su nombre en el campo de búsqueda) y haz clic en **Noise**: se añade al final de la cadena (**CHAIN**). Muchos presets de fábrica ya lo usan, a menudo dos o tres veces (pestaña **Presets**, [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); los oyes en directo mientras los mueves. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- El fondo de una transmisión o de un soporte antiguo: estática en una radio, soplido en una cinta o en FM, crujidos en un disco o en una línea telefónica antigua.
- Problemas eléctricos: zumbido de red, el zumbido de un móvil cerca de un altavoz, el aullido de acople de una megafonía.
- Sonido subjetivo: el pitido de un acúfeno tras una explosión, un tono agudo para una pérdida de audición.
- Un fondo de vehículo o de cabina: el tipo Rumble.
- Para quitar ruido de una grabación, usa mejor [Gate / Expander](#doc/guides/gate_expander). Para cortes o una señal que se apaga, [Signal](#doc/guides/signal). Para las ráfagas de squelch y los roger beeps, [Radio Events](#doc/guides/radio_events).

## Ajustes {#settings}

- **Profile**: **Default**, luego los ajustes que Noise tiene en los presets de fábrica, con el nombre de cada preset y un número cuando un preset lo usa más de una vez (CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... 39 en total), y después tus propios presets. Al mover un control, el nombre del perfil se completa con "· Modified". **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Static por defecto): lo que se añade. Los controles que no usa el tipo elegido aparecen atenuados (conservan su valor).
- **Static**: estática de radio, un ruido áspero y continuo entre 300 Hz y el valor de **Color**.
- **Hiss**: un soplido brillante entre 2,5 y 12 kHz (cinta, FM, una línea abierta).
- **Crackle**: clics y chasquidos aleatorios, tantos por segundo como indica **Density** (un disco, una línea telefónica antigua).
- **Hum**: zumbido de red, un tono grave a la frecuencia de **Freq** más cinco armónicos superiores (50 Hz en Europa, 60 Hz en Norteamérica; 400 Hz en los aviones).
- **Interference**: el zumbido de 217 Hz que provoca un móvil antiguo (GSM) en un altavoz cercano, que se enciende y se apaga al azar en tramos de 0,7 s.
- **Feedback**: un aullido a la frecuencia de **Freq**, con una ligera oscilación, que crece mientras la entrada supera el **Threshold**.
- **Tone**: un tono puro (una onda senoidal) a la frecuencia de **Freq**, fijo o desvaneciéndose (**Fade**): un pitido, un tono de prueba, el silbido de línea de un televisor.
- **Rumble**: un retumbo profundo que crece y decrece despacio, entre 20 y 90 Hz (un motor, una cabina, el viento en un micrófono).
- **Level** (de -90 a 0 dBFS; -40 dB por defecto): el nivel del sonido añadido, sea cual sea el de la entrada. Los dBFS se cuentan hacia abajo desde 0, el nivel más alto que admite el audio digital. Level es la sonoridad media del ruido (su nivel RMS); para Crackle y Feedback, es su pico. **Más alto**: más ruido. Un fondo de ruido bajo un diálogo suele quedar entre -60 y -40 dB; los picos de crujido, entre -26 y -14 dB.
- **Color** (de 500 Hz a 16 kHz; 6 kHz por defecto; solo Static): la frecuencia más aguda de Static. **Más bajo**: más oscuro, más redondo, como la AM o una radio barata. **Más alto**: más brillante, más áspero.
- **Freq** (Frequency, frecuencia; de 20 Hz a 20 kHz; 50 Hz por defecto; Hum, Feedback y Tone): la frecuencia de red de Hum, o la altura del aullido o del tono. Un acople suele estar entre 2 y 4 kHz; un acúfeno, entre 4 y 8 kHz.
- **Density** (de 0,1 a 100 por segundo; 10/s por defecto; solo Crackle): cuántos clics por segundo. **Más baja**: chasquidos sueltos. **Más alta**: un crujido denso, como de fritura.
- **Follow** (de 0 a 100 %; 0 % por defecto; todos los tipos salvo Feedback): cuánto se limita el ruido a sonar mientras la entrada supera el **Threshold**. 0 %: todo el tiempo, también en las pausas. 100 %: solo bajo el sonido, en silencio en las pausas (como un ruido que llega con la transmisión).
- **Threshold** (de -80 a 0 dB; -45 dB por defecto; visible con Feedback, o cuando Follow supera 0 %): con Follow, el nivel de entrada que cuenta como sonido. Con Feedback, el nivel de entrada en el que empieza el aullido, que alcanza su Level completo unos 12 dB por encima. **Más bajo**: el ruido suena, o el aullido empieza, con palabras más flojas.
- **Fade** (Off, de 0,05 a 60 s; Off por defecto; solo Tone): el tono se desvanece desde el inicio de la línea de tiempo de la tira; tras Fade segundos ha bajado unos 9 dB, y sigue bajando. Off: fijo.
- **Seed** (de 0 a 9999; 1 por defecto; Static, Hiss, Crackle, Interference y Rumble): qué patrón aleatorio se reproduce (en Interference, solo sus tramos de encendido y apagado). El mismo valor de Seed da siempre exactamente el mismo ruido; otro valor da otro patrón del mismo tipo, igual de aleatorio. Hum, Feedback y Tone no son aleatorios y no tienen Seed.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Noise se suma a la entrada, no la procesa: la entrada pasa sin cambios y el sonido añadido tiene su propio nivel fijo. Baja el ruido con **Level**, no con el fader de la tira (que también baja la voz).
- Su lugar en la cadena importa. Después de [Device](#doc/guides/device), el ruido conserva todo su espectro, como un ruido de la línea. Antes de Device, se filtra y se distorsiona junto con la voz, como un ruido de la sala captado por el micrófono (el preset Aircraft Radio pone su Rumble antes del Device).
- Puedes apilar varios efectos Noise (estática más crujidos más zumbido). Dos del mismo tipo con el mismo valor de Seed reproducen exactamente el mismo ruido: dales valores de Seed distintos.
- Static, Hiss, Crackle y Rumble son distintos en cada canal de una pista estéreo (un ruido ancho); Hum, Interference y Tone son iguales en los dos canales.

## Usos cinematográficos {#cinematic-uses}

- Radio CB: el preset **CB Radio** apila Static (-40 dB, Color 4 kHz), Crackle (-24 dB, 6/s) y un Tone tenue de 1,65 kHz después de un [Device](#doc/guides/device).
- Disco antiguo: **Vinyl** (Crackle -22 dB) y **Vinyl 2** (Hiss -60 dB); **Gramophone** usa un crujido más denso (14/s, -16 dB).
- Zumbido de móvil en una reunión: el perfil **Interference** (-36 dB).
- Acople de micrófono durante un discurso: **Feedback** (2,6 kHz, Threshold -35 dB, Level -24 dB): el aullido aparece en las palabras más fuertes.
- Tras una explosión: **Tinnitus** (Tone 6,8 kHz, -28 dB, Fade 4 s), con la voz amortiguada por [Tone](#doc/guides/tone).
- Dentro de un coche o de un avión: Rumble, como en **Car Interior** (-48 dB) o **Aircraft Cabin** (-40 dB).
- Televisor antiguo: **Vintage TV** (Hum de 60 Hz) y **Vintage TV 2** (un Tone de 15,734 kHz, el silbido de línea de un televisor NTSC).

## Limitaciones {#limitations}

- El ruido se genera, no se graba: es una textura convincente, no una grabación de campo de un aparato real.
- Feedback es un aullido sintético: sigue el nivel de la entrada y nunca supera su Level, así que no puede descontrolarse como un acople real entre un micrófono y un altavoz.
- Los patrones y el Fade de Tone se cuentan desde el inicio del audio que procesa la tira (su línea de tiempo), no desde donde empieza la reproducción: cada ejecución, cada Continue y cada salto a otro punto durante la escucha en directo dan el mismo ruido en el mismo instante.
- El ruido sigue las regiones de la tira, nunca el nivel del audio: suena durante toda cada región (también en un silencio dentro de ella) y, sin región, en toda la tira, aunque sea silenciosa; se detiene fuera de las regiones y donde termina el audio de la tira, mientras las colas de reverb siguen sonando. No añade cola propia ni retraso.
