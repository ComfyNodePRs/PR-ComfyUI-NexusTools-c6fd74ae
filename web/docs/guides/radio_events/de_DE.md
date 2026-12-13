# Radio Events {#radio-events}

Der Effekt Radio Events fügt um jeden Dialogsatz die Geräusche hinzu, die ein Funkgerät macht: das Klicken der Sprechtaste, den Rauschstoß des Empfängers, Pieptöne, Ihre eigenen Sounddateien und ein leises Rauschen unter der Stimme. Die Stimme selbst verändert er nicht: Für den engen, verzerrten Funkklang der Stimme setzen Sie ein [Device](#doc/guides/device) davor.

Die Begriffe, die Ihnen auf dieser Seite begegnen:

- **Übertragung**: ein Stück Sprache, das über Funk gesendet wird, vom Drücken der Sprechtaste bis zum Loslassen.
- **Push-to-Talk (PTT)**: die Sprechtaste des Funkgeräts. Drücken und Loslassen erzeugen jeweils einen kurzen Klick.
- **Squelch** (Rauschsperre): die Schaltung, die den Empfänger stumm hält, solange niemand spricht. Kommt ein Signal an oder bricht es ab, öffnet oder schließt sie mit einem kurzen Rauschstoß.
- **Roger Beep**: der Piepton, den manche Funkgeräte beim Loslassen der Sprechtaste senden, als Zeichen für „Over" (Ende, bitte kommen). Jedes CB-Funkgerät hat seinen eigenen.
- **Courtesy-Ton**: der Piepton, den ein Relais (eine Station, die den Funk weitersendet) sendet, wenn ein Sprecher aufhört, als Zeichen, dass der Kanal frei ist.
- **Träger** (Carrier): das Funksignal selbst. Hier das leise Rauschen eines offenen Kanals, solange jemand sendet.

Öffnen Sie im Node **FX Loader - NexusTools** in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Radio Events**: Der Effekt wird am Ende der **CHAIN** angefügt. Sie können auch ein Werks-Preset hinzufügen, das ihn verwendet (Tab **Presets**, siehe [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist: eine Spur oder der Master des [Mixer](#doc/nodes/NexusTools_Mixer) oder ein Kanalzug des [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab FX und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Dialoge über Walkie-Talkie, CB-Funk, Polizei- oder Militärfunk oder eine Gegensprechanlage: Die Klicks und Pieptöne sagen dem Zuschauer „das ist Funk". Setzen Sie ihn hinter ein [Device](#doc/guides/device), das der Stimme ihren Funkklang gibt, so wie es die Device-Presets tun.
- Ein Dialog, der in Mixer-Regionen oder einzelne Sätze geschnitten ist: Jeder Satz wird zu einer Übertragung mit eigenen Start- und End-Sounds (**Trigger** = **Sample Boundaries**).
- Eine lange Aufnahme mit natürlichen Pausen (Raumton zwischen den Sätzen): **Trigger** = **Speech Detection** findet die Sätze an ihrer Lautstärke.
- Ein Roger Beep oder Courtesy-Ton als „Nachricht beendet"-Signal in einer Sci-Fi- oder Game-Szene.
- Nicht für die Funkstimme selbst (eng, verzerrt): Dafür gibt es den Effekt [Device](#doc/guides/device). Nicht für ein gleichmäßiges Rauschen oder Brummen: Dafür gibt es den Effekt [Noise](#doc/guides/noise). Nicht für Aussetzer, Glitches oder das Einstellen eines Senders: Dafür gibt es den Effekt [Signal](#doc/guides/signal).

## Einstellungen {#settings}

Im FX-Bereich von Mixer und Voice Changer zeigt **Simple** die wichtigsten Einstellungen (**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**), **Advanced** zeigt alle. Eine ausgeblendete Einstellung behält ihren Wert und wirkt weiter (siehe [FX-Regler](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, dann die Einstellungen der Werks-Presets, nach ihnen benannt: **Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception**; danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, wird das Profil als geändert angezeigt (zum Beispiel „CB Radio · Modified" oder „Custom"). **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets).

### Übertragungen erkennen {#finding-the-transmissions}

- **Trigger** (Standard **Sample Boundaries**): woran der Effekt erkennt, wo eine Übertragung beginnt und endet.
  - **Sample Boundaries**: Eine Übertragung ist jedes Stück Audio zwischen zwei digitalen Stillen. Digitale Stille heißt: Die Samples stehen auf null oder fast auf null, so wie zwischen Mixer-Regionen oder bei echter Stille zwischen den Sätzen. Eine Pause, in der noch Raumton zu hören ist, beendet keine Übertragung.
  - **Speech Detection**: Eine Übertragung ist jeder Satz, der lauter als **Threshold** ist (Lautstärke über 10 ms gemessen). Sie endet **Hold** nach dem letzten lauten Moment. Ein Ausschlag von 50 ms oder weniger wird ignoriert.
- **Silence** (bei Sample Boundaries; -120 bis -40 dB; Standard -90 dB): wie leise das Audio sein muss, damit es als digitale Stille gilt. **Höher**: Auch leise Passagen (ein schwacher Ausklang, sehr leises Rauschen) gelten als Stille, Übertragungen enden also früher und werden öfter geteilt. **Niedriger**: Nur echte digitale Stille beendet eine Übertragung.
- **Min Gap** (bei Sample Boundaries; 50 bis 300 ms; Standard 300 ms): die kürzeste Stille, die zwei Übertragungen trennt. **Höher**: Kurze Lücken werden überbrückt, es gibt also weniger Übertragungen. **Niedriger**: Jede kurze Stille startet eine neue Übertragung mit eigenen Klicks und Pieptönen.
- **Threshold** (bei Speech Detection; -80 bis 0 dB; Standard -42 dB): wie laut ein Geräusch sein muss, damit es als Sprache gilt. **Höher**: Nur laute Sätze zählen, leise Wörter können verloren gehen. **Niedriger**: Auch Atmer und Hintergrundgeräusche können zählen.
- **Hold** (bei Speech Detection; 50 bis 2000 ms; Standard 450 ms): wie lange eine Pause dauern muss, damit die Übertragung endet. **Höher**: Eine Übertragung umfasst mehrere Sätze, und die End-Sounds kommen später nach dem letzten Wort. **Niedriger**: Jede kurze Pause beendet die Übertragung.

### Start-Sounds {#start-sounds}

- **PTT Press** (Push-To-Talk Press; Off / On; Standard On): der Klick der Sprechtaste, 0,12 s vor der Übertragung.
- **Squelch In** (Off / On; Standard Off): ein Rauschstoß von 80 ms, wenn der Empfänger öffnet, kurz vor der Übertragung.
- **Intro Beep** (Off / On; Standard Off): ein Piepton von 250 ms, der kurz vor der Übertragung endet. Seine Tonhöhe liegt beim 2,5-Fachen von **Beep Freq**.
- **Start File** (Standard None): Ihr eigener Start-Sound, eine Audiodatei aus dem Eingabeordner (input) von ComfyUI (dieselbe Liste wie bei Load Audio, zu Mono gemischt). Er endet dort, wo die Übertragung beginnt. **None**: keine Datei.

### End-Sounds {#end-sounds}

Sobald Sie einen End-Sound einschalten oder einen anderen Roger Beep wählen, wird auch **Extend** eingeschaltet, damit die End-Sounds des letzten Satzes vollständig zu hören sind.

- **Roger Beep** (Standard **Generic Two-Tone**): der Piepton am Ende der Übertragung.
  - **Off**: kein Piepton.
  - **Generic Two-Tone**: zwei Töne von je 70 ms, erst bei **Beep Freq**, dann 1,6-mal höher.
  - Der Piepton eines von 20 echten CB-Funkgeräten, nachgebaut nach der Analyse seiner Aufnahme (Tonhöhe, Sweeps, Klangfarbe und Länge): **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release** (Off / On; Standard On): der Klick beim Loslassen der Sprechtaste, direkt nach dem Roger Beep.
- **Squelch Tail** (Off / On; Standard Off): der Rauschstoß von 230 ms, mit dem der Empfänger schließt, wenn das Signal abbricht, nach dem Loslass-Klick.
- **Courtesy** (Off / On; Standard Off): der Courtesy-Ton eines Relais, zwei Töne von je 100 ms (800 Hz, dann 600 Hz), 0,35 s nach den übrigen End-Sounds.
- **End File** (Standard None): Ihr eigener End-Sound, eine Audiodatei aus dem Eingabeordner (input) von ComfyUI, gespielt nach allen anderen End-Sounds.

### Pegel, Pieptöne und Rauschen {#level-beeps-and-hiss}

- **Level** (-60 bis 0 dB; Standard -16 dB): die Lautstärke aller Start- und End-Sounds. **Höher**: lautere Klicks und Pieptöne. **Niedriger**: dezente Geräusche unter der Stimme.
- **Beep Freq** (Beep Frequency; aktiv, wenn **Intro Beep** eingeschaltet ist oder **Roger Beep** auf **Generic Two-Tone** steht; 300 bis 3000 Hz; Standard 1000 Hz): die Tonhöhe des Intro Beep und des generischen Roger Beep. **Höher**: ein schärferer, dünnerer Piepton. **Niedriger**: ein dumpferer.
- **Roger Level** (aktiv, wenn **Roger Beep** nicht auf Off steht; -24 bis +6 dB; Standard 0 dB): die Lautstärke des Roger Beep im Verhältnis zu den anderen Geräuschen; 0 dB = gleich laut wie **Level**.
- **Roger Pitch** (aktiv, wenn **Roger Beep** nicht auf Off steht; -12 bis +12 st; Standard 0 st): verschiebt den Roger Beep in Halbtönen (st, semitones; 12 Halbtöne = eine Oktave) nach oben oder unten. 0 = wie aufgenommen (CB-Gerät) oder bei **Beep Freq** (generisch).
- **Roger Length** (aktiv, wenn **Roger Beep** nicht auf Off steht; 25 bis 400 %; Standard 100 %): macht den Roger Beep länger oder kürzer, ohne seine Tonhöhe zu ändern. 100 % = wie aufgenommen (CB-Gerät) oder 70 ms pro Ton (generisch). **Höher**: ein langsamerer, längerer Piepton. **Niedriger**: ein kurzes Zirpen.
- **Carrier** (-90 bis -20 dB; Standard Off): ein leises Rauschen (ohne Höhen über 5 kHz), das nur während jeder Übertragung läuft, wie bei einem offenen Kanal. **Off** bei -90 dB. Etwa -48 bis -36 dB: unter der Stimme deutlich hörbar (die Presets verwenden -46, -48 und -36 dB).
- **Seed** (0 bis 9999; Standard 1): eine andere zufällige Variante der Klicks, der Squelch-Rauschstöße und des Rauschens.
- **Extend** (Extend Duration; Off / On; Standard On): behält die End-Sounds, die nach dem Ende des Audios kommen. Auf einer Mixer-Spur oder dem Master wird die Timeline verlängert, bis sie fertig sind; live läuft die Wiedergabe weiter, bis sie fertig sind. **Off**: Die Länge der Timeline bleibt, und ein End-Sound, der über das Ende hinausreicht, wird ausgeblendet.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Zuerst werden die Übertragungen erkannt (**Trigger** und seine beiden Regler). Dann bekommt jede ihre Start-Sounds davor und ihre End-Sounds danach. Start- und End-Sounds lassen sich frei kombinieren.
- Die Übertragungen werden im Audio so erkannt, wie es in die FX-Kette hineingeht. Ein [Noise](#doc/guides/noise) oder [Signal](#doc/guides/signal) vor Radio Events verdeckt also nie eine Lücke und erzeugt auch keine falsche: Das Rauschen läuft durchgehend, aber die Klicks und Pieptöne folgen den Sätzen des Original-Audios.
- Bei **Sample Boundaries** kommen die Start-Sounds in dieser Reihenfolge: **Start File** (endet am Anfang), **Intro Beep** (endet 20 ms davor), **PTT Press** (0,12 s davor), **Squelch In** (0,09 s davor). Keiner beginnt mehr als 0,35 s vor der Übertragung (ein längeres Start File überlappt die Stimme) oder vor dem Ende der vorherigen Übertragung.
- Bei **Speech Detection** beginnen alle Start-Sounds am erkannten Anfang des Satzes, überlappen also seinen ersten Moment, und die End-Sounds beginnen **Hold** nach dem letzten lauten Moment.
- Die End-Sounds folgen aufeinander: **Roger Beep**, **PTT Release** (10 ms später), **Squelch Tail**, **Courtesy** (0,35 s später), **End File**.
- **Level** regelt alle Start- und End-Sounds; **Roger Level** hebt oder senkt den Roger Beep zusätzlich. **Carrier** hat seinen eigenen Pegel.
- Die Option **Extend** wird von den End-Sounds automatisch eingeschaltet, Sie können sie danach aber wieder ausschalten.

## Filmische Anwendungen {#cinematic-uses}

- Walkie-Talkie: das Preset **Walkie-Talkie** (Familie Device): PTT Press, Generic Two-Tone mit Beep Freq bei 1400 Hz, PTT Release, Squelch Tail und ein Träger bei -46 dB.
- CB-Funk im Truck: Das Preset **CB Radio** verwendet den Roger Beep **President Lincoln**. Probieren Sie ein anderes Gerät und passen Sie den Piepton dann mit **Roger Pitch** und **Roger Length** an.
- Polizeifunk aus der Leitstelle: **Police Radio** (PTT Press, PTT Release, Squelch Tail, kein Piepton, dazu ein leises Rauschen während der Übertragung: **Carrier** -44 dB); **Police Radio in Office** fügt einen Raum hinzu.
- Militär: **Military Radio** (PTT Press, Squelch In, PTT Release). Ein Pilot oder Astronaut: **Helmet Comms** (Intro Beep und Generic Two-Tone mit Beep Freq bei 1010 Hz, keine Klicks).
- Relais oder Amateurfunk: **Repeater Courtesy Tone** (Squelch Tail, dann der Courtesy-Ton).
- Schlechter Empfang: **Walkie Bad Reception** (Signal mit Fading und Aussetzern vor Radio Events, Träger bei -36 dB).
- Eigene Erkennungssounds: **Custom Start and End**, dann wählen Sie ein **Start File** und ein **End File** aus Ihrem Eingabeordner (input).

## Einschränkungen {#limitations}

- Live hört der Effekt 0,35 s voraus, damit die Start-Sounds wie bei einer Ausführung vor der Stimme spielen können: Was Sie hören, beginnt 0,35 s nach Play (0,7 s mit zwei Radio Events in einer Kette). Der Abspielkopf zeigt, was Sie hören, und mit **Loop** beginnt der nächste Durchlauf erst, wenn die End-Sounds gespielt sind.
- Endet das Audio direkt nach dem letzten Satz, brauchen dessen End-Sounds **Extend**. Im Voice Changer behält die an die Umwandlung gesendete Stimme ihre Länge (ein End-Sound, der über ihr Ende hinausreicht, wird dort ausgeblendet); der eigene Ausgang und die Wiedergabe des Abschnitts behalten den ganzen Ausklang.
- **Sample Boundaries** braucht echte digitale Stille (bei oder unter **Silence**, länger als **Min Gap**). Eine Aufnahme mit Raumton zwischen den Sätzen gilt als eine einzige Übertragung: Verwenden Sie **Speech Detection** oder schneiden Sie die Aufnahme in Regionen.
- Die Roger Beeps der CB-Geräte sind nach einer Analyse von Tonhöhe und Lautstärke einer Aufnahme nachgebaut: nah am Original, aber nicht die Aufnahme selbst (NexusTools liefert keine Aufnahmen mit).
- Ein **Start File** oder **End File** muss eine Datei aus dem Eingabeordner (input) von ComfyUI sein. Fehlt sie, bricht die Ausführung mit einem Fehler ab. Live lädt der Browser die Datei, und sie ist zu hören, sobald sie geladen ist.
