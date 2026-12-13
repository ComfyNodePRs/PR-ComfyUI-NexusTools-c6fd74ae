# NexusTools-Einstellungen {#nexustools-settings}

Die globalen NexusTools-Einstellungen finden Sie in den **Settings** von ComfyUI (das Zahnrad unten links), im Abschnitt
**🛠️ NexusTools**. Sie gehören zu Ihrem ComfyUI-Benutzerprofil: Sie werden nie in einem Workflow gespeichert und gelten für jeden
Workflow. Die Einstellungen eines einzelnen Nodes stehen dagegen in seinem ⚙-Fenster und werden mit dem Workflow gespeichert: siehe
[NexusTools-Überblick](#doc/guides/overview#settings).

![Der Abschnitt NexusTools in den Settings von ComfyUI: General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults und Factory Reset](asset/help/nexustools_settings_main.webp)

Jede Änderung wird sofort gespeichert. Sofern bei einer Einstellung unten nichts anderes steht, wirkt sie auch sofort, ohne dass Sie die Seite neu
laden oder ComfyUI neu starten.

## General {#general}

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | Die Sprache, in der sich die Hilfe öffnet. Eine noch nicht übersetzte Seite erscheint auf Englisch. Die Einstellung gilt beim nächsten Öffnen des Hilfefensters. Das Sprachmenü unten im Hilfefenster wechselt die Sprache sofort und ändert auch diese Einstellung. |

## Appearance {#appearance}

| Einstellung | Standard | Funktion |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | Die Akzentfarbe der gemeinsamen NexusTools-Oberfläche: die Save-Schaltflächen und Schieberegler in den Einstellungsfenstern der Nodes, ⚙ und ? in der Auswahl-Werkzeugleiste, die gewählten Optionen einiger Nodes. Die eigenen Farben eines Nodes und seine Aktionsschaltflächen behalten ihre Farbe. |
| **NexusTools Node Header Color** | `0098fd` | Die Farbe der Titelleiste der NexusTools-Nodes. Eine Farbe, die Sie einem Node direkt gegeben haben, bleibt erhalten. |
| **NexusTools Node Body Color** | `1c324d` | Die Farbe des Node-Körpers der NexusTools-Nodes. Eine Farbe, die Sie einem Node direkt gegeben haben, bleibt erhalten. |
| **Pause Color** | `e56c7b` | Die Farbe von **Pause** in jedem Pause \| Pass-Schalter von NexusTools. |
| **Pass Color** | `6a8a00` | Die Farbe von **Pass** in jedem Pause \| Pass-Schalter von NexusTools. |
| **Reset Colors to Factory Defaults…** | Schaltfläche **Reset…** | Setzt nach einer Bestätigung die fünf Farben oben auf ihre Standardwerte zurück – und sonst nichts. Eine Farbe, die Sie einem Node direkt gegeben haben, bleibt erhalten. |

Jede Farbe hier öffnet, wie jedes Farbfeld in den ⚙-Panels der Nodes, den Farbwähler von NexusTools:

- Ziehen Sie im Quadrat, um die Abstufung einzustellen, und auf dem senkrechten Balken für den Farbton. Die Pfeiltasten funktionieren ebenfalls (mit Umschalt in größeren Schritten).
- Tippen oder fügen Sie einen Wert `#RRGGBB` in das HEX-Feld ein: Nur ein vollständiger Wert wird übernommen. Die Kopier-Schaltfläche daneben kopiert den Wert.
- **Factory colors**: 48 fertige Farben, je ein Klick.
- **My colors**: **+** speichert die aktuelle Farbe. Ein Klick auf eine gespeicherte Farbe wendet sie an; zeigen Sie darauf und klicken Sie auf ihr **×**, um sie zu löschen. My colors gelten für alle Nodes und Workflows und werden in Ihrem ComfyUI-Benutzerprofil gespeichert.
- Die Zurücksetzen-Schaltfläche (↺) kehrt zur eigenen Standardfarbe dieser Einstellung zurück; bei einem Node auf **Custom** zurück zu **Global**.
- **Esc** kehrt zur Farbe zurück, mit der der Farbwähler geöffnet wurde. **×**, **Eingabe** oder ein Klick außerhalb schließt ihn und behält die Farbe.

## Notifications {#notifications}

**Pause notifications** legt fest, wie ein NexusTools-Node, der an seiner **Pause** anhält, Sie aufmerksam macht: mit einem Ton (**Beep**) oder
mit etwas Sichtbarem (**Beep Visual**). Es kann immer nur eines eingeschaltet sein: Schalten Sie eines ein, geht das andere aus. Standardmäßig sind beide aus.

| Option | Werte | Standard |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound** (mit Beep) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect** (mit Beep Visual) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color** (Umrandungseffekte) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message** (Center Alert) | ein Text; `{node}` wird durch den Namen des Nodes ersetzt | `{node} is waiting for your input.` |

- **▶** spielt den gewählten Ton ab. **Custom sound** fragt nach einer WAV-, MP3-, FLAC- oder OGG-Datei, die in den Benutzerdaten von
  ComfyUI (`NexusTools/sounds/`) abgelegt wird; sie wird höchstens 5 Sekunden lang abgespielt.
- Das ⚙-Fenster eines Nodes kann diesen Einstellungen folgen (**Global**) oder eigene haben (**Custom**).
- Eine Änderung gilt ab der nächsten Pause.

## Load Audio {#load-audio}

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Waveform Color** | eine Farbe | `6fb3ff` | Die Wellenformfarbe aller Nodes Load Audio, Preview Audio und Save Audio, die auf **Global** stehen. Im ⚙-Fenster jedes dieser Nodes können Sie stattdessen eine eigene Farbe vergeben (**Custom**). |
| **Reset Waveform Color to Factory Default…** | Schaltfläche **Reset…** | | Setzt nach einer Bestätigung **Waveform Color** auf `6fb3ff` zurück – und sonst nichts. Ein Node mit eigener Farbe behält sie. |
| **Default Output Mode** | Standard, Advanced | Standard | Die Ausgänge, die ein **neuer** Node [Load Audio](#doc/nodes/NexusTools_LoadAudio) zeigt: bei Standard `audio` und `filename`, bei Advanced alle Ausgänge. Vorhandene Nodes behalten ihren eigenen Modus. |

## Audio {#audio}

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | Die Samplerate, mit der jeder [Mixer](#doc/nodes/NexusTools_Mixer) arbeitet, bei der Wiedergabe wie bei der Ausführung. Audio mit einer anderen Samplerate wird beim Eintritt in den Mixer umgerechnet, und die Ausgänge des Mixers haben diese Samplerate. 96 kHz braucht mehr CPU-Leistung und Speicher. Eine Änderung startet die Live-Wiedergabe des Mixers neu; eine Ausführung verwendet den Wert, der eingestellt war, als sie in die Warteschlange kam. |

## Video Frame Extractor {#video-frame-extractor}

Für die Nodes [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor).

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Default Output Directory** | ein Ordner | `Output` | Wohin ein Node exportiert, dessen Feld Destination leer ist: `Output` (der Ausgabeordner von ComfyUI selbst), ein Ordner darin, etwa `Output/Frames` oder einfach `Frames`, oder ein vollständiger Pfad. Einen vollständigen Pfad akzeptiert ComfyUI nur von dem Rechner, auf dem es läuft. Jeder Export legt dort seinen eigenen nummerierten Ordner an. Ein am Node eingetragenes Destination wird nie geändert. |

Die Vorschaufarben stellt jeder Node selbst ein, in seinem ⚙-Fenster (siehe [Vorschaufarben](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)).

## Regions Assembler {#regions-assembler}

Für die Nodes [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler), die jeden erzeugten H3-Clip auf der Festplatte aufbewahren, damit spätere
Ausführungen ihn wiederverwenden können.

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | Wie lange ein **neuer** Regions Assembler einen erzeugten Clip nach der letzten Ausführung, die ihn verwendet hat, aufbewahrt. Vorhandene Nodes behalten ihre eigene Einstellung **Keep Cache** aus ihrem ⚙-Fenster. Ein abgelaufener Clip wird beim Start von ComfyUI gelöscht. |
| **Custom Cache Retention (hours)** | 1 bis 8760 (ein Jahr) | 48 | Die Zahl der Stunden, die gilt, wenn Default Cache Retention auf **Custom…** steht. |

**Save as default** eines Regions Assembler schreibt auch diese beiden Einstellungen.

## Drag & Drop {#drag-drop}

Was entsteht, wenn Sie eine Datei auf eine freie Stelle des Canvas ziehen. Eine Einstellung pro Dateiart: **Image**, **Video** und
**Audio**. Standardmäßig steht jede auf **Original behavior**: das normale Ablegen von ComfyUI (eine Datei, die einen Workflow enthält, öffnet
diesen Workflow).

| Einstellung | Werte |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- Ist ein Loader gewählt, bekommt jede abgelegte Datei ihren eigenen Node (mehrere Bilder: je ein Node), auch eine Datei, die einen Workflow
  enthält. Halten Sie beim Ablegen **einer einzelnen** Datei **Ctrl** gedrückt, um stattdessen ihren Workflow zu öffnen.
- Ein Loader, der nicht installiert ist, wird durch den Loader von ComfyUI für diese Dateiart ersetzt. Ebenso ein VHS-Loader, der eine Datei
  bekommt, die er nicht lesen kann (VHS liest MP4-, WebM- und MKV-Videos sowie MP3-, WAV- und Ogg-Audio).
- Die Einstellung wird bei jedem Ablegen neu gelesen.

## Canvas {#canvas}

| Einstellung | Werte | Standard | Funktion |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | Zeigt die NexusTools-Schaltfläche [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) in der Auswahl-Werkzeugleiste von ComfyUI. Disabled blendet die Schaltfläche aus. Bereits angeheftete Elemente bleiben angeheftet, und das Pin / Unpin von ComfyUI selbst (Kontextmenü) bleibt unverändert. |

## Node Defaults {#node-defaults}

Die Einstellungen, mit denen neue NexusTools-Nodes starten: das, was **Save as default** im ⚙-Fenster eines Nodes schreibt.

| Einstellung | Schaltfläche | Funktion |
| --- | --- | --- |
| **Export node defaults** | **Export…** | Speichert sie in einer JSON-Datei, `nexustools_node_defaults.json`, die eine andere Installation importieren kann. |
| **Import node defaults** | **Import…** | Liest eine solche Datei. Die ganze Datei wird zuerst geprüft: Eine ungültige Datei ändert nichts. Nur neue Nodes verwenden die importierten Standardwerte. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | Verwirft nach einer Bestätigung alle gespeicherten Node-Standardwerte: Neue Nodes starten mit den eingebauten Einstellungen. |

Diese drei ändern nie vorhandene Nodes oder Workflows.

Die Datei enthält außerdem die globalen Einstellungen, die ein **Save as default** schreiben kann: **Waveform Color**, **Default Output Mode**,
**Default Output Directory** und die beiden Einstellungen zur Cache-Aufbewahrung des Regions Assembler. Export speichert sie, Import setzt die, die in der Datei stehen, und keine andere Einstellung, und Reset Node Defaults
lässt sie, wie sie sind. Eine ältere Datei ohne diese Einstellungen wird wie bisher importiert.

## Factory Reset {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…** (Schaltfläche **Factory Reset**) fragt nach einer Bestätigung und

- setzt dann **jede** NexusTools-Einstellung auf dieser Seite auf ihren Standardwert zurück: General, Appearance, Notifications (einschließlich
  des Namens des eigenen Tons), Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop und Canvas;
- verwirft alle gespeicherten Node-Standardwerte, wie es **Reset Node Defaults** tut.

Ihre Workflows, die Einstellungen vorhandener Nodes, die Tondateien, die FX-Presets und die Seiten, die Sie in der Hilfe mit einem Stern (★)
markiert haben, bleiben unverändert. Eine Meldung bestätigt das Zurücksetzen oder nennt, was nicht zurückgesetzt werden konnte.
