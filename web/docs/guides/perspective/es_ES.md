# Perspective {#perspective}

Perspective sitúa el sonido en la escena: cerca del micrófono o lejos, detrás de una puerta, de una pared o de un cristal, a través de una máscara o de un casco, oído por un solo oído, acercándose, alejándose o pasando de largo. Una fuente en movimiento puede tener su efecto Doppler: el tono sube mientras se acerca y baja mientras se aleja, como una sirena que pasa. Perspective cambia el nivel, los agudos, los graves y el tiempo de llegada igual que lo hacen la distancia y los obstáculos; no añade ninguna sala (nada de reverberación).

En el nodo **FX Loader - NexusTools**, abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Perspective**: se añade al final de la cadena (**CHAIN**). También puedes añadir un preset de fábrica que lo use (pestaña **Presets**, consulta el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes se editan en el área **FX** de la tira de canal a la que está conectado el FX Loader: una pista o el Master del [Mixer](#doc/nodes/NexusTools_Mixer), o una tira del [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Oyes cada cambio en directo mientras mueves los controles. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Un personaje fuera de plano, al otro lado de la calle o al fondo del decorado: **Distance**, con **Level** y **Air**, lo hace sonar más bajo y más apagado, «más lejos».
- Una voz en la habitación de al lado, detrás de una puerta o de una ventana, fuera de un coche: los controles de oclusión (la oclusión es un obstáculo entre la fuente y el oyente; **Occl. LP**, **Occl. Loss**, la resonancia).
- Una voz a través de una máscara de gas, de un casco espacial o debajo de una manta: una oclusión suave con una resonancia.
- Una voz cercana e íntima (voz en off, ASMR, pódcast): **Proximity** añade los graves de un micrófono usado muy de cerca.
- Un coche, un dron o un personaje que se acerca, se aleja o pasa de largo: **Motion** con **Doppler**.
- Un pensamiento o una radio que se oyen por un solo oído, en una pista estéreo: **Ear**.
- No sirve para la sala que rodea el sonido (reflexiones, cola de reverberación): eso es [Space](#doc/guides/space); colócalo después de Perspective para una voz lejana en una sala grande. Tampoco para un sonido de teléfono o de radio: eso es [Device](#doc/guides/device). Ni para dar forma al timbre en general: eso es [Tone](#doc/guides/tone). Ni para situar una pista mono a izquierda o derecha: usa el control **Pan** de la pista en el [Mixer](#doc/nodes/NexusTools_Mixer).

## Ajustes {#settings}

En el área FX del Mixer y del Voice Changer, **Simple** muestra los ajustes esenciales (**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**) y **Advanced** los muestra todos. Un ajuste oculto conserva su valor y se sigue aplicando (consulta [Controles de los FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, luego los ajustes que le dan los presets de fábrica, con el nombre de cada preset: **Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast**; y después tus propios presets guardados. Al mover un control, el perfil aparece como modificado (por ejemplo **Behind Door · Modified**, o **Custom**). **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Motion** (**Static** por defecto): **Static**: la fuente se queda a la distancia **Distance**. **Approaching**: va de **From** a **To**. **Moving Away**: de **To** a **From**. **Pass-By**: pasa por delante del oyente: está en **From** al empezar y al terminar el movimiento, y en **To** (el punto más cercano) a mitad de recorrido.
- **Distance** (visible con Static; de 0,05 a 500 m; 5 m por defecto): a qué distancia está la fuente. **Más alto**: más bajo (con **Level**) y más apagado (con **Air**). **Más bajo**: más fuerte y más brillante; más cerca que **Ref.**, suena más fuerte que el original.
- **From** (visible con un movimiento; de 0,5 a 500 m; 20 m por defecto): con Approaching / Moving Away, la distancia lejana; con Pass-By, la distancia en los dos extremos.
- **To** (visible con un movimiento; de 0,5 a 500 m; 1,5 m por defecto): con Approaching / Moving Away, la distancia cercana; con Pass-By, la distancia más corta.
- **Start** (visible con un movimiento; de 0 a 600 s; 0,5 s por defecto): cuándo empieza el movimiento, en segundos de la línea de tiempo. Con Approaching / Moving Away, antes de ese momento la fuente espera en su primera distancia. Con Pass-By, la fuente se mueve todo el tiempo a velocidad constante y está en **From** en el instante **Start**.
- **Duration** (visible con un movimiento; de 0,1 a 600 s; 4 s por defecto): cuánto dura el movimiento. Approaching y Moving Away arrancan y frenan con suavidad, y luego la fuente se queda en su última distancia; Pass-By sigue alejándose después. **Más bajo**: un movimiento más rápido y un efecto Doppler más fuerte.
- **Doppler** (visible con un movimiento; de 0 a 100 %; 100 % por defecto): la intensidad del cambio de tono de una fuente en movimiento. **100 %**: el efecto real, con el sonido viajando a 343 m/s. **Más bajo**: un cambio de tono menor. **0 %**: ninguno.
- **Ref.** (Reference distance, la distancia de referencia; de 0,1 a 10 m; 1 m por defecto): la distancia a la que el sonido conserva su propio nivel y a partir de la cual **Air** empieza a apagarlo.
- **Level** (Level Follow; de 0 a 100 %; 100 % por defecto): cuánto sigue el nivel a la distancia. **100 %**: la ley natural, -6 dB cada vez que la distancia se duplica más allá de **Ref.** (5 m con una Ref. de 1 m: unos -14 dB). **Más bajo**: una caída más suave. **0 %**: el nivel no cambia; solo cambian el timbre y el tiempo de llegada.
- **Air** (Off / On; On por defecto): los agudos que absorbe el aire con la distancia. Las frecuencias por encima de unos 5 kHz bajan 0,08 dB por metro más allá de **Ref.**, 24 dB como máximo. Sutil de cerca, claramente más apagado a partir de 50 a 100 m.
- **Proximity** (de -12 a +12 dB; 0 dB por defecto): los graves de más que capta un micrófono muy cerca de la boca: realza o recorta las frecuencias por debajo de unos 120 Hz. **Más alto**: más cálido y más lleno, «pegado al micro». **Más bajo**: más fino, como con un micrófono lejano o pequeño. No sigue a **Distance**: ajústalo tú.
- **Occl. LP** (Occlusion Low-Pass; de 0 a 20000 Hz; Off por defecto): la frecuencia más alta que todavía atraviesa el obstáculo (puerta, pared, máscara); todo lo que queda por encima se corta. **Off** en 0. **Más bajo**: más ahogado (una pared, hacia 400 Hz; una puerta, hacia 900 Hz; un cristal, hacia 3500 Hz). **Más alto**: un obstáculo más ligero.
- **Occl. Slope** (Occlusion Slope; activo cuando **Occl. LP** está activo; **12 dB/oct** o **24 dB/oct**; 12 dB/oct por defecto): lo bruscamente que se cortan los agudos por encima de **Occl. LP**. **24 dB/oct**: un obstáculo grueso y sólido. **12 dB/oct**: más suave, más natural para un cristal o una tela.
- **Occl. Loss** (Occlusion Loss; de 0 a 60 dB; 0 dB por defecto): el nivel que se pierde a través del obstáculo, sea cual sea **Occl. LP**.
- **Res. Freq** (Resonance Frequency, la frecuencia de resonancia; de 0 a 8000 Hz; Off por defecto): la resonancia propia del obstáculo, la nota en la que vibra (el retumbe de una puerta, el zumbido de un casco). **Off** en 0.
- **Res. Gain** (Resonance Gain, la ganancia de la resonancia; activo cuando **Res. Freq** está activo; de -12 a +18 dB; 0 dB por defecto): cuánto se realza o se recorta la resonancia. A 0 dB, la resonancia no hace nada.
- **Res. Q** (Resonance Q; activo cuando **Res. Freq** está activo; de 0,3 a 10; 1,5 por defecto): lo estrecha que es la resonancia. **Más alto**: una nota estrecha que resuena. **Más bajo**: una coloración amplia.
- **Ear** (**Both**, **Left** o **Right**; **Both** por defecto): se oye por un solo oído, en una pista estéreo: el otro oído recibe el sonido más apagado, 7 dB más bajo y 0,65 ms más tarde (la sombra de la cabeza). Una pista mono sigue siendo mono: sitúala con su control **Pan**.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Dentro del efecto, el orden es: el obstáculo (**Occl. LP**, la resonancia, **Occl. Loss**), luego **Proximity**, luego la distancia (**Air**, el retraso del Doppler, **Level**) y, por último, **Ear**.
- **Distance** (o, con un movimiento, la distancia que va cambiando) controla **Level** y **Air**, los dos medidos a partir de **Ref.**. Con **Level** al 0 % y **Air** en Off, **Distance** no hace nada en una fuente estática.
- En los presets de obstáculo (**Behind Door** ... **Through Helmet**), **Distance** es igual a **Ref.** (1 m): el cambio de nivel viene solo de **Occl. Loss**. Los presets de distancia cambian el nivel a propósito (una voz lejana suena más baja); los presets de voz cercana (**Close**, **Voice Over**, **Radio Announcer**, **Podcast**) lo conservan con **Level** al 0 % y **Air** en Off.
- **Default** es una fuente a 5 m con **Level** al 100 %: al añadir Perspective, el sonido baja unos 14 dB. Para compensarlo, sube la pista o baja **Level**.
- Con un movimiento, **Doppler** hace que el sonido llegue más tarde cuanto más lejos está la fuente de su punto más cercano (aproximadamente 1 s por cada 343 m al 100 %), como en la realidad: el cambio de tono nace de ese retraso que va cambiando.
- En una pista estéreo, **Pass-By** también lleva la fuente de izquierda a derecha mientras pasa.

## Usos cinematográficos {#cinematic-uses}

- Voz fuera de plano: **Distant** (8 m, **Level** 50 %) o **Very Distant** (30 m); añade un [Space](#doc/guides/space) después para la sala.
- Una discusión en la habitación de al lado: **Behind Wall** (**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, una resonancia a 120 Hz) o **Next Room** (1500 Hz, 6 dB).
- Alguien que llama a la puerta y habla desde fuera: **Behind Door** (900 Hz, 24 dB/oct, 8 dB, una resonancia a 250 Hz).
- Un escaparate o el cristal de una sala de control: **Behind Glass** (3500 Hz, 12 dB/oct, 10 dB, una resonancia estrecha a 2200 Hz).
- Dentro o fuera de un coche: **Inside Vehicle**, **Outside Vehicle**.
- Máscara de gas o astronauta: **Through Mask** (un corte ligero a 4500 Hz), **Through Helmet** (2500 Hz con una resonancia a 650 Hz a +8 dB); combínalo con un Device para la radio.
- Narración o pódcast: **Voice Over**, **Radio Announcer**, **Podcast** (0,3 m, **Proximity** de +2 a +5 dB, nivel conservado).
- Un coche que pasa: **Doppler** (Pass-By de 30 m a 3 m en 4,6 s); **Approaching** y **Moving Away** (de 25 m a 1,5 m en 4,2 s) para una llegada o una salida. Ajusta **Start** al momento de la escena.
- Un pitido en el oído después de una explosión: el preset **Tinnitus** (familia Creative) usa el ahogamiento de Perspective.

## Limitaciones {#limitations}

- No simula una sala ni es un panoramizador 3D: no hay reflexiones, ni altura, ni delante o detrás. Para la sala, usa [Space](#doc/guides/space).
- **Ear** y el paneo de Pass-By solo funcionan en pistas estéreo; una pista mono sigue siendo mono.
- Con **Doppler** activo, el sonido llega con retraso mientras la fuente está lejos (hasta unos 1,5 s a 500 m): el comienzo de un sonido Approaching llega tarde, y el final de un sonido Moving Away o Pass-By pasa del final del audio. Perspective no tiene **Extend**: esa parte se apaga con un fundido al final, salvo que otro efecto de la misma cadena con **Extend** activado (en una pista del Mixer o en el Master) conserve la cola.
