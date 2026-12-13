# Duration Seconds - NexusTools {#duration-seconds-nexustools}

Stellt eine Länge in Sekunden ein, mit Schaltflächen, einem Schieberegler oder einem Zahlenfeld, und sendet sie an [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) oder [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs), um festzulegen, wie viel sie behalten.

Sein Ausgang `duration_seconds` ist eine einfache Zahl (FLOAT) und funktioniert daher mit jedem anderen FLOAT-Eingang. Er funktioniert genau wie [Start Seconds](#doc/nodes/NexusTools_StartSeconds), nur mit anderen Standardwerten:

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| Standardwert | 0 s | 5 s |
| Preset-Schaltflächen (Werkseinstellung) | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| Schieberegler Min / Max / Step (Werkseinstellung) | 0 / 20 / 0.1 | 0.1 / 20 / 0.1 |

![Duration Seconds im Modus Buttons](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Duration Seconds im Modus Slider](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Duration Seconds im Modus Input](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

Alles andere funktioniert wie auf der Seite zu Start Seconds beschrieben:

- die drei [Anzeigemodi](#doc/nodes/NexusTools_StartSeconds#setting-the-value) (Buttons, Slider, Input), das Zahlenfeld sowie
  Arrow Up / Arrow Down;
- der [Socket value_in](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket), nur im Modus Input aktiv; eine Verbindung von einem
  Start Seconds (Start und Dauer vertauscht) oder eine Verbindung, die eine Schleife bildet, wird abgelehnt;
- die [Begrenzung durch Load Audio / Load Video](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video): Ist der
  Node mit einem Loader verbunden, dessen Dateilänge bekannt ist, kann er diese Länge nicht überschreiten, und ein größerer gespeicherter
  Wert wird als Dateilänge ausgegeben, ohne überschrieben zu werden; wird in diesem Loader eine andere Datei gewählt, setzt das den Node
  auf die volle Länge der neuen Datei, es sei denn, der Node speist auch einen anderen Loader;
- das [⚙-Fenster](#doc/nodes/NexusTools_StartSeconds#settings), einschließlich **Save as default**. Jeder Node-Typ hat seine eigenen
  Standardwerte: Das Speichern der Standardwerte von Duration Seconds ändert nie die von Start Seconds.

Duration Seconds lässt sich nur mit einem Eingang `duration_seconds` von Load Audio oder Load Video verbinden: Eine Verbindung zu deren
`start_seconds` wird abgelehnt.

![Das Einstellungsfenster von Duration Seconds, identisch mit dem von Start Seconds, mit den Standardwerten einer Dauer](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
