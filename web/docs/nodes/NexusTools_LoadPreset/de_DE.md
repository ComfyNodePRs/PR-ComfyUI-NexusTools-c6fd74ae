# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

Lädt ein Preset aus JSON-Text und gibt es an einen Mixer oder einen Voice Changer weiter, oder speichert die aktuellen Einstellungen
eines Mixers oder Voice Changer als Preset-Datei.

So verwenden Sie denselben Mix oder dieselben Stimmeinstellungen in einem anderen Workflow wieder oder geben sie weiter. Es gibt vier
Arten von Presets:

- ein **Track**-Preset: eine Spur des Mixers oder ein Stimmabschnitt des Voice Changer;
- ein **Master**-Preset: der Master eines Mixers oder Voice Changer;
- ein **allgemeines** Preset: ein ganzer Mixer, alle Spuren und der Master;
- ein **Voice Changer**-Preset: ein ganzer Voice Changer, einschließlich Speed und Pitch.

Der Node hat zwei Modi; welcher gilt, hängt davon ab, was verbunden ist:

| Modus | Wann | Funktion |
| --- | --- | --- |
| **Load** | nichts an `master_preset_in` / `track_preset_in` / `preset_in` | Liest ein Preset aus JSON (eingetippt, eingefügt, aus einer Datei oder über einen verbundenen `preset_json`), prüft es und gibt es an einen Mixer oder Voice Changer weiter. |
| **Save** | ein Mixer oder Voice Changer an `master_preset_in`, `track_preset_in` oder `preset_in` | Zeigt diese Einstellungen live als JSON und schreibt sie in eine Datei, wenn Sie auf **Save** klicken. |

Im Modus Save wird die Schaltfläche **Load** zu **Save** und umgekehrt. Workflows, die mit dem früheren Node **Load Preset** gespeichert
wurden, öffnen sich unverändert: Es ist derselbe Node; sein alter Standardtitel erhält den neuen Namen, ein eigener Titel bleibt erhalten.

![Load & Save Preset mit einem Track-Preset des Mixers im Editor, seinen Schaltflächen und dem Status Valid Mixer Track preset](asset/help/nodes/nexustools_load_preset_01_main.webp)

## Sockets {#sockets}

| Socket | Typ | Bedeutung |
| --- | --- | --- |
| `master_preset_in` (Eingang) | Master-Preset | Modus Save: der Ausgang `master_preset` eines Mixers oder Voice Changer, live gelesen. |
| `track_preset_in` (Eingang) | Track-Preset | Modus Save: ein Ausgang `track_N_preset` eines Mixers oder Voice Changer, live gelesen. |
| `preset_json` (Eingang) | STRING | Modus Load: JSON-Text aus einem beliebigen STRING-Ausgang. Akzeptiert wird nur ein **Track**-, **Master**- oder **allgemeines** Preset des NexusTools-Mixers (geprüft nach den Regeln des Mixers, Schema 1 bis 11) oder ein **Voice Changer**-Preset. |
| `preset_in` (Eingang) | Preset | Modus Save: der Ausgang `preset` eines Mixers (sein allgemeines Preset) oder eines Voice Changer (sein Voice-Changer-Preset), live gelesen. |
| `master_preset_out` (Ausgang) | Master-Preset | Modus Load: das Master-Preset aus dem JSON, für einen Eingang `master_preset`. |
| `track_preset_out` (Ausgang) | Track-Preset | Modus Load: das Track-Preset aus dem JSON, für einen Eingang `track_N_preset` (mehrere Spuren möglich). |
| `preset_out` (Ausgang) | Preset | Modus Load: das allgemeine Preset oder das Voice-Changer-Preset aus dem JSON, für den Eingang `preset` eines Mixers oder Voice Changer. |

Workflows, die vor diesen Namen gespeichert wurden, behalten ihre Verbindungen genau bei: Jede Verbindung bleibt bei derselben Preset-Art
(Track bleibt Track, Master bleibt Master); geändert haben sich nur die angezeigten Namen. Für API-Prompts sind die Socket-IDs
unverändert: Die Eingänge heißen `master_source`, `track_source`, `text` und `mixer_source` (für `preset_in`); die Ausgänge werden über
ihren Index angesprochen, 0 ist das Track-Preset, 1 das Master-Preset, 2 `preset_out` (nach ihnen hinzugefügt, damit ältere Verbindungen
nie verrutschen).

## Modus Load {#load-mode}

Der Node macht aus JSON-Text ein Preset und gibt es über den Ausgang aus, der zu seiner Art passt. Verbinden Sie zum Beispiel
`track_preset_out` mit dem Eingang `track_N_preset` eines Mixers: Diese Spur übernimmt dann die Einstellungen des Presets (Regionen, Loop,
Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ, FX-Kette).

