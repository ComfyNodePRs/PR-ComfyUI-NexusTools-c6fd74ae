# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

Haz que MiniMax H3, un modelo de vídeo con IA, genere imagen y sonido nuevos para partes seleccionadas de un vídeo: rehaz una parte con su misma duración, o sustitúyela por otra más larga.

Úsalo para arreglar un momento que no te gusta, probar otra versión de una escena o alargar un plano, incluso más allá del final original del vídeo.

Las partes, llamadas regiones, se dibujan en Load Video. Aquí, cada región recibe su propio prompt, modo, duración y semilla. H3 Region Conditioning convierte cada región en la entrada de H3, y Regions Assembler vuelve a colocar los clips generados en el vídeo.

## Beta {#beta}

El nodo funciona, y **Continue** da un arranque fluido (los fotogramas anteriores a la región se conservan tal cual, con una breve
entrada de sonido), pero sigue en **Beta** hasta que se haya probado con más material real:

- El resultado sigue dependiendo mucho del modelo, del prompt, de la semilla y de la propia escena.
- La continuidad del sonido no está garantizada: los pasos, las voces, la música y el ambiente pueden cambiar. Incluso con la entrada
  de sonido, H3 puede inventar un sonido que encaje con la imagen pero que no sea el del original.

![Regions Generator en modo Standard: una región con sus miniaturas First y Last Frame, el prompt, el modo, la duración, la semilla y las referencias](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## Antes de empezar {#before-you-start}

- Pon el ajuste `force_fps` de Load Video en **24**: H3 genera 24 fotogramas por segundo, y el nodo rechaza cualquier otra velocidad
  de fotogramas (lo indica en rojo).
- La política de Load Video dentro de las regiones (**Video** Black o Keep, **Audio** Mute o Keep) decide lo que genera H3 y qué
  modos se ofrecen:

| Política de Load Video | Modos | H3 genera |
| --- | --- | --- |
| Black + Mute | Replace, Extend | imagen y sonido |
| Black + Keep | Replace | la imagen; el sonido propio de la región se conserva y guía a H3 |
| Keep + Mute | Replace | solo el sonido (experimental: H3 no tiene un verdadero modo de vídeo a sonido) |
| Keep + Keep | ninguno | nada: Load Video conserva la región entera |

## Conexiones {#connections}

| Sockets | Qué son |
| --- | --- |
| `video` (entrada) | La salida VIDEO de Load Video. |
| `region_plan` (entrada) | La salida `region_plan` del mismo Load Video: las regiones que hay que generar y su política Black / Mute. |
| `regions` (salida) | El plan y los ajustes de cada región, para Regions Assembler. |
| `seed` (salida) | La semilla de cada región, para la entrada seed del sampler. |
| `region_context` (salida) | Todo lo que H3 necesita para cada región en un solo cable, para H3 Region Conditioning: prompt, tamaño, duración, primer fotograma, guías (la imagen o el sonido originales que H3 debe seguir), ancla final (el fotograma en el que debe terminar el clip) y referencias. |
| Otras salidas (Advanced) | Los mismos elementos uno a uno: `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

**Standard / Advanced**, en la fila de estado: Standard muestra `regions`, `seed` y `region_context`; Advanced muestra todas las
salidas. Mientras haya una salida avanzada conectada, el nodo se queda en Advanced. La fila de estado indica también el Load Video que
lee (**Load Video #id**).

![Regions Generator en modo Advanced: todas las salidas visibles](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## Regiones {#regions}

Cada región tiene su propia banda: **Region #N** con sus tiempos, sus imágenes **First Frame** y **Last Frame** (los fotogramas
originales justo antes y justo después de ella) y su línea de tiempo, y debajo:

- **Prompt**: lo que H3 debe generar para esta región. Su socket puede recibir en su lugar un STRING de otro nodo; el prompt escrito se
  guarda para cuando desconectes el socket.
- **Mode**: **Replace** rehace la región con su misma duración. **Extend** pone en lugar de la región un contenido nuevo de duración
  **Target Duration**: más largo que la región, 15 s como máximo.
- **Last Frame Anchor** (Off | On): el clip termina en el fotograma original justo después de la región (con Extend: después de toda la
  Target Duration), para que enlace con el resto del vídeo. Solo con Video Black, y solo si hay un fotograma después de la región.
- **Continue** (Off | On): H3 arranca desde los 5 fotogramas originales justo antes de la región en lugar de uno solo, y así continúa
  su movimiento. Consulta [Continue](#continue).
- **Seed** y **New Seed**: una región recibe una semilla aleatoria (de 0 a 9007199254740991) cuando se crean sus ajustes. Solo el campo
  o **New Seed** la cambian, nunca un Run. Su socket puede recibir en su lugar un INT de otro nodo.
- **First Frame** / **Last Frame** (Original | External): conecta una IMAGE al socket de la fila y elige External: esa imagen sustituye
  al fotograma original anterior a la región (no con Continue) o a su ancla final. Un Last Frame en External activa el Last Frame
  Anchor, también en una región que termina el vídeo: el clip termina entonces en esa imagen, y no se añade nada después del vídeo.
  Los dos necesitan Video Black.
- **References**: sockets para las imágenes, vídeos y sonidos de referencia de H3: hasta 9 Image, 3 Video (fotogramas IMAGE o un
  VIDEO, cada uno con su propio socket de banda sonora) y 3 Audio. Cada referencia conectada tiene un interruptor Off | On: Off deja el
  cable pero deja la referencia fuera de H3.

El chevron de la cabecera de una región la pliega hasta dejar solo la cabecera y sus sockets.

## Qué regiones se generan {#which-regions-are-generated}

En cada Run, una región solo se genera si no tiene un clip guardado para sus ajustes actuales: no se ha generado nunca, o han cambiado
su prompt, su semilla, su modo, sus fotogramas de origen o los nodos que crean los clips (modelo, LoRA, sampler, condicionamiento de H3), o se
ha borrado su archivo. Las demás regiones reutilizan su clip guardado. Si vuelves a una semilla anterior, recuperas el clip de esa
semilla.

## Continue {#continue}

Continue necesita:

- **Video Black** y **Audio Mute** en Load Video;
- los 5 fotogramas originales anteriores a la región, sin otra región encima.

Si falta alguno, la descripción emergente (tooltip) del interruptor te dice cuál.

Continue solo actúa sobre el arranque de la región: no necesita el **Last Frame Anchor**, así que también sirve para una región que
termina el vídeo. Al poner Continue en On, el ancla también se pone en On donde la región puede tenerla; puedes volver a ponerla en Off.

Si el vídeo tiene sonido, H3 también oye los primeros 200 ms de esos 5 fotogramas. Normalmente así el ambiente generado se parece más
al del original, pero no está garantizado: H3 aún puede cambiarlo, y el prompt y la semilla también influyen. No se usa nada del sonido
propio de la región.

### Ajustes recomendados {#recommended-settings}

Los mejores resultados visuales con Continue se han observado en **1152×640** y **1344×768**. Configuración probada de los nodos
posteriores a Regions Generator:

| Ajuste | Valor |
| --- | --- |
| Modelo | MiniMax H3 FL2VA |
| LoRA | Ninguno |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

La semilla puede cambiar mucho la fluidez del movimiento, su trayectoria y las transiciones de la región, sobre todo cerca del Last
Frame Anchor: si el movimiento no es fluido, prueba otra semilla con **New Seed**. Son observaciones, no requisitos ni garantías;
también puedes usar resoluciones más bajas.

## Ajustes {#settings}

El **⚙** del nodo abre **Regions Generator Settings**:

- **New regions**: **Default Mode**, **Last Frame Anchor**, **Default Seed** (Random o Fixed) y **Fixed Seed**, que se usan cuando se
  crean los ajustes de una región. Extend pasa a Replace donde la política no admite Extend, y el ancla solo se activa donde la región
  puede tenerla. Las regiones ya ajustadas conservan los suyos, y **New Seed** sigue sacando una semilla aleatoria.
- **Appearance**: el color de los botones iluminados del nodo, **Global** o **Custom**.
  - **Global**: el ajuste **NexusTools Default Color**, seguido en directo.
  - **Custom**: haz clic en la muestra (el selector de color se abre al momento) y elige otro color. Abrir y cerrar el selector sin
    elegir color no cambia nada, y un cambio posterior del ajuste Default Color no llega a un nodo en Custom. **Use global color** devuelve al
    nodo el color del ajuste Default Color, sin cambiar ese ajuste.
- **Node**: **Outputs** (Standard o Advanced).

**Save** aplica los ajustes a este nodo. **Save as default** los convierte además en el punto de partida de cada nuevo Regions
Generator, color de los botones incluido (Global, o el color Custom). **Reset** muestra tus valores por defecto guardados y **Factory
reset** los de fábrica (botones en Global); los dos solo se aplican cuando guardas, y ninguno cambia el ajuste NexusTools Default Color.
Cerrar el panel con **×** deja el nodo como estaba.

![El panel Regions Generator Settings: New regions, Appearance (el color de los botones, Custom) y Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
