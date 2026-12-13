# Preview Audio - NexusTools {#preview-audio-nexustools}

Escucha el audio en cualquier punto de tu workflow y consulta su forma de onda y su duración, sin guardar ningún archivo.

Úsalo para comprobar un sonido antes de seguir, para quedarte solo con algunas partes mediante regiones, o para pausar el workflow hasta que el resultado te convenza. El audio pasa al nodo siguiente, entero o recortado según sus regiones. El reproductor reproduce una copia escrita en la carpeta temporal de ComfyUI, que ComfyUI vacía cada vez que arranca.

![Preview Audio en Pass: la forma de onda con una región, Play, Loop, Keep Regions y FULL | TRIM | MERGE](asset/help/nodes/nexustools_preview-audio_01_main.webp)

## Reproductor {#player}

- **Play / Pause** reproduce desde el cabezal de reproducción; el cabezal acompaña la reproducción.
- Un **clic** en una región reproduce desde esa región (desde el cabezal si ya está dentro de ella); durante la reproducción, un clic en
  otra región salta allí y sigue sonando, y un clic en la región que suena hace una pausa. Un clic fuera de las regiones reproduce o
  pausa desde el cabezal. El clic actúa dos décimas de segundo después, para que un doble clic no cuente también como clic.
- El cabezal se mueve con su **triángulo**: arrástralo y oirás el audio por donde pasa. También puedes escribir su tiempo en el campo
  **▶ 0:00.000** de la última línea, o cambiarlo con **↑** / **↓** o la rueda, como en Start / End; **Escape** lo devuelve a donde estaba.
- Antes de cualquier ejecución, si su entrada viene de un Load Audio que muestra un archivo, el reproductor ya muestra ese archivo.
- Al recargar la página vuelve la última vista previa, siempre que su archivo temporal siga existiendo (hasta que ComfyUI se reinicie).
- Un lote de varios clips muestra su primer clip; un audio con más de dos canales reproduce los dos primeros. La salida conserva todos
  los clips y todos los canales.
