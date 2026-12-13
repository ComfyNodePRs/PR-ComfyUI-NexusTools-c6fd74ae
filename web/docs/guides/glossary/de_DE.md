# Glossar {#glossary}

Die Fachbegriffe aus NexusTools und seiner Hilfe, nach Fachgebiet geordnet. Namen aus der Oberfläche (Nodes, Eingänge, Schaltflächen,
Optionen) stehen so da, wie ComfyUI sie anzeigt.

## ComfyUI und Workflows {#comfyui-and-workflows}

- **Node (der Node)**: ein einzelner Kasten in einem Workflow. Er empfängt Werte an seinen Eingängen, erledigt eine Aufgabe und gibt das
  Ergebnis an seinen Ausgängen aus.
- **Custom Node**: ein Node, der nicht mit ComfyUI selbst ausgeliefert wird; NexusTools ist ein Paket von Custom Nodes.
- **Workflow**: ein Graph aus verbundenen Nodes, als JSON-Datei gespeichert und als Ganzes ausgeführt.
- **Canvas**: der Bereich von ComfyUI, in dem die Nodes und Verbindungen des Workflows angezeigt und bearbeitet werden.
- **Socket (Eingang / Ausgang)**: ein Anschlusspunkt an einem Node. Eine Verbindung (Link) führt von einem Ausgang zu einem Eingang
  desselben Typs, zum Beispiel AUDIO zu AUDIO.
- **Widget**: ein Bedienelement auf einem Node (eine Zahl, eine Liste, ein Textfeld), das einen seiner Werte direkt einstellt.
- **Auswahl-Werkzeugleiste (Selection Toolbox)**: die kleine Leiste, die ComfyUI über dem ausgewählten Node einblendet. NexusTools fügt dort
  sein **?** (Hilfe) und sein **⚙** (die Einstellungen des Nodes) hinzu.
- **Gruppe (Group)**: ein Rahmen um mehrere Nodes im Canvas. Eine Gruppe lässt sich als Ganzes stummschalten (Mute) oder umgehen
  (Bypass); der Node [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) von NexusTools liest diesen Zustand.
- **Mute / Bypass**: ComfyUI-Modi eines Nodes. Ein stummgeschalteter Node wird nicht ausgeführt; ein umgangener Node reicht seine
  Eingänge unverändert durch.
- **Subgraph**: mehrere Nodes, zu einem einzigen Node zusammengepackt, den Sie öffnen können, um sein Inneres zu bearbeiten.
- **Ausführung / Warteschlange (Run / Queue)**: der Workflow wird an ComfyUI geschickt und ausgeführt; Ausführungen warten der Reihe
  nach in der Warteschlange.
- **Pause / Pass**: der Schalter an einigen NexusTools-Nodes. **Pause** hält den Workflow an diesem Node an, damit Sie das Ergebnis
  prüfen oder bearbeiten können, bevor der Rest läuft; mit **Pass** läuft der Workflow ohne Halt durch.
- **Continue**: führt nach einer Pause aus, was nach dem angehaltenen Node kommt, und verwendet dessen Ergebnis wieder, statt es neu
  zu berechnen.
- **Regenerate**: eine Schaltfläche, die einen NexusTools-Node mit seinen aktuellen Einstellungen erneut ausführt, zum Beispiel nachdem
  Sie eine davon geändert haben.
- **Preset**: ein gespeicherter Satz von Einstellungen, den Sie wieder laden können, etwa ein Track- oder Master-Preset des
  Mixers (eine JSON-Datei).
- **Modellordner (Model Folder)**: ein Ordner, in dem ComfyUI nach Modelldateien sucht, etwa `ComfyUI/models/diarization`; weitere
  Ordner lassen sich in `extra_model_paths.yaml` eintragen.

## Audio und Mixing {#audio-and-mixing}

- **Audiosignal**: der Klang selbst, eine Folge von Samples über die Zeit.
- **Wellenform (Waveform)**: die Darstellung eines Audiosignals über die Zeit, mit der Sie es sehen und bearbeiten. Sie zeigt das
  Signal, sie ist nicht das Signal.
