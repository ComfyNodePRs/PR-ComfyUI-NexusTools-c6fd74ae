# ERes2Net Fixed Centroids (modelo D) {#eres2net-fixed-centroids-model-d}

**Etiqueta:** `ERes2Net Fixed Centroids` · **Id estable:** `eres2net_fixed_centroid` · **Ranura:** D

NexusTools nunca descarga ni instala nada. El modelo D usa **los mismos dos archivos que el modelo B**: si
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) está instalado, los archivos del
modelo D también lo están. El [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) los detecta
automáticamente. También necesita el paquete `onnxruntime` (consulta [Runtime de Python](#python-runtime)).

El modelo D está **desactivado** por defecto: actívalo en el cargador para usarlo (el cargador desactiva entonces los demás
modelos). **Exige indicar el número de hablantes** (`num_speakers` de 1 a 4 en el Speaker).

## Qué hace {#what-it-does}

Localiza la voz, crea una referencia de voz por hablante a partir de los pasajes más largos en los que solo habla una persona
y después asigna cada momento de voz a la referencia más cercana. Es un método distinto del modelo B, con los mismos archivos.
Úsalo cuando sepas cuántas personas hablan.

- **Hay que indicar num_speakers (1-4).** El recuento automático de hablantes (`num_speakers` a 0) no está disponible: el nodo
  se detiene con un error que lo indica. Los casos validados son 2 y 3 hablantes; 4 está permitido, pero todavía no se ha
  validado.
- Cada hablante necesita al menos un pasaje de 1,25 s o más, aproximadamente, en el que solo hable esa persona. Si la grabación
  tiene menos pasajes así que el valor de `num_speakers`, el nodo se detiene con un error: usa un `num_speakers` menor.
- **Sin habla solapada:** cada momento de voz se asigna a un solo hablante, nunca a dos pistas a la vez.

## Archivos necesarios {#required-files}

Exactamente dos archivos, con exactamente estas rutas relativas (los archivos del modelo B):

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Dónde colocarlos y dónde descargarlos: consulta
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base). Sirve cualquier carpeta registrada
para el tipo de modelo `diarization`.

## Runtime de Python {#python-runtime}

Dos paquetes, los dos necesarios:

- `sherpa-onnx` versión **1.13.8** (figura en el `requirements.txt` de NexusTools);
- `onnxruntime` (cualquier build), el mismo paquete que usa el modelo A. No está en `requirements.txt`: instala la build
  adecuada para tu equipo.

```
python -m pip install sherpa-onnx==1.13.8
```

(usa el Python que ejecuta ComfyUI). NexusTools nunca instala un paquete por ti.

## Estado mostrado en el cargador {#status-shown-in-the-loader}

| Estado | Significado |
| --- | --- |
| ✓ Ready | Se encuentran los dos archivos y los dos paquetes de Python están disponibles. |
| Missing model | Ninguno de los dos archivos está en una carpeta `diarization` registrada. |
| Incomplete installation | Falta uno de los dos archivos. |
| Runtime dependency missing | Los dos archivos están, pero `sherpa-onnx` u `onnxruntime` no está instalado (el error indica cuál). |
