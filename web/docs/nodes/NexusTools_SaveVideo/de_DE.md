# Save Video - NexusTools {#save-video-nexustools}

Speichert Ihr Video als MP4- oder MKV-Datei und spielt es direkt im Node ab, mit oder ohne Ton.

Setzen Sie ihn am Ende eines Workflows ein, um das Ergebnis zu behalten, um mit Regionen nur bestimmte Teile des Videos zu speichern oder um den Workflow anzuhalten und das Video vor dem Speichern zu prüfen. Er nimmt entweder ein VIDEO oder einen Batch von Frames an.

![Save Video im Modus Standard, wartend in Pause: die Vorschau, ihre Wellenform mit einer Region, FULL | TRIM | MERGE, Outside regions und Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## Quelle {#source}

Verbinden Sie **genau eine** Quelle -- nicht beide und nicht keine (sonst bricht die Ausführung mit einer Meldung ab):

| Eingang | Bedeutung | Wie geschrieben wird |
| --- | --- | --- |
| `video_frames` | Ein IMAGE-Batch: Jedes Bild ist ein Frame. | Wird hier encodiert, mit **fps** (Standard 24) und dem gewählten Videocodec. |
| `video` | Ein VIDEO, zum Beispiel von [Load Video](#doc/nodes/NexusTools_LoadVideo). | Seine Streams bleiben erhalten: **fps** wird nicht verwendet (das VIDEO behält seine eigene Bildrate) und ist ausgeblendet, solange `video` verbunden ist. |

Ein VIDEO wird nach Möglichkeit Stream für Stream kopiert und nur dann re-encodiert, wenn sich Container oder Codec ändern müssen. Die
gewählten Codecs werden mit dem Geschriebenen abgeglichen und nie stillschweigend ausgetauscht:

- **H.264**: immer möglich. Ein VIDEO, das nicht schon H.264 ist, wird nach H.264 re-encodiert.
- **H.265**: nur für eine VIDEO-Datei, die schon H.265 ist und unverändert kopiert wird (gleicher Container, weder getrimmt noch
  beschnitten); sonst bricht die Ausführung ab: Wählen Sie H.264 oder verbinden Sie `video_frames`. Mit [Regionen](#regions), die das
  Video verändern, funktioniert H.265 immer: Das VIDEO wird dann vom Node selbst decodiert und encodiert.

Vom VIDEO bleibt nur der erste Videostream erhalten, dazu höchstens ein Audiostream (siehe [Audio](#audio)).

## Dateiname {#file-name}

Die Datei heißt **prefix**\_**filename**\_**counter**, zum Beispiel `Shot_Take_00001.mp4`. Ein leerer Teil entfällt:
Mit leerem Präfix heißt die Datei `Take_00001.mp4`. Präfix und filename dürfen nicht beide leer sein.

- **prefix** kann einen Unterordner des Ausgabeordners angeben (`clips/Shot`) und Variablen im Stil von `%date:...%` verwenden, wie die
  Speicher-Nodes von ComfyUI selbst.
- **filename** kann ebenfalls Unterordner angeben (`Tina/Take` oder `Tina\Take`): `Tina/Take` speichert `Tina/Take_00001.mp4` im Ausgabeordner, unterhalb des Unterordners aus dem Präfix. Ein fehlender Ordner wird angelegt, und jeder Ordner hat seinen eigenen Zähler. Die Unterordner müssen im Ausgabeordner bleiben: Ein Laufwerk (`C:`), ein `/` oder `\` am Anfang, ein leerer Ordnername, `.` oder `..` oder ein Token in einem Ordnernamen wird abgelehnt. Eine Pause legt ihre Vorschau im selben Unterordner des temporären Ordners ab.
- Akzente, Leerzeichen und andere Unicode-Zeichen bleiben erhalten. Nur Zeichen, die in einem Dateinamen nicht erlaubt sind
  (`< > : " / \ | ? *`), und Steuerzeichen werden durch `_` ersetzt; Leerzeichen am Anfang und Ende sowie Punkte am Ende werden entfernt.

### Tokens {#tokens}

**filename** kann Tokens enthalten, Platzhalter, die beim Speichern der Datei ausgefüllt werden:

| Token | Wert |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | der Zähler, an dieser Stelle eingesetzt |
| `{width}`, `{height}` | Frame-Größe, `1280`, `720` |
| `{fps}` | Bildrate, `24`, `23.976` |
| `{duration}` | Sekunden, `2.5` |
| `{frames}` | Anzahl der Frames |

`Video_{date}_{counter}` ergibt `Video_2026-10-03_00001.mp4`; `{width}x{height}_{fps}fps` ergibt `1280x720_24fps_00001.mp4`.
Ohne `{counter}` wird der Zähler wie bei einem einfachen Namen am Ende angehängt; `{counter}` darf nur einmal vorkommen. Jedes andere
`{word}` bricht die Ausführung mit einer Meldung ab, die die bekannten Tokens auflistet.

### Feld Filename und Eingang filename {#filename-field-and-filename-input}

Im Feld **Filename** des Nodes tippen Sie den filename ein (ein normales Textfeld: Cursor, Markieren, Kopieren und Einfügen).
In Advanced fügt der **filename builder** darunter ein Token an der Cursorposition oder anstelle des markierten Texts ein; **Clear**
leert den filename, **Reset** stellt den Standardnamen wieder her, und **Will save as** zeigt den Namen, den eine Ausführung jetzt
vergeben würde (`{counter}` und die eigenen Werte des Videos bleiben bis zur Ausführung als Tokens stehen).

Der Eingangs-Socket **filename** übernimmt stattdessen einen Text von einem anderen Node. Solange er verbunden ist, ist dieser Text der
filename (Tokens eingeschlossen): Feld und Builder sind deaktiviert, und der eingetippte filename bleibt unverändert erhalten. Trennen
Sie die Verbindung, gilt wieder der eingetippte filename. Ein früher gespeicherter Workflow behält seinen eingetippten filename, und eine
Verbindung, die er zum filename hatte, wandert an diesen Eingang.

## Zähler {#counter}

Der Zähler ist die höchste bereits vergebene Nummer für genau diesen Namen (mit dem Text um `{counter}`) und diese Endung, plus eins.
Lücken werden nicht aufgefüllt: Liegen `file_00001` und `file_00003` im Ordner, heißt die nächste Datei `file_00004`. Eine vorhandene
Datei wird nie überschrieben, auch wenn zwei Ausführungen gleichzeitig enden. MP4- und MKV-Dateien werden getrennt gezählt.

**digits** (Advanced, 1 bis 8, Standard 5) ist die Mindestbreite des Zählers, mit führenden Nullen aufgefüllt: 3 ergibt `Video_001`.
Ein größerer Zähler wird nie abgeschnitten (3 Stellen: `Video_1234`).

## Format {#format}

| Einstellung | Optionen |
| --- | --- |
| **container** | MP4, MKV |
| **video_codec** | H.264 (läuft fast überall), H.265 (kleinere Dateien) |
| **audio_codec** | MP4: AAC, MP3. MKV: AAC, MP3, FLAC, PCM 16-bit, Opus |
| **audio_quality** | 96 bis 320 kbps, für AAC, MP3 und Opus |

MKV ist wie MP4 ein Container: eine Datei, die Videostream und Audiostream gemeinsam enthält. MKV nimmt lediglich mehr Audiocodecs an.
FLAC und PCM sind verlustfrei und haben daher keine Qualitätseinstellung. Opus unterstützt 8, 12, 16, 24 oder 48 kHz: Eine andere Samplerate wird mit der nächsthöheren gespeichert (über 48 kHz: 48 kHz). MP3 über 48 kHz
wird mit 48 kHz geschrieben.

Nur diese Kombinationen werden angeboten. Eine Option, die der Container nicht annimmt, wird nie durch eine andere ersetzt: Der Node
bricht mit einer Meldung ab, die sagt, was zu ändern ist.

## Audio {#audio}

**Audio Off**: Die Datei hat keinen Audiostream, gleich was verbunden ist (das eigene Audio eines VIDEO wird entfernt). Die Audio-Optionen sind ausgeblendet.

**Audio On** hängt von der Quelle ab:

| Quelle | `audio` verbunden | `audio` nicht verbunden |
| --- | --- | --- |
| `video_frames` | Das Audio wird mit **audio_codec** und **audio_quality** encodiert und am Ende des Videos abgeschnitten. | Die Ausführung bricht ab: Verbinden Sie ein AUDIO oder stellen Sie Audio Off ein. |
| `video` | Das verbundene Audio **ersetzt** das eigene Audio des VIDEO, encodiert wie bei `video_frames` und am Ende des Videos abgeschnitten. | Der erste eigene Audiostream des VIDEO wird unverändert **kopiert**, bis zum Ende des Videos und mit seiner eigenen Bitrate. Er muss bereits im gewählten **audio_codec** vorliegen; andernfalls nennt die Ausführung seinen Codec: Wählen Sie diesen Codec, verbinden Sie ein AUDIO oder stellen Sie Audio Off ein. Ein VIDEO ohne Audio bricht die Ausführung ab: Stellen Sie Audio Off ein. Muss das VIDEO selbst re-encodiert werden, wird sein Audio zu AAC. |

**trim_to_audio** und **audio_fade_ms** bleiben für ältere Workflows erhalten: Sie erscheinen (in Advanced) nur, solange sie gesetzt sind.

- **trim_to_audio** kürzt das Video auf die Länge des Audios, wenn das Audio kürzer ist. Dafür ist `video_frames` nötig: Mit einem VIDEO
  bricht die Ausführung ab (ein VIDEO wird vollständig gespeichert).
- **audio_fade_ms** blendet das Ende des Audios aus. Dafür ist ein verbundenes AUDIO nötig: Das kopierte Audio eines VIDEO lässt sich
  nicht ausblenden, und die Ausführung bricht ab, solange der Wert über 0 liegt.

## Regionen {#regions}

Regionen ziehen Sie auf der Wellenform unter dem Player auf, wie bei [Load Video](#doc/nodes/NexusTools_LoadVideo#regions); sie
bestimmen, was die Datei behält. Sie liegen auf dem letzten Ergebnis: Wellenform und Player zeigen dann das Video **vor** den Regionen
(wurde dieses Ergebnis geschnitten, spielt der Node eine ungeschnittene Kopie ab, die die Ausführung in den temporären Ordner geschrieben
hat), damit die Regionen dort bleiben, wo Sie sie aufgezogen haben.

| Auf der Wellenform | Wirkung |
| --- | --- |
| Auf einer leeren Fläche ziehen | Zieht eine Region auf. Legen Sie so viele an, wie Sie brauchen. |
| An einem Rand / in der Mitte ziehen | Ändert die Länge / verschiebt die Region. Bei gestoppter Wiedergabe rastet ein Rand, den Sie in die Nähe des Abspielkopfs ziehen, am Anfang des angezeigten Frames ein. |
| **Delete** / **Backspace** (nach einem Mausdruck auf eine Region) | Entfernt diese Region. |
| Mausdruck auf eine Region | Wählt sie aus: Ihre beiden Griffe werden karminrot. |
| **Start** / **End** (unter den Schaltflächen, eine Region ausgewählt) | Ihre Ränder, angezeigt als **0:03.719** (Minuten:Sekunden): Tippen Sie **1:05.250** oder Sekunden (**65.25**) ein und drücken Sie **Enter** (auch das Verlassen des Felds übernimmt den Wert); **Escape** stellt den alten Wert wieder her. **↑** / **↓** oder das Mausrad über dem aktiven Feld ändern die Ziffer rechts vom Cursor schrittweise (1 s, danach 100, 10 oder 1 ms). Ein Wert über eine Nachbarregion oder das Ende hinaus wird dort begrenzt (gelber Rahmen); ein Start hinter dem eigenen End oder ein End vor dem eigenen Start wird abgelehnt (roter Rahmen). |
| **Reset** (der Radiergummi) | Entfernt alle Regionen. |
| Klick | In einer Region: spielt ab ihr ab (während der Wiedergabe: springt dorthin; in der gerade laufenden Region: hält an). Anderswo: Wiedergabe / Pause. |
| **Loop** (neben Play) | FULL: die ausgewählte Region, sonst das gesamte Video. TRIM / MERGE: das gesamte Ergebnis; ein Doppelklick auf eine Region wiederholt nur diese, ein Klick kehrt zum gesamten Ergebnis zurück. |
| Das Dreieck des Abspielkopfs ziehen | Bewegt sich durch das Video. Sie können die Zeit auch in das Feld **▼ 0:00.000** eintippen oder sie mit **↑** / **↓** oder dem Mausrad schrittweise ändern. |

Jede Bearbeitung ist ein Undo-Schritt; die Regionen werden mit dem Workflow gespeichert. **FULL | TRIM | MERGE** unter der Wellenform
funktioniert wie bei Load Video:

| Modus | Die Datei |
| --- | --- |
| **FULL** | Das ganze Video. Außerhalb der Regionen entscheidet die Zeile **Outside regions**: **Video** Black oder Keep, **Audio** Mute oder Keep. |
| **TRIM** | Vom Anfang der ersten Region bis zum Ende der letzten; schwarze Frames und Stille zwischen den Regionen. |
| **MERGE** | Die Regionen direkt hintereinander: kein schwarzer Frame, keine Stille, kein doppelter Frame an den Übergängen. |

Die vier Kombinationen in FULL: **Black + Mute** (außerhalb der Regionen schwarz und stumm), **Keep + Mute** (das Bild läuft weiter, der
Ton bricht ab), **Black + Keep** (schwarzes Bild, der Ton läuft weiter), **Keep + Keep** (das Originalvideo: zum Vergleichen, die
Regionen bleiben). Die Zeile Outside regions erscheint in FULL, solange es eine Region gibt; sonst bleiben ihre Werte erhalten.

- **Keine Region** (und FULL Keep + Keep): Die Datei ist dieselbe, die Save Video schon immer erzeugt hat; nichts wird geschnitten.
- Regionen, die sich berühren oder überlappen, werden zusammengefügt. Gibt es Regionen, aber keine enthält einen Frame, bricht die
  Ausführung mit einer Meldung ab: Ziehen Sie die Regionen neu auf oder entfernen Sie sie.
- Jede Region wird mit der Rundung von Load Video auf ganze Frames gebracht. In MERGE beginnt der Ton jeder Region genau an ihrem ersten
  Frame, sodass Ton und Bild an jedem Übergang synchron bleiben, gleich bei welcher Bildrate.
- **audio_fade_ms** blendet das Ende des Audios der Datei einmal aus, nach den Regionen (ohne Regionen wirkt es wie bisher).
- Der Player zeigt, was die Datei enthalten wird: Außerhalb der Regionen wird das Bild schwarz (FULL mit Video Black, TRIM, und MERGE, wo diese Teile gar nicht in der Datei sind) und der Ton stumm (FULL mit Audio Mute, TRIM); Play umfasst in FULL das ganze Video und in TRIM die Spanne der Regionen, MERGE springt über die Lücken. Innerhalb der Regionen sehen Sie das Bild der Quelle.
- Die Regionen gelten bei der nächsten Ausführung mit **Pass** und für eine wartende Vorschau, sobald Sie **Save** drücken (siehe unten).
  Eine Ausführung mit **Pause** erzeugt immer die Vorschau des ganzen Videos und beginnt sie ohne Regionen: Ziehen Sie die Regionen auf
  dieser Vorschau auf (der Modus und die Optionen von Outside regions bleiben).
- In TRIM und MERGE setzt das Aufziehen, Verschieben oder Längenändern einer Region den Abspielkopf (und das Bild) an den Anfang dieser Region; löschen Sie die Region unter dem Abspielkopf, springt er auf eine verbleibende Region. In FULL bleibt der Abspielkopf, wo er ist.
- Ein VIDEO mit Regionen wird einmal mit den Codecs des Nodes decodiert und encodiert; sein eigenes Audio wird mit **audio_codec**
  encodiert (beim Kopieren ließe es sich nicht schneiden). Zur Qualität: Ein VIDEO ist bereits komprimiert -- die Datei ist eine weitere
  Encodierung davon, wie bei jedem Re-Encoding.

## Pause und Pass {#pause-and-pass}

Pause funktioniert nur im Haupt-Workflow: Ein Save Video im Modus Pause innerhalb eines Subgraphs wird abgelehnt, sobald der Workflow in
die Warteschlange gestellt wird.

**Pause | Pass**, direkt nach filename (in Advanced nach dem filename builder), legt fest, was eine Ausführung mit dem Video macht,
wie Pause | Pass bei Speaker Diarization:

- **Pass** speichert das Video sofort im Ausgabeordner von ComfyUI, und der Workflow läuft weiter. Jede Ausführung erzeugt eine neue Datei.
- **Pause** erzeugt das Video einmal im temporären Ordner von ComfyUI, als Vorschau zur Prüfung im Player. Die Nodes nach Save Video
  laufen noch nicht, und eine Benachrichtigung meldet, dass der Node wartet (Einstellung **Notifications** des Nodes: Global oder eigene).
- **Save** (die blaue Schaltfläche in der Schaltflächenzeile: `[Open] [Save] [Download] [Fullscreen]`) erscheint, solange eine Vorschau wartet. Sie speichert genau diese
  Vorschau unverändert im Ausgabeordner (ohne erneutes Encodieren), benannt mit prefix, filename und der nächsten Zählernummer, so wie
  Pass sie benennen würde; danach setzt der Workflow fort: Die Nodes nach Save Video laufen, und seine Ausgänge verweisen auf die
  gespeicherte Datei. Pass und Save benachrichtigen nie.
- Solange die Vorschau wartet, dürfen sich auch die **Regionen**, der Modus und die Optionen von Outside regions ändern: Save übernimmt sie
  so, wie sie beim Klick sind. Ändern sie nichts an der Vorschau, kopiert Save sie unverändert (Bit für Bit, auch unter neuem Namen).
  Ändern sie etwas, erzeugt Save die Datei einmal neu, und zwar aus der **Quelle, die die Pause aufbewahrt hat** -- nie aus der
  komprimierten Vorschau:
  - `video_frames`: eine verlustfreie Kopie der Frames, die neben der Vorschau im temporären Ordner von ComfyUI angelegt wird, während die
    Ausführung die Vorschau erzeugt. Sie belegt Speicherplatz -- etwa 0,75 bis 2,5 MB pro 1080p-Frame, also 1 bis 4 GB pro Minute bei
    24 fps -- und kostet die Ausführung etwas mehr Zeit. Fehlt im temporären Ordner der Platz (oder läuft er voll), wird die Vorschau
    trotzdem erzeugt, nur ohne diese Kopie: Save behält die Vorschau dann unverändert und lehnt geänderte Regionen mit einer Meldung ab
    (führen Sie den Workflow stattdessen erneut aus).
  - `video`: das VIDEO selbst, so wie die Ausführung es geschrieben hat (mit seinen eigenen Streams, wenn sie kopiert werden konnten):
    Save encodiert einmal daraus.
  - Die Kopie wird gelöscht, sobald die Vorschau gespeichert ist, und auch dann, wenn eine neuere Ausführung des Nodes oder das Löschen
    des Nodes die Vorschau verwirft. Schlägt ein Save fehl, bleibt die Kopie erhalten, damit Sie Save erneut versuchen können. Was übrig
    bleibt, wird beim Neustart von ComfyUI gelöscht (wie der temporäre Ordner).
- Solange die Vorschau wartet, können sich **prefix**, **filename** und **digits** noch ändern: Save benennt die Datei so, wie sie beim
  Klick eingestellt sind, mit denselben Regeln, Tokens und demselben Zähler wie eine Ausführung -- `{date}` / `{time}` stehen dann für den
  Zeitpunkt des Save, die übrigen Tokens für die Werte des Videos. Ein Teil, der über eine Verbindung kommt (der Socket `filename`, ein
  verbundenes Präfix), behält den Wert, den die angehaltene Ausführung empfangen hat: Der Node, mit dem er verbunden ist, läuft nicht
  erneut. Bleibt alles unverändert, erhält die Datei den Namen, den die Ausführung ihr gegeben hat. Container, Codecs, Qualität und
  Audio-Einstellungen bleiben die der angehaltenen Ausführung: Sie gelten erst für die nächste Ausführung.
- **Open** und **Download** zeigen oder kopieren nur das Video: Sie speichern die Vorschau nicht, und der Workflow wartet weiter bis zum
  Save.
- Um stattdessen das Video zu ändern, bearbeiten Sie den Workflow und führen ihn erneut aus: Die neue Vorschau ersetzt die wartende.
- Eine Vorschau wartet nur, solange ComfyUI und die Seite geöffnet bleiben: Der temporäre Ordner wird beim Neustart von ComfyUI geleert,
  und auf einer neu geladenen Seite wartet nichts mehr.
- Braucht ein Node nach Save Video Daten von davor (zum Beispiel dasselbe Audio aus einem Load Audio), kann Save ihn ohne den Workflow
  nicht ausführen und meldet das: Führen Sie den Workflow erneut mit Pass aus.

Workflows behalten ihre Einstellung: Pass wird als `save` und Pause als `preview` in `save_mode` des Nodes gespeichert.

## Player {#player}

Der Player zeigt die letzte Datei, die der Node gespeichert hat; vor der ersten Ausführung ist er ein leerer Rahmen. Unter dem Bild:

- **Play / Pause**, **Loop**, **Sound** (schaltet nur den Player stumm, nie die gespeicherte Datei), die Zeit des Abspielkopfs und **Fullscreen**.
- Die **Wellenform** des Video-Audios (vor den [Regionen](#regions)) dient als Timeline -- die Wellenform von Load Audio, 90 px hoch, in
  der globalen Waveform Color (*Settings > NexusTools > Load Audio > Waveform Color*). Ein Klick in eine Region spielt ab ihr ab;
  anderswo startet oder stoppt er die Wiedergabe (erst eine Fünftelsekunde später, damit ein Doppelklick nicht zusätzlich als einfacher
  Klick zählt); ziehen Sie das Dreieck des Abspielkopfs, um ihn zu verschieben und im Video zu springen. Während Sie ziehen, folgt das
  Bild, und bei eingeschaltetem Sound erklingen kurze Ausschnitte des Audios; lassen Sie los, läuft das Video nur dann weiter, wenn es
  vorher lief. Mit Audio Off ist die Timeline eine flache Linie mit **No audio**.
- **Open** (das Ordnersymbol) öffnet die Datei im Standard-Videoplayer des Computers, auf dem ComfyUI läuft.
- **Download** (das Pfeilsymbol) speichert eine Kopie. Wo der Browser es anbietet, wählen Sie in einem Dialog „Speichern unter" Ordner
  und Namen, und vor dem Ersetzen einer Datei wird nachgefragt; sonst lädt der Browser die Datei in seinen Download-Ordner herunter.

Manche Browser können nicht jede Datei abspielen (zum Beispiel H.265 oder MKV): Der Player weist darauf hin, und Open und Download
funktionieren trotzdem.

## Standard und Advanced {#standard-and-advanced}

Die Schaltflächen **Standard** / **Advanced**, übereinander rechts neben den Zeilen Start / End und Outside regions, wechseln zwischen beiden Ansichten; der aktive Modus leuchtet.

- **Standard**: fps (ausgeblendet, solange `video` verbunden ist), prefix, das Feld Filename, Pause | Pass und die Ausgänge video, audio,
  video_frames, filename.
- **Advanced**: zusätzlich container, video_codec, Audio, audio_codec, audio_quality (die Audio-Zeilen bei Audio On), digits, der
  filename builder und die Ausgänge filename_ext, duration, fps, width, height, frame_count, source_video.

Die Ausgänge behalten in beiden Ansichten ihre Nummern (siehe Tabelle unten): Standard blendet nur einige aus.

Ein verbundener Socket wird nie ausgeblendet: Der Node bleibt in Advanced, solange einer seiner Advanced-Sockets verbunden ist.

![Save Video im Modus Advanced: der filename builder, Container, Codecs, Audio, digits und alle Ausgänge](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## Einstellungen {#settings}

Mit der Schaltfläche ⚙ stellen Sie diesen Node an einer Stelle ein, und **Save as default** macht diese Einstellungen zum
Ausgangszustand jedes neuen Save Video:

- **File name**: Prefix, Filename, Digits.
- **Workflow**: Behavior, Pause oder Pass.
- **Format**: Container, Video codec.
- **Audio**: Audio On / Off, Audio codec, Audio quality (die Zeilen für Codec und Qualität verschwinden bei Audio Off; ihre Werte bleiben).
- **Metadata**: **Embed Workflow** (standardmäßig an) speichert diesen Workflow in jeder gespeicherten Datei: Ziehen Sie eine MP4 auf
  ComfyUI, um den Workflow wieder zu öffnen (ist unter Drag & Drop ein NexusTools-Loader für Video eingestellt, halten Sie dabei Ctrl
  gedrückt). Auch eine MKV enthält ihn, ComfyUI öffnet aber keine MKV-Dateien. Eine Vorschau enthält ihn nie: Erst ihr Save bettet den
  Workflow ein, so wie er beim Klick ist. Aus: kein Workflow in der Datei.
- **Notifications**: Global (die NexusTools-Einstellungen) oder Custom, die eigenen Einstellungen dieses Nodes, wie beim Speaker:
  **Beep** (mit seinem Klang) oder **Beep Visual** (mit seinem Effekt und seiner Farbe), immer nur eines davon, oder keines.
- **Node**: View, Standard oder Advanced.

**Save** wendet sie auf diesen Node an; **Reset** zeigt Ihre gespeicherten Standardwerte, **Factory reset** die Werkseinstellungen
(Pass, Standard). Nichts ändert sich, bis Sie speichern. Die Benachrichtigungen gehören nicht zu den Standardwerten: Ein neuer Node,
Reset und Factory reset verwenden Global.

![Das Einstellungsfenster von Save Video: File name, Workflow, Format, Audio, Metadata, Notifications und Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## Ausgänge {#outputs}

| # | Ausgang | Typ | Wert |
| --- | --- | --- | --- |
| 0 | video | VIDEO | Die gespeicherte Datei |
| 1 | audio | AUDIO | Das Audio in der Datei (verbundenes Audio: mit Fade-Out und am Ende des Videos abgeschnitten; kopiertes Audio eines VIDEO: bis zum Ende des Videos; mit Regionen: so, wie die Regionen es ergeben haben); nichts bei Audio Off |
| 2 | video_frames | IMAGE | Die verbundenen `video_frames`, unverändert weitergegeben |
| 3 | filename | STRING | Der Dateiname ohne Endung |
| 4 | filename_ext | STRING | Der Dateiname mit Endung |
| 5 | duration | FLOAT | Videodauer in Sekunden |
| 6 | fps | FLOAT | Bildrate |
| 7 | width | INT | Frame-Breite |
| 8 | height | INT | Frame-Höhe |
| 9 | frame_count | INT | Anzahl der Frames |
| 10 | source_video | VIDEO | Das verbundene `video`, unverändert weitergegeben |

`video_frames` und `source_video` geben die Quelle genau so weiter, wie sie hereinkam: dieselben Frames oder dasselbe VIDEO, nie kopiert,
decodiert, konvertiert oder geschnitten (`trim_to_audio` kürzt nur die gespeicherte Datei; `frame_count` kann dann kleiner sein als die
Zahl der weitergegebenen Frames). Nur der Ausgang der verbundenen Quelle liefert etwas; der andere ist nicht verfügbar. Nach dem Save
einer angehaltenen Vorschau (Continue) sind beide nicht verfügbar: Die Quelle ist nicht mehr da. Ein nicht verfügbarer Ausgang bewirkt
nichts, solange er nicht verbunden ist; ist er verbunden, stoppt er nur die Nodes, die ihn lesen, mit einer Meldung, die den Grund nennt
(führen Sie den Workflow erneut mit Pass aus, um ihn zu nutzen). `video` (0) ist immer die gespeicherte Datei.

Seit V175 folgen die Ausgänge der Reihenfolge der Eingänge (video, audio, video_frames, filename, dann die übrigen): Ein vorher gespeicherter Workflow behält jede Verbindung am selben Ausgang.

## Ältere Workflows {#older-workflows}

Ein Workflow, der mit einem früheren Save Video gespeichert wurde, lädt unverändert: Sein **filename_prefix** wird zu **prefix**
(gegebenenfalls samt Verbindung), filename ist leer, und der Node erzeugt weiterhin MP4-/H.264-Dateien mit AAC-Audio in 128 kbps,
benannt wie bisher. Audio ist On, wenn sein Audio-Eingang verbunden war, sonst Off.
