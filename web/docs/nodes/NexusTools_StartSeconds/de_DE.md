# Start Seconds - NexusTools {#start-seconds-nexustools}

Stellt eine Startzeit in Sekunden ein, mit Schaltflächen, einem Schieberegler oder einem Zahlenfeld, und sendet sie an [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) oder [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs), um festzulegen, wo diese beginnen.

Sein Ausgang `start_seconds` ist eine einfache Zahl (FLOAT) und funktioniert daher auch mit jedem anderen FLOAT-Eingang. Im Anzeigemodus **Input** kann der Wert stattdessen vom Socket `value_in` kommen. Der Wert wird mit dem Workflow gespeichert und unverändert gesendet: Der Node berechnet nichts.

## Den Wert einstellen {#setting-the-value}

Der Node zeigt den Wert in einem von drei **Anzeigemodi**, die Sie in seinem Einstellungsfenster (⚙) wählen:

| Modus | Was der Node zeigt |
| --- | --- |
| **Buttons** (Standard) | Preset-Schaltflächen (Werkseinstellung: 0, 1, 2, 5, 10, 20 s) und ein Zahlenfeld. Die Schaltfläche des aktuellen Werts ist hervorgehoben. |
| **Slider** | Ein Schieberegler und ein Zahlenfeld. |
| **Input** | Nur das Zahlenfeld, mit aktivem Socket `value_in` (siehe unten). |

In jedem Modus können Sie einen Wert in das Feld eintippen oder darin **Arrow Up** / **Arrow Down** drücken, um ihn um einen **Step** zu
ändern (nicht, solange eine Verbindung den Ausgang festlegt). Ein Wert liegt nie unter dem **Min** des Einstellungsfensters (standardmäßig
0 s) und hat keine Obergrenze, abgesehen von der [unten](#when-it-feeds-a-load-audio-or-a-load-video) beschriebenen Dateilänge. Werte
werden auf die Mikrosekunde genau gespeichert.

![Start Seconds im Modus Buttons: die Preset-Schaltflächen und das Zahlenfeld](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Start Seconds im Modus Slider](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Start Seconds im Modus Input: nur das Zahlenfeld](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## Der Socket value_in {#the-value-in-socket}

Der Node hat einen Eingangs-Socket, `value_in` (FLOAT), der in jedem Modus angezeigt wird:

- Modus **Input**: Ein mit `value_in` verbundener Wert wird zum Ausgangswert. Das Feld wird schreibgeschützt und zeigt diesen Wert, oder
  es bleibt leer mit **at run**, wenn der Wert erst bei der Ausführung des Workflows feststeht. Ist nichts verbunden, gilt das Zahlenfeld.
- Modi **Buttons** und **Slider**: Der Socket ist **inaktiv**, und seine Beschriftung zeigt das an. Eine neue Verbindung wird mit einer
  Meldung abgelehnt. Eine im Modus Input hergestellte Verbindung bleibt beim Moduswechsel erhalten und wird nie getrennt, aber ignoriert:
  Der Node gibt seinen eigenen Wert aus, und der Node, der die Verbindung speist, wird dafür nicht ausgeführt.

Zwei Verbindungen werden immer abgelehnt: eine von einem [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (Start und Dauer
vertauscht) und eine, die eine Schleife bilden würde (dieser Node speist direkt oder indirekt den Node, den er lesen würde). Ein Node
Start Seconds darf einen anderen Start Seconds lesen.

Ein Node Load Audio oder Load Video, den ein Node im Modus Input speist, zeigt den verbundenen Wert in der Vorschau, wenn er vor der
Ausführung feststeht (ein anderer Seconds-Node, ein Primitive Float); andernfalls meldet er, dass die Auswahl bei der Ausführung
festgelegt wird. Wählen Sie in diesem Loader eine andere Datei, ändert das nie einen Node, dessen Wert von `value_in` kommt.

**Ältere Workflows.** Bevor es `value_in` gab, konnte eine Verbindung am verborgenen Wert des Nodes hängen. Kommt sie von einem FLOAT, der
weder ein Duration Seconds noch Teil einer Schleife ist, wird sie auf `value_in` verlegt, und der Node wechselt in den Modus Input: Die
Ausführung liefert dasselbe Ergebnis. Jede andere solche Verbindung bleibt, wo sie war, und legt weiterhin den Ausgang fest; beim Öffnen
des Workflows nennt eine Meldung den Node: Entfernen Sie die Verbindung und verbinden Sie dann im Modus Input mit `value_in`.

## Wenn er einen Load Audio oder Load Video speist {#when-it-feeds-a-load-audio-or-a-load-video}

Ist der Node mit dem Eingang `start_seconds` eines Nodes Load Audio oder Load Video verbunden (direkt oder über Reroutes) und ist die
Länge der Datei bekannt, wird diese Länge zum Wertebereich des Nodes (die kürzeste, wenn er mehrere Loader speist):

- der Schieberegler endet dort;
- Preset-Schaltflächen jenseits dieser Länge sind deaktiviert;
- das Feld kann sie nicht überschreiten (ein an `value_in` empfangener Wert wird unverändert weitergegeben);
- ein gespeicherter Wert, der länger als die Datei ist, wird als Länge der Datei angezeigt und ausgegeben, der gespeicherte Wert selbst
  bleibt aber erhalten, sodass eine längere Datei ihn zurückbekommt.

Wird in dem gespeisten Load Audio oder Load Video eine andere Datei gewählt, springt der Node auf 0 zurück, es sei denn, er speist auch
einen weiteren dieser Loader: Dann bleibt er unverändert. Das Öffnen eines Workflows ändert ihn nie.

Start Seconds lässt sich nur mit einem Eingang `start_seconds` von Load Audio oder Load Video verbinden: Eine Verbindung zu deren
`duration_seconds` wird abgelehnt (verwenden Sie dort [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)).

## Einstellungen {#settings}

Das Einstellungsfenster (⚙) enthält die eigenen Einstellungen dieses Nodes:

- **Display mode**: Buttons, Slider oder Input. Wird sofort angewendet.
- **Button color**: die Farbe der gewählten Preset-Schaltfläche oder **Use NexusTools default** (die **NexusTools Default Color** aus
  *Settings > NexusTools > Appearance*, live übernommen). Wird sofort angewendet.
- **Slider**: **Min**, **Max** (Werkseinstellung 0 bis 20 s) und **Step** (Werkseinstellung 0,1 s). Max gilt nur, solange keine
  Dateilänge eines Load Audio / Load Video bekannt ist.
- **Preset buttons**: die Werte der Schaltflächen, in Ihrer Reihenfolge. **Add** fügt den aktuellen Wert des Nodes hinzu; jede Zeile
  lässt sich nach oben oder unten verschieben oder entfernen.

**Save** wendet das Fenster auf diesen Node an. **Save as default** macht diese Einstellungen außerdem zum Ausgangspunkt jedes neuen
Nodes Start Seconds. **Reset** zeigt Ihre gespeicherten Standardwerte, **Factory reset** die Werkseinstellungen; beide lassen den
Anzeigemodus und die Schaltflächenfarbe unverändert, und nichts ändert sich, bevor Sie speichern. Max muss größer als Min und Step größer
als 0 sein; andernfalls weist das Fenster darauf hin und speichert nicht.

![Das Einstellungsfenster von Start Seconds: Display mode, Button color, Slider und Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
