# Limiter {#limiter}

Der Limiter hält jedes Sample (jeden Abtastwert) des Signals auf oder unter dem **Ceiling**, der Obergrenze: Nur die Spitzen, die
darüber hinausgehen würden, werden abgesenkt, und das so kurz wie möglich. Unterhalb des Ceiling bleibt das Signal unverändert. Er ist
das Sicherheitsnetz am Ende einer Kette: lauter, ohne Clipping (das harte Knistern eines Signals, das über den höchsten digitalen Pegel
getrieben wird).

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Limiter**: Er wird am Ende der **CHAIN** angefügt, wo er meistens auch hingehört. Viele
Werks-Presets im Tab **Presets** enden bereits mit ihm (siehe [Filmische Anwendungen](#cinematic-uses) und den
[Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen
ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine
Regler. Jede Änderung hören Sie sofort. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des
FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Nach allem, was das Signal lauter macht ([Gain](#doc/guides/gain), das Makeup eines Compressors,
  [Saturation / Distortion](#doc/guides/saturation)): Er verhindert, dass die Spitzen über 0 dBFS clippen, den höchsten Pegel, den
  digitales Audio darstellen kann.
- Auf dem Master, als letzter Effekt: eine feste Obergrenze für den ganzen Mix.
- Um eine Stimme insgesamt lauter zu machen: Heben Sie den Pegel davor an und lassen Sie ihn die Spitzen abfangen.
- Nicht, um laute und leise Wörter auszugleichen: Dafür gibt es den [Compressor](#doc/guides/compressor), der auf den gesamten Pegel
  wirkt, nicht nur auf die Spitzen. Nicht für eine einfache Lautstärkeänderung: Verwenden Sie [Gain](#doc/guides/gain).

## Einstellungen {#settings}

![Der Tab Limiter im FX-Bereich eines Mixer-Kanalzugs, Profil Balanced](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile**: die Werksprofile **Transparent**, **Balanced** (Standard) und **Fast**, danach Ihre eigenen gespeicherten Presets.
  Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in
  der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling** (-12 bis 0 dBFS, in Schritten von 0,1 dB; Standard -1 dBFS): der höchste Pegel, den ein Sample erreichen darf.
  **Niedriger**: Mehr Spitzen werden abgesenkt, das Ergebnis ist leiser. **Höher**: lauter, näher an 0 dBFS. -1 dBFS ist ein üblicher
  Wert (siehe [Einschränkungen](#limitations)).
- **Release** (10 bis 1000 ms; Standard 100 ms): wie schnell der Pegel nach einer Spitze wieder ansteigt. **Kürzer**: insgesamt lauter,
  aber starkes Limiting kann als Pumpen (ein hörbares Auf und Ab des Pegels) oder als Verzerrung hörbar werden. **Länger**:
  gleichmäßiger und sauberer, aber das Signal bleibt nach jeder Spitze länger abgesenkt.

| Profil | Ceiling | Release |
|---|---|---|
| Transparent | -1.0 dBFS | 200 ms |
| Balanced | -1.0 dBFS | 100 ms |
| Fast | -0.5 dBFS | 50 ms |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Der Limiter hebt den Pegel nie von sich aus an: Je stärker Sie ihn anfahren (mit einem [Gain](#doc/guides/gain) davor), desto mehr
  arbeitet er. Einige dB Absenkung auf den Spitzen fallen nicht auf; deutlich mehr macht den Klang platt und wird hörbar.
- Ceiling legt die Obergrenze fest; Release bestimmt nur, wie sich das Signal nach jeder Spitze erholt.

## Filmische Anwendungen {#cinematic-uses}

- Die **Processing**-Presets **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast** und **ASMR** enden mit einem Limiter bei -1 dBFS (Release 50 bis 150 ms), direkt nach einem
  [Gain](#doc/guides/gain), das ihre Lautheit festlegt. **Cinema Dialogue** lässt mehr Luft nach oben: -2 dBFS.
- Eine schnelle, laute Broadcast-Stimme: das Profil **Fast** oder das Release von 50 ms aus **Advertising** und **Radio Announcer**.

## Einschränkungen {#limitations}

- Er schaut 5 ms voraus: Er liest das Signal etwas früher, als er es wiedergibt, sodass eine Spitze schon abgesenkt ist, wenn sie
  eintrifft. Während der Wiedergabe im Mixer ist der Kanalzug, auf dem er liegt, deshalb 5 ms verzögert; der Mixer verzögert die
  anderen Spuren um denselben Betrag, sodass alles synchron bleibt. Das Ergebnis der Ausführung ist überhaupt nicht verzögert. Die
  Verzögerung bleibt auch dann bestehen, wenn der Limiter auf **OFF** steht, sodass das Umschalten die Spur nie verschiebt.
- Der Pegel fällt in einem Schritt ab, 5 ms vor der Spitze (es gibt keinen Attack-Regler). Eine sehr starke Absenkung kann als Klicken
  oder Knirschen hörbar werden: Senken Sie stattdessen den Pegel ab, der in den Limiter geht.
- Er prüft den Pegel jedes einzelnen Samples, nicht den Verlauf der Welle zwischen zwei Samples. Nach der Wiedergabe über einen Wandler
  oder dem Export in ein komprimiertes Format wie MP3 oder AAC kann die Welle das Ceiling leicht überschreiten. Deshalb ist etwas
  Reserve üblich, etwa -1 dBFS.
- Beide Kanäle einer Stereospur werden gemeinsam abgesenkt, sodass das Stereobild (wo jeder Klang zwischen links und rechts sitzt) sich
  nicht verschiebt.
