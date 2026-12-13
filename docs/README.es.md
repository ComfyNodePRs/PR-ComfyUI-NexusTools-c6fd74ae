<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> <strong>Español</strong> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="Logotipo de NexusTools">

# NexusTools

**Edición de audio y vídeo, conversión de voz y diarización para ComfyUI**

Carga, reproduce, mezcla y guarda archivos de audio y vídeo, transforma voces, regenera fragmentos de vídeo con MiniMax H3<br>
y separa una grabación en pistas individuales por hablante. 23 nodos (API V3), con ayuda integrada en ocho idiomas.

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="Licencia: MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="Versión 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="Repositorio de GitHub"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Editor en Comfy Registry: nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="Canal de YouTube"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 Nodos</a> &nbsp;·&nbsp;
<a href="#installation">📥 Instalación</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup y modelos</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ Ajustes</a><br>
<a href="#models">📦 Modelos</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 Workflows</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 Ayuda</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 Historial de cambios</a>
</p>

</div>

---

## Acerca de NexusTools

NexusTools incorpora herramientas interactivas de edición de audio y vídeo a los propios workflows de ComfyUI.

Pensada para la creación de contenidos con IA, la producción audiovisual y la posproducción de audio, esta extensión reúne el tratamiento de archivos multimedia, la diarización de hablantes, la conversión de voz, la mezcla multipista, los efectos de audio y la regeneración de fragmentos concretos de vídeo.

Los nodos de NexusTools van más allá de los simples bloques de procesamiento: ofrecen formas de onda interactivas, líneas de tiempo editables, funciones de previsualización y ajustes específicos. Así puedes trabajar con mayor precisión sin salir de ComfyUI.

Desarrollado con la API V3 de ComfyUI, NexusTools funciona en local e incluye documentación en ocho idiomas con un buscador integrado. Los modelos los instalas tú, manualmente o mediante el Setup & Model Manager opcional para Windows. De este modo mantienes el control de tu entorno.

---

## <a id="all-nodes-at-a-glance"></a>🧩 Todos los nodos de un vistazo

Los 23 nodos se distribuyen en cuatro categorías de la biblioteca. Haz clic en una captura para verla a tamaño completo o en el nombre de un nodo para consultar su documentación. También puedes acceder a todas las páginas desde la [Ayuda de NexusTools](#nexustools-help) integrada en ComfyUI.

### Audio

| Captura | Nodo | Qué hace |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/es_ES.md) | Carga un archivo de audio o la señal AUDIO de otro nodo, visualiza su forma de onda y escúchala. Delimita los fragmentos que quieras conservar mediante regiones (FULL, TRIM o MERGE), sin modificar ni remuestrear el sonido. |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/es_ES.md) | Escucha el audio en cualquier punto del workflow, con su forma de onda y duración, sin necesidad de guardar un archivo. Delimita los fragmentos mediante regiones o pausa la ejecución para comprobar el resultado. |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/es_ES.md) | Exporta audio mono o estéreo en WAV, FLAC, MP3 u Opus, completo o limitado a las regiones seleccionadas. Cada archivo se numera automáticamente y nunca se sobrescribe uno existente. |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/es_ES.md) | Mezcla hasta diez pistas en estéreo como en una mesa de mezclas: nivel, panorámica, mute y solo, regiones, ecualizador gráfico, cadenas de efectos, presets, medidores y función Pause. Escucha la mezcla en directo antes de ejecutar el workflow. |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/es_ES.md) | Importa un preset desde texto JSON en Mixer o Voice Changer, o guarda sus ajustes actuales en un archivo de preset. |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/es_ES.md) | Crea una cadena de efectos de audio (compresor, limitador, eliminación de sonidos oclusivos, etc.) para una pista o el master de Mixer, o para una sección de Voice Changer. |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/es_ES.md) | Controla durante la reproducción el nivel de una pista de Mixer, una sección de Voice Changer o un master mediante un vúmetro analógico clásico. |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/es_ES.md) | Aplica el timbre de una voz a otra, procurando conservar las palabras, el ritmo y las pausas de la grabación original. El procesamiento se realiza en local con Fun-CosyVoice3; el resultado depende de las grabaciones utilizadas. |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/es_ES.md) | Carga Fun-CosyVoice3-0.5B-2512 para Voice Changer. Comprueba el tamaño y el hash SHA-256 de sus cinco archivos antes de utilizarlos e indica el motivo si no puede cargar el modelo. |

### Vídeo

| Captura | Nodo | Qué hace |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/es_ES.md) | Importa un vídeo, reprodúcelo en el nodo y envía la imagen (VIDEO) y el sonido (AUDIO) al resto del workflow. Ajusta la frecuencia de fotogramas, la duración y las dimensiones, invierte la imagen y marca los fragmentos que quieras conservar o regenerar. |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/es_ES.md) | Exporta fotogramas o una señal VIDEO con sonido en MP4 o MKV (H.264 / H.265), con reproducción dentro del nodo. Guarda solo las regiones seleccionadas o pausa el workflow para revisar el vídeo antes de exportarlo. |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/es_ES.md) | Extrae fotogramas del vídeo original en PNG a máxima calidad: primero, último, posición de reproducción, intervalo o todos los fotogramas, del vídeo completo o de sus regiones. Extract actúa de inmediato, sin ejecutar el workflow. |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/es_ES.md) | Compara dos vídeos en un mismo reproductor sincronizado: dos renderizados, dos ajustes o dos tomas. Envía después el vídeo elegido, completo, a los nodos siguientes. |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/es_ES.md) (Beta) | Regenera con MiniMax H3 la imagen y el sonido de los fragmentos de vídeo que selecciones. Conserva la duración original de cada fragmento o sustitúyelo por otro más largo, incluso más allá del final del vídeo. |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/es_ES.md) | Prepara para cada región definida con Regions Generator el condicionamiento y el latente vacío que necesita MiniMax H3, sin conectar manualmente las guías ni ajustar sus dimensiones. |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/es_ES.md) | Reintegra los clips generados en su posición exacta dentro del vídeo, con imagen y sonido. Reutiliza los clips ya generados en lugar de volver a calcularlos. |

