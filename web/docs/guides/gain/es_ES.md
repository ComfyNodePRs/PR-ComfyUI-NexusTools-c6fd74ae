# Gain {#gain}

Gain sube o baja el volumen de un sonido en una cantidad fija, en decibelios (dB). No cambia nada más: ni el timbre, ni la dinámica, ni
la imagen estéreo.

En un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), abre la pestaña **FX** de la biblioteca (o escribe su nombre en el
campo de búsqueda) y haz clic en **Gain**: se añade al final de la cadena (**CHAIN**). La mayoría de los presets de fábrica de la
pestaña **Presets** incluyen uno (consulta [Usos cinematográficos](#cinematic-uses) y el [catálogo](#doc/guides/fx_catalogue)). Su
ajuste está en el área **FX** de la tira de canal a la que está conectado el FX Loader, en el [Mixer](#doc/nodes/NexusTools_Mixer) o en
el [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): tiene su propia pestaña, con el control debajo. Oyes cada cambio en directo. El
**?** al final de su fila en la pestaña **FX** y el **?** del extremo derecho de la fila de pestañas del área FX abren esta página.

## Cuándo usarlo {#when-to-use-it}

- Devolver una cadena de efectos al nivel del sonido seco, para que al ponerla en **ON** / **OFF** compares el sonido y no la sonoridad.
- Empujar más o menos el efecto siguiente: delante de un [Compressor](#doc/guides/compressor), un [Limiter](#doc/guides/limiter) o una
  [Saturation / Distortion](#doc/guides/saturation), cambia cuánto trabajan.
- No sirve para igualar el nivel a lo largo del tiempo: para eso está el [Compressor](#doc/guides/compressor). Tampoco para el nivel de
  toda una pista en la mezcla: de eso se encarga el fader **Level** de la tira en el [Mixer](#doc/nodes/NexusTools_Mixer).

## Ajustes {#settings}

![La pestaña Gain del área FX de una tira del Mixer](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain** (de -24 a +24 dB, en pasos de 0,1 dB; 0 dB por defecto): un deslizador con su campo en dB. **Más alto**: más fuerte; +6 dB
  duplica más o menos la altura de la onda sonora. **Más bajo**: más suave; -6 dB la reduce a la mitad. A **0 dB**, el audio queda
  exactamente como estaba. Un valor escrito fuera del intervalo de -24 a +24 dB se rechaza (el campo se pone en rojo) y se mantiene el
  valor anterior.

## Cómo se combinan los ajustes {#how-the-settings-work-together}

- En una cadena, Gain actúa allí donde está: delante de un [Compressor](#doc/guides/compressor) cambia cuánto se comprime el sonido;
  detrás, solo lo fuerte que sale el resultado.
- Gain no tiene perfiles: los controles **Profile**, **Save Profile** y **Load Profile** de los demás efectos no aparecen en su pestaña.
  Varios Gain en una misma cadena simplemente se suman.

## Usos cinematográficos {#cinematic-uses}

- Los presets de fábrica usan Gain para igualar su sonoridad con la de la voz seca: por ejemplo, +2,5 dB en **Walkie-Talkie**, +10 dB en
  **AM Radio**, -3,5 dB en **Cathedral** y -9 dB en **Megaphone**. Suele ser el último efecto del preset.
- En los presets **Processing** (**Clean Dialogue**, **Voice Over**, **Podcast**...) va entre el [Compressor](#doc/guides/compressor) y
  el [Limiter](#doc/guides/limiter) final: fija lo fuerte que acaba sonando la voz, y el Limiter atrapa los picos.

## Limitaciones {#limitations}

- Gain nunca limita su salida: un realce puede llevar los picos por encima de 0 dBFS (el nivel más alto que admite el audio digital) y
  provocar clipping (saturación digital). Ponle un [Limiter](#doc/guides/limiter) detrás si el resultado no debe hacer clipping.
- No añade ningún retraso; la ejecución da lo que oíste en directo.
- Los workflows y los presets del Mixer guardados cuando este efecto se llamaba **Test Gain** se abren sin cambios: es el mismo efecto,
  con su nuevo nombre.
