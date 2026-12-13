# Créditos y agradecimientos {#credits-acknowledgements}

NexusTools está hecho por Nexus Fred y se publica con la licencia MIT. Esta página da las gracias a las personas, herramientas y
proyectos que hay detrás de él, y explica lo que aportó cada uno. Es un agradecimiento, no un aviso de licencia: las licencias
del código de terceros están en el archivo `THIRD_PARTY_NOTICES.md` y en la carpeta `LICENSES/`, los dos en la raíz de la
carpeta de NexusTools.

## Agradecimientos {#thanks}

- **Pixaroma** ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)): por la inspiración que dio al proyecto,
  sobre todo en el diseño de interfaces y documentación de ComfyUI.
- **Claude Code — Anthropic**: por su papel en el desarrollo, la implementación, las pruebas y la validación de NexusTools.
- **ChatGPT / HAL — OpenAI**: por su ayuda en el diseño, la arquitectura, la investigación técnica, las especificaciones y la
  documentación.
- **Codex Desktop — OpenAI**: por contribuciones puntuales a la investigación, los experimentos y los prototipos: las auditorías
  de la sincronización temporal y la fiabilidad de Load Video, una auditoría del contenido de la Ayuda y el prototipo de
  Speaker Context from Video (un nodo que se ha retirado desde entonces).

## Código adaptado de proyectos de código abierto {#adapted-code}

NexusTools reutiliza o adapta código de estos proyectos, con sus licencias.

| Proyecto | Autor | Licencia | Uso |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | La ventana de Ayuda: su marco flotante, el arrastre y el cambio de tamaño, la disposición y los estilos, la pantalla de inicio, la búsqueda y las acciones de página |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | La arquitectura Mel-Band RoFormer de Load Separation Model |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | La arquitectura Mel-Band RoFormer y su atención |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | La conversión de voz CosyVoice3 de Voice Changer (flow, vocoder HiFT) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | La base flow-matching y el espectrograma mel de Voice Changer |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | El front end log-Mel del tokenizador de voz de Voice Changer |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | El embedding rotatorio del modelo flow de Voice Changer |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | El runtime de Nemotron-3 Diarization (modelo C) y su front end log-Mel |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | El modelo de diarización Nemotron-3 y su extractor de características (modelo C) |

El runtime de Nemotron-3 conserva también los avisos del código anterior del que deriva el propio NeMo:
[patter](https://github.com/ryanleary/patter) (Ryan Leary) y [ESPnet](https://github.com/espnet/espnet) (Johns Hopkins
University).

## Inspiración {#inspiration}

Estos proyectos inspiraron funciones de NexusTools por sus ideas, su aspecto o su comportamiento. Figuran aquí como inspiración,
no como código adaptado.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)** (pixaroma): los controles Pause / Pass, Regenerate y
  Continue (la misma forma de trabajar, con un mecanismo interno distinto), el editor de nombre de archivo de Save Video y
  Load Video, cuyos controles, valores por defecto y reglas de fotogramas siguen los del Load Video de Pixaroma.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)** (Kosinkadink): Save Video muestra su
  valor `fps` como lo hace la velocidad de fotogramas de VideoHelperSuite, solo con los decimales necesarios.

Drag & Drop también puede crear los cargadores de ComfyUI-VideoHelperSuite y ComfyUI-Pixaroma cuando están instalados: se trata
de compatibilidad con esos paquetes, no de código tomado de ellos.

## Software sobre el que funciona NexusTools {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** (Comfy Org), la aplicación que NexusTools amplía.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)** y **[PyAV](https://github.com/PyAV-Org/PyAV)**, que vienen con ComfyUI.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** (k2-fsa, Apache-2.0), que figura en el `requirements.txt` de
  NexusTools, para los modelos B y D.
- **[librosa](https://github.com/librosa/librosa)** y **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**,
  que figuran en `requirements.txt`, para Load Separation Model.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)** (Microsoft, MIT), que instalas tú mismo, para los modelos A y D y
  para el Voice Changer.

## Modelos {#models}

NexusTools no contiene ningún peso de modelo. Los modelos que puede usar son obra de sus autores: NVIDIA (SortFormer v2.1 y
Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio) (segmentation 3.0, convertido a ONNX por el
proyecto sherpa-onnx), [3D-Speaker](https://github.com/modelscope/3D-Speaker) de ModelScope (ERes2Net Base), los autores de
Mel-Band RoFormer y [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice) (Fun-CosyVoice3-0.5B-2512, que usa el Voice
Changer). Sus fuentes y licencias están en la página de cada modelo y en
[Descarga e instalación de modelos](#doc/models/downloads).

Consulta también: [Presentación de NexusTools](#doc/guides/overview), [Avisos de terceros](#doc/guides/third_party_notices).
