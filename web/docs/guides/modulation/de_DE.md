# Modulation {#modulation}

Der Effekt Modulation bringt Bewegung in den Klang, indem er ihn langsam und regelmäßig immer wieder verändert: ein Chorus, der eine Stimme dichter macht, das Auf und Ab eines Flangers, das Tonhöhenschwanken eines Vibratos, der pulsierende Pegel eines Tremolos, das Roboter- oder Alien-Summen eines Ringmodulators und der unruhige Gleichlauf alter Bänder und Schallplatten.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Modulation**: Der Effekt wird am Ende der **CHAIN** angefügt. Viele Werks-Presets im Tab **Presets** enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine Regler. Jede Änderung hören Sie live. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine dichtere, gedoppelte oder träumerische Stimme: **Chorus**.
- Ein langsames, rauschendes Auf und Ab, ein „Jet"-Sound oder eine Android-Färbung: **Flanger** mit kurzem **Delay**.
- Eine schwankende Stimme (unter Wasser, betrunken, krank, außerirdisch): **Vibrato**.
- Ein pulsierender, pochender Pegel (ein Signal, das ausfällt, ein Pulsieren wie von einem Hubschrauber): **Tremolo**.
- Roboter, Daleks, Aliens, metallische Stimmen: **Ring**.
- Die unruhige Geschwindigkeit eines abgenutzten Bands, eines Grammophons oder einer Schallplatte: **Wow / Flutter**.
- Nicht für eine feste Tonhöhenänderung: Dafür gibt es den Effekt [Pitch Shift](#doc/guides/pitch_shift). Nicht für Wiederholungen: Dafür gibt es den Effekt [Echo](#doc/guides/echo). Nicht, um eine Stereospur breiter zu machen: Dafür gibt es den Effekt [Stereo Width](#doc/guides/stereo_width).

## Einstellungen {#settings}

- **Profile**: **Default**, dann die nach den Katalog-Presets benannten Profile, die ihn verwenden (Tabelle unten), danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type** (Standard **Chorus**): die Art der Modulation. Regler, die der gewählte Type nicht verwendet, sind ausgegraut (ihre Werte bleiben erhalten).
  - **Chorus**: eine bis vier Kopien des Klangs, jede um einen sich langsam ändernden Betrag etwas später abgespielt und mit dem Original gemischt: dichter, breiter, wie mehrere Stimmen gleichzeitig.
  - **Flanger**: eine Kopie, um wenige, sich ändernde Millisekunden verzögert und mit dem Original gemischt: ein hohles, auf- und abziehendes „Whoosh".
  - **Vibrato**: Nur die Kopie ist zu hören, und ihre Verzögerung bewegt sich: Die Tonhöhe schwankt auf und ab.
  - **Tremolo**: Der Pegel sinkt und steigt regelmäßig.
  - **Ring**: ein Ringmodulator. Der Klang wird mit einem gleichbleibenden Ton bei **Freq** multipliziert, der jede Frequenz der Stimme um Freq nach oben und nach unten verschiebt. Die Stimme verliert ihre natürliche Harmonie: ein metallischer, roboterhafter Klang.
  - **Wow / Flutter**: die Geschwindigkeitsschwankung eines abgenutzten Bands oder einer Platte. Ein langsames Driften (Wow, 0,55-mal pro Sekunde) plus ein schnelleres, kleineres (Flutter, 6,5-mal pro Sekunde, mit 15 % der Tiefe); nur die Kopie ist zu hören.
- **Rate** (0,05 bis 20 Hz, in 0,01-Hz-Schritten bis 1 Hz, dann in 0,1-Hz-Schritten; Standard 0,8 Hz; Chorus, Flanger, Vibrato und Tremolo): die Geschwindigkeit der Modulation in Zyklen pro Sekunde. **Langsamer** (0,1 bis 1 Hz): eine sanfte, schwebende Bewegung. **Schneller** (5 bis 10 Hz): ein nervöses Trillern oder Flattern.
- **Depth** (0 bis 20 ms, in 0,1-ms-Schritten; Standard 3 ms; Chorus, Flanger, Vibrato und Wow / Flutter): wie weit sich die Verzögerung der Kopie bewegt. **Mehr**: ein stärkeres Tonhöhenschwanken und ein weiteres Auf und Ab. 1 bis 5 ms für einen Chorus, 0,3 bis 2 ms für ein Vibrato, 0,15 bis 1,2 ms für Band und Schallplatte.
- **Depth** (0 bis 100 %; Standard 50 %; Tremolo): wie tief der Pegel absinkt. **100 %**: bei jedem Zyklus bis zur Stille. **Weniger**: ein sanftes Pulsieren.
- **Delay** (0,1 bis 50 ms, in 0,1-ms-Schritten; Standard 18 ms; Chorus und Flanger): wie spät die Kopien kommen, bevor **Depth** sie bewegt. 15 bis 30 ms für einen Chorus, 0,5 bis 5 ms für einen Flanger (der Standardwert 18 ms ist ein Chorus-Wert: Senken Sie ihn für einen Flanger).
- **Voices** (1 bis 4; Standard 2; Chorus): wie viele Kopien. **Mehr**: ein dichteres Ensemble. Ihre Bewegungen sind gleichmäßig über den Zyklus verteilt.
- **Freq** (1 bis 2000 Hz; Standard 60 Hz; Ring): der Ton des Ringmodulators. **Tief** (30 bis 60 Hz): ein summender Roboter. **Höher** (200 bis 500 Hz): ein metallischer, außerirdischer Klang, die Wörter sind schwerer zu verstehen. Unter etwa 10 Hz klingt es stattdessen wie ein schnelles Tremolo.
- **Mix** (0 bis 100 %; Standard 40 %; Chorus, Flanger und Ring): wie viel vom modulierten Klang zu hören ist, gemischt mit dem Original. **0 %**: nur das Original. **100 %**: nur der modulierte Klang. Vibrato, Tremolo und Wow / Flutter wirken immer vollständig.

| Profile | Type | Einstellungen |
|---|---|---|
| Default | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1,2 ms |
| Underwater | Vibrato | Rate 0,3 Hz, Depth 1,5 ms |
| Ghost | Chorus | Rate 0,8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0,25 Hz, Depth 1 ms, Delay 1,5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0,4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0,8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0,4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0,8 ms |
| Hallucination | Vibrato | Rate 0,9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0,3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0,3 ms |
| Early Talkies | Wow / Flutter | Depth 0,5 ms |
| Analog Tape | Wow / Flutter | Depth 0,25 ms |
| Vinyl | Wow / Flutter | Depth 0,15 ms |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Die Regler, die ein Type ausblendet, behalten ihre Werte: Wechseln Sie mit **Type** zurück, sind sie unverändert wieder da.
- Bei Chorus, Flanger, Vibrato und Wow / Flutter wächst das Tonhöhenschwanken sowohl mit **Depth** als auch mit **Rate**: Eine schnelle Rate braucht eine kleine Depth (**Alien 2**: 7 Hz, 0,4 ms), eine langsame verträgt mehr (**Underwater**: 0,3 Hz, 1,5 ms).
- **Delay** bestimmt den Charakter von Chorus und Flanger: um 1 ms ein auf- und abziehender Flanger; ab etwa 15 ms getrennte Stimmen (ein Chorus, eine gedoppelte Stimme).
- **Wow / Flutter** hat keine Rate: Seine beiden Geschwindigkeiten sind fest, **Depth** allein bestimmt, wie abgenutzt das Band klingt. Auch **Ring** hat keine Rate: **Freq** ist seine einzige Geschwindigkeit.
- Auf einer Stereospur laufen Chorus und Flanger im rechten Kanal einen Viertelzyklus vor dem linken: ein breiteres, bewegtes Stereobild. Vibrato, Tremolo, Ring und Wow / Flutter sind auf beiden Kanälen gleich.
- Die Bewegung folgt der Timeline: bei jeder Ausführung gleich, auch nach einem Continue und nach einem Sprung bei der Live-Wiedergabe.

## Filmische Anwendungen {#cinematic-uses}

- Alte Aufnahmen: **Gramophone** (**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape** und **Vinyl** (**Processing**) verwenden **Wow / Flutter** von 1,2 ms (ein abgenutztes Grammophon) bis hinunter zu 0,15 ms (eine gute Schallplatte), zusammen mit Rauschen und einem [Device](#doc/guides/device) oder einem [Tone](#doc/guides/tone). **Memory** (**Creative**: 0,8 ms) gibt einer erinnerten Stimme dieselbe Unruhe.
- Roboter und Kreaturen: **Robot** (Ring 50 Hz, Mix 80 %, dann ein kurzes [Echo](#doc/guides/echo)), **Cyborg** (Ring 55 Hz), **Monster** (Ring 35 Hz, Mix 30 %, nach einem [Pitch Shift](#doc/guides/pitch_shift) nach unten), **Alien** (ein Ring bei 380 Hz und ein schnelles Vibrato, nach einem Pitch Shift nach oben), **Android** (ein langsamer Flanger, Delay 1,5 ms).
- Träume und Übernatürliches: **Ghost** und **Dream** (ein langsamer Chorus, Mix 50 %), **Telepathy** (3 Stimmen), **Hallucination** (ein Vibrato), **Inner Voice** (ein schwacher Chorus, Mix 15 %).
- **Double Voice** (**Creative**): eine Chorus-Stimme, 25 ms später und langsam bewegt, plus ein paar Cent Pitch Shift: derselbe Schauspieler zweimal.
- **Underwater** (**Space**): ein langsames Vibrato nach einem dunklen Raum.

## Einschränkungen {#limitations}

- **Flanger** hat kein Feedback: ein sanftes Auf und Ab, nicht der kräftige, resonante „Jet" eines Hardware-Flangers.
- **Ring** bei **Mix** 100 % lässt nichts von der Originalstimme übrig, nur ihre verschobene Kopie: Mischen Sie ihn bei (die Werksprofile verwenden 25 bis 80 %).
- Die Bewegung ist immer eine gleichmäßige, regelmäßige Welle (ein Sinus): keine andere Form, keine Tempo-Synchronisation, keine Zufallsbewegung. Chorus-Stimmen unterscheiden sich nur durch ihren Platz im Zyklus.
- Vibrato und Wow / Flutter verzögern den Klang leicht (Vibrato um mindestens 0,5 ms, Wow / Flutter um etwa 2 ms oder mehr): allein unhörbar, aber hörbar, wenn Sie dieselbe Stimme unbearbeitet auf einer anderen Spur beimischen.
- Es gibt kein **Extend**: Die wenigen Millisekunden, die über das Ende des Audios hinausreichen, werden mit einem Fade von 10 ms abgeschnitten.
- Live und bei einer Ausführung klingt der Effekt gleich.