- **Sample (Abtastwert)**: ein Wert eines Audiosignals zu einem Zeitpunkt. **Samplerate (Abtastrate, Sample Rate)**: wie viele
  Samples pro Sekunde, etwa 48 kHz.
- **Kanal (Channel)**: ein Strang eines Audiosignals: Mono hat einen Kanal, Stereo zwei (links und rechts).
- **Spur (Track)**: eine Audioquelle in einem Mixer, mit eigenen Einstellungen. Eine Spur kann mono oder stereo sein: Eine Spur ist
  kein Kanal.
- **Kanalzug (Channel Strip)**: die Spalte eines Mixers, die eine Spur oder den Master steuert: Pegel, Panorama, EQ, Effekte und
  Pegelanzeige.
- **Master (Summe)**: der Kanalzug, in dem alle Spuren zum fertigen Stereomix zusammengemischt werden.
- **Pegel / Gain (Level / Gain)**: wie laut ein Signal ist, in Dezibel. Mehr Gain macht es lauter, weniger Gain leiser.
- **dB / dBFS**: Dezibel messen Pegelverhältnisse; dBFS misst einen digitalen Pegel bezogen auf die Vollaussteuerung (Full Scale),
  wobei 0 dBFS der höchste Pegel ist, den ein Sample erreichen kann.
- **Peak (Spitzenpegel)**: der höchste Pegel, den ein Signal erreicht. **Clipping (Übersteuerung)**: Ein Signal geht über 0 dBFS hinaus,
  und seine Spitzen werden abgeschnitten; das ist als Verzerrung zu hören.
- **Pegelanzeige / VU-Meter (Meter / VU Meter)**: eine Anzeige des Pegels. Ein Peak-Meter folgt jeder Spitze; ein VU-Meter zeigt einen
  gemittelten Pegel, der näher an der empfundenen Lautheit liegt.
- **Panorama (Pan)**: wo ein Klang zwischen dem linken und dem rechten Lautsprecher steht.
- **EQ (Equalizer)**: hebt ausgewählte Frequenzbereiche an oder senkt sie ab, um den Klangcharakter zu verändern.
- **Effekt (FX) / FX-Kette (FX Chain)**: eine Bearbeitung des Klangs, etwa ein Kompressor; eine FX-Kette besteht aus mehreren Effekten
  in festgelegter Reihenfolge.
- **Threshold (Schwellenwert)**: der Pegel, ab dem ein Effekt wie ein Kompressor oder ein Gate zu arbeiten beginnt.
- **Kompression**: Die lauten Anteile oberhalb eines Thresholds werden abgesenkt, damit der Pegel gleichmäßiger wird.
- **Limiter**: ein starker Kompressor, der den Pegel unter einer Obergrenze (Ceiling) hält.
- **Gate / Expander**: senkt die leisen Anteile unterhalb eines Thresholds ab, etwa Hintergrundgeräusche zwischen den Wörtern.
- **Hall (Reverb)**: die vielen Reflexionen, durch die ein Klang wirkt, als stünde er in einem Zimmer, einem Saal oder einer Höhle.
- **Wet / Dry**: der bearbeitete Klang (Wet) und der Originalklang (Dry); das Mischverhältnis der beiden bestimmt, wie stark ein Effekt
  zu hören ist.
- **Bypass (Effekt)**: ein ausgeschalteter Effekt, der in seiner Kette bleibt; der Klang läuft unverändert hindurch.
- **Region**: ein Abschnitt auf der Timeline einer Audiodatei, auf ihrer Wellenform aufgezogen, den ein Node behält, abspielt oder
  bearbeitet.
- **Timeline (Zeitachse)**: die Zeitachse eines Klangs oder eines Videos, vom Anfang bis zum Ende.
- **FULL / TRIM / MERGE**: wie NexusTools Regionen auf der Timeline des Ausgangs anordnet: FULL behält die ganze Timeline, still
  außerhalb der Regionen; TRIM behält den Bereich von der ersten bis zur letzten Region; MERGE fügt die Regionen lückenlos
  aneinander.
