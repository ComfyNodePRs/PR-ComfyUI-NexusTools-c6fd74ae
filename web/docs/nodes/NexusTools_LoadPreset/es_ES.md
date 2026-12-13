# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

Carga un preset desde texto JSON y pásaselo a un Mixer o a un Voice Changer, o guarda como archivo de preset los ajustes actuales de
un Mixer o de un Voice Changer.

Úsalo para reutilizar los mismos ajustes de mezcla o de voz en otro workflow, o para compartirlos. Hay cuatro tipos de preset:

- un preset **Track**: una pista del Mixer, o una sección del Voice Changer;
- un preset **Master**: el master de un Mixer o de un Voice Changer;
- un preset **general**: un Mixer completo, con todas sus pistas y el master;
- un preset de **Voice Changer**: un Voice Changer completo, Speed y Pitch incluidos.

El nodo tiene dos modos, que dependen de lo que conectes:

| Modo | Cuándo | Qué hace |
| --- | --- | --- |
| **Load** | nada en `master_preset_in` / `track_preset_in` / `preset_in` | Lee un preset en JSON (escrito, pegado, desde un archivo o desde un `preset_json` conectado), lo comprueba y se lo pasa a un Mixer o a un Voice Changer. |
| **Save** | un Mixer o un Voice Changer en `master_preset_in`, `track_preset_in` o `preset_in` | Muestra esos ajustes en JSON, en directo, y los guarda en un archivo cuando haces clic en **Save**. |

El botón **Load** pasa a ser **Save** en modo Save, y al revés. Los workflows guardados con el antiguo nodo **Load Preset** se abren sin
cambios: es el mismo nodo; su antiguo título por defecto adopta el nuevo nombre, y un título que hayas puesto tú se conserva.

![Load & Save Preset con un preset de Track del Mixer en su editor, sus botones y el estado Valid Mixer Track preset](asset/help/nodes/nexustools_load_preset_01_main.webp)

## Sockets {#sockets}

| Socket | Tipo | Qué es |
| --- | --- | --- |
| `master_preset_in` (entrada) | Preset de Master | Modo Save: la salida `master_preset` de un Mixer o de un Voice Changer, leída en directo. |
| `track_preset_in` (entrada) | Preset de Track | Modo Save: la salida `track_N_preset` de un Mixer o de un Voice Changer, leída en directo. |
| `preset_json` (entrada) | STRING | Modo Load: texto JSON desde cualquier salida STRING. Solo acepta un preset **Track**, **Master** o **general** del Mixer de NexusTools (comprobado con las reglas del Mixer, esquemas 1 a 11) o un preset de **Voice Changer**. |
| `preset_in` (entrada) | Preset | Modo Save: la salida `preset` de un Mixer (su preset general) o de un Voice Changer (su preset de Voice Changer), leída en directo. |
| `master_preset_out` (salida) | Preset de Master | Modo Load: el preset de Master del JSON, para una entrada `master_preset`. |
| `track_preset_out` (salida) | Preset de Track | Modo Load: el preset de Track del JSON, para una entrada `track_N_preset` (admite varias pistas). |
| `preset_out` (salida) | Preset | Modo Load: el preset general o de Voice Changer del JSON, para la entrada `preset` de un Mixer o de un Voice Changer. |

Los workflows guardados antes de estos nombres conservan sus enlaces tal cual: cada enlace sigue en el mismo tipo de preset (Track sigue
siendo Track, Master sigue siendo Master); solo cambian los nombres que ves. En los prompts de la API, los identificadores de los sockets
no cambian: las entradas son `master_source`, `track_source`, `text` y `mixer_source` (para `preset_in`); las salidas van por índice: 0
el preset de Track, 1 el preset de Master, 2 `preset_out` (añadida después, para que los enlaces antiguos nunca se muevan).

## Modo Load {#load-mode}

