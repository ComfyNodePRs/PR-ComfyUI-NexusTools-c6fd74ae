# Save Audio - NexusTools {#save-audio-nexustools}

Speichert einen Audioclip in Mono oder Stereo als WAV-, FLAC-, MP3- oder Opus-Datei im Ausgabeordner (output) von ComfyUI. Im Node sehen Sie die Wellenform und können den Clip anhören.

So behalten Sie eine Stimme, einen Mix oder jeden anderen Klang, den Ihr Workflow erzeugt, vollständig oder nur die Teile, die Sie mit Regionen auswählen. Jede Datei bekommt eine neue Nummer; eine vorhandene Datei wird also nie überschrieben.

Save Audio läuft bei jeder Ausführung mit, auch wenn sich nichts geändert hat: Jede Ausführung (in Pass) erzeugt eine neue Datei.

![Save Audio nach einer Ausführung: die Einstellungen für den Dateinamen, Format, Sample Rate, die Zeile Pause | Pass und die Wellenform der gespeicherten Datei](asset/help/nodes/nexustools_save_audio_01_main.webp)

## Verbindungen {#connections}

| Eingang / Ausgang | Bedeutung |
| --- | --- |
| `audio` | Der zu speichernde Clip: **ein** Clip (Batch-Größe 1), **mono oder stereo**. Alles andere bricht die Ausführung mit einer Meldung ab. |
| `prefix` | Optionaler erster Teil des Dateinamens. Eingetippt oder mit einem beliebigen Text verbunden (zum Beispiel mit dem Ausgang `Filename` von Save Video). |
| `audio` (Ausgang) | Der Inhalt der Datei, in der eigenen Samplerate des Audios: ohne Region das empfangene Audio, unverändert; mit Regionen der daraus geschnittene Teil. Die für die Datei gewählte **Sample Rate** ändert ihn nie. |

## Dateiname {#file-name}

Der Dateiname setzt sich aus **prefix**, **filename** und **counter** zusammen, getrennt durch den **delimiter**: `Take_Audio_001.wav`
mit dem Präfix `Take`. Ein leerer Teil entfällt: Mit leerem Präfix heißt die Datei `Audio_001.wav`.

| Einstellung | Standard | Regel |
| --- | --- | --- |
| `prefix` | leer | Optional. |
| `delimiter` | `_` | Steht zwischen den Teilen. Darf leer oder ein Leerzeichen sein. |
| `digits` | 3 | 1 bis 8: die Mindestbreite des Zählers, mit führenden Nullen aufgefüllt. Ein größerer Zähler wird nie abgeschnitten (3 Stellen: `1234`). |
| `filename` | `Audio` | Darf nicht leer sein. |

