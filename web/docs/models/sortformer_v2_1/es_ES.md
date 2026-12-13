# SortFormer v2.1 (modelo A) {#sortformer-v2-1-model-a}

**Etiqueta:** `SortFormer v2.1` · **Id estable:** `sortformer_v2_1` · **Ranura:** A

NexusTools nunca descarga ni instala nada. Colocas tú mismo el archivo en su sitio y el
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) lo detecta automáticamente.

## Qué hace {#what-it-does}

El modelo A es el SortFormer en streaming de NVIDIA, un modelo entrenado para distinguir hasta cuatro hablantes. Es el modelo
con el que empieza un cargador nuevo.

- Detecta cuándo hablan dos personas a la vez: esa habla solapada se conserva en las pistas de los dos hablantes.
- Con `num_speakers` a 0 en el Speaker, averigua por sí mismo el número de hablantes. Con un valor de 1 a 4, conserva solo
  ese número, los que más hablan; nunca se inventa un hablante que no ha oído para llegar a la cifra.
- Se ejecuta en la GPU con una build de `onnxruntime-gpu` que funcione y, si no, en la CPU: consulta [Dónde se ejecuta](#where-it-runs).

## Archivo necesario {#required-file}

Exactamente un archivo, con exactamente este nombre:

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

Otros archivos de SortFormer (por ejemplo `sortformer.onnx`, o las exportaciones `v2` / `v1`) **no** son
compatibles y se ignoran.

## Dónde colocarlo {#where-to-put-it}

Ubicación por defecto:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

También sirve cualquier carpeta registrada para el tipo de modelo `diarization` en `extra_model_paths.yaml`:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

Con esa entrada, el archivo va en `/path/to/your/models/diarization/`. NexusTools busca el nombre de archivo exacto en cada
carpeta `diarization` registrada; nunca explora carpetas ni abre otros archivos.

## Origen / descarga {#source-download}

- **Página del modelo:** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **Descarga:** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (la conversión ONNX de la comunidad que se indica más abajo; no hace falta iniciar sesión)

NexusTools necesita un archivo ONNX (un formato de modelo portable) con el nombre exacto
`diar_streaming_sortformer_4spk-v2.1.onnx` y **492.242.946 bytes**, la exportación con la que se probó. Ese archivo es una
**conversión de la comunidad** del modelo SortFormer en streaming de NVIDIA, no una publicación de NVIDIA. La tabla indica qué
es cada origen:

| Tipo | Origen | Notas |
| --- | --- | --- |
| **Origen oficial** (el modelo original y su licencia) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | `diar_streaming_sortformer_4spk-v2.1` de NVIDIA, publicado bajo la **NVIDIA Open Model License** (<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>). De aquí proceden el modelo y su licencia. Sus archivos son el checkpoint `.nemo` original (`diar_streaming_sortformer_4spk-v2.1.nemo`), no el archivo ONNX que necesita NexusTools: descarga ese archivo de uno de los orígenes siguientes. |
| **Conversión ONNX de la comunidad** (el archivo con el que se probó NexusTools) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | No lo publica NVIDIA. Ofrece un archivo con el nombre exacto `diar_streaming_sortformer_4spk-v2.1.onnx` y 492.242.946 bytes. |
| **Mirror** (terceros) | <https://huggingface.co/altunenes/modelsfolder> | No lo publica NVIDIA. También ofrece un archivo con el mismo nombre y tamaño. |

Descarga el archivo `.onnx` desde la pestaña Files del repositorio. Que el tamaño coincida no demuestra que sea el archivo
correcto: la primera vez que se usa el modelo, NexusTools comprueba que sus entradas y salidas son las esperadas e indica un
error claro si la exportación es incompatible. Antes de usarlo, lee las condiciones de la licencia en el origen del que lo
descargues.

## Runtime de Python {#python-runtime}

El paquete de Python `onnxruntime`, en **una sola** build. ComfyUI no lo incluye y no figura en el `requirements.txt` de
NexusTools, así que NexusTools no lo instala por ti.

- **GPU NVIDIA:** `onnxruntime-gpu`, compilada para la misma versión principal de CUDA que tu PyTorch (`1.32.0` para CUDA 13;
  `1.26.0` para CUDA 12, aún no probada). En Windows, `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) lo comprueba y lo repara por ti, con
  una copia de seguridad: consulta [Comprobación de ONNX Runtime](#doc/models/downloads).
- **Otros equipos:** `onnxruntime` (CPU), o la build adecuada para tu hardware.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(usa el Python que ejecuta ComfyUI, con ComfyUI cerrado). Nunca instales una segunda build junto a la primera: comparten una
carpeta y se sobrescriben los archivos entre sí.

## Dónde se ejecuta {#where-it-runs}

Con una GPU NVIDIA, NexusTools usa la GPU automáticamente, y si no, la CPU; no hay ningún ajuste. La primera de las `notes`
de `segments_info` del Speaker indica dónde se ejecutó: `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` o `... on CPU`.
Cuando hay una GPU NVIDIA disponible pero SortFormer se ejecutó en la CPU, sigue un aviso con la causa, y el mismo aviso se
escribe en la consola de ComfyUI al cargar el modelo. Aparece otro aviso cuando hay varias builds de ONNX Runtime instaladas.

Cada ejecución de SortFormer escribe además una línea en la consola, aunque se reutilice el modelo ya cargado:

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA` (o `CPU`) es el dispositivo principal de la sesión de ONNX Runtime del modelo. No significa que todas las operaciones
se ejecuten allí: ONNX Runtime deja a propósito algunas pequeñas operaciones de forma e indexación en la CPU y ejecuta el
resto, incluido el cálculo pesado, en la GPU.

## Estado mostrado en el cargador {#status-shown-in-the-loader}

| Estado | Significado |
| --- | --- |
| ✓ Ready | Se encuentra el archivo y `onnxruntime` está disponible. |
| Missing model | El archivo no está en ninguna carpeta `diarization` registrada. |
| Runtime dependency missing | El archivo está, pero el paquete `onnxruntime` no está instalado. |

## Solución de problemas {#troubleshooting}

- **Sigue en "Missing model" después de copiar el archivo:** comprueba el nombre exacto (las mayúsculas importan en
  Linux/macOS) y que el archivo esté directamente en la carpeta `diarization`, no en una subcarpeta. Pulsa **Refresh** en el
  Loader (o vuelve a la pestaña de ComfyUI) para comprobarlo de nuevo.
- **Ready, pero la ejecución da un error sobre las entradas o salidas del modelo:** el archivo no es la exportación de
  SortFormer v2.1 en streaming. Usa el archivo del origen indicado más arriba.
- **`ran on CPU` con una GPU NVIDIA:** el aviso de `notes` indica el motivo. *No CUDA support*: hay instalada una build de
  CPU, OpenVINO o DirectML. *CUDA provider could not start*: la build de `onnxruntime-gpu` es para otra versión de CUDA que
  la de PyTorch. En Windows, ejecuta `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) para comprobarlo y repararlo.
- **Funcionaba en la GPU y, tras instalar un nodo personalizado, pasó a la CPU:** ese nodo instaló otra build de ONNX Runtime
  encima de la tuya. Repáralo como se indica arriba; la lista negra de ComfyUI-Manager puede evitarlo la próxima vez
  (consulta [Descarga e instalación de modelos](#doc/models/downloads)).
- **No pasa nada con la entrada `diarization` de `extra_model_paths.yaml`:** reinicia ComfyUI después de editar ese archivo.
