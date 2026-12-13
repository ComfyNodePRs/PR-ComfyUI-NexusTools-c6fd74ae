# Video Compare - NexusTools {#video-compare-nexustools}

Compara dos vídeos en un solo reproductor sincronizado y envía después uno de ellos, completo.

Úsalo para elegir entre dos versiones de un clip: dos renders, dos ajustes, dos tomas. El vídeo A es la referencia: fija la relación de
aspecto y el origen del tiempo. B debe tener la misma relación de aspecto (con un margen del 1 %); su resolución, velocidad de fotogramas y
duración pueden ser distintas. Dos vídeos con relaciones de aspecto distintas detienen la ejecución con un mensaje. El reproductor
reproduce copias escritas en la carpeta temporal de ComfyUI, que ComfyUI vacía cada vez que arranca. Nada de lo que hagas en el
reproductor cambia la salida.

![Video Compare en Pass: la fila Send, el wipe, las dos formas de onda, la fila Offset B y el gran selector A | B](asset/help/nodes/nexustools_video_compare_01_main.webp)

## Entradas {#inputs}

Cada lado, A y B, necesita una fuente de imagen: **video_a** (un VIDEO) o **video_frames_a** (un lote IMAGE), y opcionalmente
**audio_a** (un AUDIO). Lo mismo para B.

- **VIDEO**: se envía exactamente tal como llegó.
- **VIDEO + AUDIO**: los fotogramas del VIDEO, a su propia velocidad de fotogramas, con el AUDIO en lugar de su sonido.
- **IMAGE + AUDIO**: un vídeo hecho con los fotogramas a **fps_a** / **fps_b**, con el AUDIO.
- **IMAGE** sola: lo mismo, sin sonido.

Un VIDEO y una IMAGE en el mismo lado, o un AUDIO sin imagen, detienen la ejecución con un mensaje. Nada se recorta, se repite en bucle,
se estira ni se remuestrea. Cuando un AUDIO es más largo que sus fotogramas, se mantiene completo en el VIDEO enviado, pero ComfyUI corta
el sonido en el último fotograma al guardar el vídeo; la línea bajo el reproductor lo indica. Un lado VIDEO + AUDIO decodifica todos los
fotogramas en memoria: deja los clips largos como VIDEO solo.

## Modos de visualización {#display-modes}

La segunda fila elige cómo se comparan las imágenes:

- **Wipe ↔** / **Wipe ↕**: A a un lado de un divisor, B al otro. Arrastra sobre la imagen para mover el divisor.
- **Side** / **Stack**: A y B uno al lado del otro, o uno encima del otro.
- **Overlay**: B sobre A, semitransparente. Arrastra por la imagen para ajustar la opacidad de B.
- **Diff**: la diferencia entre A y B: negro donde son iguales.
- **A/B**: un vídeo cada vez, cambiado con el gran selector **A** | **B**.

