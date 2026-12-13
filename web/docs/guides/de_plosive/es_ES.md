# De-Plosive {#de-plosive}

De-Plosive reduce los **pops** del micrófono, los golpes de plosiva: el soplo de aire que una «p» o una «b» lanza contra la cápsula y
que se oye como un golpe sordo al principio de la palabra. Detecta cada pop y trata solo ese instante; el resto del audio queda
intacto. Está pensado para voz hablada y diálogos.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **De-Plosive**: se añade al final de la cadena (**CHAIN**). Ningún preset de fábrica del
[catálogo](#doc/guides/fx_catalogue) lo usa. Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX
Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia
pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX** y el **?** del extremo
derecho de la fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz grabada muy cerca del micrófono, o sin filtro antipop: los golpes en la «p», la «b» y sonidos parecidos.
- Antes de un [Compressor](#doc/guides/compressor) o de un realce de nivel, que harían los pops todavía más fuertes.
- No sirve para un retumbo o un zumbido grave continuo: solo actúa sobre los pops. Tampoco para el ruido de fondo entre frases: para eso
  está el [Gate / Expander](#doc/guides/gate_expander).

## Ajustes {#settings}

![La pestaña De-Plosive del área FX de una tira del Mixer, perfil Balanced](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile**: los perfiles de fábrica **Mild**, **Balanced** (el predeterminado) y **Strong**, seguidos de tus propios presets.
  Elegir uno fija los tres valores siguientes. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda
  los valores actuales en la lista **Profile** o en un archivo; **Load Profile** carga un archivo de ese tipo
  ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Sensitivity** (sensibilidad; de 0 a 100 %, en pasos de 1 %; 50 % por defecto): la facilidad con la que se detecta un pop. **Más
  alta**: también capta pops débiles, y puede tratar algún sonido grave fuerte que no lo es. **Más baja**: solo se tratan los pops más
  claros.
- **Strength** (intensidad; de 0 a 100 %, en pasos de 1 %; 50 % por defecto): cuánto se atenúa cada pop detectado: 18 dB a 50 %,
  36 dB a 100 %. **Más alta**: el golpe desaparece más del todo. **Más baja**: solo se suaviza. A 0 % no cambia nada.
- **Freq. Limit** (Frequency Limit, límite de frecuencia; de 80 a 350 Hz, en pasos de 5 Hz; 250 Hz por defecto): durante un pop, se
  atenúa todo lo que queda por debajo de esta frecuencia. **Más alto**: se va más golpe, pero el arranque de la palabra también pierde
  más cuerpo grave de la voz y puede sonar delgado. **Más bajo**: la voz conserva más cuerpo, pero queda la parte alta del golpe.

| Perfil | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- **Sensitivity** decide **qué** instantes se tratan; **Strength** y **Freq. Limit** deciden **cuánto**. Cada intervención es breve: la
  atenuación se mantiene 15 ms y luego se retira en unos 30 ms.
- Un pop se reconoce como un salto brusco en los graves más profundos (entre 20 y 60 Hz, por debajo de la propia voz). Un sonido grave
  que dura más de 120 ms no es un pop y no se toca.
- Empieza con **Balanced**. Si sigue quedando un pop, sube primero **Strength**, luego **Freq. Limit** y, por último, **Sensitivity**.

## Usos cinematográficos {#cinematic-uses}

- Narración o voz en off grabada de cerca: **Balanced**, el primero de la cadena, antes del modelado tonal y de la compresión.
- Una voz susurrada o íntima, pegada al micrófono: **Strong**.
- Una grabación con pops leves, en la que importa el cuerpo de la voz: **Mild**.

## Limitaciones {#limitations}

- Mira 10 ms hacia delante (lookahead): lee el sonido un poco antes de reproducirlo, para atrapar el inicio mismo de cada pop. Por eso,
  mientras el Mixer reproduce, la tira en la que está va 10 ms retrasada; el Mixer retrasa las demás pistas lo mismo, así que todo sigue
  sincronizado. Las salidas de la ejecución no tienen ningún retraso. El retraso se mantiene con De-Plosive en **OFF**, de modo que
  activarlo o desactivarlo nunca desplaza la pista.
- Los pops más fuertes, y los grabados muy cerca del micrófono, se reducen pero no siempre desaparecen, sobre todo cuando arrancan de
  forma muy brusca.
- Mientras se atenúa un pop, el sonido justo alrededor del límite de frecuencia puede hundirse un instante.
- Una voz que arranca a pleno nivel justo después de un silencio digital (un corte seco, sin fundido) puede tomarse por un pop. Un breve
  fundido de entrada lo evita.
- Los canales de una pista estéreo se tratan juntos: un pop en un lado atenúa los dos.
