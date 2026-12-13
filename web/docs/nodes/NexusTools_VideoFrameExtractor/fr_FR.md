# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

Enregistrez des images de la **source d'origine** d'une vidéo en fichiers PNG : la première ou la dernière image, celle de la tête de lecture, une plage, ou toutes, sur la vidéo entière ou dans les régions tracées sur [Load Video](#doc/nodes/NexusTools_LoadVideo).

Servez-vous-en pour obtenir des images fixes en pleine qualité : une image à retoucher, une vignette, ou une image Last Frame pour [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Son bouton **Extract** lance l'export aussitôt, sans Queue Prompt, et les images sont décodées une à une : même un long export consomme peu de mémoire. Le node n'a **aucune sortie** (pas d'IMAGE, pas de batch d'images en mémoire) et ne fait rien quand un workflow s'exécute.

![Video Frame Extractor sur son onglet Regions : deux régions, leurs options et aperçus, et Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## Connexions {#connections}

| Socket | Ce que c'est |
| --- | --- |
| `video` | La sortie `video` de Load Video. |
| `video_frames` | La sortie `video_frames` de Load Video. |
| `region_plan` | La sortie `region_plan` de Load Video. Nécessaire pour l'onglet **Regions**. |

Les sockets indiquent seulement au node **quel Load Video suivre** : aucune image n'y circule, et `generate_video_frames` n'est pas
nécessaire. Un seul socket suffit pour l'onglet **Video** ; l'onglet **Regions** demande `region_plan`. Tous les sockets reliés doivent
venir du même Load Video ; sinon, Extract reste désactivé et la ligne à côté nomme les sockets à corriger.

Le node suit ce Load Video **en direct**, sans Run : son fichier, sa fréquence d'images, sa tête de lecture et ses régions. La ligne sous
Destination affiche le fichier, son nombre d'images, sa fréquence d'images et sa durée. Changer de fichier, déplacer la tête de lecture
ou tracer une région met aussitôt le node à jour, et rien n'est jamais réécrit dans Load Video.

## Onglet Video {#video-tab}

Exporte depuis le **fichier source entier** ; l'image 1 est sa première image. Aucune région n'est nécessaire. **FULL**, **TRIM**,
**MERGE**, **Video Black**, `force_fps`, `max_frames`, `skip_first_frames`, le redimensionnement et les retournements sont tous ignorés :
chaque PNG est l'image telle que le fichier la contient, à la taille d'origine du fichier.

## Onglet Regions {#regions-tab}

Affiche un bloc encadré par région tracée sur Load Video, dans l'ordre chronologique : **Region 1**, **Region 2**..., avec ses images
source et sa durée. Des régions qui se touchent n'en font qu'une, comme sur Load Video. Comme l'onglet Video, cet onglet lit les images
de la source d'origine : FULL, TRIM, MERGE et Video Black ne changent rien ici.

Chaque région a ses **propres** options, son Range, ses aperçus, son bouton Extract et son historique d'exports, et chaque Extract
exporte cette région seule.

**Range** compte à l'intérieur de la région, alors que **les noms de fichiers et les légendes donnent toujours l'image source**. Pour une
région qui couvre les images source 57 à 92 (36 images) :

| Champ de Range | Image source | Fichier |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### Quand une région change {#when-a-region-changes}

| Sur Load Video | Dans ce node |
| --- | --- |
| Une région est déplacée ou redimensionnée | Elle garde ses options. First, Last et Range désignent alors d'autres images source, les aperçus suivent, et le dossier du prochain export porte les nouvelles images. |
| Une région passe avant ou après une autre | Les régions sont renumérotées dans l'ordre chronologique ; les options restent avec leur région. Les dossiers et fichiers suivants prennent le nouveau numéro. |
| Une région devient plus courte que le Start Frame de Range | Range ne donne rien pour cette région ; la ligne à côté d'Extract le signale quand aucune autre option ne désigne une image. |
| Une région est tracée | Elle démarre sans aucune case cochée. |
| Une région est supprimée | Son bloc disparaît ; les autres régions gardent leurs options. Undo la fait revenir avec ses choix. |

Un export en cours et les fichiers déjà écrits ne sont jamais touchés : un export se sert de ce que le node affichait au moment du clic
sur Extract.

## Options d'extraction {#extraction-options}

Cochez les options dans n'importe quelle combinaison ; ensemble, elles forment un seul export.

| Option | Ce qu'elle exporte | Exemple |
| --- | --- | --- |
| **First Frame** | La première image de la vidéo, ou de la région. | Le début propre d'un plan, comme image de départ. |
| **Last Frame** | La dernière image de la vidéo, ou de la région. | La fin d'un clip, pour repartir de là. |
| **All Frames** | Toutes les images de la vidéo, ou de la région. | Une région de 36 images donne 36 fichiers PNG. |
| **Range** | Les images de **Start Frame** à **End Frame**, toutes deux incluses. | Start Frame 10 et End Frame 12 donnent 3 fichiers PNG. |
| **Playhead** | L'image sous la tête de lecture de Load Video au moment du clic sur Extract. | Arrêtez-vous sur l'image exacte voulue, puis cliquez sur Extract. |

Dans les champs de Range, **↑** / **↓** ou la molette (quand le champ a le focus) avancent d'une image, et **Shift** avec une flèche de
dix ; un nombre saisi s'applique avec **Entrée** ou quand vous quittez le champ. Les valeurs restent entre 1 et le nombre d'images, et
End Frame ne passe jamais avant Start Frame.

**Playhead dans l'onglet Regions** : l'option n'exporte une image que pour la région qui contient l'image source actuelle de la tête de
lecture. Pour toute autre région, le bloc indique **Playhead (frame N) is outside this region**, et ses autres options exportent quand
même.

Une image choisie par deux options donne deux fichiers, un par option, et n'est décodée qu'une fois.

## Aperçus {#previews}

**First**, **Last**, **Start** et **End** de Range, et **Playhead** affichent chacun une vignette avec son numéro d'image source, par
exemple `Start · 59`. **All Frames** n'affiche pas de vignette, seulement son nombre d'images.

Les vignettes tiennent dans des cases 16:9 de 160 × 90 px ; une vidéo d'un autre format garde ses proportions, avec des bandes autour.
Quatre tiennent sur une rangée à la largeur d'un nouveau node, 720 px ; la cinquième passe à la rangée suivante, sauf si vous élargissez
le node. Un node enregistré plus étroit garde sa largeur et passe à la ligne plus tôt.

Les aperçus n'influent jamais sur l'export : chaque PNG est écrit depuis la source, en pleine taille.

## Destination {#destination}

**Destination** se trouve en haut du node et lui est propre. Vide, le node utilise le **Default Output Directory**, affiché en grisé
dans le champ, dont la valeur d'usine est `Output`. La ligne à côté d'Extract indique où ira le prochain export.

| Vous écrivez | Où ça va |
| --- | --- |
| `Output` | Le dossier de sortie (output) de ComfyUI lui-même. |
| `Output/Frames` ou `Frames` | Le dossier `Frames` qu'il contient, créé si besoin. |
| `D:/Frames` | Ce dossier. Un chemin complet n'est accepté que depuis l'ordinateur sur lequel tourne ComfyUI. |
| `\\server\share\frames` | Ce dossier réseau (UNC), à la même condition, si Windows peut l'atteindre. |

**Browse…** ouvre la boîte de dialogue de choix de dossier de Windows **sur l'ordinateur où tourne ComfyUI**, pas sur celui qui affiche
le navigateur, à la destination actuelle. Un dossier situé dans le dossier de sortie de ComfyUI s'écrit `Output/...`, tout autre avec son
chemin complet. Fermer la boîte de dialogue ne change rien. Si elle est cachée derrière une autre fenêtre, cliquez de nouveau sur
**Browse…** : elle revient au premier plan.

### Dossiers et noms de fichiers {#folders-and-file-names}

Chaque export crée **son propre dossier, toujours nouveau**, dans la destination. Chaque nom de fichier commence par le nom de la vidéo,
suivi de la région s'il y en a une, de l'option et de l'image source :

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` est le nom du fichier dans Load Video, sans son extension. Les accents et les espaces sont conservés ; seuls les caractères
  que Windows refuse deviennent `_`.
- `VIDEO` désigne l'onglet Video. `REGION_01_0057-0092` désigne la Region 1, avec ses première et dernière images source.
- `R01` est le numéro de la région ; les options sont `first`, `last`, `all`, `range` et `playhead`.
- Les numéros d'images commencent à 1 et ont au moins quatre chiffres, davantage pour une vidéo de 10 000 images ou plus.

**Extraire de nouveau n'écrase jamais rien** : le dernier compteur du nom de dossier est le plus élevé existant plus 1, export incomplet
compris, et un numéro sauté n'est jamais réutilisé. Si vous supprimez le dossier au compteur le plus élevé, son numéro redevient libre.

## Progression, historique et Cancel {#progress-history-and-cancel}

Un export en cours affiche sa progression sous son bouton Extract, par exemple **Exporting 12 / 100 PNG**, avec le dossier, une barre de
progression et **Cancel**. Plusieurs exports peuvent tourner en même temps, et vous pouvez continuer à travailler : les aperçus restent en
direct, et rien de ce que vous modifiez n'affecte un export en cours. Chaque Extract liste ses trois derniers exports. Cet historique
appartient à la page ouverte : un rechargement l'efface, sans arrêter un export déjà lancé.

**Cancel** arrête cet export ; les boutons d'annulation de la queue de ComfyUI, non. Les PNG déjà écrits sont gardés, et le dossier reçoit
`_incomplete` à la fin de son nom, par exemple `RG_00005_VIDEO_0003_incomplete`. Si rien n'a été écrit, le dossier est supprimé. Un export
qui échoue, par exemple sur un disque plein, est traité de la même façon et affiche son erreur.

### Vidéos longues {#long-videos}

- La mémoire reste à peu près stable, quelle que soit la longueur de l'export : les images sont décodées et écrites une à une.
- **L'espace disque n'est pas vérifié à l'avance.** Le PNG est sans perte et sa taille dépend de la résolution et de l'image : essayez
  d'abord un Range pour estimer la taille par image.
- **All Frames** donne un fichier par image : une heure à 30 i/s représente 108 000 fichiers PNG dans un seul dossier. Certaines
  applications ralentissent à l'ouverture d'un tel dossier.

## Réglages {#settings}

Le **⚙** du node ouvre **Video Frame Extractor Settings**, avec un brouillon de la Destination et des
[couleurs des aperçus](#preview-colors) de ce node. Rien n'est enregistré tant que vous n'enregistrez pas ; les couleurs s'affichent sur
le node pendant que vous les modifiez.

| Commande | Ce qu'elle fait |
| --- | --- |
| **Browse…** | Met le dossier choisi dans le brouillon, sans l'enregistrer. |
| **Reset** | Vide la Destination du brouillon (une fois enregistré, le node suit de nouveau le Default Output Directory) et y met les couleurs avec lesquelles démarrent les nouveaux nodes. |
| **Factory reset** | Met `Output` et les couleurs d'usine dans le brouillon. Rien d'autre ne change. |
| **Save** | Écrit le brouillon dans **ce node** (Destination et couleurs), en une seule étape d'Undo. |
| **Save as default** | Fait de même, puis fait des couleurs du brouillon celles de chaque **nouveau** node, et de sa Destination le **Default Output Directory**. Une Destination vide laisse ce réglage par défaut tel quel. |
| **×**, **Échap**, un clic ou la molette en dehors | Ferme le panneau ; le brouillon est perdu et le node réaffiche ses propres couleurs. |

Le Default Output Directory se trouve aussi dans *Settings > NexusTools > Video Frame Extractor*. Le modifier met aussitôt à jour tous les
nodes dont la Destination est **vide**. Une Destination définie sur un node n'est **jamais écrasée**, y compris celle que **Save as
default** vient d'écrire sur le node actuel : ce node la garde même si le réglage par défaut change ensuite.

## Couleurs des aperçus {#preview-colors}

Cinq couleurs, dans la section **Preview Colors** du panneau ⚙ du node, teintent les libellés des options et les légendes des vignettes,
jamais les images :

| Couleur | Par défaut | Ce qu'elle colore |
| --- | --- | --- |
| **First Frame** | `3fcfae` | Le libellé et la légende de First Frame. |
| **Last Frame** | `f2a541` | Le libellé et la légende de Last Frame. |
| **Playhead** | `62c9f2` | Le libellé et la légende de Playhead. |
| **Range Start** | `b9a3f5` | Le libellé de Range et sa légende Start. |
| **Range End** | `b9a3f5` | La légende End de Range. |

Chaque node a ses propres couleurs. Un nouveau node démarre avec les couleurs enregistrées par **Save as default**, que *Export node
defaults* et *Import node defaults* (*Settings > NexusTools > Node Defaults*) emportent avec eux ; les modifier ne change jamais un node
existant. Un node enregistré avant que ces couleurs passent dans son panneau garde celles avec lesquelles il s'affichait.

![Le panneau Video Frame Extractor Settings : Destination et Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## Exemples {#examples}

**Une image d'une vidéo** : reliez `video` depuis Load Video, placez la tête de lecture de Load Video sur l'image voulue, cochez
**Playhead** dans l'onglet Video, puis cliquez sur **Extract**.

**Le début et la fin d'une région** : tracez la région sur Load Video et reliez `region_plan`. Dans l'onglet **Regions**, cochez **First
Frame** et **Last Frame** dans le bloc de cette région, puis cliquez sur son **Extract**.

**Un Range dans une région** : dans le bloc de cette région, cochez **Range**, puis réglez Start Frame et End Frame, comptés depuis le
début de la région. Les vignettes et les noms de fichiers indiquent les images source.

**Toutes les images d'une vidéo** : cochez **All Frames** dans l'onglet Video, vérifiez que le disque de destination a de la place, puis
cliquez sur **Extract**.

**Une image retouchée hors de ComfyUI** : extrayez-la, retouchez le PNG dans votre logiciel de retouche, puis chargez-le avec le node
Load Image de ComfyUI. Par exemple, reliez ce node au socket **First Frame** ou **Last Frame** d'une région de
[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) et choisissez **External**.

## Limites et dépannage {#limitations-and-troubleshooting}

- La vidéo doit se trouver dans le dossier d'entrée (input) de ComfyUI, là où Load Video la prend. Les vidéos à fréquence d'images
  variable sont prises en charge : leurs images sont retrouvées d'après leurs horodatages.
- **Browse…** n'existe que sous Windows. Il est refusé depuis un autre ordinateur, et quand ComfyUI tourne comme service Windows.
  Saisissez alors le dossier dans Destination.
- Depuis un autre ordinateur, Destination ne peut se trouver qu'à l'intérieur du dossier de sortie de ComfyUI.
- Si ComfyUI lui-même est fermé pendant un export, le dossier garde les PNG déjà écrits, sans `_incomplete` dans son nom.

| Message | Que faire |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | Reliez un socket à Load Video. |
| **The Load Video shows no file** | Choisissez une vidéo sur Load Video. |
| `<file>: not found` | Le fichier n'est plus dans le dossier d'entrée de ComfyUI : choisissez-le de nouveau sur Load Video. |
| **Regions tab unavailable: connect region_plan from the Load Video** | Reliez `region_plan` depuis le même Load Video. |
| **No region is drawn on the Load Video** | Tracez une région, ou utilisez l'onglet Video. |
| **... does not come from the Load Video #N the frames come from** | Reliez tous les sockets indiqués au même Load Video. |
| **Check what to export** | Cochez au moins une option. |
| **The playhead is outside this region** | Placez la tête de lecture dans la région, ou cochez une autre option. |
| **Range starts after the region's N frames** | Baissez Start Frame. |
| **... changed on disk after the node read it** | Le fichier a été remplacé : attendez que l'aperçu le réaffiche, puis cliquez sur Extract. |
| **... is accepted only from the computer ComfyUI runs on** | Utilisez un dossier à l'intérieur du dossier de sortie de ComfyUI, ou travaillez depuis cet ordinateur. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Corrigez le dossier dans Destination. |
| **... cannot be used** | Le dossier ne peut pas être créé ou écrit : vérifiez le chemin, les autorisations et le disque. |
