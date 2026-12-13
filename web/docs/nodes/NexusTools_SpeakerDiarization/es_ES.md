# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

Divide una grabación en una pista por hablante, hasta **cuatro**, más `vocals` (solo las voces) y `non_vocals` (todo lo demás).

Úsalo para aislar la voz de una persona, por ejemplo antes de un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) o de un [Mixer](#doc/nodes/NexusTools_Mixer). La diarización consiste en averiguar quién habla y cuándo. El nodo necesita un [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) para separar las voces del resto del sonido y un [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) para distinguir a los hablantes. Su editor de forma de onda te permite revisar el resultado, escucharlo y corregirlo a mano.

![Speaker Diarization en Pause: Regenerate, Continue, Manual Selection y las formas de onda de los hablantes, de la voz y de lo que no es voz](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## Conexiones {#connections}

| Entrada | Qué es |
| --- | --- |
| `separation_model` | Un modelo de [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Obligatoria. |
| `diarization_models` | El paquete del nodo Diarization Models Loader. Opcional: no hace falta cuando **Manual Selection** está en ON. |
| `audio` | El audio mezclado que quieres procesar. |
| `num_speakers` | `0`: el modelo averigua el número de hablantes. `1`-`4`: lo indicas tú. |

| Salida | Qué es |
| --- | --- |
| `speaker_1` ... `speaker_4` | Una pista por hablante, de la misma duración que la entrada: la voz dentro de las regiones de ese hablante y silencio en el resto. Un hablante que no se usa da una pista de silencio de duración completa. |
| `vocals` | La voz separada. |
| `non_vocals` | Todo lo demás. |
| `segments_info` | Las regiones y cómo se obtuvieron (consulta [segments_info](#segments-info) más abajo). |
| `num_speakers` | El número de hablantes encontrados (en Manual Selection: el número de hablantes que tienen al menos una región, `0` si no hay ninguno). |

Las pistas de hablante siempre se cortan de `vocals`, nunca de la mezcla original.

## Qué modelo se ejecuta {#which-model-runs}

Se ejecuta el modelo que está activado en el cargador; el cargador solo permite uno. Si ese modelo no está listo (falta,
está incompleto o no tiene su paquete de Python), el nodo se detiene con un error: nunca usa otro modelo sin avisar. Si no
hay ningún modelo activado, hay varios o no hay ningún cargador conectado, el error lo indica.

El modelo D necesita un `num_speakers` explícito (1-4) y nunca coloca habla solapada en dos pistas: consulta
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).

Solo se carga el modelo que se ejecuta. Los estados se explican en la página de
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status).

## Minimum Region Duration {#minimum-region-duration}

Sirve para eliminar regiones muy cortas, como una tos o una sola palabra atribuida al hablante equivocado. Es un ajuste del
panel ⚙ de este Speaker (sección **Diarization**): de 0 a 5000 ms, 0 por defecto. Tras la diarización, se elimina toda región
de hablante más corta que este valor; una región de exactamente esa duración se conserva, y 0 las conserva todas. Ningún
límite se mueve, las regiones vecinas no se fusionan y los solapamientos se mantienen. Un hablante que se queda sin ninguna
región desaparece y los hablantes siguientes suben una pista (`speaker_3` pasa a ser `speaker_2`, por ejemplo); `num_speakers`
cuenta entonces solo los que quedan, y `segments_info` lo anota. La regla es la misma para todos los modelos: A, B, C y D.

Cambiarlo no modifica la forma de onda que se muestra: pulsa **Save** y luego Run o Regenerate para obtener el nuevo resultado. Un
workflow guardado antes de que existiera este ajuste conserva el valor que tenía su antigua entrada `min_duration_on_ms`.

## Manual Selection {#manual-selection}

Con **Manual Selection** en ON no hay diarización: dibujas tú mismo las regiones de cada hablante. La voz se sigue separando,
pero no se carga ni se ejecuta ningún modelo de diarización, así que no hace falta ningún cargador. Las pistas de hablante se
cortan de la voz solo dentro de las regiones que dibujas. `diarization_models`, `num_speakers` y Minimum Region Duration no
tienen efecto. Excepción: en cuanto se selecciona otro modelo de diarización, el siguiente Run hace la diarización con él (ver más abajo).

Al poner Manual Selection en ON, las regiones que se muestran en ese momento se conservan como punto de partida, para que
puedas corregir un resultado automático en lugar de empezar de cero. **Clear Regions** vacía los cuatro carriles.

**Cambio de modelo de diarización.** Las regiones manuales recuerdan el modelo de diarización del resultado automático del que partieron. Mientras ese modelo siga seleccionado en el Diarization Models Loader, un Run (Pause o Pass) conserva tus regiones. En cuanto seleccionas otro modelo, el siguiente Run hace la diarización automática con él, en Pause y en Pass: tus regiones solo se sustituyen si tiene éxito, y entonces Manual Selection se desactiva; si falla o se interrumpe, Manual Selection y tus regiones se quedan como estaban. Seleccionar un modelo, sin más, nunca cambia tus regiones, y volver a seleccionar el modelo original anula el cambio. Las regiones dibujadas sin un resultado automático, o guardadas por una versión anterior de NexusTools, no recuerdan ningún modelo: el Run las conserva. **Continue** nunca ejecuta un modelo: envía las regiones que se muestran. **Regenerate** siempre hace la diarización automática con el modelo seleccionado.

## Editor de forma de onda y reproducción {#waveform-editor-and-playback}

Tras una ejecución, cada hablante tiene un carril que muestra la voz con las regiones de ese hablante encima.

- **Los resultados automáticos son de solo lectura.** Haz clic en una región para seleccionarla y llevar allí el cabezal de
  reproducción; pasa el ratón por encima de una región para escucharla en bucle.
- **Manual Selection hace editables los carriles:** arrastra sobre un espacio vacío del carril para crear una región, arrastra
  sus bordes para cambiar su duración, arrastra su cuerpo para moverla, pulsa Delete para eliminar la región seleccionada o
  escribe valores exactos de Start / End. Las regiones de un mismo carril no pueden solaparse. Tras un clic en el editor,
  **Ctrl+Z** deshace (también **Clear Regions**), **Ctrl+Shift+Z** o **Ctrl+Y** rehace, y **Ctrl+C**, **Ctrl+X** y **Ctrl+V**
  copian, cortan y pegan la región seleccionada.
- **Play** en un carril reproduce la pista de ese hablante desde el cabezal y la repite en bucle hasta que la pausas. Siempre
  refleja tus últimas ediciones: no hace falta volver a ejecutar.

## Pause, Pass, Regenerate y Continue {#pause-pass-regenerate-and-continue}

Estos controles están en el bloque del nodo. Deciden cuándo sigue el workflow más allá del Speaker; nunca cambian lo que
calcula el nodo.

| Control | Qué hace |
| --- | --- |
| **Pause** | En un Run normal, el workflow se detiene en este nodo para que puedas revisar y editar. Los nodos posteriores no se ejecutan. El resultado se conserva para **Continue**. |
| **Pass** | El nodo se comporta como cualquier otro: el workflow sigue de largo. No se conserva ningún resultado para Continue, ni hace falta. |
| **Continue** | Solo en Pause: reanuda el workflow en los nodos **posteriores** a partir del resultado en pausa, sin volver a ejecutar el Speaker ni nada de lo anterior (consulta [Continue](#continue)). El conmutador se queda en Pause. No le afecta el ajuste Regenerate Scope. En Pass solo aparece tras una edición en Manual Selection (consulta [Continue](#continue)). |
| **Regenerate** | Vuelve a ejecutar este nodo con sus ajustes actuales, en Pause y en Pass. Solo está disponible cuando algo ha cambiado desde la última ejecución correcta de este nodo, incluidos los conmutadores del cargador y, según el ajuste [Regenerate Scope](#regenerate-scope), los nodos anteriores. Cuando no puede hacerlo, te dice por qué (consulta más abajo). Con Manual Selection en ON, Regenerate desactiva Manual Selection y ejecuta la diarización automática. Mientras se muestra un resultado de Manual Selection, también sigue disponible sin ningún cambio, para volver a la diarización automática con el modelo seleccionado. Si falla o se interrumpe, Manual Selection y tus regiones vuelven. |

Regenerate y Continue no están disponibles para un Speaker dentro de un subgrafo; Pause y Pass siguen funcionando ahí.

## Regenerate Scope {#regenerate-scope}

El ajuste **Regenerate Scope** decide qué vuelve a ejecutar **Regenerate**. Es un ajuste de este Speaker, en su panel ⚙
(sección **Regenerate**), y se guarda con el workflow (consulta [Ajustes](#settings)). Cambiarlo nunca ejecuta nada.

| Valor | Qué hace Regenerate |
| --- | --- |
| **Automatic (Group / Workflow)** (por defecto) | Speaker fuera de cualquier grupo: el workflow completo, de la forma normal. Speaker dentro de un grupo utilizable: [Regenerate acotado](#scoped-regenerate). Speaker dentro de un grupo que no se puede usar: Regenerate se detiene con un mensaje. |
| **Full Workflow** | Siempre la vía normal del workflow completo, esté o no el Speaker en un grupo. |
| **Current Group** | Exige un grupo utilizable alrededor del Speaker y un checkpoint acotado. Nunca ejecuta el workflow completo. |

Un *grupo utilizable* es un grupo que contiene el nodo Speaker Diarization y cuyo límite se puede determinar (por ejemplo, un
camino que sale del grupo y vuelve a entrar lo hace inutilizable).

**NexusTools nunca recurre en silencio al workflow completo.** Si Automatic está usando un grupo, o si está seleccionado
Current Group, y el Regenerate acotado no es posible, NexusTools **se detiene**: un mensaje explica por qué y no se pone nada
en cola. El workflow completo solo se ejecuta si eliges **Full Workflow** (o si pulsas tú mismo Queue Prompt).
Motivos habituales:

| Mensaje | Motivo |
| --- | --- |
| Speaker is not inside a usable group. | Está seleccionado Current Group y el Speaker no está en ningún grupo. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | Grupo inutilizable: no se puede determinar su límite. |
| Speaker checkpoint is no longer available. Run the workflow again. | Falta el checkpoint: todavía no se ha capturado nada, o la captura ya no existe. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | El límite del grupo ha cambiado: las conexiones que entran en el grupo no son las de la última ejecución. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | Límite DATA no compatible: entra en el grupo algo que no es audio. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | Dependencia DATA externa: un nodo posterior necesita datos de fuera del grupo que no se capturaron. |

Los demás mensajes siguen el mismo patrón: vuelve a ejecutar el workflow con Queue Prompt y luego pulsa Regenerate.

## Regenerate acotado {#scoped-regenerate}

Cuando Regenerate está acotado (un Speaker dentro de un grupo utilizable, con Automatic o Current Group), no vuelve a ejecutar
todo el workflow:

- El **audio que entra en el grupo se captura** en cada Run normal (Queue Prompt). Regenerate reutiliza ese audio capturado,
  así que el trabajo costoso de los nodos anteriores al grupo (cargar, generar o procesar el audio) **no** se repite.
- Los nodos **dentro del grupo**, incluido el Speaker, se vuelven a calcular con sus valores actuales.
- Los ajustes que llegan al grupo **desde fuera** (un modelo, un número, un conmutador) se mantienen al día: si has cambiado
  uno, la nueva ejecución usa el nuevo valor.
- **Pause:** la ejecución se detiene en el Speaker; los nodos posteriores no se ejecutan. **Pass:** el workflow sigue por los
  nodos posteriores al Speaker tras la nueva ejecución.
- Cambiar solo los **datos congelados anteriores al grupo** (por ejemplo, un nuevo archivo de origen o un nuevo valor de Seed
  antes del grupo) no habilita el Regenerate acotado, porque reutilizaría de todos modos el audio capturado. Ese cambio entra
  con Queue Prompt.
- Un Queue Prompt normal **renueva la captura** tras una ejecución correcta. Regenerate la deja tal cual, así que puedes repetir
  Regenerate tantas veces como quieras. Al recargar la página no hay captura: ejecuta primero el workflow una vez.
- Cuando algo ha cambiado pero no es posible una nueva ejecución acotada, Regenerate sigue disponible y, al hacer clic, explica
  por qué.

## Continue {#continue}

Tras un resultado correcto del Speaker en **Pause**, **Continue** reutiliza exactamente ese resultado y ejecuta solo los nodos
**posteriores** al Speaker. El Speaker, los nodos anteriores y cualquier generación de audio costosa previa **no** se vuelven a
ejecutar. Continue reutiliza el resultado en pausa del Speaker aunque la caché de ejecución normal de ComfyUI ya no esté
disponible.

- **Solo en Pause.** Un Run o un Regenerate correctos en Pause conservan el resultado para Continue. En **Pass** no se conserva
  ningún resultado para Continue: el workflow ya sigue por sí solo. Una excepción: en Pass, tras una edición en Manual Selection,
  Continue aplica las regiones editadas a la voz del último resultado y sigue con los nodos posteriores, sin volver a ejecutar
  el Speaker.
- **Los nodos posteriores se mantienen al día.** El resultado en pausa del Speaker es fijo, pero los nodos que vienen después
  usan sus valores **actuales**. Por ejemplo: Pause, cambias una ganancia o un efecto después del Speaker, Continue: el mismo
  resultado del Speaker pasa por el nuevo ajuste.
- **Repite tantas veces como quieras.** Cada Continue usa el mismo resultado en pausa, así que puedes ajustar los nodos
  posteriores y volver a pulsar Continue sin ejecutar el Speaker. Continue nunca crea un nuevo resultado del Speaker.
- **Regenerate frente a Continue.** **Regenerate** vuelve a calcular el Speaker (desde la entrada de su grupo cuando está
  acotado). **Continue** conserva el resultado en pausa actual y sigue con los nodos posteriores. Un Regenerate correcto en
  Pause sustituye el resultado que usarán los Continue siguientes.

### Cuándo no se puede usar Continue {#when-continue-cannot-be-used}

Continue solo reutiliza un resultado que sigue correspondiendo al Speaker. Tras un cambio que alteraría su resultado (un ajuste
del Speaker, un cambio relevante en los nodos anteriores o dentro de su grupo, o un conmutador del cargador), el resultado
anterior queda desfasado. Haz primero un Regenerate (o un Run) en Pause; ese resultado pasa a ser el que usa Continue. Una
edición en Manual Selection o un **Clear Regions** sobre el mismo audio son la excepción: Continue aplica esas regiones
directamente a la voz en pausa. Esto vale también cuando se ha seleccionado otro modelo de diarización entretanto: Continue envía las regiones editadas y no ejecuta ese modelo. Un resultado automático con otro modelo seleccionado está desactualizado: haz primero Run o Regenerate.

**NexusTools nunca busca otra vía en silencio.** Cuando el resultado de Continue falta, está dañado, está desfasado o no se
conservó por el límite que se explica más abajo, NexusTools **se detiene**: un mensaje explica por qué y no se pone nada en
cola. No vuelve a ejecutar el Speaker, ni los nodos anteriores, ni el workflow completo.

| Mensaje | Significado |
| --- | --- |
| No Speaker Continue checkpoint is available. | Todavía no se ha conservado nada: ejecuta primero el workflow en Pause. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | El resultado conservado falta o está dañado. |
| Speaker changed. Regenerate before Continue. | El Speaker ha cambiado desde su resultado en pausa. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | El audio era más largo que el [límite del checkpoint de Continue](#continue-checkpoint-limit) (aquí, 3 minutos). El límite está en el panel ⚙ de este Speaker. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | Un nodo posterior necesita datos que vienen de fuera del resultado conservado. |
| Nothing after Speaker to continue. | No hay ningún nodo de salida después del Speaker. |
| Speaker preview audio is no longer available. Run the workflow again. | Continue tras una edición en Manual Selection en Pass: el audio de vista previa del último resultado ya no existe. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Continue tras una edición en Manual Selection en Pass: el audio de vista previa no se puede usar. |

Los demás mensajes siguen el mismo patrón: vuelve a ejecutar el workflow con Queue Prompt y luego pulsa Continue.

### Límite del checkpoint de Continue {#continue-checkpoint-limit}

El límite del checkpoint de Continue fija la duración máxima del resultado en pausa que se conserva para Continue: **1 minute**,
**3 minutes** (por defecto), **5 minutes**, **10 minutes** o **20 minutes**. Es un ajuste de este Speaker, en su panel ⚙
(**Continue > Maximum audio duration**), y se guarda con el workflow (consulta [Ajustes](#settings)).

- Se aplica **solo** a lo que se conserva para Continue. No limita lo que el Speaker puede procesar ni cambia Regenerate.
- Un audio más largo se sigue procesando con normalidad; lo único es que no se conserva el resultado para Continue, y Continue
  lo indica.
- Un cambio solo afecta a las ejecuciones **futuras**. Ejemplo: un audio de 4 minutos con el límite en 3 minutos no conserva
  ningún resultado para Continue. Subir el límite a 5 minutos no se lo añade al resultado existente: vuelve a hacer un Run o un
  Regenerate del Speaker en Pause y luego pulsa Continue.

### Después de recargar o reiniciar {#after-a-reload-or-a-restart}

El resultado de Continue pertenece a la sesión actual de la página. Después de recargar la página, volver a abrir el workflow o
reiniciar ComfyUI, no cuentes con él: vuelve a hacer un Run o un Regenerate del Speaker en Pause antes de pulsar Continue.

## Ajustes {#settings}

Selecciona el Speaker y haz clic en ⚙ en la barra de herramientas de selección de ComfyUI: se abre **Speaker Settings**. Estos ajustes pertenecen a **este nodo**: se guardan con él en el
workflow, y un Speaker copiado o duplicado se los lleva consigo. Dos Speakers pueden tener ajustes distintos.

| Sección | Ajustes |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration), en ms. |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration**: el [límite del checkpoint de Continue](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior**: si un Speaker nuevo empieza en Pause o en Pass. Solo importa con Save as default; este Speaker conserva el Pause \| Pass elegido en el nodo. |
| **Notifications** | Cómo te avisa este Speaker cuando se detiene en su Pause: **Global** (los ajustes de NexusTools) o **Custom**, la elección propia de este nodo: **Beep** (con su sonido) o **Beep Visual** (con su efecto y su color, o su Alert Message para Center Alert), uno cada vez, o ninguno. |
| **Waveform** | El color de cada carril de hablante y de las formas de onda de la voz y de lo que no es voz, la altura de los carriles de hablante, de voz y de lo que no es voz, y el **Waveform Gap** entre carriles (de 0 a 16 px). Un nodo demasiado bajo para carriles más altos crece para que quepan. |
| **Buttons** | Los colores de **Regenerate**, **Continue**, **Manual Selection** (mientras está activado) y **Clear Regions**. Pause y Pass usan los colores Pause y Pass de NexusTools (*Settings > NexusTools > Appearance*). |

Los cambios se ven en el nodo mientras el panel está abierto; no se conserva nada hasta que guardas.

- **Save**: aplica los ajustes a este Speaker. Un nuevo valor de Minimum Region Duration se usa en el siguiente Run o Regenerate.
- **Save as default**: guarda en este Speaker y además convierte estos ajustes en los iniciales de cada Speaker **nuevo**. Los
  Speakers y workflows existentes conservan los suyos. Las notificaciones no forman parte de los valores por defecto: un Speaker
  nuevo usa Global.
- **Reset** muestra tus valores por defecto guardados. **Factory reset** muestra los ajustes de fábrica (y Pause). Los dos
  devuelven Notifications a Global. Ninguno guarda nada por sí solo.
- Cerrar el panel de cualquier otra forma (×, Escape, un clic fuera) cancela los cambios.

Los valores por defecto guardados se pueden exportar, importar o restablecer en *Settings > NexusTools > Node Defaults*. Un
Speaker de un workflow guardado antes de que los Speakers tuvieran sus propios ajustes se abre con los ajustes de Speaker que
usaba esta instalación en aquel momento. Los ajustes guardados por una versión más reciente de NexusTools se muestran pero no
se pueden cambiar: el panel lo indica.

![El panel Speaker Settings: Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform y Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

Una descripción del resultado, para los nodos o scripts que la leen. `schema_version` 1: `num_speakers_detected`, `segments`
(cada uno con `start_sec`, `end_sec` y `speaker_index`, que empieza en 0: 0 es `speaker_1`), `notes` y `source`, que vale
`automatic`, `edited` (las regiones editadas y guardadas sustituyeron al resultado automático) o `manual`.
