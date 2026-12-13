# Duration Seconds - NexusTools {#duration-seconds-nexustools}

Imposta una durata in secondi, con dei pulsanti, un cursore o un campo numerico, e inviala a [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) o a [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) per scegliere quanto ne tengono.

Il suo output `duration_seconds` è un semplice numero (FLOAT), quindi funziona anche con qualsiasi altro input FLOAT. Funziona esattamente come [Start Seconds](#doc/nodes/NexusTools_StartSeconds), con valori predefiniti diversi:

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| Valore predefinito | 0 s | 5 s |
| Pulsanti preset di fabbrica | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| Min / Max / Step di fabbrica del cursore | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Duration Seconds in modalità Buttons](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Duration Seconds in modalità Slider](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Duration Seconds in modalità Input](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

Tutto il resto funziona come descritto nella pagina di Start Seconds:

- le tre [modalità di visualizzazione](#doc/nodes/NexusTools_StartSeconds#setting-the-value) (Buttons, Slider, Input), il campo numerico
  e i tasti Arrow Up / Arrow Down;
- il [socket value_in](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket), attivo solo in modalità Input; un collegamento da uno
  Start Seconds (un inizio e una durata scambiati) o uno che crea un ciclo viene rifiutato;
- il [limite di Load Audio / Load Video](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video): collegato a un
  loader di cui è nota la durata del file, il nodo non può superare quella durata, e un valore memorizzato più lungo viene inviato come
  durata del file ma resta conservato; se scegli un altro file su quel loader, il nodo prende l'intera durata del nuovo file, a meno che
  non alimenti anche un altro loader;
- il [pannello ⚙](#doc/nodes/NexusTools_StartSeconds#settings), **Save as default** compreso. Ogni tipo di nodo ha i propri valori
  predefiniti: salvare quelli di Duration Seconds non cambia mai quelli di Start Seconds.

Duration Seconds si collega solo a un input `duration_seconds` di Load Audio o Load Video: un collegamento al loro `start_seconds` viene
rifiutato.

![Il pannello delle impostazioni di Duration Seconds, uguale a quello di Start Seconds con i valori predefiniti di una durata](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