### Diarización

| Captura | Nodo | Qué hace |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/es_ES.md) | Carga Mel-Band RoFormer, el modelo que Speaker Diarization utiliza en primer lugar para aislar las voces de la música y otros sonidos. |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/es_ES.md) | Identifica de un vistazo cuáles de los cuatro modelos de diarización compatibles están instalados y activa uno de ellos, o ninguno. La ausencia de un modelo no provoca un error; el nodo muestra su estado. |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/es_ES.md) | Distribuye una grabación en hasta cuatro pistas, una por hablante, además de `vocals` y `non_vocals`. Edita el resultado sobre una forma de onda interactiva o selecciona manualmente los fragmentos con Manual Selection, sin modelo de diarización. Incluye Pause, Continue y Regenerate. |

### Herramientas

| Captura | Nodo | Qué hace |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/es_ES.md) | Define una posición inicial en segundos mediante botones, un deslizador o un campo numérico para Load Audio, Load Video o cualquier entrada FLOAT. |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/es_ES.md) | Define del mismo modo la duración en segundos que deben conservar Load Audio o Load Video. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/es_ES.md) | Devuelve TRUE o FALSE según estén activos o no los grupos seleccionados, para vincular el comportamiento de una parte del workflow al estado de un grupo. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/es_ES.md) | Transmite `input_A` cuando los grupos seleccionados están activos e `input_B` en caso contrario. Así puedes alternar entre dos imágenes, modelos o textos activando o desactivando un grupo. |

