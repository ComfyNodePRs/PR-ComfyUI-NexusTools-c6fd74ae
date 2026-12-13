# Signal {#signal}

Der Effekt Signal beschädigt die Übertragung selbst: Die Stimme setzt aus, schwindet und kehrt zurück, verliert Pakete, stottert in digitalen Glitches, bricht endgültig ab oder taucht auf, während ein Radio eingestellt wird.

Öffnen Sie im **FX Loader - NexusTools** den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Signal**: Der Effekt wird am Ende der **CHAIN** angefügt. Die Transmission-Presets und mehrere Device-Presets verwenden ihn bereits (Tab **Presets**, [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger); Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab **FX** oder ganz rechts in der FX-Tab-Leiste des Kanalzugs öffnet diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Ein Funkspruch oder ein Telefonat mit schlechtem Empfang: kurze Aussetzer, langsamer Schwund, verlorene Pakete.
- Ein digitaler Ausfall: Stottern und knirschende Glitches, ein Videoanruf, der zerfällt.
- Ein Moment der Handlung: Das Signal bricht zu einem genauen Zeitpunkt ab, oder eine Stimme taucht aus dem Rauschen auf, während ein Radio eingestellt wird.
- Abgeschnittene Tiefen und Höhen, Verzerrung und Lo-Fi-Färbung des Geräts: Verwenden Sie [Device](#doc/guides/device). Rauschen, Zischen oder Brummen: [Noise](#doc/guides/noise). Squelch und Roger-Beeps am Ende einer Übertragung: [Radio Events](#doc/guides/radio_events).

## Einstellungen {#settings}

- **Profile**: **Default**, dann die Einstellungen, die Signal in den Werks-Presets hat, nach diesen benannt (CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), danach Ihre eigenen Presets. Sobald Sie einen Regler bewegen, erscheint „· Modified" hinter dem Profilnamen. **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Standard Dropout): was mit der Übertragung geschieht. Regler, die der gewählte Type nicht verwendet, sind ausgegraut (ihre Werte bleiben erhalten).
- **Dropout** (Rate, Length, Depth, Seed): Der Klang bricht in kurzen Momenten zufällig weg: im Mittel **Rate** Aussetzer pro Sekunde, jeder **Length** lang und um **Depth** abgesenkt.
- **Fading** (Rate, Depth, Seed): Der Pegel schwankt langsam und gleichmäßig, wie bei einem fernen Mittel- oder Kurzwellensender. **Rate** neue Pegel pro Sekunde, jeder ein zufälliger Wert zwischen 0 dB und minus **Depth**.
- **Packet Loss** (Length, Loss, Seed): das abgehackte, roboterhafte Zerfallen eines Handy- oder Internetanrufs. Solche Verbindungen übertragen die Stimme in kurzen Stücken (Paketen), hier **Length** lang; einige davon gehen verloren. Ein verlorenes Paket wird durch das vorherige ersetzt, mit halbem Pegel (6 dB leiser); ein zweites verlorenes Paket in Folge bleibt stumm.
- **Glitch** (Rate, Length, Seed): Im Mittel **Rate**-mal pro Sekunde stottert ein Abschnitt der Länge **Length**: Sein erstes Viertel wird viermal wiederholt, mit grober, knirschender Körnung.
- **Signal Lost** (At, Seed): In den 0,8 s vor **At** fallen immer mehr 30-ms-Stückchen des Klangs aus; ab **At** ist bis zum Ende überhaupt nichts mehr zu hören.
- **Radio Tuning** (At, Noise, Seed): Vom Anfang an ist die Stimme dünn (nur 700 Hz bis 2,2 kHz), unter Rauschen und einem Pfeifen, das in der Tonhöhe abwärts gleitet, mit dem Pegel **Noise**; sie klärt sich gleichmäßig auf und ist bei **At** völlig sauber. Rauschen und Pfeifen folgen den Regionen des Kanalzugs, wie bei [Noise](#doc/guides/noise#limitations).
- **Rate** (0,05 bis 10 pro Sekunde; Standard 0,5/s; Dropout, Fading, Glitch): wie oft. **Höher**: häufigere Aussetzer oder Glitches, ein schnelleres, nervöseres Fading. **Tiefer**: seltene Ereignisse, ein langsames Driften.
- **Length** (5 bis 1000 ms; Standard 80 ms; Dropout, Packet Loss, Glitch): wie lange ein Aussetzer, ein Paket oder ein Glitch dauert. 20 ms ist ein typisches Sprachpaket; 50 bis 200 ms ergeben deutlich hörbare Löcher oder Stotterer.
- **Depth** (0 bis 90 dB; Standard 60 dB; Dropout, Fading): wie weit der Pegel fällt. Ab 60 dB: Der Klang ist weg. 3 bis 6 dB: ein sanftes Schwanken; 12 bis 20 dB: ein deutlich instabiles Signal.
- **Loss** (0 bis 50 %; Standard 5 %; nur Packet Loss): wie viele Pakete verloren gehen. Nach einem verlorenen Paket geht oft auch das nächste verloren, sodass insgesamt etwas mehr fehlt (etwa 7 % bei 5 %, 14 % bei 10 %). 1 bis 3 %: ein gelegentlicher Schluckauf; ab 10 %: ein zerfallender Anruf.
- **At** (0 bis 600 s; Standard 3,5 s; Signal Lost, Radio Tuning): wann das Signal weg ist bzw. wann das Radio eingestellt ist, in Sekunden ab dem Anfang der Timeline des Kanalzugs.
- **Noise** (-60 bis 0 dB; Standard -20 dB; nur Radio Tuning): der Pegel des Pfeifens und des Rauschens. **Tiefer**: Die Stimme kommt früher und sauberer durch.
- **Seed** (0 bis 9999; Standard 1; alle Types): welches Zufallsmuster gespielt wird: wo die Aussetzer liegen, welche Pakete verloren gehen, die Fading-Kurve, das Rauschen. Derselbe Seed ergibt immer genau dasselbe Muster; ein anderer Seed ergibt ein anderes, ebenso zufälliges.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Rate und Length bestimmen gemeinsam, wie viel getroffen wird: Dropout und Glitch treffen etwa Rate × Length der Zeit (0,5/s × 80 ms = 4 % der Zeit). Erreicht Rate × Length den Wert 1, wird jeder Abschnitt getroffen.
- Dropout und Signal Lost blenden an ihren Rändern über 3 ms, damit sie nicht klicken. Packet Loss und Glitch schalten sofort um, daher können ihre Ränder klicken, wie bei echten digitalen Fehlern.
- Packet Loss wiederholt, was unmittelbar davor kam: Bei einem gehaltenen Vokal klingt das glatt, bei Sprache roboterhaft.
- Setzen Sie Signal hinter [Device](#doc/guides/device), damit die Löcher den Geräteklang unterbrechen, und vor [Noise](#doc/guides/noise), wenn das Rauschen durch die Löcher hindurch weiterlaufen soll (das Preset Bad Reception: Device, zwei Signals, dann Noise).
- Mehrere Signal-Effekte lassen sich stapeln (Fading plus Dropout). Zwei vom selben Type mit demselben Seed treffen dieselben Momente: Geben Sie ihnen unterschiedliche Seeds.

## Filmische Anwendungen {#cinematic-uses}

- Ein fernes Radio: das Profil **Signal Fading** (Fading, 0,35/s, 18 dB) oder **AM Radio** (0,25/s, 3 dB) für ein sanftes Driften.
- Ein Funkgerät am Rand der Reichweite: **Bad Reception** (Fading 12 dB) mit **Bad Reception 2** (Dropout, 60 ms, 40 dB).
- Ein zerfallender Video- oder Handyanruf: **Packet Loss** (20 ms, 12 %); **Mobile Phone** (3 %) für gelegentliche Aussetzer.
- Eine gestörte Übertragung: **Digital Glitch** (1,5/s, 140 ms).
- Das Signal bricht im entscheidenden Moment ab: **Signal Lost** (At 3,2 s) mit Rauschen aus [Noise](#doc/guides/noise), das danach weiterläuft.
- Eine Stimme, die beim Durchdrehen der Senderskala auftaucht: **Radio Tuning** (At 1,8 s).

## Einschränkungen {#limitations}

- Er ahmt nach, was Sie hören, wenn eine Übertragung versagt; er simuliert weder ein echtes Netzwerk noch einen echten Telefon-Codec.
- Die Muster zählen ab dem Anfang des Audios, das der Kanalzug verarbeitet (seiner Timeline), nicht ab dem Startpunkt der Wiedergabe: Jede Ausführung, jedes Continue und jeder Sprung an eine andere Stelle während der Live-Wiedergabe ergibt im selben Moment dasselbe Ergebnis.
- Er fügt weder Verzögerung noch Ausklang hinzu; Live-Klang und Ausführung liefern dasselbe Ergebnis.
