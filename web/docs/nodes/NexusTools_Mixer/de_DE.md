# Mixer - NexusTools {#mixer-nexustools}

Mischt bis zu zehn Audiospuren zu einem Stereo-Ergebnis, wie ein kleines Mischpult direkt in ComfyUI.

Damit stellen Sie Pegel (Level) und Panorama (Pan) jeder Spur ein, schalten Spuren stumm oder solo, behalten mit Regionen nur bestimmte Teile, formen den Klang mit einem grafischen EQ und einer FX-Kette und hören alles live ab, bevor Sie den Workflow ausführen. Presets, Pegelanzeigen und Pause sind eingebaut. Der Mixer normalisiert und begrenzt das Audio nie: Die Pegel, die Sie einstellen, sind die Pegel, die Sie bekommen.

## Aufbau {#layout}

Der Titel jedes Kanalzugs nennt seinen Namen, ein Symbol für seine Kanäle und seine Samplerate, sobald diese bekannt sind, zum Beispiel
**Track 1 · 48 kHz** (der Master ist immer stereo, in der Samplerate der Einstellung [Mixer Sample Rate](#sample-rate)). Die Zeile unter
jeder Wellenform zeigt **Start** und **End** der ausgewählten Region (tippen Sie einen Wert ein und drücken Sie Enter, um ihn zu
übernehmen), das Audio (zum Beispiel **Mono · 48 kHz · Src: 31.00 s**) und die Länge, die sein FULL / TRIM / MERGE ergibt (zum Beispiel
**TRIM: 12.00 s**). Der Zähler in der Schaltflächenzeile zeigt die Position des Abspielkopfs.

![Der Mixer: die Zeile Pause | Pass, der Master-Kanalzug und zwei Spuren mit ihren Wellenformen, Regionen, Fadern und Pegelanzeigen](asset/help/nodes/nexustools_mixer_01_main.webp)

Von oben nach unten: die Sockets des Nodes, **Pause | Pass**, die Zeile mit [Collapse All](#collapse), [Reset All](#reset-all), der Statuszeile und **Continue**, der
Kanalzug **Master** (die Summe, von den Spuren abgesetzt), dann **Track 1** bis **Track 10**.

Jeder Kanalzug hat seinen Titel; seine Schaltflächen **Play**, **Loop** (das Wiederholungssymbol), **Loop to Master** (bei einer Spur: das Wiederholungssymbol zwischen zwei Balken), **Clear** (das Radiergummisymbol),
**EQ**, **FX** und **FULL | TRIM | MERGE** (eine Spur hat zusätzlich **M**, **S** und ihren Ein-/Aus-Schalter); seine Wellenform mit einem
senkrechten **Level**-Fader und einer Pegelanzeige rechts daneben (bei einer Spur zusätzlich der Regler [Pan](#pan) unter dem Level-Feld);
und, wenn geöffnet, seine EQ- und FX-Bereiche unter der Wellenform.

| Sockets | Bedeutung |
| --- | --- |
| `track_1` ... `track_10` (Eingänge) | Das Audio jeder Spur. |
| `master`, `track_1` ... `track_10` (Ausgänge) | Der Stereo-Mix und jede Spur so, wie der Mixer sie hört (siehe [Spuren](#tracks)). |
| `preset` (Eingang und Ausgang) | Ein vollständiges Mixer-Preset (siehe [Presets](#presets)). |
| `master_preset`, `track_N_preset` (Eingänge und Ausgänge) | Das Preset eines einzelnen Kanalzugs. |
| **FX**-Eingänge: `track_1_fx` ... `track_10_fx`, `master_fx` | Der [FX Loader](#doc/nodes/NexusTools_FxLoader) jedes Kanalzugs (siehe [EQ und FX](#eq-and-fx)). |
| **VU**-Ausgänge: `track_1_vu` ... `track_10_vu`, `master_vu` | Die Pegelanzeige jedes Kanalzugs, für ein [VU Meter](#doc/nodes/NexusTools_VUMeter) (siehe [VU-Ausgänge](#vu-outputs)). |

Die Audio-Sockets sowie Eingang und Ausgang des vollständigen **preset** bilden die eigenen Socket-Zeilen ganz oben am Node. Der
**FX**-Eingang jedes Kanalzugs sitzt am linken Ende seiner Schaltflächenzeile, sein **VU**-Ausgang am rechten Ende, beschriftet mit **FX**
und **VU**. Auf dem klassischen Canvas sitzt der eigene Preset-Socket jedes Kanalzugs (**master_preset**, **track_N_preset**) in dessen
Titelzeile; mit Nodes 2.0 bleiben die Preset-Sockets in der Socket-Liste des Nodes: zuerst die Audio-Sockets und das vollständige Preset,
dann die Presets der Kanalzüge.

## Spuren {#tracks}

- Der Eingang **track_1** ist von Anfang an da. Sobald er verbunden ist, erscheint **track_2**, sobald dieser verbunden ist, **track_3**,
  und so weiter bis **track_10**. Eine verbundene Spur bleibt immer sichtbar, ebenso alle Spuren davor, und das Entfernen einer Verbindung
  verschiebt nie eine andere Spur: track_3 bleibt Track 3. Eine angezeigte Spur ohne verbundenes Audio zeigt nur ihren Titel und ihre
  Sockets. Alle zehn Spuren funktionieren gleich; mit vielen Spuren wird der Node einfach höher.
- Die Ausgänge **track_1** bis **track_10** liefern jede Spur so, wie der Mixer sie hört: mit ihrem Pegel, außerhalb ihrer Regionen stumm,
  auf ihrer eigenen Timeline **FULL / TRIM / MERGE**, durch ihren EQ und ihre FX (bei einer Stereo-Spur auch mit ihrem Pan) und ganz stumm,
  wenn die Spur ausgeschaltet ist. Jeder Ausgang behält die eigenen Kanäle (eine Mono-Spur bleibt mono) und Clips seiner Spur, in der
  Samplerate der Einstellung [Mixer Sample Rate](#sample-rate). Der Ausgang einer Spur ohne verbundenes Audio liefert Stille, so lang wie
  der Ausgang **master** und mit dessen Clips und Kanälen: Ein Node, der ihn liest, läuft trotzdem, und nichts davon erreicht den Master.
- Der Ausgang **master** ist immer da und immer **stereo**. Jede eingeschaltete Spur geht so hinein, wie sie herauskommt (Pegel, Regionen,
  ihr eigenes FULL / TRIM / MERGE, EQ, FX, Pan): eine **Mono**-Spur an ihrer [Pan](#pan)-Position (in der Mitte spielt sie auf beiden
  Seiten etwa 3 dB leiser und klingt so genauso laut wie vorher), eine **Stereo**-Spur unverändert. Die Spuren werden vom Anfang an
  summiert (eine kürzere Spur wird mit Stille aufgefüllt); danach werden die Master-Timeline (**FULL / TRIM / MERGE**), EQ und FX des
  Masters und das **Master Level** angewendet. Der Mix wird **nicht normalisiert, nicht begrenzt und nicht abgeschnitten**: Laute Spuren
  können über die Vollaussteuerung hinausgehen.
- Jede Spur muss mono oder stereo sein und dieselbe Anzahl Clips haben; andernfalls nennt der Mixer die abweichende Spur. Die Sampleraten
  der Spuren dürfen sich unterscheiden ([Samplerate](#sample-rate)).

## Samplerate {#sample-rate}

Jeder Mixer arbeitet mit einer einzigen Samplerate: der Einstellung **Mixer Sample Rate** in den NexusTools-Einstellungen
(**NexusTools > Audio**: 44,1 kHz, standardmäßig **48 kHz**, oder 96 kHz). Eine Spur mit einer anderen Rate wird beim Eintritt in den
Mixer automatisch umgerechnet, noch vor Pegel, Regionen, EQ und FX, sodass sich Spuren mit unterschiedlichen Raten zusammen mischen
lassen. Die Ausgänge **track_N** und **master** laufen mit dieser Samplerate. Die Nodes vor dem Mixer, etwa Load Audio, behalten ihr Audio
in dessen eigener Rate.

- Live rechnet der Browser die Spuren um; eine Ausführung verwendet einen hochwertigen Konverter. Beide erhalten Timing und Tonhöhe jeder
  Spur; nur die letzten Bits der Samples können sich unterscheiden.
- Eine Änderung der Einstellung stoppt die Wiedergabe des Mixers; das nächste Play und die nächste Ausführung verwenden die neue Rate. Ein
  Mixer, der auf Continue wartet, behält das Audio seiner Ausführung: Führen Sie den Workflow nach einer Änderung der Rate erneut aus.
- 96 kHz braucht mehr Rechenleistung und Arbeitsspeicher, live wie bei Ausführungen.
- Es ist Ihre persönliche Einstellung, nicht die des Workflows: Sie wird nie in einem Workflow oder Preset gespeichert. Öffnet jemand mit
  der Einstellung 96 kHz einen Workflow, läuft er bei ihm mit 96 kHz.
- Der Titel einer Spur zeigt die eigene Rate ihrer Quelle, der Titel des Masters die Mixer Sample Rate.

## Wellenformen {#waveforms}

Die Wellenform einer Spur erscheint schon vor jeder Ausführung, wenn ihr Audio tatsächlich bekannt ist:

- bei einem **Load Audio - NexusTools**, der eine Datei liest, ist die Wellenform das, was er liefert: seine Regionen mit seinem
  FULL / TRIM / MERGE oder die eine Region, die seine Eingänge `start_seconds` / `duration_seconds` ergeben, sobald deren Werte bekannt
  sind (ein Start Seconds, ein Duration Seconds oder ein konstanter Float);
- bei einem anderen Datei-Loader, etwa dem Core-Node Load Audio, die ganze Datei.

Ändern Sie diese Datei, diese Auswahl oder diesen Wert, wird die Wellenform aktualisiert. Audio, das andere Nodes berechnen, oder ein
Zeitwert, den ein anderer Node berechnet, ist erst bekannt, wenn der Workflow gelaufen ist: Die Wellenform erscheint dann nach der
Ausführung. Nach einer Ausführung zeigt jede Spur das Audio, das sie tatsächlich erhalten hat, solange ihre Quelle die dieser Ausführung
ist (bei einem Load Audio: dieselbe Datei, dieselben Regionen, derselbe Modus und dieselben Zeit-Eingänge; eine Änderung vor dem Node, der
einen Zeitwert berechnet, wird erst bei der nächsten Ausführung erkannt). Solange der Mixer in Pause wartet, zeigt er das Audio der
angehaltenen Ausführung. Nach dem Neuladen der Seite kehren die Wellenformen der letzten Ausführung zurück, solange ComfyUI deren temporäre
Dateien noch hat.

**Last Run**: Stellen Sie eine Ausführung in die Warteschlange, die dem Mixer neues Audio bringt (der Mixer läuft darin mit, oder ein Node
davor, etwa beim Generate eines Voice Changer oder bei einem Node, der vor dem Mixer anhält), wird jede Spur, die das Audio einer
Ausführung zeigt, abgedunkelt und mit **Last Run** markiert (auch der Master, solange er eine solche Spur mischt), bis der Mixer selbst das
Audio dieser Ausführung erhält. Es ist das Audio der vorherigen Ausführung, als Referenz aufbewahrt; eine Spur, die ihre bekannte Quelle
zeigt, wird nie markiert. Eine Ausführung, die den Mixer nicht erreicht (sie hält vorher an oder schlägt fehl), lässt die Markierung
stehen.

Der **Master** ist ein **Live-Monitor** des Mixes: Er spielt die angezeigten Spuren, im Browser nach denselben Regeln gemischt wie bei der
Ausführung (Pegel, Regionen, FULL / TRIM / MERGE, EQ, FX und Pan jeder Spur, Mono in Stereo, Auffüllen, Summe, dann FULL / TRIM / MERGE,
EQ, FX und Level des Masters; nie normalisiert oder begrenzt). Bewegen Sie einen Fader oder ändern Sie eine Region, während der Master
spielt: Sie hören es sofort, und die Wiedergabe läuft an derselben Stelle der Musik weiter. Nichts wird neu geladen, und keine Ausführung
ist nötig. Seine Wellenform ist dieser Mix vor dem FULL / TRIM / MERGE des Masters, maßstabsgetreu gezeichnet (volle Höhe ist
Vollaussteuerung), mit dem Master Level; sie wird kurz nach einer Änderung neu gezeichnet, ohne den Klang zu unterbrechen. Der Monitor
braucht Mono- oder Stereo-Spuren: Andernfalls nennt der Master den Grund und spielt nichts, und die Ausführung verweigert den Mix. Der
Monitor dient zum Hören und Ansehen: Die Ausgänge stammen immer aus der Ausführung und stimmen mit ihr überein.

Schlägt eine Ausführung im Mixer fehl, zeigt seine Statuszeile (unter Pause | Pass) **Last run failed** mit dem Grund; die Kanalzüge
behalten, was sie vorher angezeigt haben.

Die Maus auf einer Wellenform:

- Ein **Klick** stoppt einen spielenden Kanalzug an der aktuellen Stelle. Auf einem gestoppten Kanalzug spielt er bis zum Ende des Audios
  (mit **Loop** die ganze Wellenform in Schleife): ab dem Abspielkopf, wenn es keine Region gibt oder der Abspielkopf schon in einer Region
  steht; sonst ab dem Anfang der angeklickten Region oder der ersten Region. Der Klick wirkt eine Fünftelsekunde später, damit ein
  Doppelklick nichts abspielt.
- Der Abspielkopf bewegt sich nur über sein **Dreieck**: Ziehen Sie es, folgt die Linie, und Sie hören das Audio an den Stellen, die es
  überstreicht. Wo Sie loslassen, steht der neue Abspielkopf; ein spielender Kanalzug spielt von dort weiter.
- Eine Bewegung über **5 Pixel** ist ein Ziehen, kein Klick: Auf freier Fläche zeichnet sie eine Region, innerhalb einer Region verschiebt
  sie diese, an einer Kante ändert sie ihre Größe. Jeder Kanalzug, auch der **Master**, kann beliebig viele Regionen haben. Eine Region,
  die Sie zeichnen, verschieben oder in der Größe ändern, stoppt an ihren Nachbarn: Regionen überlappen sich nie und werden nie
  zusammengefügt (zwei Regionen dürfen sich berühren).
- Ein Druck auf eine Region **wählt** sie **aus** (etwas heller); **Delete** oder **Backspace** entfernt sie dann (nur die Wellenform nimmt
  die Taste an, nie der Node).
- Ein **Doppelklick** bewirkt nichts: Er entfernt keine Region, verschiebt nichts, und keiner seiner beiden Klicks startet oder stoppt die
  Wiedergabe.
- Die Schaltfläche **Clear** (der Radiergummi) entfernt alle Regionen ihres Kanalzugs und sonst nichts: Die Regionen der anderen
  Kanalzüge, der Abspielkopf, die Wiedergabe, Loop, FULL / TRIM / MERGE, der Pegel und der Schalter bleiben unverändert.

Die Schaltfläche **Play** verhält sich anders als ein Klick: Sie spielt den Ausgang des Kanalzugs in seinem eigenen Modus. In **FULL**
spielt Play vom Abspielkopf bis zum Ende, unabhängig von den Regionen, und **Loop** wiederholt die ganze Timeline. In **TRIM** oder
**MERGE** spielt Play vom **Anfang der ersten bis zum Ende der letzten Region**, egal wo der Abspielkopf steht: einmal oder mit **Loop** in
Schleife. Eine Spur spielt **ihren Ausgang**: In FULL und TRIM bleiben die Lücken zwischen ihren Regionen stumm, in MERGE folgen ihre
Regionen lückenlos aufeinander (siehe [Spur-Timeline](#track-timeline-full-trim-merge)). Ein erneuter Druck auf Play hält an. Es spielt
immer nur ein Kanalzug: Play auf irgendeinem Kanalzug, auch auf dem Master, stoppt alle anderen (auch einen, der in Schleife läuft; dieser
startet nicht wieder).

**Die Regionen einer Spur sind die Stellen, an denen sie aktiv ist.** Ohne **Region** ist die ganze Spur aktiv. Mit **einer oder mehreren
Regionen** sind nur die Teile darin zu hören: Außerhalb aller Regionen ist die Spur stumm (in ihrem Ausgang, im Master und wenn Sie die
Spur abspielen), und die Lücken zwischen den Regionen bleiben Lücken. Innerhalb der Regionen spielt die Spur an ihrer Stelle: Nichts wird
an den Anfang verschoben, gekürzt oder zusammengefügt. Entfernen Sie alle Regionen, ist die ganze Spur wieder da. Regionsgrenzen rasten am
nächstgelegenen Sample ein, wie in Load Audio. Die Regionen des **Masters** wirken auf den Mix (siehe
[Master-Timeline](#master-timeline-full-trim-merge)).

## Spur-Timeline: FULL / TRIM / MERGE {#track-timeline-full-trim-merge}

Jede Spur hat ihr eigenes **FULL | TRIM | MERGE** (FULL bei einer neuen Spur). Es formt den **Ausgang** dieser Spur: was **track_N**
liefert, was die Spur abspielt und was sie in den Master einbringt. Ihre Wellenform ändert sich nicht: Sie bleibt die **Quelle**, auf der
Sie die Regionen zeichnen und bearbeiten. Ein Beispiel mit Regionen bei 8-12 s, 20-26 s und 40-43 s:

- **FULL**: Die Regionen bleiben an ihrer Stelle auf der Timeline der Quelle, außerhalb davon ist es still (der Ausgang hat die Länge der
  Quelle).
- **TRIM**: Nur die Zeit vor der ersten und nach der letzten Region fällt weg. Der Ausgang ist die Quelle von 8 bis 43 s, beginnend bei 0:
  35 s lang, die Stille von 12 bis 20 s und von 26 bis 40 s ist weiterhin da.
- **MERGE**: die Regionen nacheinander, in ihrer Reihenfolge in der Quelle, ohne Lücke: 4 + 6 + 3 = 13 s.

Ohne Region verhalten sich TRIM und MERGE wie FULL. Eine Spur in TRIM oder MERGE, deren Regionen überhaupt kein Sample enthalten, stoppt
die Ausführung mit einer eindeutigen Meldung.

TRIM und MERGE verschieben diese Spur gegenüber den anderen: Im Beispiel legt MERGE die Sekunde 8 der Quelle auf 0 s. Genau das ist der
Schnitt: Nichts richtet die Spuren wieder aus. Während eine Spur spielt, zeigt ihr Abspielkopf den Moment der **Quelle**, den sie gerade
spielt: In MERGE springt er vom Ende einer Region zum Anfang der nächsten. Ein Klick in eine Region startet bei dieser Region (in MERGE an
ihrer Stelle im zusammengefügten Ausgang). Wechseln Sie den Modus einer Spur, während der Master spielt, bleibt diese Spur am selben
Moment ihrer Quelle (ein Moment, den MERGE entfernt, springt zur nächsten Region; bleibt keine übrig, ist die Spur ab dort stumm), und der
Master spielt weiter.

## Dieselbe Quelle auf mehreren Spuren {#same-source-on-several-tracks}

Ein und derselbe Audioausgang kann nicht zwei Spuren speisen: Die neue Verbindung wird abgelehnt, die erste bleibt, und der Mixer nennt
die Spur, die ihn bereits hat. Es zählt nur genau derselbe Ausgang (ein Reroute dazwischen ändert nichts): Ein anderer Ausgang desselben
Nodes oder ein anderer Loader derselben Datei ist eine andere Quelle und wird angenommen.

## Spurschalter {#track-switch}

Der kleine Schalter am rechten Ende der Schaltflächen jeder Spur ist **grün**, wenn die Spur eingeschaltet ist, und **rot**, wenn sie
ausgeschaltet ist. Eine ausgeschaltete Spur ist stumm: Sie verschwindet aus dem Master (Sie hören es sofort, auch während der Master
spielt), ihr Ausgang **track_N** liefert Stille mit derselben Länge, Samplerate, Kanal- und Clip-Anzahl (und mit der Länge ihres eigenen
FULL / TRIM / MERGE), und auch das Abspielen der Spur auf ihrem eigenen Kanalzug bleibt stumm. Sie zählt nicht für FULL, TRIM oder MERGE
des Masters. Nichts geht verloren: Wellenform, Regionen, Pegel und Preset bleiben, wie sie sind, und wenn Sie die Spur wieder einschalten,
ist alles wieder da. Eine Ausführung, bei der alle verbundenen Spuren ausgeschaltet sind, stoppt mit einer eindeutigen Meldung, ebenso eine
Ausführung ohne verbundene Spur.

## Mute und Solo {#mute-and-solo}

**M** (Mute) und **S** (Solo) in den Schaltflächen jeder Spur bestimmen nur, was der **Master** hört. Der eigene Ausgang **track_N** einer
Spur und die Wiedergabe auf ihrem eigenen Kanalzug ändern sich dadurch nie (dafür ist der Spurschalter da).

- **Mute**: Die Spur wird aus dem Master herausgenommen.
- **Solo**: Sobald eine **eingeschaltete** Spur auf Solo steht, hört der Master nur noch die Solo-Spuren. Mehrere Solo-Spuren sind
  gemeinsam zu hören.
- Mute hat Vorrang: Eine Solo-Spur, die zugleich stummgeschaltet ist, bleibt stumm, und die anderen Spuren bleiben draußen. Der Master ist
  dann stumm; er greift nicht auf sie zurück.
- Solo auf einer Spur, die ausgeschaltet ist oder deren Audio nicht verbunden ist, filtert nichts.

Beides ist sofort zu hören, auch während der Master spielt, und die Wellenform des Masters folgt. Die **FULL**-Länge des Masters (die
längste eingeschaltete Spur) ändert sich dadurch nie, sodass Abspielkopf und Regionen des Masters bleiben, wo sie sind. In **TRIM** und
**MERGE** ohne Master-Region bestimmen nur die Spuren, die der Master hört, welche Teile behalten werden. Hört der Master überhaupt keine
Spur, ist er in jedem Modus Stille über die FULL-Länge.

## Master-Timeline: FULL / TRIM / MERGE {#master-timeline-full-trim-merge}

**FULL | TRIM | MERGE** in den Schaltflächen des Masters wählt die Timeline des Masters (FULL bei einem neuen Mixer), unabhängig von den
eigenen Modi der Spuren. Es arbeitet mit den Spuren so, **wie sie** aus ihrem eigenen FULL / TRIM / MERGE **herauskommen**: Eine Spur in
MERGE zählt von 0 bis zum Ende ihres zusammengefügten Ausgangs, nie zu ihren Zeiten in der Quelle. Die Wellenform des Masters zeigt immer
diesen ganzen **Mix**, von 0 bis zum Ende des längsten Ausgangs einer **eingeschalteten** Spur, unabhängig von ihrem Modus.

Der Master kann eigene **Regionen** haben, die Sie auf seiner Wellenform zeichnen. Für sie gelten dieselben Regeln wie für die Regionen
einer Spur, nur auf dem Mix:

- **FULL**: der ganze Mix, außerhalb der Regionen des Masters stumm.
- **TRIM**: vom Anfang der ersten bis zum Ende der letzten Region des Masters, beginnend bei 0; die Lücken dazwischen bleiben stumm.
- **MERGE**: nur die Regionen des Masters, lückenlos aneinandergereiht (zwei Regionen, die sich berühren, bilden ein Stück).

Eine Master-Region, die über das Ende des Mixes hinausreicht, wird dort abgeschnitten. Enthalten in TRIM oder MERGE die Regionen nichts
vom Mix, stoppt die Ausführung mit dem Grund (auch der Master zeigt ihn an).

**Ohne Master-Region** behalten TRIM und MERGE das, was die Spuren **aktiv** machen: Eine Spur ist innerhalb ihrer Regionen aktiv, ohne
Region durchgehend; ausgeschaltete Spuren zählen nie.

- **FULL**: Der Master läuft von 0 bis zum Ende des längsten Ausgangs einer **eingeschalteten** Spur. Spurregionen schalten nur stumm: Sie
  kürzen ihn nicht.
- **TRIM**: Nur die ungenutzte Zeit am Anfang und am Ende fällt weg. Der Master läuft vom ersten bis zum letzten Moment, in dem irgendeine
  Spur aktiv ist, die er hört (Mute / Solo), und beginnt dort bei 0. Stille zwischen aktiven Teilen **bleibt erhalten**.
- **MERGE**: Nur die aktiven Teile werden behalten, **lückenlos aneinandergereiht**: Die stillen Lücken, in denen keine Spur aktiv ist,
  die er hört, werden **entfernt**. Teile mehrerer Spuren, die sich überlappen oder berühren, zählen als ein Teil (nichts wird doppelt
  abgespielt).

Ein Beispiel, beide Spuren in FULL: Track 1 mit den Regionen 5-10 s und 20-25 s, Track 2 mit den Regionen 8-15 s und 30-35 s. Zusammen
sind sie aktiv von 5 bis 15 s, von 20 bis 25 s und von 30 bis 35 s.

- FULL: die ganzen Spuren, ab 0.
- TRIM: 5 bis 35 s, also 30 s lang; die Stille von 15 bis 20 s und von 25 bis 30 s ist weiterhin da.
- MERGE: 5-15 s, dann 20-25 s, dann 30-35 s, direkt hintereinander: 20 s lang. Master 0-10 s entspricht 5-15 s der Musik, Master 10-15 s
  entspricht 20-25 s, Master 15-20 s entspricht 30-35 s.

Dieselben Spuren mit Track 1 in **MERGE** (10 s: seine 5-10 s, dann seine 20-25 s) und Track 2 in **TRIM** (seine 8 bis 35 s: 27 s, aktiv
0-7 s und 22-27 s): Master FULL ergibt 27 s (nicht 40); TRIM ebenfalls 27 s (von 0 bis 27 s ist etwas aktiv); MERGE behält 0-10 s und
22-27 s: 15 s.

Modus und Regionen des Masters ändern gleichermaßen, was Sie hören, die Länge des Masters und den Ausgang **master** der nächsten
Ausführung; die Ausgänge **track_N** folgen ihrer eigenen Spur, nie dem Modus oder den Regionen des Masters. Jeder EQ, jede FX-Kette und
jeder Pegel wird genau einmal angewendet. Während der Master spielt, folgt der Abspielkopf jeder Spur dem Moment der Quelle, den sie
spielt, und springt dort, wo das MERGE des Masters oder das eigene TRIM / MERGE der Spur etwas auslässt.

Wellenform, Regionen und Abspielkopf des Masters liegen auf dem Mix: Ein Wechsel des Master-Modus verschiebt keines davon. Eine Änderung an
einer Spur, die den Mix verschiebt (eine Region aufgezogen, verschoben, in der Länge geändert oder entfernt, eine Spur ein- oder
ausgeschaltet, eine andere Quelle, das eigene FULL / TRIM / MERGE einer Spur), lässt die Regionen des Masters an ihrer Stelle auf dem Mix:
Prüfen Sie sie nach einer solchen Änderung. Ein spielender Master läuft am selben Moment der Musik weiter (ein Moment, der nicht mehr
behalten wird, springt zum Anfang des nächsten behaltenen Teils; nach dem letzten stoppt die Wiedergabe am Ende). Hat sich die eigene
Timeline einer Spur verschoben (ihr Modus, ein TRIM-Anfang oder eine MERGE-Region, die länger oder kürzer wurde), folgt der Master dem
Audio **dieser Spur**. Loop bleibt, wie es ist.

**Workflows und Presets, die vor den Master-Regionen gespeichert wurden** (Schema 10 und älter), können eine Master-Region enthalten, die
nur festlegte, was Play abspielte. Sie bleibt genau das, eine **Wiedergabe-Region**, blass auf der Wellenform des Masters gezeichnet: Play
und Loop spielen sie ab, und der Ausgang **master** ist derselbe wie zuvor. Ziehen Sie eine Master-Region auf, ersetzt sie diese durch
Regionen der neuen Art; **Clear** entfernt sie.

## Master Duration {#master-duration}

Das Menü **Duration** am Ende der Speed-und-Pitch-Zeile des Masters wählt, was die Länge des Mixes bestimmt:

- **Auto (Longest)** (Standard): die längste aktivierte Spur, wie oben beschrieben.
- **Track 1** bis **Track 10**: Der Mix ist genau so lang wie diese Spur, wie sie in den Mix eingeht: ihre Speed, ihr FULL / TRIM /
  MERGE und, wenn einer ihrer Effekte **Extend Duration** eingeschaltet hat, der Nachklang, den ihre Effekte bekommen. Längere Spuren
  werden dort abgeschnitten, kürzere mit Stille aufgefüllt.

Beispiel: Track 1 eine Stimme von 10 s, Track 2 ein Geräusch von 40 s, Track 3 eine Musik von 25 s, **Duration** auf **Track 1**: Der
Mix ist 10 s lang; Geräusch und Musik sind nur in diesen 10 s zu hören und enden dort.

Wählbar sind nur Spuren mit verbundenem Audio, die Loop to Master nicht verwenden (nur diese stehen im Menü, mit ihrer eigenen Nummer). Mute, Solo und der
Spurschalter ändern sie nie. Verliert die gewählte Spur ihr Audio, springt das Menü auf **Auto (Longest)** zurück. Die gewählte Spur
kann Loop to Master nicht einschalten (die Meldung sagt warum); ein Preset, das beides setzt, schaltet die Schleife aus.

Die Spuren selbst werden nie gekürzt: Wellenformen, Regionen, Einstellungen, eigene Wiedergabe und die Ausgänge **track_N** bleiben
vollständig. Wellenform, Wiedergabe, Abspielkopf und Ausgang **master** des Masters verwenden die neue Länge. Die Regionen des Masters
behalten ihre Werte: Ihr Teil innerhalb des Mixes wird verwendet, und sie kommen ganz zurück, wenn der Mix wieder länger wird. In TRIM
oder MERGE enthalten Master-Regionen, die ganz nach dem Ende liegen, nichts und stoppen den Run mit dem Grund (in FULL ist der Mix dort
still). FULL / TRIM / MERGE, Volume Envelope, EQ, FX (mit ihrer Extend Duration), Speed und Pitch des Masters kommen danach: Die Master-
Speed und ein Extend-Nachklang können die Endlänge noch ändern.

Die Wahl wird mit dem Workflow gespeichert und reist in Mixer- und Master-Presets mit (ein Preset ohne sie: **Auto (Longest)**); Reset All
setzt sie auf Auto zurück.

## Level {#level}

Der senkrechte Fader rechts neben jeder Wellenform stellt den Pegel (**Level**) des Kanalzugs in dB ein, von -60,0 bis +12,0 dB in
Schritten von 0,1 dB (Standardwert 0,0 dB). Das Feld darunter zeigt den Wert und nimmt eine Eingabe an; ein Wert außerhalb des Bereichs
wird in den Bereich zurückgeholt. Ein Doppelklick auf den Fader setzt ihn auf 0,0 dB zurück.

Level ist eine reine Lautstärkeänderung. -60 dB ist sehr leise, aber nicht stumm; +12 dB ist die vierfache Amplitude und kann über die
Vollaussteuerung hinausgehen (nichts begrenzt sie). Der Level-Wert einer **Spur** ändert den Ausgang dieser Spur und ihren Anteil am
Master; der Level-Wert des **Masters** ändert nur den Ausgang master. Eine Pegeländerung hören Sie sofort, ohne den Workflow auszuführen, auch
während der Master spielt. Level wird mit dem Workflow gespeichert und in Presets mitgenommen; Continue verwendet Pegel und Regionen so,
wie sie in dem Moment sind, in dem Sie es drücken.

## Pan {#pan}

Jede Spur hat unter ihrem Level-Feld einen Schieberegler **Pan**: von -1.00 (links) über 0 (Mitte, die Markierung) bis +1.00 (rechts), in
Schritten von 0,01. Sein Wert steht in seinem Tooltip; ein Doppelklick setzt ihn auf die Mitte zurück. Der Master hat keinen Regler Pan.

- Eine **Stereo**-Spur wird in ihrem eigenen Ausgang **track_N** im Panorama verschoben und geht dann unverändert in den Master. In der
  Mitte ändert sich nichts.
- Eine **Mono**-Spur behält in **track_N** ihren einen Kanal: Ihr Pan bestimmt nur, wo sie im Master sitzt (in der Mitte spielt sie auf
  beiden Seiten gleich laut).

Pan ist sofort zu hören, auch während der Master spielt, und die Ausführung wendet dasselbe Panorama an wie der Browser. Es wirkt nach EQ
und FX der Spur. Pan wird mit dem Workflow gespeichert und in Spur-Presets mitgenommen.

## Speed und Pitch {#speed-and-pitch}

Jeder Kanalzug, auch der Master, hat unter seiner Infozeile eine Zeile **Speed** und eine Zeile **Pitch**, mit denselben Reglern,
Bereichen und derselben Verarbeitung wie der Voice Changer. Jede Zeile besteht aus einem Schieberegler mit seinem Feld; ein Doppelklick
auf den Regler setzt ihn auf seinen Standardwert zurück. Während ein Kanalzug spielt, ist jede Änderung sofort zu hören, schon beim Ziehen.

- **Speed**: 0,50× bis 2,00× in Schritten von 0,01, Standard **1.00×**. Schneller oder langsamer, die Tonhöhe bleibt.
- **Pitch**: -12 bis +12 Halbtöne in Schritten von 0,1, Standard **0**. Höher oder tiefer, die Länge bleibt. Die Formanten (die
  Resonanzen, die einer Stimme ihren Charakter geben) wandern mit der Tonhöhe, sodass sich auch der Charakter einer Stimme ändert.

Ein eingetippter Wert außerhalb seines Bereichs wird abgelehnt (das Feld wird rot): Nichts wird je stillschweigend begrenzt.

Speed und Pitch **einer Spur** wirken **zuerst** auf **ihre ganze Quelle**; danach folgen Pegel, Regionen, FULL / TRIM / MERGE, EQ, FX und
Pan. Ihre Wellenform zeigt diese veränderte Quelle (ihre Länge geteilt durch Speed) mit den Regionen an der Stelle, an der sie darauf
liegen; die Felder **Start** / **End**, die Infozeile und der Abspielkopf beziehen sich auf diese Zeit. Die Regionen werden in den eigenen
Sekunden der Quelle gespeichert: Mit Speed zurück auf 1,00× erhalten Sie genau dieselben Grenzen. Während Sie den Speed-Regler einer Spur
ziehen, hören Sie die Änderung sofort; Wellenform, Regionen und Position folgen, wenn Sie den Regler loslassen.

Speed und Pitch **des Masters** wirken auf den Mix nach seinem FULL / TRIM / MERGE und seinen Regionen, vor seinem EQ, seinen FX und
seinem Level: der ganze Mix schneller oder langsamer, höher oder tiefer. Wellenform und Regionen bleiben die des Mixes; ihre Zeiten werden
geteilt durch seinen Speed angezeigt, und seine Regionen werden in der eigenen Zeit des Mixes gespeichert (1,00× ergibt wieder dieselben
Grenzen). Der eigene Ausgang einer Spur enthält nie Speed oder Pitch des Masters. Im Master spielt eine Spur mit ihrem eigenen Speed mal
dem des Masters: insgesamt 0,25× bis 4,00×, immer erlaubt.

Live-Wiedergabe und Ausführung verwenden dasselbe Verfahren, aber nicht dieselben Samples: Sie klingen gleich, sind aber nicht identisch.
Live gehen bei einer kombinierten Geschwindigkeit über 1× die allerhöchsten Frequenzen verloren (bei 48 kHz über 12 kHz bei 2×, über 6 kHz
bei 4×); die Ausführung behält sie. Live fügen Speed und Pitch 40 bis 200 ms Verzögerung zwischen Play und dem Klang ein; der Abspielkopf
folgt dem, was Sie hören. Bei 1,00× und 0 auf allen Kanalzügen spielt der Mixer genau so wie ohne diese Regler, und Workflows und Presets,
die vor ihrer Einführung gespeichert wurden, klingen genau wie vorher. Speed und Pitch werden mit dem Workflow gespeichert, in Presets
mitgenommen und von Continue verwendet.

## Loop to Master {#loop-to-master}

Jede Spur hat rechts neben **Loop** eine Schaltfläche **Loop to Master** (das Wiederholungssymbol zwischen zwei Balken). Beide
sind unabhängig voneinander und können gleichzeitig eingeschaltet sein:

- **Loop** (die Wiedergabeschleife) wiederholt nur, was Sie gerade anhören; der Lauf ändert sich nicht.
- **Loop to Master** verändert die Spur selbst: Ihre Region wird bis zum Ende des Masters wiederholt, beim Abhören wie im Lauf (auch ihr
  Spurausgang). Typische Anwendungen: Atmo, ein Musikbett, ein Motor oder eine Maschine, eine Menschenmenge, jeder sich wiederholende
  Klang.

**Das Bedienfeld.** Die Schaltfläche öffnet oder schließt das Bedienfeld **Loop to Master** der Spur, unter Speed und Pitch, durch eine
Linie abgesetzt wie der Editor der Lautstärkehüllkurve. Bedienfeld anzeigen und Schleife einschalten sind getrennt: **Power** im
Bedienfeld schaltet sie ein oder aus, **Reset** (Radiergummi) setzt Start Offset und Phase Offset auf 0 s und Crossfade auf 10 ms zurück
(Ein / Aus, die Region und der Rest der Spur bleiben), **Close** blendet das Bedienfeld aus und lässt die Schleife, wie sie ist. Beim
allerersten Öffnen des Bedienfelds einer Spur, die schleifen kann, schaltet sich die Schleife ein; danach ändert Öffnen oder Schließen sie
nie. Bei geschlossenem Bedienfeld zeigt die Schaltfläche einen farbigen Punkt, solange die Schleife eingeschaltet ist. Mehrere Bedienfelder
können gleichzeitig offen sein, neben den Editoren der Lautstärkehüllkurve.

Jede Einstellung hat einen Schieberegler und ein Feld. Ziehen Sie den Regler (übernommen wird beim Loslassen: ein einziger
Rückgängig-Schritt) oder tippen Sie einen Wert: Enter übernimmt ihn, Escape stellt das Feld wieder her, Pfeil nach oben / unten ändert ihn
um einen Schritt (mit Umschalt um zehn).

**Voraussetzungen.** Das Audio der Spur, der Modus **TRIM** und **genau eine Region**: Diese Region wird wiederholt. FULL, MERGE, TRIM
ohne Region oder mit mehreren Regionen werden abgelehnt: *Loop to Master requires TRIM mode with exactly one region.* Außerdem braucht es
eine weitere eingeschaltete Spur, die nicht schleift, um die Länge festzulegen: *Loop to Master requires at least one non-looping track
to define the Master duration.* Wird eine aktive Schleife unmöglich (anderer Modus, Region hinzugefügt oder entfernt, letzte andere Spur
ausgeschaltet oder getrennt), schaltet sie sich aus und nennt den Grund. Ihre Regionen werden nie verändert, und ihre Werte bleiben für
das nächste Einschalten erhalten. Ausschalten ist immer möglich.

**Die Master-Dauer**, die sie füllt, ist die Länge der längsten eingeschalteten Spur, die nicht schleift, so wie diese in den Mix
eingeht: mit ihrem Speed, ihrem FULL / TRIM / MERGE und, wenn einer ihrer Effekte **Extend Duration** eingeschaltet hat, dem ganzen
Ausklingen, das ihren Effekten zusteht. Mute und Solo ändern sie nie, und eine schleifende Spur legt sie nie fest. Wiedergabe, die
Wellenform des Masters und der Lauf verwenden dieselbe Dauer. Regionen, FULL / TRIM / MERGE und Speed / Pitch des Masters kommen danach,
wie bei jeder Spur.

Nennt das Menü **Duration** des Masters eine Spur, ist stattdessen deren Länge die Master-Dauer (siehe Master Duration).

- **Start Offset** (Sekunden, Standard 0): wo die Wiederholungen auf der Zeit des Masters beginnen; davor ist die Spur still. Der Regler
  reicht von 0 bis zur Master-Dauer; ein größerer Wert wird darauf begrenzt.
- **Phase Offset** (Sekunden, Standard 0): wo die erste Wiederholung in der Region beginnt. Bei 1 s spielt sie ab 1 s in der Region bis
  zu deren Ende und beginnt dann wieder am Anfang. Es wird keine Stille hinzugefügt. Gemessen wird an der Region, wie sie beim Speed der
  Spur klingt. Der Regler umfasst eine Wiederholung; ein größerer Wert lässt sich eintippen und bleibt erhalten: Er beginnt von vorn, und
  der Hinweis neben dem Feld zeigt die verwendete Position.
- **Crossfade** (Millisekunden, Standard 10, 0 bis 100): Das Ende jeder Wiederholung wird in den Anfang der nächsten übergeblendet, damit
  die Übergänge nicht knacken; bei 0 schließen sie direkt aneinander an. Die Überblendung lässt beide Wiederholungen überlappen, daher
  beginnt jede um so viel früher. Sie beträgt höchstens die Hälfte der Region (der Hinweis zeigt dann den verwendeten Wert).

Die letzte Wiederholung wird genau am Ende des Masters abgeschnitten: Eine 3-s-Schleife in einem 14-s-Master spielt vier ganze
Wiederholungen und 2 s der fünften.

**Speed und Pitch** der Spur wirken zuerst auf die Region; sie wird so wiederholt, wie sie dann klingt. Ihre **Lautstärkehüllkurve** wird
mit der Region wiederholt: Jede Wiederholung erhält den Teil der Kurve, der zu ihr gehört (bei Pre-FX wie bei Post-FX), und an einem
Übergang werden beide Teile wie der Klang übergeblendet. **EQ und FX** der Spur laufen einmal über die ganze wiederholte Spur, ohne an
einem Übergang neu zu starten: Echos, Hall, Modulationen und Funkübertragungen laufen über die Wiederholungen hinweg weiter, und ein
hinzugefügtes Rauschen wie Static spielt vom Start Offset bis zum Ende, auch in Stille innerhalb der Region. Was die Effekte der Spur am
Ende des Masters noch nachklingen lassen, wird in 10 ms ausgeblendet; die Effekte des Masters behalten ihre Extend Duration.

Die Wellenform der Spur bleibt ihr ursprüngliches Audio mit ihrer Region; während der Wiedergabe läuft ihr Abspielkopf innerhalb der
Region im Kreis. Die Wellenform des Masters zeigt die wiederholte Spur. Play, Stop, ein Klick oder das Dreieck irgendwo auf dem Master und
die Wiedergabeschleife funktionieren wie bei jeder Spur. Loop to Master und seine Werte werden mit dem Workflow gespeichert und in
Spur-Presets mitgenommen (ein Preset ohne sie lässt die Schleife ausgeschaltet); Reset All und das Zurücksetzen einer Spur schalten sie
aus.

## Volume Envelope {#volume-envelope}

Jeder Strip, auch der Master, hat nach **FX** eine Schaltfläche **E**. Sie öffnet die **Volume Envelope** des Strips direkt unter
seiner Waveform: seine Lautstärke über die Zeit, auf derselben Zeitachse wie die Waveform. Das Schließen des Editors lässt die
Hüllkurve wirksam. Offen oder geschlossen zeigt **E** einen farbigen Punkt, sobald die Hüllkurve den Klang verändert (an und nicht flach).

Die Skala ist die eines Faders: **+12 dB** oben, **0 dB** auf der helleren Linie (Standard: eine flache Linie, die nichts ändert),
Platz um die üblichen Pegel und echte digitale Stille (**-∞**) unten.

- **Klick auf die Kurve**: dort ein Punkt; die Kurve behält ihre Form.
- **Punkt ziehen**: seine Zeit und sein Pegel. Erster und letzter Punkt bleiben am Anfang und am Ende (nur ihr Pegel ändert sich) und
  lassen sich nicht löschen; Punkte überholen sich nie.
- **Doppelklick auf einen Punkt**: Corner (gerade Linien) oder Smooth (Kurve mit zwei Bézier-Anfassern am ausgewählten Punkt).
- **Anfasser ziehen**: die Form der Kurve. Ein Anfasser bleibt in seinem Abschnitt und in der Skala: die Kurve läuft nie rückwärts in
  der Zeit und nie über +12 dB.
- **Rechtsklick auf einen Punkt**: gelöscht. **Rechtsklick daneben**: Copy Envelope, Paste Envelope, Mirror Horizontal (zeitlich
  umgekehrt) und, wenn die Länge des Audios abweicht, Fit End to Audio.
- Darüberfahren oder Ziehen zeigt Zeit und Pegel des Punkts; ein Klick daneben hebt die Auswahl auf; Entf löscht den ausgewählten
  Punkt. Tasten dort erreichen ComfyUI nie (Strg / Cmd-Kürzel wie Rückgängig schon). Kein Mausrad.

Ein Ziehen wird sofort gezeichnet und beim Loslassen gespeichert: ein Rückgängig-Schritt pro Änderung.

Die Werkzeugleiste unter der Kurve: **Preset** (die Standard-Presets Flat, Fade In, Fade Out, Fade In / Out, Duck, Swell, Linear Fade In,
Linear Fade Out, Pulse und Ihre eigenen; proportional über die ganze Länge gezeichnet und danach frei bearbeitbar; **Custom** für eine
Kurve ohne passendes Preset, **\<preset\> · Modified** nach einer Änderung), **Pre-FX / Post-FX** (das Piktogramm zeigt die Reihenfolge: Kurve → FX oder FX → Kurve, auch während der Wiedergabe umschaltbar; Pre-FX vor EQ und FX des Strips;
**Post-FX**, Standard, nach seinen FX, auch auf deren Ausklang, ihre Latenz berücksichtigt), **Power** (an oder Bypass: die Kurve
bleibt erhalten), **Reset** (Radiergummi: flache 0-dB-Kurve, kein Preset wird gelöscht), **Save** (Diskette: als neues eigenes Preset
oder Update des eigenen Presets, aus dem sie stammt; ein vergebener Name wird abgelehnt) und **Delete** (Papierkorb: das angezeigte
eigene Preset, nach Bestätigung; Standard-Presets lassen sich nicht löschen).

Eigene Presets liegen in den ComfyUI-Benutzerdaten (`nexustools/envelope_presets`), getrennt von EQ- und FX-Presets. Sie enthalten nur
die Kurve mit Zeiten als Anteil der Länge (nie Bypass oder Pre / Post) und passen auf jeden Strip jeder Länge; Copy / Paste ebenso,
zwischen allen Tracks und dem Master.

**Zeit.** Die Hüllkurve eines Tracks folgt seiner **Quelle**: jeder Punkt bleibt auf demselben Audio, unabhängig von Regionen,
FULL / TRIM / MERGE (jedes behaltene Stück behält seinen Teil der Kurve) und Speed (bei 2.00× ist ein Punkt bei 6 s der Quelle bei 3 s
zu hören); Pitch verschiebt sie nicht. Die Hüllkurve des Masters folgt dem **Mix** seiner Waveform, vor seinen Regionen und
FULL / TRIM / MERGE, und seinem Speed wie bei einem Track.

**Ein anderes Audio** verschiebt eine bearbeitete Hüllkurve nie: ihre Punkte behalten ihre Sekunden. Längeres Audio: der letzte Pegel
gilt bis zum Ende (gestrichelt). Kürzeres Audio: Punkte nach dem Ende bleiben erhalten, sind aber nicht zu hören (der Graph zeigt es an).
**Fit End to Audio** (Rechtsklick) setzt das Ende auf die Länge des Audios, wenn Sie es wählen.

Die Hüllkurve ist ein eigener Pegel: Level, Pan, Mute und Solo wirken wie zuvor (ein stummgeschalteter Track bleibt still), jeder Kanal
erhält denselben Pegel, die Stereobalance bleibt. Eine flache oder umgangene Hüllkurve lässt den Klang genau wie zuvor. Die Waveform
des Masters enthält die Hüllkurven der Tracks; Live-Wiedergabe und Run verwenden dieselbe Kurve. Die Hüllkurve wird mit dem Workflow
gespeichert, reist in Track-, Master- und Mixer-Presets mit und wird von Continue verwendet.

## Pegelanzeigen {#meters}

Neben jedem Fader bewegt sich eine schmale Pegelanzeige, während dieser Kanalzug in der Wiedergabe des Nodes zu hören ist: Der Balken ist
der **RMS**-Wert (der mittlere Pegel), die Linie der **Peak** (das höchste Sample), von -60 dBFS (unten, auch bei Stille angezeigt) bis
0 dBFS (Vollaussteuerung, oben; ab 0 dBFS wird die Linie rot). Ihr Tooltip gibt beide Werte in dBFS an. Der Peak ist das größte Sample
eines der beiden Kanäle; RMS wird über alle Samples beider Kanäle gebildet (eine Mono-Spur zählt auf beiden Seiten gleich). Die
Pegelanzeige einer **Spur** zeigt die Spur selbst (Pegel, Regionen, FULL / TRIM / MERGE, EQ, FX, das Pan einer Stereo-Spur, ihren
Schalter) und bewegt sich weiter, wenn Mute oder das Solo einer anderen Spur sie aus dem Master herausnimmt. Die Pegelanzeige des
**Masters** zeigt genau das, was der Master spielt, mit dem Master Level. Die Pegelanzeigen hören nur zu: Sie ändern nichts am Klang,
führen nichts aus, speichern nichts und kehren in die Ruhestellung zurück, wenn die Wiedergabe stoppt.

### VU-Ausgänge {#vu-outputs}

Der **VU**-Ausgang jedes Kanalzugs (`track_1_vu` ... `track_10_vu`, `master_vu`) speist ein [VU Meter](#doc/nodes/NexusTools_VUMeter):
eine analoge Zeigeranzeige der Pegelanzeige dieses Kanalzugs. Er führt kein Audio: Das VU Meter bewegt sich, während der Mixer diesen
Kanalzug spielt, und eine Ausführung führt es nicht aus.

## EQ und FX {#eq-and-fx}

![Der geöffnete EQ einer Spur: Enabled, Reset, Preamp und die zehn Bänder von 31 Hz bis 16 kHz](asset/help/nodes/nexustools_fx_eq_01_main.webp)

**EQ** und **FX** öffnen einen Bereich unter der Wellenform dieses Kanalzugs (jeder Kanalzug für sich; beide können gleichzeitig offen
sein). Ob sie offen sind, wird mit dem Workflow gespeichert, nie in einem Preset; das Öffnen des EQ schaltet ihn nicht ein.

Der EQ ist ein grafischer Equalizer: **Enabled** (standardmäßig aus), **Reset** (alle Schieberegler zurück auf 0,0 dB, Enabled bleibt
unverändert), ein **Preamp** und zehn Bänder von 31 Hz bis 16 kHz im Oktavabstand, jedes von -12 bis +12 dB (Doppelklick auf einen
Schieberegler: 0,0 dB; sein Wert steht in seinem Tooltip). Der EQ einer Spur wirkt in ihrem Ausgang `track_N` und in ihrem Anteil am
Master; der Master-EQ wirkt nur im Master, nach der Master-Timeline und vor dem Master Level. Ist er aus oder stehen alle Schieberegler auf
0,0 dB, wird nichts bearbeitet. Der EQ gehört zu den Einstellungen des Kanalzugs und zu seinen Presets.

**FX** zeigt die Effekte des [FX Loader](#doc/nodes/NexusTools_FxLoader), der am **FX**-Eingang des Kanalzugs angeschlossen ist, und die
Einstellungen des ausgewählten Effekts (zum Beispiel [De-Plosive](#doc/guides/de_plosive)). Ohne Loader erscheint
**No FX Loader connected**, bei einem leeren Loader **No FX**. Der Loader enthält die Kette (welche Effekte, ihre Reihenfolge, ON / OFF),
und die Einstellungen, die Sie hier bearbeiten, werden in ihm gespeichert. Solange der Mixer in Pause wartet, sind die FX, die Sie hier
bearbeiten, genau die, die Continue ausführt. Die FX einer Spur laufen nach ihrem EQ und vor ihrem Pan, die des Masters nach dem Master-EQ
und vor dem Master Level. Ein FX Loader steuert genau einen Kanalzug.

- **Ein Tab pro Effekt**, in der Reihenfolge der Bearbeitung: der Name des Effekts oder sein Symbol, wenn die Namen nicht in die Zeile
  passen. Der Tab eines Effekts auf Bypass ist abgedunkelt. Klicken Sie auf einen Tab, um seine Einstellungen anzuzeigen.
- Der Tab eines einzelnen Effekts hat einen blauen linken Rand. Die Module eines Werks-Presets sind gemeinsam orange eingerahmt; der Rahmen
  wird rot, sobald das Preset geändert wurde (siehe die [farbigen Markierungen](#doc/nodes/NexusTools_FxLoader#colored-marks) des
  FX Loader).
- **Ziehen Sie einen Tab oder den Rahmen eines Presets, um die Kette umzuordnen**, wie im FX Loader: Ein Rahmen verschiebt das ganze
  Preset, der Tab eines Moduls bewegt sich nur innerhalb seines Rahmens.
- Rechts in der Tab-Leiste: der Name des Ketten-Presets, aus dem die Kette des Loaders stammt (grün, oder rot mit **· Modified**); ein
  Badge **PRESET**, wenn die angezeigten FX die eines verbundenen Presets sind, schreibgeschützt (so, wie seine letzte Ausführung sie
  gespielt hat, bis die nächste Ausführung sie in den FX Loader des Kanalzugs schreibt); und ein **?**, das die Hilfeseite des ausgewählten
  Effekts öffnet.
- Unter den Tabs: die Regler des ausgewählten Effekts mit **Profile**, **Save Profile** und **Load Profile** (siehe
  [FX-Presets](#fx-presets)). Jede Änderung hören Sie live, während Sie sie vornehmen.

### FX-Regler {#fx-controls}

- **Schieberegler**: Ziehen Sie einen Schieberegler, um eine Einstellung zu ändern. Sie hören die Änderung sofort, schon während des
  Ziehens; gespeichert wird sie, wenn Sie den Regler loslassen (ein einziger Rückgängig-Schritt).
- **Wertfelder**: Das Feld neben jedem Schieberegler zeigt den genauen Wert. Klicken Sie hinein, geben Sie einen neuen Wert mit oder
  ohne Einheit ein (`-12`, `-12 dB`, `1.2k`, `1.2 kHz`, `50%`, `Off`) und drücken Sie **Enter**. **Esc** oder ein Klick daneben bricht
  ab. Einen Wert, den die Einstellung nicht annehmen kann (außerhalb ihres Bereichs oder keine Zahl), lehnt das Feld ab: Es wird rot,
  und nichts ändert sich. Die Schaltflächen **▲** und **▼** oder die Tasten **Pfeil nach oben** und **Pfeil nach unten** im Feld gehen
  zur nächsten oder vorigen Stufe des Reglers. Das Mausrad ändert nie einen Wert: Es bewegt weiterhin die ComfyUI-Arbeitsfläche.
- **Ausgegraute Regler**: Eine Einstellung, die mit den aktuellen Einstellungen nichts bewirkt (zum Beispiel **Res. Gain**, solange
  **Res. Freq** auf Off steht, oder die Regler, die der gewählte **Type** nicht verwendet), ist ausgegraut und gesperrt, an ihrem
  gewohnten Platz. Ihr Wert bleibt erhalten, und sie wirkt wieder, sobald die Einstellung, von der sie abhängt, wieder eingeschaltet ist.
- **Simple / Advanced**: Device, Radio Events, Space, Reverse Reverb und Perspective haben viele Einstellungen. **Simple** zeigt die
  wichtigsten, **Advanced** zeigt alle. Das ändert nur die Anzeige: Eine ausgeblendete Einstellung behält ihren Wert und wirkt weiter.
  Ein Punkt auf **Advanced** bedeutet, dass eine ausgeblendete Einstellung nicht auf dem Default des Effekts steht (ihr Tooltip nennt
  sie). Die Wahl wird für jeden Effekt in diesem Browser gespeichert.
- **Höhe**: Der Bereich ist so hoch, wie es der höchste Effekt der Kette in seinem aktuellen Modus braucht. Er ändert sich also nicht,
  wenn Sie den Tab wechseln oder einen Wert verschieben, sondern nur, wenn Sie einen Effekt hinzufügen oder entfernen, zwischen Simple
  und Advanced wechseln oder die Node-Größe ändern.
- **Nach dem Ende des Audios** klingen die Effekte wie bei einem Durchlauf nach: Echo-Wiederholungen, Hall, das Nachschwingen eines
  Filters, die verzögerte Kopie einer Modulation, die Schlussgeräusche von Radio Events. Mit **Extend** auf On läuft die Wiedergabe
  weiter, bis sie verklungen sind; mit Extend auf Off endet sie am Ende der Timeline.

### FX-Presets {#fx-presets}

Jeder Effekt mit einem Profile (jeder Effekt außer Gain) hat neben seinen Einstellungen **Save Profile** und **Load Profile**. Beide wirken
nur auf den Effekt des ausgewählten Tabs und nur auf dessen eigene Einstellungen.

- **Profile** listet die Werksprofile des Effekts auf, danach die Profile, die Sie gespeichert haben. Wählen Sie eines, übernimmt der
  Effekt dessen Einstellungen. Sobald Sie einen Regler bewegen, erscheint **"\<name\> · Modified"** (das Profil, aus dem die Einstellungen
  stammen) oder **Custom**.
- **Save Profile → Save to `<effect>` profile list…** (zum Beispiel *Save to De-Plosive profile list…*) speichert die aktuellen
  Einstellungen unter einem Namen. Der Name erscheint dann in der Liste **Profile** dieses Effekts, nach den Werksprofilen, in jedem
  Workflow und auch nach einem Neustart. Ein bereits vergebener Name wird abgelehnt: Wählen Sie einen anderen.
- **Save Profile → Save as file…** lädt die Einstellungen als portable JSON-Datei herunter, `FX_<name>_<NNN>.json` (NNN: eins mehr als die
  zuletzt exportierte Nummer).
- **Load Profile** lädt eine solche Datei und überträgt ihre Einstellungen auf den ausgewählten Effekt. Eine Datei für einen anderen Effekt
  wird abgelehnt. Eine geladene Datei wird nicht in die Liste aufgenommen: Verwenden Sie dafür **Save to … profile list**.

Ein Profile enthält nur die Einstellungen dieses Effekts. Speichern ändert nie den Klang; ein Profile auszuwählen oder eine Datei zu laden
ist eine Bearbeitung des ausgewählten Effekts im FX Loader des Kanalzugs wie jede andere. Um die ganze Kette zu behalten (Effekte, Presets,
Reihenfolge und Einstellungen), verwenden Sie **Save Chain** im FX Loader
([Save Chain und My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Presets {#presets}

Ein Preset enthält nur Einstellungen, nie Audio: die Regionen jeder Spur, ihren Schalter, Mute, Solo, Pan und ihr eigenes
FULL / TRIM / MERGE; die Regionen und das FULL / TRIM / MERGE des Masters; Loop, Level, Speed, Pitch, EQ und FX-Kette jedes Kanalzugs. Das
aktuelle Preset-Format ist `schema_version` 11. Es gibt drei Arten, sodass ein Socket nur die passende annimmt:

- **preset** (Eingang und Ausgang): der vollständige Mixer, also der Master und die zehn Spuren. Der Eingang nimmt auch ein
  Voice-Changer-Preset an: Dessen New voice setzt Track 1, dessen Original voice Track 2 und dessen Master den Master. Speed, Pitch,
  Auto / Manual und Stereo Position des Voice Changer werden nicht übernommen, und eine Meldung weist darauf hin.
- **track_1_preset** bis **track_10_preset**: eine Spur. Ein Spur-Preset passt auf jede Spur.
- **master_preset**: der Master.

Ein verbundenes Preset **initialisiert** einen Kanalzug; es sperrt ihn nie. Ein **track_N_preset** oder **master_preset** setzt seinen
eigenen Kanalzug; ein vollständiges **preset** setzt jeden Kanalzug, der kein eigenes Preset hat.

- Ein Preset, das schon vor jeder Ausführung bekannt ist, aus einem **Load & Save Preset - NexusTools** mit gültigem JSON, setzt den
  Kanalzug sofort.
- Jedes andere Preset ist erst bekannt, wenn eine Ausführung es erhält. Bis dahin ist der Kanalzug schreibgeschützt und zeigt, was die
  letzte Ausführung verwendet hat (eine Bearbeitung würde überschrieben). Die Ausführung setzt den Kanalzug, meldet das, und von da an ist
  der Kanalzug bearbeitbar.

Danach bearbeiten Sie den Kanalzug frei: EQ, Regionen, FULL / TRIM / MERGE, Level, Pan, Speed, Pitch, Mute / Solo, Loop und seine FX im
FX Loader. Eine erneute Ausführung mit **demselben** Preset behält Ihre Änderungen bei, und genau sie verwendet die Ausführung. Ein Preset,
dessen Inhalt sich **tatsächlich ändert**, setzt den Kanalzug erneut. Trennen Sie das Preset, bleibt der Kanalzug, wie er ist; verbinden
Sie einen Kanalzug mit einem anderen, noch unbekannten Preset, ist er bis zur nächsten Ausführung schreibgeschützt. Die Preset-Ausgänge
liefern die Einstellungen, die die Ausführung verwendet hat. Solange der Mixer in Pause wartet, bleiben die Presets dieser Ausführung
unverändert: Ihre Bearbeitungen während der Pause sind das, was Continue verwendet.

Ein Preset einer anderen Art, einer unbekannten Version oder mit einem unbekannten Feld wird mit Angabe des Grundes abgelehnt, ebenso
überlappende Spurregionen (Regionen, die nicht in zeitlicher Reihenfolge gespeichert wurden, werden sortiert). Ältere Presets (Schemas 1
bis 10) werden weiterhin gelesen, mit ihrer ursprünglichen Bedeutung:

- Presets der ersten Version (ohne Level) erhalten 0,0 dB;
- Presets, die vor dem Spurschalter und vor FULL / TRIM gespeichert wurden, erhalten alle Spuren eingeschaltet und in FULL;
- Presets mit einer Region pro Spur erhalten eine Liste mit dieser Region;
- Presets, die gespeichert wurden, bevor die Spuren ihren eigenen Modus hatten, erhalten alle Spuren in FULL;
- Presets und Workflows, die gespeichert wurden, als der Mixer vier Spuren hatte, behalten genau diese vier; die Spuren 5 bis 10 beginnen
  als neue Spuren;
- Presets von vor Mute und Solo haben beides aus; von vor Pan sind die Spuren in der Mitte; von vor dem Spur-EQ ist dieser aus; von vor
  den FX gibt es keine;
- der frühere Drei-Band-EQ des Masters wird zum nächstliegenden grafischen EQ;
- eine Master-Region aus Schema 10 oder älter ist seine Wiedergabe-Region (siehe
  [Master-Timeline](#master-timeline-full-trim-merge)).

Die **FX-Kette** eines Presets wird in den FX Loader des Kanalzugs geschrieben, wenn das Preset den Kanalzug initialisiert, und ersetzt
die Kette des Loaders (ein Preset ohne FX leert sie); von da an läuft die Kette des Loaders. Ist kein FX Loader am Kanalzug angeschlossen,
können seine FX nicht spielen, und der Kanalzug weist darauf hin. Eine Kette mit einem Effekt, den diese NexusTools-Version nicht kennt,
oder mit Einstellungen, die sie nicht verwenden kann, wird nicht angewendet (der Loader bleibt, wie er ist), und der Kanalzug nennt den
Grund; das Preset behält diese Kette trotzdem, wenn es erneut gespeichert wird.

### JSON-Dateien {#json-files}

Im Einstellungsfenster (⚙) bietet **Presets** die Schaltflächen **Load JSON** und **Save JSON** für den vollständigen Mixer, den Master
und jede Spur:

- **Save JSON** lädt die Einstellungen, die der Node anzeigt, als lesbare JSON-Datei herunter (wo sie landet, entscheidet Ihr Browser).
- **Load JSON** liest eine von Ihnen gewählte Datei, prüft sie und wendet sie sofort an (ein Undo-Schritt). Eine ungültige Datei ändert
  nichts und nennt den Grund.

## Einklappen {#collapse}

Die kleine Taste **▾** am rechten Ende der Tastenzeile jedes Kanalzugs (rechts vom Schalter einer Spur) klappt den Kanalzug auf seine
Titel- und Tastenzeile ein; **▸** klappt ihn wieder so aus, wie er war (Wellenform, Regionen, Abspielkopf, geöffnete Bereiche).
Einklappen betrifft nur die Anzeige: eine eingeklappte Spur ist weiter im Master zu hören und wird von einem Run weiter ausgegeben, eine
Wiedergabe läuft weiter, und keine ihrer Einstellungen ändert sich. Solange ein Kanalzug eingeklappt ist, zeigt seine Tastenzeile nur
den Schalter und die Einklapp-Taste.

**Collapse All**, links von Reset All, klappt den Master und jede Spur mit Audio ein; sind alle eingeklappt, heißt die Taste
**Expand All** und klappt jeden Kanalzug aus. Eine Spur ohne Audio zeigt ohnehin nur ihre Titel- und Tastenzeile und hat keine
Einklapp-Taste; eine Spur, deren Audio getrennt wird, kommt ausgeklappt zurück. Die eingeklappten Kanalzüge werden mit dem Workflow
gespeichert, nur für diesen Node; Reset All ändert sie nicht.

## Reset All {#reset-all}

**Reset All**, links der Statuszeile, setzt nach einer Bestätigung jede Spur und den Master auf ihre Werkseinstellungen zurück (Regionen,
Loop, Level, Pan, Speed, Pitch, den Schalter, Mute, Solo, FULL / TRIM / MERGE, EQ und Volume Envelope), in einer einzigen Änderung (ein Undo-Schritt).

- Ein Kanalzug, dessen verbundenes Preset hier bekannt ist (aus einem **Load & Save Preset - NexusTools**), erhält wieder die
  Einstellungen dieses Presets, und seine FX kommen zurück in seinen FX Loader.
- Ein Kanalzug, dessen verbundenes Preset erst durch eine Ausführung bekannt wird, erhält Werkseinstellungen und bleibt schreibgeschützt,
  bis diese Ausführung ihn setzt; sein FX Loader bleibt, wie er ist.
- Ohne Preset erhält der Kanalzug Werkseinstellungen, und sein FX Loader behält seine Effekte, deren Reihenfolge und ON / OFF; die
  Einstellungen jedes Effekts gehen auf Werkseinstellungen zurück (ein Effekt, den diese NexusTools-Version nicht kennt, behält seine
  eigenen).

Pause | Pass, die Farben und die Wellenformhöhe, die Verbindungen und die Preset-Nodes bleiben, wie sie sind. Wartet der Mixer in Pause,
gibt Continue danach das Audio der angehaltenen Ausführung mit den zurückgesetzten Einstellungen weiter. Nach einer Ausführung in Pass
behält Reset All den Modus Pass bei und bietet von sich aus kein Continue an. Reset All wartet, solange ein Continue unterwegs ist.

## Pause und Pass {#pause-and-pass}

**Pause | Pass** funktioniert wie bei Preview Audio (die Farben sind die NexusTools-Farben für Pause und Pass,
**NexusTools > Appearance**):

- **Pass**: Das Audio geht direkt weiter.
- **Pause**: Eine Ausführung hält nach dem Mixer an; die nachfolgenden Nodes warten, und **Continue** erscheint. Bearbeiten Sie die
  Kanalzüge und Presets und drücken Sie dann **Continue**: Der Mixer gibt das Audio weiter, das er in dieser Ausführung erhalten hat, mit
  seinen Einstellungen in genau diesem Moment (Regionen, Pegel, Pan, Speed, Pitch, EQ, die FX seiner FX Loader, Schalter, Mute, Solo,
  FULL / TRIM / MERGE der Spuren und des Masters). Nichts vor dem Mixer wird erneut ausgeführt. Continue verschwindet danach, bis Sie etwas
  ändern, das den Klang verändert: Bearbeiten Sie und drücken Sie erneut, so oft Sie möchten, jedes Mal ausgehend vom Audio dieser
  Ausführung. Loop, der Abspielkopf, eine Auswahl oder die Ansicht bringen es nie zurück. Eine Pause aus einer älteren NexusTools-Version
  erfordert eine neue Ausführung. Pause benachrichtigt Sie einmal, so wie es die Einstellung **Notifications** vorsieht.

Nach einer Ausführung in **Pass** behält der Mixer das Audio dieser Ausführung ebenfalls, wenn es passt (bis zu 1 GB, bei genug freiem
Platz im temporären Ordner (temp) von ComfyUI). Die erste Änderung, die den Klang verändert, schaltet den Mixer dann auf **Pause** und zeigt
**Continue**: Die nächste normale Ausführung hält hier an; wählen Sie also Pass, um wieder direkt durchzulaufen. Konnte das Audio einer
Ausführung nicht behalten werden, nennt die erste Änderung den Grund, und der Mixer bleibt in Pass.

Eine Spur, deren Load Audio oder Datei-Loader Sie nach der Ausführung ändern (Regionen, Modus, Datei), wird so angezeigt, wie sie jetzt
ist, und Continue führt diesen Loader für sie erneut aus; die anderen Spuren kommen weiterhin aus dem Audio der Ausführung.

Eine Spur, die Sie nach der Ausführung verbinden, neu verbinden oder leeren, folgt derselben Regel: ein Load Audio, Load Video oder
Datei-Loader wird für sie erneut ausgeführt, ein Voice Changer oder Speaker Diarization, der sein Audio geliefert hat (Continue oder
Update output; ein Voice Changer auch durch eine Pass-Ausführung, seither unverändert), gibt dieses Audio ohne erneute Ausführung, und eine geleerte Spur fällt weg. Jede andere neue Quelle ist erst nach
einer Ausführung bekannt: Continue wird dann nicht angeboten, und die Meldung nennt die Spur, ihren Quell-Node und was zu tun ist.

Continue wird nicht angeboten, und der Grund wird genannt, wenn sich geändert hat, woraus das Audio der Ausführung stammt: die von einem
anderen Node berechnete Quelle einer Spur, ein vorgelagertes Preset, die Mixer Sample Rate oder eine Einstellung vor dem Mixer, geprüft in
dem Moment, in dem Sie drücken (ein Seed, den ComfyUI nach jeder Ausführung ändert, zählt nicht). Führen Sie den Workflow dann erneut aus.
Jedes Continue führt erneut aus, was auf den Mixer folgt: Ein Save-Node dort speichert jedes Mal eine neue Datei, nie über eine frühere.
Das behaltene Audio bleibt im temporären Ordner (temp) von ComfyUI, bis eine neuere Ausführung desselben Mixers es ersetzt oder ComfyUI neu startet;
nach einem Neuladen der Seite führen Sie den Workflow erneut aus, um fortzufahren.

Wählen Sie Pass, während der Node wartet, ändert das nur, was die nächste Ausführung tut. Pause | Pass ändert sich nur, wenn Sie es
wählen, oder nach einer Ausführung in Pass, deren Audio behalten wurde, bei der ersten Änderung, die den Klang verändert (siehe oben). Ein
Mixer, der auf Continue wartet, behält es in seinem eigenen Workflow-Tab: Ein Tab-Wechsel oder das Öffnen eines anderen Workflows zeigt es
nie auf einem anderen Mixer, und es ist wieder da, wenn Sie zurückkommen. Pause funktioniert nur im Haupt-Workflow: Ein Mixer im Modus
Pause innerhalb eines Subgraphen wird abgelehnt, sobald der Workflow in die Warteschlange gestellt wird.

Kann NexusTools nicht prüfen, was Continue wiederverwendet, ein behaltenes Ergebnis oder eine Quelldatei (die Prüfung hat das Zeitlimit überschritten oder ist fehlgeschlagen), wird nichts in die Warteschlange gestellt, und die Meldung sagt das: Versuchen Sie es erneut. Nur eine Datei, die wirklich fehlt oder sich geändert hat, wird als fehlend oder geändert gemeldet.

## Einstellungen {#settings}

Das Einstellungsfenster (⚙): **Workflow** (Behavior, Pause oder Pass), **Waveforms** (die Wellenformhöhe aller Kanalzüge, 100 px bei einem
neuen Mixer, und eine Farbe für jeden Kanalzug), **Presets** (die oben beschriebenen JSON-Dateien) und **Notifications** (Global oder die
eigenen dieses Nodes). **Save as default** übernimmt Behavior, Wellenformhöhe und Farben für jeden neuen Mixer. EQ, FX und Level finden
Sie auf den Kanalzügen, nicht in diesem Fenster.

![Das Einstellungsfenster des Mixers: Workflow, Waveforms, Presets und Notifications](asset/help/nodes/nexustools_mixer_02_settings.webp)

## Ältere Workflows {#older-workflows}

`gate`, `state` und `sample_rate` werden nur vom Node selbst gesetzt (über die Zeile Pause | Pass, die Kanalzüge und die Einstellung
**Mixer Sample Rate**) und haben keinen Eingangs-Socket. Die Verbindung eines älteren Workflows an einem davon bleibt erhalten und ersetzt
weiterhin, was der Node anzeigt und setzt (ein verbundenes `sample_rate` überschreibt die Einstellung **Mixer Sample Rate**), und beim
Laden des Workflows weist eine Warnung darauf hin. Eine solche Verbindung lässt sich nicht durch eine andere ersetzen; entfernen Sie sie,
damit der Node wieder seine eigenen Werte verwendet.
