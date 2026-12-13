# Tone {#tone}

Tone es un modelador tonal rápido para voces: quita el retumbo, añade cuerpo o aire, limpia el sonido «de caja» y adelanta la voz. Tiene sus propios filtros y nunca modifica el [EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx) de la tira de canal.

En el **FX Loader - NexusTools**, abre la pestaña **FX** (o escribe su nombre en el campo de búsqueda) y haz clic en **Tone**: se añade al final de la cadena (**CHAIN**). Muchos presets de fábrica ya lo usan (pestaña **Presets**, [catálogo](#doc/guides/fx_catalogue)). Sus ajustes están en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); los oyes en directo mientras los mueves. El **?** de su fila en la pestaña FX, o el del extremo derecho de la fila de pestañas FX de la tira, abre esta página.

## Cuándo usarlo {#when-to-use-it}

- Limpiar diálogos antes de un compresor: un **Low Cut** contra el retumbo y los ruidos de manipulación del micro, y un poco menos de **Mud** para aclarar la voz.
- Una voz de radio o de tráiler: más **Warmth** y **Presence**, y un toque de **Air**.
- Un personaje apagado u opaco (un sueño, una voz interior, una pérdida de audición): **Air** y **Presence** bajados.
- Para una corrección precisa en la frecuencia que elijas, usa mejor el EQ de la tira: las frecuencias de Tone son fijas.
- Para un sonido de teléfono, radio o altavoz, usa [Device](#doc/guides/device), que además recorta graves y agudos y añade las resonancias y la distorsión del aparato.

## Ajustes {#settings}

- **Profile**: **Default**, luego los ajustes que Tone tiene en los presets de fábrica, con el nombre de cada preset (Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), y después tus propios presets. Al mover un control, el nombre del perfil se completa con "· Modified". **Save Profile** / **Load Profile**: consulta [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets). El perfil Default no es neutro: Low Cut 80 Hz, Warmth +2 dB, Mud 0 dB, Presence +3 dB, Air +2 dB, Output 0 dB.
- **Low Cut** (Off, de 1 Hz a 1 kHz; 80 Hz por defecto): quita el sonido por debajo de esta frecuencia, de forma progresiva (12 dB por octava: 12 dB menos a la mitad de la frecuencia). **Más alto**: más fino, con menos retumbo y menos bombo; por encima de 300 Hz, una voz pequeña, como de teléfono. **Más bajo** / Off: todos los graves. Para diálogos, lo habitual es entre 60 y 120 Hz.
- **Warmth** (de -12 a +12 dB; +2 dB por defecto): sube o baja todo lo que queda por debajo de unos 150 Hz (un filtro shelving de graves). **Más alto**: más lleno, más profundo, más cercano (la «voz de radio»). **Más bajo**: más ligero, más fino.
- **Mud** (de -12 a +12 dB; 0 dB por defecto): sube o baja una banda centrada en 350 Hz (una «campana»: máxima en esa frecuencia y cada vez menor a su alrededor). **Más bajo** (negativo): más claro, menos sonido «de caja» o «de cartón». **Más alto**: más espeso, apagado. Entre -2 y -3 dB es una limpieza de diálogo habitual.
- **Presence** (de -12 a +12 dB; +3 dB por defecto): una campana centrada en 4 kHz, donde la voz es más inteligible. **Más alto**: más adelante y más fácil de entender, áspero si te pasas. **Más bajo**: más atrás, más suave, más opaco.
- **Air** (de -12 a +12 dB; +2 dB por defecto): sube o baja todo lo que queda por encima de unos 11 kHz (un filtro shelving de agudos). **Más alto**: más brillante, más aireado, más abierto. **Más bajo**: más oscuro, apagado, más antiguo.
- **Output** (de -24 a +24 dB; 0 dB por defecto): una ganancia después del modelado tonal. Los realces suben el volumen: baja **Output** más o menos lo que hayas realzado para volver al nivel que tenías.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- El orden es fijo: Low Cut, luego Warmth, Mud, Presence y Air, y por último Output. Cada banda trabaja en sus propias frecuencias, así que apenas se influyen entre sí.
- Con Low Cut en Off y todas las ganancias a 0 dB, el sonido no cambia.
- Los realces también empujan más a los efectos siguientes: un compresor trabaja más, un limitador atrapa más picos.
- En los presets Processing, Tone va primero, antes de un compresor y un limitador: así el compresor reacciona a la voz ya modelada.

## Usos cinematográficos {#cinematic-uses}

- Diálogo limpio: el perfil **Clean Dialogue** (Low Cut 80 Hz, Mud -2 dB, Presence +1,5 dB), o **Cinema Dialogue** para un poco más de cuerpo y de aire.
- Tráiler o locutor de radio: **Movie Trailer** o **Radio Announcer** (Warmth de +4 a +6 dB, Presence de +2,5 a +3 dB, Air +2 dB), seguido de un compresor.
- Voz íntima: **ASMR** (Low Cut 40 Hz, Warmth +4 dB, Air +5 dB).
- Audición amortiguada: **Hearing Loss** (Presence -6 dB, Air -12 dB), luego [Device](#doc/guides/device) y un pitido de [Noise](#doc/guides/noise).
- Detrás de una ventana: **Behind Glass** (Low Cut 250 Hz) después de [Perspective](#doc/guides/perspective).

## Limitaciones {#limitations}

- Las cinco frecuencias y la pendiente del Low Cut son fijas: no puedes mover una banda ni hacerla más estrecha o más ancha. El EQ de la tira sí puede.
- Modela todo el sonido de la misma manera, fuerte o flojo: no puede domar las «s» ásperas solo cuando aparecen, ni quitar ruido.
- En un audio con una frecuencia de muestreo baja (por debajo de unos 24 kHz), Air baja al 45 % de la frecuencia de muestreo, lo más alto que puede llegar ahí.
- No añade retraso ni cola; el sonido en directo y la ejecución dan el mismo resultado.
