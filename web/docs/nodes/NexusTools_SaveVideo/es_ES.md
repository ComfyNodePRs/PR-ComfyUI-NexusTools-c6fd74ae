# Save Video - NexusTools {#save-video-nexustools}

Guarda tu vídeo como archivo MP4 o MKV y míralo directamente en el nodo, con o sin sonido.

Úsalo al final de un workflow para conservar el resultado, para guardar solo algunas partes del vídeo con regiones, o para pausar el workflow y revisar el vídeo antes de guardarlo. Acepta un VIDEO o un lote de fotogramas.

![Save Video en modo Standard, esperando en Pause: la vista previa, su forma de onda con una región, FULL | TRIM | MERGE, Outside regions y Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## Fuente {#source}

Conecta **una sola** fuente: ni las dos ni ninguna (la ejecución se detiene con un mensaje).

| Entrada | Qué es | Cómo se escribe |
| --- | --- | --- |
| `video_frames` | Un lote IMAGE: cada imagen es un fotograma. | Se codifica aquí, a **fps** (24 por defecto), con el codec de vídeo elegido. |
| `video` | Un VIDEO, por ejemplo de [Load Video](#doc/nodes/NexusTools_LoadVideo). | Sus flujos se conservan: **fps** no se usa (el VIDEO conserva su propia velocidad) y se oculta mientras `video` está conectado. |

Un VIDEO se copia flujo a flujo siempre que se puede, y solo se recodifica cuando hay que cambiar el contenedor o el codec. Los codecs
elegidos se comparan con lo que se escribe; nunca se sustituyen sin avisar:

- **H.264**: siempre es posible. Un VIDEO que no esté ya en H.264 se recodifica a H.264.
- **H.265**: solo para un archivo VIDEO que ya esté en H.265 y se copie tal cual (mismo contenedor, sin recortar ni reencuadrar); si no,
  la ejecución se detiene: elige H.264, o conecta `video_frames`. Con [regiones](#regions) que cambian el vídeo, H.265 siempre funciona:
  en ese caso es el propio nodo el que decodifica y codifica el VIDEO.

Del VIDEO solo se conserva el primer flujo de vídeo, con un flujo de audio como máximo (consulta [Audio](#audio)).

## Nombre de archivo {#file-name}

El archivo se llama **prefix**\_**filename**\_**counter**, por ejemplo `Shot_Take_00001.mp4`. Una parte vacía se omite:
con el prefijo vacío, el archivo es `Take_00001.mp4`. Prefix y filename no pueden estar vacíos a la vez.

- **prefix** puede indicar una subcarpeta de la carpeta output (`clips/Shot`) y usar variables del tipo `%date:...%`, como los nodos de
  guardado de ComfyUI.
- **filename** también puede indicar subcarpetas (`Tina/Take`, o `Tina\Take`): `Tina/Take` guarda `Tina/Take_00001.mp4` en la carpeta output, dentro de la subcarpeta del prefijo. Si una carpeta no existe, se crea, y cada carpeta tiene su propio contador. Tienen que quedar dentro de la carpeta output: se rechaza una unidad (`C:`), una `/` o `\` al principio, una carpeta vacía, `.` o `..`, o un token en una carpeta. Una Pause deja su vista previa en la misma subcarpeta de la carpeta temporal.
- Los acentos, los espacios y los demás caracteres Unicode se conservan. Solo los caracteres que un nombre de archivo no admite
  (`< > : " / \ | ? *`) y los caracteres de control se sustituyen por `_`; se eliminan los espacios iniciales y finales y los puntos
  finales.

### Tokens {#tokens}

**filename** puede contener tokens, que se rellenan al guardar el archivo:

| Token | Valor |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | el contador, colocado aquí |
| `{width}`, `{height}` | tamaño de fotograma, `1280`, `720` |
| `{fps}` | velocidad de fotogramas, `24`, `23.976` |
| `{duration}` | segundos, `2.5` |
| `{frames}` | número de fotogramas |

`Video_{date}_{counter}` da `Video_2026-10-03_00001.mp4`; `{width}x{height}_{fps}fps` da `1280x720_24fps_00001.mp4`.
Sin `{counter}`, el contador se añade al final, como con un nombre simple; `{counter}` solo puede aparecer una vez. Cualquier otro
`{word}` detiene la ejecución con un mensaje que enumera los tokens disponibles.

### Campo Filename y entrada filename {#filename-field-and-filename-input}

El campo **Filename** del nodo es donde escribes el filename (un campo de texto normal: cursor, selección, copiar y pegar).
En Advanced, el **filename builder** que hay debajo inserta un token en el cursor, o en lugar del texto seleccionado; **Clear**
vacía el filename, **Reset** vuelve a poner el de por defecto, y **Will save as** muestra el nombre que daría una ejecución ahora mismo
(`{counter}` y los valores propios del vídeo se quedan como tokens hasta la ejecución).

El socket de entrada **filename** toma en su lugar un texto de otro nodo. Mientras está conectado, ese texto es el filename
(tokens incluidos): el campo y el builder se desactivan, y el filename escrito se conserva tal cual. Si lo desconectas, se vuelve a usar
el filename escrito. Un workflow guardado anteriormente conserva su filename escrito, y la conexión que tuviera al filename pasa a esta
entrada.

## Contador {#counter}

El contador es el número más alto ya usado para ese nombre exacto (con el texto que rodea a `{counter}`) y esa extensión, más uno. Los huecos no se rellenan: con
`file_00001` y `file_00003` en la carpeta, el siguiente archivo es `file_00004`. Un archivo existente nunca se sobrescribe, ni siquiera
cuando dos ejecuciones terminan a la vez. Los archivos MP4 y MKV llevan cuentas separadas.

**digits** (Advanced, de 1 a 8, 5 por defecto) es el ancho mínimo del contador, rellenado con ceros: 3 da `Video_001`. Un contador más
largo nunca se corta (3 dígitos: `Video_1234`).

## Formato {#format}

| Ajuste | Opciones |
| --- | --- |
| **container** | MP4, MKV |
| **video_codec** | H.264 (se reproduce casi en cualquier sitio), H.265 (archivos más pequeños) |
| **audio_codec** | MP4: AAC, MP3. MKV: AAC, MP3, FLAC, PCM 16-bit, Opus |
| **audio_quality** | De 96 a 320 kbps, para AAC, MP3 y Opus |

MKV es un contenedor, como MP4: un único archivo que lleva juntos el flujo de vídeo y el flujo de audio. Simplemente admite más codecs
de audio. FLAC y PCM son sin pérdidas, así que no tienen ajuste de calidad. Opus admite 8, 12, 16, 24 o 48 kHz: cualquier otra frecuencia se guarda en la siguiente superior (por encima de 48 kHz: 48 kHz). MP3 por encima de 48 kHz se
escribe a 48 kHz.

Solo se ofrecen estas combinaciones. Una opción que el contenedor no admite nunca se sustituye por otra: el nodo
se detiene con un mensaje que indica qué cambiar.

## Audio {#audio}

**Audio Off**: el archivo no lleva flujo de audio, esté conectado lo que esté (el audio propio de un VIDEO se elimina). Las opciones de
audio se ocultan.

Con **Audio On**, depende de la fuente:

| Fuente | `audio` conectado | `audio` sin conectar |
| --- | --- | --- |
| `video_frames` | El audio se codifica con **audio_codec** y **audio_quality**, y se corta al final del vídeo. | La ejecución se detiene: conecta un AUDIO o pon Audio Off. |
| `video` | El audio conectado **sustituye** al del VIDEO, codificado como con `video_frames` y cortado al final del vídeo. | El primer flujo de audio propio del VIDEO se **copia** tal cual, hasta el final del vídeo, con su propio bitrate. Tiene que estar ya en el **audio_codec** elegido; si no, la ejecución te dice qué codec es: elige ese codec, conecta un AUDIO o pon Audio Off. Un VIDEO sin audio detiene la ejecución: pon Audio Off. Cuando el propio VIDEO tiene que recodificarse, su audio pasa a AAC. |

**trim_to_audio** y **audio_fade_ms** se mantienen para los workflows antiguos: solo se muestran (en Advanced) mientras tienen un valor.

- **trim_to_audio** acorta el vídeo a la duración del audio cuando el audio es más corto. Necesita `video_frames`: con un VIDEO, la
  ejecución se detiene (un VIDEO se guarda entero).
- **audio_fade_ms** aplica un fundido de salida al final del audio. Necesita un AUDIO conectado: al audio copiado de un VIDEO no se le
  puede aplicar un fundido, y la ejecución se detiene mientras el valor sea superior a 0.

## Regiones {#regions}

Las regiones se dibujan en la forma de onda bajo el reproductor, como en [Load Video](#doc/nodes/NexusTools_LoadVideo#regions), y deciden
lo que conserva el archivo. Se dibujan sobre el último resultado: la forma de onda y el reproductor muestran entonces el vídeo **antes**
de las regiones (si ese resultado se recortó, el nodo reproduce una copia sin recortar que la ejecución escribió en la carpeta
temporal), así que las regiones se quedan donde las dibujaste.

| En la forma de onda | Qué hace |
| --- | --- |
| Arrastrar en una zona vacía | Dibuja una región. Dibuja tantas como necesites. |
| Arrastrar un borde / dentro de ella | La redimensiona / la mueve. Con la reproducción detenida, un borde que arrastras cerca del cabezal de reproducción se ajusta (efecto imán) al inicio del fotograma que se ve. |
| **Delete** / **Backspace** (tras pulsar en una región) | Elimina esa región. |
| Pulsar en una región | La selecciona: sus dos tiradores se vuelven rojo carmín. |
| **Start** / **End** (bajo los botones, con una región seleccionada) | Sus bordes, en formato **0:03.719** (minutos:segundos): escribe **1:05.250** o segundos (**65.25**) y pulsa **Enter** (salir del campo también lo aplica); **Escape** restaura el valor. **↑** / **↓**, o la rueda sobre el campo activo, cambian la cifra situada a la derecha del cursor (1 s; después 100, 10 o 1 ms). Un valor que pasa de una región vecina o del final se queda ahí (borde ámbar); un Start posterior a su End, o un End anterior a su Start, se rechaza (borde rojo). |
| **Reset** (la goma) | Elimina todas las regiones. |
| Clic | En una región: reproduce desde ella (durante la reproducción: salta allí; en la región que suena: pausa). En otro lugar: reproducir / pausar. |
| **Loop** (junto a Play) | FULL: la región seleccionada o, si no hay ninguna, el vídeo entero. TRIM / MERGE: el resultado entero; un doble clic en una región la repite sola, un clic vuelve al resultado entero. |
| Arrastrar el triángulo del cabezal | Te desplaza por el vídeo. También puedes escribir el tiempo en el campo **▼ 0:00.000**, o cambiarlo con **↑** / **↓** o la rueda. |

Cada edición es un paso de deshacer; las regiones se guardan con el workflow. **FULL | TRIM | MERGE**, bajo la forma de onda, funciona
como en Load Video:

| Modo | El archivo |
| --- | --- |
| **FULL** | El vídeo entero. Fuera de las regiones decide la fila **Outside regions**: **Video** Black o Keep, **Audio** Mute o Keep. |
| **TRIM** | Desde el inicio de la primera región hasta el final de la última; fotogramas negros y silencio entre las regiones. |
| **MERGE** | Las regiones una tras otra: ningún fotograma negro, ningún silencio, ningún fotograma repetido en las uniones. |

Las cuatro combinaciones de FULL: **Black + Mute** (negro y en silencio fuera de las regiones), **Keep + Mute** (la imagen sigue, el
sonido se corta), **Black + Keep** (imagen en negro, el sonido sigue), **Keep + Keep** (el vídeo original: úsalo para comparar; las
regiones se mantienen). La fila Outside regions aparece en FULL mientras haya una región; en los demás casos, sus valores se conservan.

- **Sin región** (y en FULL con Keep + Keep): el archivo es el mismo que Save Video ha creado siempre; no se recorta nada.
- Las regiones que se tocan o se solapan se fusionan. Si hay regiones dibujadas pero ninguna contiene un fotograma, la ejecución se
  detiene con un mensaje: vuelve a dibujarlas, o elimínalas.
- Cada región se convierte en fotogramas enteros con el redondeo de Load Video. En MERGE, el sonido de cada región empieza exactamente en
  su primer fotograma, así que imagen y sonido se mantienen sincronizados en cada unión, sea cual sea la velocidad de fotogramas.
- **audio_fade_ms** aplica una sola vez un fundido de salida al final del audio del archivo, después de las regiones (sin regiones,
  funciona como antes).
- El reproductor muestra lo que contendrá el archivo: la imagen se vuelve negra fuera de las regiones (FULL con Video Black, TRIM, y MERGE, donde esas partes no están en el archivo) y el sonido se silencia ahí (FULL con Audio Mute, TRIM); Play recorre el vídeo entero en FULL y el tramo de las regiones en TRIM, y en MERGE salta los huecos. Dentro de las regiones, la imagen es la del original.
- Las regiones se aplican en la siguiente ejecución con **Pass**, y a una vista previa en espera cuando pulsas **Save** (ver más abajo).
  Una ejecución con **Pause** siempre crea la vista previa del vídeo entero y la empieza sin regiones: dibújalas sobre esa vista previa
  (el modo y las opciones Outside regions se mantienen).
- En TRIM y MERGE, dibujar, mover o redimensionar una región lleva el cabezal (y la imagen) al inicio de esa región; eliminar la región que está bajo el cabezal lo lleva a una de las regiones que quedan. En FULL, el cabezal se queda donde está.
- Un VIDEO con regiones se decodifica y se codifica una vez con los codecs del nodo; su propio audio se codifica con **audio_codec** (no
  se puede recortar mientras se copia). En cuanto a la calidad: un VIDEO ya está comprimido, así que el archivo es una codificación más,
  como cualquier recodificación.

## Pause y Pass {#pause-and-pass}

Pause solo funciona en el workflow principal: un Save Video en Pause dentro de un subgrafo se rechaza al poner el workflow en cola.

**Pause | Pass**, justo después de filename (después del filename builder en Advanced), elige qué hace una ejecución con el vídeo,
como el Pause | Pass de Speaker Diarization:

- **Pass** guarda el vídeo al instante en la carpeta output de ComfyUI, y el workflow sigue. Cada ejecución crea un archivo nuevo.
- **Pause** crea el vídeo una vez, en la carpeta temporal de ComfyUI, como vista previa para revisarla en el reproductor. Los nodos
  posteriores a Save Video todavía no se ejecutan, y una notificación te avisa de que está en espera (el ajuste **Notifications** del
  nodo: Global o el suyo propio).
- **Save** (el botón azul de la fila de botones: `[Open] [Save] [Download] [Fullscreen]`) aparece mientras una vista previa espera. Guarda esa misma vista previa en la carpeta output tal cual (sin volver a
  codificarla), con el prefix, el filename y el siguiente número de contador, igual que la nombraría Pass, y después el workflow sigue:
  se ejecutan los nodos posteriores a Save Video, con sus salidas apuntando al archivo guardado. Pass y Save nunca avisan.
- Mientras la vista previa espera, también pueden cambiar las **regiones**, el modo y las opciones Outside regions: Save los aplica tal
  como estén cuando lo pulses. Si no cambian nada en la vista previa, Save la copia tal cual (bit a bit, aunque la hayas renombrado). Si
  cambian algo, Save vuelve a crear el archivo, una vez, a partir de la **fuente que conservó la Pause**, nunca a partir de la vista
  previa comprimida:
  - `video_frames`: una copia sin pérdidas de los fotogramas, escrita junto a la vista previa en la carpeta temporal de ComfyUI mientras
    la ejecución crea la vista previa. Ocupa espacio en disco (aproximadamente de 0,75 a 2,5 MB por fotograma 1080p, es decir, de 1 a
    4 GB por minuto a 24 fps) y alarga un poco la ejecución. Si la carpeta temporal no tiene sitio (o se llena), la vista previa se crea
    igualmente, sin esa copia: Save conserva entonces la vista previa tal cual y rechaza con un mensaje las regiones modificadas (en ese
    caso, vuelve a ejecutar).
  - `video`: el propio VIDEO tal como lo escribió la ejecución (sus propios flujos cuando se pudieron copiar): Save codifica una vez a
    partir de él.
  - La copia se borra una vez guardada la vista previa, y también cuando una ejecución más reciente del nodo o la eliminación del nodo
    descartan la vista previa. Si un Save falla, la copia se conserva para poder intentarlo de nuevo. Lo que quede se borra cuando
    ComfyUI se reinicia (como la carpeta temporal).
- Mientras la vista previa espera, todavía puedes cambiar **prefix**, **filename** y **digits**: Save nombra el archivo con ellos tal
  como estén cuando lo pulses, con las mismas reglas, tokens y contador que una ejecución; `{date}` / `{time}` corresponden entonces al
  momento del Save, y los demás tokens, al vídeo. Una parte conectada a un enlace (el socket `filename`, un prefix enlazado) conserva el
  valor que recibió la ejecución en pausa: el nodo al que está conectada no vuelve a ejecutarse. Si no cambias nada, el archivo toma el
  nombre que le dio la ejecución. El contenedor, los codecs, la calidad y los ajustes de audio se quedan como en la ejecución en pausa:
  se aplican a la siguiente ejecución.
- **Open** y **Download** solo muestran o copian el vídeo: no guardan la vista previa, y el workflow sigue esperando hasta que pulses
  Save.
- Si lo que quieres es cambiar el vídeo, edita el workflow y vuelve a ejecutarlo: la nueva vista previa sustituye a la que espera.
- Una vista previa solo espera mientras ComfyUI y la página siguen abiertos: la carpeta temporal se vacía cuando ComfyUI se reinicia, y
  una página recargada no tiene nada en espera.
- Si un nodo posterior a Save Video necesita datos de antes de él (por ejemplo, el mismo audio de un Load Audio), Save no puede
  ejecutarlo sin el workflow y te lo indica: vuelve a ejecutar el workflow con Pass.

Los workflows conservan su ajuste: Pass se guarda como `save` y Pause como `preview` en el `save_mode` del nodo.

## Reproductor {#player}

El reproductor muestra el último archivo que guardó el nodo; antes de la primera ejecución es un recuadro vacío. Bajo la imagen:

- **Play / Pause**, **Loop**, **Sound** (silencia solo el reproductor, nunca el archivo guardado), el tiempo del cabezal de reproducción y **Fullscreen**.
- La **forma de onda** del audio del vídeo (antes de las [regiones](#regions)) hace de línea de tiempo: es la forma de onda de Load Audio, de 90 px, con el Waveform Color global (*Settings >
  NexusTools > Load Audio > Waveform Color*). Un clic en una región reproduce desde ella; en otro lugar, reproduce o pausa (dos décimas de segundo después, para que un
  doble clic no cuente también como clic); arrastra el triángulo del cabezal para moverlo y desplazarte por el vídeo. Mientras arrastras, la imagen te sigue y, con Sound activado, suenan
  fragmentos breves del audio; al soltar, el vídeo solo vuelve a reproducirse si ya se estaba reproduciendo. Con Audio Off, la línea de tiempo es una línea plana con
  **No audio**.
- **Open** (el icono de carpeta) abre el archivo con el reproductor de vídeo predeterminado del ordenador en el que se ejecuta ComfyUI.
- **Download** (el icono de flecha) guarda una copia. Si el navegador lo permite, un cuadro de diálogo Guardar como te deja elegir la carpeta y el nombre, y te pregunta
  antes de sustituir un archivo; si no, el navegador lo descarga en su carpeta de descargas.

Algunos navegadores no pueden reproducir todos los archivos (por ejemplo, H.265 o MKV): el reproductor lo indica, y Open y Download siguen
funcionando.

## Standard y Advanced {#standard-and-advanced}

Los botones **Standard** / **Advanced**, uno sobre otro a la derecha de las filas Start / End y Outside regions, cambian de uno a otro; el modo actual aparece iluminado.

- **Standard**: fps (oculto mientras `video` está conectado), prefix, el campo Filename, Pause | Pass, y las salidas video, audio,
  video_frames, filename.
- **Advanced**: además container, video_codec, Audio, audio_codec, audio_quality (las filas de audio con Audio On), digits, el filename
  builder, y las salidas filename_ext, duration, fps, width, height, frame_count, source_video.

Las salidas conservan su número (el de la tabla de abajo) en las dos vistas: Standard solo oculta algunas.

Un socket conectado nunca se oculta: el nodo se queda en Advanced mientras uno de sus sockets avanzados esté conectado.

![Save Video en modo Advanced: el filename builder, el contenedor, los codecs, Audio, digits y todas las salidas](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## Ajustes {#settings}

El botón ⚙ reúne en un solo lugar los ajustes de este nodo, y **Save as default** los convierte en el punto de partida de cada nodo Save Video nuevo:

- **File name**: Prefix, Filename, Digits.
- **Workflow**: Behavior, Pause o Pass.
- **Format**: Container, Video codec.
- **Audio**: Audio On / Off, Audio codec, Audio quality (las filas de codec y calidad se ocultan con Audio Off; sus valores se conservan).
- **Metadata**: **Embed Workflow** (activado por defecto) guarda este workflow dentro de cada archivo guardado: suelta un MP4 en ComfyUI
  para volver a abrir el workflow (si en Drag & Drop tienes un cargador de NexusTools elegido para el vídeo, mantén pulsado Ctrl al
  soltarlo). Un MKV también lo lleva, pero ComfyUI no abre archivos MKV. Una vista previa nunca lo contiene: su Save incluye el workflow
  tal como está en el momento del clic. Desactivado: el archivo no lleva workflow.
- **Notifications**: Global (los ajustes de NexusTools) o Custom, los propios de este nodo, como en el Speaker: **Beep** (con su sonido)
  o **Beep Visual** (con su efecto y su color), uno de los dos o ninguno.
- **Node**: View, Standard o Advanced.

**Save** los aplica a este nodo; **Reset** muestra tus valores por defecto guardados, y **Factory reset**, los de fábrica (Pass,
Standard). No cambia nada hasta que guardas. Las notificaciones no forman parte de los valores por defecto: un nodo nuevo, Reset y
Factory reset usan Global.

![El panel Save Video Settings: File name, Workflow, Format, Audio, Metadata, Notifications y Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## Salidas {#outputs}

| # | Salida | Tipo | Valor |
| --- | --- | --- | --- |
| 0 | video | VIDEO | El archivo guardado |
| 1 | audio | AUDIO | El audio del archivo (audio conectado: con fundido y cortado al final del vídeo; audio copiado de un VIDEO: hasta el final del vídeo; con regiones: tal como lo han dejado las regiones); nada con Audio Off |
| 2 | video_frames | IMAGE | El `video_frames` conectado, transmitido sin cambios |
| 3 | filename | STRING | El nombre del archivo sin extensión |
| 4 | filename_ext | STRING | El nombre del archivo con extensión |
| 5 | duration | FLOAT | Duración del vídeo en segundos |
| 6 | fps | FLOAT | Velocidad de fotogramas |
| 7 | width | INT | Anchura del fotograma |
| 8 | height | INT | Altura del fotograma |
| 9 | frame_count | INT | Número de fotogramas |
| 10 | source_video | VIDEO | El `video` conectado, transmitido sin cambios |

`video_frames` y `source_video` transmiten la fuente exactamente como llegó: los mismos fotogramas o el mismo VIDEO, nunca copiados,
decodificados, convertidos ni recortados (`trim_to_audio` solo acorta el archivo guardado, así que `frame_count` puede ser entonces menor
que el número de fotogramas transmitidos). Solo la salida de la fuente conectada lleva algo; la otra no está disponible. Tras un
**Save** de una vista previa en pausa (Continue), ninguna de las dos está disponible: la fuente ya no está. Una salida no disponible no
hace nada mientras no está conectada; si está conectada, detiene solo los nodos que la leen, con un mensaje que explica el motivo (vuelve
a ejecutar con Pass para usarla). `video` (0) es siempre el archivo guardado.

Desde V175, las salidas siguen el orden de las entradas (video, audio, video_frames, filename y luego las demás): un workflow guardado antes conserva cada enlace en la misma salida.

## Workflows antiguos {#older-workflows}

Un workflow guardado con un Save Video anterior se carga sin cambios: su **filename_prefix** pasa a ser **prefix** (con su conexión,
si la tiene), filename queda vacío, y el nodo sigue creando archivos MP4 / H.264 con audio AAC a 128 kbps, con los mismos nombres que
antes. Audio queda en On si su entrada de audio estaba conectada, y en Off en caso contrario.
