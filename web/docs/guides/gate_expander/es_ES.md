# Gate / Expander {#gate-expander}

El Gate / Expander baja las partes flojas: ruido de fondo, respiraciones, sonido de la sala entre frases. Cuando el sonido cae por
debajo del umbral (**Threshold**), lo hunde todavía más; cuando vuelve a superarlo, lo deja pasar tal cual. Con un **Ratio** bajo es un
expansor suave, que solo baja las pausas; con un Ratio y un rango (**Range**) altos se convierte en un gate (puerta de ruido), que las
silencia.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Gate / Expander**: se añade al final de la cadena (**CHAIN**). Ningún preset de fábrica del
[catálogo](#doc/guides/fx_catalogue) lo usa. Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX
Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia
pestaña, con los controles debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX** y el **?** del extremo
derecho de la fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Una voz grabada con soplido de fondo, zumbido o ruido de sala: las pausas entre frases quedan más bajas o en silencio.
- Respiraciones y pequeños ruidos entre frases que quieres más bajos, pero no eliminados (un expansor con un rango pequeño).
- Antes de un [Compressor](#doc/guides/compressor), que si no subiría el ruido de fondo en las pausas.
- No sirve para el ruido que hay debajo de la propia voz: solo actúa cuando el sonido está por debajo del umbral, así que el ruido
  durante las palabras se queda. Tampoco para los pops del micrófono: para eso está el [De-Plosive](#doc/guides/de_plosive).

## Ajustes {#settings}

![La pestaña Gate / Expander del área FX de una tira del Mixer, perfil Voice Gate](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile**: los perfiles de fábrica **Expander**, **Voice Gate** (el predeterminado) y **Hard Gate**, seguidos de tus propios
  presets. Al mover un control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda los valores actuales en la lista
  **Profile** o en un archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, el umbral; de -80 a 0 dB, en pasos de 0,5 dB; -40 dB por defecto): por debajo de este nivel, el sonido se
  baja. Colócalo justo por encima del ruido de las pausas y por debajo de las palabras más flojas. **Más alto**: se corta más, también
  los finales suaves de las palabras. **Más bajo**: solo se toca el ruido más débil.
- **Ratio** (de 1:1 a 20:1, en pasos de 0,1 hasta 5:1 y luego de 0,5; 6:1 por defecto): la fuerza con la que se hunde lo que queda por
  debajo del umbral. A 2:1, un sonido 1 dB por debajo del umbral sale 2 dB por debajo; a 20:1 queda prácticamente cortado. **Más
  alto**: un gate duro. **Más bajo**: un expansor suave y natural. A 1:1 no cambia nada.
- **Range** (rango; de 0 a 80 dB, en pasos de 0,5 dB; 40 dB por defecto): lo máximo que puede bajar el sonido. **Más pequeño**: queda
  algo del fondo, más natural. **Más grande**: las pausas quedan en silencio. A 0 dB no cambia nada.
- **Attack** (el ataque; de 0,1 a 100 ms; 5 ms por defecto): la rapidez con la que se abre cuando el sonido vuelve a superar el umbral.
  **Más corto**: se conserva el arranque de cada palabra, pero un gate duro puede producir un clic. **Más largo**: más suave, pero el
  primer instante de cada palabra entra con un fundido.
- **Hold** (de 0 a 500 ms, en pasos de 1 ms hasta 100 y luego de 5; 50 ms por defecto): cuánto tiempo sigue abierto después de que el
  sonido caiga por debajo del umbral. **Más largo**: salva los huecos cortos y conserva los finales de palabra. **Más corto**: se cierra
  antes y, con una voz que ronda el umbral, puede abrirse y cerrarse sin parar (chattering).
- **Release** (de 10 a 2000 ms; 150 ms por defecto): una vez pasado el hold, la rapidez con la que se cierra. **Más corto**: más
  ajustado, pero se cortan las colas de las palabras y del eco de la sala. **Más largo**: un fundido natural hacia la pausa.

| Perfil | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El umbral decide **cuándo** actúa; el ratio y el rango deciden **cuánto**: cuanto más cae el sonido por debajo del umbral y más alto
  es el ratio, más se baja, pero nunca más allá del rango.
- En el tiempo: se abre con el ataque en cuanto el sonido vuelve a subir; cuando vuelve a caer, espera el hold y luego se cierra con el
  release. Cada nueva subida reinicia el hold.
- En una cadena, colócalo antes de los efectos que suben los sonidos flojos (un [Compressor](#doc/guides/compressor), una
  [Saturation / Distortion](#doc/guides/saturation)) y antes de una reverb o un eco, para que no se corten sus colas.

## Usos cinematográficos {#cinematic-uses}

- Limpiar un diálogo grabado en una sala ruidosa: **Voice Gate**, y después baja el umbral hasta que las palabras más flojas lo abran.
- Un silencio ajustado, «de estudio», entre frases (un presentador de radio, el locutor de un videojuego): **Hard Gate**, con un hold más
  largo si se cortan los finales de palabra.
- Mantener viva la sala, pero más baja: **Expander** (2:1, rango de 18 dB): el fondo se baja, no se elimina.

## Limitaciones {#limitations}

- Los dos canales de una pista estéreo se abren y se cierran a la vez, según el más fuerte.
- Reacciona al sonido a medida que llega, sin mirar hacia delante: no añade ningún retraso, pero una palabra que sale de una pausa
  profunda entra con un fundido que dura el tiempo de ataque.
- Solo conoce el nivel, no qué es el sonido: un ruido fuerte por encima del umbral lo abre, y una palabra floja por debajo se baja. Si
  se cortan los finales suaves de las palabras, baja el umbral o alarga el hold y el release.
