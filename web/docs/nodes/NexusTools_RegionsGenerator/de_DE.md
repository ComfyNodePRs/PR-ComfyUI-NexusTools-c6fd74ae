# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

Lässt MiniMax H3, ein KI-Videomodell, für ausgewählte Teile eines Videos neues Bild und neuen Ton erzeugen: Sie können einen Teil in seiner eigenen Länge neu erstellen oder durch einen längeren ersetzen.

So korrigieren Sie einen missglückten Moment, probieren eine andere Fassung einer Szene aus oder verlängern eine Einstellung, auch über das ursprüngliche Ende des Videos hinaus.

Die Teile, Regionen genannt, ziehen Sie in Load Video auf. Hier erhält jede Region ihren eigenen Prompt, Modus, ihre Dauer und ihren Seed. H3 Region Conditioning macht aus jeder Region die Eingabe für H3, und Regions Assembler setzt die erzeugten Clips wieder ins Video ein.

## Beta {#beta}

Der Node funktioniert, und **Continue** sorgt für einen flüssigen Anfang (die Frames vor der Region bleiben unverändert, dazu kommt ein
kurzer Ton-Vorlauf), er bleibt aber **Beta**, bis er an mehr echtem Material getestet ist:

- Das Ergebnis hängt weiterhin stark vom Modell, vom Prompt, vom Seed und von der Szene selbst ab.
- Die Ton-Kontinuität ist nicht garantiert: Schritte, Stimmen, Musik und Atmo können sich ändern. Auch mit dem Vorlauf kann H3 einen Ton
  erfinden, der zwar zum Bild passt, aber nicht der der Quelle ist.

