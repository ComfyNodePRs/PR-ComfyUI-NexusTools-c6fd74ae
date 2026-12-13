# Reverse Reverb {#reverse-reverb}

Reverse Reverb hace que una reverberación crezca antes de cada sonido y se corte justo donde empieza el sonido, como una reverberación reproducida al revés: la clásica voz de fantasma, de sueño o de flashback. Las palabras no se invierten: solo la reverberación va hacia atrás.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Reverse Reverb**: se añade al final de la cadena (**CHAIN**). Los presets de fábrica **Reverse Reverb**, **Ghost** y **Hallucination** de la pestaña **Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX**, o el del extremo derecho de la fila de pestañas del área FX, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Un fantasma, un espíritu, una voz del más allá: cada palabra parece salir aspirada de la nada.
- Sueños, flashbacks, alucinaciones, una voz que se oye dentro de la cabeza: una sensación antinatural, como si el tiempo fuera hacia atrás.
- Una subida dramática que desemboca en una palabra o en un efecto de sonido (un *swoosh* que lleva a un golpe).
- No sirve para una habitación o una sala corrientes: eso es el [Space](#doc/guides/space). Tampoco para repeticiones después del sonido: eso es el [Echo](#doc/guides/echo). No añade nada después del sonido: coloca un Space detrás para tener cola (como hace el preset **Ghost**).

## Ajustes {#settings}

En el área FX del Mixer y del Voice Changer, **Simple** muestra los ajustes esenciales (**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**) y **Advanced** los muestra todos. Un ajuste oculto conserva su valor y se sigue aplicando (consulta [Controles de los FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, luego los perfiles con el nombre de los presets del catálogo que lo usan, **Reverse Reverb**, **Ghost** y **Hallucination** (tabla más abajo), y después tus propios presets guardados. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista Profile o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell** (de 0,1 a 3 s, en pasos de 0,05 s; 1 s por defecto): cuánto dura la subida de la reverberación antes de cada sonido. **Más largo**: una subida lenta e inquietante, con las palabras más fundidas entre sí. **Más corto**: un *whoosh* rápido justo antes de cada palabra, y un texto más fácil de seguir. De 0,5 a 1 s para la voz hablada. En directo, la reproducción va retrasada el tiempo de **Swell** (consulta [Limitaciones](#limitations)).
- **Wet** (de -60 a +12 dB, en pasos de 0,5 dB; -6 dB por defecto): el nivel de la subida. **Dry** (de -60 a +12 dB; 0 dB por defecto): el nivel del sonido original; bájalo para que la voz suene más fantasmal (**Ghost**: -4 dB). **Low Cut** (Off, o de 1 a 1000 Hz; 80 Hz por defecto): quita los graves por debajo de esta frecuencia solo en la subida (un filtro suave de 12 dB/octava).
- La sala, como en [Space](#doc/guides/space): **Length**, **Width** (de 0,3 a 500 m; 30 m y 20 m por defecto), **Height** (de 0,3 a 300 m; 12 m por defecto), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling** (de 0 a 99 %; 85 % por defecto cada uno), **Decay** (de 0,05 a 12 s; 2 s por defecto), **HF Decay** (de 10 a 150 %; 60 % por defecto), **LF Decay** (de 50 a 200 %; 110 % por defecto), **Pre-delay** (de 0 a 200 ms; 0 ms por defecto), **Early Time** (de 10 a 2000 ms; 80 ms por defecto), **Early** (de -24 a +12 dB; 0 dB por defecto), **Late** (de -40 a +12 dB; 0 dB por defecto), **Stereo** (de 0 a 100 %; 70 % por defecto) y **Seed** (de 0 a 9999; 1 por defecto). Cada uno significa lo que explica la página de Space; aquí dan forma a la subida, reproducida al revés (ver más abajo).

| Perfil | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0.9 s | -3 dB | -4 dB |
| Hallucination | 0.6 s | -10 dB | 0 dB |

Los cuatro usan la misma sala: 30 × 20 × 12 m, superficies al 85 %, Decay 2 s, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El efecto calcula la reverberación de la sala (el mismo modelo que [Space](#doc/guides/space)), se queda con sus primeros segundos (tantos como marca **Swell**) y los reproduce al revés delante de cada sonido: el comienzo fuerte de la reverberación cae justo antes del sonido, y su final débil, al principio de la subida. Por eso la subida empieza despacio y se acelera cada vez más hasta llegar al sonido.
- **Decay** da forma a la subida. Con un **Decay** largo comparado con el **Swell**, la subida empieza ya fuerte y crece de forma regular. Con un **Decay** corto, casi no se oye nada hasta justo antes del sonido.
- La subida no puede durar más que la propia reverberación: aproximadamente Pre-delay + 1,3 × Decay (× LF Decay cuando pasa del 100 %) + 0,05 s. Con la sala por defecto (Decay 2 s), unos 2,9 s. Un **Swell** más largo usa entonces toda la reverberación, sin añadir nada más, en directo o en una ejecución.
- **Pre-delay**, reproducido al revés, se convierte en un breve silencio entre el final de la subida y el sonido: un pequeño hueco que deja que cada palabra empiece limpia.
- Las primeras reflexiones son la primera parte de la reverberación; al revés, llegan al final de la subida, justo antes del sonido: con un **Early** más alto se oye un golpe más marcado y vibrante justo antes de cada palabra.
- Cada sonido tiene su propia subida, y todas se suman: en un habla rápida, las subidas de las palabras siguientes ya crecen mientras suena la actual. Un **Swell** más corto o un **Wet** más bajo mantienen las palabras separadas.

## Usos cinematográficos {#cinematic-uses}

- **Reverse Reverb** (**Creative**): el efecto solo (Wet -4 dB) y luego un [Gain](#doc/guides/gain).
- **Ghost** (**Creative**): Reverse Reverb (Swell 0,9 s, Wet -3 dB, Dry -4 dB), luego un chorus lento ([Modulation](#doc/guides/modulation)), un [Tone](#doc/guides/tone) y un [Space](#doc/guides/space) de iglesia que añade la cola detrás de cada palabra.
- **Hallucination** (**Creative**): un vibrato, un ligero [Pitch Shift](#doc/guides/pitch_shift) (+30 cents), un [Echo](#doc/guides/echo) ping-pong y, al final, una Reverse Reverb corta (Swell 0,6 s, Wet -10 dB).
- Una subida que desemboca en una palabra o en un golpe: pon esa frase en su propia pista o región del Mixer con Reverse Reverb, un Swell de 1,5 a 3 s y un **Decay** largo (de 3 a 6 s), para que la subida sea larga y regular.

## Limitaciones {#limitations}

- En directo, el efecto tiene que oír un sonido antes de poder crecer hacia él: lo que oyes va retrasado el tiempo de la subida (**Swell**, o toda la reverberación cuando es más corta; hasta 3 s). El cabezal de reproducción muestra lo que oyes, y el Mixer mantiene sus pistas sincronizadas. Una ejecución no tiene ese retraso.
- Un sonido que está justo al principio del audio no tiene subida delante: la línea de tiempo no cambia y no se añade nada antes del 0. No hay **Extend**: tampoco se añade nada después del audio.
- Una pista mono recibe una subida mono: **Stereo** necesita una pista estéreo.
- La reverberación de la sala se vuelve a calcular con cada cambio de la sala o de **Swell** (en directo, 150 ms después de que dejes de mover un deslizador). **Wet**, **Dry** y **Low Cut** cambian al instante.
