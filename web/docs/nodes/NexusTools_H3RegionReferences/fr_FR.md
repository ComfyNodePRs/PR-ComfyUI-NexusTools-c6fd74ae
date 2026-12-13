# H3 Region Conditioning - NexusTools {#h3-region-conditioning-nexustools}

Transformez chaque région prévue par [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) en l'entrée à partir de laquelle MiniMax H3 la génère. À partir du `region_context` du Generator, le node construit le conditionnement de la région (ce que suit le sampler : prompt, première image, guides, ancre de fin et références) et son latent vide (la toile à la bonne taille et à la bonne durée).

Placez-le entre Regions Generator et le sampler. Il s'exécute une fois par région à générer, n'utilise que les nodes MiniMax H3 de ComfyUI lui-même et n'a pas de panneau de réglages. Inutile de câbler à la main guides ou tailles.

![H3 Region Conditioning : les entrées clip, region_context, vae et audio_vae, task et ref_image_size, et les sorties positive et LATENT](asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp)

## Connexions {#connections}

| Socket | Ce que c'est |
| --- | --- |
| `clip` (entrée) | L'encodeur de texte de H3. |
| `region_context` (entrée) | La sortie `region_context` du Regions Generator. |
| `vae` (entrée, optionnelle) | Le VAE vidéo de H3. Nécessaire dès qu'une région comporte une image : une première image, un guide vidéo, une ancre de fin, une image ou une vidéo de référence. |
| `audio_vae` (entrée, optionnelle) | Le VAE audio de H3. Nécessaire dès qu'une région comporte un son : un guide audio, un audio ou une bande son de référence. |
| `positive` (sortie) | Le conditionnement, pour l'entrée positive du sampler. |
| `LATENT` (sortie) | Le latent vide à la taille et à la durée de la région, pour le sampler. |

La taille est celle des images de Load Video et la durée celle que le Regions Generator a calculée : les clips s'insèrent tels quels
dans le [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler).

## task {#task}

Choisissez la tâche qui correspond au checkpoint H3 que vous avez chargé :

| Valeur | Ce qu'elle construit |
| --- | --- |
| `ref2va` (par défaut) | H3 Reference to Video, avec les références de la région numérotées comme le Regions Generator les affiche. La première image est ajoutée seulement comme guide latent, à la frame 0 : l'encodeur de texte ne la voit pas, ce n'est donc pas l'équivalent de `fl2va`. Pas encore validé sur GPU. |
| `fl2va` | H3 Image to Video : l'encodeur de texte voit la première image, qui est aussi ancrée comme image clé (keyframe). Il ne lit aucune référence. |

## ref_image_size {#ref-image-size}

Seulement avec `ref2va`, pour les images de référence : `max` (par défaut) garde jusqu'à 2048 px sur le petit côté (plus de détail,
plus lent, plus de VRAM) ; `match` réduit chacune à la surface en pixels de la génération.

## Guides et ancre de fin {#guides-and-end-anchor}

Un guide est une image ou un son d'origine que H3 doit suivre à une frame donnée. Après le conditionnement, le node ajoute les guides
vidéo et audio de la région à `guide_index` et son ancre de fin à `end_anchor_index`, comme le Regions Generator les a prévus (Keep,
**Last Frame Anchor**, First / Last Frame External). Ne donnez pas en plus ces guides à un node **Add Guide** placé après celui-ci :
l'image serait ancrée deux fois.

Avec **Continue**, les 5 images qui précèdent la région ne sont pas ajoutées comme guide : elles sont écrites au début du latent et y
restent inchangées pendant que H3 génère la suite, si bien que H3 les prolonge au lieu de les redessiner. Leur son reste un guide à la
frame 0.

## Messages {#messages}

| Message | Que faire |
| --- | --- |
| **first_frame needs the vae input** (ou `video_guide`, `end_anchor`) | Reliez le VAE vidéo de H3 à `vae`. |
| **references need task ref2va: H3 fl2va does not read them** | Choisissez `ref2va` et son checkpoint, ou passez sur Off les références de la région dans le Regions Generator. |
| **reference images and videos need the vae input** | Reliez `vae`. |
| **reference audio and soundtracks need the audio_vae input** | Reliez `audio_vae`. |
| **audio_guide needs the audio_vae input** | La région guide la génération avec son propre son (ou, avec Continue, le son qui la précède) : reliez le VAE audio de H3 à `audio_vae`. |
| **... and ... both anchor a picture at frame N** | Deux images tombent sur la même frame : modifiez les réglages de la région dans le Regions Generator. |
