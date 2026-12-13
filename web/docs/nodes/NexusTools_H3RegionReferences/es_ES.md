# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

Convierte cada región planificada por [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) en la entrada a partir de la cual MiniMax H3 la genera. Con el `region_context` del Generator, construye el condicionamiento (conditioning) de la región, es decir, lo que sigue el sampler: prompt, primer fotograma, guías, ancla final y referencias; y su latente vacío (el lienzo con el tamaño y la duración correctos).

Colócalo entre Regions Generator y el sampler. Se ejecuta una vez por cada región que hay que generar, solo usa los nodos MiniMax H3 propios de ComfyUI y no tiene panel de ajustes. No hace falta que conectes a mano guías ni tamaños.

![H3 Region Conditioning: las entradas clip, region_context, vae y audio_vae, task y ref_image_size, y las salidas positive y LATENT](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## Conexiones {#connections}

| Socket | Qué es |
| --- | --- |
| `clip` (entrada) | El codificador de texto de H3. |
| `region_context` (entrada) | La salida `region_context` del Regions Generator. |
| `vae` (entrada, opcional) | El VAE de vídeo de H3. Hace falta en cuanto una región tiene imagen: un primer fotograma, una guía de vídeo, un ancla final, una imagen o un vídeo de referencia. |
| `audio_vae` (entrada, opcional) | El VAE de audio de H3. Hace falta en cuanto una región tiene sonido: una guía de audio, un audio o una banda sonora de referencia. |
| `positive` (salida) | El condicionamiento, para la entrada positive del sampler. |
| `LATENT` (salida) | El latente vacío con el tamaño y la duración de la región, para el sampler. |

El tamaño es el de los fotogramas de Load Video y la duración, la que calculó el Regions Generator, así que los clips encajan tal cual en
el [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler).

## task {#task}

Elige la tarea que corresponde al checkpoint H3 que has cargado:

| Valor | Qué construye |
| --- | --- |
| `ref2va` (por defecto) | H3 Reference to Video, con las referencias de la región numeradas como las muestra el Regions Generator. El primer fotograma se añade como guía latente solo en el fotograma 0: el codificador de texto no lo ve, así que no equivale a `fl2va`. Todavía no se ha validado en la GPU. |
| `fl2va` | H3 Image to Video: el codificador de texto ve el primer fotograma, que además se ancla como fotograma clave. No lee ninguna referencia. |

## ref_image_size {#ref-image-size}

Solo con `ref2va`, para las imágenes de referencia: `max` (por defecto) conserva hasta 2048 px en el lado corto (más detalle, pero más
lento y con más VRAM); `match` reduce cada imagen al área en píxeles de la generación.

## Guías y ancla final {#guides-and-end-anchor}

Una guía es una imagen o un sonido originales que H3 debe seguir en un fotograma concreto. Después del condicionamiento, el nodo añade
las guías de vídeo y de audio de la región en `guide_index` y su ancla final en `end_anchor_index`, tal como las planificó el Regions
Generator (Keep, **Last Frame Anchor**, First / Last Frame External). No pases además estas guías a un nodo **Add Guide** colocado
después de este: la imagen quedaría anclada dos veces.

Con **Continue**, los 5 fotogramas anteriores a la región no se añaden como guía: se escriben al principio del latente y se mantienen
intactos mientras H3 genera el resto, así que H3 los continúa en lugar de volver a dibujarlos. Su sonido sigue siendo una guía en el
fotograma 0.

## Mensajes {#messages}

| Mensaje | Qué hacer |
| --- | --- |
| **first_frame needs the vae input** (o `video_guide`, `end_anchor`) | Conecta el VAE de vídeo de H3 a `vae`. |
| **references need task ref2va: H3 fl2va does not read them** | Elige `ref2va` y su checkpoint, o pon en Off las referencias de la región en el Regions Generator. |
| **reference images and videos need the vae input** | Conecta `vae`. |
| **reference audio and soundtracks need the audio_vae input** | Conecta `audio_vae`. |
| **audio_guide needs the audio_vae input** | La región guía la generación con su propio sonido (o, con **Continue**, con el sonido anterior): conecta el VAE de audio de H3 a `audio_vae`. |
| **... and ... both anchor a picture at frame N** | Dos imágenes caen en el mismo fotograma: cambia los ajustes de la región en el Regions Generator. |
