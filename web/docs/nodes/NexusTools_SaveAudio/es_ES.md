# Save Audio - NexusTools {#save-audio-nexustools}

Guarda un clip de audio mono o estéreo como archivo WAV, FLAC, MP3 u Opus en la carpeta output de ComfyUI. Puedes ver su forma de onda y escucharlo en el propio nodo.

Úsalo para conservar una voz, una mezcla o cualquier sonido que genere tu workflow, entero o solo las partes que elijas con regiones. Cada archivo recibe un número nuevo, así que nunca se sobrescribe un archivo existente.

Save Audio se ejecuta en cada Run, aunque no haya cambiado nada: cada Run (en Pass) crea un archivo nuevo.

![Save Audio tras una ejecución: los ajustes del nombre de archivo, el formato, el ajuste Sample Rate, la fila Pause | Pass y la forma de onda del archivo guardado](asset/help/nodes/nexustools_save_audio_01_main.webp)

## Conexiones {#connections}

| Entrada / salida | Qué es |
| --- | --- |
| `audio` | El clip que se guarda: **un solo** clip (tamaño de lote 1), **mono o estéreo**. Cualquier otra cosa detiene la ejecución con un mensaje. |
| `prefix` | Primera parte opcional del nombre de archivo. Se escribe a mano o se conecta a cualquier texto (por ejemplo, la salida `Filename` del nodo Save Video). |
| `audio` (salida) | Lo que contiene el archivo, a la frecuencia de muestreo propia del audio: sin región, el audio recibido, sin cambios; con regiones, su recorte. El ajuste Sample Rate elegido para el archivo nunca la cambia. |

## Nombre de archivo {#file-name}

El nombre del archivo se compone de **prefix**, **filename** y **counter**, unidos por el **delimiter**: `Take_Audio_001.wav` con el
prefijo `Take`. Una parte vacía se omite: con el prefijo vacío, el archivo es `Audio_001.wav`.

| Ajuste | Por defecto | Regla |
| --- | --- | --- |
| `prefix` | vacío | Opcional. |
| `delimiter` | `_` | Va entre las partes. Puede estar vacío o ser un espacio. |
| `digits` | 3 | De 1 a 8: el ancho mínimo del contador, rellenado con ceros. Un contador más largo nunca se corta (3 dígitos: `1234`). |
| `filename` | `Audio` | No puede estar vacío. |

