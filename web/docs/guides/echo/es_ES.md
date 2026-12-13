# Echo {#echo}

Echo repite el sonido tras un retardo, y cada repetición suena más baja y más oscura que la anterior: un *slap-back* contra una pared, un cañón, la megafonía de un estadio, una voz de sueño. Con retardos muy cortos, las repeticiones se funden en una resonancia metálica, robótica.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Echo**: se añade al final de la cadena (**CHAIN**). Varios presets de fábrica de la pestaña **Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX**, o el del extremo derecho de la fila de pestañas del área FX, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Repeticiones bien separadas de una voz o de un sonido: un grito en la montaña, un aviso en un estadio, una voz en un sueño.
- Un *slap-back* corto (una sola repetición, de 80 a 150 ms) que engorda una voz o sugiere una pared dura muy cerca.
- Una voz de robot o de máquina: un retardo de 10 a 20 ms con un **Feedback** alto hace que la voz resuene en una nota metálica fija.
- No sirve para el sonido de una sala: eso es el [Space](#doc/guides/space) (sus perfiles **Canyon Echo** y **Hall** también crean ecos naturales a partir de un modelo de sala). Tampoco para una subida antes del sonido: eso es la [Reverse Reverb](#doc/guides/reverse_reverb). Ni para un chorus o un flanger: eso es la [Modulation](#doc/guides/modulation).

## Ajustes {#settings}

- **Profile**: **Default**, luego los perfiles con el nombre de los presets del catálogo que lo usan (tabla más abajo), y después tus propios presets guardados. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista Profile o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Time** (de 1 a 2000 ms: en pasos de 0,5 ms hasta 20 ms, de 1 ms hasta 100 ms, de 5 ms hasta 500 ms y, a partir de ahí, de 10 ms; 350 ms por defecto): el retardo entre el sonido y su primera repetición, y entre una repetición y la siguiente. **Más largo**: un lugar más grande y más lejano (de 300 a 600 ms: un cañón o un estadio). **Más corto**: una pared cercana (de 80 a 150 ms: un *slap-back*, una sola repetición rápida). Por debajo de unos 30 ms ya no se oyen las repeticiones una a una: se funden en una resonancia metálica cuya nota está a unos 1000 ÷ Time Hz (12 ms: unos 83 Hz).
- **Feedback** (de 0 a 95 %; 35 % por defecto): la realimentación, es decir, cuánto de cada repetición vuelve como la siguiente. **0 %**: una sola repetición. **Más alto**: más repeticiones y una cola más larga (con 35 % y 350 ms, unos 2,8 s hasta que las repeticiones caen 60 dB). Nunca se desboca: el máximo es 95 %.
- **Damping** (de 500 Hz a 20 kHz; 4 kHz por defecto): suaviza los agudos por encima de esta frecuencia cada vez que vuelve una repetición. La primera repetición conserva el sonido completo; cada una de las siguientes se suaviza una vez más, así que las repeticiones suenan cada vez más oscuras, como en un lugar real o en un eco de cinta. **Más bajo**: repeticiones más oscuras, que se apagan enseguida. **20 kHz**: todas las repeticiones igual de brillantes que la primera.
- **Ping-Pong** (**Off** / **On**; **Off** por defecto): las repeticiones rebotan entre izquierda y derecha. **On**: los dos canales se mezclan en la primera repetición, a la izquierda; la segunda llega por la derecha, y así sucesivamente, mientras el original se queda donde está. Solo en pistas estéreo: en una pista mono se ignora.
- **Wet** (de -60 a +12 dB, en pasos de 0,5 dB; -9 dB por defecto): el nivel de las repeticiones. **Dry** (de -60 a +12 dB; 0 dB por defecto): el nivel del sonido original. De -18 a -12 dB para un eco discreto detrás de la voz; -8 dB para uno evidente.
- **Extend** (Extend Duration; **Off** / **On**; **Off** por defecto): qué pasa con las repeticiones que siguen sonando cuando termina el audio. **Off**: la línea de tiempo no cambia, y la cola cortada se apaga con un fundido de 10 ms. **On**: las repeticiones se conservan (hasta que caen por debajo de -96 dBFS, prácticamente en silencio) y el audio se alarga, en una pista del Mixer o en el Master, donde la línea de tiempo puede crecer; una ejecución del Voice Changer conserva su duración. En directo, la reproducción continúa mientras suenan las repeticiones.

| Perfil | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3.5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3.5 kHz | Off | -8 dB | 0 dB |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- **Time** fija la separación, **Feedback** el número de repeticiones, **Damping** lo rápido que pierden los agudos y **Wet** el nivel de todas ellas. Un Time largo con un Feedback alto da una cola de muchos segundos.
- **Damping** solo actúa a partir de la segunda repetición: con **Feedback** al 0 % hay una sola repetición, y Damping no hace nada.
- Volumen: las repeticiones se suman al original. Un **Wet** alto con un **Feedback** alto sube el volumen del resultado; la mayoría de los presets de fábrica terminan con un [Gain](#doc/guides/gain) que lo devuelve a su sitio.
- Echo then Space (la combinación): las repeticiones también reciben la sala. Con **Extend** activado en cualquiera de los dos efectos, se conservan las colas de toda la cadena; con **Extend** desactivado en todos, la línea de tiempo no cambia.

## Usos cinematográficos {#cinematic-uses}

- Un eco sencillo: **Echo** (**Creative**: 380 ms, 40 %, 3,5 kHz). **Echo then Space** (**Combination**) añade una sala detrás, con más realimentación (50 %).
- Un aviso en un estadio o en una estación: **PA System** (**Device**) coloca un altavoz ([Device](#doc/guides/device)) en un [Space](#doc/guides/space) grande, con un eco tenue de 180 ms (Wet -18 dB).
- Robots y máquinas: **Robot** (un modulador en anillo, luego un eco de 12 ms con un 55 % de realimentación para un zumbido metálico y, al final, un [Device](#doc/guides/device)); **Cyborg** (un eco de 15 ms después de un cambio de tono y de un modulador en anillo). El modulador en anillo es uno de los tipos de [Modulation](#doc/guides/modulation).
- Sueños y pensamientos: **Dream** (450 ms, Wet -14 dB, delante de una sala grande), **Telepathy** y **Hallucination** (repeticiones en ping-pong que se mueven alrededor de la cabeza).
- Un *slap-back* contra una pared cercana: Time de 100 a 120 ms, Feedback de 0 a 10 %, Wet -12 dB.

## Limitaciones {#limitations}

- **Time** va en milisegundos y no se sincroniza con un tempo. Las repeticiones son copias exactas (cada vez más oscuras), sin la oscilación de tono de un eco de cinta; para eso, añade una [Modulation](#doc/guides/modulation).
- **Damping** es suave (6 dB/octava): incluso a 500 Hz, las primeras repeticiones siguen siendo bastante brillantes.
- En directo, mover **Time** borra las repeticiones que ya están sonando; una ejecución usa un solo valor de Time para todo el audio.
