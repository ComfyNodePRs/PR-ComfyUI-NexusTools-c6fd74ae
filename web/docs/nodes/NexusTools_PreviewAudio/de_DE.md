# Preview Audio - NexusTools {#preview-audio-nexustools}

Hören Sie Audio an jeder beliebigen Stelle Ihres Workflows ab und sehen Sie Wellenform und Dauer, ohne eine Datei zu speichern.

Damit prüfen Sie einen Klang, bevor es weitergeht, behalten mit Regionen nur bestimmte Teile davon oder halten den Workflow an, bis Sie zufrieden sind. Das Audio geht an den nächsten Node weiter, vollständig oder auf seine Regionen zugeschnitten. Der Player spielt eine Kopie ab, die im temporären Ordner von ComfyUI liegt; ComfyUI leert diesen Ordner bei jedem Start.

![Preview Audio in Pass: die Wellenform mit einer Region, Play, Loop, Keep Regions und FULL | TRIM | MERGE](asset/help/nodes/nexustools_preview-audio_01_main.webp)

## Player {#player}

- **Play / Pause** spielt ab dem Abspielkopf ab; der Abspielkopf läuft mit der Wiedergabe mit.
- Ein **Klick** in eine Region spielt ab dieser Region ab (ab dem Abspielkopf, wenn er schon darin steht); während der Wiedergabe
  springt ein Klick in eine andere Region dorthin und spielt weiter, ein Klick in die gerade laufende Region hält an. Ein Klick
  außerhalb der Regionen startet oder stoppt die Wiedergabe ab dem Abspielkopf. Ein Klick wirkt erst eine Fünftelsekunde später, damit
  ein Doppelklick nicht zusätzlich als einfacher Klick zählt.
- Den Abspielkopf verschieben Sie an seinem **Dreieck**: Ziehen Sie es, und Sie hören das Audio an den Stellen, über die er läuft. Sie
  können seine Zeit auch in das Feld **▶ 0:00.000** in der untersten Zeile eintippen oder sie wie bei Start / End mit **↑** / **↓** oder
  dem Mausrad schrittweise ändern; **Escape** setzt sie zurück.
- Kommt der Eingang von einem Load Audio, der eine Datei anzeigt, zeigt der Player diese Datei schon vor der ersten Ausführung an.
- Nach dem Neuladen der Seite erscheint die letzte Vorschau wieder, solange ihre temporäre Datei noch existiert (bis zum nächsten
  Neustart von ComfyUI).
- Bei einem Batch aus mehreren Clips wird der erste Clip angezeigt; von Audio mit mehr als zwei Kanälen werden die ersten beiden
  abgespielt. Der Ausgang behält jeden Clip und jeden Kanal.
