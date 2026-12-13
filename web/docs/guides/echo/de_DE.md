# Echo {#echo}

Der Effekt Echo wiederholt den Klang nach einer Verzögerung, jede Wiederholung leiser und dunkler als die vorige: ein Slapback von einer Wand, eine Schlucht, eine Lautsprecheranlage im Stadion, eine Traumstimme. Bei sehr kurzen Verzögerungen verschmelzen die Wiederholungen zu einem metallischen, roboterhaften Klingeln.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Echo**: Der Effekt wird am Ende der **CHAIN** angefügt. Mehrere Werks-Presets im Tab **Presets** enthalten ihn bereits (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter seine Regler. Jede Änderung hören Sie live. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Deutlich getrennte Wiederholungen einer Stimme oder eines Geräuschs: ein Ruf in den Bergen, eine Durchsage im Stadion, eine Stimme im Traum.
- Ein kurzer Slapback (eine einzige Wiederholung, 80 bis 150 ms), der eine Stimme dichter macht oder eine nahe, harte Wand andeutet.
- Eine Roboter- oder Maschinenstimme: Eine Verzögerung von 10 bis 20 ms mit hohem **Feedback** lässt die Stimme auf einer festen, metallischen Tonhöhe klingeln.
- Nicht für den Klang eines Raums: Dafür gibt es den Effekt [Space](#doc/guides/space) (seine Profile **Canyon Echo** und **Hall** erzeugen ebenfalls natürliche Echos aus einem Raummodell). Nicht für ein Anschwellen vor dem Klang: Dafür gibt es den Effekt [Reverse Reverb](#doc/guides/reverse_reverb). Nicht für Chorus oder Flanger: Dafür gibt es den Effekt [Modulation](#doc/guides/modulation).

## Einstellungen {#settings}

- **Profile**: **Default**, dann die nach den Katalog-Presets benannten Profile, die ihn verwenden (Tabelle unten), danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Time** (1 bis 2000 ms: in 0,5-ms-Schritten bis 20 ms, in 1-ms-Schritten bis 100 ms, in 5-ms-Schritten bis 500 ms, darüber in 10-ms-Schritten; Standard 350 ms): die Verzögerung zwischen dem Klang und seiner ersten Wiederholung sowie zwischen den Wiederholungen. **Länger**: ein größerer, entfernterer Ort (300 bis 600 ms: eine Schlucht oder ein Stadion). **Kürzer**: eine nahe Wand (80 bis 150 ms: ein Slapback, eine einzige schnelle Wiederholung). Unter etwa 30 ms hört man die Wiederholungen nicht mehr einzeln: Sie verschmelzen zu einem metallischen Klingeln mit einer Tonhöhe von etwa 1000 ÷ Time in Hz (12 ms: etwa 83 Hz).
- **Feedback** (0 bis 95 %; Standard 35 %): wie viel von jeder Wiederholung als nächste zurückkommt. **0 %**: eine einzige Wiederholung. **Höher**: mehr Wiederholungen, ein längerer Ausklang (bei 35 % und 350 ms etwa 2,8 s, bis die Wiederholungen um 60 dB abgefallen sind). Das Echo schaukelt sich nie auf: 95 % ist das Maximum.
- **Damping** (500 Hz bis 20 kHz; Standard 4 kHz): dämpft bei jeder Rückkehr einer Wiederholung die Höhen oberhalb dieser Frequenz. Die erste Wiederholung behält den vollen Klang; jede weitere wird noch einmal gedämpft, die Wiederholungen werden also immer dunkler, wie an einem echten Ort oder bei einem Bandecho. **Niedriger**: dunklere, schnell dumpfe Wiederholungen. **20 kHz**: jede Wiederholung so hell wie die erste.
- **Ping-Pong** (**Off** / **On**; Standard **Off**): Die Wiederholungen springen zwischen links und rechts hin und her. **On**: Beide Kanäle werden in der ersten Wiederholung zusammengemischt, links; die zweite kommt rechts und so weiter, während das Original an seinem Platz bleibt. Nur auf Stereospuren: Auf einer Monospur wird die Option ignoriert.
- **Wet** (-60 bis +12 dB, in 0,5-dB-Schritten; Standard -9 dB): der Pegel der Wiederholungen. **Dry** (-60 bis +12 dB; Standard 0 dB): der Pegel des Originalklangs. -18 bis -12 dB für ein dezentes Echo hinter Sprache, -8 dB für ein deutliches.
- **Extend** (Extend Duration; **Off** / **On**; Standard **Off**): was mit Wiederholungen geschieht, die am Ende des Audios noch klingen. **Off**: Die Länge der Timeline bleibt, und der abgeschnittene Ausklang wird über 10 ms ausgeblendet. **On**: Die Wiederholungen bleiben erhalten (bis sie unter -96 dBFS fallen, also praktisch still sind), und das Audio wird länger, und zwar auf einer Mixer-Spur oder dem Master, wo die Timeline wachsen kann; eine Ausführung des Voice Changer behält ihre Länge. Live läuft die Wiedergabe weiter, solange die Wiederholungen klingen.

| Profile | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3,5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3,5 kHz | Off | -8 dB | 0 dB |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- **Time** bestimmt den Abstand, **Feedback** die Zahl der Wiederholungen, **Damping**, wie schnell sie ihre Höhen verlieren, und **Wet**, wie laut sie insgesamt sind. Eine lange Time mit hohem Feedback ergibt einen Ausklang von vielen Sekunden.
- **Damping** wirkt erst ab der zweiten Wiederholung: Mit **Feedback** auf 0 % gibt es nur eine Wiederholung, und Damping bewirkt nichts.
- Lautstärke: Die Wiederholungen werden zum Original addiert. Ein hohes **Wet** mit hohem **Feedback** macht das Ergebnis lauter; die meisten Werks-Presets enden deshalb mit einem [Gain](#doc/guides/gain), der die Lautstärke wieder angleicht.
- Echo then Space (die Combination): Auch die Wiederholungen bekommen den Raum. Ist **Extend** in einem der beiden Effekte eingeschaltet, bleiben die Ausklänge der ganzen Kette erhalten; ist es überall ausgeschaltet, bleibt die Länge der Timeline erhalten.

## Filmische Anwendungen {#cinematic-uses}

- Ein einfaches Echo: **Echo** (**Creative**: 380 ms, 40 %, 3,5 kHz). **Echo then Space** (**Combination**) fügt danach einen Raum hinzu, mit mehr Feedback (50 %).
- Eine Durchsage im Stadion oder am Bahnhof: **PA System** (**Device**) setzt ein Lautsprecher-[Device](#doc/guides/device) in einen großen [Space](#doc/guides/space), mit einem leisen Echo von 180 ms (Wet -18 dB).
- Roboter und Maschinen: **Robot** (ein Ringmodulator, dann ein Echo von 12 ms mit 55 % Feedback für ein metallisches Summen, dann ein [Device](#doc/guides/device)); **Cyborg** (ein Echo von 15 ms nach einem Pitch Shift und einem Ringmodulator). Der Ringmodulator ist eine Type des Effekts [Modulation](#doc/guides/modulation).
- Träume und Gedanken: **Dream** (450 ms, Wet -14 dB, vor einem großen Saal), **Telepathy** und **Hallucination** (Ping-Pong-Wiederholungen, die um den Kopf kreisen).
- Ein Slapback von einer nahen Wand: Time 100 bis 120 ms, Feedback 0 bis 10 %, Wet -12 dB.

## Einschränkungen {#limitations}

- **Time** wird in Millisekunden eingestellt, nicht synchron zu einem Tempo. Die Wiederholungen sind exakte Kopien (jedes Mal dunkler): kein Tonhöhenschwanken wie bei einem Bandecho; fügen Sie dafür eine [Modulation](#doc/guides/modulation) hinzu.
- **Damping** wirkt sanft (6 dB pro Oktave): Selbst bei 500 Hz bleiben die ersten Wiederholungen recht hell.
- Live löscht eine Änderung von **Time** die Wiederholungen, die gerade klingen; eine Ausführung verwendet einen einzigen Time-Wert für das ganze Audio.
