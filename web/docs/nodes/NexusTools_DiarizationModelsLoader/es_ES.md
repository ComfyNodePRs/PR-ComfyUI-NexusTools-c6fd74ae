# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

Elige qué modelo de diarización usa [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) para distinguir a los hablantes (la diarización consiste en averiguar quién habla y cuándo) y te muestra de un vistazo qué modelos están instalados. Conecta su salida `diarization_models` a la entrada `diarization_models` del Speaker.

Nunca descarga ni instala nada, y nunca falla porque falte un modelo: muestra el estado de cada modelo y es el Speaker el que decide al ejecutarse. Un workflow que solo usa **Manual Selection** en el Speaker no necesita este nodo.

![Diarization Models Loader con sus cuatro interruptores de modelo, SortFormer v2.1 activado, todos en Ready, y Refresh](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## Los modelos compatibles {#the-supported-models}

| Ranura | Modelo | Archivos necesarios |
| --- | --- | --- |
| **A** (activado por defecto) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` y `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | los dos archivos de B |

El cargador busca estas rutas relativas exactas en todas las carpetas de modelos registradas para `diarization`:
`ComfyUI/models/diarization/`, o cualquier entrada `diarization:` de `extra_model_paths.yaml`. Nunca se usa ningún otro
archivo. En [Descarga e instalación de modelos](#doc/models/downloads) tienes todos los enlaces de descarga.

## Interruptores {#switches}

El nodo muestra un interruptor y una línea de estado por modelo, y debajo un botón **Refresh**. **Como máximo hay un modelo
activado**: al activar uno se desactivan los demás (es un solo cambio, que se deshace con un solo Undo). Pueden estar todos
desactivados. Un cargador nuevo empieza con A activado.

El modelo que se usa depende solo de los interruptores, nunca de qué modelos estén instalados, y **no hay ningún modelo de
reserva automático**:

- Se ejecuta el modelo activado. Si no está disponible (consulta [Estado](#status) más abajo), la ejecución se detiene con un
  error; no se usa ningún otro modelo en su lugar.
- Todos desactivados: un error, que aparece donde se necesitan los modelos.
- Un workflow que todavía tiene varios modelos activados (guardado antes de que los interruptores fueran exclusivos) también
  se detiene con un error que los nombra: desactívalos todos menos uno.

## Estado {#status}

Bajo cada modelo, el cargador muestra uno de estos estados:

- **✓ Ready**: se encuentran los archivos y los paquetes de Python están disponibles.
- **Missing model**: no se ha encontrado ninguno de los archivos del modelo.
- **Incomplete installation**: se han encontrado algunos archivos del modelo, pero no todos.
- **Runtime dependency missing**: los archivos están, pero falta un paquete de Python que el modelo necesita.

**Ready** significa que los archivos y el paquete están, no que el modelo use la GPU: para SortFormer (A), las notes de
`segments_info` del Speaker indican si se ejecutó en CUDA o en la CPU, y por qué ([SortFormer
v2.1](#doc/models/sortformer_v2_1)).

Mientras dura la comprobación, la línea indica **Checking…** y el botón, **Refreshing…**. **Status unavailable** significa que
la propia comprobación ha fallado: pulsa **Refresh** para volver a intentarlo. Un modelo que no está listo muestra también
**Installation instructions**, un enlace a la página de ese modelo en esta Ayuda.

El estado se lee del disco, así que un archivo que acabas de instalar aparece sin reiniciar ComfyUI. Se vuelve a comprobar
cuando se crea el nodo, cuando se carga un workflow, cuando pulsas **Refresh**, cuando vuelves a la pestaña de ComfyUI y
después de cada Run, haya salido bien o no. **Refresh** nunca cambia tus interruptores A / B / C / D ni modifica tu workflow.

## Instrucciones de instalación {#installation-instructions}

Haz clic en **Installation instructions**, junto a un estado, para abrir esta Ayuda en la página de ese modelo: los archivos
exactos, las carpetas, los orígenes de descarga y los paquetes de Python.

- Modelo A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modelo B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modelo C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modelo D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