El nodo convierte el texto JSON en un preset y lo envía por la salida que corresponde a su tipo. Por ejemplo, conecta `track_preset_out`
a la entrada `track_N_preset` de un Mixer: esa pista adopta los ajustes del preset (regiones, Loop, Level, Pan, Enabled, Mute, Solo,
FULL / TRIM / MERGE, EQ, cadena de FX).

Mientras el JSON es válido, las pistas del Mixer conectadas lo muestran y lo reproducen al momento, sin ejecutar nada. Mientras no lo es
(porque lo estás escribiendo), conservan el último válido, nunca un trozo de uno no válido. Un texto conectado que solo se conoce al
ejecutar llega al Mixer después de una ejecución.

### Fuente {#source}

El nodo lee un único texto JSON:

- la entrada `preset_json` (cualquier salida STRING, por ejemplo un nodo de texto), mientras esté conectada;
- si no, su propio editor.

Mientras `preset_json` está conectada, el editor queda en **solo lectura** y muestra el texto conectado: al momento si viene de un nodo
de texto simple (String, String (Multiline), un Primitive), y si no, cuando una ejecución lo ha recibido. **Copy** sigue funcionando;
**Replace**, **Load**, **Clear**, **Template** y **Var** no están disponibles. Tu propio texto se guarda y vuelve cuando desconectas. El
nodo nunca desconecta nada.

Un nodo nuevo empieza con el editor vacío. El texto se conserva tal como lo escribes: sangría, saltos de línea y cualquier carácter
Unicode.

### Salidas {#outputs}

El campo `preset_kind` del JSON decide por qué salida sale:

| Salida | Proporciona | Conéctala a |
| --- | --- | --- |
| `master_preset_out` | un preset de Master (`nexustools_mixer_master`) | una entrada `master_preset` |
| `track_preset_out` | un preset de Track (`nexustools_mixer_track`) | una entrada `track_N_preset` |
| `preset_out` | un preset general (`nexustools_mixer`) o un preset de Voice Changer (`nexustools_voice_changer`) | la entrada `preset` de un Mixer o de un Voice Changer |

