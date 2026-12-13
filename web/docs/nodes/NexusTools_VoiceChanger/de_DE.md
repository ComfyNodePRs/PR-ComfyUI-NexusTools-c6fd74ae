# Voice Changer - NexusTools {#voice-changer-nexustools}

Lässt eine Stimme wie eine andere klingen: **Original voice** wird mit der Klangfarbe von **New voice** neu gesprochen, und zwar mit dem Ziel, dieselben Worte, dasselbe Timing und dieselben Pausen zu erhalten. Das Ergebnis hängt von den Aufnahmen ab und kann schwanken.

Setzen Sie den Node ein, um die Stimme eines Sprechers zu ersetzen, zum Beispiel auf einer Spur aus [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization). Die Umwandlung übernimmt das Modell Fun-CosyVoice3-0.5B-2512, das ein [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) lädt. Das Modell läuft auf Ihrem Rechner; es wird nichts heruntergeladen. Jede Stimme hat einen eigenen Abschnitt, in dem Sie sie vor der Umwandlung vorbereiten, und der Abschnitt **Master** bearbeitet die umgewandelte Stimme, bevor sie den Node verlässt.

![Voice Changer: Pause | Pass, Auto / Manual, LEVEL MATCH und die Abschnitte Master, New voice und Original voice](asset/help/nodes/voice_changer_01_main.webp)

## Aufbau {#layout}

Von oben nach unten: die Sockets des Nodes, **Pause | Pass**, **Auto / Manual** mit zwei Statuszeilen (zuerst die der Umwandlung, dann
die der Ausgänge), die Schaltflächenzeile (**Collapse All**, **Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match),
dann drei Abschnitte: **Master · Converted voice**, **New voice** und **Original voice**.

