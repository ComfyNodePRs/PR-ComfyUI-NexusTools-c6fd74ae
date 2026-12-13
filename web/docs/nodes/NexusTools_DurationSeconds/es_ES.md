# Duration Seconds - NexusTools {#duration-seconds-nexustools}

Ajusta una duración en segundos, con botones, un control deslizante o un campo numérico, y envíala a [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) o a [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) para elegir cuánto conservan.

Su salida `duration_seconds` es un número simple (FLOAT), así que también sirve para cualquier otra entrada FLOAT. Funciona exactamente como [Start Seconds](#doc/nodes/NexusTools_StartSeconds), con otros valores por defecto:

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| Valor por defecto | 0 s | 5 s |
| Botones de preset de fábrica | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| Min / Max / Step de fábrica del control deslizante | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Duration Seconds en modo Buttons](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Duration Seconds en modo Slider](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Duration Seconds en modo Input](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

Todo lo demás funciona como se describe en la página de Start Seconds:

- los tres [modos de visualización](#doc/nodes/NexusTools_StartSeconds#setting-the-value) (Buttons, Slider, Input), el campo numérico y
  las teclas Arrow Up / Arrow Down;
- el [socket value_in](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket), activo solo en modo Input; se rechaza un enlace desde un
  Start Seconds (un inicio y una duración cruzados) o uno que forme un bucle;
- el [límite de Load Audio / Load Video](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video): conectado a un
  cargador cuya duración de archivo se conoce, el nodo no puede superar esa duración, y un valor guardado mayor se envía como la
  duración del archivo, pero se conserva; elegir otro archivo en ese cargador ajusta el nodo a la duración completa del nuevo archivo,
  salvo que también alimente otro cargador;
- el [panel ⚙](#doc/nodes/NexusTools_StartSeconds#settings), incluido el botón **Save as default**. Cada tipo de nodo tiene sus propios
  valores por defecto: guardar los de Duration Seconds nunca cambia los de Start Seconds.

Duration Seconds solo se conecta a una entrada `duration_seconds` de Load Audio o Load Video: se rechaza un enlace a su `start_seconds`.

![El panel de ajustes de Duration Seconds, igual que el de Start Seconds con los valores por defecto de una duración](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