Solange das JSON gültig ist, zeigen die verbundenen Mixer-Spuren es sofort an und spielen es ab, ganz ohne Ausführung. Solange es ungültig
ist (etwa während der Eingabe), behalten sie das letzte gültige, nie einen Teil eines ungültigen. Ein verbundener Text, der erst bei der
Ausführung feststeht, erreicht den Mixer nach einer Ausführung.

### Quelle {#source}

Der Node liest einen einzigen JSON-Text:

- den verbundenen Eingang `preset_json` (ein beliebiger STRING-Ausgang, zum Beispiel ein Text-Node), solange er verbunden ist;
- andernfalls seinen eigenen Editor.

Solange `preset_json` verbunden ist, ist der Editor **schreibgeschützt** und zeigt den verbundenen Text: sofort, wenn er von einem
einfachen Text-Node stammt (String, String (Multiline), ein Primitive), andernfalls sobald eine Ausführung ihn geliefert hat. Copy
funktioniert weiterhin; Replace, Load, Clear, Template und Var sind nicht verfügbar. Ihr eigener Text bleibt erhalten und kommt zurück,
wenn Sie die Verbindung trennen. Der Node trennt nie etwas.

Ein neuer Node startet mit einem leeren Editor. Der Text bleibt genau so erhalten, wie Sie ihn geschrieben haben: Einrückung,
Zeilenumbrüche und jedes Unicode-Zeichen.

### Ausgänge {#outputs}

Das Feld `preset_kind` des JSON entscheidet, über welchen Ausgang das Preset geht:

| Ausgang | Liefert | Verbinden mit |
| --- | --- | --- |
| `master_preset_out` | ein Master-Preset (`nexustools_mixer_master`) | einem Eingang `master_preset` |
| `track_preset_out` | ein Track-Preset (`nexustools_mixer_track`) | einem Eingang `track_N_preset` |
| `preset_out` | ein allgemeines Preset (`nexustools_mixer`) oder ein Voice-Changer-Preset (`nexustools_voice_changer`) | dem Eingang `preset` eines Mixers oder Voice Changer |

Die Ausgänge, die nicht zum JSON passen, liefern nichts. Unverbunden schaden sie nicht. Sind sie verbunden, bricht die Ausführung an dem
Node, den sie speisen, mit einer Meldung ab, die den richtigen Ausgang nennt; die Statuszeile warnt schon vorher in Rot (zum Beispiel
"connect master_preset_out, not track_preset_out").

Wann jede Art wirkt:

