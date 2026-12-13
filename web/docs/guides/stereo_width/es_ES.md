# Stereo Width {#stereo-width}

Stereo Width estrecha o ensancha un sonido estéreo. Separa lo que comparten los dos lados (el centro, o mid) de lo que difiere entre
ellos (los laterales, o side) y solo sube o baja los laterales: desde mono (el mismo sonido en los dos altavoces), pasando por la imagen
original, hasta un sonido más ancho y abierto.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Stereo Width**: se añade al final de la cadena (**CHAIN**). Ningún preset de fábrica del
[catálogo](#doc/guides/fx_catalogue) lo usa. Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX
Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia
pestaña, con el control debajo. Oyes cada cambio en directo. El **?** al final de su fila en la pestaña **FX** y el **?** del extremo
derecho de la fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Ensanchar un ambiente, una música o una reverb estéreo, para que envuelva una voz centrada.
- Estrechar un sonido estéreo demasiado abierto o demasiado cargado, o llevarlo a mono (un teléfono, una radio, un sonido que viene de
  un solo punto).
- Comprobar cómo suena una mezcla en mono (0 %).
- No sirve para mover un sonido a la izquierda o a la derecha: para eso está el control **Pan** de la tira en el
  [Mixer](#doc/nodes/NexusTools_Mixer). Tampoco para convertir una voz mono en estéreo: una pista mono no se modifica.

## Ajustes {#settings}

![La pestaña Stereo Width del área FX de una tira del Mixer, perfil Natural](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile**: los perfiles de fábrica **Mono**, **Natural** (el predeterminado) y **Wide**, seguidos de tus propios presets. Al mover
  el control aparece "\<name\> · Modified" (o **Custom**). **Save Profile** guarda el valor actual en la lista **Profile** o en un
  archivo; **Load Profile** carga un archivo de ese tipo ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Width** (anchura; de 0 a 200 %, en pasos de 1 %; 100 % por defecto): **0 %** es mono, **100 %** deja el sonido sin cambios y, por
  encima de 100 %, los laterales suenan más fuertes (200 % los duplica). **Más alta**: más ancho y abierto, pero menos sólido en el
  centro. **Más baja**: más estrecho y más enfocado. Entre 120 y 150 % se ensancha un ambiente sin que suene hueco.

| Perfil | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- Lo que es igual en los dos lados, como una voz centrada, no cambia sea cual sea la anchura.
- Después de una reverb o un eco estéreo en la cadena, también ensancha o estrecha sus colas.

## Usos cinematográficos {#cinematic-uses}

- Un ambiente de ciudad, de bosque o de multitud más ancho detrás del diálogo: **Wide** (140 %) en la pista de ambiente, con la voz tal
  como está.
- Una escena de recuerdo o de sueño que se abre: una anchura alta en la música o en la reverb, con la voz en el centro.
- Un sonido que sale de un único altavoz (una radio en la habitación, un teléfono): **Mono** antes del efecto de aparato.

## Limitaciones {#limitations}

- Con más de dos canales, solo se procesan los dos primeros (izquierdo y derecho); los demás pasan sin cambios.
- Ensanchar puede subir los picos, incluso por encima de 0 dBFS (el nivel más alto que admite el audio digital), y el nivel nunca se
  corrige solo: pon un [Limiter](#doc/guides/limiter) detrás cuando el resultado se acerque a ese nivel.
- Un ajuste muy ancho puede sonar hueco, y entonces la mezcla cambia más al escucharla en mono (en el altavoz de un móvil, por
  ejemplo): la anchura añadida desaparece.
- No añade ningún retraso; la ejecución da lo que oíste en directo.