Las salidas que no corresponden al JSON no dan nada. Sin conectar, no molestan. Conectadas, la ejecución se detiene en el nodo al que
alimentan con un mensaje que indica la salida correcta, y la línea de estado ya te avisa en rojo antes (por ejemplo "connect
master_preset_out, not track_preset_out").

Cuándo se aplica cada tipo:

- un preset de Track: al momento, con vista previa en el Mixer sin ejecutar;
- un preset de Master: en la siguiente ejecución;
- un preset general: en la siguiente ejecución (consulta [Preset general](#general-preset));
- un preset de Voice Changer en un Voice Changer: al momento, sin ejecutar (consulta [Preset de Voice Changer](#voice-changer-preset)).

Usa una sola salida a la vez. `track_preset_out` puede alimentar varias pistas, pero mientras tenga un enlace, se rechaza con un mensaje
cualquier enlace desde otra salida (y al revés): desconecta primero la otra salida. Un workflow que ya tiene enlaces en varias salidas
se abre sin cambios, con una advertencia, y la línea de estado sigue en rojo hasta que solo quede una. Si el JSON cambia de tipo, los
enlaces se mantienen y la línea de estado te dice qué salida usar.

## Modo Save {#save-mode}

Conecta la salida `master_preset` de un Mixer o de un Voice Changer a `master_preset_in`, una salida `track_N_preset` a
`track_preset_in`, o su salida `preset` a `preset_in`. En un Mixer, `preset` es el preset general (todas las pistas y el master); en un
Voice Changer, es el preset de Voice Changer (todos sus ajustes, Speed, Pitch, Auto / Manual y Stereo Position incluidos).

- **En directo, sin ejecutar.** El editor muestra esos ajustes en **solo lectura**, exactamente como los escribe el botón **Save JSON**
  del propio Mixer (en su panel ⚙): regiones, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ y los FX con los que suena
  la tira. Cada cambio en el Mixer se ve al momento: un fader o el control **Pan** que arrastras, una región que dibujas o mueves, una
  banda del EQ, un FX añadido o ajustado en su FX Loader, un preset cargado en el Mixer. No hace falta **Queue Prompt** y el workflow no
  se marca como modificado.
- **Save** guarda en un archivo el JSON que ves, solo cuando haces clic. Si el navegador tiene cuadro de diálogo de guardado (Chrome o
  Edge, con ComfyUI abierto como `localhost` o por https), eliges la carpeta y el nombre, y el navegador te pregunta antes de reemplazar
  un archivo; si cancelas, no se guarda nada. El nombre propuesto es `nexustools_mixer_track_N_preset.json`,
  `nexustools_mixer_master_preset.json` o `nexustools_mixer_preset.json`; para un Voice Changer, `nexustools_voice_changer_preset.json`
  (su preset de Voice Changer) o `nexustools_voice_changer_..._preset.json`. Los demás navegadores descargan el archivo en su carpeta de
  descargas, lo que nunca reemplaza un archivo.
- **Tu propio JSON se conserva.** **Copy** sigue funcionando; **Replace**, **Clear**, **Template** y **Var** no están disponibles.
  Desconecta la fuente y el editor vuelve a mostrar el JSON que tenía en modo Load.
- Un workflow guardado se vuelve a abrir en modo Save y sigue de nuevo al Mixer.

### Conexiones {#connections}

| Permitido | Rechazado, con un mensaje |
| --- | --- |
| una sola fuente: `master_preset_in`, `track_preset_in`, `preset_in` **o** `preset_json` | una segunda fuente mientras hay una conectada |
| `master_preset_in` / `track_preset_in` / `preset_in` desde las salidas de preset de un Mixer o de un Voice Changer | cualquier otro nodo en ellas |
| `track_preset_out` hacia varias pistas (modo Load) | una salida mientras hay una fuente conectada, una fuente mientras hay una salida conectada |

Nunca se desconecta nada por ti: un enlace rechazado simplemente no se crea. Un nodo que lee un Mixer no da ningún preset, así que es
imposible hacer un bucle a través de un Mixer.

### Límites conocidos {#known-limits}

- **Subgrafos**: no se puede leer una fuente que llega a través del borde de un subgrafo. La línea de estado lo indica en rojo, el
  editor queda vacío y **Save** no está disponible, para que nunca veas un texto antiguo como si fuera el actual. Conecta el Mixer
  directamente.
- **Cuadro de guardado**: Firefox, Safari, o ComfyUI abierto por su dirección IP mediante http no tienen cuadro de diálogo de guardado,
  así que el archivo se descarga.
- `master_preset_in`, `track_preset_in` y `preset_in` solo los lee el navegador: la ejecución nunca los usa, y un nodo en modo Save no
  se ejecuta.

## Preset general {#general-preset}

El preset general (`preset_kind` `nexustools_mixer`) es lo que da la salida `preset` de un Mixer; lo aceptan la entrada `preset` de un
Mixer y la de un Voice Changer. Para las diez pistas guarda todos los ajustes de la sección: regiones, Loop, Level, Pan, Enabled, Mute,
Solo, FULL / TRIM / MERGE, EQ y la cadena de FX. Para el master: sus regiones y su región de reproducción, Loop, Level, línea de tiempo,
EQ y FX.

En un **Voice Changer**, la pista 1 ajusta New voice y la pista 2, Original voice; las demás pistas no se usan, y Enabled, Mute y Solo
se quedan siempre en on / off / off diga lo que diga el preset. Un preset general **no** guarda Speed, Pitch, Auto / Manual ni Stereo
Position: en un Voice Changer se quedan como estén, y el Voice Changer lo indica mientras haya un preset general conectado. Un preset
nunca guarda audio, una voz, un modelo, una conversión ni un resultado.

Uso típico: la salida `preset` de un Mixer → `preset_in` → **Save** (un archivo `.json`); más tarde, el archivo → **Load** →
`preset_out` → la entrada `preset` de un Mixer (o de un Voice Changer). Las secciones del nodo que lo recibe se ajustan en la siguiente
ejecución (hasta entonces muestran "Set by the connected preset at the next run"). Después puedes editarlas libremente: el mismo preset
nunca deshace tus cambios, y uno distinto las vuelve a ajustar.

## Preset de Voice Changer {#voice-changer-preset}

El preset de Voice Changer (`preset_kind` `nexustools_voice_changer`) guarda un Voice Changer completo: es lo que da su salida `preset`.

| Parte | Qué guarda |
| --- | --- |
| `new_voice`, `original_voice` | regiones, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, cadena de FX, **Speed** y **Pitch** |
| `master` | regiones y región de reproducción, Loop, Level, FULL / TRIM / MERGE, EQ, cadena de FX, **Speed** y **Pitch** |
| `volume`, `stereo` | **Auto / Manual** y **Stereo Position** |

Nunca guarda: audio, una voz, el modelo, una conversión o un resultado, Pause | Pass, los ajustes de visualización (colores, alturas,
secciones plegadas, LEVEL MATCH abierto o cerrado), ni Enabled, Mute y Solo (siempre on / off / off en un Voice Changer). Un campo que
falta toma su valor por defecto. Un campo desconocido, un valor de Speed fuera de 0,5 a 2 o de Pitch fuera de -12 a +12 semitonos se
rechaza indicando el motivo.

Uso típico: la salida `preset` de un Voice Changer → `preset_in` → **Save** (un archivo `.json`); más tarde, el archivo → **Load** →
`preset_out` → la entrada `preset` de otro Voice Changer. Sus secciones, Speed y Pitch, Auto / Manual y Stereo Position se **ajustan al
momento**, sin ejecutar y sin convertir. Después puedes editarlos libremente: el mismo preset nunca deshace tus cambios (tampoco al
guardar y volver a abrir el workflow), y uno distinto los vuelve a ajustar; **Reset All** vuelve a los valores de Speed y Pitch del preset. La
entrada propia de una sección (`new_voice_preset` / `original_voice_preset` / `master_preset`) tiene prioridad en esa sección.

En un **Mixer**, un preset de Voice Changer ajusta Track 1 (New voice), Track 2 (Original voice) y el master. Speed, Pitch, Auto /
Manual y Stereo Position no se aplican, porque el Mixer no tiene esos ajustes, y el Mixer lo indica.

## Botones {#buttons}

- **Copy**: copia el JSON entero en el portapapeles. No cambia nada más.
- **Replace**: sustituye el JSON entero por el texto del portapapeles (nunca lo añade ni lo fusiona). Si el navegador deniega el acceso
  al portapapeles, un mensaje lo indica y el JSON no cambia: pega entonces con Ctrl+V en el editor.
- **Load**: sustituye el JSON por un archivo `.json` local, tal como está escrito. El archivo solo se lee: no se sube ni se guarda nada.
  En modo Save este botón es **Save** (consulta [Modo Save](#save-mode)).
- **Clear**: vacía el JSON. La salida deja de estar disponible hasta que vuelvas a escribir un preset válido.
- **Template**: sustituye el JSON por un preset de ejemplo con los valores por defecto, en el formato actual (esquema 11), según la
  salida conectada:
  - solo `master_preset_out`: un preset de Master (el master de un Mixer por defecto, con todos los campos);
  - solo `preset_out`: un preset general (un Mixer por defecto, diez pistas y el master), o un preset de Voice Changer (un Voice
    Changer por defecto) si alimenta un Voice Changer;
  - en cualquier otro caso, también sin nada conectado: un preset de Track.

  Con varias salidas conectadas no escribe nada y lo indica: desconecta las que no necesites.
- **Var**: muestra u oculta el generador (consulta [Var](#var)).

## Validación {#validation}

El texto se comprueba mientras escribes, y después de cada botón, con las mismas reglas que usa el Mixer. La línea bajo los botones
indica:

- **Empty**: todavía no hay nada que leer (gris).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset** o **Valid Voice Changer preset**
  (verde); en rojo con "connect ..., not ..." mientras solo esté conectada otra salida.
- **Invalid JSON**: un error de sintaxis, con su posición (rojo).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset**: JSON válido que no es un preset de ese tipo, con el motivo (rojo). Por ejemplo, un `preset_kind` incorrecto, un campo
  desconocido (un preset de Master lleva `regions`, o una sola `region` en los antiguos, y no lleva Pan, Enabled, Mute ni Solo),
  regiones solapadas o un Level fuera de rango.

Mientras el texto no es válido, el editor se pone en rojo; puedes seguir editándolo. Un texto conectado no válido también aparece en
rojo en el editor. La ejecución vuelve a comprobar el texto: un texto vacío o no válido detiene la ejecución con el mismo motivo, y el
nodo lo muestra.

## Presets antiguos {#older-presets}

Los presets de Track, de Master y generales de esquemas antiguos (1 a 10) que el Mixer todavía lee se aceptan ("schema N, read as
schema 11"), con las [reglas del Mixer](#doc/nodes/NexusTools_Mixer#presets) para los ajustes que les faltaban (por ejemplo, sin Pan:
centrado; sin EQ: desactivado). El editor conserva tu texto tal cual; solo la salida usa el formato actual. Un esquema posterior al 11
se rechaza. Un preset de Voice Changer lee sus secciones de la misma manera (según su `mixer_schema_version`).

## Var {#var}

Un pequeño formulario para los ajustes de un preset de **Track** (con cualquier otro tipo indica "Var builds Mixer Track presets only"):

- **Regions**: una fila por región, **Start** y **End** en segundos del archivo de origen, **×** para eliminarla, **+ Region** para
  añadir una. El JSON las ordena en el tiempo; una fila que editas se queda en su sitio hasta que vuelves a abrir Var. Sin ninguna
  región, suena la pista entera.
- **Loop**, **Enabled**, **Mute** y **Solo**: on / off (Mute y Solo solo deciden lo que oye el master del Mixer).
- **Level**: en dB, de -60 a +12.
- **Pan**: de -1 (izquierda) a +1 (derecha), pasando por 0 (centro).
- **Timeline**: FULL, TRIM o MERGE.
- **EQ**: on / off, **Preamp** y las diez bandas de 31 Hz a 16 kHz, cada una de -12 a +12 dB (el EQ gráfico del Mixer).
- La **cadena de FX** (`effects.fx_chain`) no se edita aquí: se conserva tal como está escrita. Crea una cadena de FX con un nodo
  [FX Loader](#doc/nodes/NexusTools_FxLoader) y el Mixer.

Al abrir Var, el formulario toma los campos del JSON (con el editor vacío, los valores por defecto; con uno no válido muestra "Fix JSON
or use Template first"). Cada cambio vuelve a escribir el JSON entero, en el esquema 11. No se corrige nada por ti: las regiones
solapadas o un valor fuera de rango se escriben tal cual y se muestran en rojo. El generador se cierra mientras `preset_json` está
conectada.

## Tamaño del nodo {#node-size}

El editor JSON ocupa todo el nodo: haz el nodo más alto o más ancho y el editor crece, con los botones y la línea de estado debajo. Un
JSON largo se desplaza con la barra de desplazamiento de la derecha del editor o con la rueda del ratón sobre el editor; la rueda
desplaza entonces el JSON en lugar de hacer zoom en el lienzo (Ctrl + rueda sigue haciendo zoom). Una actualización en directo en modo
Save conserva tu posición en el texto y tu selección. El nodo tiene un tamaño mínimo, su tamaño se guarda con el workflow, y ni un JSON
largo ni el texto en directo del modo Save lo cambian de tamaño. Abrir Var añade sus filas bajo los botones y hace el nodo más alto en
la misma medida; al cerrarlo, recupera esa altura.