- **Abspielkopf (Playhead)**: die Markierung der aktuellen Wiedergabeposition auf einer Timeline.
- **Loop**: das wiederholte Abspielen eines Abschnitts, in Schleife.
- **Monitoring (Abhören)**: den Klang anhören, während Sie daran arbeiten, vor oder ganz ohne Ausführung, etwa bei der Live-Wiedergabe des
  Mixers.

## Video und Postproduktion {#video-and-post-production}

- **Frame (Einzelbild)**: ein einzelnes Standbild eines Videos.
- **Bildrate (Frame Rate, FPS)**: wie viele Frames ein Video pro Sekunde zeigt. Sie ist nicht die Samplerate des Audios.
- **CFR / VFR**: konstante Bildrate (Constant Frame Rate: Jeder Frame dauert gleich lang) und variable Bildrate (Variable Frame Rate:
  Die Frame-Dauern schwanken, wie bei vielen Handyaufnahmen).
- **Codec**: das Verfahren, mit dem Video oder Audio komprimiert wird, etwa H.264, H.265 oder AAC.
- **Container**: das Dateiformat, das die Streams enthält, etwa MP4 oder MKV. Derselbe Container kann verschiedene Codecs enthalten.
- **Encodieren / Re-Encodieren (Encode / Re-encode)**: mit einem Codec komprimieren; beim Re-Encodieren wird decodiert und erneut
  komprimiert, während eine Kopie die Originaldaten unverändert übernimmt.
- **Clip**: ein Stück Video oder Audio aus einer Datei, das auf einer Timeline liegt.
- **In- / Out-Point (In / Out Points)**: wo eine Auswahl in einer Quelle beginnt und endet, etwa das Fenster aus `start_seconds` und
  `duration_seconds` bei Load Audio und Load Video.
- **Beschneiden (Crop)**: die Ränder eines Bildes abschneiden, um sein Format zu ändern, ohne es zu verzerren.

## Sprecherdiarisierung und KI-Modelle {#speaker-diarization-and-ai-models}

- **Sprecherdiarisierung (Speaker Diarization)**: erkennen, wer in einer Aufnahme wann spricht, und jeden Sprachabschnitt einem
  Sprecher zuordnen.
- **Sprecher (Speaker)**: eine Person, die in einer Aufnahme spricht.
- **Segmentierung**: das Zerlegen einer Aufnahme in Sprachabschnitte, der erste Schritt der Diarisierung.
- **Überlappung (Overlap)**: Momente, in denen zwei Sprecher gleichzeitig sprechen.
- **Embedding (Sprecher-Embedding)**: eine Liste von Zahlen, die eine Stimme beschreibt wie ein Fingerabdruck; damit werden Stimmen
  unterschieden.
- **Zentroid (Centroid)**: eine Referenzstimme pro Sprecher, gebildet aus den Embeddings dieses Sprechers; Modell D (ERes2Net Fixed
  Centroids) ordnet jeden Sprachmoment dem ähnlichsten Zentroid zu.
- **Quellentrennung (Source Separation)**: einen Mix in seine Bestandteile aufteilen, etwa in die Stimmen und alles andere. Das ist
  keine Diarisierung: Die Quellentrennung liefert `vocals` und `non_vocals`, die Diarisierung unterscheidet die Sprecher.
- **Modell / Checkpoint**: die Datei mit den Gewichten eines trainierten KI-Modells, etwa eine `.safetensors`-, `.nemo`- oder
  `.onnx`-Datei. Nicht zu verwechseln mit dem Continue-Checkpoint: dem angehaltenen Ergebnis, das NexusTools für **Continue** aufbewahrt.
- **ONNX / Runtime**: ONNX ist ein portables Modellformat; eine Runtime (Laufzeitumgebung) wie `onnxruntime` ist das Python-Paket,
  das es ausführt.

Siehe auch: [NexusTools-Überblick](#doc/guides/overview), [Modell-Downloads und Installation](#doc/models/downloads).
