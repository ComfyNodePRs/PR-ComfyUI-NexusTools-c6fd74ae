# Mixer - NexusTools {#mixer-nexustools}

Mezcla hasta diez pistas de audio en un único resultado estéreo, como una pequeña mesa de mezclas dentro de ComfyUI.

Úsalo para ajustar el nivel (Level) y el panorama (Pan) de cada pista, silenciar pistas o escucharlas en solo, quedarte solo con algunas partes mediante regiones, dar forma al sonido con un EQ gráfico y una cadena de efectos, y escuchar en directo antes de ejecutar. Los presets, los medidores y la pausa (Pause) vienen integrados. El Mixer nunca normaliza ni limita el audio: los niveles que ajustas son los que obtienes.

## Disposición {#layout}

El título de cada tira de canal indica su nombre y, cuando se conocen, un símbolo de sus canales y su frecuencia de muestreo, por ejemplo
**Track 1 · 48 kHz** (el Master siempre es estéreo, a la frecuencia del ajuste [Mixer Sample Rate](#sample-rate)). La fila que hay bajo cada
forma de onda muestra el **Start** y el **End** de la región seleccionada (escribe un valor y pulsa Enter para aplicarlo), el audio (por
ejemplo **Mono · 48 kHz · Src: 31.00 s**) y la duración que resulta de su FULL / TRIM / MERGE (por ejemplo **TRIM: 12.00 s**). El contador
de la fila de botones indica la posición del cabezal de reproducción.

![El Mixer: la fila Pause | Pass, la tira Master y dos pistas con sus formas de onda, regiones, faders y medidores](asset/help/nodes/nexustools_mixer_01_main.webp)

De arriba abajo: los sockets del nodo, **Pause | Pass**, la fila con [Collapse All](#collapse), [Reset All](#reset-all), la línea de estado y **Continue**, la tira
**Master** (el bus, separado de las pistas) y, por último, de **Track 1** a **Track 10**.

Cada tira tiene su título; sus botones **Play**, **Loop** (el icono de repetición), **Loop to Master** (en una pista: el icono de repetición entre dos barras), **Clear** (el icono de la goma), **EQ**, **FX** y
**FULL | TRIM | MERGE** (una pista tiene además **M**, **S** y su interruptor de encendido / apagado); su forma de onda, con un fader
vertical **Level** y un medidor de nivel a la derecha (y, en una pista, el control [Pan](#pan) bajo su Level); y, cuando se abren, sus
áreas EQ y FX bajo la forma de onda.

| Sockets | Qué son |
| --- | --- |
| `track_1` ... `track_10` (entradas) | El audio de cada pista. |
| `master`, `track_1` ... `track_10` (salidas) | La mezcla estéreo y cada pista tal como la oye el Mixer (consulta [Pistas](#tracks)). |
| `preset` (entrada y salida) | Un preset completo del Mixer (consulta [Presets](#presets)). |
| `master_preset`, `track_N_preset` (entradas y salidas) | El preset de una tira. |
| Entradas **FX**: `track_1_fx` ... `track_10_fx`, `master_fx` | El [FX Loader](#doc/nodes/NexusTools_FxLoader) de cada tira (consulta [EQ y FX](#eq-and-fx)). |
| Salidas **VU**: `track_1_vu` ... `track_10_vu`, `master_vu` | El medidor de cada tira, para un [VU Meter](#doc/nodes/NexusTools_VUMeter) (consulta [Salidas VU](#vu-outputs)). |

Los sockets de audio y la entrada y salida **preset** completas ocupan las filas de sockets propias del nodo, en su parte superior. La
entrada **FX** de cada tira está en el extremo izquierdo de su fila de botones y su salida **VU** en el extremo derecho, rotuladas **FX** y
**VU**. En el lienzo clásico, el socket de preset propio de cada tira (**master_preset**, **track_N_preset**) está en la fila de título de
esa tira; con Nodes 2.0, los sockets de preset se quedan en la lista de sockets del nodo: primero los sockets de audio y el preset
completo, después los presets de las tiras.

## Pistas {#tracks}

- **track_1** está ahí desde el principio. Al conectarla aparece **track_2**, al conectar esta aparece **track_3**, y así hasta **track_10**.
  Una pista enlazada siempre sigue visible, junto con todas las anteriores, y quitar un enlace nunca desplaza otra pista: track_3 sigue
  siendo Track 3. Una pista visible sin audio conectado muestra solo su título y sus sockets. Las diez pistas funcionan igual; con muchas
  pistas, el nodo simplemente es más alto.
- Las salidas **track_1** a **track_10** entregan cada pista tal como la oye el Mixer: con su Level, en silencio fuera de sus regiones, en
  su propia línea de tiempo **FULL / TRIM / MERGE**, pasada por su EQ y sus FX (y por su Pan, si es una pista estéreo), y en silencio total
  cuando la pista está apagada. Cada una conserva sus propios canales (una pista mono sigue siendo mono) y sus clips, a la frecuencia del
  ajuste [Mixer Sample Rate](#sample-rate). La salida de una pista sin audio conectado es un silencio tan largo como el **master**, con los
  clips y los canales del master: un nodo que la lea se ejecuta igualmente, y nada de ella llega al master.
- **master** siempre está ahí y siempre es **estéreo**. Cada pista activada entra en él tal como sale (Level, regiones, su propio
  FULL / TRIM / MERGE, EQ, FX, Pan): una pista **mono**, colocada según su [Pan](#pan) (en el centro suena por los dos lados unos 3 dB más
  baja, así que se oye igual de fuerte que antes); una pista **estéreo**, tal cual. Las pistas se suman desde el principio (una pista más
  corta se rellena con silencio) y después se aplican la línea de tiempo del Master (**FULL / TRIM / MERGE**), el EQ y los FX del Master y
  el **Master Level**. La mezcla **no se normaliza, no se limita ni se recorta** en la escala completa: las pistas fuertes pueden
  superarla.
- Todas las pistas tienen que ser mono o estéreo y tener el mismo número de clips; si no, el Mixer indica qué pista es distinta. Las
  frecuencias de muestreo de las pistas pueden ser distintas ([Frecuencia de muestreo](#sample-rate)).

## Frecuencia de muestreo {#sample-rate}

Cada Mixer trabaja a una sola frecuencia de muestreo: la del ajuste **Mixer Sample Rate** de la configuración de NexusTools
(**NexusTools > Audio**: 44.1 kHz, **48 kHz** por defecto, o 96 kHz). Una pista a otra frecuencia se convierte automáticamente al entrar
en el Mixer, antes de su Level, sus regiones, su EQ y sus FX, de modo que puedes mezclar pistas a frecuencias distintas. Las salidas
**track_N** y **master** salen a la frecuencia Mixer Sample Rate. Los nodos anteriores al Mixer, como Load Audio, mantienen su audio a
su propia frecuencia.

- En directo, el navegador convierte las pistas; una ejecución usa un conversor de alta calidad. Los dos conservan la temporización y el
  tono de cada pista; solo pueden diferir los últimos bits de las muestras.
- Cambiar el ajuste detiene la reproducción del Mixer; el siguiente Play y la siguiente ejecución usan la nueva frecuencia. Un Mixer que
  espera un Continue conserva el audio de su ejecución: tras un cambio de frecuencia, vuelve a ejecutar el workflow.
- 96 kHz consume más CPU y memoria, en directo y en las ejecuciones.
- Es un ajuste tuyo, no del workflow: nunca se guarda en un workflow ni en un preset. Un workflow abierto por alguien que tiene el ajuste
  en 96 kHz se ejecuta allí a 96 kHz.
- El título de una pista muestra la frecuencia propia de su fuente; el del Master, la frecuencia Mixer Sample Rate.

## Formas de onda {#waveforms}

La forma de onda de una pista aparece antes de cualquier ejecución cuando su audio se conoce de verdad:

- desde un **Load Audio - NexusTools** que lee un archivo, la forma de onda es lo que entrega ese nodo: sus regiones con su
  FULL / TRIM / MERGE, o la única región que forman `start_seconds` / `duration_seconds` cuando sus valores se conocen (un Start Seconds,
  un Duration Seconds o un Float constante);
- desde otro cargador de archivos, como el Load Audio nativo de ComfyUI, el archivo entero.

Cambiar ese archivo, esa selección o ese valor la actualiza. El audio calculado por otros nodos, o un valor de tiempo calculado por otro
nodo, solo se conoce después de ejecutar el workflow: su forma de onda aparece tras la ejecución. Después de una ejecución, cada pista
muestra el audio que recibió realmente, siempre que su fuente siga siendo la de esa ejecución (para un Load Audio: el mismo archivo, las
mismas regiones, el mismo modo y las mismas entradas de tiempo; un cambio en los nodos anteriores al que calcula un valor de tiempo no se
ve hasta la siguiente ejecución). Mientras el Mixer espera en Pause, muestra el audio de la ejecución en pausa. Después de recargar la
página, las formas de onda de la última ejecución vuelven mientras ComfyUI conserve los archivos temporales de esa ejecución.

**Last Run**: cuando pones en cola un Run que trae audio nuevo al Mixer (porque el Mixer se ejecuta en él, o un nodo anterior, como el
Generate de un Voice Changer o un nodo que se detiene en pausa antes del Mixer), cada pista que muestra el audio de una ejecución se
atenúa y lleva la marca **Last Run** (el Master también, mientras mezcle una pista así) hasta que el propio Mixer recibe el audio de ese
Run. Es el audio de la ejecución anterior, conservado como referencia; una pista que muestra su fuente conocida nunca lleva la marca. Un
Run que no llega al Mixer (se detiene en pausa antes o falla) deja la marca.

El **Master** es una **monitorización en directo** de la mezcla: reproduce las pistas visibles, mezcladas en el navegador con las mismas
reglas que la ejecución (Level, regiones, FULL / TRIM / MERGE, EQ, FX y Pan de cada pista, mono a estéreo, relleno con silencio, suma y,
después, el FULL / TRIM / MERGE, el EQ, los FX y el Level del Master; sin normalizar ni limitar nunca). Mueve un fader o cambia una región
mientras suena el Master: lo oyes al instante y la reproducción sigue en el mismo punto de la música. No se recarga nada ni hace falta
ejecutar. Su forma de onda es esa mezcla antes del FULL / TRIM / MERGE del Master, dibujada a escala (la altura completa es la escala
completa) con el Master Level aplicado; se redibuja un momento después de cada cambio, sin cortar el sonido. Necesita pistas mono o
estéreo: si no, el Master explica por qué y no reproduce nada, y la ejecución rechaza la mezcla. La monitorización sirve para escuchar y
mirar: las salidas siempre proceden de la ejecución y coinciden con ella.

Si una ejecución falla en el Mixer, su línea de estado (bajo Pause | Pass) indica **Last run failed** con el motivo; las tiras conservan
lo que mostraban antes.

El ratón sobre una forma de onda:

- Un **clic** detiene una tira que está sonando en el punto donde está. En una tira parada, reproduce hasta el final del audio (con
  **Loop**, toda la forma de onda una y otra vez): desde el cabezal de reproducción si no hay ninguna región o si el cabezal ya está en
  una región; si no, desde el inicio de la región en la que hiciste clic, o de la primera. El clic actúa una quinta parte de segundo
  después, para que un doble clic no reproduzca nada.
- El cabezal de reproducción solo se mueve con su **triángulo**: arrástralo y la línea lo sigue, y oyes el audio por donde pasa. Donde lo
  sueltas queda el nuevo cabezal; si la tira está sonando, sigue desde ahí.
- Un movimiento de más de **5 píxeles** es un arrastre, no un clic: en un espacio vacío dibuja una región, dentro de una región la mueve y
  sobre un borde la redimensiona. Cada tira, **Master** incluido, puede tener tantas regiones como quieras. Una región que dibujas, mueves
  o redimensionas se detiene al llegar a sus vecinas: las regiones nunca se solapan ni se unen (dos regiones sí pueden tocarse).
- Al pulsar sobre una región, esta queda **seleccionada** (un poco más brillante); **Delete** o **Backspace** la elimina (la tecla solo la
  recibe la forma de onda, nunca el nodo).
- Un **doble clic** no hace nada: no elimina ninguna región, no mueve nada y ninguno de sus dos clics reproduce ni detiene.
- El botón **Clear** (la goma) elimina todas las regiones de su tira, y nada más: las regiones de las demás tiras, el cabezal, la
  reproducción, Loop, FULL / TRIM / MERGE, Level y el interruptor se quedan como estaban.

El botón **Play** no es lo mismo que un clic: reproduce la salida de la tira en su propio modo. En **FULL**, Play reproduce desde el
cabezal hasta el final, sean cuales sean las regiones, y **Loop** repite toda la línea de tiempo. En **TRIM** o **MERGE**, Play reproduce
desde el **inicio de la primera región hasta el final de la última**, esté donde esté el cabezal: una vez, o en bucle con **Loop**. Una
pista reproduce **su salida**: en FULL y TRIM, los huecos entre sus regiones siguen en silencio; en MERGE, sus regiones se suceden sin
huecos (consulta [Línea de tiempo de la pista](#track-timeline-full-trim-merge)). Si vuelves a pulsar Play, se pone en pausa. Solo suena
una tira a la vez: Play en cualquier tira, Master incluido, detiene todas las demás (también una que esté en bucle, que no vuelve a
arrancar).

**Las regiones de una pista marcan dónde está activa.** **Sin ninguna región**, toda la pista está activa. Con **una o más regiones**,
solo se oye lo que queda dentro de ellas: fuera de todas las regiones la pista está en silencio (en su salida, en el Master y cuando
reproduces la pista), y los huecos entre regiones siguen siendo huecos. Dentro de ellas, la pista suena donde está: nada se desplaza al
principio, se acorta ni se une. Si quitas todas las regiones, recuperas la pista entera. Los bordes de las regiones se ajustan a la
muestra más cercana, como en Load Audio. Las regiones del **Master** actúan sobre la mezcla (consulta
[Línea de tiempo del Master](#master-timeline-full-trim-merge)).

## Línea de tiempo de la pista: FULL / TRIM / MERGE {#track-timeline-full-trim-merge}

Cada pista tiene su propio **FULL | TRIM | MERGE** (FULL en una pista nueva). Define la **salida** de esa pista: lo que entrega
**track_N**, lo que reproduce la pista y lo que aporta al Master. Su forma de onda no cambia: sigue siendo la **fuente**, donde dibujas y
editas las regiones. Por ejemplo, con regiones en 8-12 s, 20-26 s y 40-43 s:

- **FULL**: las regiones se quedan donde están en la línea de tiempo de la fuente, con silencio fuera de ellas (la salida dura lo mismo
  que la fuente).
- **TRIM**: solo desaparece el tiempo anterior a la primera región y posterior a la última. La salida es el tramo de 8 a 43 s de la
  fuente, empezando en 0: 35 s de duración, con los silencios de 12 a 20 s y de 26 a 40 s todavía presentes.
- **MERGE**: las regiones una tras otra, en su orden en la fuente, sin huecos: 4 + 6 + 3 = 13 s.

Sin ninguna región, TRIM y MERGE equivalen a FULL. Una pista en TRIM o MERGE cuyas regiones no contienen ni una sola muestra detiene la
ejecución con un mensaje claro.

TRIM y MERGE desplazan esa pista respecto a las demás: en el ejemplo, MERGE lleva el segundo 8 de la fuente a 0 s. Ese es el montaje:
nada vuelve a alinear las pistas. Mientras suena una pista, su cabezal muestra el momento de la **fuente** que está sonando: en MERGE salta
del final de una región al inicio de la siguiente. Un clic en una región empieza en esa región (en MERGE, en el lugar que ocupa dentro de
la salida fusionada). Si cambias el modo de una pista mientras suena el Master, esa pista se mantiene en el mismo momento de su fuente
(si MERGE elimina ese momento, pasa a la región siguiente; si no queda ninguna, la pista queda en silencio a partir de ahí) y el Master
sigue sonando.

## La misma fuente en varias pistas {#same-source-on-several-tracks}

Una misma salida de audio no puede alimentar dos pistas: la nueva conexión se rechaza, la primera se mantiene y el Mixer indica qué pista
la tiene ya. Solo cuenta exactamente la misma salida (un Reroute intermedio no cambia nada): otra salida del mismo nodo, u otro cargador
del mismo archivo, es una fuente distinta y se acepta.

## Interruptor de pista {#track-switch}

El pequeño interruptor del extremo derecho de los botones de cada pista está **verde** cuando la pista está encendida y **rojo** cuando
está apagada. Una pista apagada queda en silencio: sale del Master (lo oyes al instante, incluso mientras suena el Master), su salida
**track_N** es un silencio con la misma duración, frecuencia de muestreo, canales y clips (y con la duración de su propio
FULL / TRIM / MERGE), y reproducir la pista en su propia tira también da silencio. No cuenta para el FULL, el TRIM ni el MERGE del Master.
No se pierde nada: su forma de onda, sus regiones, su Level y su preset se quedan como están, y al volver a encenderla lo recuperas todo.
Un Run con todas las pistas conectadas apagadas se detiene con un mensaje claro, igual que un Run sin ninguna pista conectada.

## Mute y Solo {#mute-and-solo}

**M** (Mute) y **S** (Solo), en los botones de cada pista, deciden solo lo que oye el **Master**. La salida **track_N** de la pista y la
reproducción de su propia tira nunca cambian con ellos (para eso está el interruptor de pista).

- **Mute**: la pista queda fuera del Master.
- **Solo**: en cuanto una pista **encendida** tiene el solo activado, el Master oye solo las pistas en solo. Varias pistas en solo se oyen
  juntas.
- El mute manda: una pista en solo que además está en mute queda en silencio, y las demás pistas siguen fuera. El Master queda entonces en
  silencio; no vuelve a ellas.
- El solo en una pista apagada, o sin audio conectado, no filtra nada.

Los dos se oyen al instante, incluso mientras suena el Master, y la forma de onda del Master los refleja. Nunca cambian la duración
**FULL** del Master (la de la pista encendida más larga), así que el cabezal y las regiones del Master se quedan donde están. En **TRIM** y
**MERGE** sin región del Master, solo las pistas que oye el Master deciden qué partes se conservan. Cuando el Master no oye ninguna pista,
es silencio durante toda la duración FULL, en todos los modos.

## Línea de tiempo del Master: FULL / TRIM / MERGE {#master-timeline-full-trim-merge}

**FULL | TRIM | MERGE**, en los botones del Master, elige la línea de tiempo del Master (FULL en un Mixer nuevo), con independencia de las
de las pistas. Trabaja con las pistas **tal como salen** de su propio FULL / TRIM / MERGE: una pista en MERGE cuenta de 0 al final de su
salida fusionada, nunca en sus tiempos de la fuente. La forma de onda del Master siempre muestra esa **mezcla** completa, de 0 al final de
la salida de pista **activada** más larga, sea cual sea su modo.

El Master puede tener **regiones** propias, dibujadas en su forma de onda. Siguen las mismas reglas que las de una pista, pero sobre la
mezcla:

- **FULL**: toda la mezcla, en silencio fuera de las regiones del Master.
- **TRIM**: del inicio de la primera región del Master al final de la última, empezando en 0; los huecos entre ellas siguen en silencio.
- **MERGE**: solo las regiones del Master, una tras otra (dos regiones que se tocan forman una sola pieza).

Una región del Master que pasa del final de la mezcla se corta ahí. En TRIM o MERGE, si las regiones no contienen nada de la mezcla, la
ejecución se detiene con el motivo (el Master también lo muestra).

**Sin región del Master**, TRIM y MERGE conservan lo que las pistas dejan **activo**: una pista está activa dentro de sus regiones, o en
toda su duración si no tiene ninguna; las pistas apagadas nunca cuentan.

- **FULL**: el Master va de 0 al final de la salida de pista **activada** más larga. Las regiones de las pistas solo silencian: no lo
  acortan.
- **TRIM**: solo desaparece el tiempo sin usar del principio y del final. El Master va del primer al último momento en que alguna pista
  que oye (Mute / Solo) está activa, y empieza ahí en 0. El silencio entre partes activas se **conserva**.
- **MERGE**: solo se conservan las partes activas, **una tras otra**: los huecos en silencio donde no está activa ninguna pista que oye se
  **eliminan**. Las partes de varias pistas que se solapan o se tocan cuentan como una sola (nada suena dos veces).

Un ejemplo, con las dos pistas en FULL: Track 1 con regiones en 5-10 s y 20-25 s, Track 2 con regiones en 8-15 s y 30-35 s. Juntas
están activas de 5 a 15 s, de 20 a 25 s y de 30 a 35 s.

- FULL: las pistas enteras, desde 0.
- TRIM: de 5 a 35 s, 30 s de duración; los silencios de 15 a 20 s y de 25 a 30 s siguen ahí.
- MERGE: 5-15 s, luego 20-25 s y luego 30-35 s, uno tras otro: 20 s de duración. El tramo 0-10 s del Master es el 5-15 s de la música,
  el 10-15 s del Master es el 20-25 s, y el 15-20 s del Master es el 30-35 s.

Las mismas pistas con Track 1 en **MERGE** (10 s: su 5-10 s y después su 20-25 s) y Track 2 en **TRIM** (de su 8 a su 35 s: 27 s, activa
en 0-7 s y 22-27 s): el FULL del Master dura 27 s (no 40); el TRIM, también 27 s (hay algo activo de 0 a 27 s); el MERGE conserva 0-10 s
y 22-27 s: 15 s.

El modo y las regiones del Master cambian por igual lo que oyes, la duración del Master y la salida **master** de la siguiente ejecución;
las salidas **track_N** siguen a su propia pista, nunca al modo ni a las regiones del Master. Cada EQ, cada cadena de FX y cada Level se
aplica una sola vez. Mientras suena el Master, el cabezal de cada pista sigue el momento de la fuente que está sonando, y salta allí donde
el MERGE del Master o el TRIM / MERGE propio de la pista deja algo fuera.

La forma de onda, las regiones y el cabezal del Master están sobre la mezcla: cambiar el modo del Master no mueve ninguno de ellos. Un
cambio en una pista que desplaza la mezcla (una región dibujada, movida, redimensionada o eliminada, una pista encendida o apagada, otra
fuente, el FULL / TRIM / MERGE propio de una pista) deja las regiones del Master donde están sobre la mezcla: revísalas después de un
cambio así. Un Master que está sonando sigue en el mismo punto de la música (si ese momento ya no se conserva, pasa al inicio de la
siguiente parte conservada; después de la última, la reproducción se detiene al final). Cuando se ha movido la línea de tiempo propia de
una pista (su modo, el inicio de un TRIM o una región de MERGE que se ha alargado o acortado), el Master sigue el audio de **esa pista**.
Loop no cambia.

**Workflows y presets guardados antes de las regiones del Master** (esquema 10 y anteriores): pueden contener una región del Master que
solo elegía lo que reproducía Play. Sigue siendo exactamente eso, una **región de reproducción**, dibujada en tono tenue sobre la forma
de onda del Master: Play y Loop la reproducen, y la salida **master** es la misma que antes. Si dibujas una región del Master, la sustituye
por regiones del nuevo tipo; **Clear** la elimina.

## Master Duration {#master-duration}

El menú **Duration**, al final de la fila Speed y Pitch del Master, elige qué fija la duración de la mezcla:

- **Auto (Longest)** (por defecto): la pista activada más larga, como se describe arriba.
- **Track 1** a **Track 10**: la mezcla dura exactamente lo que esa pista tal como entra en la mezcla: su Speed, su FULL / TRIM / MERGE
  y, cuando uno de sus efectos tiene **Extend Duration** activado, la cola que se da a sus efectos. Las pistas más largas se cortan ahí,
  las más cortas se completan con silencio.

Ejemplo: Track 1 una voz de 10 s, Track 2 un efecto de sonido de 40 s, Track 3 una música de 25 s, **Duration** en **Track 1**: la mezcla
dura 10 s; el efecto y la música solo se oyen durante esos 10 s y se detienen ahí.

Solo se pueden elegir pistas con audio conectado que no usan Loop to Master (solo esas aparecen en el menú, con su propio número). Mute, Solo y el interruptor de
pista nunca la cambian. Si la pista elegida pierde su audio, el menú vuelve a **Auto (Longest)**. La pista elegida no puede activar Loop
to Master (el mensaje dice por qué); un preset que fija ambos desactiva el bucle.

Las pistas en sí nunca se cortan: sus formas de onda, regiones, ajustes, su propia reproducción y las salidas **track_N** quedan
completas. La forma de onda, la reproducción, el cabezal y la salida **master** del Master usan la nueva duración. Las regiones del
Master conservan sus valores: se usa su parte dentro de la mezcla y vuelven enteras cuando la mezcla se alarga. En TRIM o MERGE, las
regiones del Master situadas por completo después del final no contienen nada y detienen la ejecución con el motivo (en FULL la mezcla
queda en silencio ahí). FULL / TRIM / MERGE, Volume Envelope, EQ, FX (con su Extend Duration), Speed y Pitch del Master vienen después:
la Speed del Master y una cola Extend aún pueden cambiar la duración final.

La elección se guarda con el workflow y viaja en los presets de Mixer y de Master (un preset sin ella: **Auto (Longest)**); Reset All la
devuelve a Auto.

## Nivel {#level}

El fader vertical a la derecha de cada forma de onda ajusta el nivel (**Level**) de la tira en dB, de -60.0 a +12.0 dB en pasos de
0.1 dB (0.0 dB por defecto). El campo que hay debajo muestra el valor y permite escribirlo; un valor fuera del rango se devuelve al
límite más cercano. Un doble clic en el fader lo devuelve a 0.0 dB.

Level es un simple cambio de volumen. -60 dB es muy bajo, pero no silencio; +12 dB es cuatro veces la amplitud y puede superar la escala
completa (nada lo limita). El Level de una **pista** cambia la salida de esa pista y lo que aporta al master; el Level del **Master** solo
cambia la salida master. Oyes cada cambio de Level al instante, sin ejecutar el workflow, incluso mientras suena el Master. Level se
guarda con el workflow y viaja en los presets; Continue usa los Levels y las regiones tal como están cuando lo pulsas.

## Panorama {#pan}

Cada pista tiene un control deslizante **Pan** bajo su campo Level: de -1.00 (izquierda) a +1.00 (derecha), pasando por 0 (el centro, con
su marca), en pasos de 0.01. Su valor aparece en su descripción emergente; un doble clic lo devuelve al centro. El Master no tiene Pan.

- Una pista **estéreo** se panoramiza en su propia salida **track_N** y después entra en el master tal cual. En el centro no cambia nada.
- Una pista **mono** conserva su único canal en **track_N**: su Pan solo decide dónde se sitúa en el master (en el centro, suena por los
  dos lados con el mismo volumen).

El Pan se oye al instante, incluso mientras suena el Master, y la ejecución aplica el mismo paneo que el navegador. Actúa después del EQ y
los FX de la pista. Pan se guarda con el workflow y viaja en los presets de pista.

## Speed y Pitch {#speed-and-pitch}

Todas las tiras, Master incluido, tienen una fila **Speed** y otra **Pitch** bajo su fila de información, con los mismos controles, rangos
y procesado que el Voice Changer. Cada una es un control deslizante con su campo; un doble clic en el control lo devuelve a su valor por
defecto. Mientras suena una tira, cada cambio se oye al instante, a medida que arrastras.

- **Speed**: de 0.50× a 2.00× en pasos de 0.01, **1.00×** por defecto. Más rápido o más lento, conservando el tono.
- **Pitch**: de -12 a +12 semitonos en pasos de 0.1, **0** por defecto. Más agudo o más grave, conservando la duración. Los formantes (las
  resonancias que dan carácter a una voz) se desplazan con el tono, así que el carácter de la voz también cambia.

Un valor escrito fuera de su rango se rechaza (el campo se pone rojo): nunca se recorta al límite.

Speed y Pitch **de una pista** actúan **primero, sobre toda su fuente**; después vienen su Level, sus regiones, FULL / TRIM / MERGE, EQ,
FX y Pan. Su forma de onda muestra esa fuente modificada (su duración dividida por Speed) con las regiones en el lugar que les corresponde;
sus campos **Start** / **End**, su fila de información y su cabezal están en ese tiempo. Las regiones se guardan en los segundos propios
de la fuente: si vuelves a poner Speed en 1.00×, recuperas exactamente los mismos límites. Mientras arrastras el control **Speed** de una pista lo
oyes al instante; su forma de onda, sus regiones y su posición se actualizan al soltar el control.

Speed y Pitch **del Master** actúan sobre la mezcla después de su FULL / TRIM / MERGE y de sus regiones, y antes de su EQ, sus FX y su
Level: toda la mezcla más rápida o más lenta, más aguda o más grave. Su forma de onda y sus regiones siguen siendo las de la mezcla; sus
tiempos se muestran divididos por su Speed, y sus regiones se guardan en el tiempo propio de la mezcla (a 1.00× vuelves a tener los
mismos límites). La salida propia de una pista nunca lleva los valores de Speed y Pitch del Master. En el Master, una pista suena a su propio
Speed multiplicado por el del Master: de 0.25× a 4.00× en total, siempre permitido.

La reproducción en directo y la ejecución usan el mismo método, pero no producen las mismas muestras: suenan parecido, no idéntico. En
directo, con una velocidad combinada superior a 1×, se pierden las frecuencias más agudas (por encima de 12 kHz a 2×, por encima de 6 kHz
a 4×, a 48 kHz); la ejecución las conserva. En directo, Speed y Pitch añaden de 40 a 200 ms entre Play y el sonido; el cabezal sigue lo
que oyes. Con 1.00× y 0 en todas las tiras, el Mixer suena exactamente igual que sin ellos, y los workflows y presets guardados antes de
que existieran suenan exactamente como antes. Speed y Pitch se guardan con el workflow, viajan en los presets y Continue los usa.

## Loop to Master {#loop-to-master}

Cada pista tiene un botón **Loop to Master** a la derecha de **Loop** (el icono de repetición entre dos barras). Son
independientes y pueden estar activados a la vez:

- **Loop** (el bucle de reproducción) solo repite lo que está escuchando; la ejecución no cambia.
- **Loop to Master** cambia la propia pista: su región se repite hasta el final del Master, en la escucha y en la ejecución (también su
  salida de pista). Usos típicos: un ambiente, una base musical, un motor o una máquina, una multitud, cualquier sonido repetitivo.

**El panel.** El botón abre o cierra el panel **Loop to Master** de la pista, bajo Speed y Pitch, separado por una línea como el editor
de la envolvente de volumen. Mostrar el panel y activar el bucle son cosas distintas: el botón **Power** del panel lo activa o desactiva,
su **Reset** (la goma) devuelve Start Offset y Phase Offset a 0 s y Crossfade a 10 ms (el estado activado, la región y el resto de la
pista no cambian) y su **Close** oculta el panel sin tocar el bucle. La primerísima vez que abre el panel de una pista que puede repetirse,
el bucle se activa; después, abrir o cerrar el panel nunca lo cambia. Con el panel cerrado, el botón muestra un punto de color mientras el
bucle está activado. Puede tener varios paneles abiertos a la vez, junto a los editores de la envolvente de volumen.

Cada ajuste tiene un deslizador y un campo. Arrastre el deslizador (se aplica al soltarlo: un solo paso de deshacer) o escriba un valor:
Intro lo aplica, Escape restaura el campo, Arriba / Abajo lo mueven un paso (diez con Mayús).

**Qué necesita.** El audio de la pista, el modo **TRIM** y **exactamente una región**: esa región es la que se repite. FULL, MERGE, TRIM
sin región o con varias regiones se rechazan: *Loop to Master requires TRIM mode with exactly one region.* También necesita otra pista
activada que no esté en bucle para fijar la duración: *Loop to Master requires at least one non-looping track to define the Master
duration.* Si un bucle activo deja de ser posible (otro modo, una región añadida o eliminada, la última otra pista desactivada o
desconectada), se desactiva y explica por qué. Sus regiones nunca se modifican y sus valores se conservan para la próxima vez. Siempre
puede desactivarlo.

**La duración del Master** que rellena es la de la pista activada más larga que no está en bucle, tal como entra en la mezcla: con su
Speed, su FULL / TRIM / MERGE y, cuando uno de sus efectos tiene **Extend Duration** activado, toda la cola que se deja a sus efectos para
apagarse. Mute y Solo nunca la cambian, y una pista en bucle nunca la fija. La escucha, la forma de onda del Master y la ejecución usan la
misma duración. Las regiones, el FULL / TRIM / MERGE y el Speed / Pitch del Master vienen después, como para cualquier pista.

Cuando el menú **Duration** del Master indica una pista, la duración de esa pista es la del Master (ver Master Duration).

- **Start Offset** (segundos, 0 por defecto): dónde empiezan las repeticiones en el tiempo del Master; antes, la pista está en silencio.
  Su deslizador va de 0 a la duración del Master; un valor mayor se limita a ella.
- **Phase Offset** (segundos, 0 por defecto): dónde empieza la primera repetición dentro de la región. Con 1 s, suena desde 1 s dentro
  de la región hasta su final y luego vuelve a su inicio. No añade silencio. Se mide sobre la región tal como suena al Speed de la
  pista. Su deslizador abarca una repetición; un valor mayor puede escribirse y se conserva: vuelve a empezar, y la nota junto al campo
  indica la posición usada.
- **Crossfade** (milisegundos, 10 por defecto, de 0 a 100): el final de cada repetición se funde con el inicio de la siguiente, para que
  las uniones no hagan clic; con 0 se encadenan una tras otra. El fundido superpone las dos repeticiones, así que cada una empieza ese
  tiempo antes. Como máximo vale la mitad de la región (la nota indica entonces el valor usado).

La última repetición se corta exactamente al final del Master: un bucle de 3 s en un Master de 14 s suena cuatro repeticiones enteras y
2 s de la quinta.

El **Speed y el Pitch** de la pista se aplican primero a la región; se repite tal como suena entonces. Su **envolvente de volumen** se
repite con la región: cada repetición recibe la parte de la curva que le corresponde (en Pre-FX o en Post-FX), y en una unión las dos
partes se funden como el sonido. Su **EQ y sus FX** procesan una sola vez toda la pista repetida, sin reiniciarse en cada unión: ecos,
reverberaciones, modulaciones y transmisiones de radio continúan de una repetición a otra, y un ruido añadido como Static suena desde el
Start Offset hasta el final, incluido el silencio dentro de la región. Lo que los efectos de la pista aún hacen sonar al final del Master
se desvanece en 10 ms; los efectos del Master conservan su Extend Duration.

La forma de onda de la pista sigue siendo su audio original, con su región; durante la reproducción, su cabezal da vueltas dentro de la
región. La forma de onda del Master muestra la pista repetida. Play, Stop, un clic o el triángulo en cualquier punto del Master y el bucle
de reproducción funcionan como en cualquier pista. Loop to Master y sus valores se guardan con el workflow y viajan en los presets de pista
(un preset que no los tiene deja el bucle desactivado); Reset All y el restablecimiento de una pista lo desactivan.

## Volume Envelope {#volume-envelope}

Cada strip, también el Master, tiene un botón **E** después de **FX**. Abre la **Volume Envelope** del strip justo debajo de su
waveform: el volumen del strip a lo largo del tiempo, en el mismo eje de tiempo que la waveform. Cerrar el editor deja la envolvente
activa. Abierto o cerrado, **E** muestra un punto de color cuando la envolvente cambia el sonido (encendida y no plana).

La escala es la de un fader: **+12 dB** arriba, **0 dB** en la línea más clara (por defecto: una línea plana que no cambia nada),
espacio alrededor de las ganancias habituales y el silencio digital real (**-∞**) abajo.

- **Clic en la curva**: un punto ahí; la curva conserva su forma.
- **Arrastrar un punto**: su tiempo y su ganancia. El primer y el último punto se quedan al inicio y al final (solo cambia su ganancia) y
  no se pueden borrar; los puntos nunca se cruzan.
- **Doble clic en un punto**: Corner (líneas rectas) o Smooth (una curva con dos tiradores de Bézier, visibles en el punto seleccionado).
- **Arrastrar un tirador**: la forma de la curva. Un tirador se queda en su segmento y en la escala: la curva nunca vuelve atrás en el
  tiempo ni pasa de +12 dB.
- **Clic derecho en un punto**: se borra. **Clic derecho en otro lugar**: Copy Envelope, Paste Envelope, Mirror Horizontal (la curva
  invertida en el tiempo) y, si la duración del audio difiere, Fit End to Audio.
- Al pasar o arrastrar un punto se ven su tiempo y su ganancia; un clic en otro lugar deselecciona; Supr borra el punto seleccionado.
  Las teclas pulsadas ahí nunca llegan a ComfyUI (los atajos Ctrl / Cmd como Deshacer sí). Sin rueda del ratón.

Un arrastre se dibuja al instante y se guarda al soltar: un paso de Deshacer por edición.

La barra bajo la curva: **Preset** (los presets por defecto Flat, Fade In, Fade Out, Fade In / Out, Duck, Swell, Linear Fade In, Linear
Fade Out, Pulse y los suyos; trazados en proporción sobre toda la duración y luego editables; **Custom** si la curva no coincide con
ningún preset, **\<preset\> · Modified** tras editar uno), **Pre-FX / Post-FX** (el pictograma muestra el orden: curva → FX o FX → curva, y también se cambia durante la reproducción; Pre-FX antes del EQ y los FX del strip; **Post-FX**, por
defecto, después de sus FX, también sobre sus colas, con su latencia compensada), **Power** (encendida o Bypass: la curva se conserva),
**Reset** (goma: una curva plana a 0 dB; no se borra ningún preset), **Save** (disquete: como preset propio nuevo o Update del preset
propio de origen; un nombre ya usado se rechaza) y **Delete** (papelera: el preset propio mostrado, tras confirmar; los presets por
defecto no se pueden borrar).

Sus presets se guardan en los datos de usuario de ComfyUI (`nexustools/envelope_presets`), aparte de los presets de EQ y FX. Solo
contienen la curva, con tiempos proporcionales a la duración (nunca Bypass ni Pre / Post), y sirven para cualquier strip de cualquier
duración; Copy / Paste igual, entre todas las pistas y el Master.

**Tiempo.** La envolvente de una pista sigue su **fuente**: cada punto queda sobre el mismo audio sean cuales sean sus regiones, su
FULL / TRIM / MERGE (cada trozo conservado guarda su parte de la curva) y su Speed (a 2.00×, un punto a 6 s de la fuente se oye a 3 s);
Pitch no la mueve. La del Master sigue la **mezcla** que muestra su waveform, antes de sus regiones y su FULL / TRIM / MERGE, y su
Speed como la de una pista.

**Otro audio** nunca mueve una envolvente editada: sus puntos conservan sus segundos. Audio más largo: la curva mantiene su último nivel
hasta el final (punteada). Audio más corto: los puntos tras su final se conservan pero no se oyen (el gráfico lo indica). **Fit End to
Audio** (clic derecho) lleva el final a la duración del audio cuando usted lo elige.

La envolvente es una ganancia propia: Level, Pan, Mute y Solo funcionan como antes (una pista en Mute sigue en silencio), todos los
canales reciben la misma ganancia y se conserva el balance estéreo. Una envolvente plana o en Bypass deja el sonido exactamente igual. La
waveform del Master incluye las envolventes de las pistas; la reproducción en directo y el run aplican la misma curva. La envolvente se
guarda con el workflow, viaja en los presets de pista, de Master y de Mixer y la usa Continue.

## Medidores {#meters}

Junto a cada fader, un medidor estrecho se mueve mientras esa tira se oye en la reproducción del nodo: la barra es el **RMS** (el nivel
medio) y la línea, el **Peak** (la muestra más alta), de -60 dBFS (abajo, también para el silencio) a 0 dBFS (la escala completa, arriba;
la línea se pone roja a partir de 0 dBFS). Su descripción emergente da los dos valores en dBFS. Peak es la muestra más alta de
cualquiera de los dos canales; el RMS se calcula sobre todas las muestras de los dos canales (una pista mono cuenta igual en los dos
lados). El medidor de una **pista** muestra la propia pista (su Level, sus regiones, FULL / TRIM / MERGE, EQ, FX, el Pan de una pista
estéreo, su interruptor) y sigue moviéndose cuando Mute o el Solo de otra pista la dejan fuera del master. El medidor del **Master**
muestra exactamente lo que reproduce el master, con el Master Level aplicado. Los medidores solo escuchan: no cambian nada de lo que oyes,
no ejecutan nada, no guardan nada y vuelven al reposo cuando se detiene la reproducción.

### Salidas VU {#vu-outputs}

La salida **VU** de cada tira (`track_1_vu` ... `track_10_vu`, `master_vu`) alimenta un [VU Meter](#doc/nodes/NexusTools_VUMeter): un
vúmetro analógico de aguja que muestra el medidor de esa tira. No transporta audio: el VU Meter se mueve mientras el Mixer reproduce esa
tira, y una ejecución no lo ejecuta.

## EQ y FX {#eq-and-fx}

![El EQ abierto de una pista: Enabled, Reset, Preamp y las diez bandas de 31 Hz a 16 kHz](asset/help/nodes/nexustools_fx_eq_01_main.webp)

**EQ** y **FX** abren un área bajo la forma de onda de esa tira (cada tira por separado; las dos pueden estar abiertas a la vez). Que estén
abiertas o no se guarda con el workflow, nunca en un preset; abrir el EQ no lo activa.

El EQ es un ecualizador gráfico: **Enabled** (desactivado por defecto), **Reset** (todos los controles vuelven a 0.0 dB, sin tocar
Enabled), un **Preamp** y diez bandas, de 31 Hz a 16 kHz, separadas una octava, de -12 a +12 dB cada una (doble clic en un control:
0.0 dB; su valor aparece en su descripción emergente). El EQ de una pista está en su salida `track_N` y en lo que aporta al master; el EQ
del Master solo está en el master, después de la línea de tiempo del master y antes del Master Level. Desactivado, o con todos los
controles a 0.0 dB, no se procesa nada. El EQ forma parte de los ajustes de la tira y de sus presets.

**FX** muestra los efectos del [FX Loader](#doc/nodes/NexusTools_FxLoader) conectado a la entrada **FX** de la tira y los ajustes del
efecto seleccionado (por ejemplo [De-Plosive](#doc/guides/de_plosive)). Sin Loader, indica **No FX Loader connected**; con un Loader vacío,
**No FX**. El Loader guarda la cadena (qué efectos, en qué orden, ON / OFF), y los ajustes que editas aquí se guardan en él. Mientras el
Mixer espera en Pause, los FX que editas aquí son los que ejecuta Continue. Los FX de una pista actúan después de su EQ y antes de su Pan;
los del Master, después del Master EQ y antes del Master Level. Un FX Loader controla una sola tira.

- **Una pestaña por efecto**, en orden de procesamiento: el nombre del efecto, o su icono cuando los nombres no caben en la fila. La
  pestaña de un efecto en bypass aparece atenuada. Haz clic en una pestaña para ver sus ajustes.
- La pestaña de un efecto suelto tiene el borde izquierdo azul. Los módulos de un preset de fábrica aparecen enmarcados juntos en naranja;
  el marco se vuelve rojo en cuanto el preset se modifica (consulta las [marcas de color](#doc/nodes/NexusTools_FxLoader#colored-marks)
  del FX Loader).
- **Arrastra una pestaña, o el marco de un preset, para reordenar la cadena**, como en el FX Loader: un marco mueve el preset entero; la
  pestaña de un módulo solo se mueve dentro de su marco.
- A la derecha de la fila de pestañas: el nombre del preset de cadena del que procede la cadena del Loader (en verde, o en rojo con
  **· Modified**); la insignia **PRESET** cuando los FX que se ven son los de un preset conectado, de solo lectura (tal como los reprodujo
  su última ejecución, hasta que la siguiente ejecución los escriba en el FX Loader de la tira); y un **?** que abre la página de Ayuda
  del efecto seleccionado.
- Bajo las pestañas: los controles del efecto seleccionado, con su **Profile**, **Save Profile** y **Load Profile** (consulta
  [Presets de FX](#fx-presets)). Cada cambio se oye en directo mientras lo haces.

### Controles de los FX {#fx-controls}

- **Deslizadores**: arrastra un deslizador para cambiar un ajuste. Oyes el cambio al instante, mientras arrastras; se guarda cuando
  sueltas el deslizador (un solo paso de deshacer).
- **Campos de valor**: la casilla junto a cada deslizador muestra el valor exacto. Haz clic en ella, escribe un valor nuevo, con o sin
  unidad (`-12`, `-12 dB`, `1.2k`, `1.2 kHz`, `50%`, `Off`), y pulsa **Intro**. **Esc**, o un clic en otro sitio, cancela. Un valor que
  el ajuste no admite (fuera de su rango, o que no es un número) se rechaza: la casilla se pone roja y no cambia nada. Los botones
  **▲** y **▼**, o las teclas **Arriba** y **Abajo** dentro de la casilla, pasan al paso siguiente o anterior del deslizador. La rueda
  del ratón nunca cambia un valor: sigue moviendo el lienzo de ComfyUI.
- **Controles atenuados**: un ajuste que no hace nada con los ajustes actuales (por ejemplo **Res. Gain** mientras **Res. Freq** está
  en Off, o los controles que no usa el **Type** elegido) aparece atenuado y bloqueado, en su sitio de siempre. Conserva su valor y
  vuelve a funcionar en cuanto se reactiva el ajuste del que depende.
- **Simple / Advanced**: Device, Radio Events, Space, Reverse Reverb y Perspective tienen muchos ajustes. **Simple** muestra los
  esenciales y **Advanced** los muestra todos. Solo cambia lo que ves: un ajuste oculto conserva su valor y se sigue aplicando. Un punto
  en **Advanced** indica que un ajuste oculto no está en el valor Default del efecto (su descripción emergente lo nombra). La elección
  se recuerda para cada efecto, en este navegador.
- **Altura**: el área es tan alta como lo necesita el efecto más alto de la cadena en su modo actual, así que no cambia al pasar de
  una pestaña a otra ni al mover un valor. Cambia cuando añades o quitas un efecto, cambias entre Simple y Advanced o redimensionas
  el nodo.
- **Cuando termina el audio**, los efectos siguen sonando como en una ejecución: repeticiones del eco, reverberación, la resonancia de
  un filtro, la copia retardada de una modulación, los sonidos finales de Radio Events. Con **Extend** en On, la reproducción continúa
  hasta que terminan; con Extend en Off, se detiene al final de la línea de tiempo.

### Presets de FX {#fx-presets}

Cada efecto con Profile (todos salvo Gain) tiene **Save Profile** y **Load Profile** junto a sus ajustes. Solo actúan sobre el efecto de
la pestaña seleccionada, y solo sobre sus propios ajustes.

- **Profile** lista los perfiles de fábrica del efecto y, después, los que has guardado tú. Al elegir uno, sus ajustes pasan al efecto. Al
  mover un control aparece **"\<name\> · Modified"** (el perfil del que proceden los ajustes), o **Custom**.
- **Save Profile → Save to `<effect>` profile list…** (por ejemplo *Save to De-Plosive profile list…*) guarda los ajustes actuales con un
  nombre. Ese nombre aparece entonces en la lista **Profile** del efecto, después de los perfiles de fábrica, en todos los workflows y
  también después de reiniciar. Un nombre que ya existe se rechaza: elige otro.
- **Save Profile → Save as file…** los descarga como un archivo JSON portable, `FX_<name>_<NNN>.json` (NNN: uno más que el último número
  exportado).
- **Load Profile** carga un archivo de ese tipo y aplica sus ajustes al efecto seleccionado. Un archivo hecho para otro efecto se rechaza.
  Un archivo cargado no se añade a la lista: para eso, usa **Save to … profile list**.

Un perfil solo contiene los ajustes de ese efecto. Guardar nunca cambia el sonido; elegir un Profile o cargar un archivo es una edición
más del efecto seleccionado en el FX Loader de la tira. Para conservar la cadena entera (sus efectos, presets, orden y ajustes), usa
**Save Chain** en el FX Loader ([Save Chain y My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Presets {#presets}

Un preset contiene solo ajustes, nunca audio: de cada pista, sus regiones, su interruptor, Mute, Solo, Pan y su propio FULL / TRIM / MERGE;
del Master, sus regiones y su FULL / TRIM / MERGE; de cada tira, Loop, Level, Speed, Pitch, EQ y la cadena de FX. El formato de preset
actual es `schema_version` 11. Hay tres tipos, para que cada socket acepte solo el que le corresponde:

- **preset** (entrada y salida): el Mixer completo, el master y las diez pistas. La entrada también acepta un preset de Voice Changer: su
  New voice configura Track 1, su Original voice Track 2 y su Master el master. Su Speed, su Pitch, Auto / Manual y Stereo Position no se
  aplican, y un mensaje lo indica.
- **track_1_preset** a **track_10_preset**: una pista. Un preset de pista sirve para cualquier pista.
- **master_preset**: el master.

Un preset conectado **inicializa** una tira; nunca la bloquea. Un **track_N_preset** o un **master_preset** configura su propia tira; un
**preset** completo configura todas las tiras que no tienen preset propio.

- Un preset que se conoce antes de cualquier ejecución, desde un **Load & Save Preset - NexusTools** con un JSON válido, configura la tira
  al momento.
- Cualquier otro preset solo se conoce cuando lo recibe una ejecución. Hasta entonces, la tira es de solo lectura y muestra lo que usó la
  última ejecución (cualquier edición se sustituiría). La ejecución configura la tira, lo indica, y a partir de ahí la tira se puede
  editar.

Después, edita la tira con toda libertad: EQ, regiones, FULL / TRIM / MERGE, Level, Pan, Speed, Pitch, Mute / Solo, Loop, y sus FX en el
FX Loader. Si vuelves a ejecutar con el **mismo** preset, tus cambios se mantienen y son los que usa la ejecución. Un preset cuyo contenido
**cambia de verdad** vuelve a configurar la tira. Si desconectas el preset, la tira se queda como está; si enlazas una tira a otro preset
que todavía no se conoce, pasa a solo lectura hasta la siguiente ejecución. Las salidas de preset entregan los ajustes que usó la
ejecución. Mientras el Mixer espera en Pause, los presets de esa ejecución se quedan como estaban: tus ediciones en Pause son las que usa
Continue.

Un preset de otro tipo, de una versión desconocida o con un campo desconocido se rechaza indicando el motivo, igual que unas regiones de
pista solapadas (las regiones guardadas fuera de orden temporal se ordenan). Los presets antiguos (esquemas 1 a 10) se siguen leyendo,
con el sentido que tenían:

- los presets de la primera versión (sin Level) reciben 0.0 dB;
- los guardados antes del interruptor de pista y de FULL / TRIM reciben todas las pistas encendidas y en FULL;
- los que tienen una región por pista reciben una lista con esa región;
- los guardados antes de que las pistas tuvieran su propio modo reciben todas las pistas en FULL;
- los presets y workflows guardados cuando el Mixer tenía cuatro pistas conservan exactamente esas cuatro; las pistas 5 a 10 empiezan
  como pistas nuevas;
- los guardados antes de Mute y Solo los tienen desactivados; antes de Pan, las pistas quedan en el centro; antes del EQ de pista, este
  queda desactivado; antes de los FX, no hay ninguno;
- el antiguo EQ de tres bandas del Master se convierte en el EQ gráfico más parecido;
- una región del Master de esquema 10 o anterior es su región de reproducción (consulta
  [Línea de tiempo del Master](#master-timeline-full-trim-merge)).

La **cadena de FX** de un preset se escribe en el FX Loader de la tira cuando el preset inicializa la tira, y sustituye la cadena del
Loader (un preset sin FX la vacía); a partir de ahí, lo que se ejecuta es la cadena del Loader. Sin un FX Loader conectado a la tira, sus
FX no pueden sonar y la tira lo indica. Una cadena con un efecto que esta versión de NexusTools no tiene, o con ajustes que no puede usar,
no se aplica (el Loader se queda como está) y la tira explica por qué; el preset conserva igualmente esa cadena cuando se vuelve a
guardar.

### Archivos JSON {#json-files}

En el panel ⚙, la sección **Presets** tiene **Load JSON** y **Save JSON** para el Mixer completo, el master y cada pista:

- **Save JSON** descarga los ajustes que muestra el nodo como un archivo JSON legible (tu navegador decide dónde se guarda).
- **Load JSON** carga el archivo que eliges, lo comprueba y lo aplica al momento (un solo paso de deshacer). Un archivo no válido no
  cambia nada y explica por qué.

## Contraer {#collapse}

El pequeño botón **▾** en el extremo derecho de la fila de botones de cada tira (a la derecha del interruptor de una pista) contrae la
tira a sus filas de título y de botones; **▸** la vuelve a desplegar tal como estaba (forma de onda, regiones, cabezal, áreas abiertas).
Contraer solo cambia la vista: una pista contraída se sigue oyendo en el Master y sigue saliendo de un Run, una reproducción continúa y
ninguno de sus ajustes cambia. Mientras una tira está contraída, su fila de botones solo muestra su interruptor y el botón Contraer.

**Collapse All**, a la izquierda de Reset All, contrae el Master y cada pista con audio; cuando todas están contraídas pasa a
**Expand All** y despliega todas las tiras. Una pista sin audio ya solo muestra sus filas de título y de botones y no tiene botón
Contraer; una pista cuyo audio se desconecta vuelve desplegada. Las tiras contraídas se guardan con el workflow, solo para este nodo;
Reset All no las cambia.

## Reset All {#reset-all}

**Reset All**, a la izquierda de la línea de estado, devuelve todas las pistas y el Master a sus ajustes de fábrica (regiones, Loop,
Level, Pan, Speed, Pitch, el interruptor, Mute, Solo, FULL / TRIM / MERGE, EQ y Volume Envelope) en un solo cambio (un solo paso de deshacer), previa
confirmación.

- Una tira cuyo preset conectado se conoce aquí (un **Load & Save Preset - NexusTools**) recupera los ajustes de ese preset, y sus FX
  vuelven a su FX Loader.
- Una tira cuyo preset conectado solo se conoce al ejecutar recibe los ajustes de fábrica y queda en solo lectura hasta que esa ejecución
  la configura; su FX Loader se queda como está.
- Sin preset, la tira recibe los ajustes de fábrica y su FX Loader conserva sus efectos, su orden y sus estados ON / OFF; los ajustes de
  cada efecto vuelven a los de fábrica (un efecto que esta versión de NexusTools no conoce conserva los suyos).

Pause | Pass, los colores y la altura de la forma de onda, las conexiones y los nodos de preset se quedan como están. Si el Mixer está
esperando en Pause, Continue entrega después el audio de la ejecución en pausa con los ajustes restablecidos. Tras una ejecución en Pass,
Reset All mantiene Pass y no ofrece Continue por sí solo. Reset All espera si hay un Continue en curso.

## Pause y Pass {#pause-and-pass}

**Pause | Pass** funciona igual que en Preview Audio (sus colores son los colores Pause y Pass de NexusTools, **NexusTools > Appearance**):

- **Pass**: el audio sigue directamente.
- **Pause**: la ejecución se detiene después del Mixer; los nodos posteriores esperan y aparece **Continue**. Edita las tiras y los presets
  y pulsa **Continue**: el Mixer entrega el audio que recibió en esa ejecución, con los ajustes que tenga en ese momento (regiones, Levels,
  Pan, Speed, Pitch, EQ, los FX de sus FX Loaders, interruptores, Mute, Solo, el FULL / TRIM / MERGE de las pistas y del Master). No se
  vuelve a ejecutar nada de lo anterior al Mixer. Después, Continue desaparece hasta que hagas un cambio que modifique el sonido: edita y
  vuelve a pulsarlo tantas veces como quieras, siempre a partir del audio de esa ejecución. Loop, el cabezal, una selección o la vista
  nunca lo hacen reaparecer. Una pausa hecha con una versión antigua de NexusTools pide una ejecución nueva. Pause te avisa una vez, según
  lo que diga su ajuste Notifications.

Después de una ejecución en **Pass**, el Mixer también conserva el audio de esa ejecución si cabe (hasta 1 GB, y con espacio libre en la
carpeta temporal de ComfyUI). El primer cambio que modifique el sonido pasa entonces el Mixer a **Pause** y muestra **Continue**: el
siguiente Run normal se detendrá aquí, así que vuelve a elegir Pass si quieres que siga de largo. Si no se pudo conservar el audio de una
ejecución, el primer cambio explica por qué y el Mixer se queda en Pass.

Una pista cuyo Load Audio o cargador de archivos cambias después de la ejecución (sus regiones, su modo, su archivo) se muestra tal como
está ahora, y Continue vuelve a ejecutar ese cargador para ella; las demás pistas siguen saliendo del audio de la ejecución.

Una pista que conectas, vuelves a conectar o vacías después de la ejecución sigue la misma regla: un Load Audio, un Load Video o un
cargador de archivos se vuelve a ejecutar para ella, un Voice Changer o un Speaker Diarization que entregó su audio (Continue o
Update output; un Voice Changer también con una ejecución en Pass, sin cambios desde entonces) da ese audio sin volver a ejecutarse, y una pista vaciada se quita. Cualquier otra fuente nueva solo se conoce tras
una ejecución: entonces Continue no se ofrece, y el mensaje nombra la pista, su nodo de origen y qué hacer.

Continue no se ofrece, y explica por qué, cuando ha cambiado aquello de lo que procede el audio de la ejecución: la fuente de una pista
calculada por otro nodo, un preset anterior, el ajuste Mixer Sample Rate o un ajuste de los nodos anteriores al Mixer, que se comprueba al
pulsarlo (un valor de Seed que ComfyUI cambia después de cada ejecución no cuenta). En ese caso, vuelve a ejecutar el workflow. Cada
Continue vuelve a ejecutar lo que va después del Mixer: un nodo Save situado ahí guarda un archivo nuevo cada vez, nunca encima de uno
anterior. El audio conservado se queda en la carpeta temporal de ComfyUI hasta que una ejecución más reciente del mismo Mixer lo sustituye
o hasta que ComfyUI se reinicia; después de recargar la página, vuelve a ejecutar el workflow para poder continuar.

Elegir Pass mientras el nodo espera solo cambia lo que hará la siguiente ejecución. Pause | Pass solo cambia cuando lo eliges tú o, tras
una ejecución en Pass cuyo audio se conservó, con el primer cambio que modifique el sonido (ver arriba). Un Mixer que espera un Continue
lo mantiene en su propia pestaña de workflow: cambiar de pestaña o abrir otro workflow nunca lo muestra en otro Mixer, y lo encuentras
igual al volver. Pause solo funciona en el workflow principal: un Mixer en Pause dentro de un subgrafo se rechaza al poner el workflow en
cola.

Si NexusTools no puede comprobar lo que reutiliza Continue, un resultado conservado o un archivo de origen (la comprobación agotó el tiempo o falló), no se pone nada en cola y el mensaje lo indica: vuelve a intentarlo. Solo un archivo que de verdad falta o ha cambiado se indica como ausente o cambiado.

## Ajustes {#settings}

El panel ⚙: **Workflow** (Behavior, Pause o Pass), **Waveforms** (la altura de la forma de onda de todas las tiras, 100 px en un Mixer
nuevo, y un color para cada tira), **Presets** (los archivos JSON descritos arriba) y **Notifications** (Global, o los propios de este
nodo). **Save as default** convierte el ajuste Behavior, la altura de la forma de onda y los colores en los de cada Mixer nuevo. EQ, FX y
Level están en las tiras, no en este panel.

![El panel de ajustes del Mixer: Workflow, Waveforms, Presets y Notifications](asset/help/nodes/nexustools_mixer_02_settings.webp)

## Workflows antiguos {#older-workflows}

`gate`, `state` y `sample_rate` solo los ajusta el nodo (la fila Pause | Pass, las tiras, el ajuste Mixer Sample Rate) y no tienen socket
de entrada. Si un workflow antiguo tiene un enlace en alguno de ellos, se conserva y sigue sustituyendo lo que el nodo muestra y ajusta
(un `sample_rate` enlazado prevalece sobre el ajuste Mixer Sample Rate), y un aviso lo indica al cargar el workflow. Ese enlace no se
puede cambiar por otro; quítalo para que el nodo recupere sus propios valores.
