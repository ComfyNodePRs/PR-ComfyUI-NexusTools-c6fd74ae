# Start Seconds - NexusTools {#start-seconds-nexustools}

Ajusta un tiempo de inicio en segundos, con botones, un control deslizante o un campo numérico, y envíalo a [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) o a [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) para elegir dónde empiezan.

Su salida `start_seconds` es un número simple (FLOAT), así que también sirve para cualquier otra entrada FLOAT. En el modo de visualización **Input**, el valor puede llegar en su lugar por el socket `value_in`. El valor se guarda con el workflow y se envía sin cambios: el nodo no calcula nada.

## Fijar el valor {#setting-the-value}

El nodo muestra el valor en uno de tres **modos de visualización**, que eliges en su panel ⚙:

| Modo | Qué muestra el nodo |
| --- | --- |
| **Buttons** (por defecto) | Botones de preset (de fábrica: 0, 1, 2, 5, 10, 20 s) y un campo numérico. El botón del valor actual aparece resaltado. |
| **Slider** | Un control deslizante y un campo numérico. |
| **Input** | Solo el campo numérico, con el socket `value_in` activo (se explica más abajo). |

En todos los modos puedes escribir un valor en el campo, o pulsar **Arrow Up** / **Arrow Down** dentro de él para moverlo un **Step**
(salvo mientras un enlace fija la salida). Un valor nunca baja del **Min** del panel ⚙ (0 s por defecto) y no tiene límite superior,
salvo la duración del archivo, que se explica [más abajo](#when-it-feeds-a-load-audio-or-a-load-video). Los valores se guardan con
precisión de microsegundo.

![Start Seconds en modo Buttons: los botones de preset y el campo numérico](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Start Seconds en modo Slider](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Start Seconds en modo Input: solo el campo numérico](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## El socket value_in {#the-value-in-socket}

El nodo tiene un socket de entrada, `value_in` (FLOAT), visible en todos los modos:

- Modo **Input**: el valor conectado a `value_in` pasa a ser la salida. El campo queda en solo lectura y muestra ese valor, o se queda
  vacío con **at run** cuando el valor solo se conoce al ejecutar el workflow. Sin nada conectado, se usa el campo numérico.
- Modos **Buttons** y **Slider**: el socket está **inactivo**, y su etiqueta lo indica. Una conexión nueva se rechaza con un mensaje. Un
  enlace hecho en modo Input se conserva al cambiar de modo, nunca se desconecta, pero se ignora: el nodo envía su propio valor, y el
  nodo que alimenta el enlace no se ejecuta por él.

Siempre se rechazan dos enlaces: uno desde un [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (un inicio y una duración
cruzados) y uno que crearía un bucle (este nodo alimentando, directa o indirectamente, al nodo que leería). Un Start Seconds sí puede
leer otro Start Seconds.

Un Load Audio o Load Video alimentado por un nodo en modo Input muestra la vista previa con el valor conectado cuando se conoce antes de
ejecutar (otro nodo Seconds, un Primitive Float); si no, indica que la selección se fija al ejecutar. Elegir otro archivo en ese cargador
nunca cambia un nodo cuyo valor viene de `value_in`.

**Workflows antiguos.** Antes de que existiera `value_in`, se podía conectar un enlace al valor oculto del nodo. Si ese enlace viene de
un FLOAT que no es un Duration Seconds ni forma un bucle, pasa a `value_in` y el nodo cambia al modo Input: la ejecución da el mismo
resultado. Cualquier otro enlace de este tipo se queda donde estaba y sigue fijando la salida, y al abrir el workflow un mensaje indica el
nodo: elimina el enlace y conecta después a `value_in` en modo Input.

## Cuando alimenta un Load Audio o un Load Video {#when-it-feeds-a-load-audio-or-a-load-video}

Cuando el nodo está conectado a la entrada `start_seconds` de un Load Audio o un Load Video (directamente o a través de Reroutes) y se
conoce la duración del archivo, esa duración pasa a ser el rango del nodo (la más corta si alimenta varios cargadores):

- el control deslizante termina en ella;
- los botones de preset que la superan se desactivan;
- el campo no puede sobrepasarla (un valor recibido en `value_in` se transmite sin cambios);
- un valor guardado mayor que la duración del archivo se muestra y se envía como esa duración, pero el valor guardado se conserva, así
  que un archivo más largo lo recupera.

Cuando eliges otro archivo en el Load Audio o Load Video al que alimenta, el nodo vuelve a 0, salvo que también alimente otro de estos
cargadores: en ese caso se queda como está. Abrir un workflow nunca lo cambia.

Start Seconds solo se conecta a una entrada `start_seconds` de Load Audio o Load Video: un enlace a su `duration_seconds` se rechaza
(usa ahí [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)).

## Ajustes {#settings}

El panel ⚙ contiene los ajustes propios de este nodo:

- **Display mode**: Buttons, Slider o Input. Se aplica al momento.
- **Button color**: el color del botón de preset seleccionado, o **Use NexusTools default** (el color del ajuste **NexusTools Default
  Color** de *Settings > NexusTools > Appearance*, seguido en directo). Se aplica al momento.
- **Slider**: **Min**, **Max** (de fábrica, de 0 a 20 s) y **Step** (de fábrica, 0.1 s). Max solo cuenta mientras no se conozca la
  duración de ningún archivo de Load Audio / Load Video.
- **Preset buttons**: los valores de los botones, en el orden que quieras. **Add** añade el valor actual del nodo; cada fila se puede
  subir, bajar o eliminar.

**Save** aplica el panel a este nodo. **Save as default** convierte además estos ajustes en el punto de partida de cada nodo Start
Seconds nuevo. **Reset** muestra tus valores por defecto guardados y **Factory reset** los de fábrica; los dos dejan como están el modo
de visualización y el color de los botones, y no cambia nada hasta que guardas. Max debe ser mayor que Min, y Step mayor que 0; si no, el
panel lo indica y no guarda.

![El panel de ajustes de Start Seconds: Display mode, Button color, Slider y Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
