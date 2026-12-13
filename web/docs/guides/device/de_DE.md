# Device {#device}

Der Effekt Device lässt einen Klang aus einem Lautsprecher oder einem Gerät kommen: aus einem Funkgerät, einem Telefon, einem Megafon, einem Fernseher, einem Laptop, einem Grammofon. Er behält nur den Teil des Klangs, den das Gerät wiedergeben kann (kein tiefer Bass, keine hohen Höhen), fügt das Mitschwingen des Gehäuses, die Kompression und Verzerrung des Geräts und auf Wunsch digitale Verschlechterung hinzu. Im Filmton nennt man das „Futzing".

Öffnen Sie im **FX Loader - NexusTools** den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Device**: Der Effekt wird am Ende der **CHAIN** angefügt. Er ist die Grundlage der Device-Presets und vieler weiterer (Tab **Presets**, [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab **FX** oder ganz rechts in der FX-Tab-Leiste des Kanalzugs öffnet diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Stimme, die in der Szene aus einem Telefon, einem Radio, einer Gegensprechanlage, einer Lautsprecheranlage oder einem Fernseher kommt.
- Eine Lo-Fi- oder Digitaltextur: reduzierte Samplerate oder Bittiefe, Telefoncodierung, hartes Clipping.
- Ein kreativer Charakter (Roboter, Android, Erinnerung): Die Creative-Presets setzen ihn dezent ein.
- Rauschen, Brummen oder Knistern auf der Leitung: Fügen Sie [Noise](#doc/guides/noise) hinzu. Aussetzer, Schwund oder verlorene Pakete: Fügen Sie [Signal](#doc/guides/signal) hinzu. Sprechtasten-Klicks und Roger-Beeps: [Radio Events](#doc/guides/radio_events).
- Eine Stimme hinter einer Wand oder einer Tür: Verwenden Sie [Perspective](#doc/guides/perspective). Eine einfache Klangkorrektur: [Tone](#doc/guides/tone). Nur warme Sättigung: [Saturation / Distortion](#doc/guides/saturation).

## Einstellungen {#settings}

Im FX-Bereich von Mixer und Voice Changer zeigt **Simple** die wichtigsten Einstellungen (**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**), **Advanced** zeigt alle. Eine ausgeblendete Einstellung behält ihren Wert und wirkt weiter (siehe [FX-Regler](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, dann die Einstellungen, die Device in den Werks-Presets hat, nach diesen benannt (Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... insgesamt 35), danach Ihre eigenen Presets. Sobald Sie einen Regler bewegen, erscheint „· Modified" hinter dem Profilnamen. **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Mono** (Off / On; Standard Off): beide Kanäle zu einem zusammengemischt, wie aus einem einzigen Lautsprecher. Eine Stereospur bleibt stereo, mit demselben Klang in beiden Kanälen; ein Klang, der ganz zu einer Seite gepannt ist, wird 6 dB leiser.
- **Low Cut** (Off, 1 Hz bis 2 kHz; Standard 300 Hz): die tiefste Frequenz des Geräts; der Klang darunter wird entfernt. **Höher**: ein kleineres, dünneres Gerät (ein kleiner Lautsprecher beginnt bei etwa 300 bis 600 Hz). **Tiefer**: ein größeres Gehäuse.
- **High Cut** (Off, 1 Hz bis 20 kHz; Standard 3,4 kHz): die höchste Frequenz des Geräts; der Klang darüber wird entfernt. **Tiefer**: matter, dumpfer (ein Telefon endet bei etwa 3 bis 3,4 kHz, AM-Radio bei 4,5 kHz). **Höher**: klarer, moderner.
- **Slope** (12 dB/oct oder 24 dB/oct; Standard 24 dB/oct; nur aktiv, wenn Low Cut oder High Cut aktiv ist): wie steil der Klang jenseits der Cuts abfällt (in dB pro Oktave). 24 dB/oct ist steiler und klingt eher wie ein echter kleiner Lautsprecher; 12 dB/oct ist sanfter.
- **Res. Freq** (Resonance frequency, die Resonanzfrequenz; Off, 1 Hz bis 8 kHz; Standard 1,5 kHz) und **Res. Gain** (Resonance gain, die Stärke der Resonanz; -12 bis +18 dB; Standard +3 dB; aktiv, wenn Res. Freq aktiv ist): die Frequenz, bei der Lautsprecher oder Gehäuse mitschwingen, und wie stark. **Mehr Gain**: quäkender, nasaler oder topfiger. Um 1 kHz: ein „pappiges" Quäken; 2 bis 3 kHz: ein harter, durchdringender Funkklang.
- **Res. 2 Freq** / **Res. 2 Gain** (Off, 1 Hz bis 8 kHz; -12 bis +18 dB; Standard Off / 0 dB; der Gain-Regler ist aktiv, wenn Res. 2 Freq aktiv ist): eine zweite Resonanz für ein komplexeres Gehäuse.
- **Res. Q** (0,3 bis 10; Standard 2; aktiv, wenn eine Resonanz aktiv ist): wie schmal die Resonanzen sind; ein gemeinsamer Wert für beide. **Höher**: eine schmale, klingelnde Spitze. **Tiefer**: eine breite Färbung.
- **Squash** (0 bis 100 %; Standard 40 %): die geräteeigene Kompression (die automatische Verstärkungsregelung eines Funkgeräts, die Signalverarbeitung eines Telefons). **Höher**: Laute und leise Wörter liegen im Pegel näher beieinander; der Klang wird dichter und etwas leiser. 0 %: keine.
- **Drive** (0 bis 24 dB; Standard 4 dB): Verzerrung des Verstärkers oder Lautsprechers. **Höher**: dreckiger, kaputter und lauter. 0 dB: keine.
- **Clip** (Off, -40 bis -0,5 dB; Standard Off): Jede Spitze über diesem Pegel wird plattgedrückt (hartes Clipping). **Tiefer**: rauer, schnarrender, übersteuerter, mit leiseren Spitzen. -6 dB ist ein angestrengtes Megafon, -18 dB eine stark übersteuerte Leitung.
- **Rate** (Off, 2 bis 48 kHz; Standard Off): die Samplerate eines digitalen Geräts, also wie oft es den Klang pro Sekunde misst. **Tiefer**: weniger Höhen und ein körniger, metallischer Schmutz aus Tönen, die im Original nicht vorkommen (Aliasing, der klassische „digitale" Klang). 16 kHz: ein modernes Telefongespräch; 8 kHz: ein altes digitales Funkgerät oder eine alte Telefonleitung.
- **Bits** (Off, 1 bis 16 Bit; Standard Off): die Bittiefe, also wie fein jeder Messwert des Pegels gespeichert wird (16 Bit ist CD-Qualität). **Tiefer**: mehr Körnigkeit und Rauschen, vor allem in leisen Passagen; ab 8 Bit abwärts deutlich zerbröselt.
- **µ-law** (Off / On; Standard Off): die 8-Bit-Codierung digitaler Telefonleitungen (µ-law, der Standard G.711). Sie fügt eine leichte Körnung hinzu, die der Stimme folgt; leise Passagen behalten mehr Details als mit Bits auf 8.
- **Output** (-24 bis +24 dB; Standard 0 dB): eine Verstärkung nach dem Gerät, um den Pegel anzugleichen.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Die Reihenfolge ist fest: Mono, Low Cut / High Cut, die beiden Resonanzen, Squash, Drive, Clip, Rate, µ-law, Bits, dann Output.
- Die Cuts kommen vor der Verzerrung: Drive und Clip formen einen bereits dünnen Klang, wie in einem echten kleinen Lautsprecher.
- Squash kommt vor Drive: Er gleicht den Pegel aus, sodass die Verzerrung bei lauten und leisen Wörtern etwa gleich bleibt.
- Squash hebt den Pegel nicht wieder an, und Drive verändert ihn: Korrigieren Sie mit **Output** oder mit einem nachfolgenden [Gain](#doc/guides/gain), wie es die Werks-Presets tun (ihr letzter Effekt ist ein Gain).
- Rate entfernt außerdem alles oberhalb von etwa 45 % der reduzierten Rate; ist Rate gesetzt, wirkt High Cut nur, wenn er tiefer liegt.
- Mit Mono auf Off, beiden Cuts und beiden Resonanzen auf Off, Squash, Drive, Clip, Rate und Bits auf Off bzw. 0 und µ-law auf Off bleibt der Klang unverändert.

## Filmische Anwendungen {#cinematic-uses}

- Funkgerät: das Profil **Walkie-Talkie** (Mono, 500 Hz bis 3 kHz, Resonanzen bei 2,3 und 1 kHz, Squash 60 %, Drive 10 dB), mit [Radio Events](#doc/guides/radio_events) für die Klicks und den Squelch.
- Festnetzgespräch: **Vintage Telephone** (400 Hz bis 3 kHz, zwei Resonanzen, Drive 10 dB) oder **Codec Degradation** (200 Hz bis 3,6 kHz, Rate 8 kHz, µ-law) für eine digitale Leitung.
- Handy: **Mobile Phone** (100 Hz bis 7 kHz, Rate 16 kHz), mit Packet Loss aus [Signal](#doc/guides/signal).
- Megafon: **Megaphone** (600 Hz bis 4,5 kHz, starke Resonanzen, Drive 16 dB, Clip -6 dB), gefolgt von einem großen [Space](#doc/guides/space).
- Altes Radio: **AM Radio** (120 Hz bis 4,5 kHz, Squash 70 %) mit Static aus [Noise](#doc/guides/noise) und leichtem Fading aus Signal.
- Digitaler Roboter: **Android** (Rate 16 kHz, Bits 10) oder **Cyborg** (Bits 8, Drive 4 dB).

## Einschränkungen {#limitations}

- Er ahmt nach, wie Geräte klingen; er bildet weder einen echten Telefon-Codec nach (die Codierung, die eine digitale Leitung verwendet) noch die Aufnahme eines echten Lautsprechers.
- Der Schmutz von Rate ist gewollt: Vor dem Reduzieren der Rate werden die Höhen nicht weggefiltert, wie es ein sauberer Wandler tun würde.
- Er fügt weder Verzögerung noch Ausklang hinzu; Live-Klang und Ausführung liefern dasselbe Ergebnis.
