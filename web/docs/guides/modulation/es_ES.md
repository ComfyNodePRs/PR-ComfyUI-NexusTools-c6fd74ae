# Modulation {#modulation}

Modulation pone el sonido en movimiento cambiándolo de forma lenta y regular, una y otra vez: un chorus que engorda una voz, el barrido de un flanger, la oscilación de tono de un vibrato, el nivel que late de un trémolo, el zumbido de robot o de alienígena de un modulador en anillo, y la velocidad inestable de las cintas y los vinilos antiguos.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Modulation**: se añade al final de la cadena (**CHAIN**). Muchos presets de fábrica de la pestaña **Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX**, o el del extremo derecho de la fila de pestañas del área FX, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz más gruesa, doblada o soñadora: **Chorus**.
- Un barrido lento que silba, un color de «avión a reacción» o de androide: **Flanger** con un **Delay** corto.
- Una voz que tiembla (bajo el agua, borracha, enferma, alienígena): **Vibrato**.
- Un nivel que late o palpita (una señal que falla, un pulso parecido al de un helicóptero): **Tremolo**.
- Robots, Daleks, alienígenas, voces metálicas: **Ring**.
- La velocidad inestable de una cinta gastada, de un gramófono o de un disco de vinilo: **Wow / Flutter**.
- No sirve para un cambio de tono fijo: eso es el [Pitch Shift](#doc/guides/pitch_shift). Tampoco para repeticiones: eso es el [Echo](#doc/guides/echo). Ni para ensanchar una pista estéreo: eso es el [Stereo Width](#doc/guides/stereo_width).

## Ajustes {#settings}

- **Profile**: **Default**, luego los perfiles con el nombre de los presets del catálogo que lo usan (tabla más abajo), y después tus propios presets guardados. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista Profile o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type** (**Chorus** por defecto): el tipo de modulación. Los controles que no usa el tipo elegido aparecen atenuados (conservan su valor).
  - **Chorus**: de una a cuatro copias del sonido, cada una ligeramente retrasada en una cantidad que cambia despacio, mezcladas con el original: un sonido más grueso, más ancho, como varias voces a la vez.
  - **Flanger**: una copia, retrasada unos milisegundos en una cantidad que cambia, mezclada con el original: un *whoosh* hueco que barre el sonido.
  - **Vibrato**: solo se oye la copia, con su retraso en movimiento: el tono sube y baja.
  - **Tremolo**: el nivel baja y sube de forma regular.
  - **Ring**: un modulador en anillo. El sonido se multiplica por un tono fijo a **Freq**, que desplaza cada frecuencia de la voz hacia arriba y hacia abajo en Freq. La voz pierde su armonía natural: un sonido metálico, robótico.
  - **Wow / Flutter**: la velocidad de una cinta o de un disco gastados. Una deriva lenta (el *wow*, 0,55 veces por segundo) más otra rápida y más pequeña (el *flutter*, 6,5 veces por segundo, al 15 % de la profundidad); solo se oye la copia.
- **Rate** (de 0,05 a 20 Hz, en pasos de 0,01 Hz hasta 1 Hz y luego de 0,1 Hz; 0,8 Hz por defecto; Chorus, Flanger, Vibrato y Tremolo): la velocidad de la modulación, en ciclos por segundo. **Más lento** (de 0,1 a 1 Hz): un movimiento suave, que flota. **Más rápido** (de 5 a 10 Hz): un temblor nervioso o un aleteo rápido.
- **Depth** (de 0 a 20 ms, en pasos de 0,1 ms; 3 ms por defecto; Chorus, Flanger, Vibrato y Wow / Flutter): la profundidad, es decir, cuánto se mueve el retraso de la copia. **Más**: una oscilación de tono más fuerte y un barrido más amplio. De 1 a 5 ms para un chorus, de 0,3 a 2 ms para un vibrato, de 0,15 a 1,2 ms para cinta y vinilo.
- **Depth** (de 0 a 100 %; 50 % por defecto; Tremolo): cuánto baja el nivel. **100 %**: hasta el silencio en cada ciclo. **Menos**: un pulso suave.
- **Delay** (de 0,1 a 50 ms, en pasos de 0,1 ms; 18 ms por defecto; Chorus y Flanger): cuánto se retrasan las copias antes de que **Depth** las mueva. De 15 a 30 ms para un chorus, de 0,5 a 5 ms para un flanger (los 18 ms por defecto son un valor de chorus: bájalo para un flanger).
- **Voices** (de 1 a 4; 2 por defecto; Chorus): cuántas copias. **Más**: un conjunto más grueso. Sus movimientos se reparten por igual a lo largo del ciclo.
- **Freq** (de 1 a 2000 Hz; 60 Hz por defecto; Ring): el tono del modulador en anillo. **Bajo** (de 30 a 60 Hz): un robot que zumba. **Más alto** (de 200 a 500 Hz): un sonido metálico, alienígena, y palabras más difíciles de seguir. Por debajo de unos 10 Hz suena más bien como un trémolo rápido.
- **Mix** (de 0 a 100 %; 40 % por defecto; Chorus, Flanger y Ring): cuánto sonido modulado se oye, mezclado con el original. **0 %**: solo el original. **100 %**: solo el sonido modulado. Vibrato, Tremolo y Wow / Flutter se aplican siempre por completo.

| Perfil | Type | Ajustes |
|---|---|---|
| Default | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1.2 ms |
| Underwater | Vibrato | Rate 0.3 Hz, Depth 1.5 ms |
| Ghost | Chorus | Rate 0.8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0.25 Hz, Depth 1 ms, Delay 1.5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0.4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0.8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0.4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0.8 ms |
| Hallucination | Vibrato | Rate 0.9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0.8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0.3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0.3 ms |
| Early Talkies | Wow / Flutter | Depth 0.5 ms |
| Analog Tape | Wow / Flutter | Depth 0.25 ms |
| Vinyl | Wow / Flutter | Depth 0.15 ms |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Los controles que oculta un tipo conservan sus valores: al volver a ese tipo en **Type**, reaparecen tal como estaban.
- Con Chorus, Flanger, Vibrato y Wow / Flutter, la oscilación de tono crece a la vez con **Depth** y con **Rate**: un Rate rápido pide un Depth pequeño (**Alien 2**: 7 Hz, 0,4 ms); uno lento admite más (**Underwater**: 0,3 Hz, 1,5 ms).
- **Delay** marca el carácter de Chorus y Flanger: hacia 1 ms, un flanger que barre; a partir de unos 15 ms, voces separadas (un chorus, una voz doblada).
- **Wow / Flutter** no tiene Rate: sus dos velocidades son fijas, y solo **Depth** decide lo gastada que suena la cinta. **Ring** tampoco tiene Rate: **Freq** es su única velocidad.
- En una pista estéreo, Chorus y Flanger adelantan el canal derecho un cuarto de ciclo respecto al izquierdo: una imagen más ancha y en movimiento. Vibrato, Tremolo, Ring y Wow / Flutter son iguales en los dos canales.
- El movimiento sigue la línea de tiempo: es el mismo en cada ejecución, después de un Continue y después de saltar a otro punto en la reproducción en directo.

## Usos cinematográficos {#cinematic-uses}

- Grabaciones antiguas: **Gramophone** (**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape** y **Vinyl** (**Processing**) usan **Wow / Flutter**, desde 1,2 ms (un gramófono gastado) hasta 0,15 ms (un buen disco), con ruido y un [Device](#doc/guides/device) o un [Tone](#doc/guides/tone). **Memory** (**Creative**: 0,8 ms) da la misma inestabilidad a una voz recordada.
- Robots y criaturas: **Robot** (Ring 50 Hz, Mix 80 %, y luego un [Echo](#doc/guides/echo) corto), **Cyborg** (Ring 55 Hz), **Monster** (Ring 35 Hz, Mix 30 %, después de un [Pitch Shift](#doc/guides/pitch_shift) hacia abajo), **Alien** (un modulador en anillo a 380 Hz y un vibrato rápido, después de un cambio de tono hacia arriba), **Android** (un flanger lento, Delay 1,5 ms).
- Sueños y lo sobrenatural: **Ghost** y **Dream** (un chorus lento, Mix 50 %), **Telepathy** (3 voces), **Hallucination** (un vibrato), **Inner Voice** (un chorus tenue, Mix 15 %).
- **Double Voice** (**Creative**): una sola voz de chorus retrasada 25 ms, que se mueve despacio, más unos pocos cents de cambio de tono: el mismo actor dos veces.
- **Underwater** (**Space**): un vibrato lento después de una sala oscura.

## Limitaciones {#limitations}

- **Flanger** no tiene realimentación: es un barrido suave, no el «avión a reacción» fuerte y resonante de un flanger de hardware.
- **Ring** con **Mix** al 100 % no deja nada de la voz original, solo su copia desplazada: mézclalo con el original (los perfiles de fábrica usan del 25 al 80 %).
- El movimiento es siempre una onda suave y regular (una senoide): ninguna otra forma, ninguna sincronización con el tempo, ningún movimiento aleatorio. Las voces del chorus solo se diferencian por su posición en el ciclo.
- Vibrato y Wow / Flutter retrasan un poco el sonido (Vibrato, al menos 0,5 ms; Wow / Flutter, unos 2 ms o más): no se oye por sí solo, pero se nota si mezclas la misma voz sin procesar en otra pista.
- No hay **Extend**: los pocos milisegundos que pasan del final del audio se cortan con un fundido de 10 ms.
- En directo y en una ejecución suena igual.
