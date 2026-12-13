# Load Audio - NexusTools {#load-audio-nexustools}

Lädt eine Audiodatei oder das AUDIO eines anderen Nodes, zeigt die Wellenform an und spielt das Audio ab.

So behalten Sie nur die Teile, die Sie brauchen, zum Beispiel einen einzelnen Satz aus einer Aufnahme: Markieren Sie sie als **Regionen**, wählen Sie, wie sie angeordnet werden (**FULL**, **TRIM** oder **MERGE**), und geben Sie das Ergebnis an den Rest Ihres Workflows weiter. Der Klang selbst bleibt unangetastet: Nichts wird umgerechnet, gemischt oder im Pegel verändert, und der Ausgang behält die Samplerate der Quelle und alle ihre Kanäle.

![Load Audio im Modus Standard: eine Datei, ihre Wellenform mit zwei Regionen, Play, FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## Quelle {#source}

Die Zeile `audio` ist die Quelle. Das ist entweder:

- **eine Datei** aus dem Eingabeordner (input) von ComfyUI, ausgewählt in der Liste. Die Liste enthält Audiodateien und Videodateien
  (deren Tonspur). Fügen Sie eine Datei mit **choose file to upload** hinzu oder ziehen Sie eine Audiodatei auf den Node. Liegt die
  Datei bereits im Eingabeordner, wird sie wiederverwendet; eine andere Datei mit einem schon vergebenen Namen wird als `name (1).ext`
  gespeichert.
- **ein beliebiges AUDIO**, das am Socket `audio` angeschlossen ist. Die Zeile zeigt dann, woher es kommt; trennen Sie die Verbindung,
  erscheint wieder die zuvor gewählte Datei. Wählen Sie bei bestehender Verbindung eine Datei aus, laden Sie eine hoch oder legen Sie
  eine ab, wird die Verbindung zuerst entfernt.

Die Wellenform erscheint schon vor jeder Ausführung, wenn die Quelle eine Datei ist oder eine Verbindung von einem Datei-Loader (etwa dem
Core-Node Load Audio). Audio, das andere Nodes berechnen, ist erst bekannt, wenn der Workflow gelaufen ist: Die Zeile zeigt
**External Source**, und die Wellenform erscheint nach der Ausführung.

Eine neue Quelle beginnt ohne Regionen, denn die aufgezogenen Regionen gehörten zum vorherigen Audio (außer wenn **Keep Regions**
eingeschaltet ist, siehe unten). Das Neuladen des Workflows, Undo oder ein Tab-Wechsel gelten nicht als neue Quelle: Die Regionen
bleiben.

Load Audio wird erneut ausgeführt, wenn sich seine Datei auf dem Datenträger ändert, auch unter demselben Namen.

## Regionen {#regions}

Eine Region ist ein Teil der Quelle, den Sie behalten. **Keine Region bedeutet: die gesamte Quelle.**

- **Aufziehen**: Ziehen Sie über einen leeren Bereich der Wellenform (eine Bewegung ab 5 Pixeln gilt als Ziehen, nicht als Klick). Sie
  können beliebig viele Regionen anlegen.
- **Verschieben**: Ziehen Sie die Region in der Mitte. **Länge ändern**: Ziehen Sie an einem Rand. Regionen überlappen sich nie und
  werden nie zusammengefügt: Eine Region, die Sie verschieben oder in der Länge ändern, stoppt an ihren Nachbarn (zwei Regionen dürfen
  sich berühren). Bei gestoppter Wiedergabe rastet ein Rand, den Sie in die Nähe des Abspielkopfs ziehen, am Abspielkopf ein.
- **Auswählen**: Drücken Sie auf die Region (ihre beiden Griffe werden karminrot, solange sie ausgewählt ist). **Delete** oder
  **Backspace** entfernt sie dann (die Taste wirkt nicht auf das übrige Canvas).
- **Start** / **End** (unter den Schaltflächen): die Ränder der ausgewählten Region, angezeigt als **0:03.719** (Minuten:Sekunden).
  Tippen Sie **1:05.250** oder Sekunden (**65.25**) ein und drücken Sie **Enter** (auch das Verlassen des Felds übernimmt den Wert);
  **Escape** stellt den alten Wert wieder her. **↑** / **↓** oder das Mausrad über dem aktiven Feld ändern die Ziffer rechts vom Cursor
  schrittweise (vor dem Dezimalpunkt um 1 s, danach um 100, 10 oder 1 ms). Ein Wert über eine Nachbarregion oder das Ende hinaus wird
  dort begrenzt (gelber Rahmen); ein Start hinter dem eigenen End oder ein End vor dem eigenen Start wird abgelehnt (roter Rahmen).
  Solange keine Region ausgewählt ist, sind beide Felder leer und ausgegraut.
- **Clear** (die Schaltfläche mit dem Radiergummi) entfernt alle Regionen: Es gilt wieder die gesamte Quelle. Ein Doppelklick entfernt
  nie eine Region.
- **Keep Regions** (neben Loop, wird mit dem Workflow gespeichert): Aus (Standard) löscht die Wahl einer anderen Quelle die Regionen; an
  bleiben sie an denselben Zeitpunkten (am Ende einer kürzeren Quelle abgeschnitten). Ein verbundenes Audio, das erst nach einer
  Ausführung bekannt ist, gilt als andere Quelle, wenn sich sein Klang unterscheidet, nie aber, wenn eine neue Ausführung denselben Klang
  liefert. Der Radiergummi (**Clear**) schaltet Keep Regions ebenfalls aus.
- Jede Änderung lässt sich rückgängig machen (Ctrl+Z) und wiederherstellen und wird mit dem Workflow gespeichert.

Die Ränder einer Region werden auf das nächstgelegene Sample gerundet (ein halbes Sample wird aufgerundet). Eine Region, die über das
Ende der Quelle hinausreicht (weil ein verbundenes Audio oder die Datei auf dem Datenträger kürzer geworden ist), wird am Ende
abgeschnitten; eine Region, die ganz dahinter liegt, enthält nichts (siehe [Fehler](#doc/nodes/NexusTools_LoadAudio#errors)).

## FULL, TRIM und MERGE {#full-trim-and-merge}

Die drei Schaltflächen legen fest, wie aus den Regionen der Ausgang wird. Ein Beispiel mit Regionen bei 8-12 s, 20-26 s und 40-43 s einer 60 s langen Quelle:

| Modus | Ausgang | Länge |
| --- | --- | --- |
| **FULL** (Standard) | Die Timeline der Quelle, wie sie ist, außerhalb der Regionen stumm. | 60 s |
| **TRIM** | Vom Anfang der ersten bis zum Ende der letzten Region, nach vorn auf 0 verschoben. Die Lücken zwischen den Regionen bleiben, stumm. | 35 s |
| **MERGE** | Die Regionen nacheinander, in der Reihenfolge der Quelle, ohne Lücke. | 13 s |

Ohne Region liefern alle drei Modi die gesamte Quelle unverändert. Dieselbe Regel gilt für die Spuren des Mixers, und ein Mixer, der von
Load Audio gespeist wird, zeigt dessen Auswahl schon vor jeder Ausführung.

## Wiedergabe {#playback}

- **Play** (▶) spielt ab dem Abspielkopf ab, was der Ausgang enthalten wird: in FULL die gesamte Datei, außerhalb der Regionen stumm; in TRIM vom Anfang der ersten bis zum Ende der letzten Region, die Lücken stumm; in MERGE nur die Regionen, die Lücken übersprungen. Ein erneuter Druck hält an.
- Ein **Klick** in eine Region spielt ab dieser Region ab (ab dem Abspielkopf, wenn er schon darin steht); während der Wiedergabe
  springt ein Klick in eine andere Region dorthin und spielt weiter, ein Klick in die gerade laufende Region hält an. Ein Klick
  außerhalb der Regionen startet oder stoppt die Wiedergabe ab dem Abspielkopf. Ein Klick wirkt erst eine Fünftelsekunde später, damit
  ein Doppelklick nicht zusätzlich als einfacher Klick zählt.
- Den Abspielkopf verschieben Sie an seinem **Dreieck**: Ziehen Sie es, und Sie hören das Audio an den Stellen, über die er läuft. Sie
  können seine Zeit auch in das Feld **▼ 0:00.000** am Ende der untersten Zeile eintippen oder sie wie bei Start / End mit **↑** / **↓**
  oder dem Mausrad schrittweise ändern; **Escape** setzt sie zurück.
- **Loop** (die Schaltfläche neben Play) wiederholt die Wiedergabe, statt anzuhalten. In FULL wiederholt sie die ausgewählte Region (ein
  Klick wählt eine andere aus) oder, wenn keine ausgewählt ist, die gesamte Quelle. In TRIM und MERGE wiederholt sie das gesamte Ergebnis
  -- vom Anfang der ersten bis zum Ende der letzten Region mit stummen Lücken (TRIM) oder die Regionen nacheinander ohne die Lücken
  (MERGE) --, und das Auswählen einer Region ändert daran nichts. Bei eingeschaltetem Loop wiederholt ein **Doppelklick** auf eine Region
  sofort nur diese Region; ein Klick auf eine Region kehrt zum gesamten Ergebnis zurück. Ein Doppelklick entfernt nie eine Region. Mit
  Play beenden Sie die Wiedergabe. Loop folgt den Rändern einer Region, während Sie sie ziehen; die Option betrifft nur das Abhören: Sie
  wird nicht gespeichert und ändert nie den Ausgang.

Die Wiedergabe funktioniert, sobald die Wellenform angezeigt wird (bei einer **External Source**: nach einer Ausführung). Sie wird nicht im Workflow gespeichert.

## Eingänge für Start und Dauer {#start-and-duration-inputs}

Im Modus Advanced ersetzen zwei optionale Eingänge die Regionen durch **eine einzige** Region:

- Nur `start_seconds`: Die Spanne Ihrer Regionen (vom ersten Anfang bis zum letzten Ende; ohne Region die gesamte Quelle) wird an diesen
  Zeitpunkt verschoben und behält ihre Länge.
- Nur `duration_seconds`: Die Spanne behält ihren Anfang und bekommt diese Länge.
- Beide: Die Region reicht genau von Start bis Start + Dauer.

Die Region wird am Ende der Quelle abgeschnitten (nie mit Stille aufgefüllt), und der Modus FULL / TRIM / MERGE gilt auch für sie.
Solange die Eingänge verbunden sind, zeigt die Wellenform ihre Region an und lässt sich nicht bearbeiten.

[Start Seconds](#doc/nodes/NexusTools_StartSeconds) und [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) sind dafür gemacht:
Ihr Wert erscheint schon vor jeder Ausführung auf der Wellenform, und ihr eigener Wert kann nicht über die Länge der Quelle hinausgehen
(ein Wert, den sie über `value_in` erhalten, wird unverändert weitergegeben und dann am Ende der Quelle abgeschnitten). Jeder der beiden
speist nur seinen eigenen Eingang: Start Seconds an `duration_seconds` (oder umgekehrt) wird abgelehnt. Ein Primitive Float wird
ebenfalls vor der Ausführung angezeigt; ein Wert, den ein anderer Node berechnet (auch ein Seconds-Node im Modus Input, der von einem
solchen gespeist wird), ist erst nach einer Ausführung bekannt.

Ändert sich die Quelle (eine andere Datei oder eine Verbindung zu einer anderen bekannten Datei), wird ein angeschlossener Start Seconds
auf 0 gesetzt und ein Duration Seconds auf die neue Länge -- es sei denn, dieser Seconds-Node speist auch einen anderen Loader.

## Ausgänge {#outputs}

| Ausgang | Typ | Wert |
| --- | --- | --- |
| `audio` | AUDIO | Die Auswahl, alle Kanäle. |
| `filename` | STRING | Der Dateiname ohne Endung; leer bei einem verbundenen AUDIO. |
| `filename_ext` | STRING | Der Dateiname mit Endung; leer bei einem verbundenen AUDIO. |
| `seconds` | FLOAT | Die Länge von `audio`. |
| `left` | AUDIO | Kanal 1 von `audio`, als Mono. |
| `right` | AUDIO | Kanal 2 von `audio`, als Mono (bei einer Mono-Quelle noch einmal Kanal 1). |
| `start_seconds` | FLOAT | Wo `audio` in der Quelle beginnt: 0 in FULL, der Anfang der ersten Region in TRIM und MERGE. |
| `end_seconds` | FLOAT | Wo `audio` in der Quelle endet: das Ende der Quelle in FULL, das Ende der letzten Region in TRIM und MERGE. |
| `source_seconds` | FLOAT | Die Länge der gesamten Quelle. |
| `channels` | INT | Die Kanalzahl der Quelle. |
| `sample_rate` | INT | Die Samplerate der Quelle. |

In MERGE fallen die Lücken weg, daher ist `seconds` kürzer als `end_seconds` - `start_seconds`.

### Standard und Advanced {#standard-and-advanced}

**Standard** zeigt nur die Ausgänge `audio` und `filename`; **Advanced** zeigt alle Ausgänge und die beiden Eingänge für Start und
Dauer. Der Umschalter **STD | ADV** (rechts neben den Schaltflächen und Start / End; der aktive Modus leuchtet) wechselt zwischen beiden; die Ausgänge behalten in beiden Modi ihre Nummern. Ein verbundener Advanced-Socket wird nie ausgeblendet: Der Node bleibt dann in
Advanced, und **Disconnect Advanced** entfernt nur diese Verbindungen (die von `audio` und `filename` bleiben).

![Load Audio im Modus Advanced: die Eingänge start_seconds / duration_seconds und alle Ausgänge](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## Fehler {#errors}

- **the regions hold no sample**: Alle Regionen liegen außerhalb der Quelle (zum Beispiel, weil ein verbundenes Audio oder die Datei auf
  dem Datenträger kürzer geworden ist: Die Wahl einer anderen Datei löscht die Regionen, außer wenn Keep Regions eingeschaltet ist).
  Löschen Sie die Regionen oder ziehen Sie sie neu auf.
- **the selection ... is empty or outside**: `start_seconds` liegt am oder hinter dem Ende der Quelle, oder `duration_seconds` ist 0.
- **the regions ... overlap**: nur möglich mit Regionen, die von Hand in die Workflow-Datei geschrieben wurden.

## Einstellungen {#settings}

Das Einstellungsfenster (⚙) enthält die eigenen Einstellungen dieses Nodes:

- **Waveform**: die Wellenformfarbe, **Global** oder **Custom** ([Wellenformfarbe](#waveform-color), siehe unten).
- **Outputs**: Standard oder Advanced sowie **Disconnect Advanced**.

**Save** wendet sie auf diesen Node an. **Save as default** speichert sie auf diesem Node und schreibt dann die globalen
Load-Audio-Einstellungen: den **Default Output Mode**, mit dem jeder neue Load Audio beginnt, und, wenn der Node in Custom ist, seine
Farbe als gemeinsame Waveform Color (der Node selbst bleibt in Custom). Ein neuer Load Audio beginnt in Global. **Reset** zeigt die
globalen Einstellungen (Global, den Default Output Mode), bis Sie speichern. **Factory reset** setzt die gemeinsame Waveform Color
sofort auf `#6FB3FF` zurück (gespeichert, für jeden Node in Global) und stellt diesen Node wieder auf Global (gespeichert: **×** macht
das nicht rückgängig); der Ausgabemodus ab Werk, Standard, wird angezeigt, bis Sie speichern.

![Das Einstellungsfenster von Load Audio: Wellenformfarbe und Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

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

## Ältere Workflows {#older-workflows}

Ein Workflow, der noch mit der früheren einzelnen Start/End-Auswahl gespeichert wurde, lädt mit denselben Samples: Ohne Auswahl entsteht
keine Region in FULL, aus einer Auswahl wird eine Region in TRIM.

`regions` und `timeline_mode` werden nur auf dem Node eingestellt und haben keinen Eingangs-Socket. Ist in einem älteren Workflow eines
davon verbunden, bleibt diese Verbindung erhalten und ersetzt weiterhin den Wert auf dem Node: Beim Laden des Workflows weist eine
Warnung darauf hin. Entfernen Sie die Verbindung, um den Node wieder bearbeiten zu können.
