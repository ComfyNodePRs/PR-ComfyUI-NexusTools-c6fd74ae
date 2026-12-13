# Voice Changer - NexusTools {#voice-changer-nexustools}

Hace que una voz suene como otra: **Original voice** se vuelve a pronunciar con el timbre de **New voice**, procurando conservar las mismas palabras, el mismo ritmo y las mismas pausas. El resultado depende de las grabaciones y puede variar.

Úsalo para sustituir la voz de un hablante, por ejemplo en una pista que sale de [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization). La conversión la hace el modelo Fun-CosyVoice3-0.5B-2512, cargado por un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). El modelo se ejecuta en tu equipo; no se descarga nada. Cada voz tiene su propia sección para prepararla antes de la conversión, y la sección **Master** trata la voz convertida antes de que salga del nodo.

![Voice Changer: Pause | Pass, Auto / Manual, LEVEL MATCH y las secciones Master, New voice y Original voice](asset/help/nodes/voice_changer_01_main.webp)

## Disposición {#layout}

De arriba abajo: los sockets del nodo, **Pause | Pass**, **Auto / Manual** con dos líneas de estado (la de la conversión y, debajo, la de
las salidas), la fila de botones (**Collapse All**, **Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match) y, por
último, tres secciones: **Master · Converted voice**, **New voice** y **Original voice**.

