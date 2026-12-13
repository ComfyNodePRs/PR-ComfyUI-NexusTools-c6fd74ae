# Saturation / Distortion {#saturation-distortion}

Saturation / Distortion redondea los picos de la onda sonora. Así aparecen armónicos nuevos (tonos más agudos emparentados con el
original: el «color» del equipo analógico), desde una ligera calidez y densidad con poco **Drive** hasta un sonido claramente
distorsionado y agresivo con mucho Drive.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Saturation / Distortion**: se añade al final de la cadena (**CHAIN**). Varios presets de fábrica de
la pestaña **Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)).
Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer)
o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en
directo. El **?** al final de su fila en la pestaña **FX** y el **?** del extremo derecho de la fila de pestañas del área FX abren esta
página.

## Cuándo usarlo {#when-to-use-it}

- Una voz que suena delgada o demasiado limpia: un poco de Drive le da calidez, densidad y presencia (un color analógico, «de cinta»).
- Una voz de monstruo, de demonio o de robot: mucho Drive le da aspereza y agresividad, a menudo después de un cambio de tono.
- Una voz de radio o de tráiler que tiene que destacar: unos pocos dB de Drive, mezclados con el control **Mix**.
- No sirve para el sonido de un aparato concreto (radio, teléfono, megáfono): para eso está el efecto [Device](#doc/guides/device).
  Tampoco para subir el volumen: usa [Gain](#doc/guides/gain).

## Ajustes {#settings}

![La pestaña Saturation / Distortion del área FX de una tira del Mixer, perfil Balanced](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**: los perfiles de fábrica **Light**, **Balanced** (el predeterminado) y **Heavy**, seguidos de tus propios presets. Al
  mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista **Profile** o
  en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive** (de 0 a 24 dB, en pasos de 0,5 dB; 6 dB por defecto): la fuerza con la que se empuja el sonido hacia la saturación. **0 dB**
  no cambia nada. **Más alto**: más armónicos, un sonido más denso con las partes flojas más fuertes y, después, una distorsión clara.
  **Más bajo**: una calidez sutil. De 2 a 6 dB da color; a partir de 10 dB, distorsiona.
- **Mix** (de 0 a 100 %, en pasos de 1 %; 100 % por defecto): cuánto sonido saturado se oye, mezclado con el original. **0 %** es el
  sonido original. **Más bajo**: el original conserva su claridad y la saturación añade cuerpo por debajo (lo que se llama saturación en
  paralelo).
- **Output** (de -24 a +12 dB, en pasos de 0,5 dB; 0 dB por defecto): una ganancia al final de todo, después del Mix. El nivel nunca se
  corrige solo, y el Drive sube las partes flojas: unos +2 dB con 6 dB de Drive, casi el propio valor del Drive a 24 dB. Baja **Output**
  más o menos esa cantidad, para que al poner el efecto en **ON** / **OFF** compares el color y no la sonoridad.

| Perfil | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Un Mix bajo con mucho Drive mantiene las palabras claras y añade aspereza por debajo.
- Lo que entra importa: cuanto más fuerte llega el sonido, más se satura. Un [Compressor](#doc/guides/compressor) delante da un color
  más estable.
- Con Drive a 0 dB o Mix a 0 %, y Output a 0 dB, el audio queda exactamente como estaba.

## Usos cinematográficos {#cinematic-uses}

- **Creative**: **Demon** (8 dB) y **Monster** (12 dB) distorsionan después de un cambio de tono; **Demon in Cathedral**
  (**Combination**) añade un gran espacio detrás.
- **Processing**: **Advertising** (3 dB), **Movie Trailer** (5 dB, Mix 60 %) y **Radio Announcer** (2 dB, Mix 50 %) dan densidad a una
  voz comprimida; **Analog Tape** (5 dB, Mix 80 %) abre su cadena con él para lograr un color de cinta.
- Un altavoz gastado o una voz fuera de sí por la rabia: **Heavy** (16 dB, Output -3 dB).

## Limitaciones {#limitations}

- Con Output a 0 dB, una muestra a fondo de escala (0 dBFS, el nivel más alto que admite el audio digital) se queda a fondo de escala: la
  curva redondea los picos, no los sube.
- Una sola curva suave, igual para la mitad superior y la inferior de la onda: no hay control de tono ni elección del tipo de
  distorsión. Da forma al resultado con un [Tone](#doc/guides/tone) detrás.
- Los ajustes más fuertes, sobre sonidos brillantes, añaden también algunos tonos ásperos ajenos al original (el efecto no trabaja
  internamente a una frecuencia de muestreo más alta para evitarlos). Encajan en una distorsión creativa, no en la saturación sutil del
  mastering.
- No añade ningún retraso; la ejecución da lo que oíste en directo.
