# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

Carga el modelo de conversión de voz (Fun-CosyVoice3-0.5B-2512) que usa el nodo [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Conecta su salida `voice_changer_model` a la entrada `voice_changer_model` del Voice Changer. Instala el modelo una sola vez, a mano, en una carpeta de modelos `cosyvoice` (pasos más abajo): NexusTools nunca lo descarga.

| Entrada / salida | Qué es |
| --- | --- |
| `model_name` | La carpeta del modelo, elegida entre las carpetas que hay dentro de tus carpetas de modelos `cosyvoice`. Muestra `(no model found)` cuando no hay ninguna. Debajo aparece un aviso cuando el modelo elegido no se puede cargar (consulta [Errores](#errors)). |
| `voice_changer_model` | El modelo cargado, solo para el Voice Changer. |

![Voice Changer Model Loader con el modelo Fun-CosyVoice3-0.5B-2512](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## Modelo compatible {#supported-model}

Solo hay un modelo compatible: **Fun-CosyVoice3-0.5B-2512**, de FunAudioLLM, revisión de Hugging Face
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`. El nodo usa cinco de sus archivos y, antes de cualquier conversión, comprueba el tamaño exacto
y la suma de verificación (SHA-256) de cada uno; no necesitas nada más de ese repositorio.

| Archivo | Tamaño (bytes) | Descarga directa |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Página del modelo: <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (no hace falta iniciar sesión).

El modelo se identifica por este repositorio, `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`, nunca por el nombre de su carpeta en tu disco:
`Fun-CosyVoice3-0.5B`, `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` y `Fun-CosyVoice3-0.5B-2512` son el mismo modelo cuando contienen estos
cinco archivos. Una copia completa del repositorio (unos 9,7 GB, con las partes de texto a voz) también funciona; el nodo solo lee
estos cinco.

## Instalación paso a paso {#install-it-step-by-step}

NexusTools nunca descarga un modelo: descargas tú los cinco archivos una sola vez, a mano.

**Paso 1 -- crea la carpeta de destino** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`: en tu carpeta de ComfyUI, abre `models`,
crea `cosyvoice` si no existe y, dentro, crea `Fun-CosyVoice3-0.5B-2512`. Con el modelo instalado, queda exactamente así:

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

Es la carpeta de un ComfyUI portable; si tu `extra_model_paths.yaml` registra una carpeta `cosyvoice`, puedes crear
`Fun-CosyVoice3-0.5B-2512` allí en su lugar (ver más abajo).

**Paso 2 -- descarga** los cinco archivos con los enlaces directos de la tabla de arriba (unos 2,4 GB en total). Los demás archivos de
la página del modelo (`llm.pt`, `llm.rl.pt`, `flow.decoder.estimator.fp32.onnx`, ...) no se usan: sáltatelos.

**Paso 3 -- mueve los cinco archivos a la carpeta** del paso 1, directamente dentro, sin cambiarles el nombre (si descargas un archivo
dos veces, el navegador puede añadirle ` (1)`: quítaselo).

**Paso 4 -- selecciona el modelo**: pulsa **R** (o recarga la página) y elige `Fun-CosyVoice3-0.5B-2512` en el widget `model_name` del
Loader.

**Paso 5 -- compruébalo**: la primera ejecución comprueba los cinco archivos (tamaño y suma de verificación: unos segundos) y después
carga el modelo. Si falta un archivo, o tiene otro nombre, el nodo se detiene con **is incomplete ... (missing: [...])**, que lo nombra:
vuelve a descargarlo (paso 2) o devuélvele su nombre exacto (paso 3). Si un archivo es de otra versión o su descarga se interrumpió, el
nodo se detiene con **has an unexpected size**: vuelve a descargar ese archivo.

Lo que debes respetar al pie de la letra:

- **Los cinco nombres de archivo**: no los cambies nunca. El nodo encuentra los archivos por esos nombres.
- **El nombre de la carpeta** `Fun-CosyVoice3-0.5B-2512` es el recomendado; otro nombre también funciona: es lo que muestra
  `model_name` y lo que guarda un workflow. Una carpeta que ya tengas, como `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` con los archivos en
  `snapshots/<revision>/` o `snapshots/master/`, funciona tal cual: los cinco archivos pueden estar en una subcarpeta de la carpeta del
  modelo. Deben ser archivos reales: una caché de Hugging Face cuyo snapshot solo contiene enlaces a `blobs/` (Linux, macOS) no se lee
  -- copia los cinco archivos a una carpeta propia.
- **Un workflow de otra máquina** nombra la carpeta de esa máquina: si la tuya tiene otro nombre, el Loader muestra *Model '...' is not
  available*. Elige tu carpeta en `model_name` y guarda el workflow; NexusTools nunca sustituye el nombre por su cuenta.
- **Un modelo por carpeta**: una carpeta de modelo con dos copias completas de los cinco archivos se rechaza por ambigua.

Una carpeta `cosyvoice` declarada en `extra_model_paths.yaml` funciona igual (reinicia ComfyUI después de editar ese archivo). Consulta
también [Descarga e instalación de modelos](#doc/models/downloads).

Se buscan todas las carpetas `cosyvoice` registradas, `ComfyUI/models/cosyvoice/` incluida, y `model_name` lista las carpetas de modelo
de todas ellas: no hace falta ninguna carpeta compartida.

## Paquetes de Python {#python-packages}

Dos partes pequeñas del modelo (el tokenizador de voz y el embedding de hablante) se ejecutan en la CPU con el paquete de Python
`onnxruntime`. No está en el `requirements.txt` de NexusTools a propósito, porque existe en varias versiones que no se pueden instalar a
la vez: instala la que corresponda a tu equipo, en el Python que ejecuta ComfyUI. Sin él, NexusTools se carga igualmente; solo falla este
nodo al ejecutarse, indicando el paquete que falta.

## Errores {#errors}

El Loader muestra estos problemas por sí mismo, en naranja bajo `model_name`, al abrir el workflow o al cambiar el modelo (un workflow
abierto también los muestra una vez como notificación). Una ejecución que necesita el Loader se detiene en ellos antes de que se
ejecute nada, con el mismo texto; un Loader que una Pausa deja fuera de la ejecución solo se comprueba cuando se ejecuta.

- **No CosyVoice3 model found in the 'cosyvoice' model folders**: ninguna de las carpetas que ComfyUI registra para `cosyvoice` (el
  mensaje las lista) contiene una carpeta de modelo. Sigue los pasos 1 a 4 de arriba en una de ellas.
- **Model '...' is not available**: el workflow nombra una carpeta de modelo que no está instalada aquí (guardado en otra máquina,
  renombrada o eliminada). Elige un modelo instalado en `model_name` (el mensaje los lista), o instala el que falta, y guarda el
  workflow.
- **is incomplete ... (missing: [...])**: la carpeta del modelo no contiene los cinco archivos; el mensaje enumera los que faltan.
  Descárgalos (paso 2) y colócalos junto a los demás (paso 3).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**: un archivo es de otra versión, es otro
  archivo renombrado o su descarga se interrumpió. Vuelve a descargarlo con su enlace de arriba.
- **is ambiguous**: dos subcarpetas de la carpeta del modelo contienen cada una los cinco archivos (conserva una), o existe una carpeta de
  modelo con ese nombre en varias carpetas de modelos `cosyvoice` (conserva una o cambia el nombre de una).
- **needs the Python package 'onnxruntime'**: consulta [Paquetes de Python](#python-packages).

El modelo sigue la gestión de memoria habitual de ComfyUI: pasa al dispositivo de cálculo de ComfyUI cuando el Voice Changer convierte la
voz y se libera de ese dispositivo como cualquier otro modelo.
