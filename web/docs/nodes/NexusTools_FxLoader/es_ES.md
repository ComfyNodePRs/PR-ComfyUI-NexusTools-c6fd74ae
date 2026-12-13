# FX Loader - NexusTools {#fx-loader-nexustools}

Monta una cadena de efectos de audio (un compresor, un limitador o un de-plosive, por ejemplo) para una pista o para el master de un [Mixer](#doc/nodes/NexusTools_Mixer), o para una sección de un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

El FX Loader guarda la lista de efectos, su orden y sus ajustes, pero ningún audio. La tira de canal a la que está conectado reproduce la
cadena en directo mientras escuchas y la aplica al ejecutar el workflow. Los ajustes de cada efecto se editan en esa tira (consulta
[Dónde están los ajustes](#where-the-settings-are)).

| Salida | Qué es |
| --- | --- |
| `fx` | La cadena de FX. Conéctala a una entrada **FX**: en un Mixer, `track_1_fx` ... `track_10_fx` para una pista y `master_fx` para el master; en un Voice Changer, la entrada **FX** de la sección Master, New voice u Original voice. |

El nodo no tiene entradas. Su cadena se guarda con el workflow. (Un workflow antiguo puede tener todavía un enlace en la entrada oculta
`chain`: se conserva y un aviso lo indica al cargar el workflow; conviene que lo elimines).

![Un FX Loader que controla Track 1: la pestaña FX con un ? en cada efecto y una cadena con el preset Walkie-Talkie desplegado, seguido de Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

De arriba abajo: tres pestañas (**FX**, **Presets**, **My Presets**), un campo de búsqueda, la lista de la biblioteca y, por último, la
cabecera **CHAIN** con la cadena debajo.

## Un Loader, una tira {#one-loader-one-strip}

Un FX Loader controla **una sola** tira: una pista del Mixer o el master, o una sección del Voice Changer. Su línea de título indica cuál,
por ejemplo **→ Track 1**, **→ Master** o **→ New voice**.

Un segundo enlace desde su salida `fx` se rechaza: duplica el Loader y conecta una copia a cada tira. Un workflow antiguo con un Loader
que alimenta varias tiras se sigue abriendo, pero la línea de título muestra **ONE DESTINATION ONLY** en rojo y el Mixer o el Voice
Changer no se ejecuta hasta que cada tira tenga su propio Loader.

La cadena del Loader es la cadena de trabajo de la tira. Cuando un preset de Mixer o de Voice Changer configura la tira (por ejemplo, desde
un nodo [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)), los efectos del preset sustituyen lo que tenía el Loader; después los
editas libremente.

## La biblioteca {#the-library}

Las tres pestañas deciden qué muestra la lista (el nodo recuerda la pestaña abierta):

- **FX**: los efectos sueltos, uno a uno.
- **Presets**: los presets de fábrica del [Cinematic FX catalogue](#doc/guides/fx_catalogue), por familia.
- **My Presets**: tus presets de cadena guardados (consulta [Save Chain y My Presets](#save-chain-and-my-presets)).

El campo de **búsqueda** filtra la pestaña abierta; tienen que coincidir todas las palabras que escribas. En **FX** encuentra un efecto por
su nombre, por los nombres de sus controles y de sus opciones, por el nombre de un preset de fábrica que lo usa y por algunas palabras
habituales: *reverb* también encuentra Space y *delay* también encuentra Echo. En **Presets** busca en los nombres de presets y de
familias; en **My Presets**, en los nombres de tus presets.

**Haz clic en una fila para añadirla al final de la cadena**: un efecto con sus ajustes por defecto, o un preset de fábrica con todos sus
módulos. Puedes añadir el mismo efecto o preset tantas veces como quieras. En **My Presets**, un clic carga ese preset de cadena en lugar
de toda la cadena (si la cadena no está vacía, se te pide confirmación antes).

Cada fila empieza con su marca de color (consulta [Marcas de color](#colored-marks)). En el extremo derecho:

- en **FX**, un **?** abre la página de Ayuda de ese efecto; nunca añade nada;
- **ON** cuando el elemento está en la cadena y al menos una copia suena, **OFF** cuando todas las copias están en bypass, y además **×N**
  cuando aparece N veces en la cadena;
- en **My Presets**, **IN USE** en el preset de cadena del que procede la cadena.

Pasa el ratón sobre un preset de fábrica para leer su descripción emergente: para qué sirve y qué se oye y, después, sus módulos en orden
(por ejemplo *Device → Radio Events → Gain*).

Los efectos de la pestaña **FX**:

| Efecto | Guía |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## La cadena {#the-chain}

La cabecera **CHAIN** muestra el preset de cadena del que procede la cadena (su nombre, con **· Modified** en cuanto la cadena deja de
coincidir con lo guardado), el número de efectos y el botón **Save Chain**.

Las filas siguen el orden de procesamiento: la primera fila actúa primero y cada número es la posición del efecto. Un efecto suelto ocupa
una fila:

- su marca, su número y su nombre;
- **ON** / **OFF**: OFF pone el efecto en bypass (sus ajustes se conservan);
- **↑** / **↓**: lo sube o lo baja;
- **✕**: lo elimina.

**Un preset de fábrica es un grupo plegable**: **▸** / **▾** muestra u oculta sus módulos; luego vienen su marca, su número, su nombre y su
número de módulos, y los botones **ON** / **OFF**, **↑** / **↓** y **✕** para todo el preset. Desplegado, cada módulo tiene sus propios
**ON** / **OFF**, **↑** / **↓** (dentro del preset) y **✕**. En cuanto cambias un módulo (un ajuste, el orden, ON / OFF, un módulo
eliminado), la marca del preset se vuelve roja y su nombre muestra **· Modified**.

**Arrastra y suelta** una fila para reordenar la cadena: suéltala sobre la mitad superior de otra fila para colocarla delante, o sobre la
mitad inferior para colocarla detrás. La cabecera de un preset mueve el preset entero; un módulo solo se mueve dentro de su propio preset.

Una cadena vacía, o con todos sus efectos en OFF, deja el audio tal cual.

## Save Chain y My Presets {#save-chain-and-my-presets}

**Save Chain** guarda la cadena completa (sus efectos, presets, ajustes, orden y estados ON / OFF) como un preset de cadena tuyo, que
aparece en **My Presets** en todos tus workflows. Abre un menú:

- **Save as new chain preset…** pide un nombre. Si ya existe, se rechaza: elige otro.
- **Update "\<name\>"**, que aparece cuando la cadena procede de uno de tus presets de cadena, sustituye ese preset por la cadena tal como está ahora.

Guardar nunca sobrescribe un preset por sorpresa: solo **Update** sustituye uno, y únicamente cuando tú lo eliges.

Un preset de cadena no es un **Profile**: un Profile contiene los ajustes de un solo efecto y se guarda con **Save Profile** en el área FX
de la tira ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)); un preset de cadena contiene la cadena entera.

## Marcas de color {#colored-marks}

Las mismas marcas aparecen en el FX Loader (biblioteca y cadena) y en el área FX de las tiras del Mixer y del Voice Changer:

| Marca | Significado | En el área FX de la tira |
| --- | --- | --- |
| ◆ azul | Un efecto suelto | Su pestaña tiene el borde izquierdo azul. |
| ★ naranja | Un preset de fábrica, tal como se añadió | Las pestañas de sus módulos aparecen enmarcadas en naranja. |
| ★ verde | Tu preset de cadena, tal como se guardó | Su nombre, a la derecha de la fila de pestañas. |
| ★ rojo | Un preset que ha cambiado desde que se añadió o se guardó (**· Modified**) | El marco, o el nombre del preset de cadena, se vuelve rojo. |

## Dónde están los ajustes {#where-the-settings-are}

El FX Loader monta la cadena; **los ajustes de cada efecto se editan en la tira a la que está conectado**. Abre el área **FX** de esa pista
o del Master del Mixer ([EQ y FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)), o de esa sección del Voice Changer. Ahí ves una pestaña por
efecto, los ajustes del efecto seleccionado con su **Profile**, **Save Profile** y **Load Profile**
([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)), y un **?** que abre la página de Ayuda de ese efecto. Lo que cambias ahí se guarda
en este FX Loader y lo oyes al instante.

En el Mixer, la cadena de una pista actúa después del EQ de la pista y antes de su control Pan; la cadena del master actúa después del
Master EQ y antes del Master Level. En una sección del Voice Changer, la cadena actúa después del EQ de la sección.
