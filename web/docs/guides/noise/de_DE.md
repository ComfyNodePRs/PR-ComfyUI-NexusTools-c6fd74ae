# Noise {#noise}

Der Effekt Noise legt einen eigenen Klang über das Eingangssignal: Funkrauschen, Bandrauschen, Vinylknistern, Netzbrummen, das Störsummen eines Handys, ein Rückkopplungspfeifen, einen Pfeifton oder ein tiefes Motorgrollen. Er entfernt nie Rauschen.

Öffnen Sie im **FX Loader - NexusTools** den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Noise**: Der Effekt wird am Ende der **CHAIN** angefügt. Viele Werks-Presets verwenden ihn bereits, oft zwei- oder dreimal (Tab **Presets**, [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab **FX** oder ganz rechts in der FX-Tab-Leiste des Kanalzugs öffnet diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Der Hintergrund einer Übertragung oder eines alten Mediums: Rauschen im Funk, Zischen von Band oder UKW, Knistern einer Schallplatte oder einer alten Telefonleitung.
- Elektrische Störungen: Netzbrummen, das Summen eines Handys neben einem Lautsprecher, das Rückkopplungspfeifen einer Lautsprecheranlage.
- Subjektives Hören: ein Tinnitus-Pfeifen nach einer Explosion, ein hoher Ton für Hörverlust.
- Ein Klangteppich für Fahrzeug oder Kabine: Rumble.
- Rauschen aus einer Aufnahme entfernen: Verwenden Sie dafür [Gate / Expander](#doc/guides/gate_expander). Aussetzer oder ein ersterbendes Signal: [Signal](#doc/guides/signal). Squelch-Stöße und Roger-Beeps: [Radio Events](#doc/guides/radio_events).

## Einstellungen {#settings}

- **Profile**: **Default**, dann die Einstellungen, die Noise in den Werks-Presets hat, nach diesen benannt, mit einer Nummer, wenn ein Preset ihn mehrfach verwendet (CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... insgesamt 39), danach Ihre eigenen Presets. Sobald Sie einen Regler bewegen, erscheint „· Modified" hinter dem Profilnamen. **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Standard Static): was hinzugefügt wird. Regler, die der gewählte Type nicht verwendet, sind ausgegraut (ihre Werte bleiben erhalten).
- **Static**: Funkrauschen, ein rauschender Klang zwischen 300 Hz und **Color**.
- **Hiss**: ein helles Zischen zwischen 2,5 und 12 kHz (Band, UKW, eine offene Leitung).
- **Crackle**: zufällige Klicks und Knackser, **Density** pro Sekunde (eine Schallplatte, eine alte Telefonleitung).
- **Hum**: Netzbrummen, ein tiefer Ton bei **Freq** plus fünf höhere Obertöne (50 Hz in Europa, 60 Hz in Nordamerika; 400 Hz in Flugzeugen).
- **Interference**: das 217-Hz-Summen, das ein älteres Handy (GSM) in einem nahen Lautsprecher erzeugt, zufällig ein- und ausgeschaltet in Schritten von 0,7 s.
- **Feedback**: ein Pfeifen bei **Freq** mit leichtem Schwanken, das anwächst, solange das Eingangssignal lauter als **Threshold** ist.
- **Tone**: ein reiner Ton (eine Sinuswelle) bei **Freq**, konstant oder abklingend (**Fade**): ein Klingeln im Ohr, ein Testton, das Zeilenpfeifen eines Fernsehers.
- **Rumble**: ein tiefes, langsam anschwellendes Grollen zwischen 20 und 90 Hz (ein Motor, eine Kabine, Wind am Mikrofon).
- **Level** (-90 bis 0 dBFS; Standard -40 dB): der Pegel des hinzugefügten Klangs, unabhängig vom Eingangspegel. dBFS zählt von 0 abwärts, dem höchsten Pegel, den digitales Audio darstellen kann. Level ist die mittlere Lautheit des Rauschens (sein RMS-Pegel); bei Crackle und Feedback ist es ihr Spitzenpegel. **Höher**: mehr Rauschen. Ein Rauschteppich unter Dialog liegt meist zwischen -60 und -40 dB; Knisterspitzen zwischen -26 und -14 dB.
- **Color** (500 Hz bis 16 kHz; Standard 6 kHz; nur Static): die höchste Frequenz von Static. **Tiefer**: dunkler, runder, wie AM oder ein billiges Radio. **Höher**: heller, rauer.
- **Freq** (Frequency, die Frequenz; 20 Hz bis 20 kHz; Standard 50 Hz; Hum, Feedback und Tone): die Netzfrequenz von Hum oder die Tonhöhe des Pfeifens bzw. des Tons. Feedback liegt meist zwischen 2 und 4 kHz, ein Tinnitus zwischen 4 und 8 kHz.
- **Density** (0,1 bis 100 pro Sekunde; Standard 10/s; nur Crackle): wie viele Klicks pro Sekunde. **Tiefer**: vereinzelte Knackser. **Höher**: ein dichtes, bruzzelndes Knistern.
- **Follow** (0 bis 100 %; Standard 0 %; alle Types außer Feedback): wie weit das Rauschen nur dann zu hören ist, wenn das Eingangssignal über **Threshold** liegt. 0 %: die ganze Zeit, auch in den Pausen. 100 %: nur unter dem Klang, in den Pausen still (wie ein Rauschen, das mit der Übertragung kommt).
- **Threshold** (-80 bis 0 dB; Standard -45 dB; sichtbar bei Feedback oder wenn Follow über 0 % liegt): mit Follow der Eingangspegel, der als Klang zählt. Bei Feedback der Eingangspegel, ab dem das Pfeifen einsetzt; seinen vollen Level erreicht es etwa 12 dB darüber. **Tiefer**: Das Rauschen erklingt bzw. das Pfeifen setzt schon bei leiseren Wörtern ein.
- **Fade** (Off, 0,05 bis 60 s; Standard Off; nur Tone): Der Ton klingt ab dem Anfang der Timeline des Kanalzugs ab; nach Fade Sekunden liegt er etwa 9 dB tiefer und klingt weiter ab. Off: konstant.
- **Seed** (0 bis 9999; Standard 1; Static, Hiss, Crackle, Interference und Rumble): welches Zufallsmuster gespielt wird (bei Interference nur die Ein- und Ausschaltschritte). Derselbe Seed ergibt immer genau dasselbe Rauschen; ein anderer Seed ergibt ein anderes, ebenso zufälliges Muster derselben Art. Hum, Feedback und Tone sind nicht zufällig und haben keinen Seed.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Noise wird dem Eingangssignal hinzugefügt, bearbeitet es aber nicht: Das Eingangssignal läuft unverändert durch, und der hinzugefügte Klang hat seinen eigenen festen Pegel. Senken Sie das Rauschen mit **Level** ab, nicht mit dem Fader des Kanalzugs (der senkt auch die Stimme ab).
- Seine Position in der Kette ist entscheidend. Nach [Device](#doc/guides/device) behält das Rauschen seinen vollen Frequenzumfang, als Rauschen auf der Leitung. Vor Device wird es zusammen mit der Stimme gefiltert und verzerrt, als Raumgeräusch, das das Mikrofon mit aufnimmt (das Preset Aircraft Radio setzt sein Rumble vor den Device).
- Mehrere Noise-Effekte lassen sich stapeln (Rauschen plus Knistern plus Brummen). Zwei vom selben Type mit demselben Seed spielen genau dasselbe Rauschen: Geben Sie ihnen unterschiedliche Seeds.
- Static, Hiss, Crackle und Rumble sind in jedem Kanal einer Stereospur verschieden (ein breites Rauschen); Hum, Interference und Tone sind in beiden Kanälen gleich.

## Filmische Anwendungen {#cinematic-uses}

- CB-Funk: Das Preset **CB Radio** stapelt Static (-40 dB, Color 4 kHz), Crackle (-24 dB, 6/s) und einen leisen Tone bei 1,65 kHz nach einem [Device](#doc/guides/device).
- Alte Schallplatte: **Vinyl** (Crackle -22 dB) und **Vinyl 2** (Hiss -60 dB); **Gramophone** verwendet dichteres Knistern (14/s, -16 dB).
- Handy-Summen in einer Besprechung: das Profil **Interference** (-36 dB).
- Mikrofon-Rückkopplung während einer Rede: **Feedback** (2,6 kHz, Threshold -35 dB, Level -24 dB): Das Pfeifen setzt bei den lautesten Wörtern ein.
- Nach einer Explosion: **Tinnitus** (Tone 6,8 kHz, -28 dB, Fade 4 s), dazu eine mit [Tone](#doc/guides/tone) gedämpfte Stimme.
- Im Auto oder Flugzeug: Rumble, wie in **Car Interior** (-48 dB) oder **Aircraft Cabin** (-40 dB).
- Alter Fernseher: **Vintage TV** (Hum 60 Hz) und **Vintage TV 2** (ein Tone bei 15,734 kHz, das Zeilenpfeifen eines NTSC-Geräts).

## Einschränkungen {#limitations}

- Das Rauschen wird erzeugt, nicht aufgenommen: Es ist eine überzeugende Textur, keine Field-Recording-Aufnahme eines echten Geräts.
- Feedback ist ein synthetisches Pfeifen: Es folgt dem Eingangspegel und übersteigt nie seinen Level, kann sich also nicht wie eine echte Rückkopplung zwischen Mikrofon und Lautsprecher aufschaukeln.
- Die Muster und das Fade von Tone zählen ab dem Anfang des Audios, das der Kanalzug verarbeitet (seiner Timeline), nicht ab dem Startpunkt der Wiedergabe: Jede Ausführung, jedes Continue und jeder Sprung an eine andere Stelle während der Live-Wiedergabe ergibt im selben Moment dasselbe Rauschen.
- Das Rauschen folgt den Regionen des Kanalzugs, nie dem Pegel des Audios: Es spielt in jeder Region durchgehend (auch in einer Stille darin) und ohne Region über den ganzen Kanalzug, auch einen stillen; außerhalb der Regionen und dort, wo das Audio des Kanalzugs endet, hört es auf, während Hall-Ausklänge weiterklingen. Es fügt weder einen eigenen Ausklang noch eine Verzögerung hinzu.
