# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

Speichert Frames der **Originalquelle** eines Videos als PNG-Dateien: den ersten oder letzten Frame, den Frame am Abspielkopf, einen Bereich oder alle, aus dem ganzen Video oder aus den in [Load Video](#doc/nodes/NexusTools_LoadVideo) aufgezogenen Regionen.

So erhalten Sie Standbilder in voller Qualität: ein Bild zum Retuschieren, ein Vorschaubild (Thumbnail) oder ein Last-Frame-Bild für den [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Die Schaltfläche **Extract** startet den Export sofort, ohne Queue Prompt, und die Frames werden einzeln decodiert; so braucht selbst ein langer Export wenig Arbeitsspeicher. Der Node hat **keinen Ausgang** (kein IMAGE, kein Batch von Frames im Speicher) und tut nichts, wenn ein Workflow läuft.

![Video Frame Extractor im Tab Regions: zwei Regionen, ihre Optionen und Vorschauen und Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## Verbindungen {#connections}

| Socket | Bedeutung |
| --- | --- |
| `video` | Der Ausgang `video` von Load Video. |
| `video_frames` | Der Ausgang `video_frames` von Load Video. |
| `region_plan` | Der Ausgang `region_plan` von Load Video. Wird für den Tab **Regions** benötigt. |

Die Sockets teilen dem Node nur mit, **welchem Load Video er folgen soll**: Durch sie läuft kein Frame, und `generate_video_frames` wird
nicht benötigt. Für den Tab **Video** genügt ein Socket; der Tab **Regions** braucht `region_plan`. Alle verbundenen Sockets müssen vom
selben Load Video stammen, sonst bleibt Extract deaktiviert, und die Zeile daneben nennt die zu korrigierenden Sockets.

Der Node folgt diesem Load Video **live**, ohne Ausführung: seiner Datei, seiner Bildrate, seinem Abspielkopf und seinen Regionen. Die Zeile
unter Destination zeigt die Datei, ihre Frame-Anzahl, ihre Bildrate und ihre Dauer. Wenn Sie die Datei wechseln, den Abspielkopf bewegen
oder eine Region aufziehen, aktualisiert sich der Node sofort, und in Load Video wird nie etwas zurückgeschrieben.

## Tab Video {#video-tab}

Exportiert aus der **gesamten Quelldatei**, wobei Frame 1 ihr erster Frame ist. Es ist keine Region nötig. **FULL**, **TRIM**, **MERGE**,
**Video Black**, `force_fps`, `max_frames`, `skip_first_frames`, Skalierung und Spiegelungen werden alle ignoriert: Jedes PNG ist der
Frame, wie er in der Datei vorliegt, in der eigenen Größe der Datei.

## Tab Regions {#regions-tab}

Zeigt einen umrahmten Abschnitt pro in Load Video aufgezogener Region, in zeitlicher Reihenfolge: **Region 1**, **Region 2**..., jeweils
mit den Quell-Frames und der Länge der Region. Regionen, die sich berühren, zählen als eine, wie in Load Video. Wie der Tab Video liest
dieser Tab die Frames der Originalquelle: FULL, TRIM, MERGE und Video Black ändern hier nichts.

Jede Region hat ihre **eigenen** Optionen (auch Range) und Vorschauen, ihre eigene Schaltfläche Extract und ihren eigenen Exportverlauf,
und jedes Extract exportiert nur diese Region.

**Range** zählt innerhalb der Region, während **Dateinamen und Bildunterschriften immer den Quell-Frame angeben**. Für eine Region, die
die Quell-Frames 57 bis 92 umfasst (36 Frames):

| Range-Feld | Quell-Frame | Datei |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### Wenn sich eine Region ändert {#when-a-region-changes}

| In Load Video | In diesem Node |
| --- | --- |
| Eine Region wird verschoben oder in ihrer Länge geändert | Sie behält ihre Optionen. First, Last und Range zeigen dann auf andere Quell-Frames, die Vorschauen folgen, und der Ordner des nächsten Exports trägt die neuen Frame-Nummern im Namen. |
| Eine Region rückt vor oder hinter eine andere | Die Regionen werden in zeitlicher Reihenfolge neu nummeriert; die Optionen bleiben bei ihrer Region. Die nächsten Ordner und Dateien verwenden die neue Nummer. |
| Eine Region wird kürzer als der Wert Start Frame der Option Range | Range ergibt für diese Region nichts; die Zeile neben Extract weist darauf hin, wenn keine andere Option einen Frame benennt. |
| Eine Region wird aufgezogen | Sie beginnt ohne aktivierte Option. |
| Eine Region wird entfernt | Ihr Abschnitt verschwindet; die anderen Regionen behalten ihre Optionen. Undo bringt sie mit ihrer Auswahl zurück. |

Ein laufender Export und bereits geschriebene Dateien sind nie betroffen: Ein Export verwendet das, was der Node beim Klick auf Extract
angezeigt hat.

## Extraktionsoptionen {#extraction-options}

Aktivieren Sie eine beliebige Kombination von Optionen; zusammen ergeben sie einen Export.

| Option | Was exportiert wird | Beispiel |
| --- | --- | --- |
| **First Frame** | Der erste Frame des Videos oder der Region. | Der saubere Anfang einer Einstellung, als Startbild. |
| **Last Frame** | Der letzte Frame des Videos oder der Region. | Das Ende eines Clips, um von dort aus fortzusetzen. |
| **All Frames** | Jeder Frame des Videos oder der Region. | Eine Region mit 36 Frames ergibt 36 PNG-Dateien. |
| **Range** | Die Frames von **Start Frame** bis **End Frame**, beide eingeschlossen. | Start Frame 10 und End Frame 12 ergeben 3 PNG-Dateien. |
| **Playhead** | Der Frame am Abspielkopf von Load Video beim Klick auf Extract. | Halten Sie genau beim gewünschten Bild an und klicken Sie dann auf Extract. |

In den Range-Feldern ändern **↑** / **↓** oder das Mausrad (solange das Feld den Fokus hat) den Wert um einen Frame, **Shift** mit einer
Pfeiltaste um zehn; eine eingetippte Zahl gilt bei **Enter** oder beim Verlassen des Felds. Die Werte bleiben zwischen 1 und der
Frame-Anzahl, und End Frame liegt nie vor Start Frame.

**Playhead im Tab Regions**: Die Option exportiert nur bei einer Region einen Frame, die den aktuellen Quell-Frame des Abspielkopfs
enthält. Bei jeder anderen Region meldet der Abschnitt **Playhead (frame N) is outside this region**, und ihre anderen Optionen
exportieren weiterhin.

Ein Frame, den zwei Optionen wählen, ergibt zwei Dateien, eine pro Option, und wird einmal decodiert.

## Vorschauen {#previews}

**First**, **Last**, **Start** und **End** von Range sowie **Playhead** zeigen jeweils ein Vorschaubild mit seiner Quell-Frame-Nummer, zum
Beispiel `Start · 59`. **All Frames** zeigt kein Vorschaubild, nur seine Frame-Anzahl.

Vorschaubilder liegen in 16:9-Feldern von 160 × 90 px; ein Video mit anderem Format behält seine Proportionen, mit Balken ringsum. Bei
der Breite eines neuen Nodes von 720 px passen vier in eine Reihe; das fünfte rückt in die nächste Reihe, sofern Sie den Node nicht breiter
ziehen. Ein schmaler gespeicherter Node behält seine Breite und bricht früher um.

Vorschauen beeinflussen den Export nie: Jedes PNG wird aus der Quelle in voller Größe geschrieben.

## Destination {#destination}

**Destination** steht oben im Node und gehört zu diesem Node. Ist das Feld leer, verwendet der Node die Einstellung **Default Output
Directory**, die ausgegraut im Feld angezeigt wird und deren Werkswert `Output` ist. Die Zeile neben Extract zeigt, wohin der nächste
Export geht.

| Ihre Eingabe | Wohin es geht |
| --- | --- |
| `Output` | Der Ausgabeordner (output) von ComfyUI selbst. |
| `Output/Frames` oder `Frames` | Der Ordner `Frames` darin, bei Bedarf angelegt. |
| `D:/Frames` | Dieser Ordner. Ein vollständiger Pfad wird nur von dem Computer aus akzeptiert, auf dem ComfyUI läuft. |
| `\\server\share\frames` | Dieser Netzwerkordner (UNC), unter derselben Bedingung, sofern Windows ihn erreichen kann. |

**Browse…** öffnet den Ordnerdialog von Windows **auf dem Computer, auf dem ComfyUI läuft**, nicht auf dem Computer, der den Browser
anzeigt, und zwar beim aktuellen Ziel. Ein Ordner innerhalb des Ausgabeordners (output) von ComfyUI wird als `Output/...` eingetragen, jeder andere als
vollständiger Pfad. Das Schließen des Dialogs ändert nichts. Liegt er hinter einem anderen Fenster verborgen, klicken Sie erneut auf
**Browse…**: Er kommt in den Vordergrund.

### Ordner und Dateinamen {#folders-and-file-names}

Jeder Export legt im Ziel **seinen eigenen neuen Ordner** an. Jeder Dateiname beginnt mit dem Namen des Videos, gefolgt von der Region,
falls vorhanden, der Option und dem Quell-Frame:

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` ist der Name der Datei in Load Video, ohne ihre Erweiterung. Akzente und Leerzeichen bleiben erhalten; nur Zeichen, die
  Windows ablehnt, werden zu `_`.
- `VIDEO` ist der Tab Video. `REGION_01_0057-0092` ist Region 1 mit ihrem ersten und letzten Quell-Frame.
- `R01` ist die Nummer der Region; die Optionen sind `first`, `last`, `all`, `range` und `playhead`.
- Frame-Nummern beginnen bei 1 und haben mindestens vier Stellen, bei einem Video ab 10.000 Frames mehr.

**Erneutes Extrahieren überschreibt nie etwas**: Der letzte Zähler im Ordnernamen ist der höchste vorhandene plus 1, den eines
unvollständigen Exports eingeschlossen, und eine Lücke wird nie gefüllt. Wenn Sie den Ordner mit dem höchsten Zähler löschen, wird seine
Nummer wieder frei.

## Fortschritt, Verlauf und Cancel {#progress-history-and-cancel}

Ein laufender Export zeigt seinen Fortschritt unter seiner Schaltfläche Extract, zum Beispiel **Exporting 12 / 100 PNG**, mit dem Ordner,
einem Fortschrittsbalken und **Cancel**. Mehrere Exporte können gleichzeitig laufen, und Sie können weiterarbeiten: Die Vorschauen bleiben live, und
nichts, was Sie ändern, wirkt sich auf einen laufenden Export aus. Jedes Extract listet seine letzten drei Exporte auf. Dieser Verlauf
gehört zur geöffneten Seite: Ein Neuladen löscht ihn, ohne einen bereits laufenden Export zu stoppen.

**Cancel** stoppt diesen Export; die Abbruchschaltflächen der Warteschlange von ComfyUI tun das nicht. Die bereits geschriebenen PNG-Dateien bleiben
erhalten, und der Ordner erhält `_incomplete` am Ende seines Namens, zum Beispiel `RG_00005_VIDEO_0003_incomplete`. Wurde nichts
geschrieben, wird der Ordner entfernt. Ein fehlgeschlagener Export, zum Beispiel bei voller Festplatte, wird genauso behandelt und zeigt
seinen Fehler an.

### Lange Videos {#long-videos}

- Der Arbeitsspeicher bleibt ungefähr konstant, unabhängig von der Länge des Exports: Frames werden einzeln decodiert und geschrieben.
- **Der Speicherplatz wird nicht im Voraus geprüft.** PNG ist verlustfrei, und seine Größe hängt von der Auflösung und vom Bild ab;
  probieren Sie daher zuerst die Option Range aus, um die Größe pro Frame abzuschätzen.
- **All Frames** ergibt eine Datei pro Frame: Eine Stunde bei 30 fps sind 108.000 PNG-Dateien in einem Ordner. Manche Anwendungen werden beim
  Öffnen eines solchen Ordners langsam.

## Einstellungen {#settings}

Das **⚙** des Nodes öffnet das Fenster **Video Frame Extractor Settings** mit einem Entwurf des Felds Destination und der
[Vorschaufarben](#preview-colors) dieses Nodes. Gespeichert wird erst, wenn Sie speichern; die Farben erscheinen am Node, während Sie sie ändern.

| Bedienelement | Was es tut |
| --- | --- |
| **Browse…** | Setzt den gewählten Ordner in den Entwurf, ohne ihn zu speichern. |
| **Reset** | Leert das Feld Destination des Entwurfs (nach dem Speichern folgt der Node wieder der Einstellung Default Output Directory) und setzt die Farben hinein, mit denen neue Nodes beginnen. |
| **Factory reset** | Setzt `Output` und die Werksfarben in den Entwurf. Sonst ändert sich nichts. |
| **Save** | Schreibt den Entwurf in **diesen Node** (Destination und Farben), als ein Undo-Schritt. |
| **Save as default** | Tut dasselbe und macht dann die Farben des Entwurfs zu denen, mit denen jeder **neue** Node beginnt, und sein Feld Destination zum **Default Output Directory**. Ein leeres Feld Destination lässt diesen Standard unverändert. |
| **×**, **Escape**, ein Klick oder das Mausrad außerhalb | Schließt das Fenster; der Entwurf geht verloren und der Node zeigt wieder seine eigenen Farben. |

Die Einstellung Default Output Directory befindet sich auch unter *Settings > NexusTools > Video Frame Extractor*. Eine Änderung wirkt
sich sofort auf jeden Node mit **leerem** Feld Destination aus. Ein an einem Node gesetztes Feld Destination wird **nie überschrieben**,
auch nicht der Wert, den **Save as default** gerade in den aktuellen Node geschrieben hat: Dieser Node behält ihn, auch wenn sich der
Standard später ändert.

## Vorschaufarben {#preview-colors}

Fünf Farben im Abschnitt **Preview Colors** des Einstellungsfensters (⚙) des Nodes färben die Beschriftungen der Optionen und die Bildunterschriften der
Vorschaubilder, nie die Bilder selbst:

| Farbe | Standard | Was sie färbt |
| --- | --- | --- |
| **First Frame** | `3fcfae` | Beschriftung und Bildunterschrift der Option First Frame. |
| **Last Frame** | `f2a541` | Beschriftung und Bildunterschrift der Option Last Frame. |
| **Playhead** | `62c9f2` | Beschriftung und Bildunterschrift der Option Playhead. |
| **Range Start** | `b9a3f5` | Beschriftung der Option Range und ihre Bildunterschrift Start. |
| **Range End** | `b9a3f5` | Bildunterschrift End der Option Range. |

Jeder Node hat seine eigenen Farben. Ein neuer Node beginnt mit den Farben, die **Save as default** gespeichert hat und die *Export node defaults*
und *Import node defaults* (*Settings > NexusTools > Node Defaults*) mitnehmen; sie zu ändern ändert nie einen bestehenden Node. Ein Node, der
gespeichert wurde, bevor diese Farben in sein Einstellungsfenster wanderten, behält die Farben, mit denen er angezeigt wurde.

![Das Fenster Video Frame Extractor Settings: Destination und Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## Beispiele {#examples}

**Ein Frame eines Videos**: Verbinden Sie `video` von Load Video, bewegen Sie den Abspielkopf von Load Video zum gewünschten Bild,
aktivieren Sie **Playhead** im Tab Video und klicken Sie auf **Extract**.

**Anfang und Ende einer Region**: Ziehen Sie die Region in Load Video auf und verbinden Sie `region_plan`. Aktivieren Sie im Tab **Regions**
im Abschnitt dieser Region **First Frame** und **Last Frame**, und klicken Sie dann auf die Schaltfläche **Extract** dieses Abschnitts.

**Ein Frame-Bereich aus einer Region**: Aktivieren Sie im Abschnitt dieser Region **Range** und legen Sie dann Start Frame und End Frame
fest, gezählt vom Anfang der Region. Die Vorschaubilder und die Dateinamen zeigen die Quell-Frames.

**Alle Frames eines Videos**: Aktivieren Sie **All Frames** im Tab Video, stellen Sie sicher, dass die Festplatte des Ziels genug Platz
hat, und klicken Sie auf **Extract**.

**Ein außerhalb von ComfyUI bearbeiteter Frame**: Extrahieren Sie ihn, bearbeiten Sie das PNG in Ihrem Bildbearbeitungsprogramm und laden
Sie es dann mit dem ComfyUI-Node Load Image. Verbinden Sie diesen Node zum Beispiel mit dem Socket **First Frame** oder **Last Frame**
einer Region in [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) und wählen Sie **External**.

## Einschränkungen und Fehlerbehebung {#limitations-and-troubleshooting}

- Das Video muss im Eingabeordner (input) von ComfyUI liegen, so wie Load Video es verwendet. Videodateien mit variabler Bildrate werden
  unterstützt; ihre Frames werden anhand ihrer Zeitstempel gefunden.
- **Browse…** gibt es nur unter Windows. Von einem anderen Computer aus wird es abgelehnt, ebenso wenn ComfyUI als Windows-Dienst läuft.
  Tippen Sie den Ordner stattdessen in Destination ein.
- Von einem anderen Computer aus kann Destination nur innerhalb des Ausgabeordners (output) von ComfyUI liegen.
- Wird ComfyUI selbst während eines Exports geschlossen, behält der Ordner die bereits geschriebenen PNG-Dateien, ohne `_incomplete` im Namen.

| Meldung | Was zu tun ist |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | Verbinden Sie einen Socket mit Load Video. |
| **The Load Video shows no file** | Wählen Sie in Load Video ein Video aus. |
| `<file>: not found` | Die Datei hat den Eingabeordner (input) von ComfyUI verlassen: Wählen Sie sie in Load Video erneut aus. |
| **Regions tab unavailable: connect region_plan from the Load Video** | Verbinden Sie `region_plan` vom selben Load Video. |
| **No region is drawn on the Load Video** | Ziehen Sie eine Region auf, oder verwenden Sie den Tab Video. |
| **... does not come from the Load Video #N the frames come from** | Verbinden Sie alle aufgeführten Sockets mit demselben Load Video. |
| **Check what to export** | Aktivieren Sie mindestens eine Option. |
| **The playhead is outside this region** | Bewegen Sie den Abspielkopf in die Region, oder aktivieren Sie eine andere Option. |
| **Range starts after the region's N frames** | Verringern Sie Start Frame. |
| **... changed on disk after the node read it** | Die Datei wurde ersetzt: Warten Sie, bis die Vorschau sie wieder anzeigt, und klicken Sie dann auf Extract. |
| **... is accepted only from the computer ComfyUI runs on** | Verwenden Sie einen Ordner innerhalb des Ausgabeordners (output) von ComfyUI, oder arbeiten Sie von diesem Computer aus. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Korrigieren Sie den Ordner in Destination. |
| **... cannot be used** | Der Ordner kann nicht angelegt oder beschrieben werden: Prüfen Sie den Pfad, die Berechtigungen und die Festplatte. |
