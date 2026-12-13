# Reverse Reverb {#reverse-reverb}

Der Effekt Reverse Reverb lässt vor jedem Klang einen Hall anschwellen, der genau dort endet, wo der Klang beginnt, wie ein rückwärts abgespielter Hall: die klassische Stimme für Geister, Träume und Rückblenden. Die Wörter selbst werden nicht umgedreht: Nur der Hall läuft rückwärts.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Reverse Reverb**: Der Effekt wird am Ende der **CHAIN** angefügt. Die Werks-Presets **Reverse Reverb**, **Ghost** und **Hallucination** im Tab **Presets** enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine Regler. Jede Änderung hören Sie live. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Ein Geist, ein Wesen, eine Stimme aus dem Jenseits: Jedes Wort scheint aus dem Nichts herangesaugt zu werden.
- Träume, Rückblenden, Halluzinationen, eine Stimme im Kopf: ein unnatürliches Gefühl, als liefe die Zeit rückwärts.
- Ein dramatischer Anstieg in ein einzelnes Wort oder einen Soundeffekt hinein (ein Swoosh in einen Hit).
- Nicht für einen gewöhnlichen Raum oder Saal: Dafür gibt es den Effekt [Space](#doc/guides/space). Nicht für Wiederholungen nach dem Klang: Dafür gibt es den Effekt [Echo](#doc/guides/echo). Nach dem Klang fügt er nichts hinzu: Setzen Sie für einen Ausklang einen Space dahinter (wie im Preset **Ghost**).

## Einstellungen {#settings}

Im FX-Bereich von Mixer und Voice Changer zeigt **Simple** die wichtigsten Einstellungen (**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**), **Advanced** zeigt alle. Eine ausgeblendete Einstellung behält ihren Wert und wirkt weiter (siehe [FX-Regler](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, dann die nach den Katalog-Presets benannten Profile, die ihn verwenden, **Reverse Reverb**, **Ghost** und **Hallucination** (Tabelle unten), danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell** (0,1 bis 3 s, in 0,05-s-Schritten; Standard 1 s): wie lange der Hall vor jedem Klang anschwillt. **Länger**: ein langsames, unheimliches Anschwellen, die Wörter verschwimmen stärker ineinander. **Kürzer**: ein schnelles „Whoosh" kurz vor jedem Wort, die Sprache bleibt leichter verständlich. 0,5 bis 1 s für Sprache. Live ist die Wiedergabe um den Swell-Wert verzögert (siehe [Einschränkungen](#limitations)).
- **Wet** (-60 bis +12 dB, in 0,5-dB-Schritten; Standard -6 dB): der Pegel des Anschwellens. **Dry** (-60 bis +12 dB; Standard 0 dB): der Pegel des Originalklangs; senken Sie ihn, damit die Stimme geisterhafter klingt (**Ghost**: -4 dB). **Low Cut** (Off oder 1 bis 1000 Hz; Standard 80 Hz): entfernt den Bass unterhalb dieser Frequenz nur aus dem Anschwellen (ein sanftes Filter mit 12 dB pro Oktave).
- Der Raum, wie bei [Space](#doc/guides/space): **Length**, **Width** (0,3 bis 500 m; Standard 30 m und 20 m), **Height** (0,3 bis 300 m; Standard 12 m), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling** (0 bis 99 %; Standard je 85 %), **Decay** (0,05 bis 12 s; Standard 2 s), **HF Decay** (10 bis 150 %; Standard 60 %), **LF Decay** (50 bis 200 %; Standard 110 %), **Pre-delay** (0 bis 200 ms; Standard 0 ms), **Early Time** (10 bis 2000 ms; Standard 80 ms), **Early** (-24 bis +12 dB; Standard 0 dB), **Late** (-40 bis +12 dB; Standard 0 dB), **Stereo** (0 bis 100 %; Standard 70 %) und **Seed** (0 bis 9999; Standard 1). Jeder Regler bedeutet dasselbe wie auf der Space-Seite; hier formen sie das rückwärts abgespielte Anschwellen (siehe unten).

| Profile | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0,9 s | -3 dB | -4 dB |
| Hallucination | 0,6 s | -10 dB | 0 dB |

Alle vier verwenden denselben Raum: 30 × 20 × 12 m, Flächen 85 %, Decay 2 s, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Der Effekt erzeugt den Hall des Raums (dasselbe Modell wie bei [Space](#doc/guides/space)), behält dessen erste Sekunden in der Länge von **Swell** und spielt sie rückwärts vor jedem Klang ab: Der laute Anfang des Halls landet kurz vor dem Klang, sein leises Ende am Beginn des Anschwellens. So steigt das Anschwellen erst langsam, dann immer schneller in den Klang hinein.
- **Decay** bestimmt die Form des Anstiegs. Ist **Decay** lang im Vergleich zu **Swell**, beginnt das Anschwellen schon laut und steigt gleichmäßig. Bei kurzem **Decay** ist bis kurz vor dem Klang fast nichts zu hören.
- Das Anschwellen kann nicht länger sein als der Hall selbst: etwa Pre-delay + 1,3 × Decay (× LF Decay, wenn über 100 %) + 0,05 s. Mit dem Standardraum (Decay 2 s) sind das etwa 2,9 s. Ein längerer **Swell** nutzt dann einfach den ganzen Hall: Er bringt nichts mehr, live wie bei einer Ausführung.
- **Pre-delay** wird rückwärts zu einer kurzen Stille zwischen dem Ende des Anschwellens und dem Klang: eine kleine Lücke, damit jedes Wort sauber einsetzt.
- Die frühen Reflexionen sind der erste Teil des Halls, rückwärts kommen sie also ganz am Ende des Anschwellens, direkt vor dem Klang: Ein höheres **Early** ergibt kurz vor jedem Wort einen schärferen, ratternden Stoß.
- Jeder Klang erhält sein eigenes Anschwellen, und diese addieren sich: Bei schneller Sprache steigt das Anschwellen der nächsten Wörter schon während des aktuellen Worts. Ein kürzerer **Swell** oder ein niedrigeres **Wet** hält die Wörter auseinander.

## Filmische Anwendungen {#cinematic-uses}

- **Reverse Reverb** (**Creative**): der Effekt allein (Wet -4 dB), dann ein [Gain](#doc/guides/gain).
- **Ghost** (**Creative**): Reverse Reverb (Swell 0,9 s, Wet -3 dB, Dry -4 dB), dann ein langsamer Chorus ([Modulation](#doc/guides/modulation)), ein [Tone](#doc/guides/tone) und ein Kirchen-[Space](#doc/guides/space), der nach jedem Wort den Ausklang hinzufügt.
- **Hallucination** (**Creative**): ein Vibrato, ein leichter [Pitch Shift](#doc/guides/pitch_shift) (+30 Cent), ein Ping-Pong-[Echo](#doc/guides/echo), dann ein kurzer Reverse Reverb (Swell 0,6 s, Wet -10 dB).
- Ein Anschwellen in ein einzelnes Wort oder einen Hit hinein: Legen Sie den Satz auf eine eigene Mixer-Spur oder Region mit Reverse Reverb, Swell 1,5 bis 3 s und einem langen **Decay** (3 bis 6 s), damit der Anstieg lang und gleichmäßig wird.

## Einschränkungen {#limitations}

- Live muss der Effekt einen Klang erst hören, bevor er in ihn hinein anschwellen kann: Was Sie hören, ist um das Anschwellen verzögert (um **Swell** oder um den ganzen Hall, wenn dieser kürzer ist; bis zu 3 s). Der Abspielkopf zeigt, was Sie hören, und der Mixer hält seine Spuren synchron. Eine Ausführung hat keine solche Verzögerung.
- Ein Klang ganz am Anfang des Audios hat kein Anschwellen davor: Die Länge der Timeline bleibt, vor 0 wird nichts hinzugefügt. Es gibt kein **Extend**: Auch nach dem Audio wird nichts hinzugefügt.
- Eine Monospur erhält ein Mono-Anschwellen: **Stereo** braucht eine Stereospur.
- Der Hall des Raums wird bei jeder Änderung des Raums oder von **Swell** neu berechnet (live 150 ms, nachdem Sie einen Schieberegler nicht mehr bewegen). **Wet**, **Dry** und **Low Cut** ändern sich sofort.