![Regions Generator im Modus Standard: eine Region mit ihren Vorschaubildern First und Last Frame, Prompt, Modus, Dauer, Seed und Referenzen](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## Bevor Sie beginnen {#before-you-start}

- Stellen Sie `force_fps` in Load Video auf **24**: H3 erzeugt 24 Frames pro Sekunde, und der Node lehnt jede andere Bildrate ab (er
  meldet das in Rot).
- Die Regel von Load Video innerhalb der Regionen (**Video** Black oder Keep, **Audio** Mute oder Keep) bestimmt, was H3 erzeugt und
  welche Modi angeboten werden:

| Regel in Load Video | Modi | H3 erzeugt |
| --- | --- | --- |
| Black + Mute | Replace, Extend | Bild und Ton |
| Black + Keep | Replace | das Bild; der eigene Ton der Region bleibt erhalten und leitet H3 |
| Keep + Mute | Replace | nur den Ton (experimentell: H3 hat keinen echten Video-zu-Ton-Modus) |
| Keep + Keep | keine | nichts: Load Video behält die ganze Region |

## Verbindungen {#connections}

| Sockets | Bedeutung |
| --- | --- |
| `video` (Eingang) | Der VIDEO-Ausgang von Load Video. |
| `region_plan` (Eingang) | Der Ausgang `region_plan` desselben Load Video: die zu erzeugenden Regionen und ihre Regel Black / Mute. |
| `regions` (Ausgang) | Der Plan und die Einstellungen jeder Region, für den Regions Assembler. |
| `seed` (Ausgang) | Der Seed jeder Region, für den Seed des Samplers. |
| `region_context` (Ausgang) | Alles, was H3 für jede Region braucht, in einem Kabel, für H3 Region Conditioning: Prompt, Größe, Länge, erster Frame, Guides (Originalbild oder -ton, dem H3 folgen muss), End-Anker (der Frame, auf dem der Clip enden muss) und Referenzen. |
| Weitere Ausgänge (Advanced) | Dieselben Einträge einzeln: `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

**Standard / Advanced** in der Statuszeile: Standard zeigt `regions`, `seed` und `region_context`, Advanced zeigt alle Ausgänge. Solange
ein Ausgang aus Advanced verbunden ist, bleibt der Node in Advanced. Die Statuszeile nennt außerdem den Node Load Video, den er liest
(**Load Video #id**).

![Regions Generator im Modus Advanced: alle Ausgänge sichtbar](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## Regionen {#regions}

Jede Region hat ihr eigenes Band: **Region #N** mit ihren Zeiten, ihren Bildern **First Frame** und **Last Frame** (die Originalframes
direkt vor und direkt nach ihr) und ihrer Timeline, darunter:

- **Prompt**: was H3 für diese Region erzeugen soll. Sein Socket nimmt stattdessen einen STRING von einem anderen Node an; der
  eingetippte Prompt bleibt für den Fall erhalten, dass der Socket wieder getrennt wird.
- **Mode**: **Replace** erzeugt die Region neu, in ihrer eigenen Länge. **Extend** setzt **Target Duration** an neuem Inhalt an die
  Stelle der Region: länger als die Region, höchstens 15 s.
- **Last Frame Anchor** (Off | On): Der Clip endet auf dem Originalframe direkt nach der Region (bei Extend: nach der ganzen Target
  Duration) und schließt so an den Rest des Videos an. Nur mit Video Black und nur dort, wo nach der Region noch ein Frame folgt.
- **Continue** (Off | On): H3 startet von den 5 Originalframes direkt vor der Region statt von einem einzigen und setzt so deren
  Bewegung fort. Siehe [Continue](#continue).
- **Seed** und **New Seed**: Eine Region erhält einen zufälligen Seed (0 bis 9007199254740991), wenn ihre Einstellungen zum ersten Mal
  angelegt werden. Nur das Feld oder **New Seed** ändern ihn, nie eine Ausführung. Sein Socket nimmt stattdessen einen INT von einem
  anderen Node an.
- **First Frame** / **Last Frame** (Original | External): Schließen Sie ein IMAGE am Socket der Zeile an und wählen Sie External; dann
  ersetzt dieses Bild den Originalframe vor der Region (nicht mit Continue) bzw. ihren End-Anker. Ein External Last Frame schaltet den
  Last Frame Anchor auf On, auch bei einer Region am Ende des Videos: Der Clip endet dann auf diesem Bild, und hinter dem Video kommt
  nichts hinzu. Beides erfordert Video Black.
- **References**: Sockets für die Referenzbilder, -videos und -töne von H3: bis zu 9 Image, 3 Video (IMAGE-Frames oder ein VIDEO, jedes
  mit eigenem Socket für seinen Ton) und 3 Audio. Jede verbundene Referenz hat einen Schalter Off | On: Off lässt das Kabel stecken,
  nimmt die Referenz aber aus H3 heraus.

Der Chevron im Kopf einer Region klappt sie auf ihren Kopf und ihre Sockets zusammen.

## Welche Regionen erzeugt werden {#which-regions-are-generated}

Bei jeder Ausführung wird eine Region nur dann erzeugt, wenn sie für ihre aktuellen Einstellungen keinen aufbewahrten Clip hat: Sie
wurde noch nie erzeugt, oder ihr Prompt, Seed, Modus, ihre Quellframes oder die Nodes, die die Clips erzeugen (Modell, LoRA, Sampler,
H3-Conditioning), haben sich geändert, oder ihre Datei wurde gelöscht. Alle anderen Regionen verwenden ihren aufbewahrten Clip wieder.
Kehren Sie zu einem früheren Seed zurück, ist auch dessen Clip wieder da.

## Continue {#continue}

Continue braucht:

- **Video Black** und **Audio Mute** in Load Video;
- die 5 Originalframes vor der Region, ohne dass eine andere Region darüber liegt.

Fehlt etwas davon, sagt der Tooltip des Schalters, was.

Continue gestaltet nur den Anfang der Region: Es braucht den **Last Frame Anchor** nicht, daher kann auch eine Region am Ende des Videos
es nutzen. Wenn Sie Continue auf On schalten, geht auch der Anker auf On, wo die Region einen haben kann; Sie können ihn wieder auf Off
stellen.

Hat das Video Ton, hört H3 außerdem die ersten 200 ms dieser 5 Frames. Das bringt die erzeugte Atmo meist näher an die der Quelle, ist
aber keine Garantie: H3 kann sie trotzdem verändern, und auch Prompt und Seed spielen mit. Vom eigenen Ton der Region wird nichts
verwendet.

### Empfohlene Einstellungen {#recommended-settings}

Die besten visuellen Ergebnisse mit Continue zeigten sich bei **1152×640** und **1344×768**. Getestete Konfiguration der Nodes hinter dem
Regions Generator:

| Einstellung | Wert |
| --- | --- |
| Modell | MiniMax H3 FL2VA |
| LoRA | Keine |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

Der Seed kann stark beeinflussen, wie flüssig die Bewegung ist, welche Bahn sie nimmt und wie die Übergänge der Region wirken, besonders
nahe dem Last Frame Anchor: Ist die Bewegung nicht flüssig, probieren Sie mit **New Seed** einen anderen Seed. Das sind Beobachtungen,
keine Anforderungen oder Garantien; niedrigere Auflösungen sind erlaubt.

## Einstellungen {#settings}

Das **⚙** des Nodes öffnet **Regions Generator Settings**:

- **New regions**: **Default Mode**, **Last Frame Anchor**, **Default Seed** (Random oder Fixed) und **Fixed Seed**; sie gelten, wenn
  die Einstellungen einer Region zum ersten Mal angelegt werden. Wo die Regel kein Extend erlaubt, wird aus Extend Replace, und der Anker
  wird nur dort gesetzt, wo eine Region einen haben kann. Bereits eingestellte Regionen behalten ihre Werte, und **New Seed** zieht
  weiterhin einen zufälligen Seed.
- **Appearance**: die Farbe der leuchtenden Schaltflächen des Nodes, **Global** oder **Custom**.
  - **Global**: die Einstellung **NexusTools Default Color**, live übernommen.
  - **Custom**: Klicken Sie auf das Farbfeld (die Farbauswahl öffnet sich sofort) und wählen Sie eine andere Farbe. Die Farbauswahl zu
    öffnen und ohne Farbwahl zu schließen ändert nichts, und eine spätere Änderung der Default Color erreicht einen Node in Custom nicht.
    **Use global color** gibt dem Node wieder die Default Color, ohne diese Einstellung zu ändern.
- **Node**: **Outputs** (Standard oder Advanced).

**Save** wendet die Einstellungen auf diesen Node an. **Save as default** macht sie außerdem zum Ausgangspunkt jedes neuen Regions
Generator, einschließlich der Schaltflächenfarbe (Global oder die Custom-Farbe). **Reset** zeigt Ihre gespeicherten Standardwerte,
**Factory reset** die Werkseinstellungen (Schaltflächen in Global); beides wirkt erst, wenn Sie speichern, und keines von beiden ändert
die NexusTools Default Color. Schließen Sie das Fenster mit **×**, bleibt der Node, wie er war.

![Das Fenster Regions Generator Settings: New regions, Appearance (die Farbe der Schaltflächen, Custom) und Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
