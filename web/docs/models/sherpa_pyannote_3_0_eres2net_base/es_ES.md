# Sherpa - Pyannote 3.0 + ERes2Net Base (modelo B) {#sherpa-pyannote-3-0-eres2net-base-model-b}

**Etiqueta:** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **Id estable:** `sherpa_pyannote_3_0_eres2net_base` · **Ranura:** B

NexusTools nunca descarga ni instala nada. Colocas tú mismo los archivos en su sitio y el
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) los detecta automáticamente.

## Qué hace {#what-it-does}

El modelo B combina dos modelos, que ejecuta el paquete sherpa-onnx. El modelo de segmentación de pyannote localiza dónde hay
voz y dónde cambia el hablante. El modelo ERes2Net Base convierte cada fragmento de voz en una huella vocal (un embedding), y
los fragmentos con huellas parecidas se agrupan en un mismo hablante.

- Con `num_speakers` a 0 en el Speaker, decide por sí mismo el número de hablantes. Con un valor de 1 a 4, forma siempre
  exactamente ese número de grupos, aunque eso suponga partir en dos a un hablante real: indica el número solo cuando estés
  seguro.
- Cuando encuentra más de cuatro hablantes, se quedan los cuatro que hablan durante más tiempo.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (modelo D) usa los mismos dos archivos de otra manera.

## Archivos necesarios {#required-files}

Exactamente dos archivos, con exactamente estas rutas relativas:

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Solo se usa el `model.onnx` de precisión completa. `model.int8.onnx`, el modelo ERes2NetV2, los modelos Community-1 y
cualquier otro archivo **no** son compatibles y se ignoran.

## Dónde colocarlos {#where-to-put-them}

Ubicación por defecto:

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

También sirve cualquier carpeta registrada para el tipo de modelo `diarization` en `extra_model_paths.yaml`:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools busca cada ruta relativa exacta en todas las carpetas `diarization` registradas. Los dos archivos pueden incluso
estar en carpetas registradas distintas, siempre que cada uno conserve su ruta relativa.

## Origen / descarga {#source-download}

Los dos archivos están publicados en las releases de GitHub del proyecto sherpa-onnx: el **origen de publicación del
proyecto**. El proyecto sherpa-onnx convirtió y empaquetó los modelos para su propio runtime. No son los canales de
publicación de los autores originales de los modelos, y ninguno de los dos archivos procede de un mirror.

### 1. Modelo de segmentación {#1-segmentation-model}

**Origen de publicación del proyecto** (sherpa-onnx). Descarga y extrae este archivo comprimido de modo que la carpeta
`sherpa-onnx-pyannote-segmentation-3-0/` (que contiene `model.onnx`) quede dentro de tu carpeta `diarization`:

- **Descarga:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (un archivo comprimido `.tar.bz2` de 6.958.444 bytes)

Son los pesos `segmentation-3.0` de pyannote convertidos a ONNX (un formato de modelo portable). El archivo `LICENSE` que
incluye el propio archivo comprimido es la licencia MIT (Copyright (c) 2022 CNRS).

**Página del modelo** (los pesos originales): <https://huggingface.co/pyannote/segmentation-3.0>. Esa página de Hugging Face
tiene acceso restringido: te pide iniciar sesión y aceptar sus condiciones. El archivo comprimido de sherpa-onnx de arriba no
necesita ninguna de las dos cosas y contiene el archivo que usa NexusTools; el repositorio original, no.

### 2. Modelo de embedding de hablante {#2-speaker-embedding-model}

**Origen de publicación del proyecto** (sherpa-onnx). Descarga este único archivo en tu carpeta `diarization` (la etiqueta de
la release se escribe realmente `speaker-recongition-models`):

- **Descarga:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39.593.761 bytes)

**Página del modelo** (los autores del modelo): el proyecto 3D-Speaker
(<https://github.com/modelscope/3D-Speaker>, Apache-2.0 para el código); consulta en ese proyecto las condiciones que se
aplican a los pesos.

### Licencias {#licences}

El propio proyecto sherpa-onnx tiene licencia Apache-2.0 (<https://github.com/k2-fsa/sherpa-onnx>).
Antes de usar los archivos, lee las condiciones de la licencia en el origen del que los descargues.

## Runtime de Python {#python-runtime}

El paquete de Python `sherpa-onnx`, versión **1.13.8**. Figura en el `requirements.txt` de NexusTools, así que al instalar
las dependencias de NexusTools se instala también; NexusTools nunca lo instala sin avisar. Para instalarlo a mano:

```
python -m pip install sherpa-onnx==1.13.8
```

(usa el Python que ejecuta ComfyUI).

## Estado mostrado en el cargador {#status-shown-in-the-loader}

| Estado | Significado |
| --- | --- |
| ✓ Ready | Se encuentran los dos archivos y el paquete `sherpa-onnx` está disponible. |
| Missing model | Ninguno de los dos archivos está en una carpeta `diarization` registrada. |
| Incomplete installation | Falta uno de los dos archivos. |
| Runtime dependency missing | Los dos archivos están, pero el paquete `sherpa-onnx` no está instalado. |

## Solución de problemas {#troubleshooting}

- **"Incomplete installation":** el modelo de segmentación debe estar dentro de su propia carpeta
  `sherpa-onnx-pyannote-segmentation-3-0/` (se crea al extraer el archivo comprimido), mientras que el archivo ERes2Net va
  directamente en la carpeta `diarization`.
- **Sigue en "Missing model" después de copiar:** comprueba los nombres exactos (las mayúsculas importan en Linux/macOS) y
  pulsa **Refresh** en el Loader (o vuelve a la pestaña de ComfyUI) para comprobarlo de nuevo. Después de editar
  `extra_model_paths.yaml`, reinicia ComfyUI.
- **"Runtime dependency missing" aunque has instalado el paquete:** se instaló en un Python distinto del que ejecuta ComfyUI.
  Instálalo con el propio Python de ComfyUI.
