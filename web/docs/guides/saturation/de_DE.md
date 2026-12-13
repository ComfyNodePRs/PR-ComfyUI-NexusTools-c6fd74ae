# Saturation / Distortion {#saturation-distortion}

Der Effekt Saturation / Distortion rundet die Spitzen der Schallwelle ab. Dadurch entstehen neue Obertöne (Harmonische: höhere Töne,
die mit dem Original verwandt sind, die typische „Färbung" analoger Geräte): von leichter Wärme und Dichte bei niedrigem **Drive** bis
zu einem deutlich verzerrten, aggressiven Klang bei hohem Drive.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Saturation / Distortion**: Der Effekt wird am Ende der **CHAIN** angefügt. Mehrere
Werks-Presets im Tab **Presets** enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den
[Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen
ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine
Regler. Jede Änderung hören Sie sofort. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des
FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Stimme, die dünn oder zu sauber klingt: Etwas Drive bringt Wärme, Dichte und Präsenz (eine analoge „Tape"-Färbung).
- Eine Monster-, Dämonen- oder Roboterstimme: Ein hoher Drive bringt Dreck und Aggressivität, oft nach einem Pitch-Shift.
- Eine Broadcast- oder Trailer-Stimme, die sich durchsetzen muss: einige dB Drive, mit **Mix** dem Original beigemischt.
- Nicht für den Klang eines bestimmten Geräts (Radio, Telefon, Megafon): Dafür gibt es den Effekt [Device](#doc/guides/device). Nicht, um
  das Signal lauter zu machen: Verwenden Sie [Gain](#doc/guides/gain).

## Einstellungen {#settings}

![Der Tab Saturation / Distortion im FX-Bereich eines Mixer-Kanalzugs, Profil Balanced](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile**: die Werksprofile **Light**, **Balanced** (Standard) und **Heavy**, danach Ihre eigenen gespeicherten Presets. Sobald Sie
  einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der
  Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive** (0 bis 24 dB, in Schritten von 0,5 dB; Standard 6 dB): wie stark das Signal in die Sättigung getrieben wird. Bei **0 dB**
  ändert sich nichts. **Höher**: mehr Obertöne, ein dichterer Klang mit lauteren leisen Stellen, dann deutliche Verzerrung.
  **Niedriger**: eine dezente Wärme. 2 bis 6 dB färben; ab 10 dB verzerrt es.
- **Mix** (0 bis 100 %, in Schritten von 1 %; Standard 100 %): wie viel vom gesättigten Signal zu hören ist, gemischt mit dem Original.
  **0 %** ist das Originalsignal. **Niedriger**: Das Original bleibt klar, und die Sättigung legt Fülle darunter (man spricht von
  Parallel-Sättigung).
- **Output** (-24 bis +12 dB, in Schritten von 0,5 dB; Standard 0 dB): eine Verstärkung ganz am Ende, nach dem Mix. Der Pegel wird nie
  automatisch korrigiert, und Drive macht die leisen Stellen lauter: etwa +2 dB bei 6 dB Drive, fast den Drive-Wert selbst bei 24 dB.
  Senken Sie Output ungefähr um diesen Betrag ab, damit Sie beim Umschalten zwischen **ON** und **OFF** die Färbung vergleichen, nicht
  die Lautheit.

| Profil | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Ein niedriger Mix mit hohem Drive hält die Wörter verständlich und legt Dreck darunter.
- Was hineingeht, zählt: Ein lauteres Eingangssignal wird stärker gesättigt. Ein [Compressor](#doc/guides/compressor) davor sorgt für
  eine gleichmäßigere Färbung.
- Drive 0 dB oder Mix 0 %, jeweils mit Output 0 dB, lässt das Audio exakt unverändert.

## Filmische Anwendungen {#cinematic-uses}

- **Creative**: **Demon** (8 dB) und **Monster** (12 dB) verzerren nach einem Pitch-Shift; **Demon in Cathedral** (**Combination**)
  setzt danach noch einen großen Raum.
- **Processing**: **Advertising** (3 dB), **Movie Trailer** (5 dB, Mix 60 %) und **Radio Announcer** (2 dB, Mix 50 %) verdichten eine
  komprimierte Stimme; **Analog Tape** (5 dB, Mix 80 %) beginnt seine Kette damit, für eine Bandfärbung.
- Ein ausgeleierter Lautsprecher oder eine Stimme voller Wut: **Heavy** (16 dB, Output -3 dB).

## Einschränkungen {#limitations}

- Mit Output auf 0 dB bleibt ein Sample bei Vollaussteuerung (0 dBFS, der höchste Pegel, den digitales Audio darstellen kann) bei
  Vollaussteuerung: Die Kurve rundet Spitzen ab, sie treibt sie nicht höher.
- Es gibt nur eine einzige weiche Kurve, gleich für die obere und die untere Hälfte der Welle: keine Klangregelung und keine Wahl der
  Verzerrungsart. Formen Sie das Ergebnis mit einem [Tone](#doc/guides/tone) dahinter.
- Die stärksten Einstellungen erzeugen bei hellen Klängen auch einige harsche Töne, die mit dem Original nichts zu tun haben (der Effekt
  arbeitet intern nicht mit einer höheren Samplerate, die sie verhindern würde). Sie eignen sich für kreative Verzerrung, nicht für die
  feine Sättigung im Mastering.
- Er fügt keine Verzögerung hinzu; die Ausführung liefert, was Sie live gehört haben.
