# Tone {#tone}

Der Effekt Tone ist eine schnelle Klangformung für Stimmen: Er entfernt Rumpeln, gibt Fülle oder Luft, beseitigt einen topfigen Klang und holt eine Stimme nach vorne. Er hat eigene Filter und verändert den [EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx) des Kanalzugs nie.

Öffnen Sie im **FX Loader - NexusTools** den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Tone**: Der Effekt wird am Ende der **CHAIN** angefügt. Viele Werks-Presets verwenden ihn bereits (Tab **Presets**, [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab **FX** oder ganz rechts in der FX-Tab-Leiste des Kanalzugs öffnet diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Dialog säubern, bevor ein Compressor folgt: ein Low Cut gegen Rumpeln und Griffgeräusche, etwas weniger Mud für eine klarere Stimme.
- Eine Broadcast- oder Trailer-Stimme: mehr Warmth und Presence, ein Hauch Air.
- Ein dumpfer, gedämpfter Charakter (ein Traum, eine innere Stimme, Hörverlust): Air und Presence abgesenkt.
- Eine gezielte Korrektur bei einer frei gewählten Frequenz: Verwenden Sie dafür den EQ des Kanalzugs; die Frequenzen von Tone sind fest.
- Ein Telefon-, Funk- oder Lautsprecherklang: Verwenden Sie [Device](#doc/guides/device); er schneidet ebenfalls Tiefen und Höhen ab und fügt außerdem die Resonanzen und die Verzerrung des Geräts hinzu.

## Einstellungen {#settings}

- **Profile**: **Default**, dann die Einstellungen, die Tone in den Werks-Presets hat, nach diesen benannt (Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), danach Ihre eigenen Presets. Sobald Sie einen Regler bewegen, erscheint „· Modified" hinter dem Profilnamen. **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets). Das Profil Default ist nicht neutral: Low Cut 80 Hz, Warmth +2 dB, Mud 0 dB, Presence +3 dB, Air +2 dB, Output 0 dB.
- **Low Cut** (Off, 1 Hz bis 1 kHz; Standard 80 Hz): entfernt den Klang unterhalb dieser Frequenz, allmählich (12 dB pro Oktave: bei der halben Frequenz 12 dB leiser). **Höher**: dünner, weniger Rumpeln und Dröhnen; oberhalb von 300 Hz eine kleine, telefonartige Stimme. **Tiefer** / Off: der volle Bassbereich. Für Dialog sind 60 bis 120 Hz üblich.
- **Warmth** (-12 bis +12 dB; Standard +2 dB): hebt oder senkt alles unterhalb von etwa 150 Hz (ein „Low Shelf", ein Kuhschwanzfilter für die Tiefen). **Höher**: voller, tiefer, näher (die „Radiostimme"). **Tiefer**: leichter, dünner.
- **Mud** (-12 bis +12 dB; Standard 0 dB): hebt oder senkt ein Band um 350 Hz (ein Glockenfilter: am stärksten genau bei dieser Frequenz, rundherum immer schwächer). **Tiefer** (negativ): klarer, weniger topfig oder „pappig". **Höher**: dicker, dumpfer. -2 bis -3 dB sind eine gängige Dialogkorrektur.
- **Presence** (-12 bis +12 dB; Standard +3 dB): ein Glockenfilter um 4 kHz, wo Sprache am verständlichsten ist. **Höher**: präsenter und leichter zu verstehen, bei starker Anhebung scharf. **Tiefer**: weiter hinten, weicher, matter.
- **Air** (-12 bis +12 dB; Standard +2 dB): hebt oder senkt alles oberhalb von etwa 11 kHz (ein „High Shelf", ein Kuhschwanzfilter für die Höhen). **Höher**: heller, hauchiger, offener. **Tiefer**: dunkler, dumpfer, älter.
- **Output** (-24 bis +24 dB; Standard 0 dB): eine Verstärkung nach der Klangformung. Anhebungen machen den Klang lauter: Senken Sie Output etwa um die hinzugefügte Anhebung ab, um wieder auf den vorherigen Pegel zu kommen.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Die Reihenfolge ist fest: Low Cut, dann Warmth, Mud, Presence, Air, dann Output. Jedes Band arbeitet in seinem eigenen Frequenzbereich, sodass sie sich kaum gegenseitig beeinflussen.
- Mit Low Cut auf Off und allen Gain-Werten auf 0 dB bleibt der Klang unverändert.
- Anhebungen fahren auch die folgenden Effekte stärker an: Ein Compressor arbeitet mehr, ein Limiter fängt mehr Spitzen ab.
- In den Processing-Presets steht Tone an erster Stelle, vor einem Compressor und einem Limiter: Der Compressor reagiert dann auf die bereits geformte Stimme.

## Filmische Anwendungen {#cinematic-uses}

- Sauberer Dialog: das Profil **Clean Dialogue** (Low Cut 80 Hz, Mud -2 dB, Presence +1,5 dB) oder **Cinema Dialogue** für etwas mehr Gewicht und Luft.
- Trailer- oder Radiosprecher: **Movie Trailer** oder **Radio Announcer** (Warmth +4 bis +6 dB, Presence +2,5 bis +3 dB, Air +2 dB), gefolgt von einem Compressor.
- Intime Stimme: **ASMR** (Low Cut 40 Hz, Warmth +4 dB, Air +5 dB).
- Gedämpftes Hören: **Hearing Loss** (Presence -6 dB, Air -12 dB), dann [Device](#doc/guides/device) und ein Pfeifton aus [Noise](#doc/guides/noise).
- Hinter einer Scheibe: **Behind Glass** (Low Cut 250 Hz) nach [Perspective](#doc/guides/perspective).

## Einschränkungen {#limitations}

- Die fünf Frequenzen und die Flankensteilheit des Low Cut sind fest: Sie können kein Band verschieben und keines schmaler oder breiter machen. Der EQ des Kanalzugs kann das.
- Er formt den gesamten Klang gleich, ob laut oder leise: Er kann scharfe S-Laute nicht nur dann zähmen, wenn sie auftreten, und kein Rauschen entfernen.
- Bei Audio mit niedriger Samplerate (unter etwa 24 kHz) rutscht Air auf 45 % der Samplerate herunter, den höchsten Wert, der dort erreichbar ist.
- Er fügt weder Verzögerung noch Ausklang hinzu; Live-Klang und Ausführung liefern dasselbe Ergebnis.
