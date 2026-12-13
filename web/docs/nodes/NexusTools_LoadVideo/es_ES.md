# Load Video - NexusTools {#load-video-nexustools}

Carga un archivo de vídeo, reprodúcelo en el nodo y envía su imagen (**VIDEO**) y su sonido (**AUDIO**) al resto de tu workflow.

Puedes cambiar su velocidad de fotogramas, su duración y su tamaño, voltearlo y marcar regiones: para quedarte solo con algunas partes (**Keep**), o para elegir las partes que [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) va a regenerar (**Replace**). Los fotogramas solo se decodifican cuando un nodo los necesita: cargar el archivo no decodifica el vídeo, y un workflow que solo usa el sonido no decodifica ni un fotograma. Si lo pides, también tienes un lote **IMAGE** con los fotogramas.

![Load Video en modo Standard: el reproductor, la forma de onda con una región, FULL | TRIM | MERGE y la fila Outside regions](asset/help/nodes/nexustools_load_video_01_standard.webp)

## Fuente {#source}

`video` es un archivo de la carpeta input de ComfyUI (subcarpetas incluidas): MP4, MOV, MKV, WebM, AVI, M4V, GIF, MPG, MPEG, WMV, FLV,
OGV o TS. Añade uno con el botón de subida, o suelta un archivo de vídeo sobre el nodo o sobre su reproductor. Con
*Settings > NexusTools > Drag & Drop > Video* en **NexusTools — Load Video**, un vídeo que sueltas en una zona vacía del lienzo crea
este nodo.

Un archivo que ya está en la carpeta input se reutiliza; un archivo distinto con un nombre ya ocupado se guarda como `name (1).ext`. Un
archivo que supera el límite de subida de ComfyUI se envía por streaming, con el progreso indicado bajo el reproductor (ese archivo
siempre se guarda como copia nueva). El archivo queda seleccionado en cuanto se ha guardado;
si la subida falla, se conserva el archivo actual y se indica el motivo.

Load Video se vuelve a ejecutar cuando su archivo cambia en el disco, aunque conserve el mismo nombre.

## Reproductor {#player}

El reproductor reproduce el archivo elegido al momento, sin ejecutar nada: **Play / Pause** (o un clic en la imagen), **Loop**, **Sound** (silencia solo el reproductor, nunca las salidas), la forma de onda, el tiempo del cabezal de reproducción, **Download** y **Fullscreen**. Los
volteos se ven en la imagen. El redimensionado y `force_fps` no se muestran: el reproductor siempre reproduce los fotogramas propios
del archivo de origen.

### Forma de onda y selección {#waveform-and-selection}

Bajo el vídeo se dibuja el audio del archivo, sobre el **archivo entero**. Un vídeo sin audio muestra
una línea plana y **No audio**; el reproductor funciona igual. La forma de onda se lee solo de la pista de audio (los fotogramas no se
decodifican) y, en un vídeo largo, tarda un momento en aparecer ("Analysing audio…").

Es la forma de onda de [Load Audio](#doc/nodes/NexusTools_LoadAudio), con el Waveform Color global (*Settings > NexusTools >
Load Audio > Waveform Color*), su cabezal de reproducción y sus controles. La parte que cargará la ejecución aparece tintada y con las
barras iluminadas, el resto en gris, y bajo la forma de onda se indican sus tiempos y su duración. Esa parte se calcula con las mismas
reglas que la ejecución (redondeo a fotogramas, `force_fps`, velocidad de fotogramas variable), a partir de lo primero que esté
definido:

