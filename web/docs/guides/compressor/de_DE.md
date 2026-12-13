# Compressor {#compressor}

Der Compressor gleicht den Pegel aus: Wird das Signal lauter als der **Threshold**, senkt er es ab, sanft oder kräftig. Eine Stimme
klingt dadurch näher, gleichmäßiger und bleibt unter Musik leichter verständlich; leise Passagen bleiben unverändert.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Compressor**: Er wird am Ende der **CHAIN** angefügt. Viele Werks-Presets im Tab **Presets**
enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen
finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine Regler. Jede Änderung hören Sie sofort. Das **?** am
Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Stimme, die zwischen leisen und lauten Wörtern springt: Er senkt die lauten ab, sodass der ganze Satz auf einem Pegel liegt.
- Dialog oder Erzählung, die über Musik oder Atmo klar bleiben muss: gleichmäßigerer Pegel, mehr Präsenz.
- Eine „Broadcast"- oder „Trailer"-Stimme: Ein niedriger Threshold, eine hohe Ratio und eine kurze Attack-Zeit ergeben den dichten,
  präsenten Klang von Radio und Werbung.
- Nicht, um Spitzen oberhalb eines festen Pegels abzufangen: Dafür gibt es den [Limiter](#doc/guides/limiter). Nicht, um
  Hintergrundgeräusche zwischen den Sätzen abzusenken: Dafür gibt es den Effekt [Gate / Expander](#doc/guides/gate_expander). Nicht für
  eine einfache Lautstärkeänderung: Verwenden Sie [Gain](#doc/guides/gain).

## Einstellungen {#settings}

![Der Tab Compressor im FX-Bereich eines Mixer-Kanalzugs, Profil Balanced](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile**: die Werksprofile **Gentle**, **Balanced** (Standard) und **Strong**, danach Ihre eigenen gespeicherten Presets. Sobald
  Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der
  Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, der Schwellenwert; -60 bis 0 dB, in Schritten von 0,5 dB; Standard -18 dB): der Pegel, oberhalb dessen das
  Signal abgesenkt wird. **Niedriger**: Mehr vom Signal wird abgesenkt; der Klang wird dichter und flacher. **Höher**: Nur die lautesten
  Wörter werden erfasst. Für Sprache sind -30 bis -18 dB ein üblicher Ausgangspunkt.
- **Ratio** (1:1 bis 20:1, in Schritten von 0,1 bis 5:1, danach von 0,5; Standard 4:1): wie kräftig der Anteil oberhalb des Threshold
  abgesenkt wird. Bei 4:1 kommt ein Signal, das 4 dB über dem Threshold liegt, nur noch 1 dB darüber heraus. **Höher**: fester, flacher,
  stärker „gequetscht". **Niedriger**: sanfter und natürlicher. 2:1 bis 3:1 passt zu natürlichem Dialog, 4:1 bis 6:1 zu einer
  Broadcast-Stimme. Bei 1:1 wird nichts komprimiert; steht zusätzlich Makeup auf 0 dB, bleibt das Audio exakt unverändert.
- **Knee** (0 bis 24 dB, in Schritten von 0,5 dB; Standard 6 dB): wie allmählich die Kompression einsetzt. **0 dB**: Sie setzt genau am
  Threshold schlagartig ein (ein „hartes Knee"), was bei lauten Wörtern hörbar sein kann. **Höher**: Sie setzt in einem Bereich um den
  Threshold allmählich ein, beginnend um die Hälfte des Knee-Werts darunter: weicher und unauffälliger.
- **Attack** (0,1 bis 200 ms; Standard 10 ms): wie schnell er das Signal absenkt, wenn es lauter wird. **Kürzer**: Er erfasst schon den
  allerersten Moment jedes Wortes, aber die Stimme klingt dumpfer, und bei einer tiefen Stimme können die tiefen Töne verzerren.
  **Länger**: Der Anfang jedes Wortes kommt vor der Absenkung durch: mehr Punch.
- **Release** (10 bis 2000 ms; Standard 120 ms): wie schnell der Pegel zurückkehrt, wenn das Signal leiser wird. **Kürzer**: dichter,
  aber das Auf und Ab des Pegels kann hörbar werden (man spricht von „Pumpen"). **Länger**: gleichmäßiger, aber ein lautes Wort kann
  das folgende leise noch unten halten.
- **Makeup** (Make-up-Gain; -12 bis +24 dB, in Schritten von 0,5 dB; Standard 0 dB): eine Verstärkung nach der Kompression. Kompression
  macht das Signal leiser, und Makeup wird nie automatisch eingestellt: Erhöhen Sie den Wert, bis das Umschalten des Compressors zwischen
  **ON** und **OFF** dieselbe Lautheit ergibt. Sonst wirkt die lautere Version immer besser.

| Profil | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Threshold und Ratio bestimmen, wie viel abgezogen wird: Je niedriger der Threshold und je höher die Ratio, desto stärker wird das
  Signal abgesenkt. Knee macht nur den Einsatz der Kompression weicher; Attack und Release bestimmen nur, wie schnell sie dem Signal
  folgt.
- Was hineingeht, bestimmt, wie stark er arbeitet: Ein [Gain](#doc/guides/gain) davor oder eine lautere Aufnahme schiebt mehr vom
  Signal über den Threshold.

## Filmische Anwendungen {#cinematic-uses}

- Sauberer Dialog, Kino- oder Dokumentarfilmdialog: Die **Processing**-Presets **Clean Dialogue** (-24 dB, 2,5:1), **Cinema Dialogue**
  (-22 dB, 3:1) und **Documentary** (-24 dB, 2:1, langsam mit 20 ms / 250 ms) komprimieren sanft nach einem [Tone](#doc/guides/tone).
- Broadcast und Werbung: **Advertising** (-28 dB, 6:1, 3 ms / 80 ms), **Movie Trailer** (-30 dB, 6:1), **Radio Announcer** (-30 dB,
  5:1), **News Broadcast** und **Voice Over** komprimieren stärker; ein [Gain](#doc/guides/gain) und ein [Limiter](#doc/guides/limiter)
  schließen die Kette ab.
- **Podcast** setzt zwei Compressors hintereinander ein: einen langsamen (-26 dB, 3:1) für den Gesamtpegel, dann einen schnellen
  (-14 dB, 6:1, 2 ms), der nur die Spitzen abfängt. **ASMR** (-30 dB, 3:1, weiches Knee von 10 dB) holt die feinsten Details ganz nah
  heran.
- **Street Interview** komprimiert moderat (-26 dB, 2.5:1, 15 ms / 150 ms) und behält eine natürlichere Dynamik als **News Broadcast**.
- **Inner Voice** (**Creative**) komprimiert mit 4 dB Makeup vor einer Modulation und einem Raum, für eine nahe, intime Gedankenstimme.

## Einschränkungen {#limitations}

- Beide Kanäle einer Stereospur werden gemeinsam abgesenkt, gesteuert vom lauteren, sodass das Stereobild (wo jeder Klang zwischen
  links und rechts sitzt) sich nicht verschiebt.
- Er reagiert auf das Signal, sobald es eintrifft, ohne vorauszuschauen: Er fügt keine Verzögerung hinzu, aber bei einer langen
  Attack-Zeit kommt der erste Moment eines lauten Klangs unbearbeitet durch.
- Er verhindert nicht, dass der Ausgang über 0 dBFS steigt (den höchsten Pegel, den digitales Audio darstellen kann; Makeup kann ihn
  dorthin treiben). Setzen Sie einen [Limiter](#doc/guides/limiter) dahinter.
- Die Ausführung liefert genau das, was Sie live gehört haben.