Jeder Abschnitt ist wie ein Kanalzug des [Mixer](#doc/nodes/NexusTools_Mixer) aufgebaut: sein Titel; seine Schaltflächen (**Play**,
**Loop**, **Clear**, **EQ**, **FX**, **E**, **FULL | TRIM | MERGE**, beim Master zusätzlich der Schalter [Stereo Position](#stereo-position) nach
**MERGE**); seine Wellenform mit ihren Regionen, sein **Level**-Fader und seine Pegelanzeige (ein Stimmabschnitt hat zudem einen
**Pan**-Regler); eine Zeile **Speed** und **Pitch**; und, wenn geöffnet, seine EQ- und FX-Bereiche. Die Schaltfläche **▸** eines Abschnitts
klappt ihn bis auf seine Titelzeile zusammen (betrifft nur die Anzeige).

| Sockets | Bedeutung |
| --- | --- |
| `voice_changer_model` (Eingang) | Das Modell, aus einem [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). |
| `new_voice` (Eingang) | Die Stimme, mit der gesprochen wird: Ihre Klangfarbe wird übernommen. |
| `original_voice` (Eingang) | Die Stimme, die spricht: Ihre Worte und ihr Timing bleiben erhalten. |
| `master` (Ausgang) | Die umgewandelte Stimme nach dem Abschnitt Master, immer stereo, in der Samplerate der Einstellung **Mixer Sample Rate**. |
| `new_voice`, `original_voice` (Ausgänge) | Jede Stimme so, wie ihr Abschnitt sie abspielt (Speed, Pitch, Level, Regionen, Timeline, EQ, FX und Pan), wie die Spurausgänge eines Mixers. |
| `preset` (Eingang und Ausgang) | Das Voice-Changer-Preset: der ganze Node, einschließlich Speed, Pitch, Auto / Manual und Stereo Position; der Eingang nimmt auch ein Mixer-Preset an (siehe [Presets](#presets)). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (Eingänge und Ausgänge) | Das Preset eines einzelnen Abschnitts, wie beim Mixer (siehe [Presets](#doc/nodes/NexusTools_Mixer#presets)). |
| **FX**-Eingänge, **VU**-Ausgänge | Der [FX Loader](#doc/nodes/NexusTools_FxLoader) (ein Loader pro Abschnitt) und die Pegelanzeige jedes Abschnitts, wie beim Mixer. Der **FX**-Bereich des Abschnitts zeigt einen Tab pro Effekt, die Einstellungen des ausgewählten Effekts mit **Profile**, **Save Profile** und **Load Profile** sowie ein **?** für seine Hilfeseite (siehe [EQ und FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)). |

Jede Stimme darf **höchstens 30 Sekunden** lang sein (die Grenze des Modells): Kürzen Sie eine längere Stimme mit ihren Regionen oder mit
einer Region in [Load Audio](#doc/nodes/NexusTools_LoadAudio).

## Generate und Update output {#generate-and-update-output}

Unter **Auto / Manual** stehen zwei Statuszeilen: Die erste zeigt, wo die Umwandlung steht, die zweite, was **Update output** tun wird.

- **Generate** (nur bei Pause) ist eine Vorschau: Es führt den Workflow bis zu diesem Node aus und zeigt das Ergebnis im Abschnitt Master, damit Sie es anhören können. An die Nodes nach dem Voice Changer wird nichts gesendet. Bei **Pass** gibt es kein Generate: Eine Ausführung wandelt um und liefert das Ergebnis weiter.
- **Update output** (bei Pause oder Pass, nach einer Ausführung) schickt die aktuellen Einstellungen des Nodes mit einem Klick an die Nodes nach dem Voice Changer. Es rendert den Master neu, aktualisiert ihn im Node und führt eine neue Umwandlung durch CosyVoice3, wenn eine Änderung sie braucht, selbst aus. Bearbeiten und aktualisieren Sie beliebig oft, ohne den Workflow erneut auszuführen; Pause | Pass bleibt so, wie Sie es eingestellt haben.

**Vor Update output ist kein Generate nötig**, für keine Änderung im Node: Level, Regionen, Timeline, EQ, FX, Volume Envelope, Speed oder Pitch eines Abschnitts, Auto / Manual, Stereo Position oder das Modell. Das gilt auch, wenn die Änderung eine neue Umwandlung braucht. Generate und danach Update output rendert zweimal; Update output allein rendert einmal.

- **Keine neue Umwandlung**: eine Änderung im Abschnitt Master, bei Stereo Position oder bei Auto / Manual. Die behaltene Umwandlung wird **wiederverwendet**: Nur der Master wird neu gerendert.
- **Eine neue Umwandlung**: eine Änderung an dem, was eine Stimme an das Modell schickt (ihre Regionen, Timeline, Level, EQ, FX, Speed oder Pitch, bei Auto wie bei Manual) oder ein anderes Modell. Update output wandelt selbst neu um. Volume Envelope und Pan einer Stimme ändern nur ihren eigenen Ausgang: nie eine neue Umwandlung.
- Hat sich der Node seit dem letzten Generate geändert, zeigt der Master weiterhin diese Umwandlung an, markiert mit **· last Generate**.

**Wann Generate oder eine Ausführung nötig ist:**

- **Das Quell-Audio einer Stimme hat sich seit der Ausführung geändert**: eine andere Datei, ihre Regionen im Load Audio, ein Ergebnis von Speaker, ein Schalter des Diarisierungsmodells … Update output arbeitet mit dem Audio, das diese Ausführung aufgezeichnet hat, und kann das neue Audio nicht holen: Es ist ausgegraut, und sein Tooltip sowie die zweite Statuszeile nennen, was sich geändert hat, zum Beispiel *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (bei Pass: *… Run the workflow again.*). Bei **Pause** holt **Generate** das neue Audio, danach schickt **Update output** es weiter. Bei **Pass** führen Sie den Workflow aus. Machen Sie die Änderung rückgängig, ist Update output wieder verfügbar. Die FX Loader und der Voice Changer Model Loader blockieren es nie.
- **Keine Ausführung ist behalten**: Der Node wurde nie ausgeführt, die Seite wurde neu geladen, oder die Ausführung hat kein Ergebnis behalten (die Statuszeile nennt den Grund). Generate (Pause) oder den Workflow ausführen.
- Was nach dem Voice Changer folgt, braucht auch Daten von davor (ein Ergebnis von Speaker, ein Video), und diese Ausführung hat keine behalten: Die Statuszeile bittet Sie, zuerst den Workflow auszuführen.
- NexusTools kann nicht prüfen, was wiederverwendet wird (die Prüfung hat das Zeitlimit überschritten oder ist fehlgeschlagen): Es wird nichts gesendet, und die Meldung sagt das. Versuchen Sie es erneut.

Nach einem **Regenerate** von Speaker bei Pass funktioniert Update output mit dem neuen Ergebnis von Speaker ohne weitere Ausführung.

**Statusmeldungen**

| Erste Zeile | Bedeutung |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | Noch keine Umwandlung. |
| **Converting…** / **Generating…** | Eine Ausführung oder ein Generate läuft. |
| **Converted** / **Converted (reused)** | Der angezeigte Master entspricht den Einstellungen; *(reused)*: aus der behaltenen Umwandlung neu gerendert. |
| **Edited (no new conversion)** | Update output wendet die Änderung aus der behaltenen Umwandlung an. |
| **Edited (new conversion needed)** | Update output wandelt neu um und wendet die Änderung an. |
| **Source changed: Generate** / **…: run the workflow** | Das Quell-Audio einer Stimme hat sich geändert: siehe oben. |
| **Out of date: Generate** / **…: run the workflow** | Update output kann es nicht anwenden (keine behaltene Ausführung, oder eine Ausführung ist nötig); *(no new conversion)*: die Umwandlung würde wiederverwendet. |

| Zweite Zeile | Bedeutung |
| --- | --- |
| **Update output applies the changes** | Ein Klick schickt die Änderungen weiter. |
| **Update output converts and applies the changes** | Ein Klick wandelt neu um und schickt das Ergebnis weiter. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | Der Master im Node ist bereit: Ein Klick schickt ihn weiter. |
| **Update output unavailable — …** | Nennt, was sich geändert hat und was zu tun ist. |

Wie Pause, Pass und die Wartesperren des Mixers funktionieren, erfahren Sie unter
[Pause und Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass).

## Auto und Manual {#auto-and-manual}

- **Auto** (der Standard) gleicht die Lautheit der umgewandelten Stimme an Original voice an: ein Gain-Wert pro Sprachregion, innerhalb
  von ±12 dB, wobei die Spitzen bei höchstens -1 dBFS bleiben. Level, Pan, EQ, FX, Volume Envelope, Speed und Pitch aller
  Abschnitte werden so angewendet, wie sie eingestellt sind, Presets und FX Loader eingeschlossen: Auto sperrt nur ihre Regler. Wechseln
  Sie zu Manual, um sie zu bearbeiten.
- **Manual** wendet dieselben Bearbeitungen an, ohne die automatische Angleichung, und lässt Sie sie bearbeiten.
- Ein Wechsel zwischen Auto und Manual ändert nie eine Einstellung und braucht nie eine neue Umwandlung: Nur der Master wird neu gerendert.

## Abschnitte {#sections}

- **New voice** und **Original voice** werden vor der Umwandlung bearbeitet: Regionen und
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), Level, EQ, FX, Speed und Pitch. Das Modell hört jede
  Stimme als einen einzigen Kanal (den Mittelwert ihrer Kanäle; sind zwei Kanäle gegenphasig, wird zuerst einer umgepolt, damit sich die
  Stimme nicht auslöscht). Der **Pan**-Regler eines Stimmabschnitts wirkt nur auf dessen eigenen Ausgang, nie auf das, was das Modell hört.
- **Master · Converted voice** bearbeitet die Umwandlung: zuerst ihre [Stereo Position](#stereo-position), dann Regionen und Timeline, EQ,
  FX und Level, zuletzt Speed und Pitch.
- Die Pausen von Original voice bleiben in der Umwandlung still.
- **Speed** (0,50× bis 2,00×) ändert die Dauer und behält die Tonhöhe. **Pitch** (-12 bis +12 Halbtöne) behält die Dauer, verschiebt
  aber auch die Formanten (die Resonanzen, die einer Stimme ihren Charakter geben), sodass sich auch der Charakter der Stimme ändert. Die
  Tonhöhe der umgewandelten Stimme bestimmt der Regler **Pitch** des Masters. Würde ein Speed-Wert unter 1,00× bei New voice diese länger als 30 s
  machen, werden die 30 s mit dem meisten Sprachanteil verwendet, und die Statuszeile nennt den verwendeten Teil.
- Der Schalter **Extend** eines Effekts verlängert den eigenen Ausgang und die Wiedergabe von New voice und Original voice um den Ausklang,
  wie im Mixer; die an die Umwandlung gesendete Stimme behält ihre Länge, damit die umgewandelte Stimme mit Original voice synchron bleibt.
  Im Master wirkt er wie im Mixer.
- **Reset All** setzt die drei Abschnitte auf ihre Werkseinstellungen zurück oder auf die Werte ihres verbundenen Presets (bei einem
  Voice-Changer-Preset auch dessen Speed und Pitch). Pause | Pass, Auto / Manual, Stereo Position und die Verbindungen bleiben erhalten.

## Volume Envelope {#volume-envelope}

New voice, Original voice und Master haben jeweils ihre eigene **Volume Envelope**: Die Schaltfläche **E** nach **FX** öffnet sie
direkt unter der Wellenform des Abschnitts. Es ist der Editor des [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope) und funktioniert genauso: die Kurve und ihre
Punkte, Corner / Smooth und Bézier-Anfasser, die Presets, Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to
Audio und Rückgängig. **E** zeigt einen farbigen Punkt, solange die Hüllkurve den Klang verändert.

- **Nur die Lautstärke des Ausgangs.** Die Hüllkurven von New voice und Original voice formen ihren eigenen Ausgang und ihre
  Wiedergabe, nie die Stimme, die zur Umwandlung geht: Ihre Bearbeitung wandelt nie erneut um, und die umgewandelte Stimme behält ihr
  Timing. Die Hüllkurve des Masters formt die umgewandelte Stimme: **Update output** rendert den Master ohne neue Umwandlung neu.
- **Auto und Manual.** Wie Level, EQ und FX wirken die Hüllkurven in beiden Modi. In **Auto** werden sie schreibgeschützt angezeigt:
  Bearbeiten Sie sie in **Manual**.
- **Zeit.** Die Hüllkurven von New voice und Original voice folgen ihrer **Quelle**: Jeder Punkt bleibt auf demselben Audio,
  unabhängig von Regionen, FULL / TRIM / MERGE und Speed. Die des Masters folgt der **umgewandelten Stimme**, die seine Wellenform zeigt,
  vor seinen Regionen und FULL / TRIM / MERGE; Speed und Pitch des Masters kommen danach.
- **Eine neue Umwandlung** anderer Länge verschiebt die Hüllkurve des Masters nie: Ihre Punkte behalten ihre Sekunden. Längeres Audio:
  der letzte Pegel gilt bis zum Ende; kürzeres Audio: Punkte nach dem Ende bleiben erhalten, sind aber nicht zu hören.
  **Fit End to Audio** (Rechtsklick) setzt das Ende auf die Länge des Audios, wenn Sie es wählen.
- **Pre-FX / Post-FX** (Standard: Post-FX) wie beim Mixer, auch während der Wiedergabe umschaltbar. Effekte, die ein durchgehendes
  Rauschen hinzufügen (Noise, Radio Tuning), folgen den Regionen des Abschnitts: Eine Pre-FX-Hüllkurve auf Stille hält sie nicht an,
  eine Post-FX-Hüllkurve schon. Effekt-Ausklänge (Echo, Hall, Roger Beep, Extend) klingen weiter, bei Post-FX auf dem letzten Pegel der
  Kurve.
- **Presets und Copy / Paste** werden mit dem Mixer geteilt: Ein auf einem beliebigen Mixer-Strip oder Voice-Changer-Abschnitt
  gespeichertes Preset steht in jeder Liste, und eine auf einem kopierte Kurve lässt sich auf jedem anderen einfügen. Beide bringen nur
  die Kurve, an die Länge des Abschnitts angepasst: Pre / Post und Bypass des Abschnitts bleiben.
- Die Hüllkurven werden mit dem Workflow gespeichert, reisen in Abschnitts- und Voice-Changer-Presets mit und werden von Continue verwendet.

## Stereo Position {#stereo-position}

Sie stellen die Option mit dem Schalter in der Schaltflächenzeile des Masters direkt nach **MERGE** ein oder in den **⚙**-Einstellungen des
Nodes, Abschnitt **Master**: Beide zeigen dieselbe Auswahl und gleichen sich sofort ab. Der Schalter zeigt **zwei Pfeile** (leuchtend) für
Preserve Original und **einen Punkt** (neutral) für Center; ein Klick schaltet um, und sein Tooltip sagt, welcher Modus aktiv ist. Das
Modell erzeugt immer nur einen Kanal; Stereo Position legt fest, wie diese umgewandelte Stimme auf die zwei Kanäle des Masters verteilt
wird.

| Auswahl | Wirkung |
| --- | --- |
| **Preserve Original** (der Standard) | Die umgewandelte Stimme wird dort platziert, wo Original voice steht, links oder rechts, und folgt ihr, wenn sie wandert. |
| **Center** | Die umgewandelte Stimme liegt auf zwei identischen Kanälen (Dual-Mono), wie vor der Einführung dieser Einstellung. |

- Übernommen wird nur die **Position**: Die umgewandelte Stimme wird nie breiter gemacht, und **Hall, Echos und Stereoeffekte** von
  Original voice **werden nicht nachgebildet**. Fügen Sie sie bei Bedarf mit den FX des Masters wieder hinzu.
- Eine Original voice in **Mono** oder **Dual-Mono** (zwei identische Kanäle) bleibt in der Mitte: Es wird nichts hinzuerfunden.
- Die Gesamtlautheit bleibt gleich, wo auch immer die Stimme steht. Eine weit zu einer Seite platzierte Stimme ist auf diesem Kanal lauter
  und auf dem anderen leiser, wie im Original; eine Spitze, die über -1 dBFS steigen würde, wird auf beiden Kanälen abgesenkt.
- Die Anzeige des Masters und ein [VU Meter](#doc/nodes/NexusTools_VUMeter) an `master_vu` zeigen **einen Pegel**, solange der Master
  Dual-Mono ist (dasselbe Signal auf beiden Kanälen), und **L** und **R**, sobald er stereo ist: eine platzierte Stimme oder ein
  Stereo-FX wie ein Hall. Der Ausgang `master` hat immer zwei Kanäle.
- Eine Änderung von Stereo Position löst nie eine neue Umwandlung aus: Der Master wird aus derselben Umwandlung neu gerendert
  (**Update output** schickt ihn weiter; Generate ist nicht nötig).
- Der Titel des Masters zeigt das Stereosymbol (zwei Kreise), wenn der Master stereo ist (eine platzierte Umwandlung oder ein Stereo-FX wie ein
  Hall), und das Monosymbol (ein Kreis), wenn er Dual-Mono ist; sein Tooltip sagt auch, wohin Stereo Position die Stimme gesetzt hat und warum (Center oder eine Original voice in Mono bzw. Dual-Mono).
- Springt eine Stimme von einer Seite zur anderen, gleitet sie in etwa 0,15 s hinüber; über eine sehr kurze Pause hinweg können die Enden
  der Phrasen leicht zur Mitte wandern.

## LEVEL MATCH {#level-match}

Das Feld zwischen der Schaltflächenzeile und dem Master vergleicht die Sprachlautheit (RMS: der mittlere Pegel) von **New voice**,
**Original voice** und dem ausgegebenen **Master**. Es zeigt **Master vs Original voice** in dB, dazu ihre beiden Pegelkurven über die Zeit.
Gemessen wird bei jeder Ausführung; danach vorgenommene Level-Änderungen werden live nachgeführt, andere Änderungen markieren das Feld mit
**(last Generate)**.

LEVEL MATCH misst **alle Kanäle** (ihre mittlere Leistung), sodass eine Stimme denselben Pegel zeigt, wo auch immer Stereo Position sie
platziert. **Auto** gleicht den Master an die auf dieselbe Weise gemessene Original voice an, sodass eine weit zu einer Seite liegende
Stimme ihre Lautheit behält.

## Presets {#presets}

- **Voice-Changer-Preset**: Verbinden Sie `preset` mit dem Eingang `preset_in` eines
  [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset), um den ganzen Node als `.json`-Datei zu speichern, oder den Ausgang
  `preset_out` eines Load & Save Preset mit diesem Eingang `preset`, um ein Preset zu laden. Ein geladenes Preset setzt die drei
  Abschnitte, Speed und Pitch, Auto / Manual und Stereo Position **sofort**, ohne Ausführung und ohne Umwandlung (**Update output** wendet es an, sobald Sie so weit sind, und wandelt bei Bedarf neu um; Generate zeigt eine Vorschau). Es setzt sie nur einmal: Ihre Änderungen bleiben erhalten, auch nach dem Speichern und erneuten Öffnen des
  Workflows, bis ein anderes Preset ankommt. Der eigene Preset-Eingang eines Abschnitts hat für diesen Abschnitt Vorrang.
- **Ein Mixer-Preset** an `preset` (der Ausgang `preset` eines Mixers, eine allgemeine Preset-Datei) setzt nur die drei Abschnitte: Speed,
  Pitch, Auto / Manual und Stereo Position bleiben so, wie sie hier eingestellt sind, und eine Meldung weist darauf hin, wenn es verbunden
  wird und wenn eine Ausführung die Abschnitte setzt.
- **⚙ Settings → Presets → Complete Voice Changer** speichert und lädt dasselbe Voice-Changer-Preset als Datei; eine ältere vollständige
  Preset-Datei (ein Mixer-Preset) lässt sich weiterhin laden, ohne Speed, Pitch, Auto / Manual und Stereo Position.
- Ein Preset enthält nie Audio, das Modell, eine Umwandlung, Pause | Pass oder die Anzeigeeinstellungen.

## Einstellungen {#settings}

Das **⚙** des Nodes öffnet **Voice Changer Settings**: **Workflow** (Pause oder Pass), **Master** ([Stereo Position](#stereo-position)),
**Waveforms** (Höhe und Farben), **Buttons** (Farben), **Section Visibility** (welche Abschnitte zusammengeklappt starten), **Presets**
(Load JSON / Save JSON) und **Notifications**. Wirksam wird nichts vor **Save**; **Factory reset** zeigt die Werkseinstellungen
(Stereo Position: Preserve Original). **Save as default** macht die dort gewählte Stereo Position außerdem zum Startwert jedes neuen Voice
Changer; ein gespeicherter Workflow behält immer seine eigene.

![Das Fenster Voice Changer Settings: Master, Waveforms, Buttons, Section visibility, Presets und Notifications](asset/help/nodes/voice_changer_02_settings.webp)
