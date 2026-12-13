# Limiter {#limiter}

El Limiter mantiene cada muestra del sonido en el techo (**Ceiling**) o por debajo: solo baja los picos que lo superarían, y durante el
menor tiempo posible. Por debajo del techo, el sonido no cambia. Es la red de seguridad al final de una cadena: más volumen sin clipping
(el chisporroteo áspero de un sonido llevado más allá del nivel digital máximo).

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Limiter**: se añade al final de la cadena (**CHAIN**), que es donde suele ir. Muchos presets de
fábrica de la pestaña **Presets** ya terminan con él (consulta [Usos cinematográficos](#cinematic-uses) y el
[catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en
el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los
controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX** y el **?** del extremo derecho de la
fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Después de todo lo que sube el nivel ([Gain](#doc/guides/gain), el Makeup de un Compressor,
  [Saturation / Distortion](#doc/guides/saturation)): impide que los picos hagan clipping por encima de 0 dBFS, el nivel más alto que
  admite el audio digital.
- En el Master, en último lugar: un nivel máximo fijo para toda la mezcla.
- Para que una voz suene más fuerte en conjunto: sube el nivel antes de él y deja que atrape los picos.
- No sirve para igualar palabras fuertes y flojas: para eso está el [Compressor](#doc/guides/compressor), que actúa sobre todo el nivel
  y no solo sobre los picos. Tampoco para un simple cambio de volumen: usa [Gain](#doc/guides/gain).

## Ajustes {#settings}

![La pestaña Limiter del área FX de una tira del Mixer, perfil Balanced](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**: los perfiles de fábrica **Transparent**, **Balanced** (el predeterminado) y **Fast**, seguidos de tus propios presets.
  Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista **Profile**
  o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling** (techo; de -12 a 0 dBFS, en pasos de 0,1 dB; -1 dBFS por defecto): el nivel más alto que puede alcanzar una muestra.
  **Más bajo**: se bajan más picos y el resultado suena más bajo. **Más alto**: más fuerte, más cerca de 0 dBFS. -1 dBFS es un valor
  habitual (consulta [Limitaciones](#limitations)).
- **Release** (de 10 a 1000 ms; 100 ms por defecto): la rapidez con la que el nivel vuelve a subir tras un pico. **Más corto**: más
  fuerte en conjunto, pero una limitación intensa puede oírse como bombeo (el nivel que sube y baja de forma audible) o como distorsión.
  **Más largo**: más suave y más limpio, pero el sonido se queda bajo más tiempo después de cada pico.

| Perfil | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El Limiter nunca sube el nivel por sí solo: cuanto más lo empujas (con un [Gain](#doc/guides/gain) delante), más trabaja. Unos pocos
  dB de reducción en los picos pasan desapercibidos; mucho más aplana el sonido y se nota.
- El techo fija el nivel máximo; el release solo decide cómo se recupera el sonido después de cada pico.

## Usos cinematográficos {#cinematic-uses}

- Los presets **Processing** **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast** y **ASMR** terminan con un Limiter a -1 dBFS (release de 50 a 150 ms), justo después de un
  [Gain](#doc/guides/gain) que fija su sonoridad. **Cinema Dialogue** deja más margen: -2 dBFS.
- Una voz de radio rápida y fuerte: el perfil **Fast**, o el release de 50 ms de **Advertising** y **Radio Announcer**.

## Limitaciones {#limitations}

- Mira 5 ms hacia delante (lookahead): lee el sonido un poco antes de reproducirlo, de modo que el pico ya está bajado cuando llega. Por
  eso, mientras el Mixer reproduce, la tira en la que está va 5 ms retrasada; el Mixer retrasa las demás pistas lo mismo, así que todo
  sigue sincronizado. Las salidas de la ejecución no tienen ningún retraso. El retraso se mantiene con el Limiter en **OFF**, de modo que
  activarlo o desactivarlo nunca desplaza la pista.
- El nivel baja de un solo paso, 5 ms antes del pico (no hay control de ataque). Una reducción muy grande puede oírse como un clic o un
  crujido: en ese caso, baja el nivel que le llega.
- Controla el nivel de cada muestra, no el de la onda entre dos muestras. Al reproducir a través de un conversor, o al exportar a un
  formato comprimido como MP3 o AAC, la onda puede superar ligeramente el techo. Por eso es habitual dejar un poco de margen, por
  ejemplo -1 dBFS.
- Los dos canales de una pista estéreo se bajan a la vez, para que la imagen estéreo (dónde se sitúa cada sonido entre izquierda y
  derecha) no se desplace.
