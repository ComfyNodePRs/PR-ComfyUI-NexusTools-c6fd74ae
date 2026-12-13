# Video Compare - NexusTools {#video-compare-nexustools}

Vergleichen Sie zwei Videos in einem synchronisierten Player und geben Sie dann eines davon vollständig weiter.

Damit entscheiden Sie sich zwischen zwei Versionen eines Clips: zwei Renderings, zwei Einstellungen, zwei Takes. Video A ist die Referenz:
Es legt das Seitenverhältnis und den Zeitursprung fest. B muss dasselbe Seitenverhältnis haben (auf 1 % genau); Auflösung, Bildrate und
Dauer dürfen abweichen. Zwei Videos mit unterschiedlichem Seitenverhältnis beenden die Ausführung mit einer Meldung. Der Player spielt
Kopien ab, die im temporären Ordner von ComfyUI liegen; ComfyUI leert diesen Ordner bei jedem Start. Nichts, was Sie im Player tun, ändert
die Ausgabe.

![Video Compare in Pass: die Send-Zeile, der Wipe, die beiden Wellenformen, die Offset-B-Zeile und der große Umschalter A | B](asset/help/nodes/nexustools_video_compare_01_main.webp)

## Eingänge {#inputs}

Jede Seite, A und B, braucht eine Bildquelle: **video_a** (ein VIDEO) oder **video_frames_a** (ein IMAGE-Batch), und optional
**audio_a** (ein AUDIO). Für B ebenso.

- **VIDEO**: wird genau so weitergegeben, wie es angekommen ist.
- **VIDEO + AUDIO**: die Frames des VIDEO, mit seiner eigenen Bildrate, mit dem AUDIO anstelle seines Tons.
- **IMAGE + AUDIO**: ein Video aus den Frames mit **fps_a** / **fps_b**, mit dem AUDIO.
- **IMAGE** allein: dasselbe, stumm.

Ein VIDEO und ein IMAGE auf derselben Seite oder ein AUDIO ohne Bild beenden die Ausführung mit einer Meldung. Nichts wird geschnitten,
geloopt, gestreckt oder neu abgetastet. Ist ein AUDIO länger als seine Frames, bleibt es im weitergegebenen VIDEO vollständig erhalten,
aber ComfyUI beendet den Ton beim Speichern des Videos am letzten Frame; die Zeile unter dem Player weist darauf hin. Eine Seite mit
VIDEO + AUDIO dekodiert jeden Frame in den Speicher: Verwenden Sie lange Clips besser als VIDEO allein.

## Anzeigemodi {#display-modes}

Die zweite Zeile legt fest, wie die Bilder verglichen werden:

- **Wipe ↔** / **Wipe ↕**: A auf der einen Seite einer Trennlinie, B auf der anderen. Ziehen Sie auf dem Bild, um die Trennlinie zu verschieben.
- **Side** / **Stack**: A und B nebeneinander oder übereinander.
- **Overlay**: B halbtransparent über A. Ziehen Sie über das Bild, um die Deckkraft von B einzustellen.
- **Diff**: der Unterschied zwischen A und B: schwarz, wo sie gleich sind.
- **A/B**: immer nur ein Video, umgeschaltet mit dem großen Umschalter **A** | **B**.

