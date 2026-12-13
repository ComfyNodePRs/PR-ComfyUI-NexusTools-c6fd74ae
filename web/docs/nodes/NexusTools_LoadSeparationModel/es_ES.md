# Load Separation Model - NexusTools {#load-separation-model-nexustools}

Carga el modelo que separa las voces de la música y de los demás sonidos, para [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization).

Conecta su salida `separation_model` a la entrada `separation_model` del Speaker. El Speaker siempre lo usa en primer lugar, también en Manual Selection, para dividir su audio en `vocals` (solo las voces) y `non_vocals` (todo lo demás). Las pistas de hablante se cortan después de `vocals`, así que cuanto más limpia sea la separación, más limpias saldrán las pistas de hablante.

| Entrada / salida | Qué es |
| --- | --- |
| `model_name` | El archivo de checkpoint, elegido en la carpeta de modelos `audio_separation`. |
| `separation_model` | El modelo cargado, solo para Speaker Diarization. |

![Load Separation Model con MelBandRoformer_fp16.safetensors elegido y su salida separation_model](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## Modelo esperado {#expected-model}

Un checkpoint de voz **Mel-Band RoFormer** con la arquitectura del modelo publicado *MelBandRoFormer fp16*: un stem (voz),
estéreo, 44,1 kHz. Usa el archivo `.safetensors` indicado en [Origen / descarga](#source-download). Cualquier otro checkpoint,
incluso otro RoFormer, se rechaza al cargarlo, con el número de pesos que no coinciden.

El modelo lo carga el propio NexusTools; el custom node ComfyUI-MelBandRoFormer no hace falta ni se usa.

## Paquetes de Python {#python-packages}

Mel-Band RoFormer necesita dos paquetes de Python que ComfyUI no incluye: `librosa` y `rotary-embedding-torch`. Figuran en el
`requirements.txt` de NexusTools, así que al instalar las dependencias de NexusTools se instalan también; NexusTools nunca los
instala sin avisar. Para instalarlos a mano:

```
python -m pip install librosa rotary-embedding-torch
```

(usa el Python que ejecuta ComfyUI). Solo este modelo los necesita: los demás nodos de NexusTools y los modelos de diarización
no. Si falta uno, NexusTools se carga igualmente; solo falla este nodo al ejecutarse, con un error que nombra el paquete que falta.

## Dónde colocarlo {#where-to-put-it}

NexusTools nunca descarga un modelo: descarga tú mismo el checkpoint y colócalo en

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

o en cualquier carpeta registrada como `audio_separation` en `extra_model_paths.yaml`. Todos los archivos de estas carpetas
aparecen en `model_name`. Después de añadir un archivo, pulsa **R** (o recarga la página) para que ComfyUI vuelva a leer la carpeta.

## Origen / descarga {#source-download}

- **Página del modelo** (el modelo original, licencia MIT): <https://huggingface.co/KimberleyJSN/melbandroformer>
- **Descarga:** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456.479.072 bytes; no hace falta iniciar sesión)

La descarga es una versión `.safetensors` del modelo original, publicada por Kijai: es el archivo con el que se probó
NexusTools. El repositorio original contiene en su lugar un archivo `MelBandRoformer.ckpt`. Consulta también
[Descarga e instalación de modelos](#doc/models/downloads).

## Errores {#errors}

- **no model selected**: la carpeta está vacía o no se ha elegido ningún archivo. Coloca un checkpoint en la carpeta y luego elígelo.
- **checkpoint does not match the expected Mel-Band RoFormer architecture**: el archivo no es el modelo esperado.
- **Mel-Band RoFormer needs the Python package '...'**: `librosa` o `rotary-embedding-torch` no está instalado en el Python que
  ejecuta ComfyUI. Consulta [Paquetes de Python](#python-packages).

## Memoria {#memory}

El modelo sigue la gestión de memoria habitual de ComfyUI: pasa a la GPU (o al dispositivo de cálculo de ComfyUI) cuando se
ejecuta el Speaker, y se libera de ella como cualquier otro modelo cuando hace falta memoria.
