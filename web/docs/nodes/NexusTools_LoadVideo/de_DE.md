# Load Video - NexusTools {#load-video-nexustools}

Lädt eine Videodatei, spielt sie im Node ab und gibt ihr Bild (**VIDEO**) und ihren Ton (**AUDIO**) an den Rest Ihres Workflows weiter.

Sie können Bildrate, Länge und Größe ändern, das Bild spiegeln und Regionen markieren: um nur bestimmte Teile zu behalten (**Keep**) oder um die Teile festzulegen, die [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) neu erzeugt (**Replace**). Frames werden erst decodiert, wenn ein Node sie braucht: Das Laden der Datei decodiert das Video nicht, und ein Workflow, der nur den Ton nutzt, decodiert keinen einzigen Frame. Auf Wunsch steht auch ein **IMAGE**-Batch der Frames bereit.

![Load Video im Modus Standard: der Player, die Wellenform mit einer Region, FULL | TRIM | MERGE und die Zeile Outside regions](asset/help/nodes/nexustools_load_video_01_standard.webp)

## Quelle {#source}

`video` ist eine Datei aus dem Eingabeordner (input) von ComfyUI (Unterordner eingeschlossen): MP4, MOV, MKV, WebM, AVI, M4V, GIF, MPG,
MPEG, WMV, FLV, OGV oder TS. Fügen Sie eine Datei über die Upload-Schaltfläche hinzu oder ziehen Sie eine Videodatei auf den Node oder
seinen Player. Ist *Settings > NexusTools > Drag & Drop > Video* auf **NexusTools — Load Video** eingestellt, legt ein Video, das Sie auf
eine leere Stelle des Canvas ziehen, diesen Node an.

Liegt die Datei bereits im Eingabeordner, wird sie wiederverwendet; eine andere Datei mit einem schon vergebenen Namen wird als
`name (1).ext` abgelegt. Eine Datei, die größer ist als das Upload-Limit von ComfyUI, wird stattdessen als Stream übertragen, mit einer
Fortschrittsanzeige unter dem Player (eine solche Datei wird immer als neue Kopie abgelegt). Die Datei wird ausgewählt, sobald sie abgelegt ist;
schlägt der Upload fehl, bleibt die aktuelle Datei, und der Grund wird angezeigt.

Load Video wird erneut ausgeführt, wenn sich seine Datei auf dem Datenträger ändert, auch unter demselben Namen.

## Player {#player}

Der Player spielt die gewählte Datei sofort ab, ganz ohne Ausführung: **Play / Pause** (oder ein Klick auf das Bild), **Loop**, **Sound** (schaltet nur den Player stumm, nie die Ausgänge), die Wellenform, die Zeit des Abspielkopfs, **Download** und **Fullscreen**. Die
Spiegelungen sind im Bild zu sehen. Größenänderung und `force_fps` werden nicht dargestellt: Der Player spielt immer die eigenen Frames der Quelldatei.

### Wellenform und Auswahl {#waveform-and-selection}

