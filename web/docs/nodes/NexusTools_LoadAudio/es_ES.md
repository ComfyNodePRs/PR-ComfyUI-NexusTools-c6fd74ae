# Load Audio - NexusTools {#load-audio-nexustools}

Carga un archivo de audio, o el AUDIO de otro nodo, muestra su forma de onda y te permite escucharlo.

Úsalo para quedarte solo con lo que necesitas, por ejemplo una frase de una grabación: márcalo con **regiones**, elige cómo se colocan (**FULL**, **TRIM** o **MERGE**) y envía el resultado al resto de tu workflow. El sonido en sí no se toca: nada se remuestrea, se mezcla ni cambia de nivel, y la salida conserva la frecuencia de muestreo de la fuente y todos sus canales.

![Load Audio en modo Standard: un archivo, su forma de onda con dos regiones, Play, FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## Fuente {#source}

La fila `audio` es la fuente. Puede ser:

- **Un archivo** de la carpeta input de ComfyUI, elegido en la lista. La lista incluye archivos de audio y archivos de vídeo (se usa su
  banda sonora). Añade uno con **choose file to upload**, o suelta un archivo de audio sobre el nodo. Un archivo que ya está en la carpeta
  input se reutiliza; un archivo distinto con un nombre ya ocupado se guarda como `name (1).ext`.
- **Cualquier AUDIO** conectado al socket `audio`. La fila indica entonces de dónde viene, y el archivo que habías elegido vuelve al
  desconectarlo. Si eliges, subes o sueltas un archivo mientras está conectado, primero se elimina esa conexión.

La forma de onda aparece antes de cualquier ejecución cuando la fuente es un archivo, o un enlace desde un nodo que carga archivos (como
el Load Audio nativo de ComfyUI). El audio que calculan otros nodos solo se conoce después de ejecutar el workflow: la fila muestra
**External Source** y la forma de onda aparece tras la ejecución.

Una fuente nueva empieza sin regiones, porque las que dibujaste pertenecían al audio anterior (salvo con **Keep Regions** activado, ver
más abajo). Recargar el workflow, deshacer o cambiar de pestaña no cuenta como fuente nueva: las regiones se quedan.

Load Audio se vuelve a ejecutar cuando su archivo cambia en el disco, aunque conserve el mismo nombre.

## Regiones {#regions}

Una región es una parte de la fuente que quieres conservar. **Sin ninguna región, se toma la fuente entera.**

- **Dibuja** una región: arrastra sobre una zona vacía de la forma de onda (un movimiento de 5 píxeles o más es un arrastre, no un clic).
  Añade tantas como quieras.
- **Muévela** arrastrando su cuerpo; **redimensiónala** arrastrando un borde. Las regiones nunca se solapan ni se fusionan: una región que
  mueves o redimensionas se detiene al llegar a sus vecinas (dos regiones pueden tocarse). Con la reproducción detenida, un borde que
  arrastras cerca del cabezal de reproducción se ajusta a él (efecto imán).
- **Selecciónala** pulsando sobre ella (sus dos tiradores se vuelven rojo carmín mientras está seleccionada). Después, **Delete** o
  **Backspace** la elimina (la tecla no llega al resto del lienzo).
- **Start** / **End** (bajo los botones): los bordes de la región seleccionada, en formato **0:03.719** (minutos:segundos). Escribe
  **1:05.250** o segundos (**65.25**) y pulsa **Enter** (salir del campo también lo aplica); **Escape** restaura el valor. **↑** / **↓**,
  o la rueda del ratón sobre el campo activo, cambian la cifra situada a la derecha del cursor (1 s antes del punto decimal; después
  100, 10 o 1 ms). Un valor que pasa de una región vecina o del final se queda ahí (borde ámbar); un Start posterior a su End, o un End
  anterior a su Start, se rechaza (borde rojo). Mientras no hay ninguna región seleccionada, los dos campos están vacíos y en gris.
- **Clear** (el botón de la goma) elimina todas las regiones: vuelves a la fuente entera. Un doble clic nunca elimina una región.
- **Keep Regions** (junto a Loop, se guarda con el workflow): desactivado (por defecto), elegir otra fuente borra las regiones; activado,
  se quedan en los mismos tiempos (cortadas al final si la nueva fuente es más corta). Un audio conectado que solo se conoce tras una
  ejecución cuenta como otra fuente cuando su sonido cambia, nunca cuando una nueva ejecución da el mismo sonido. La goma (**Clear**)
  también desactiva Keep Regions.
- Todo cambio se puede deshacer (Ctrl+Z) y rehacer, y se guarda con el workflow.

Los bordes de las regiones se redondean a la muestra de audio más cercana (media muestra se redondea hacia arriba). Una región que pasa
del final de la fuente (porque un audio conectado, o el archivo en el disco, se ha acortado) se corta en ese final; una región que queda
entera más allá del final no contiene nada (consulta [Errores](#doc/nodes/NexusTools_LoadAudio#errors)).

## FULL, TRIM y MERGE {#full-trim-and-merge}

Los tres botones deciden cómo se convierten las regiones en la salida. Por ejemplo, con regiones en 8-12 s, 20-26 s y 40-43 s de una
fuente de 60 s:

| Modo | Salida | Duración |
| --- | --- | --- |
| **FULL** (por defecto) | La línea de tiempo de la fuente tal cual, en silencio fuera de las regiones. | 60 s |
| **TRIM** | Desde el inicio de la primera región hasta el final de la última, desplazado para empezar en 0. Los huecos entre regiones se mantienen, en silencio. | 35 s |
| **MERGE** | Las regiones una tras otra, en el orden de la fuente, sin huecos. | 13 s |

Sin ninguna región, los tres modos dan la fuente entera sin cambios. Las pistas del Mixer siguen la misma regla, y un Mixer alimentado
por Load Audio muestra su selección antes de cualquier ejecución.

## Reproducción {#playback}

- **Play** (▶) reproduce lo que contendrá la salida, desde el cabezal de reproducción: en FULL el archivo entero, en silencio fuera de las regiones; en TRIM desde el inicio de la primera región hasta el final de la última, con los huecos en silencio; en MERGE solo las regiones, saltando los huecos. Vuelve a pulsarlo para hacer una pausa.
- Un **clic** en una región reproduce desde esa región (desde el cabezal si ya está dentro de ella); durante la reproducción, un clic en
  otra región salta allí y sigue sonando, y un clic en la región que suena hace una pausa. Un clic fuera de las regiones reproduce o
  pausa desde el cabezal. El clic actúa dos décimas de segundo después, para que un doble clic no cuente también como clic.
- El cabezal se mueve con su **triángulo**: arrástralo y oirás el audio por donde pasa. También puedes escribir su tiempo en el campo
  **▼ 0:00.000**, al final de la última línea, o cambiarlo con **↑** / **↓** o la rueda, como en Start / End; **Escape** lo devuelve a
  donde estaba.
- **Loop** (el botón junto a Play) repite la reproducción en lugar de detenerse. En FULL repite la región seleccionada (un clic
  selecciona otra), o la fuente entera si no hay ninguna seleccionada. En TRIM y MERGE repite el resultado entero (desde el inicio de la
  primera región hasta el final de la última con los huecos en silencio en TRIM, o las regiones una tras otra saltando los huecos en
  MERGE), y seleccionar una región no lo cambia. Con Loop activado, un **doble clic** en una región repite solo esa región, al instante;
  un clic en una región vuelve al resultado entero. Un doble clic nunca elimina una región. Pulsa Play para detener. Loop sigue los
  bordes de una región mientras los arrastras; solo afecta a la escucha: no se guarda y nunca cambia la salida.

La reproducción funciona en cuanto aparece la forma de onda (con una **External Source**, después de una ejecución). No se guarda en el
workflow.

## Entradas de inicio y duración {#start-and-duration-inputs}

En Advanced, dos entradas opcionales sustituyen las regiones por **una sola** región:

- Solo `start_seconds`: el tramo de tus regiones (del primer inicio al último final; la fuente entera si no hay región) se desplaza para
  empezar ahí y conserva su duración.
- Solo `duration_seconds`: el tramo conserva su inicio y toma esta duración.
- Las dos: la región va exactamente de inicio a inicio + duración.

La región se corta al final de la fuente (nunca se rellena), y se le aplica el modo FULL / TRIM / MERGE. Mientras están conectadas, la
forma de onda muestra su región y no se puede editar.

[Start Seconds](#doc/nodes/NexusTools_StartSeconds) y [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) están pensados para
ellas: su valor se ve en la forma de onda antes de cualquier ejecución, y su propio valor no puede superar la duración de la fuente (un
valor que reciben en `value_in` se transmite tal cual y luego se corta al final de la fuente). Cada uno alimenta solo su propia entrada:
conectar Start Seconds a `duration_seconds` (o al revés) se rechaza. Un Primitive Float también se ve antes de ejecutar; un valor
calculado por cualquier otro nodo (incluido un nodo Seconds en modo Input alimentado por uno) solo se conoce después de una ejecución.

Cuando la fuente cambia (otro archivo, o un enlace a otro archivo conocido), un Start Seconds conectado se pone a 0 y un Duration Seconds
a la nueva duración, salvo que ese nodo Seconds alimente también otro nodo cargador.

## Salidas {#outputs}

| Salida | Tipo | Valor |
| --- | --- | --- |
| `audio` | AUDIO | La selección, con todos los canales. |
| `filename` | STRING | El nombre del archivo sin extensión; vacío con un AUDIO conectado. |
| `filename_ext` | STRING | El nombre del archivo con extensión; vacío con un AUDIO conectado. |
| `seconds` | FLOAT | La duración de `audio`. |
| `left` | AUDIO | El canal 1 de `audio`, en mono. |
| `right` | AUDIO | El canal 2 de `audio`, en mono (otra vez el canal 1 si la fuente es mono). |
| `start_seconds` | FLOAT | Dónde empieza `audio` en la fuente: 0 en FULL, el inicio de la primera región en TRIM y MERGE. |
| `end_seconds` | FLOAT | Dónde termina `audio` en la fuente: el final de la fuente en FULL, el final de la última región en TRIM y MERGE. |
| `source_seconds` | FLOAT | La duración de la fuente entera. |
| `channels` | INT | El número de canales de la fuente. |
| `sample_rate` | INT | La frecuencia de muestreo de la fuente. |

En MERGE se eliminan los huecos, así que `seconds` es menor que `end_seconds` - `start_seconds`.

### Standard y Advanced {#standard-and-advanced}

**Standard** muestra solo las salidas `audio` y `filename`; **Advanced** muestra todas las salidas y las dos entradas de inicio y
duración. El conmutador **STD | ADV** (a la derecha de los botones y de Start / End; el modo actual aparece iluminado) cambia de uno a
otro; las salidas conservan su número en los dos. Un socket avanzado conectado nunca se oculta: el nodo se queda en Advanced, y
**Disconnect Advanced** elimina solo esos enlaces (los de `audio` y `filename` se mantienen).

![Load Audio en modo Advanced: las entradas start_seconds / duration_seconds y todas las salidas](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## Errores {#errors}

- **the regions hold no sample**: todas las regiones están fuera de la fuente (por ejemplo, cuando un audio conectado, o el archivo en el
  disco, se ha acortado; elegir otro archivo borra las regiones, salvo con Keep Regions activado). Bórralas o vuelve a dibujarlas.
- **the selection ... is empty or outside**: `start_seconds` está en el final de la fuente o más allá, o `duration_seconds` es 0.
- **the regions ... overlap**: solo puede ocurrir con regiones escritas a mano en el archivo del workflow.

## Ajustes {#settings}

El panel ⚙ reúne los ajustes propios de este nodo:

- **Waveform**: el color de la forma de onda, **Global** o **Custom** ([Color de la forma de onda](#waveform-color), más abajo).
- **Outputs**: Standard o Advanced, y **Disconnect Advanced**.

**Save** los aplica a este nodo. **Save as default** los guarda en este nodo y después escribe los ajustes globales de Load Audio: el
**Default Output Mode** con el que empieza cada Load Audio nuevo y, si el nodo está en Custom, su color como Waveform Color compartido
(el nodo sigue en Custom). Un Load Audio nuevo empieza en Global. **Reset** muestra los ajustes globales (Global, el Default Output
Mode) hasta que guardes. **Factory reset** devuelve al instante el Waveform Color compartido a `#6FB3FF` (queda guardado, para todos los
nodos en Global) y vuelve a poner este nodo en Global (queda guardado: **×** no lo deshace); el modo de salida de fábrica, Standard, se
muestra hasta que guardes.

![El panel de ajustes de Load Audio: color de Waveform y Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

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

## Workflows antiguos {#older-workflows}

Un workflow guardado con la antigua selección única Start / End se carga con las mismas muestras: sin selección, queda sin región en
FULL; con una selección, queda una región en TRIM.

`regions` y `timeline_mode` se ajustan solo en el nodo y no tienen socket de entrada. Si un workflow antiguo tiene un enlace en uno de
ellos, se conserva y sigue sustituyendo el valor ajustado en el nodo: un aviso lo indica al cargar el workflow. Quita ese enlace para
volver a editar el nodo.