También en Herramientas: [**Clear Results**](#clear-results), una utilidad de un solo botón que nunca se ejecuta con el workflow (ver más abajo).

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools**, disponible en la biblioteca bajo *NexusTools > Utils*, es una herramienta auxiliar, no un nodo de procesamiento. No tiene entradas ni salidas y nunca se ejecuta con el workflow; por eso no se incluye en el total de 23 nodos. Colócalo donde quieras y pulsa **CLEAR ALL RESULTS** para borrar los resultados visibles de todos los nodos NexusTools del workflow actual, incluidos los subgrafos. La próxima ejecución vuelve a calcular la diarización, la conversión de voz o la mezcla. Así puedes empezar de nuevo sin alterar los ajustes.

Se conservan las conexiones, los valores de los widgets, las fuentes, las regiones, las ediciones, los presets, los ajustes de los nodos, los modelos cargados y los archivos guardados. No se añade ninguna ejecución a la cola: debes iniciar el workflow tú mismo. La operación se rechaza si hay un workflow en ejecución o en la cola, o si el mismo workflow está abierto en otra pestaña. Más información: [Clear Results](../web/docs/nodes/NexusTools_ClearResults/es_ES.md).

---

## <a id="installation"></a>📥 Instalación

Los nodos NexusTools **nunca descargan ni instalan modelos o paquetes por su cuenta**. Instala primero NexusTools y sus dependencias de Python, como se indica a continuación. Después instala los modelos manualmente (consulta [Modelos](#models)) o, en Windows, con el programa opcional [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows).

### ComfyUI Manager / Comfy Registry (recomendado)

Busca **NexusTools** en **ComfyUI Manager** (identificador del Registry: `comfyui-nexustools`, editor: `nexusfred`), instala la extensión y reinicia ComfyUI. También puedes utilizar Comfy CLI: `comfy node install comfyui-nexustools`. Comprueba después [torchaudio](#torchaudio-required) y, si usas los modelos de diarización A o D o Voice Changer, [ONNX Runtime](#onnx-runtime-optional). Ninguno de estos dos paquetes figura en `requirements.txt`.

### <a id="manual-installation"></a>Instalación manual

1. Clona el repositorio en `ComfyUI/custom_nodes/`:

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Instala las dependencias de Python (obligatorio).**

   > **Copiar o clonar la carpeta de NexusTools no instala las dependencias de Python.** Ejecuta una vez el comando correspondiente a tu instalación de ComfyUI con el intérprete de Python que utiliza ComfyUI, no con otro Python de tu sistema.

   **Instalación estándar de ComfyUI.** Desde la carpeta raíz de ComfyUI, con el entorno de Python de ComfyUI activo
   (activa antes su venv o su entorno conda):

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Instalación Windows Portable.** Desde la carpeta que contiene `python_embeded` y `ComfyUI`:

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt` instala `sherpa-onnx==1.13.8`, `librosa` y `rotary-embedding-torch`. Nunca instala ni cambia `torch`.

3. **Reinicia ComfyUI** después de instalar las dependencias. Los nodos están en la biblioteca de nodos, en **NexusTools**.

NexusTools utiliza la API V3 de ComfyUI (`comfy_api.latest`), por lo que requiere una versión reciente de ComfyUI.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

Esta herramienta opcional para Windows permite instalar, comprobar y eliminar los modelos de NexusTools, diagnosticar y reparar ONNX Runtime para GPU NVIDIA y restaurar las copias de seguridad correspondientes. No realiza ningún cambio sin tu confirmación. También puedes efectuar todas estas operaciones manualmente, siguiendo las instrucciones de este README.

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager: la sección Overview"></a>

<p align="center"><sub>Ilustración de la interfaz con valores de demostración. La sección Overview muestra el estado de tu propia instalación.</sub></p>

**Antes de empezar:** NexusTools y sus dependencias de Python ya deben estar instalados ([Instalación manual](#manual-installation),
paso 2, o ComfyUI Manager). El Setup no instala `requirements.txt`, ni `torch` ni `torchaudio`.

**Para iniciarlo:** cierra ComfyUI y haz doble clic en

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

Ejecuta el archivo en su ubicación original, sin copiar ni instalar nada. Sea cual sea el directorio de trabajo, el programa actúa exclusivamente sobre la instalación de ComfyUI en la que se encuentra: versión portátil de Windows (`python_embeded` junto a `ComfyUI`) o instalación estándar (`ComfyUI\venv` o `ComfyUI\.venv`). No requiere privilegios de administrador ni modifica ajustes del sistema. Si no encuentra ningún entorno Python, o encuentra varios, explica el problema y no elige uno arbitrariamente.

La interfaz consta de cinco secciones:

| Sección | Qué muestra y hace |
| --- | --- |
| **Overview** | Diagnóstico de la instalación al abrir la ventana, en modo de solo lectura: ComfyUI y Python, GPU y controlador, PyTorch / CUDA, ONNX Runtime, modelos, carpetas de modelos y copias de seguridad. |
| **Models** | Grupos de modelos (Mel-Band RoFormer, modelos de diarización A, B / D, C y Fun-CosyVoice3), con su estado *Installed*, *Missing* o *Incomplete*, ubicación y tamaño. Selecciona los grupos y pulsa **Install selected** o **Remove selected**. |
| **ONNX Runtime** | Comprueba con un pequeño modelo integrado si ONNX Runtime se ejecuta realmente en tu GPU NVIDIA, muestra las distribuciones instaladas y ofrece una reparación cuando es necesario. |
| **Paths** | Carpetas que utiliza ComfyUI para `audio_separation`, `diarization` y `cosyvoice`, en su orden de búsqueda, y el archivo `extra_model_paths.yaml`. |
| **Backups** | Copias de seguridad de ONNX Runtime creadas antes de cada reparación. **Restore…** permite restaurar una copia válida. |

**Show log** abre el registro detallado de las comprobaciones y los cambios. **Copy all** lo copia al portapapeles.

**Instalación de modelos.** Cada archivo se descarga desde su fuente original (los mismos enlaces de [Modelos](#models)) con el nombre provisional `<name>.part`. Se comprueba su tamaño exacto y, cuando la fuente lo publica, su hash SHA-256 antes de asignarle el nombre definitivo. Si pulsas **Cancel**, se conserva el archivo `.part` y la próxima instalación reanuda la descarga. Los archivos válidos no vuelven a descargarse, los archivos no válidos no se sobrescriben y los modelos existentes no se mueven. B y D comparten los dos archivos, por lo que constituyen un único grupo de descarga.

**Carpetas de modelos externas (`extra_model_paths.yaml`).**

- Si no existe `extra_model_paths.yaml`, la instalación comienza directamente en `ComfyUI\models\…`, sin preguntar ni crear un archivo YAML.
- Si existe, un único diálogo muestra las carpetas de destino exactas para **Install in the external models directory** (`base_path` del archivo o carpetas ya registradas) y **Install in the default ComfyUI models directory**. Si hay varias ubicaciones externas, se ofrecen por separado. Las opciones no disponibles aparecen deshabilitadas con una explicación. Si el YAML no se puede leer, la instalación se detiene y muestra el error. Nunca se cambia el destino sin avisar.
- Al elegir una ubicación externa también se registran las rutas que falten, únicamente para los tipos de modelo necesarios (`audio_separation`, `diarization`, `cosyvoice`), en una sección `nexustools`. Las líneas se muestran antes de confirmar. Las rutas existentes se reutilizan, sin duplicados ni cambios en tus propias secciones. Se crea primero una copia de seguridad del archivo, se conservan los comentarios, el formato y los finales de línea, y se valida el nuevo archivo antes de sustituir al anterior. Reinicia ComfyUI después: solo lee este archivo al iniciarse.

**Eliminación de modelos.** El diálogo de confirmación muestra todos los archivos, sus tamaños y qué ocurrirá con las carpetas externas. Si una carpeta queda vacía, se elimina junto con su entrada en `extra_model_paths.yaml`; la sección `nexustools` también desaparece si queda vacía. Si contiene otros archivos u otros modelos de NexusTools, se conservan tanto la carpeta como su entrada. No se eliminan nunca la carpeta base, los enlaces ni las carpetas registradas en tus propias secciones. Los archivos se eliminan definitivamente, sin pasar por la papelera.

**Reparación de ONNX Runtime.** Cuando se detecta un problema (ONNX Runtime ausente, una distribución para CPU, OpenVINO o DirectML, varias distribuciones que sobrescriben sus archivos entre sí, o una versión incompatible de CUDA), **Repair ONNX Runtime** explica la causa. Con ComfyUI cerrado, crea una copia de todos los archivos de ONNX Runtime y verifica su SHA-256, desinstala las distribuciones existentes, instala `onnxruntime-gpu` en la versión compatible con el CUDA de PyTorch (consulta [la tabla](#onnx-runtime-on-nvidia-gpus)) con `--no-deps` y repite la prueba de GPU. Si falla la instalación o la prueba, restaura automáticamente el estado anterior. No se puede cancelar el proceso ni cerrar la ventana mientras se modifica el entorno Python. La descarga desde PyPI ocupa aproximadamente entre 160 y 230 MB.

**Copias de seguridad.** Cada reparación dispone de una carpeta propia en `backup\NexusTools\onnxruntime\` (junto a `python_embeded` en la versión portátil o dentro de `ComfyUI` en una instalación estándar), con `ROLLBACK.bat` y `manifest.json`. **Restore…**, en **Backups**, restaura los archivos guardados y verifica cada uno de ellos. La restauración se rechaza si ONNX Runtime ha cambiado desde la reparación o si la carpeta de copia se ha movido o copiado. Las copias de `extra_model_paths.yaml` se encuentran en `backup\NexusTools\configuration\`. No se eliminan automáticamente; borra tú las que ya no necesites.

**Protección mediante ComfyUI-Manager (opcional).** Tras una reparación satisfactoria, Setup puede añadir `onnxruntime`, `onnxruntime-openvino` y `onnxruntime-directml` a la lista de exclusión `pip_blacklist.list` de ComfyUI-Manager, para evitar que el gestor los reinstale junto con otro nodo personalizado. Esta protección tiene algunas limitaciones:

- Solo las instalaciones efectuadas por ComfyUI-Manager (su interfaz y `cm-cli`) consultan este archivo. Los comandos manuales `pip` o `uv`, los scripts `install.py` de los nodos personalizados y otros instaladores no lo tienen en cuenta.
- La copia situada en la carpeta del paquete Python (`comfyui_manager`) se elimina al actualizar o reinstalar ComfyUI-Manager. Vuelve a abrir Setup para comprobar la protección.
- Un nodo que necesite aceleración mediante OpenVINO o DirectML se ejecutará entonces en la CPU.
- Para desactivar la protección, elimina esas líneas.

**Límites.**

- Windows 10 (versión 1803 o posterior) y Windows 11, en versión portátil o instalación estándar. ComfyUI Desktop, Linux y macOS no son compatibles: instala los modelos manualmente.
- No se detectan las carpetas de modelos indicadas en los argumentos de inicio de ComfyUI (`--extra-model-paths-config`, `--base-directory`).
- No se ha publicado una suma de comprobación para el modelo de segmentación `model.onnx` de B y D, por lo que no se verifica su hash. El paquete wheel `onnxruntime-gpu` tampoco tiene un hash fijado; pip confía en su índice de paquetes.
- La detección de ComfyUI en ejecución no identifica instancias iniciadas por otro usuario de Windows o con privilegios de administrador. Ciérralas manualmente.
- Si una directiva de grupo impone la política de ejecución de PowerShell, la ventana no podrá abrirse.

Detalles paso a paso: [Descarga e instalación de modelos](../web/docs/models/downloads/es_ES.md).

### <a id="torchaudio-required"></a>torchaudio (obligatorio)

NexusTools necesita **una versión de `torchaudio` compilada para la misma versión de `torch` y el mismo acelerador (CUDA, ROCm, XPU, CPU)**. Las instalaciones oficiales de ComfyUI (portátil de Windows, ComfyUI Desktop y comandos de instalación de su README) ya lo incluyen. Sin embargo, las versiones recientes han dejado de incluirlo en su propio `requirements.txt`, de modo que puede faltar en entornos creados manualmente. En ese caso ComfyUI muestra `No module named 'torchaudio'` y no aparece ningún nodo NexusTools.

Compruébalo con el Python de ComfyUI:

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

Si falta `torchaudio`, instala **únicamente** `torchaudio` en la versión correspondiente a `torch`, desde el mismo índice de PyTorch que utilizaste para instalar `torch`. La opción `--no-deps` impide que pip modifique `torch`. Ejemplo para `torch 2.11.0+cu130`:

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

Sustituye `2.11.0` por la versión de `torch` que tienes instalada (sin el sufijo `+...`) y `cu130` por el identificador de tu acelerador (`cu128`, `rocm7.2`, `xpu`, `cpu`, etc.; consulta el README de ComfyUI para tu GPU). **No ejecutes** simplemente `pip install torchaudio`: podría sustituir tu versión de `torch` para GPU. Por eso `torchaudio` no se incluye deliberadamente en `requirements.txt` de NexusTools.

### <a id="onnx-runtime-optional"></a>ONNX Runtime (opcional)

Los modelos de diarización **A** (SortFormer v2.1) y **D** (ERes2Net Fixed Centroids) y **Voice Changer** necesitan el paquete Python `onnxruntime`, en **una única** distribución adecuada para tu equipo (`onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, etc.). Estas distribuciones son incompatibles entre sí y pip no puede detectar si ya hay una instalada. Por este motivo ONNX Runtime se ha excluido deliberadamente de `requirements.txt`; instala tú la distribución que necesites. Sin ella, NexusTools se carga igualmente, pero Diarization Models Loader indica *Runtime dependency missing* y Voice Changer Model Loader identifica el paquete que falta.

| Función | Paquetes de Python |
| --- | --- |
| Todos los nodos | `torch`, `torchaudio` (ver arriba) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch` (en `requirements.txt`) |
| Modelo de diarización A | `onnxruntime`; `onnxruntime-gpu` para usar una GPU NVIDIA, consulta [más abajo](#onnx-runtime-on-nvidia-gpus) |
| Modelo de diarización B | `sherpa-onnx==1.13.8` (en `requirements.txt`) |
| Modelo de diarización C | nada más |
| Modelo de diarización D | `sherpa-onnx==1.13.8` y `onnxruntime` |
| Voice Changer | `onnxruntime` (para dos pequeñas partes de su modelo) |

Si falta `librosa` o `rotary-embedding-torch`, la extensión se carga igualmente y Load Separation Model indica el paquete que falta
al ejecutarse.

### <a id="onnx-runtime-on-nvidia-gpus"></a>ONNX Runtime en GPU NVIDIA

SortFormer (modelo A) solo se ejecuta en GPU si `onnxruntime-gpu` está compilado para la misma versión principal de CUDA que PyTorch y es la **única** distribución instalada. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` y `onnxruntime-directml` comparten una carpeta: al instalar una segunda distribución se sobrescriben archivos de la primera, normalmente en favor de la variante para CPU. Algunos nodos de terceros incluyen `onnxruntime` u `onnxruntime-openvino` en su `requirements.txt`, por lo que al instalarlos o actualizarlos puede reaparecer el conflicto.

| PyTorch | onnxruntime-gpu | Estado |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | probada |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, la última versión para CUDA 12) | aún no probada en un equipo con CUDA 12 |
| AMD, Intel, Apple o CPU | deja tu versión como está | SortFormer se ejecuta en la CPU |

Para saber dónde se ha ejecutado SortFormer, consulta las `notes` de la salida `segments_info` de Speaker Diarization. La primera indica `sortformer_v2_1 ran on CUDA` o `... on CPU`. Si había una GPU NVIDIA disponible pero no se ha utilizado, aparece un aviso que explica el motivo. El mismo aviso se registra una vez en la consola de ComfyUI al cargar el modelo; cada ejecución de SortFormer también genera una línea, por ejemplo `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`. `CUDA` identifica el dispositivo principal de la sesión de ONNX Runtime, pero no garantiza que todas las operaciones se realicen en él: algunas operaciones pequeñas sobre las dimensiones de los tensores permanecen en la CPU por diseño.

En Windows, la sección **ONNX Runtime** de [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) realiza estas comprobaciones y ofrece una reparación con copia de seguridad y restauración. Solo instala `onnxruntime-gpu` y puede añadir las demás distribuciones a `pip_blacklist.list` de ComfyUI-Manager, que únicamente se tiene en cuenta en las instalaciones realizadas por el gestor.

### Problema conocido: «Windows fatal exception: access violation» al cargar el primer modelo (DynamicVRAM)

En algunos arranques de Windows, ComfyUI puede cerrarse inesperadamente con `Windows fatal exception: access violation` la primera vez que se carga un modelo en la GPU. Con NexusTools suele manifestarse cuando Speaker Diarization carga Mel-Band RoFormer («Requested to load MelBandRoformer»), porque a menudo es la primera carga en GPU de la sesión.

No es un fallo de NexusTools. El problema procede de comfy-aimdo, la biblioteca que utiliza DynamicVRAM en ComfyUI. En algunos arranques, sus hooks de CUDA para Windows se inicializan en un estado incorrecto ([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75); corrección propuesta en [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). Puede afectar a cualquier modelo, no solo a NexusTools, y no ocurre en todos los arranques. Hasta que se publique una versión de comfy-aimdo con la corrección:

- Reiniciar el ordenador puede evitarlo, porque el problema depende de cómo está organizada la memoria cuando arranca ComfyUI.
- Si sigue ocurriendo, inicia ComfyUI con `--disable-dynamic-vram`. NexusTools funciona igual con DynamicVRAM activado o desactivado.
- Actualiza ComfyUI cuando haya disponible una versión con la corrección de comfy-aimdo.

---

## Pin / Unpin

NexusTools añade un botón **Pin** / **Unpin** a la barra de herramientas que aparece sobre una selección en ComfyUI. Permite fijar o liberar con un solo clic los nodos y grupos seleccionados. Resulta especialmente útil con los grupos, para los que normalmente hay que hacer clic con el botón derecho y elegir **Edit Group** y **Pin**. En las versiones recientes de ComfyUI con Nodes 2.0, Pin ni siquiera aparece en el menú contextual de los grupos.

| Pin (ningún elemento seleccionado está anclado) | Unpin (todos los elementos seleccionados están anclados) |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="La barra de herramientas de selección con el botón Pin, el segundo empezando por la derecha"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="La barra de herramientas de selección con el botón Unpin, el segundo empezando por la derecha"> |

- El botón invoca el comando nativo **Pin/Unpin Selected Items** de ComfyUI. El estado de fijación se guarda en el workflow igual que con la función original y se aplica a todos los nodos y grupos, sean o no de NexusTools.
- Un grupo fijado no se puede mover ni redimensionar. Un nodo fijado tampoco se puede mover, redimensionar ni contraer, y muestra un icono de chincheta. Sigue funcionando con normalidad y mantiene su posición aunque se mueva su grupo.
- Si la selección combina elementos fijados y sin fijar, no aparece ninguno de los dos botones. Los reroutes y los demás elementos no se modifican.
- Para ocultar el botón, selecciona **Disabled** en *Settings > NexusTools > Canvas > Pin / Unpin*. Los elementos que ya estén fijados seguirán estándolo.

Detalles: [Pin](../web/docs/guides/pin/es_ES.md) y [Unpin](../web/docs/guides/unpin/es_ES.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ Ajustes de ComfyUI: NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="La sección NexusTools de la ventana Settings de ComfyUI"></a>

Los ajustes generales de NexusTools se encuentran en **Settings** de ComfyUI (el engranaje de la esquina inferior izquierda), dentro de **🛠️ NexusTools**. Se guardan en tu perfil de usuario y se aplican a todos los workflows, sin almacenarse en ellos. Los cambios se guardan al instante y, salvo indicación contraria, se aplican de inmediato. Los ajustes individuales de cada nodo se encuentran en su panel **⚙** y se guardan con él en el workflow. *Save as default* permite utilizarlos como valores iniciales para los nuevos nodos del mismo tipo.

**Drag & Drop: acción predeterminada para imágenes, vídeos y archivos de audio.** Para cada tipo de archivo puedes elegir qué nodo se crea al soltarlo en una zona vacía del lienzo. *Original behavior*, la opción predeterminada, conserva el comportamiento nativo de ComfyUI. Las opciones se enumeran en el mismo orden que en la interfaz:

| Medio | Paquete de nodos | Nodo |
| --- | --- | --- |
| Imagen | — | *Original behavior* (por defecto) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| Vídeo | — | *Original behavior* (por defecto) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| Audio | — | *Original behavior* (por defecto) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

Cuando se elige un nodo de carga, se crea un nodo por cada archivo que se suelta en el lienzo, aunque el archivo contenga un workflow. Mantén pulsada la tecla <kbd>Ctrl</kbd> al soltar **un solo** archivo si quieres abrir su workflow. Si no tienes instalado el nodo de carga seleccionado, se utiliza el de ComfyUI.

**Colores de los nodos (Appearance).** **NexusTools Node Header Color** (por defecto `0098fd`) y **NexusTools Node Body Color** (`1c324d`) definen los colores del encabezado y el cuerpo de los nodos NexusTools, respetando los colores asignados individualmente. **NexusTools Default Color** (`0098fd`) establece el color de acento de los elementos comunes de la interfaz (botones y deslizadores de los paneles de ajustes, iconos **⚙** y **?** de la barra de selección). **Pause Color** y **Pass Color** definen los colores de todos los controles Pause y Pass. **Reset Colors to Factory Defaults…** restablece exclusivamente estos cinco colores. Al pulsar un color se abre el selector de NexusTools, con ajuste de tono y matiz, campo HEX, 48 colores predefinidos y colores personalizados guardados.

Los demás ajustes:

| Grupo | Ajustes |
| --- | --- |
| General | **Default Help Language** (ocho idiomas) |
| Notifications | Cómo te avisa un nodo que espera en su **Pause**: **Beep** (con varios sonidos a elegir, o uno propio) o **Beep Visual** (un contorno parpadeante o fijo, o una alerta centrada) |
| Load Audio | **Waveform Color** de Load / Preview / Save Audio, y el **Default Output Mode** de un Load Audio nuevo (Standard o Advanced) |
| Audio | **Mixer Sample Rate**: 44.1, 48 (por defecto) o 96 kHz |
| Canvas | Botón **Pin / Unpin**: Enabled (por defecto) o Disabled |
| Video Frame Extractor | **Default Output Directory** (por defecto `Output`) |
| Regions Assembler | **Default Cache Retention** de un nodo nuevo (24 h, 48 h, 1 semana, 1 mes o un número de horas personalizado) |
| Node Defaults | **Export…**, **Import…** y **Reset…** de los valores por defecto con los que empiezan los nodos nuevos |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…** (no cambia los workflows, los nodos existentes, los sonidos ni los presets de FX) |

Cada ajuste, sus valores y su valor por defecto: [Ajustes de NexusTools](../web/docs/guides/settings/es_ES.md).

<br clear="right">

---

## <a id="models"></a>📦 Modelos

Instala solo los modelos que necesiten los nodos que utilizas. Descarga los archivos y colócalos en las ubicaciones exactas indicadas o, en Windows, utiliza [Setup & Model Manager](#nexustools-setup-and-model-manager-windows). Los nodos nunca descargan modelos por sí solos. También sirven las carpetas registradas para el tipo de modelo correspondiente en `extra_model_paths.yaml`. Reinicia ComfyUI después de modificar el archivo. Instrucciones detalladas: [Descarga e instalación de modelos](../web/docs/models/downloads/es_ES.md).

### Separación de audio: Mel-Band RoFormer

Necesario para **Speaker Diarization**, a través de **Load Separation Model**.

| Archivo | Tamaño | Carpeta | Descarga | Documentación |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456,5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/es_ES.md) |

Una versión `.safetensors` del modelo original ([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), licencia MIT).

### Diarización de hablantes: cuatro configuraciones

**Speaker Diarization** utiliza estos modelos mediante **Diarization Models Loader**. Instala uno o varios y activa en el nodo de carga el que necesites. Si el workflow solo utiliza **Manual Selection**, no hace falta ninguno. El nodo busca los nombres exactos que se indican a continuación en `ComfyUI/models/diarization/` e ignora los demás archivos.

| Ranura | Modelo | Archivos (en `ComfyUI/models/diarization/`) | Tamaño | Entorno de ejecución | Documentación y licencia |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([descarga](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492,2 MB | `onnxruntime` | [Página del modelo A](../web/docs/models/sortformer_v2_1/es_ES.md): una conversión ONNX hecha por la comunidad del [modelo de NVIDIA](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1) (NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, del [archivo comprimido](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2) una vez extraído (7,0 MB)<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([descarga](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7,0 MB + 39,6 MB | `sherpa-onnx==1.13.8` | [Página del modelo B](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/es_ES.md): versiones publicadas de sherpa-onnx (Apache-2.0); pesos de segmentación MIT (CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([descarga](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198,7 MB | solo `torch` / `torchaudio` | [Página del modelo C](../web/docs/models/nemotron3_diarization/es_ES.md): [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | los dos archivos de **B**, no hay nada más que descargar | — | `sherpa-onnx==1.13.8` y `onnxruntime` | [Página del modelo D](../web/docs/models/eres2net_fixed_centroid/es_ES.md): solo con un número de hablantes explícito, sin habla superpuesta |

El tamaño indicado para el modelo de segmentación de B es el del archivo comprimido `.tar.bz2`.

### Conversión de voz: Fun-CosyVoice3-0.5B-2512

**Voice Changer** utiliza este modelo a través de **Voice Changer Model Loader**. Solo necesita cinco archivos de [FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) (revisión de Hugging Face `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, unos 2,4 GB en total). Antes de cargarlos se comprueban el tamaño y el SHA-256 de cada uno. Colócalos en `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` (nombre de carpeta recomendado) o en una carpeta registrada como `cosyvoice` en `extra_model_paths.yaml`. Los cinco archivos también pueden encontrarse juntos en una subcarpeta (`snapshots/<revision>/`).

| Archivo | Tamaño | Descarga |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

El nombre de la carpeta no determina la identidad del modelo, pero se guarda en el workflow. Al abrir un workflow procedente de otro equipo que utilice un nombre de carpeta distinto, el nodo de carga muestra un aviso hasta que selecciones tu carpeta. Consulta [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/es_ES.md) para conocer los pasos de instalación, los errores y la dependencia `onnxruntime`. Antes de utilizar el modelo, lee su licencia en la ficha del modelo (model card).

Los tamaños exactos en bytes y las sumas de comprobación están en la página de Ayuda de cada modelo. NexusTools no distribuye ningún peso de modelo.

En Windows, [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) permite instalar, comprobar y eliminar todos estos modelos desde las mismas fuentes, utilizando para cada uno una revisión o versión concreta.

---

## <a id="example-workflows"></a>🔀 Workflows de ejemplo

NexusTools incluye seis workflows de ejemplo, en el menú **Templates** de ComfyUI (y en la carpeta [`workflows/`](../workflows/)).

| Workflow | Qué muestra | Modelos | Otros paquetes de nodos |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Seleccionar un fragmento de audio con Start / Duration Seconds y exportarlo con Save Audio (FULL, TRIM, MERGE). | ninguno | ComfyUI-Pixaroma (nota) |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | Recortar y guardar un clip de vídeo con las funciones Pause / Continue de Save Video. | ninguno | ComfyUI-Pixaroma (nota) |
| [Mixer](../workflows/nexustools_mixer.json) | Mezclar dos pistas, aplicar De-plosive con FX Loader, utilizar presets de pista y master y exportar con Save Audio. | ninguno | ComfyUI-Pixaroma (nota) |
| [Speaker](../workflows/nexustools_speaker.json) | Aislar las voces y distribuir una grabación en una pista por hablante. | Mel-Band RoFormer + modelo de diarización A (si lo prefieres, activa en el loader otro modelo instalado) | ComfyUI-Pixaroma (nota) |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | Crear una nueva banda sonora para un vídeo existente: separar e identificar a los hablantes, sustituir sus voces, mezclar con efectos, comparar el sonido original y el nuevo y guardar el vídeo. La imagen no se regenera. | Mel-Band RoFormer, modelo de diarización A, Fun-CosyVoice3 (+ `onnxruntime`) | ComfyUI-Pixaroma (nota, etiquetas) |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | Regenerar con MiniMax H3 los fragmentos de vídeo seleccionados y reinsertarlos en su posición original. | MiniMax H3 (ver más abajo) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes y ComfyUI-WanVideoWrapper no son dependencias de NexusTools.** Solo se utilizan en los workflows de ejemplo: [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) para la nota informativa de cada workflow (instrucciones y enlaces), las etiquetas y los nodos auxiliares de los workflows más complejos; [ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) para un nodo de previsualización de Regions Generator; y [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) para el nodo de normalización de sonoridad (`NormalizeAudioLoudness`). Sin estas extensiones, ComfyUI informa de los nodos ausentes al abrir el workflow. Los nodos NexusTools siguen funcionando, pero no se muestra la nota informativa. Los nodos MiniMax H3 utilizados en Regions Generator (muestreo, carga de modelos y decodificación VAE) son nativos de ComfyUI y requieren una versión compatible con MiniMax H3.

Archivos de MiniMax H3 que usa el workflow de Regions Generator, tal como los indica su nota:

| Archivo | Tamaño | Carpeta |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19,5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14,6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4,9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

Otras versiones del modelo de difusión: [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models).
Licencia: [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 Ayuda de NexusTools

Una única ventana de ayuda integrada en ComfyUI da acceso a toda la documentación de NexusTools. Abrirla o cerrarla no modifica el workflow ni inicia ninguna ejecución.

- **Ayuda contextual:** selecciona un nodo NexusTools y pulsa **?** en la barra de selección de ComfyUI. La página correspondiente se abre junto al nodo. El botón **⚙** del nodo aparece también en esa barra; ninguno se muestra si está desactivado *Show selection toolbox*. El enlace *Installation instructions* de Diarization Models Loader abre las páginas de los modelos.
- **Acceso directo:** pulsa <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> o utiliza el comando **NexusTools Help**. El atajo puede modificarse en los ajustes Keybinding de ComfyUI.
- **Búsqueda** en títulos, palabras clave y contenido de las páginas, agrupadas en Empieza aquí, Audio (con FX), Vídeo, Herramientas, Diarización y Modelos.
- **Ocho idiomas:** inglés, francés, español, alemán, italiano, chino simplificado, japonés y coreano. Las páginas que no estén traducidas aparecen en inglés.
- **Ajustes:** los ajustes generales están en **Settings > NexusTools** (consulta [Ajustes de ComfyUI: NexusTools](#comfyui-settings-nexustools)). Los ajustes individuales de cada nodo están en su panel **⚙** y se guardan en el workflow. *Save as default* los convierte en valores iniciales de los nuevos nodos del mismo tipo.

Para colaboradores: `web/nexustools_help.js` contiene el visor y su API `openNexusToolsHelp({ document, section })`; `web/nexustools_help_registry.js`, el índice de documentación; y `web/nexustools_settings.js`, los ajustes generales. Las páginas están en `web/docs/<id>/<locale>.md`. Para añadir una, crea su archivo `en_US.md` y añade una entrada al registro. El README en inglés y [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) se muestran sin cambios en la ayuda.

---

## Seguridad

NexusTools está pensado para un uso local y por un solo usuario: una persona, en un navegador del ordenador en el que se ejecuta ComfyUI.

ComfyUI no dispone de un sistema de autenticación: cualquier persona que pueda acceder a su puerto puede usarlo, incluido NexusTools. Mantén la dirección `127.0.0.1` (predeterminada). Antes de hacerlo accesible desde el exterior con `--listen`, un proxy inverso o un túnel, configura un sistema de autenticación en el proxy.

Video Frame Extractor puede escribir archivos PNG fuera de la carpeta output de ComfyUI, con los permisos de la cuenta que ejecuta ComfyUI. Nunca sobrescribe archivos existentes y crea una nueva carpeta por cada exportación.

- Una ruta absoluta en Destination y el botón **Browse…** solo funcionan desde una página abierta en `localhost`, `127.0.0.1` o `[::1]`, en el equipo que ejecuta ComfyUI y sin proxy. Las demás solicitudes solo pueden exportar dentro de output.
- Esta comprobación es un filtro de acceso, no un sistema de autenticación. Cualquier programa del equipo la supera, al igual que un túnel SSH a `localhost`.
- Con `--enable-cors-header`, otros sitios web pueden invocar la API de ComfyUI, también para exportar dentro de output.
- El progreso de una exportación, incluida la carpeta de destino, se envía a todas las páginas conectadas a la misma instancia de ComfyUI.

El botón **Open** de Save Video inicia el reproductor de vídeo predeterminado en el equipo que ejecuta ComfyUI, desde cualquier página que tenga acceso a ComfyUI.

---

## Estructura del proyecto

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

La documentación de los modelos se encuentra en `web/`, la única carpeta de la extensión que ComfyUI sirve al navegador para que la ayuda pueda mostrarla.

---

## Más información

- **GitHub:** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube:** [canal NexusTools](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (tutoriales)
- **Comfy Registry:** editor [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), paquete `comfyui-nexustools`
- **Ayuda:** la [Ayuda de NexusTools](#nexustools-help) dentro de ComfyUI, y su página
  [Créditos y agradecimientos](../web/docs/guides/credits/es_ES.md)

---

## <a id="changelog"></a>📋 Historial de cambios

### 0.1.0 — Primera versión pública

- 23 nodos en cuatro categorías: Audio (9), Vídeo (7), Diarización (3) y Herramientas (4), más el botón Clear Results.
- Audio: Load / Preview / Save Audio con regiones, un Mixer de diez pistas con EQ, cadenas de efectos, presets y vúmetros, y un
  Voice Changer local (Fun-CosyVoice3-0.5B-2512).
- Vídeo: Load / Save Video con regiones y Pause, Video Frame Extractor, Video Compare y la cadena Regions Generator (Beta) para
  MiniMax H3.
- Diarización: separación de voces (Mel-Band RoFormer) y diarización de hablantes con cuatro configuraciones de modelo compatibles y
  Manual Selection.
- La Ayuda de NexusTools en ocho idiomas, y seis workflows de ejemplo.
- NexusTools Setup & Model Manager para Windows (`NexusTools-Setup/NexusTools-Setup.bat`): instalación y eliminación de modelos con
  gestión automática de `extra_model_paths.yaml`, comprobación y reparación de ONNX Runtime, copias de seguridad y restauración.

---

## Licencia

El código desarrollado para NexusTools se distribuye bajo la licencia MIT ([`LICENSE`](../LICENSE)). El código de terceros adaptado en la extensión conserva su licencia original:

- `nodes/nemotron3.py`, adaptado de NVIDIA NeMo Speech y Hugging Face Transformers, está bajo la Apache License 2.0
  ([`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)).
- La arquitectura Mel-Band RoFormer (`nodes/melband_roformer.py`) y el código de la ventana de Ayuda adaptado de ComfyUI-Pixaroma
  conservan sus avisos MIT.
- `nodes/cosyvoice3_vc/upstream/` (Voice Changer) conserva las licencias de sus fuentes: CosyVoice (Apache-2.0), Matcha-TTS,
  openai-whisper y x-transformers (MIT).

Las fuentes, los derechos de autor y las adaptaciones se detallan en [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). NexusTools no distribuye pesos de modelos; la licencia de cada uno figura en su página de la ayuda.

## Agradecimientos

Gracias a Pixaroma ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)) por la inspiración en el diseño de la interfaz y la documentación de ComfyUI, y por el código del visor de ayuda que NexusTools adapta; a Claude Code (Anthropic), ChatGPT / HAL (OpenAI) y Codex Desktop (OpenAI) por su contribución al desarrollo de NexusTools; y a los proyectos de código abierto cuyo código se ha adaptado: BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS, openai-whisper y x-transformers.

Los créditos completos figuran en la página de agradecimientos de la ayuda de NexusTools ([`../web/docs/guides/credits/es_ES.md`](../web/docs/guides/credits/es_ES.md)). Las licencias del código de terceros están disponibles en [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) y [`LICENSES/`](../LICENSES/).