Zeichen, die in einem Dateinamen nicht erlaubt sind (`< > : " / \ | ? *`), und Steuerzeichen werden durch `_` ersetzt; Leerzeichen am
Anfang und Ende sowie Punkte am Ende werden entfernt; Akzente, Leerzeichen und andere Unicode-Zeichen bleiben erhalten.
**Unterordner** gehören in `filename`: `NexusTools/Audio` (oder `NexusTools\Audio`) speichert `NexusTools/Audio_001.wav` im Ausgabeordner, `NexusTools/Voices/Audio` speichert `NexusTools/Voices/Audio_001.wav`; ein fehlender Ordner wird angelegt, und jeder Ordner hat seinen eigenen Zähler. Die Unterordner müssen im Ausgabeordner bleiben: Ein Laufwerk (`C:`), ein `/` oder `\` am Anfang oder ein leerer Ordnername, `.` oder `..` wird abgelehnt. Anders als bei Save Video kann das Präfix keinen Unterordner angeben: Ein `/` wird dort zu `_`.

**Zähler**: die höchste bereits vergebene Nummer für genau diesen Namen und diese Endung, plus eins. Lücken werden nicht aufgefüllt
(liegen `Audio_001` und `Audio_003` im Ordner, heißt die nächste Datei `Audio_004`), und eine vorhandene Datei wird nie überschrieben,
auch wenn zwei Ausführungen gleichzeitig enden. Jedes Format zählt für sich: `Audio_001.wav` und `Audio_001.mp3` können nebeneinander
existieren.

## Format, Samplerate und Qualität {#format-sample-rate-and-quality}

| Format | Codierung | Audio Quality |
| --- | --- | --- |
| `wav` (Standard) | 32-Bit-Float-PCM, verlustfrei | nicht verwendet |
| `flac` | verlustfrei | nicht verwendet |
| `mp3` | Standard: V0 (variable Bitrate). Eine gewählte Bitrate ist konstant. | Default, 96, 128, 192, 256, 320 kbps |
| `opus` | Standard: 128 kbps. Eine gewählte Bitrate ist der Zielwert einer variablen Bitrate. | Default, 96, 128, 192, 256, 320 kbps |

Die Einstellung **Audio Quality** (auf dem Node **Quality**) erscheint nur bei MP3 und Opus; ihr Wert bleibt erhalten, solange sie
ausgeblendet ist. Eine Opus-Datei in Mono geht bis 256 kbps: 320 kbps wird abgelehnt.

Die Einstellung **Sample Rate** ist die Samplerate der Datei:

- **Source** (Standard): die eigene Samplerate des Audios. Bei Opus wird eine Samplerate, die Opus nicht unterstützt, auf die
  nächsthöhere unterstützte angehoben (8, 12, 16, 24 oder 48 kHz; über 48 kHz: 48 kHz).
- **44.1 kHz**, **48 kHz**, **96 kHz**: Das Audio wird nur für die Datei auf diese Samplerate umgerechnet, nachdem die Regionen es geschnitten haben.

Eine Kombination, die das Format nicht unterstützt, wird mit einer Meldung abgelehnt, nie stillschweigend geändert: MP3 geht bis
48 kHz (also nicht 96 kHz und mit Source auch keine Quell-Samplerate über 48 kHz), und Opus ist unter diesen Optionen nur mit 48 kHz
möglich.

## Wellenform und Player {#waveform-and-player}

Nach einer Ausführung zeigt der Node die Wellenform des **empfangenen** Audios, vollständig und unabhängig von den Regionen, und darunter drei Zeilen:

- **Play**, **Loop**, **Keep Regions**, **FULL | TRIM | MERGE**, **Reset** (der Radiergummi) und **Save**, solange eine Vorschau wartet.
- **Start** / **End** der ausgewählten Region (ein Mausdruck auf eine Region wählt sie aus: ihre beiden Griffe werden karminrot, solange sie ausgewählt ist) und was die Regionen ergeben, etwa **2 regions → 1.300 s**.
- Kanäle, Samplerate und Länge des Audios, etwa **Stereo · 48 kHz · 0:25.000** (mit **→ 44.1 kHz file**, wenn die Samplerate der Datei abweicht), der Name der gespeicherten Datei (oder **Ready to save**, solange eine Vorschau wartet) und die Zeit des Abspielkopfs.

Die Wellenform wird wie bei Load Audio und Preview Audio gezeichnet, und der Player spielt das empfangene Audio ab: die gespeicherte
Datei selbst, wenn sie alles davon enthält (Pass ohne Region), sonst eine verlustfreie Kopie des empfangenen Audios im temporären
Ordner (temp) von ComfyUI.

- Ein **Klick** in eine Region spielt ab dieser Region ab (ab dem Abspielkopf, wenn er schon darin steht); während der Wiedergabe
  springt ein Klick in eine andere Region dorthin und spielt weiter, ein Klick in die gerade laufende Region hält an. Ein Klick
  außerhalb der Regionen startet oder stoppt die Wiedergabe ab dem Abspielkopf. Ein Klick wirkt erst eine Fünftelsekunde später, damit
  ein Doppelklick nicht zusätzlich als einfacher Klick zählt.
- Den Abspielkopf verschieben Sie an seinem **Dreieck**: Ziehen Sie es, und Sie hören das Audio an den Stellen, über die er läuft. Sie
  können seine Zeit auch in das Feld **▼ 0:00.000** in der untersten Zeile eintippen oder sie wie bei Start / End mit **↑** / **↓** oder
  dem Mausrad schrittweise ändern; **Escape** setzt sie zurück.
- **Play** spielt ab dem Abspielkopf ab, was die Datei enthalten wird: in FULL das gesamte Audio, außerhalb der Regionen stumm; in TRIM vom Anfang der ersten bis zum Ende der letzten Region, die Lücken stumm; in MERGE nur die Regionen, die Lücken übersprungen. Ohne Region spielt es das gesamte Audio. Die Wiedergabe stoppt am Ende des abgespielten Abschnitts.
- **Loop** (die Schaltfläche neben Play) wiederholt die Wiedergabe, statt anzuhalten. In FULL wiederholt sie die ausgewählte Region (ein
  Klick wählt eine andere aus) oder, wenn keine ausgewählt ist, die gesamte Quelle. In TRIM und MERGE wiederholt sie das gesamte
  Ergebnis -- vom Anfang der ersten bis zum Ende der letzten Region mit stummen Lücken (TRIM) oder die Regionen nacheinander ohne die
  Lücken (MERGE) --, und das Auswählen einer Region ändert daran nichts. Bei eingeschaltetem Loop wiederholt ein **Doppelklick** auf eine
  Region sofort nur diese Region; ein Klick auf eine Region kehrt zum gesamten Ergebnis zurück. Ein Doppelklick entfernt nie eine Region.
  Mit Play beenden Sie die Wiedergabe. Loop folgt den Rändern einer Region, während Sie sie ziehen; die Option betrifft nur das Abhören:
  Sie wird nicht gespeichert und ändert nie die Datei.

Die Wellenform erscheint nach der ersten Ausführung: Vorher hat der Node kein Audio, das er zeigen könnte.
Der Player dient nur der Anzeige: Er wird nicht im Workflow gespeichert, und eine fehlgeschlagene Ausführung leert ihn.

## Regionen {#regions}

Die Regionen funktionieren wie bei Load Audio, und zwar auf dem Audio, das der Node empfangen hat:

- **Ziehen** Sie auf der Wellenform, um eine Region aufzuziehen; es dürfen mehrere sein. Ziehen Sie eine Region in der Mitte, um sie zu
  verschieben, oder an ihren Rändern, um ihre Länge zu ändern. Regionen überlappen sich nie. Bei gestoppter Wiedergabe rastet ein Rand,
  den Sie in die Nähe des Abspielkopfs ziehen, am Abspielkopf ein.
- Ein Mausdruck wählt eine Region aus; **Delete** oder **Backspace** entfernt die ausgewählte Region.
- **Start** / **End** (unter den Schaltflächen): die Ränder der ausgewählten Region, angezeigt als **0:03.719** (Minuten:Sekunden).
  Tippen Sie **1:05.250** oder Sekunden (**65.25**) ein und drücken Sie **Enter** (auch das Verlassen des Felds übernimmt den Wert);
  **Escape** stellt den alten Wert wieder her. **↑** / **↓** oder das Mausrad über dem aktiven Feld ändern die Ziffer rechts vom Cursor
  schrittweise (vor dem Dezimalpunkt um 1 s, danach um 100, 10 oder 1 ms). Ein Wert über eine Nachbarregion oder das Ende hinaus wird
  dort begrenzt (gelber Rahmen); ein Start hinter dem eigenen End oder ein End vor dem eigenen Start wird abgelehnt (roter Rahmen).
  Solange keine Region ausgewählt ist, sind beide Felder leer und ausgegraut.
- **Reset** (der Radiergummi) entfernt in einem einzigen Schritt alle Regionen, auch die jenseits des Endes dieses Audios. Der Modus
  und Pause | Pass bleiben erhalten.
- Jede Änderung lässt sich rückgängig machen (Ctrl+Z) und wiederherstellen und wird mit dem Workflow gespeichert.

**FULL | TRIM | MERGE** bestimmt, was die Datei und der Ausgang `audio` enthalten:

- **FULL**: die gesamte Länge, außerhalb der Regionen stumm.
- **TRIM**: vom Anfang der ersten Region bis zum Ende der letzten; die Lücken zwischen den Regionen sind stumm.
- **MERGE**: die Regionen direkt hintereinander, ohne die Lücken.

Ohne Region wird das gesamte Audio gespeichert, gleich in welchem Modus. Die Regionen schneiden das Audio in seiner eigenen Samplerate,
noch vor der **Sample Rate** der Datei und vor der Codierung: Datei und Ausgang `audio` enthalten dieselben Samples. Die zweite Zeile
nennt die Regionen und die Länge der Datei.

**Keep Regions** (neben Loop, wird mit dem Workflow gespeichert) bestimmt, was geschieht, wenn ein anderes Audio ankommt. Aus
(Standard): Regionen und Auswahl werden gelöscht. An: Sie bleiben an denselben Zeitpunkten; eine Region, die über das neue Ende
hinausreicht, wird dort abgeschnitten, und eine, die ganz dahinter liegt, fällt weg. Die zweite Zeile weist darauf hin; liegt keine
Region innerhalb des Audios, bricht die Ausführung mit einer Meldung ab: Löschen Sie die Regionen mit **Reset** oder ziehen Sie neue
auf. Kommt dasselbe Audio erneut (eine neue Ausführung liefert denselben Klang), ändert sich nichts. Die Ausführung, die das neue Audio
gebracht hat, hat noch mit den bisherigen Regionen gearbeitet. Der Radiergummi (**Reset**) schaltet Keep Regions ebenfalls aus.

## Pause und Pass {#pause-and-pass}

**Pause | Pass**, wie bei [Save Video](#doc/nodes/NexusTools_SaveVideo#pause-and-pass) (die Farben sind die NexusTools-Farben für Pause und Pass):

- **Pass** (Standard): Die Datei wird sofort im Ausgabeordner gespeichert, und der Workflow läuft weiter.
- **Pause**: Die Datei wird einmal im temporären Ordner von ComfyUI erzeugt, als Vorschau zum Anhören. Die Nodes nach Save Audio laufen
  noch nicht, und eine Benachrichtigung meldet, dass der Node wartet (Einstellung **Notifications** des Nodes).
- **Save** erscheint, solange eine Vorschau wartet, und speichert sie mit der nächsten Zählernummer im Ausgabeordner; danach laufen die
  Nodes nach Save Audio. Nichts vor Save Audio wird erneut ausgeführt. Eine Vorschau wird nur einmal gespeichert.

Solange die Vorschau wartet:

- **Regionen und Modus** dürfen sich ändern: Save übernimmt sie so, wie sie beim Klick sind, und geht immer vom ungeschnittenen Audio aus,
  das die angehaltene Ausführung empfangen hat.
- **Der Dateiname** darf sich ändern: Save übernimmt prefix, delimiter, digits und filename so, wie sie beim Klick sind, mit denselben
  Regeln und demselben Zähler wie eine Ausführung. Ein Namensteil, der über eine Verbindung kommt, behält den Wert, den die angehaltene
  Ausführung empfangen hat: Der Node, mit dem er verbunden ist, läuft nicht erneut.
- **Format, Sample Rate und Audio Quality** bleiben die der angehaltenen Ausführung: Eine Änderung gilt erst für die nächste Ausführung.

Ergeben Regionen und Modus genau die Samples der Vorschau (der Name darf sich geändert haben), legt Save die Vorschau unverändert in den
Ausgabeordner: Byte für Byte, ohne erneutes Encodieren. Andernfalls encodiert Save die Datei einmal aus dem empfangenen Audio, im
Format, in der Samplerate und in der Qualität der angehaltenen Ausführung. Der Ausgang `audio` des Nodes enthält dasselbe wie die
gespeicherte Datei.

- Wird Save abgelehnt (zum Beispiel, weil keine Region im Audio liegt oder filename leer ist), wartet die Vorschau weiter: Beheben Sie
  das Problem und klicken Sie erneut auf Save.
- Um das Audio selbst zu ändern, bearbeiten Sie den Workflow und führen ihn erneut aus: Die neue Vorschau ersetzt die wartende.
- Eine Vorschau wartet nur, solange ComfyUI und die Seite geöffnet bleiben: ComfyUI leert seinen temporären Ordner beim Neustart.
- Braucht ein Node nach Save Audio Daten von davor, kann Save ihn nicht ausführen und meldet das: Führen Sie den Workflow erneut aus.
- Pause funktioniert nur im Haupt-Workflow: Ein Save Audio im Modus Pause innerhalb eines Subgraphs wird abgelehnt, sobald der Workflow
  in die Warteschlange gestellt wird.

Pass und Save benachrichtigen nie.

## Einstellungen {#settings}

Im Einstellungsfenster (⚙) stellen Sie diesen Node an einer Stelle ein:

- **File name**: Filename, Delimiter, Digits.
- **Format**: Format, Sample Rate, Audio Quality (nur MP3 und Opus).
- **Workflow**: Behavior, Pause oder Pass.
- **Waveform**: die Wellenformfarbe, **Global** oder **Custom** ([Wellenformfarbe](#waveform-color), siehe unten).
- **Metadata**: **Embed Workflow** (standardmäßig an) speichert diesen Workflow in jeder gespeicherten Datei (WAV, FLAC, MP3, Opus):
  Ziehen Sie die Datei auf ComfyUI, um den Workflow wieder zu öffnen (ist unter Drag & Drop ein NexusTools-Loader für Audio eingestellt,
  halten Sie dabei Ctrl gedrückt; auch Workflow > Open öffnet ihn). Eine Vorschau enthält ihn nie: Erst ihr Save bettet den Workflow
  ein, so wie er beim Klick ist. Aus: kein Workflow in der Datei. Eine WAV-Datei, die den Workflow nicht aufnehmen kann (zum Beispiel
  über 4 GB), wird nicht gespeichert: Die Ausführung bricht ab und fordert Sie auf, Embed Workflow auszuschalten.
- **Notifications**: Global (die NexusTools-Einstellungen) oder Custom, die eigenen Einstellungen dieses Nodes: **Beep** (mit seinem
  Klang) oder **Beep Visual** (mit seinem Effekt und seiner Farbe), immer nur eines davon, oder keines.

**Save** wendet sie auf diesen Node an. **Save as default** macht sie außerdem zum Ausgangszustand jedes neuen Save Audio -- seine
Wellenformfarbe eingeschlossen (Global oder die Custom-Farbe), ohne die gemeinsame Waveform Color zu ändern --, ausgenommen das Präfix,
das nicht im Fenster steht, und die Benachrichtigungen, die ein neuer Node aus Global übernimmt. **Reset** zeigt Ihre gespeicherten
Standardwerte (samt Farbe), bis Sie speichern. **Factory reset** setzt die gemeinsame Waveform Color sofort auf `#6FB3FF` zurück
(gespeichert, für jeden Node in Global) und stellt diesen Node wieder auf Global (gespeichert: **×** macht das nicht rückgängig);
danach zeigt es die übrigen Werkseinstellungen (Pass, WAV, Source), bis Sie speichern. Das Fenster lässt die Regionen immer unberührt.

