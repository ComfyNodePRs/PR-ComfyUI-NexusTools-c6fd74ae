# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

Macht aus jeder vom [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) geplanten Region die Eingabe, aus der MiniMax H3 sie erzeugt. Aus dem `region_context` des Regions Generator baut er das Conditioning der Region (dem der Sampler folgt: Prompt, erster Frame, Guides, End-Anker und Referenzen) und ihren leeren Latent (die leere Fläche in der richtigen Größe und Länge).

Platzieren Sie ihn zwischen Regions Generator und Sampler. Er läuft einmal pro zu erzeugender Region, nutzt nur die eigenen MiniMax-H3-Nodes von ComfyUI und hat kein Einstellungsfenster. Guides oder Größen müssen Sie nicht von Hand verkabeln.

![H3 Region Conditioning: die Eingänge clip, region_context, vae und audio_vae, task und ref_image_size sowie die Ausgänge positive und LATENT](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## Verbindungen {#connections}

| Socket | Bedeutung |
| --- | --- |
| `clip` (Eingang) | Der Textencoder von H3. |
| `region_context` (Eingang) | Der Ausgang `region_context` des Regions Generator. |
| `vae` (Eingang, optional) | Das Video-VAE von H3. Nötig, sobald eine Region ein Bild enthält: einen ersten Frame, einen Video-Guide, einen End-Anker, ein Referenzbild oder -video. |
| `audio_vae` (Eingang, optional) | Das Audio-VAE von H3. Nötig, sobald eine Region Ton enthält: einen Audio-Guide, ein Referenz-Audio oder eine Referenz-Tonspur. |
| `positive` (Ausgang) | Das Conditioning, für den Eingang positive des Samplers. |
| `LATENT` (Ausgang) | Der leere Latent in Größe und Länge der Region, für den Sampler. |

Die Größe ist die Framegröße von Load Video, die Länge die vom Regions Generator berechnete; so passen die Clips unverändert in den
[Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler).

## task {#task}

Wählen Sie die Aufgabe, die zum geladenen H3-Checkpoint passt:

| Wert | Was er erzeugt |
| --- | --- |
| `ref2va` (Standard) | H3 Reference to Video, mit den Referenzen der Region so nummeriert, wie der Regions Generator sie zeigt. Der erste Frame wird nur als Latent-Guide bei Frame 0 hinzugefügt: Der Textencoder sieht ihn nicht, das ist also nicht dasselbe wie `fl2va`. Noch nicht auf der GPU validiert. |
| `fl2va` | H3 Image to Video: Der Textencoder sieht den ersten Frame, der außerdem als Keyframe verankert wird. Liest keine Referenz. |

## ref_image_size {#ref-image-size}

Nur mit `ref2va`, für Referenzbilder: `max` (Standard) behält bis zu 2048 px an der kurzen Seite (mehr Details, langsamer, mehr VRAM);
`match` verkleinert jedes Bild auf die Pixelfläche der Erzeugung.

## Guides und End-Anker {#guides-and-end-anchor}

Ein Guide ist ein Originalbild oder -ton, dem H3 an einem bestimmten Frame folgen muss. Nach dem Conditioning fügt der Node die Video- und
Audio-Guides der Region bei `guide_index` und ihren End-Anker bei `end_anchor_index` hinzu, so wie der Regions Generator sie geplant hat
(Keep, **Last Frame Anchor**, First / Last Frame External). Geben Sie diese Guides nicht zusätzlich an einen Node **Add Guide** hinter
diesem: Das Bild würde zweimal verankert.

Mit **Continue** werden die 5 Frames vor der Region nicht als Guide hinzugefügt: Sie werden an den Anfang des Latents geschrieben und
bleiben dort unverändert, während H3 den Rest erzeugt; so setzt H3 sie fort, statt sie neu zu zeichnen. Ihr Ton bleibt ein Guide bei
Frame 0.

## Meldungen {#messages}

| Meldung | Was zu tun ist |
| --- | --- |
| **first_frame needs the vae input** (oder `video_guide`, `end_anchor`) | Verbinden Sie das Video-VAE von H3 mit `vae`. |
| **references need task ref2va: H3 fl2va does not read them** | Wählen Sie `ref2va` und den passenden Checkpoint, oder schalten Sie die Referenzen der Region im Regions Generator auf Off. |
| **reference images and videos need the vae input** | Verbinden Sie `vae`. |
| **reference audio and soundtracks need the audio_vae input** | Verbinden Sie `audio_vae`. |
| **audio_guide needs the audio_vae input** | Die Region steuert die Generierung mit ihrem eigenen Ton (oder, mit Continue, mit dem Ton davor): Verbinden Sie das Audio-VAE von H3 mit `audio_vae`. |
| **... and ... both anchor a picture at frame N** | Zwei Bilder landen auf demselben Frame: Ändern Sie die Einstellungen der Region im Regions Generator. |
