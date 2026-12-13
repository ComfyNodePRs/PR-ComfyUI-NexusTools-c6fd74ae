# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

Guarda fotogramas de la **fuente original** de un vídeo como archivos PNG: el primero o el último, el del cabezal de reproducción, un rango o todos, del vídeo completo o de las regiones dibujadas en [Load Video](#doc/nodes/NexusTools_LoadVideo).

Úsalo para obtener imágenes fijas con la calidad completa: una imagen para retocar, una miniatura o una imagen Last Frame para [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Su botón **Extract** inicia la exportación al momento, sin Queue Prompt, y los fotogramas se decodifican de uno en uno, así que incluso una exportación larga usa poca memoria. El nodo **no tiene salida** (ni IMAGE ni lote de fotogramas en memoria) y no hace nada cuando se ejecuta un workflow.

![Video Frame Extractor en su pestaña Regions: dos regiones, sus opciones y vistas previas, y Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## Conexiones {#connections}

| Socket | Qué es |
| --- | --- |
| `video` | La salida `video` de Load Video. |
| `video_frames` | La salida `video_frames` de Load Video. |
| `region_plan` | La salida `region_plan` de Load Video. Necesaria para la pestaña **Regions**. |

Los sockets solo le indican al nodo **a qué Load Video debe seguir**: ningún fotograma pasa por ellos y `generate_video_frames` no hace falta.
Basta con un socket para la pestaña **Video**; la pestaña **Regions** necesita `region_plan`. Todos los sockets conectados deben proceder del
mismo Load Video; de lo contrario, el botón Extract queda desactivado y la línea que tiene al lado nombra los sockets que hay que corregir.

El nodo sigue a ese Load Video **en directo**, sin necesidad de un Run: su archivo, su velocidad de fotogramas, su cabezal de reproducción y
sus regiones. La línea situada bajo el campo Destination muestra el archivo, su número de fotogramas, su velocidad de fotogramas y su duración. Cambiar
el archivo, mover el cabezal de reproducción o dibujar una región actualiza el nodo de inmediato, y nunca se escribe nada de vuelta en Load Video.

## Pestaña Video {#video-tab}

Exporta desde el **archivo de origen completo**, y el fotograma 1 es su primer fotograma. No hace falta ninguna región. **FULL**, **TRIM**,
**MERGE**, **Video Black**, `force_fps`, `max_frames`, `skip_first_frames`, el redimensionado y los volteos se ignoran por completo: cada PNG es
el fotograma tal como lo contiene el archivo, con el tamaño propio del archivo.

## Pestaña Regions {#regions-tab}

Muestra una sección enmarcada por cada región dibujada en Load Video, en orden temporal: **Region 1**, **Region 2**..., con sus fotogramas de
origen y su longitud. Las regiones que se tocan cuentan como una sola, igual que en Load Video. Como la pestaña Video, esta pestaña lee los
fotogramas de la fuente original: lo que los modos FULL, TRIM, MERGE o Video Black hagan con una región no cambia nada aquí.

Cada región tiene sus **propias** opciones, su Range, sus vistas previas, su botón Extract y su historial de exportaciones, y cada Extract
exporta únicamente esa región.

**Range** cuenta dentro de la región, mientras que **los nombres de archivo y las leyendas siempre indican el fotograma de origen**. Para una
región que abarca los fotogramas de origen 57 a 92 (36 fotogramas):

| Campo de Range | Fotograma de origen | Archivo |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### Cuando una región cambia {#when-a-region-changes}

| En Load Video | En este nodo |
| --- | --- |
| Se mueve o se redimensiona una región | Conserva sus opciones. First, Last y Range apuntan entonces a otros fotogramas de origen, las vistas previas los siguen y la carpeta de la siguiente exportación lleva los nuevos fotogramas. |
| Una región pasa a estar antes o después de otra | Las regiones se vuelven a numerar en orden temporal; las opciones se quedan con su región. Las siguientes carpetas y archivos usan el nuevo número. |
| Una región pasa a ser más corta que el Start Frame de Range | Range no da nada para esta región; la línea junto a Extract lo indica cuando ninguna otra opción designa un fotograma. |
| Se dibuja una región | Empieza sin nada marcado. |
| Se elimina una región | Su sección desaparece; las demás regiones conservan sus opciones. Deshacer (Undo) la recupera con sus elecciones. |

Una exportación en curso y los archivos ya escritos nunca se ven afectados: una exportación usa lo que el nodo mostraba al hacer clic en Extract.

## Opciones de extracción {#extraction-options}

Marca cualquier combinación de opciones; juntas forman una sola exportación.

| Opción | Qué exporta | Ejemplo |
| --- | --- | --- |
| **First Frame** | El primer fotograma del vídeo o de la región. | El inicio limpio de un plano, como imagen inicial. |
| **Last Frame** | El último fotograma del vídeo o de la región. | El final de un clip, para continuar a partir de él. |
| **All Frames** | Todos los fotogramas del vídeo o de la región. | Una región de 36 fotogramas da 36 PNG. |
| **Range** | Los fotogramas de **Start Frame** a **End Frame**, ambos incluidos. | Start Frame 10 y End Frame 12 dan 3 PNG. |
| **Playhead** | El fotograma situado en el cabezal de reproducción de Load Video al hacer clic en Extract. | Haz una pausa en la imagen exacta que quieres y luego usa Extract. |

En los campos de Range, **↑** / **↓** o la rueda (mientras el campo tiene el foco) se mueven de fotograma en fotograma, y **Shift** con una
flecha, de diez en diez; un número escrito cuenta al pulsar **Enter** o al salir del campo. Los valores se mantienen entre 1 y el número de
fotogramas, y End Frame nunca queda antes de Start Frame.

**Playhead en la pestaña Regions**: la opción solo exporta un fotograma para una región que contenga el fotograma de origen actual del cabezal
de reproducción. Para cualquier otra región, la sección indica **Playhead (frame N) is outside this region**, y sus demás opciones siguen exportando.

Un fotograma elegido por dos opciones da dos archivos, uno por opción, y se decodifica una sola vez.

## Vistas previas {#previews}

**First**, **Last**, **Start** y **End** de Range, y **Playhead** muestran cada uno una miniatura con su número de fotograma de origen, por ejemplo
`Start · 59`. **All Frames** no muestra ninguna miniatura, solo su número de fotogramas.

Las miniaturas se sitúan en cajas 16:9 de 160 × 90 px, y un vídeo de otra forma conserva sus proporciones, con barras alrededor. Caben cuatro en
una fila con los 720 px de anchura de un nodo nuevo; la quinta pasa a la fila siguiente, a menos que ensanches el nodo. Un nodo guardado con
menos anchura la conserva y pasa antes a la fila siguiente.

Las vistas previas nunca afectan a la exportación: cada PNG se escribe desde la fuente a tamaño completo.

## Destination {#destination}

El campo **Destination** está en la parte superior del nodo y pertenece a este nodo. Si está vacío, el nodo usa el **Default Output Directory**, que se
muestra en gris en el campo y cuyo valor de fábrica es `Output`. La línea junto a Extract muestra adónde va la siguiente exportación.

| Si escribes | Adónde va |
| --- | --- |
| `Output` | La propia carpeta de salida de ComfyUI. |
| `Output/Frames` o `Frames` | La carpeta `Frames` dentro de ella, que se crea si hace falta. |
| `D:/Frames` | Esa carpeta. Una ruta completa solo se acepta desde el ordenador en el que se ejecuta ComfyUI. |
| `\\server\share\frames` | Esa carpeta de red (UNC), con la misma condición, si Windows puede acceder a ella. |

**Browse…** abre el cuadro de diálogo de carpetas de Windows **en el ordenador en el que se ejecuta ComfyUI**, no en el ordenador que muestra el
navegador, situado en el destino actual. Una carpeta dentro de la carpeta de salida de ComfyUI se escribe como `Output/...`; cualquier otra, como
su ruta completa. Cerrar el cuadro de diálogo no cambia nada. Si queda oculto detrás de otra ventana, vuelve a hacer clic en **Browse…**: pasa
a primer plano.

### Carpetas y nombres de archivo {#folders-and-file-names}

Cada exportación crea **su propia carpeta nueva** en el destino. Cada nombre de archivo empieza por el nombre del vídeo, seguido de la región
cuando la hay, de la opción y del fotograma de origen:

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` es el nombre del archivo en Load Video, sin su extensión. Los acentos y los espacios se conservan; solo los caracteres que Windows
  rechaza se convierten en `_`.
- `VIDEO` es la pestaña Video. `REGION_01_0057-0092` es Region 1 y sus fotogramas de origen primero y último.
- `R01` es el número de la región; las opciones son `first`, `last`, `all`, `range` y `playhead`.
- Los números de fotograma empiezan en 1 y tienen al menos cuatro dígitos, más en un vídeo de 10.000 fotogramas o más.

**Volver a extraer nunca sobrescribe nada**: el último contador del nombre de la carpeta es el más alto existente más 1, incluido el de una
exportación incompleta, y nunca se rellena un hueco. Si eliminas la carpeta con el contador más alto, su número vuelve a quedar libre.

## Progreso, historial y Cancel {#progress-history-and-cancel}

Una exportación en curso muestra su progreso bajo su botón Extract, por ejemplo **Exporting 12 / 100 PNG**, con la carpeta, una barra y el botón
**Cancel**. Pueden ejecutarse varias exportaciones a la vez, y puedes seguir trabajando: las vistas previas siguen activas y nada de lo que
cambies afecta a una exportación en curso. Cada Extract enumera sus tres últimas exportaciones. Este historial pertenece a la página abierta:
una recarga lo borra, sin detener una exportación ya en curso.

**Cancel** detiene esa exportación; los botones para cancelar de la cola de ComfyUI, no. Los PNG ya escritos se conservan y la carpeta recibe
`_incomplete` al final de su nombre, por ejemplo `RG_00005_VIDEO_0003_incomplete`. Si no se escribió nada, la carpeta se elimina. Una
exportación fallida, por ejemplo con el disco lleno, se trata del mismo modo y muestra su error.

### Vídeos largos {#long-videos}

- La memoria se mantiene más o menos constante, sea cual sea la longitud de la exportación: los fotogramas se decodifican y se escriben de uno en uno.
- **El espacio en disco no se comprueba de antemano.** PNG no tiene pérdidas y su tamaño depende de la resolución y de la imagen, así que prueba
  primero con un Range para estimar el tamaño por fotograma.
- **All Frames** da un archivo por fotograma: una hora a 30 fps son 108.000 PNG en una sola carpeta. Algunas aplicaciones van lentas al abrir una
  carpeta así.

## Ajustes {#settings}

El **⚙** del nodo abre **Video Frame Extractor Settings**, con un borrador del campo Destination y de los [colores de las vistas previas](#preview-colors)
de este nodo. No se guarda nada hasta que guardas; los colores se ven en el nodo mientras los cambias.

| Control | Qué hace |
| --- | --- |
| **Browse…** | Pone la carpeta elegida en el borrador, sin guardarla. |
| **Reset** | Vacía el campo Destination del borrador (una vez guardado, el nodo vuelve a seguir el Default Output Directory) y pone en él los colores con los que empiezan los nodos nuevos. |
| **Factory reset** | Pone `Output` y los colores de fábrica en el borrador. No cambia nada más. |
| **Save** | Escribe el borrador en **este nodo** (Destination y colores), como un solo paso de Undo. |
| **Save as default** | Hace lo mismo y además convierte los colores del borrador en los colores con los que empieza cada nodo **nuevo**, y su Destination en el **Default Output Directory**. Con el campo Destination vacío, ese valor por defecto no cambia. |
| **×**, **Escape**, un clic o la rueda fuera | Cierra el panel; el borrador se pierde y el nodo vuelve a mostrar sus propios colores. |

El Default Output Directory también está en *Settings > NexusTools > Video Frame Extractor*. Cambiarlo actualiza de inmediato todos los nodos con
el campo Destination **vacío**. Un destino definido en un nodo **nunca se sobrescribe**, incluido el que **Save as default** acaba de escribir en
el nodo actual: ese nodo lo conserva aunque el valor por defecto cambie más adelante.

## Colores de las vistas previas {#preview-colors}

Cinco colores, en la sección **Preview Colors** del panel ⚙ del nodo, tiñen las etiquetas de las opciones y las leyendas de las miniaturas, nunca
las imágenes:

| Color | Por defecto | Qué colorea |
| --- | --- | --- |
| **First Frame** | `3fcfae` | La etiqueta y la leyenda de First Frame. |
| **Last Frame** | `f2a541` | La etiqueta y la leyenda de Last Frame. |
| **Playhead** | `62c9f2` | La etiqueta y la leyenda de Playhead. |
| **Range Start** | `b9a3f5` | La etiqueta de Range y su leyenda Start. |
| **Range End** | `b9a3f5` | La leyenda End de Range. |

Cada nodo tiene sus propios colores. Un nodo nuevo empieza con los colores guardados por **Save as default**, que *Export node defaults* e *Import
node defaults* (*Settings > NexusTools > Node Defaults*) transportan; cambiarlos nunca cambia un nodo que ya existe. Un nodo guardado antes de que
estos colores pasaran a su panel conserva los que mostraba.

![El panel Video Frame Extractor Settings: Destination y Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## Ejemplos {#examples}

**Un fotograma de un vídeo**: conecta `video` desde Load Video, mueve el cabezal de reproducción de Load Video hasta la imagen, marca **Playhead**
en la pestaña Video y haz clic en **Extract**.

**El inicio y el final de una región**: dibuja la región en Load Video y conecta `region_plan`. En la pestaña **Regions**, marca **First Frame**
y **Last Frame** en la sección de esa región y luego haz clic en su **Extract**.

**Un Range de una región**: en la sección de esa región, marca **Range** y luego ajusta Start Frame y End Frame, contados desde el inicio de la
región. Las miniaturas y los nombres de archivo muestran los fotogramas de origen.

**Todos los fotogramas de un vídeo**: marca **All Frames** en la pestaña Video, asegúrate de que el disco de destino tiene espacio y haz clic en **Extract**.

**Un fotograma editado fuera de ComfyUI**: extráelo, edita el PNG en tu editor de imágenes y cárgalo con el nodo Load Image de ComfyUI. Por
ejemplo, conecta ese nodo al socket **First Frame** o **Last Frame** de una región en
[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) y elige **External**.

## Limitaciones y solución de problemas {#limitations-and-troubleshooting}

- El vídeo debe estar en la carpeta de entrada de ComfyUI, tal como lo usa Load Video. Se admiten los archivos de vídeo con velocidad de fotogramas
  variable: sus fotogramas se localizan por sus marcas de tiempo.
- **Browse…** solo existe en Windows. Se rechaza desde otro ordenador y cuando ComfyUI se ejecuta como servicio de Windows. Escribe la carpeta
  en el campo Destination en su lugar.
- Desde otro ordenador, el campo Destination solo puede estar dentro de la carpeta de salida de ComfyUI.
- Si se cierra el propio ComfyUI durante una exportación, la carpeta conserva los PNG ya escritos, sin `_incomplete` en su nombre.

| Mensaje | Qué hacer |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | Conecta un socket a Load Video. |
| **The Load Video shows no file** | Elige un vídeo en Load Video. |
| `<file>: not found` | El archivo ha salido de la carpeta de entrada de ComfyUI: vuelve a elegirlo en Load Video. |
| **Regions tab unavailable: connect region_plan from the Load Video** | Conecta `region_plan` desde el mismo Load Video. |
| **No region is drawn on the Load Video** | Dibuja una región o usa la pestaña Video. |
| **... does not come from the Load Video #N the frames come from** | Conecta todos los sockets indicados al mismo Load Video. |
| **Check what to export** | Marca al menos una opción. |
| **The playhead is outside this region** | Mueve el cabezal de reproducción dentro de la región o marca otra opción. |
| **Range starts after the region's N frames** | Reduce Start Frame. |
| **... changed on disk after the node read it** | El archivo se ha sustituido: espera a que la vista previa vuelva a mostrarlo y haz clic en Extract. |
| **... is accepted only from the computer ComfyUI runs on** | Usa una carpeta dentro de la carpeta de salida de ComfyUI o trabaja desde ese ordenador. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Corrige la carpeta en el campo Destination. |
| **... cannot be used** | La carpeta no se puede crear ni escribir: comprueba la ruta, los permisos y el disco. |
