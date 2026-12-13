# Nemotron-3 Diarization (modelo C) {#nemotron-3-diarization-model-c}

**Etiqueta:** `Nemotron-3 Diarization` · **Id estable:** `nemotron3_diarization` · **Ranura:** C

NexusTools nunca descarga ni instala nada. Colocas tú mismo el archivo en su sitio y el
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) lo detecta automáticamente.

El modelo C está **desactivado** por defecto: actívalo en el cargador para usarlo (el cargador desactiva entonces los demás modelos).

## Qué hace {#what-it-does}

El modelo C es Nemotron-3 Diarization de NVIDIA, un modelo más reciente de la misma familia que SortFormer (modelo A), que
ejecuta el propio NexusTools con `torch`.

- Detecta cuándo hablan dos personas a la vez: esa habla solapada se conserva en las pistas de los dos hablantes.
- Con `num_speakers` a 0 en el Speaker, averigua por sí mismo el número de hablantes y conserva como máximo cuatro, los que
  más hablan. Con un valor de 1 a 4, conserva solo ese número; nunca se inventa un hablante que no ha oído.
- Se ejecuta en la GPU con la gestión de memoria habitual de ComfyUI, y se libera de ella como cualquier otro modelo cuando
  hace falta memoria.

## Archivo necesario {#required-file}

Exactamente un archivo, con exactamente este nombre:

```
Nemotron-3-Diarization.nemo
```

Otros archivos (por ejemplo una conversión `.gguf`) **no** son compatibles y se ignoran.

## Dónde colocarlo {#where-to-put-it}

Ubicación por defecto:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

También sirve cualquier carpeta registrada para el tipo de modelo `diarization` en `extra_model_paths.yaml`. NexusTools busca
el nombre de archivo exacto en cada carpeta `diarization` registrada; nunca explora carpetas ni abre otros archivos.

## Origen / descarga {#source-download}

- **Página del modelo:** <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **Descarga:** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198.676.480 bytes; no hace falta iniciar sesión)

El repositorio es la publicación oficial de NVIDIA, bajo la licencia **OpenMDW 1.1** que indica su ficha del modelo (model
card). También contiene un archivo `model.safetensors` para Hugging Face Transformers: NexusTools no lo lee, así que descarga
el archivo `.nemo`. Existe además un repositorio `Nemotron-3-Diarization-preview`: es una versión anticipada de acceso
restringido, no el archivo que admite NexusTools. Antes de usarlo, lee las condiciones de la licencia en el origen.

## Runtime de Python {#python-runtime}

No hay nada que instalar: el modelo se ejecuta con `torch` y `torchaudio`, que ComfyUI ya incluye. No usa NeMo ni
Transformers.

## Estado mostrado en el cargador {#status-shown-in-the-loader}

| Estado | Significado |
| --- | --- |
| ✓ Ready | Se encuentra el archivo y `torchaudio` está disponible. |
| Missing model | El archivo no está en ninguna carpeta `diarization` registrada. |
| Runtime dependency missing | El archivo está, pero el paquete `torchaudio` no está disponible. |

## Solución de problemas {#troubleshooting}

- **Sigue en "Missing model" después de copiar el archivo:** comprueba el nombre exacto (las mayúsculas importan en
  Linux/macOS) y que el archivo esté directamente en la carpeta `diarization`, no en una subcarpeta. Pulsa **Refresh** en el
  Loader (o vuelve a la pestaña de ComfyUI) para comprobarlo de nuevo.
- **Ready, pero la ejecución da un error de checkpoint:** el archivo no es el checkpoint de diarización Nemotron-3 que admite
  NexusTools. La primera vez que se usa el modelo, NexusTools comprueba todos los pesos del archivo.