Ein Klick auf das Bild startet oder pausiert die Wiedergabe; Ziehen verschiebt nur die Trennlinie oder stellt die Deckkraft ein, es
startet oder stoppt die Wiedergabe nie. Die Beschriftungen **A** und **B** kennzeichnen jedes Video ([Einstellungen](#settings)); ein kleiner Lautsprecher
markiert das, das Sie hören. Der Vollbildmodus (das quadratische Symbol) zeigt nur das Bild. **Waveform** | **Mini** (rechts in der Transportzeile): Mini
ersetzt die Wellenformen und die Transportzeile durch eine kompakte Player-Zeile (Abspielen, Suchleiste, Zeit, Lautstärke, Vollbild) und
gibt deren Platz dem Bild. Beim Umschalten bleiben der Abspielkopf und der Wiedergabestatus erhalten.

## Bild und Ton {#picture-and-sound}

**Compare** legt fest, was Sie vergleichen:

- **Both**: Bilder und Ton. **Hear Auto** spielt den Ton der Seite ab, die das Bild am stärksten zeigt: die größere Seite eines Wipe, B ab 50 %
  Deckkraft im Overlay, das gezeigte Video in A/B, sonst A. **Hear A** / **Hear B** überschreiben das.
- **Video**: Die Anzeigemodi vergleichen die Bilder; der Ton bleibt bei der in Hear gewählten Seite (A bei Auto).
- **Audio**: ein Bild (**Show A** / **Show B**), während Hear den Ton umschaltet. Mit **Wipe ↔** oder **Wipe ↕** bleibt die Trennlinie über diesem Bild: Ziehen Sie sie über die Mitte, um A oder B zu hören.

Der große Umschalter **A** | **B** (unten rechts) schaltet um, was der Modus umschalten lässt: Bild und Ton in A/B, den Ton in den anderen
Modi (die Kompositionen Wipe, Side, Stack, Overlay und Diff bleiben, wie sie sind). In Compare Video schaltet er das Bild nur in A/B um; in
Compare Audio nur den Ton (Show wählt das Bild). Ein mit dem Umschalter gewählter Ton ersetzt Hear Auto, bis Sie wieder Auto drücken. Der
Umschalter dient nur der Vorschau: Er gibt nie etwas weiter und ändert nie die Pass-Wahl.

Es spielt immer nur ein Ton; das Umschalten erfolgt sofort, ohne die Wiedergabe neu zu starten. Ein Video ohne Audio kann nicht gehört
werden, und seine Wellenform weist darauf hin. **Match** (Volume Match) senkt die lautere Seite auf den Pegel der leiseren ab, nur zum
Anhören. Die Regler neben den Wellenformen stellen die Hörlautstärke jeder Seite ein.

Das kleine Pegelsymbol kennzeichnet **Match**: Es gleicht die Abhörlautstärke beider Videos an, ohne das Originalaudio zu verändern.

## Zeitleiste, Wellenformen und Regionen {#timeline-waveforms-and-regions}

Die beiden Wellenformen, **A** oben und **B** unten, teilen sich eine Zeitleiste, einen Abspielkopf und einen Satz Regionen, und beide
Player folgen denselben Regionen und derselben Schleife. Sie funktionieren wie bei Load Audio: Ein Klick startet oder pausiert die
Wiedergabe (in einer Region: spielt ab ihr), das Dreieck des Abspielkopfs ziehen, Regionen auf einer der beiden Wellenformen zeichnen,
verschieben, in der Größe ändern und löschen. **FULL** | **TRIM** | **MERGE** legen fest, was spielt: FULL die ganze Zeitleiste, stumm
außerhalb der Regionen; TRIM vom Anfang der ersten bis zum Ende der letzten Region, die Lücken stumm; MERGE die Regionen aneinandergereiht.
**Loop** wiederholt in FULL die gewählte Region, in TRIM und MERGE das ganze Ergebnis; ein Doppelklick auf eine Region loopt nur sie. Die
Regionen dienen nur zum Hören und Ansehen: Send gibt immer das ganze Video weiter.

Die Transportzeile enthält außerdem **◀|** / **|▶** (ein Frame von A), die Geschwindigkeit (0,25× bis 2×, für beide Videos), die Zeit
des Abspielkopfs und das Radiergummi (entfernt alle Regionen).

## Offset {#offset}

**Offset B** verschiebt B, Bild und Ton gemeinsam, gegenüber A: **+** B beginnt später, **−** B beginnt früher. Drücken Sie **Offset B**
und ziehen Sie Wellenform B nach links oder rechts: Offset, Wellenform und Wiedergabe folgen beim Ziehen. Solange Offset B aktiv ist,
bewegt sich Wellenform B nur: Sie spielt nicht ab, springt nicht und bearbeitet keine Regionen; drücken Sie Offset B erneut, um
zurückzukehren. **Move**: **−1f** / **+1f** (ein Frame von B, mit der eigenen Bildrate von B), **−10ms** / **+10ms**. **Reset Offset**
setzt ihn auf 0 zurück.

Die Zeitleiste reicht vom ersten Anfang bis zum letzten Ende: Wo ein Video nicht existiert (vor seinem Anfang, nach seinem Ende), ist sein
Bild schwarz und es ist stumm. Eine Änderung des Offsets verschiebt, schneidet oder löscht die Regionen nie: Sie behalten ihren Platz in
der Zeit.

Die Zeile unter dem Player nennt Größe, Bildrate, Länge und Audio jedes Videos; ihr Tooltip nennt die Länge jedes Streams (Video, Audio,
Container). Die Zeitleiste nutzt den längsten davon; das Bild endet mit dem Videostream. Das Frame-Stepping verwendet die Bildrate, die
die Datei angibt: Bei variabler Bildrate ist es nur ungefähr.

Solange mindestens eine Region existiert, sind **Offset B**, **Move** und **Reset Offset** ausgegraut: Der Offset bleibt angezeigt und
angewendet, lässt sich aber nicht ändern. Entfernen Sie alle Regionen, um ihn wieder zu ändern; der allgemeine **Reset** setzt weiterhin
beides zurück. Am natürlichen Ende behält jedes Video sein letztes Bild (ein kürzeres ist schwarz, da es nicht mehr existiert); Play
beginnt dann wieder am Anfang des Bereichs.

## Reset {#reset}

**Reset** (oben rechts) setzt diesen Video Compare nach einer Bestätigung auf seine Standardwerte zurück: Anzeigemodus, Compare, Hear,
Offset, Regionen, Abspielkopf, Geschwindigkeit, Schleife, Lautstärken, Volume Match, Waveform | Mini, Beschriftungen, Pause | Pass und die
Pass-Wahl. Die Eingänge und die Videos im Player bleiben. Reset gibt nie etwas weiter, beendet nie eine wartende Pause und stellt nie eine
Ausführung in die Warteschlange.

## Pause und Pass {#pause-and-pass}

Die Send-Zeile liegt über **Pause** | **Pass**:

- **Pass**: Das rechts gewählte Video (**Send A** | **Send B**) geht sofort weiter.
- **Pause**: Die Ausführung hält bei Video Compare an, beide Videos liegen im Player, und endet: Die Warteschlange ist frei und ComfyUI
  ist untätig, während Sie vergleichen. **Send A** oder **Send B** links führt dann aus, was nach Video Compare folgt, mit diesem Video,
  vollständig, so wie die Ausführung es hatte. Pause benachrichtigt einmal, wie es die Einstellung Notifications vorgibt.

Die Schaltflächen des nicht verwendeten Modus bleiben sichtbar, ausgegraut. Send funktioniert wie Continue an den anderen
NexusTools-Knoten: Die Knoten vor Video Compare laufen nicht erneut, und Sie können erneut senden (das andere Video, oder dasselbe nach
einer Änderung an dem, was folgt), solange die Schaltflächen leuchten. Ein Send ändert nie die Pass-Wahl. Anzeigemodus, Offset, Regionen
und die übrigen Player-Einstellungen dienen nur dem Vergleich: Sie ändern nie das gesendete Video.

Send wird mit Begründung abgelehnt, wenn sich vor Video Compare seit der Ausführung etwas geändert hat, wenn sich eine Quelldatei
geändert hat oder wenn die Videos nicht mehr aufbewahrt werden (ComfyUI wurde neu gestartet, oder eine neuere Ausführung dieses Knotens
hat sie ersetzt): Führen Sie den Workflow erneut aus. ComfyUI bewahrt die Videos der letzten Pause-Ausführung jedes Video Compare auf,
insgesamt nur wenige; aus Einzelbildern erstellte Videos belegen bis dahin Speicher. Nach dem Neuladen der Seite funktioniert Send wieder,
solange ComfyUI sie noch aufbewahrt.

**API und Headless-Ausführungen**: Eine Ausführung in Pause hält bei Video Compare an und endet; was folgt, läuft nicht. Nutzen Sie Pass
für unbeaufsichtigte Ausführungen. Pause in einem Subgraphen wird abgelehnt: Nutzen Sie Pass, oder verschieben Sie Video Compare in den
Haupt-Workflow.

**Nach anderen NexusTools-Pausen**: Halten Knoten in Pause weiter oben (Speaker Diarization, Mixer, Save Video…) den Lauf an, läuft Video
Compare erst, wenn sie fortgesetzt wurden. Bis dahin bleiben seine Send-Schaltflächen ausgegraut, und die Zeile darunter zeigt *Waiting
for \<Knoten\> (Continue)*: Drücken Sie Continue an diesem Knoten (*Update output* an einem Voice Changer, den die Zeile dann nennt); Send A / Send B leuchten auf, sobald Video Compare selbst pausiert.

## Einstellungen {#settings}

Das Einstellungsfenster (⚙): **Workflow** (Behavior, Pause oder Pass), **Display** (die Beschriftungen A / B angezeigt oder ausgeblendet,
die Farben A und B für Beschriftungen, Wellenformen und Send-Schaltflächen) und **Notifications** (Global oder die eigenen dieses Nodes).
**Save** wendet sie auf diesen Node an; **Save as default** macht sie zusätzlich zu den Werten, mit denen jeder neue Video Compare startet.
**Reset** zeigt Ihre gespeicherten Standardwerte, **Factory reset** die eingebauten; übernommen wird erst, wenn Sie Save drücken.

![Das Einstellungsfenster von Video Compare: Workflow, Display und Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

Anzeigemodus, Compare, Hear, Offset, FULL | TRIM | MERGE, Regionen, Geschwindigkeit und Lautstärken werden mit dem Workflow gespeichert.
Nach dem Neuladen der Seite kommt der letzte Vergleich zurück, solange seine temporären Dateien noch existieren (bis ComfyUI neu startet).