Los caracteres que un nombre de archivo no admite (`< > : " / \ | ? *`) y los caracteres de control se sustituyen por `_`, y se eliminan
los espacios iniciales y finales y los puntos finales; los acentos, los espacios y los demás caracteres Unicode se conservan.
Las **subcarpetas** van en `filename`: `NexusTools/Audio` (o `NexusTools\Audio`) guarda `NexusTools/Audio_001.wav` en la carpeta output, y `NexusTools/Voices/Audio` guarda `NexusTools/Voices/Audio_001.wav`; si una carpeta no existe, se crea, y cada carpeta tiene su propio contador. Tienen que quedar dentro de la carpeta output: se rechaza una unidad (`C:`), una `/` o `\` al principio, o una carpeta vacía, `.` o `..`. A diferencia de Save Video, el prefijo no puede indicar una subcarpeta: en él, una `/` se convierte en `_`.

**Contador**: el número más alto ya usado para ese nombre y esa extensión exactos, más uno. Los huecos no se rellenan (con `Audio_001` y
`Audio_003` en la carpeta, el siguiente archivo es `Audio_004`), y un archivo existente nunca se sobrescribe, ni siquiera cuando dos
ejecuciones terminan a la vez. Cada formato lleva su propia cuenta: `Audio_001.wav` y `Audio_001.mp3` pueden existir a la vez.

## Formato, Sample Rate y calidad {#format-sample-rate-and-quality}

| Formato | Codificación | Audio Quality |
| --- | --- | --- |
| `wav` (por defecto) | PCM en coma flotante de 32 bits, sin pérdidas | no se usa |
| `flac` | sin pérdidas | no se usa |
| `mp3` | Por defecto: V0 (bitrate variable). Un bitrate elegido es constante. | Default, 96, 128, 192, 256, 320 kbps |
| `opus` | Por defecto: 128 kbps. Un bitrate elegido es un objetivo de bitrate variable. | Default, 96, 128, 192, 256, 320 kbps |

El ajuste **Audio Quality** (**Quality** en el nodo) solo aparece con MP3 y Opus; su valor se conserva mientras está oculto. Un archivo
Opus mono llega hasta 256 kbps: 320 kbps se rechaza.

El ajuste **Sample Rate** es la frecuencia de muestreo del archivo:

- **Source** (por defecto): la frecuencia propia del audio. En Opus, una frecuencia que Opus no admite sube a la siguiente que sí admite
  (8, 12, 16, 24 o 48 kHz; por encima de 48 kHz: 48 kHz).
- **44.1 kHz**, **48 kHz**, **96 kHz**: el audio se remuestrea solo para el archivo, después de que las regiones lo hayan recortado.

Una combinación que el formato no admite se rechaza con un mensaje; nunca se cambia por otra: MP3 llega hasta 48 kHz (así que no admite
96 kHz ni, con Source, una frecuencia de origen superior a 48 kHz), y Opus solo admite 48 kHz entre estas opciones.

## Forma de onda y reproductor {#waveform-and-player}

Tras una ejecución, el nodo muestra la forma de onda del audio que ha **recibido**, entera, sean cuales sean sus regiones, y tres líneas:

- **Play**, **Loop**, **Keep Regions**, **FULL | TRIM | MERGE**, **Reset** (la goma) y, mientras una vista previa espera, **Save**.
- **Start** / **End** de la región seleccionada (una pulsación en una región la selecciona: sus dos tiradores se vuelven rojo carmín mientras está seleccionada) y lo que producen las regiones, por ejemplo **2 regions → 1.300 s**.
- Los canales, la frecuencia de muestreo y la duración del audio, por ejemplo **Stereo · 48 kHz · 0:25.000** (con **→ 44.1 kHz file** cuando la frecuencia del archivo es otra), el nombre del archivo guardado (o **Ready to save** mientras una vista previa espera) y el tiempo del cabezal de reproducción.

La forma de onda se dibuja como la de Load Audio y la de Preview Audio, y reproduce el audio recibido: el propio archivo guardado cuando
lo contiene entero (un Pass sin región) y, si no, una copia sin pérdidas del audio recibido, guardada en la carpeta temporal de ComfyUI.

- Un **clic** en una región reproduce desde esa región (desde el cabezal si ya está dentro de ella); durante la reproducción, un clic en
  otra región salta allí y sigue sonando, y un clic en la región que suena hace una pausa. Un clic fuera de las regiones reproduce o
  pausa desde el cabezal. El clic actúa dos décimas de segundo después, para que un doble clic no cuente también como clic.
- El cabezal se mueve con su **triángulo**: arrástralo y oirás el audio por donde pasa. También puedes escribir su tiempo en el campo
  **▼ 0:00.000** de la última línea, o cambiarlo con **↑** / **↓** o la rueda, como en Start / End; **Escape** lo devuelve a donde estaba.
- **Play** reproduce lo que contendrá el archivo, desde el cabezal: en FULL todo el audio, en silencio fuera de las regiones; en TRIM desde el inicio de la primera región hasta el final de la última, con los huecos en silencio; en MERGE solo las regiones, saltando los huecos. Sin ninguna región, reproduce todo el audio. La reproducción se detiene al final de lo que reproduce.
- **Loop** (el botón junto a Play) repite la reproducción en lugar de detenerse. En FULL repite la región seleccionada (un clic
  selecciona otra), o la fuente entera si no hay ninguna seleccionada. En TRIM y MERGE repite el resultado entero (desde el inicio de la
  primera región hasta el final de la última con los huecos en silencio en TRIM, o las regiones una tras otra saltando los huecos en
  MERGE), y seleccionar una región no lo cambia. Con Loop activado, un **doble clic** en una región repite solo esa región, al instante;
  un clic en una región vuelve al resultado entero. Un doble clic nunca elimina una región. Pulsa Play para detener. Loop sigue los
  bordes de una región mientras los arrastras; solo afecta a la escucha: no se guarda y nunca cambia el archivo.

La forma de onda aparece tras la primera ejecución: antes, el nodo no tiene audio que mostrar.
El reproductor es solo una visualización: no se guarda en el workflow, y una ejecución que falla lo vacía.

## Regiones {#regions}

Las regiones funcionan como en Load Audio, sobre el audio que ha recibido el nodo:

- **Arrastra** sobre la forma de onda para dibujar una región; puedes dibujar varias. Arrastra una región para moverla y sus bordes para
  redimensionarla. Las regiones nunca se solapan. Con la reproducción detenida, un borde que arrastras cerca del cabezal se ajusta a él
  (efecto imán).
- Una pulsación selecciona una región; **Delete** o **Backspace** elimina la región seleccionada.
- **Start** / **End** (bajo los botones): los bordes de la región seleccionada, en formato **0:03.719** (minutos:segundos). Escribe
  **1:05.250** o segundos (**65.25**) y pulsa **Enter** (salir del campo también lo aplica); **Escape** restaura el valor. **↑** / **↓**,
  o la rueda del ratón sobre el campo activo, cambian la cifra situada a la derecha del cursor (1 s antes del punto decimal; después
  100, 10 o 1 ms). Un valor que pasa de una región vecina o del final se queda ahí (borde ámbar); un Start posterior a su End, o un End
  anterior a su Start, se rechaza (borde rojo). Mientras no hay ninguna región seleccionada, los dos campos están vacíos y en gris.
- **Reset** (la goma) elimina todas las regiones, también las que quedan más allá del final de este audio, en un solo cambio. El modo y
  Pause | Pass se mantienen.
- Todo cambio se puede deshacer (Ctrl+Z) y rehacer, y se guarda con el workflow.

**FULL | TRIM | MERGE** decide lo que contienen el archivo y la salida `audio`:

- **FULL**: toda la duración, en silencio fuera de las regiones.
- **TRIM**: desde el inicio de la primera región hasta el final de la última; los huecos entre regiones quedan en silencio.
- **MERGE**: las regiones una tras otra, sin los huecos.

Sin ninguna región se guarda el audio entero, sea cual sea el modo. Las regiones recortan el audio a su propia frecuencia de muestreo,
antes del Sample Rate del archivo y de su codificación: el archivo y la salida `audio` contienen las mismas muestras. La segunda línea
muestra las regiones y cuánto durará el archivo.

**Keep Regions** (junto a Loop, se guarda con el workflow) decide qué pasa cuando llega un audio distinto. Desactivado (por defecto), las
regiones y la selección se borran. Activado, se quedan en los mismos tiempos: una región que pasa del nuevo final se corta ahí, y una que
queda entera más allá se descarta. La segunda línea lo indica; si ninguna región cae dentro del audio, la ejecución se detiene con un
mensaje: bórralas con **Reset** o dibuja otras. El mismo audio otra vez (una nueva ejecución que da el mismo sonido) no cambia nada. La
ejecución que trajo el audio nuevo todavía usó las regiones que había. La goma (**Reset**) también desactiva Keep Regions.

## Pause y Pass {#pause-and-pass}

**Pause | Pass**, como en [Save Video](#doc/nodes/NexusTools_SaveVideo#pause-and-pass) (sus colores son los colores Pause y Pass de
NexusTools):

- **Pass** (por defecto): el archivo se guarda al instante en la carpeta output, y el workflow sigue.
- **Pause**: el archivo se crea una vez, en la carpeta temporal de ComfyUI, como vista previa para escucharla. Los nodos posteriores a
  Save Audio todavía no se ejecutan, y una notificación te avisa de que está en espera (el ajuste **Notifications** del nodo).
- **Save** aparece mientras una vista previa espera, y la guarda en la carpeta output con el siguiente número de contador; después se
  ejecutan los nodos posteriores a Save Audio. Nada anterior a Save Audio vuelve a ejecutarse. Una vista previa se guarda una sola vez.

Mientras la vista previa espera:

- **Las regiones y el modo** pueden cambiar: Save los usa tal como estén cuando lo pulses, siempre a partir del audio sin recortar que
  recibió la ejecución en pausa.
- **El nombre de archivo** puede cambiar: Save usa el prefix, el delimiter, los digits y el filename tal como estén cuando lo pulses, con
  las mismas reglas y el mismo contador que una ejecución. Una parte del nombre conectada a un enlace conserva el valor que recibió la
  ejecución en pausa: el nodo al que está conectada no vuelve a ejecutarse.
- **Format, Sample Rate y Audio Quality** se quedan como en la ejecución en pausa: si los cambias, se aplican a la próxima ejecución.

Cuando las regiones y el modo dan exactamente las mismas muestras que la vista previa (el nombre puede haber cambiado), Save coloca la
vista previa en la carpeta output tal cual: sus bytes exactos, sin volver a codificarla. Si no, Save codifica el archivo una vez, a partir
del audio recibido, con el formato, la frecuencia de muestreo (Sample Rate) y la calidad de la ejecución en pausa. La salida `audio` del nodo es lo que contiene
el archivo guardado.

- Si Save se rechaza (por ejemplo, ninguna región dentro del audio o un filename vacío), la vista previa sigue esperando: corrígelo y
  vuelve a pulsar Save.
- Para cambiar el audio en sí, edita el workflow y vuelve a ejecutarlo: la nueva vista previa sustituye a la que espera.
- Una vista previa solo espera mientras ComfyUI y la página siguen abiertos: ComfyUI vacía su carpeta temporal al reiniciarse.
- Si un nodo posterior a Save Audio necesita datos de antes de él, Save no puede ejecutarlo y te lo indica: vuelve a ejecutar el workflow.
- Pause solo funciona en el workflow principal: un Save Audio en Pause dentro de un subgrafo se rechaza al poner el workflow en cola.

Pass y Save nunca avisan.

## Ajustes {#settings}

El panel ⚙ reúne en un solo lugar los ajustes de este nodo:

- **File name**: Filename, Delimiter, Digits.
- **Format**: Format, Sample Rate, Audio Quality (solo MP3 y Opus).
- **Workflow**: Behavior, Pause o Pass.
- **Waveform**: el color de la forma de onda, **Global** o **Custom** ([Color de la forma de onda](#waveform-color), más abajo).
- **Metadata**: **Embed Workflow** (activado por defecto) guarda este workflow dentro de cada archivo guardado (WAV, FLAC, MP3, Opus):
  suelta el archivo en ComfyUI para volver a abrir el workflow (si en Drag & Drop tienes un cargador de NexusTools elegido para el audio,
  mantén pulsado Ctrl al soltarlo; Workflow > Open también lo abre). Una vista previa nunca lo contiene: su Save incluye el workflow tal
  como está en el momento del clic. Desactivado: el archivo no lleva workflow. Un archivo WAV que no puede contener el workflow (de más de
  4 GB, por ejemplo) no se guarda: la ejecución se detiene y te pide que desactives Embed Workflow.
- **Notifications**: Global (los ajustes de NexusTools) o Custom, los propios de este nodo: **Beep** (con su sonido) o **Beep Visual**
  (con su efecto y su color), uno de los dos o ninguno.

**Save** los aplica a este nodo. **Save as default** los convierte además en el punto de partida de cada Save Audio nuevo (su color de
forma de onda incluido, Global o el color Custom, sin cambiar el Waveform Color compartido), salvo el prefijo, que no está en el panel, y
las notificaciones, que un nodo nuevo toma de Global. **Reset** muestra tus valores por defecto guardados (su color incluido) hasta que
guardes. **Factory reset** devuelve al instante el Waveform Color compartido a `#6FB3FF` (queda guardado, para todos los nodos en
Global) y vuelve a poner este nodo en Global (queda guardado: **×** no lo deshace); después muestra los demás ajustes de fábrica (Pass,
WAV, Source) hasta que guardes. El panel nunca toca las regiones.

