# Radio Events {#radio-events}

Radio Events añade, alrededor de cada frase de diálogo, los sonidos que hace una radio de dos vías: el clic del botón para hablar, la ráfaga de ruido del receptor, bips, tus propios archivos de sonido y un soplido suave bajo la voz. No toca la voz en sí: para la voz estrecha y distorsionada de la radio, coloca antes un [Device](#doc/guides/device).

Los términos que vas a encontrar en esta página:

- **Transmisión**: un fragmento de habla enviado por radio, desde que se pulsa el botón para hablar hasta que se suelta.
- **Push-to-talk (PTT)**: el pulsador para hablar de la radio. Al pulsarlo y al soltarlo hace un clic corto.
- **Squelch** (silenciador): el circuito que mantiene mudo el receptor mientras nadie habla. Cuando llega o se va una señal, se abre o se cierra con una ráfaga corta de ruido.
- **Roger Beep**: el bip que envían algunas radios al soltar el pulsador, para decir «cambio». Cada emisora CB tiene el suyo.
- **Tono de cortesía**: el bip que envía un repetidor (una estación que retransmite la señal de radio) cuando alguien deja de hablar, para indicar que el canal está libre.
- **Portadora**: la propia señal de radio. Aquí, el soplido tenue de un canal abierto mientras alguien transmite.

En el nodo **FX Loader - NexusTools**, abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Radio Events**: se añade al final de la cadena (**CHAIN**). También puedes añadir un preset de fábrica que lo use (pestaña **Presets**, consulta el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes se editan en el área **FX** de la tira de canal a la que está conectado el FX Loader: una pista o el Master del [Mixer](#doc/nodes/NexusTools_Mixer), o una tira del [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Oyes cada cambio en directo mientras mueves los controles. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Diálogos de walkie-talkie, CB, policía, ejército o interfono: los clics y los bips le dicen al espectador «esto es una radio». Colócalo después de un [Device](#doc/guides/device) que dé a la voz su sonido de radio, como hacen los presets Device.
- Un diálogo cortado en regiones del Mixer o en frases separadas: cada frase se convierte en una transmisión, con sus propios sonidos de inicio y de final (**Trigger** = **Sample Boundaries**).
- Una grabación larga con pausas naturales (ambiente de sala, el *room tone*, entre frases): **Trigger** = **Speech Detection** encuentra las frases por su nivel.
- Un Roger Beep o un tono de cortesía como señal de «mensaje terminado» en una escena de ciencia ficción o de videojuego.
- No sirve para la voz de radio en sí (estrecha, distorsionada): eso es [Device](#doc/guides/device). Tampoco para un soplido o un zumbido constantes: eso es [Noise](#doc/guides/noise). Ni para cortes, glitches o sintonización: eso es [Signal](#doc/guides/signal).

## Ajustes {#settings}

En el área FX del Mixer y del Voice Changer, **Simple** muestra los ajustes esenciales (**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**) y **Advanced** los muestra todos. Un ajuste oculto conserva su valor y se sigue aplicando (consulta [Controles de los FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, luego los ajustes que le dan los presets de fábrica, con el nombre de cada preset: **Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception**; y después tus propios presets guardados. Al mover un control, el perfil aparece como modificado (por ejemplo **CB Radio · Modified**, o **Custom**). **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).

### Detección de las transmisiones {#finding-the-transmissions}

- **Trigger** (**Sample Boundaries** por defecto): cómo decide el efecto dónde empieza y dónde termina una transmisión.
  - **Sample Boundaries**: una transmisión es cada tramo de audio entre dos silencios digitales. Silencio digital quiere decir que las muestras están a cero, o casi: lo que las regiones del Mixer dejan entre ellas, o un silencio real entre frases. Una pausa que todavía contiene ambiente de sala no termina una transmisión.
  - **Speech Detection**: una transmisión es cada frase más fuerte que el umbral (**Threshold**), con el nivel medido en ventanas de 10 ms. Termina un tiempo **Hold** después del último momento fuerte. Una ráfaga de 50 ms o menos se ignora.
- **Silence** (con Sample Boundaries; de -120 a -40 dB; -90 dB por defecto): lo bajo que debe estar el audio para contar como silencio digital. **Más alto**: los pasajes flojos (una cola tenue, un ruido muy bajo) también cuentan como silencio, así que las transmisiones terminan antes y se dividen más a menudo. **Más bajo**: solo un silencio digital real termina una transmisión.
- **Min Gap** (con Sample Boundaries; de 50 a 300 ms; 300 ms por defecto): el silencio más corto que separa dos transmisiones. **Más alto**: los huecos cortos se puentean y hay menos transmisiones. **Más bajo**: cada silencio corto inicia una transmisión nueva, con sus propios clics y bips.
- **Threshold** (con Speech Detection; de -80 a 0 dB; -42 dB por defecto): el umbral, es decir, lo fuerte que debe ser un sonido para contar como habla. **Más alto**: solo cuentan las frases fuertes y pueden perderse palabras flojas. **Más bajo**: las respiraciones y el ruido de fondo también pueden contar.
- **Hold** (con Speech Detection; de 50 a 2000 ms; 450 ms por defecto): cuánto debe durar una pausa para terminar la transmisión. **Más alto**: una sola transmisión abarca varias frases, y los sonidos de final llegan más tarde tras la última palabra. **Más bajo**: cada pausa corta termina la transmisión.

### Sonidos de inicio {#start-sounds}

- **PTT Press** (Push-To-Talk Press; Off / On; On por defecto): el clic del pulsador para hablar, 0,12 s antes de la transmisión.
- **Squelch In** (Off / On; Off por defecto): una ráfaga de ruido de 80 ms al abrirse el receptor, justo antes de la transmisión.
- **Intro Beep** (Off / On; Off por defecto): un bip de 250 ms que termina justo antes de la transmisión. Su tono es 2,5 veces **Beep Freq**.
- **Start File** (None por defecto): tu propio sonido de inicio, un archivo de audio de la carpeta input de ComfyUI (la misma lista que Load Audio, mezclado a mono). Termina donde empieza la transmisión. **None**: ningún archivo.

### Sonidos de final {#end-sounds}

Al activar cualquier sonido de final, o al elegir otro Roger Beep, se activa también **Extend**, para que los sonidos de final de la última frase se oigan completos.

- **Roger Beep** (**Generic Two-Tone** por defecto): el bip al final de la transmisión.
  - **Off**: sin bip.
  - **Generic Two-Tone**: dos tonos de 70 ms, primero a **Beep Freq** y luego 1,6 veces más agudo.
  - El bip de una de 20 emisoras CB reales, reconstruido a partir del análisis de su grabación (su tono, sus barridos, su timbre y su duración): **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release** (Off / On; On por defecto): el clic del pulsador al soltarlo, justo después del Roger Beep.
- **Squelch Tail** (Off / On; Off por defecto): la ráfaga de ruido de 230 ms del receptor al cerrarse cuando cae la señal, después del clic de soltar.
- **Courtesy** (Off / On; Off por defecto): el tono de cortesía de un repetidor, dos tonos de 100 ms (800 Hz y luego 600 Hz), 0,35 s después de los demás sonidos de final.
- **End File** (None por defecto): tu propio sonido de final, un archivo de audio de la carpeta input de ComfyUI, que suena después de todos los demás sonidos de final.

### Nivel, bips y soplido {#level-beeps-and-hiss}

- **Level** (de -60 a 0 dB; -16 dB por defecto): el nivel de todos los sonidos de inicio y de final. **Más alto**: clics y bips más fuertes. **Más bajo**: sonidos discretos bajo la voz.
- **Beep Freq** (Beep Frequency, la frecuencia del bip; activo cuando **Intro Beep** está activado o **Roger Beep** es **Generic Two-Tone**; de 300 a 3000 Hz; 1000 Hz por defecto): el tono del Intro Beep y del Roger Beep genérico. **Más alto**: un bip más agudo y más fino. **Más bajo**: un bip más apagado.
- **Roger Level** (activo cuando **Roger Beep** no está en Off; de -24 a +6 dB; 0 dB por defecto): el nivel del Roger Beep respecto a los demás sonidos; 0 dB = el mismo que **Level**.
- **Roger Pitch** (activo cuando **Roger Beep** no está en Off; de -12 a +12 st; 0 st por defecto): sube o baja el Roger Beep en semitonos (st; 12 semitonos = una octava). 0 = como en la grabación (una emisora CB) o a **Beep Freq** (genérico).
- **Roger Length** (activo cuando **Roger Beep** no está en Off; de 25 a 400 %; 100 % por defecto): alarga o acorta el Roger Beep sin cambiar su tono. 100 % = como en la grabación (una emisora CB) o 70 ms por tono (genérico). **Más alto**: un bip más lento y más largo. **Más bajo**: un gorjeo rápido.
- **Carrier** (de -90 a -20 dB; Off por defecto): un soplido suave (sin agudos por encima de 5 kHz) que solo suena durante cada transmisión, como un canal abierto. **Off** en -90 dB. Entre -48 y -36 dB se oye claramente bajo la voz (los presets usan -46, -48 y -36 dB).
- **Seed** (de 0 a 9999; 1 por defecto): otra variación aleatoria de los clics, de las ráfagas de squelch y del soplido.
- **Extend** (Extend Duration; Off / On; On por defecto): conserva los sonidos de final que caen después del final del audio. En una pista del Mixer o en el Master, la línea de tiempo se alarga hasta que terminan; en directo, la reproducción continúa hasta que terminan. **Off**: la línea de tiempo no cambia, y un sonido de final que pasa del final se apaga con un fundido.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Primero se detectan las transmisiones (**Trigger** y sus dos controles). Después, cada una recibe sus sonidos de inicio delante y sus sonidos de final detrás. Los sonidos de inicio y de final se combinan libremente.
- Las transmisiones se detectan en el audio tal como entra en la cadena de efectos. Así, un [Noise](#doc/guides/noise) o un [Signal](#doc/guides/signal) colocado antes de Radio Events nunca tapa un hueco ni crea uno falso: el ruido suena todo el tiempo, pero los clics y los bips siguen las frases del audio original.
- Con **Sample Boundaries**, los sonidos de inicio llegan en este orden: **Start File** (termina en el inicio), **Intro Beep** (termina 20 ms antes), **PTT Press** (0,12 s antes), **Squelch In** (0,09 s antes). Ninguno empieza más de 0,35 s antes de la transmisión (un Start File más largo se solapa con la voz), ni antes del final de la transmisión anterior.
- Con **Speech Detection**, todos los sonidos de inicio empiezan en el inicio detectado de la frase, así que se solapan con su primer instante, y los sonidos de final empiezan un tiempo **Hold** después del último momento fuerte.
- Los sonidos de final se suceden así: **Roger Beep**, **PTT Release** (10 ms después), **Squelch Tail**, **Courtesy** (0,35 s después), **End File**.
- **Level** fija el nivel de todos los sonidos de inicio y de final; **Roger Level** sube o baja el Roger Beep por encima de ese nivel. **Carrier** tiene su propio nivel.
- Los sonidos de final activan **Extend** por ti, pero puedes volver a desactivarlo después.

## Usos cinematográficos {#cinematic-uses}

- Walkie-talkie: el preset **Walkie-Talkie** (familia Device): PTT Press, Generic Two-Tone con Beep Freq a 1400 Hz, PTT Release, Squelch Tail y una portadora a -46 dB.
- Camionero con CB: el preset **CB Radio** usa el Roger Beep **President Lincoln**. Prueba otra emisora y luego **Roger Pitch** y **Roger Length** para hacerlo tuyo.
- Central de policía: **Police Radio** (PTT Press, PTT Release, Squelch Tail, sin bip y con un soplido suave mientras transmite: **Carrier** -44 dB); **Police Radio in Office** añade una sala.
- Militar: **Military Radio** (PTT Press, Squelch In, PTT Release). Un piloto o un astronauta: **Helmet Comms** (Intro Beep y Generic Two-Tone con Beep Freq a 1010 Hz, sin clics).
- Repetidor o radioaficionado: **Repeater Courtesy Tone** (Squelch Tail y luego el tono de cortesía).
- Mala cobertura: **Walkie Bad Reception** (desvanecimientos y cortes de Signal antes de Radio Events, portadora a -36 dB).
- Sonidos de marca: **Custom Start and End**, y luego elige un **Start File** y un **End File** de tu carpeta input.

## Limitaciones {#limitations}

- En directo, el efecto escucha 0,35 s por adelantado para que los sonidos de inicio puedan sonar antes de la voz, igual que en una ejecución: lo que oyes empieza 0,35 s después de pulsar Play (0,7 s con dos Radio Events en una misma cadena). El cabezal de reproducción muestra lo que oyes y, con **Loop**, la siguiente pasada no empieza hasta que han sonado los sonidos de final.
- Los sonidos de final de la última frase necesitan **Extend** cuando el audio termina justo después. En el Voice Changer, la voz enviada a la conversión conserva su duración (un sonido de final que pasa de su final se apaga ahí con un fundido); la salida y la reproducción propias de la sección conservan toda la cola.
- **Sample Boundaries** necesita un silencio digital real (al nivel de **Silence** o por debajo, durante más de **Min Gap**). Una grabación con ambiente de sala entre frases cuenta como una única transmisión: usa **Speech Detection** o córtala en regiones.
- Los Roger Beeps de las emisoras CB se reconstruyen a partir de un análisis del tono y del nivel de una grabación: se parecen mucho al original, pero no son la grabación en sí (NexusTools no incluye ninguna grabación).
- Un **Start File** o un **End File** tiene que estar en la carpeta input de ComfyUI. Si falta, la ejecución se detiene con un error. En directo, lo carga el navegador y se oye en cuanto termina de cargarse.
