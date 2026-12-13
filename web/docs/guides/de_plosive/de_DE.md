# De-Plosive {#de-plosive}

Der Effekt De-Plosive mindert **Plopps**: die Luftstöße, die ein „p" oder ein „b" ins Mikrofon drückt und die am Wortanfang als dumpfer
Schlag zu hören sind. Er erkennt jeden einzelnen Plopp und bearbeitet nur diesen Moment; überall sonst bleibt das Audio völlig
unverändert. Er ist für Sprache und Dialog gedacht.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **De-Plosive**: Der Effekt wird am Ende der **CHAIN** angefügt. Kein Werks-Preset des
[Katalogs](#doc/guides/fx_catalogue) verwendet ihn. Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader
angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab,
darunter seine Regler. Jede Änderung hören Sie sofort. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der
Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Stimme, die nah am Mikrofon oder ohne Popschutz aufgenommen wurde: die dumpfen Schläge bei „p", „b" und ähnlichen Lauten.
- Vor einem [Compressor](#doc/guides/compressor) oder einer Anhebung, die die Plopps noch lauter machen würden.
- Nicht für anhaltendes Rumpeln oder tiefes Brummen: Er wirkt nur auf Plopps. Nicht für Hintergrundgeräusche zwischen den Sätzen: Dafür
  gibt es den Effekt [Gate / Expander](#doc/guides/gate_expander).

## Einstellungen {#settings}

![Der Tab De-Plosive im FX-Bereich eines Mixer-Kanalzugs, Profil Balanced](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile**: die Werksprofile **Mild**, **Balanced** (Standard) und **Strong**, danach Ihre eigenen gespeicherten Presets. Ein Profil
  setzt die drei Werte unten. Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile**
  speichert die aktuellen Werte in der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei
  ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Sensitivity** (0 bis 100 %, in Schritten von 1 %; Standard 50 %): wie leicht ein Plopp erkannt wird. **Höher**: Auch schwächere
  Plopps werden erfasst, und vereinzelt werden kräftige tiefe Klänge mitbearbeitet, die gar keine Plopps sind. **Niedriger**: Nur die
  deutlichsten Plopps werden bearbeitet.
- **Strength** (0 bis 100 %, in Schritten von 1 %; Standard 50 %): wie stark jeder erkannte Plopp abgesenkt wird: um 18 dB bei 50 %, um
  36 dB bei 100 %. **Höher**: Der Schlag verschwindet vollständiger. **Niedriger**: Er wird nur abgemildert. Bei 0 % ändert sich nichts.
- **Freq. Limit** (Frequency Limit; 80 bis 350 Hz, in Schritten von 5 Hz; Standard 250 Hz): Während eines Plopps wird alles unterhalb
  dieser Frequenz abgesenkt. **Höher**: Vom Schlag bleibt weniger übrig, aber der Wortanfang verliert auch mehr vom tiefen Fundament der
  Stimme und kann dünn klingen. **Niedriger**: Die Stimme bleibt voller, aber der obere Teil des Schlags bleibt hörbar.

| Profil | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Sensitivity entscheidet, **welche** Momente bearbeitet werden; Strength und Freq. Limit entscheiden, **wie stark**. Jeder Eingriff ist
  kurz: Die Absenkung wird 15 ms gehalten und dann über etwa 30 ms ausgeblendet.
- Ein Plopp wird als plötzlicher Sprung im tiefsten Bass erkannt (etwa 20 bis 60 Hz, unterhalb der eigentlichen Stimme). Ein tiefer
  Klang, der länger als 120 ms anhält, ist kein Plopp und bleibt unberührt.
- Beginnen Sie mit **Balanced**. Bleibt ein Plopp hörbar, erhöhen Sie zuerst Strength, dann Freq. Limit, dann Sensitivity.

## Filmische Anwendungen {#cinematic-uses}

- Nah mikrofonierte Erzählung oder Voice-over: **Balanced**, als erster Effekt der Kette, vor Klangformung und Kompression.
- Eine geflüsterte oder intime Stimme ganz nah am Mikrofon: **Strong**.
- Eine Aufnahme mit nur leichten Plopps, bei der das Fundament der Stimme wichtig ist: **Mild**.

## Einschränkungen {#limitations}

- Er schaut 10 ms voraus: Er liest das Signal etwas früher, als er es wiedergibt, um schon den allerersten Moment jedes Plopps zu erfassen.
  Während der Wiedergabe im Mixer ist der Kanalzug, auf dem er liegt, deshalb 10 ms verzögert; der Mixer verzögert die anderen Spuren um
  denselben Betrag, sodass alles synchron bleibt. Das Ergebnis der Ausführung ist überhaupt nicht verzögert. Die Verzögerung bleibt
  auch dann bestehen, wenn De-Plosive auf **OFF** steht, sodass das Umschalten die Spur nie verschiebt.
- Die stärksten Plopps und sehr nah am Mikrofon aufgenommene werden gemindert, aber nicht immer ganz beseitigt, vor allem wenn sie sehr
  abrupt einsetzen.
- Während ein Plopp abgesenkt wird, kann der Bereich direkt um das Frequency Limit kurz einbrechen.
- Eine Stimme, die direkt nach digitaler Stille (einem harten Schnitt ohne Fade) mit vollem Pegel einsetzt, kann für einen Plopp
  gehalten werden. Ein kurzes Fade-In verhindert das.
- Die Kanäle einer Stereospur werden gemeinsam bearbeitet: Ein Plopp auf einer Seite senkt beide ab.
