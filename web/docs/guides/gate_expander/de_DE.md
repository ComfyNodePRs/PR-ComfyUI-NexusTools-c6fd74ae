# Gate / Expander {#gate-expander}

Der Effekt Gate / Expander senkt die leisen Stellen ab: Hintergrundgeräusche, Atmer, Raumklang zwischen den Sätzen. Fällt das Signal
unter den **Threshold**, wird es zusätzlich abgesenkt; steigt es wieder darüber, kommt es unverändert durch. Mit niedriger **Ratio**
arbeitet er als sanfter Expander, der die Pausen nur leiser macht; mit hoher Ratio und großer **Range** wird er zum Gate, das die
Pausen stummschaltet.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Gate / Expander**: Der Effekt wird am Ende der **CHAIN** angefügt. Kein Werks-Preset des
[Katalogs](#doc/guides/fx_catalogue) verwendet ihn. Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader
angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab,
darunter seine Regler. Jede Änderung hören Sie sofort. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der
Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Stimme, die mit Rauschen, Brummen oder Raumgeräusch aufgenommen wurde: Die Pausen zwischen den Sätzen werden leiser oder still.
- Atmer und kleine Geräusche zwischen den Sätzen, die leiser werden, aber nicht ganz verschwinden sollen (ein Expander mit kleiner
  Range).
- Vor einem [Compressor](#doc/guides/compressor), der sonst die Hintergrundgeräusche in den Pausen anheben würde.
- Nicht für Geräusche unter der Stimme selbst: Er greift nur ein, solange das Signal unter dem Threshold liegt; das Geräusch während der
  Wörter bleibt also. Nicht für Plopps am Mikrofon: Dafür gibt es den Effekt [De-Plosive](#doc/guides/de_plosive).

## Einstellungen {#settings}

![Der Tab Gate / Expander im FX-Bereich eines Mixer-Kanalzugs, Profil Voice Gate](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile**: die Werksprofile **Expander**, **Voice Gate** (Standard) und **Hard Gate**, danach Ihre eigenen gespeicherten Presets.
  Sobald Sie einen Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert die aktuellen Werte in
  der Profilliste oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, der Schwellenwert; -80 bis 0 dB, in Schritten von 0,5 dB; Standard -40 dB): Unterhalb dieses Pegels wird das
  Signal abgesenkt. Stellen Sie ihn knapp über das Geräusch in den Pausen und unter die leisesten Wörter. **Höher**: Es wird mehr
  abgesenkt, auch leise Wortenden. **Niedriger**: Nur das leiseste Geräusch wird erfasst.
- **Ratio** (1:1 bis 20:1, in Schritten von 0,1 bis 5:1, danach von 0,5; Standard 6:1): wie stark das Signal unterhalb des Threshold
  nach unten gedrückt wird. Bei 2:1 kommt ein Signal, das 1 dB unter dem Threshold liegt, 2 dB darunter heraus; bei 20:1 ist es
  praktisch weg. **Höher**: ein hartes Gate. **Niedriger**: ein sanfter, natürlicher Expander. Bei 1:1 ändert sich nichts.
- **Range** (0 bis 80 dB, in Schritten von 0,5 dB; Standard 40 dB): die maximale Absenkung. **Kleiner**: Ein Teil des Hintergrunds
  bleibt, natürlicher. **Größer**: Die Pausen werden still. Bei 0 dB ändert sich nichts.
- **Attack** (0,1 bis 100 ms; Standard 5 ms): wie schnell er öffnet, wenn das Signal wieder über den Threshold steigt. **Kürzer**: Der
  Anfang jedes Wortes bleibt erhalten, aber ein hartes Gate kann klicken. **Länger**: weicher, aber der erste Moment jedes Wortes wird
  eingeblendet.
- **Hold** (0 bis 500 ms, in Schritten von 1 ms bis 100, danach von 5; Standard 50 ms): wie lange er offen bleibt, nachdem das Signal
  unter den Threshold gefallen ist. **Länger**: Kurze Lücken werden überbrückt, Wortenden bleiben erhalten. **Kürzer**: Er schließt
  früher, und bei einer Stimme, die um den Threshold pendelt, kann er hektisch auf- und zugehen („Flattern").
- **Release** (10 bis 2000 ms; Standard 150 ms): wie schnell er nach Ablauf der Hold-Zeit schließt. **Kürzer**: straffer, aber das
  Ausklingen der Wörter und der Nachhall des Raums werden abgeschnitten. **Länger**: ein natürliches Ausblenden in die Pause.

| Profil | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Der Threshold entscheidet, **wann** er eingreift; Ratio und Range entscheiden, **wie stark**: Je weiter das Signal unter den Threshold
  fällt und je höher die Ratio, desto stärker wird es abgesenkt, aber nie um mehr als die Range.
- Zeitlich: Er öffnet mit der Attack-Zeit, sobald das Signal wieder ansteigt; fällt es zurück, wartet er die Hold-Zeit ab und schließt
  dann mit der Release-Zeit. Jeder neue Anstieg startet die Hold-Zeit neu.
- Setzen Sie ihn in einer Kette vor die Effekte, die leise Klänge anheben (einen [Compressor](#doc/guides/compressor), eine
  [Saturation / Distortion](#doc/guides/saturation)), und vor einen Hall oder ein Echo, damit deren Ausklang nicht abgeschnitten wird.

## Filmische Anwendungen {#cinematic-uses}

- Einen in einem lauten Raum aufgenommenen Dialog säubern: **Voice Gate**, dann den Threshold senken, bis auch die leisesten Wörter
  das Gate öffnen.
- Straffe „Studio"-Stille zwischen den Sätzen (ein Radiomoderator, ein Sprecher in einem Spiel): **Hard Gate**, mit längerem Hold, falls
  Wortenden abgeschnitten werden.
- Den Raum lebendig lassen, aber leiser: **Expander** (2:1, Range 18 dB): Der Hintergrund wird abgesenkt, nicht entfernt.

## Einschränkungen {#limitations}

- Beide Kanäle einer Stereospur öffnen und schließen gemeinsam, gesteuert vom lauteren.
- Er reagiert auf das Signal, sobald es eintrifft, ohne vorauszuschauen: Er fügt keine Verzögerung hinzu, aber ein Wort, das aus einer
  tiefen Pause heraus beginnt, wird über die Attack-Zeit eingeblendet.
- Er kennt nur den Pegel, nicht den Klang selbst: Ein lautes Geräusch über dem Threshold öffnet ihn, und ein leises Wort darunter wird
  abgesenkt. Werden leise Wortenden abgeschnitten, senken Sie den Threshold oder verlängern Sie Hold und Release.