![Das Einstellungsfenster von Save Audio: File name, Format, Workflow, Waveform und Notifications](asset/help/nodes/nexustools_save_audio_02_settings.webp)

### Wellenformfarbe {#waveform-color}

Die Zeile Waveform des Einstellungsfensters zeigt **Global** oder **Custom**, dahinter das Farbfeld:

- **Global**: Der Node zeichnet in der gemeinsamen Waveform Color (*Settings > NexusTools > Load Audio > Waveform Color*). Ab Werk ist
  sie `#6FB3FF`, vielleicht haben Sie sie dort aber geändert. Eine Änderung der gemeinsamen Farbe gilt sofort für jeden Node in Global.
- **Custom**: Der Node hat eine eigene Farbe. Klicken Sie auf das Farbfeld: Die Farbauswahl öffnet sich sofort, und sobald Sie eine
  andere Farbe wählen, wird sie zur eigenen Farbe dieses Nodes -- vorher muss nichts eingeschaltet werden. Öffnen und schließen Sie die
  Farbauswahl, ohne eine andere Farbe zu wählen, ändert sich nichts. Eine Änderung der gemeinsamen Farbe gilt nicht für einen Node in
  Custom.
- **Use global color** (nur in Custom sichtbar): entfernt die eigene Farbe dieses Nodes; die Wellenform übernimmt sofort wieder die
  gemeinsame Farbe. Die gemeinsame Farbe selbst bleibt unverändert.

Die Wellenform zeigt die Farbe schon, während Sie sie auswählen. Behalten wird sie nur mit **Save** (oder **Save as default**);
schließen Sie das Fenster mit **×**, kehrt die vorherige Farbe des Nodes zurück. Die eigene Farbe des Nodes wird mit dem Workflow
gespeichert.
