# Glosario {#glossary}

Los términos técnicos que se usan en NexusTools y en su Ayuda, agrupados por ámbito. Los nombres que aparecen en la interfaz
(nodos, entradas, botones, opciones) se escriben tal como los muestra ComfyUI.

## ComfyUI y workflows {#comfyui-and-workflows}

- **Nodo**: una caja de un workflow. Recibe valores en sus entradas, hace una sola tarea y entrega el resultado en sus salidas.
- **Nodo personalizado (custom node)**: un nodo que no viene con el propio ComfyUI; NexusTools es un paquete de nodos
  personalizados.
- **Workflow**: un grafo de nodos enlazados, que se guarda como archivo JSON y se ejecuta en su conjunto.
- **Lienzo (canvas)**: la zona de ComfyUI donde se muestran y se editan los nodos y los enlaces del workflow.
- **Socket (entrada / salida)**: un punto de conexión de un nodo. Un enlace une una salida con una entrada del mismo tipo, por
  ejemplo AUDIO con AUDIO.
- **Widget**: un control dibujado en un nodo (un número, una lista, un campo de texto) que fija directamente uno de sus valores.
- **Barra de herramientas de selección (selection toolbox)**: la pequeña barra que ComfyUI muestra encima del nodo
  seleccionado. NexusTools añade ahí sus botones **?** (Ayuda) y **⚙** (los ajustes del nodo).
- **Grupo**: un marco alrededor de varios nodos en el lienzo. Un grupo entero puede ponerse en mute o en bypass; el nodo
  [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) de NexusTools lee ese estado.
- **Mute / Bypass**: modos de un nodo en ComfyUI. Un nodo en mute no se ejecuta; un nodo en bypass deja pasar sus entradas sin
  cambios.
- **Subgrafo**: un grupo de nodos empaquetado en un solo nodo, que se puede abrir para editar su interior.
- **Ejecución (cola)**: enviar el workflow a ComfyUI para que lo ejecute; las ejecuciones esperan su turno en la cola.
- **Pause / Pass**: el conmutador de algunos nodos NexusTools. **Pause** detiene el workflow en ese nodo para que puedas revisar
  o editar el resultado antes de que se ejecute el resto; **Pass** deja que el workflow siga de largo.
- **Continue**: tras una pausa, ejecuta lo que viene después del nodo en pausa, reutilizando su resultado en lugar de volver a
  calcularlo.
- **Regenerate**: un botón que vuelve a ejecutar un nodo NexusTools con sus ajustes actuales, por ejemplo después de cambiar uno.
- **Preset**: un conjunto de ajustes guardado que se puede volver a cargar, como un preset de Track o de Master del Mixer (un
  archivo JSON).
- **Carpeta de modelos**: una carpeta donde ComfyUI busca archivos de modelo, como `ComfyUI/models/diarization`; se pueden
  declarar más carpetas en `extra_model_paths.yaml`.

## Audio y mezcla {#audio-and-mixing}

- **Señal de audio**: el sonido en sí, una serie de muestras a lo largo del tiempo.
- **Forma de onda**: el dibujo de una señal de audio a lo largo del tiempo, que sirve para verla y editarla. Muestra la señal; no
  es la señal.
- **Muestra (sample)**: un valor de una señal de audio en un instante. **Frecuencia de muestreo (sample rate)**: cuántas muestras
  hay por segundo, por ejemplo 48 kHz.
- **Canal**: un flujo de una señal de audio: el mono tiene un canal y el estéreo, dos (izquierdo y derecho).
- **Pista**: una fuente de audio en un mezclador, con sus propios ajustes. Una pista puede ser mono o estéreo: una pista no es
  un canal.
- **Tira de canal (channel strip)**: la columna de un mezclador que controla una pista o el master: su nivel, panorama, EQ,
  efectos y medidor.
- **Master**: la tira donde todas las pistas se suman en la mezcla estéreo final.
- **Nivel / Ganancia**: lo fuerte que suena una señal, en decibelios. Subir la ganancia la hace sonar más fuerte; bajarla, más
  flojo.
- **dB / dBFS**: los decibelios miden relaciones de nivel; el dBFS mide un nivel digital respecto a la escala completa, donde
  0 dBFS es el nivel más alto que puede alcanzar una muestra.
- **Pico**: el nivel más alto que alcanza una señal. **Clipping**: lo que ocurre cuando una señal supera 0 dBFS y sus crestas
  quedan cortadas, una distorsión audible.
- **Medidor de nivel / Vúmetro (VU meter)**: una indicación del nivel. Un medidor de picos sigue cada pico; un vúmetro muestra un
  nivel promediado, más cercano al volumen que percibes.
