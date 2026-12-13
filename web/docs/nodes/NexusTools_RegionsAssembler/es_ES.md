# Regions Assembler - NexusTools {#regions-assembler-nexustools}

Vuelve a colocar los clips generados por MiniMax H3 en el vídeo seleccionado en [Load Video](#doc/nodes/NexusTools_LoadVideo), cada uno exactamente en el lugar de su región, imagen y sonido, y obtén el vídeo reconstruido con su banda sonora.

Es el último paso de una cadena de [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Todo lo que queda fuera de las regiones se mantiene exactamente como lo da Load Video, y los clips ya generados se reutilizan en lugar de volver a generarse.

![Regions Assembler aún sin conectar: sus entradas, sus salidas y la línea que pide un Regions Generator](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## Conexiones {#connections}

| Socket | Qué es |
| --- | --- |
| `video` (entrada) | La misma salida `video` de Load Video que recibe el Regions Generator. |
| `regions` (entrada) | La salida `regions` del Regions Generator: el plan y los ajustes de cada región. |
| `generated_frames` (entrada, opcional) | Los fotogramas H3 decodificados, un lote por región generada en este Run (la lista de la cadena H3). No se lee si no se genera ninguna región. |
| `generated_audio` (entrada, opcional) | El sonido final de cada región generada, en el mismo orden: directamente del decodificador de audio H3, o después de nodos Normalize, Speaker, Voice Changer o Mixer. |
| `video` (salida) | El vídeo reconstruido, a 24 fps, con su banda sonora reconstruida: para [Save Video](#doc/nodes/NexusTools_SaveVideo). |
| `audio` (salida) | La misma banda sonora reconstruida, para los nodos de audio. |

Una cadena típica: la salida `region_context` del Regions Generator → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) →
el sampler (con la salida `seed` del Generator) → los decodificadores de vídeo y de audio H3 → `generated_frames` y `generated_audio` aquí.

## En el nodo {#on-the-node}

El nodo muestra, en solo lectura, lo que le envía su Regions Generator: **Regions Generator #id**, el número de regiones y la duración del
resultado, y luego una línea por región con su número, sus tiempos en el archivo de origen, su modo (y los segundos que añade Extend),
**Anchor** y **Continue** cuando están activados, sobre una barra que muestra dónde cae la región en el resultado. Pasa el ratón por una
línea para ver el texto completo. Sin ningún Regions Generator conectado, la línea dice **Connect the regions output of a Regions Generator - NexusTools.**

## Clips conservados {#kept-clips}

Cada clip generado para una región se **conserva** en el disco, en la carpeta de usuario de ComfyUI, dentro de `__nexustools_regions`:
una carpeta por clip y un archivo nuevo por generación, sin sobrescribir nunca otro. Los Runs siguientes reutilizan los clips: solo se
vuelven a generar las regiones cuyos ajustes, fotogramas de origen o nodos H3 han cambiado (consulta
[Qué regiones se generan](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)).

- Un Run que no genera ninguna región no ejecuta en absoluto la cadena H3: todo el resultado sale de los clips conservados.
- Un clip nuevo sustituye al que usa su región solo cuando toda la reconstrucción ha salido bien. Un Run que falla no cambia nada.
- **Keep Cache** decide cuánto tiempo se conserva un clip después del último Run que lo usó: 24 horas, **48 horas** (el valor de
  fábrica), 1 semana, 1 mes o Custom (de 1 a 8760 horas). Cada Run que usa un clip, nuevo o reutilizado, reinicia su cuenta atrás.
  Cuando dos Regions Assembler usan el mismo clip con ajustes distintos, gana el plazo más largo.
- Un clip caducado se elimina cuando ComfyUI **arranca**, nunca durante un Run; su región se vuelve a generar en su siguiente Run. Los
  clips conservados antes de esta versión todavía no tienen plazo: el primer arranque les da 48 horas, y luego se eliminan salvo que un
  Run los use.
- Borrar a mano la carpeta `__nexustools_regions`, con ComfyUI detenido, también libera el espacio.

## Ajustes {#settings}

![Ajustes de Regions Assembler: Keep Cache, Current Cache Size, Flush Cache y los botones](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**: el plazo de conservación de este nodo (descrito arriba). **Custom…** muestra un campo en horas (de 1 a 8760).
- **Current Cache Size**: el tamaño y el número de clips conservados por **todos** los Regions Assembler (comparten una carpeta),
  calculados al abrir el panel.
- **Flush Cache…** los elimina todos a la vez, tras una confirmación que indica cuántos son y cuánto ocupan; **Cancel** no cambia nada.
  Se rechaza mientras se ejecuta un workflow. Después, el panel muestra lo que se ha eliminado o lo que no se ha podido eliminar.
- **Reset** muestra el valor por defecto global (*Settings › NexusTools › Regions Assembler › Default Cache Retention*) y **Factory
  reset**, 48 horas; no se guarda nada hasta que pulsas **Save**, que guarda Keep Cache en este nodo. **Save as default** lo convierte
  además en el valor por defecto global, con el que empieza cada Regions Assembler nuevo; los nodos existentes conservan el suyo.

## Cómo se construye el resultado {#how-the-result-is-built}

- Fuera de las regiones, los fotogramas y el sonido son los de Load Video, intactos.
- Cada región toma la imagen y el sonido de su clip, o los del archivo de origen donde la política de Load Video los conserva (**Keep**).
- El sonido del clip empieza en su primer fotograma, así que imagen y sonido nunca se desincronizan. Un fundido cruzado de 10 ms, del
  lado del clip, lo funde con el sonido original.
- El sonido de un clip se remuestrea a la frecuencia de muestreo de Load Video y se adapta a su número de canales. Un archivo de origen
  sin sonido recibe silencio estéreo.
- Todo el resultado se guarda en memoria: una selección larga a un tamaño grande necesita mucha RAM.

## Mensajes {#messages}

| Mensaje | Qué hacer |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | Conecta un `video` y un `regions`. |
| **the video has N frames, the Regions Generator's plan M** | Conecta la misma salida de Load Video al Regions Generator y a este nodo. |
| **N region(s) regenerated (...), M generated_frames received.** (o `generated_audio`) | Conecta los fotogramas y el sonido de la cadena H3, uno por región generada; no filtres sus listas. |
| **region ... has no kept result for these settings** | Haz un Run con la cadena H3 conectada para que se genere la región. |
| **the kept result of region ... is missing** | Su archivo se ha borrado: la región se vuelve a generar en el siguiente Run. |
| **region ...'s clip is WxH, Load Video's selection WxH** | Dale a H3 el ancho y el alto de la selección (H3 Region Conditioning los toma de `region_context`). |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Usa la duración (`length`) que da el Regions Generator; no recortes el clip. |

Cuando H3 claramente no ha terminado un clip nuevo en su **Last Frame Anchor**, aparece una advertencia en la consola de ComfyUI:
comprueba que H3 Region Conditioning recibe `region_context` y que su salida `positive` llega al sampler.
