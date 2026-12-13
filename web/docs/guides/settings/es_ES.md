# Ajustes de NexusTools {#nexustools-settings}

Los ajustes globales de NexusTools están en la ventana **Settings** de ComfyUI (el engranaje de abajo a la izquierda), sección
**🛠️ NexusTools**. Pertenecen a tu perfil de usuario de ComfyUI: nunca se guardan en un workflow y se aplican a todos los
workflows. Los ajustes de un nodo concreto están, en cambio, en el panel ⚙ de ese nodo y se guardan con el workflow: consulta
[Presentación de NexusTools](#doc/guides/overview#settings).

![La sección NexusTools de la configuración de ComfyUI: General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults y Factory Reset](asset/help/nexustools_settings_main.webp)

Cada cambio se guarda al instante. Salvo que un ajuste de abajo indique lo contrario, también se aplica al instante, sin recargar
la página ni reiniciar ComfyUI.

## General {#general}

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | El idioma en el que se abre la Ayuda. Una página que aún no está traducida se muestra en inglés. Se aplica la próxima vez que se abre la ventana de Ayuda. El menú de idioma de la parte inferior de la ventana de Ayuda cambia el idioma al instante y actualiza también este ajuste. |

## Apariencia {#appearance}

| Ajuste | Por defecto | Qué hace |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | El color de acento de la interfaz común de NexusTools: los botones Save y los controles deslizantes de los paneles de ajustes de nodo, los iconos ⚙ y ? de la barra de herramientas de selección, las opciones seleccionadas de algunos nodos. Los colores propios de un nodo y sus botones de acción no cambian. |
| **NexusTools Node Header Color** | `0098fd` | El color de la barra de título de los nodos NexusTools. Se conserva el color asignado a un nodo concreto. |
| **NexusTools Node Body Color** | `1c324d` | El color del cuerpo de los nodos NexusTools. Se conserva el color asignado a un nodo concreto. |
| **Pause Color** | `e56c7b` | El color de **Pause** en todos los controles Pause \| Pass de NexusTools. |
| **Pass Color** | `6a8a00` | El color de **Pass** en todos los controles Pause \| Pass de NexusTools. |
| **Reset Colors to Factory Defaults…** | botón **Reset…** | Tras pedir confirmación, devuelve los cinco colores anteriores a sus valores por defecto, y nada más. Se conserva el color asignado a un nodo concreto. |

Cada color de aquí, como cada muestra de color de los paneles ⚙ de los nodos, abre el selector de color de NexusTools:

- Arrastre dentro del cuadrado para ajustar el matiz y sobre la barra vertical para ajustar el tono. Las flechas del teclado también funcionan (Mayús para pasos más grandes).
- Escriba o pegue un valor `#RRGGBB` en el campo HEX: solo se aplica un valor completo. El botón de copiar de al lado copia el valor.
- **Factory colors**: 48 colores listos, un clic cada uno.
- **My colors**: **+** guarda el color actual. Haga clic en un color guardado para aplicarlo; pase el puntero por encima y haga clic en su **×** para borrarlo. My colors se comparten entre todos los nodos y workflows, y se guardan en su perfil de usuario de ComfyUI.
- El botón de restablecer (↺) vuelve al color por defecto propio de ese ajuste; en un nodo en **Custom**, vuelve a **Global**.
- **Esc** vuelve al color con el que se abrió el selector. **×**, **Intro** o un clic fuera lo cierra y conserva el color.

## Notificaciones {#notifications}

El ajuste **Pause notifications** decide cómo te avisa un nodo NexusTools que se detiene en su **Pause**: con un sonido
(**Beep**) o con algo que ver (**Beep Visual**). Solo puede haber uno activado a la vez: al activar uno se desactiva el otro.
Los dos están desactivados por defecto.

| Opción | Valores | Por defecto |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound** (con Beep) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect** (con Beep Visual) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color** (efectos de contorno) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message** (Center Alert) | un texto; `{node}` se sustituye por el nombre del nodo | `{node} is waiting for your input.` |

- **▶** reproduce el sonido elegido. **Custom sound** pide un archivo WAV, MP3, FLAC u OGG, que se guarda en los datos de
  usuario de ComfyUI (`NexusTools/sounds/`); suena durante 5 segundos como máximo.
- El panel ⚙ de un nodo puede seguir estos ajustes (**Global**) o tener los suyos (**Custom**).
- Un cambio se aplica a partir de la siguiente pausa.

## Load Audio {#load-audio}

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Waveform Color** | un color | `6fb3ff` | El color de la forma de onda de todos los nodos Load Audio, Preview Audio y Save Audio en **Global**. El panel ⚙ de cada uno de estos nodos puede darle en su lugar un color propio (**Custom**). |
| **Reset Waveform Color to Factory Default…** | botón **Reset…** | | Tras pedir confirmación, devuelve **Waveform Color** a `6fb3ff`, y nada más. Un nodo con color propio lo conserva. |
| **Default Output Mode** | Standard, Advanced | Standard | Las salidas que muestra un nodo [Load Audio](#doc/nodes/NexusTools_LoadAudio) **nuevo**: en Standard, `audio` y `filename`; en Advanced, todas las salidas. Los nodos existentes conservan su propio modo. |

## Audio {#audio}

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | La frecuencia de muestreo a la que trabaja cada [Mixer](#doc/nodes/NexusTools_Mixer), tanto al reproducir como al ejecutarse. El audio que llega a otra frecuencia se convierte al entrar en el Mixer, y las salidas del Mixer salen a esta frecuencia. 96 kHz consume más CPU y memoria. Un cambio reinicia la reproducción en directo del Mixer; una ejecución usa el valor que había al ponerla en cola. |

## Video Frame Extractor {#video-frame-extractor}

Para los nodos [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor).

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Default Output Directory** | una carpeta | `Output` | Dónde exporta un nodo con Destination vacío: `Output` (la propia carpeta de salida de ComfyUI), una carpeta dentro de ella, como `Output/Frames` o simplemente `Frames`, o una ruta completa. ComfyUI solo acepta una ruta completa desde el ordenador en el que se ejecuta. Cada exportación crea allí su propia carpeta numerada. Un Destination definido en un nodo nunca se cambia. |

Los colores de las vistas previas son propios de cada nodo y están en su panel ⚙ (consulta [Colores de las vistas previas](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)).

## Regions Assembler {#regions-assembler}

Para los nodos [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler), que conservan en el disco cada clip H3 generado
para que los Runs siguientes puedan reutilizarlo.

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | Cuánto tiempo conserva un Regions Assembler **nuevo** un clip generado después del último Run que lo usó. Los nodos existentes conservan su propio ajuste **Keep Cache**, definido en su panel ⚙. Un clip caducado se borra al iniciar ComfyUI. |
| **Custom Cache Retention (hours)** | de 1 a 8760 (un año) | 48 | El número de horas que se usa cuando Default Cache Retention está en **Custom…**. |

El botón **Save as default** de un Regions Assembler también escribe estos dos ajustes.

## Drag & Drop {#drag-drop}

Qué se crea cuando sueltas un archivo en una zona vacía del lienzo. Hay un ajuste por tipo de archivo: **Image**, **Video** y
**Audio**. Todos valen **Original behavior** por defecto: el comportamiento propio de ComfyUI al soltar un archivo (un archivo
que contiene un workflow abre ese workflow).

| Ajuste | Valores |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- Con un cargador elegido, cada archivo soltado recibe su propio nodo (varias imágenes: un nodo para cada una), incluso un
  archivo que contiene un workflow. Mantén pulsada la tecla **Ctrl** al soltar **un** archivo para abrir su workflow en su lugar.
- Un cargador que no está instalado se sustituye por el cargador propio de ComfyUI para ese tipo de archivo. Lo mismo ocurre con
  un cargador VHS que recibe un archivo que no sabe leer (VHS lee vídeo MP4, WebM y MKV, y audio MP3, WAV y Ogg).
- El ajuste se lee cada vez que sueltas un archivo.

## Lienzo {#canvas}

| Ajuste | Valores | Por defecto | Qué hace |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | Muestra el botón [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) de NexusTools en la barra de herramientas de selección de ComfyUI. Disabled oculta el botón. Los elementos ya anclados siguen anclados, y las opciones Pin / Unpin propias de ComfyUI (menú del clic derecho) no cambian. |

## Valores por defecto de nodo {#node-defaults}

Los ajustes con los que empiezan los nodos NexusTools nuevos: lo que escribe **Save as default** en el panel ⚙ de un nodo.

| Ajuste | Botón | Qué hace |
| --- | --- | --- |
| **Export node defaults** | **Export…** | Los guarda en un archivo JSON, `nexustools_node_defaults.json`, que otra instalación puede importar. |
| **Import node defaults** | **Import…** | Carga un archivo de ese tipo. Primero se comprueba el archivo entero: si no es válido, no cambia nada. Solo los nodos nuevos usan los valores por defecto importados. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | Tras pedir confirmación, olvida todos los valores por defecto de nodo guardados: los nodos nuevos empiezan con los ajustes de fábrica. |

Estos tres nunca cambian los nodos existentes ni los workflows.

El archivo contiene también los ajustes globales que puede escribir un **Save as default**: **Waveform Color**, **Default
Output Mode**, **Default Output Directory** y los dos ajustes de conservación de la caché del Regions Assembler. Export los guarda,
Import aplica los que contiene el archivo y ningún otro ajuste, y Reset Node Defaults los deja como están. Un archivo antiguo que
no los contiene se importa igual que antes.

## Restablecimiento de fábrica {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…** (botón **Factory Reset**) pide confirmación y después:

- devuelve **todos** los ajustes de NexusTools de esta página a su valor por defecto: General, Appearance, Notifications
  (incluido el nombre del sonido personalizado), Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop y Canvas;
- olvida todos los valores por defecto de nodo guardados, como hace **Reset Node Defaults**.

No cambia tus workflows, los ajustes de los nodos existentes, los archivos de sonido, los presets de FX ni las páginas que has
marcado con estrella (★) en la Ayuda. Un mensaje confirma el restablecimiento o indica lo que no se ha podido restablecer.
