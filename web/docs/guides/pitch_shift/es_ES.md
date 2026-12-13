# Pitch Shift {#pitch-shift}

Pitch Shift hace más aguda o más grave una voz o un sonido sin cambiar su duración, solo o mezclado con el original: demonios y monstruos (hacia abajo), alienígenas y criaturas pequeñas (hacia arriba), una voz doblada (unos pocos cents), una voz disfrazada.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el campo de búsqueda) y haz clic en **Pitch Shift**: se añade al final de la cadena (**CHAIN**). Varios presets de fábrica de la pestaña **Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX**, o el del extremo derecho de la fila de pestañas del área FX, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz más grave, más grande, más amenazadora (un demonio, un monstruo, un gigante): desde unos semitonos hasta una octava hacia abajo.
- Una voz más aguda y más pequeña (un alienígena, una criatura, un personaje de dibujos animados): unos semitonos hacia arriba.
- Dos voces a la vez: el original mezclado con una copia desplazada (una octava hacia abajo para un demonio; unos pocos cents para una voz doblada, ligeramente irreal).
- Colocarlo en una cadena antes o después de otros efectos (por ejemplo, antes de un modulador en anillo), algo que el control **Pitch** de la propia tira no permite.
- No sirve para cambiar la velocidad: para que el habla vaya más lenta o más rápida (cambia su duración y se conserva el tono), usa el control **Speed** de la tira ([Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). Tampoco para una voz que tiembla: eso es el tipo **Vibrato** de [Modulation](#doc/guides/modulation). Ni para convertir una voz en la de otra persona: eso es el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Ajustes {#settings}

- **Profile**: **Default**, luego los perfiles con el nombre de los presets del catálogo que lo usan (tabla más abajo), y después tus propios presets guardados. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista Profile o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones** (de -12 a +12 st, en pasos de 1; -3 st por defecto): el cambio de tono en semitonos (st), los escalones de una escala musical; ±12 es una octava. **Hacia abajo**: más grave, más grande, más oscuro. **Hacia arriba**: más agudo, más pequeño, más fino. La duración no cambia.
- **Cents** (de -100 a +100 ct, en pasos de 1; 0 ct por defecto): un ajuste fino del tono, en centésimas de semitono, que se suma a **Semitones**. De 10 a 30 cents mezclados con el original: una voz doblada, ligeramente desafinada.
- **Mix** (de 0 a 100 %; 100 % por defecto; activo cuando **Semitones** o **Cents** no está en 0): cuánto se oye la voz desplazada, mezclada con el original. **100 %**: solo la voz desplazada. **Hacia el 50 %**: dos voces a la vez, la original y la desplazada. **0 %**: solo el original.

| Perfil | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El desplazamiento total es **Semitones** + **Cents** / 100. Cuando da 0 (por ejemplo, -1 st y +100 ct), el efecto deja pasar el sonido intacto y **Mix** no hace nada.
- Los formantes (las resonancias de la garganta y de la boca que dan a una voz su carácter) se desplazan con el tono: hacia abajo, la voz también suena más grande, como la de una persona más corpulenta; hacia arriba, más pequeña, como la de un niño o un dibujo animado. No es la misma persona hablando más agudo o más grave, y esto no se puede corregir.
- Dos Pitch Shift seguidos: el segundo desplaza todo lo que sale del primero, original incluido. El preset **Demon** (-12 st al 45 % y luego -5 st al 50 %) superpone al original voces 5, 12 y 17 semitonos más graves.
- Al mezclar (**Mix** por debajo del 100 %), la voz desplazada y el original se mantienen sincronizados, en directo y en una ejecución.

## Usos cinematográficos {#cinematic-uses}

- **Demon** (**Creative**): dos Pitch Shift (-12 st al 45 % y luego -5 st al 50 %), una [Saturation](#doc/guides/saturation), un [Tone](#doc/guides/tone) y un [Space](#doc/guides/space) grande. **Demon in Cathedral** (**Combination**) lo coloca en una catedral.
- **Monster** (-7 st, 85 %) antes de un modulador en anillo grave ([Modulation](#doc/guides/modulation)); **Cyborg** (-3 st, 50 %) antes de un modulador en anillo, un [Device](#doc/guides/device) y un [Echo](#doc/guides/echo) corto.
- **Alien** (+5 st, 50 %) antes de un modulador en anillo y un vibrato rápido.
- **Double Voice** (+18 ct, 50 %) antes de un chorus de una sola voz; **Hallucination** (+30 ct, 40 %) dentro de una cadena onírica.
- **Slow Motion** (-5 st, 100 %): una voz más grave, como en un plano a cámara lenta, y luego un [Tone](#doc/guides/tone) y un [Space](#doc/guides/space) grande; la duración no cambia.
- **Anonymous** (-4 st, 100 %) seguido de un [Device](#doc/guides/device) y un [Tone](#doc/guides/tone): un disfraz de voz creativo, no una anonimización garantizada (la voz todavía puede reconocerse).

## Limitaciones {#limitations}

- El tono se cambia cortando el sonido en trozos cortos que se solapan y reproduciéndolos más rápido o más despacio (el método del Voice Changer). Los desplazamientos grandes, sobre todo hacia arriba, pueden sonar granulosos, con efecto de fase o ligeramente «doblados» en las consonantes y en los transitorios (los ataques bruscos del sonido); la música, el ruido y varias voces a la vez lo sufren más que una voz sola.
- En directo usa el motor de cambio de tono en directo del Voice Changer, que retrasa el sonido unos 30 a 60 ms (más en los desplazamientos hacia abajo); el Mixer mantiene sus pistas sincronizadas. Una ejecución da un resultado muy parecido a lo que oíste en directo, pero no idéntico muestra a muestra.
- No hay **Extend** ni cola: la duración nunca cambia.
