# Pitch Shift {#pitch-shift}

Der Effekt Pitch Shift macht eine Stimme oder ein Geräusch höher oder tiefer, ohne die Dauer zu ändern, allein oder mit dem Original gemischt: Dämonen und Monster (nach unten), Aliens und kleine Kreaturen (nach oben), eine gedoppelte Stimme (ein paar Cent), eine verfremdete Stimme.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Pitch Shift**: Der Effekt wird am Ende der **CHAIN** angefügt. Mehrere Werks-Presets im Tab **Presets** enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine Regler. Jede Änderung hören Sie live. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine tiefere, größere, bedrohlichere Stimme (ein Dämon, ein Monster, ein Riese): ein paar Halbtöne bis eine Oktave nach unten.
- Eine höhere, kleinere Stimme (ein Alien, eine Kreatur, eine Zeichentrickfigur): ein paar Halbtöne nach oben.
- Zwei Stimmen gleichzeitig: das Original, gemischt mit einer verschobenen Kopie (eine Oktave tiefer für einen Dämon; ein paar Cent für eine gedoppelte, leicht unwirkliche Stimme).
- An einer bestimmten Stelle einer Kette, vor oder nach anderen Effekten (zum Beispiel vor einem Ringmodulator): Das kann der eigene Regler **Pitch** des Kanalzugs nicht.
- Nicht für eine Tempoänderung: Um Sprache langsamer oder schneller zu machen (die Dauer ändert sich, die Tonhöhe bleibt), verwenden Sie den Regler **Speed** des Kanalzugs ([Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). Nicht für eine schwankende Stimme: Dafür gibt es das **Vibrato** des Effekts [Modulation](#doc/guides/modulation). Nicht, um eine Stimme in die einer anderen Person zu verwandeln: Dafür gibt es den Node [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Einstellungen {#settings}

- **Profile**: **Default**, dann die nach den Katalog-Presets benannten Profile, die ihn verwenden (Tabelle unten), danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones** (-12 bis +12 st, in Schritten von 1; Standard -3 st): die Tonhöhenänderung in Halbtönen (st, semitones), den Stufen einer Tonleiter; ±12 ist eine Oktave. **Nach unten**: tiefer, größer, dunkler. **Nach oben**: höher, kleiner, dünner. Die Dauer bleibt gleich.
- **Cents** (-100 bis +100 ct, in Schritten von 1; Standard 0 ct): eine feine Tonhöhenänderung in Hundertsteln eines Halbtons, die zu **Semitones** addiert wird. 10 bis 30 Cent, mit dem Original gemischt: eine gedoppelte, leicht verstimmte Stimme.
- **Mix** (0 bis 100 %; Standard 100 %; aktiv, wenn **Semitones** oder **Cents** nicht 0 ist): wie viel von der verschobenen Stimme zu hören ist, gemischt mit dem Original. **100 %**: nur die verschobene Stimme. **Etwa 50 %**: zwei Stimmen gleichzeitig, das Original und die verschobene. **0 %**: nur das Original.

| Profile | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Die Verschiebung beträgt **Semitones** + **Cents** / 100. Ist die Summe 0 (zum Beispiel -1 st und +100 ct), lässt der Effekt den Klang unverändert durch, und **Mix** bewirkt nichts.
- Die Formanten (die Resonanzen von Rachen und Mund, die einer Stimme ihren Charakter geben) wandern mit der Tonhöhe mit: Nach unten klingt die Stimme auch größer, wie von einer größeren Person; nach oben kleiner, wie ein Kind oder eine Zeichentrickfigur. Es ist nicht dieselbe Person, die höher oder tiefer spricht, und das lässt sich nicht korrigieren.
- Zwei Pitch Shifts hintereinander: Der zweite verschiebt alles, was der erste ausgibt, das Original eingeschlossen. Das Preset **Demon** (-12 st bei 45 %, dann -5 st bei 50 %) schichtet das Original mit Stimmen, die 5, 12 und 17 Halbtöne tiefer liegen.
- Beim Mischen (**Mix** unter 100 %) bleiben die verschobene Stimme und das Original zeitlich synchron, live und bei einer Ausführung.

## Filmische Anwendungen {#cinematic-uses}

- **Demon** (**Creative**): zwei Pitch Shifts (-12 st bei 45 %, dann -5 st bei 50 %), eine [Saturation](#doc/guides/saturation), ein [Tone](#doc/guides/tone) und ein großer [Space](#doc/guides/space). **Demon in Cathedral** (**Combination**) setzt den Dämon in eine Kathedrale.
- **Monster** (-7 st, 85 %) vor einem tiefen Ringmodulator ([Modulation](#doc/guides/modulation)); **Cyborg** (-3 st, 50 %) vor einem Ringmodulator, einem [Device](#doc/guides/device) und einem kurzen [Echo](#doc/guides/echo).
- **Alien** (+5 st, 50 %) vor einem Ringmodulator und einem schnellen Vibrato.
- **Double Voice** (+18 ct, 50 %) vor einem Chorus mit einer Stimme; **Hallucination** (+30 ct, 40 %) in einer traumartigen Kette.
- **Slow Motion** (-5 st, 100 %): eine tiefere Stimme wie in einer Zeitlupenaufnahme, dann ein [Tone](#doc/guides/tone) und ein großer [Space](#doc/guides/space); die Dauer ändert sich nicht.
- **Anonymous** (-4 st, 100 %), gefolgt von einem [Device](#doc/guides/device) und einem [Tone](#doc/guides/tone): eine kreative Stimmverfremdung, keine garantierte Anonymisierung (eine Stimme kann trotzdem erkannt werden).

## Einschränkungen {#limitations}

- Die Tonhöhe wird geändert, indem der Klang in kurze, überlappende Stücke zerlegt wird, die schneller oder langsamer abgespielt werden (dasselbe Verfahren wie im Voice Changer). Große Verschiebungen, vor allem nach oben, können bei Konsonanten und Transienten (kurzen Anschlägen) körnig, phasig oder leicht „gedoppelt" klingen; Musik, Rauschen und mehrere Stimmen gleichzeitig leiden stärker als eine einzelne Stimme.
- Live verwendet er die Live-Pitch-Engine des Voice Changer, die den Klang um etwa 30 bis 60 ms verzögert (bei Verschiebungen nach unten mehr); der Mixer hält seine Spuren synchron. Eine Ausführung liefert ein Ergebnis, das dem live Gehörten nahekommt, aber nicht samplegenau identisch ist.
- Es gibt kein **Extend** und keinen Ausklang: Die Dauer ändert sich nie.