Unter dem Video wird das Audio der Datei über die **gesamte Datei** gezeichnet. Ein Video ohne Audio zeigt
eine flache Linie und **No audio**; der Player funktioniert genauso. Die Wellenform wird nur aus der Audiospur gelesen (die Frames werden
nicht decodiert) und erscheint bei einem langen Video erst nach einem Moment („Analysing audio…").

Es ist die Wellenform von [Load Audio](#doc/nodes/NexusTools_LoadAudio), in der globalen Waveform Color (*Settings > NexusTools >
Load Audio > Waveform Color*), mit ihrem Abspielkopf und ihren Bedienelementen. Der Teil, den die Ausführung laden wird, ist eingefärbt und
seine Balken leuchten, der Rest ist grau; seine Zeiten und seine Länge stehen unter der Wellenform. Dieser Teil wird nach denselben Regeln
berechnet wie bei der Ausführung (Rundung auf Frames, `force_fps`, variable Bildrate), und zwar aus der ersten dieser Angaben, die gesetzt ist:

- `start_seconds` und / oder `duration_seconds` verbunden: ihr Zeitfenster ([Eingänge für Start und Dauer](#start-and-duration-inputs));
- sonst die auf der Wellenform aufgezogenen Regionen ([Regionen](#regions));
- sonst das Zeitfenster, das sich aus `max_frames` und `skip_first_frames` ergibt.

Solange ein Teil der Datei wegfällt, **spielt die Vorschau nur die Auswahl**: **Play** beginnt an ihrem Anfang (nach Erreichen ihres
Endes wieder von vorn), die Wiedergabe stoppt an ihrem Ende, und der gezogene Abspielkopf bleibt innerhalb der Auswahl. Ändern Sie einen
Seconds-Wert, eine Region oder ein Widget, verschieben sich die Auswahl und diese Grenzen sofort, ohne Ausführung, auch während der
Wiedergabe. Fällt nichts weg, wird die gesamte Datei abgespielt und stoppt an ihrem Ende. Die Zeiten sind die der Datei selbst, ab ihrem
ersten Frame.

- Ein **Klick** in eine Region spielt ab dieser Region ab (ab dem Abspielkopf, wenn er schon darin steht); während der Wiedergabe
  springt ein Klick in eine andere Region dorthin und spielt weiter, ein Klick in die gerade laufende Region hält an. Ein Klick
  außerhalb der Regionen startet oder stoppt die Wiedergabe ab dem Abspielkopf. Ein Klick wirkt erst eine Fünftelsekunde später, damit
  ein Doppelklick nicht zusätzlich als einfacher Klick zählt.
- Den Abspielkopf verschieben Sie an seinem **Dreieck** oder indem Sie seine Zeit in das Feld **▼ 0:00.000** eintippen (wie bei
  Start / End schrittweise mit **↑** / **↓** oder dem Mausrad; **Escape** setzt sie zurück).
- **Loop** (die Schaltfläche neben Play) wiederholt die Wiedergabe, statt anzuhalten. In FULL wiederholt sie die ausgewählte Region (ein
  Klick wählt eine andere aus) oder, wenn keine ausgewählt ist, die gesamte Quelle. In TRIM und MERGE wiederholt sie das gesamte
  Ergebnis -- vom Anfang der ersten bis zum Ende der letzten Region mit stummen Lücken (TRIM) oder die Regionen nacheinander ohne die
  Lücken (MERGE) --, und das Auswählen einer Region ändert daran nichts. Bei eingeschaltetem Loop wiederholt ein **Doppelklick** auf eine
  Region sofort nur diese Region; ein Klick auf eine Region kehrt zum gesamten Ergebnis zurück. Ein Doppelklick entfernt nie eine Region.
  Mit Play beenden Sie die Wiedergabe. Loop wird nicht gespeichert und ändert nie die Ausgänge.

Berechnet ein anderer Node einen verbundenen Wert, steht die Auswahl erst bei der Ausführung fest: Die Wellenform zeigt
**Selection set at run**, und die gesamte Datei wird abgespielt. Bei einer leeren Auswahl (zum Beispiel einem Start am oder hinter dem
Ende) erscheint **Empty selection: the run will stop**. Nichts davon verändert die Ausgänge.

### Regionen {#regions}

Regionen ziehen Sie auf der Wellenform auf, wie bei Load Audio:

| Auf der Wellenform | Wirkung |
| --- | --- |
| Auf einer leeren Fläche ziehen | Zieht eine Region auf. Legen Sie so viele an, wie Sie brauchen. |
| An einem Rand ziehen | Ändert die Länge der Region. Bei gestoppter Wiedergabe rastet ein Rand, den Sie in die Nähe des Abspielkopfs ziehen, am Anfang des angezeigten Frames ein. |
| In der Mitte ziehen | Verschiebt die Region. |
| **Delete** / **Backspace** (nach einem Mausdruck auf eine Region) | Entfernt diese Region. |
| Mausdruck auf eine Region | Wählt sie aus: Ihre beiden Griffe werden karminrot. |
| **Start** / **End** (unter den Schaltflächen, eine Region ausgewählt) | Ihre Ränder, angezeigt als **0:03.719** (Minuten:Sekunden): Tippen Sie **1:05.250** oder Sekunden (**65.25**) ein und drücken Sie **Enter** (auch das Verlassen des Felds übernimmt den Wert); **Escape** stellt den alten Wert wieder her. **↑** / **↓** oder das Mausrad über dem aktiven Feld ändern die Ziffer rechts vom Cursor schrittweise (1 s, danach 100, 10 oder 1 ms). Ein Wert über eine Nachbarregion oder das Ende hinaus wird dort begrenzt (gelber Rahmen); ein Start hinter dem eigenen End oder ein End vor dem eigenen Start wird abgelehnt (roter Rahmen). |
| **Reset** (der Radiergummi, in der Schaltflächenzeile) | Entfernt alle Regionen, auch solange sie ignoriert werden. Reset ist ausgegraut, wenn es keine gibt. Verbundene Seconds-Nodes bleiben unverändert. |
| Klick | In einer Region: spielt ab ihr ab (während der Wiedergabe: springt dorthin; in der gerade laufenden Region: hält an). Anderswo: Wiedergabe / Pause. |
| Doppelklick auf eine Region (Loop an) | Wiederholt nur diese Region; ein Klick kehrt zum gesamten Ergebnis zurück (TRIM / MERGE). |
| Das Dreieck des Abspielkopfs ziehen | Bewegt sich durch das Video. |

In **Keep** (Standard; siehe **Keep and Replace** unten) sind die Regionen die Auswahl, die die Ausführung lädt: Video, `audio` und
`video_frames` folgen ihnen, je nach **FULL**, **TRIM** oder **MERGE** ([Timeline](#timeline-full-trim-merge)). Jede Region wird auf
ganze Frames gebracht, gerundet wie bei den [Eingängen für Start und Dauer](#start-and-duration-inputs). Regionen, die sich berühren
oder überlappen, werden zusammengefügt: Kein Frame wird je zweimal geladen. Eine Region, die zu kurz für einen Frame ist oder ganz
hinter dem Ende des Videos liegt, fällt weg; eine, die über das Ende hinausreicht, wird dort abgeschnitten. Gibt es Regionen, aber keine
enthält einen Frame, bricht die Ausführung mit einer Meldung ab (die Wellenform zeigt **Empty selection: the run will stop**): Ziehen
Sie die Regionen neu auf, oder entfernen Sie sie, um das ganze Video zu laden.

Die Regionen **ersetzen** `max_frames` und `skip_first_frames` (diese bleiben erhalten und werden als ignoriert angezeigt:
**● regions: max 100 ignored**). Sie werden mit dem Workflow gespeichert, jede Bearbeitung ist ein Undo-Schritt, und die Wahl einer
anderen Datei auf diesem Node entfernt sie.

**Keine Region, keine Änderung.** Ohne Region wird das Video genau so geladen wie ganz ohne Regionen, gleich welcher Modus und welche
Optionen für außerhalb gewählt sind: jeder Frame, das Originalaudio, kein schwarzer Frame, keine hinzugefügte Stille. Sie brauchen nie
eine Region über das ganze Video, um das Original zu bekommen.

Solange `start_seconds` oder `duration_seconds` verbunden ist, entscheiden diese Eingänge: Die Regionen bleiben erhalten, werden aber
ignoriert (**● regions ignored**) und lassen sich nicht bearbeiten; sie gelten wieder, sobald die Eingänge getrennt sind. **Reset**
entfernt sie trotzdem. Die Regionen ändern nie einen Seconds-Node. Die Anzeige ● dient nur der Information: Ein Klick darauf bewirkt nichts.

### Timeline: FULL, TRIM, MERGE {#timeline-full-trim-merge}

**FULL | TRIM | MERGE** in der Schaltflächenzeile bestimmt, was die Regionen aus dem Video machen. Die Quelldatei wird nie verändert.

| Modus | Ergebnis | Länge |
| --- | --- | --- |
| **FULL** | Das ganze Video. Die Regionen behalten ihre Frames und ihren Ton; außerhalb gelten die Optionen von **Outside regions**. | Die des Videos |
| **TRIM** | Vom Anfang der ersten Region bis zum Ende der letzten. Zwischen den Regionen: schwarze Frames und Stille. | Diese Spanne |
| **MERGE** | Die Regionen direkt hintereinander, in zeitlicher Reihenfolge: kein schwarzer Frame, keine Stille, kein doppelter Frame an den Übergängen. | Die Frames der Regionen |

Mit einer einzigen Region ergeben TRIM und MERGE nur diese Region. In FULL zeigt die Zeile unter Start / End **Outside regions**, solange
mindestens eine Region existiert:

| Video | Audio | Außerhalb der Regionen |
| --- | --- | --- |
| **Black** | **Mute** | Schwarze Frames und Stille. |
| **Keep** | **Mute** | Die Original-Frames, kein Ton. |
| **Black** | **Keep** | Schwarze Frames, der Originalton ohne Unterbrechung. |
| **Keep** | **Keep** | Die Original-Frames und der Originalton. |

Video **Keep** + Audio **Keep** liefert das Originalvideo und behält dabei die Regionen: So vergleichen Sie das maskierte Ergebnis mit der
Quelle und schalten danach zurück. Die Optionen sind in TRIM und MERGE sowie ohne Region ausgeblendet; ihre Werte bleiben für das nächste
Mal erhalten. Ein neuer Node beginnt in FULL mit Black und Mute. Ein Workflow, der gespeichert wurde, bevor es die Modi gab, öffnet sich
mit seiner einen Region in **TRIM**: Er lädt, was er bisher geladen hat.

Schwarze Frames haben die Größe des Ausgangs (nach der Größenänderung) und werden nie decodiert. In MERGE beginnt der Ton jeder Region
genau an ihrem ersten Frame im Ausgang, sodass Ton und Bild synchron bleiben, gleich wie viele Regionen es gibt und welche Bildrate das
Video hat. Ein Video ohne Audio funktioniert in jedem Modus (es gibt dann weiterhin kein `audio`).

**Preview** (das Kontrollkästchen hinter den Optionen von Outside regions, wird mit dem Workflow gespeichert; bei einem neuen Node aus)
bestimmt, wie der Player die Regionen zeigt:

- **An**: Der Player zeigt, was die Ausführung erzeugt. Wo der Ausgang schwarz ist (FULL mit Video Black, die Lücken in TRIM und in MERGE
  die weggelassenen Teile), wird das Bild schwarz und trägt die Aufschrift *Outside the regions*; wo der Ausgang stumm ist (FULL mit
  Audio Mute, die Lücken in TRIM), wird der Ton stummgeschaltet.
- **Aus**: Der Player zeigt die Quelle, Bild und Ton, und färbt die Stellen, an denen die Ausführung das Bild schwarz macht, leicht gelb ein.

In beiden Fällen umfasst Play in FULL das ganze Video und in TRIM die Spanne der Regionen; in MERGE springt es über die Lücken.

### Keep und Replace {#keep-and-replace}

**Keep | Replace**, ganz rechts in der Zeile Start / End, legt fest, was die Regionen bedeuten. Das Umschalten ändert die Regionen selbst
nie; jedes Umschalten ist ein Undo-Schritt.

- **Keep** (Standard): Die Regionen sind das, was die Ausführung lädt, wie oben beschrieben.
- **Replace**: Die Regionen sind die Teile, die [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) neu erzeugen wird. Sie
  erscheinen orange. Die Ausführung lädt immer das ganze Video (FULL: TRIM und MERGE sind ausgegraut), und alles außerhalb der Regionen
  bleibt wie in der Quelle. Die Optionszeile heißt dann **Inside regions** und gilt innerhalb der Regionen: Video **Black** oder **Keep**,
  Audio **Mute** oder **Keep**. Mit eingeschaltetem **Preview** wird das Bild innerhalb der Regionen schwarz (Video Black) und trägt die
  Aufschrift *Replaced region*, und der Ton ist dort stumm (Audio Mute). Mit ausgeschaltetem Preview markiert eine leicht blaue Färbung
  die Teile, die unverändert bleiben.

Für Regions Generator sind die zu erzeugenden Teile in Keep die weggelassenen Teile: außerhalb der Regionen in FULL, zwischen ihnen in
TRIM (keine in MERGE); in Replace die Regionen selbst.

## Steuerungen {#controls}

| Steuerung | Standard | Wirkung |
| --- | --- | --- |
| `flip_horizontal` | off | Spiegelt jeden Frame horizontal (links und rechts vertauscht). |
| `flip_vertical` | off | Spiegelt jeden Frame vertikal (oben und unten vertauscht). |
| `max_frames` | 0 | Wie viele Frames ab dem Anfang behalten werden, nach `force_fps`. 0 = alle. |
| `force_fps` | 0 | Eine konstante Bildrate, erreicht durch Wiederholen oder Weglassen von Frames über das ganze Video. 0 = die eigene Bildrate des Videos. |
| `skip_first_frames` | 0 | Frames, die vorn von dem entfernt werden, was `max_frames` behalten hat. |
| `custom_width` | 0 | 0 = Original. Allein gesetzt: Die Höhe folgt proportional. |
| `custom_height` | 0 | 0 = Original. Allein gesetzt: Die Breite folgt proportional. |
| `generate_video_frames` | off | Gibt die Frames zusätzlich als IMAGE-Batch aus (siehe [video_frames](#video-frames)). |

Sie wirken in dieser Reihenfolge: `force_fps`, dann `max_frames`, dann `skip_first_frames`. Beispiel: Ein Video mit 300 Frames,
`max_frames` 100 und `skip_first_frames` 10 ergibt die Frames 11 bis 100 der Quelle, also 90 Frames.

- Sind `custom_width` und `custom_height` beide gesetzt, füllen die Frames diese Größe aus, und der Überstand wird mittig beschnitten:
  Die Frames werden nie verzerrt. Die Größenänderung verwendet Lanczos; die Spiegelungen folgen danach.
- Ein Video mit **variabler Bildrate** wird in eine konstante umgewandelt: Jeder Ausgangs-Frame zeigt den Quell-Frame, der zu seinem
  Zeitpunkt auf dem Bildschirm steht. Die Bildrate ist `force_fps` oder die mittlere Bildrate des Videos.
- Rotations-Metadaten und Transparenz werden nicht angewendet: Die Frames werden so gelesen, wie sie gespeichert sind, in RGB.
- Entfernt `skip_first_frames` alle behaltenen Frames, bricht die Ausführung mit einer Meldung ab: Verringern Sie den Wert oder erhöhen
  Sie `max_frames`.

## Eingänge für Start und Dauer {#start-and-duration-inputs}

Zwei optionale Sockets, sichtbar in Standard und Advanced, wählen die Frames in Sekunden aus: `start_seconds` und `duration_seconds`. Sie
sind für [Start Seconds](#doc/nodes/NexusTools_StartSeconds) und [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) gedacht (jeder
nur an seinem eigenen Socket; eine über Kreuz gelegte Verbindung wird abgelehnt) und nehmen jeden FLOAT an.

Solange mindestens einer verbunden ist, **ersetzt** er `max_frames` und `skip_first_frames`: Ihre Werte bleiben erhalten, werden aber
ignoriert, und die Zeile unter dem Player weist darauf hin (zum Beispiel **● seconds: max 100, skip 10 ignored**).

- Nur `start_seconds`: von diesem Zeitpunkt bis zum Ende. Nur `duration_seconds`: ab 0 für diese Länge. Beide: dieses Zeitfenster.
- Die Zeiten beziehen sich auf das Video nach `force_fps` (oder nachdem eine variable Bildrate konstant gemacht wurde). Der erste Frame
  ist der, der dem Start am nächsten liegt, und die Dauer wird auf die nächste ganze Zahl von Frames gerundet (ein halber Frame wird
  aufgerundet), so wie Load Audio es mit Samples macht.
- Das Zeitfenster endet am Ende des Videos. Ein leeres Zeitfenster (ein Start am oder hinter dem Ende, eine Dauer von 0) bricht die
  Ausführung mit einer Meldung ab.
- Das Audio folgt dem Zeitfenster, die Frames werden weiterhin erst decodiert, wenn ein Node sie braucht, und `video_frames` decodiert nur
  das Zeitfenster.

Die Wahl einer anderen Datei auf diesem Node (Liste, Upload oder Drag & Drop) setzt einen verbundenen Start Seconds auf 0 und Duration
Seconds auf die Länge des Videos, sobald der Browser sie kennt -- es sei denn, dieser Seconds-Node speist auch einen anderen Load Audio
oder Load Video; dann bleibt er unverändert. Das Laden eines Workflows ändert sie nie. Solange die Länge des Videos bekannt ist, bildet
sie den Wertebereich der Seconds-Nodes, wie bei Load Audio.

## Audio {#audio}

`audio` ist die echte Tonspur der Datei, auf die ausgewählten Frames geschnitten und synchron zu ihnen: Der erste Ausgangs-Frame liegt bei
0 s, und jeder Klang behält seine Position relativ zu den Frames (mit Regionen stumm, wo die [Timeline](#timeline-full-trim-merge) es
vorgibt). `force_fps` ändert weder Tempo noch Tonhöhe des Audios. Eine Datei ohne Audiostream liefert kein Audio: Ein Node, der es braucht,
bricht dann ab.

Das Audio der Auswahl wird im Arbeitsspeicher gehalten (etwa 1,3 GB pro Stunde bei 48 kHz Stereo).

## video_frames {#video-frames}

`video_frames` ist die Auswahl als IMAGE-Batch, für Nodes, die Frames erwarten. Dafür muss `generate_video_frames` eingeschaltet sein (in
Advanced): Jeder Frame wird dann auf einmal in den Arbeitsspeicher decodiert, etwa Breite × Höhe × 12 Bytes pro Frame (ein Frame mit
1920 × 1080: etwa 25 MB); lange oder große Videos brauchen also viel RAM. Ist die Option aus, bricht ein Node, der von `video_frames`
gespeist wird, mit einer Meldung ab, statt ein leeres Bild zu erhalten.

Der Ausgang `video` braucht diese Option nie: Verwenden Sie ihn, wann immer der nächste Node ein VIDEO annimmt, etwa
[Save Video](#doc/nodes/NexusTools_SaveVideo).

## Ausgänge {#outputs}

| Ausgang | Typ | Wert |
| --- | --- | --- |
| `video` | VIDEO | Die Auswahl. Ihre Frames werden von den Nodes decodiert, die sie verwenden. |
| `audio` | AUDIO | Die Tonspur der Auswahl; nichts, wenn die Datei kein Audio hat. |
| `filename` | STRING | Der Dateiname ohne Ordner und Endung. |
| `filename_ext` | STRING | Der Dateiname mit Endung, ohne Ordner. |
| `width`, `height` | INT | Die Frame-Größe nach der Größenänderung. |
| `fps` | FLOAT | Die Bildrate der Auswahl (`force_fps`, wenn gesetzt). |
| `frame_count` | INT | Die Anzahl der Frames in der Auswahl. |
| `duration` | FLOAT | Die Länge der Auswahl in Sekunden. |
| `video_frames` | IMAGE | Die Auswahl als Frames, nur bei eingeschaltetem `generate_video_frames`. |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | Für die Regions-Nodes: die Regionen und die zu erzeugenden Teile (in Keep: außerhalb der Regionen in FULL, zwischen ihnen in TRIM, keine in MERGE; in Replace: die Regionen selbst), in Frames und Samples der Auswahl. |

Das VIDEO einer unveränderten Datei mit konstanter Bildrate (keine Steuerung gesetzt, keine Region -- oder FULL mit Keep + Keep) ist die
Datei selbst: Save Video kann dann ihre Streams ohne Re-Encoding kopieren. Jede Steuerung, eine Region, die das Ergebnis verändert, oder
eine variable Bildrate macht daraus eine neue Auswahl, die beim Speichern encodiert wird.

Die Bildrate ist die, zu der der Zeitstempel jedes Frames passt. Eine Datei, deren angegebene mittlere Bildrate nicht passt (manche MKV-Dateien, auch die MKV-Kopien von ComfyUI selbst), behält ihre echte Bildrate und Frame-Anzahl und wird beim Speichern encodiert.

## Standard und Advanced {#standard-and-advanced}

Die Schaltflächen **Standard** / **Advanced** ganz rechts in der untersten Zeile wechseln zwischen beiden Ansichten; der aktive Modus leuchtet.

- **Standard**: die Datei, die Spiegelungen, Upload, der Player und die Ausgänge `video`, `audio`, `filename`, `filename_ext`, `width`,
  `height`, `region_plan`.
- **Advanced**: zusätzlich `max_frames`, `force_fps`, `skip_first_frames`, `custom_width`, `custom_height`, `generate_video_frames` und
  die Ausgänge `fps`, `frame_count`, `duration`, `video_frames`.

Das Umschalten blendet nur ein oder aus: Kein Wert wird zurückgesetzt. Bleibt eine Steuerung gesetzt, während Standard angezeigt wird,
wird sie unter dem Player genannt (nur zur Information: Wechseln Sie zu Advanced, um sie zu sehen). Die Sockets `start_seconds` und
`duration_seconds` sind in beiden Modi sichtbar. Ein verbundener Advanced-Socket wird nie ausgeblendet: Der Node bleibt in Advanced, und Standard wird abgelehnt, bis diese Verbindung entfernt ist. Eine
in Standard ausgeblendete Steuerung nimmt keine neue Verbindung an, auch keine, die Sie auf den Node ziehen: Wechseln Sie zuerst zu
Advanced (eine Meldung weist darauf hin).

![Load Video im Modus Advanced: die Ladeoptionen und die Ausgänge fps, frame_count und duration](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## Einstellungen {#settings}

Das Einstellungsfenster (⚙): **Node** (View, Standard oder Advanced). **Save** wendet die Ansicht auf diesen Node an; **Save as default**
macht sie außerdem zur Ausgangsansicht jedes neuen Load Video. **Reset** zeigt Ihren gespeicherten Standardwert und **Factory reset**
zeigt Standard, bis Sie auf Save klicken. Solange ein Advanced-Socket verbunden ist, bleibt die Ansicht Advanced.

![Das Einstellungsfenster von Load Video: Node, View](asset/help/nodes/nexustools_load_video_03_settings.webp)
