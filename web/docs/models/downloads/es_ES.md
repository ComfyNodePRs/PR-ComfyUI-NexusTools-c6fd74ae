# Descarga e instalación de modelos {#model-downloads-installation}

Todos los archivos de modelo que puede usar NexusTools, con su enlace de descarga y su ubicación. Descarga cada archivo tú
mismo y colócalo exactamente donde indica su árbol, dentro de tu carpeta de ComfyUI: los nodos nunca descargan ni instalan nada.
En Windows, el [NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows) opcional puede hacerlo por ti.

Solo necesitas los modelos de los nodos que usas: Mel-Band RoFormer y un modelo de diarización para
[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization), Fun-CosyVoice3 para el
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Mel-Band RoFormer {#mel-band-roformer}

**Descarga:** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**Instalación:**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**Descarga:** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**Instalación:**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**Descarga:**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**Instalación:** extrae el archivo comprimido `.tar.bz2` dentro de `diarization/`: crea la carpeta
`sherpa-onnx-pyannote-segmentation-3-0/` con su `model.onnx`. Coloca el otro archivo `.onnx` junto a esa carpeta.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**Descarga:** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**Instalación:**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**Descarga:** nada más. Usa los dos archivos de
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base), instalados como se indica allí: con instalarlos una vez, sirven
para los dos modelos.

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**Descarga:** los cinco archivos (revisión de Hugging Face `29e01c4`, unos 2,4 GB; los demás archivos del modelo no se usan): [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**Instalación:**

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

Conserva los cinco nombres de archivo; `Fun-CosyVoice3-0.5B-2512` es el nombre de carpeta recomendado. Los pasos, los errores y el paquete `onnxruntime` que necesita: [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader).

La carpeta también puede estar en una carpeta `cosyvoice` de `extra_model_paths.yaml` en lugar de `ComfyUI/models/`. Su nombre es cosa tuya: `Fun-CosyVoice3-0.5B` o `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` contienen el mismo modelo cuando tienen estos cinco archivos, y una copia completa del repositorio (unos 9,7 GB) también funciona; solo se leen estos cinco archivos.

## NexusTools Setup & Model Manager (Windows) {#nexustools-setup-model-manager-windows}

Una ventana opcional de Windows que instala, comprueba y elimina estos modelos, comprueba y repara ONNX Runtime para GPU NVIDIA, y
restaura sus copias de seguridad. No cambia nada sin tu confirmación. Todo lo que hace también puede hacerse a mano, como se
indica arriba. La ventana está en inglés: sus botones se citan aquí tal como los muestra.

**Antes de empezar:** NexusTools y sus dependencias de Python (`requirements.txt`) ya deben estar instalados. El Setup no los
instala, ni tampoco `torch` ni `torchaudio`.

**Para iniciarlo:** cierra ComfyUI y haz doble clic en `NexusTools-Setup.bat`, en la carpeta `NexusTools-Setup` de NexusTools
(`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`), allí donde está: no hay nada que copiar ni instalar. Trabaja con
la instalación de ComfyUI que lo contiene, sea cual sea la carpeta actual, y nunca busca otra: la versión portable de Windows
(`python_embeded` junto a la carpeta `ComfyUI`) o una instalación estándar (`ComfyUI\venv` o `ComfyUI\.venv`). Si no encuentra
ninguno de estos entornos de Python, o encuentra varios, explica por qué y no adivina. No necesita derechos de administrador ni
cambia ningún ajuste del sistema. ComfyUI Desktop no es compatible: instala los archivos a mano, lo que siempre sigue siendo posible.

| Sección | Qué muestra y hace |
| --- | --- |
| **Overview** | El estado de la instalación, comprobado al abrir la ventana (solo lectura): ComfyUI y Python, GPU y controlador, PyTorch / CUDA, ONNX Runtime, los modelos, las carpetas de modelos y las copias de seguridad. **Run the diagnostics again** vuelve a comprobar. |
| **Models** | Los grupos de modelos: Mel-Band RoFormer, SortFormer v2.1 (A), Sherpa / ERes2Net Fixed Centroids (B / D, un solo grupo: comparten sus archivos), Nemotron-3 Diarization (C) y Fun-CosyVoice3. Cada uno está *Installed*, *Missing* o *Incomplete*, con su ubicación y su tamaño. Marca grupos y luego **Install selected** o **Remove selected**. |
| **ONNX Runtime** | La [comprobación y la reparación opcional](#onnx-runtime-check-windows) de ONNX Runtime, y la protección en ComfyUI-Manager. |
| **Paths** | Las carpetas de modelos que ComfyUI usa para `audio_separation`, `diarization` y `cosyvoice`, en el orden en que las recorre, y `extra_model_paths.yaml`. |
| **Backups** | Las copias de seguridad de ONNX Runtime, y **Restore…** para una copia válida (ver [Copia de seguridad y reversión](#backup-and-rollback)). |

**Show log** guarda el registro completo de cada comprobación y cada cambio, con la ruta de cada archivo; **Copy all** lo copia.

### Instalar modelos {#installing-models}

- Cada archivo se compara con el archivo admitido por su tamaño exacto y su SHA-256. El `model.onnx` de segmentación de B y D no
  tiene suma de comprobación publicada: solo se indica como presente.
- Cada archivo se descarga de los enlaces de arriba, fijados a una revisión o versión concreta, como `<nombre>.part`, se comprueba
  y luego se renombra. **Cancel** conserva el `.part`: la siguiente instalación lo reanuda.
- Un archivo válido nunca se vuelve a descargar. Un archivo no válido nunca se sustituye: muévelo o bórralo tú antes. Los modelos
  existentes nunca se mueven.
- Fun-CosyVoice3 se comprueba con las propias reglas del Voice Changer Model Loader, así que otro nombre de carpeta (como
  `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`, o una estructura `snapshots/<revisión>/`) también cuenta. Las descargas van a
  `Fun-CosyVoice3-0.5B-2512`.

### Carpetas de modelos externas {#external-model-folders}

Los modelos pueden estar fuera de `ComfyUI\models\`, por ejemplo en otra unidad. ComfyUI los encuentra mediante
`ComfyUI\extra_model_paths.yaml`, y los loaders de NexusTools usan las carpetas `audio_separation`, `diarization` y `cosyvoice`
registradas allí, en el orden de ComfyUI: primero las secciones con `is_default: true`, luego las demás en el orden del archivo, y
luego `ComfyUI\models\`. Se usa la primera carpeta que contiene un archivo. El Setup las comprueba todas antes de ofrecer una descarga.

**Instalación:**

- **Sin `extra_model_paths.yaml`:** los modelos van directamente a `ComfyUI\models\…`, sin preguntar. No se crea ningún archivo.
- **Con `extra_model_paths.yaml`:** una sola ventana ofrece dos opciones, cada una con sus carpetas exactas: **Install in the
  external models directory** (el `base_path` de tu archivo, o las carpetas que ya registra) e **Install in the default ComfyUI
  models directory**. Si hay varias carpetas externas, se ofrece cada una. Una opción que no se puede usar aparece en gris, con el
  motivo. Un archivo ilegible detiene la instalación con su error: los modelos nunca van a otro sitio en silencio.
- **Elegir la carpeta externa** también registra lo que ComfyUI aún no conoce, sin una segunda pregunta: solo los tipos de modelo
  que necesitan los modelos elegidos. Los **Details** muestran antes las líneas exactas, por ejemplo:

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- Los registros existentes se reutilizan y nada se añade dos veces. Las líneas van a una sección `nexustools` (una nueva al final
  del archivo, o la que el Setup creó antes); tus propias secciones nunca se modifican. Solo se crean las carpetas de los tipos de
  modelo necesarios. Elegir la carpeta predeterminada deja el archivo sin cambios.
- Primero se guarda el archivo en `backup\NexusTools\configuration\<fecha-hora>\`. El resto se conserva byte a byte (comentarios,
  formato, codificación, finales de línea), el archivo nuevo se comprueba antes de sustituir al antiguo en un solo paso, y no se
  escribe nada si el archivo cambió mientras tanto.
- Reinicia ComfyUI después: solo lee `extra_model_paths.yaml` al arrancar (pulsar R no basta).

**Eliminación:** la confirmación lista cada archivo con su tamaño y luego lo que ocurre con cada carpeta externa:

- **Queda vacía:** se elimina la carpeta y también su línea en la sección `nexustools` (y la sección misma cuando queda vacía).
- **Quedan otros archivos**, u **otros modelos de NexusTools**: solo se borran los archivos elegidos; la carpeta y su línea se conservan.
- La carpeta base misma, los enlaces y uniones (junctions), y las carpetas registradas en tus propias secciones nunca se eliminan.
  Una carpeta solo se elimina cuando está vacía, nunca con su contenido.

La eliminación es definitiva (sin Papelera de reciclaje). Las carpetas indicadas en la línea de comandos de ComfyUI
(`--extra-model-paths-config`, `--base-directory`) no se ven; en la versión portable, el Setup avisa cuando un script de inicio
las usa.

### Comprobación de ONNX Runtime (Windows) {#onnx-runtime-check-windows}

La sección **ONNX Runtime** usa el Python de tu ComfyUI y prueba, con un modelo integrado diminuto, si ONNX Runtime funciona de
verdad en tu GPU NVIDIA. No se limita a leer la lista de proveedores: esa lista muestra CUDA incluso cuando sus archivos no se
pueden cargar.

- Todo funciona, o no hay GPU NVIDIA: lo indica. ONNX Runtime se deja como está.
- Se encuentra un problema (ONNX Runtime no instalado, una versión solo CPU, OpenVINO o DirectML, varias versiones que se
  sobrescriben, o una versión para otra versión de CUDA): el Setup lo explica, lista los custom nodes que piden otra versión y
  ofrece **Repair ONNX Runtime** (o **Install ONNX Runtime**).
- PyTorch no se puede cargar, o no existe una versión probada para tu versión de CUDA: la comprobación explica por qué y no ofrece
  reparación.

La reparación, solo después de tu confirmación:

1. Te pide que cierres ComfyUI: espera mientras algún programa siga usando este entorno de Python, y vuelve a comprobarlo justo
   antes de quitar o instalar nada. Un ComfyUI iniciado por otro usuario de Windows o como administrador no se puede ver: ciérralo tú.
2. Copia cada archivo de ONNX Runtime y sus datos de paquete en `backup\NexusTools\onnxruntime\<fecha-hora>\`, comprueba cada
   copia con el original (SHA-256) y escribe `ROLLBACK.bat` y `manifest.json` a su lado. Si la copia de seguridad falla, no se
   cambia nada.
3. Quita todas las versiones de ONNX Runtime y luego instala la versión `onnxruntime-gpu` para la versión de CUDA de tu PyTorch
   (tabla de abajo) con `--no-deps`: no se instala, actualiza ni quita ningún otro paquete.
4. Vuelve a ejecutar la prueba de GPU. Si la instalación o la prueba falla, restaura sola el estado anterior y lo comprueba.

Mientras cambia el entorno de Python, la reparación no se puede cancelar y la ventana no se puede cerrar.

| PyTorch | Versión instalada | Estado |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | probada |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | aún no probada en un equipo con CUDA 12; la prueba de GPU y la restauración automática se aplican igualmente |
| otra | ninguna: no se ofrece la reparación | |

La reparación descarga unos 160-230 MB de PyPI. El paquete no está fijado por hash: pip confía en su índice de paquetes.

### Copia de seguridad y reversión {#backup-and-rollback}

Cada reparación tiene su propia carpeta de copia en `backup\NexusTools\onnxruntime\`, dentro de la carpeta de instalación: junto
a `python_embeded` en la versión portable, en la carpeta `ComfyUI` en una instalación estándar. Para volver al estado anterior a
una reparación, cierra ComfyUI y usa **Restore…** en la sección **Backups**: quita el ONNX Runtime actual, devuelve los archivos
guardados y comprueba cada uno con `manifest.json`. Hacer doble clic en `ROLLBACK.bat` en esa carpeta hace lo mismo.

Una restauración se rechaza, sin cambiar nada, cuando ONNX Runtime se modificó después de la reparación (por ejemplo, otro
instalador o un custom node), o cuando la carpeta de copia se copió o se movió a otro lugar u otra instalación: entonces desharía
más que la reparación, o actuaría sobre la instalación equivocada. Sin una carpeta de copia utilizable, una reparación manual es:
cerrar ComfyUI, ejecutar `python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml` y luego
`python -m pip install --no-deps onnxruntime-gpu==<versión de la tabla>`, con el Python que ejecuta ComfyUI.

Las copias hechas por el antiguo descargador de consola siguen en `ComfyUI\models\_nexustools_onnxruntime_backup\`: la sección
**Backups** las muestra, y ni se mueven ni se modifican. Nada borra las copias de seguridad: borra las carpetas que ya no necesites.

### Protección en ComfyUI-Manager (opcional) {#protection-in-comfyui-manager-optional}

Tras una reparación correcta, el Setup puede añadir `onnxruntime`, `onnxruntime-openvino` y `onnxruntime-directml` al
`pip_blacklist.list` de ComfyUI-Manager, en cada carpeta de Manager que encuentre, para que Manager no los vuelva a instalar con
otro custom node. Muestra antes las líneas; las líneas existentes se conservan y solo se añaden las que faltan. Sus límites:

- Solo las instalaciones hechas por ComfyUI-Manager (su ventana y `cm-cli`) leen este archivo. Los comandos `pip` o `uv`
  manuales, el `install.py` de un custom node y otros instaladores lo ignoran.
- La copia dentro de la carpeta de paquetes de Python (`comfyui_manager`) se borra cuando ComfyUI-Manager se actualiza o se
  reinstala: vuelve a abrir el Setup para comprobarlo.
- Un nodo que necesita aceleración OpenVINO o DirectML se ejecuta entonces en la CPU.
- Para deshacerlo, borra esas líneas.

### Límites {#limits}

- Windows 10 (1803 o posterior) y 11, versión portable o instalación estándar. ComfyUI Desktop, Linux y macOS: instala los
  archivos a mano.
- Una directiva de grupo que impone la directiva de ejecución de PowerShell impide que se abra la ventana.

---

También funciona una carpeta `diarization`, `audio_separation` o `cosyvoice` declarada en `extra_model_paths.yaml`; reinicia
ComfyUI después de editar ese archivo. Licencias, paquetes de Python y solución de problemas: [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
