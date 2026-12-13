# Gain {#gain}

Der Effekt Gain macht ein Signal um einen festen Betrag lauter oder leiser, angegeben in Dezibel (dB). Sonst ändert er nichts: weder
Klang noch Dynamik noch Stereobild.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Gain**: Der Effekt wird am Ende der **CHAIN** angefügt. Die meisten Werks-Presets im Tab
**Presets** enthalten einen (siehe [Filmische Anwendungen](#cinematic-uses) und den [Katalog](#doc/guides/fx_catalogue)). Seine
Einstellung finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer)
oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab, darunter sein Regler. Jede Änderung hören Sie sofort. Das
**?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Effektkette wieder auf den Pegel des unbearbeiteten Signals bringen, sodass Sie beim Umschalten zwischen **ON** und **OFF** den
  Klang vergleichen, nicht die Lautheit.
- Den nächsten Effekt stärker oder schwächer anfahren: Vor einem [Compressor](#doc/guides/compressor), einem
  [Limiter](#doc/guides/limiter) oder einer [Saturation / Distortion](#doc/guides/saturation) bestimmt er, wie stark diese arbeiten.
- Nicht, um den Pegel über die Zeit auszugleichen: Dafür gibt es den [Compressor](#doc/guides/compressor). Nicht für den Pegel einer
  ganzen Spur im Mix: Dafür ist der Fader **Level** des Kanalzugs im [Mixer](#doc/nodes/NexusTools_Mixer) da.

## Einstellungen {#settings}

![Der Tab Gain im FX-Bereich eines Mixer-Kanalzugs](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain** (-24 bis +24 dB, in Schritten von 0,1 dB, Standard 0 dB): ein Schieberegler mit dB-Feld. **Höher**: lauter; +6 dB
  verdoppeln ungefähr die Höhe der Schallwelle. **Niedriger**: leiser; -6 dB halbieren sie. Bei **0 dB** bleibt das Audio exakt
  unverändert. Ein Wert außerhalb von -24 bis +24 dB, den Sie eintippen, wird abgelehnt (das Feld wird rot), und der vorherige Wert
  bleibt.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- In einer Kette wirkt Gain genau dort, wo er steht: Vor einem [Compressor](#doc/guides/compressor) bestimmt er, wie stark das Signal
  komprimiert wird, danach nur, wie laut das Ergebnis ist.
- Gain hat keine Profile: **Profile**, **Save Profile** und **Load Profile** der anderen Effekte werden bei ihm nicht angezeigt. Mehrere
  Gains in einer Kette addieren sich einfach.

## Filmische Anwendungen {#cinematic-uses}

- Die Werks-Presets gleichen mit Gain ihre Lautheit an die unbearbeitete Stimme an: zum Beispiel +2,5 dB in **Walkie-Talkie**, +10 dB
  in **AM Radio**, -3,5 dB in **Cathedral**, -9 dB in **Megaphone**. Meist ist er der letzte Effekt des Presets.
- In den **Processing**-Presets (**Clean Dialogue**, **Voice Over**, **Podcast**...) steht er zwischen dem
  [Compressor](#doc/guides/compressor) und dem abschließenden [Limiter](#doc/guides/limiter): Er legt fest, wie laut die Stimme am Ende
  ist, und der Limiter fängt die Spitzen ab.

## Einschränkungen {#limitations}

- Gain begrenzt seinen Ausgang nie: Eine Anhebung kann Spitzen über 0 dBFS treiben (den höchsten Pegel, den digitales Audio darstellen
  kann) und sie clippen lassen. Setzen Sie einen [Limiter](#doc/guides/limiter) dahinter, wenn das Ergebnis nicht clippen darf.
- Er fügt keine Verzögerung hinzu; die Ausführung liefert, was Sie live gehört haben.
- Workflows und Mixer-Presets, die gespeichert wurden, als dieser Effekt noch **Test Gain** hieß, öffnen sich unverändert: Es ist
  derselbe Effekt unter neuem Namen.