- La forma de onda se dibuja como la de Load Audio y la de Save Audio, con el color de forma de onda compartido o con el propio de este
  nodo ([Color de la forma de onda](#waveform-color)).

## Regiones {#regions}

Las regiones funcionan como en Load Audio, sobre el audio que ha recibido el nodo:

- **Arrastra** sobre la forma de onda para dibujar una región; puedes dibujar varias. Arrastra una región para moverla y sus bordes para
  redimensionarla. Las regiones nunca se solapan. Con la reproducción detenida, un borde que arrastras cerca del cabezal se ajusta a él
  (efecto imán).
- Una pulsación selecciona una región (sus dos tiradores se vuelven rojo carmín mientras está seleccionada); **Delete** o **Backspace**
  elimina la región seleccionada.
- **Start** / **End** (bajo los botones): los bordes de la región seleccionada, en formato **0:03.719** (minutos:segundos). Escribe
  **1:05.250** o segundos (**65.25**) y pulsa **Enter** (salir del campo también lo aplica); **Escape** restaura el valor. **↑** / **↓**,
  o la rueda del ratón sobre el campo activo, cambian la cifra situada a la derecha del cursor (1 s antes del punto decimal; después
  100, 10 o 1 ms). Un valor que pasa de una región vecina o del final se queda ahí (borde ámbar); un Start posterior a su End, o un End
  anterior a su Start, se rechaza (borde rojo). Mientras no hay ninguna región seleccionada, los dos campos están vacíos y en gris.
- **Reset** (la goma) elimina todas las regiones, también las que quedan más allá del final de este audio, en un solo cambio. El modo y
  Pause | Pass se mantienen.
- Todo cambio se puede deshacer (Ctrl+Z) y rehacer, y se guarda con el workflow.

**FULL | TRIM | MERGE** decide lo que sale en la siguiente ejecución o con Continue:

- **FULL**: toda la duración, en silencio fuera de las regiones.
- **TRIM**: desde el inicio de la primera región hasta el final de la última; los huecos entre regiones quedan en silencio.
- **MERGE**: las regiones una tras otra, sin los huecos.

Sin ninguna región, el audio sale sin cambios, sea cual sea el modo. La línea bajo los botones muestra las regiones y cuánto durará la
salida.

La última línea indica los canales, la frecuencia de muestreo y la duración del audio, por ejemplo **Stereo · 48 kHz · 0:25.000** (los
canales y la frecuencia solo después de una ejecución), y luego el tiempo del cabezal.

**Keep Regions** (junto a Loop, se guarda con el workflow) decide qué pasa cuando llega un audio distinto. Desactivado (por defecto), las
regiones y la selección se borran. Activado, se quedan en los mismos tiempos: una región que pasa del nuevo final se corta ahí, y una que
queda entera más allá se descarta. La línea bajo los botones lo indica; si ninguna región cae dentro del audio, la ejecución se detiene
con un mensaje: bórralas con **Reset** o dibuja otras. El mismo audio otra vez (una nueva ejecución que da el mismo sonido) no cambia
nada. La ejecución que trajo el audio nuevo todavía usó las regiones que había. La goma (**Reset**) también desactiva Keep Regions.

## Reproducción y bucle {#playback-and-loop}

- **Play** reproduce lo que contendrá la salida: en FULL todo el audio, en silencio fuera de las regiones; en TRIM desde el inicio de la primera región hasta el final de la última, con los huecos en silencio; en MERGE solo las regiones, saltando los huecos. Sin ninguna región, reproduce todo el audio. La reproducción se detiene al final de lo que reproduce.
- **Loop** (el botón junto a Play) repite la reproducción en lugar de detenerse. En FULL repite la región seleccionada (un clic
  selecciona otra), o la fuente entera si no hay ninguna seleccionada. En TRIM y MERGE repite el resultado entero (desde el inicio de la
  primera región hasta el final de la última con los huecos en silencio en TRIM, o las regiones una tras otra saltando los huecos en
  MERGE), y seleccionar una región no lo cambia. Con Loop activado, un **doble clic** en una región repite solo esa región, al instante;
  un clic en una región vuelve al resultado entero. Un doble clic nunca elimina una región. Pulsa Play para detener. Loop sigue los
  bordes de una región mientras los arrastras; solo afecta a la escucha: no se guarda y nunca cambia la salida.

## Pause y Pass {#pause-and-pass}

**Pause | Pass**, como en Speaker Diarization y Save Video:

- **Pass**: el audio sigue directamente, a través de sus regiones.
- **Pause**: la ejecución se detiene después de Preview Audio. El audio queda en el reproductor y aparece **Continue** (el ▶ azul al final de la fila de botones); los nodos posteriores esperan.
  Mientras espera, puedes cambiar las regiones y el modo. **Continue** envía el audio recibido a través de las regiones y del modo de ese
  momento, y ejecuta lo que sigue: nada anterior a Preview Audio vuelve a ejecutarse. Cada Continue parte del audio recibido. Pause
  avisa una vez, según su ajuste Notifications; Pass y Continue nunca avisan.

Elegir Pass mientras el nodo espera solo cambia lo que hará la siguiente ejecución. Pause solo funciona en el workflow principal: un
Preview Audio en Pause dentro de un subgrafo se rechaza al poner el workflow en cola.

## Ajustes {#settings}

El panel ⚙: **Workflow** (Behavior, Pause o Pass), **Waveform** (el color de la forma de onda, **Global** o **Custom**: ver más abajo)
y **Notifications** (Global, o las propias de este nodo).

**Save** los aplica a este nodo. **Save as default** hace además que ese Behavior sea el de cada Preview Audio nuevo; el color de la
forma de onda y las notificaciones no forman parte de los valores por defecto (un Preview Audio nuevo empieza en Global). **Reset**
muestra el Behavior por defecto guardado, Global y las notificaciones globales; **Factory reset** muestra Pass, Global y las
notificaciones globales. No se conserva nada hasta que pulsas Save, y ninguno de los dos botones cambia el Waveform Color compartido.
El Reset del panel no toca las regiones (eso lo hace la goma).

![El panel Preview Audio Settings: Workflow, Waveform (Custom) y Notifications](asset/help/nodes/nexustools_preview-audio_02_settings.webp)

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