- `start_seconds` y / o `duration_seconds` conectados: su ventana ([Entradas de inicio y duración](#start-and-duration-inputs));
- si no, las regiones dibujadas en la forma de onda ([Regiones](#regions));
- si no, la ventana que dan `max_frames` y `skip_first_frames`.

Mientras una parte del archivo queda fuera, la vista previa **reproduce solo la selección**: **Play** empieza en su inicio (y vuelve a
su inicio una vez llegado al final), la reproducción se detiene en su final y el cabezal no sale de ella al arrastrarlo. Cambiar un valor
de Seconds, una región o un widget desplaza al instante la selección y estos límites, sin ejecutar, incluso durante la reproducción. Si
no queda nada fuera, se reproduce el archivo entero y se detiene al final. Los tiempos son los del propio archivo, desde su primer
fotograma.

- Un **clic** en una región reproduce desde esa región (desde el cabezal si ya está dentro de ella); durante la reproducción, un clic en
  otra región salta allí y sigue sonando, y un clic en la región que suena hace una pausa. Un clic fuera de las regiones reproduce o
  pausa desde el cabezal. El clic actúa dos décimas de segundo después, para que un doble clic no cuente también como clic.
- El cabezal se mueve con su **triángulo**, o escribiendo su tiempo en el campo **▼ 0:00.000** (puedes cambiarlo con **↑** / **↓** o la
  rueda, como en Start / End; **Escape** lo devuelve a donde estaba).
- **Loop** (el botón junto a Play) repite la reproducción en lugar de detenerse. En FULL repite la región seleccionada (un clic
  selecciona otra), o la fuente entera si no hay ninguna seleccionada. En TRIM y MERGE repite el resultado entero (desde el inicio de la
  primera región hasta el final de la última con los huecos en silencio en TRIM, o las regiones una tras otra saltando los huecos en
  MERGE), y seleccionar una región no lo cambia. Con Loop activado, un **doble clic** en una región repite solo esa región, al instante;
  un clic en una región vuelve al resultado entero. Un doble clic nunca elimina una región. Pulsa Play para detener. Loop no se guarda y
  nunca cambia las salidas.

Cuando un valor conectado lo calcula otro nodo, la selección solo se conoce al ejecutar: la forma de onda indica
**Selection set at run** y se reproduce el archivo entero. Una selección vacía (por ejemplo, un inicio en el final o más allá) indica
**Empty selection: the run will stop**.
Nada de esto cambia las salidas.

### Regiones {#regions}

Las regiones se dibujan en la forma de onda, como en Load Audio:

| En la forma de onda | Qué hace |
| --- | --- |
| Arrastrar en una zona vacía | Dibuja una región. Dibuja tantas como necesites. |
| Arrastrar un borde | La redimensiona. Con la reproducción detenida, un borde que arrastras cerca del cabezal se ajusta (efecto imán) al inicio del fotograma que se ve. |
| Arrastrar dentro de ella | La mueve. |
| **Delete** / **Backspace** (tras pulsar en una región) | Elimina esa región. |
| Pulsar en una región | La selecciona: sus dos tiradores se vuelven rojo carmín. |
| **Start** / **End** (bajo los botones, con una región seleccionada) | Sus bordes, en formato **0:03.719** (minutos:segundos): escribe **1:05.250** o segundos (**65.25**) y pulsa **Enter** (salir del campo también lo aplica); **Escape** restaura el valor. **↑** / **↓**, o la rueda sobre el campo activo, cambian la cifra situada a la derecha del cursor (1 s; después 100, 10 o 1 ms). Un valor que pasa de una región vecina o del final se queda ahí (borde ámbar); un Start posterior a su End, o un End anterior a su Start, se rechaza (borde rojo). |
| **Reset** (la goma, en la fila de botones) | Elimina todas las regiones, incluso mientras se ignoran. Reset aparece en gris cuando no hay ninguna. Los nodos Seconds conectados no cambian. |
| Clic | En una región: reproduce desde ella (durante la reproducción: salta allí; en la región que suena: pausa). En otro lugar: reproducir / pausar. |
| Doble clic en una región (Loop activado) | Repite solo esa región; un clic vuelve al resultado entero (TRIM / MERGE). |
| Arrastrar el triángulo del cabezal | Te desplaza por el vídeo. |

En **Keep** (el modo por defecto; ver **Keep and Replace** más abajo), las regiones son la selección que carga la ejecución: el vídeo,
`audio` y `video_frames` las siguen, según **FULL**, **TRIM** o **MERGE** ([línea de tiempo](#timeline-full-trim-merge)). Cada región se
convierte en fotogramas enteros, con el mismo redondeo que las [entradas de inicio y duración](#start-and-duration-inputs). Las regiones
que se tocan o se solapan se fusionan: ningún fotograma se carga dos veces. Una región demasiado corta para contener un fotograma, o que
queda entera más allá del final
del vídeo, se descarta; una que pasa del final se corta ahí. Si hay regiones dibujadas pero ninguna contiene un fotograma, la ejecución
se detiene con un mensaje (la forma de onda indica **Empty selection: the run will stop**): vuelve a dibujarlas, o elimínalas para
cargar el vídeo entero.

Las regiones **sustituyen** a `max_frames` y `skip_first_frames` (que se conservan, señalados como ignorados:
**● regions: max 100 ignored**). Se guardan con el workflow, cada edición es un paso de deshacer, y elegir otro archivo en este nodo las
elimina.

**Sin región, sin cambios.** Sin ninguna región, el vídeo se carga exactamente igual que si no existieran las regiones, sean cuales
sean el modo y las opciones Outside: todos los fotogramas, el audio original, ningún fotograma negro, ningún silencio añadido. Nunca
necesitas una región que cubra todo el vídeo para obtener el original.

Mientras `start_seconds` o `duration_seconds` está conectado, mandan esas entradas: las regiones se conservan pero se ignoran
(**● regions ignored**) y no se pueden editar; vuelven a aplicarse en cuanto desconectas las entradas. **Reset** las sigue eliminando.
Las regiones nunca cambian un nodo Seconds. El indicador ● solo informa: hacer clic en él no hace nada.

### Línea de tiempo: FULL, TRIM, MERGE {#timeline-full-trim-merge}

**FULL | TRIM | MERGE**, en la fila de botones, indican qué hacen las regiones con el vídeo. El archivo de origen nunca se modifica.

| Modo | Resultado | Duración |
| --- | --- | --- |
| **FULL** | El vídeo entero. Las regiones conservan sus fotogramas y su sonido; fuera de ellas se aplican las opciones **Outside regions**. | La del vídeo |
| **TRIM** | Desde el inicio de la primera región hasta el final de la última. Entre las regiones: fotogramas negros y silencio. | Ese tramo |
| **MERGE** | Las regiones una tras otra, en orden temporal: ningún fotograma negro, ningún silencio, ningún fotograma repetido en las uniones. | Los fotogramas de las regiones |

Con una sola región, TRIM y MERGE dan esa región sola. En FULL, mientras haya al menos una región, la fila bajo Start / End muestra
**Outside regions**:

| Video | Audio | Fuera de las regiones |
| --- | --- | --- |
| **Black** | **Mute** | Fotogramas negros y silencio. |
| **Keep** | **Mute** | Los fotogramas originales, sin sonido. |
| **Black** | **Keep** | Fotogramas negros, con el sonido original sin cortes. |
| **Keep** | **Keep** | Los fotogramas y el sonido originales. |

Video **Keep** + Audio **Keep** devuelve el vídeo original sin perder las regiones: úsalo para comparar el resultado enmascarado con el
original y luego vuelve a tu opción. Las opciones se ocultan en TRIM y MERGE y mientras no hay ninguna región; sus valores se conservan
para la próxima vez. Un nodo nuevo empieza en FULL con Black y Mute. Un workflow guardado antes de que existieran los modos, con su única
región, se abre en **TRIM**: carga lo mismo que cargaba.

Los fotogramas negros tienen el tamaño de la salida (tras el redimensionado) y nunca se decodifican. En MERGE, el sonido de cada región
empieza exactamente en su primer fotograma de la salida, así que imagen y sonido se mantienen sincronizados sea cual sea el número de
regiones o la velocidad de fotogramas. Un vídeo sin audio funciona en todos los modos (sigue sin haber `audio`).

**Preview** (la casilla que sigue a las opciones Outside regions, se guarda con el workflow; desactivada en un nodo nuevo) decide qué
muestra el reproductor de las regiones:

- **Activada**: el reproductor muestra lo que produce la ejecución. Donde la salida es negra (FULL con Video Black, los huecos de TRIM y,
  en MERGE, las partes que quedan fuera), la imagen se vuelve negra con *Outside the regions* escrito encima; donde la salida está en
  silencio (FULL con Audio Mute, los huecos de TRIM), el sonido se silencia.
- **Desactivada**: el reproductor muestra el original, imagen y sonido, con un ligero tinte amarillo donde la ejecución pone la imagen
  en negro.

En ambos casos, Play recorre el vídeo entero en FULL y el tramo de las regiones en TRIM, y salta los huecos en MERGE.

### Keep y Replace {#keep-and-replace}

**Keep | Replace**, en el extremo derecho de la fila Start / End, decide qué significan las regiones. Cambiar de uno a otro nunca
modifica las regiones en sí; cada cambio es un paso de deshacer.

- **Keep** (por defecto): las regiones son lo que carga la ejecución, como se describe arriba.
- **Replace**: las regiones son las partes que [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) va a regenerar. Se dibujan
  en naranja. La ejecución carga siempre el vídeo entero (FULL: TRIM y MERGE aparecen en gris), y todo lo que queda fuera de las
  regiones se mantiene como en el original. La fila de opciones pasa a decir **Inside regions** y se aplica dentro de ellas: Video
  **Black** o **Keep**, Audio **Mute** o **Keep**. Con **Preview** activada, la imagen dentro de las regiones se vuelve negra (Video
  Black) con *Replaced region* escrito encima, y el sonido se silencia ahí (Audio Mute). Con Preview desactivada, un ligero tinte azul
  marca las partes que se conservan sin cambios.

Para Regions Generator, las partes que hay que generar son, en Keep, las que quedan fuera: fuera de las regiones en FULL, entre ellas
en TRIM (ninguna en MERGE); en Replace, las propias regiones.

## Controles {#controls}

| Control | Por defecto | Qué hace |
| --- | --- | --- |
| `flip_horizontal` | off | Voltea cada fotograma en espejo, de izquierda a derecha. |
| `flip_vertical` | off | Voltea cada fotograma en espejo, de arriba abajo. |
| `max_frames` | 0 | Cuántos fotogramas se conservan desde el inicio, después de `force_fps`. 0 = todos. |
| `force_fps` | 0 | Una velocidad de fotogramas constante, que se consigue repitiendo o descartando fotogramas a lo largo de todo el vídeo. 0 = la velocidad propia del vídeo. |
| `skip_first_frames` | 0 | Fotogramas que se quitan del principio de lo que ha conservado `max_frames`. |
| `custom_width` | 0 | 0 = original. Si solo se define este, la altura se adapta en proporción. |
| `custom_height` | 0 | 0 = original. Si solo se define este, la anchura se adapta en proporción. |
| `generate_video_frames` | off | Entrega además los fotogramas como lote IMAGE (consulta [video_frames](#video-frames)). |

Se aplican en este orden: `force_fps`, luego `max_frames` y luego `skip_first_frames`. Ejemplo: un vídeo de 300 fotogramas con
`max_frames` 100 y `skip_first_frames` 10 da los fotogramas 11 a 100 del original, es decir, 90 fotogramas.

- Con `custom_width` y `custom_height` a la vez, los fotogramas llenan ese tamaño y lo que sobra se reencuadra (crop) desde el centro:
  nunca se deforman. El redimensionado usa Lanczos; los volteos se aplican después.
- Un vídeo con **velocidad de fotogramas variable** se convierte en uno de velocidad constante: cada fotograma de salida muestra el
  fotograma del original que estaba en pantalla en ese instante. La velocidad es `force_fps` o, si no, la velocidad media del vídeo.
- Los metadatos de rotación y la transparencia no se aplican: los fotogramas se leen tal como están almacenados, en RGB.
- Si `skip_first_frames` quita todos los fotogramas conservados, la ejecución se detiene con un mensaje: bájalo, o sube `max_frames`.

## Entradas de inicio y duración {#start-and-duration-inputs}

Dos sockets opcionales, visibles en Standard y en Advanced, seleccionan los fotogramas en segundos: `start_seconds` y `duration_seconds`.
Están pensados para [Start Seconds](#doc/nodes/NexusTools_StartSeconds) y [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (cada
uno solo en su propio socket; un enlace cruzado se rechaza) y aceptan cualquier FLOAT.

Mientras al menos uno está conectado, **sustituye** a `max_frames` y `skip_first_frames`: sus valores se conservan pero se ignoran, y la
línea bajo el reproductor lo indica (por ejemplo, **● seconds: max 100, skip 10 ignored**).

- Solo `start_seconds`: desde ese instante hasta el final. Solo `duration_seconds`: desde 0 durante esa duración. Los dos: esa ventana.
- Los tiempos se miden sobre el vídeo después de `force_fps` (o después de convertir una velocidad de fotogramas variable en constante).
  El primer fotograma es el más cercano al inicio, y la duración se redondea al número entero de fotogramas más cercano (medio fotograma
  se redondea hacia arriba), igual que Load Audio hace con las muestras.
- La ventana termina en el final del vídeo. Una ventana vacía (un inicio en el final o más allá, una duración de 0) detiene la ejecución
  con un mensaje.
- El audio sigue a la ventana, los fotogramas se siguen decodificando solo cuando un nodo los necesita, y `video_frames` decodifica solo
  la ventana.

Elegir otro archivo en este nodo (en la lista, subiéndolo o soltándolo) pone un Start Seconds conectado a 0 y un Duration Seconds a la
duración del vídeo, en cuanto el navegador la conoce, salvo que ese nodo Seconds alimente también otro Load Audio u otro Load Video: en
ese caso se deja como está. Cargar un workflow nunca los cambia. Mientras se conoce la duración del vídeo, esta es el rango de los nodos
Seconds, como con Load Audio.

## Audio {#audio}

`audio` es la banda sonora real del archivo, recortada a los fotogramas seleccionados y sincronizada con ellos: el primer fotograma de
salida está en 0 s, y cada sonido mantiene su posición respecto a los fotogramas (con regiones, en silencio donde lo indique la
[línea de tiempo](#timeline-full-trim-merge)). `force_fps` no cambia la velocidad ni el tono del audio. Un archivo sin flujo de audio no da
ningún audio: un nodo que lo necesite se detiene.

El audio de la selección se guarda en memoria (unos 1,3 GB por hora de estéreo a 48 kHz).

## video_frames {#video-frames}

`video_frames` es la selección en forma de lote IMAGE, para los nodos que trabajan con fotogramas. Necesita `generate_video_frames`
activado (en Advanced): entonces todos los fotogramas se decodifican en memoria de una vez, unos ancho × alto × 12 bytes por fotograma
(un fotograma de 1920 × 1080: unos 25 MB), así que los vídeos largos o de gran tamaño necesitan mucha RAM. Desactivado, un nodo
alimentado por `video_frames` se detiene con un mensaje en lugar de recibir una imagen vacía.

La salida `video` nunca lo necesita: úsala siempre que el nodo siguiente acepte un VIDEO, como
[Save Video](#doc/nodes/NexusTools_SaveVideo).

## Salidas {#outputs}

| Salida | Tipo | Valor |
| --- | --- | --- |
| `video` | VIDEO | La selección. Sus fotogramas los decodifican los nodos que los usan. |
| `audio` | AUDIO | La banda sonora de la selección; nada si el archivo no tiene audio. |
| `filename` | STRING | El nombre del archivo sin carpeta ni extensión. |
| `filename_ext` | STRING | El nombre del archivo con su extensión, sin carpeta. |
| `width`, `height` | INT | El tamaño de fotograma tras el redimensionado. |
| `fps` | FLOAT | La velocidad de fotogramas de la selección (`force_fps` si está definido). |
| `frame_count` | INT | El número de fotogramas de la selección. |
| `duration` | FLOAT | La duración de la selección, en segundos. |
| `video_frames` | IMAGE | La selección como fotogramas, solo con `generate_video_frames` activado. |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | Para los nodos Regions: las regiones y las partes que quedan por generar (en Keep: fuera de ellas en FULL, entre ellas en TRIM, ninguna en MERGE; en Replace: las propias regiones), en fotogramas y muestras de la selección. |

Un VIDEO de un archivo de velocidad constante sin cambios (ningún control ajustado, ninguna región, o FULL con Keep + Keep) es el propio
archivo: Save Video puede entonces copiar sus flujos sin recodificarlos. Cualquier control, una región que cambie el resultado o una
velocidad de fotogramas variable lo convierten en una selección nueva, que se codifica al guardarla.

La velocidad de fotogramas es aquella con la que encaja la marca de tiempo de cada fotograma. Un archivo cuya velocidad media declarada no encaja (algunos MKV, incluidas las copias MKV que hace ComfyUI) conserva su velocidad real y su número de fotogramas, y se codifica al guardarlo.

## Standard y Advanced {#standard-and-advanced}

Los botones **Standard** / **Advanced**, en el extremo derecho de la última fila, cambian de uno a otro; el modo actual aparece iluminado.

- **Standard**: el archivo, los volteos, la subida, el reproductor y las salidas `video`, `audio`, `filename`, `filename_ext`, `width`,
  `height`, `region_plan`.
- **Advanced**: además `max_frames`, `force_fps`, `skip_first_frames`, `custom_width`, `custom_height`, `generate_video_frames`, y las
  salidas `fps`, `frame_count`, `duration`, `video_frames`.

Cambiar de modo solo muestra u oculta: ningún valor se restablece. Un control que sigue ajustado mientras se muestra Standard aparece
nombrado bajo el reproductor (solo como información: cambia a Advanced para verlo). Los sockets `start_seconds` y `duration_seconds` se
muestran en los dos modos. Un socket avanzado conectado nunca se oculta: el nodo se queda en Advanced, y Standard se rechaza hasta que
quites ese enlace. Un control
oculto en Standard no acepta enlaces nuevos, ni siquiera uno que sueltes sobre el nodo: cambia primero a Advanced (un mensaje te lo
indica).

![Load Video en modo Advanced: las opciones de carga y las salidas fps, frame_count y duration](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## Ajustes {#settings}

El panel ⚙: **Node** (View, Standard o Advanced). **Save** lo aplica a este nodo; **Save as default** hace además que sea la vista con
la que empieza cada Load Video nuevo. **Reset** muestra tu valor por defecto guardado y **Factory reset** muestra Standard, hasta que
pulses Save. Mientras haya un socket avanzado conectado, la vista se queda en Advanced.

![El panel de ajustes de Load Video: Node, View](asset/help/nodes/nexustools_load_video_03_settings.webp)
