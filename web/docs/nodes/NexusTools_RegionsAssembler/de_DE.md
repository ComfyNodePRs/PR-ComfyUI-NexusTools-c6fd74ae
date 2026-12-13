# Regions Assembler - NexusTools {#regions-assembler-nexustools}

Setzt die von MiniMax H3 erzeugten Clips wieder in das in [Load Video](#doc/nodes/NexusTools_LoadVideo) ausgewählte Video ein, jeden mit Bild und Ton genau an die Stelle seiner Region, und liefert das neu aufgebaute Video mit seiner Tonspur.

Er ist der letzte Schritt einer Kette mit dem [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Alles außerhalb der Regionen bleibt genau so, wie Load Video es liefert, und bereits erzeugte Clips werden wiederverwendet, statt neu erzeugt zu werden.

![Regions Assembler noch nicht verbunden: seine Eingänge, seine Ausgänge und die Zeile, die nach einem Regions Generator fragt](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## Verbindungen {#connections}

| Socket | Bedeutung |
| --- | --- |
| `video` (Eingang) | Derselbe Ausgang `video` von Load Video wie beim Regions Generator. |
| `regions` (Eingang) | Der Ausgang `regions` des Regions Generator: der Plan und die Einstellungen jeder Region. |
| `generated_frames` (Eingang, optional) | Die decodierten H3-Frames, ein Batch pro Region, die in dieser Ausführung erzeugt wird (die Liste der H3-Kette). Wird nicht gelesen, wenn keine Region erzeugt wird. |
| `generated_audio` (Eingang, optional) | Der fertige Ton jeder erzeugten Region, in derselben Reihenfolge: direkt aus dem H3-Audiodecoder oder nach Nodes wie Normalize, Speaker, Voice Changer oder Mixer. |
| `video` (Ausgang) | Das neu aufgebaute Video mit 24 fps und seiner neu aufgebauten Tonspur: für [Save Video](#doc/nodes/NexusTools_SaveVideo). |
| `audio` (Ausgang) | Dieselbe neu aufgebaute Tonspur, für Audio-Nodes. |

Eine typische Kette: `region_context` des Regions Generator → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → der
Sampler (mit dem `seed` des Regions Generator) → die Video- und Audiodecoder von H3 → hier `generated_frames` und `generated_audio`.

## Auf dem Node {#on-the-node}

Der Node zeigt schreibgeschützt, was sein Regions Generator schickt: **Regions Generator #id**, die Anzahl der Regionen und die Länge des
Ergebnisses, dann eine Zeile pro Region mit ihrer Nummer, ihren Zeiten in der Quelle, ihrem Modus (und den Sekunden, die Extend
hinzufügt), **Anchor** und **Continue**, wenn sie eingeschaltet sind, über einem Balken, der zeigt, wo die Region im Ergebnis landet.
Fahren Sie mit der Maus über eine Zeile, um den vollständigen Text zu sehen. Ist kein Regions Generator verbunden, steht dort **Connect
the regions output of a Regions Generator - NexusTools.**

## Aufbewahrte Clips {#kept-clips}

Jeder für eine Region erzeugte Clip wird auf der Festplatte **aufbewahrt**, im Benutzerordner von ComfyUI unter
`__nexustools_regions`: ein Ordner pro Clip, eine neue Datei pro Erzeugung, nie über eine andere geschrieben. Die nächsten Ausführungen
verwenden die Clips wieder: Neu erzeugt werden nur die Regionen, deren Einstellungen, Quellframes oder H3-Nodes sich geändert haben (siehe
[Welche Regionen erzeugt werden](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)).

- Eine Ausführung, die keine Region erzeugt, führt die H3-Kette gar nicht aus: Das ganze Ergebnis stammt aus den aufbewahrten Clips.
- Ein neuer Clip ersetzt den Clip seiner Region erst, wenn der ganze Neuaufbau gelungen ist. Eine fehlgeschlagene Ausführung ändert nichts.
- **Keep Cache** legt fest, wie lange ein Clip nach der letzten Ausführung, die ihn verwendet hat, aufbewahrt wird: 24 Stunden,
  **48 Stunden** (der Werkswert), 1 Woche, 1 Monat oder Custom (1 bis 8760 Stunden). Jede Ausführung, die einen Clip verwendet, ob neu
  oder wiederverwendet, startet seine Frist neu. Verwenden zwei Regions Assembler denselben Clip mit unterschiedlichen Einstellungen, gilt
  die längere Frist.
- Ein abgelaufener Clip wird beim **Start** von ComfyUI entfernt, nie während einer Ausführung; seine Region wird dann bei ihrer nächsten
  Ausführung neu erzeugt. Clips, die vor dieser Version aufbewahrt wurden, haben noch keine Frist: Der erste Start gibt ihnen 48 Stunden,
  danach werden sie entfernt, sofern keine Ausführung sie verwendet.
- Den Ordner `__nexustools_regions` von Hand zu löschen, während ComfyUI beendet ist, gibt den Speicherplatz ebenfalls frei.

## Einstellungen {#settings}

![Regions Assembler Settings: Keep Cache, Current Cache Size, Flush Cache und die Schaltflächen](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**: die Aufbewahrungsdauer dieses Nodes (siehe oben). **Custom…** zeigt ein Feld für die Stunden (1 bis 8760).
- **Current Cache Size**: Größe und Anzahl der Clips, die **alle** Regions Assembler aufbewahren (sie teilen sich einen Ordner), gelesen
  beim Öffnen des Fensters.
- **Flush Cache…** entfernt sie alle auf einmal, nach einer Rückfrage mit ihrer Anzahl und Größe; **Cancel** ändert nichts. Während ein
  Workflow läuft, wird das abgelehnt. Das Fenster zeigt danach, was entfernt wurde oder was nicht entfernt werden konnte.
- **Reset** zeigt den globalen Standard (*Settings › NexusTools › Regions Assembler › Default Cache Retention*), **Factory reset**
  48 Stunden; gespeichert wird erst mit **Save**, das Keep Cache für diesen Node speichert. **Save as default** macht den Wert außerdem zum
  globalen Standard, mit dem jeder neue Regions Assembler beginnt; bestehende Nodes behalten ihren eigenen.

## Wie das Ergebnis entsteht {#how-the-result-is-built}

- Außerhalb der Regionen stammen Frames und Ton unverändert von Load Video.
- Jede Region übernimmt Bild und Ton ihres Clips, oder die der Quelle, wo die Regel von Load Video sie behält (**Keep**).
- Der Ton des Clips beginnt mit dem ersten Frame des Clips, so laufen Bild und Ton nie auseinander. Eine Überblendung von 10 ms auf der
  Seite des Clips lässt ihn in den Ton der Quelle übergehen.
- Der Ton eines Clips wird auf die Samplerate von Load Video umgerechnet und an dessen Kanalzahl angepasst. Eine Quelle ohne Ton erhält
  Stereo-Stille.
- Das ganze Ergebnis wird im Arbeitsspeicher gehalten: Eine lange Auswahl in großer Auflösung braucht viel RAM.

## Meldungen {#messages}

| Meldung | Was zu tun ist |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | Verbinden Sie ein `video` und ein `regions`. |
| **the video has N frames, the Regions Generator's plan M** | Verbinden Sie denselben Ausgang von Load Video mit dem Regions Generator und mit diesem Node. |
| **N region(s) regenerated (...), M generated_frames received.** (oder `generated_audio`) | Verbinden Sie Frames und Ton der H3-Kette, je einen pro erzeugter Region; filtern Sie ihre Listen nicht. |
| **region ... has no kept result for these settings** | Starten Sie eine Ausführung mit verbundener H3-Kette, damit die Region erzeugt wird. |
| **the kept result of region ... is missing** | Ihre Datei wurde gelöscht: Die Region wird bei der nächsten Ausführung neu erzeugt. |
| **region ...'s clip is WxH, Load Video's selection WxH** | Geben Sie H3 Breite und Höhe der Auswahl (H3 Region Conditioning übernimmt sie aus `region_context`). |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Verwenden Sie die `length`, die der Regions Generator liefert; kürzen Sie den Clip nicht. |

Wenn H3 einen neuen Clip deutlich nicht auf seinem **Last Frame Anchor** beendet hat, erscheint eine Warnung in der ComfyUI-Konsole:
Prüfen Sie, ob H3 Region Conditioning `region_context` erhält und ob sein `positive` den Sampler erreicht.