Un clic en la imagen reproduce o pausa; un arrastre solo mueve el divisor o ajusta la opacidad, nunca inicia ni detiene la reproducción.
Las etiquetas **A** y **B** marcan cada vídeo ([Ajustes](#settings)); un pequeño altavoz marca el que oyes. La pantalla completa (el icono cuadrado)
muestra solo la imagen. **Waveform** | **Mini** (a la derecha de la fila de transporte): Mini sustituye las formas de onda y la fila de transporte por una
fila de reproductor compacta (reproducir, barra de búsqueda, tiempo, volumen, pantalla completa) y cede su espacio a la imagen. Al
cambiar se mantienen el cabezal y si está reproduciendo.

## Imagen y sonido {#picture-and-sound}

**Compare** elige qué comparas:

- **Both**: imágenes y sonido. **Hear Auto** reproduce el sonido del lado que la imagen muestra más: el lado mayor de un wipe, B desde el 50 %
  de opacidad en Overlay, el vídeo mostrado en A/B, A en los demás casos. **Hear A** / **Hear B** lo anulan.
- **Video**: los modos de visualización comparan las imágenes; el sonido se queda en el lado elegido en Hear (A en Auto).
- **Audio**: una sola imagen (**Show A** / **Show B**) mientras Hear cambia el sonido. Con **Wipe ↔** o **Wipe ↕**, el divisor sigue sobre esa imagen: arrástralo más allá del centro para oír A o B.

El gran selector **A** | **B** (abajo a la derecha) cambia lo que el modo permite cambiar: la imagen y el sonido en A/B, el sonido en los
demás modos (las composiciones wipe, side, stack, overlay y diff se quedan como están). En Compare Video cambia la imagen solo en A/B; en
Compare Audio, solo el sonido (Show elige la imagen). Un sonido elegido con el selector sustituye a Hear Auto hasta que vuelvas a pulsar
Auto. El selector es solo para la vista previa: nunca envía nada y nunca cambia la elección de Pass.

Solo suena un sonido a la vez; el cambio es instantáneo, sin reiniciar la reproducción. Un vídeo sin audio no se puede oír, y su forma de
onda lo indica. **Match** (Volume Match) baja el lado más fuerte al nivel del más bajo, solo para escuchar. Los deslizadores junto a las
formas de onda ajustan el volumen de escucha de cada lado.

El pequeño icono de nivel identifica **Match**: iguala el volumen de escucha de los dos vídeos sin modificar el audio original.

## Línea de tiempo, formas de onda y regiones {#timeline-waveforms-and-regions}

Las dos formas de onda, **A** arriba y **B** abajo, comparten una línea de tiempo, un cabezal de reproducción y un conjunto de regiones, y
los dos reproductores siguen las mismas regiones y el mismo bucle. Funcionan como en Load Audio: un clic reproduce o pausa (en una región:
reproduce desde ella), arrastra el triángulo del cabezal, dibuja, mueve, redimensiona y borra regiones en cualquiera de las dos formas de
onda. **FULL** | **TRIM** | **MERGE** eligen qué se reproduce: FULL toda la línea de tiempo, en silencio fuera de las regiones; TRIM desde
el inicio de la primera región hasta el final de la última, con los huecos en silencio; MERGE las regiones una tras otra. **Loop** repite
la región seleccionada en FULL, todo el resultado en TRIM y MERGE; un doble clic en una región la repite sola. Las regiones sirven solo
para escuchar y mirar: Send siempre envía el vídeo completo.

La fila de transporte también tiene **◀|** / **|▶** (un fotograma de A), la velocidad (de 0,25× a 2×, para ambos vídeos), el tiempo del
cabezal y la goma (elimina todas las regiones).

## Offset {#offset}

**Offset B** mueve B, imagen y sonido juntos, respecto a A: **+** B empieza más tarde, **−** B empieza antes. Pulsa **Offset B** y
arrastra la forma de onda B a la izquierda o a la derecha: el offset, la forma de onda y la reproducción siguen el arrastre. Mientras
Offset B está activo, la forma de onda B solo se mueve: no reproduce, no busca ni edita regiones; pulsa Offset B de nuevo para volver.
**Move**: **−1f** / **+1f** (un fotograma de B, a la velocidad de fotogramas propia de B), **−10ms** / **+10ms**. **Reset Offset** lo
devuelve a 0.

La línea de tiempo va del primer inicio al último final: donde un vídeo no existe (antes de su inicio, después de su final), su imagen es
negra y no suena. Cambiar el offset nunca mueve, recorta ni borra las regiones: mantienen su lugar en el tiempo.

La línea bajo el reproductor indica el tamaño, la velocidad de fotogramas, la duración y el audio de cada vídeo; su tooltip da la duración
de cada flujo (vídeo, audio, contenedor). La línea de tiempo usa el más largo de ellos; la imagen termina con el flujo de vídeo. El avance
por fotogramas usa la velocidad de fotogramas que declara el archivo: con velocidad variable es aproximado.

Mientras exista al menos una región, **Offset B**, **Move** y **Reset Offset** aparecen en gris: el offset sigue mostrado y aplicado, pero
no puede cambiar. Elimine todas las regiones para volver a cambiarlo; el **Reset** general sigue restableciendo ambos. Al final natural,
cada vídeo conserva su último fotograma (uno más corto queda en negro, porque ya no existe); Play vuelve a empezar desde el inicio del
rango.

## Reset {#reset}

**Reset** (arriba a la derecha) devuelve este Video Compare a sus valores por defecto tras una confirmación: modo de visualización,
Compare, Hear, offset, regiones, cabezal, velocidad, bucle, volúmenes, Volume Match, Waveform | Mini, etiquetas, Pause | Pass y la
elección de Pass. Las entradas y los vídeos del reproductor se mantienen. Reset nunca envía nada, nunca termina una Pause en espera y
nunca pone una ejecución en cola.

## Pause y Pass {#pause-and-pass}

La fila Send está encima de **Pause** | **Pass**:

- **Pass**: el vídeo elegido a la derecha (**Send A** | **Send B**) sigue adelante de inmediato.
- **Pause**: la ejecución se detiene en Video Compare, con los dos vídeos en el reproductor, y termina: la cola queda libre y ComfyUI
  inactivo mientras compara. **Send A** o **Send B** a la izquierda ejecuta luego lo que sigue a Video Compare con ese vídeo, entero, tal
  como lo tenía la ejecución. Pause notifica una sola vez, según su ajuste Notifications.

Los botones del modo que no se usa siguen visibles, en gris. Send funciona como Continue en los demás nodos NexusTools: los nodos antes de
Video Compare no se ejecutan de nuevo, y puede volver a enviar (el otro vídeo, o el mismo tras cambiar lo que sigue) mientras los botones
sigan encendidos. Un Send nunca cambia la elección de Pass. El modo de visualización, el offset, las regiones y los demás ajustes del
reproductor sirven solo para comparar: nunca cambian el vídeo enviado.

Send se rechaza, indicando el motivo, cuando algo antes de Video Compare cambió desde la ejecución, cuando cambió un archivo de origen o
cuando los vídeos ya no se conservan (ComfyUI se reinició, o una ejecución más reciente de este nodo los reemplazó): vuelva a ejecutar el
workflow. ComfyUI conserva los vídeos de la última ejecución en Pause de cada Video Compare, y solo unos pocos en total; los vídeos
creados a partir de fotogramas ocupan memoria hasta entonces. Tras recargar la página, Send vuelve a funcionar mientras ComfyUI los
conserve.

**API y ejecuciones sin interfaz**: una ejecución en Pause se detiene en Video Compare y termina; lo que sigue no se ejecuta. Use Pass
para las ejecuciones desatendidas. Pause dentro de un subgrafo se rechaza: use Pass, o mueva Video Compare al workflow raíz.

**Después de otras pausas de NexusTools**: cuando nodos en Pause anteriores (Speaker Diarization, Mixer, Save Video…) retienen la
ejecución, Video Compare solo se ejecuta una vez que se continúan. Hasta entonces sus botones Send siguen en gris y la línea de debajo
indica *Waiting for \<nodo\> (Continue)*: pulse Continue en ese nodo (*Update output* en un Voice Changer, que la línea nombra entonces); Send A / Send B se encienden cuando Video Compare se pausa.

## Ajustes {#settings}

El panel ⚙: **Workflow** (Behavior, Pause o Pass), **Display** (las etiquetas A / B mostradas u ocultas, los colores A y B usados para las
etiquetas, formas de onda y botones Send) y **Notifications** (Global, o las propias de este nodo). **Save** los aplica a este nodo;
**Save as default** hace además que sean los valores con los que empieza cada nuevo Video Compare. **Reset** muestra tus valores por
defecto guardados, **Factory reset** los integrados; no se conserva nada hasta que pulses Save.

![El panel de ajustes de Video Compare: Workflow, Display y Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

El modo de visualización, Compare, Hear, offset, FULL | TRIM | MERGE, regiones, velocidad y volúmenes se guardan con el workflow. Tras
recargar la página vuelve la última comparación, siempre que sus archivos temporales sigan existiendo (hasta que ComfyUI se reinicie).
