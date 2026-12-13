# Presentación de NexusTools {#nexustools-overview}

NexusTools es un conjunto de nodos de ComfyUI para audio y vídeo: cargar, reproducir, mezclar y guardar sonido e imagen, cambiar
una voz, regenerar partes de un vídeo y dividir una grabación en una pista por hablante. Esta ventana de Ayuda documenta los
nodos, los modelos que necesitan y los efectos de audio.

Los términos técnicos se explican en el [Glosario](#doc/guides/glossary).

## Abrir la Ayuda {#opening-help}

- Selecciona un nodo NexusTools y haz clic en **?** en la barra de herramientas de selección de ComfyUI (la pequeña barra que
  aparece encima del nodo seleccionado): la Ayuda se abre junto al nodo, en la página de ese nodo. La barra solo muestra **?**
  mientras ese único nodo está seleccionado, y no lo muestra nunca si el ajuste *Show selection toolbox* de ComfyUI está
  desactivado.
- Pulsa **Alt + Shift + H**, o ejecuta el comando **NexusTools Help** desde la paleta de comandos de ComfyUI. Puedes cambiar el
  atajo en los ajustes Keybinding de ComfyUI (el comando se llama *NexusTools Help*).
- En un nodo Diarization Models Loader, **Installation instructions** abre la página del modelo correspondiente.
- Abrir o cerrar la Ayuda nunca cambia tu workflow ni lanza un Run.

## Nodos {#nodes}

### Audio {#audio}

| Nodo | Qué hace |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | Carga un archivo de audio, o el AUDIO de otro nodo, con forma de onda, regiones y los modos FULL / TRIM / MERGE. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | Reproduce el audio que recibe y lo deja pasar, sin guardar ningún archivo, con Pause / Continue. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | Guarda un clip en WAV, FLAC, MP3 u Opus con un nombre de archivo numerado, con Pause / Save. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | Mezcla hasta diez pistas en un único resultado estéreo: regiones, Level, Pan, Mute / Solo, EQ, efectos, presets, medidores de nivel y Pause / Continue. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | Carga un preset de Mixer o de Voice Changer desde texto JSON, o muestra en directo los ajustes actuales de uno de ellos y los guarda en un archivo. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Crea la cadena de efectos de una pista o del master del Mixer, o de una sección del Voice Changer. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | Muestra en un vúmetro analógico el nivel de una pista o del master mientras suena. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Hace que Original voice hable con el timbre de New voice (CosyVoice3): secciones, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Carga el modelo de conversión de voz (Fun-CosyVoice3-0.5B-2512) para el Voice Changer. |

### Vídeo {#video}

| Nodo | Qué hace |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | Carga un archivo de vídeo como VIDEO y su AUDIO, con un reproductor y regiones; los fotogramas solo se decodifican cuando hacen falta. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | Guarda fotogramas o un VIDEO, con su audio, en MP4 o MKV, con un reproductor y Pause / Save. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Prepara una generación MiniMax H3 por cada región de Load Video: prompt, Replace / Extend, seed, Continue. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Prepara lo que MiniMax H3 necesita para generar cada región, a partir del region_context del Regions Generator (ref2va o fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | Vuelve a colocar los clips H3 de las regiones en la selección de Load Video y devuelve el vídeo y la banda sonora reconstruidos; conserva cada clip para los Runs siguientes. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | Exporta como archivos PNG los fotogramas que elijas de la fuente original de un vídeo, con su propio botón Extract: el primero, el último, todos, un intervalo, el del cabezal de reproducción, por región. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | Compara dos vídeos en un reproductor sincronizado -- cortinilla, lado a lado, apilados, superpuestos, diferencia, A/B -- con su sonido, dos formas de onda y un desfase temporal, y luego envía sin cambios el que elijas. |

### Herramientas {#tools}

| Nodo | Qué hace |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Un tiempo de inicio en segundos, para la entrada `start_seconds` de Load Audio o Load Video. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Una duración en segundos, para la entrada `duration_seconds` de Load Audio o Load Video. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | Indica si los grupos que has elegido están activos (un BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | Devuelve una de sus dos entradas según si los grupos que has elegido están activos. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | Borra todos los resultados NexusTools del workflow en pantalla, para que el siguiente Run los vuelva a calcular. |

### Diarización {#diarization}

| Nodo | Qué hace |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Carga el modelo que separa las voces del resto del sonido, para Speaker Diarization. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | Muestra cuáles de los cuatro modelos de diarización compatibles están instalados, te permite activar uno y se lo pasa a Speaker Diarization. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | Separa las voces y corta hasta cuatro pistas, una por hablante, con un editor de forma de onda, Manual Selection y Pause / Regenerate / Continue. |

## Modelos de diarización {#diarization-models}

NexusTools nunca descarga ni instala un modelo. Se admiten cuatro modelos de diarización (la diarización consiste en averiguar
quién habla y cuándo); el [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) activa uno. Cada uno tiene
una página que explica qué hace y da los nombres de archivo exactos, las carpetas, los orígenes de descarga y los paquetes de
Python:

- Modelo A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modelo B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modelo C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modelo D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (los archivos de B; tienes que indicar el número de hablantes)

Speaker Diarization necesita además un modelo de separación: consulta [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel).
Todos los modelos, con su enlace de descarga y su carpeta, están en una sola página:
[Descarga e instalación de modelos](#doc/models/downloads).

## Efectos de audio {#audio-effects}

El [FX Loader](#doc/nodes/NexusTools_FxLoader) añade efectos a una pista o al master del Mixer, o a una sección del Voice
Changer. Los ajustas en el área **FX** de esa tira de canal y los oyes en directo.

- Efectos de mezcla: [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation) y [Gain](#doc/guides/gain).
- Efectos de diseño sonoro: [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift) y [Perspective](#doc/guides/perspective).
- Combinaciones ya preparadas de estos efectos: el [Cinematic FX catalogue](#doc/guides/fx_catalogue) de presets de fábrica.

## Idioma {#language}

Elige el idioma en el que se abre la Ayuda en *Settings > NexusTools > General > Default Help Language*. La Ayuda está disponible
en inglés (`en_US`), francés (`fr_FR`), español (`es_ES`), alemán (`de_DE`), italiano (`it_IT`), chino (`zh_CN`), japonés
(`ja_JP`) y coreano (`ko_KR`); una página que aún no está traducida se muestra en inglés. Los nombres de nodos, entradas,
salidas y widgets, los identificadores internos, los nombres de archivo y las rutas nunca se traducen.

## Ajustes {#settings}

NexusTools tiene dos tipos de ajustes.

Los **ajustes globales**, en *Settings > NexusTools*, pertenecen a tu perfil de usuario de ComfyUI: nunca se guardan en un
workflow, y cambiar uno nunca modifica un workflow. Cada uno se describe en [Ajustes de NexusTools](#doc/guides/settings).

| Grupo | Ajustes |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color y Reset Colors to Factory Defaults. Se conserva el color asignado a un nodo concreto. |
| **Load Audio** | Waveform Color (compartido con Preview Audio y Save Audio) y su restablecimiento, y el Default Output Mode (Standard o Advanced) de los nodos Load Audio nuevos. |
| **Audio** | Mixer Sample Rate: 44.1, 48 (por defecto) o 96 kHz, la frecuencia de muestreo a la que trabajan todos los Mixer. |
| **Video Frame Extractor** | Default Output Directory: dónde exporta un nodo con Destination vacío. |
| **Regions Assembler** | Default Cache Retention (cuánto tiempo conserva un Regions Assembler nuevo un clip H3 generado tras su último uso: 48 horas por defecto) y sus horas de Custom. |
| **Drag & Drop** | El nodo que se crea cuando sueltas una imagen, un vídeo o un archivo de audio en una zona vacía del lienzo. |
| **Canvas** | Pin / Unpin: muestra (Enabled, por defecto) u oculta (Disabled) el botón [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) de la barra de herramientas de selección. |
| **Notifications** | Cómo te avisa un nodo que espera en su Pause: Beep (con su sonido) o Beep Visual (con su efecto y su color), o ninguno. Los nodos en **Global** siguen este ajuste. |
| **Node Defaults** | Export, Import y Reset de los valores por defecto con los que empiezan los nodos nuevos (lo que escribe **Save as default**). |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults: todos los ajustes globales y todos los valores por defecto de nodo guardados. Los workflows y los nodos existentes no cambian. |

Los **ajustes de nodo** pertenecen a un nodo y se guardan con él en el workflow. Selecciona el nodo y haz clic en ⚙ en la barra
de herramientas de selección de ComfyUI. En su panel, **Save** los aplica a ese nodo, y **Save as default** los convierte además
en los ajustes iniciales de cada nodo nuevo de ese tipo; los nodos existentes conservan los suyos. Cada página de nodo describe
su panel. Por ejemplo, el panel de Speaker Diarization contiene su ajuste **Regenerate Scope** (*Automatic (Group / Workflow)*,
*Full Workflow* o *Current Group*; consulta [Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)) y su
límite de Continue (consulta [Límite del checkpoint de Continue](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)).