- ein Track-Preset: sofort, im Mixer vorgehört, ohne Ausführung;
- ein Master-Preset: bei der nächsten Ausführung;
- ein allgemeines Preset: bei der nächsten Ausführung (siehe [Allgemeines Preset](#general-preset));
- ein Voice-Changer-Preset an einem Voice Changer: sofort, ohne Ausführung (siehe [Voice-Changer-Preset](#voice-changer-preset)).

Verwenden Sie jeweils nur einen Ausgang. `track_preset_out` kann mehrere Spuren speisen, aber solange er eine Verbindung hat, wird eine
Verbindung von einem anderen Ausgang mit einer Meldung abgelehnt (und umgekehrt): Trennen Sie zuerst den anderen Ausgang. Ein Workflow, der
bereits Verbindungen an mehreren Ausgängen hat, öffnet sich unverändert mit einer Warnung, und die Statuszeile bleibt rot, bis nur noch
einer übrig ist. Wechselt das JSON die Art, bleiben die Verbindungen bestehen; die Statuszeile sagt, welcher Ausgang zu verwenden ist.

## Modus Save {#save-mode}

Verbinden Sie den Ausgang `master_preset` eines Mixers oder Voice Changer mit `master_preset_in`, einen Ausgang `track_N_preset` mit
`track_preset_in` oder seinen Ausgang `preset` mit `preset_in`. Beim Mixer ist `preset` das allgemeine Preset (alle Spuren und der
Master), beim Voice Changer das Voice-Changer-Preset (alle seine Einstellungen, einschließlich Speed, Pitch, Auto / Manual und Stereo
Position).

- **Live, ohne Ausführung.** Der Editor zeigt diese Einstellungen **schreibgeschützt** an, genau so, wie die Funktion **Save JSON** des
  Mixers (in seinem Einstellungsfenster (⚙)) sie schreibt: Regionen, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ und
  die FX, mit denen der Kanalzug klingt. Jede Änderung am Mixer erscheint sofort: ein Fader oder Pan, den Sie ziehen, eine aufgezogene
  oder verschobene Region, ein EQ-Band, ein FX, der in seinem FX Loader hinzugefügt oder eingestellt wird, ein im Mixer geladenes Preset.
  Kein Queue Prompt ist nötig, und der Workflow wird dadurch nicht als geändert markiert.
- **Save** schreibt das angezeigte JSON in eine Datei, und zwar nur, wenn Sie darauf klicken. Wo der Browser einen Speichern-Dialog hat
  (Chrome oder Edge, mit ComfyUI über `localhost` oder https geöffnet), wählen Sie Ordner und Namen, und der Browser fragt nach, bevor er
  eine Datei ersetzt; Abbrechen schreibt nichts. Vorgeschlagen wird `nexustools_mixer_track_N_preset.json`,
  `nexustools_mixer_master_preset.json` oder `nexustools_mixer_preset.json`; für einen Voice Changer
  `nexustools_voice_changer_preset.json` (sein Voice-Changer-Preset) oder `nexustools_voice_changer_..._preset.json`. Andere Browser laden
  die Datei in ihren Download-Ordner herunter; dabei wird nie eine Datei ersetzt.
- **Ihr eigenes JSON bleibt erhalten.** Copy funktioniert weiterhin; Replace, Clear, Template und Var sind nicht verfügbar. Trennen Sie
  die Quelle, zeigt der Editor wieder das JSON, das er im Modus Load hatte.
- Ein gespeicherter Workflow öffnet sich wieder im Modus Save und folgt erneut dem Mixer.

### Verbindungen {#connections}

| Erlaubt | Abgelehnt, mit einer Meldung |
| --- | --- |
| eine Quelle: `master_preset_in`, `track_preset_in`, `preset_in` **oder** `preset_json` | eine zweite Quelle, solange eine verbunden ist |
| `master_preset_in` / `track_preset_in` / `preset_in` von den Preset-Ausgängen eines Mixers oder Voice Changer | jeder andere Node daran |
| `track_preset_out` zu mehreren Spuren (Modus Load) | ein Ausgang, solange eine Quelle verbunden ist, eine Quelle, solange ein Ausgang verbunden ist |

Es wird nie etwas für Sie getrennt: Eine abgelehnte Verbindung kommt einfach nicht zustande. Ein Node, der einen Mixer liest, liefert kein
Preset; eine Schleife über einen Mixer ist deshalb unmöglich.

### Bekannte Grenzen {#known-limits}

- **Subgraphs**: Eine Quelle hinter einer Subgraph-Grenze kann nicht gelesen werden. Die Statuszeile meldet das in Rot, der Editor ist
  leer und Save ist nicht verfügbar; so wird nie ein älterer Text als der aktuelle angezeigt. Verbinden Sie den Mixer direkt.
- **Speichern-Dialog**: Firefox, Safari oder ein über seine IP-Adresse per http geöffnetes ComfyUI haben keinen Speichern-Dialog; die
  Datei wird dann stattdessen heruntergeladen.
- `master_preset_in`, `track_preset_in` und `preset_in` werden nur vom Browser gelesen: Die Ausführung verwendet sie nie, und ein Node im
  Modus Save wird nicht ausgeführt.

## Allgemeines Preset {#general-preset}

Das allgemeine Preset (`preset_kind` `nexustools_mixer`) liefert der Ausgang `preset` eines Mixers; der Eingang `preset` eines Mixers und
eines Voice Changer nimmt es an. Für die zehn Spuren enthält es alle Einstellungen der Bereiche: Regionen, Loop, Level, Pan, Enabled,
Mute, Solo, FULL / TRIM / MERGE, EQ und die FX-Kette. Für den Master: seine Regionen und seine Wiedergabe-Region, Loop, Level, Timeline, EQ
und FX.

Bei einem **Voice Changer** setzt Spur 1 New voice und Spur 2 Original voice; die übrigen Spuren bleiben ungenutzt, und Enabled, Mute
und Solo bleiben immer on / off / off, egal was das Preset angibt. Ein allgemeines Preset enthält **keine** Werte für Speed, Pitch, Auto
/ Manual oder Stereo Position: Am Voice Changer bleiben sie, wie sie sind, und der Voice Changer weist darauf hin, solange ein allgemeines
Preset verbunden ist. Ein Preset enthält nie Audio, eine Stimme, ein Modell, eine Umwandlung oder ein Ergebnis.

Typische Verwendung: `preset` eines Mixers → `preset_in` → **Save** (eine `.json`-Datei); später die Datei → **Load** → `preset_out` →
`preset` eines Mixers (oder eines Voice Changer). Die Bereiche des empfangenden Nodes werden bei der nächsten Ausführung gesetzt (bis
dahin zeigen sie "Set by the connected preset at the next run"). Danach können Sie sie frei bearbeiten: Dasselbe Preset setzt Ihre
Änderungen nie zurück, ein anderes setzt sie neu.

## Voice-Changer-Preset {#voice-changer-preset}

Das Voice-Changer-Preset (`preset_kind` `nexustools_voice_changer`) enthält einen ganzen Voice Changer: Es ist das, was sein Ausgang
`preset` liefert.

| Teil | Inhalt |
| --- | --- |
| `new_voice`, `original_voice` | Regionen, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, FX-Kette, **Speed** und **Pitch** |
| `master` | Regionen und Wiedergabe-Region, Loop, Level, FULL / TRIM / MERGE, EQ, FX-Kette, **Speed** und **Pitch** |
| `volume`, `stereo` | **Auto / Manual** und **Stereo Position** |

Nie darin enthalten: Audio, eine Stimme, das Modell, eine Umwandlung oder ein Ergebnis, Pause | Pass, die Anzeigeeinstellungen (Farben,
Höhen, eingeklappte Bereiche, LEVEL MATCH offen oder geschlossen) sowie Enabled, Mute und Solo (beim Voice Changer immer on / off / off).
Ein fehlendes Feld erhält seinen Standardwert. Ein unbekanntes Feld, ein Speed-Wert außerhalb von 0,5 bis 2 oder ein Pitch-Wert außerhalb
von -12 bis +12 Halbtönen wird mit Begründung abgelehnt.

Typische Verwendung: `preset` eines Voice Changer → `preset_in` → **Save** (eine `.json`-Datei); später die Datei → **Load** →
`preset_out` → `preset` eines anderen Voice Changer. Seine Bereiche, Speed und Pitch, Auto / Manual und Stereo Position werden **sofort
gesetzt**, ohne Ausführung und ohne Umwandlung. Danach können Sie sie frei bearbeiten: Dasselbe Preset setzt Ihre Änderungen nie zurück
(auch nicht nach dem Speichern und erneuten Öffnen des Workflows), ein anderes setzt sie neu; **Reset All** kehrt zu den Speed- und
Pitch-Werten des Presets zurück. Der eigene Eingang `new_voice_preset` / `original_voice_preset` / `master_preset` eines Bereichs hat für
diesen Bereich Vorrang.

An einem **Mixer** setzt ein Voice-Changer-Preset Track 1 (New voice), Track 2 (Original voice) und den Master. Speed, Pitch, Auto /
Manual und Stereo Position werden nicht übernommen, da der Mixer diese Einstellungen nicht hat, und der Mixer weist darauf hin.

## Schaltflächen {#buttons}

- **Copy**: kopiert das gesamte JSON in die Zwischenablage. Sonst ändert sich nichts.
- **Replace**: ersetzt das gesamte JSON durch den Text der Zwischenablage (nie angehängt oder zusammengeführt). Verweigert der Browser
  den Zugriff auf die Zwischenablage, weist eine Meldung darauf hin und das JSON bleibt unverändert: Fügen Sie dann mit Ctrl+V im Editor ein.
- **Load**: ersetzt das JSON durch eine lokale `.json`-Datei, genau so, wie sie geschrieben ist. Die Datei wird nur gelesen: Nichts wird
  hochgeladen oder gespeichert. Im Modus Save ist diese Schaltfläche **Save** (siehe [Modus Save](#save-mode)).
- **Clear**: leert das JSON. Der Ausgang ist dann nicht verfügbar, bis wieder ein gültiges Preset dasteht.
- **Template**: ersetzt das JSON durch ein Beispiel-Preset mit Standardwerten im aktuellen Format (Schema 11), passend zum verbundenen
  Ausgang:
  - nur `master_preset_out`: ein Master-Preset (ein Standard-Master des Mixers, alle Felder);
  - nur `preset_out`: ein allgemeines Preset (ein Standard-Mixer, zehn Spuren und der Master) oder ein Voice-Changer-Preset (ein
    Standard-Voice-Changer), wenn er einen Voice Changer speist;
  - sonst, auch wenn nichts verbunden ist: ein Track-Preset.

  Sind mehrere Ausgänge verbunden, schreibt die Schaltfläche nichts und weist darauf hin: Trennen Sie die Ausgänge, die Sie nicht brauchen.
- **Var**: blendet das Formular ein oder aus (siehe [Var](#var)).

## Validierung {#validation}

Der Text wird während der Eingabe und nach jeder Schaltfläche geprüft, nach den Regeln des Mixers. Die Zeile unter den Schaltflächen
zeigt:

- **Empty**: noch nichts zu lesen (grau).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset** oder **Valid Voice Changer preset**
  (grün); rot mit "connect ..., not ...", solange nur ein anderer Ausgang verbunden ist.
- **Invalid JSON**: ein Syntaxfehler, mit seiner Position (rot).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset**: gültiges JSON, das kein solches Preset ist, mit Begründung (rot). Zum Beispiel ein falsches `preset_kind`, ein unbekanntes Feld
  (ein Master-Preset hat `regions`, in älteren eine einzelne `region`, und kein Pan, Enabled, Mute oder Solo), sich überlappende Regionen
  oder ein Level-Wert außerhalb des Bereichs.

Solange der Text ungültig ist, färbt sich der Editor rot; er bleibt bearbeitbar. Ein verbundener ungültiger Text wird im Editor ebenfalls
rot angezeigt. Die Ausführung prüft den Text erneut: Ein leerer oder ungültiger Text bricht die Ausführung mit derselben Begründung ab, und
der Node zeigt sie an.

## Ältere Presets {#older-presets}

Track-, Master- und allgemeine Presets älterer Schemas (1 bis 10), die der Mixer noch liest, werden akzeptiert ("schema N, read as schema
11"), mit den [Regeln des Mixers](#doc/nodes/NexusTools_Mixer#presets) für die Einstellungen, die ihnen fehlten (zum Beispiel kein Pan:
Mitte; kein EQ: aus). Der Editor behält Ihren Text genau so, wie er ist; nur der Ausgang verwendet das aktuelle Format. Ein Schema neuer
als 11 wird abgelehnt. Ein Voice-Changer-Preset liest seine Bereiche auf dieselbe Weise (über sein `mixer_schema_version`).

## Var {#var}

Ein kleines Formular für die Einstellungen eines **Track**-Presets (bei jeder anderen Art meldet es "Var builds Mixer Track presets
only"):

- **Regions**: eine Zeile pro Region, **Start** und **End** in Sekunden der Quelle, **×** zum Entfernen, **+ Region** zum Hinzufügen. Das
  JSON listet die Regionen in zeitlicher Reihenfolge; eine Zeile, die Sie bearbeiten, bleibt an ihrer Stelle, bis Var erneut geöffnet
  wird. Ohne Region spielt die ganze Spur.
- **Loop**, **Enabled**, **Mute** und **Solo**: on / off (Mute und Solo bestimmen nur, was der Master des Mixers hört).
- **Level**: in dB, von -60 bis +12.
- **Pan**: von -1 (links) über 0 (Mitte) bis +1 (rechts).
- **Timeline**: FULL, TRIM oder MERGE.
- **EQ**: on / off, **Preamp** und die zehn Bänder von 31 Hz bis 16 kHz, jeweils von -12 bis +12 dB (der grafische EQ des Mixers).
- Die **FX-Kette** (`effects.fx_chain`) wird hier nicht bearbeitet: Sie bleibt genau so erhalten, wie sie geschrieben ist. Eine FX-Kette
  bauen Sie mit einem [FX Loader](#doc/nodes/NexusTools_FxLoader) und dem Mixer.

Beim Öffnen liest Var die Felder aus dem JSON (ein leerer Editor ergibt die Standardwerte; ein ungültiger zeigt "Fix JSON or use Template
first"). Jede Änderung schreibt das gesamte JSON neu, in Schema 11. Nichts wird für Sie korrigiert: Sich überlappende Regionen oder ein
Wert außerhalb des Bereichs werden so geschrieben, wie sie sind, und rot angezeigt. Solange `preset_json` verbunden ist, ist das Formular
geschlossen.

## Node-Größe {#node-size}

Der JSON-Editor füllt den Node aus: Machen Sie den Node höher oder breiter, wächst der Editor mit; die Schaltflächen und die Statuszeile
stehen darunter. Ein langes JSON scrollen Sie mit der Bildlaufleiste rechts im Editor oder mit dem Mausrad über dem Editor; das Mausrad
scrollt dann das JSON, statt das Canvas zu zoomen (Ctrl + Mausrad zoomt weiterhin). Eine Live-Aktualisierung im Modus Save behält Ihre
Position im Text und Ihre Auswahl bei. Der Node hat eine Mindestgröße, seine Größe wird mit dem Workflow gespeichert, und weder ein langes
JSON noch der Live-Text des Modus Save ändern sie. Das Öffnen von Var fügt seine Zeilen unter den Schaltflächen hinzu und macht den Node um
ebenso viel höher; das Schließen gibt diese Höhe wieder zurück.