- **Panorama (pan)**: dónde se sitúa un sonido entre los altavoces izquierdo y derecho.
- **EQ (ecualizador)**: sube o baja las bandas de frecuencia que eliges para cambiar el timbre de un sonido.
- **Efecto (FX) / Cadena de efectos (FX chain)**: un procesado que se aplica al sonido, como un compresor; una cadena de efectos
  son varios efectos en un orden fijo.
- **Umbral (threshold)**: el nivel a partir del cual empieza a actuar un efecto como un compresor o un gate.
- **Compresión**: bajar las partes fuertes que superan un umbral, para que el nivel sea más uniforme.
- **Limitador**: un compresor fuerte que mantiene el nivel por debajo de un techo.
- **Gate / Expansor**: baja las partes flojas que quedan por debajo de un umbral, como el ruido de fondo entre palabras.
- **Reverberación (reverb)**: las múltiples reflexiones que hacen que un sonido parezca estar en una habitación, una sala o una
  cueva.
- **Wet / Dry**: el sonido procesado (wet) y el sonido original (dry); la proporción entre los dos en un efecto decide cuánto se
  nota.
- **Bypass (efecto)**: un efecto desactivado que sigue en su cadena; el sonido pasa sin cambios.
- **Región**: una parte de la línea de tiempo de un archivo de audio, dibujada sobre su forma de onda, que un nodo conserva,
  reproduce o edita.
- **Línea de tiempo**: el eje temporal de un sonido o de un vídeo, desde su inicio hasta su final.
- **FULL / TRIM / MERGE**: cómo coloca NexusTools las regiones en la línea de tiempo de la salida: FULL conserva toda la línea de
  tiempo, con silencio fuera de las regiones; TRIM conserva desde la primera región hasta la última; MERGE une las regiones una
  tras otra.
- **Cabezal de reproducción**: el marcador de la posición de reproducción actual en una línea de tiempo.
- **Bucle (loop)**: reproducir una parte una y otra vez.
- **Monitorización**: escuchar el sonido mientras trabajas en él, antes de una ejecución o sin ella, como la reproducción en
  directo del Mixer.

## Vídeo y postproducción {#video-and-post-production}

- **Fotograma (frame)**: una imagen fija de un vídeo.
- **Velocidad de fotogramas (FPS)**: cuántos fotogramas muestra un vídeo por segundo. No es la frecuencia de muestreo del audio.
- **CFR / VFR**: velocidad de fotogramas constante (todos los fotogramas duran lo mismo) y velocidad de fotogramas variable (la
  duración de los fotogramas varía, como en muchas grabaciones de móvil).
- **Codec**: el método que comprime el vídeo o el audio, como H.264, H.265 o AAC.
- **Contenedor**: el formato de archivo que contiene los flujos, como MP4 o MKV. Un mismo contenedor puede llevar codecs
  distintos.
- **Codificación / Recodificación (encode / re-encode)**: comprimir con un codec; recodificar es descodificar y volver a
  comprimir, mientras que una copia conserva los datos originales sin cambios.
- **Clip**: un fragmento de vídeo o de audio, procedente de un archivo, colocado en una línea de tiempo.
- **Puntos de entrada / de salida**: dónde empieza y dónde termina una selección en una fuente, como la ventana
  `start_seconds` y `duration_seconds` de Load Audio y Load Video.
- **Reencuadre (crop)**: cortar los bordes de una imagen para cambiar su forma, sin estirarla.

## Diarización de hablantes y modelos de IA {#speaker-diarization-and-ai-models}

- **Diarización de hablantes**: averiguar quién habla y cuándo en una grabación, y asignar cada fragmento de voz a un hablante.
- **Hablante**: una persona que habla en una grabación.
- **Segmentación**: dividir una grabación en fragmentos de voz, el primer paso de la diarización.
- **Solapamiento (overlap)**: los momentos en los que dos hablantes hablan a la vez.
- **Embedding (embedding de hablante)**: una lista de números que describe una voz, como una huella vocal, y sirve para
  distinguir unas voces de otras.
- **Centroide**: una voz de referencia por hablante, construida a partir de los embeddings de ese hablante; el modelo D
  (ERes2Net Fixed Centroids) asigna cada momento de voz al centroide más cercano.
- **Separación de fuentes**: dividir una mezcla en sus partes, como las voces y todo lo demás. No es diarización: la separación
  da `vocals` y `non_vocals`; la diarización distingue a los hablantes.
- **Modelo / Checkpoint**: el archivo que contiene los pesos de un modelo de IA entrenado, como un archivo `.safetensors`,
  `.nemo` u `.onnx`. No hay que confundirlo con un checkpoint de Continue: el resultado en pausa que NexusTools conserva para
  **Continue**.
- **ONNX / Runtime**: ONNX es un formato de modelo portable; un runtime, como `onnxruntime`, es el paquete de Python que lo
  ejecuta.

Consulta también: [Presentación de NexusTools](#doc/guides/overview), [Descarga e instalación de modelos](#doc/models/downloads).