Cada sección está construida como una tira de canal del [Mixer](#doc/nodes/NexusTools_Mixer): su título; sus botones (**Play**, **Loop**,
**Clear**, **EQ**, **FX**, **E**, **FULL | TRIM | MERGE** y, en el Master, el conmutador [Stereo Position](#stereo-position) después de
**MERGE**); su forma de onda con sus regiones, su fader **Level** y su medidor de nivel (una sección de voz tiene además un control
deslizante **Pan**); una fila **Speed** y **Pitch**; y sus áreas EQ y FX cuando se abren. El botón **▸** de una sección la pliega hasta su
fila de título (solo cambia la visualización).

| Sockets | Qué son |
| --- | --- |
| `voice_changer_model` (entrada) | El modelo, desde un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). |
| `new_voice` (entrada) | La voz con la que se quiere hablar: se toma su timbre. |
| `original_voice` (entrada) | La voz que habla: se conservan sus palabras y su ritmo. |
| `master` (salida) | La voz convertida después de la sección Master, siempre en estéreo, a la frecuencia del ajuste Mixer Sample Rate. |
| `new_voice`, `original_voice` (salidas) | Cada voz tal como la reproduce su sección (Speed, Pitch, Level, regiones, línea de tiempo, EQ, FX y Pan), como las salidas de pista de un Mixer. |
| `preset` (entrada y salida) | El preset de Voice Changer: el nodo completo, con Speed, Pitch, Auto / Manual y Stereo Position incluidos; la entrada también acepta un preset de Mixer (consulta [Presets](#presets)). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (entradas y salidas) | El preset de una sección, como en el Mixer (consulta [Presets](#doc/nodes/NexusTools_Mixer#presets)). |
| Entradas **FX**, salidas **VU** | El [FX Loader](#doc/nodes/NexusTools_FxLoader) (un Loader por sección) y el medidor de cada sección, como en el Mixer. El área **FX** de la sección muestra una pestaña por efecto, los ajustes del efecto seleccionado con su **Profile**, **Save Profile** y **Load Profile**, y un **?** que abre su página de Ayuda (consulta [EQ y FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)). |

Cada voz puede durar **30 segundos como máximo** (el límite del modelo): acorta una voz más larga con sus regiones o con una región de un
nodo [Load Audio](#doc/nodes/NexusTools_LoadAudio).

## Generate y Update output {#generate-and-update-output}

Bajo **Auto / Manual** hay dos líneas de estado: la primera indica en qué punto está la conversión, la segunda lo que hará **Update output**.

- **Generate** (solo en Pause) es una vista previa: ejecuta el workflow hasta este nodo y muestra el resultado en la sección Master, para que puedas escucharlo. No envía nada a los nodos que van después del Voice Changer. En **Pass** no hay Generate: una ejecución convierte y entrega.
- **Update output** (en Pause o en Pass, tras una ejecución) envía con un clic los ajustes actuales del nodo a los nodos que van después del Voice Changer. Vuelve a renderizar el Master, lo actualiza en el nodo y, cuando un cambio necesita una nueva conversión de CosyVoice3, hace esa conversión por sí mismo. Edita y actualiza tantas veces como quieras sin volver a ejecutar el workflow; Pause | Pass se queda como lo hayas puesto.

**No hace falta Generate antes de Update output** para ningún cambio hecho en el nodo: Level, regiones, timeline, EQ, FX, Volume Envelope, Speed o Pitch de cualquier sección, Auto / Manual, Stereo Position o el modelo. Vale incluso cuando el cambio necesita una nueva conversión. Generate y luego Update output renderiza dos veces; Update output solo renderiza una vez.

- **Sin nueva conversión**: un cambio en la sección Master, en Stereo Position, o en Auto / Manual. La conversión guardada se **reutiliza**: solo se vuelve a renderizar el Master.
- **Una nueva conversión**: un cambio en lo que una voz envía al modelo (sus regiones, timeline, Level, EQ, FX, Speed o Pitch, en Auto igual que en Manual), u otro modelo. Update output vuelve a convertir por sí mismo. La Volume Envelope y el Pan de una voz solo cambian su propia salida: nunca una nueva conversión.
- Cuando el nodo ha cambiado desde el último Generate, el Master sigue mostrando esa conversión, marcada **· last Generate**.

**Cuándo hace falta Generate o una ejecución:**

- **El audio de origen de una voz ha cambiado desde la ejecución**: otro archivo, sus regiones en el Load Audio, un resultado de Speaker, un interruptor de modelo de diarización... Update output trabaja con el audio que grabó esa ejecución, así que no puede traer el audio nuevo: aparece en gris, y su tooltip y la segunda línea de estado indican qué cambió, por ejemplo *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (en Pass: *… Run the workflow again.*). En **Pause**, **Generate** trae el audio nuevo y después **Update output** lo envía. En **Pass**, ejecuta el workflow. Deshacer el cambio vuelve a hacer disponible Update output. Los FX Loader y el Voice Changer Model Loader nunca lo bloquean.
- **No hay ninguna ejecución guardada**: el nodo nunca se ejecutó, la página se recargó, o la ejecución no guardó ningún resultado (la línea de estado dice por qué). Generate (Pause) o ejecuta el workflow.
- Lo que va después del Voice Changer también necesita datos de antes (un resultado de Speaker, un vídeo) y esa ejecución no guardó ninguno: la línea de estado te pide que primero ejecutes el workflow.
- NexusTools no puede comprobar lo que reutiliza (la comprobación agotó el tiempo o falló): no se envía nada y el mensaje lo indica. Inténtalo de nuevo.

Tras un **Regenerate** de Speaker en Pass, Update output funciona a partir del nuevo resultado de Speaker sin otra ejecución.

**Mensajes de estado**

| Primera línea | Significado |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | Aún no hay conversión. |
| **Converting…** / **Generating…** | Una ejecución o un Generate está en curso. |
| **Converted** / **Converted (reused)** | El Master mostrado corresponde a los ajustes; *(reused)*: renderizado de nuevo a partir de la conversión guardada. |
| **Edited (no new conversion)** | Update output aplica el cambio a partir de la conversión guardada. |
| **Edited (new conversion needed)** | Update output vuelve a convertir y aplica el cambio. |
| **Source changed: Generate** / **…: run the workflow** | El audio de origen de una voz ha cambiado: ver arriba. |
| **Out of date: Generate** / **…: run the workflow** | Update output no puede aplicarlo (ninguna ejecución guardada, o hace falta una ejecución); *(no new conversion)*: la conversión se reutilizaría. |

| Segunda línea | Significado |
| --- | --- |
| **Update output applies the changes** | Un clic envía los cambios. |
| **Update output converts and applies the changes** | Un clic vuelve a convertir y envía el resultado. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | El Master del nodo está listo: un clic lo envía. |
| **Update output unavailable — …** | Indica qué cambió y qué hacer. |

Consulta [Pause y Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass) para ver cómo funcionan Pause, Pass y las puertas de espera del Mixer.

## Auto y Manual {#auto-and-manual}

- **Auto** (el modo por defecto) iguala el volumen de la voz convertida con el de Original voice: una ganancia por cada región de habla,
  dentro de ±12 dB, con los picos en -1 dBFS o por debajo. Level, Pan, EQ, FX, Volume Envelope, Speed y Pitch de todas las secciones se
  aplican tal como están ajustados, presets y FX Loader incluidos: Auto solo bloquea sus controles. Cambia a Manual para editarlos.
- **Manual** aplica los mismos tratamientos, sin la igualación automática, y te deja editarlos.
- Cambiar entre Auto y Manual nunca modifica un ajuste ni necesita una nueva conversión: solo se vuelve a renderizar el Master.

## Secciones {#sections}

- **New voice** y **Original voice** se tratan antes de la conversión: regiones y
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), Level, EQ, FX, Speed y Pitch. El modelo oye cada voz
  como un solo canal (la media de sus canales; si dos canales están en polaridad opuesta, primero se invierte uno para que la voz no se
  anule). El control **Pan** de una sección de voz solo actúa sobre su propia salida, nunca sobre lo que oye el modelo.
- **Master · Converted voice** trata la conversión: primero su [Stereo Position](#stereo-position), después sus regiones y su línea de
  tiempo, EQ, FX y Level y, por último, Speed y Pitch.
- Los silencios de Original voice siguen siendo silencios en la conversión.
- **Speed** (de 0.50× a 2.00×) cambia la duración y conserva el tono. **Pitch** (de -12 a +12 semitonos) conserva la duración; también
  desplaza los formantes (las resonancias que dan carácter a una voz), así que el carácter de la voz también cambia. El Pitch del Master es
  el que fija el tono de la voz convertida. Si un valor de Speed de New voice por debajo de 1.00× la alargara más allá de 30 s, se usan los 30 s con
  más habla y la línea de estado indica qué parte.
- El conmutador **Extend** de un efecto alarga con la cola la salida y la reproducción propias de New voice y de Original voice, igual que
  en el Mixer; la voz enviada a la conversión conserva su duración, para que la voz convertida siga sincronizada con Original voice. En el
  Master funciona igual que en el Mixer.
- **Reset All** devuelve las tres secciones a sus valores de fábrica, o a los de su preset conectado (con un preset de Voice Changer,
  también su Speed y su Pitch). Pause | Pass, Auto / Manual, Stereo Position y las conexiones no cambian.

## Volume Envelope {#volume-envelope}

New voice, Original voice y Master tienen cada uno su propia **Volume Envelope**: el botón **E** después de **FX** la abre justo
debajo de la forma de onda de la sección. Es el editor del [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope) y funciona igual: la curva y sus puntos,
Corner / Smooth y los tiradores de Bézier, los presets, Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to Audio
y Deshacer. El botón **E** muestra un punto de color mientras la envolvente cambia el sonido.

- **Solo el volumen de la salida.** Las envolventes de New voice y Original voice dan forma a su propia salida y reproducción, nunca
  a la voz enviada a la conversión: editarlas nunca vuelve a convertir, y la voz convertida conserva su timing. La envolvente del Master
  da forma a la voz convertida: **Update output** vuelve a renderizar el Master sin nueva conversión.
- **Auto y Manual.** Como Level, EQ y FX, las envolventes se aplican en ambos modos. En **Auto** se muestran en solo lectura:
  edítalas en **Manual**.
- **Tiempo.** Las envolventes de New voice y Original voice siguen su **fuente**: cada punto queda sobre el mismo audio sean cuales
  sean las regiones, FULL / TRIM / MERGE y Speed. La del Master sigue la **voz convertida** que muestra su forma de onda, antes de sus
  regiones y su FULL / TRIM / MERGE; el Speed y el Pitch del Master van después.
- **Una nueva conversión** de otra duración nunca mueve la envolvente del Master: sus puntos conservan sus segundos. Audio más largo:
  el último nivel se mantiene hasta el final; audio más corto: los puntos después del final se conservan pero no se oyen.
  **Fit End to Audio** (clic derecho) lleva el final a la duración del audio cuando lo eliges.
- **Pre-FX / Post-FX** (Post-FX por defecto) como en el Mixer, también durante la reproducción. Los efectos que añaden un ruido
  continuo (Noise, Radio Tuning) siguen las regiones de la sección: una envolvente Pre-FX en silencio no los detiene, una Post-FX sí.
  Las colas de los efectos (eco, reverb, Roger Beep, Extend) siguen sonando, al último nivel de la curva en Post-FX.
- **Presets y Copy / Paste** se comparten con el Mixer: un preset guardado en cualquier strip del Mixer o sección del Voice Changer
  está en todas las listas, y una curva copiada en uno se pega en cualquier otro. Ambos traen solo la curva, ajustada a la duración de
  la sección: su Pre / Post y su Bypass se mantienen.
- Las envolventes se guardan con el workflow, viajan en los presets de sección y de Voice Changer y las usa Continue.

## Stereo Position {#stereo-position}

Se elige con el conmutador de la fila de botones del Master, justo después de **MERGE**, o en los ajustes **⚙** del nodo, sección
**Master**: los dos muestran la misma opción y se actualizan entre sí al instante. El conmutador muestra **dos flechas** (encendido) para
Preserve Original y **un punto** (neutro) para Center; un clic cambia de modo y su descripción emergente indica cuál está activo. El modelo
siempre produce un solo canal; Stereo Position decide cómo se coloca esa voz convertida en los dos canales del Master.

| Opción | Qué hace |
| --- | --- |
| **Preserve Original** (por defecto) | La voz convertida se coloca donde está Original voice, a la izquierda o a la derecha, y la sigue cuando se mueve. |
| **Center** | La voz convertida en dos canales idénticos (mono dual), como antes de que existiera este ajuste. |

- Solo se conserva la **posición**: la voz convertida nunca se ensancha, y **la reverberación, los ecos y los efectos estéreo** de Original
  voice **no se reproducen**. Si los necesitas, vuelve a añadirlos con los FX del Master.
- Una Original voice **mono** o **mono dual** (dos canales idénticos) se queda en el centro: no se inventa nada.
- El volumen total es el mismo dondequiera que se coloque la voz. Una voz muy desplazada hacia un lado suena más fuerte en ese canal y más
  baja en el otro, como en el original; un pico que superaría -1 dBFS se baja en los dos canales.
- El medidor del Master y un [VU Meter](#doc/nodes/NexusTools_VUMeter) en `master_vu` muestran **un solo nivel** mientras el Master es
  dual mono (la misma señal en los dos canales), y **L** y **R** en cuanto es estéreo: una voz colocada, o un FX estéreo como una
  reverb. La salida `master` siempre tiene dos canales.
- Cambiar Stereo Position nunca vuelve a convertir: el Master se renderiza de nuevo a partir de la misma conversión (**Update output** lo envía; no hace falta Generate).
- El título del Master muestra el símbolo estéreo (dos círculos) cuando el Master es estéreo (una conversión colocada, o un FX estéreo como una
  reverb), y el símbolo mono (un círculo) cuando es mono dual; su descripción emergente dice también dónde colocó Stereo Position la voz y por qué (Center, o una Original voice mono o mono dual).
- Una voz que salta de un lado al otro se desliza hasta allí en unos 0,15 s; si la pausa entre frases es muy corta, los extremos de las
  frases pueden irse ligeramente hacia el centro.

## LEVEL MATCH {#level-match}

El panel situado entre la fila de botones y el Master compara el nivel de la voz (RMS: el nivel medio) de **New voice**, **Original voice**
y el **Master** entregado. Muestra **Master vs Original voice** en dB, con sus dos curvas de nivel a lo largo del tiempo. Se mide en cada
ejecución; los cambios de Level que hagas después se siguen en directo, y los demás cambios lo marcan como **(last Generate)**.

LEVEL MATCH mide **todos los canales** (su potencia media), así que una voz marca el mismo nivel dondequiera que la coloque Stereo Position.
**Auto** iguala el Master con Original voice medida del mismo modo, de forma que una voz muy desplazada hacia un lado conserva su volumen.

## Presets {#presets}

- **Preset de Voice Changer**: conecta `preset` a la entrada `preset_in` de un [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)
  para guardar el nodo completo como archivo `.json`, o conecta la salida `preset_out` de un Load & Save Preset a esta entrada `preset`
  para cargar uno. Un preset cargado configura las tres secciones, Speed y Pitch, Auto / Manual y Stereo Position **al momento**, sin
  ejecución y sin convertir (**Update output** lo aplica cuando estés listo y vuelve a convertir si hace falta; Generate da una vista previa). Los configura una sola vez: tus cambios se mantienen, incluso tras
  guardar y volver a abrir el workflow, hasta que llega un preset distinto. Para una sección, su propia entrada de preset tiene prioridad.
- **Un preset de Mixer** en `preset` (el `preset` de un Mixer, un archivo de preset general) configura solo las tres secciones: Speed,
  Pitch, Auto / Manual y Stereo Position se quedan como estén aquí, y un mensaje lo avisa al conectarlo y cuando una ejecución configura
  las secciones.
- **⚙ Settings → Presets → Complete Voice Changer** guarda y carga el mismo preset de Voice Changer como archivo; un archivo de preset
  completo antiguo (un preset de Mixer) se sigue cargando, sin Speed, Pitch, Auto / Manual ni Stereo Position.
- Un preset nunca contiene audio, el modelo, una conversión, Pause | Pass ni los ajustes de visualización.

## Ajustes {#settings}

El **⚙** del nodo abre **Voice Changer Settings**: **Workflow** (Pause o Pass), **Master** ([Stereo Position](#stereo-position)),
**Waveforms** (altura y colores), **Buttons** (colores), **Section Visibility** (qué secciones empiezan plegadas), **Presets**
(Load JSON / Save JSON) y **Notifications**. No cambia nada hasta que pulsas **Save**; **Factory reset** muestra los ajustes de fábrica
(Stereo Position: Preserve Original). **Save as default** convierte además su Stereo Position en la opción con la que empieza cada Voice
Changer nuevo; un workflow guardado siempre conserva la suya.

![El panel Voice Changer Settings: Master, Waveforms, Buttons, Section visibility, Presets y Notifications](asset/help/nodes/voice_changer_02_settings.webp)