- Die Wellenform wird wie bei Load Audio und Save Audio gezeichnet, in der gemeinsamen Wellenformfarbe oder in der eigenen Farbe dieses Nodes ([Wellenformfarbe](#waveform-color)).

## Regionen {#regions}

Die Regionen funktionieren wie bei Load Audio, und zwar auf dem Audio, das der Node empfangen hat:

- **Ziehen** Sie auf der Wellenform, um eine Region aufzuziehen; es dürfen mehrere sein. Ziehen Sie eine Region in der Mitte, um sie zu
  verschieben, oder an ihren Rändern, um ihre Länge zu ändern. Regionen überlappen sich nie. Bei gestoppter Wiedergabe rastet ein Rand,
  den Sie in die Nähe des Abspielkopfs ziehen, am Abspielkopf ein.
- Ein Mausdruck wählt eine Region aus (ihre beiden Griffe werden karminrot, solange sie ausgewählt ist); **Delete** oder **Backspace** entfernt die ausgewählte Region.
- **Start** / **End** (unter den Schaltflächen): die Ränder der ausgewählten Region, angezeigt als **0:03.719** (Minuten:Sekunden).
  Tippen Sie **1:05.250** oder Sekunden (**65.25**) ein und drücken Sie **Enter** (auch das Verlassen des Felds übernimmt den Wert);
  **Escape** stellt den alten Wert wieder her. **↑** / **↓** oder das Mausrad über dem aktiven Feld ändern die Ziffer rechts vom Cursor
  schrittweise (vor dem Dezimalpunkt um 1 s, danach um 100, 10 oder 1 ms). Ein Wert über eine Nachbarregion oder das Ende hinaus wird
  dort begrenzt (gelber Rahmen); ein Start hinter dem eigenen End oder ein End vor dem eigenen Start wird abgelehnt (roter Rahmen).
  Solange keine Region ausgewählt ist, sind beide Felder leer und ausgegraut.
- **Reset** (der Radiergummi) entfernt in einem einzigen Schritt alle Regionen, auch die jenseits des Endes dieses Audios. Der Modus
  und Pause | Pass bleiben erhalten.
- Jede Änderung lässt sich rückgängig machen (Ctrl+Z) und wiederherstellen und wird mit dem Workflow gespeichert.

**FULL | TRIM | MERGE** bestimmt, was bei der nächsten Ausführung oder bei Continue ausgegeben wird:

- **FULL**: die gesamte Länge, außerhalb der Regionen stumm.
- **TRIM**: vom Anfang der ersten Region bis zum Ende der letzten; die Lücken zwischen den Regionen sind stumm.
- **MERGE**: die Regionen direkt hintereinander, ohne die Lücken.

Ohne Region wird das Audio unverändert ausgegeben, gleich in welchem Modus. Die Zeile unter den Schaltflächen nennt die Regionen und
die Länge der Ausgabe.

Die unterste Zeile zeigt Kanäle, Samplerate und Länge des Audios, etwa **Stereo · 48 kHz · 0:25.000** (Kanäle und Samplerate erst nach
einer Ausführung), danach die Zeit des Abspielkopfs.

**Keep Regions** (neben Loop, wird mit dem Workflow gespeichert) bestimmt, was geschieht, wenn ein anderes Audio ankommt. Aus
(Standard): Regionen und Auswahl werden gelöscht. An: Sie bleiben an denselben Zeitpunkten; eine Region, die über das neue Ende
hinausreicht, wird dort abgeschnitten, und eine, die ganz dahinter liegt, fällt weg. Die Zeile unter den Schaltflächen weist darauf
hin; liegt keine Region innerhalb des Audios, bricht die Ausführung mit einer Meldung ab: Löschen Sie die Regionen mit **Reset** oder
ziehen Sie neue auf. Kommt dasselbe Audio erneut (eine neue Ausführung liefert denselben Klang), ändert sich nichts. Die Ausführung,
die das neue Audio gebracht hat, hat noch mit den bisherigen Regionen gearbeitet. Der Radiergummi (**Reset**) schaltet Keep Regions
ebenfalls aus.

## Wiedergabe und Loop {#playback-and-loop}

- **Play** spielt ab, was der Ausgang enthalten wird: in FULL das gesamte Audio, außerhalb der Regionen stumm; in TRIM vom Anfang der ersten bis zum Ende der letzten Region, die Lücken stumm; in MERGE nur die Regionen, die Lücken übersprungen. Ohne Region spielt es das gesamte Audio. Die Wiedergabe stoppt am Ende des abgespielten Abschnitts.
- **Loop** (die Schaltfläche neben Play) wiederholt die Wiedergabe, statt anzuhalten. In FULL wiederholt sie die ausgewählte Region (ein
  Klick wählt eine andere aus) oder, wenn keine ausgewählt ist, die gesamte Quelle. In TRIM und MERGE wiederholt sie das gesamte Ergebnis
  -- vom Anfang der ersten bis zum Ende der letzten Region mit stummen Lücken (TRIM) oder die Regionen nacheinander ohne die Lücken
  (MERGE) --, und das Auswählen einer Region ändert daran nichts. Bei eingeschaltetem Loop wiederholt ein **Doppelklick** auf eine Region
  sofort nur diese Region; ein Klick auf eine Region kehrt zum gesamten Ergebnis zurück. Ein Doppelklick entfernt nie eine Region. Mit
  Play beenden Sie die Wiedergabe. Loop folgt den Rändern einer Region, während Sie sie ziehen; die Option betrifft nur das Abhören: Sie
  wird nicht gespeichert und ändert nie den Ausgang.

## Pause und Pass {#pause-and-pass}

**Pause | Pass**, wie bei Speaker Diarization und Save Video:

- **Pass**: Das Audio geht direkt weiter, auf seine Regionen zugeschnitten.
- **Pause**: Eine Ausführung hält nach Preview Audio an. Das Audio liegt im Player, und **Continue** (das blaue ▶ am Ende der Schaltflächenzeile) erscheint; die Nodes dahinter warten.
  Während des Wartens können Sie die Regionen und den Modus ändern. **Continue** gibt das empfangene Audio mit den Regionen und dem
  Modus weiter, die in diesem Moment eingestellt sind, und führt die nachfolgenden Nodes aus: Nichts vor Preview Audio wird erneut
  ausgeführt. Jedes Continue geht vom empfangenen Audio aus.
  Pause benachrichtigt Sie einmal, wie es die Einstellung Notifications vorgibt; Pass und Continue benachrichtigen nie.

Wählen Sie Pass, während der Node wartet, ändert das nur die nächste Ausführung. Pause funktioniert nur im Haupt-Workflow: Ein Preview
Audio im Modus Pause innerhalb eines Subgraphs wird abgelehnt, sobald der Workflow in die Warteschlange gestellt wird.

## Einstellungen {#settings}

Das Einstellungsfenster (⚙): **Workflow** (Behavior, Pause oder Pass), **Waveform** (die Wellenformfarbe, **Global** oder **Custom**:
siehe unten) und **Notifications** (Global oder eigene Einstellungen dieses Nodes).

**Save** wendet sie auf diesen Node an. **Save as default** macht außerdem das Behavior zum Ausgangswert jedes neuen Preview Audio; die
Wellenformfarbe und die Benachrichtigungen gehören nicht zu den Standardwerten (ein neuer Preview Audio beginnt in Global). **Reset**
zeigt das gespeicherte Standard-Behavior, Global und die globalen Benachrichtigungen; **Factory reset** zeigt Pass, Global und die
globalen Benachrichtigungen. Übernommen wird erst mit Save, und keine der beiden Schaltflächen ändert die gemeinsame Waveform Color.
Das Reset des Fensters lässt die Regionen unberührt (dafür gibt es den Radiergummi).

![Das Fenster Preview Audio Settings: Workflow, Waveform (Custom) und Notifications](asset/help/nodes/nexustools_preview-audio_02_settings.webp)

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
