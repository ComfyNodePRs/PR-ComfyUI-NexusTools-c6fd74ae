# Compressor {#compressor}

El Compressor iguala el nivel: cuando el sonido supera el umbral (**Threshold**), lo baja, con suavidad o con firmeza. La voz suena más
cercana, más estable y más fácil de seguir bajo la música; los pasajes suaves no se tocan.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Compressor**: se añade al final de la cadena (**CHAIN**). Muchos presets de fábrica de la pestaña
**Presets** ya lo incluyen (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Sus ajustes
están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con los controles debajo. Oyes cada cambio en directo. El
**?** al final de su fila en la pestaña **FX** y el **?** del extremo derecho de la fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz que salta entre palabras flojas y fuertes: baja las fuertes, y toda la frase queda a un mismo nivel.
- Diálogos o narración que deben seguir claros sobre música o ambiente: un nivel más estable y más presencia.
- Una voz de «radio» o de «tráiler»: un umbral bajo, un ratio alto y un ataque corto dan el sonido denso y en primer plano de la radio y
  la publicidad.
- No sirve para frenar los picos por encima de un nivel fijo: para eso está el [Limiter](#doc/guides/limiter). Tampoco para bajar el
  ruido de fondo entre frases: eso es el [Gate / Expander](#doc/guides/gate_expander). Ni para un simple cambio de volumen: usa
  [Gain](#doc/guides/gain).

## Ajustes {#settings}

![La pestaña Compressor del área FX de una tira del Mixer, perfil Balanced](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**: los perfiles de fábrica **Gentle**, **Balanced** (el predeterminado) y **Strong**, seguidos de tus propios presets. Al
  mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista **Profile** o
  en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, el umbral; de -60 a 0 dB, en pasos de 0,5 dB; -18 dB por defecto): el nivel a partir del cual se baja el
  sonido. **Más bajo**: se comprime una parte mayor del sonido, que queda más denso y más plano. **Más alto**: solo se tocan las palabras
  más fuertes. Para voz, entre -30 y -18 dB es un punto de partida habitual.
- **Ratio** (de 1:1 a 20:1, en pasos de 0,1 hasta 5:1 y luego de 0,5; 4:1 por defecto): la firmeza con la que se baja lo que supera el
  umbral. A 4:1, un sonido que lo supera en 4 dB sale solo 1 dB por encima. **Más alto**: más firme, más plano, más «aplastado». **Más
  bajo**: más suave y natural. De 2:1 a 3:1 va bien para un diálogo natural; de 4:1 a 6:1, para una voz de radio. A 1:1 no se comprime
  nada; si además el **Makeup** está a 0 dB, el audio queda exactamente como estaba.
- **Knee** (el knee o rodilla; de 0 a 24 dB, en pasos de 0,5 dB; 6 dB por defecto): lo gradual que es la entrada de la compresión.
  **0 dB**: entra de golpe en el umbral (un «knee duro»), lo que puede notarse en las palabras fuertes. **Más alto**: entra poco a poco en
  una zona alrededor del umbral, empezando la mitad del Knee por debajo de él: más suave y menos perceptible.
- **Attack** (el ataque; de 0,1 a 200 ms; 10 ms por defecto): la rapidez con la que baja el sonido cuando este sube. **Más corto**:
  atrapa el inicio mismo de cada palabra, pero la voz suena más apagada y, en una voz grave, las notas bajas pueden distorsionar. **Más
  largo**: el arranque de cada palabra pasa antes de que actúe la reducción, con más pegada.
- **Release** (de 10 a 2000 ms; 120 ms por defecto): la rapidez con la que el nivel se recupera cuando el sonido baja. **Más corto**: más
  denso, pero puede oírse el nivel subir y bajar (el llamado bombeo, o pumping). **Más largo**: más suave, pero una palabra fuerte puede
  dejar hundida la siguiente palabra floja.
- **Makeup** (ganancia de compensación; de -12 a +24 dB, en pasos de 0,5 dB; 0 dB por defecto): una ganancia que se aplica después de
  la compresión. Comprimir hace que el sonido quede más bajo, y el Makeup nunca se ajusta solo: súbelo hasta que, al poner el Compressor
  en **ON** / **OFF**, la sonoridad sea la misma. Si no, la versión más fuerte siempre parecerá la mejor.

| Perfil | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El umbral y el ratio fijan cuánto se quita: cuanto más bajo el umbral y más alto el ratio, más se baja el sonido. El Knee solo suaviza
  la entrada de la compresión; el ataque y el release solo fijan la rapidez con la que sigue al sonido.
- Lo que entra decide cuánto trabaja: un [Gain](#doc/guides/gain) delante, o una grabación más fuerte, empuja más sonido por encima del
  umbral.

## Usos cinematográficos {#cinematic-uses}

- Diálogo limpio, de cine o de documental: los presets **Processing** **Clean Dialogue** (-24 dB, 2,5:1), **Cinema Dialogue** (-22 dB,
  3:1) y **Documentary** (-24 dB, 2:1, lento: 20 ms / 250 ms) comprimen con suavidad después de un [Tone](#doc/guides/tone).
- Radio y publicidad: **Advertising** (-28 dB, 6:1, 3 ms / 80 ms), **Movie Trailer** (-30 dB, 6:1), **Radio Announcer** (-30 dB, 5:1),
  **News Broadcast** y **Voice Over** comprimen con más fuerza; después, un [Gain](#doc/guides/gain) y un [Limiter](#doc/guides/limiter)
  cierran la cadena.
- **Podcast** usa dos Compressor seguidos: uno lento (-26 dB, 3:1) para el nivel general y luego uno rápido (-14 dB, 6:1, 2 ms) que solo
  atrapa los picos. **ASMR** (-30 dB, 3:1, Knee suave de 10 dB) acerca hasta los detalles más pequeños.
- **Street Interview** comprime de forma moderada (-26 dB, 2.5:1, 15 ms / 150 ms) y conserva una dinámica más natural que **News Broadcast**.
- **Inner Voice** (**Creative**) comprime con 4 dB de Makeup antes de una modulación y un espacio, para una voz de pensamiento cercana e
  íntima.

## Limitaciones {#limitations}

- Los dos canales de una pista estéreo se bajan a la vez, según el más fuerte, para que la imagen estéreo (dónde se sitúa cada sonido
  entre izquierda y derecha) no se desplace.
- Reacciona al sonido a medida que llega, sin mirar hacia delante: no añade ningún retraso, pero con un ataque largo el primer instante
  de un sonido fuerte pasa sin tocar.
- No impide que la salida supere 0 dBFS (el nivel más alto que admite el audio digital; el Makeup puede llevarla hasta ahí). Pon un
  [Limiter](#doc/guides/limiter) después.
- La ejecución da exactamente lo que oíste en directo.