![El panel de ajustes de Save Audio: File name, Format, Workflow, Waveform y Notifications](asset/help/nodes/nexustools_save_audio_02_settings.webp)

### Color de la forma de onda {#waveform-color}

La fila Waveform del panel ⚙ muestra **Global** o **Custom** y, a continuación, la muestra de color:

- **Global**: el nodo dibuja con el Waveform Color compartido (*Settings > NexusTools > Load Audio > Waveform Color*). Su valor de
  fábrica es `#6FB3FF`, pero puede que lo hayas cambiado allí. Un cambio del color compartido llega al instante a todos los nodos en
  Global.
- **Custom**: el nodo tiene su propio color. Haz clic en la muestra: el selector de color se abre directamente, y al elegir otro color
  este pasa a ser el de este nodo; no hay nada que activar antes. Abrir y cerrar el selector sin elegir otro color no cambia nada. Un
  cambio del color compartido no llega a un nodo en Custom.
- **Use global color** (solo visible en Custom): quita el color propio de este nodo; la forma de onda vuelve al instante al color
  compartido. El color compartido en sí no cambia.

La forma de onda muestra el color mientras lo eliges. Solo se conserva con **Save** (o **Save as default**); cerrar el panel con **×**
devuelve el color que tenía el nodo. El color propio del nodo se guarda con el workflow.
